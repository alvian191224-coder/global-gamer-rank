'use strict';
/**
 * Daftar awal (seed) kreator gaming. Isinya HANYA identitas (platform + handle), negara, kategori
 * dan analisis editorial. Tidak ada angka statistik di sini: subscriber, views, foto profil, tanggal
 * dibuat, dll. diambil dari API resmi saat sinkronisasi. Handle yang tidak dapat diverifikasi oleh API
 * otomatis ditandai "unresolved" dan disembunyikan dari ranking.
 *
 * `creativity` = penilaian editorial 0-100 (komponen "Creativity" 10%), bukan pengukuran otomatis.
 * Field `u` (uniqueness): g=game, s=gaya main & konsep, p=editing/streaming, v=kepribadian & komunikasi,
 * c=ciri komunitas, d=pembeda dari kreator lain.
 */
const REVIEWED = '2026-11-29';

const S = []; // entries
const add = (key, platform, handle, name, creator, country, cats, community, creativity, about, u, extra = {}) =>
  S.push({ key, platform, handle, name, creator, country, cats, community, creativity, about, u, ...extra });
const same = (key, platform, handle, name) => S.push({ key, platform, handle, name, same: true });

// ---------- Global / berbahasa Inggris ----------
add('pewdiepie', 'youtube', '@PewDiePie', 'PewDiePie', 'Felix Kjellberg', 'SE', ['variety', 'horror', 'minecraft'], 'Brofist / "6-year-old" Bro Army', 90,
  'Salah satu YouTuber gaming paling berpengaruh; berawal dari Let\'s Play horor dan komedi, kini juga memuat vlog dan esai.',
  { g: 'Horor, Minecraft (seri Hardcore), game indie dan meme-game', s: 'Let\'s Play komentar komedik; seri panjang dengan alur berkelanjutan', p: 'Editing cepat bergaya meme, zoom, efek suara ikonik', v: 'Sarkastik, spontan, banyak lelucon internal', c: 'Komunitas "Bro Army" dengan banyak inside joke', d: 'Pelopor format komentar-Let\'s Play komedik yang membentuk gaya YouTuber gaming generasi berikutnya' });
add('markiplier', 'youtube', '@markiplier', 'Markiplier', 'Mark Fischbach', 'US', ['horror', 'variety'], 'Markiplier fans', 90,
  'Kreator gaming yang dikenal lewat game horor dan indie, serta live stream amal skala besar.',
  { g: 'Horor & indie (Five Nights at Freddy\'s, Iron Lung), game komedi absurd', s: 'Reaksi berlebihan yang sangat ekspresif dengan narasi komedik', p: 'Editing bersih berfokus pada reaksi dan timing komedi', v: 'Teatrikal dan hangat, memberi ruang bagi karakter dan cerita', c: 'Penonton aktif dalam galang dana amal', d: 'Memadukan Let\'s Play horor dengan produksi film/serial dan penggalangan dana besar' });
add('jacksepticeye', 'youtube', '@jacksepticeye', 'Jacksepticeye', 'Seán McLoughlin', 'IE', ['horror', 'variety'], 'Septic Army', 85,
  'YouTuber gaming Irlandia dengan energi tinggi dan sapaan khas di awal video.',
  { g: 'Horor, indie, game komedi, serta game fisika absurd', s: 'Let\'s Play ber-energi tinggi dengan reaksi spontan', p: 'Intro berenergi, potongan cepat, logo Septic Eye Sam', v: 'Ramah, hiperaktif, terbuka soal kesehatan mental', c: 'Komunitas suportif dan kampanye amal', d: 'Sapaan "Top of the mornin\'" dan citra positif yang konsisten' });
add('dantdm', 'youtube', '@DanTDM', 'DanTDM', 'Daniel Middleton', 'GB', ['minecraft', 'roblox', 'fortnite'], 'Diamond Minecart family', 80,
  'Kreator gaming Inggris yang ramah keluarga; terkenal lewat Minecraft modded.',
  { g: 'Minecraft modded, Roblox, Fortnite', s: 'Petualangan berbasis cerita, sering dengan mod dan peta kustom', p: 'Produksi rapi dan ramah anak, tanpa konten dewasa', v: 'Antusias, positif, ramah keluarga', c: 'Penonton usia muda dan keluarga', d: 'Salah satu wajah utama gaming ramah keluarga di YouTube' });
