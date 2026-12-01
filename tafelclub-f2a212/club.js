"use strict";

const NAME = "Els";
const icons = {
  star: '<path d="m12 3 2.8 5.65 6.2.9-4.5 4.4 1.06 6.2L12 17.22l-5.56 2.93 1.06-6.2L3 9.55l6.2-.9z"/>',
  play: '<path fill="currentColor" d="M8 5.5v13l10-6.5z"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  bulb: '<path d="M9 18h6m-5 3h4m-5-6a6 6 0 1 1 6 0v3H9z"/>',
  print: '<path d="M6 9V3h12v6M6 17H3v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6h-3M6 14h12v7H6zM17 12h1"/>',
  back: '<path d="m12 5-7 7 7 7M5 12h14"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  test: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 12l2 2 4-4"/>',
  shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="m17 9 5 6M22 9l-5 6"/>',
  backspace: '<path d="M21 5H9l-6 7 6 7h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1z"/><path d="m12 9 6 6M18 9l-6 6"/>',
  skip: '<path d="M5 5l8 7-8 7zM16 5v14"/>',
  retry: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>',
  medal: '<circle cx="12" cy="9" r="6"/><path d="m8.5 13.5-1.5 8 5-3 5 3-1.5-8"/>',
  lock: '<rect x="6" y="10" width="12" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  fire: '<path d="M12 22c4 0 7-2.7 7-7 0-3.4-2.1-5.6-3.6-7.2-.3 1.7-1.2 3-2.4 3.4.3-3.3-1.3-6.6-4-9.2.1 3.2-1.6 5.3-3.2 7.1C4.6 10.5 5 12.6 5 15c0 4.3 3 7 7 7z"/>',
  gift: '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8S10.5 3 7.5 4 9 8 12 8zm0 0s1.5-5 4.5-4S15 8 12 8z"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 17v3h16v-3"/>',
  upload: '<path d="M12 15V3m-5 5 5-5 5 5M4 17v3h16v-3"/>'
};

const tables = [2, 3, 4, 5, 6, 7, 8, 9, 10];
const multipliers = [2, 3, 4, 5, 6, 7, 8, 9, 10];
const hardTables = [6, 7, 8, 9];
const SPRINT_SECONDS = 60;
const SPRINT_STAR = 20;
const PRACTICE_STAR = 8;
const starKinds = ["practice", "sprint", "quiz"];
const mixes = {
  all: { title: "Alles door elkaar", short: "Tafels 2 tot en met 10", tables },
  hard: { title: "Lastige tafels", short: "6, 7, 8 en 9 door elkaar", tables: hardTables }
};
const starTiles = [...tables, "hard", "all"];

// Each table has a buddy and, once all three stars are in, an XL squishy.
const buddies = {
  2: ["puppy", "Pip"], 3: ["slime", "Slijmbobbel"], 4: ["ghost", "Boe"], 5: ["donut", "Donut Disco"],
  6: ["glitter", "Glitterpot"], 7: ["star", "Supernova"], 8: ["axolotl", "Axo"], 9: ["bunny", "Bunny Rebel"],
  10: ["planet", "Planeet Plop"], hard: ["club/ruimteblob", "Ruimteblob"], all: ["club/pip-in-de-mix", "Pip"]
};
const xls = {
  2: ["club/cupcake-xl", "Cupcake XL"], 3: ["club/appelslijm-xl", "Appelslijm XL"], 4: ["club/walvis-xl", "Glimmerwalvis XL"],
  5: ["club/ruimte-donut-xl", "Ruimtedonut XL"], 6: ["club/glitterpot-xl", "Glitterpot XL"], 7: ["club/aardbeienplop-xl", "Aardbeienplop XL"],
  8: ["club/axo-xl", "Axo XL"], 9: ["club/boba-xl", "Boba Blub XL"], 10: ["club/regenboogwolk-xl", "Regenboogwolk XL"]
};
// One spin of the lucky machine for every star.
const minis = [
  ["skate-pip", "Skate-Pip"], ["axo-met-sterren", "Axo met sterren"], ["rol-dino", "Rol-dino"], ["bunny-bliksem", "Bunny Bliksem"],
  ["pip-in-de-mix", "Pip met koptelefoon"], ["boe-op-loge", "Boetje"], ["nachtpoes", "Nachtpoes"], ["ruimteblob", "Ruimteblob"],
  ["vleermuis-mochi", "Vleermuis Mochi"], ["capybara-in-hoodie", "Capybara in hoodie"], ["blueberry-blob", "Blueberry Blob"],
  ["haai-mochi", "Haai Mochi"], ["boba-kameleon", "Boba-kameleon"], ["panda-patch", "Panda Patch"], ["sproetenzwam", "Sproetenzwam"],
  ["ster-octopus", "Ster-octopus"], ["cupcake-beertje", "Cupcake-beertje"], ["llama-met-beat", "Llama met een beat"],
  ["mint-melkpakje", "Mint-melkpakje"], ["jelly-raket", "Jelly-raket"], ["pinguin-met-pet", "Pinguïn met pet"],
  ["gym/bunny-op-de-vloer", "Bunny Bo"], ["gym/beertje-koprol", "Beertje Rol"], ["gym/foxy-radslag", "Foxy"],
  ["gym/handstand-kat", "Kat Kiki"], ["gym/kat-aan-de-brug", "Mint-kat"], ["gym/turnster", "Sterretje"]
];
const miniArt = id => id.includes("/") ? id : `club/${id}`;
const badges = [
  ["first-star", "strikverrassing", "Eerste ster", "Verdien je eerste ster."],
  ["streak5", "regenboogmaan", "Vijf op een rij", "Vijf sommen achter elkaar meteen goed."],
  ["streak10", "gym/pips-turnster", "Tien op een rij", "Tien sommen achter elkaar meteen goed."],
  ["perfect", "gym/turnmedaille", "Toetskampioen", "Haal 10 van de 10 in een toets."],
  ["rocket", "planeet-pink", "Raketsnel", "Doe 15 sommen goed in een snelle ronde."],
  ["days3", "gym/turntas", "Doorzetter", "Oefen op 3 verschillende dagen."],
  ["fixed10", "slimeschat", "Foutjesjager", "Werk 10 foutjes weg."],
  ["hard3", "gym/pip-op-het-podium", "Podiumplek", "Haal de drie sterren bij Lastige tafels."],
  ["rounds25", "gym/squishy-turnbeker", "Clubheld", "Maak 25 rondjes af."],
  ["diploma", "squishykroon", "Tafeldiploma", "Haal je tafeldiploma."]
];
const badgeArt = name => name.includes("/") ? name : `club/${name}`;
const cheers = [
  ...["slime-high-five", "rollende-pip", "glitter-supernova", "disco-dottie", "hartje-met-bril", "confettiplop"].map(id => `club/${id}`),
  ...["dino-landt", "kikker-klapt", "turnster", "bunny-op-de-vloer", "handstand-kat"].map(id => `gym/${id}`)
];
const countStickers = [
  [1, "puppy", "Pip de puppy"], [2, "slime", "Slijmbobbel"], [3, "star", "Supernova"], [4, "jar", "Jelly Pot"],
  [5, "donut", "Donut Disco"], [6, "ghost", "Boe & Blauw"], [7, "shades", "Chille Choco"], [8, "glitter", "Glitterpot"],
  [10, "paw", "Pootjespower"], [12, "bunny", "Bunny Rebel"], [14, "axolotl", "Axo de Axolotl"], [16, "berry", "Aardbei-ijs"],
  [19, "planet", "Planeet Plop"], [22, "shroom", "Slijmzwam"], [26, "trophy", "De gouden Pip"]
];
const SHINY_EVERY = 3;
const lastSticker = countStickers.at(-1)[0];
const COLLECTION = countStickers.length + minis.length + tables.length + badges.length;

