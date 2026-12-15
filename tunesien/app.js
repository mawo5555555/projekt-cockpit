/* Tunesien-Planer – App-Logik */
"use strict";
const VERSION = "1.1.0";
const I = window.INHALT;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- Speicher: localStorage + Spiegel in IndexedDB ---------- */
const SCHLUESSEL = ["einst", "erl", "pack", "eigen", "kfilter", "osm", "log", "ver", "orte", "fav", "notiz", "falsch", "sicher_zeit", "planfilter"];
function idb() { return new Promise((ok, nein) => { const r = indexedDB.open("tp-daten", 1); r.onupgradeneeded = () => r.result.createObjectStore("k"); r.onsuccess = () => ok(r.result); r.onerror = () => nein(r.error); }); }
let IDB = null;
function spiegel(k, v) { if (!IDB) return; try { IDB.transaction("k", "readwrite").objectStore("k").put(v, k); } catch (e) {} }
const lade = (k, d) => { try { const v = localStorage.getItem("tp_" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const speichere = (k, v) => { const s = JSON.stringify(v); try { localStorage.setItem("tp_" + k, s); } catch (e) {} spiegel("tp_" + k, s); };
async function speicherStart() {
  try {
    IDB = await idb();
    const alle = await new Promise(ok => { const out = {}; const c = IDB.transaction("k").objectStore("k").openCursor(); c.onsuccess = () => { const x = c.result; if (x) { out[x.key] = x.value; x.continue(); } else ok(out); }; c.onerror = () => ok(out); });
    const lsLeer = !localStorage.getItem("tp_einst") && !localStorage.getItem("tp_erl") && !localStorage.getItem("tp_pack");
    if (lsLeer && Object.keys(alle).length) { Object.entries(alle).forEach(([k, v]) => { try { localStorage.setItem(k, v); } catch (e) {} }); console.log("aus IndexedDB wiederhergestellt"); }
    else SCHLUESSEL.forEach(k => { const v = localStorage.getItem("tp_" + k); if (v != null) spiegel("tp_" + k, v); });
  } catch (e) { console.log("IndexedDB nicht verfügbar", e); }
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
}

const STANDARD = { hin: "2027-07-05T18:00", rueck: "2027-07-29T20:00", dauer: 24, schiff: "La Suprema", buchHin: "", buchRueck: "", kabine: "", notiz: "", schutzbrief: "", kurs: 3.34 };
let E, ERL, PACK, EIGEN, KF, OSM, ORTE_EIGEN, FAV, NOTIZ, FALSCH;
function ladeAlles() {
  E = Object.assign({}, STANDARD, lade("einst", {}));
  ERL = lade("erl", {}); PACK = lade("pack", {}); EIGEN = lade("eigen", []);
  KF = lade("kfilter", null); OSM = lade("osm", true);
  ORTE_EIGEN = lade("orte", []); FAV = lade("fav", {}); NOTIZ = lade("notiz", {}); FALSCH = lade("falsch", {});
}

function log(m) {
  const l = lade("log", []); l.unshift(new Date().toLocaleString("de-DE") + "  " + m); speichere("log", l.slice(0, 200));
  const el = $("#log"); if (el) el.textContent = lade("log", []).join("\n");
}
function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("an"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("an"), 2400); }
const vib = n => { if (navigator.vibrate) navigator.vibrate(n); };

/* ---------- Zeit & Zeitzonen ---------- */
const TAG = 864e5;
const TZ_HIN = "Europe/Rome", TZ_TN = "Africa/Tunis";
function tzOffset(ms, tz) {
  const p = {}; new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(new Date(ms)).forEach(x => p[x.type] = x.value);
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - ms;
}
function wandzeit(str, tz) { // "YYYY-MM-DDTHH:MM" als Ortszeit in tz -> Date
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(str || ""); if (!m) return new Date(NaN);
  const g = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]); let t = g - tzOffset(g, tz); t = g - tzOffset(t, tz); return new Date(t);
}
const hinD = () => wandzeit(E.hin, TZ_HIN);
const rueckD = () => wandzeit(E.rueck, TZ_TN);
const dauerMs = () => (Number(E.dauer) || 24) * 36e5;
const kalTag = (str, plus = 0) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(str); const d = new Date(+m[1], +m[2] - 1, +m[3]); d.setDate(d.getDate() + plus); return d; };
const d0 = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const tageBis = d => Math.round((d0(d) - d0(new Date())) / TAG);
const fDat = d => d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" });
const fZeitTz = (d, tz) => d.toLocaleString("de-DE", { timeZone: tz, weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
const fUhrTz = (d, tz) => d.toLocaleTimeString("de-DE", { timeZone: tz, hour: "2-digit", minute: "2-digit" });
function faellig(a) { return a.rueck ? kalTag(E.rueck) : kalTag(E.hin, a.t); }
function phase(now = new Date()) {
  const h = hinD(), r = rueckD();
  if (now < new Date(h.getTime() - 3 * TAG)) return { n: "Vorbereitung", k: "vor" };
  if (now < h) return { n: "Anreise nach Genua", k: "anreise" };
  if (now < new Date(h.getTime() + dauerMs())) return { n: "Auf der Fähre", k: "faehre" };
  if (now < r) return { n: "In Tunesien", k: "tn" };
  if (now < new Date(r.getTime() + dauerMs())) return { n: "Rückfähre", k: "rueckfaehre" };
  return { n: "Wieder zu Hause", k: "zurueck" };
}

/* ---------- Symbole ---------- */
const SVG = {
  haken: '<svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="3.2"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  pfeil: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6"/></svg>',
  kal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  claude: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/></svg>',
  ort: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/></svg>',
  stern: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/></svg>',
  schiff: '<path d="M3 15l2 5h14l2-5H3z"/><path d="M6 15V9h12v6M9 9V5h6v4"/>',
  pass: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M9 17h6"/>',
  strasse: '<path d="M8 3L4 21M16 3l4 18M12 4v3M12 10v4M12 17v3"/>',
  kompass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  geld: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v6M18 9v6"/>',
  notfall: '<path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17v.5"/>',
  kalender: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  sprache: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'
};
const ico = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">${SVG[n] || ""}</svg>`;
const qb = q => `<span class="q q${q}">${q === 2 ? "2 Quellen" : q === 1 ? "1 Quelle" : "unbestätigt"}</span>`;
const quelleLink = u => u ? `<a href="${esc(u)}" target="_blank" rel="noopener">Quelle: ${esc(u.replace(/^https?:\/\/(www\.)?/, "").split("/")[0])}</a>` : "";
const claudeUrl = t => "https://claude.ai/new?q=" + encodeURIComponent(t);
const telLinks = html => html.replace(/(\+216[\d ]{8,12}\d|\+39[\d ]{8,12}\d|\b(?:190|193|197|198)\b)/g, m => `<a href="tel:${m.replace(/\s/g, "")}">${m}</a>`);

/* ---------- Navigation ---------- */
let aktiv = "start";
function zeige(s) {
  aktiv = s;
  $$(".seite").forEach(x => x.classList.toggle("an", x.id === "s-" + s));
  $$("#leiste button").forEach(b => b.classList.toggle("an", b.dataset.s === s));
  if (s === "karte") karteStart();
  if (s === "start") baueStart();
  if (s === "faehre") baueFaehre();
  schliesseSheet();
  try { history.replaceState(null, "", "#" + s); } catch (e) {}
}
$$("#leiste button").forEach(b => b.onclick = () => zeige(b.dataset.s));

/* ---------- Packliste: stabile Schlüssel ---------- */
const packKey = (kat, t) => "p:" + kat + "|" + t;
function packMigration() {
  let n = 0;
  Object.keys(PACK).forEach(k => { const m = /^(\d+):(\d+)$/.exec(k); if (!m) return; const kat = I.packen[+m[1]]; const t = kat && kat.d[+m[2]]; if (t && PACK[k]) { PACK[packKey(kat.kat, t)] = true; n++; } delete PACK[k]; });
  Object.keys(PACK).forEach(k => { if (k.startsWith("e:")) { const e = EIGEN.find(x => "e:" + x.id === k); if (e) { PACK[packKey(e.kat, e.t)] = true; n++; } delete PACK[k]; } });
  if (n) { speichere("pack", PACK); log("Packliste auf neue Schlüssel umgestellt (" + n + ")"); }
}
function packAlle() { const l = []; I.packen.forEach(k => { if (k.warn) return; k.d.forEach(t => l.push(packKey(k.kat, t))); EIGEN.filter(e => e.kat === k.kat).forEach(e => l.push(packKey(e.kat, e.t))); }); return l; }

/* ---------- Start ---------- */
function offeneAufgaben() { return I.aufgaben.filter(a => !ERL[a.id]).sort((a, b) => faellig(a) - faellig(b)); }
let naheHtml = "";
function baueStart() {
  const now = new Date(), ph = phase(now), h = hinD();
  const tage = tageBis(kalTag(E.hin));
  const offen = offeneAufgaben(), aErl = I.aufgaben.length - offen.length;
  const pa = packAlle(), packErl = pa.filter(k => PACK[k]).length;
  let gross, zeile;
  if (ph.k === "vor" || ph.k === "anreise") { gross = `${tage}<small> ${tage === 1 ? "Tag" : "Tage"}</small>`; zeile = `bis zur Fähre am ${fZeitTz(h, TZ_HIN)} (Ortszeit Genua) · ${esc(E.schiff)}`; }
  else if (ph.k === "faehre" || ph.k === "rueckfaehre") { const ab = ph.k === "faehre" ? h : rueckD(); const p = Math.round((now - ab) / dauerMs() * 100); gross = `${p}<small> %</small>`; zeile = `der Überfahrt geschafft · Ankunft ca. ${fZeitTz(new Date(ab.getTime() + dauerMs()), ph.k === "faehre" ? TZ_TN : TZ_HIN)} Ortszeit`; }
  else if (ph.k === "tn") { const rt = tageBis(kalTag(E.rueck)); gross = `${rt}<small> Tage</small>`; zeile = `bis zur Rückfähre am ${fZeitTz(rueckD(), TZ_TN)} (Ortszeit Tunis)`; }
  else { gross = "🏁"; zeile = "Reise vorbei. Ab ins Reisetagebuch."; }
  const bootX = ph.k === "faehre" ? Math.min(1, (now - h) / dauerMs()) : ph.k === "vor" || ph.k === "anreise" ? 0 : 1;
  const hinweise = [];
  if (ph.k === "tn" && now.getDay() === 4) hinweise.push("Morgen ist Freitag: Getränke heute kaufen (Freitags-Regel unbestätigt).");
  (I.feiertage || []).forEach(([d, n]) => { const fd = kalTag(d); const t = tageBis(fd); if (t >= 0 && t <= 5 && fd >= kalTag(E.hin) && fd <= kalTag(E.rueck)) hinweise.push(`${t === 0 ? "Heute" : "In " + t + " Tagen"}: ${n}. Ämter und manche Läden zu.`); });
  const sz = lade("sicher_zeit", null);
  $("#start").innerHTML = `
  <div id="held"><span class="phase">${ph.n}</span>
   <div class="gross">${gross}</div><div class="zeile1">${zeile}</div>
   <div class="balken"><i style="width:${Math.round(aErl / I.aufgaben.length * 100)}%"></i></div>
   <svg class="meer" viewBox="0 0 360 84" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="wg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4fb3ff" stop-opacity=".5"/><stop offset="1" stop-color="#4fb3ff" stop-opacity="0"/></linearGradient></defs>
    <circle cx="318" cy="26" r="13" fill="#ff7a2f"/><circle cx="318" cy="26" r="22" fill="#ff7a2f" opacity=".14"/>
    <g transform="translate(${Math.round(20 + 240 * bootX)},0)"><g class="boot"><path d="M0 46h52l-7 10H7z" fill="#e9edf2"/><rect x="10" y="36" width="30" height="10" rx="2" fill="#cfd6df"/><rect x="18" y="29" width="13" height="7" rx="1" fill="#ff7a2f"/><g fill="#4fb3ff"><circle cx="15" cy="41" r="1.4"/><circle cx="21" cy="41" r="1.4"/><circle cx="27" cy="41" r="1.4"/><circle cx="33" cy="41" r="1.4"/></g></g></g>
    <g class="welle"><path d="M0 56q15-6 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 V84H0z" fill="url(#wg)"/></g>
    <g class="welle2"><path d="M-60 64q15-6 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 30 0 V84h-480z" fill="#4fb3ff" opacity=".2"/></g></svg>
  </div>
  <div class="kacheln">
   <button class="kachel glas" onclick="zeige('plan')"><b>${aErl}/${I.aufgaben.length}</b><span>Aufgaben</span></button>
   <button class="kachel glas" style="animation-delay:.05s" onclick="planTab='pack';bauePlan();zeige('plan')"><b>${packErl}/${pa.length}</b><span>gepackt</span></button>
   <button class="kachel glas" style="animation-delay:.1s" onclick="zeige('karte')"><b>${ORTE.length + ORTE_EIGEN.length}</b><span>Orte offline</span></button>
  </div>
  ${hinweise.map(t => `<div class="blk glas" style="border-color:#ffc54255"><b class="gelb">Hinweis</b><div class="sub">${esc(t)}</div></div>`).join("")}
  <h3>Als Nächstes</h3><div id="naechste">${offen.slice(0, 4).map(aufgabeHtml).join("") || `<div class="blk glas"><b class="gruen">Alles erledigt.</b></div>`}</div>
  <div class="reihe" style="margin:4px 0 6px"><button class="knopf" onclick="zeige('plan')">Ganze Checkliste ${SVG.pfeil}</button></div>
  <h3>In der Nähe</h3>
  <div class="blk glas" id="nahe">${naheHtml || `<div class="sub">Zeigt per GPS (geht auch offline) die nächste Tankstelle, den nächsten Supermarkt, Stellplatz, Wasser und Klinik, und warnt in Warnzonen.</div><div class="reihe"><button class="knopf haupt" id="nahe-los">${SVG.ort} Wo bin ich?</button></div>`}</div>
  <h3>Notfall</h3>
  <div class="blk glas notfall">
   <div class="nfg"><a href="tel:190" class="nf"><b>190</b><span>Rettung</span></a><a href="tel:197" class="nf"><b>197</b><span>Polizei</span></a><a href="tel:198" class="nf"><b>198</b><span>Feuerwehr</span></a><a href="tel:193" class="nf"><b>193</b><span>Garde Nat.*</span></a></div>
   <div class="zeit"><span>Botschaft Tunis</span><a href="tel:+21671143200">+216 71 143 200</a></div>
   <div class="zeit"><span>Botschaft Notfall</span><a href="tel:+21698305090">+216 98 305 090</a></div>
   <div class="zeit"><span>GNV</span><a href="tel:+390102094591">+39 010 2094591</a></div>
   <div class="zeit"><span>Schutzbrief</span>${E.schutzbrief ? `<a href="tel:${esc(E.schutzbrief.replace(/[^\d+]/g, ""))}">${esc(E.schutzbrief)}</a>` : `<span class="dim">unten bei Reise eintragen</span>`}</div>
   <div class="sub">* 193 nicht doppelt belegt.</div></div>
  <h3>Dinar-Rechner</h3>
  <div class="blk glas"><div class="reihe" style="margin-top:0;align-items:flex-end">
   <label class="feld">Dinar (TND)<input id="r-tnd" inputmode="decimal" placeholder="0"></label>
   <label class="feld">Euro<input id="r-eur" inputmode="decimal" placeholder="0"></label>
   <label class="feld" style="max-width:96px;min-width:80px">Kurs<input id="r-kurs" inputmode="decimal" value="${esc(E.kurs)}"></label></div>
   <div class="sub">1 € = ${esc(E.kurs)} TND (Stand 15.12.2026, Kurs änderbar). Diesel 2,21 TND/l = ${(2.21 / (+E.kurs || 3.34)).toFixed(2)} €.</div></div>
  <h3>Reise</h3>
  <div class="blk glas">
   <div class="reihe" style="margin-top:0">
    <label class="feld">Fähre Genua ab (Ortszeit)<input type="datetime-local" id="e-hin" value="${esc(E.hin)}"></label>
    <label class="feld">Rückfähre Tunis ab (Ortszeit)<input type="datetime-local" id="e-rueck" value="${esc(E.rueck)}"></label>
   </div>
   <div class="reihe"><label class="feld">Überfahrt (Stunden)<input id="e-dauer" inputmode="decimal" value="${esc(E.dauer)}"></label><label class="feld">Schutzbrief-Nummer<input id="e-sb" inputmode="tel" value="${esc(E.schutzbrief)}"></label></div>
   <div class="sub">Alle Fristen richten sich nach diesen Daten. Vorbelegt mit 2026-ähnlichen Terminen, nach der Buchung anpassen.</div>
   <div class="reihe"><button class="knopf haupt" id="ics">${SVG.kal} In den Kalender</button><button class="knopf" id="ics2">Kalender (Datei teilen)</button></div>
   <div class="sub">Legt alle offenen Aufgaben mit Erinnerung um 9 Uhr in den iPhone-Kalender, dazu Abfahrten mit Check-in-Erinnerung. Klappt der erste Knopf nicht, den zweiten nehmen und „In Kalender sichern“ wählen.</div>
  </div>
  <h3>Unterwegs fragen (mit Netz)</h3>
  <div class="blk glas"><div class="sub">Öffnet Claude mit fertiger Frage. Recherche-Stand der App: ${esc(I.stand)}.</div>
   <div class="reihe">${I.fragen.map(f => `<a class="chip" href="${claudeUrl(f.replace(/\{ort\}/g, "meinem Standort in Tunesien"))}" target="_blank" rel="noopener">${esc(f.replace(/\{ort\}/g, "…"))}</a>`).join("")}</div></div>
  <h3>App</h3>
  <div class="blk glas"><b>Version ${VERSION}</b><div class="sub">Läuft offline, sobald einmal mit Netz geöffnet. Deine Haken und Eingaben bleiben auf diesem iPhone, auch bei Updates (doppelt gespeichert). Tipp: Über „Teilen → Zum Home-Bildschirm“ nutzen, nicht nur in Safari, sonst löscht iOS nach Wochen ohne Besuch.<br><b>Letzte Sicherung:</b> ${sz ? new Date(sz).toLocaleString("de-DE") : "noch keine"}</div>
   <div class="reihe"><button class="knopf haupt" id="sicher">Sicherung speichern</button><label class="knopf">Sicherung laden<input type="file" id="laden" accept=".json,application/json" hidden></label></div>
   <details style="margin-top:12px"><summary class="dim" style="font-size:13px">Logbuch</summary><div id="log"></div></details></div>`;
  $("#log").textContent = lade("log", []).join("\n");
  const feldSpeichern = (id, k, f = v => v) => { const el = $(id); const s = () => { const v = f(el.value); if (v === E[k]) return; E[k] = v; speichere("einst", E); log(k + " geändert: " + v); }; el.addEventListener("blur", () => { s(); if (k !== "schutzbrief") baueStart(); }); el.addEventListener("change", s); };
  feldSpeichern("#e-hin", "hin", v => v || STANDARD.hin);
  feldSpeichern("#e-rueck", "rueck", v => v || STANDARD.rueck);
  feldSpeichern("#e-dauer", "dauer", v => Math.max(8, Math.min(40, parseFloat(String(v).replace(",", ".")) || 24)));
  feldSpeichern("#e-sb", "schutzbrief");
  const rk = () => parseFloat(String($("#r-kurs").value).replace(",", ".")) || 3.34;
  $("#r-tnd").oninput = () => { const v = parseFloat($("#r-tnd").value.replace(",", ".")); $("#r-eur").value = isNaN(v) ? "" : (v / rk()).toFixed(2); };
  $("#r-eur").oninput = () => { const v = parseFloat($("#r-eur").value.replace(",", ".")); $("#r-tnd").value = isNaN(v) ? "" : (v * rk()).toFixed(2); };
  $("#r-kurs").onchange = () => { E.kurs = rk(); speichere("einst", E); };
  if (new Date(E.rueck) <= new Date(E.hin)) toast("Rückfahrt liegt vor der Hinfahrt?");
  $("#ics").onclick = () => kalender(false);
  $("#ics2").onclick = () => kalender(true);
  $("#sicher").onclick = sicherung;
  $("#laden").onchange = sicherungLaden;
  bindeNahe();
  bindeAufgaben($("#start"));
}

/* ---------- Aufgaben ---------- */
function aufgabeHtml(a) {
  const f = faellig(a), t = tageBis(f), erl = !!ERL[a.id];
  const cls = erl ? "ok" : t < 0 ? "ueber" : t <= 14 ? "bald" : "";
  const wann = erl ? "erledigt" : t < 0 ? `${-t} ${t === -1 ? "Tag" : "Tage"} überfällig` : t === 0 ? "heute" : t === 1 ? "morgen" : `in ${t} Tagen`;
  return `<div class="aufg glas${erl ? " erl" : ""}" data-id="${a.id}">
   <button class="haken${erl ? " an" : ""}" aria-label="erledigt">${SVG.haken}</button>
   <div class="am"><div class="kat">${esc(a.kat)}</div><div class="at">${esc(a.titel)}</div>
    <div class="ad"><span class="faellig ${cls}">${wann}</span><span>${fDat(f)}</span>${qb(a.q)}</div>
    <div class="atext">${telLinks(esc(a.text))}${a.quelle ? "<br>" + quelleLink(a.quelle) : ""}</div></div></div>`;
}
function bindeAufgaben(root) {
  $$(".aufg", root).forEach(el => {
    const id = el.dataset.id;
    $(".haken", el).onclick = ev => {
      ev.stopPropagation(); ERL[id] = !ERL[id]; if (!ERL[id]) delete ERL[id]; speichere("erl", ERL);
      log((ERL[id] ? "Erledigt: " : "Wieder offen: ") + id); vib(15);
      const a = I.aufgaben.find(x => x.id === id); const offen = el.classList.contains("offen");
      const neu = document.createElement("div"); neu.innerHTML = aufgabeHtml(a); const n = neu.firstElementChild; if (offen) n.classList.add("offen");
      el.replaceWith(n); bindeAufgaben(n.parentElement);
      const k = $(".kachel b"); if (k) k.textContent = (I.aufgaben.length - offeneAufgaben().length) + "/" + I.aufgaben.length;
    };
    el.onclick = () => el.classList.toggle("offen");
  });
}

/* ---------- Plan ---------- */
let planTab = "check";
let PF = Object.assign({ nurOffen: false, kat: "" }, lade("planfilter", {}));
function bauePlan() {
  let html = `<h2>Plan</h2><div class="seg"><button data-p="check" class="${planTab === "check" ? "an" : ""}">Checkliste</button><button data-p="pack" class="${planTab === "pack" ? "an" : ""}">Packliste</button></div>`;
  if (planTab === "check") {
    const kats = [...new Set(I.aufgaben.map(a => a.kat))];
    html += `<div class="chips"><button class="chip${PF.nurOffen ? " an" : ""}" data-f="offen">Nur offene</button><button class="chip${!PF.kat ? " an" : ""}" data-k="">Alle</button>${kats.map(k => `<button class="chip${PF.kat === k ? " an" : ""}" data-k="${esc(k)}">${esc(k)}</button>`).join("")}</div>`;
    const liste = I.aufgaben.filter(a => (!PF.nurOffen || !ERL[a.id]) && (!PF.kat || a.kat === PF.kat)).sort((a, b) => faellig(a) - faellig(b));
    let monat = "";
    liste.forEach(a => { const m = faellig(a).toLocaleDateString("de-DE", { month: "long", year: "numeric" }); if (m !== monat) { html += `<h3>${m}</h3>`; monat = m; } html += aufgabeHtml(a); });
    if (!liste.length) html += `<div class="blk glas"><b class="gruen">Nichts offen in dieser Auswahl.</b></div>`;
    html += `<div class="sub" style="margin:10px 4px">Tippe eine Aufgabe an für Details und Quelle. Fristen hängen an den Reisedaten (Start → Reise).</div>`;
  } else {
    I.packen.forEach(k => {
      const alle = k.d.map(t => ({ key: packKey(k.kat, t), t })).concat(EIGEN.filter(e => e.kat === k.kat).map(e => ({ key: packKey(e.kat, e.t), t: e.t, eigen: e.id })));
      const n = alle.filter(x => PACK[x.key]).length;
      html += `<h3>${esc(k.kat)} ${k.warn ? "" : `<span class="dim" style="letter-spacing:0">· ${n}/${alle.length}</span>`}</h3><div class="blk glas${k.warn ? " warnblk" : ""}" style="padding:4px 14px">`;
      html += alle.map(x => k.warn ? `<div class="pack"><span class="rot" style="font-weight:700">✕</span><span>${esc(x.t)}</span></div>` :
        `<div class="pack${PACK[x.key] ? " erl" : ""}" data-k="${esc(x.key)}"><button class="haken${PACK[x.key] ? " an" : ""}">${SVG.haken}</button><span>${esc(x.t)}</span>${x.eigen ? `<button class="weg" data-weg="${x.eigen}" aria-label="entfernen">×</button>` : ""}</div>`).join("");
      if (!k.warn) html += `<div class="pack neu"><input data-neu="${esc(k.kat)}" placeholder="eigenes hinzufügen" enterkeyhint="done"><button class="knopf klein" data-plus="${esc(k.kat)}">＋</button></div>`;
      html += `</div>`;
    });
    html += `<div class="reihe"><button class="knopf" id="pack-reset">Alle Haken zurücksetzen</button></div>`;
  }
  $("#plan").innerHTML = html;
  $$("#plan .seg button").forEach(b => b.onclick = () => { planTab = b.dataset.p; bauePlan(); });
  $$("#plan .chips .chip").forEach(b => b.onclick = () => { if (b.dataset.f) PF.nurOffen = !PF.nurOffen; else PF.kat = b.dataset.k; speichere("planfilter", PF); bauePlan(); });
  bindeAufgaben($("#plan"));
  $$("#plan .pack[data-k]").forEach(el => el.onclick = ev => {
    if (ev.target.closest(".weg")) return;
    const k = el.dataset.k; PACK[k] = !PACK[k]; if (!PACK[k]) delete PACK[k]; speichere("pack", PACK);
    el.classList.toggle("erl", !!PACK[k]); $(".haken", el).classList.toggle("an", !!PACK[k]); vib(10);
  });
  $$("#plan [data-weg]").forEach(b => b.onclick = () => { const e = EIGEN.find(x => x.id === b.dataset.weg); if (e) delete PACK[packKey(e.kat, e.t)]; EIGEN = EIGEN.filter(x => x.id !== b.dataset.weg); speichere("eigen", EIGEN); speichere("pack", PACK); bauePlan(); });
  const neu = inp => { const t = inp.value.trim(); if (!t) return; EIGEN.push({ id: Date.now().toString(36), kat: inp.dataset.neu, t }); speichere("eigen", EIGEN); log("Packstück: " + t); bauePlan(); };
  $$("#plan [data-neu]").forEach(inp => { inp.onkeydown = e => { if (e.key === "Enter") neu(inp); }; inp.onchange = () => neu(inp); });
  $$("#plan [data-plus]").forEach(b => b.onclick = () => neu(b.previousElementSibling));
  const r = $("#pack-reset"); if (r) r.onclick = () => { if (confirm("Alle Pack-Haken entfernen?")) { packAlle().forEach(k => delete PACK[k]); speichere("pack", PACK); log("Packliste zurückgesetzt"); bauePlan(); } };
}

/* ---------- Fähre ---------- */
const ROUTE_FAEHRE = [[44.405, 8.905], [43.737, 9.236], [42.9, 9.78], [41.6, 9.8], [40.6, 9.95], [39.4, 9.95], [38.2, 9.9], [37.3, 10.15], [36.81, 10.299]];
function routePunkt(f) {
  const seg = []; let L_ = 0;
  for (let i = 1; i < ROUTE_FAEHRE.length; i++) { const d = km(ROUTE_FAEHRE[i - 1], ROUTE_FAEHRE[i]); seg.push(d); L_ += d; }
  let z = f * L_;
  for (let i = 0; i < seg.length; i++) { if (z <= seg[i]) { const a = ROUTE_FAEHRE[i], b = ROUTE_FAEHRE[i + 1], t = z / seg[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; } z -= seg[i]; }
  return ROUTE_FAEHRE[ROUTE_FAEHRE.length - 1];
}
const GARAGE = ["Gasflasche zu", "Fähr-Modus in Maggie an (Heizlüfter, Klima, Booster aus; Kühlung an)", "Fenster, Dachluken, Schubladen zu", "Handgepäck: Essen, Wasser, Pulli, Medikamente, Ladekabel, Papiere", "Schlüssel + Pässe + Buchung dabei", "Deck und Treppenhaus merken (Foto)", "Datenroaming am Handy aus (Bordnetz über Satellit, teuer)"];
function baueFaehre() {
  const now = new Date(), h = hinD(), r = rueckD();
  const rueckJetzt = now > new Date(h.getTime() + dauerMs());
  const ab = rueckJetzt ? r : h, an = new Date(ab.getTime() + dauerMs());
  const tzAb = rueckJetzt ? TZ_TN : TZ_HIN, tzAn = rueckJetzt ? TZ_HIN : TZ_TN;
  const f = Math.max(0, Math.min(1, (now - ab) / (an - ab)));
  const vonN = rueckJetzt ? "Tunis" : "Genua", nachN = rueckJetzt ? "Genua" : "Tunis";
  const ciAuf = new Date(ab.getTime() - (rueckJetzt ? 8 : 5) * 36e5), ciZu = new Date(ab.getTime() - (rueckJetzt ? 3 : 1) * 36e5);
  const status = now < ciAuf ? `Check-in-Fenster beginnt in ${dauer(ciAuf - now)}` : now < ciZu ? `<span class="gruen">Check-in offen</span>, schließt in ${dauer(ciZu - now)}` : now < ab ? `<span class="rot">Check-in geschlossen</span>, Abfahrt in ${dauer(ab - now)}` : now < an ? `Unterwegs, Ankunft in ca. ${dauer(an - now)}` : "Angekommen";
  const W = I.wissen.find(w => w.id === "faehre");
  const suprema = /suprema/i.test(E.schiff);
  $("#faehre").innerHTML = `<h2>Fähre ${vonN} → ${nachN}</h2>
  <div class="blk glas"><div class="t">${esc(E.schiff)} · ${fZeitTz(ab, tzAb)}</div><div class="sub">${status}</div>
   <div class="reise"><div class="linie"></div><div class="fort" style="width:calc((100% - 16px) * ${f})"></div>
    <svg class="schiff" style="left:calc(8px + (100% - 16px) * ${f})" viewBox="0 0 40 30"><path d="M4 18h32l-5 8H9z" fill="#e9edf2"/><rect x="11" y="10" width="18" height="8" rx="1.5" fill="#cfd6df"/><rect x="16" y="4" width="8" height="6" rx="1" fill="#ff7a2f"/></svg>
    <div class="hafen" style="left:0"><b>${vonN}</b>${fUhrTz(ab, tzAb)}</div>
    <div class="hafen" style="right:0;text-align:right"><b>${nachN}</b>ca. ${fUhrTz(an, tzAn)}</div></div>
   <div class="zeit"><span>Ankommen ab (empfohlen)</span><span>${fZeitTz(ciAuf, tzAb)}</span></div>
   <div class="zeit"><span>Check-in schließt</span><span>${fZeitTz(ciZu, tzAb)}</span></div>
   <div class="zeit"><span>Ankunft (Plan, ${esc(E.dauer)} h)</span><span>${fZeitTz(an, tzAn)}</span></div>
   <div class="sub">Alle Zeiten Ortszeit (Genua UTC+2, Tunis UTC+1). Es gelten die Zeiten auf dem Ticket.</div>
   <div class="reihe"><a class="knopf haupt" href="${suprema ? "https://www.vesselfinder.com/vessels/details/9214288" : "https://www.vesselfinder.com/vessels?name=" + encodeURIComponent(E.schiff)}" target="_blank" rel="noopener">Live-Position ${esc(E.schiff)}</a>${suprema ? '<a class="knopf" href="https://www.marinetraffic.com/en/ais/details/ships/mmsi:247083700" target="_blank" rel="noopener">MarineTraffic</a>' : ""}<button class="knopf" id="f-karte">Auf der Karte</button></div>
   <div class="sub">Live-Position braucht Netz. Ohne Netz zeigt die Karte die geschätzte Position nach Fahrplan.</div></div>
  <h3>Meine Buchung</h3>
  <div class="blk glas"><div class="reihe" style="margin-top:0">
   <label class="feld">Buchungsnr. hin<input id="b-hin" value="${esc(E.buchHin)}" autocomplete="off"></label>
   <label class="feld">Buchungsnr. zurück<input id="b-rueck" value="${esc(E.buchRueck)}" autocomplete="off"></label></div>
   <div class="reihe"><label class="feld">Kabine / Sessel<input id="b-kab" value="${esc(E.kabine)}"></label><label class="feld">Schiff<input id="b-schiff" value="${esc(E.schiff)}"></label></div>
   <div class="reihe"><label class="feld" style="min-width:100%">Notizen<textarea id="b-notiz" rows="3">${esc(E.notiz)}</textarea></label></div></div>
  <h3>Vor dem Aussteigen in der Garage</h3>
  <div class="blk glas" style="padding:4px 14px">${GARAGE.map(t => { const k = "g:" + t; return `<div class="pack${PACK[k] ? " erl" : ""}" data-fk="${esc(k)}"><button class="haken${PACK[k] ? " an" : ""}">${SVG.haken}</button><span>${esc(t)}</span></div>`; }).join("")}</div>
  ${W.abschnitte.map(a => `<h3>${esc(a.h)}</h3><div class="blk glas" style="padding:4px 14px">${a.p.map(p => `<div class="fakt"><div class="ft">${telLinks(esc(p[0]))}${p[2] ? "<br>" + quelleLink(p[2]) : ""}</div>${qb(p[1])}</div>`).join("")}</div>`).join("")}`;
  [["b-hin", "buchHin"], ["b-rueck", "buchRueck"], ["b-kab", "kabine"], ["b-schiff", "schiff"], ["b-notiz", "notiz"]].forEach(([id, k]) => $("#" + id).onchange = e => { E[k] = e.target.value; speichere("einst", E); log("Fähre: " + k + " geändert"); });
  $("#f-karte").onclick = () => { zeige("karte"); setTimeout(() => karte.setView(routePunkt(now > ab && now < an ? (rueckJetzt ? 1 - f : f) : 0.5), 6), 300); };
  $$("#faehre [data-fk]").forEach(el => el.onclick = () => { const k = el.dataset.fk; PACK[k] = !PACK[k]; if (!PACK[k]) delete PACK[k]; speichere("pack", PACK); el.classList.toggle("erl", !!PACK[k]); $(".haken", el).classList.toggle("an", !!PACK[k]); });
}
function dauer(ms) { const m = Math.round(ms / 6e4); if (m < 60) return m + " Min"; const h = Math.floor(m / 60); if (h < 48) return h + " h " + (m % 60) + " Min"; return Math.round(h / 24) + " Tagen"; }

/* ---------- Wissen ---------- */
function baueWissen() {
  $("#wissen").innerHTML = `<h2>Wissen</h2><input id="suche" type="search" placeholder="Suchen: Zoll, Diesel, Drohne, Maut …" autocomplete="off">
  <div class="sub" style="margin:-4px 4px 12px">${qb(2)} zwei Quellen · ${qb(1)} eine Quelle · ${qb(0)} nicht belegt. Stand ${esc(I.stand)}.</div><div id="wtreffer"></div>`;
  const inp = $("#suche"); let t = null;
  inp.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => wissenTreffer(inp.value), 180); });
  wissenTreffer("");
}
const offeneThemen = new Set();
function wissenTreffer(such) {
  const s = such.trim().toLowerCase();
  const mark = t => { if (!s) return telLinks(esc(t)); const i = t.toLowerCase().indexOf(s); if (i < 0) return telLinks(esc(t)); return esc(t.slice(0, i)) + "<mark>" + esc(t.slice(i, i + s.length)) + "</mark>" + esc(t.slice(i + s.length)); };
  let html = "";
  I.wissen.forEach((w, wi) => {
    const abs = w.abschnitte.map(a => ({ h: a.h, p: a.p.filter(p => !s || (p[0] + " " + a.h + " " + w.t).toLowerCase().includes(s)) })).filter(a => a.p.length);
    if (!abs.length) return;
    html += `<div class="thema glas${s || offeneThemen.has(w.id) ? " auf" : ""}" data-w="${w.id}" style="animation:ein .45s ${wi * .04}s backwards"><button>${ico(w.icon)}<span>${esc(w.t)}</span><span class="pf">${SVG.pfeil}</span></button><div class="tinhalt">` +
      abs.map(a => `<h4>${esc(a.h)}</h4>` + a.p.map(p => `<div class="fakt"><div class="ft">${mark(p[0])}${p[2] ? "<br>" + quelleLink(p[2]) : ""}</div>${qb(p[1])}</div>`).join("")).join("") +
      `<div class="reihe"><a class="chip" href="${claudeUrl("Tunesien-Reise im Sommer 2027 mit 7,5-t-Wohnmobil: Was ist aktuell neu zum Thema " + w.t + "? Bitte mit Quellen.")}" target="_blank" rel="noopener">${SVG.claude} Aktuell nachfragen</a></div></div></div>`;
  });
  if (s) {
    const auf = I.aufgaben.filter(a => (a.titel + " " + a.text).toLowerCase().includes(s));
    if (auf.length) html += `<h3>In der Checkliste</h3>` + auf.map(aufgabeHtml).join("");
  }
  if (!html) html = `<div class="blk glas"><div class="sub">Nichts gefunden.</div></div>`;
  $("#wtreffer").innerHTML = html;
  $$("#wtreffer .thema>button").forEach(b => b.onclick = () => { const el = b.parentElement; el.classList.toggle("auf"); el.classList.contains("auf") ? offeneThemen.add(el.dataset.w) : offeneThemen.delete(el.dataset.w); });
  bindeAufgaben($("#wtreffer"));
}

