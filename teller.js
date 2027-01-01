/* Foody – zeichnet jedes Gericht als geteilten Teller (SVG) und leitet daraus die Farben der App ab.
   Links die Variante für den Gemüse-Fan, rechts die für den Nudel-und-Fleisch-Fan. */
(() => {
"use strict";

const rngFrom = str => {               // fester Zufall je Gericht, damit der Teller immer gleich aussieht
  let h = 2166136261;
  for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
};
const f = n => Math.round(n * 10) / 10;

/* Einzelne Stücke: Platzbedarf r, zeichnen um den Nullpunkt */
const S = {
  penne:       [8,  () => `<rect x="-9" y="-3.6" width="18" height="7.2" rx="2.4" fill="#F4CF6C" stroke="#D39F35"/><path d="M-5-1h10" stroke="#DDB049"/>`],
  gnocchi:     [9,  () => `<ellipse rx="9.5" ry="6.5" fill="#F2D48A" stroke="#CE9F47"/><path d="M-5-2h10M-5 1.500h10" stroke="#DDB868"/>`],
  kartoffel:   [11, () => `<path d="M-11-3Q-7-10 3-9T12 1Q9 9-2 9T-11-3Z" fill="#F3D27E" stroke="#CFA043"/>`],
  ecke:        [11, () => `<path d="M-14 3Q0-11 14 3Q0 8-14 3Z" fill="#EDB84A" stroke="#BE812A"/>`],
  hack:        [5,  r => `<path d="M-5-2Q-1-${f(5 + r())} 4-3T4 4Q-2 6-5 2Z" fill="${r() > .5 ? "#7C4A2C" : "#935A35"}"/>`],
  ball:        [13, () => `<circle r="12" fill="#85502F"/><path d="M-6-5Q-2-9 4-7" stroke="#B57C52" stroke-width="2.500" fill="none"/>`],
  haehnchen:   [9,  () => `<path d="M-10-2Q-5-8 4-7T10 2Q4 7-4 6T-10-2Z" fill="#E2A65F" stroke="#B9783A"/><path d="M-4-3l6 5" stroke="#B9783A"/>`],
  schenkel:    [26, () => `<path d="M-22 12Q-26-12-4-20T22-6Q18 8 4 12T-14 24Z" fill="#C97A35" stroke="#94521F"/><path d="M10 6L24 20" stroke="#F6EBD8" stroke-width="7" stroke-linecap="round"/><path d="M-12-6Q-6-13 4-12" stroke="#E6A863" stroke-width="2.500" fill="none"/>`],
  wurst:       [15, () => `<path d="M-20 4Q0-12 20 4" stroke="#9C4324" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M-9-3l3 6M1-5v6M11-2l-3 6" stroke="#6F2B15" stroke-width="1.500"/>`],
  wurstscheibe:[7,  () => `<circle r="6.500" fill="#D5735A" stroke="#A3432F"/><circle r="2.500" fill="#E3907A"/>`],
  staebchen:   [14, () => `<rect x="-17" y="-6.500" width="34" height="13" rx="3" fill="#E8A53C" stroke="#B87820"/><path d="M-10-2h3M0 2h3M8-2h3" stroke="#B87820"/>`],
  filet:       [13, () => `<path d="M-15 0Q-10-10 4-8T15 3Q6 10-6 8T-15 0Z" fill="#FBF3E6" stroke="#D6C5A6"/><path d="M-6-5l3 11M3-7l3 13" stroke="#E4D6BC"/>`],
  thunfisch:   [7,  () => `<path d="M-7-2L0-6 7-1 3 5-5 4Z" fill="#D9B59A" stroke="#AD8467"/>`],
  schinken:    [6,  () => `<rect x="-5.500" y="-5" width="11" height="10" rx="2" fill="#F0A0A4" stroke="#CF6D74"/>`],
  speck:       [5,  () => `<rect x="-5" y="-3.500" width="10" height="7" rx="1.500" fill="#C64B3A"/><path d="M-4 0h8" stroke="#F4C7B4" stroke-width="1.800"/>`],
  erbse:       [4,  () => `<circle r="4" fill="#63AC45" stroke="#3F8330"/>`],
  moehre:      [6.5,() => `<circle r="6.500" fill="#F08A2E" stroke="#C9621A"/><circle r="2.400" fill="#F7AE62"/>`],
  brokkoli:    [9,  () => `<path d="M-2 2h4v8h-4Z" fill="#A9CF7C"/><circle cx="-5" r="5" fill="#3E8C3A"/><circle cx="5" r="5" fill="#3E8C3A"/><circle cy="-5" r="6" fill="#4DA046"/>`],
  blumenkohl:  [10, () => `<path d="M-2 2h4v8h-4Z" fill="#CFE0A6"/><g fill="#FBF4DD" stroke="#DCCDA0"><circle cx="-5.500" r="5.500"/><circle cx="5.500" r="5.500"/><circle cy="-5" r="6.500"/></g>`],
  paprika:     [8,  r => `<path d="M-8 3Q0-9 8 3" stroke="${r() > .35 ? "#D63B28" : "#F0B429"}" stroke-width="4.600" stroke-linecap="round" fill="none"/>`],
  zucchini:    [8,  () => `<circle r="7.500" fill="#E3EDB6" stroke="#3E8035" stroke-width="2.200"/><path d="M-2-1h1M2 1h1M0 3h1" stroke="#B5C77A"/>`],
  gurke:       [9,  () => `<circle r="8.500" fill="#DDF0C4" stroke="#4E9A3E" stroke-width="2"/><g fill="#B7D796"><circle cy="-3.500" r="1.200"/><circle cx="3" cy="2" r="1.200"/><circle cx="-3" cy="2" r="1.200"/></g>`],
  tomate:      [8,  () => `<circle r="7.500" fill="#DE4631" stroke="#AE2A1A"/><g fill="#F38A6B"><circle cx="-2.800" cy="-1" r="1.800"/><circle cx="2.800" cy="-1" r="1.800"/><circle cy="3" r="1.800"/></g>`],
  salat:       [11, () => `<path d="M-12 2Q-10-5-5-5-3-11 3-8 9-10 10-3 14 2 8 6 3 10-3 7-9 9-12 2Z" fill="#9CCB5B" stroke="#6BA136"/><path d="M-8 2Q0-1 8 0" stroke="#D3EBA8" fill="none"/>`],
  blatt:       [8,  () => `<path d="M-10 1Q-3-8 10-1Q0 8-10 1Z" fill="#2F7D3B" stroke="#1F5E2B"/><path d="M-7 1Q0-1 7-1" stroke="#6FB171" fill="none"/>`],
  kohl:        [7,  () => `<path d="M-9 2Q-4-5 0 0T9-2" stroke="#D5E39A" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M-9 2Q-4-5 0 0T9-2" stroke="#9DB35A" stroke-width="1" fill="none"/>`],
  lauch:       [5,  () => `<circle r="5" fill="#E9F5CF" stroke="#7DB554" stroke-width="2"/><circle r="1.800" fill="none" stroke="#A8D07F"/>`],
  zwiebel:     [7,  () => `<path d="M-7 2A7 7 0 1 1 6 4" fill="none" stroke="#C98B3D" stroke-width="2.800" stroke-linecap="round"/>`],
  mais:        [3.4,() => `<circle r="3.300" fill="#FAD23F" stroke="#D9A51C" stroke-width=".8"/>`],
  bohne:       [6,  () => `<path d="M-6 0Q-5-5 0-4T6 1Q3 5 0 2T-6 0Z" fill="#7B2231"/>`],
  kicher:      [5,  () => `<circle r="4.600" fill="#E5C481" stroke="#BD9549"/>`],
  linse:       [3,  () => `<ellipse rx="3.200" ry="2.300" fill="#E87D2F" stroke="#B95616" stroke-width=".7"/>`],
  champignon:  [8,  () => `<path d="M-8 0A8 7 0 0 1 8 0Q5 2 2.500 1V7h-5V1Q-5 2-8 0Z" fill="#E6D3B8" stroke="#A98C66"/>`],
  feta:        [5,  () => `<rect x="-4.500" y="-4.500" width="9" height="9" rx="1.500" fill="#FFFEFA" stroke="#CFCDBF"/>`],
  kaese:       [5,  () => `<path d="M-7 1Q0-3 7 1" stroke="#FFE08A" stroke-width="2.800" stroke-linecap="round" fill="none"/>`],
  ei:          [17, () => `<path d="M-16 0Q-14-14 1-15T17 2Q12 16-2 15T-16 0Z" fill="#FFFEFA" stroke="#D9DCD8"/><circle r="6.500" fill="#F7B52B"/>`],
  halbesei:    [11, () => `<ellipse rx="11" ry="8.500" fill="#FFFEFA" stroke="#D2D6D2"/><circle r="4.800" fill="#F5B933"/>`],
  ruehrei:     [8,  () => `<path d="M-8 1Q-7-7 0-5T8 0Q5 7-1 5T-8 1Z" fill="#FBD95E" stroke="#DDB02E"/>`],
  puffer:      [17, () => `<path d="M-17 0Q-15-15 1-16T17 1Q14 16-1 16T-17 0Z" fill="#DDA043" stroke="#A96A1F"/><path d="M-9-5l5 3M2-8l4 5M-6 6l6-2M5 4l5 3" stroke="#B97B2B" stroke-width="1.500"/>`],
  pfannkuchen: [22, () => `<path d="M-26 8A26 24 0 0 1 26 8Z" fill="#F0C764" stroke="#BF8A2C"/><path d="M-13-3Q-7-9 0-8M6-5l6 4" stroke="#CF9A3A" stroke-width="2" fill="none"/>`],
  toast:       [15, () => `<rect x="-16" y="-10" width="32" height="20" rx="9" fill="#D99A4E" stroke="#A46A26"/><path d="M-10-2Q0-7 10-2T8 5-8 5-10-2Z" fill="#FFDB7D"/>`],
  burger:      [25, () => `<circle r="25" fill="#D99548" stroke="#A3651F"/><g fill="#FBE7C2"><ellipse cx="-8" cy="-9" rx="2.500" ry="1.500"/><ellipse cx="5" cy="-12" rx="2.500" ry="1.500"/><ellipse cx="11" cy="-2" rx="2.500" ry="1.500"/><ellipse cx="-3" cy="1" rx="2.500" ry="1.500"/><ellipse cx="-13" cy="3" rx="2.500" ry="1.500"/><ellipse cx="5" cy="10" rx="2.500" ry="1.500"/></g>`],
  quark:       [14, () => `<path d="M-14 0Q-12-13 1-13T14 1Q11 13-2 13T-14 0Z" fill="#FFFEFA" stroke="#CBD5DB"/><path d="M-5-3l3 2M3-5l2 3M-2 5l4-1M6 3l1 2" stroke="#63AC45" stroke-width="1.800" stroke-linecap="round"/>`],
  mus:         [15, () => `<path d="M-15 0Q-12-13 1-13T15 1Q11 14-2 13T-15 0Z" fill="#EFD987" stroke="#CDB050"/>`],
  reiskorn:    [4,  () => `<ellipse rx="4.200" ry="1.900" fill="#FFF9E8" stroke="#DCCB98" stroke-width=".7"/>`]
};

/* seite: -1 links, 1 rechts. Liefert einen Punkt in der Tellerhälfte mit Abstand zum Rand */
function punkt(rnd, seite, r) {
  for (let i = 0; i < 30; i++) {
    const x = rnd() * 68, y = (rnd() * 2 - 1) * 68;
    if (x >= Math.min(r * .8, 20) + 2 && Math.hypot(x, y) <= 70 - r * .8) return [seite * x, y];
  }
  return [seite * 32, (rnd() - .5) * 40];
}

function haelfte(spec, seite, rnd) {
  let out = "";
  const gesetzt = [], unterlage = /spaghetti|reis(?!korn)/.test(spec || "");   // Soße kleiner, wenn etwas darunterliegt
  for (const teil of String(spec || "").split(/\s+/).filter(Boolean)) {
    const [kopf, anzahl] = teil.split("*");
    const [name, farbe] = kopf.split(":");
    const s = seite;
    if (name === "voll") { out += `<path d="M0-71A71 71 0 0 ${s > 0 ? 1 : 0} 0 71Z" fill="${farbe}"/><path d="M${s * 12}-58A59 59 0 0 ${s > 0 ? 1 : 0} ${s * 58}-10" stroke="#fff" stroke-opacity=".28" stroke-width="4" stroke-linecap="round" fill="none"/>`; continue; }
    if (name === "fleck") { out += `<path ${unterlage ? 'transform="scale(.66)"' : ""} d="M0-50Q${s * 34}-60 ${s * 50}-28T${s * 52} 24 ${s * 20} 56L0 52Z" fill="${farbe}"/>`; continue; }
    if (name === "teig") { out += `<path d="M0-68A68 68 0 0 ${s > 0 ? 1 : 0} 0 68Z" fill="#EEC57E" stroke="#C48E3D" stroke-width="2"/>`; continue; }
    if (name === "pueree") { out += `<path d="M0-58Q${s * 40}-66 ${s * 58}-26T${s * 48} 42 0 58Z" fill="${farbe || "#F9E7A9"}" stroke="#DFC36B"/><path d="M${s * 10}-34q${s * 14}-9 ${s * 28} 0M${s * 10}-8q${s * 18}-9 ${s * 38} 0M${s * 10} 20q${s * 15}-9 ${s * 32} 0" stroke="#E4CB79" stroke-width="2" fill="none"/>`; continue; }
    if (name === "spaghetti") {
      const c = farbe || "#F3CD68";
      for (let i = 0; i < 24; i++) {
        const [x, y] = punkt(rnd, s, 14), a = rnd() * 360, w = 16 + rnd() * 16;
        out += `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})" d="M${f(-w)} 0Q${f(-w / 2)} ${f(-14 * rnd() - 6)} 0 0T${f(w)} 0" stroke="${i % 3 ? c : "#D9A53B"}" stroke-width="3.600" stroke-linecap="round" fill="none"/>`;
      }
      continue;
    }
    if (name === "reis") {
      out += `<path d="M0-56Q${s * 40}-60 ${s * 56}-24T${s * 46} 42 0 56Z" fill="${farbe || "#FBF3DA"}"/>`;
      for (let i = 0; i < 46; i++) { const [x, y] = punkt(rnd, s, 14); out += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rnd() * 180)})">${S.reiskorn[1]()}</g>`; }
      continue;
    }
    const st = S[name];
    if (!st) continue;
    for (let i = 0; i < (+anzahl || 1); i++) {
      // bester von mehreren Versuchen: möglichst weit weg von anderen Stücken
      let best = null, bd = -1e9;
      for (let k = 0; k < 14; k++) {
        const p = punkt(rnd, s, st[0]);
        const d = gesetzt.reduce((m, q) => Math.min(m, Math.hypot(p[0] - q[0], p[1] - q[1]) - q[2] - st[0]), 99);
        if (d > bd) { bd = d; best = p; }
      }
      gesetzt.push([best[0], best[1], st[0]]);
      const gross = st[0] > 20;
      out += `<g transform="translate(${f(gross ? s * 34 : best[0])} ${f(gross && +anzahl < 2 ? -18 : best[1])}) rotate(${f(gross ? (rnd() - .5) * 30 : rnd() * 360)})">${st[1](rnd)}</g>`;
    }
  }
  return out;
}