const artTone = {
  axolotl: "#a8e2fc", berry: "#fdaecc", bunny: "#fdcfbf", donut: "#feefbc", ghost: "#d6edfd", glitter: "#c9fad7",
  jar: "#e3d6fc", mark: "#fed8e7", paw: "#dbbdfc", planet: "#dbc4fd", puppy: "#fed9ce", shades: "#feb49b",
  shroom: "#cafbd8", slime: "#d5f2d1", star: "#fed8e7", trophy: "#fdec99",
  "club/slime-high-five": "#d8fbc4", "club/gouden-pootjestopper": "#fdeb99", "club/rollende-pip": "#fec5b2",
  "club/glitter-supernova": "#eacbfd", "club/confettiplop": "#baf5ee", "club/hartje-met-bril": "#fec0cb",
  "club/sterrenstapel": "#cce1fd", "club/medaille-van-pip": "#edccfc", "club/disco-dottie": "#fed2c5",
  "club/appelslijm-xl": "#bdf3db", "club/axo-xl": "#d0c3fc", "club/regenboogwolk-xl": "#b1e4fc",
  "club/aardbeienplop-xl": "#fabdd5", "club/glitterpot-xl": "#fecfcd", "club/walvis-xl": "#b5f5fc",
  "club/cupcake-xl": "#fdd6ce", "club/boba-xl": "#e9c3ef", "club/ruimte-donut-xl": "#feeed5",
  "club/skate-pip": "#fed2bd", "club/axo-met-sterren": "#bef3ca", "club/rol-dino": "#e6bcef",
  "club/bunny-bliksem": "#fdc3e3", "club/pip-in-de-mix": "#e0befc", "club/boe-op-loge": "#bde3fd",
  "club/nachtpoes": "#feccec", "club/ruimteblob": "#b8e3fc", "club/vleermuis-mochi": "#fdf2b2",
  "club/lampje-aan": "#fdeba1", "club/sterrenspeurder": "#b5fbd4", "club/denkpup": "#fdcdbe",
  "club/roze-gummie": "#fecde6", "club/slaapster": "#bae5fd", "club/het-kladblok": "#cdfce4",
  "club/pip-legt-uit": "#fed4bb", "club/squishy-route": "#e0bffd", "club/strikverrassing": "#e6c4fc",
  "club/mini-geluksmachine": "#fdccc6", "club/slimeschat": "#cbfccb", "club/pips-tasje": "#fec6e8",
  "club/regenboogmaan": "#c3d9fc", "club/slakkenschelp": "#b2f6f0", "club/groene-pootjeshanger": "#feedb4",
  "club/planeet-pink": "#eacafd", "club/squishykroon": "#fdc1e0", "club/capybara-in-hoodie": "#c9fbdb",
  "club/blueberry-blob": "#fec8e9", "club/haai-mochi": "#bbe2fd", "club/boba-kameleon": "#fefccb",
  "club/panda-patch": "#cad8fd", "club/sproetenzwam": "#cafbe5", "club/ster-octopus": "#fef8bf",
  "club/cupcake-beertje": "#fed4e4", "club/llama-met-beat": "#e6cbfc", "club/mint-melkpakje": "#fdd7c6",
  "club/jelly-raket": "#bff7f9", "club/pinguin-met-pet": "#fdfac3",
  "gym/pip-op-de-balk": "#e9b3e0", "gym/kat-aan-de-brug": "#caf7e1", "gym/bunny-op-de-vloer": "#f0c7d4",
  "gym/beertje-koprol": "#c7d7fd", "gym/foxy-radslag": "#fdccbf", "gym/handstand-kat": "#e1c5fc",
  "gym/axos-sprong": "#dfc0fc", "gym/dino-landt": "#d6c4d6", "gym/krijtpootjes": "#feed99",
  "gym/turnmedaille": "#fdc9b9", "gym/squishy-turnbeker": "#fdeb99", "gym/pip-op-het-podium": "#bff7cc",
  "gym/turntas": "#fdc5e1", "gym/turnlusjes": "#dbc2fb", "gym/kikker-klapt": "#c5f9de",
  "gym/pauze-met-ster": "#dfc0fc", "gym/turnster": "#adf4f8", "gym/pips-turnster": "#fec0de"
};
const artInk = {
  axolotl: "#155a86", berry: "#8f1747", bunny: "#8a3a22", donut: "#7a5200", ghost: "#1d5487", glitter: "#1f6b3c",
  jar: "#4f2aa0", mark: "#9a1859", paw: "#5b2aa6", planet: "#5326a3", puppy: "#8a3d22", shades: "#8a2f12",
  shroom: "#1f6b3c", slime: "#2c6a1f", star: "#9a1859", trophy: "#7a5a00"
};
function inkOf(name) {
  if (artInk[name]) return artInk[name];
  const hex = artTone[name];
  if (!hex) return "#4a2a8a";
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return `hsl(${Math.round((h * 60 + 360) % 360)} 70% 27%)`;
}
const modes = {
  practice: { title: "Oefenen", art: "gym/krijtpootjes", icon: "play", text: "10 sommen. Lukt het niet meteen? Dan krijg je een tip.", star: `Ster bij ${PRACTICE_STAR} of meer meteen goed` },
  sprint: { title: "Snelle ronde", art: "gym/axos-sprong", icon: "bolt", text: "1 minuut. Hoeveel sommen kun jij goed doen?", star: `Ster bij ${SPRINT_STAR} goed in 1 minuut` },
  quiz: { title: "Toets", art: "gym/pip-op-de-balk", icon: "test", text: "10 sommen zonder hulp. De antwoorden zie je aan het eind.", star: "Ster bij 10 van de 10 goed" },
  review: { title: "Foutjes oefenen", art: "club/roze-gummie", icon: "retry", text: "Sommen die eerder lastig waren." }
};
const tricks = {
  2: ["Verdubbelen", "Tel het getal bij zichzelf op.", "7 × 2 = 7 + 7 = 14"],
  3: ["Dubbel plus één", "Reken eerst × 2 en tel het getal er nog één keer bij.", "7 × 3 = 14 + 7 = 21"],
  4: ["Dubbel dubbel", "Verdubbel het getal en verdubbel dan nog een keer.", "7 × 4 → 14 → 28"],
  5: ["De helft van × 10", "Reken × 10 en neem de helft.", "7 × 5 = 70 : 2 = 35"],
  6: ["× 5 plus één", "Reken × 5 en tel het getal er nog één keer bij.", "7 × 6 = 35 + 7 = 42"],
  7: ["× 5 plus × 2", "Splits de 7 in 5 en 2. Tel de twee uitkomsten op.", "8 × 7 = 40 + 16 = 56"],
  8: ["Drie keer dubbel", "Verdubbel het getal drie keer achter elkaar.", "7 × 8 → 14 → 28 → 56"],
  9: ["× 10 min één", "Reken × 10 en haal het getal er één keer af.", "7 × 9 = 70 − 7 = 63"],
  10: ["Nul erachter", "Zet een 0 achter het getal.", "7 × 10 = 70"]
};
const praises = ["Goed zo!", `Goed zo, ${NAME}!`, "Yes, klopt!", "Topper!", `Knap hoor, ${NAME}!`, "Helemaal goed!", "Slijmerig goed!", "Precies!", "Squishy-sterk!", "Wauw!", `Lekker bezig, ${NAME}!`, "Raak!", "Boem, goed!"];
const streakPraise = { 3: `Drie op een rij, ${NAME}!`, 5: "Vijf op een rij! Je bent on fire!", 8: `Acht op een rij! Niet te stoppen, ${NAME}!`, 10: "Tien op een rij! Kampioen!", 15: `Vijftien op een rij! ${NAME} is onverslaanbaar!` };
const notYet = ["Nog niet.", "Bijna!", `Probeer nog eens, ${NAME}.`];