/* ---------- Geo ---------- */
function km(a, b) { const R = 6371, r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r; const x = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); }
function richtung(a, b) { const r = Math.PI / 180, y = Math.sin((b[1] - a[1]) * r) * Math.cos(b[0] * r), x = Math.cos(a[0] * r) * Math.sin(b[0] * r) - Math.sin(a[0] * r) * Math.cos(b[0] * r) * Math.cos((b[1] - a[1]) * r); const g = (Math.atan2(y, x) / r + 360) % 360; return ["N", "NO", "O", "SO", "S", "SW", "W", "NW"][Math.round(g / 45) % 8]; }
function inRing(p, ring) { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if ((yi > p[0]) !== (yj > p[0]) && p[1] < (xj - xi) * (p[0] - yi) / (yj - yi) + xi) c = !c; } return c; }
function inZone(p) {
  for (const z of ZONEN) { const polys = z.g.type === "Polygon" ? [z.g.coordinates] : z.g.type === "MultiPolygon" ? z.g.coordinates : []; for (const pl of polys) if (inRing(p, pl[0]) && !pl.slice(1).some(h => inRing(p, h))) return z.n; }
  return null;
}
const KAT = {
  eigen: { n: "Eure Plätze", f: "#ff7a2f", an: true, b: "★" }, platz: { n: "Stellplätze", f: "#3ddc84", an: true, b: "P" }, camping: { n: "Camping", f: "#7be0b0", an: true, b: "C" },
  einkauf: { n: "Einkauf", f: "#c58bff", an: true, b: "E" }, tank: { n: "Tanken", f: "#ffc542", an: true, b: "D" }, wasser: { n: "Wasser", f: "#4fb3ff", an: true, b: "W" },
  strand: { n: "Strände", f: "#e8c38a", an: false, b: "S" }, werkstatt: { n: "Werkstatt", f: "#9aa7b8", an: false, b: "R" }, klinik: { n: "Klinik", f: "#ff5a5a", an: false, b: "+" },
  sim: { n: "SIM", f: "#57d3e0", an: false, b: "M" }, notfall: { n: "Botschaft", f: "#ffffff", an: true, b: "!" }
};
const katVon = o => KAT[o[0]] ? o[0] : "platz";
function alleOrte() { return ORTE.concat(ORTE_EIGEN.map(e => ["eigen", e.n, e.lat, e.lon, e.notiz || "", "Selbst gespeichert " + new Date(e.zeit).toLocaleDateString("de-DE"), 2, e.boden || "", "", "", "", e.id])); }
const ortId = o => o[11] || (o[0] + ":" + o[2].toFixed(5) + "," + o[3].toFixed(5));