add('dream', 'youtube', '@dream', 'Dream', 'Clay', 'US', ['minecraft'], 'Dream Team / Dream SMP', 90,
  'Kreator Minecraft yang dikenal lewat video Manhunt, speedrun, dan Dream SMP.',
  { g: 'Minecraft (Manhunt, speedrun, SMP)', s: 'Tantangan kompetitif dengan alur sinematik', p: 'Editing sinematik dengan pacing ketat, maskot tanpa wajah', v: 'Kompetitif dan percaya diri; karakter lebih ke persona', c: 'Fandom besar seputar SMP dan roleplay', d: 'Mempopulerkan format Minecraft Manhunt dan fandom roleplay SMP' });
add('tommyinnit', 'twitch', 'tommyinnit', 'TommyInnit', 'Thomas Simons', 'GB', ['minecraft', 'variety'], 'Tommy\'s Chaos Crew', 88,
  'Streamer Minecraft asal Inggris dengan gaya komedi kacau; bagian dari Dream SMP.',
  { g: 'Minecraft (SMP), game party, variety', s: 'Spontan dan kacau; sering menjadi pusat drama lucu', p: 'Streaming energik dengan interaksi cepat', v: 'Berisik, jenaka, tidak ragu menjadi bahan lelucon', c: 'Chat cepat, penuh meme dan inside joke', d: 'Energi komedi yang menonjol pada ekosistem SMP' });
same('tommyinnit', 'youtube', '@TommyInnit', 'TommyInnit');
add('mumbojumbo', 'youtube', '@MumboJumbo', 'Mumbo Jumbo', 'Oli White', 'GB', ['minecraft'], 'Hermitcraft viewers', 88,
  'Kreator Minecraft yang dikenal lewat redstone dan keanggotaan di server Hermitcraft.',
  { g: 'Minecraft (Hermitcraft, redstone, mekanisme)', s: 'Membangun mesin redstone dan tutorial yang mudah dipahami', p: 'Narasi tenang, visual bersih, penjelasan bertahap', v: 'Tenang, informatif, humor kering', c: 'Penonton yang menyukai teknik dan redstone', d: 'Menjelaskan redstone secara jernih dalam format serial' });
add('grian', 'youtube', '@Grian', 'Grian', 'Grian', 'GB', ['minecraft'], 'Hermitcraft viewers', 87,
  'Kreator Minecraft yang dikenal lewat arsitektur kreatif, prank, dan Hermitcraft.',
  { g: 'Minecraft (Hermitcraft, Life series)', s: 'Membangun kreatif dan menulis cerita di server multiplayer', p: 'Naratif, editing ringan, gameplay jadi cerita', v: 'Jenaka, kreatif, suka membuat kejutan untuk teman', c: 'Komunitas server dan fandom seri Life', d: 'Gaya bercerita arsitektur dan seri bertema yang kuat' });
add('lazarbeam', 'youtube', '@LazarBeam', 'LazarBeam', 'Lannan Eacott', 'AU', ['fortnite', 'variety'], 'LazarBeam fans', 78,
  'Kreator Australia yang dikenal lewat Fortnite dan video komedi.',
  { g: 'Fortnite, game party, variety', s: 'Gameplay kompetitif dikemas komedi', p: 'Editing cepat dengan lelucon visual', v: 'Santai dan humoris dengan aksen Australia', c: 'Penonton muda, banyak kolaborasi', d: 'Gabungan skill Fortnite dan komedi yang ringan' });
add('ninja', 'twitch', 'ninja', 'Ninja', 'Tyler Blevins', 'US', ['fortnite', 'variety'], 'Ninja Squad', 80,
  'Streamer dan pemain Fortnite yang mempopulerkan streaming game ke audiens arus utama.',
  { g: 'Fortnite, Apex Legends, variety', s: 'Kompetitif dan teknis; fokus pada skill', p: 'Streaming panjang dengan gameplay intens', v: 'Antusias dan kompetitif', c: 'Komunitas penggemar Fortnite global', d: 'Menjadi salah satu wajah pertama streaming gaming di arus utama' });