const storageKey = "tafelclub-v2";
const fresh = () => ({ rounds: 0, lastTable: 0, review: {}, stars: {}, best: {}, sound: true, minis: [], spins: 0, badges: [], days: [], fixed: 0, bestStreak: 0, seenItems: null });
let progress = fresh();
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
  if (saved && typeof saved === "object") progress = { ...progress, ...saved };
} catch {
  // The club stays playable when browser storage is unavailable.
}
const main = document.querySelector("main");
const dialog = document.querySelector("#dialog");
const dialogContent = document.querySelector("#dialog-content");
const touch = matchMedia("(pointer: coarse)").matches;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let route = { page: "home" };
let round;
let result;
let modal = {};
let modalTrigger;
let interrupted;
let audio;
let rewardQueue = [];
let storageKept = false;

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    // Progress stays available for this visit.
  }
}
const $ = selector => document.querySelector(selector);
const pick = items => items[Math.floor(Math.random() * items.length)];
function shuffled(items) {
  const values = [...items];
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}
function svg(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] ?? ""}</svg>`;
}
function icon(name) {
  return `<span aria-hidden="true" data-icon="${name}">${svg(name)}</span>`;
}
function button(label, action, style = "secondary", symbol = "", attrs = "") {
  return `<button type="button" class="button ${style}" data-action="${action}" ${attrs}>${symbol ? icon(symbol) : ""}<span>${label}</span></button>`;
}
function artSrc(name) {
  return `assets/${name}.jpg`;
}
function art(name, className = "", lazy = true) {
  return `<img class="${className}" src="${artSrc(name)}" alt="" draggable="false" ${lazy ? 'loading="lazy"' : 'fetchpriority="high"'}>`;
}
function toneOf(name) {
  return `--tone:${artTone[name] ?? "#efe6fb"};--tone-ink:${inkOf(name)}`;
}
function starIcon(on) {
  return `<span class="star ${on ? "on" : ""}" aria-hidden="true">${svg("star")}</span>`;
}
const rondjes = count => count === 1 ? "rondje" : "rondjes";
const draaien = count => count === 1 ? "draai" : "draaien";
const keyFor = ({ n, b }) => `${n}:${b}`;
const isMix = n => n in mixes;
const nameOf = n => mixes[n]?.title ?? `Tafel van ${n}`;
const theName = n => isMix(n) ? mixes[n].title.toLowerCase() : `de tafel van ${n}`;
const display = q => q.flip ? `${q.n} × ${q.b}` : `${q.b} × ${q.n}`;
const starsOf = n => progress.stars[n] ?? {};
const starCount = n => starKinds.filter(kind => starsOf(n)[kind]).length;
const starTotal = () => starTiles.reduce((sum, n) => sum + starCount(n), 0);
const diplomaDone = () => starCount("all") === 3;
const unlockedCount = (rounds = progress.rounds) => countStickers.filter(sticker => rounds >= sticker[0]).length;
const shinyCount = (rounds = progress.rounds) => Math.min(countStickers.length, Math.max(0, Math.floor((rounds - lastSticker) / SHINY_EVERY)));
const reviewKeys = () => Object.keys(progress.review);
const freeMinis = () => minis.filter(([id]) => !progress.minis.includes(id));
const spinsLeft = () => freeMinis().length ? progress.spins : 0;
function ownedItems() {
  return [
    ...countStickers.filter(item => progress.rounds >= item[0]).map(item => `club:${item[1]}`),
    ...progress.minis.map(id => `mini:${id}`),
    ...tables.filter(n => starCount(n) === 3).map(n => `xl:${n}`),
    ...progress.badges.map(id => `badge:${id}`)
  ];
}
function nextGoal() {
  const rounds = progress.rounds;
  const unlocked = unlockedCount();
  if (unlocked < countStickers.length) {
    const [target, name, title] = countStickers[unlocked];
    const from = unlocked ? countStickers[unlocked - 1][0] : 0;
    return { name, title, left: target - rounds, part: (rounds - from) / (target - from), shiny: false };
  }
  const shiny = shinyCount();
  if (shiny >= countStickers.length) return null;
  const target = lastSticker + (shiny + 1) * SHINY_EVERY;
  const [, name, title] = countStickers[shiny];
  return { name, title, left: target - rounds, part: 1 - (target - rounds) / SHINY_EVERY, shiny: true };
}
function clearReview(key) {
  if (!progress.review[key]) return;
  delete progress.review[key];
  progress.fixed = (progress.fixed ?? 0) + 1;
}

/* ---------- Sound and celebration ---------- */
const tunes = {
  good: [[784, 0, .13], [1047, .09, .22]],
  tick: [[988, 0, .09, "sine", .1]],
  oops: [[330, 0, .14, "sine", .12], [262, .11, .2, "sine", .12]],
  done: [[523, 0, .13], [659, .11, .13], [784, .22, .13], [1047, .33, .34]],
  sticker: [[784, 0, .12], [988, .1, .12], [1175, .2, .12], [1568, .3, .32], [1319, .52, .2], [1568, .64, .45]],
  star: [[880, 0, .1], [1175, .08, .1], [1760, .16, .3]],
  spin: [[392, 0, .07], [440, .08, .07], [494, .16, .07], [523, .24, .07], [587, .32, .07], [659, .4, .07], [698, .48, .07], [784, .56, .07]],
  cheer: [[659, 0, .1], [880, .08, .1], [1319, .16, .25]]
};
function beep(freq, start, length, type = "triangle", volume = .16) {
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + .012);
  gain.gain.exponentialRampToValueAtTime(.0001, start + length);
  osc.connect(gain).connect(audio.destination);
  osc.start(start);
  osc.stop(start + length + .03);
}
function play(name) {
  if (!progress.sound) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    const now = audio.currentTime + .01;
    for (const [freq, at, length, type, volume] of tunes[name]) beep(freq, now + at, length, type, volume);
  } catch {
    // Sound is optional.
  }
}
function burst(target, count = 28, spread = 1) {
  if (calm || !target) return;
  const rect = target.getBoundingClientRect();
  const colors = ["#ffc83d", "#8e5cf0", "#4fd18b", "#ff6fae", "#53c3ff", "#c8f56b", "#ff9a57"];
  for (let i = 0; i < count; i++) {
    const piece = document.createElement("i");
    piece.className = `confetti ${i % 3 === 0 ? "round" : ""}`;
    const angle = Math.random() * Math.PI * 2;
    const distance = (60 + Math.random() * 150) * spread;
    piece.style.cssText = `left:${rect.left + rect.width / 2}px;top:${rect.top + rect.height / 2}px;--dx:${Math.cos(angle) * distance}px;--dy:${Math.sin(angle) * distance - 50 * spread}px;--r:${Math.random() * 720 - 360}deg;--c:${colors[i % colors.length]};--d:${.75 + Math.random() * .5}s`;
    document.body.append(piece);
    setTimeout(() => piece.remove(), 1400);
  }
}
function bounce(element, name) {
  if (!element) return;
  element.classList.remove("happy", "think", "pop", "shake", "flash-good", "flash-bad");
  void element.offsetWidth;
  element.classList.add(name);
}
function cheer() {
  const stage = $(".stage");
  if (!stage) return;
  stage.querySelector(".cheer")?.remove();
  stage.insertAdjacentHTML("beforeend", art(pick(cheers), "cheer", false));
  play("cheer");
  setTimeout(() => stage.querySelector(".cheer")?.remove(), 1700);
}

/* ---------- Hints ---------- */
function rule(t, x) {
  const p = x * t;
  switch (t) {
    case 1: return { cue: `Eén keer ${x} is gewoon ${x}.`, show: `${x} × 1 = ${p}` };
    case 2: return { cue: `Verdubbel ${x}.`, show: `${x} + ${x} = ${p}` };
    case 3: return { cue: `Reken eerst ${x} × 2 en tel er nog ${x} bij.`, show: `${x} × 2 = ${2 * x}, plus ${x} is ${p}` };
    case 4: return { cue: `Verdubbel ${x} en verdubbel dan nog een keer.`, show: `${x} → ${2 * x} → ${p}` };
    case 5: return { cue: `Reken ${x} × 10 en neem de helft.`, show: `${x} × 10 = ${10 * x}, de helft is ${p}` };
    case 6: return { cue: `Reken eerst ${x} × 5 en tel er nog ${x} bij.`, show: `${x} × 5 = ${5 * x}, plus ${x} is ${p}` };
    case 7: return { cue: `Reken ${x} × 5 en ${x} × 2 en tel ze op.`, show: `${x} × 5 = ${5 * x} en ${x} × 2 = ${2 * x}, samen ${p}` };
    case 8: return { cue: `Verdubbel ${x} drie keer achter elkaar.`, show: `${x} → ${2 * x} → ${4 * x} → ${p}` };
    case 9: return { cue: `Reken ${x} × 10 en haal er ${x} af.`, show: `${x} × 10 = ${10 * x}, min ${x} is ${p}` };
    default: return { cue: `Zet een 0 achter ${x}.`, show: `${x} × 10 = ${p}` };
  }
}
function strategy(n, b) {
  const easy = [2, 5, 9, 10];
  if (easy.includes(b) && !easy.includes(n)) {
    const flipped = rule(b, n);
    return { cue: `Draai om: ${n} × ${b}. ${flipped.cue}`, show: flipped.show };
  }
  return rule(n, b);
}

/* ---------- Pages ---------- */
function tile(n) {
  const [name] = buddies[n];
  const count = starCount(n);
  const hard = hardTables.includes(n);
  return `<button type="button" class="tile ${count === 3 ? "done" : ""}" data-action="table" data-n="${n}" style="${toneOf(name)}" aria-label="Tafel van ${n}${hard ? ", pittig" : ""}, ${count} van de 3 sterren">
    ${art(count === 3 ? xls[n][0] : name, "tile-art")}
    ${hard && count < 3 ? `<span class="hot">${icon("fire")}pittig</span>` : ""}
    ${count === 3 ? `<span class="hot xl">XL</span>` : ""}
    <span class="tile-num"><small>tafel van</small>${n}</span>
    <span class="tile-stars">${starKinds.map(kind => starIcon(starsOf(n)[kind])).join("")}</span>
  </button>`;
}
function mixCard(id) {
  const [name] = buddies[id];
  const mix = mixes[id];
  const count = starCount(id);
  return `<button type="button" class="mix-card mix-${id}" data-action="table" data-n="${id}" style="${toneOf(name)}">
    ${art(name, "mix-art", false)}
    <span class="mix-body">
      ${id === "all" ? `<span class="mix-badge">${icon("medal")}Diploma</span>` : `<span class="mix-badge hot">${icon("fire")}Pittig</span>`}
      <strong>${mix.title}</strong>
      <small>${mix.short}</small>
      <span class="mix-stars">${starKinds.map(kind => starIcon(starsOf(id)[kind])).join("")}<em>${count}/3</em></span>
    </span>
    <span class="mix-go">${icon("play")}</span>
  </button>`;
}
function homePage() {
  const last = progress.lastTable;
  const reviewCount = reviewKeys().length;
  const goal = nextGoal();
  const diploma = starCount("all");
  const spins = spinsLeft();
  const greeting = diplomaDone() ? `Tafelkampioen ${NAME}!` : `Hoi ${NAME}!`;
  return `<section class="hero">
      ${art("hero", "hero-art", false)}
      <span class="sparkle s1"></span><span class="sparkle s2"></span><span class="sparkle s3"></span><span class="sparkle s4"></span>
      <div class="hero-content">
        <p class="hello">${greeting}</p>
        <h1 tabindex="-1">Klaar voor je <span class="wiggle">tafels?</span></h1>
        <p class="hero-sub">Haal drie sterren bij <strong>Alles door elkaar</strong> en verdien je eigen tafeldiploma.</p>
        ${last ? button(`Verder met ${theName(last)}`, "table", "primary big", "play", `data-n="${last}"`) : button("Begin met alles door elkaar", "table", "primary big", "play", 'data-n="all"')}
      </div>
    </section>
    <section class="mix-row" aria-label="Tafels door elkaar">${mixCard("all")}${mixCard("hard")}</section>
    <h2 class="section-title">Of oefen één tafel</h2>
    <section class="tiles" aria-label="Kies een tafel">${tables.map(tile).join("")}</section>
    <section class="cards">
      ${reviewCount
        ? `<button type="button" class="info-card" data-action="review" style="${toneOf(modes.review.art)}">${art(modes.review.art)}<span><strong>Je foutjes</strong><small>${reviewCount} ${reviewCount === 1 ? "som" : "sommen"} om nog eens te oefenen</small><em>${icon("play")} Gum ze weg</em></span></button>`
        : `<div class="info-card quiet" style="${toneOf(modes.review.art)}">${art(modes.review.art)}<span><strong>Geen foutjes, ${NAME}!</strong><small>Sommen die je fout doet, komen hier te staan.</small></span></div>`}
      ${spins
        ? `<button type="button" class="info-card machine-card" data-action="spin-open" style="${toneOf("club/mini-geluksmachine")}">${art("club/mini-geluksmachine")}<span><strong>Geluksmachine!</strong><small>Je hebt ${spins} ${draaien(spins)} tegoed</small><em>${icon("gift")} Draai nu</em></span></button>`
        : `<button type="button" class="info-card" data-action="stickers" style="${toneOf(goal?.name ?? "trophy")}">
        <span class="goal-art ${goal && !goal.shiny ? "mystery" : "shiny"}">${art(goal?.name ?? "trophy")}</span>
        <span><strong>${goal ? `Nog ${goal.left} ${rondjes(goal.left)}` : "Alles verzameld!"}</strong><small>${goal ? goal.shiny ? `tot ${goal.title} gaat glanzen` : "tot je volgende sticker" : "Je hebt alle glansstickers."}</small>
        <span class="bar"><span style="width:${Math.round((goal?.part ?? 1) * 100)}%"></span></span></span>
      </button>`}
      <button type="button" class="info-card" data-action="diploma" style="${toneOf("trophy")}">${art(diplomaDone() ? "club/squishykroon" : "trophy")}<span><strong>Tafeldiploma</strong><small>${diploma === 3 ? "Gehaald!" : `${diploma} van de 3 sterren bij Alles door elkaar`}</small>
        <span class="bar gold"><span style="width:${Math.round(diploma / 3 * 100)}%"></span></span></span></button>
    </section>`;
}
function modeCard(mode, n) {
  const info = modes[mode];
  const earned = starsOf(n)[mode];
  const best = progress.best[`${mode}:${n}`];
  const bestText = best === undefined ? "" : mode === "sprint" ? `Jouw record: ${best}` : `Beste: ${best} van 10`;
  return `<button type="button" class="mode-card ${earned ? "earned" : ""}" data-action="start" data-mode="${mode}" style="${toneOf(info.art)}">
    <span class="mode-art">${art(info.art)}</span>
    <span class="mode-body">
      <strong>${icon(info.icon)}${info.title}</strong>
      <small>${info.text}</small>
      <span class="mode-star">${starIcon(earned)}${earned ? "Ster verdiend!" : info.star}</span>
      ${bestText ? `<span class="mode-best">${bestText}</span>` : ""}
    </span>
  </button>`;
}
function trickRow(n) {
  const [title, , example] = tricks[n];
  return `<li><span class="d-num" style="${toneOf(buddies[n][0])}">${n}</span><span><b>${title}</b><small>${example}</small></span></li>`;
}
function tablePage() {
  const n = route.n;
  const mix = isMix(n);
  const [buddy, buddyName] = buddies[n];
  const trick = tricks[n];
  const intro = n === "all"
    ? `${buddyName} husselt alle tafels. De lastige tafels en je foutjes komen vaker. Drie sterren hier is jouw tafeldiploma, ${NAME}!`
    : n === "hard" ? `${buddyName} kiest alleen sommen uit de tafels van 6, 7, 8 en 9. Daar valt het meest te winnen.` : `${buddyName} oefent met je mee, ${NAME}.`;
  const xl = !mix ? xls[n] : null;
  return `<section class="table-head" style="${toneOf(buddy)}">
      ${art(buddy, "table-buddy", false)}
      <div>
        ${button("Alle tafels", "home", "crumb", "back")}
        <h1 tabindex="-1">${nameOf(n)}</h1>
        <p>${intro}</p>
        <div class="head-stars" aria-label="${starCount(n)} van de 3 sterren">${starKinds.map(kind => starIcon(starsOf(n)[kind])).join("")}
          ${xl ? `<span class="xl-hint ${starCount(n) === 3 ? "won" : ""}" style="${toneOf(xl[0])}">${art(xl[0])}<small>${starCount(n) === 3 ? `${xl[1]} is van jou!` : `3 sterren = ${xl[1]}`}</small></span>` : ""}
        </div>
      </div>
    </section>
    <div class="mode-grid">${["practice", "sprint", "quiz"].map(mode => modeCard(mode, n)).join("")}</div>
    ${mix
      ? `<section class="trick">${art("club/lampje-aan", "trick-art")}<div class="trick-main"><span class="trick-badge">${icon("bulb")} Trucs</span><h2>Welke truc hoort erbij?</h2><p>Zie je een lastige som? Bedenk eerst welke truc past.</p></div>
         <ul class="trick-list">${mixes[n].tables.map(trickRow).join("")}</ul></section>`
      : `<section class="trick">${art("club/lampje-aan", "trick-art")}
      <div class="trick-main"><span class="trick-badge">${icon("bulb")} Truc</span><h2>${trick[0]}</h2><p>${trick[1]}</p><p class="trick-ex">${trick[2]}</p></div>
      <details class="full-table"><summary>Bekijk de hele tafel</summary><ol>${Array.from({ length: 10 }, (_, i) => `<li>${i + 1} × ${n} = <strong>${(i + 1) * n}</strong></li>`).join("")}</ol></details>
    </section>`}`;
}

/* ---------- Rounds ---------- */
const weightOf = x => hardTables.includes(x) ? 3 : x === 3 || x === 4 ? 2 : 1;
function weighted(entries) {
  let left = Math.random() * entries.reduce((sum, [, weight]) => sum + weight, 0);
  for (const [value, weight] of entries) {
    left -= weight;
    if (left < 0) return value;
  }
  return entries.at(-1)[0];
}
function mixFact(id) {
  return {
    n: weighted(mixes[id].tables.map(t => [t, weightOf(t)])),
    b: weighted(multipliers.map(x => [x, weightOf(x)]))
  };
}
const pairKey = q => [q.n, q.b].sort((x, y) => x - y).join("x");
function parseKey(key) {
  const [n, b] = key.split(":").map(Number);
  return { n, b };
}
function noNeighbours(list) {
  for (let attempt = 0; attempt < 30; attempt++) {
    const order = shuffled(list);
    if (order.every((item, i) => i === 0 || keyFor(item) !== keyFor(order[i - 1]))) return order;
  }
  return shuffled(list);
}
function buildItems(mode, n) {
  if (mode === "review") {
    return shuffled(reviewKeys()).slice(0, 10).map(key => ({ ...parseKey(key), flip: Math.random() < .5 }));
  }
  if (isMix(n)) {
    const allowed = mixes[n].tables;
    const items = mode === "quiz" ? [] : shuffled(reviewKeys()).map(parseKey).filter(q => allowed.includes(q.n)).slice(0, 3);
    const used = new Set(items.map(pairKey));
    while (items.length < 10) {
      const q = mixFact(n);
      if (!used.has(pairKey(q))) {
        used.add(pairKey(q));
        items.push(q);
      }
    }
    return shuffled(items).map(q => ({ ...q, flip: Math.random() < .5 }));
  }
  const factors = [...multipliers, pick([6, 7, 8, 9])];
  return noNeighbours(factors.map(b => ({ n, b }))).map(q => ({ ...q, flip: false }));
}
function sprintItem() {
  const recent = (round?.items ?? []).slice(-4).map(pairKey);
  const mix = isMix(round.n);
  for (let attempt = 0; attempt < 40; attempt++) {
    const q = mix ? mixFact(round.n) : { n: round.n, b: pick(multipliers) };
    if (!recent.includes(pairKey(q))) return { ...q, flip: mix ? Math.random() < .5 : false };
  }
  return { n: mix ? pick(mixes[round.n].tables) : round.n, b: pick(multipliers), flip: false };
}
function startRound(mode, n = route.n) {
  const sprint = mode === "sprint";
  round = {
    mode, n, items: [], index: 0, current: {}, attempts: [], replay: [], marks: [],
    streak: 0, bestStreak: 0, timer: 0, score: 0, started: !sprint, running: false, endsAt: 0, raf: 0, paused: false
  };
  if (sprint) round.items = [sprintItem()];
  else round.items = buildItems(mode, n);
  if (!round.items.length) {
    openModal("empty");
    return;
  }
  if (mode !== "review") {
    progress.lastTable = n;
    save();
  }
  go("round");
}
const currentItem = () => round.items[round.index];
function dots() {
  return round.items.map((item, i) => `<li class="${i === round.index ? "now" : round.marks[i] ?? ""}${item.retry ? " retry" : ""}"></li>`).join("");
}
function mascotFor() {
  if (round.mode === "review") return modes.review.art;
  return buddies[round.n]?.[0] ?? "paw";
}
function keypad() {
  if (round.mode === "sprint" && !round.started) {
    return `<button type="button" class="start-button" data-action="sprint-start">${icon("bolt")}<span>Start!</span></button>`;
  }
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button type="button" class="key" data-action="key" data-key="${d}">${d}</button>`).join("");
  return `<div class="keys">${digits}
    <button type="button" class="key zero" data-action="key" data-key="0">0</button>
    <button type="button" class="key back" data-action="key" data-key="back" aria-label="Wis een cijfer">${svg("backspace")}</button>
    <button type="submit" form="answer-form" class="key ok" id="answer-submit">${icon("check")}<span>${round.mode === "quiz" ? "Volgende" : "Klaar"}</span></button>
    <button type="button" class="key ok next" id="next-button" data-action="next" hidden>${icon("play")}<span>Volgende som</span></button>
  </div>`;
}
function roundPage() {
  const { mode } = round;
  const sprint = mode === "sprint";
  const q = currentItem();
  const mascot = mascotFor();
  const title = mode === "review" ? "Foutjes oefenen" : `${modes[mode].title} · ${nameOf(round.n)}`;
  const record = progress.best[`sprint:${round.n}`];
  const intro = `<div class="sprint-intro"><strong>Klaar voor de start, ${NAME}?</strong><p>Zoveel mogelijk sommen goed in 1 minuut. Fout? Dan zie je het antwoord en ga je gewoon door.</p>${record ? `<p class="record">${icon("medal")} Jouw record: <b>${record}</b></p>` : ""}</div>`;
  const question = `<form id="answer-form" class="equation" novalidate autocomplete="off">
      <span class="eq" id="round-question">${display(q)} =</span>
      <label class="sr-only" for="answer">Jouw antwoord</label>
      <input id="answer" class="answer" type="text" inputmode="${touch ? "none" : "numeric"}" maxlength="3" autocomplete="off" aria-describedby="round-question">
    </form>`;
  const helpers = mode === "quiz"
    ? `${button("Overslaan", "skip", "soft", "skip")}`
    : mode === "sprint" ? "" : `${button("Tip", "hint", "soft", "bulb")}${button("Weet ik niet", "skip", "soft", "skip")}`;
  return `<div class="play mode-${mode}">
    <div class="play-top">
      <button type="button" class="close-icon" data-action="stop" aria-label="Stoppen">${icon("close")}</button>
      <div class="play-title"><h1 tabindex="-1">${title}</h1><p id="play-sub">${sprint ? `${SPRINT_SECONDS} seconden` : `Som ${round.index + 1} van ${round.items.length}`}</p></div>
      ${sprint ? `<div class="score-chip" aria-live="polite">${icon("check")}<span id="score">${round.score}</span></div>` : `<span class="streak" id="streak" ${round.streak >= 2 ? "" : "hidden"}>${icon("fire")}<span>${round.streak} op rij</span></span>`}
    </div>
    ${sprint ? `<div class="timer" aria-hidden="true"><span id="timer-bar"></span></div>` : `<ol class="dots" aria-hidden="true">${dots()}</ol>`}
    <section class="stage" style="${toneOf(mascot)}">
      <span class="stage-glow"></span>
      ${art(mascot, "mascot", false)}
      <div class="stage-main">
        ${sprint && !round.started ? intro : question}
        <p id="feedback" class="feedback" role="status" aria-live="polite"></p>
      </div>
    </section>
    <section class="pad" aria-label="Cijfertoetsen">${keypad()}</section>
    ${helpers ? `<div class="helpers">${helpers}</div>` : ""}
  </div>`;
}
function answerStatus(message, kind = "", picture = "") {
  const status = $("#feedback");
  if (!status) return;
  status.className = `feedback ${kind}`;
  status.innerHTML = message ? `${picture ? art(picture, "fb-art", false) : ""}<span>${message}</span>` : "";
}
function focusAnswer() {
  $("#answer")?.focus({ preventScroll: true });
}
function updateStreak() {
  const chip = $("#streak");
  if (!chip) return;
  chip.hidden = round.streak < 2;
  chip.lastChild.textContent = `${round.streak} op rij`;
  if (round.streak >= 2) bounce(chip, "pop");
}
function markDot(mark) {
  round.marks[round.index] = mark;
  const dot = document.querySelectorAll(".dots li")[round.index];
  if (dot) dot.className = `${mark}${currentItem().retry ? " retry" : ""}`;
}
function pressKey(key) {
  if (route.page !== "round" || !round.started || round.current.resolved) return;
  const input = $("#answer");
  if (!input) return;
  if (key === "back") input.value = input.value.slice(0, -1);
  else if (input.value.length < 3) input.value += key;
  input.classList.remove("shake", "wrong");
  if (round.mode === "sprint") sprintAutoCheck(input.value);
}
function storeAnswer(q, correct, { helped = false, retried = false } = {}) {
  const key = keyFor(q);
  if (!correct || retried) progress.review[key] = true;
  else if (!helped && !q.retry) clearReview(key);
  if (round.mode !== "quiz") save();
}
function queueReplay(q) {
  if (!q.retry && round.mode !== "review" && round.replay.length < 3) {
    round.replay.push({ n: q.n, b: q.b, flip: q.flip, retry: true });
  }
}
function isLast() {
  return round.index + 1 === round.items.length && !round.replay.length;
}
function resolve(message, kind, { reveal = false, auto = 0, picture = "" } = {}) {
  round.current.resolved = true;
  const input = $("#answer");
  const q = currentItem();
  input.readOnly = true;
  if (reveal) {
    input.value = String(q.n * q.b);
    input.classList.add("reveal");
  }
  $("#answer-submit").hidden = true;
  const next = $("#next-button");
  next.hidden = false;
  next.lastChild.textContent = isLast() ? "Bekijk je rondje" : "Volgende som";
  document.querySelectorAll(".helpers [data-action]").forEach(control => { control.disabled = true; });
  answerStatus(message, kind, picture);
  if (auto) {
    round.timer = setTimeout(() => {
      if (!dialog.open && route.page === "round") nextQuestion();
    }, auto);
  } else {
    next.focus({ preventScroll: true });
  }
}
function submitAnswer(skip = false) {
  if (route.page !== "round" || !round.started) return;
  if (round.mode === "sprint") {
    const value = $("#answer")?.value ?? "";
    if (value) sprintCheck(value);
    return;
  }
  const q = currentItem();
  const input = $("#answer");
  if (round.current.resolved) return;
  const given = input.value.trim();
  if (!skip && !/^\d{1,3}$/.test(given)) {
    answerStatus("Tik eerst je antwoord in.", "hint");
    bounce(input, "shake");
    return;
  }
  const answer = skip ? null : Number(given);
  const product = q.n * q.b;
  const correct = answer === product;
  if (round.mode === "quiz") {
    round.attempts.push({ ...q, value: answer, correct });
    markDot("done");
    play("tick");
    nextQuestion();
    return;
  }
  if (!skip && !correct && !round.current.tried) {
    round.current.tried = true;
    round.current.firstValue = answer;
    round.streak = 0;
    updateStreak();
    answerStatus(`${pick(notYet)} Tip: ${strategy(q.n, q.b).cue}`, "hint", "club/denkpup");
    bounce(input, "shake");
    bounce($(".mascot"), "think");
    play("oops");
    input.value = "";
    focusAnswer();
    return;
  }
  const retried = !!round.current.tried;
  const helped = !!round.current.helped;
  storeAnswer(q, correct, { helped, retried });
  round.attempts.push({ ...q, value: round.current.firstValue ?? answer, correct, retried, helped });
  if (!correct || retried) queueReplay(q);
  const clean = correct && !retried && !helped;
  markDot(clean ? "good" : correct ? "mid" : "miss");
  if (clean) {
    round.streak += 1;
    round.bestStreak = Math.max(round.bestStreak, round.streak);
  } else {
    round.streak = 0;
  }
  updateStreak();
  if (correct) {
    input.classList.add("good");
    const special = streakPraise[round.streak];
    const praise = special ?? (retried ? "Gevonden!" : q.retry ? "Nu lukt hij wel!" : pick(praises));
    resolve(`${praise} ${display(q)} = ${product}`, "correct", { auto: retried ? 1600 : special ? 1700 : 1100, picture: retried ? "gym/kikker-klapt" : "" });
    burst(input, special ? 50 : 26);
    bounce($(".mascot"), "happy");
    bounce($(".stage"), "flash-good");
    play("good");
    if (special) cheer();
  } else {
    resolve(`${display(q)} = ${product}. ${strategy(q.n, q.b).show}.`, "hint", { reveal: true, picture: "club/lampje-aan" });
    bounce($(".mascot"), "think");
  }
}
function nextQuestion() {
  clearTimeout(round.timer);
  round.index += 1;
  round.current = {};
  if (round.index === round.items.length && round.replay.length) {
    round.items.push(...round.replay);
    round.replay = [];
  }
  if (round.index >= round.items.length) {
    completeRound();
    return;
  }
  render();
  focusAnswer();
}
function hint() {
  if (round.mode === "quiz" || round.current.resolved) return;
  const q = currentItem();
  round.current.helped = true;
  answerStatus(`Tip: ${strategy(q.n, q.b).cue}`, "hint", "club/lampje-aan");
  focusAnswer();
}

