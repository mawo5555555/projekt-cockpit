"use strict";
const VERSION="0.5.0";
const LOG=[
 ["0.5.0","07.12.2026","Stufe 2: Projekte bearbeiten (Status, Priorität, nächster Schritt, wartet auf) – am Mac sofort in der STAND.md, vom iPhone über die Cloud, der Mac übernimmt beim nächsten Lauf (≤10 Min). Offline-Speicher repariert."],
 ["0.4.0","06.12.2026","iPhone/unterwegs: Cockpit läuft auch auf GitHub Pages, Daten kommen aus der Ideen-Zentrale-Cloud (Zugang per Token, wird von der Ideen-App übernommen)."],
 ["0.3.0","06.12.2026","Ideen: neue Idee erfassen (tippen oder diktieren), erledigen, löschen, Projekt wählen – direkt gegen die Ideen-Zentrale. Dauerhafter Cockpit-Server (launchd)."],
 ["0.2.0","06.12.2026","Neue Ansicht Mac: Speicher, CPU, Platte, größte Verbraucher, Aufräum-Hinweise (nur lesen, nichts wird gelöscht)."],
 ["0.1.0","06.12.2026","Stufe 1: lesende Ansichten Heute, Projekte, Wartet auf, Ideen, Logbuch. Daten aus STAND-Köpfen (sammeln.py) und Ideen-Zentrale."]];
const ICON={
 heute:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
 projekte:'<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>',
 wartet:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 ideen:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
 mac:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
 logbuch:'<path d="M6 3h11a2 2 0 0 1 2 2v16H8a2 2 0 0 1-2-2V3zM6 17h13M10 8h6"/>'};
