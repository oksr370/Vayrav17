'use strict';

// Kareden Filmi Bil: bağımsız film kataloğu. Kareler film-frames.js üzerinden TMDB'nin yazısız sahne
// görsellerinden gelir (TMDB_API_KEY gerekir). Yanlış/alakasız görsel yedekleri kaldırıldı.
const frames = require('./film-frames');

const catalog = [
  { id:'ftf-001', title:'Inception', year:2010, region:'hollywood', categories:['Bilim Kurgu','Aksiyon'], d:'medium', pop:'high' },
  { id:'ftf-002', title:'The Dark Knight', year:2008, region:'hollywood', categories:['Aksiyon','Suç ve Polisiye'], d:'easy', pop:'high' },
  { id:'ftf-003', title:'Interstellar', year:2014, region:'hollywood', categories:['Bilim Kurgu','Dram'], d:'easy', pop:'high' },
  { id:'ftf-004', title:'The Matrix', year:1999, region:'hollywood', categories:['Bilim Kurgu','Aksiyon'], d:'medium', pop:'high' },
  { id:'ftf-005', title:'Titanic', year:1997, region:'hollywood', categories:['Dram','Romantik'], d:'easy', pop:'high' },
  { id:'ftf-006', title:'Jurassic Park', year:1993, region:'hollywood', categories:['Macera','Bilim Kurgu'], d:'easy', pop:'high' },
  { id:'ftf-007', title:'The Lord of the Rings: The Fellowship of the Ring', year:2001, region:'hollywood', categories:['Fantastik','Macera'], d:'medium', pop:'high' },
  { id:'ftf-008', title:'Pulp Fiction', year:1994, region:'hollywood', categories:['Suç ve Polisiye','Dram'], d:'hard', pop:'high' },
  { id:'ftf-009', title:'Gladiator', year:2000, region:'hollywood', categories:['Aksiyon','Dram'], d:'medium', pop:'high' },
  { id:'ftf-010', title:'The Shawshank Redemption', year:1994, region:'hollywood', categories:['Dram'], d:'hard', pop:'high' },
  { id:'ftf-011', title:'Parasite', year:2019, region:'hollywood', categories:['Gerilim','Dram'], d:'hard', pop:'high' },
  { id:'ftf-012', title:'Whiplash', year:2014, region:'hollywood', categories:['Dram','Müzik'], d:'hard', pop:'medium' },
  { id:'ftf-013', title:'The Grand Budapest Hotel', year:2014, region:'hollywood', categories:['Komedi','Macera'], d:'hard', pop:'medium' },
  { id:'ftf-014', title:'Mad Max: Fury Road', year:2015, region:'hollywood', categories:['Aksiyon','Macera'], d:'medium', pop:'high' },
  { id:'ftf-015', title:'Avatar', year:2009, region:'hollywood', categories:['Bilim Kurgu','Macera'], d:'easy', pop:'high' },
  { id:'ftf-016', title:'The Truman Show', year:1998, region:'hollywood', categories:['Dram','Komedi'], d:'medium', pop:'high' },
  { id:'ftf-017', title:'Spirited Away', year:2001, region:'hollywood', categories:['Animasyon','Fantastik'], d:'hard', pop:'high' },
  { id:'ftf-018', title:'Coco', year:2017, region:'hollywood', categories:['Animasyon','Dram'], d:'medium', pop:'high' },
  { id:'ftf-019', title:'The Godfather', year:1972, region:'hollywood', categories:['Suç ve Polisiye','Dram'], d:'hard', pop:'high' },
  { id:'ftf-020', title:'Joker', year:2019, region:'hollywood', categories:['Suç ve Polisiye','Dram'], d:'medium', pop:'high' },
  { id:'ftf-021', title:'Ayla', year:2017, region:'tr', categories:['Türk Sineması','Dram'], d:'easy', pop:'high' },
  { id:'ftf-022', title:'Aile Arasında', year:2017, region:'tr', categories:['Türk Sineması','Komedi'], d:'easy', pop:'high' },
  { id:'ftf-023', title:'Babam ve Oğlum', year:2005, region:'tr', categories:['Türk Sineması','Dram'], d:'medium', pop:'high' },
  { id:'ftf-024', title:'G.O.R.A.', en:'Gora', year:2004, region:'tr', categories:['Türk Sineması','Komedi','Bilim Kurgu'], d:'medium', pop:'high' },
  { id:'ftf-025', title:'Kış Uykusu', year:2014, region:'tr', categories:['Türk Sineması','Dram'], d:'hard', pop:'medium' },
  { id:'ftf-026', title:'Miracle in Cell No. 7', year:2019, region:'tr', categories:['Türk Sineması','Dram'], d:'medium', pop:'high' },
  { id:'ftf-027', title:'Vizontele', year:2001, region:'tr', categories:['Türk Sineması','Komedi'], d:'medium', pop:'high' },
  { id:'ftf-028', title:'Ölümlü Dünya', year:2018, region:'tr', categories:['Türk Sineması','Komedi','Aksiyon'], d:'hard', pop:'medium' },
  { id:'ftf-029', title:'The Prestige', year:2006, region:'hollywood', categories:['Dram','Gerilim'], d:'hard', pop:'high' },
  { id:'ftf-030', title:'Dune', year:2021, region:'hollywood', categories:['Bilim Kurgu','Macera'], d:'medium', pop:'high' },
  { id:'ftf-031', title:'Oppenheimer', year:2023, region:'hollywood', categories:['Dram','Tarih'], d:'medium', pop:'high' },
  { id:'ftf-032', title:'Barbie', year:2023, region:'hollywood', categories:['Komedi','Fantastik'], d:'easy', pop:'high' },
  { id:'ftf-033', title:'Spider-Man: No Way Home', year:2021, region:'hollywood', categories:['Aksiyon','Fantastik'], d:'easy', pop:'high' },
  { id:'ftf-034', title:'Avengers: Endgame', year:2019, region:'hollywood', categories:['Aksiyon','Bilim Kurgu'], d:'easy', pop:'high' },
  { id:'ftf-035', title:'Guardians of the Galaxy', year:2014, region:'hollywood', categories:['Aksiyon','Bilim Kurgu'], d:'medium', pop:'high' },
  { id:'ftf-036', title:'Inside Out', year:2015, region:'hollywood', categories:['Animasyon','Komedi'], d:'easy', pop:'high' },
  { id:'ftf-037', title:'Up', year:2009, region:'hollywood', categories:['Animasyon','Macera'], d:'easy', pop:'high' },
  { id:'ftf-038', title:'Finding Nemo', year:2003, region:'hollywood', categories:['Animasyon','Macera'], d:'easy', pop:'high' },
  { id:'ftf-039', title:'Shrek', year:2001, region:'hollywood', categories:['Animasyon','Komedi'], d:'easy', pop:'high' },
  { id:'ftf-040', title:'The Lion King', year:1994, region:'hollywood', categories:['Animasyon','Dram'], d:'easy', pop:'high' },
  { id:'ftf-041', title:'Harry Potter and the Philosopher’s Stone', year:2001, region:'hollywood', categories:['Fantastik','Macera'], d:'easy', pop:'high' },
  { id:'ftf-042', title:'Harry Potter and the Prisoner of Azkaban', year:2004, region:'hollywood', categories:['Fantastik','Macera'], d:'medium', pop:'high' },
  { id:'ftf-043', title:'The Avengers', year:2012, region:'hollywood', categories:['Aksiyon','Bilim Kurgu'], d:'easy', pop:'high' },
  { id:'ftf-044', title:'Black Panther', year:2018, region:'hollywood', categories:['Aksiyon','Bilim Kurgu'], d:'medium', pop:'high' },
  { id:'ftf-045', title:'The Batman', year:2022, region:'hollywood', categories:['Aksiyon','Suç ve Polisiye'], d:'medium', pop:'high' },
  { id:'ftf-046', title:'The Wolf of Wall Street', year:2013, region:'hollywood', categories:['Dram','Komedi'], d:'hard', pop:'high' },
  { id:'ftf-047', title:'La La Land', year:2016, region:'hollywood', categories:['Romantik','Müzik'], d:'medium', pop:'high' },
  { id:'ftf-048', title:'The Conjuring', year:2013, region:'hollywood', categories:['Korku','Gerilim'], d:'medium', pop:'high' },
  { id:'ftf-049', title:'Django Unchained', year:2012, region:'hollywood', categories:['Dram','Aksiyon'], d:'hard', pop:'high' },
  { id:'ftf-050', title:'A.R.O.G.', year:2008, region:'tr', categories:['Türk Sineması','Komedi','Bilim Kurgu'], d:'medium', pop:'high' },
  { id:'ftf-051', title:'Kelebeğin Rüyası', year:2013, region:'tr', categories:['Türk Sineması','Dram'], d:'medium', pop:'high' },
  { id:'ftf-052', title:'Organize İşler', year:2005, region:'tr', categories:['Türk Sineması','Komedi'], d:'medium', pop:'high' },
  { id:'ftf-053', title:'Mucize', year:2015, region:'tr', categories:['Türk Sineması','Dram'], d:'medium', pop:'high' },
  { id:'ftf-054', title:'Recep İvedik', year:2008, region:'tr', categories:['Türk Sineması','Komedi'], d:'easy', pop:'high' }
  ,
  {id:'ftf-055',title:'Spider-Man: Across the Spider-Verse',year:2023,region:'hollywood',categories:['Animasyon','Aksiyon'],d:'medium',pop:'high'},
  {id:'ftf-056',title:'Zootopia',year:2016,region:'hollywood',categories:['Animasyon','Komedi'],d:'easy',pop:'high'},
  {id:'ftf-057',title:'Ratatouille',year:2007,region:'hollywood',categories:['Animasyon','Komedi'],d:'easy',pop:'high'},
  {id:'ftf-058',title:'WALL-E',year:2008,region:'hollywood',categories:['Animasyon','Bilim Kurgu'],d:'medium',pop:'high'},
  {id:'ftf-059',title:'Encanto',year:2021,region:'hollywood',categories:['Animasyon','Müzik'],d:'easy',pop:'high'},
  {id:'ftf-060',title:'How to Train Your Dragon',year:2010,region:'hollywood',categories:['Animasyon','Fantastik'],d:'easy',pop:'high'},
  {id:'ftf-061',title:'The Incredibles',year:2004,region:'hollywood',categories:['Animasyon','Aksiyon'],d:'easy',pop:'high'},
  {id:'ftf-062',title:'Monsters, Inc.',year:2001,region:'hollywood',categories:['Animasyon','Komedi'],d:'easy',pop:'high'},
  {id:'ftf-063',title:'Toy Story 3',year:2010,region:'hollywood',categories:['Animasyon','Macera'],d:'easy',pop:'high'},
  {id:'ftf-064',title:'Soul',year:2020,region:'hollywood',categories:['Animasyon','Dram'],d:'medium',pop:'high'},
  {id:'ftf-065',title:'Turning Red',year:2022,region:'hollywood',categories:['Animasyon','Komedi'],d:'medium',pop:'medium'},
  {id:'ftf-066',title:'The Super Mario Bros. Movie',year:2023,region:'hollywood',categories:['Animasyon','Macera'],d:'easy',pop:'high'},
  {id:'ftf-067',title:'Frozen',year:2013,region:'hollywood',categories:['Animasyon','Müzik'],d:'easy',pop:'high'},
  {id:'ftf-068',title:'Moana',year:2016,region:'hollywood',categories:['Animasyon','Macera'],d:'easy',pop:'high'},
  {id:'ftf-069',title:'Kung Fu Panda 4',year:2024,region:'hollywood',categories:['Animasyon','Aksiyon'],d:'medium',pop:'medium'},
  {id:'ftf-070',title:'Spider-Man: Far From Home',year:2019,region:'hollywood',categories:['Aksiyon','Suç ve Polisiye'],d:'medium',pop:'high'},
  {id:'ftf-071',title:'Doctor Strange in the Multiverse of Madness',year:2022,region:'hollywood',categories:['Aksiyon','Fantastik'],d:'medium',pop:'high'},
  {id:'ftf-072',title:'Guardians of the Galaxy Vol. 3',year:2023,region:'hollywood',categories:['Aksiyon','Bilim Kurgu'],d:'medium',pop:'high'},
  {id:'ftf-073',title:'Deadpool & Wolverine',year:2024,region:'hollywood',categories:['Aksiyon','Komedi'],d:'medium',pop:'high'},
  {id:'ftf-074',title:'Black Panther: Wakanda Forever',year:2022,region:'hollywood',categories:['Aksiyon','Fantastik'],d:'medium',pop:'high'},
  {id:'ftf-075',title:'Dune: Part Two',year:2024,region:'hollywood',categories:['Bilim Kurgu','Macera'],d:'medium',pop:'high'},
  {id:'ftf-076',title:'The Flash',year:2023,region:'hollywood',categories:['Aksiyon','Suç ve Polisiye'],d:'medium',pop:'high'},
  {id:'ftf-077',title:'Everything Everywhere All at Once',year:2022,region:'hollywood',categories:['Bilim Kurgu','Komedi'],d:'hard',pop:'high'},
  {id:'ftf-078',title:'Knives Out',year:2019,region:'hollywood',categories:['Gizem','Suç ve Polisiye'],d:'medium',pop:'high'},
  {id:'ftf-079',title:'The Menu',year:2022,region:'hollywood',categories:['Gerilim','Komedi'],d:'hard',pop:'medium'},
  {id:'ftf-080',title:'A Man Called Otto',year:2022,region:'hollywood',categories:['Dram','Komedi'],d:'medium',pop:'medium'},
  {id:'ftf-081',title:'Düğün Dernek',year:2013,region:'tr',categories:['Türk Sineması','Komedi'],d:'easy',pop:'high'},
  {id:'ftf-082',title:'Kardeşim Benim',year:2016,region:'tr',categories:['Türk Sineması','Komedi'],d:'medium',pop:'medium'},
  {id:'ftf-083',title:'Ahlat Ağacı',year:2018,region:'tr',categories:['Türk Sineması','Dram'],d:'hard',pop:'medium'},
  {id:'ftf-084',title:'Bergen',year:2022,region:'tr',categories:['Türk Sineması','Dram'],d:'medium',pop:'high'},
  {id:'ftf-085',title:'Ölümlü Dünya 2',year:2023,region:'tr',categories:['Türk Sineması','Komedi','Aksiyon'],d:'medium',pop:'high'}
];