/* Sprint: one minute, answers check themselves. */
function startSprint() {
  round.started = true;
  round.running = true;
  round.endsAt = performance.now() + SPRINT_SECONDS * 1000;
  render();
  focusAnswer();
  play("tick");
  tick();
}
function tick() {
  if (!round?.running || round.paused) return;
  const left = round.endsAt - performance.now();
  const bar = $("#timer-bar");
  const sub = $("#play-sub");
  if (bar) {
    bar.style.transform = `scaleX(${Math.max(0, left) / (SPRINT_SECONDS * 1000)})`;
    bar.parentElement.classList.toggle("hurry", left < 10000);
  }
  if (sub) sub.textContent = `Nog ${Math.max(0, Math.ceil(left / 1000))} seconden`;
  if (left <= 0) {
    round.running = false;
    completeRound();
    return;
  }
  round.raf = requestAnimationFrame(tick);
}
function pauseSprint() {
  if (!round?.running || round.paused) return;
  round.paused = true;
  round.left = round.endsAt - performance.now();
  cancelAnimationFrame(round.raf);
}
function resumeSprint() {
  if (!round?.running || !round.paused || route.page !== "round" || dialog.open) return;
  round.paused = false;
  round.endsAt = performance.now() + round.left;
  tick();
}
function sprintAutoCheck(value) {
  const q = currentItem();
  if (value.length >= String(q.n * q.b).length) sprintCheck(value);
}
function sprintCheck(value) {
  if (!round.running || round.current.resolved) return;
  const q = currentItem();
  const product = q.n * q.b;
  const correct = Number(value) === product;
  const input = $("#answer");
  round.attempts.push({ ...q, value: Number(value), correct });
  if (correct) {
    round.score += 1;
    round.streak += 1;
    round.bestStreak = Math.max(round.bestStreak, round.streak);
    clearReview(keyFor(q));
    $("#score").textContent = round.score;
    bounce($(".score-chip"), "pop");
    bounce($(".stage"), "flash-good");
    if (round.score % 5 === 0) {
      burst(input, 22);
      bounce($(".mascot"), "happy");
      cheer();
      answerStatus(round.score >= 15 ? `${round.score} goed! Supersnel, ${NAME}!` : `${round.score} goed! Ga zo door!`, "correct");
    } else {
      answerStatus("");
      play("tick");
    }
    nextSprint();
  } else {
    round.streak = 0;
    progress.review[keyFor(q)] = true;
    round.current.resolved = true;
    input.value = String(product);
    input.classList.add("reveal");
    bounce($(".stage"), "flash-bad");
    answerStatus(`${display(q)} = ${product}`, "hint");
    play("oops");
    round.timer = setTimeout(nextSprint, 900);
  }
}
function nextSprint() {
  if (!round.running) return;
  round.items.push(sprintItem());
  round.index += 1;
  round.current = {};
  const input = $("#answer");
  $("#round-question").textContent = `${display(currentItem())} =`;
  input.value = "";
  input.readOnly = false;
  input.classList.remove("reveal", "good");
  focusAnswer();
}