same('ninja', 'youtube', '@Ninja', 'Ninja');
add('shroud', 'twitch', 'shroud', 'shroud', 'Michael Grzesiek', 'CA', ['counter-strike', 'valorant', 'variety'], 'shroud community', 90,
  'Streamer FPS terkenal berkat aim dan game sense yang luar biasa.',
  { g: 'FPS: CS2/CS:GO, Valorant, PUBG, Escape from Tarkov', s: 'Bermain FPS di level kompetitif; tenang dan presisi', p: 'Stream tanpa gimmick, fokus gameplay', v: 'Tenang, kalem, jarang histeris', c: 'Penggemar FPS yang menghargai skill', d: 'Standar aim dan ketenangan yang jadi acuan komunitas FPS' });
same('shroud', 'youtube', '@shroud', 'shroud');
add('xqc', 'twitch', 'xqc', 'xQc', 'Félix Lengyel', 'CA', ['variety', 'esports'], 'xQc community', 80,
  'Streamer Kanada yang bermain berbagai game; terkenal dengan konten reaksi dan gameplay berenergi tinggi.',
  { g: 'Variety: FPS, Overwatch, game baru, GTA RP', s: 'Cepat dan reaktif; sering berpindah game', p: 'Stream sangat panjang dengan multitasking', v: 'Cepat bicara dan emosional', c: 'Chat sangat aktif dan penuh emote', d: 'Stream panjang dengan reaksi dan variasi konten ekstrem' });
same('xqc', 'kick', 'xqc', 'xQc');
add('pokimane', 'twitch', 'pokimane', 'Pokimane', 'Imane Anys', 'CA', ['variety'], 'Pokimane community', 78,
  'Streamer variety asal Kanada; dikenal lewat stream ramah dan kolaborasi lintas kreator.',
  { g: 'Variety: Valorant, League of Legends, game co-op', s: 'Santai dan interaktif', p: 'Stream penuh interaksi chat', v: 'Hangat dan ramah', c: 'Komunitas yang inklusif', d: 'Salah satu kreator perempuan paling berpengaruh di platform' });
add('valkyrae', 'twitch', 'valkyrae', 'Valkyrae', 'Rachell Hofstetter', 'US', ['variety'], 'Valkyrae community', 78,
  'Kreator variety yang dikenal lewat stream game kooperatif dan kolaborasi.',
  { g: 'Among Us, Valorant, game co-op', s: 'Kolaboratif dan menarik', p: 'Stream interaktif dengan teman', v: 'Hangat dan spontan', c: 'Komunitas suportif', d: 'Kolaborasi dan game sosial sebagai identitas kanal' });
same('valkyrae', 'youtube', '@Valkyrae', 'Valkyrae');
add('summit1g', 'twitch', 'summit1g', 'summit1g', 'Jaryd Lazar', 'US', ['counter-strike', 'variety'], 'summit1g community', 76,
  'Streamer FPS/variety yang dikenal lewat gameplay santai dan reaksi.',
  { g: 'FPS, Escape from Tarkov, variety', s: 'Fokus gameplay dengan komentar santai', p: 'Stream konsisten dan mudah diikuti', v: 'Santai dan humoris', c: 'Komunitas stabil', d: 'Konsistensi stream panjang dengan gaya santai' });
add('timthetatman', 'twitch', 'timthetatman', 'TimTheTatman', 'Timothy Betar', 'US', ['call-of-duty', 'variety'], 'Tatman community', 75,
  'Streamer yang dikenal lewat Call of Duty dan variety.',
  { g: 'Call of Duty, variety', s: 'Santai dan ramah', p: 'Stream konsisten dengan kolaborasi', v: 'Hangat dan humoris', c: 'Komunitas bersahabat', d: 'Persona ramah dan kolaboratif' });
add('lirik', 'twitch', 'lirik', 'LIRIK', 'Saqib Zahid', 'CA', ['variety', 'rpg'], 'LIRIK community', 78,
  'Streamer variety dengan stream panjang dan gaya komentar jenaka.',
  { g: 'RPG, game survival, variety', s: 'Stream panjang dengan reaksi spontan', p: 'Stream panjang konsisten', v: 'Santai dan humoris', c: 'Komunitas setia', d: 'Gaya bercerita saat bermain game panjang' });
