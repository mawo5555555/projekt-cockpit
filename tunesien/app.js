/* Tunesien-Planer – App-Logik */
"use strict";
const VERSION = "1.0.0";
const I = window.INHALT;
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- Speicher ---------- */
const lade = (k, d) => { try { const v = localStorage.getItem("tp_" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const speichere = (k, v) => { try { localStorage.setItem("tp_" + k, JSON.stringify(v)); } catch (e) { log("Speichern fehlgeschlagen: " + e.message); } };
const STANDARD = { hin: "2027-07-05T18:00", rueck: "2027-07-29T20:00", schiff: "La Suprema", buchHin: "", buchRueck: "", kabine: "", notiz: "" };
let E = Object.assign({}, STANDARD, lade("einst", {}));
let ERL = lade("erl", {});      // erledigte Aufgaben
let PACK = lade("pack", {});    // gepackte Dinge
let EIGEN = lade("eigen", []);  // eigene Packstücke
let KF = lade("kfilter", null);
let OSM = lade("osm", true);

function log(m) {
  const l = lade("log", []);
  l.unshift(new Date().toLocaleString("de-DE") + "  " + m);
  speichere("log", l.slice(0, 200));
  const el = $("#log"); if (el) el.textContent = lade("log", []).join("\n");
}
function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("an"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("an"), 2200); }

/* ---------- Zeit ---------- */
const TAG = 864e5;
const d0 = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const hinD = () => new Date(E.hin);
const rueckD = () => new Date(E.rueck);
const fDat = d => d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" });
const fZeit = d => d.toLocaleString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
function faellig(a) { const basis = a.rueck ? d0(rueckD()) : d0(hinD()); const t = a.rueck ? 0 : a.t; return new Date(basis.getTime() + t * TAG); }
function phase(now = new Date()) {
  const h = hinD(), r = rueckD();
  if (now < new Date(h.getTime() - 3 * TAG)) return { n: "Vorbereitung", k: "vor" };
  if (now < h) return { n: "Anreise nach Genua", k: "anreise" };
  if (now < new Date(h.getTime() + 24 * 36e5)) return { n: "Auf der Fähre", k: "faehre" };
  if (now < r) return { n: "In Tunesien", k: "tn" };
  if (now < new Date(r.getTime() + 24 * 36e5)) return { n: "Rückfähre", k: "rueckfaehre" };
  return { n: "Wieder zu Hause", k: "zurueck" };
}

/* ---------- Symbole ---------- */
const SVG = {
  haken: '<svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="3.2"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  pfeil: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6l6 6-6 6"/></svg>',
  kal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  claude: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/></svg>',
  ort: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/></svg>',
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

/* ---------- Navigation ---------- */
let aktiv = "start";
function zeige(s) {
  aktiv = s;
  document.querySelectorAll(".seite").forEach(x => x.classList.toggle("an", x.id === "s-" + s));
  document.querySelectorAll("#leiste button").forEach(b => b.classList.toggle("an", b.dataset.s === s));
  if (s === "karte") karteStart();
  if (s === "start") baueStart();
  if (s === "faehre") baueFaehre();
  location.hash = s;
}
document.querySelectorAll("#leiste button").forEach(b => b.onclick = () => zeige(b.dataset.s));

/* ---------- Start ---------- */
function offeneAufgaben() { return I.aufgaben.filter(a => !ERL[a.id]).sort((a, b) => faellig(a) - faellig(b)); }
function baueStart() {
  const now = new Date(), ph = phase(now), h = hinD();
  const tage = Math.ceil((d0(h) - d0(now)) / TAG);
  const offen = offeneAufgaben();
  const aErl = I.aufgaben.length - offen.length;
  const packAlle = I.packen.filter(k => !k.warn).reduce((s, k) => s + k.d.length, 0) + EIGEN.length;
  const packErl = Object.keys(PACK).filter(k => PACK[k]).length;
  let gross, zeile;
  if (ph.k === "vor" || ph.k === "anreise") { gross = `${tage}<small> Tage</small>`; zeile = `bis zur Fähre am ${fZeit(h)} · ${esc(E.schiff)}`; }
  else if (ph.k === "faehre") { const p = Math.round((now - h) / (24 * 36e5) * 100); gross = `${p}<small> %</small>`; zeile = `der Überfahrt geschafft · Ankunft ca. ${fZeit(new Date(h.getTime() + 24 * 36e5))}`; }
  else if (ph.k === "tn") { const rt = Math.ceil((d0(rueckD()) - d0(now)) / TAG); gross = `${rt}<small> Tage</small>`; zeile = `bis zur Rückfähre am ${fZeit(rueckD())}`; }
  else { gross = "🏁"; zeile = "Reise vorbei. Ab ins Reisetagebuch."; }
  const bootX = ph.k === "faehre" ? Math.min(1, (now - h) / (24 * 36e5)) : ph.k === "vor" || ph.k === "anreise" ? 0 : 1;
  const naechste = offen.slice(0, 4).map(a => aufgabeHtml(a)).join("") || `<div class="blk glas"><b class="gruen">Alles erledigt.</b></div>`;
  const hinweise = [];
  if (ph.k === "tn" && now.getDay() === 4) hinweise.push("Morgen ist Freitag: Getränke heute kaufen (Freitags-Regel unbestätigt).");
  const feiertage = [["2027-07-25", "Tag der Republik"], ["2027-08-13", "Tag der Frau"], ["2027-08-14", "Mawlid (vorläufig)"]];
  feiertage.forEach(([d, n]) => { const t = Math.round((d0(new Date(d)) - d0(now)) / TAG); if (t >= 0 && t <= 5 && (ph.k === "tn" || ph.k === "faehre")) hinweise.push(`${t === 0 ? "Heute" : "In " + t + " Tagen"}: ${n}. Ämter und manche Läden zu.`); });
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
   <div class="kachel glas"><b>${aErl}/${I.aufgaben.length}</b><span>Aufgaben</span></div>
   <div class="kachel glas" style="animation-delay:.05s"><b>${packErl}/${packAlle}</b><span>gepackt</span></div>
   <div class="kachel glas" style="animation-delay:.1s"><b>${ORTE.length}</b><span>Orte offline</span></div>
  </div>
  ${hinweise.map(t => `<div class="blk glas" style="border-color:#ffc54255"><b class="gelb">Hinweis</b><div class="sub">${esc(t)}</div></div>`).join("")}
  <h3>Als Nächstes</h3>${naechste}
  <div class="reihe" style="margin:4px 0 6px"><button class="knopf" onclick="zeige('plan')">Ganze Checkliste ${SVG.pfeil}</button></div>
  <h3>In der Nähe</h3>
  <div class="blk glas" id="nahe"><div class="sub">Zeigt mit GPS (geht auch offline) die nächste Tankstelle, den nächsten Supermarkt, Stellplatz und Klinik, und warnt in Warnzonen.</div><div class="reihe"><button class="knopf haupt" id="nahe-los">${SVG.ort} Wo bin ich?</button></div></div>
  <h3>Reise</h3>
  <div class="blk glas">
   <div class="reihe" style="margin-top:0">
    <label class="feld">Fähre Genua ab<input type="datetime-local" id="e-hin" value="${esc(E.hin)}"></label>
    <label class="feld">Rückfähre Tunis ab<input type="datetime-local" id="e-rueck" value="${esc(E.rueck)}"></label>
   </div>
   <div class="sub">Alle Fristen der Checkliste richten sich nach diesen Daten. Vorbelegt mit 2026-ähnlichen Terminen, nach der Buchung anpassen.</div>
   <div class="reihe"><button class="knopf haupt" id="ics">${SVG.kal} Erinnerungen in den Kalender</button></div>
   <div class="sub">Legt alle offenen Aufgaben mit Erinnerung um 9 Uhr in den iPhone-Kalender, dazu Abfahrt und Check-in-Zeiten.</div>
  </div>
  <h3>Unterwegs fragen (mit Netz)</h3>
  <div class="blk glas"><div class="sub">Öffnet Claude mit fertiger Frage. Recherche-Stand der App: ${I.stand}.</div>
   <div class="reihe">${I.fragen.map(f => `<a class="chip" href="${claudeUrl(f.replace(/\{ort\}/g, "meinem Standort in Tunesien"))}" target="_blank" rel="noopener">${esc(f.replace(/\{ort\}/g, "…"))}</a>`).join("")}</div></div>
  <h3>App</h3>
  <div class="blk glas"><b>Version ${VERSION}</b><div class="sub">Läuft offline, sobald einmal mit Netz geöffnet. Deine Haken und Eingaben bleiben auf diesem iPhone gespeichert, auch bei Updates.</div>
   <div class="reihe"><button class="knopf" id="sicher">Sicherung speichern</button><label class="knopf">Sicherung laden<input type="file" id="laden" accept=".json" hidden></label></div>
   <details style="margin-top:12px"><summary class="dim" style="font-size:13px">Logbuch</summary><div id="log"></div></details></div>`;
  $("#log").textContent = lade("log", []).join("\n");
  $("#e-hin").onchange = e => { E.hin = e.target.value || STANDARD.hin; speichere("einst", E); log("Abfahrt geändert: " + E.hin); baueStart(); };
  $("#e-rueck").onchange = e => { E.rueck = e.target.value || STANDARD.rueck; speichere("einst", E); log("Rückfahrt geändert: " + E.rueck); baueStart(); };
  $("#ics").onclick = kalender;
  $("#sicher").onclick = sicherung;
  $("#laden").onchange = sicherungLaden;
  $("#nahe-los").onclick = naheSuchen;
  bindeAufgaben($("#start"));
}

/* ---------- Aufgaben ---------- */
function aufgabeHtml(a) {
  const f = faellig(a), t = Math.round((d0(f) - d0(new Date())) / TAG), erl = !!ERL[a.id];
  const cls = erl ? "ok" : t < 0 ? "ueber" : t <= 14 ? "bald" : "";
  const wann = erl ? "erledigt" : t < 0 ? `${-t} Tage überfällig` : t === 0 ? "heute" : t === 1 ? "morgen" : `in ${t} Tagen`;
  return `<div class="aufg glas${erl ? " erl" : ""}" data-id="${a.id}">
   <button class="haken${erl ? " an" : ""}" aria-label="erledigt">${SVG.haken}</button>
   <div class="am"><div class="kat">${esc(a.kat)}</div><div class="at">${esc(a.titel)}</div>
    <div class="ad"><span class="faellig ${cls}">${wann}</span><span>${fDat(f)}</span>${qb(a.q)}</div>
    <div class="atext">${esc(a.text)}${a.quelle ? "<br>" + quelleLink(a.quelle) : ""}</div></div></div>`;
}
function bindeAufgaben(root) {
  root.querySelectorAll(".aufg").forEach(el => {
    const id = el.dataset.id;
    el.querySelector(".haken").onclick = ev => {
      ev.stopPropagation(); ERL[id] = !ERL[id]; if (!ERL[id]) delete ERL[id]; speichere("erl", ERL);
      log((ERL[id] ? "Erledigt: " : "Wieder offen: ") + id);
      if (navigator.vibrate) navigator.vibrate(15);
      el.querySelector(".haken").classList.toggle("an", !!ERL[id]);
      setTimeout(() => { aktiv === "start" ? baueStart() : bauePlan(); }, 350);
    };
    el.onclick = () => el.classList.toggle("offen");
  });
}

/* ---------- Plan: Checkliste + Packliste ---------- */
let planTab = "check";
function bauePlan() {
  const seg = `<div class="seg"><button data-p="check" class="${planTab === "check" ? "an" : ""}">Checkliste</button><button data-p="pack" class="${planTab === "pack" ? "an" : ""}">Packliste</button></div>`;
  let html = `<h2>Plan</h2>` + seg;
  if (planTab === "check") {
    const liste = I.aufgaben.slice().sort((a, b) => faellig(a) - faellig(b));
    let monat = "";
    liste.forEach(a => {
      const m = faellig(a).toLocaleDateString("de-DE", { month: "long", year: "numeric" });
      if (m !== monat) { html += `<h3>${m}</h3>`; monat = m; }
      html += aufgabeHtml(a);
    });
    html += `<div class="sub" style="margin:10px 4px">Tippe eine Aufgabe an für Details und Quelle. Fristen hängen an den Reisedaten auf der Startseite.</div>`;
  } else {
    I.packen.forEach((k, ki) => {
      const eig = EIGEN.filter(e => e.kat === k.kat);
      const alle = k.d.map((t, i) => ({ key: ki + ":" + i, t })).concat(eig.map(e => ({ key: "e:" + e.id, t: e.t, eigen: e.id })));
      const n = alle.filter(x => PACK[x.key]).length;
      html += `<h3>${esc(k.kat)} ${k.warn ? "" : `<span class="dim" style="letter-spacing:0">· ${n}/${alle.length}</span>`}</h3><div class="blk glas${k.warn ? " warnblk" : ""}" style="padding:4px 14px">`;
      html += alle.map(x => k.warn ? `<div class="pack"><span class="rot" style="font-weight:700">✕</span><span>${esc(x.t)}</span></div>` :
        `<div class="pack${PACK[x.key] ? " erl" : ""}" data-k="${x.key}"><button class="haken${PACK[x.key] ? " an" : ""}">${SVG.haken}</button><span>${esc(x.t)}</span>${x.eigen ? `<button class="weg" data-weg="${x.eigen}" aria-label="entfernen">×</button>` : ""}</div>`).join("");
      if (!k.warn) html += `<div class="pack"><input data-neu="${esc(k.kat)}" placeholder="+ eigenes hinzufügen" style="flex:1;background:none;border:0;color:var(--txt);padding:4px 0"></div>`;
      html += `</div>`;
    });
    html += `<div class="reihe"><button class="knopf" id="pack-reset">Alle Haken zurücksetzen</button></div>`;
  }
  $("#plan").innerHTML = html;
  $("#plan").querySelectorAll(".seg button").forEach(b => b.onclick = () => { planTab = b.dataset.p; bauePlan(); });
  bindeAufgaben($("#plan"));
  $("#plan").querySelectorAll(".pack[data-k]").forEach(el => {
    el.onclick = ev => {
      if (ev.target.closest(".weg")) return;
      const k = el.dataset.k; PACK[k] = !PACK[k]; if (!PACK[k]) delete PACK[k]; speichere("pack", PACK);
      el.classList.toggle("erl", !!PACK[k]); el.querySelector(".haken").classList.toggle("an", !!PACK[k]);
      if (navigator.vibrate) navigator.vibrate(10);
    };
  });
  $("#plan").querySelectorAll("[data-weg]").forEach(b => b.onclick = () => { EIGEN = EIGEN.filter(e => e.id !== b.dataset.weg); delete PACK["e:" + b.dataset.weg]; speichere("eigen", EIGEN); speichere("pack", PACK); bauePlan(); });
  $("#plan").querySelectorAll("[data-neu]").forEach(inp => inp.onkeydown = e => {
    if (e.key === "Enter" && inp.value.trim()) { EIGEN.push({ id: Date.now().toString(36), kat: inp.dataset.neu, t: inp.value.trim() }); speichere("eigen", EIGEN); log("Packstück: " + inp.value.trim()); bauePlan(); }
  });
  const r = $("#pack-reset"); if (r) r.onclick = () => { if (confirm("Alle Pack-Haken entfernen?")) { PACK = {}; speichere("pack", PACK); log("Packliste zurückgesetzt"); bauePlan(); } };
}

/* ---------- Fähre ---------- */
const ROUTE_FAEHRE = [[44.405, 8.905], [43.737, 9.236], [42.9, 9.78], [41.6, 9.75], [40.6, 9.95], [39.4, 9.95], [38.2, 9.9], [37.3, 10.15], [36.81, 10.299]];
function routePunkt(f) {
  const seg = []; let L = 0;
  for (let i = 1; i < ROUTE_FAEHRE.length; i++) { const d = km(ROUTE_FAEHRE[i - 1], ROUTE_FAEHRE[i]); seg.push(d); L += d; }
  let z = f * L;
  for (let i = 0; i < seg.length; i++) { if (z <= seg[i]) { const a = ROUTE_FAEHRE[i], b = ROUTE_FAEHRE[i + 1], t = z / seg[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; } z -= seg[i]; }
  return ROUTE_FAEHRE[ROUTE_FAEHRE.length - 1];
}
function baueFaehre() {
  const now = new Date(), h = hinD(), r = rueckD();
  const rueckJetzt = now > new Date(h.getTime() + 24 * 36e5);
  const ab = rueckJetzt ? r : h, an = new Date(ab.getTime() + 24 * 36e5);
  const f = Math.max(0, Math.min(1, (now - ab) / (an - ab)));
  const vonN = rueckJetzt ? "Tunis" : "Genua", nachN = rueckJetzt ? "Genua" : "Tunis";
  const ciAuf = new Date(ab.getTime() - (rueckJetzt ? 8 : 5) * 36e5), ciZu = new Date(ab.getTime() - (rueckJetzt ? 3 : 1) * 36e5);
  const status = now < ciAuf ? `Check-in öffnet in ${dauer(ciAuf - now)}` : now < ciZu ? `<span class="gruen">Check-in offen</span>, schließt in ${dauer(ciZu - now)}` : now < ab ? `<span class="rot">Check-in geschlossen</span>, Abfahrt in ${dauer(ab - now)}` : now < an ? `Unterwegs, Ankunft in ca. ${dauer(an - now)}` : "Angekommen";
  const W = I.wissen.find(w => w.id === "faehre");
  $("#faehre").innerHTML = `<h2>Fähre ${vonN} → ${nachN}</h2>
  <div class="blk glas"><div class="t">${esc(E.schiff)} · ${fZeit(ab)}</div><div class="sub">${status}</div>
   <div class="reise"><div class="linie"></div><div class="fort" style="width:calc((100% - 16px) * ${f})"></div>
    <svg class="schiff" style="left:calc(8px + (100% - 16px) * ${f})" viewBox="0 0 40 30"><path d="M4 18h32l-5 8H9z" fill="#e9edf2"/><rect x="11" y="10" width="18" height="8" rx="1.5" fill="#cfd6df"/><rect x="16" y="4" width="8" height="6" rx="1" fill="#ff7a2f"/></svg>
    <div class="hafen" style="left:0"><b>${vonN}</b>${ab.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}</div>
    <div class="hafen" style="right:0;text-align:right"><b>${nachN}</b>ca. ${an.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })}</div></div>
   <div class="zeit"><span>Check-in öffnet</span><span>${fZeit(ciAuf)}</span></div>
   <div class="zeit"><span>Check-in schließt</span><span>${fZeit(ciZu)}</span></div>
   <div class="zeit"><span>Ankunft (Plan, ~24 h)</span><span>${fZeit(an)}</span></div>
   <div class="reihe"><a class="knopf haupt" href="${/suprema/i.test(E.schiff) ? "https://www.vesselfinder.com/vessels/details/9214288" : "https://www.vesselfinder.com/vessels?name=" + encodeURIComponent(E.schiff)}" target="_blank" rel="noopener">Live-Position ${esc(E.schiff)}</a>${/suprema/i.test(E.schiff) ? '<a class="knopf" href="https://www.marinetraffic.com/en/ais/details/ships/mmsi:247083700" target="_blank" rel="noopener">MarineTraffic</a>' : ""}<button class="knopf" id="f-karte">Auf der Karte</button></div>
   <div class="sub">Live-Position braucht Netz. Ohne Netz zeigt die Karte die geschätzte Position nach Fahrplan. Fahrt hier ändern: Startseite → Reise.</div></div>
  <h3>Meine Buchung</h3>
  <div class="blk glas"><div class="reihe" style="margin-top:0">
   <label class="feld">Buchungsnr. hin<input id="b-hin" value="${esc(E.buchHin)}" autocomplete="off"></label>
   <label class="feld">Buchungsnr. zurück<input id="b-rueck" value="${esc(E.buchRueck)}" autocomplete="off"></label></div>
   <div class="reihe"><label class="feld">Kabine / Sessel<input id="b-kab" value="${esc(E.kabine)}"></label><label class="feld">Schiff<input id="b-schiff" value="${esc(E.schiff)}"></label></div>
   <div class="reihe"><label class="feld" style="min-width:100%">Notizen<textarea id="b-notiz" rows="3">${esc(E.notiz)}</textarea></label></div></div>
  <h3>Vor dem Aussteigen in der Garage</h3>
  <div class="blk glas" style="padding:4px 14px">${["Gasflasche zu", "Fähr-Modus in Maggie an (Heizlüfter, Klima, Booster aus; Kühlung an)", "Fenster, Dachluken, Schubladen zu", "Handgepäck: Essen, Wasser, Pulli, Medikamente, Ladekabel, Papiere", "Schlüssel + Pässe + Buchung dabei", "Deck und Treppenhaus merken (Foto)"].map((t, i) => { const k = "fg:" + i; return `<div class="pack${PACK[k] ? " erl" : ""}" data-fk="${k}"><button class="haken${PACK[k] ? " an" : ""}">${SVG.haken}</button><span>${esc(t)}</span></div>`; }).join("")}</div>
  ${W.abschnitte.map(a => `<h3>${esc(a.h)}</h3><div class="blk glas" style="padding:4px 14px">${a.p.map(p => `<div class="fakt"><div class="ft">${esc(p[0])}<br>${p[2] ? quelleLink(p[2]) : ""}</div>${qb(p[1])}</div>`).join("")}</div>`).join("")}`;
  [["b-hin", "buchHin"], ["b-rueck", "buchRueck"], ["b-kab", "kabine"], ["b-schiff", "schiff"], ["b-notiz", "notiz"]].forEach(([id, k]) => $("#" + id).onchange = e => { E[k] = e.target.value; speichere("einst", E); log("Fähre: " + k + " geändert"); });
  $("#f-karte").onclick = () => { zeige("karte"); setTimeout(() => { const p = now > ab && now < an ? routePunkt(f) : routePunkt(rueckJetzt ? 0 : 0); karte.setView(p, 7); }, 300); };
  $("#faehre").querySelectorAll("[data-fk]").forEach(el => el.onclick = () => { const k = el.dataset.fk; PACK[k] = !PACK[k]; if (!PACK[k]) delete PACK[k]; speichere("pack", PACK); el.classList.toggle("erl", !!PACK[k]); el.querySelector(".haken").classList.toggle("an", !!PACK[k]); });
}
function dauer(ms) { const m = Math.round(ms / 6e4); if (m < 60) return m + " Min"; const h = Math.floor(m / 60); if (h < 48) return h + " h " + (m % 60) + " Min"; return Math.round(h / 24) + " Tagen"; }

/* ---------- Wissen ---------- */
function baueWissen(such = "") {
  const s = such.trim().toLowerCase();
  const mark = t => { const e = esc(t); if (!s) return e; return e.replace(new RegExp("(" + s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"), "<mark>$1</mark>"); };
  let html = `<h2>Wissen</h2><input id="suche" type="search" placeholder="Suchen: Zoll, Diesel, Drohne, Maut …" value="${esc(such)}">
  <div class="sub" style="margin:-4px 4px 12px">${qb(2)} zwei Quellen · ${qb(1)} eine Quelle · ${qb(0)} nicht belegt. Stand ${I.stand}.</div>`;
  I.wissen.forEach((w, wi) => {
    const abs = w.abschnitte.map(a => ({ h: a.h, p: a.p.filter(p => !s || (p[0] + " " + a.h + " " + w.t).toLowerCase().includes(s)) })).filter(a => a.p.length);
    if (!abs.length) return;
    html += `<div class="thema glas${s ? " auf" : ""}" style="animation:ein .45s ${wi * .04}s backwards"><button>${ico(w.icon)}<span>${esc(w.t)}</span><span class="pf">${SVG.pfeil}</span></button><div class="tinhalt">` +
      abs.map(a => `<h4>${esc(a.h)}</h4>` + a.p.map(p => `<div class="fakt"><div class="ft">${mark(p[0])}${p[2] ? "<br>" + quelleLink(p[2]) : ""}</div>${qb(p[1])}</div>`).join("")).join("") +
      `<div class="reihe"><a class="chip" href="${claudeUrl("Tunesien-Reise im Sommer 2027 mit 7,5-t-Wohnmobil: Was ist aktuell neu zum Thema " + w.t + "? Bitte mit Quellen.")}" target="_blank" rel="noopener">${SVG.claude.replace("<svg", '<svg width="14" height="14"')} Aktuell nachfragen</a></div></div></div>`;
  });
  if (s && !html.includes("thema")) html += `<div class="blk glas"><div class="sub">Nichts gefunden.</div></div>`;
  $("#wissen").innerHTML = html;
  const inp = $("#suche");
  inp.oninput = () => { const p = inp.selectionStart; baueWissen(inp.value); const n = $("#suche"); n.focus(); n.setSelectionRange(p, p); };
  $("#wissen").querySelectorAll(".thema>button").forEach(b => b.onclick = () => b.parentElement.classList.toggle("auf"));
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
  eigen: { n: "Eure Plätze 2026", f: "#ff7a2f", an: true }, platz: { n: "Stellplätze", f: "#3ddc84", an: true }, camping: { n: "Camping", f: "#7be0b0", an: true },
  wasser: { n: "Wasser", f: "#4fb3ff", an: true }, tank: { n: "Tanken", f: "#ffc542", an: true }, einkauf: { n: "Einkauf", f: "#c58bff", an: false },
  strand: { n: "Strände", f: "#e8c38a", an: false }, werkstatt: { n: "Werkstatt", f: "#9aa7b8", an: false }, klinik: { n: "Klinik", f: "#ff5a5a", an: false },
  sim: { n: "SIM", f: "#57d3e0", an: false }, notfall: { n: "Botschaft", f: "#ffffff", an: true }
};
if (!KF) { KF = {}; Object.keys(KAT).forEach(k => KF[k] = KAT[k].an); }

let ichPos = null;
function holePos() {
  return new Promise((ok, nein) => {
    if (!navigator.geolocation) return nein(new Error("Kein GPS verfügbar"));
    navigator.geolocation.getCurrentPosition(p => { ichPos = [p.coords.latitude, p.coords.longitude]; ok(ichPos); }, e => nein(e), { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  });
}
function naechste(p, kats, n = 1) {
  return ORTE.filter(o => kats.includes(o[0])).map(o => ({ o, d: km(p, [o[2], o[3]]) })).sort((a, b) => a.d - b.d).slice(0, n);
}
async function naheSuchen() {
  const box = $("#nahe"); box.innerHTML = `<div class="sub">Suche GPS …</div>`;
  try {
    const p = await holePos(); log("Standort " + p.map(x => x.toFixed(3)).join(","));
    const z = inZone(p);
    const zeilen = [["tank", "Tankstelle"], ["einkauf", "Supermarkt"], [["platz", "camping", "eigen"], "Platz/Camping"], ["wasser", "Wasser"], ["klinik", "Klinik"]].map(([k, n]) => {
      const r = naechste(p, Array.isArray(k) ? k : [k])[0]; if (!r) return "";
      return `<div class="nz" data-o="${ORTE.indexOf(r.o)}"><span>${n}</span><span><b>${r.d.toFixed(r.d < 10 ? 1 : 0)} km ${richtung(p, [r.o[2], r.o[3]])}</b> · ${esc(r.o[1])}</span></div>`;
    }).join("");
    box.innerHTML = (z ? `<div class="blk" style="background:#ff5a5a22;border-radius:12px;margin-bottom:8px"><b class="rot">Achtung: Warnzone</b><div class="sub">${esc(z)}</div></div>` : "") + zeilen +
      `<div class="reihe"><button class="knopf" id="nahe-los">${SVG.ort} Neu suchen</button><button class="knopf" id="nahe-karte">Karte</button><a class="knopf" href="${claudeUrl("Ich bin mit einem 7,5-t-Wohnmobil bei " + p.map(x => x.toFixed(4)).join(", ") + " in Tunesien. Was ist in der Nähe wichtig (Stellplatz mit festem Boden, Diesel, Wasser, Einkauf)? Aktuelle Infos mit Quellen.")}" target="_blank" rel="noopener">${SVG.claude} Claude fragen</a></div>`;
    $("#nahe-los").onclick = naheSuchen;
    $("#nahe-karte").onclick = () => { zeige("karte"); setTimeout(() => karte.setView(p, 11), 300); };
    box.querySelectorAll("[data-o]").forEach(el => el.onclick = () => ortSheet(ORTE[+el.dataset.o]));
  } catch (e) {
    box.innerHTML = `<div class="sub rot">GPS nicht verfügbar: ${esc(e.message || "abgelehnt")}. In iPhone-Einstellungen → Datenschutz → Ortungsdienste erlauben.</div><div class="reihe"><button class="knopf" id="nahe-los">Nochmal</button></div>`;
    $("#nahe-los").onclick = naheSuchen; log("GPS-Fehler: " + (e.message || e.code));
  }
}

/* ---------- Karte ---------- */
let karte = null, lagen = {}, osmLage = null, ichMarker = null, faehreMarker = null;
function karteStart() {
  if (karte) { setTimeout(() => karte.invalidateSize(), 50); faehrePos(); return; }
  karte = L.map("karte", { preferCanvas: true, zoomControl: false, attributionControl: true, worldCopyJump: false, minZoom: 4, maxZoom: 18 }).setView([35.4, 10.0], 6);
  L.geoJSON(LAENDER, { style: f => ({ color: f.properties.iso === "TUN" ? "#e8c38a" : "#3a4a5c", weight: f.properties.iso === "TUN" ? 1.6 : 0.8, fillColor: f.properties.iso === "TUN" ? "#2c261b" : "#18212c", fillOpacity: 1 }), interactive: false }).addTo(karte);
  osmLage = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" });
  if (OSM && navigator.onLine) osmLage.addTo(karte);
  $("#k-netz").classList.toggle("an", karte.hasLayer(osmLage));
  ZONEN.forEach(z => L.geoJSON(z.g, { style: { color: "#ff5a5a", weight: 1.5, fillColor: "#ff5a5a", fillOpacity: .22, dashArray: "4 4" } }).bindPopup(esc(z.n)).addTo(karte));
  L.polyline(ROUTE_FAEHRE, { color: "#4fb3ff", weight: 2, dashArray: "6 6", opacity: .8 }).bindPopup("Fähre Genua–Tunis (Linie ungefähr)").addTo(karte);
  L.polyline([[51.606, 12.184], [48.361, 10.081], [46.713, 9.445], [45.149, 8.991], [44.407, 8.909]], { color: "#ff7a2f", weight: 2, opacity: .7, dashArray: "2 6" }).bindPopup("Anreise 2026 (Fotopunkte): Bitterfeld – Neu-Ulm – Thusis – Dorno – Genua").addTo(karte);
  Object.keys(KAT).forEach(k => lagen[k] = L.layerGroup()); const klein = [];
  ORTE.forEach((o, i) => {
    const k = KAT[o[0]] ? o[0] : "platz", gross = o[0] === "eigen" || o[0] === "platz" || o[0] === "notfall";
    const m = L.circleMarker([o[2], o[3]], { radius: gross ? 7 : 5, color: o[0] === "eigen" ? "#fff" : "#0008", weight: gross ? 2 : 1, fillColor: KAT[k].f, fillOpacity: .95 }).on("click", () => ortSheet(o)).addTo(lagen[k]);
    if (!gross) klein.push(m);
  });
  const klein2 = () => { const z = karte.getZoom(), r = z < 7 ? 2.5 : z < 9 ? 4 : 6; klein.forEach(m => m.setRadius(r)); };
  karte.on("zoomend", klein2); klein2();
  Object.keys(KAT).forEach(k => { if (KF[k]) lagen[k].addTo(karte); });
  $("#kfilter").innerHTML = Object.keys(KAT).map(k => `<button class="chip${KF[k] ? " an" : ""}" data-k="${k}"><i style="background:${KAT[k].f}"></i>${KAT[k].n} <span class="dim" style="font-size:10px">${ORTE.filter(o => o[0] === k).length}</span></button>`).join("");
  $("#kfilter").querySelectorAll(".chip").forEach(b => b.onclick = () => { const k = b.dataset.k; KF[k] = !KF[k]; speichere("kfilter", KF); b.classList.toggle("an", KF[k]); KF[k] ? lagen[k].addTo(karte) : karte.removeLayer(lagen[k]); });
  $("#k-netz").onclick = () => { OSM = !karte.hasLayer(osmLage); speichere("osm", OSM); OSM ? osmLage.addTo(karte) : karte.removeLayer(osmLage); $("#k-netz").classList.toggle("an", OSM); toast(OSM ? "Online-Karte an (braucht Netz)" : "Offline-Karte"); };
  $("#k-ganz").onclick = () => karte.setView([35.4, 10.0], 6);
  $("#k-ich").onclick = async () => {
    try { const p = await holePos(); if (ichMarker) ichMarker.remove(); ichMarker = L.marker(p, { icon: L.divIcon({ className: "", html: '<div class="ich"></div>', iconSize: [18, 18] }) }).addTo(karte); karte.setView(p, Math.max(karte.getZoom(), 11)); zeigeNah(p); }
    catch (e) { toast("GPS nicht verfügbar"); }
  };
  karte.on("click", () => schliesseSheet());
  faehrePos();
  setTimeout(() => karte.invalidateSize(), 60);
  log("Karte geladen, " + ORTE.length + " Orte");
}
function faehrePos() {
  const now = new Date(), h = hinD(), r = rueckD(); let ab = null;
  if (now > h && now < new Date(h.getTime() + 24 * 36e5)) ab = { t: h, rueck: false }; else if (now > r && now < new Date(r.getTime() + 24 * 36e5)) ab = { t: r, rueck: true };
  if (faehreMarker) { faehreMarker.remove(); faehreMarker = null; }
  if (!ab) return;
  let f = (now - ab.t) / (24 * 36e5); if (ab.rueck) f = 1 - f;
  faehreMarker = L.marker(routePunkt(f), { icon: L.divIcon({ className: "", html: '<div style="font-size:26px;filter:drop-shadow(0 2px 6px #000)">⛴️</div>', iconSize: [30, 30] }) }).bindPopup("Geschätzte Position nach Fahrplan").addTo(karte);
}
function zeigeNah(p) {
  const r = naechste(p, ["tank"])[0], s = naechste(p, ["platz", "camping", "eigen"])[0], z = inZone(p);
  $("#knah").innerHTML = (z ? `<b class="rot">Warnzone</b><br>` : "") + (r ? `<b>Diesel ${r.d.toFixed(1)} km ${richtung(p, [r.o[2], r.o[3]])}</b><br>` : "") + (s ? `Platz ${s.d.toFixed(1)} km ${richtung(p, [s.o[2], s.o[3]])}` : "");
}
function ortSheet(o) {
  const [k, n, la, lo, info, quelle, q, boden] = o;
  const d = ichPos ? km(ichPos, [la, lo]) : null;
  const quellen = String(quelle || "").split(/\s*;\s*/).filter(Boolean);
  $("#sheet").innerHTML = `<div class="kat" style="color:${(KAT[k] || KAT.platz).f}">${(KAT[k] || KAT.platz).n}</div><div class="sh-t">${esc(n)}</div>
   <div class="sh-s">${esc(info)}${boden ? `<br><b>Boden:</b> ${esc(boden)}` : ""}${d != null ? `<br><b>${d.toFixed(1)} km</b> ${richtung(ichPos, [la, lo])} von dir` : ""}<br><span class="dim">${la.toFixed(5)}, ${lo.toFixed(5)}</span></div>
   <div class="reihe" style="margin-top:0">${qb(q)} ${quellen.map(u => /^https?:/.test(u) ? quelleLink(u) : `<span class="dim" style="font-size:11px">${esc(u)}</span>`).join(" ")}</div>
   <div class="reihe"><a class="knopf haupt" href="https://maps.apple.com/?daddr=${la},${lo}&dirflg=d" target="_blank" rel="noopener">Apple Karten</a><a class="knopf" href="https://www.google.com/maps/dir/?api=1&destination=${la},${lo}" target="_blank" rel="noopener">Google</a>
   <a class="knopf" href="${claudeUrl(`Tunesien, Ort „${n}" bei ${la.toFixed(4)}, ${lo.toFixed(4)}: Ist das für ein 7,5-t-Wohnmobil geeignet (Zufahrt, Boden, Sicherheit)? Aktuelle Infos mit Quellen.`)}" target="_blank" rel="noopener">${SVG.claude} Fragen</a></div>
   ${k !== "eigen" && k !== "platz" ? `<div class="sub" style="margin-top:10px">Kartendaten ohne Gewähr, Bestand nicht garantiert.</div>` : ""}`;
  $("#sheet").classList.add("auf"); $("#schleier").classList.add("an");
}
function schliesseSheet() { $("#sheet").classList.remove("auf"); $("#schleier").classList.remove("an"); }
$("#schleier").onclick = schliesseSheet;
(() => { let y0 = null; const s = $("#sheet"); s.addEventListener("touchstart", e => { y0 = s.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true }); s.addEventListener("touchmove", e => { if (y0 != null && e.touches[0].clientY - y0 > 70) { schliesseSheet(); y0 = null; } }, { passive: true }); })();

/* ---------- Kalender (.ics) ---------- */
function icsDatum(d) { const p = n => String(n).padStart(2, "0"); return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`; }
function icsZeit(d) { const p = n => String(n).padStart(2, "0"); return `${icsDatum(d)}T${p(d.getHours())}${p(d.getMinutes())}00`; }
function icsText(s) { return String(s).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;"); }
function falte(z) { const out = []; let s = z; while (s.length > 72) { out.push(s.slice(0, 72)); s = " " + s.slice(72); } out.push(s); return out.join("\r\n"); }
async function kalender() {
  const jetzt = icsZeit(new Date()).replace(/T/, "T") + "Z";
  const ev = [];
  offeneAufgaben().forEach(a => {
    let f = faellig(a); if (f < d0(new Date())) f = d0(new Date());
    const e = new Date(f.getTime() + TAG);
    ev.push(["BEGIN:VEVENT", `UID:tp-${a.id}@tunesien-planer`, `DTSTAMP:${jetzt}`, `DTSTART;VALUE=DATE:${icsDatum(f)}`, `DTEND;VALUE=DATE:${icsDatum(e)}`, `SUMMARY:${icsText("Tunesien: " + a.titel)}`, `DESCRIPTION:${icsText(a.text + (a.quelle ? "\nQuelle: " + a.quelle : ""))}`, "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsText(a.titel)}`, "TRIGGER;RELATED=START:PT9H", "END:VALARM", "END:VEVENT"]);
  });
  [[hinD(), "Fähre Genua → Tunis", 5, 1], [rueckD(), "Fähre Tunis → Genua", 8, 3]].forEach(([d, t, auf, zu], i) => {
    const e = new Date(d.getTime() + 24 * 36e5);
    ev.push(["BEGIN:VEVENT", `UID:tp-faehre-${i}@tunesien-planer`, `DTSTAMP:${jetzt}`, `DTSTART:${icsZeit(d)}`, `DTEND:${icsZeit(e)}`, `SUMMARY:${icsText(t + " (" + E.schiff + ")")}`, `DESCRIPTION:${icsText(`Check-in öffnet ${auf} h vorher, schließt ${zu} h vorher. Buchung: ${(i ? E.buchRueck : E.buchHin) || "–"}`)}`,
      "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Check-in öffnet", `TRIGGER:-PT${auf}H`, "END:VALARM", "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Morgen Fähre", "TRIGGER:-PT24H", "END:VALARM", "END:VEVENT"]);
  });
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Tunesien-Planer//DE", "CALSCALE:GREGORIAN", "X-WR-CALNAME:Tunesien 2027"].concat(...ev, ["END:VCALENDAR"]).map(falte).join("\r\n");
  const datei = new File([ics], "tunesien-erinnerungen.ics", { type: "text/calendar" });
  log("Kalender exportiert: " + ev.length + " Termine");
  if (navigator.canShare && navigator.canShare({ files: [datei] })) { try { await navigator.share({ files: [datei], title: "Tunesien-Erinnerungen" }); return; } catch (e) { if (e.name === "AbortError") return; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(datei); a.download = datei.name; document.body.appendChild(a); a.click(); a.remove();
  toast(ev.length + " Termine erstellt");
}

/* ---------- Sicherung ---------- */
function sicherung() {
  const d = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith("tp_")) d[k] = localStorage.getItem(k); }
  const datei = new File([JSON.stringify({ app: "tunesien-planer", version: VERSION, zeit: new Date().toISOString(), daten: d }, null, 1)], "tunesien-sicherung.json", { type: "application/json" });
  if (navigator.canShare && navigator.canShare({ files: [datei] })) { navigator.share({ files: [datei] }).catch(() => {}); }
  else { const a = document.createElement("a"); a.href = URL.createObjectURL(datei); a.download = datei.name; a.click(); }
  log("Sicherung erstellt");
}
function sicherungLaden(ev) {
  const f = ev.target.files[0]; if (!f) return;
  f.text().then(t => { const j = JSON.parse(t); if (j.app !== "tunesien-planer") throw new Error("Keine Planer-Sicherung"); Object.entries(j.daten).forEach(([k, v]) => localStorage.setItem(k, v)); log("Sicherung geladen vom " + j.zeit); location.reload(); })
    .catch(e => toast("Fehler: " + e.message));
}

/* ---------- Netz, Service Worker, Start ---------- */
function netz() { const on = navigator.onLine; $("#netz").classList.toggle("ok", on); $("#netz span").textContent = on ? "online" : "offline"; }
addEventListener("online", netz); addEventListener("offline", netz);
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  navigator.serviceWorker.register("sw.js").then(r => log("Offline-Speicher aktiv")).catch(e => log("Offline-Speicher fehlgeschlagen: " + e.message));
  let neu = false; navigator.serviceWorker.addEventListener("controllerchange", () => { if (neu) return; neu = true; if (lade("sw_ok", false)) { toast("Neue Version geladen"); setTimeout(() => location.reload(), 900); } speichere("sw_ok", true); });
}
window.addEventListener("error", e => log("Fehler: " + e.message));
$("#ver").textContent = "v" + VERSION;
netz();
if (lade("ver", "") !== VERSION) { log("Version " + VERSION + " gestartet"); speichere("ver", VERSION); }
baueStart(); bauePlan(); baueWissen();
const h0 = location.hash.slice(1); if (["plan", "faehre", "karte", "wissen"].includes(h0)) zeige(h0);
setInterval(() => { if (aktiv === "faehre") baueFaehre(); }, 60000);