/* ---------- Rewards ---------- */
function giveStar(n, kind) {
  if (starsOf(n)[kind]) return false;
  progress.stars[n] = { ...starsOf(n), [kind]: true };
  progress.spins = (progress.spins ?? 0) + 1;
  return true;
}
function checkBadges(info) {
  const earned = [];
  const has = id => progress.badges.includes(id);
  const tests = {
    "first-star": starTotal() >= 1,
    streak5: progress.bestStreak >= 5,
    streak10: progress.bestStreak >= 10,
    perfect: info.mode === "quiz" && info.score === info.total,
    rocket: info.mode === "sprint" && info.score >= 15,
    days3: progress.days.length >= 3,
    fixed10: progress.fixed >= 10,
    hard3: starCount("hard") === 3,
    rounds25: progress.rounds >= 25,
    diploma: diplomaDone()
  };
  for (const [id] of badges) {
    if (!has(id) && tests[id]) {
      progress.badges.push(id);
      earned.push(id);
    }
  }
  return earned;
}
function completeRound() {
  clearTimeout(round.timer);
  cancelAnimationFrame(round.raf);
  round.running = false;
  const { mode, n } = round;
  const original = round.attempts.filter(item => !item.retry);
  const before = progress.rounds;
  const shinyBefore = shinyCount();
  const diplomaBefore = diplomaDone();
  const fullBefore = !isMix(n) && starCount(n) === 3;
  let score;
  let total = original.length;
  let starNew = false;
  let record = false;
  let previous;
  if (mode === "sprint") {
    score = round.score;
    total = round.attempts.length;
    previous = progress.best[`sprint:${n}`];
    if (score > (previous ?? 0)) {
      progress.best[`sprint:${n}`] = score;
      record = true;
    }
    if (score >= SPRINT_STAR) starNew = giveStar(n, "sprint");
  } else {
    score = original.filter(item => item.correct && !item.retried && !item.helped).length;
    if (mode === "quiz") {
      for (const q of original) {
        if (q.correct) clearReview(keyFor(q));
        else progress.review[keyFor(q)] = true;
      }
      if (score === total) starNew = giveStar(n, "quiz");
    }
    if (mode === "practice" && score >= PRACTICE_STAR) starNew = giveStar(n, "practice");
    if (mode !== "review") {
      previous = progress.best[`${mode}:${n}`];
      progress.best[`${mode}:${n}`] = Math.max(score, previous ?? 0);
    }
  }
  progress.rounds += 1;
  progress.bestStreak = Math.max(progress.bestStreak ?? 0, round.bestStreak);
  const today = new Date().toLocaleDateString("sv-SE");
  if (!progress.days.includes(today)) progress.days = [...progress.days, today].slice(-120);
  const sticker = countStickers.find(item => item[0] > before && item[0] <= progress.rounds);
  const shinyNow = shinyCount();
  const newBadges = checkBadges({ mode, score, total });
  result = {
    mode, n, original, score, total, starNew, record, previous,
    wrong: mode === "sprint" ? round.attempts.filter(item => !item.correct) : original.filter(item => !item.correct || item.retried),
    bestStreak: round.bestStreak
  };
  rewardQueue = [];
  if (sticker) rewardQueue.push({ type: "sticker", sticker });
  if (shinyNow > shinyBefore) rewardQueue.push({ type: "sticker", sticker: countStickers[shinyNow - 1], shiny: true });
  if (starNew && spinsLeft()) rewardQueue.push({ type: "spin" });
  if (!fullBefore && !isMix(n) && starCount(n) === 3) rewardQueue.push({ type: "xl", n });
  for (const id of newBadges) rewardQueue.push({ type: "badge", id });
  if (!diplomaBefore && diplomaDone()) rewardQueue.push({ type: "diploma" });
  save();
  play("done");
  go("result");
}
function nextReward() {
  const reward = rewardQueue.shift();
  if (!reward) return;
  if (reward.type === "spin" && !spinsLeft()) {
    nextReward();
    return;
  }
  openModal(reward.type, reward);
  play(reward.type === "spin" ? "star" : "sticker");
  setTimeout(() => burst(dialog.querySelector(".reveal-sticker, .diploma, .machine"), 60, 1.5), 250);
}
function spin() {
  const pool = freeMinis();
  if (!pool.length || !progress.spins) return;
  const machine = dialog.querySelector(".machine");
  dialog.querySelector('[data-action="spin"]')?.setAttribute("disabled", "");
  bounce(machine, "shaking");
  play("spin");
  setTimeout(() => {
    const [id, name] = pick(pool);
    progress.minis.push(id);
    progress.spins -= 1;
    save();
    modal = { type: "mini", id, name };
    renderModal();
    play("sticker");
    setTimeout(() => burst(dialog.querySelector(".reveal-sticker"), 60, 1.5), 200);
  }, calm ? 200 : 1100);
}