add('tfue', 'twitch', 'tfue', 'Tfue', 'Turner Tenney', 'US', ['fortnite', 'call-of-duty'], 'Tfue community', 70,
  'Pemain Fortnite kompetitif dan streamer FPS.',
  { g: 'Fortnite, Call of Duty', s: 'Kompetitif dan teknis', p: 'Stream gameplay intens', v: 'Santai dan lugas', c: 'Penggemar Fortnite kompetitif', d: 'Reputasi kompetitif pada Fortnite' });
add('sykkuno', 'twitch', 'sykkuno', 'Sykkuno', 'Thomas Chen', 'US', ['variety', 'horror'], 'Sykkuno community', 82,
  'Streamer yang dikenal berkat gaya kalem dan kolaborasi game sosial.',
  { g: 'Among Us, game horor co-op, variety', s: 'Kolaboratif dengan reaksi jenaka', p: 'Stream santai tanpa gimmick', v: 'Pemalu, tulus, dan lucu', c: 'Komunitas suportif', d: 'Gaya kalem dan jujur di tengah dunia streaming yang riuh' });
same('sykkuno', 'youtube', '@Sykkuno', 'Sykkuno');
add('asmongold', 'twitch', 'asmongold', 'Asmongold', 'Zack Hoyt', 'US', ['wow', 'rpg', 'variety'], 'Asmongold community', 75,
  'Streamer yang dikenal lewat World of Warcraft dan reaksi tentang berita gaming.',
  { g: 'World of Warcraft, RPG, reaksi berita game', s: 'Reaksi dan komentar panjang tentang game', p: 'Stream panjang, banyak reaksi', v: 'Terbuka dan blak-blakan', c: 'Komunitas diskusi game', d: 'Komentar kritis tentang industri game' });
add('ludwig', 'twitch', 'ludwig', 'Ludwig', 'Ludwig Ahgren', 'US', ['variety'], 'Ludwig community', 85,
  'Streamer yang dikenal lewat eksperimen konten kreatif dan acara stream skala besar.',
  { g: 'Variety, game kompetitif ringan', s: 'Eksperimen format stream', p: 'Produksi kreatif dan acara besar', v: 'Jenaka dan antusias', c: 'Komunitas aktif', d: 'Inovasi format stream' });

// ---------- Spanyol / LatAm ----------
add('ibai', 'twitch', 'ibai', 'Ibai', 'Ibai Llanos', 'ES', ['variety', 'esports'], 'Ibai community', 92,
  'Streamer Spanyol; mantan komentator esports yang menyelenggarakan acara stream besar.',
  { g: 'Variety, esports, League of Legends, FPS', s: 'Penyelenggara acara stream skala besar', p: 'Produksi acara live', v: 'Hangat, jenaka, bahasa Spanyol', c: 'Komunitas berbahasa Spanyol', d: 'Menjadikan stream sebagai acara massal seperti La Velada del Año' });
same('ibai', 'youtube', '@ibai', 'Ibai');
add('thegrefg', 'twitch', 'thegrefg', 'TheGrefg', 'David Cánovas', 'ES', ['fortnite', 'variety'], 'Grefg community', 80,
  'Streamer Spanyol yang dikenal lewat Fortnite dan rekor penonton puncak Twitch pada 2021.',
  { g: 'Fortnite, variety', s: 'Kompetitif, reveal besar', p: 'Stream event dengan hype tinggi', v: 'Energi tinggi', c: 'Komunitas Spanyol/LatAm', d: 'Rekor penonton puncak Twitch saat itu' });
same('thegrefg', 'youtube', '@TheGrefg', 'TheGrefg');
add('auronplay', 'twitch', 'auronplay', 'AuronPlay', 'Raúl Álvarez', 'ES', ['variety', 'horror'], 'Auron community', 85,
  'Streamer Spanyol dengan humor satir; bermain berbagai game.',
  { g: 'Variety, horor, game parodi', s: 'Humor satir dan komentar', p: 'Stream santai dengan potongan komedi', v: 'Satir, kering, spontan', c: 'Komunitas Spanyol', d: 'Humor satir yang khas' });