function fold(s) {
  return String(s || '').toLocaleLowerCase('tr-TR').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

async function resolve(item, limit = 5) {
  try {
    const r = await frames.pick(item, Math.max(1, Math.min(5, limit)));
    if (!r.ok) return { ok: false, reason: r.reason, transient: r.transient };
    return { ok: true, title: item.title, year: item.year, frames: r.frames };
  } catch (error) {
    return { ok: false, reason: String(error && error.message || 'Film görselleri alınamadı').slice(0, 160) };
  }
}

const playable = item => frames.playable(item);
const warmup = opts => frames.warmup(catalog, opts);
const status = () => frames.status(catalog);
const probe = () => frames.probe();

// ---- Cevap takma adları (Türkçe dağıtım adları, kısa adlar, yaygın yazımlar) ----
// Oyuncular filmi Türkçe adıyla yazar; yalnızca özgün adı kabul etmek oyunu "bozuk" gösterir.
const ALIASES = {
  'ftf-001': ['Başlangıç'],
  'ftf-002': ['Kara Şövalye', 'Batman Kara Şövalye', 'Batman The Dark Knight'],
  'ftf-003': ['Yıldızlararası'],
  'ftf-004': ['Matrix'],
  'ftf-006': ['Jurasik Park'],
  'ftf-007': ['Yüzüklerin Efendisi', 'Yüzüklerin Efendisi Yüzük Kardeşliği', 'Yüzük Kardeşliği', 'Lord of the Rings', 'Fellowship of the Ring', 'LOTR'],
  'ftf-008': ['Ucuz Roman'],
  'ftf-009': ['Gladyatör'],
  'ftf-010': ['Esaretin Bedeli', 'Shawshank'],
  'ftf-011': ['Parazit'],
  'ftf-013': ['Büyük Budapeşte Oteli', 'Budapeşte Oteli', 'Grand Budapest'],
  'ftf-014': ['Çılgın Max', 'Çılgın Max Öfkeli Yollar', 'Mad Max', 'Fury Road'],
  'ftf-016': ['Truman Şov', 'Truman Show'],
  'ftf-017': ['Ruhların Kaçışı', 'Chihiro'],
  'ftf-019': ['Baba', 'Godfather'],
  'ftf-024': ['Gora'],
  'ftf-025': ['Winter Sleep'],
  'ftf-026': ['7. Koğuştaki Mucize', 'Yedinci Koğuştaki Mucize', '7 Koğuştaki Mucize', 'Miracle in Cell No 7', 'Miracle in Cell Number 7'],
  'ftf-029': ['Prestij'],
  'ftf-030': ['Dune Çöl Gezegeni', 'Çöl Gezegeni'],
  'ftf-033': ['Örümcek Adam Eve Dönüş Yok', 'Eve Dönüş Yok', 'Spiderman No Way Home', 'No Way Home'],
  'ftf-034': ['Yenilmezler Son Oyun', 'Son Oyun', 'Avengers Endgame', 'Endgame'],
  'ftf-035': ['Galaksinin Koruyucuları'],
  'ftf-036': ['Ters Yüz'],
  'ftf-037': ['Yukarı', 'Yukarı Bak'],
  'ftf-038': ['Kayıp Balık Nemo', 'Nemo'],
  'ftf-040': ['Aslan Kral'],
  'ftf-041': ['Harry Potter ve Felsefe Taşı', 'Felsefe Taşı', 'Harry Potter and the Sorcerer’s Stone', 'Sorcerer’s Stone', 'Philosopher’s Stone', 'Harry Potter 1'],
  'ftf-042': ['Harry Potter ve Azkaban Tutsağı', 'Azkaban Tutsağı', 'Prisoner of Azkaban', 'Harry Potter 3'],
  'ftf-043': ['Yenilmezler', 'Avengers'],
  'ftf-044': ['Kara Panter'],
  'ftf-045': ['Batman'],
  'ftf-046': ['Para Avcısı', 'Wall Street Kurdu'],
  'ftf-048': ['Korku Seansı', 'Conjuring'],
  'ftf-049': ['Zincirsiz Django', 'Zincirsiz', 'Django'],
  'ftf-050': ['Arog'],
  'ftf-051': ['The Butterfly’s Dream'],
  'ftf-055': ['Örümcek Adam Örümcek Evreninin Ötesinde', 'Örümcek Evreninin Ötesinde', 'Spiderman Across the Spider-Verse', 'Across the Spider-Verse', 'Spider-Verse'],
  'ftf-056': ['Zootropolis'],
  'ftf-057': ['Ratatuy'],
  'ftf-058': ['Walle'],
  'ftf-060': ['Ejderhanı Nasıl Eğitirsin'],
  'ftf-061': ['Muhteşem Aile', 'İnanılmaz Aile', 'Incredibles'],
  'ftf-062': ['Monsters Inc', 'Canavar Şirketi'],
  'ftf-063': ['Oyuncak Hikayesi 3', 'Oyuncak Hikayesi', 'Toy Story'],
  'ftf-064': ['Ruh'],
  'ftf-065': ['Kırmızı Alarm', 'Kızıl Alarm'],
  'ftf-066': ['Süper Mario Kardeşler Filmi', 'Super Mario Bros Filmi', 'Super Mario Bros', 'Süper Mario', 'Super Mario', 'Mario'],
  'ftf-067': ['Karlar Ülkesi'],
  'ftf-068': ['Moana Efsane Yolculuk'],
  'ftf-069': ['Kung Fu Panda'],
  'ftf-070': ['Örümcek Adam Evden Uzakta', 'Evden Uzakta', 'Spiderman Far From Home', 'Far From Home'],
  'ftf-071': ['Doktor Strange Çoklu Evren Çılgınlığında', 'Çoklu Evren Çılgınlığında', 'Multiverse of Madness', 'Doktor Strange 2', 'Doctor Strange 2', 'Doctor Strange', 'Doktor Strange'],
  'ftf-072': ['Galaksinin Koruyucuları 3', 'Galaksinin Koruyucuları Cilt 3', 'Guardians of the Galaxy 3', 'Guardians 3'],
  'ftf-073': ['Deadpool ve Wolverine', 'Deadpool 3'],
  'ftf-074': ['Kara Panter Wakanda Sonsuza Dek', 'Kara Panter 2', 'Black Panther 2', 'Wakanda Forever', 'Wakanda Sonsuza Dek'],
  'ftf-075': ['Dune 2', 'Dune Part 2', 'Dune İkinci Bölüm', 'Dune Çöl Gezegeni 2', 'Dune Çöl Gezegeni İkinci Bölüm'],
  'ftf-076': ['Flash'],
  'ftf-077': ['Her Şey Her Yerde Aynı Anda', 'Everything Everywhere', 'EEAAO'],
  'ftf-078': ['Bıçaklar Çekildi'],
  'ftf-079': ['Menü'],
  'ftf-080': ['Otto Adında Bir Adam', 'Otto'],
  'ftf-083': ['The Wild Pear Tree'],
  'ftf-054': ['Recep Ivedik'],
  'ftf-085': ['Ölümlü Dünya İki'],
};

const FILLER = new Set(['the', 'film', 'filmi', 'movie', 'bir', 'adli']);
const norm = s => fold(s).split(' ').filter(w => w && !FILLER.has(w)).join(' ');
const digitsOf = s => (String(s).match(/\d+/g) || []).join(',');

function lev(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

// Tahmin bir takma adla (boşluk/noktalama farkı ve küçük yazım hatası payıyla) eşleşiyorsa doğrudur.
// Devam filmlerini ayırmak için rakamlar birebir aynı olmalıdır ("Dune 2" ≠ "Dune").
function isCorrect(answers, rawGuess) {
  const guess = norm(rawGuess);
  if (!guess) return false;
  const gCompact = guess.replace(/ /g, '');
  const gDigits = digitsOf(guess);
  return (answers || []).some(ans => {
    const a = norm(ans);
    if (!a || digitsOf(a) !== gDigits) return false;
    if (guess === a) return true;
    const aCompact = a.replace(/ /g, '');
    if (gCompact === aCompact) return true;
    const tol = aCompact.length <= 5 ? 0 : aCompact.length <= 9 ? 1 : 2;
    if (tol && lev(gCompact, aCompact) <= tol) return true;
    // Üç ve daha çok kelimelik adlar, cümle içinde yazılsa da kabul edilir ("... filmi", "sanırım ...").
    const aTok = a.split(' ');
    if (aTok.length >= 3) return (' ' + guess + ' ').includes(' ' + a + ' ');
    return false;
  });
}

for (const item of catalog) {
  const names = [item.title, item.en, ...(ALIASES[item.id] || [])].filter(Boolean);
  item.answers = [...new Set(names)];
  // TMDB aramasında denenecek adlar (özgün ad + varsa İngilizce ad).
  item.search = [...new Set([item.en, item.title].filter(Boolean))];
}

module.exports = { catalog, resolve, fold, isCorrect, ALIASES, playable, warmup, status, probe, configured: frames.configured };