function resultPage() {
  const r = result;
  const quizLike = r.mode === "quiz";
  const mascot = r.mode === "review" ? modes.review.art : buddies[r.n]?.[0] ?? "paw";
  let title;
  let big;
  let unit;
  let line = "";
  if (r.mode === "sprint") {
    title = r.record ? (r.previous ? `Nieuw record, ${NAME}!` : "Je eerste record!") : "Tijd is om!";
    big = r.score;
    unit = r.score === 1 ? "som goed in 1 minuut" : "sommen goed in 1 minuut";
    if (r.record && r.previous) line = `Je oude record was ${r.previous}. `;
    else if (!r.record && r.previous) line = `Jouw record is ${r.previous}. `;
    if (!starsOf(r.n).sprint) line += `Bij ${SPRINT_STAR} goed verdien je de ster.`;
  } else {
    const all = r.score === r.total;
    title = all ? (quizLike ? `Alles goed, ${NAME}!` : `Foutloos, ${NAME}!`) : r.score >= r.total - 2 ? "Bijna alles goed!" : quizLike ? "Toets klaar!" : `Rondje klaar, ${NAME}!`;
    big = `${r.score}<small>/${r.total}</small>`;
    unit = quizLike ? "goed" : "meteen goed";
    if (r.bestStreak >= 3 && !quizLike) line = `Je beste reeks: ${r.bestStreak} op een rij. `;
    if (r.mode === "practice" && !starsOf(r.n).practice) line += `Bij ${PRACTICE_STAR} meteen goed verdien je de ster.`;
    if (quizLike && !starsOf(r.n).quiz) line += "Bij 10 van de 10 verdien je de ster.";
  }
  const rows = r.wrong.map(q => `<li><b>${display(q)} = ${q.n * q.b}</b><span>${q.value === null || Number.isNaN(q.value) ? "overgeslagen" : `jij zei ${q.value}`}</span></li>`).join("");
  const goal = nextGoal();
  const reviewCount = reviewKeys().length;
  return `<div class="result">
    <section class="result-card" style="${toneOf(mascot)}">
      <span class="rays" aria-hidden="true"></span>
      ${art(mascot, "result-art", false)}
      <h1 tabindex="-1">${title}</h1>
      <p class="big-score">${big}</p>
      <p class="score-unit">${unit}</p>
      ${r.starNew ? `<p class="star-banner">${art("club/sterrenstapel", "banner-art", false)} Ster verdiend voor ${theName(r.n)}!</p>` : ""}
      ${line ? `<p class="result-line">${line}</p>` : ""}
    </section>
    <section class="result-side">
      ${rows ? `<div class="panel"><h2>Deze waren lastig</h2><ul class="mistakes">${rows}</ul><p class="muted">Ze staan bij je foutjes, zodat je ze later nog eens oefent.</p></div>` : `<div class="panel panel-art">${art("club/hartje-met-bril")}<div><h2>Geen foutjes!</h2><p class="muted">Alles in één keer goed. Sterk, ${NAME}!</p></div></div>`}
      ${goal ? `<div class="panel goal-mini"><span class="goal-art ${goal.shiny ? "shiny" : "mystery"}" style="${toneOf(goal.name)}">${art(goal.name)}</span><div><strong>Nog ${goal.left} ${rondjes(goal.left)}</strong><small>${goal.shiny ? `tot ${goal.title} gaat glanzen` : "tot je volgende sticker"}</small><span class="bar"><span style="width:${Math.round(goal.part * 100)}%"></span></span></div></div>` : ""}
      <div class="result-actions">
        ${button("Nog een keer", "again", "primary big", "retry")}
        ${r.mode !== "review" ? button(nameOf(r.n), "back-table", "secondary", "back") : ""}
        ${reviewCount && r.mode !== "review" ? button(`Oefen je foutjes (${reviewCount})`, "review", "secondary", "play") : ""}
        ${spinsLeft() ? button(`Geluksmachine (${spinsLeft()})`, "spin-open", "secondary", "gift") : ""}
        ${button("Alle tafels", "home", "secondary")}
      </div>
    </section>
  </div>`;
}
function bookItem({ id, name, title, sub, open, shiny = false, mystery = false, tilt = 0, seen }) {
  const fresh = open && seen && !seen.includes(id);
  return `<figure class="sticker ${open ? "" : "locked"} ${mystery && !open ? "mystery" : ""} ${shiny ? "shiny" : ""}" style="${toneOf(name)};--tilt:${tilt}deg">
    <div class="sticker-art">${art(name)}${open ? "" : mystery ? '<span class="lock q">?</span>' : `<span class="lock">${svg("lock")}</span>`}${fresh ? '<span class="badge-new">Nieuw!</span>' : ""}</div>
    ${mystery && !open ? "" : `<figcaption><strong>${title}</strong><small>${sub}</small></figcaption>`}
  </figure>`;
}
function stickersPage() {
  const seen = route.seen ?? progress.seenItems;
  const shiny = shinyCount();
  const goal = nextGoal();
  const spins = spinsLeft();
  const tilt = i => (i % 2 ? 1 : -1) * (1.5 + (i % 3));
  const club = countStickers.map(([target, name, title], i) => {
    const open = progress.rounds >= target;
    const left = target - progress.rounds;
    return bookItem({ id: `club:${name}`, name, title, sub: open ? (i < shiny ? "Glanzend!" : "In je boek") : `Nog ${left} ${rondjes(left)}`, open, shiny: i < shiny, tilt: tilt(i), seen });
  }).join("");
  const machine = minis.map(([id, title], i) => {
    const open = progress.minis.includes(id);
    return bookItem({ id: `mini:${id}`, name: miniArt(id), title: open ? title : "Verrassing", sub: open ? "Uit de machine" : "Draai om te winnen", open, mystery: true, tilt: tilt(i + 1), seen });
  }).join("");
  const big = tables.map((n, i) => {
    const [name, title] = xls[n];
    const open = starCount(n) === 3;
    return bookItem({ id: `xl:${n}`, name, title, sub: open ? `Tafel van ${n} gehaald` : `3 sterren bij tafel ${n}`, open, tilt: tilt(i), seen });
  }).join("");
  const trophies = badges.map(([id, name, title, rule], i) => {
    const open = progress.badges.includes(id);
    return bookItem({ id: `badge:${id}`, name: badgeArt(name), title, sub: rule, open, tilt: tilt(i + 1), seen });
  }).join("");
  const owned = ownedItems().length;
  const section = (title, count, totalCount, text, items, extra = "", style = "") => `<section class="book-section ${style}">
      <div class="book-title"><div><h2>${title} <span class="count">${count}/${totalCount}</span></h2><p>${text}</p></div>${extra}</div>
      <div class="sticker-grid">${items}</div></section>`;
  return `<section class="book-head">
      ${art("club/squishy-arcade", "book-scene", false)}
      <div class="book-head-text">
        ${button("Alle tafels", "home", "crumb", "back")}
        <h1 tabindex="-1">Het stickerboek van ${NAME}</h1>
        <p><b>${owned}</b> van de ${COLLECTION} verzameld</p>
        <span class="bar"><span style="width:${Math.round(owned / COLLECTION * 100)}%"></span></span>
      </div>
    </section>
    ${section("Squishy Club", unlockedCount(), countStickers.length, goal ? (goal.shiny ? `Alles verzameld! Nog ${goal.left} ${rondjes(goal.left)} tot de volgende glanssticker.` : "Elk afgerond rondje telt mee, ook als het niet perfect ging.") : "Alles verzameld en alles glanst. Kampioen!", club)}
    ${section("Geluksmachine", progress.minis.length, minis.length, "Elke ster die je verdient, is een draai aan de geluksmachine. Wie zit er nog in?", machine, spins ? button(`Draai nu (${spins})`, "spin-open", "primary", "gift") : "", "compact")}
    ${section("XL-squishies", tables.filter(n => starCount(n) === 3).length, tables.length, "Haal alle drie de sterren bij een tafel en win de XL-squishy van die tafel.", big)}
    ${section("Prestaties", progress.badges.length, badges.length, "Speciale doelen voor echte tafelhelden.", trophies)}`;
}