add('rubius', 'youtube', '@Rubius', 'Rubius', 'Rubén Doblas', 'ES', ['variety', 'minecraft'], 'Rubius fans', 82,
  'Kreator Spanyol yang dikenal lewat video gaming komedi.',
  { g: 'Variety, Minecraft, game komedi', s: 'Komentar komedik', p: 'Editing cepat', v: 'Absurd dan jenaka', c: 'Komunitas Spanyol/LatAm', d: 'Gaya komedi absurd' });
add('vegetta777', 'youtube', '@VEGETTA777', 'Vegetta777', 'Samuel de Luque', 'ES', ['minecraft', 'variety'], 'Vegetta fans', 80,
  'Kreator Spanyol yang dikenal lewat seri Minecraft panjang.',
  { g: 'Minecraft, variety', s: 'Seri berbasis cerita dan kolaborasi', p: 'Editing terstruktur untuk serial', v: 'Ramah dan antusias', c: 'Komunitas Spanyol/LatAm', d: 'Seri Minecraft berjalan panjang' });
add('willyrex', 'youtube', '@Willyrex', 'Willyrex', 'Guillermo Díaz', 'ES', ['minecraft', 'variety'], 'Willyrex fans', 75,
  'Kreator Spanyol yang dikenal lewat Minecraft dan variety.',
  { g: 'Minecraft, variety', s: 'Seri dan kolaborasi', p: 'Editing terstruktur', v: 'Ramah', c: 'Komunitas Spanyol', d: 'Kolaborasi Minecraft di dunia berbahasa Spanyol' });
add('mikecrack', 'youtube', '@mikecrack', 'Mikecrack', 'Miguel Ángel', 'ES', ['roblox', 'minecraft'], 'Compadretes', 78,
  'Kreator Spanyol yang dikenal lewat konten ramah anak berbasis karakter.',
  { g: 'Roblox, Minecraft', s: 'Konten berbasis karakter dan animasi', p: 'Animasi dan editing berwarna', v: 'Ramah anak', c: 'Penonton muda', d: 'Konten karakter bergaya animasi' });
add('fernanfloo', 'youtube', '@Fernanfloo', 'Fernanfloo', 'Luis Fernando Flores', 'SV', ['variety', 'roblox'], 'Fernanfloo fans', 85,
  'Kreator El Salvador yang menjadi salah satu YouTuber gaming terbesar di dunia berbahasa Spanyol.',
  { g: 'Variety, simulasi, Roblox', s: 'Reaksi komedik dan skit', p: 'Editing komedi dan animasi', v: 'Teatrikal', c: 'Komunitas LatAm', d: 'Gaya komedi fisik pada gaming' });

// ---------- Brasil ----------
add('gaules', 'twitch', 'gaules', 'Gaules', 'Alexandre Borba', 'BR', ['counter-strike', 'esports'], 'Nação Gaules', 90,
  'Streamer Brasil yang dikenal lewat Counter-Strike dan siaran turnamen.',
  { g: 'Counter-Strike, esports', s: 'Komentator dan analis turnamen', p: 'Siaran turnamen dan watch-party', v: 'Ekspresif dan emosional', c: 'Komunitas CS Brasil', d: 'Siaran watch-party turnamen CS dalam bahasa Portugis' });
same('gaules', 'youtube', '@Gaules', 'Gaules');
add('alanzoka', 'twitch', 'alanzoka', 'Alanzoka', 'Alan Ferreira', 'BR', ['horror', 'variety'], 'Alanzoka community', 82,
  'Streamer Brasil yang dikenal lewat game horor dan indie.',
  { g: 'Horor, indie, variety', s: 'Reaksi dan komentar', p: 'Stream santai', v: 'Hangat dan humoris', c: 'Komunitas Brasil', d: 'Bermain game kecil dan indie dengan reaksi tulus' });
add('cellbit', 'youtube', '@Cellbit', 'Cellbit', 'Rodrigo Coelho', 'BR', ['minecraft', 'rpg', 'horror'], 'Cellbit fans', 92,
  'Kreator Brasil yang dikenal lewat Minecraft dan produksi RPG cerita.',
  { g: 'Minecraft, RPG naratif', s: 'Cerita terstruktur dan RPG meja', p: 'Produksi naratif', v: 'Imajinatif', c: 'Komunitas Brasil', d: 'Menggabungkan permainan dan penceritaan' });

