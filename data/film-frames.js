'use strict';

// Kareden Filmi Bil — kare motoru (v3, sıfırdan).
// Kaynak: TMDB /movie/{id}/images. Yalnızca YAZISIZ (dil=null) yatay sahne kareleri kullanılır; afiş, logo ve
// başlık yazılı görseller asla seçilmez. Film kimliği doğrulanmadan (başlık + yıl) kare kabul edilmez.
// Kareler sunucu açılışında arka planda önceden çekilir ve diske yazılır; turlar yalnızca hazır ("ok") filmlerden
// oluşur, bu yüzden oyun sırasında bekleme ya da atlanan tur yaşanmaz.
// Anahtar: Render -> Environment -> TMDB_API_KEY (v3 anahtarı ya da v4 "read access token").

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

try { require('dns').setDefaultResultOrder('ipv4first'); } catch (_) { /* eski Node */ }
// Anahtar: tırnak, "Bearer " öneki ve boşluklar temizlenir (Render'a yapıştırırken sık yapılan hatalar).
const KEY = String(process.env.TMDB_API_KEY || process.env.TMDB_READ_ACCESS_TOKEN || '')
  .trim().replace(/^bearer\s+/i, '').replace(/^["']+|["']+$/g, '').trim();
const configured = () => Boolean(KEY);
const CACHE_FILE = process.env.FILM_CACHE_FILE || path.join(__dirname, 'film-cache.json');
const IMG_BASE = 'https://image.tmdb.org/t/p/w1280';
const MIN_FRAMES = 5;          // bir turda gösterilen kare sayısı
const MIN_TEXTLESS = 3;        // en az bu kadar yazısız kare şart; kalanı yazılı yedekten tamamlanabilir
const CACHE_VERSION = 3;
const POOL_MAX = 14;           // film başına saklanan aday kare sayısı (tekrar oynamada çeşitlilik)
const OK_TTL = 14 * 864e5;     // başarılı kayıt 14 gün geçerli
const BAD_TTL = 6 * 36e5;      // başarısız kayıt 6 saat sonra yeniden denenir

const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const compact = s => fold(s).split(' ').filter(w => w && w !== 'the').join('');
const shuffle = a => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [x[i], x[j]] = [x[j], x[i]]; } return x; };
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Emin olduğum TMDB kimlikleri. Her biri çalışma anında başlık + yıl ile doğrulanır; uyuşmazsa aramaya düşer.
const KNOWN_IDS = {
  'ftf-001': 27205, 'ftf-002': 155, 'ftf-003': 157336, 'ftf-004': 603, 'ftf-005': 597, 'ftf-006': 329,
  'ftf-007': 120, 'ftf-008': 680, 'ftf-009': 98, 'ftf-010': 278, 'ftf-011': 496243, 'ftf-012': 244786,
  'ftf-013': 120467, 'ftf-014': 76341, 'ftf-015': 19995, 'ftf-016': 37165, 'ftf-017': 129, 'ftf-018': 354912,
  'ftf-019': 238, 'ftf-020': 475557
};

// ---- Durum ve disk önbelleği ----
// entry: { st:'ok'|'bad', tmdb, frames:[file_path], why, at }
const state = new Map();
const inflight = new Map();
const used = new Map(); // filmId -> son oynanan kareler (tekrarı azaltır)
const stats = { warm: 'idle', total: 0, done: 0, ok: 0, bad: 0, lastError: '', startedAt: 0 };

try {
  const raw = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
  // Eski sürümün (v1/v2) hatalı "bad" kayıtları yok sayılır; yalnızca aynı sürüm okunur.
  if (raw && raw.v === CACHE_VERSION) for (const [id, e] of Object.entries(raw.items || {})) if (e && (e.st === 'ok' || e.st === 'bad')) state.set(id, e);
} catch (_) { /* ilk açılış */ }

let saveTimer = null;
function saveSoon() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      const tmp = CACHE_FILE + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify({ v: CACHE_VERSION, items: Object.fromEntries(state) }));
      fs.renameSync(tmp, CACHE_FILE);
    } catch (e) { stats.lastError = 'Önbellek yazılamadı: ' + String(e.message || e).slice(0, 80); }
  }, 1500);
  if (saveTimer.unref) saveTimer.unref();
}

const fresh = e => e && (Date.now() - e.at) < (e.st === 'ok' ? OK_TTL : BAD_TTL);

// ---- TMDB istemcisi ----
const HOSTS = ['api.themoviedb.org', 'api.tmdb.org']; // ikincisi resmi takma ad; DNS/ISS engellerinde işe yarar
let hostIdx = 0;
const netMsg = e => { const c = e && e.cause; return String((e && e.message) || e) + (c ? ` (${c.code || c.message || c})` : ''); };