/* ---------- Saving and restoring progress ---------- */
function dateLabel(iso) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "onbekende datum" : date.toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });
}
function summary(data) {
  const stars = starTiles.reduce((sum, n) => sum + starKinds.filter(kind => data.stars?.[n]?.[kind]).length, 0);
  return `${data.rounds} ${rondjes(data.rounds)}, ${stars} ${stars === 1 ? "ster" : "sterren"}, ${data.minis.length} ${data.minis.length === 1 ? "maatje" : "maatjes"}`;
}
function backupSave() {
  const saved = new Date().toISOString();
  progress.lastBackup = saved;
  const file = JSON.stringify({ app: "tafelclub", version: 2, saved, progress }, null, 1);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([file], { type: "application/json" }));
  link.download = `tafelclub-${NAME.toLowerCase()}-${saved.slice(0, 10)}.json`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 4000);
  save();
  modal.note = { kind: "good", text: `Bewaard als ${link.download}. Je vindt het bestand bij Downloads.` };
  renderModal();
}
const numberOr = (value, fallback = 0) => Number.isFinite(value) && value >= 0 ? Math.floor(value) : fallback;
const plainObject = value => value && typeof value === "object" && !Array.isArray(value) ? value : {};
const textList = value => Array.isArray(value) ? value.filter(item => typeof item === "string") : [];
function cleanProgress(raw) {
  const data = plainObject(raw);
  const base = fresh();
  const stars = {};
  for (const [key, value] of Object.entries(plainObject(data.stars))) {
    if (starTiles.map(String).includes(key)) stars[key] = Object.fromEntries(starKinds.filter(kind => value?.[kind] === true).map(kind => [kind, true]));
  }
  const review = Object.fromEntries(Object.keys(plainObject(data.review)).filter(key => /^\d{1,2}:\d{1,2}$/.test(key)).map(key => [key, true]));
  const best = Object.fromEntries(Object.entries(plainObject(data.best)).filter(([key, value]) => /^(practice|sprint|quiz):\w+$/.test(key) && Number.isFinite(value)).map(([key, value]) => [key, numberOr(value)]));
  const lastTable = data.lastTable in mixes || tables.includes(data.lastTable) ? data.lastTable : 0;
  return {
    ...base, rounds: numberOr(data.rounds), lastTable, review, stars, best,
    sound: data.sound !== false, minis: textList(data.minis).filter(id => minis.some(([mini]) => mini === id)),
    spins: numberOr(data.spins), badges: textList(data.badges).filter(id => badges.some(([badge]) => badge === id)),
    days: textList(data.days).slice(-120), fixed: numberOr(data.fixed), bestStreak: numberOr(data.bestStreak),
    seenItems: null, lastBackup: typeof data.lastBackup === "string" ? data.lastBackup : undefined
  };
}
function backupRead(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (parsed?.app !== "tafelclub" || !parsed.progress) throw new Error("not ours");
      modal.pending = { data: cleanProgress(parsed.progress), saved: parsed.saved };
      modal.note = null;
    } catch {
      modal.pending = null;
      modal.note = { kind: "bad", text: "Dit bestand is geen Tafelclub-voortgang. Kies het bestand dat je eerder hebt bewaard." };
    }
    renderModal();
  };
  reader.readAsText(file);
}
function backupApply() {
  if (!modal.pending) return;
  progress = modal.pending.data;
  progress.seenItems = ownedItems();
  save();
  modal.pending = null;
  modal.note = { kind: "good", text: `Voortgang teruggezet: ${summary(progress)}.` };
  renderModal();
  render();
}
function backupBlock() {
  const last = progress.lastBackup ? `Laatst bewaard op ${dateLabel(progress.lastBackup)}.` : "Nog niet eerder bewaard.";
  const kept = storageKept ? `<p class="backup-note good">Chrome houdt de voortgang vast op dit apparaat.</p>` : "";
  const pending = modal.pending
    ? `<div class="backup-confirm"><p><strong>Bestand van ${dateLabel(modal.pending.saved)}:</strong> ${summary(modal.pending.data)}.</p><p>Nu op dit apparaat: ${summary(progress)}. Terugzetten vervangt de voortgang van nu.</p>
       <div class="dialog-actions">${button("Ja, zet terug", "backup-apply", "primary", "check")}${button("Annuleren", "backup-cancel", "secondary")}</div></div>`
    : "";
  const note = modal.note ? `<p class="backup-note ${modal.note.kind}" role="status">${modal.note.text}</p>` : "";
  return `<div class="backup" id="backup">
    <p>De voortgang wordt na elke som en elk rondje vanzelf opgeslagen in Chrome op dit apparaat. Wist iemand de gegevens van Chrome, dan is hij weg. Bewaar daarom af en toe een reservekopie; zo neem je de voortgang ook mee naar een ander apparaat. ${last}</p>
    <div class="dialog-actions">${button("Bewaar voortgang", "backup-save", "primary", "download")}${button("Zet voortgang terug", "backup-pick", "secondary", "upload")}</div>
    <input type="file" id="backup-file" accept=".json,application/json" hidden>
    ${kept}${note}${pending}
  </div>`;
}

/* ---------- Dialogs ---------- */
function matrix() {
  const all = [1, ...tables];
  return `<div class="table-scroll" tabindex="0" role="region" aria-label="Alle tafels"><table class="matrix">
    <thead><tr><th scope="col">×</th>${all.map(value => `<th scope="col">${value}</th>`).join("")}</tr></thead>
    <tbody>${all.map(row => `<tr><th scope="row">${row}</th>${all.map(col => `<td>${row * col}</td>`).join("")}</tr>`).join("")}</tbody>
  </table></div>`;
}
const references = [
  ["SLO, kerndoel 27: getallen en bewerkingen", "https://www.slo.nl/thema/meer/tule/rekenen-wiskunde/kerndoel-27/"],
  ["De wereld in getallen 4, basisstrategieën en leerlijnen (p. 12)", "https://www.onderwijsvanmorgen.nl/wp-content/uploads/2022/11/De-wereld-in-getallen-4-Brochure-basisstrategieen-en-leerlijnen.pdf#page=12"],
  ["What Works Clearinghouse (2021), Assisting Students Struggling with Mathematics", "https://ies.ed.gov/ncee/wwc/PracticeGuide/26"],
  ["What Works Clearinghouse (2007), Organizing Instruction and Study to Improve Student Learning", "https://ies.ed.gov/ncee/wwc/PracticeGuide/1"],
  ["Times Tables Rock Stars, spelvormen", "https://intercom.help/times-tables-rock-stars/en/articles/1616983-game-types-ttrs-schools"]
];
function parentsContent() {
  return `<h3>Voortgang bewaren</h3>
    ${backupBlock()}
    <h3>Hoe het werkt</h3>
    <p>${NAME} oefent de tafels van 2 tot en met 10. Het hoofddoel is <strong>Alles door elkaar</strong>: drie sterren daar is het tafeldiploma. <strong>Lastige tafels</strong> mengt alleen 6, 7, 8 en 9. De losse tafels zijn er om gericht te trainen.</p>
    <ul><li><strong>Oefenen.</strong> Tien sommen. Bij een fout krijgt ze een rekentruc en een tweede kans. Fout gemaakte sommen komen aan het eind terug. Ster bij ${PRACTICE_STAR} of meer meteen goed.</li>
    <li><strong>Snelle ronde.</strong> Eén minuut, zoveel mogelijk sommen. Alleen het eigen record telt. Ster bij ${SPRINT_STAR} goed, ongeveer drie seconden per som.</li>
    <li><strong>Toets.</strong> Tien sommen zonder hulp, uitslag aan het eind. Ster bij 10 van de 10.</li></ul>
    <p>In de mixen komen sommen met 6, 7, 8 en 9 ongeveer drie keer zo vaak voor als sommen met 2, 5 en 10, en eerder gemaakte fouten komen terug.</p>
    <h3>Beloningen</h3>
    <ul><li><strong>Squishy Club.</strong> Elk afgerond rondje telt, ongeacht de score. Na de vijftien stickers gaan ze één voor één glanzen.</li>
    <li><strong>Geluksmachine.</strong> Elke verdiende ster geeft een draai, goed voor een willekeurig nieuw maatje (${minis.length} in totaal).</li>
    <li><strong>XL-squishies.</strong> Drie sterren bij een tafel geeft de XL-squishy van die tafel.</li>
    <li><strong>Prestaties.</strong> Tien doelen, zoals vijf op een rij, oefenen op drie dagen en tien foutjes wegwerken.</li></ul>
    <h3>Waarom zo</h3>
    <p>Op haar leeftijd gaat het om vlot ophalen: de tafels moeten paraat zijn, ook door elkaar. Een vaste volgorde nodigt uit tot doortellen, daarom is de volgorde steeds willekeurig. De trucs (verdubbelen, halveren, één keer meer of minder) komen uit de Nederlandse leerlijn. Korte, regelmatige rondes op tijd helpen bij vlotheid volgens de praktijkgids van het What Works Clearinghouse (2021, aanbeveling 6); ook Times Tables Rock Stars werkt met korte rondes en een persoonlijk tempo. Volgens de SLO zijn 6, 7, 8 en 9 de moeilijkere tafels.</p>
    <h3>Samen beginnen</h3>
    <p>Eén of twee rondjes per dag werkt beter dan een lange sessie. Begin met Lastige tafels of met de losse tafel die het minst lukt, en sluit af met Alles door elkaar. Vraag na een fout welke truc had geholpen.</p>
    <h3>Op de tablet</h3>
    <p>Open de link in Chrome, tik op het menu ⋮ en kies <strong>Toevoegen aan startscherm</strong> of <strong>App installeren</strong>. De Tafelclub opent dan als eigen app en werkt ook zonder internet. Voortgang blijft op dit apparaat.</p>
    <h3>Bronnen</h3>
    <ul>${references.map(([label, url]) => `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a></li>`).join("")}</ul>`;
}
function diplomaContent() {
  const date = new Date().toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });
  if (diplomaDone()) {
    return `<div class="diploma">${art("club/puppys-trofeefeest", "diploma-scene", false)}<p class="diploma-kicker">Tafeldiploma</p><p class="diploma-name">${NAME}</p><p>kent de tafels van 2 tot en met 10, ook door elkaar</p><p class="diploma-date">${date}</p></div>
      <div class="dialog-actions">${button("Print je diploma", "print", "primary", "print")}</div>`;
  }
  const row = n => `<li><span class="d-num ${isMix(n) ? "wide" : ""}" style="${toneOf(buddies[n][0])}">${isMix(n) ? mixes[n].title : n}</span>${starKinds.map(kind => `<span class="d-star ${starsOf(n)[kind] ? "on" : ""}">${svg("star")}${{ practice: "Oefenen", sprint: "Snel", quiz: "Toets" }[kind]}</span>`).join("")}</li>`;
  return `${art("gym/squishy-turnhal", "diploma-banner")}<div class="diploma-intro">${art("gym/pip-op-het-podium", "dialog-art")}<p class="diploma-progress"><strong>Haal de drie sterren bij Alles door elkaar.</strong> Dat is de echte diplomatoets. De losse tafels en de lastige tafels zijn je training.</p></div>
    <ul class="diploma-rows">${row("all")}${row("hard")}${tables.map(row).join("")}</ul>
    <div class="dialog-actions">${button("Naar Alles door elkaar", "table", "primary", "play", 'data-n="all"')}</div>`;
}
function revealBody(name, title, extra = "", shiny = false) {
  const more = rewardQueue.length;
  return `<div class="reveal"><span class="reveal-rays"></span><div class="reveal-sticker ${shiny ? "shiny" : ""}" style="${toneOf(name)}">${art(name, "", false)}</div>
    <p class="reveal-name">${title}</p>${extra}
    <div class="dialog-actions center">${more ? button("Verder", "close-modal", "primary", "play") : `${button("Naar mijn stickerboek", "stickers", "primary", "star")}${button("Verder", "close-modal", "secondary")}`}</div></div>`;
}
function renderModal() {
  const type = modal.type;
  let title;
  let description;
  let body = "";
  if (type === "sheet") {
    title = "Tafelkaart";
    description = "Zoek de rij en de kolom. Waar ze elkaar kruisen, staat het antwoord.";
    body = `${matrix()}<div class="dialog-actions">${button("Print tafelkaart", "print", "secondary", "print")}</div>`;
  } else if (type === "parents") {
    title = "Voor ouders";
    description = "Zo werkt de Tafelclub.";
    body = parentsContent();
  } else if (type === "empty") {
    title = `Geen foutjes, ${NAME}!`;
    description = "Sommen die je fout doet, komen hier te staan.";
    body = `<div class="dialog-hero">${art(modes.review.art, "dialog-art")}</div><div class="dialog-actions">${button("Kies een tafel", "home", "primary")}</div>`;
  } else if (type === "stop") {
    title = `Stoppen, ${NAME}?`;
    description = "Maak je rondje af, dan telt het mee voor je stickerboek.";
    body = `<div class="dialog-hero">${art("gym/pauze-met-ster", "dialog-art")}</div><div class="dialog-actions">${button("Verder spelen", "close-modal", "primary", "play", "autofocus")}${button("Stoppen", "confirm-stop", "secondary")}</div>`;
  } else if (type === "diploma") {
    title = "Tafeldiploma";
    description = diplomaDone() ? `Gefeliciteerd, ${NAME}!` : "Zo sta je ervoor.";
    body = diplomaContent();
  } else if (type === "sticker") {
    const [, name, label] = modal.sticker;
    title = modal.shiny ? "Glanssticker!" : `Nieuwe sticker voor ${NAME}!`;
    description = modal.shiny ? "Deze sticker glanst nu in je boek." : "Hij zit in je stickerboek.";
    body = revealBody(name, label, "", modal.shiny);
  } else if (type === "xl") {
    const [name, label] = xls[modal.n];
    title = "XL-squishy!";
    description = `Alle drie de sterren van de tafel van ${modal.n}. Wat knap, ${NAME}!`;
    body = revealBody(name, label, `<p class="reveal-note">Je bent nu de baas van de tafel van ${modal.n}.</p>`);
  } else if (type === "badge") {
    const [, name, label, rule] = badges.find(item => item[0] === modal.id);
    title = "Prestatie!";
    description = rule;
    body = revealBody(badgeArt(name), label);
  } else if (type === "spin") {
    const spins = spinsLeft();
    title = "Geluksmachine!";
    description = `Je hebt ${spins} ${draaien(spins)} tegoed, ${NAME}. Welk maatje komt eruit?`;
    body = `<div class="reveal"><span class="reveal-rays"></span><div class="machine">${art("club/mini-geluksmachine", "", false)}</div>
      <div class="dialog-actions center">${button("Draai!", "spin", "primary big", "gift")}${button("Later", "close-modal", "secondary")}</div></div>`;
  } else if (type === "mini") {
    const spins = spinsLeft();
    title = "Nieuw maatje!";
    description = "Uit de geluksmachine, speciaal voor jou.";
    body = `<div class="reveal"><span class="reveal-rays"></span><div class="reveal-sticker" style="${toneOf(miniArt(modal.id))}">${art(miniArt(modal.id), "", false)}</div>
      <p class="reveal-name">${modal.name}</p>
      <div class="dialog-actions center">${spins ? button(`Nog een keer draaien (${spins})`, "spin-open", "primary", "gift") : ""}${rewardQueue.length ? button("Verder", "close-modal", spins ? "secondary" : "primary", "play") : `${button("Naar mijn stickerboek", "stickers", spins ? "secondary" : "primary", "star")}${button("Verder", "close-modal", "secondary")}`}</div></div>`;
  }
  dialog.className = `dialog-${type}`;
  dialogContent.innerHTML = `<div class="dialog-head"><div><h2 id="dialog-title">${title}</h2><p>${description}</p></div><button type="button" class="close-icon" aria-label="Sluiten" data-action="close-modal">${icon("close")}</button></div><div class="dialog-body">${body}</div>`;
}
function openModal(type, extra = {}) {
  if (!dialog.open) modalTrigger = document.activeElement;
  if (route.page === "round") pauseSprint();
  modal = { type, ...extra };
  renderModal();
  if (!dialog.open) dialog.showModal();
}