// ---------- Indonesia ----------
add('jessnolimit', 'youtube', '@JessNoLimit', 'Jess No Limit', 'Jess No Limit', 'ID', ['mobile-legends', 'variety'], 'Jess fans', 75,
  'Kreator Indonesia yang dikenal lewat Mobile Legends.',
  { g: 'Mobile Legends, variety', s: 'Gameplay kompetitif dengan komentar', p: 'Editing ringan', v: 'Santai', c: 'Komunitas Indonesia', d: 'Fokus pada Mobile Legends untuk audiens Indonesia' });
add('windahbasudara', 'youtube', '@WindahBasudara', 'Windah Basudara', 'Windah Basudara', 'ID', ['variety', 'horror', 'minecraft'], 'Basudara', 78,
  'Kreator gaming Indonesia dengan gaya komentar jenaka.',
  { g: 'Variety, horor, Minecraft', s: 'Reaksi komedik', p: 'Editing komedi', v: 'Humoris', c: 'Komunitas Indonesia', d: 'Humor khas pada konten game Indonesia' });
add('miawaug', 'youtube', '@MiawAug', 'MiawAug', 'MiawAug', 'ID', ['minecraft', 'roblox', 'variety'], 'MiawAug fans', 75,
  'Kreator gaming Indonesia.',
  { g: 'Minecraft, Roblox, variety', s: 'Seri dan reaksi', p: 'Editing ringan', v: 'Santai', c: 'Komunitas Indonesia', d: 'Konten variety untuk audiens Indonesia' });
add('frostdiamond', 'youtube', '@FrostDiamond', 'Frost Diamond', 'Frost Diamond', 'ID', ['minecraft', 'variety'], 'Frost fans', 72,
  'Kreator gaming Indonesia.',
  { g: 'Minecraft, variety', s: 'Seri dan petualangan', p: 'Editing standar', v: 'Santai', c: 'Komunitas Indonesia', d: 'Konten Minecraft berbahasa Indonesia' });

// ---------- India ----------
add('totalgaming', 'youtube', '@TotalGaming093', 'Total Gaming', 'Ajay', 'IN', ['free-fire', 'variety'], 'Total Gaming fans', 75,
  'Kreator India yang dikenal lewat Free Fire dan variety berbahasa Hindi.',
  { g: 'Free Fire, variety', s: 'Gameplay dan reaksi', p: 'Editing sederhana', v: 'Santai', c: 'Komunitas India', d: 'Konten Free Fire berbahasa Hindi' });
add('technogamerz', 'youtube', '@TechnoGamerzOfficial', 'Techno Gamerz', 'Ujjwal Chaurasia', 'IN', ['gta', 'minecraft'], 'Techno Gamerz fans', 75,
  'Kreator India yang dikenal lewat GTA dan Minecraft berbahasa Hindi.',
  { g: 'GTA V, Minecraft', s: 'Seri dan komentar', p: 'Editing standar', v: 'Santai', c: 'Komunitas India', d: 'Seri GTA/Minecraft berbahasa Hindi' });
add('mortal', 'youtube', '@S8ULMortal', 'MortaL', 'Naman Mathur', 'IN', ['pubg', 'esports'], 'S8UL community', 72,
  'Kreator India yang dikenal lewat PUBG/BGMI.',
  { g: 'PUBG/BGMI', s: 'Kompetitif dan komentar', p: 'Stream dan highlight', v: 'Santai', c: 'Komunitas BGMI', d: 'Identitas kuat pada BGMI' });
add('dynamo', 'youtube', '@DynamoGaming', 'Dynamo Gaming', 'Aditya Sawant', 'IN', ['gta', 'pubg'], 'Dynamo fans', 72,
  'Kreator India yang dikenal lewat GTA Roleplay dan PUBG.',
  { g: 'GTA RP, PUBG', s: 'Roleplay dan komentar', p: 'Stream/edit', v: 'Santai', c: 'Komunitas India', d: 'Roleplay GTA berbahasa Hindi' });

