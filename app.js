/* Foody – App-Logik (Entwurf: alles wird nur in diesem Browser gespeichert) */
(() => {
"use strict";
const { ABTEILUNGEN, ZUTATEN, GERICHTE } = window.FOODY;
const { teller: zeichne, leer, zeichnungAus, aura, streu, bild } = window.FOODY_TELLER;
const farbe = r => { const [a, b] = aura(r); return `--a:${a};--b:${b}`; };          // jedes Gericht bringt sein Licht mit
const bilder = new WeakMap();                                    // jeder Teller wird nur einmal gezeichnet
const teller = r => { if (!bilder.has(r)) bilder.set(r, zeichne(r)); return bilder.get(r); };
const ruhig = matchMedia("(prefers-reduced-motion:reduce)");
const tick = () => navigator.vibrate?.(8);

/* ------------------------------------------------------------------ Grundlagen */
const $ = (s, o = document) => o.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = n => String(n).padStart(2, "0");
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const plus = (s, n) => { const [y, m, d] = s.split("-").map(Number); return iso(new Date(y, m - 1, d + n)); };
const alsDatum = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const heute = () => iso(new Date());
const tageBis = s => Math.round((alsDatum(s) - alsDatum(heute())) / 864e5);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const eur = v => v.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
const euro = v => v.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
/* „43,27“, „43.27“, „1.043,27 €“ -> Zahl, alles andere -> 0 */
const betrag = t => { t = t.replace(/[€\s]/g, ""); t = t.includes(",") || /^\d{1,3}(\.\d{3})+$/.test(t) ? t.replace(/\./g, "").replace(",", ".") : t; return /^\d{1,6}(\.\d{1,2})?$/.test(t) ? +t : 0; };
const ca = v => "ca. " + Math.round(v).toLocaleString("de-DE") + " €";
const tagKurz = s => alsDatum(s).toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "numeric" });
const wochentag = s => alsDatum(s).toLocaleDateString("de-DE", { weekday: "long" });
const datumKurz = s => alsDatum(s).toLocaleDateString("de-DE", { day: "numeric", month: "numeric" });
const tagName = s => s === heute() ? "Heute" : s === plus(heute(), 1) ? "Morgen" : wochentag(s);
const tagLang = s => tagName(s) + (tageBis(s) > 6 ? ` (${datumKurz(s)})` : "");      // ab dem achten Tag gibt es jeden Wochentag zweimal
const ICO = {
  woche: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 11h18"/>',
  vorrat: '<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M5 10h14M9 5.500v2M9 13.500v3"/>',
  kochbuch: '<path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z"/><path d="M4 20a2 2 0 0 0 2 1h13v-3M9 8h6"/>',
  einkauf: '<path d="M3 9h18l-2 11H5z"/><path d="M8 9l3-6M16 9l-3-6M10 13v3M14 13v3"/>',
  wir: '<circle cx="8.500" cy="8" r="3.500"/><path d="M2 20c0-4 3-6 6.500-6s6.500 2 6.500 6"/><path d="M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.500.800 4 2.700 4 5.500"/>',
  links: '<path d="M15 5l-7 7 7 7"/>', rechts: '<path d="M9 5l7 7-7 7"/>', zu: '<path d="M6 6l12 12M18 6L6 18"/>',
  haken: '<path d="M5 13l5 5L19 7"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  mehr: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  nadel: '<path d="M9 3h6l-1 6 4 4H6l4-4z"/><path d="M12 13v8"/>',
  teilen: '<path d="M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  zurueck: '<path d="M4 9h10a6 6 0 0 1 0 12H8"/><path d="M8 5L4 9l4 4"/>',
  stift: '<path d="M4 20l1-5L16 4l4 4L9 19z"/>', pause: '<path d="M9 5v14M15 5v14"/>', tausch: '<path d="M4 8h14l-4-4M20 16H6l4 4"/>',
  mischen: '<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>', runter: '<path d="M6 9l6 6 6-6"/>', liste: '<path d="M4 6l1.500 1.500L8 5M4 12l1.500 1.500L8 11M4 18l1.500 1.500L8 17M12 6.500h8M12 12.500h8M12 18.500h8"/>',
  sprechen: '<path d="M4 5h16v11H11l-5 4v-4H4z"/>',
  whatsapp: '<path d="M3.500 20.500l1.300-4.600a8.800 8.800 0 1 1 3.300 3.300z"/><path d="M9.300 8.200c-.900 1-.700 2.600 1.100 4.500s3.600 2.300 4.600 1.400l.300-1.200-1.900-1-.900.800c-.900-.400-1.500-1-1.900-1.900l.800-.900-1-1.900z"/>',
  lupe: '<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5"/>', eilt: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'
};
const ico = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICO[n]}</svg>`;

/* ------------------------------------------------------------------ Aussehen: hell, mit Amy oder dunkel */
const DESIGN = { hell: ["Hell", "#F9ECEF"], amy: ["Amy", "#E9F1ED"], dunkel: ["Dunkel", "#27131F"] };
let design = DESIGN[document.documentElement.dataset.design] ? document.documentElement.dataset.design : "hell";
function nimmDesign(d) { design = d; document.documentElement.dataset.design = d; $('meta[name="theme-color"]').content = DESIGN[d][1]; try { localStorage.setItem("foody-design", d); } catch (e) { /* gilt dann nur bis zum Schließen */ } }
/* Amy, der Küchenhund: sechs Bilder in amy/, in Blender modelliert. Es gibt sie nur in ihrem Design. Antippen heißt streicheln. */
const AMY = { guckt: [380, 298], satt: [380, 298], wartet: [540, 732], freut: [540, 676], schnueffelt: [600, 390], schlaeft: [700, 356] };
const amyBild = pose => `<img class="hund ${pose}" src="amy/${pose}.webp" width="${AMY[pose][0]}" height="${AMY[pose][1]}" alt="" decoding="async" draggable="false">`;
const hund = (pose, cls = "") => design === "amy" ? `<button type="button" class="hundplatz ${cls}" data-a="streicheln" aria-label="Amy streicheln">${amyBild(pose)}</button>` : "";

/* ------------------------------------------------------------------ Gespeicherter Stand */
const KEY = "foody-entwurf-1", KONTO = window.FOODY_KONTO;
const START = () => ({
  leute: [
    { id: "p1", name: "Gemüse-Fan", typ: "gemuese", nie: [] },
    { id: "p2", name: "Nudel-Fan", typ: "nudeln", nie: [] },
    { id: "p3", name: "Person 3", typ: "alles", nie: [] },
    { id: "p4", name: "Person 4", typ: "alles", nie: [] }
  ],
  nie: [], budget: null, maxZeit: 45,
  vorrat: {
    kartoffeln: { q: 1500 }, zwiebeln: { q: 5 }, moehren: { q: 700, weg: true }, knoblauch: { q: 6 }, eier: { q: 6 },
    milch: { q: 1000 }, kaese: { q: 150, bis: plus(heute(), 3) }, butter: { q: 180 }, spaghetti: { q: 500 }, nudeln: { q: 500 },
    reis: { q: 800 }, passata: { q: 500 }, dosentom: { q: 800 }, linsen: { q: 400 }, mehl: { q: 900 }, tommark: { q: 120 }
  },
  basisFehlt: [], plan: {}, eigene: [], custom: {}, bewertung: {}, gekocht: [], extra: [], ok: {}, seiten: [], ki: "chatgpt", beispiel: true, topf: null, kasse: null
});
let S, gelesen = null;                                // gelesen: der Text, den dieses Fenster zuletzt gelesen oder geschrieben hat
const holen = () => { try { return localStorage.getItem(KEY); } catch (e) { return gelesen; } };
const nimmStand = t => { gelesen = t; try { S = Object.assign(START(), JSON.parse(t) || {}); } catch (e) { S = START(); } };
const ablegen = () => { gelesen = JSON.stringify(S); localStorage.setItem(KEY, gelesen); };
nimmStand(holen());
const sichern = () => { try { ablegen(); } catch (e) { toast("Speichern klappt in diesem Browser nicht."); } KONTO.geaendert(); };
/* Foody kann doppelt offen sein (App und Browser). Dann gilt immer der zuletzt gespeicherte Stand. */
const auffrischen = () => { const t = holen(); if (!t || t === gelesen) return; nimmStand(t); vorher = null; fremdRender(); };
addEventListener("storage", e => { if (e.key === KEY) auffrischen(); });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") auffrischen(); });
let vorher = null;
const merke = () => { vorher = JSON.stringify(S); };

let tab = "woche", filter = new Set(), suchtext = "", bisTag = null, neuTage = new Set();
const zut = id => ZUTATEN[id] || S.custom[id] || { id, n: id, d: "sonst", u: "", p: 1, e: 0 };
const alle = () => [...GERICHTE, ...S.eigene];
const rez = id => alle().find(r => r.id === id);
/* Die Planungswoche: sieben Tage ab dem Tag, den ihr euch ausgesucht habt (S.ab). Ohne eine laufende Woche zählt ab heute.
   S.ab und S.wochenstart stehen absichtlich nicht in START, sonst hält der Abgleich den leeren Wert für eine Änderung. */
const SAMSTAG = 6;
const wocheSteht = () => !!S.ab && Math.abs(tageBis(S.ab)) <= 6;
const ab = () => wocheSteht() ? S.ab : heute();
const planwoche = (a = ab()) => Array.from({ length: 7 }, (_, i) => plus(a, i)).filter(d => d >= heute());
/* Alle Tage, die Foody zeigt: die nächsten sieben, oder bis zum Ende einer Woche, die erst noch beginnt. Steht dahinter noch ein Gericht, geht es bis dorthin. */
const tage = () => {
  const a = ab(), h = heute(), l = []; let e = plus(a > h ? a : h, 6);
  for (const d in S.plan) if (d > e && tageBis(d) <= 12 && belegt(d)) e = d;
  for (let d = h; d <= e; d = plus(d, 1)) l.push(d); return l;
};
const istOffen = d => { const p = S.plan[d]; return !(p && (p.fest || p.fertig || p.frei)); };
const belegt = d => !!rez(S.plan[d]?.id);
const bis = () => tage().includes(bisTag) ? bisTag : tage().at(-1);      // ohne eigene Wahl: alles, was geplant ist
const faktor = () => S.leute.length / 4;

/* ------------------------------------------------------------------ Mengen */
const BRUCH = { .25: "¼", .5: "½", .75: "¾" };
function zahl(n) {
  const g = Math.floor(n + 1e-6), r = Math.round((n - g) * 4) / 4;
  if (r === 1) return String(g + 1);
  return BRUCH[r] ? (g || "") + BRUCH[r] : Number.isInteger(n) ? String(n) : n.toLocaleString("de-DE", { maximumFractionDigits: 1 });
}
const MEHRZAHL = { Dose: "Dosen", Glas: "Gläser", Zehe: "Zehen" };
function menge(m, u) {
  if (!m) return "";
  if (u === "g" || u === "ml") {
    if (m >= 1000) return (m / 1000).toLocaleString("de-DE", { maximumFractionDigits: 1 }) + (u === "g" ? " kg" : " l");
    return Math.round(m / 5) * 5 + " " + u;
  }
  const t = zahl(Math.ceil(m * 4 - .01) / 4);
  if (u === "Stk") return t + " Stück";
  return t + " " + (m > 1 ? MEHRZAHL[u] || u : u);
}
const fuerTag = d => d === heute() ? "heute" : d === plus(heute(), 1) ? "morgen" : tagLang(d);
const schritt = z => z.u === "g" || z.u === "ml" ? (z.p >= 800 ? 250 : z.p >= 400 ? 100 : 50) : 1;

/* Zutat am Namen erkennen: erst genau, dann als ganzes Wort (längster Treffer gewinnt) */
const normal = s => String(s).toLowerCase().replace(/\(.*?\)/g, " ").replace(/[^a-zäöüß0-9 -]/g, " ").replace(/\s+/g, " ").trim();
function findZutat(name) {
  const n = normal(name); if (!n) return null;
  const k = [...Object.values(ZUTATEN), ...Object.values(S.custom)].flatMap(z => [z.n, ...(z.syn || [])].map(w => [normal(w), z]));
  const genau = k.find(([w]) => w === n); if (genau) return genau[1];
  return (k.filter(([w]) => w && (" " + n + " ").includes(" " + w + " ")).sort((a, b) => b[0].length - a[0].length)[0] || [])[1] || null;
}
function zutatOderNeu(name, u = "Stk") {
  const da = findZutat(name); if (da) return da;
  const n = String(name).trim().slice(0, 60), id = "c-" + uid();
  if (/^(el|tl|prisen?)$/i.test(u || "")) {          // löffelweise = Gewürz; gilt als leer, bis ihr es im Vorrat antippt
    S.basisFehlt.push(id);
    return S.custom[id] = { id, n, d: "basis", u: "", p: 1, e: 0, basis: true, syn: [] };
  }
  return S.custom[id] = { id, n, d: "sonst", u: ["g", "ml"].includes(u) ? u : "Stk", p: ["g", "ml"].includes(u) ? 250 : 1, e: 0, syn: [] };
}
const GEWICHT = { kartoffeln: 120, moehren: 80, tomaten: 80, zwiebeln: 90, paprika: 170, zucchini: 250, brokkoli: 500, blumenkohl: 1000, lauch: 200, gurke: 400, eier: 60, broetchen: 60, mais: 285, kidney: 250, kichererbsen: 250, thunfisch: 150, weisskohl: 1200, salat: 400, apfelmus: 700, wiener: 80, bratwurst: 100 };
const LOEFFEL = { el: 12, tl: 4 };
/* Menge aus Text oder KI-Antwort in die Einheit der Zutat umrechnen */
function umrechnen(z, m, einheit) {
  if (z.basis) return 0;
  let u = String(einheit || "").toLowerCase().replace(/\.$/, "");
  m = Number(m) || 0;
  if (u === "kg") { m *= 1000; u = "g"; }
  if (u === "l" || u === "liter") { m *= 1000; u = "ml"; }
  if (u === "cl") { m *= 10; u = "ml"; }
  if (LOEFFEL[u]) { m *= LOEFFEL[u]; u = "g"; }
  if (!m) return z.u === "g" || z.u === "ml" ? Math.min(z.p, 100) : 1;
  const wiegt = u === "g" || u === "ml", sollWiegen = z.u === "g" || z.u === "ml";
  if (wiegt === sollWiegen) return m;
  if (sollWiegen) return /dose|glas|pack|pck|päck|becher|bund/.test(u) ? m * z.p : m * (GEWICHT[z.id] || z.p);
  return Math.max(.25, Math.round(m / (GEWICHT[z.id] || 250) * 4) / 4);
}
const ZAHL = { "½": .5, "¼": .25, "¾": .75 };
function liesZeile(t) {
  const m = String(t).trim().replace(/^[-–•*]\s*/, "").match(/^((?:\d+\s*)?[½¼¾]|\d+\s*\/\s*\d+|\d+(?:[.,]\d+)?)?\s*(?:(kg|g|ml|cl|l|liter|el|tl|stk|stück|dosen?|glas|gläser|becher|bund|pck|packung(?:en)?|päckchen|zehen?|prisen?)\.?(?=\s))?\s*(.+)$/i);
  if (!m) return null;
  let z = 0;
  if (m[1]) {
    if (m[1].includes("/")) { const [a, b] = m[1].split("/").map(Number); z = b ? a / b : 0; }
    else z = [...m[1]].reduce((s, c) => s + (ZAHL[c] || 0), 0) + (parseFloat(m[1].replace(",", ".")) || 0);
  }
  return { m: z, u: m[2] || "", name: m[3].trim() };
}

/* ------------------------------------------------------------------ Was ist da, was fehlt? */
const habe = id => zut(id).basis ? (S.basisFehlt.includes(id) ? 0 : 1) : (S.vorrat[id]?.q || 0);
const reicht = (z, f = faktor()) => zut(z.id).basis ? !!habe(z.id) : habe(z.id) >= z.m * f * .9;
const eilig = id => { const v = S.vorrat[id]; return !!v && v.q > 0 && (v.weg || (v.bis && tageBis(v.bis) <= 3)); };
function stand(r) {
  const echte = r.zut.filter(z => !zut(z.id).basis), f = faktor();
  const fehlt = r.zut.filter(z => !reicht(z));
  return {
    gesamt: echte.length, da: echte.filter(z => reicht(z, f)).length, fehlt,
    kosten: echte.reduce((s, z) => s + z.m * f / zut(z.id).p * zut(z.id).e, 0),
    eilt: echte.filter(z => eilig(z.id)).map(z => z.id)
  };
}
const GEMUESE = id => zut(id).d === "gem" || ["erbsen", "spinat", "mais", "kidney", "kichererbsen", "linsen", "tellerlinsen"].includes(id);
const verboten = r => r.zut.some(z => S.nie.includes(z.id));

/* ------------------------------------------------------------------ Vorschläge
   Je höher die Punktzahl, desto besser passt das Gericht an diesem Tag. */
const gesehen = new Map();   // merkt sich beim Neumischen, was eben schon vorgeschlagen war
function punkte(r, tag, umfeld, verbraucht) {
  if (verboten(r)) return -1e6;
  const s = stand(r);
  let p = 30 * s.da / Math.max(1, s.gesamt);
  p += 16 * Math.min(3, s.eilt.filter(i => !verbraucht.has(i)).length);           // was wegmuss, zuerst
  p -= 20 * (gesehen.get(r.id) || 0);                                             // gerade erst weggemischt
  p -= Math.max(0, s.kosten / Math.max(.25, faktor()) - 5) * 1.2;                                      // günstig
  const gem = r.zut.filter(z => GEMUESE(z.id)).length;
  for (const l of S.leute) {
    const w = S.bewertung[r.id]?.[l.id];
    if (w != null) p += [-16, -2, 9][w];
    for (const z of r.zut) if (l.nie.includes(z.id)) p -= z.extra ? 2 : 20;        // getrennt serviert stört kaum
    if (l.typ === "gemuese") p += Math.min(4, gem) * 1.2;
    if (l.typ === "nudeln") p += (r.base === "Nudeln" ? 5 : 0) + (r.art === "flex" || r.art === "fleisch" ? 4 : 0);
  }
  const zuletzt = S.gekocht.filter(g => g.id === r.id).map(g => -tageBis(g.date)).sort((a, b) => a - b)[0];
  if (zuletzt != null) p -= zuletzt < 14 ? 30 : zuletzt < 28 ? 10 : 0;
  const wt = alsDatum(tag).getDay();
  if (S.maxZeit && wt > 0 && wt < 6 && r.zeit > S.maxZeit) p -= 24;
  // Abwechslung und Ausgewogenheit über die Woche
  const andere = Object.entries(umfeld).filter(([d]) => d !== tag).map(([d, id]) => [d, rez(id)]).filter(x => x[1]);
  if (andere.some(([, a]) => a.id === r.id)) p -= 200;
  for (const [d, a] of andere) if (Math.abs(alsDatum(d) - alsDatum(tag)) < 1.5 * 864e5 && a.base === r.base) p -= 16;
  const a0 = ab(), zaehl = t => andere.filter(([d, a]) => (d >= a0) === (tag >= a0) && t(a)).length;      // Reste der alten Woche zählen nicht mit
  if (zaehl(a => a.base === r.base) >= 2) p -= 12;
  if (r.art === "fleisch" && zaehl(a => a.art === "fleisch") >= 2) p -= 18;
  if (r.art === "fisch") p += zaehl(a => a.art === "fisch") ? -14 : 7;
  if (r.art === "veggie" && zaehl(a => a.art === "veggie") < 2) p += 5;
  return p;
}
const umfeld = () => Object.fromEntries(tage().filter(d => S.plan[d]?.id).map(d => [d, S.plan[d].id]));
function verbrauchtVon(u, ohne) {
  return new Set(Object.entries(u).filter(([d]) => d !== ohne).flatMap(([, id]) => rez(id)?.zut.map(z => z.id) || []));
}
function besteListe(tag, nicht = [], zufall = 14, n = 1) {
  const u = umfeld(), v = verbrauchtVon(u, tag);
  return alle().filter(r => !nicht.includes(r.id) && !verboten(r))
    .map(r => [punkte(r, tag, u, v) + Math.random() * zufall, r]).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]);
}
const bestes = (tag, nicht, zufall) => besteListe(tag, nicht, zufall)[0];
/* Vorige Pläne: Verschwinden Gerichte aus dem Plan, legt Foody den alten Stand in S.sicherungen ab, höchstens fünf.
   Die Liste wird mit abgeglichen, also geht das Zurückholen von jedem Handy aus. Auch S.sicherungen fehlt in START (siehe S.ab). */
const gerichteAb = plan => Object.entries(plan || {}).filter(([d, p]) => d >= heute() && rez(p.id));
const abdruck = plan => gerichteAb(plan).map(([d, p]) => d + p.id).sort().join();
const verloren = (alt, neu) => { const da = new Set(gerichteAb(neu).map(([, p]) => p.id)); return gerichteAb(alt).filter(([, p]) => !p.fertig && !da.has(p.id)).length; };
const vorige = () => (S.sicherungen || []).filter(x => verloren(x.plan, S.plan)).sort((a, b) => b.wann - a.wann);
/* alt: der Stand vor der Änderung. fremd: Die Änderung kam vom anderen Handy, dann zählt erst der Verlust von zwei Gerichten. */
function sichere(alt, fremd) {
  if (verloren(alt.plan, S.plan) < (fremd ? 2 : 1)) return false;
  const a = abdruck(alt.plan), l = (S.sicherungen || []).filter(x => gerichteAb(x.plan).length), doppelt = l.some(x => abdruck(x.plan) === a);
  if (fremd && doppelt) return false;                     // das andere Handy hat ihn schon gesichert
  const plan = Object.fromEntries(Object.entries(alt.plan).filter(([d]) => d >= heute()));
  const n = [...l.filter(x => abdruck(x.plan) !== a), { id: uid(), wann: Date.now(), ab: alt.ab, plan: JSON.parse(JSON.stringify(plan)) }].sort((x, y) => x.wann - y.wann);
  /* Zu viele: Der Plan geht, der am kürzesten galt. So verdrängt wiederholtes Neumischen nicht den, mit dem ihr gelebt habt. */
  while (n.length > 5) { let k = 1; for (let i = 2; i < n.length - 1; i++) if (n[i].wann - n[i - 1].wann < n[k].wann - n[k - 1].wann) k = i; n.splice(k, 1); }
  S.sicherungen = n; return true;
}
/* Neu mischen: andere Gerichte für die laufende Woche. Gibt es noch keine mit eigenem Starttag, kommen keine Tage dazu. */
function planen() {
  merke(); const offen = planwoche().filter(d => istOffen(d) && (wocheSteht() || belegt(d)));
  fuelle(offen, offen.length ? "Plan steht." : "Alle Tage sind festgehalten.", !!offen.length);
}
function fuelle(offen, text, undo) {
  document.documentElement.style.removeProperty("--rx");
  for (const [id, n] of gesehen) gesehen.set(id, n * .6);
  offen.forEach(d => { const id = S.plan[d]?.id; if (id) gesehen.set(id, (gesehen.get(id) || 0) + 1); delete S.plan[d]; });
  for (const d of offen) { const r = bestes(d); if (r) S.plan[d] = { id: r.id, h: [r.id], p: 0 }; }
  sichere(JSON.parse(vorher)); neuTage = new Set(offen); sichern(); render(); neuTage.clear();
  toast(text, undo);
}
/* Woche ab einem bestimmten Tag. Was in „aus“ steht, wird ausgesetzt. Gerichte, die schon dastehen, bleiben immer, auch
   wenn sie jetzt vor oder nach der Woche liegen. Nur leere Tage werden gefüllt. */
function planenAb(neu, aus) {
  merke(); S.ab = neu;
  for (const d of planwoche()) { const p = S.plan[d]; if (p?.fertig) continue; if (aus.has(d)) S.plan[d] = { frei: true }; else if (p?.frei) delete S.plan[d]; }
  fuelle(planwoche().filter(d => !S.plan[d]?.frei && !belegt(d)), neu === heute() ? "Plan steht." : `Plan steht ab ${wochentag(neu)}.`, true);
}
function blaettern(tag, richtung) {
  const p = S.plan[tag]; if (!p || p.fertig || p.frei) return;
  p.h = p.h || [p.id]; p.p = p.p ?? p.h.length - 1;
  if (richtung < 0) { if (p.p === 0) return toast("Das war der erste Vorschlag."); p.p--; }
  else if (p.p < p.h.length - 1) p.p++;
  else { const r = bestes(tag, p.h, 4); if (!r) return toast("Mehr Gerichte habe ich nicht."); p.h.push(r.id); p.p++; }
  p.id = p.h[p.p]; p.fest = false; document.documentElement.style.setProperty("--rx", richtung);
  neuTage = new Set([tag]); sichern(); render(); neuTage.clear();
}

/* ------------------------------------------------------------------ Einkaufsliste */
function einkauf() {
  const m = new Map(), f = faktor();
  for (let d = heute(), e = bis(); d <= e; d = plus(d, 1)) {
    const p = S.plan[d], r = p && !p.fertig && !p.frei && rez(p.id); if (!r) continue;
    for (const z of r.zut) { const e = m.get(z.id) || { m: 0, r: [] }; e.m += z.m * f; if (!e.r.includes(r.name)) e.r.push(r.name); m.set(z.id, e); }
  }
  const out = [];
  for (const [id, e] of m) {
    const z = zut(id);
    if (z.basis) { if (S.basisFehlt.includes(id)) out.push({ id, z, n: 1, fuer: e.r, kosten: z.e }); continue; }
    const fehlt = e.m - habe(id);
    if (fehlt <= e.m * .05) continue;
    const n = Math.ceil(fehlt / z.p - .02) || 1;
    out.push({ id, z, n, brauche: fehlt, fuer: e.r, kosten: n * z.e });
  }
  const ord = Object.keys(ABTEILUNGEN);
  return out.sort((a, b) => ord.indexOf(a.z.d) - ord.indexOf(b.z.d) || a.z.n.localeCompare(b.z.n, "de"));
}
function packText({ z, n }) {
  if (z.basis) return "";
  if (z.p === 1) return n + (z.u === "Stk" ? " Stück" : " " + (n > 1 ? MEHRZAHL[z.u] || z.u : z.u));
  const p = menge(z.p, z.u);
  return n > 1 ? `${n} × ${p}` : p;
}
const offenAnzahl = () => einkauf().filter(x => !S.ok[x.id]).length + S.extra.filter(x => !x.ok).length;

/* ------------------------------------------------------------------ Ansichten */
const fehltText = s => s.fehlt.length ? `<span>${s.fehlt.length} ${s.fehlt.length === 1 ? "fehlt" : "fehlen"}</span>` : `<span class="da">alles da</span>`;
const fakten = (r, s = stand(r)) => `<span class="fakten zahl"><span>${r.zeit} Min</span>${s.kosten ? `<span>${ca(s.kosten)}</span>` : ""}<span class="${s.da === s.gesamt ? "da" : ""}">${s.da === s.gesamt ? "alles da" : `${s.da} von ${s.gesamt} da`}</span></span>`;
const wer = (typ, sonst) => S.leute.filter(l => l.typ === typ).map(l => l.name).join(" & ") || sonst, namen = (typ, sonst) => esc(wer(typ, sonst));
const teile = r => [[wer("gemuese", "Mit viel Gemüse"), r.g || "Extra Gemüse dazu."], [wer("nudeln", "Ganz einfach"), r.n || "Ohne Gemüse anrichten."]];
const haelften = r => `<div class="haelften">${teile(r).map(([w, t]) => `<div><b>${esc(w)}</b>${esc(t)}</div>`).join("")}</div>`;
const nadel = p => p.fest ? `<span class="nadel" title="Bleibt beim Neumischen stehen">${ico("nadel")}</span>` : "";

/* Die Bühne: Teller im Licht seines Gerichts, drumherum schweben die Zutaten */
const buehne = (teller, drum = "") => `<div class="buehne">${drum}${teller}</div>`;
function tagGross(d, leerePlanung) {
  const p = S.plan[d] || {}, r = p.id && rez(p.id), wann = `<p class="wann">Heute, ${tagKurz(d)}</p>`;
  if (!r) return `<section class="heute">${buehne(hund(p.frei ? "schlaeft" : "wartet", "gross") || `<div class="platte">${leer()}</div>`)}<div class="tafel">${wann}<h1>${p.frei ? "Die Küche bleibt kalt" : "Was gibt's?"}</h1>
    ${leerePlanung ? `<p class="leise satz">Foody plant euch sieben Tage, passend zu Vorrat und Geschmack. Wann es losgeht und welcher Tag ausfällt, sucht ihr aus.</p><div class="knopfpaar"><button class="k" data-a="vorhaben">Woche planen</button><button class="k zwei" data-a="aussuchen" data-v="${d}">Selbst wählen</button></div>`
    : `<div class="knopfpaar"><button class="k zwei" data-a="tagmenue" data-v="${d}">Gericht für heute wählen</button></div>`}</div></section>`;
  return `<section class="heute ${neuTage.has(d) ? "neu" : ""}" style="${farbe(r)}" ${p.fertig ? "" : `data-wisch="${d}"`}>${buehne(`<button class="platte" data-a="rezept" data-v="${r.id}" aria-label="${esc(r.name)} öffnen">${teller(r)}${nadel(p)}</button>`, streu(r))}
    <div class="tafel">${hund(p.fertig ? "satt" : "guckt", "rand")}${wann}<h1>${esc(r.name)}</h1>${fakten(r)}
    ${p.fertig ? `<p class="gekocht">${ico("haken")}Heute gekocht</p>` : `<div class="knopfpaar"><button class="k" data-a="kochen" data-v="${r.id}">Jetzt kochen</button><button class="k zwei" data-a="tagmenue" data-v="${d}">Was anderes</button></div>`}${haelften(r)}</div></section>`;
}
function tagKlein(d, i) {
  const p = S.plan[d] || {}, r = p.id && rez(p.id);
  const kopf = `<span class="leise klein">${tagName(d)}, ${datumKurz(d)}</span>`;
  if (!r) return `<li class="tag frei"><div class="platte">${leer()}</div><button class="oeffnen" data-a="tagmenue" data-v="${d}">${kopf}<h3>${p.frei ? "Wird nicht gekocht" : "Noch frei"}</h3></button><button class="rund" data-a="tagmenue" data-v="${d}" aria-label="Gericht für ${fuerTag(d)} wählen">${ico("plus")}</button></li>`;
  const s = stand(r);
  return `<li class="tag ${neuTage.has(d) ? "neu" : ""}" style="--i:${i};${farbe(r)}" data-wisch="${d}"><button class="platte" data-a="rezept" data-v="${r.id}" tabindex="-1" aria-hidden="true">${teller(r)}${nadel(p)}</button>
    <button class="oeffnen" data-a="rezept" data-v="${r.id}">${kopf}<h3>${esc(r.name)}</h3><span class="fakten zahl"><span>${r.zeit} Min</span>${fehltText(s)}</span></button>
    <button class="rund" data-a="tagmenue" data-v="${d}" aria-label="Anderes Gericht für ${fuerTag(d)}">${ico("tausch")}</button></li>`;
}
function vWoche() {
  const ts = tage(), a = ab(), rest = ts.slice(1), spaeter = a > heute(), davor = spaeter ? rest.filter(d => d < a) : [];
  const gs = ts.filter(d => d >= a).slice(0, 7).map(d => S.plan[d]?.id && rez(S.plan[d].id)).filter(Boolean), geplant = ts.some(d => S.plan[d]);
  const kosten = gs.reduce((s, r) => s + stand(r).kosten, 0);
  const z = t => gs.filter(t).length;
  const mix = [[z(r => r.art === "veggie"), "ohne Fleisch"], [z(r => r.art === "flex"), "Fleisch extra"], [z(r => r.art === "fisch"), "mit Fisch"], [z(r => r.base === "Nudeln"), "mit Nudeln"]].filter(x => x[0]).map(x => `${x[0]}× ${x[1]}`).join(", ");
  const drueber = S.budget && kosten > S.budget, liste = l => `<ul class="tage">${l.map((d, i) => tagKlein(d, i + 1)).join("")}</ul>`;
  const mischbar = planwoche().some(d => d > heute() && S.plan[d]?.id && istOffen(d));
  return `<div class="wochenraster">${tagGross(ts[0], !geplant)}
  ${geplant ? `<div>${davor.length ? `<h2 class="wochenkopf">Bis dahin</h2>${liste(davor)}` : ""}
    <h2 class="wochenkopf" id="plan">${spaeter ? `Woche ab ${wochentag(a)}` : "Die nächsten Tage"}</h2>
    <div class="knopfpaar"><button class="k zwei" data-a="vorhaben">Woche planen</button>${mischbar ? `<button class="k zwei" data-a="planen">Neu mischen</button>` : ""}</div>
    ${liste(rest.filter(d => !davor.includes(d)))}
    ${gs.length ? `<div class="summe zahl"><b>${gs.length} ${gs.length === 1 ? "Gericht" : "Gerichte"}, ${ca(kosten)}</b>${S.budget ? ` <span class="leise">von ${eur(S.budget)}</span><div class="balken ${drueber ? "drueber" : ""}"><i style="width:${Math.min(100, kosten / S.budget * 100)}%"></i></div>` : ""}<p class="leise klein">${mix}</p></div>` : ""}
    ${vorigeKnopf()}<button class="k zwei breit" data-a="ki">${ico("sprechen")}Neue Ideen von der KI</button>
    <p class="leise klein satz">Tipp: Teller zur Seite wischen für einen anderen Vorschlag. Preise sind grob geschätzt.</p>${beispiel()}</div>` : `<div>${vorigeKnopf()}${beispiel()}</div>`}</div>`;
}
const vorigeKnopf = () => vorige().length ? `<button class="k zwei breit vorige" data-a="vorige">${ico("zurueck")}Vorigen Plan zurückholen</button>` : "";
/* Blatt mit den vorigen Plänen, der letzte zuerst */
function vorigeBlatt() {
  const wann = t => { const d = iso(new Date(t)), h = new Date(t).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }); return `Ersetzt ${d === heute() ? "heute" : d === plus(heute(), -1) ? "gestern" : `am ${wochentag(d)}, ${datumKurz(d)}`} um ${h} Uhr`; };
  const zeilen = x => Object.keys(x.plan).filter(d => d >= heute() && (x.plan[d].frei || rez(x.plan[d].id))).sort().map(d => `<li><span class="leise">${tagKurz(d)}</span><span>${x.plan[d].frei ? `<span class="leise">wird nicht gekocht</span>` : esc(rez(x.plan[d].id).name)}</span></li>`).join("");
  return `${dkopf("Vorige Pläne")}<div class="dinhalt"><p class="leise">Euer jetziger Plan wird dabei ersetzt. Foody merkt sich auch den, ihr könnt also wieder zurück.</p>${vorige().map(x => `<section class="flaeche vorplan"><h3>${wann(x.wann)}</h3><ul>${zeilen(x)}</ul><button class="k breit" data-a="holeZurueck" data-v="${x.id}">Diesen Plan zurückholen</button></section>`).join("")}</div>`;
}
/* Blatt zu einem Tag: sechs Teller zur Wahl, darunter alles andere */
function tagBlatt(d) {
  const p = S.plan[d] || {}, r = p.id && rez(p.id), zeile = (a, i, t) => `<button data-a="${a}" data-v="${d}">${ico(i)}${t}</button>`;
  return `${dkopf(`${r ? "Was anderes" : "Gericht"} für ${fuerTag(d)}`)}<div class="dinhalt"><button class="k zwei breit" data-a="${p.frei ? "doch" : "frei"}" data-v="${d}">${p.frei ? "Doch wieder kochen" : `${ico("pause")}${tagLang(d)} aussetzen`}</button><div class="dreier">${besteListe(d, r ? [r.id] : [], 6, 6).map(x => karte(x, true, "nimmIdee", d + "|" + x.id)).join("")}</div>
    <div class="optionen">${zeile("aussuchen", "kochbuch", "Im Kochbuch aussuchen")}${r ? zeile("fest", "nadel", p.fest ? "Beim Neumischen wieder tauschen" : "Beim Neumischen stehen lassen") + zeile("tauschen", "tausch", "Mit anderem Tag tauschen") : ""}</div></div>`;
}
/* Blatt zum Planen: Ab wann geht es los, und an welchen Tagen bleibt die Küche kalt? */
let vorhaben = null;            // { ab, aus }, solange das Blatt offen ist
const startName = d => d === heute() ? "Heute" : wochentag(d);      // „Samstag“ statt „Morgen“, denn danach wird gesucht
const planText = d => { const p = S.plan[d] || {}; return p.fertig ? "schon gekocht" : vorhaben.aus.has(d) ? "ausgesetzt" : belegt(d) ? rez(p.id).name : "wird geplant"; };
const planKnopf = () => { const n = planwoche(vorhaben.ab).filter(d => !vorhaben.aus.has(d) && !belegt(d)).length; return n ? `${n} ${n === 1 ? "Gericht" : "Gerichte"} planen` : "Übernehmen"; };
const planTage = () => planwoche(vorhaben.ab).map(d => `<li><button class="schalter" role="switch" aria-checked="${!vorhaben.aus.has(d)}" data-a="planTag" data-v="${d}" ${S.plan[d]?.fertig ? "disabled" : ""}><span class="text"><b>${startName(d)}, ${datumKurz(d)}</b><small>${esc(planText(d))}</small></span><i aria-hidden="true"></i></button></li>`).join("");
const planBlatt = () => `${dkopf("Woche planen")}<div class="dinhalt"><h3 id="pw">Ab welchem Tag?</h3><div class="chips" role="group" aria-labelledby="pw" style="margin-top:10px">${planwoche(heute()).map(d => `<button class="chip" data-a="planAb" data-v="${d}" aria-pressed="${d === vorhaben.ab}">${startName(d)}</button>`).join("")}</div>
  <h3 style="margin-top:26px">Wann wird gekocht?</h3><p class="leise klein">Tippt einen Tag an, um ihn auszusetzen. Gerichte, die schon feststehen, bleiben.</p><ul class="liste" id="pt" style="margin-top:10px">${planTage()}</ul></div><div class="dfuss"><button class="k" data-a="planJetzt">${planKnopf()}</button></div>`;
const beispiel = () => S.beispiel ? `<p class="hinweis">Zum Ausprobieren liegt ein Beispielvorrat im Schrank. <button data-a="leeren">Leeren und selbst eintragen</button></p>` : "";

const passend = () => alle().filter(r => !verboten(r)).map(r => [r, stand(r)]).sort((a, b) => (b[1].eilt.length - a[1].eilt.length) * .6 + b[1].da / b[1].gesamt * 4 - a[1].da / a[1].gesamt * 4).slice(0, 3).map(([r]) => karte(r, true)).join("");
const mengeV = i => menge(S.vorrat[i].q, zut(i).u).replace(" Stück", "");
/* Mengen ändern sich an Ort und Stelle, die Vorschläge ziehen kurz danach nach */
let nachziehen;
function zeigMenge(i, el) { el.closest(".menge").querySelector("span").textContent = mengeV(i); clearTimeout(nachziehen); nachziehen = setTimeout(() => { const p = $("#passend"); if (p) p.innerHTML = passend(); }, 500); }
function vVorrat() {
  const ids = Object.keys(S.vorrat).filter(i => S.vorrat[i].q > 0);
  const zeile = i => {
    const z = zut(i), v = S.vorrat[i], t = v.bis ? tageBis(v.bis) : null;
    const info = [v.weg && "muss weg", v.bis && (t < 0 ? "abgelaufen am " : "haltbar bis ") + tagKurz(v.bis)].filter(Boolean).join(", ");
    return `<li>${bild(i, z.n)}<button class="text" data-a="vorratEdit" data-v="${i}"><b>${esc(z.n)}</b>${info ? `<small class="${eilig(i) ? "eilt" : ""}">${info}</small>` : ""}</button>
      <div class="menge zahl"><button class="rund" data-a="wenigerV" data-v="${i}" aria-label="Weniger ${esc(z.n)}">${ico("minus")}</button><span>${mengeV(i)}</span><button class="rund" data-a="mehrV" data-v="${i}" aria-label="Mehr ${esc(z.n)}">${ico("plus")}</button></div></li>`;
  };
  return `<div class="kopf"><h1>Was ist noch da?</h1></div>${beispiel()}
  <form data-f="vorratNeu" class="suche"><input type="text" name="t" data-i="vorratSuche" autocomplete="off" enterkeyhint="done" placeholder="z. B. 500 g Hackfleisch" aria-label="Zum Vorrat hinzufügen"><button class="k" aria-label="Hinzufügen">${ico("plus")}</button></form><div id="vs"></div>
  <button class="k zwei breit" style="margin-top:10px" data-a="antippen">${ico("liste")}Aus der Liste antippen</button>
  ${ids.length ? `<h2 style="margin-top:26px">Daraus könnt ihr kochen</h2><div class="dreier" id="passend">${passend()}</div>
  <div class="reihe"><button class="k zwei" data-a="passt">Alle passenden Gerichte</button><button class="k still" data-a="ki" data-v="vorrat">KI fragen</button></div>` : `<div class="flaeche" style="margin-top:18px">${hund("schnueffelt", "lang")}<h3>Der Schrank ist leer</h3><p class="leise">Tragt ein, was ihr dahabt. Dann schlägt Foody Gerichte vor, für die ihr kaum etwas kaufen müsst.</p></div>`}
  ${Object.entries(ABTEILUNGEN).filter(([a]) => a !== "basis").map(([a, n]) => { const l = ids.filter(i => zut(i).d === a).sort((x, y) => zut(x).n.localeCompare(zut(y).n, "de")); return l.length ? `<h2 class="abt">${n}</h2><ul class="liste">${l.map(zeile).join("")}</ul>` : ""; }).join("")}
  <h2 class="abt">Gewürze und Grundvorrat</h2><p class="leise klein" style="margin-bottom:10px">Antippen, was leer ist. Es kommt auf die Einkaufsliste, sobald ein Gericht es braucht.</p>
  <div class="chips">${[...Object.values(ZUTATEN), ...Object.values(S.custom)].filter(z => z.basis).map(z => { const weg = S.basisFehlt.includes(z.id); return `<button class="chip ${weg ? "aus" : ""}" data-a="basis" data-v="${z.id}" aria-pressed="${!weg}" style="${weg ? "" : "background:var(--flaeche);color:inherit"}">${esc(z.n)}${weg ? ", leer" : ""}</button>`; }).join("")}</div>`;
}

const karte = (r, kurz, a = "rezept", v = r.id) => { const s = stand(r); return `<button class="karte" style="${farbe(r)}" data-a="${a}" data-v="${v}">${teller(r)}<h3>${esc(r.name)}</h3><span class="fakten zahl">${kurz ? "" : `<span>${r.zeit} Min</span>${s.kosten ? `<span>${ca(s.kosten)}</span>` : ""}`}${fehltText(s)}</span></button>`; };
const FILTER = { vorrat: "Passt zum Vorrat", schnell: "Bis 30 Minuten", billig: "Unter 6 €", veggie: "Ohne Fleisch", nudeln: "Nudeln", gern: "Lieblinge", eigene: "Unsere" };
let wahlTag = null;
let schub = 0, hin = null;          // hin: wohin gleich gescrollt wird
function trefferListe() {
  const q = normal(suchtext);
  let l = alle().filter(r => !verboten(r) && (!q || normal(r.name + " " + r.zut.map(z => zut(z.id).n).join(" ")).includes(q)));
  const T = {
    schnell: r => r.zeit <= 30, billig: r => stand(r).kosten / faktor() < 6, veggie: r => r.art === "veggie" || r.art === "flex", nudeln: r => r.base === "Nudeln",
    gern: r => { const b = Object.values(S.bewertung[r.id] || {}); return b.length > 0 && b.every(x => x > 0) && b.some(x => x === 2); }, eigene: r => r.eigen
  };
  for (const f of filter) if (T[f]) l = l.filter(T[f]);
  if (filter.has("vorrat")) l = l.map(r => [r, stand(r)]).sort((a, b) => a[1].fehlt.length - b[1].fehlt.length || b[1].eilt.length - a[1].eilt.length).map(x => x[0]);
  else l.sort((a, b) => a.name.localeCompare(b.name, "de"));
  /* Erst zeigen, was auf den Schirm passt, den Rest direkt danach */
  const nr = ++schub, sofort = (hin ?? scrollY) > 200 ? l.length : 8, rest = l.slice(sofort);
  if (rest.length) requestAnimationFrame(() => setTimeout(() => { if (nr === schub) $(".karten")?.insertAdjacentHTML("beforeend", rest.map(r => karte(r)).join("")); }, 0));
  return l.length ? `<div class="karten">${l.slice(0, sofort).map(r => karte(r)).join("")}</div>` : `<div class="flaeche" style="margin-top:18px">${hund("schnueffelt", "lang")}<h3>Kein Gericht gefunden</h3><p class="leise">${filter.has("eigene") && !S.eigene.length ? "Ihr habt noch kein eigenes Gericht gespeichert." : "Nimm einen Filter weg oder such nach einer Zutat."}</p></div>`;
}
function vKochbuch() {
  return `<div class="kopf"><h1>${wahlTag ? `Gericht für ${fuerTag(wahlTag)}` : "Kochbuch"}</h1>${wahlTag ? `<button class="k still" data-a="wahlEnde">Abbrechen</button>` : `<button class="rund voll" data-a="neuesGericht" aria-label="Neues Gericht">${ico("plus")}</button>`}</div>
  <div class="suche"><input type="search" data-i="suche" value="${esc(suchtext)}" placeholder="Gericht oder Zutat suchen" aria-label="Gericht oder Zutat suchen"></div>
  <div class="chips zeile">${Object.entries(FILTER).map(([k, n]) => `<button class="chip" data-a="filter" data-v="${k}" aria-pressed="${filter.has(k)}">${n}</button>`).join("")}</div>
  <div id="treffer">${trefferListe()}</div>`;
}

const hakenZeile = (a, v, an, titel, rechts, unten) => `<li><button class="haken" role="checkbox" aria-checked="${!!an}" data-a="${a}" data-v="${v}"><i>${ico("haken")}</i><span class="text"><b>${titel}</b>${unten ? `<small>${unten}</small>` : ""}</span><span class="zahl rechts">${rechts}</span></button></li>`;
const wagen = () => { const l = einkauf(); return [l.filter(x => S.ok[x.id]).length + S.extra.filter(x => x.ok).length, l.length + S.extra.length]; };
const wagenHtml = ([da, n] = wagen()) => n ? `<div class="balken"><i style="transform:scaleX(${da / n})"></i></div><span class="zahl">${da === n ? "Alles im Wagen" : `${da} von ${n} im Wagen`}</span>` : "";
const fussHtml = ([da] = wagen()) => da ? `<button class="k breit" data-a="eingekauft">Fertig eingekauft</button>` : "";
/* Abhaken, ohne die Liste neu zu bauen */
function zeigWagen(el) {
  const an = el.getAttribute("aria-checked") !== "true"; el.setAttribute("aria-checked", an); if (an) tick();
  const w = wagen(), b = $("#wagen i"); b.style.transform = `scaleX(${w[0] / w[1]})`; $("#wagen span").textContent = w[0] === w[1] ? "Alles im Wagen" : `${w[0]} von ${w[1]} im Wagen`;
  if (!!w[0] !== !!$("#fuss").firstChild) $("#fuss").innerHTML = fussHtml(w); leiste();
}
function vEinkauf() {
  const l = einkauf(), summe = l.reduce((s, x) => s + x.kosten, 0);
  const abt = Object.entries(ABTEILUNGEN).map(([a, n]) => { const t = l.filter(x => x.z.d === a); return t.length ? `<h2 class="abt">${n}</h2><ul class="liste">${t.map(x => hakenZeile("abhaken", x.id, S.ok[x.id], esc(x.z.n), packText(x), esc(x.fuer.length > 2 ? `für ${x.fuer.length} Gerichte` : x.fuer.join(", ")))).join("")}</ul>` : ""; }).join("");
  return `<div class="kopf"><div><h1>Einkaufsliste</h1><p class="leise zahl">${l.length ? `${ca(summe)} für` : "Für"} alles bis <span class="wahl"><select id="bis" data-c="bis" aria-label="Einkaufen für die Gerichte bis">${tage().map(d => `<option value="${d}" ${d === bis() ? "selected" : ""}>${tagLang(d)}</option>`).join("")}</select>${ico("runter")}</span></p></div><button class="rund" data-a="teilen" aria-label="Liste teilen">${ico("teilen")}</button></div>
  <form data-f="extraNeu" class="suche"><input type="text" name="t" autocomplete="off" enterkeyhint="done" placeholder="Was fehlt noch?" aria-label="Auf die Liste setzen"><button class="k" aria-label="Hinzufügen">${ico("plus")}</button></form>
  <div id="wagen">${wagenHtml()}</div>
  ${S.extra.length ? `<h2 class="abt">Selbst aufgeschrieben</h2><ul class="liste">${S.extra.map(x => hakenZeile("extraOk", x.id, x.ok, esc(x.t), "")).join("")}</ul>` : ""}
  ${abt || `<div class="flaeche" style="margin-top:18px">${hund(Object.keys(umfeld()).length ? "schlaeft" : "schnueffelt", "lang")}<h3>${Object.keys(umfeld()).length ? "Für den Plan habt ihr alles da" : "Noch kein Wochenplan"}</h3><p class="leise">${Object.keys(umfeld()).length ? "Hier steht wieder etwas, sobald ein Gericht dazukommt." : "Plant ein paar Gerichte, dann schreibt sich die Liste von selbst."}</p>${Object.keys(umfeld()).length ? "" : `<button class="k zwei" style="margin-top:12px" data-a="tab" data-v="woche">Zum Wochenplan</button>`}</div>`}
  ${KONTO.aktiv ? `<h2 class="abt">Was hat es gekostet?</h2><div class="flaeche"><p class="leise">Wenn ihr mögt, tragt den Betrag vom Kassenzettel gleich als Ausgabe ins Cashboard ein.</p>${S.kasse ? `<p class="klein" style="margin-top:8px">Zuletzt gebucht: <b>${euro(S.kasse.betrag)}</b> ${S.kasse.date === heute() ? "heute" : `am ${S.kasse.date.split("-").reverse().map((x, i) => i < 2 ? +x + "." : x).join("")}`} in „${esc(S.kasse.topf)}“</p>` : ""}<button class="k zwei breit" style="margin-top:14px" data-a="kasse">Ins Cashboard buchen</button></div>` : ""}
  <div class="fuss" id="fuss">${fussHtml()}</div>`;
}

const TYPEN = { gemuese: "mag vor allem Gemüse", nudeln: "mag Nudeln und Fleisch", alles: "isst alles mit" };
const nieChips = (ids, wer) => `<div class="chips">${ids.map(i => `<button class="chip aus" data-a="nieWeg" data-v="${wer}|${i}" aria-label="${esc(zut(i).n)} wieder erlauben">${esc(zut(i).n)} ${ico("zu").replace('class="ico"', 'class="ico" style="width:16px;height:16px"')}</button>`).join("")}<button class="chip" data-a="nieNeu" data-v="${wer}">Zutat hinzufügen</button></div>`;
const offeneP = new Set();
const kurzP = l => `<b>${esc(l.name)}</b><small>${TYPEN[l.typ]}${l.nie.length ? `, ${l.nie.length} ${l.nie.length === 1 ? "Zutat" : "Zutaten"} tabu` : ""}</small>`;
function vWir() {
  return `<div class="kopf"><h1>Wer isst mit?</h1></div>
  ${S.leute.map(l => `<details class="person klapp" data-p="${l.id}" ${offeneP.has(l.id) ? "open" : ""}><summary><i class="seite ${l.typ}"></i><span>${kurzP(l)}</span>${ico("runter")}</summary><label for="n-${l.id}">Name</label><input type="text" id="n-${l.id}" data-c="name" data-v="${l.id}" value="${esc(l.name)}" maxlength="24">
    <label for="t-${l.id}">Geschmack</label><select id="t-${l.id}" data-c="typ" data-v="${l.id}">${Object.entries(TYPEN).map(([k, n]) => `<option value="${k}" ${k === l.typ ? "selected" : ""}>${n}</option>`).join("")}</select>
    <label for="w-${l.id}">Was die KI noch wissen soll</label><input type="text" id="w-${l.id}" data-c="notiz" data-v="${l.id}" value="${esc(l.notiz)}" maxlength="200" placeholder="z. B. Soße immer getrennt">
    <p class="feldname">Mag nicht</p>${nieChips(l.nie, l.id)}${S.leute.length > 1 ? `<button class="k weg" style="margin:10px 0 -8px -10px" data-a="personWeg" data-v="${l.id}">${esc(l.name)} entfernen</button>` : ""}</details>`).join("")}
  ${S.leute.length < 8 ? `<button class="k zwei" data-a="personNeu">Person hinzufügen</button>` : ""}
  <h2 class="abt" style="margin-top:32px">Aussehen</h2><div class="designs">${Object.entries(DESIGN).map(([k, [n]]) => `<button class="${k}" data-a="design" data-v="${k}" aria-pressed="${k === design}"><i aria-hidden="true">${k === "amy" ? amyBild("guckt") : ""}</i>${n}</button>`).join("")}</div>
  <h2 class="abt" style="margin-top:32px">Für alle</h2><section class="person">
    <p class="feldname">Kommt bei uns nie auf den Tisch</p>${nieChips(S.nie, "alle")}<p class="leise klein" style="margin-top:8px">Gerichte damit tauchen nirgends auf. Bei Allergien bitte trotzdem immer die Packung prüfen.</p>
    <label for="ws">Unsere Woche beginnt meistens am</label><select id="ws" data-c="wochenstart">${[1, 2, 3, 4, 5, 6, 0].map(t => `<option value="${t}" ${t === (S.wochenstart ?? SAMSTAG) ? "selected" : ""}>${["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"][t]}</option>`).join("")}</select><p class="leise klein" style="margin-top:8px">Dieser Tag ist beim Planen schon ausgewählt. Ihr könnt jedes Mal einen anderen nehmen.</p>
    <label for="budget">Budget für 7 Hauptgerichte</label><input type="number" id="budget" data-c="budget" inputmode="decimal" min="0" step="5" value="${S.budget ?? ""}" placeholder="z. B. 50">
    <label for="mz">Zeit zum Kochen unter der Woche</label><select id="mz" data-c="maxZeit">${[[30, "höchstens 30 Minuten"], [45, "höchstens 45 Minuten"], [60, "höchstens 1 Stunde"], [0, "egal"]].map(([v, n]) => `<option value="${v}" ${v === S.maxZeit ? "selected" : ""}>${n}</option>`).join("")}</select></section>
  <h2 class="abt" style="margin-top:32px">Wo die KI Rezepte sucht</h2><section class="person">
    <p class="leise klein" style="margin-top:12px">${S.seiten.length ? "Die KI soll nur auf diesen Seiten suchen und den Link zum Rezept mitschicken." : "Ohne Auswahl denkt sich die KI selbst etwas aus."}</p>
    <div class="chips" style="margin-top:10px">${S.seiten.map(x => `<button class="chip an" data-a="seiteWeg" data-v="${esc(x)}" aria-label="${esc(x)} entfernen">${esc(x)} ${ico("zu").replace('class="ico"', 'class="ico" style="width:16px;height:16px"')}</button>`).join("")}${SEITEN.filter(x => !S.seiten.includes(x)).map(x => `<button class="chip" data-a="seiteDazu" data-v="${x}" aria-label="${x} hinzufügen">${x}</button>`).join("")}</div>
    <label for="seite">Andere Seite</label><form data-f="seiteNeu" class="seitenform"><input type="text" id="seite" name="t" inputmode="url" autocapitalize="off" autocomplete="off" placeholder="z. B. kochblog.de"><button class="k zwei">Hinzufügen</button></form></section>
  ${vKonto()}
  <button class="k weg" style="margin-top:16px" data-a="reset">Foody zurücksetzen</button>`;
}

const ANSICHT = { woche: vWoche, vorrat: vVorrat, kochbuch: vKochbuch, einkauf: vEinkauf, wir: vWir };
const TABS = { woche: "Woche", vorrat: "Vorrat", kochbuch: "Kochbuch", einkauf: "Einkauf", wir: "Wir" };
let gesperrt = KONTO.aktiv && !KONTO.gemerkt();      // online nur nach Anmeldung, auf dem PC zum Testen ohne
function render() {
  if (gesperrt) return login();
  document.body.dataset.tab = tab; licht(); $("#app").innerHTML = ANSICHT[tab](); leiste();
}
/* Anmeldung: dieselben Zugangsdaten wie im Cashboard, danach bleibt man angemeldet */
function login(hinweis = "") {
  if (document.body.dataset.tab === "login" && !hinweis) return;
  document.body.dataset.tab = "login"; licht();
  $("#app").innerHTML = `<section class="anmeldung"><div class="wache">${amyBild("guckt")}</div><form class="tafel" data-f="login">
    <h1>Foody</h1><p class="leise">Meldet euch mit denselben Zugangsdaten an wie im Cashboard. Danach bleibt ihr angemeldet.</p>
    <label for="lm">E-Mail</label><input type="email" id="lm" name="mail" autocomplete="username" autocapitalize="off" spellcheck="false" required>
    <label for="lp">Passwort</label><input type="password" id="lp" name="pass" autocomplete="current-password" required>
    <p class="fehler" id="lf" role="alert">${esc(hinweis)}</p><button class="k breit">Anmelden</button></form></section>`;
}
/* Was vom anderen Handy kommt, darf beim Tippen, Wischen oder im offenen Fenster nicht stören */
let fremd;
function fremdRender() {
  clearTimeout(fremd); if (gesperrt || stapel.length) return;            // beim Schließen des Fensters wird ohnehin neu gezeichnet
  const a = document.activeElement; if (w0 || gleitet || a?.matches("#app input,#app textarea,#app select")) { fremd = setTimeout(fremdRender, 700); return; }
  const s = a?.dataset?.a && a.closest("#app") ? `#app [data-a="${CSS.escape(a.dataset.a)}"][data-v="${CSS.escape(a.dataset.v || "")}"]` : "";
  hin = scrollY; render(); scrollTo(0, hin); hin = null; if (s) $(s)?.focus({ preventScroll: true });
}
function kontoStand() {
  const { art, wann } = KONTO.stand();
  return { gut: `Alles gesichert, zuletzt um ${new Date(wann).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr. Auf jedem angemeldeten Gerät seht ihr denselben Stand.`, wartet: "Wird gerade abgeglichen.", netz: "Gerade keine Verbindung. Eure Änderungen sind auf diesem Gerät gespeichert und werden später abgeglichen.", fehlt: "Der gemeinsame Speicher ist noch nicht eingerichtet. Bis dahin bleibt alles nur auf diesem Gerät.", fehler: "Der Abgleich hat nicht geklappt. Foody versucht es weiter, eure Änderungen sind auf diesem Gerät gespeichert." }[art];
}
const vKonto = () => KONTO.aktiv ? `<h2 class="abt" style="margin-top:32px">Konto</h2><section class="person"><p style="margin-top:14px;overflow-wrap:anywhere">Angemeldet als <b>${esc(KONTO.mail())}</b></p><p class="leise klein" id="abgleich" role="status" style="margin:6px 0 14px">${kontoStand()}</p><button class="k zwei" data-a="abmelden">Abmelden</button></section>` : "";
/* Die ganze App steht im Licht von dem, was es heute gibt */
function licht() {
  const r = rez(S.plan[heute()]?.id), [a, b] = r ? aura(r) : ["#F2A71B", "#D2274F"], l = $(".licht").style;
  l.setProperty("--la", a); l.setProperty("--lb", b);
}
function leiste() {
  const n = offenAnzahl(), nav = $("#tabs");
  if (nav.firstChild) {
    nav.querySelectorAll("button").forEach(b => b.dataset.v === tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
    const e = $("em", nav); if (+e.textContent !== n) { e.textContent = n || ""; e.hidden = !n; e.setAttribute("aria-label", `${n} offen`); }
    return nav.style.setProperty("--n", Object.keys(TABS).indexOf(tab));
  }
  nav.style.setProperty("--n", Object.keys(TABS).indexOf(tab));
  nav.innerHTML = `<i class="blase" aria-hidden="true"></i>` + Object.entries(TABS).map(([k, t]) => `<button data-a="tab" data-v="${k}" ${k === tab ? 'aria-current="page"' : ""}>${ico(k)}${t}${k === "einkauf" ? `<em ${n ? "" : "hidden"} aria-label="${n} offen">${n || ""}</em>` : ""}</button>`).join("");
}
function geheZu(t) { tab = t; hin = 0; render(); scrollTo(0, 0); hin = null; }
/* Jeder Reiter merkt sich, wo man war. Nochmal antippen führt nach oben. */
const stelle = {};
function reiter(t) { if (t === tab) return scrollTo({ top: 0, behavior: ruhig.matches ? "auto" : "smooth" }); stelle[tab] = scrollY; tab = t; hin = stelle[t] || 0; render(); scrollTo(0, hin); hin = null; }
/* Der angetippte Teller wandert ins Rezept */
let gleitet = false;
function mitTeller(el, tun) {
  const von = el?.closest?.(".tag,.karte,.heute")?.querySelector(".teller");
  if (gleitet) return; if (!von || !document.startViewTransition || ruhig.matches) return tun();
  gleitet = true; von.style.viewTransitionName = "teller"; let nach;
  const vt = document.startViewTransition(() => { gleitet = false; von.style.viewTransitionName = ""; const d = tun(); d.classList.add("gleit"); nach = $(".platte .teller", d); if (nach) nach.style.viewTransitionName = "teller"; });
  vt.finished.catch(() => {}).finally(() => { gleitet = false; if (nach) nach.style.viewTransitionName = ""; });
}

/* ------------------------------------------------------------------ Dialoge (Zurück-Taste schließt) */
const stapel = []; let wartet = [];
function auf(html, cls = "", stil = "") {
  const d = document.createElement("dialog"); d.className = cls; d.style.cssText = stil; d.innerHTML = html; d.tabIndex = -1; d.setAttribute("aria-label", $("h1,h2:not(:empty)", d)?.textContent || "Foody"); document.body.append(d); d.showModal(); d.focus({ preventScroll: true }); stapel.push(d);
  history.pushState({ foody: stapel.length }, "");
  d.addEventListener("cancel", e => { e.preventDefault(); zu(); });
  d.addEventListener("click", e => { if (e.target === d) zu(); });
  return d;
}
const zu = () => new Promise(r => { if (!stapel.length) return r(); wartet.push(r); history.back(); });
/* Nach dem Schließen stellt der Browser erst die alte Scrollstelle wieder her, also kurz warten */
const hinauf = tun => setTimeout(tun, 60);
async function zuAlle() { while (stapel.length) await zu(); }
addEventListener("popstate", () => { const d = stapel.pop(); if (d) { if (d.contains(meldung)) document.body.append(meldung); d.close(); d.remove(); d.nachher?.(); } render(); const w = wartet; wartet = []; w.forEach(f => f()); });
const dkopf = t => `<div class="dkopf"><h2>${t}</h2><button class="rund" data-a="zu" aria-label="Schließen">${ico("zu")}</button></div>`;
const frage = (titel, text, knopf, tun) => { const d = auf(`${dkopf(titel)}<div class="dinhalt"><p>${text}</p></div><div class="dfuss"><button class="k zwei" data-a="zu">Abbrechen</button><button class="k" data-ja>${knopf}</button></div>`, "blatt"); $("[data-ja]", d).onclick = async () => { await zu(); tun(); }; };

/* Rezept per WhatsApp: Die Nachricht ist ohne Foody vollständig, denn wer kocht, muss die App nicht haben.
   Nur die letzte Zeile ist ein Link, der Foody gleich beim Gericht öffnet (zeigGeteilt). */
function rezeptText(r) {
  const n = S.leute.length, fett = t => `*${t.replace(/\*/g, "").trim()}*`;
  return [
    `${fett(r.name)}\n${r.zeit} Min, für ${n} ${n === 1 ? "Person" : "Personen"}`,
    `${fett("Zutaten")}\n${r.zut.map(z => `- ${menge(z.m * faktor(), zut(z.id).u) || "etwas"} ${zut(z.id).n}`).join("\n")}`,
    `${fett("So geht's")}\n${r.steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}`,
    teile(r).map(([w, t]) => `${fett(w)}: ${t}`).join("\n"),
    "In Foody: " + new URL("./?rezept=" + encodeURIComponent(r.id), location.href).href
  ].join("\n\n");
}
const whatsapp = r => "https://wa.me/?text=" + encodeURIComponent(rezeptText(r));
/* Jemand hat einen solchen Link angetippt. Ein Gericht, das dieses Handy noch nicht kennt, kommt mit dem Abgleich. */
let geteilt = new URLSearchParams(location.search).get("rezept");
if (geteilt !== null) { const u = new URL(location.href); u.searchParams.delete("rezept"); history.replaceState(null, "", u); }      // sonst käme es bei jedem Neuladen wieder
function zeigGeteilt() {
  if (!geteilt || gesperrt) return; const r = rez(geteilt), art = KONTO.aktiv ? KONTO.stand().art : "gut";
  if (!r && art === "wartet") return; geteilt = null;
  if (r) return auf(rezeptHtml(r), "rezeptblatt", farbe(r));
  toast(art === "gut" ? "Dieses Gericht steht nicht in eurem Kochbuch." : "Das Gericht ist noch nicht auf diesem Handy. Tippt den Link später noch einmal an.");
}

const GESICHT = ["mag ich nicht", "geht so", "lecker"];
const bewerten = r => `<div data-bw="${r.id}">${S.leute.map(l => `<p class="feldname">${esc(l.name)}</p><div class="gesichter">${[2, 1, 0].map(w => `<button data-a="bewerte" data-v="${r.id}|${l.id}|${w}" aria-pressed="${S.bewertung[r.id]?.[l.id] === w}">${GESICHT[w]}</button>`).join("")}</div>`).join("")}</div>`;
function rezeptHtml(r) {
  const f = faktor(), tagDrin = tage().find(d => S.plan[d]?.id === r.id && !S.plan[d].fertig);
  const stoert = S.leute.map(l => [l, r.zut.filter(z => l.nie.includes(z.id))]).filter(x => x[1].length);
  return `${dkopf("")}<div class="dinhalt rezept">${buehne(`<div class="platte">${teller(r)}</div>`, streu(r))}<div class="tafel"><h1>${esc(r.name)}</h1>${fakten(r)}${r.quelle ? `<p class="klein quelle">Vorlage: <a href="${esc(r.quelle)}" target="_blank" rel="noopener noreferrer">${esc(wirt(r.quelle))}</a></p>` : ""}${haelften(r)}<a class="k zwei breit schicken" data-a="schicken" data-v="${r.id}" href="${esc(whatsapp(r))}" target="_blank" rel="noopener noreferrer">${ico("whatsapp")}Per WhatsApp schicken</a></div>
    ${stoert.length ? `<p class="hinweis" style="margin-top:12px">${stoert.map(([l, z]) => `${esc(l.name)} mag nicht: ${z.map(x => esc(zut(x.id).n) + (x.extra ? " (kommt getrennt auf den Tisch)" : "")).join(", ")}.`).join(" ")}</p>` : ""}
    <h2 class="abt">Zutaten für ${S.leute.length} ${S.leute.length === 1 ? "Person" : "Personen"}</h2><ul class="flaeche zutliste zahl" style="padding-block:4px">${r.zut.map(z => { const t = zut(z.id), ok = reicht(z); return `<li><span class="menge-t">${menge(z.m * f, t.u) || "etwas"}</span><span>${esc(t.n)}</span><span class="st ${ok ? "da" : ""}">${ok ? "da" : "fehlt"}</span></li>`; }).join("")}</ul>
    <h2 class="abt">So geht's</h2><ol class="schritte">${r.steps.map((s, i) => `<li><b>${i + 1}</b><span>${esc(s)}</span></li>`).join("")}</ol>
    <h2 class="abt">Wie hat es geschmeckt?</h2><p class="leise klein">Foody schlägt dann öfter vor, was allen schmeckt.</p>${bewerten(r)}
    ${r.eigen ? `<div class="reihe" style="margin-top:20px"><button class="k still" data-a="rezeptEdit" data-v="${r.id}">Bearbeiten</button><button class="k weg" data-a="rezeptWeg" data-v="${r.id}">Löschen</button></div>` : ""}</div>
    <div class="dfuss"><button class="k zwei" data-a="einplanen" data-v="${r.id}">${wahlTag ? `Für ${tagLang(wahlTag)} nehmen` : tagDrin ? "Anderer Tag" : "Einplanen"}</button><button class="k" data-a="kochen" data-v="${r.id}">Kochen</button></div>`;
}

/* ------------------------------------------------------------------ Kochmodus */
let wach = null;
/* Welche Zutaten kommen in diesem Schritt vor? Dann steht die Menge gleich dabei. */
function braucht(r, text) {
  const w = text.toLowerCase().split(/[^a-zäöüß]+/).filter(x => x.length > 1);
  return r.zut.filter(z => {
    const t = zut(z.id), n = t.n.toLowerCase().split(/[^a-zäöüß]+/)[0], stamm = n.length > 5 ? n.replace(/(en|n|e)$/, "") : n;
    return !t.basis && w.some(x => x === n || (stamm.length > 3 && x.startsWith(stamm)) || (x.length > 4 && n.startsWith(x)));
  });
}
async function kochen(r) {
  const d = auf("", "kochen", farbe(r)); let i = -1; const f = faktor();
  try { wach = await navigator.wakeLock?.request("screen"); } catch (e) { /* Bildschirm bleibt dann eben nicht an */ }
  d.nachher = () => { wach?.release?.(); wach = null; };
  const zeig = () => {
    const ende = i === r.steps.length - 1;
    d.innerHTML = `${dkopf(i < 0 ? "Alles bereitlegen" : `Schritt ${i + 1} von ${r.steps.length}`)}<div class="stand" aria-hidden="true">${r.steps.map((_, k) => `<i class="${k <= i ? "an" : ""}"></i>`).join("")}</div>
      <div class="dinhalt">${i < 0 ? `<ul class="zutliste zahl">${r.zut.map(z => `<li style="grid-template-columns:110px 1fr"><span class="menge-t">${menge(z.m * f, zut(z.id).u) || "etwas"}</span><span>${esc(zut(z.id).n)}</span></li>`).join("")}</ul>` : `<p class="schritt" aria-live="polite">${esc(r.steps[i])}</p>${(b => b.length ? `<ul class="brauche zahl">${b.map(z => `<li><b>${menge(z.m * f, zut(z.id).u)}</b>${esc(zut(z.id).n)}</li>`).join("")}</ul>` : "")(braucht(r, r.steps[i]))}${ende ? haelften(r) : ""}`}</div>
      <div class="dfuss">${i >= 0 ? `<button class="k zwei" data-z>Zurück</button>` : ""}<button class="k" data-w>${i < 0 ? "Los geht's" : ende ? "Fertig gekocht" : "Weiter"}</button></div>`;
    if (i >= 0) $("[data-z]", d).onclick = () => { i--; zeig(); };
    $("[data-w]", d).onclick = async () => { if (ende) { await zuAlle(); gekocht(r); } else { i++; zeig(); d.scrollTop = 0; } };
    $("[data-w]", d).focus();
  };
  zeig();
}
function gekocht(r) {
  merke(); const f = faktor();
  for (const z of r.zut) { const v = S.vorrat[z.id]; if (!v) continue; v.q = Math.max(0, v.q - z.m * f); if (v.q < (["g", "ml"].includes(zut(z.id).u) ? 10 : .1)) delete S.vorrat[z.id]; }
  S.gekocht.push({ id: r.id, date: heute() });
  const tag = tage().find(d => S.plan[d]?.id === r.id && !S.plan[d].fertig);
  if (tag === heute()) S.plan[tag].fertig = true; else if (tag) delete S.plan[tag];
  sichern(); render();
  auf(`${dkopf("Guten Appetit!")}<div class="dinhalt">${hund("freut", "gross")}<p class="leise">Die Zutaten sind aus dem Vorrat abgezogen. Wie hat es geschmeckt?</p>${bewerten(r)}</div><div class="dfuss"><button class="k" data-a="zu">Fertig</button></div>`, "blatt");
}

/* ------------------------------------------------------------------ Eigene Gerichte */
const ARTEN = { veggie: "ohne Fleisch", flex: "Fleisch getrennt", fleisch: "mit Fleisch", fisch: "mit Fisch" };
const BEILAGEN = ["Nudeln", "Kartoffeln", "Reis", "Brot", "Suppe", "Sonstiges"];
function rezeptForm(r) {
  const z = r ? r.zut.map(x => { const t = zut(x.id); return [t.u === "Stk" ? zahl(x.m) : menge(x.m, t.u), t.n].filter(Boolean).join(" ") + (x.extra ? " !" : ""); }).join("\n") : "";
  auf(`${dkopf(r ? "Gericht bearbeiten" : "Eigenes Gericht")}<form class="dinhalt" data-f="rezept" data-v="${r?.id || ""}">
    <label for="rn">Name</label><input type="text" id="rn" name="name" required maxlength="80" value="${esc(r?.name)}">
    <label for="rz">Zutaten für 4 Personen, eine pro Zeile</label><textarea id="rz" name="zut" required placeholder="500 g Nudeln&#10;2 Paprika !&#10;Salz">${esc(z)}</textarea><p class="leise klein">Ein ! am Ende heißt: kommt getrennt auf den Tisch.</p>
    <label for="rs">Zubereitung, ein Schritt pro Zeile</label><textarea id="rs" name="steps" required>${esc(r?.steps.join("\n"))}</textarea>
    <label for="rg">Für ${namen("gemuese", "Gemüse-Fans")}</label><input type="text" id="rg" name="g" value="${esc(r?.g)}" placeholder="z. B. extra Paprika dazu">
    <label for="rf">Für ${namen("nudeln", "Nudel-Fans")}</label><input type="text" id="rf" name="n" value="${esc(r?.n)}" placeholder="z. B. nur Nudeln mit Soße">
    <label for="rt">Minuten</label><input type="number" id="rt" name="zeit" min="5" max="300" value="${r?.zeit || 30}">
    <label for="rb">Beilage</label><select id="rb" name="base">${BEILAGEN.map(b => `<option ${b === r?.base ? "selected" : ""}>${b}</option>`).join("")}</select>
    <label for="ra">Fleisch</label><select id="ra" name="art">${Object.entries(ARTEN).map(([k, n]) => `<option value="${k}" ${k === r?.art ? "selected" : ""}>${n}</option>`).join("")}</select>
    <button class="k breit" style="margin-top:24px">Gericht speichern</button></form>`);
}
const kuerze = (t, n) => t.length <= n ? t : t.slice(0, n).replace(/\s+\S*$/, "") + " …";
function baueRezept({ id, name, zutaten, steps, g, n, zeit, base, art, quelle }) {
  const z = zutaten.map(x => { const t = zutatOderNeu(x.name, x.u); return { id: t.id, m: umrechnen(t, x.m, x.u), extra: !!x.extra }; });
  return { id: id || "e-" + uid(), eigen: true, name: kuerze(String(name).trim(), 80), zeit: Math.min(300, Math.max(5, Math.round(+zeit) || 30)), base: BEILAGEN.includes(base) ? base : "Sonstiges", art: ARTEN[art] ? art : "flex", zut: z, steps, g: String(g || "").slice(0, 200), n: String(n || "").slice(0, 200), quelle: alsLink(quelle), ...zeichnungAus(z) };
}
/* Nur echte Webadressen, auch wenn die KI sie als [Text](Adresse) schreibt */
function alsLink(q) {
  try {
    const u = new URL(String(q || "").match(/https?:\/\/[^\s)\]"<>]+/)[0]); u.searchParams.delete("utm_source");
    return u.href.length <= 300 ? u.href : "";
  } catch (e) { return ""; }
}
const wirt = u => new URL(u).hostname.replace(/^www\./, "");

/* ------------------------------------------------------------------ KI-Hilfe
   Ohne eigenen KI-Zugang: Foody kopiert die Frage und öffnet ChatGPT oder Claude, die Antwort kommt über die Zwischenablage zurück. */
const KI = { chatgpt: ["ChatGPT", "https://chatgpt.com/"], claude: ["Claude", "https://claude.ai/new"] };
const SEITEN = ["chefkoch.de", "lecker.de", "eatsmarter.de", "einfachkochen.de"];
const FRAGE_ENDE = "Fleisch gibt es nur für die, die es wollen.";       // daran erkennt Foody die eigene Frage
const undListe = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " und " + l.at(-1);
/* Was jemand gut oder schlecht bewertet hat, höchstens je fünf Gerichte */
const bewertet = (l, w) => Object.entries(S.bewertung).filter(([id, b]) => b[l.id] === w && rez(id)).slice(-5).map(([id]) => rez(id).name).join(", ");
function kiFrage(art, wunsch) {
  const v = Object.keys(S.vorrat).filter(i => S.vorrat[i].q > 0), nenn = i => `${zut(i).n} (${menge(S.vorrat[i].q, zut(i).u)})`;
  const eilt = v.filter(eilig), nie = S.nie.map(i => zut(i).n);
  const geschmack = S.leute.map((l, i) => `- Person ${i + 1}: ${[TYPEN[l.typ] + (l.typ === "nudeln" ? ", isst sehr eingeschränkt" : ""), l.notiz && "wichtig: " + l.notiz, l.nie.length && "mag nicht: " + l.nie.map(x => zut(x).n).join(", "), bewertet(l, 2) && "hat geschmeckt: " + bewertet(l, 2), bewertet(l, 0) && "hat nicht geschmeckt: " + bewertet(l, 0)].filter(Boolean).join("; ")}`).join("\n");
  const suche = art === "import" || !S.seiten.length ? "" : `\n\nSuche dafür im Web, und zwar nur auf ${undListe(S.seiten)}. Nimm echte Rezepte von dort als Vorlage, passe sie an uns an und formuliere die Schritte kurz in eigenen Worten. Trag bei "quelle" den Link zum Rezept ein, das du wirklich geöffnet hast. Findest du dort nichts Passendes, denk dir selbst etwas aus und lass "quelle" leer.`;
  const aufgabe = art === "import"
    ? `Übertrage dieses Rezept in das Format unten. Rechne alle Mengen auf 4 Personen um und formuliere die Schritte kurz in eigenen Worten.\n\n${wunsch || "(Rezepttext oder Link hier einfügen)"}`
    : `Schlage uns 3 Hauptgerichte vor.${wunsch ? `\nUnser Wunsch: ${wunsch}` : ""}\n\nDas haben wir da: ${v.map(nenn).join(", ") || "nichts Besonderes"}.${eilt.length ? `\nDas muss zuerst weg: ${eilt.map(i => zut(i).n).join(", ")}.` : ""}\nGewürze, Öl, Brühe und Essig sind da${S.basisFehlt.length ? ", außer: " + S.basisFehlt.map(i => zut(i).n).join(", ") : ""}. Nutze möglichst viel vom Vorrat, es soll wenig dazugekauft werden.`;
  return `${aufgabe}${suche}

Für wen gekocht wird:
${geschmack}
${nie.length ? `Auf keinen Fall verwenden: ${nie.join(", ")}.\n` : ""}
Regeln: günstige Zutaten vom Discounter, kein Bio nötig, ausgewogen, keine Fertigtüten${S.maxZeit ? `, unter der Woche höchstens ${S.maxZeit} Minuten` : ""}. Jedes Gericht hat eine gemeinsame Basis und lässt sich am Ende so aufteilen, dass es für den Gemüse-Fan und für den Nudel-und-Fleisch-Fan passt. Kurze Namen, höchstens fünf Wörter.

Antworte nur mit JSON in einem Codeblock, ohne Text davor oder danach, genau in diesem Aufbau. Mengen für 4 Personen:
[{"name":"...","minuten":30,"beilage":"Nudeln|Kartoffeln|Reis|Brot|Suppe|Sonstiges","fleisch":"veggie|flex|fleisch|fisch","zutaten":[{"name":"Möhren","menge":300,"einheit":"g","getrennt":false}],"schritte":["..."],"gemuese_fan":"So wird der Teller für den Gemüse-Fan","nudel_fan":"So wird der Teller für den Nudel-Fan","quelle":""}]
"getrennt": true heißt, die Zutat kommt extra auf den Tisch. "quelle" ist der Link zum Originalrezept, sonst leer. "flex" heißt, ${FRAGE_ENDE}`;
}
/* Alle vollständigen {…} im Text. So stören weder Text drumherum noch eine beim Kopieren verlorene Klammer. */
function ganzeTeile(t) {
  const teile = []; let tief = 0, ab = 0, wort = false, i = t.search(/\[\s*\{|\{\s*"/);
  for (; i >= 0 && i < t.length; i++) {
    const c = t[i];
    if (wort) { if (c === "\\") i++; else if (c === '"') wort = false; }
    else if (c === '"') wort = true;
    else if (c === "{") { if (!tief++) ab = i; }
    else if (c === "}" && tief && !--tief) try { teile.push(JSON.parse(t.slice(ab, i + 1))); } catch (e) { /* kein Gericht */ }
  }
  return { teile, offen: tief > 0 };
}
function liesKI(text) {
  const kern = text.match(/```\w*\s*([\s\S]*?)```/)?.[1] ?? text, glatt = kern.replace(/[“”„]/g, '"');
  for (const t of [kern, glatt, glatt.replace(/,\s*([\]}])/g, "$1")]) {
    const { teile, offen } = ganzeTeile(t), jedes = teile.flatMap(x => x.gerichte || x.rezepte || x);
    const gut = jedes.filter(x => x && x.name && Array.isArray(x.zutaten) && x.zutaten.length && Array.isArray(x.schritte) && x.schritte.length);
    if (gut.length) return { liste: gut.slice(0, 10).map(rohRezept), luecke: offen || gut.length < jedes.length };
  }
  throw 0;
}
function rohRezept(x) {
  return baueRezept({
    name: x.name, zeit: x.minuten, base: x.beilage, art: x.fleisch, g: x.gemuese_fan, n: x.nudel_fan, quelle: x.quelle, steps: x.schritte.map(s => String(s).slice(0, 500)).slice(0, 20),
    zutaten: x.zutaten.slice(0, 40).filter(z => z && z.name).map(z => ({ name: String(z.name), m: typeof z.menge === "string" ? parseFloat(z.menge.replace(",", ".")) : z.menge, u: z.einheit, extra: z.getrennt }))
  });
}
function kiDialog(art = "vorrat") {
  const d = auf(`${dkopf("KI fragen")}<div class="dinhalt" data-ki="${art === "import" ? "import" : "vorrat"}">
    <div class="chips" role="group" aria-label="Wobei soll die KI helfen?"><button class="chip" data-a="kiArt" data-v="vorrat" aria-pressed="${art !== "import"}">Neue Ideen</button><button class="chip" data-a="kiArt" data-v="import" aria-pressed="${art === "import"}">Rezept übernehmen</button></div>
    <ol class="schritte" style="margin-top:12px"><li><b>1</b><div><h3 id="kit"></h3><p class="leise klein" id="kih"></p><textarea id="kiw" aria-labelledby="kit" style="min-height:84px;margin-top:8px"></textarea></div></li>
    <li><b>2</b><div><h3>Frage an die KI schicken</h3><p class="leise klein">Foody kopiert die Frage und öffnet die App. Dort einfügen und abschicken. Mit dabei sind Vorrat und Vorlieben, aber keine Namen.</p><div class="reihe" style="margin-top:10px">${Object.entries(KI).map(([k, [n, u]]) => `<a class="k ${k === S.ki ? "" : "zwei"}" data-a="kiAuf" data-v="${k}" href="${u}" target="_blank" rel="noopener noreferrer">${n} fragen</a>`).join("")}<button class="k still" data-a="kiKopie">Nur kopieren</button></div></div></li>
    <li><b>3</b><div><h3>Antwort übernehmen</h3><p class="leise klein">Erst in der App die ganze Antwort kopieren, dann hier tippen.</p><div class="reihe" style="margin-top:10px"><button class="k" data-a="kiHolen">Antwort einfügen</button><button class="k still" data-a="kiHand">Von Hand einfügen</button></div><div id="kif" role="status"></div>
      <div id="kihand" hidden><textarea id="kia" aria-label="Antwort der KI" style="min-height:84px;margin-top:10px"></textarea><button class="k" style="margin-top:10px" data-a="kiLesen">Gerichte übernehmen</button></div></div></li></ol><div id="kie"></div></div>`);
  kiTexte(d);
}
function kiHand(d, text) { $("#kif", d).innerHTML = text ? `<p class="fehler">${text}</p>` : ""; $("#kihand", d).hidden = false; $("#kia", d).focus(); }
function kiUebernehmen(d, text) {
  const i = text.lastIndexOf(FRAGE_ENDE), t = i < 0 ? text : text.slice(i + FRAGE_ENDE.length), sag = x => { $("#kif", d).innerHTML = `<p class="fehler">${x}</p>`; };
  $("#kif", d).innerHTML = "";
  if (i >= 0 && !t.includes("{")) return sag("Kopiert ist noch eure Frage. Kopier erst die Antwort in der KI-App.");
  if (!t.trim()) return sag("Es ist noch nichts kopiert. Kopier erst die Antwort in der KI-App.");
  let l, luecke; try { ({ liste: l, luecke } = liesKI(t)); } catch (e) { return sag("Darin steckt kein vollständiges Gericht. Kopier in der KI-App noch einmal die ganze Antwort."); }
  const alt = r => S.eigene.find(x => x.name === r.name && x.steps.join() === r.steps.join()), neu = l.filter(r => !alt(r));
  if (luecke) $("#kif", d).innerHTML = `<p class="hinweis" style="margin-top:10px">Ein Teil der Antwort war abgeschnitten. Übernommen ist, was vollständig war.</p>`;
  const gezeigt = l.map(r => alt(r) || r); S.eigene.push(...neu); sichern();
  $("#kie", d).innerHTML = `<h2 class="abt">${neu.length ? "Jetzt im Kochbuch" : "Schon im Kochbuch"}</h2><div class="karten">${gezeigt.map(r => karte(r)).join("")}</div>`; $("#kia", d).value = "";
  $("#kie", d).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
}
function kiTexte(d) {
  const imp = $("[data-ki]", d).dataset.ki === "import";
  $("#kit", d).textContent = imp ? "Rezepttext oder Link einfügen" : "Worauf habt ihr Lust?";
  $("#kih", d).textContent = imp ? "Zum Beispiel von einem Foodblog oder aus einer Nachricht abgetippt. Nicht jede KI-App kann Links öffnen, Text klappt immer." : `Kann leer bleiben. Dann geht es nur danach, was da ist und was wegmuss. ${S.seiten.length ? `Gesucht wird auf ${undListe(S.seiten)}.` : "Feste Rezeptseiten könnt ihr unter „Wir“ eintragen."}`;
  $("#kiw", d).placeholder = imp ? "" : "z. B. etwas mit Hackfleisch, das schnell geht";
}

/* ------------------------------------------------------------------ Kopieren, Meldungen */
function kopiereSofort(t) {
  const a = document.createElement("textarea"), vorher = document.activeElement; a.value = t; a.readOnly = true; a.style.cssText = "position:fixed;top:0;opacity:0;font-size:16px";
  (stapel.at(-1) || document.body).append(a); a.select(); a.setSelectionRange(0, t.length);
  let ok = false; try { ok = document.execCommand("copy"); } catch (e) { /* wird gemeldet */ }
  a.remove(); vorher?.focus?.({ preventScroll: true }); return ok;
}
async function kopieren(t) { try { await navigator.clipboard.writeText(t); return true; } catch (e) { return kopiereSofort(t); } }
/* Text über das Teilen-Menü des Handys weitergeben, sonst kopieren */
async function weitergeben(t, kopiert) {
  if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e.name === "AbortError") return; } }
  toast(await kopieren(t) ? kopiert : "Kopieren hat nicht geklappt.");
}
const meldung = $("#toast"); let tt;
function toast(t, undo) {
  const el = meldung; (stapel.at(-1) || document.body).append(el);     // in den obersten Dialog, sonst läge er dahinter
  el.innerHTML = `<span>${esc(t)}</span>${undo ? `<button data-a="${undo === true ? "undo" : undo}">Rückgängig</button>` : ""}`; el.classList.add("an");
  clearTimeout(tt); tt = setTimeout(() => el.classList.remove("an"), undo ? 6000 : 3000);
}
function inVorrat(z, m) {
  if (z.basis) { S.basisFehlt = S.basisFehlt.filter(i => i !== z.id); return; }
  const v = S.vorrat[z.id] = S.vorrat[z.id] || { q: 0 }; v.q += m;
}
function nimmTag(tag, id) { S.plan[tag] = { id, h: [id], p: 0, fest: true }; neuTage = new Set([tag]); }

/* ------------------------------------------------------------------ Aktionen */
const A = {
  tab: v => { if (wahlTag) { wahlTag = null; return geheZu(v); } reiter(v); },
  zu, planen,
  vorhaben: () => {
    const a = ab() > heute() ? ab() : planwoche(heute()).find(d => alsDatum(d).getDay() === (S.wochenstart ?? SAMSTAG));
    vorhaben = { ab: a, aus: new Set(Object.keys(S.plan).filter(d => S.plan[d].frei)) }; auf(planBlatt(), "blatt");
  },
  planAb: (v, el) => { const d = el.closest("dialog"); vorhaben.ab = v; d.querySelectorAll('[data-a="planAb"]').forEach(b => b.setAttribute("aria-pressed", b === el)); $("#pt", d).innerHTML = planTage(); $('[data-a="planJetzt"]', d).textContent = planKnopf(); },
  planTag: (v, el) => { const { aus } = vorhaben; aus.has(v) ? aus.delete(v) : aus.add(v); el.setAttribute("aria-checked", !aus.has(v)); $("small", el).textContent = planText(v); $('[data-a="planJetzt"]', el.closest("dialog")).textContent = planKnopf(); tick(); },
  planJetzt: async () => { const v = vorhaben; await zuAlle(); planenAb(v.ab, v.aus); if (v.ab > heute()) hinauf(() => $("#plan")?.scrollIntoView({ behavior: ruhig.matches ? "auto" : "smooth" })); },
  vorige: () => auf(vorigeBlatt(), "blatt"),
  holeZurueck: async v => {
    await zuAlle(); const x = (S.sicherungen || []).find(y => y.id === v); if (!x) return; merke();
    for (const d in S.plan) if (d >= heute() && !S.plan[d].fertig) delete S.plan[d];
    for (const [d, p] of Object.entries(x.plan)) if (d >= heute() && !S.plan[d] && (p.frei || rez(p.id))) S.plan[d] = JSON.parse(JSON.stringify(p));
    if (x.ab) S.ab = x.ab; else delete S.ab;
    sichere(JSON.parse(vorher)); neuTage = new Set(tage()); sichern(); render(); neuTage.clear(); hinauf(() => scrollTo({ top: 0, behavior: ruhig.matches ? "auto" : "smooth" })); toast("Der vorige Plan ist wieder da.", true);
  },
  undo: () => { if (vorher) { S = JSON.parse(vorher); vorher = null; sichern(); render(); meldung.classList.remove("an"); } },
  fest: async v => { await zuAlle(); const p = S.plan[v]; p.fest = !p.fest; sichern(); render(); toast(p.fest ? `${tagLang(v)} bleibt beim Neumischen stehen.` : `${tagLang(v)} wird wieder mitgemischt.`); },
  nimmIdee: async v => { const [d, id] = v.split("|"), h = S.plan[d]?.h || []; await zuAlle(); merke(); nimmTag(d, id); S.plan[d].h = [...h, id]; S.plan[d].p = h.length; sichern(); render(); neuTage.clear(); toast(`Steht für ${fuerTag(d)}.`, true); },
  aussuchen: async v => { await zuAlle(); wahlTag = v; geheZu("kochbuch"); },
  wahlEnde: () => { wahlTag = null; geheZu("woche"); },
  rezept: (v, el) => { const r = rez(v); if (r) mitTeller(el, () => auf(rezeptHtml(r), "rezeptblatt", farbe(r))); },
  kochen: v => { const r = rez(v); if (r) kochen(r); },
  tagmenue: v => auf(tagBlatt(v), "blatt"),
  tauschen: async v => { await zu(); auf(`${dkopf(`${tagLang(v)} tauschen mit`)}<div class="dinhalt optionen">${tage().filter(d => d !== v && !S.plan[d]?.fertig).map(d => `<button data-a="tauschMit" data-v="${v}|${d}">${tagLang(d)}<span class="leise" style="font-weight:400">${esc(S.plan[d]?.id ? rez(S.plan[d].id)?.name : S.plan[d]?.frei ? "ausgesetzt" : "frei")}</span></button>`).join("")}</div>`, "blatt"); },
  tauschMit: async v => { await zu(); merke(); const [a, b] = v.split("|"), x = S.plan[a], y = S.plan[b]; if (y) S.plan[a] = y; else delete S.plan[a]; S.plan[b] = x; neuTage = new Set([a, b]); sichern(); render(); neuTage.clear(); toast("Getauscht.", true); },
  frei: async v => { await zu(); merke(); S.plan[v] = { frei: true }; sichern(); render(); toast(`${tagLang(v)} ist ausgesetzt.`, true); },
  doch: async v => { await zu(); merke(); const r = bestes(v); if (r) S.plan[v] = { id: r.id, h: [r.id], p: 0 }; else delete S.plan[v]; neuTage = new Set([v]); sichern(); render(); neuTage.clear(); toast(`${tagLang(v)} wird wieder gekocht.`, true); },
  einplanen: async v => {
    if (wahlTag) { const t = wahlTag; await zuAlle(); wahlTag = null; nimmTag(t, v); sichern(); geheZu("woche"); neuTage.clear(); return toast(`Steht für ${tagLang(t)}.`); }
    auf(`${dkopf("An welchem Tag?")}<div class="dinhalt optionen">${tage().filter(d => !S.plan[d]?.fertig).map(d => `<button data-a="einplanenAm" data-v="${d}|${v}">${tagLang(d)}<span class="leise" style="font-weight:400">${S.plan[d]?.id ? "statt " + esc(rez(S.plan[d].id)?.name) : S.plan[d]?.frei ? "ausgesetzt" : "frei"}</span></button>`).join("")}</div>`, "blatt");
  },
  einplanenAm: async v => { const [d, id] = v.split("|"); await zuAlle(); merke(); const alt = tage().find(t => S.plan[t]?.id === id && !S.plan[t].fertig); if (alt && alt !== d) delete S.plan[alt]; nimmTag(d, id); sichern(); render(); neuTage.clear(); toast(`Steht für ${tagLang(d)}.`, true); },
  bewerte: (v, el) => { const [r, l, w] = v.split("|"), b = S.bewertung[r] = S.bewertung[r] || {}; if (b[l] === +w) delete b[l]; else b[l] = +w; sichern(); el.closest("[data-bw]").outerHTML = bewerten(rez(r)); },

  leeren: () => { merke(); S.vorrat = {}; S.beispiel = false; sichern(); geheZu("vorrat"); A.antippen(); },
  antippen: () => auf(`${dkopf("Was habt ihr da?")}<div class="dinhalt"><p class="leise">Antippen, was im Schrank liegt. Foody trägt je eine normale Packung ein, die Menge könnt ihr danach ändern.</p>${Object.entries(ABTEILUNGEN).filter(([a]) => a !== "basis").map(([a, n]) => `<h3 class="abt">${n}</h3><div class="chips">${[...Object.values(ZUTATEN), ...Object.values(S.custom)].filter(z => z.d === a && !z.basis).sort((x, y) => x.n.localeCompare(y.n, "de")).map(z => `<button class="chip" data-a="tippV" data-v="${z.id}" aria-pressed="${(S.vorrat[z.id]?.q || 0) > 0}">${bild(z.id, z.n)}${esc(z.n)}</button>`).join("")}</div>`).join("")}</div><div class="dfuss"><button class="k" data-a="zu">Fertig</button></div>`),
  tippV: (v, el) => { const an = !((S.vorrat[v]?.q || 0) > 0); if (an) S.vorrat[v] = { q: zut(v).p }; else delete S.vorrat[v]; S.beispiel = false; el.setAttribute("aria-pressed", an); tick(); sichern(); },
  mehrV: (v, el) => { S.vorrat[v].q += schritt(zut(v)); sichern(); zeigMenge(v, el); },
  wenigerV: (v, el) => { const e = S.vorrat[v], s = schritt(zut(v)); if (e.q <= s) { merke(); delete S.vorrat[v]; sichern(); render(); toast(`${zut(v).n} ist aus dem Vorrat.`, true); } else { e.q = Math.round((e.q - s) * 4) / 4; sichern(); zeigMenge(v, el); } },
  vorratNimm: v => { const t = $('[data-i="vorratSuche"]').value, z = zut(v), p = liesZeile(t); inVorrat(z, p?.m ? umrechnen(z, p.m, p.u) : z.p); S.beispiel = false; sichern(); render(); $('[data-i="vorratSuche"]').focus(); toast(`${z.n} ist im Vorrat.`); },
  vorratEdit: v => { const z = zut(v), e = S.vorrat[v]; auf(`${dkopf(esc(z.n))}<form class="dinhalt" data-f="vorratEdit" data-v="${v}"><label for="vq">Menge${z.u ? ` in ${z.u === "Stk" ? "Stück" : z.u}` : ""}</label><input type="number" id="vq" name="q" inputmode="decimal" min="0" step="any" value="${e.q}"><label for="vb">Haltbar bis</label><input type="date" id="vb" name="bis" value="${e.bis || ""}">
    <label style="display:flex;gap:12px;align-items:center;min-height:48px"><input type="checkbox" name="weg" ${e.weg ? "checked" : ""} style="width:26px;height:26px">Muss weg, bitte zuerst einplanen</label><button class="k breit" style="margin-top:16px">Speichern</button></form>`, "blatt"); },
  basis: v => { S.basisFehlt = S.basisFehlt.includes(v) ? S.basisFehlt.filter(i => i !== v) : [...S.basisFehlt, v]; sichern(); render(); },
  passt: () => { filter = new Set(["vorrat"]); suchtext = ""; geheZu("kochbuch"); },

  filter: v => { filter.has(v) ? filter.delete(v) : filter.add(v); const x = $(".chips.zeile").scrollLeft; render(); $(".chips.zeile").scrollLeft = x; },
  neuesGericht: () => auf(`${dkopf("Neues Gericht")}<div class="dinhalt optionen"><button data-a="neuesRezept">${ico("stift")}Selbst aufschreiben</button><button data-a="ki" data-v="import">${ico("kochbuch")}Rezept aus dem Netz übernehmen</button><button data-a="ki" data-v="vorrat">${ico("sprechen")}Neue Ideen von der KI</button></div>`, "blatt"),
  neuesRezept: async () => { await zuAlle(); rezeptForm(); },
  rezeptEdit: v => rezeptForm(rez(v)),
  rezeptWeg: v => frage("Gericht löschen?", `„${esc(rez(v).name)}“ verschwindet aus dem Kochbuch und aus dem Plan.`, "Löschen", async () => { await zuAlle(); merke(); S.eigene = S.eigene.filter(r => r.id !== v); for (const d in S.plan) if (S.plan[d].id === v) delete S.plan[d]; sichern(); render(); toast("Gericht gelöscht.", true); }),

  abhaken: (v, el) => { S.ok[v] ? delete S.ok[v] : S.ok[v] = true; sichern(); zeigWagen(el); },
  extraOk: (v, el) => { const x = S.extra.find(e => e.id === v); x.ok = !x.ok; sichern(); zeigWagen(el); },
  kasse: async (v, el) => {
    el.disabled = true; const alt = el.textContent; el.textContent = "Einen Moment …"; const { data, fehler } = await KONTO.toepfe(); el.disabled = false; el.textContent = alt;
    if (fehler || !data.length) return toast(fehler || "Im Cashboard sind keine Töpfe angelegt."); if (stapel.length || tab !== "einkauf") return;
    const wahl = data.find(t => t.id === S.topf) || data.find(t => /essen|lebensmittel|einkauf/i.test(t.name));
    auf(`${dkopf("Einkauf buchen")}<form class="dinhalt" data-f="kasse" data-v="${crypto.randomUUID()}" novalidate><label for="kv" style="margin-top:0">Betrag in Euro</label><input type="text" id="kv" name="v" class="gross" data-i="kasse" inputmode="decimal" autocomplete="off" enterkeyhint="done" maxlength="12" placeholder="0,00">
      <label for="kt">Topf im Cashboard</label><select id="kt" name="topf">${wahl ? "" : `<option value="">Bitte wählen</option>`}${data.map(t => `<option value="${+t.id}" data-name="${esc(t.name)}" ${t === wahl ? "selected" : ""}>${esc(t.name)}${data.some(x => x !== t && x.name === t.name) ? ` (${esc(t.bank)})` : ""}</option>`).join("")}</select>
      <label for="kd">Datum</label><input type="date" id="kd" name="date" value="${heute()}" max="${heute()}">
      <p class="fehler" id="kf" role="alert"></p><div class="knopfpaar" style="margin-top:0"><button type="button" class="k zwei" data-a="zu">Abbrechen</button><button class="k">Buchen</button></div></form>`, "blatt");
    $("#kv").focus();
  },
  kasseZurueck: async (v, el) => {
    if (!gebucht) return; el.disabled = true; const { fehler } = await KONTO.storniere(gebucht.id); if (fehler) return toast("Das Zurücknehmen hat nicht geklappt. Ihr könnt die Buchung im Cashboard löschen.");
    S.kasse = gebucht.vorher; gebucht = null; sichern(); render(); toast("Die Buchung ist wieder gelöscht.");
  },
  eingekauft: () => {
    merke(); let n = 0;
    for (const x of einkauf()) if (S.ok[x.id]) { inVorrat(x.z, x.n * x.z.p); n++; }
    for (const x of S.extra.filter(e => e.ok)) { const p = liesZeile(x.t), z = p && findZutat(p.name); if (z) { inVorrat(z, p.m ? umrechnen(z, p.m, p.u) : z.p); n++; } }
    S.extra = S.extra.filter(e => !e.ok); S.ok = {}; sichern(); render(); scrollTo(0, 0);
    toast(n === 1 ? "1 Sache ist jetzt im Vorrat." : `${n} Sachen sind jetzt im Vorrat.`, true);
  },
  teilen: async () => {
    const l = einkauf().filter(x => !S.ok[x.id]), t = ["Einkaufsliste", ...S.extra.filter(x => !x.ok).map(x => "- " + x.t), ...Object.entries(ABTEILUNGEN).flatMap(([a, n]) => { const g = l.filter(x => x.z.d === a); return g.length ? ["", n, ...g.map(x => `- ${x.z.n}${packText(x) ? ", " + packText(x) : ""}`)] : []; })].join("\n");
    if (!l.length && !S.extra.length) return toast("Die Liste ist leer.");
    weitergeben(t, "Liste kopiert.");
  },
  /* Normal führt der Link direkt zu WhatsApp. Sehr lange Adressen klappen nicht überall, dann geht das ganze Rezept über das Teilen-Menü. */
  schicken: (v, el, e) => { if (el.href.length > 6000) { e.preventDefault(); weitergeben(rezeptText(rez(v)), "Rezept kopiert. Fügt es in WhatsApp ein."); } },

  design: v => { const um = () => { nimmDesign(v); render(); $(`.designs [data-v="${v}"]`)?.focus({ preventScroll: true }); }; if (v === design) return; tick(); document.startViewTransition && !ruhig.matches ? document.startViewTransition(um) : um(); },
  streicheln: (v, el) => { el.classList.remove("wedelt"); void el.offsetWidth; el.classList.add("wedelt"); tick(); },
  personNeu: () => { const id = "p" + uid(); offeneP.add(id); S.leute.push({ id, name: `Person ${S.leute.length + 1}`, typ: "alles", nie: [] }); sichern(); render(); },
  personWeg: v => { merke(); const l = S.leute.find(x => x.id === v); S.leute = S.leute.filter(x => x.id !== v); sichern(); render(); toast(`${l.name} ist entfernt.`, true); },
  nieNeu: v => { const d = auf(`${dkopf(v === "alle" ? "Was kommt nie auf den Tisch?" : "Was schmeckt nicht?")}<div class="dinhalt"><input type="search" data-i="nieSuche" data-v="${v}" placeholder="Zutat suchen" aria-label="Zutat suchen"><div id="ns" class="chips" style="margin-top:14px"></div></div>`, "blatt"); nieListe(d, ""); },
  nieDazu: v => { const [w, i] = v.split("|"), l = w === "alle" ? S.nie : S.leute.find(x => x.id === w).nie, k = l.indexOf(i); k < 0 ? l.push(i) : l.splice(k, 1); raeumeAuf(); sichern(); const d = stapel.at(-1); nieListe(d, $('[data-i="nieSuche"]', d).value); },
  nieWeg: v => { const [w, i] = v.split("|"); if (w === "alle") S.nie = S.nie.filter(x => x !== i); else { const l = S.leute.find(x => x.id === w); l.nie = l.nie.filter(x => x !== i); } sichern(); render(); },
  abmelden: async (v, el) => {
    const weg = () => { S = START(); vorher = gelesen = null; try { localStorage.removeItem(KEY); } catch (e) { /* schon weg */ } gesperrt = true; render(); scrollTo(0, 0); };
    el.disabled = true; if (await KONTO.abmelden()) return weg(); el.disabled = false;
    frage("Trotzdem abmelden?", "Die letzten Änderungen sind noch nicht gesichert, weil gerade keine Verbindung besteht. Beim Abmelden gehen sie verloren.", "Abmelden", async () => { await KONTO.abmelden(true); weg(); });
  },
  reset: () => frage("Alles zurücksetzen?", `Plan, Vorrat, eigene Gerichte und Bewertungen werden gelöscht${KONTO.aktiv ? ", und zwar auf allen angemeldeten Geräten" : ""}.`, "Zurücksetzen", () => { merke(); S = START(); sichern(); geheZu("woche"); toast("Foody ist wieder wie am Anfang.", true); }),

  ki: async v => { await zuAlle(); kiDialog(v || "vorrat"); },
  kiArt: (v, el) => { const d = el.closest("dialog"); $("[data-ki]", d).dataset.ki = v; d.querySelectorAll('[data-a="kiArt"]').forEach(b => b.setAttribute("aria-pressed", b.dataset.v === v)); kiTexte(d); },
  kiKopie: async (v, el) => { const f = kiText(el.closest("dialog")); if (f) toast(await kopieren(f) ? "Frage kopiert." : "Kopieren hat nicht geklappt."); },
  kiAuf: (v, el, e) => {
    const d = el.closest("dialog"), f = kiText(d); if (!f) return e.preventDefault();
    if (!kopiereSofort(f)) navigator.clipboard?.writeText(f).catch(() => toast("Kopieren hat nicht geklappt. Versucht es mit „Nur kopieren“."));
    S.ki = v; sichern(); d.querySelectorAll('[data-a="kiAuf"]').forEach(a => a.classList.toggle("zwei", a.dataset.v !== v));
    toast(`Frage kopiert. In ${KI[v][0]} einfügen und abschicken.`);
  },
  kiHolen: async (v, el) => {
    const d = el.closest("dialog"); let t;
    try { t = await navigator.clipboard.readText(); } catch (e) { return kiHand(d, "Foody darf hier nicht selbst einfügen. Füg die Antwort in das Feld ein."); }
    if (d.open) kiUebernehmen(d, t);
  },
  kiHand: (v, el) => kiHand(el.closest("dialog")),
  kiLesen: (v, el) => { const d = el.closest("dialog"); kiUebernehmen(d, $("#kia", d).value); },

  seiteDazu: v => { nimmSeite(v); },
  seiteWeg: v => { S.seiten = S.seiten.filter(x => x !== v); sichern(); render(); }
};
/* Die fertige Frage aus dem Dialog, oder nichts, wenn beim Übernehmen der Rezepttext fehlt */
function kiText(d) {
  const art = $("[data-ki]", d).dataset.ki, w = $("#kiw", d).value.trim();
  if (art === "import" && !w) { toast("Erst den Rezepttext oder Link einfügen."); $("#kiw", d).focus(); return ""; }
  return kiFrage(art, w);
}
/* „https://www.chefkoch.de/rezepte/…“ wird zu „chefkoch.de“ */
function nimmSeite(t) {
  const h = t.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/[/?#].*$/, "");
  if (!/^[a-z0-9äöüß-]+(\.[a-z0-9äöüß-]+)*\.[a-z]{2,}$/.test(h)) { toast("Bitte eine Adresse wie chefkoch.de eintragen."); return false; }
  if (S.seiten.length >= 6 && !S.seiten.includes(h)) { toast("Mehr als sechs Seiten gehen nicht."); return false; }
  if (!S.seiten.includes(h)) S.seiten.push(h); sichern(); render(); return true;
}
/* Was neu verboten ist, fliegt aus dem Plan */
function raeumeAuf() { for (const d of tage()) { const p = S.plan[d], r = p?.id && rez(p.id); if (r && !p.fertig && verboten(r)) delete S.plan[d]; } }
function nieListe(d, q) {
  const w = $('[data-i="nieSuche"]', d).dataset.v, l = w === "alle" ? S.nie : S.leute.find(x => x.id === w).nie, n = normal(q);
  $("#ns", d).innerHTML = [...Object.values(ZUTATEN), ...Object.values(S.custom)].filter(z => !n || normal([z.n, ...(z.syn || [])].join(" ")).includes(n)).sort((a, b) => l.includes(b.id) - l.includes(a.id) || a.n.localeCompare(b.n, "de")).slice(0, 40)
    .map(z => `<button class="chip ${l.includes(z.id) ? "aus" : ""}" data-a="nieDazu" data-v="${w}|${z.id}" aria-pressed="${l.includes(z.id)}" ${l.includes(z.id) ? 'style="background:var(--tomate-hell);color:var(--tomate)"' : ""}>${esc(z.n)}</button>`).join("") || `<p class="leise">Diese Zutat kennt Foody noch nicht.</p>`;
}
let gebucht = null;
const F = {
  kasse: async f => {
    const m = $("#kf"), k = $("button.k:not(.zwei)", f), v = betrag(f.v.value), t = f.topf.selectedOptions[0];
    m.textContent = !v ? "Bitte den Betrag eingeben, zum Beispiel 43,27." : !f.topf.value ? "Bitte einen Topf wählen." : ""; if (m.textContent) return (v ? f.topf : f.v).focus();
    k.disabled = true; k.textContent = "Wird gebucht …";
    const date = f.date.value && f.date.value <= heute() ? f.date.value : heute(), { fehler } = await KONTO.buche({ id: f.dataset.v, pot_id: +f.topf.value, amount: v, date, note: "Einkauf über Foody" });
    if (fehler) { m.textContent = fehler; k.disabled = false; k.textContent = `${euro(v)} buchen`; return; }
    gebucht = { id: f.dataset.v, vorher: S.kasse }; S.topf = +f.topf.value; S.kasse = { betrag: v, topf: t.dataset.name, date }; sichern();
    if (f.isConnected) await zu(); else render();
    toast(`${euro(v)} sind als Ausgabe in „${t.dataset.name}“ gebucht.`, "kasseZurueck");
  },
  login: async f => {
    const k = $("button", f), m = $("#lf"); m.textContent = ""; k.disabled = true; k.textContent = "Einen Moment …";
    const fehler = await KONTO.anmelden(f.mail.value.trim(), f.pass.value);
    if (fehler) { m.textContent = fehler; k.disabled = false; k.textContent = "Anmelden"; return f.pass.select(); }
    gesperrt = false; geheZu("woche"); $("#app").focus({ preventScroll: true }); zeigGeteilt();
  },
  vorratNeu: f => { const p = liesZeile(f.t.value); if (!p) return; const z = zutatOderNeu(p.name, p.u.toLowerCase()); inVorrat(z, p.m ? umrechnen(z, p.m, p.u) : z.p); S.beispiel = false; sichern(); render(); $('[data-i="vorratSuche"]').focus(); toast(`${z.n} ist im Vorrat.`); },
  seiteNeu: f => { if (f.t.value.trim() && nimmSeite(f.t.value)) $("#seite").focus(); },
  extraNeu: f => { const t = f.t.value.trim(); if (!t) return; S.extra.push({ id: uid(), t: t.slice(0, 80), ok: false }); sichern(); render(); $('[data-f="extraNeu"] input').focus(); },
  vorratEdit: async (f, v) => { const q = parseFloat(f.q.value) || 0; if (q <= 0) delete S.vorrat[v]; else { const e = { q }; if (f.bis.value) e.bis = f.bis.value; if (f.weg.checked) e.weg = true; S.vorrat[v] = e; } sichern(); await zu(); },
  rezept: async (f, v) => {
    const zutaten = f.zut.value.split("\n").map(t => t.trim()).filter(Boolean).map(t => { const extra = /!\s*$/.test(t), p = liesZeile(t.replace(/!\s*$/, "")); return p && { ...p, extra }; }).filter(Boolean);
    const steps = f.steps.value.split("\n").map(t => t.trim()).filter(Boolean);
    if (!zutaten.length || !steps.length || !f.elements.name.value.trim()) return toast("Name, Zutaten und Zubereitung fehlen noch.");
    const r = baueRezept({ id: v, name: f.elements.name.value, zutaten, steps, g: f.g.value, n: f.n.value, zeit: f.zeit.value, base: f.base.value, art: f.art.value, quelle: S.eigene.find(x => x.id === v)?.quelle });
    S.eigene = [...S.eigene.filter(x => x.id !== r.id), r]; sichern(); await zuAlle(); render(); toast("Gericht gespeichert."); auf(rezeptHtml(r), "rezeptblatt", farbe(r));
  }
};
const I = {
  kasse: el => { const v = betrag(el.value); $("button.k:not(.zwei)", el.form).textContent = v ? `${euro(v)} buchen` : "Buchen"; $("#kf").textContent = ""; },
  suche: el => { suchtext = el.value; $("#treffer").innerHTML = trefferListe(); },
  vorratSuche: el => {
    const p = liesZeile(el.value), n = p && normal(p.name);
    const l = n ? Object.values(ZUTATEN).filter(z => normal([z.n, ...z.syn].join(" ")).split(" ").some(w => w.startsWith(n)) || normal(z.n).includes(n)).slice(0, 5) : [];
    $("#vs").innerHTML = l.length ? `<div class="vorschlag">${l.map(z => `<button type="button" data-a="vorratNimm" data-v="${z.id}"><b>${esc(z.n)}</b><span class="leise">${z.basis ? "wieder da" : menge(p.m ? umrechnen(z, p.m, p.u) : z.p, z.u)}</span></button>`).join("")}</div>` : "";
  },
  nieSuche: el => nieListe(el.closest("dialog"), el.value)
};
const zeigP = (el, l) => { const s = $("summary", el.closest("details")); $("span", s).innerHTML = kurzP(l); $("i", s).className = "seite " + l.typ; };
document.addEventListener("toggle", e => { const p = e.target.dataset?.p; if (p) offeneP[e.target.open ? "add" : "delete"](p); }, true);
const C = {
  bis: el => { bisTag = el.value === tage().at(-1) ? null : el.value; render(); },
  wochenstart: el => { S.wochenstart = +el.value; sichern(); },
  name: el => { const l = S.leute.find(x => x.id === el.dataset.v); l.name = el.value.trim() || l.name; el.value = l.name; sichern(); zeigP(el, l); },
  notiz: el => { S.leute.find(x => x.id === el.dataset.v).notiz = el.value.trim(); sichern(); },
  typ: el => { const l = S.leute.find(x => x.id === el.dataset.v); l.typ = el.value; sichern(); zeigP(el, l); },
  budget: el => { const b = parseFloat(el.value); S.budget = b > 0 ? b : null; sichern(); },
  maxZeit: el => { S.maxZeit = +el.value; sichern(); }
};
let gewischt = false;
document.addEventListener("click", e => { const el = e.target.closest?.("[data-a]"); if (!el) return; if (gewischt) { gewischt = false; return; } A[el.dataset.a]?.(el.dataset.v, el, e); });
document.addEventListener("submit", e => { const k = e.target.dataset.f; if (!k) return; e.preventDefault(); F[k](e.target, e.target.dataset.v); });
document.addEventListener("input", e => I[e.target.dataset.i]?.(e.target));
document.addEventListener("change", e => C[e.target.dataset.c]?.(e.target));

/* Wischen auf einem Tag: der Teller rollt mit dem Finger, danach kommt der nächste Vorschlag */
let w0 = null;
const roll = (p, x, t = "none") => { const h = p.closest(".heute"); if (h) { h.style.setProperty("--zug", x); h.classList.toggle("zieht", t === "none"); } p.style.transition = t; p.style.transform = x ? `translateX(${x}px) rotate(${x * .4}deg)` : ""; };
document.addEventListener("pointerdown", e => { const el = e.target.closest?.("[data-wisch]"); gewischt = false; w0 = el && e.isPrimary && e.button === 0 ? { x: e.clientX, y: e.clientY, t: e.timeStamp, el, id: e.pointerId, p: $(".platte", el), zieht: false, weit: false } : null; });
document.addEventListener("pointermove", e => {
  if (!w0 || e.pointerId !== w0.id) return; const dx = e.clientX - w0.x, dy = e.clientY - w0.y;
  if (!w0.zieht) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { w0 = null; return; } if (Math.abs(dx) < 10) return; w0.zieht = true; try { w0.el.setPointerCapture(e.pointerId); } catch (x) { /* geht auch ohne */ } }
  if (!ruhig.matches) roll(w0.p, dx * .85); if (Math.abs(dx) > 64 && !w0.weit) { w0.weit = true; tick(); }
});
document.addEventListener("pointerup", e => {
  if (!w0) return; const w = w0, dx = e.clientX - w.x, schnell = Math.abs(dx) / Math.max(1, e.timeStamp - w.t) > .5; w0 = null; if (!w.zieht) return;
  gewischt = true; setTimeout(() => { gewischt = false; }, 60);
  if (Math.abs(dx) < (schnell ? 28 : 64)) return roll(w.p, 0, "transform .28s cubic-bezier(.3,1.4,.5,1)");
  const tag = w.el.dataset.wisch, richtung = dx < 0 ? 1 : -1, id = S.plan[tag]?.id;
  const weiter = () => { blaettern(tag, richtung); if (S.plan[tag]?.id === id) roll(w.p, 0, "transform .28s"); };
  if (ruhig.matches) return weiter();
  roll(w.p, -richtung * (w.p.offsetWidth * .9 + 40), "transform .14s ease-in"); setTimeout(weiter, 120);
});
document.addEventListener("pointercancel", () => { if (w0?.zieht) roll(w0.p, 0, "transform .28s"); w0 = null; });
document.addEventListener("dragstart", e => { if (e.target.closest?.("[data-wisch]")) e.preventDefault(); });

nimmDesign(design); render();
let gesagt = false;
if (KONTO.aktiv) KONTO.start({
  lies: () => { auffrischen(); if (!gelesen) try { ablegen(); } catch (e) { /* dann nur im Speicher der Seite */ } return S; }, start: START,
  setze: (neu, misch) => { const ki = S.ki, alt = S; S = Object.assign(START(), neu, { ki }); if (Object.keys(S.plan).length && sichere(alt, true)) KONTO.geaendert(); if (vorher) vorher = JSON.stringify(Object.assign(misch(JSON.parse(vorher)), { ki })); try { ablegen(); } catch (e) { /* der Stand liegt ja in der Datenbank */ } fremdRender(); },
  raus: async t => { await zuAlle(); if (!holen()) { S = START(); gelesen = null; } gesperrt = true; login(t); },
  zustand: art => { const e = $("#abgleich"); if (e) e.textContent = kontoStand(); if (art === "fehlt" && !gesagt) { gesagt = true; toast("Der gemeinsame Speicher ist noch nicht eingerichtet."); } zeigGeteilt(); }
});
zeigGeteilt();
/* Auf dem Handy: ohne Netz starten und den Speicher behalten. Auf dem PC bleibt es aus (Test: ?offline), damit Änderungen sofort zu sehen sind. */
if ("serviceWorker" in navigator && (!["localhost", "127.0.0.1"].includes(location.hostname) || new URLSearchParams(location.search).has("offline")))
  addEventListener("load", async () => {
    try { await navigator.serviceWorker.register("sw.js"); } catch (e) { return; }
    if (matchMedia("(display-mode:standalone)").matches) navigator.storage?.persist?.();
  });
})();