/* ---------- Rendering and navigation ---------- */
function render() {
  const page = { home: homePage, table: tablePage, round: roundPage, result: resultPage, stickers: stickersPage }[route.page];
  main.innerHTML = page();
  document.body.classList.toggle("playing", route.page === "round");
  $("#saved-stars").textContent = `${ownedItems().length}/${COLLECTION}`;
  const sound = $("#sound-toggle");
  sound.innerHTML = svg(progress.sound ? "sound" : "mute");
  sound.setAttribute("aria-pressed", String(progress.sound));
  sound.setAttribute("aria-label", progress.sound ? "Geluid staat aan" : "Geluid staat uit");
}
function go(page, options = {}) {
  if (dialog.open) dialog.close();
  if (round && page !== "round") {
    clearTimeout(round.timer);
    cancelAnimationFrame(round.raf);
    round.running = false;
  }
  if (page !== "result") rewardQueue = [];
  route = { ...route, page, ...options, seen: page === "stickers" ? progress.seenItems : null };
  render();
  window.scrollTo(0, 0);
  main.querySelector("h1")?.focus({ preventScroll: true });
  if (page === "round") focusAnswer();
  if (page === "stickers") {
    progress.seenItems = ownedItems();
    save();
  }
  if (page === "result") {
    burst($(".big-score"), 70, 1.6);
    if (result.starNew) setTimeout(() => play("star"), 650);
    if (rewardQueue.length) {
      setTimeout(() => {
        if (route.page === "result" && !dialog.open) nextReward();
      }, 1100);
    }
  }
}
function navigate(action, btn) {
  const raw = btn.dataset.n;
  const n = raw in mixes ? raw : Number(raw);
  switch (action) {
    case "home": go("home"); break;
    case "stickers": go("stickers"); break;
    case "table": go("table", { n }); break;
    case "back-table": go("table", { n: result?.n ?? route.n }); break;
    case "start": startRound(btn.dataset.mode, route.n); break;
    case "review": startRound("review", route.n); break;
    case "again": startRound(result.mode, result.n); break;
    case "sprint-start": startSprint(); break;
    case "key": pressKey(btn.dataset.key); break;
    case "hint": hint(); break;
    case "skip": submitAnswer(true); break;
    case "next": nextQuestion(); break;
    case "spin-open":
      if (spinsLeft()) openModal("spin");
      break;
    case "spin": spin(); break;
    case "sound":
      progress.sound = !progress.sound;
      save();
      render();
      if (progress.sound) play("tick");
      if (route.page === "round") focusAnswer();
      break;
    case "sheet": openModal("sheet"); break;
    case "parents": openModal("parents"); break;
    case "backup-save": backupSave(); break;
    case "backup-pick": $("#backup-file")?.click(); break;
    case "backup-apply": backupApply(); break;
    case "backup-cancel":
      modal.pending = null;
      modal.note = null;
      renderModal();
      break;
    case "diploma": openModal("diploma"); break;
    case "print":
      document.body.classList.add("print-sheet");
      window.print();
      document.body.classList.remove("print-sheet");
      break;
    case "close-modal": dialog.close(); break;
    case "stop":
      interrupted = null;
      openModal("stop");
      break;
    case "confirm-stop": {
      const redirect = interrupted;
      interrupted = null;
      if (redirect) navigate(redirect.action, redirect.btn);
      else if (round.mode === "review") go("home");
      else go("table", { n: round.n });
      break;
    }
  }
}

document.addEventListener("click", event => {
  const btn = event.target.closest("[data-action]");
  if (!btn || btn.disabled) return;
  event.preventDefault();
  const { action } = btn.dataset;
  if (route.page === "round" && (action === "home" || action === "stickers") && !dialog.contains(btn)) {
    interrupted = { action, btn };
    openModal("stop");
    return;
  }
  navigate(action, btn);
});
document.addEventListener("mousedown", event => {
  if (event.target.closest(".key")) event.preventDefault();
});
document.addEventListener("submit", event => {
  if (event.target.id !== "answer-form") return;
  event.preventDefault();
  submitAnswer();
});
document.addEventListener("change", event => {
  if (event.target.id === "backup-file") backupRead(event.target.files?.[0]);
});
document.addEventListener("input", event => {
  if (event.target.id !== "answer") return;
  event.target.value = event.target.value.replace(/\D/g, "").slice(0, 3);
  event.target.classList.remove("shake", "wrong");
  if (round?.mode === "sprint") sprintAutoCheck(event.target.value);
});
document.addEventListener("keydown", event => {
  if (route.page !== "round" || dialog.open || !round.started) return;
  if (document.activeElement === $("#answer")) return;
  if (/^\d$/.test(event.key)) {
    pressKey(event.key);
    event.preventDefault();
  } else if (event.key === "Backspace") {
    pressKey("back");
    event.preventDefault();
  }
});
dialog.addEventListener("click", event => {
  if (event.target === dialog && modal.type !== "spin") dialog.close();
});
dialog.addEventListener("close", () => {
  if (modalTrigger?.isConnected && dialog.contains(document.activeElement)) modalTrigger.focus();
  if (route.page === "round") {
    resumeSprint();
    focusAnswer();
  }
  if (route.page === "result" && rewardQueue.length) setTimeout(nextReward, 250);
  else if (route.page === "home" || route.page === "result" || route.page === "stickers") render();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pauseSprint();
  else resumeSprint();
});
document.querySelectorAll("body > header [data-icon]").forEach(node => {
  node.innerHTML = svg(node.dataset.icon);
});
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
// Ask the browser not to clear the club's storage when the device runs low on space.
navigator.storage?.persist?.().then(granted => { storageKept = granted; }).catch(() => {});
if (!Array.isArray(progress.seenItems)) {
  progress.seenItems = ownedItems();
  save();
}
render();