// ---------- Eropa lain / Asia lain ----------
add('gronkh', 'youtube', '@Gronkh', 'Gronkh', 'Erik Range', 'DE', ['variety', 'minecraft', 'rpg'], 'Gronkh community', 85,
  'Salah satu Let\'s Player Jerman paling lama dan berpengaruh.',
  { g: 'Minecraft, RPG, variety', s: 'Let\'s Play panjang dan santai', p: 'Rekaman panjang dan sedikit gimmick', v: 'Tenang dan ramah', c: 'Komunitas Jerman yang luas', d: 'Gaya Let\'s Play panjang bernuansa santai dan nyaman' });
add('squeezie', 'youtube', '@Squeezie', 'Squeezie', 'Lucas Hauchard', 'FR', ['minecraft', 'gta', 'variety'], 'Squeezie community', 85,
  'YouTuber Prancis yang memulai dari gaming dan menjadi figur hiburan terkemuka.',
  { g: 'Minecraft, GTA, variety', s: 'Komedi dan acara', p: 'Produksi tinggi', v: 'Jenaka', c: 'Komunitas Prancis', d: 'Memadukan gaming dan acara hiburan besar' });
add('michou', 'youtube', '@Michou', 'Michou', 'Michaël Gilet', 'FR', ['fortnite', 'minecraft'], 'Michou fans', 70,
  'Kreator Prancis dengan konten gaming dan hiburan.',
  { g: 'Fortnite, Minecraft', s: 'Komedi dan seri', p: 'Editing cepat', v: 'Jenaka', c: 'Komunitas Prancis', d: 'Gaya komedi sebagai identitas' });
add('gotaga', 'youtube', '@Gotaga', 'Gotaga', 'Corentin Houssein', 'FR', ['call-of-duty', 'valorant', 'fortnite'], 'Gotaga community', 80,
  'Kreator Prancis dengan latar belakang FPS kompetitif.',
  { g: 'Call of Duty, Valorant, Fortnite', s: 'FPS kompetitif', p: 'Stream/edit', v: 'Tenang', c: 'Komunitas FPS Prancis', d: 'Reputasi kuat pada FPS di dunia Francophone' });
add('zerator', 'twitch', 'zerator', 'ZeratoR', 'Adrien Nougaret', 'FR', ['variety', 'esports'], 'ZeratoR community', 85,
  'Streamer Prancis yang dikenal lewat ZEvent, acara amal stream.',
  { g: 'Variety', s: 'Acara amal', p: 'Stream event', v: 'Hangat', c: 'Komunitas Prancis', d: 'Acara amal stream skala nasional' });
add('hikakingames', 'youtube', '@HikakinGames', 'HikakinGames', 'Hikakin', 'JP', ['variety'], 'Hikakin fans', 78,
  'Kanal gaming dari kreator Jepang.',
  { g: 'Variety', s: 'Gameplay dan komentar', p: 'Editing cerah', v: 'Ceria', c: 'Komunitas Jepang', d: 'Kanal gaming dari figur YouTube Jepang' });
add('zbingz', 'youtube', '@ZbingZ', 'Zbing Z.', 'Zbing Z.', 'TH', ['horror', 'variety'], 'Zbing fans', 75,
  'Kreator Thailand yang dikenal lewat konten gaming komedi.',
  { g: 'Horor, variety', s: 'Komedi', p: 'Editing komedi', v: 'Ceria', c: 'Komunitas Thailand', d: 'Humor khas Thailand' });

// Profil editorial "basic": informasi editorial kami masih terbatas, jadi skor Creativity dikosongkan
// (tidak dikarang) dan UI menampilkan lencana. Analisis berbasis data tetap muncul setelah sinkronisasi.
const BASIC = new Set(['jessnolimit', 'windahbasudara', 'miawaug', 'frostdiamond', 'totalgaming', 'technogamerz', 'mortal',
  'dynamo', 'hikakingames', 'zbingz', 'michou', 'willyrex', 'mikecrack', 'tfue', 'timthetatman', 'summit1g', 'lirik', 'gotaga',
  'alanzoka', 'lazarbeam', 'rubius', 'vegetta777']);
for (const e of S) { if (!e.same && BASIC.has(e.key)) { e.creativity = null; e.level = 'basic'; } }

module.exports = { SEED: S, REVIEWED };