document.body.insertAdjacentHTML("afterbegin", '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><clipPath id="th-l"><path d="M-2-72A72 72 0 0 0-2 72Z"/></clipPath><clipPath id="th-r"><path d="M2-72A72 72 0 0 1 2 72Z"/></clipPath>'
  + '<radialGradient id="g-rand" cx=".35" cy=".28" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".62" stop-color="#FBF3F1"/><stop offset="1" stop-color="#DDC8CC"/></radialGradient>'
  + '<radialGradient id="g-mulde" cx=".5" cy=".46" r=".54"><stop offset="0" stop-color="#FFFDFB"/><stop offset=".8" stop-color="#FBF1EE"/><stop offset="1" stop-color="#E6D2D3"/></radialGradient></svg>');
const PORZELLAN = '<circle r="97" fill="url(#g-rand)"/><circle class="t-linie" r="90"/><circle r="76" fill="url(#g-mulde)"/><path class="t-glanz" d="M-83-25A87 87 0 0 1-25-83"/>';
function teller(r, cls = "") {
  const rnd = rngFrom(r.id + "x");
  const tg = r.tg || "salat*4 tomate*3 moehre*4", tn = r.tn || "penne*9 kaese*5";
  return `<svg class="teller ${cls}" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
${PORZELLAN}
<g clip-path="url(#th-l)">${haelfte(tg, -1, rnd)}</g><g clip-path="url(#th-r)">${haelfte(tn, 1, rnd)}</g></svg>`;
}