let ichPos = null, ichGenau = null;
function holePos() {
  const versuch = hoch => new Promise((ok, nein) => navigator.geolocation.getCurrentPosition(p => { ichPos = [p.coords.latitude, p.coords.longitude]; ichGenau = p.coords.accuracy; ok(ichPos); }, nein, { enableHighAccuracy: hoch, timeout: hoch ? 45000 : 30000, maximumAge: 120000 }));
  if (!navigator.geolocation) return Promise.reject({ code: 2 });
  return versuch(true).catch(e => e.code === 1 ? Promise.reject(e) : versuch(false));
}
const gpsFehler = e => e && e.code === 1 ? "Ortung abgelehnt. iPhone-Einstellungen → Datenschutz → Ortungsdienste → Safari erlauben." : e && e.code === 3 ? "Zeitüberschreitung. Unter freiem Himmel nochmal versuchen." : "Position nicht verfügbar.";
function naechste(p, kats, n = 1) { return alleOrte().filter(o => kats.includes(o[0]) && !FALSCH[ortId(o)]).map(o => ({ o, d: km(p, [o[2], o[3]]) })).sort((a, b) => a.d - b.d).slice(0, n); }
function bindeNahe() {
  const b = $("#nahe-los"); if (b) b.onclick = naheSuchen;
  const k = $("#nahe-karte"); if (k) k.onclick = () => { zeige("karte"); setTimeout(() => { karte.setView(ichPos, 11); zeigeIch(); }, 300); };
  $$("#nahe [data-o]").forEach(el => el.onclick = () => { const o = alleOrte().find(x => ortId(x) === el.dataset.o); if (o) ortSheet(o); });
}
async function naheSuchen() {
  const box = $("#nahe"); box.innerHTML = `<div class="sub">Suche GPS … (ohne Netz bis zu 45 s)</div>`;
  try {
    const p = await holePos(); log("Standort " + p.map(x => x.toFixed(3)).join(","));
    const z = inZone(p);
    const zeilen = [["tank", "Tankstelle"], ["einkauf", "Supermarkt"], [["platz", "camping", "eigen"], "Platz/Camping"], ["wasser", "Wasser"], ["klinik", "Klinik"]].map(([k, n]) => {
      const r = naechste(p, Array.isArray(k) ? k : [k])[0]; if (!r) return "";
      return `<div class="nz" data-o="${esc(ortId(r.o))}"><span>${n}</span><span><b>${r.d.toFixed(r.d < 10 ? 1 : 0)} km ${richtung(p, [r.o[2], r.o[3]])}</b> · ${esc(r.o[1])}</span></div>`;
    }).join("");
    naheHtml = (z ? `<div class="blk" style="background:#ff5a5a22;border-radius:12px;margin-bottom:8px"><b class="rot">Achtung: Warnzone</b><div class="sub">${esc(z)}</div></div>` : "") + zeilen +
      `<div class="sub">Stand ${new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} · Genauigkeit ${Math.round(ichGenau || 0)} m</div><div class="reihe"><button class="knopf" id="nahe-los">${SVG.ort} Neu suchen</button><button class="knopf" id="nahe-karte">Karte</button><a class="knopf" href="${claudeUrl("Ich bin mit einem 7,5-t-Wohnmobil bei " + p.map(x => x.toFixed(4)).join(", ") + " in Tunesien. Was ist in der Nähe wichtig (Stellplatz mit festem Boden, Diesel, Wasser, Einkauf)? Aktuelle Infos mit Quellen.")}" target="_blank" rel="noopener">${SVG.claude} Claude</a></div>`;
  } catch (e) {
    naheHtml = ""; box.innerHTML = `<div class="sub rot">${esc(gpsFehler(e))}</div><div class="reihe"><button class="knopf" id="nahe-los">Nochmal</button></div>`; log("GPS-Fehler: " + (e.code || e.message)); bindeNahe(); return;
  }
  box.innerHTML = naheHtml; bindeNahe();
}

