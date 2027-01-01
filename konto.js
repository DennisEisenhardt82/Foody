/* Foody – Anmeldung und gemeinsamer Speicher.
   Foody arbeitet immer mit dem Stand auf dem Gerät und startet deshalb sofort, auch ohne Netz. Im Hintergrund wird er mit
   der Datenbank abgeglichen. Haben zwei Handys etwas geändert, werden die Änderungen zusammengeführt (misch3). */
(() => {
"use strict";
const CFG = window.FOODY_CONFIG || {};
const SITZUNG = "foody-konto", ABGLEICH = "foody-abgleich", NUR_HIER = ["ki"];
const BIBLIOTHEK = ["https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js", "sha256-/anWf4DM5AdPeNY3O7E26Ew0yyNbipHF5ChAaNpt3EI="];

/* ------------------------------------------------------------------ Zusammenführen */
const klon = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x));
const objekt = x => x !== null && typeof x === "object" && !Array.isArray(x);
/* Text mit sortierten Schlüsseln, denn die Datenbank merkt sich deren Reihenfolge nicht */
const text = x => Array.isArray(x) ? "[" + x.map(text).join() + "]" : objekt(x) ? "{" + Object.keys(x).filter(k => x[k] !== undefined).sort().map(k => JSON.stringify(k) + ":" + text(x[k])).join() + "}" : JSON.stringify(x) ?? "null";
const gleich = (a, b) => text(a) === text(b);
/* Listen: Personen, Gerichte und Einkäufe haben eine Kennung, alles andere zählt als Ganzes */
function mischListe(b, l, s, mitId) {
  const schl = x => mitId && x?.id !== undefined ? "i" + x.id : "w" + text(x), karte = a => new Map((Array.isArray(a) ? a : []).map(x => [schl(x), x])), B = karte(b), L = karte(l), N = karte(s);
  for (const [k, x] of L) if (!B.has(k) || !gleich(B.get(k), x)) N.set(k, x);
  for (const k of B.keys()) if (!L.has(k)) N.delete(k);
  return [...N.values()];
}
const MIT_ID = ["leute", "eigene", "extra", "sicherungen"], TIEFE = { bewertung: 2 };
function mischObjekt(b, l, s, tiefe) {
  const n = {};
  for (const k of new Set([...Object.keys(s || {}), ...Object.keys(l || {})])) {
    const [x, y, z] = [b?.[k], l?.[k], s?.[k]];
    const w = gleich(x, y) ? z : gleich(x, z) || gleich(y, z) ? y : tiefe > 1 && objekt(y) && objekt(z) ? mischObjekt(x, y, z, tiefe - 1) : y;
    if (w !== undefined) n[k] = w;
  }
  return n;
}
/* basis = letzter gemeinsamer Stand, lokal = dieses Gerät, server = Datenbank. Wurde beides geändert, gilt dieses Gerät. */
function misch3(basis, lokal, server) {
  const n = {};
  for (const k of new Set([...Object.keys(server || {}), ...Object.keys(lokal || {})])) {
    const [b, l, s] = [basis?.[k], lokal?.[k], server?.[k]];
    const w = gleich(b, l) ? s : gleich(b, s) || gleich(l, s) ? l : Array.isArray(l) && Array.isArray(s) ? mischListe(b, l, s, MIT_ID.includes(k)) : objekt(l) && objekt(s) ? mischObjekt(b, l, s, TIEFE[k] || 1) : l;
    if (w !== undefined) n[k] = w;
  }
  return klon(n);
}

/* ------------------------------------------------------------------ Verbindung */
const OHNE_NETZ = /fetch|network|load failed|timed? ?out|abort/i;
const amPc = ["localhost", "127.0.0.1"].includes(location.hostname) && !new URLSearchParams(location.search).has("login");
const lies = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const merk = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* Speicher gesperrt: dann eben ohne */ } };
const sitzung = () => lies(SITZUNG);
let app, sb = null, kanal = null, live = false, drin = false, geht = false, laeuft = false, nochmal = false, uhr, lade = null;
let zustand = { art: "wartet", wann: null };
const melde = (art, wann = zustand.wann) => { zustand = { art, wann }; app?.zustand(art); };
const teil = S => { const t = klon(S); NUR_HIER.forEach(k => delete t[k]); return t; };
const offen = () => !gleich(teil(app.lies()), lies(ABGLEICH)?.basis);

function verbinde() {
  if (sb) return Promise.resolve(sb);
  return lade ||= new Promise((gut, schlecht) => {
    const s = document.createElement("script"); [s.src, s.integrity] = BIBLIOTHEK; s.crossOrigin = "anonymous"; s.onload = gut;
    s.onerror = () => { s.remove(); lade = null; schlecht(new TypeError("Failed to fetch")); }; document.head.append(s);
  }).then(() => {
    sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY, { auth: { storageKey: SITZUNG, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }, global: { fetch: (u, o) => fetch(u, { ...o, signal: o?.signal || AbortSignal.timeout?.(15000) }) } });
    sb.auth.onAuthStateChange(was => { if (was === "SIGNED_OUT" && drin && !geht) { drin = false; trenne(); app.raus("Bitte einmal neu anmelden."); } });
    return sb;
  });
}
function hoere() {
  if (kanal) return;
  kanal = sb.channel("foody").on("postgres_changes", { event: "*", schema: "public", table: "foody" }, p => { if (p.new?.version !== lies(ABGLEICH)?.version) geaendert(200); }).subscribe(s => { live = s === "SUBSCRIBED"; if (live) geaendert(100); });      // nach einem Abriss nachholen, was inzwischen kam
}
function trenne() { clearTimeout(uhr); if (kanal) sb.removeChannel(kanal); kanal = null; live = false; }