async function tmdb(p, params = {}) {
  const headers = { Accept: 'application/json' };
  if (KEY.startsWith('eyJ')) headers.Authorization = 'Bearer ' + KEY;
  let lastErr;
  for (let attempt = 0; attempt < 4; attempt++) {
    const u = new URL(`https://${HOSTS[hostIdx % HOSTS.length]}/3${p}`);
    for (const [k, v] of Object.entries(params)) u.searchParams.set(k, String(v));
    if (!headers.Authorization) u.searchParams.set('api_key', KEY);
    const c = new AbortController();
    const t = setTimeout(() => c.abort(), 9000);
    try {
      const res = await fetch(u, { signal: c.signal, headers });
      if (res.status === 429 || res.status >= 500) {
        lastErr = new Error('TMDB HTTP ' + res.status);
        await sleep(Math.min(8000, (Number(res.headers.get('retry-after')) || 1 + attempt) * 1000)); continue;
      }
      if (res.status === 401 || res.status === 403) {
        let detail = ''; try { detail = (await res.json()).status_message || ''; } catch (_) {}
        throw Object.assign(new Error(`TMDB anahtarı reddedildi (${res.status}) ${detail}`.trim()), { fatal: true });
      }
      if (res.status === 404) throw Object.assign(new Error('TMDB 404'), { notFound: true });
      if (!res.ok) throw new Error('TMDB HTTP ' + res.status);
      return await res.json();
    } catch (e) {
      if (e.fatal || e.notFound) throw e;
      lastErr = new Error('Ağ hatası: ' + netMsg(e) + ' @' + HOSTS[hostIdx % HOSTS.length]);
      hostIdx++; // bağlanamadıysa diğer adresi dene
    } finally { clearTimeout(t); }
  }
  throw lastErr || new Error('TMDB yanıt vermedi');
}

// ---- Film kimliği doğrulama ----
const namesOf = item => [...new Set([item.title, item.en, ...(item.search || [])].filter(Boolean))];
const yearOf = m => parseInt(String(m && m.release_date || '').slice(0, 4), 10) || 0;
function matches(item, m) {
  if (!m) return false;
  if (item.year && Math.abs(yearOf(m) - item.year) > 1) return false;
  const want = namesOf(item).map(compact).filter(Boolean);
  return [m.title, m.original_title].map(compact).some(c => c && want.includes(c));
}

async function findMovie(item) {
  const known = item.tmdb || KNOWN_IDS[item.id];
  if (known) {
    try { const m = await tmdb('/movie/' + known, { language: 'en-US' }); if (matches(item, m)) return m.id; } catch (e) { if (e.fatal) throw e; }
  }
  const tries = [];
  for (const q of namesOf(item)) {
    tries.push({ q, language: 'en-US', year: item.year });
    tries.push({ q, language: 'tr-TR', year: item.year });
  }
  for (const q of namesOf(item)) tries.push({ q, language: 'en-US' });
  for (const t of tries) {
    let data;
    try {
      data = await tmdb('/search/movie', { query: t.q, language: t.language, include_adult: false, ...(t.year ? { year: t.year } : {}) });
    } catch (e) { if (e.fatal) throw e; continue; }
    const hit = (data.results || []).filter(m => matches(item, m)).sort((a, b) => (b.vote_count || 0) - (a.vote_count || 0))[0];
    if (hit) return hit.id;
  }
  return null;
}

// ---- Kare seçimi ----
// TMDB'de yazısız sahneler iso_639_1 = null VEYA "xx" olarak etiketlenir. include_image_language verilmeden çağrılırsa
// tüm diller gelir; sınıflandırmayı biz yaparız. Yazısız kareler önceliklidir, kalan yer yazılı yedeklerle dolar.
const textless = b => b.iso_639_1 == null || b.iso_639_1 === '' || b.iso_639_1 === 'xx';
async function fetchStills(movieId) {
  const img = await tmdb(`/movie/${movieId}/images`);
  const ok = (img.backdrops || []).filter(b => {
    if (!b || !b.file_path) return false;
    const ar = b.aspect_ratio || b.width / Math.max(1, b.height);
    return b.width >= 1000 && b.height >= 520 && ar >= 1.6 && ar <= 2.45;
  });
  const rank = (a, b) => (b.vote_average || 0) - (a.vote_average || 0) || (b.vote_count || 0) - (a.vote_count || 0);
  const clean = ok.filter(textless).sort(rank).map(b => b.file_path);
  const other = ok.filter(b => !textless(b)).sort(rank).map(b => b.file_path);
  return { frames: [...new Set(clean)].slice(0, POOL_MAX), extra: [...new Set(other)].slice(0, 6) };
}