/* Leerer Teller für freie Tage */
const leer = (cls = "") => `<svg class="teller leer ${cls}" viewBox="-100 -100 200 200" aria-hidden="true">${PORZELLAN}</svg>`;

/* Zeichnung für eigene Gerichte aus den Zutaten ableiten */
const ZEICHEN = { spaghetti: "spaghetti", nudeln: "penne*8", lasagne: "fleck:#E8C877", gnocchi: "gnocchi*7", reis: "reis", kartoffeln: "kartoffel*5", wraps: "teig", broetchen: "toast*2", mehl: "teig" };
const GRUEN = { moehren: "moehre*5", brokkoli: "brokkoli*4", blumenkohl: "blumenkohl*4", paprika: "paprika*4", zucchini: "zucchini*5", erbsen: "erbse*12", gurke: "gurke*5", tomaten: "tomate*4", salat: "salat*4", spinat: "blatt*6", champignons: "champignon*4", lauch: "lauch*6", lauchzwiebeln: "lauch*4", weisskohl: "kohl*7", mais: "mais*9", kidney: "bohne*6", kichererbsen: "kicher*7", linsen: "linse*12", tellerlinsen: "linse*12", feta: "feta*5", zwiebeln: "zwiebel*3" };
const DEFTIG = { hack: "hack*12", haehnchen: "haehnchen*6", schenkel: "schenkel", bratwurst: "wurst*2", wiener: "wurstscheibe*7", schinken: "schinken*7", speck: "speck*8", fischst: "staebchen*3", seelachs: "filet*3", thunfisch: "thunfisch*5", eier: "ei*1", kaese: "kaese*8" };
function zeichnungAus(zut) {
  const ids = zut.map(z => z.id), hol = (m, n) => ids.filter(i => m[i]).slice(0, n).map(i => m[i]);
  const basis = hol(ZEICHEN, 1);
  const sosse = ids.includes("passata") || ids.includes("dosentom") ? ["fleck:#CF4A2D"] : ids.includes("sahne") ? ["fleck:#F6E7BE"] : [];
  const suppe = basis.length ? sosse : sosse.map(s => s.replace("fleck", "voll"));
  return { tg: [...basis, ...suppe, ...hol(GRUEN, 3)].join(" "), tn: [...basis, ...suppe, ...hol(DEFTIG, 2)].join(" ") };
}