/* ---------- Karte ---------- */
let karte = null, lagen = {}, osmLage = null, ichLage = null, faehreMarker = null, auswahlRing = null, punkte = [];
function radius(z, gross) { return gross ? (z < 7 ? 5 : z < 10 ? 7 : 9) : (z < 7 ? 3.5 : z < 9 ? 5 : z < 12 ? 6.5 : 8); }
function karteStart() {
  if (karte) { setTimeout(() => karte.invalidateSize(), 50); faehrePos(); return; }
  if (!KF) { KF = {}; Object.keys(KAT).forEach(k => KF[k] = KAT[k].an); }
  Object.keys(KAT).forEach(k => { if (!(k in KF)) KF[k] = KAT[k].an; });
  karte = L.map("karte", { preferCanvas: true, renderer: L.canvas({ padding: .5 }), zoomControl: false, minZoom: 4, maxZoom: 18, tap: false }).setView([35.4, 10.0], 6);
  karte.createPane("unten").style.zIndex = 350;
  L.geoJSON(LAENDER, { pane: "unten", interactive: false, style: f => ({ color: f.properties.iso === "TUN" ? "#e8c38a" : "#3a4a5c", weight: f.properties.iso === "TUN" ? 1.6 : 0.8, fillColor: f.properties.iso === "TUN" ? "#2c261b" : "#18212c", fillOpacity: 1 }) }).addTo(karte);
  osmLage = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, crossOrigin: true, attribution: "© OpenStreetMap" });
  if (OSM && navigator.onLine) osmLage.addTo(karte);
  $("#k-netz").classList.toggle("an", karte.hasLayer(osmLage));
  STRASSEN.forEach(s => L.polyline(s.c, { interactive: false, color: s.t === "Major Highway" ? "#ffb070" : "#8b8270", weight: s.t === "Major Highway" ? 2 : 1.2, opacity: .55 }).addTo(karte));
  ZONEN.forEach(z => L.geoJSON(z.g, { interactive: false, style: { color: "#ff5a5a", weight: 1.5, fillColor: "#ff5a5a", fillOpacity: .2, dashArray: "4 4" } }).addTo(karte));
  L.polyline(ROUTE_FAEHRE, { interactive: false, color: "#4fb3ff", weight: 2, dashArray: "6 6", opacity: .8 }).addTo(karte);
  L.polyline([[51.606, 12.184], [48.361, 10.081], [46.713, 9.445], [45.149, 8.991], [44.407, 8.909]], { interactive: false, color: "#ff7a2f", weight: 2, opacity: .7, dashArray: "2 6" }).addTo(karte);
  const stadtLage = L.layerGroup().addTo(karte);
  STAEDTE.forEach(s => L.marker([s[1], s[2]], { interactive: false, keyboard: false, icon: L.divIcon({ className: "stadt r" + Math.min(9, s[3]), html: `<span>${esc(s[0])}</span>`, iconSize: [0, 0] }) }).addTo(stadtLage));
  baueMarker();
  karte.on("zoomend", () => { const z = karte.getZoom(); punkte.forEach(m => m.setRadius(radius(z, m._gross))); $("#karte").dataset.z = z; });
  $("#karte").dataset.z = karte.getZoom();
  karte.on("click", e => kartenTipp(e.containerPoint, e.latlng));
  baueFilter();
  $("#k-netz").onclick = () => { OSM = !karte.hasLayer(osmLage); speichere("osm", OSM); OSM ? osmLage.addTo(karte) : karte.removeLayer(osmLage); $("#k-netz").classList.toggle("an", OSM); toast(OSM ? "Online-Karte an (angesehene Gebiete bleiben offline gespeichert)" : "Offline-Karte"); };
  $("#k-ganz").onclick = () => karte.setView([35.4, 10.0], 6);
  $("#k-ich").onclick = async () => { $("#k-ich").classList.add("warte"); try { const p = await holePos(); zeigeIch(); karte.setView(p, Math.max(karte.getZoom(), 11)); } catch (e) { toast(gpsFehler(e)); } $("#k-ich").classList.remove("warte"); };
  $("#k-liste").onclick = listeSheet;
  $("#k-mehr").onclick = mehrSheet;
  faehrePos();
  setTimeout(() => karte.invalidateSize(), 60);
}
function baueMarker() {
  Object.values(lagen).forEach(l => karte.removeLayer(l));
  lagen = {}; punkte = [];
  Object.keys(KAT).forEach(k => lagen[k] = L.layerGroup());
  const z = karte.getZoom();
  alleOrte().forEach(o => {
    const k = katVon(o), gross = k === "eigen" || k === "platz" || k === "notfall" || FAV[ortId(o)];
    const falsch = FALSCH[ortId(o)];
    const m = L.circleMarker([o[2], o[3]], { interactive: false, radius: radius(z, gross), color: FAV[ortId(o)] ? "#fff" : k === "eigen" ? "#fff" : "#000a", weight: gross ? 2 : 1, fillColor: falsch ? "#555" : KAT[k].f, fillOpacity: falsch ? .5 : .95 });
    m._gross = gross; m._o = o; punkte.push(m); m.addTo(lagen[k]);
  });
  Object.keys(KAT).forEach(k => { if (KF[k]) lagen[k].addTo(karte); });
}
function baueFilter() {
  const n = k => alleOrte().filter(o => katVon(o) === k).length;
  $("#kfilter").innerHTML = Object.keys(KAT).map(k => `<button class="chip${KF[k] ? " an" : ""}" data-k="${k}"><i style="background:${KAT[k].f}"></i>${KAT[k].n} <span class="anz">${n(k)}</span></button>`).join("");
  $$("#kfilter .chip").forEach(b => b.onclick = () => { const k = b.dataset.k; KF[k] = !KF[k]; speichere("kfilter", KF); b.classList.toggle("an", KF[k]); KF[k] ? lagen[k].addTo(karte) : karte.removeLayer(lagen[k]); vib(8); });
}
function kartenTipp(P) {
  const tr = [];
  punkte.forEach(m => { const o = m._o; if (!KF[katVon(o)]) return; const d = karte.latLngToContainerPoint([o[2], o[3]]).distanceTo(P); if (d < 26) tr.push({ o, d }); });
  tr.sort((a, b) => a.d - b.d);
  if (!tr.length) { schliesseSheet(); return; }
  if (tr.length === 1 || tr[0].d < 7) ortSheet(tr[0].o); else auswahlSheet(tr.slice(0, 10).map(t => t.o));
}
function markiere(o) { if (auswahlRing) auswahlRing.remove(); if (!karte) return; auswahlRing = L.circleMarker([o[2], o[3]], { interactive: false, radius: 16, color: "#fff", weight: 3, fill: false, className: "ring" }).addTo(karte); }
function zeigeIch() {
  if (!karte || !ichPos) return;
  if (ichLage) ichLage.remove();
  ichLage = L.layerGroup([L.circle(ichPos, { interactive: false, radius: Math.min(ichGenau || 50, 2000), color: "#4fb3ff", weight: 1, fillOpacity: .12 }), L.circle(ichPos, { interactive: false, radius: 25000, color: "#4fb3ff", weight: 1, dashArray: "3 6", fill: false }), L.marker(ichPos, { interactive: false, icon: L.divIcon({ className: "", html: '<div class="ich"></div>', iconSize: [18, 18] }) })]).addTo(karte);
  const r = naechste(ichPos, ["tank"])[0], s = naechste(ichPos, ["platz", "camping", "eigen"])[0], z = inZone(ichPos);
  $("#knah").innerHTML = (z ? `<b class="rot">Warnzone</b><br>` : "") + (r ? `<button data-o="${esc(ortId(r.o))}"><b>Diesel ${r.d.toFixed(1)} km ${richtung(ichPos, [r.o[2], r.o[3]])}</b></button>` : "") + (s ? `<button data-o="${esc(ortId(s.o))}">Platz ${s.d.toFixed(1)} km ${richtung(ichPos, [s.o[2], s.o[3]])}</button>` : "");
  $$("#knah [data-o]").forEach(b => b.onclick = () => { const o = alleOrte().find(x => ortId(x) === b.dataset.o); if (o) { ortSheet(o); karte.setView([o[2], o[3]], Math.max(karte.getZoom(), 12)); } });
}
function faehrePos() {
  const now = new Date(), h = hinD(), r = rueckD(); let ab = null;
  if (now > h && now < new Date(h.getTime() + dauerMs())) ab = { t: h, rueck: false }; else if (now > r && now < new Date(r.getTime() + dauerMs())) ab = { t: r, rueck: true };
  if (faehreMarker) { faehreMarker.remove(); faehreMarker = null; }
  if (!ab || !karte) return;
  let f = (now - ab.t) / dauerMs(); if (ab.rueck) f = 1 - f;
  faehreMarker = L.marker(routePunkt(f), { interactive: false, icon: L.divIcon({ className: "", html: '<div style="font-size:26px;filter:drop-shadow(0 2px 6px #000)">⛴️</div>', iconSize: [30, 30] }) }).addTo(karte);
}

