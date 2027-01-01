/* Foody – Amy, der Küchenhund: ein apricotfarbenes Toypudel-Mädchen mit Schleife und Halstuch. Eigene Zeichnung.
   FOODY_HUND(pose) liefert ein SVG. Posen: guckt, satt, wartet, freut, schnueffelt, schlaeft */
(() => {
"use strict";
const STRICH = 'stroke="#5A3A33" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"';
const FELL = "#EBAE73", OHR = "#F3C490", HELL = "#FADDB8", LOCKE = "#CB8648", TUCH = "#9AD3BC", ROSA = "#F7B8C4", DUNKEL = "#4A2E29";
const z = n => Math.round(n * 10) / 10;

/* Pudelfell: eine runde Linie durch die Punkte, dann Löckchen für Löckchen außen herum (im Uhrzeigersinn) */
const flausch = (p, s = 13) => {
  const n = p.length, l = [], weg = [0], abstand = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [-1, 0, 1, 2].map(k => p[(i + k + n) % n]);
    for (let t = 0; t < 1; t += .1) l.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)));
  }
  l.push(l[0]); for (let i = 1; i < l.length; i++) weg.push(weg[i - 1] + abstand(l[i], l[i - 1]));
  const m = Math.round(weg.at(-1) / s), q = Array.from({ length: m }, (_, i) => l[weg.findIndex(w => w >= i * weg.at(-1) / m)]); q.push(q[0]);
  return "M" + q[0].map(z) + q.slice(1).map((x, i) => { const r = z(abstand(x, q[i]) * .58); return `A${r} ${r} 0 0 1 ${z(x[0])} ${z(x[1])}`; }).join("") + "Z";
};
const kreis = (x, y, a, b = a, k = 12) => Array.from({ length: k }, (_, i) => [x + a * Math.cos(i / k * 6.2832), y + b * Math.sin(i / k * 6.2832)]);
const spiegel = p => p.map(([x, y]) => [200 - x, y]).reverse();
const fell = (p, farbe = FELL, s) => `<path d="${flausch(p, s)}" fill="${farbe}" ${STRICH}/>`;
const locken = (...l) => `<path d="${l.map(([x, y]) => `M${x - 6} ${y + 2}q0-8 6-8t6 6-5 5-4-4`).join("")}" fill="none" stroke="${LOCKE}" stroke-width="2.4" stroke-linecap="round"/>`;

const AUGEN = {
  auf: `<g fill="${DUNKEL}"><ellipse cx="80" cy="87" rx="6.800" ry="8"/><ellipse cx="120" cy="87" rx="6.800" ry="8"/></g><g fill="#fff"><circle cx="81.500" cy="84" r="2.500"/><circle cx="123.500" cy="84" r="2.500"/><circle cx="77" cy="90.500" r="1.200"/><circle cx="119" cy="90.500" r="1.200"/></g>`,
  hoch: `<g fill="${DUNKEL}"><ellipse cx="80" cy="86" rx="6.800" ry="8"/><ellipse cx="120" cy="86" rx="6.800" ry="8"/></g><g fill="#fff"><circle cx="78" cy="81.500" r="2.700"/><circle cx="120" cy="81.500" r="2.700"/><circle cx="82" cy="88" r="1.200"/><circle cx="124" cy="88" r="1.200"/></g>`,
  froh: `<path d="M71 89Q79 78 87 89M113 89Q121 78 129 89" fill="none" ${STRICH}/>`,
  zu: `<path d="M71 86Q79 94 87 86M113 86Q121 94 129 86" fill="none" ${STRICH}/>`
};
const OHR_L = [[50, 46], [57, 62], [56, 90], [51, 120], [44, 144], [30, 156], [12, 150], [3, 130], [5, 102], [15, 72], [32, 50]];
const strahne = `<path d="M36 72Q26 94 30 116T24 140M19 92Q13 110 16 128M47 86Q42 106 43 126" fill="none" stroke="${LOCKE}" stroke-width="2.4" stroke-linecap="round"/>`;
/* Kopf von vorn, Feld 0..200 */
const kopf = (augen = "auf", zunge = false) => `<g class="h-kopf">
  ${fell([[100, 20], [126, 24], [147, 42], [155, 68], [152, 98], [140, 124], [122, 142], [100, 149], [78, 142], [60, 124], [48, 98], [45, 68], [53, 42], [74, 24]], FELL, 15)}
  ${locken([80, 40], [102, 33], [124, 44], [91, 56], [113, 57])}
  <g class="h-ohr-l">${fell(OHR_L, OHR, 15)}${strahne}</g><g class="h-ohr-r">${fell(spiegel(OHR_L), OHR, 15)}<g transform="matrix(-1 0 0 1 200 0)">${strahne}</g></g>
  <g fill="#F29C8E" opacity=".5"><ellipse cx="71" cy="107" rx="7" ry="4.500"/><ellipse cx="129" cy="107" rx="7" ry="4.500"/></g>
  ${fell(kreis(100, 120, 27, 20), HELL, 12)}
  ${AUGEN[augen]}
  ${zunge ? `<path d="M93 128Q92 145 101 145T109 128Z" fill="#F58F98" ${STRICH}/>` : ""}
  <path d="M100 117V125M86 125Q93 133 100 125Q108 133 115 125" fill="none" ${STRICH}/>
  <path d="M88 107Q89 99 100 99T112 107Q111 117 100 118T88 107Z" fill="${DUNKEL}"/><path d="M94 104Q97 102 101 103" stroke="#fff" stroke-opacity=".7" stroke-width="2.400" stroke-linecap="round" fill="none"/>
  <g transform="translate(139 44) rotate(24)"><path d="M0 0C-7-13-22-12-20 1S-7 11 0 0C7-13 22-12 20 1S7 11 0 0Z" fill="${ROSA}" ${STRICH}/><circle r="5" fill="#F08FA3" ${STRICH}/></g></g>`;