/* ------------------------------------------------------------------ Farben eines Gerichts
   Zwei Leuchtfarben: a = was den Teller bestimmt (meist die Soße), b = die nächste deutlich andere Farbe */
const FARBE = { moehre: "#F08A2E", tomate: "#DE4631", brokkoli: "#3E9A3A", paprika: "#D63B28", zucchini: "#7FB23F", gurke: "#6FB04A", salat: "#8CC152", blatt: "#2F8A3B", kohl: "#A9C94F", lauch: "#8CC152", erbse: "#63AC45", mais: "#FAC72F", bohne: "#A02C40", kicher: "#E0A94A", linse: "#E87D2F", blumenkohl: "#E3C766", champignon: "#B98F63", zwiebel: "#C98B3D", hack: "#B5562F", ball: "#B5562F", haehnchen: "#E2A65F", schenkel: "#C97A35", wurst: "#B5502E", wurstscheibe: "#D5735A", staebchen: "#E8A53C", thunfisch: "#D9A07A", schinken: "#F0868C", speck: "#C64B3A", kaese: "#FFC94A", ei: "#F5B933", halbesei: "#F5B933", ruehrei: "#FBD03E", mus: "#E5C24F" };
const GRUND = { puffer: "#DDA043", pfannkuchen: "#F0B94A", toast: "#D99A4E", burger: "#D98A3C", kartoffel: "#EDBE4E", penne: "#F4C24C", gnocchi: "#F0C665", ecke: "#EDA83A", spaghetti: "#F3C04E", teig: "#EEC57E", pueree: "#F2D470", reis: "#F2DFA0" };
const hsl = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), x = Math.max(r, g, b), n = Math.min(r, g, b), d = x - n, l = (x + n) / 2; return [d ? 60 * (x === r ? ((g - b) / d + 6) % 6 : x === g ? (b - r) / d + 2 : (r - g) / d + 4) : 0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l, d]; };
const teile = s => String(s || "").split(/\s+/).filter(Boolean).map(t => t.split("*")[0].split(":"));
const gemerkt = new WeakMap();
function aura(r) {
  if (gemerkt.has(r)) return gemerkt.get(r);
  const t = [...teile(r.tg), ...teile(r.tn)];
  const alle = [...t.filter(([n, c]) => /^(fleck|voll)$/.test(n) && c && hsl(c)[3] > .47).map(x => x[1]), ...t.map(x => FARBE[x[0]]), ...t.map(x => GRUND[x[0]]), "#F2A71B", "#D2274F"].filter(Boolean).map(hsl);
  const weit = (p, q) => { const d = Math.abs(p[0] - q[0]); return Math.min(d, 360 - d) > 24; };
  const paar = [alle[0], alle.find(x => weit(x, alle[0]))].map(([h, s, l]) => `hsl(${Math.round(h)} ${Math.round(Math.max(.74, s) * 100)}% ${Math.round(Math.min(.6, Math.max(.47, l)) * 100)}%)`);
  gemerkt.set(r, paar); return paar;
}