/* ---------- Sheets ---------- */
function oeffneSheet(html) { const s = $("#sheet"); s.innerHTML = html; s.scrollTop = 0; s.classList.add("auf"); $("#schleier").classList.add("an"); }
function schliesseSheet() { $("#sheet").classList.remove("auf"); $("#schleier").classList.remove("an"); if (auswahlRing) { auswahlRing.remove(); auswahlRing = null; } }
$("#schleier").onclick = schliesseSheet;
(() => { let y0 = null; const s = $("#sheet"); s.addEventListener("touchstart", e => { const amGriff = e.touches[0].clientY - s.getBoundingClientRect().top < 34; y0 = s.scrollTop <= 0 && amGriff ? e.touches[0].clientY : null; }, { passive: true }); s.addEventListener("touchmove", e => { if (y0 != null && e.touches[0].clientY - y0 > 60) { schliesseSheet(); y0 = null; } }, { passive: true }); })();
const ortZeile = (o, ref) => { const k = katVon(o), d = ref ? km(ref, [o[2], o[3]]) : null; return `<button class="ozeile" data-o="${esc(ortId(o))}"><i style="background:${KAT[k].f}">${KAT[k].b}</i><span><b>${FAV[ortId(o)] ? "★ " : ""}${esc(o[1])}</b><small>${esc(KAT[k].n)}${o[10] ? " · " + esc(o[10]) : o[4] ? " · " + esc(o[4].slice(0, 60)) : ""}</small></span>${d != null ? `<em>${d < 10 ? d.toFixed(1) : Math.round(d)} km</em>` : ""}</button>`; };
function bindeZeilen(cb) { $$("#sheet .ozeile").forEach(b => b.onclick = () => { const o = alleOrte().find(x => ortId(x) === b.dataset.o); if (o) { cb && cb(o); ortSheet(o); } }); }
function auswahlSheet(liste) {
  oeffneSheet(`<div class="sh-t">${liste.length} Orte hier</div><div class="sh-s">Welchen meinst du?</div>${liste.map(o => ortZeile(o, ichPos)).join("")}`);
  bindeZeilen();
}
function ortSheet(o) {
  const [k0, n, la, lo, info, quelle, q, boden, tel, web, adr] = o; const k = katVon(o), id = ortId(o);
  const d = ichPos ? km(ichPos, [la, lo]) : null, z = inZone([la, lo]);
  const quellen = String(quelle || "").split(/\s*;\s*/).filter(Boolean);
  const p4n = quellen.find(u => /park4night/.test(u));
  const koord = `${la.toFixed(5)}, ${lo.toFixed(5)}`;
  markiere(o);
  oeffneSheet(`<div class="kat" style="color:${KAT[k].f}">${KAT[k].n}${FALSCH[id] ? ' · <span class="rot">als „stimmt nicht“ markiert</span>' : ""}</div>
   <div class="sh-t">${esc(n)}</div>
   ${z ? `<div class="sub rot" style="margin-top:6px">Liegt in einer Warnzone: ${esc(z)}</div>` : ""}
   <div class="details">
    ${adr ? `<div class="zeit"><span>Adresse</span><span>${esc(adr)}</span></div>` : ""}
    ${info ? `<div class="zeit"><span>Info</span><span>${telLinks(esc(info))}</span></div>` : ""}
    ${boden ? `<div class="zeit"><span>Boden</span><span>${esc(boden)}</span></div>` : ""}
    ${tel ? `<div class="zeit"><span>Telefon</span><a href="tel:${esc(tel.replace(/[^\d+]/g, ""))}">${esc(tel)}</a></div>` : ""}
    ${web ? `<div class="zeit"><span>Webseite</span><a href="${esc(web)}" target="_blank" rel="noopener">${esc(web.replace(/^https?:\/\/(www\.)?/, "").slice(0, 34))}</a></div>` : ""}
    ${d != null ? `<div class="zeit"><span>Entfernung</span><span><b>${d.toFixed(1)} km ${richtung(ichPos, [la, lo])}</b> (Luftlinie)</span></div>` : ""}
    <div class="zeit"><span>Koordinaten</span><span>${koord}</span></div>
    <div class="zeit"><span>Quelle</span><span>${qb(q)} ${quellen.map(u => /^https?:/.test(u) ? quelleLink(u) : esc(u)).join(" ")}</span></div>
   </div>
   <div class="reihe"><a class="knopf haupt" href="https://maps.apple.com/?daddr=${la},${lo}&dirflg=d">Route Apple</a><a class="knopf" href="https://www.google.com/maps/dir/?api=1&destination=${la},${lo}" target="_blank" rel="noopener">Route Google</a><a class="knopf" href="https://www.google.com/maps/search/?api=1&query=${la},${lo}" target="_blank" rel="noopener">In Google Maps</a>${p4n ? `<a class="knopf" href="${esc(p4n)}" target="_blank" rel="noopener">park4night</a>` : ""}</div>
   <div class="reihe"><button class="knopf" id="o-fav">${SVG.stern} ${FAV[id] ? "Favorit ✓" : "Favorit"}</button><button class="knopf" id="o-kopie">Koordinaten kopieren</button><button class="knopf" id="o-teilen">Teilen</button><button class="knopf" id="o-karte">Auf Karte</button></div>
   <label class="feld" style="margin-top:12px">Meine Notiz (z. B. Boden fest/weich, besucht am)<textarea id="o-notiz" rows="2">${esc(NOTIZ[id] || "")}</textarea></label>
   <div class="reihe"><a class="knopf" href="${claudeUrl(`Tunesien, Ort „${n}" bei ${la.toFixed(4)}, ${lo.toFixed(4)}: Ist das für ein 7,5-t-Wohnmobil geeignet (Zufahrt, Boden, Sicherheit)? Aktuelle Infos mit Quellen.`)}" target="_blank" rel="noopener">${SVG.claude} Claude fragen</a>
   ${k0 === "eigen" && o[11] ? `<button class="knopf" id="o-loeschen">Eigenen Platz löschen</button>` : `<button class="knopf" id="o-falsch">${FALSCH[id] ? "Doch richtig" : "Stimmt nicht mehr"}</button>`}</div>
   ${k0 !== "eigen" && k0 !== "platz" ? `<div class="sub" style="margin-top:10px">Kartendaten Overture Maps / OpenStreetMap, Stand 18.11.2026, ohne Gewähr.</div>` : ""}`);
  $("#o-fav").onclick = () => { FAV[id] = !FAV[id]; if (!FAV[id]) delete FAV[id]; speichere("fav", FAV); vib(10); if (karte) baueMarker(); ortSheet(o); };
  $("#o-kopie").onclick = () => { (navigator.clipboard ? navigator.clipboard.writeText(koord) : Promise.reject()).then(() => toast("Koordinaten kopiert"), () => toast(koord)); };
  $("#o-teilen").onclick = () => { const t = `${n}\n${koord}\nhttps://www.google.com/maps/search/?api=1&query=${la},${lo}`; if (navigator.share) navigator.share({ title: n, text: t }).catch(() => {}); else (navigator.clipboard && navigator.clipboard.writeText(t), toast("Kopiert")); };
  $("#o-karte").onclick = () => { if (aktiv !== "karte") zeige("karte"); setTimeout(() => { karte.setView([la, lo], Math.max(karte.getZoom(), 13)); ortSheet(o); }, aktiv === "karte" ? 0 : 300); };
  $("#o-notiz").onchange = e => { const v = e.target.value.trim(); v ? NOTIZ[id] = v : delete NOTIZ[id]; speichere("notiz", NOTIZ); toast("Notiz gespeichert"); };
  const fb = $("#o-falsch"); if (fb) fb.onclick = () => { FALSCH[id] = !FALSCH[id]; if (!FALSCH[id]) delete FALSCH[id]; speichere("falsch", FALSCH); if (karte) baueMarker(); ortSheet(o); };
  const lb = $("#o-loeschen"); if (lb) lb.onclick = () => { if (!confirm("Diesen eigenen Platz löschen?")) return; ORTE_EIGEN = ORTE_EIGEN.filter(e => e.id !== o[11]); speichere("orte", ORTE_EIGEN); log("Eigener Platz gelöscht: " + n); baueMarker(); baueFilter(); schliesseSheet(); };
}
function listeSheet() {
  const ref = ichPos || [karte.getCenter().lat, karte.getCenter().lng];
  const b = karte.getBounds();
  const render = (such = "") => {
    const s = such.trim().toLowerCase();
    let l = alleOrte().filter(o => KF[katVon(o)] && (s ? (o[1] + " " + o[4] + " " + (o[10] || "")).toLowerCase().includes(s) : b.contains([o[2], o[3]])));
    l = l.map(o => ({ o, d: km(ref, [o[2], o[3]]) })).sort((x, y) => x.d - y.d).slice(0, 80);
    $("#liste-i").innerHTML = l.length ? l.map(x => ortZeile(x.o, ref)).join("") : `<div class="sub">Nichts gefunden. Filter oben prüfen oder Karte verschieben.</div>`;
    bindeZeilen(o => karte.setView([o[2], o[3]], Math.max(karte.getZoom(), 12)));
  };
  oeffneSheet(`<div class="sh-t">Liste</div><div class="sh-s">${s0()} · sortiert nach Entfernung ${ichPos ? "von dir" : "zur Kartenmitte"}</div><input id="liste-s" type="search" placeholder="Suchen in allen Orten …" autocomplete="off" class="suchfeld"><div id="liste-i"></div>`);
  function s0() { return "Orte im Kartenausschnitt (aktive Filter)"; }
  render(); let t; $("#liste-s").oninput = e => { clearTimeout(t); t = setTimeout(() => render(e.target.value), 160); };
}
function mehrSheet() {
  oeffneSheet(`<div class="sh-t">Karte</div>
   <h3 style="margin-top:6px">Eigenen Platz speichern</h3>
   <div class="reihe" style="margin-top:0"><button class="knopf haupt" id="m-hier">${SVG.ort} Mein Standort</button><button class="knopf" id="m-mitte">Kartenmitte</button></div>
   <h3>Ebenen</h3><div class="reihe" style="margin-top:0"><button class="knopf" id="m-alle">Alle an</button><button class="knopf" id="m-keine">Alle aus</button><button class="knopf" id="m-fav">Nur Favoriten + eigene</button></div>
   <h3>Exportieren</h3>
   <label class="feld">Welche Orte<select id="x-umf"><option value="filter">Aktive Filter (${alleOrte().filter(o => KF[katVon(o)]).length})</option><option value="fav">Favoriten + eigene Plätze</option><option value="ohne">Alle ohne Strände (${alleOrte().filter(o => katVon(o) !== "strand").length})</option><option value="alle">Alle (${alleOrte().length})</option></select></label>
   <div class="reihe"><button class="knopf haupt" data-x="kml">Google My Maps (KML)</button><button class="knopf" data-x="gpx">GPX (Organic Maps, OsmAnd)</button><button class="knopf" data-x="csv">CSV (Excel)</button></div>
   <div class="sub">Google: Am Mac mymaps.google.com öffnen → Neue Karte → Importieren → Datei wählen. Jede Kategorie wird eine eigene Ebene (max. 2.000 Punkte je Ebene, 10 Ebenen). Danach in der Google-Maps-App unter Gespeichert → Karten (braucht Netz).<br>Ganz offline: GPX in Organic Maps öffnen (Teilen → Organic Maps).</div>`);
  $("#m-hier").onclick = async () => { try { const p = await holePos(); platzForm(p); } catch (e) { toast(gpsFehler(e)); } };
  $("#m-mitte").onclick = () => { const c = karte.getCenter(); platzForm([c.lat, c.lng]); };
  const setze = f => { Object.keys(KAT).forEach(k => { KF[k] = f(k); KF[k] ? lagen[k].addTo(karte) : karte.removeLayer(lagen[k]); }); speichere("kfilter", KF); baueFilter(); schliesseSheet(); };
  $("#m-alle").onclick = () => setze(() => true); $("#m-keine").onclick = () => setze(() => false);
  $("#m-fav").onclick = () => { schliesseSheet(); listeFav(); };
  $$("#sheet [data-x]").forEach(b => b.onclick = () => exportiere(b.dataset.x, $("#x-umf").value));
}
function listeFav() {
  const l = alleOrte().filter(o => FAV[ortId(o)] || (o[0] === "eigen" && o[11]));
  oeffneSheet(`<div class="sh-t">Favoriten + eigene Plätze</div><div class="sh-s">${l.length} Orte</div>${l.map(o => ortZeile(o, ichPos)).join("") || '<div class="sub">Noch keine. Im Detailblatt eines Ortes ★ Favorit tippen.</div>'}`);
  bindeZeilen(o => karte.setView([o[2], o[3]], Math.max(karte.getZoom(), 12)));
}
function platzForm(p) {
  oeffneSheet(`<div class="sh-t">Platz speichern</div><div class="sh-s">${p[0].toFixed(5)}, ${p[1].toFixed(5)}${inZone(p) ? ' · <span class="rot">Warnzone!</span>' : ""}</div>
   <label class="feld">Name<input id="p-n" placeholder="z. B. Strand bei Salakta"></label>
   <div class="reihe"><label class="feld">Boden<select id="p-b"><option value="">–</option><option>fest</option><option>fraglich</option><option>weich</option><option>Asphalt</option></select></label></div>
   <label class="feld" style="margin-top:8px">Notiz<textarea id="p-t" rows="2" placeholder="Polizei? Wasser? Preis?"></textarea></label>
   <div class="reihe"><button class="knopf haupt" id="p-ok">Speichern</button></div>`);
  setTimeout(() => $("#p-n").focus(), 300);
  $("#p-ok").onclick = () => {
    const n = $("#p-n").value.trim() || "Mein Platz " + new Date().toLocaleDateString("de-DE");
    const e = { id: "u" + Date.now().toString(36), n, lat: +p[0].toFixed(6), lon: +p[1].toFixed(6), boden: $("#p-b").value, notiz: $("#p-t").value.trim(), zeit: Date.now() };
    ORTE_EIGEN.push(e); speichere("orte", ORTE_EIGEN); log("Eigener Platz: " + n); KF.eigen = true; speichere("kfilter", KF);
    baueMarker(); baueFilter(); toast("Platz gespeichert"); ortSheet(alleOrte().find(o => o[11] === e.id));
  };
}

/* ---------- Export ---------- */
function exportListe(umf) {
  const a = alleOrte();
  if (umf === "fav") return a.filter(o => FAV[ortId(o)] || (o[0] === "eigen"));
  if (umf === "ohne") return a.filter(o => katVon(o) !== "strand");
  if (umf === "alle") return a;
  return a.filter(o => KF[katVon(o)]);
}
const xml = s => String(s ?? "").replace(/[<&>"]/g, c => ({ "<": "&lt;", "&": "&amp;", ">": "&gt;", '"': "&quot;" }[c]));
const beschr = o => [o[4], o[10] && "Adresse: " + o[10], o[7] && "Boden: " + o[7], o[8] && "Tel: " + o[8], o[9], NOTIZ[ortId(o)] && "Notiz: " + NOTIZ[ortId(o)], "Quelle: " + o[5]].filter(Boolean).join("\n");
async function exportiere(fmt, umf) {
  const l = exportListe(umf); if (!l.length) { toast("Keine Orte in dieser Auswahl"); return; }
  let inhalt, typ, name;
  if (fmt === "kml") {
    const farbe = h => { const c = h.replace("#", ""); return "ff" + c.slice(4, 6) + c.slice(2, 4) + c.slice(0, 2); };
    inhalt = `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Tunesien 2027</name>` +
      Object.keys(KAT).map(k => `<Style id="s-${k}"><IconStyle><color>${farbe(KAT[k].f)}</color><Icon><href>https://maps.google.com/mapfiles/kml/paddle/wht-blank.png</href></Icon></IconStyle></Style>`).join("") +
      Object.keys(KAT).map(k => { const g = l.filter(o => katVon(o) === k); return g.length ? `<Folder><name>${xml(KAT[k].n)}</name>` + g.map(o => `<Placemark><name>${xml((FAV[ortId(o)] ? "★ " : "") + o[1])}</name><description>${xml(beschr(o))}</description><styleUrl>#s-${k}</styleUrl><Point><coordinates>${o[3]},${o[2]},0</coordinates></Point></Placemark>`).join("") + `</Folder>` : ""; }).join("") + `</Document></kml>`;
    typ = "application/vnd.google-earth.kml+xml"; name = "tunesien-orte.kml";
  } else if (fmt === "gpx") {
    inhalt = `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Tunesien-Planer" xmlns="http://www.topografix.com/GPX/1/1"><metadata><name>Tunesien 2027</name></metadata>` +
      l.map(o => `<wpt lat="${o[2]}" lon="${o[3]}"><name>${xml(o[1])}</name><desc>${xml(beschr(o))}</desc><type>${xml(KAT[katVon(o)].n)}</type></wpt>`).join("") + `</gpx>`;
    typ = "application/gpx+xml"; name = "tunesien-orte.gpx";
  } else {
    const c = v => '"' + String(v ?? "").replace(/"/g, '""').replace(/\n/g, " ") + '"';
    inhalt = "\ufeff" + ["Kategorie;Name;Breite;Länge;Info;Adresse;Boden;Telefon;Webseite;Notiz;Quelle"].concat(l.map(o => [KAT[katVon(o)].n, o[1], o[2], o[3], o[4], o[10], o[7], o[8], o[9], NOTIZ[ortId(o)], o[5]].map(c).join(";"))).join("\r\n");
    typ = "text/csv"; name = "tunesien-orte.csv";
  }
  await teileDatei(new File([inhalt], name, { type: typ }));
  log(`Export ${fmt.toUpperCase()}: ${l.length} Orte`);
  toast(`${l.length} Orte exportiert`);
}
async function teileDatei(datei) {
  if (navigator.canShare && navigator.canShare({ files: [datei] })) { try { await navigator.share({ files: [datei], title: datei.name }); return; } catch (e) { if (e.name === "AbortError") return; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(datei); a.download = datei.name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

/* ---------- Kalender (.ics) ---------- */
function icsDatum(d) { const p = n => String(n).padStart(2, "0"); return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`; }
const icsWand = str => str.replace(/[-:]/g, "").slice(0, 13) + "00";
function icsText(s) { return String(s).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;"); }
function falte(z) { const out = []; let s = z; while (s.length > 72) { out.push(s.slice(0, 72)); s = " " + s.slice(72); } out.push(s); return out.join("\r\n"); }
function plusStunden(str, tz, h) { const d = new Date(wandzeit(str, tz).getTime() + h * 36e5); const p = {}; new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(d).forEach(x => p[x.type] = x.value); return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`; }
async function kalender(alsDatei) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const ev = [];
  I.aufgaben.forEach(a => {
    let f = faellig(a); if (!ERL[a.id] && f < d0(new Date())) f = d0(new Date());
    const e = new Date(f); e.setDate(e.getDate() + 1);
    ev.push(["BEGIN:VEVENT", `UID:tp-${a.id}@tunesien-planer`, `DTSTAMP:${stamp}`, "SEQUENCE:" + Math.floor(Date.now() / 1000), `DTSTART;VALUE=DATE:${icsDatum(f)}`, `DTEND;VALUE=DATE:${icsDatum(e)}`, ERL[a.id] ? "STATUS:CANCELLED" : "STATUS:CONFIRMED", `SUMMARY:${icsText("Tunesien: " + a.titel)}`, `DESCRIPTION:${icsText(a.text + (a.quelle ? "\nQuelle: " + a.quelle : ""))}`].concat(ERL[a.id] ? [] : ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsText(a.titel)}`, "TRIGGER;RELATED=START:PT9H", "END:VALARM"], ["END:VEVENT"]));
  });
  [[E.hin, TZ_HIN, TZ_TN, "Fähre Genua → Tunis", 5, 1, E.buchHin], [E.rueck, TZ_TN, TZ_HIN, "Fähre Tunis → Genua", 8, 3, E.buchRueck]].forEach(([str, tz, tz2, t, auf, zu, buch], i) => {
    const ende = plusStunden(str, tz, Number(E.dauer) || 24);
    ev.push(["BEGIN:VEVENT", `UID:tp-faehre-${i}@tunesien-planer`, `DTSTAMP:${stamp}`, "SEQUENCE:" + Math.floor(Date.now() / 1000), `DTSTART;TZID=${tz}:${icsWand(str)}`, `DTEND;TZID=${tz}:${icsWand(ende)}`, `SUMMARY:${icsText(t + " (" + E.schiff + ")")}`, `DESCRIPTION:${icsText(`${auf} h vorher da sein, Check-in schließt ${zu} h vorher. Buchung: ${buch || "–"}`)}`,
      "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Zum Hafen", `TRIGGER:-PT${auf + 1}H`, "END:VALARM", "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Morgen Fähre", "TRIGGER:-PT24H", "END:VALARM", "END:VEVENT"]);
  });
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Tunesien-Planer//DE", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:Tunesien 2027"].concat(...ev, ["END:VCALENDAR"]).map(falte).join("\r\n");
  log("Kalender exportiert: " + ev.length + " Termine");
  if (!alsDatei) { location.href = "data:text/calendar;charset=utf-8," + encodeURIComponent(ics); return; }
  await teileDatei(new File([ics], "tunesien-erinnerungen.ics", { type: "text/calendar" }));
}

/* ---------- Sicherung ---------- */
async function sicherung() {
  const d = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith("tp_")) d[k] = localStorage.getItem(k); }
  const datum = new Date().toISOString().slice(0, 10);
  await teileDatei(new File([JSON.stringify({ app: "tunesien-planer", version: VERSION, zeit: new Date().toISOString(), daten: d }, null, 1)], `tunesien-sicherung-${datum}.json`, { type: "application/json" }));
  speichere("sicher_zeit", Date.now()); log("Sicherung erstellt");
}
function sicherungLaden(ev) {
  const f = ev.target.files[0]; if (!f) return;
  f.text().then(t => { const j = JSON.parse(t); if (j.app !== "tunesien-planer") throw new Error("Keine Planer-Sicherung"); Object.entries(j.daten).forEach(([k, v]) => { localStorage.setItem(k, v); spiegel(k, v); }); log("Sicherung geladen vom " + j.zeit); setTimeout(() => location.reload(), 300); })
    .catch(e => toast("Fehler: " + e.message));
}

/* ---------- Netz, Service Worker, Start ---------- */
function netz() { const on = navigator.onLine; $("#netz").classList.toggle("ok", on); $("#netz span").textContent = on ? "online" : "offline"; }
addEventListener("online", netz); addEventListener("offline", netz);
window.addEventListener("error", e => log("Fehler: " + e.message));
let updateWartet = false;
function neuLaden() { const a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) { if (!updateWartet) { updateWartet = true; toast("Neue Version: lädt nach dem Tippen"); a.addEventListener("blur", () => setTimeout(() => location.reload(), 400), { once: true }); } return; } toast("Neue Version geladen"); setTimeout(() => location.reload(), 900); }
(async () => {
  await speicherStart();
  ladeAlles();
  const alt = lade("ver", "");
  if (alt && alt < "1.1.0") { if (KF) { KF.einkauf = true; speichere("kfilter", KF); } }
  packMigration();
  if (alt !== VERSION) { log("Version " + VERSION + " gestartet" + (alt ? " (vorher " + alt + ")" : "")); speichere("ver", VERSION); }
  $("#ver").textContent = "v" + VERSION;
  netz();
  baueStart(); bauePlan(); baueWissen();
  const h0 = location.hash.slice(1); if (["plan", "faehre", "karte", "wissen"].includes(h0)) zeige(h0);
  setInterval(() => { if (aktiv === "faehre" && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) baueFaehre(); }, 60000);
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    const hatteController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register("sw.js").then(() => log("Offline-Speicher aktiv")).catch(e => log("Offline-Speicher fehlgeschlagen: " + e.message));
    let einmal = false; navigator.serviceWorker.addEventListener("controllerchange", () => { if (einmal || !hatteController) return; einmal = true; neuLaden(); });
  }
})();