const ANS=[["heute","Heute"],["projekte","Projekte"],["wartet","Wartet auf"],["ideen","Ideen"],["mac","Mac"],["logbuch","Logbuch"]];
let D=null,ans="heute",filter="alle",ideenFilter="offen";
const $=s=>document.querySelector(s);
const e=t=>String(t??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const leer=v=>!v||v==="–"||v==="-";
function toast(t){const x=$("#toast");x.textContent=t;x.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>x.hidden=true,2600)}
function startsatz(p){return `Weiter mit ${p.projekt}. Lies ${p.datei} im Ordner ${p.ordner}, dann: ${leer(p.naechster_schritt)?"frag mich, was ansteht":p.naechster_schritt}.`}
async function weiter(i){const p=D.projekte[i];
 if(!leer(p.chat)&&/^claude:\/\//.test(p.chat)){location.href=p.chat;return}
 kopieren(startsatz(p),"Startsatz kopiert – neuen Chat im Ordner „"+p.ordner+"“ öffnen, einfügen");if(/Mac/.test(navigator.platform)&&!("ontouchend"in document))setTimeout(()=>{location.href="claude://code/new"},900)}
async function kop(t){try{await navigator.clipboard.writeText(t);return true}catch(x){const a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;opacity:0";document.body.append(a);a.select();let ok=false;try{ok=document.execCommand("copy")}catch(y){}a.remove();return ok}}
async function kopieren(t,m){toast(await kop(t)?m:"Kopieren nicht möglich")}
function kachel(p,i){const idx=D.projekte.indexOf(p);
 return `<article class="glas kachel s-${e(p.status)}" style="--i:${i}"><div class="kk"><span class="ampel"></span><h3>${e(p.projekt)}</h3>${p.prioritaet==="1"?'<span class="pill p1">Prio 1</span>':""}</div>
 <div class="meta"><span>${e(p.status)}</span>${leer(p.version)?"":`<span class="pill">v${e(p.version.replace(/^v/i,""))}</span>`}<span>zuletzt ${e(p.zuletzt)}</span></div>
 <div class="schritt">${leer(p.naechster_schritt)?'<span style="color:var(--dim2)">kein nächster Schritt</span>':e(p.naechster_schritt)}</div>
 ${leer(p.wartet_auf)?"":`<div class="wart">⏳ ${e(p.wartet_auf)}</div>`}
 ${p.offen?'<div class="offen-hinweis">☁︎ geändert am iPhone – Mac übernimmt gleich</div>':""}
 <div class="knoepfe"><button class="haupt" data-w="${idx}">Weiter</button><button data-b="${idx}">Bearbeiten</button><button data-k="${idx}">Stand-Pfad</button><button data-o="${idx}">Ordner</button></div></article>`}
const rang=p=>({"läuft":0,"wartet":1,"pausiert":2,"fertig":3}[p.status]??4)*10+(+p.prioritaet||3);
const V={
heute(){const aktiv=D.projekte.filter(p=>p.status!=="fertig");
 const top=aktiv.filter(p=>p.prioritaet==="1").sort((a,b)=>rang(a)-rang(b)).slice(0,3);
 const w=D.projekte.filter(p=>!leer(p.wartet_auf));
 const c={};D.projekte.forEach(p=>c[p.status]=(c[p.status]||0)+1);
 return `<div class="stat"><div class="glas"><div class="zahl">${w.length}</div><small>wartet auf dich</small></div><div class="glas"><div class="zahl">${c["läuft"]||0}</div><small>laufen</small></div><div class="glas"><div class="zahl">${D.ideen.filter(i=>!i.erledigt).length}</div><small>offene Ideen</small></div><div class="glas"><div class="zahl">${D.projekte.length}</div><small>Projekte</small></div></div>
 <h2>Wichtigste Projekte</h2><div class="raster">${top.map(kachel).join("")||'<div class="leer">–</div>'}</div>
 <h2>Wartet auf dich</h2>${w.slice(0,6).map((p,i)=>`<div class="glas zeile" style="--i:${i}"><span class="ampel" style="background:var(--gelb)"></span><div class="t"><b>${e(p.projekt)}</b> – ${e(p.wartet_auf)}</div></div>`).join("")||'<div class="leer">Nichts offen.</div>'}`},
projekte(){const l=D.projekte.filter(p=>filter==="alle"||p.status===filter).sort((a,b)=>rang(a)-rang(b));
 return `<div class="filter">${["alle","läuft","wartet","pausiert","fertig"].map(f=>`<button data-f="${f}" class="${f===filter?"an":""}">${f} ${f==="alle"?D.projekte.length:D.projekte.filter(p=>p.status===f).length}</button>`).join("")}</div><div class="raster">${l.map(kachel).join("")}</div>`},
wartet(){const l=D.projekte.filter(p=>!leer(p.wartet_auf)).sort((a,b)=>rang(a)-rang(b));
 return l.length?l.map((p,i)=>`<div class="glas zeile" style="--i:${i}"><span class="ampel" style="background:var(--gelb);margin-top:5px;box-shadow:0 0 10px var(--gelb)"></span><div class="t"><b>${e(p.projekt)}</b><br>${e(p.wartet_auf)}<small>Nächster Schritt: ${e(p.naechster_schritt)} · zuletzt ${e(p.zuletzt)}</small></div><div class="knoepfe"><button data-w="${D.projekte.indexOf(p)}">Weiter</button></div></div>`).join(""):'<div class="leer">Nichts offen.</div>'},
ideen(){if(!D.ideen_ok&&!D.ideen.length)return '<div class="leer">Ideen-Zentrale nicht erreichbar.</div>';
 const l=D.ideen.filter(i=>ideenFilter==="alle"||(ideenFilter==="offen")===!i.erledigt);
 const gr={};l.forEach(i=>(gr[i.projekt||"Ohne Projekt"]??=[]).push(i));
 return `<div class="glas neu"><textarea id="nt" rows="2" placeholder="Neue Idee … (tippen oder 🎤)"></textarea><div class="nz"><input id="np" list="pl" placeholder="Projekt (leer = automatisch)"><datalist id="pl">${(D.projektliste||[]).map(p=>`<option value="${e(p)}">`).join("")}</datalist><button id="nm" title="Diktieren">🎤</button><button class="haupt" id="ns">Speichern</button></div></div><div class="filter">${["offen","erledigt","alle"].map(f=>`<button data-if="${f}" class="${f===ideenFilter?"an":""}">${f}</button>`).join("")}</div>`+
 (Object.keys(gr).sort().map(k=>`<h2>${e(k)} · ${gr[k].length}</h2>`+gr[k].map((i,n)=>`<div class="glas zeile" style="--i:${n}"><div class="t">${e(i.text.length>300?i.text.slice(0,300)+"…":i.text)}<small>${e((i.zeit||"").slice(0,10))}${i.erledigt?" · erledigt":""}</small></div><div class="knoepfe"><button data-id="${e(i.id)}" data-e="${i.erledigt?0:1}">${i.erledigt?"offen":"✓ erledigt"}</button><button data-id="${e(i.id)}" data-d="1">🗑</button></div></div>`).join("")).join("")||'<div class="leer">Keine Ideen.</div>')},
mac(){const m=D.mac;if(!m||m.fehler)return '<div class="leer">Keine Mac-Daten.</div>';
 const bar=(t,w,farbe,txt)=>`<div class="glas balken"><div class="bk"><span>${t}</span><b>${txt}</b></div><div class="bg"><i style="width:${Math.min(100,Math.max(2,w))}%;background:var(--${farbe})"></i></div></div>`;
 const ramP=100*(1-m.ram_frei_gb/m.ram_gb),platP=100*(1-m.platte_frei_gb/m.platte_gb),cpuP=100*m.last[0]/m.kerne;
 const f=(p,g,r)=>p>=r?"rot":p>=g?"gelb":"gruen";
 const zl=a=>a.map(x=>`<div class="pz"><span>${e(x.name)}</span><b>${x.cpu!==undefined?x.cpu.toFixed(0)+" % · ":""}${x.ram_mb} MB</b></div>`).join("");
 return `<div class="stat"><div class="glas"><div class="zahl">${m.claude_sitzungen}</div><small>Claude-Sitzungen</small></div><div class="glas"><div class="zahl">${m.swap_mb>0?Math.round(m.swap_mb):0}</div><small>MB Swap</small></div><div class="glas"><div class="zahl">${m.autostart}</div><small>Autostarts</small></div><div class="glas"><div class="zahl" style="font-size:20px">${e(m.laufzeit)}</div><small>an seit</small></div></div>
 <div class="raster" style="margin-top:10px">${bar("Arbeitsspeicher belegt",ramP,f(ramP,75,90),`${(m.ram_gb-m.ram_frei_gb).toFixed(1)} von ${m.ram_gb} GB`)}${bar("Prozessor (Last / "+m.kerne+" Kerne)",cpuP,f(cpuP,70,100),m.last[0]+" · 5 Min "+m.last[1])}${bar("Festplatte belegt",platP,f(platP,80,90),`${m.platte_gb-m.platte_frei_gb} von ${m.platte_gb} GB · ${m.platte_frei_gb} frei`)}</div>
 <h2>Hinweise</h2>${m.hinweise.length?m.hinweise.map((h,i)=>`<div class="glas zeile" style="--i:${i}"><span class="ampel" style="background:var(--gelb);margin-top:5px"></span><div class="t">${e(h)}</div></div>`).join(""):'<div class="glas zeile"><div class="t">Alles im grünen Bereich.</div></div>'}
 <div class="raster"><div><h2>Größte CPU-Verbraucher</h2><div class="glas log">${zl(m.top_cpu)}</div></div><div><h2>Meiste Speicher (gruppiert)</h2><div class="glas log">${zl(m.ram_gruppen)}</div></div><div><h2>Platz im Home-Ordner</h2><div class="glas log">${m.groesse.map(g=>`<div class="pz"><span>${e(g.name)}</span><b>${g.gb} GB</b></div>`).join("")}</div></div></div>
 <p class="leer" style="padding:14px">${e(m.chip)} · nur gelesen, es wird nichts gelöscht.</p>`},
logbuch(){return `<div class="glas log">${LOG.map(l=>`<p><b>v${l[0]}</b> · ${l[1]}<br>${e(l[2])}</p>`).join("<br>")}<br><p style="color:var(--dim)">Daten: ${e(D.stand)} · Ideen: ${D.ideen_ok?"live":"nicht erreichbar"}<br><br>Code-App-Links (aus der App-Datei gelesen): <b>claude://code/new</b> (neue Sitzung) und claude://code/continue?session=last sind <b>bestätigt vorhanden</b>; ein Parameter für den <b>Ordner</b> wurde nicht gefunden (unbestätigt). „Weiter“ ohne Chat-Link kopiert den Startsatz und öffnet claude://code/new.</p></div>`}};
function zeige(){$("#titel").textContent=ANS.find(a=>a[0]===ans)[1];
 const i=$("#inhalt");i.innerHTML=D?V[ans]():'<div class="leer">Lade …</div>';i.classList.remove("seite-an");void i.offsetWidth;i.classList.add("seite-an");
 const bs=[...document.querySelectorAll("#leiste button")];bs.forEach(b=>b.classList.toggle("an",b.dataset.a===ans));
 const b=bs.find(b=>b.dataset.a===ans),z=$(".zeiger");if(b){z.style.left=b.offsetLeft+"px";z.style.width=b.offsetWidth+"px"}}
function bau(){$("#leiste").insertAdjacentHTML("beforeend",ANS.map(a=>`<button data-a="${a[0]}"><svg viewBox="0 0 24 24">${ICON[a[0]]}</svg>${a[1]}</button>`).join(""));
 $("#ver").textContent="v"+VERSION;
 document.addEventListener("click",ev=>{const t=ev.target.closest("button");if(!t)return;const d=t.dataset;
  if(d.a){ans=d.a;location.hash=ans;zeige();$("#seiten").scrollTop=0}
  else if(d.f){filter=d.f;zeige()}else if(d.if){ideenFilter=d.if;zeige()}
  else if(d.id&&d.e!==undefined)ideeAktion("PUT",d.id,{erledigt:d.e==="1"});
  else if(d.id&&d.d)ideeAktion("DELETE",d.id);
  else if(t.id==="ns")ideeNeu();else if(t.id==="nm")diktat();
  else if(d.w!==undefined)weiter(+d.w);
  else if(d.b!==undefined)bearbeiten(+d.b);
  else if(d.seg){t.parentNode.querySelectorAll("button").forEach(b=>b.classList.toggle("an",b===t))}
  else if(t.id==="bz")zu();else if(t.id==="bs")speichern();
  else if(d.k!==undefined){const p=D.projekte[+d.k];kopieren(`~/Downloads/claude/${p.ordner}/${p.datei}`,"Pfad kopiert")}
  else if(d.o!==undefined){const p=D.projekte[+d.o];kopieren(`~/Downloads/claude/${p.ordner}`,"Ordnerpfad kopiert")}});
 document.addEventListener("keydown",ev=>{const n=+ev.key-1;if(!$("#blatt").hidden||/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;if(ANS[n]&&!ev.metaKey&&!ev.ctrlKey){ans=ANS[n][0];zeige()}});
 addEventListener("resize",zeige)}
const LOKAL=["127.0.0.1","localhost"].includes(location.hostname)&&!location.search.includes("cloud=1");
const W="https://ideen-zentrale.mawo555.workers.dev";
function token(){try{return localStorage.getItem("cockpit-token")||JSON.parse(localStorage.getItem("ideen-zentrale-v1-srv")||"{}").token||""}catch(x){return ""}}
function api(pfad,opt={}){opt.headers=Object.assign({"content-type":"application/json"},opt.headers||{});
 if(LOKAL)return fetch("/api"+pfad,opt);opt.headers.authorization="Bearer "+token();return fetch(W+pfad,opt)}
function anmelden(){$("#inhalt").innerHTML=`<div class="glas neu" style="max-width:460px;margin:40px auto"><h3 style="margin-bottom:10px">Zugang</h3><p style="font-size:13px;color:var(--dim);margin-bottom:10px">Einmal das Token der Ideen-Zentrale eingeben (steht in der Ideen-App unter Einstellungen).</p><input id="tk" type="password" placeholder="Token"><div class="nz"><button class="haupt" id="tks">Speichern</button></div></div>`;
 $("#tks").onclick=()=>{localStorage.setItem("cockpit-token",$("#tk").value.trim());laden()}}
async function ideenNeuLaden(){try{const j=await (await api("/ideen")).json();D.ideen=j.ideen;D.projektliste=j.projekte;D.ideen_ok=true}catch(x){}}
async function ideeAktion(m,id,b){try{const r=await api("/ideen/"+id,{method:m,body:b?JSON.stringify(b):undefined});if(!r.ok)throw 0;await ideenNeuLaden();toast(m==="DELETE"?"Gelöscht":"Gespeichert");zeige()}catch(x){toast("Speichern nicht möglich")}}
async function ideeNeu(){const t=$("#nt").value.trim();if(!t)return;try{const r=await api("/ideen",{method:"POST",body:JSON.stringify({text:t,projekt:$("#np").value.trim()||undefined})});if(!r.ok)throw 0;await ideenNeuLaden();toast("Idee gespeichert");zeige()}catch(x){toast("Speichern nicht möglich")}}
let bi=-1;
function seg(name,werte,akt){return `<div class="seg" data-name="${name}">${werte.map(w=>`<button data-seg="${e(w[0])}" class="${w[0]===akt?"an":""}">${e(w[1])}</button>`).join("")}</div>`}
function bearbeiten(i){bi=i;const p=D.projekte[i],b=$("#blatt");
 const st=["läuft","wartet","pausiert","fertig"].map(s=>[s,s]);if(!st.some(s=>s[0]===p.status))st.push([p.status,p.status]);
 b.innerHTML=`<div class="glas" role="dialog" aria-label="Projekt bearbeiten"><h3>${e(p.projekt)}</h3>
 <label>Status</label>${seg("status",st,p.status)}
 <label>Priorität</label>${seg("prioritaet",[["1","1 hoch"],["2","2 mittel"],["3","3 niedrig"]],p.prioritaet)}
 <label>Nächster Schritt</label><input id="bn" maxlength="300" value="${e(leer(p.naechster_schritt)?"":p.naechster_schritt)}">
 <label>Wartet auf (leer = nichts)</label><input id="bw" maxlength="300" value="${e(leer(p.wartet_auf)?"":p.wartet_auf)}">
 <div class="nz"><button id="bz">Abbrechen</button><button class="haupt" id="bs">Speichern</button></div></div>`;
 b.hidden=false;b.onclick=ev=>{if(ev.target===b)zu()}}
function zu(){$("#blatt").hidden=true;bi=-1}
async function speichern(){const p=D.projekte[bi];if(!p)return;const a={};
 const wahl=n=>{const x=$(`#blatt .seg[data-name="${n}"] .an`);return x?x.dataset.seg:""};
 const neu={status:wahl("status"),prioritaet:wahl("prioritaet"),naechster_schritt:$("#bn").value.trim()||"–",wartet_auf:$("#bw").value.trim()||"–"};
 for(const k in neu)if(neu[k]&&String(neu[k])!==String(p[k]??"–"))a[k]=neu[k];
 if(!Object.keys(a).length){zu();return}
 try{const r=await api(LOKAL?"/stand":"/aktionen",{method:"POST",body:JSON.stringify({ordner:p.ordner,datei:p.datei,aenderungen:a})});
  const j=await r.json();if(!r.ok)throw new Error(j.fehler||r.status);
  Object.assign(p,a);if(!LOKAL)p.offen=true;zu();zeige();toast(LOKAL?"Gespeichert in "+p.datei:"Gespeichert – Mac übernimmt in ≤10 Min")}
 catch(x){toast("Nicht gespeichert: "+x.message)}}
document.addEventListener("keydown",ev=>{if(ev.key==="Escape"&&!$("#blatt").hidden)zu()});
function diktat(){const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R){toast("Diktat nicht unterstützt");return}const r=new R();r.lang="de-DE";r.onresult=ev=>{$("#nt").value+=(($("#nt").value?" ":"")+ev.results[0][0].transcript)};r.onerror=()=>toast("Diktat fehlgeschlagen");r.start();toast("Sprich jetzt …")}
async function laden(){const s=$("#status");
 if(!LOKAL&&!token()){anmelden();return}
 try{let r=LOKAL?await fetch("daten.json?"+Date.now()):await api("/cockpit");if(r.status===401){localStorage.removeItem("cockpit-token");anmelden();return}
  D=await r.json();if(!LOKAL){D.ideen=D.ideen||[];D.ideen_ok=false}const alt=(Date.now()-new Date(D.stand.replace(" ","T")))/60000;
  s.className="status "+(alt>30?"alt":"ok");$("#stand").textContent="Stand "+D.stand.slice(11,16)}
 catch(x){s.className="status";$("#stand").textContent="keine Daten"}
 if(D&&!(ans==="ideen"&&document.activeElement&&document.activeElement.id==="nt")){await ideenNeuLaden();zeige()}}
bau();const h=location.hash.slice(1);if(ANS.some(a=>a[0]===h))ans=h;laden();setInterval(laden,120000);
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