/* Zutaten, die um den Teller schweben: [x %, y %, Größe px, Tiefe 0–1] */
const PLATZ = [[9, 15, 46, .5], [91, 13, 50, .55], [25, 3, 30, .25], [76, 3, 28, .3], [3, 45, 34, .35], [97, 41, 36, .4], [-1, 76, 92, 1], [101, 70, 96, .95]];
function streu(r) {
  const nur = s => [...new Set(teile(s).map(x => x[0]))].filter(n => S[n] && n in FARBE && S[n][0] < 20 && !/^(hack|ball|thunfisch|ei)$/.test(n)), rnd = rngFrom(r.id + "streu");
  const rot = teile(r.tg + " " + r.tn).some(([n, c]) => /^(fleck|voll)$/.test(n) && hsl(c)[0] < 15) ? ["tomate"] : [], l = [...nur(r.tg), ...rot], n = [...rot, ...nur(r.tn)], links = l.length ? l : ["blatt"], rechts = [...n, ...l].length ? [...n, ...l] : ["tomate"];
  return `<span class="streu" aria-hidden="true">${PLATZ.map(([x, y, g, t], i) => { const q = i % 2 ? rechts : links, [gr, zeichne] = S[i === 2 ? "blatt" : q[(i >> 1) % q.length]], v = f(gr * 1.75); return `<svg class="stueck${t > .9 ? " vorn" : ""}" viewBox="${-v} ${-v} ${2 * v} ${2 * v}" style="left:${x}%;top:${y}%;width:${g}px;--t:${t};--r:${Math.round(rnd() * 360)}deg">${zeichne(rnd)}</svg>`; }).join("")}</span>`;
}