/* ------------------------------------------------------------------ Abgleich */
async function runde() {
  const { data, error } = await sb.from("foody").select("daten,version").eq("id", 1).maybeSingle(); if (error) throw error;
  const alt = lies(ABGLEICH), lokal = teil(app.lies());
  if (!data) {
    const { error: e } = await sb.from("foody").insert({ id: 1, daten: lokal, version: 1 });
    if (e) { if (e.code === "23505") return false; throw e; }
    merk(ABGLEICH, { basis: lokal, version: 1 }); return !offen();
  }
  const basis = alt?.basis || teil(app.start()), server = data.daten;
  if (!alt && lokal.beispiel) lokal.vorrat = klon(basis.vorrat);          // neues Gerät: Der Beispielvorrat ist keine eigene Eingabe
  const misch = v => alt ? misch3(basis, v, server) : misch3(basis, server, v);   // beim ersten Mal geht der gemeinsame Stand vor
  const neu = misch(lokal);
  if (!gleich(neu, teil(app.lies()))) app.setze(neu, misch);
  merk(ABGLEICH, { basis: server, version: data.version });
  if (gleich(neu, server)) return true;
  const { data: z, error: e } = await sb.from("foody").update({ daten: neu, version: data.version + 1, updated_at: new Date().toISOString() }).eq("id", 1).eq("version", data.version).select("version"); if (e) throw e;
  if (!z.length) return false;                                            // das andere Handy war schneller: noch eine Runde
  merk(ABGLEICH, { basis: neu, version: data.version + 1 }); return !offen();
}
async function abgleich() {
  if (!drin) return; if (laeuft) { nochmal = true; return; }
  laeuft = true; clearTimeout(uhr);
  try {
    await verbinde(); const { data: { session } } = await sb.auth.getSession();
    if (!session) { if (sitzung()) throw new TypeError("Failed to fetch"); drin = false; trenne(); app.raus("Bitte einmal neu anmelden."); return; }
    let fertig = false; for (let i = 0; i < 6 && !fertig; i++) fertig = await runde();
    if (drin) hoere();
    fertig ? melde("gut", Date.now()) : geaendert(1500);
  } catch (e) {
    console.warn("Abgleich:", e?.message || e);
    melde(["PGRST205", "42P01"].includes(e?.code) ? "fehlt" : !navigator.onLine || OHNE_NETZ.test(e?.message || "") ? "netz" : "fehler");
  } finally { laeuft = false; if (nochmal) { nochmal = false; geaendert(300); } }
}
function geaendert(ms = 700) { if (!drin) return; clearTimeout(uhr); uhr = setTimeout(abgleich, ms); }

async function cashboard(tun) {
  const netz = "Keine Verbindung zum Cashboard. Bitte das Internet prüfen und noch einmal versuchen.";
  try {
    await verbinde(); const { data, error } = await tun(sb); if (!error) return { data };
    console.warn("Cashboard:", error.message); return { fehler: OHNE_NETZ.test(error.message || "") ? netz : "Das Cashboard hat die Buchung nicht angenommen. Bitte noch einmal versuchen." };
  } catch (e) { return { fehler: netz }; }
}
window.FOODY_KONTO = {
  misch3, gleich,
  aktiv: !!CFG.SUPABASE_URL && !amPc,
  gemerkt: () => !!sitzung(),
  mail: () => sitzung()?.user?.email || "",
  stand: () => zustand,
  geaendert: () => geaendert(),
  /* app: lies, start, setze, raus, zustand */
  /* Cashboard: Töpfe lesen, Ausgabe eintragen. Dieselbe Kennung noch einmal gesendet ergibt keine zweite Buchung. */
  toepfe: () => cashboard(sb => sb.from("pots").select("id,name,bank").order("sort")),
  buche: z => cashboard(sb => sb.from("transactions").upsert({ ...z, type: "out" })),
  storniere: id => cashboard(sb => sb.from("transactions").delete().eq("id", id)),
  start(a) {
    app = a; drin = !!sitzung(); if (drin) setTimeout(abgleich, 400);
    addEventListener("online", () => geaendert(200));
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") geaendert(100); else if (drin && offen()) abgleich(); });
    setInterval(() => { if (drin && !live && document.visibilityState === "visible") abgleich(); }, 12000);
  },
  async anmelden(email, password) {
    try { await verbinde(); } catch (e) { return "Keine Verbindung. Bitte das Internet prüfen und noch einmal versuchen."; }
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) return /invalid login|invalid_cred/i.test(error.message + error.code) ? "E-Mail oder Passwort stimmt nicht." : error.status === 429 ? "Zu viele Versuche. Bitte kurz warten." : OHNE_NETZ.test(error.message) ? "Keine Verbindung. Bitte das Internet prüfen und noch einmal versuchen." : "Die Anmeldung hat nicht geklappt: " + error.message;
    drin = true; await Promise.race([abgleich(), new Promise(r => setTimeout(r, 6000))]); return "";
  },
  /* Liefert false, wenn noch etwas nicht gesichert ist. Mit trotzdem = true wird es verworfen. */
  async abmelden(trotzdem) {
    if (!trotzdem) { await abgleich(); if (offen()) return false; }
    geht = true; drin = false; trenne();
    try { if (sb) await sb.auth.signOut({ scope: "local" }); } catch (e) { /* ohne Netz reicht das Vergessen auf dem Gerät */ }
    merk(SITZUNG, null); merk(ABGLEICH, null); geht = false; zustand = { art: "wartet", wann: null }; return true;
  }
};
})();