async function build(item) {
  const manual = (Array.isArray(item.images) ? item.images : []).filter(u => /^https:\/\//i.test(u));
  if (manual.length >= MIN_FRAMES) return { st: 'ok', manual, frames: [], at: Date.now() };
  if (!configured()) return { st: 'bad', why: 'TMDB_API_KEY tanımlı değil', at: Date.now() };
  const id = await findMovie(item);
  if (!id) return { st: 'bad', why: 'TMDB kaydı doğrulanamadı (başlık/yıl uyuşmadı)', at: Date.now() };
  const { frames, extra } = await fetchStills(id);
  if (frames.length < MIN_TEXTLESS || frames.length + extra.length < MIN_FRAMES)
    return { st: 'bad', tmdb: id, why: `yeterli kare yok (yazısız ${frames.length}, yazılı ${extra.length})`, at: Date.now() };
  return { st: 'ok', tmdb: id, frames, extra, at: Date.now() };
}

function ensure(item, force = false) {
  const cur = state.get(item.id);
  if (!force && fresh(cur)) return Promise.resolve(cur);
  if (inflight.has(item.id)) return inflight.get(item.id);
  const p = (async () => {
    let e;
    try { e = await build(item); }
    catch (err) {
      stats.lastError = String(err.message || err).slice(0, 120);
      // Ağ/anahtar hatası film hatası değildir: eski başarılı kaydı koru, yoksa kısa süreli "bad" yaz.
      e = cur && cur.st === 'ok' ? cur : { st: 'bad', why: stats.lastError, at: Date.now() - BAD_TTL + 6e4, transient: true };
    }
    state.set(item.id, e); saveSoon(); return e;
  })().finally(() => inflight.delete(item.id));
  inflight.set(item.id, p);
  return p;
}

// Oynanabilir mi? Bilinmeyen (henüz denenmemiş) film oynanabilir sayılır; kanıtlı "bad" olanlar elenir.
function playable(item) {
  const e = state.get(item.id);
  if (!e) return configured() || (Array.isArray(item.images) && item.images.length >= MIN_FRAMES);
  return !(e.st === 'bad' && fresh(e));
}

const urlOf = (e, fp) => (e.manual ? fp : IMG_BASE + fp);

// n farklı kare döndürür (tam URL). Son oynanan kareleri tercihen tekrar etmez.
async function pick(item, n = 5) {
  const e = await ensure(item);
  if (!e || e.st !== 'ok') return { ok: false, reason: (e && e.why) || 'kare yok', transient: Boolean(e && e.transient) };
  const pool = e.manual ? e.manual : e.frames;
  const seen = used.get(item.id) || [];
  const fresher = pool.filter(f => !seen.includes(f));
  const clean = [...shuffle(fresher), ...shuffle(pool.filter(f => seen.includes(f)))].slice(0, n);
  const order = [...clean, ...shuffle(e.extra || [])].slice(0, n); // yazısız kareler önce, eksik kalırsa yazılı yedek sonda
  used.set(item.id, [...clean, ...seen].slice(0, POOL_MAX));
  return { ok: true, frames: order.map(f => urlOf(e, f)) };
}

// Katalogu arka planda, düşük hızda ısıt (3 eşzamanlı istek). Hazır kayıtlar atlanır.
async function warmup(catalog, { force = false } = {}) {
  if (!configured()) { stats.warm = 'no-key'; return; }
  if (stats.warm === 'running') return;
  const todo = catalog.filter(it => force || !fresh(state.get(it.id)));
  Object.assign(stats, { warm: 'running', total: todo.length, done: 0, startedAt: Date.now() });
  let i = 0;
  const worker = async () => {
    while (i < todo.length) {
      const it = todo[i++];
      await ensure(it, force);
      stats.done++; await sleep(150);
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  stats.warm = 'done';
  recount();
}

function recount() {
  let ok = 0, bad = 0;
  for (const e of state.values()) { if (e.st === 'ok') ok++; else bad++; }
  stats.ok = ok; stats.bad = bad;
}

function status(catalog = []) {
  recount();
  const failed = catalog.filter(it => { const e = state.get(it.id); return e && e.st === 'bad'; })
    .map(it => ({ id: it.id, title: it.title, why: state.get(it.id).why }));
  return { tmdbConfigured: configured(), minFrames: MIN_FRAMES, ...stats, failed };
}

// Canlı teşhis: anahtar çalışıyor mu, ağ erişimi var mı, örnek bir film kaç kare veriyor?
async function probe() {
  const out = { tmdbConfigured: configured(), keyKind: KEY.startsWith('eyJ') ? 'v4 token' : KEY ? 'v3 api_key' : 'yok', keyLength: KEY.length };
  if (!configured()) return { ...out, ok: false, error: 'TMDB_API_KEY tanımlı değil' };
  const t0 = Date.now();
  try {
    await tmdb('/configuration');
    out.api = { ok: true, ms: Date.now() - t0, host: HOSTS[hostIdx % HOSTS.length] };
    const s = await fetchStills(27205); // Inception
    out.sample = { film: 'Inception', textless: s.frames.length, withText: s.extra.length };
    try {
      const c = new AbortController(); const t = setTimeout(() => c.abort(), 8000);
      const r = await fetch(IMG_BASE + '/' + (s.frames[0] || 'x.jpg').replace(/^\//, ''), { method: 'HEAD', signal: c.signal }); clearTimeout(t);
      out.imageCdn = { ok: r.ok, status: r.status };
    } catch (e) { out.imageCdn = { ok: false, error: netMsg(e) }; }
    return { ...out, ok: true };
  } catch (e) { return { ...out, ok: false, error: netMsg(e), api: { ok: false, ms: Date.now() - t0 } }; }
}

module.exports = { configured, ensure, pick, playable, warmup, status, probe, matches, MIN_FRAMES };