/* Kleine Bilder für Vorrat und Listen */
const PACK = {
  karton: c => `<path d="M-8-7L-4-13H4L8-7V13H-8Z" fill="#fff" stroke="#CDBBC4"/><path d="M-8-1H8V8H-8Z" fill="${c}"/>`,
  becher: c => `<path d="M-9-6H9L6 12H-6Z" fill="#FFFDFB" stroke="#D8C7CE"/><rect x="-11" y="-11" width="22" height="5" rx="2" fill="${c}"/>`,
  dose: c => `<rect x="-9" y="-12" width="18" height="24" rx="3" fill="#E4DBDF" stroke="#BDAFB6"/><path d="M-9-7H9V7H-9Z" fill="${c}"/>`,
  glas: c => `<rect x="-9" y="-7" width="18" height="19" rx="4" fill="${c}"/><rect x="-10" y="-12" width="20" height="5" rx="2" fill="#B98A3A"/>`,
  tuete: c => `<path d="M-9-12H9V12H-9Z" fill="#F8EBD6" stroke="#D5BE9A"/><path d="M-9-4H9V5H-9Z" fill="${c}"/>`,
  block: c => `<path d="M-13-6H8L13-1V8H-8L-13 3Z" fill="${c}" stroke="#D9AE3C"/>`,
  knolle: c => `<path d="M0-13Q2-8 7-5Q13-1 11 6Q8 13 0 13T-11 6Q-13-1-7-5Q-2-8 0-13Z" fill="${c}" stroke="#A9743A" stroke-opacity=".6"/><path d="M0-9Q-7 1-3 12M0-9Q7 1 3 12" stroke="#fff" stroke-opacity=".55" stroke-width="1.500" fill="none"/>`,
  schote: c => `<path d="M-1-7Q-12-11-11 1T-4 13Q0 10 4 13Q11 11 11 1T1-7Z" fill="${c}"/><path d="M0-7Q0-12 4-13" stroke="#3E8035" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M-7-2Q-8 4-5 8" stroke="#fff" stroke-opacity=".55" stroke-width="2" stroke-linecap="round" fill="none"/>`,
  bund: c => `<g stroke="${c}" stroke-width="2.200" stroke-linecap="round"><path d="M-6-13L-3 13M-3-13L-1 13M0-13V13M3-13L1 13M6-13L3 13"/></g><path d="M-6 0H6" stroke="#D2274F" stroke-width="4"/>`
};
const BILD = { kartoffeln: "kartoffel", zwiebeln: "knolle:#D9923F", knoblauch: "knolle:#F3E6DD", moehren: "moehre", paprika: "schote:#D63B28", zucchini: "zucchini", brokkoli: "brokkoli", blumenkohl: "blumenkohl", lauch: "lauch", weisskohl: "salat", gurke: "gurke", tomaten: "tomate", salat: "salat", champignons: "champignon", lauchzwiebeln: "lauch",
  broetchen: "toast", wraps: "puffer", milch: "karton:#6FA8DC", sahne: "becher:#6FA8DC", quark: "becher:#8CC152", joghurt: "becher:#E98BA5", kaese: "block:#FFD25E", feta: "feta", butter: "block:#FFE58A", eier: "halbesei", hack: "ball", haehnchen: "haehnchen", schenkel: "schenkel", bratwurst: "wurst", wiener: "wurstscheibe", schinken: "schinken", speck: "speck",
  fischst: "staebchen", seelachs: "filet", erbsen: "erbse*5", spinat: "blatt", spaghetti: "bund:#F0BE48", nudeln: "penne", lasagne: "block:#F3CD68", gnocchi: "gnocchi", reis: "tuete:#E9CF8E", linsen: "linse*5", tellerlinsen: "linse*5", passata: "glas:#CF4A2D", dosentom: "dose:#DE4631", tommark: "dose:#B3261E", kidney: "bohne*3", mais: "mais*5", kichererbsen: "kicher*4", thunfisch: "dose:#5E9BC7", kokosmilch: "dose:#A98363", mehl: "tuete:#E6B45A", broesel: "tuete:#D99A4E", hefe: "tuete:#8CC152", apfelmus: "glas:#EFD987", gewgurken: "glas:#7FB23F" };
const KREIS = [[0, 0], [-7, -6], [7, -5], [-6, 7], [7, 7]];
function bild(id, name) {
  const [kopf, n = 1] = (BILD[id] || "").split("*"), [k, c] = kopf.split(":"), rnd = rngFrom(id);
  if (!k) return `<span class="bild" aria-hidden="true">${name.slice(0, 1).toUpperCase().replace(/[^A-ZÄÖÜ0-9]/, "·")}</span>`;
  const g = PACK[k] ? 15 : n > 1 ? 15 : S[k][0] * 1.45;
  return `<span class="bild" aria-hidden="true"><svg viewBox="${-g} ${-g} ${2 * g} ${2 * g}">${PACK[k] ? PACK[k](c) : n > 1 ? KREIS.slice(0, n).map(([x, y]) => `<g transform="translate(${x} ${y}) scale(1.200)">${S[k][1](rnd)}</g>`).join("") : S[k][1](rnd)}</svg></span>`;
}

window.FOODY_TELLER = { teller, leer, zeichnungAus, aura, streu, bild };
})();