const pfote = (x, y) => `${fell(kreis(x, y + 4, 17, 15), OHR, 11)}<path d="M${x - 5} ${y}V${y + 11}M${x + 5} ${y}V${y + 11}" fill="none" ${STRICH}/>`;
const tuch = `<g ${STRICH}><path d="M66 146Q100 166 134 146L140 160Q100 182 60 160Z" fill="${TUCH}"/><path d="M83 168L100 197L118 168Q100 174 83 168Z" fill="${TUCH}"/></g><g fill="#fff" opacity=".85"><circle cx="78" cy="159" r="2.600"/><circle cx="100" cy="164" r="2.600"/><circle cx="122" cy="159" r="2.600"/><circle cx="100" cy="181" r="2.600"/></g>`;
const napf = voll => `<g ${STRICH}>${voll ? `<path d="M62 262Q72 242 88 250Q100 236 114 249Q131 242 139 262Z" fill="#E5A257"/>` : ""}<path d="M52 262H149L160 292Q101 300 41 292Z" fill="${ROSA}"/><path d="M52 262Q101 271 149 262Q101 252 52 262Z" fill="#DE93A4"/></g><path d="M93 283Q84 276 89 273Q93 272 95 276H107Q109 272 113 273Q118 276 109 283Q101 287 93 283Z" fill="#fff" opacity=".8"/>`;
const bein = (x, oben, unten, farbe) => fell([[x - 12, oben], [x + 12, oben], [x + 12, (oben + unten) / 2], [x + 14, unten - 4], [x, unten], [x - 14, unten - 4], [x - 12, (oben + unten) / 2]], farbe, 12);
const sitzend = `<g class="h-wedel">${fell(kreis(172, 226, 17, 16), OHR, 13)}</g>
  ${fell([[100, 146], [128, 156], [143, 184], [154, 216], [160, 248], [152, 274], [100, 281], [48, 274], [40, 248], [46, 216], [57, 184], [72, 156]], FELL, 16)}
  ${bein(80, 204, 280, OHR)}${bein(120, 204, 280, OHR)}${locken([54, 226], [146, 226], [60, 200], [140, 200])}`;

const POSE = {
  guckt: () => ["-8 6 216 154", `${kopf("hoch")}${pfote(40, 146)}${pfote(160, 146)}`],
  satt: () => ["-8 6 216 154", `${kopf("froh", true)}${pfote(40, 146)}${pfote(160, 146)}`],
  wartet: () => ["-8 6 216 292", `${sitzend}${tuch}${kopf("hoch")}${napf(false)}`],
  freut: () => ["-8 6 216 292", `${sitzend}${tuch}${kopf("froh", true)}${napf(true)}`],
  schnueffelt: () => ["0 0 252 182", `<g class="h-wedel"><path d="M46 80L30 58" stroke="#5A3A33" stroke-width="12"/><path d="M46 80L30 58" stroke="${FELL}" stroke-width="6"/>${fell(kreis(25, 46, 16), OHR, 13)}</g>${bein(74, 112, 174, FELL)}${bein(146, 112, 174, FELL)}${fell(kreis(100, 98, 67, 37), FELL, 16)}${bein(52, 112, 176, OHR)}${bein(124, 112, 176, OHR)}${locken([58, 82], [84, 72], [78, 100], [106, 88], [100, 116])}<g transform="translate(108 26) scale(.72)">${kopf("auf")}</g>`],
  schlaeft: () => ["0 0 270 160", `<g class="h-wedel">${fell(kreis(20, 118, 15), OHR, 13)}</g>${fell([[92, 48], [134, 56], [166, 82], [172, 122], [160, 150], [92, 153], [28, 150], [18, 120], [28, 82], [56, 56]], FELL, 16)}${locken([56, 80], [84, 68], [74, 102], [104, 92], [52, 126], [92, 128])}${fell(kreis(250, 145, 15, 10), OHR, 11)}<g transform="translate(110 42) scale(.72)">${kopf("zu")}</g><g class="h-zzz" fill="none" ${STRICH}><path d="M226 34H240L227 50H241"/><path d="M248 10H258L249 21H259"/></g>`]
};
window.FOODY_HUND = pose => { const [feld, bild] = POSE[pose](); return `<svg class="hund ${pose}" viewBox="${feld}" aria-hidden="true" focusable="false">${bild}</svg>`; };
})();
