/* Tunesien-Planer – Inhalte. Stand der Recherche: 15.12.2026.
   q: 2 = zwei unabhängige Quellen, 1 = eine Quelle, 0 = unbestätigt */
window.INHALT = {
stand: "15.12.2026 (überarbeitet nach Fable-Prüfung)",
feiertage: [["2027-07-25","Tag der Republik"],["2027-08-13","Tag der Frau"],["2027-08-14","Mawlid (vorläufig)"]],

/* ---------- Checkliste mit Fristen (t = Tage relativ zur Fährabfahrt Genua) ---------- */
aufgaben: [
 {id:"faehre-buchen", t:-200, kat:"Fähre", titel:"Fähre Genua–Tunis buchen (hin + zurück)", text:"GNV-Buchungen für Sommer 2027 sind seit 12.10.2026 offen. Früh buchen, Preise steigen. Als Wohnmobil/Camper buchen, nicht als Fracht (Fahrzeugschein „Wohnmobil“ bereithalten). Länge, Höhe, Breite vorher messen, mit Ersatzrad und Dachlast. Gasanlage bei Buchung angeben.", q:1, quelle:"https://www.aferry.com/it-it/ferry-deals/ixqfq5/gnv-aprono-le-prenotazioni-per-lestate-2027/"},
 {id:"pass", t:-180, kat:"Papiere", titel:"Reisepässe prüfen (beide)", text:"Nur Reisepass, Personalausweis reicht nicht. Mindestens 6 Monate gültig ab Einreise (GNV nennt 3, AA und ADAC 6 Monate: 6 nehmen). Neuer Pass dauert einige Wochen.", q:2, quelle:"https://www.auswaertiges-amt.de/de/service/laender/tunesien-node/tunesiensicherheit/219024"},
 {id:"gnv-fragen", t:-150, kat:"Fähre", titel:"GNV schriftlich fragen: Gas, Strom, Akkus", text:"Darf die Gasflasche an Bord bleiben (Ventil zu)? Dürfen Kühlschrank, Wechselrichter und Lithium-Akkus in der Garage anbleiben? Höhen-/Längenkategorie für Maggie? Antworten aufheben. Tel. +39 010 2094591.", q:1, quelle:"https://www.gnv.it/en/ports/liguria/genoa"},
 {id:"versicherung", t:-120, kat:"Papiere", titel:"Grüne Karte: Tunesien (TN) nicht durchgestrichen?", text:"Beim Kfz-Versicherer klären. Ist TN gestrichen, gibt es am Hafen nur eine teurere Grenzversicherung (nur Haftpflicht). Grüne Karte ausdrucken.", q:2, quelle:"https://www.ace.de/reisen/reiseinformation/laenderinformationen/tunesien/"},
 {id:"kv", t:-120, kat:"Papiere", titel:"Auslandskrankenversicherung mit Rücktransport", text:"Gilt sie außerhalb der EU, auch in Tunesien? Rücktransport eingeschlossen?", q:2, quelle:"https://www.auswaertiges-amt.de/de/service/laender/tunesien-node/tunesiensicherheit/219024"},
 {id:"verboten", t:-120, kat:"Technik", titel:"Entscheiden: Drohne, Funkgeräte, Starlink", text:"Drohne: verboten (AA). Walkie-Talkies/Funk: verboten laut ACE. Satellitenempfänger: genehmigungspflichtig (ADAC); Starlink hat in Tunesien keine Zulassung (2 Berichte). Empfehlung: Drohne und Funkgeräte daheim lassen. Starlink Mini vorab klären oder abbauen, Plan B ist eine tunesische SIM.", q:2, quelle:"https://www.adac.de/reise-freizeit/reiseplanung/reiseziele/tunesien/einreise-zoll/"},
 {id:"halter", t:-90, kat:"Papiere", titel:"Halter = Fahrer? Sonst französische Vollmacht", text:"Fahrzeugpapiere müssen auf den Fahrer lauten. Sonst Vollmacht des Halters, am besten auf Französisch, teils notariell beglaubigt.", q:2, quelle:"https://hummelnimarsch.de/einreise-nach-tunesien-mit-dem-wohnmobil/"},
 {id:"ifs", t:-90, kat:"Papiere", titel:"Internationaler Führerschein (empfohlen)", text:"Deutscher Führerschein reicht laut ACE. ACV und TCS empfehlen den internationalen zusätzlich. Gibt es bei der Führerscheinstelle. Für 7,49 t ist Klasse C1 nötig.", q:2, quelle:"https://www.ace.de/reisen/reiseinformation/laenderinformationen/tunesien/"},
 {id:"impfung", t:-90, kat:"Gesundheit", titel:"Impfungen beim Hausarzt prüfen", text:"Keine Pflichtimpfung. AA empfiehlt Hepatitis A, bei langem Aufenthalt auch Tollwut. Standardimpfungen (Tetanus) auffrischen.", q:1, quelle:"https://www.auswaertiges-amt.de/de/service/laender/tunesien-node/tunesiensicherheit/219024"},
 {id:"schweiz-verbot", t:-60, kat:"Anreise", titel:"Schweiz: Fahrverbote für Maggie klären", text:"Für Fahrzeuge über 3,5 t gilt in der Schweiz ein Nacht- (22–5 Uhr) und Sonntagsfahrverbot. Ob es für Wohnmobile gilt, ist nicht belegt. Bei ASTRA oder Kanton Graubünden schriftlich fragen. Tempo über 3,5 t: 80, Autobahn 100. Unterlegkeil und Feuerlöscher sind Pflicht.", q:1, quelle:"https://www.astra.admin.ch/astra/de/home/fachleute/fahrzeuge/sonderbewilligungen/sonntags-nachtfahrten.html"},
 {id:"umweltzone", t:-60, kat:"Anreise", titel:"Umweltzonen auf der Route prüfen", text:"Diesel von 1989 bekommt keine Plakette. Hat Maggie ein H-Kennzeichen? Dann frei. Sonst Route um aktive Umweltzonen planen. Mailand (Area B) ist für Euro-0-Diesel gesperrt: Mailand umfahren. Laut Fable-Prüfung gelten auch in Lombardei, Piemont und Genua werktags Fahrverbote für alte Diesel (Autobahnen meist frei): betrifft evtl. Stopp Dorno und Stellplatz Genua. Ausnahme für historische Fahrzeuge klären.", q:1, quelle:"https://www.comune.milano.it/en/aree-tematiche/mobilita/area-b/area-b-veicoli-che-non-possono-entrare"},
 {id:"karte", t:-45, kat:"Geld", titel:"Bankkarte für Afrika freischalten, Euro-Bargeld", text:"Manche Karten sind außerhalb Europas gesperrt. Am Automaten waren laut Bericht nur 300 TND auf einmal möglich. Dinar dürfen nicht ein- oder ausgeführt werden. Tunesien liegt außerhalb der EU-Roamingzone: Datenroaming aus.", q:1, quelle:"https://7globetrotters.de/einreise-tunesien-wohnmobil"},
 {id:"rokhsati", t:-30, kat:"Papiere", titel:"Fahrzeug online anmelden (Rokhsati) und ausdrucken", text:"Antrag „Rokhsati“ auf douane.gov.tn ausfüllen, Übersicht ausdrucken und an Bord beim Zollschalter vorlegen. Gedacht vor allem für Auslandstunesier, für Touristen nennen es Blogs: freiwillig, schadet nicht.", q:1, quelle:"https://idaraty.tn/public/fr/procedures/autorisation-de-circulation-rokhsati"},
 {id:"esim", t:-30, kat:"Technik", titel:"eSIM für Tunesien kaufen (Plan B)", text:"Eine deutsche eSIM (rund 10 € für 10 GB) funktionierte bei Ankunft (Bericht). Vor Ort: Ooredoo-Touristen-SIM 30 TND für 10 GB, Pass nötig.", q:1, quelle:"https://www.roafly.com/de/blog/tunisia-sim-card"},
 {id:"faehrmodus", t:-30, kat:"Maggie", titel:"Fähr-Modus in Maggie proben (nach Absprache)", text:"24 Stunden zu Hause testen: was läuft, wie viel Strom fehlt. Nur nach Absprache mit Matze (Regel: keine Verbraucher-Tests ohne Absprache).", q:0, quelle:""},
 {id:"wartung", t:-21, kat:"Maggie", titel:"Maggie warten: Öl, Filter, Reifen, Bremsen", text:"Dieselfilter und Keilriemen als Ersatz mitnehmen. Große Mengen Ersatzteile sind beim Zoll genehmigungspflichtig: nur wenige Teile.", q:1, quelle:"https://www.adac.de/reise-freizeit/reiseplanung/reiseziele/tunesien/einreise-zoll/"},
 {id:"psva", t:-7, kat:"Maut", titel:"Schweiz: Schwerverkehrsabgabe (PSVA) in der App „Via“ lösen", text:"Für Fahrzeuge über 3,5 t statt Vignette. 3,25 CHF je Tag, mindestens 25 CHF (je angefangener Kalendertag). Es soll auch einen 10-Tage-Pass (ca. 32,50 CHF, Tage frei wählbar binnen eines Jahres) geben, der Hin- und Rückweg abdeckt: in der App prüfen, nicht bestätigt. Vor der Einreise zahlen, sonst Nachzahlung plus Buße.", q:1, quelle:"https://www.bazg.admin.ch/de/pauschale-schwerverkehrsabgabe-psva-fuer-im-ausland-immatrikulierte-fahrzeuge"},
 {id:"drucken", t:-7, kat:"Papiere", titel:"Mappe drucken: alles in Papier", text:"Fährbuchung, Rokhsati, Grüne Karte, Versicherungen, Pass- und Fahrzeugschein-Kopien, Adresse eines Campingplatzes (für die Einreisekarte), ggf. Vollmacht.", q:1, quelle:"https://7globetrotters.de/einreise-tunesien-wohnmobil"},
 {id:"medis", t:-7, kat:"Gesundheit", titel:"Medikamente in Originalpackung + Arztbrief", text:"Reiseapotheke auffüllen. Medikamente in Originalverpackung, bei verschreibungspflichtigen Rezept oder Arztbrief.", q:1, quelle:"https://www.lemagvoyage.fr/tunisie/objets-interdits-tunisie-drone-vape-alcool-medicaments-nourriture/"},
 {id:"offline", t:-5, kat:"Technik", titel:"Offline-Karten laden, diese App einmal öffnen", text:"Tunesien offline laden: am besten Organic Maps (kostenlos, ganz offline, nimmt den GPX-Export dieser App), dazu Google Maps offline. Diese App einmal mit Netz öffnen und zum Home-Bildschirm hinzufügen, dann läuft sie offline. Sicherung der App erstellen.", q:0, quelle:""},
 {id:"losfahren", t:-3, kat:"Anreise", titel:"Losfahren (ca. 3 Tage bis Genua)", text:"2026: Brandenburg – Neu-Ulm – Thusis (San Bernardino) – Genua in 3 Tagen. In Italien nicht volltanken: Diesel in Tunesien rund 2,21 TND/l.", q:1, quelle:""},
 {id:"genua-nacht", t:-1, kat:"Anreise", titel:"Übernachten nahe Hafen Genua", text:"Stellplatz Marina-Park, Via della Marina 6 (44.40358, 8.93031), ca. 30 €/Nacht, 5–10 Min zum Hafen.", q:1, quelle:"https://www.promobil.de/stellplatz/stellplatz-marina-park-588f1d2f721d54a52815ccc6.html"},
 {id:"checkin", t:0, kat:"Fähre", titel:"Check-in Genua: 5 h vorher da sein, schließt 1 h vorher", text:"GNV rät, 5 h vor Abfahrt da zu sein; Check-in schließt 60 Min vorher. Es gelten die Zeiten auf dem Ticket. Check-in und Passkontrolle für Tunis am Ponte Caracciolo (1. Stock). Datenroaming aus, bevor das Schiff ablegt (Bordnetz über Satellit, teuer). Gas zu, Fähr-Modus an, Handgepäck packen.", q:2, quelle:"https://www.gnv.it/en/ports/liguria/genoa"},
 {id:"anbord", t:0, kat:"Fähre", titel:"An Bord: Formulare und Zoll erledigen", text:"Einreisekarte und Fahrzeugformular (Französisch/Arabisch) ausfüllen, Rokhsati-Ausdruck am Zollschalter an Bord zeigen. Polizeischlange früh anstellen.", q:2, quelle:"https://idaraty.tn/public/fr/procedures/autorisation-de-circulation-rokhsati"},
 {id:"ankunft", t:1, kat:"Tunesien", titel:"Ankunft La Goulette: Zoll, Geld, SIM, Tanken", text:"Abfertigung im Hafen etwa 2 Stunden (Bericht). Carte de visiteur und Fahrzeugzettel gut aufheben, bei Ausreise abgeben. Wer Euro über 5.000 TND Gegenwert (ca. 1.500 €) wieder ausführen will, muss sie schon bei der Einreise deklarieren (AA). Danach Geldautomat, SIM, Tankstelle.", q:1, quelle:"https://hummelnimarsch.de/einreise-nach-tunesien-mit-dem-wohnmobil/"},
 {id:"kasko", t:-120, kat:"Papiere", titel:"Kasko und Schutzbrief für Tunesien prüfen", text:"Die Grüne Karte deckt nur Haftpflicht. Kasko gilt oft nur in Europa. Schutzbrief: gilt er in Tunesien, bis 7,5 t und für Maggies Maße? Wer birgt einen Lkw vor Ort? Nummer in die App (Notfall) eintragen.", q:0, quelle:""},
 {id:"c1", t:-90, kat:"Papiere", titel:"Führerschein C1: Ablaufdatum prüfen", text:"Feld 11 im Führerschein. Neuere C1-Klassen gelten 5 Jahre. Für 7,49 t ist C1 nötig.", q:0, quelle:""},
 {id:"hu-gas", t:-60, kat:"Maggie", titel:"HU und Gasprüfung bis nach der Rückkehr gültig?", text:"Über 3,5 t ist die HU jährlich fällig. Gasprüfbescheinigung in die Papiermappe.", q:0, quelle:""},
 {id:"wiegen", t:-30, kat:"Maggie", titel:"Reisefertig wiegen (Gesamtgewicht und Achslasten)", text:"Mit vollem Wasser und Diesel auf eine öffentliche Waage. Über 7,5 t fallen C1, Mautfreiheit und Fahrverbots-Ausnahmen weg. Wiegeschein mitnehmen.", q:0, quelle:""},
 {id:"reifen", t:-30, kat:"Maggie", titel:"Reifen und Kühlung für 40 °C prüfen", text:"Reifenalter (DOT), Risse, Ersatzrad, Luftdruck Straße/Sand notieren. Kühlsystem: Schläuche, Lüfter, Kühlmittel.", q:0, quelle:""},
 {id:"elefand", t:-14, kat:"Papiere", titel:"In die Krisenvorsorgeliste „Elefand“ des AA eintragen", text:"Kostenlos, damit die Botschaft euch im Notfall erreicht.", q:1, quelle:"https://www.auswaertiges-amt.de/de/service/laender/tunesien-node/tunesiensicherheit/219024"},
 {id:"sicherung", t:-2, kat:"Technik", titel:"Sicherung dieser App speichern", text:"Startseite → App → Sicherung speichern (in Dateien/iCloud).", q:0, quelle:""},
 {id:"rueck-checkin", t:24, kat:"Rückreise", titel:"Rückfähre Tunis: Check-in öffnet 8 h, schließt 3 h vorher", text:"Das Datum stellst du oben unter „Rückfahrt“ ein. Dinar vorher ausgeben (Ausfuhr verboten), Fahrzeugzettel abgeben, EU-Freimengen beachten.", q:1, quelle:"https://www.gnv.it/en/ports/tunisia/tunis", rueck:true}
],

/* ---------- Packliste ---------- */
packen: [
 {kat:"Papiere & Geld", d:["Reisepässe (beide)","Führerschein + internationaler Führerschein","Fahrzeugschein (Original) + Kopie","Grüne Karte (Ausdruck)","Fährbuchung (Ausdruck)","Rokhsati-Ausdruck","Vollmacht Halter (falls nötig, französisch)","Auslandskrankenversicherung (Karte + Nummer)","Impfpass","Euro bar (kleine Scheine)","2 Bankkarten (für Afrika freigeschaltet)","Passfotos (Reserve)","Adresse Campingplatz für Einreisekarte","Kopien getrennt von den Originalen","Wiegeschein","Devisen-Deklaration (falls über 5.000 TND Gegenwert)"]},
 {kat:"Fähre: Handgepäck (Garage zu!)", d:["Essen + Wasser für 24 h","Pulli/Jacke (Klimaanlage)","Ladekabel + Powerbank","Medikamente des Tages","Papiermappe + Kugelschreiber","Kopfhörer, Buch","Schlafmaske, Ohrstöpsel","Zahnbürste, Handtuch"]},
 {kat:"Maggie: Technik & Bergen", d:["Sandbleche","Schaufel","Kompressor + Reifendruckmesser","Abschleppgurt + Schäkel","Wagenheber für 7,5 t + Unterlegholz","Unterlegkeile (TCS: für Schweiz nennen)","Feuerlöscher (TCS: für Schweiz nennen)","Warndreieck + Warnwesten","Dieselfilter + Vorfilter Ersatz","Keilriemen Ersatz","Sicherungen 24 V, Kabel, Isolierband","Motoröl 5 l","Kühlwasser","Werkzeug + Kabelbinder + Panzerband","Starthilfekabel","Ersatzschläuche/Reifenflickzeug","Ersatzrad + Radmutternschlüssel mit Verlängerung","Starthilfe für 24 V","Luftfilter Ersatz (Staub)","Kühlerschläuche + Schellen","Warntafel rot-weiß 50×50 (Italien, bei Heckträger)"]},
 {kat:"Wasser & Versorgung", d:["Wasserkanister (Reserve)","Trinkwasserfilter / Micropur","Wasserschlauch + Adapter-Set","Gasflasche voll + Adapter","Kocher-Reserve","Müllbeutel"]},
 {kat:"Hitze & Schlaf", d:["Sonnensegel / Markise prüfen","Ventilator 24 V","Moskitonetze","Leichte Bettwäsche","Kühlakkus"]},
 {kat:"Gesundheit", d:["Reiseapotheke (Durchfall, Schmerz, Fieber)","Elektrolyte","Sonnencreme LSF 50 + After-Sun","Mückenschutz","Desinfektion + Pflaster","Verschreibungspflichtige Medikamente + Arztbrief"]},
 {kat:"Kleidung", d:["Leichte, lange Kleidung (Schultern/Knie bedeckt für Städte)","Sonnenhut","Badesachen","Badeschuhe","Sandalen + feste Schuhe","Pulli für Abende/Fähre"]},
 {kat:"Kommunikation", d:["eSIM / SIM-Plan","Handyhalter + Ladekabel 24 V","Offline-Karten geladen","Übersetzer-App (Französisch/Arabisch) offline"]},
 {kat:"Küche", d:["Vorräte für 3 Tage","Kaffee","Gewürze","Kühlboxen geprüft"]},
 {kat:"NICHT mitnehmen", warn:true, d:["Drohne (verboten, AA)","Funkgeräte / Walkie-Talkies (verboten, ACE)","Starlink: nur nach Klärung (genehmigungspflichtig)","Tunesische Dinar (Ein- und Ausfuhr verboten)","Große Mengen Ersatzteile","Fernglas: kann beschlagnahmt werden (AA, 1 Quelle)","Waffen, Messer über Taschenmesser"]}
],

/* ---------- Wissen ---------- */
wissen: [
 {id:"faehre", t:"Fähre & Schiff", icon:"schiff", abschnitte:[
  {h:"La Suprema (GNV)", p:[
   ["Gebaut 2003, 211,5 m lang, 30,4 m breit, Flagge Italien.",2,"https://www.vesselfinder.com/vessels/details/9214288"],
   ["Rund 2.920 Passagiere, 567 Kabinen.",2,"https://en.wikipedia.org/wiki/MS_La_Suprema"],
   ["Platz für ca. 984 Pkw bzw. 185 Lkw-Auflieger, gut 2.800 Spurmeter.",1,"https://www.cruisemapper.com/ships/GNV-La-Suprema-ferry-1927"],
   ["Kennungen für Live-Ortung: IMO 9214288, MMSI 247083700.",2,"https://www.vesselfinder.com/vessels/details/9214288"],
   ["Im Dezember 2026 fährt sie Genua–Tunis. Welches Schiff im Sommer 2027 fährt, ist noch offen.",1,"https://www.traghetti.com/grandi-navi-veloci/genova-tunisi"]]},
  {h:"Fahrplan & Dauer", p:[
   ["Muster: 3 bis 4 Abfahrten pro Woche, meist Mo, Mi, Sa, Abfahrt zwischen 13 und 22:30 Uhr.",2,"https://www.pincamp.de/magazin/ratgeber/reisehinweise-faehren/mit-der-faehre-von-genua-nach-tunis"],
   ["Dauer rund 23–24 Stunden.",2,"https://www.gnv.it/en/ferries-destinations/tunisia"],
   ["Daneben fährt CTN (Tanit, Carthage) die gleiche Strecke.",2,"https://www.aferry.com/de-de/genoa-tunis/"],
   ["Sommerfahrplan 2027: Buchung seit 12.10.2026 offen, genaue Zeiten nach Buchung.",1,"https://www.aferry.com/it-it/ferry-deals/ixqfq5/gnv-aprono-le-prenotazioni-per-lestate-2027/"]]},
  {h:"Häfen & Check-in", p:[
   ["Genua: Terminal Traghetti, Hafeneinfahrt Varco Albertazzi. Check-in für Tunis mit Passkontrolle am Ponte Caracciolo, 1. Stock.",1,"https://www.gnv.it/en/ports/liguria/genoa"],
   ["Genua: Check-in öffnet 5 h vor Abfahrt, schließt 60 Min vorher. Empfehlung: mindestens 4 h vorher da sein.",2,"https://www.gnv.it/en/ports/liguria/genoa"],
   ["Tunis La Goulette: Check-in öffnet 8 h vor Abfahrt, schließt 3 h vorher.",1,"https://www.gnv.it/en/ports/tunisia/tunis"]]},
  {h:"An Bord", p:[
   ["Restaurant à la carte, Self-Service, Pizzeria, mehrere Bars, Kino, Pool (saisonal), Fitness, Shops, Kinderbereich.",1,"https://www.cruisemapper.com/ships/GNV-La-Suprema-ferry-1927"],
   ["Auf der Tunis-Linie: Sessel, Kabinen (innen, außen, Suite), Halal-Menüs, Gebetsräume.",2,"https://www.gnv.it/en/ferries-destinations/tunisia"],
   ["Haustiere: eigene Bereiche und Haustier-Kabinen.",2,"https://www.gnv.it/en/ferries-destinations/tunisia"],
   ["WLAN an Bord: ob kostenlos, unklar. Auf See meist schwach.",0,""],
   ["Während der Fahrt kein Zugang zur Garage.",1,"https://www.ferryhopper.com/it/blog/featured/italy-tunisia-ferry-travel-with-car-guide"]]},
  {h:"Fahrzeug an Bord", p:[
   ["Gasflaschen: Angaben widersprüchlich (Callcenter: nicht erlaubt; Vielfahrer: Ventil zu genügt). Schriftlich bei GNV klären.",1,"https://www.ferryhopper.com/it/blog/featured/italy-tunisia-ferry-travel-with-car-guide"],
   ["Strom für den Kühlschrank in der Garage: laut Forum keiner. Maggie muss es allein schaffen (Fähr-Modus, ca. 4,8 kWh in 24 h geschätzt).",1,""],
   ["Am Deckende parken hilft, früher herauszukommen (Bericht).",1,"https://7globetrotters.de/einreise-tunesien-wohnmobil"]]},
  {h:"Tipps", p:[
   ["Handgepäck wie für einen Tag ohne Auto: Essen, Wasser, Pulli, Ladekabel, Medikamente.",0,""],
   ["Verspätungen von mehreren Stunden kommen vor.",1,"https://www.horizonsunlimited.com/hubb/north-africa/tunisia-92358-2-print?pp=100"],
   ["2026 habt ihr Genua am 06.07. abends verlassen und wart am 07.07. mittags in La Goulette (eure Fotos).",2,""]]}
 ]},
 {id:"einreise", t:"Einreise & Zoll", icon:"pass", abschnitte:[
  {h:"Personen", p:[
   ["Nur Reisepass, kein Personalausweis. Mindestens 6 Monate gültig.",2,"https://www.adac.de/reise-freizeit/reiseplanung/reiseziele/tunesien/einreise-zoll/"],
   ["Kein Visum für Urlaub (AA/ADAC: bis 120 Tage, andere: 90 Tage). Für 3–4 Wochen egal.",2,"https://www.auswaertiges-amt.de/de/service/laender/tunesien-node/tunesiensicherheit/219024"],
   ["Einreisekarte („Carte de visiteur“) bis zur Ausreise aufheben.",2,"https://www.adac.de/reise-freizeit/reiseplanung/reiseziele/tunesien/einreise-zoll/"],
   ["Unterkunftsadresse wird gefragt: Adresse eines Campingplatzes genügte.",1,"https://7globetrotters.de/einreise-tunesien-wohnmobil"]]},
  {h:"Fahrzeug", p:[
   ["Vorübergehende Einfuhr bis 3 Monate, Eintrag im Pass. Fahrzeugzettel bei Ausreise abgeben. Maggie muss mit euch wieder ausreisen.",2,"https://www.ace.de/reisen/reiseinformation/laenderinformationen/tunesien/"],
   ["Online-Antrag „Rokhsati“ (douane.gov.tn) ausdrucken und an Bord beim Zoll vorzeigen.",2,"https://idaraty.tn/public/fr/procedures/autorisation-de-circulation-rokhsati"],
   ["Gebühr für das Fahrzeug: 30 TND (ältere Angabe).",1,"https://www.tunispro.de/tunesien/zoll-pkw-in-tunesien.htm"],
   ["Papiere auf den Fahrer, sonst Vollmacht (französisch).",2,"https://hummelnimarsch.de/einreise-nach-tunesien-mit-dem-wohnmobil/"],
   ["Grüne Karte gilt nur, wenn TN nicht gestrichen ist. Sonst Grenzversicherung am Hafen.",2,"https://www.ace.de/reisen/reiseinformation/laenderinformationen/tunesien/"],
   ["Abfertigung in La Goulette etwa 2 Stunden, mehrere Stationen, Scanner möglich.",1,"https://hummelnimarsch.de/einreise-nach-tunesien-mit-dem-wohnmobil/"]]},
  {h:"Freimengen Einreise Tunesien (je Person ab 18)", p:[
   ["200 Zigaretten oder 100 Zigarillos oder 50 Zigarren oder 500 g Tabak (ACE: 400 g).",2,"https://www.adac.de/reise-freizeit/reiseplanung/reiseziele/tunesien/einreise-zoll/"],
   ["1 Liter Spirituosen über 25 % oder 2 Liter unter 25 %.",2,"https://www.adac.de/reise-freizeit/reiseplanung/reiseziele/tunesien/einreise-zoll/"]]},
  {h:"Verboten oder heikel", p:[
   ["Drohnen: verboten, Einfuhr kann Spionageverdacht auslösen.",2,"https://www.auswaertiges-amt.de/de/service/laender/tunesien-node/tunesiensicherheit/219024"],
   ["Satellitenempfänger/Telekommunikationsgeräte: genehmigungspflichtig. Starlink nicht zugelassen.",2,"https://www.adac.de/reise-freizeit/reiseplanung/reiseziele/tunesien/einreise-zoll/"],
   ["Walkie-Talkies/Funkgeräte, Waffen: verboten.",1,"https://www.ace.de/reisen/reiseinformation/laenderinformationen/tunesien/"],
   ["Ferngläser können beschlagnahmt werden.",1,"https://www.auswaertiges-amt.de/de/service/laender/tunesien-node/tunesiensicherheit/219024"],
   ["Gebrauchte Ersatzteile in größerer Menge: genehmigungspflichtig.",1,"https://www.adac.de/reise-freizeit/reiseplanung/reiseziele/tunesien/einreise-zoll/"],
   ["Wertvolle Kameras ggf. deklarieren.",1,"https://www.ace.de/reisen/reiseinformation/laenderinformationen/tunesien/"]]},
  {h:"Geld beim Zoll", p:[
   ["Tunesische Dinar: Ein- und Ausfuhr verboten.",2,"https://www.auswaertiges-amt.de/de/service/laender/tunesien-node/tunesiensicherheit/219024"],
   ["Devisen über 10.000 TND (rund 3.000 €) bei Einreise deklarieren (TCS nennt 20.000). Wer über 5.000 TND Gegenwert wieder ausführen will, muss bei Einreise deklarieren. Rücktausch nur mit Belegen.",2,"https://www.ace.de/reisen/reiseinformation/laenderinformationen/tunesien/"]]},
  {h:"Rückreise in die EU (je Person, Seeweg)", p:[
   ["Waren bis 430 € frei.",1,"https://www.adac.de/reise-freizeit/reiseplanung/reiseziele/tunesien/einreise-zoll/"],
   ["200 Zigaretten oder 250 g Tabak; 1 l Spirituosen über 22 % oder 2 l darunter; 4 l Wein; 16 l Bier.",1,"https://www.adac.de/reise-freizeit/reiseplanung/reiseziele/tunesien/einreise-zoll/"],
   ["Bargeld ab 10.000 € anmelden. Fleisch und Milchprodukte dürfen nicht in die EU.",0,""]]}
 ]},
 {id:"anreise", t:"Anreise & Maut", icon:"strasse", abschnitte:[
  {h:"Route 2026 (eure Fotos)", p:[
   ["Brandenburg – Bitterfeld – Neu-Ulm – Thusis (San Bernardino, Schweiz) – Dorno – Genua, 3 Tage (04.–06.07.).",2,""]]},
  {h:"Deutschland", p:[
   ["Lkw-Maut: Wohnmobile über 3,5 t mit fester Wohneinrichtung sind mautfrei. Zulassung „Wohnmobil“ mitführen.",1,"https://www.adac.de/news/wohnmobil-lkw-maut-ab-3-5-tonnen/"],
   ["Sonntags- und Ferienfahrverbot gilt für Lkw über 7,5 t und Lkw mit Anhänger, laut ADAC nicht für Wohnmobile.",1,"https://www.adac.de/verkehr/recht/verkehrsvorschriften-deutschland/sonn-und-feiertagsfahrverbot/"],
   ["Tempo über 3,5 t: außerorts 80, Autobahn 100 (als Wohnmobil bis 7,5 t).",1,"https://www.bussgeldkatalog.org/hoechstgeschwindigkeit-wohnmobil/"],
   ["Umweltzonen: Diesel 1989 ohne Plakette. Mit H-Kennzeichen frei, sonst Bußgeld (100 €, nicht bestätigt).",1,"https://de.wikivoyage.org/wiki/Umweltzonen"],
   ["Lkw-Überholverbot (Zeichen 277) und Durchfahrtverbot (Zeichen 253) gelten auch für Wohnmobile über 3,5 t. Autobahn: 50 m Abstand über 50 km/h.",0,""],
   ["Fahrtenschreiber: für privat genutztes Wohnmobil bis 7,5 t nicht nötig.",0,""]]},
  {h:"Schweiz", p:[
   ["Über 3,5 t: Pauschale Schwerverkehrsabgabe (PSVA) statt Vignette.",2,"https://www.bazg.admin.ch/de/pauschale-schwerverkehrsabgabe-psva-fuer-im-ausland-immatrikulierte-fahrzeuge"],
   ["3,25 CHF je angefangenem Kalendertag, mindestens 25 CHF. Zahlen in der App „Via“ vor der Einreise.",1,"https://www.adac.de/fahrzeugwelt/maut-vignette/schweiz/schwerverkehrsabgabe/"],
   ["Tempo über 3,5 t: 80, Autobahn 100. TCS nennt Unterlegkeil und Feuerlöscher (für ausländische Fahrzeuge evtl. keine Pflicht, trotzdem mitnehmen).",1,"https://www.tcs.ch/de/camping-reisen/camping-insider/ratgeber/reisevorbereitung/das-grosse-wohnmobil-1x1.php"],
   ["Nacht- und Sonntagsfahrverbot über 3,5 t: ob für Wohnmobile, ist unklar. Vorher klären.",0,"https://www.astra.admin.ch/astra/de/home/fachleute/fahrzeuge/sonderbewilligungen/sonntags-nachtfahrten.html"],
   ["San Bernardino-Tunnel: 6,6 km, Tempo 80, nachts gelegentlich gesperrt.",1,"https://www.astra.admin.ch/de/a13-san-bernardino-tunnel-naechtliche-sperrungen"]]},
  {h:"Italien", p:[
   ["Autobahn-Mautklasse B (2 Achsen, über 1,30 m hoch). Zahlung mit Karte oder bar.",1,"https://www.telepass.com/de/privati/servizi/telepedaggio/calcolo"],
   ["Kosten Chiasso–Genua grob 30–40 €, nicht bestätigt. Rechner: moveo.telepass.com.",0,"https://moveo.telepass.com/calcolo-pedaggio/autostrada-milano-genova-calcolo-pedaggio-distanza-costo-carburante-e-tempi-di-percorrenza/"],
   ["Mailand Area B: Euro-0-Diesel verboten. Mailand umfahren.",1,"https://www.comune.milano.it/en/aree-tematiche/mobilita/area-b/area-b-veicoli-che-non-possono-entrare"],
   ["Lombardei, Piemont, Genua: werktags tagsüber Fahrverbote für alte Diesel in vielen Gemeinden (Autobahnen ausgenommen). Vor der Reise prüfen.",0,""],
   ["Tempo Wohnmobil über 3,5 t: außerorts 80, Autobahn 100. Warnweste Pflicht, Warntafel bei Heckträger.",0,""]]},
  {h:"Kosten grob", p:[
   ["Maut hin und zurück: Deutschland 0 €, Schweiz ca. 50 CHF, Italien ca. 60–100 €. Zusammen etwa 130–170 €, Schätzung.",0,""]]},
  {h:"Tunesien", p:[
   ["Autobahnen A1 (Tunis–Sousse–Sfax–Gabès), A3, A4 (Bizerte). Maut bar in Dinar, Beträge klein (wenige Dinar).",1,"https://tollguru.com/tunisia-tolls-highways-concessionaires"],
   ["Mautstation Sousse wurde im Juli 2025 abgeschafft, Hergla kostet 2,5 TND (Pkw).",1,"https://www.webdo.tn/fr/actualite/national/peage-supprime-a-sousse-circulation-allegee-tarif-modifie/379763/"],
   ["A1 seit März 2026 bis in den Süden (Richtung Médenine) befahrbar laut Bericht. Nach Djerba geht es weiter über Römerdamm El Kantara oder Fähre Jorf–Ajim.",0,"https://fr.allafrica.com/stories/202603020307.html"]]}
 ]},
 {id:"unterwegs", t:"Unterwegs in Tunesien", icon:"kompass", abschnitte:[
  {h:"Verkehr", p:[
   ["Tempo: innerorts 50, außerorts 90 (Djerba 70), Autobahn 110.",2,"https://www.ace.de/reisen/reiseinformation/laenderinformationen/tunesien/"],
   ["Für Fahrzeuge über 3,5 t gelten evtl. niedrigere Limits.",0,""],
   ["Zeit: Tunesien UTC+1 ohne Sommerzeit, im Juli 1 Stunde hinter Deutschland/Italien.",0,""],
   ["Alkohol am Steuer: 0,0 Promille einhalten (Angaben 0,0 bis 0,3).",2,"https://www.tcs.ch/de/camping-reisen/reiseinformationen/laenderinfos/tunesien.php"],
   ["Viele Polizeikontrollen. Pass oder Kopie griffbereit, freundlich bleiben.",2,"https://www.auswaertiges-amt.de/de/service/laender/tunesien-node/tunesiensicherheit/219024"],
   ["Nicht fotografieren: Militär, Polizei, Regierungsgebäude.",2,"https://www.auswaertiges-amt.de/de/service/laender/tunesien-node/tunesiensicherheit/219024"],
   ["Nachts nicht fahren (Tiere, unbeleuchtete Fahrzeuge).",1,"https://www.tcs.ch/de/camping-reisen/reiseinformationen/laenderinfos/tunesien.php"]]},
  {h:"Sicherheit", p:[
   ["AA rät ab vom Gebiet südlich der Linie Nefta/Tozeur – Douz – Ksar Ghilane – Tataouine – Zarzis (rot auf der Karte).",2,"https://www.auswaertiges-amt.de/de/service/laender/tunesien-node/tunesiensicherheit/219024"],
   ["Ebenso vom Grenzgebirge zu Algerien (Ain Draham bis Kasserine), Jebel Chaambi, Selloum, Mghila und Wüstentouren auf eigene Faust.",2,"https://www.auswaertiges-amt.de/de/service/laender/tunesien-node/tunesiensicherheit/219024"],
   ["Grenze Libyen: ca. 20 km Militärzone, Ben Guerdane meiden.",1,"https://www.auswaertiges-amt.de/de/service/laender/tunesien-node/tunesiensicherheit/219024"],
   ["Online vorsichtig: Gesetz „Decree 54“ bestraft „Falschinformation“ hart.",1,"https://www.auswaertiges-amt.de/de/service/laender/tunesien-node/tunesiensicherheit/219024"]]},
  {h:"Stehen & Übernachten", p:[
   ["Frei stehen wird geduldet, aber Polizei fährt oft vorbei, nimmt Daten auf oder schickt weg (Bizerte, Beni Aouf, Aghir).",1,"https://park4night.com/en/place/577213"],
   ["In Häfen (Tabarka, Bizerte, Monastir) bei Polizei oder Hafenmeister anmelden, dann meist sicher.",1,"https://park4night.com/en/place/314955"],
   ["Im Juli Strände voll, laut, oft vermüllt. 2025 gingen Behörden gegen wildes Campen an Stränden (Nabeul) vor.",1,"https://fr.allafrica.com/stories/202507300258.html"],
   ["Sand: Maggie ist schwer. Erst zu Fuß prüfen. Aghir-Strand (Djerba) und Douz-Höfe sind für 7,5 t zu weich.",1,"https://park4night.com/en/place/410241"],
   ["Plan: je Etappe einen bezahlten Platz als Reserve.",0,""]]},
  {h:"Diesel & Tanken", p:[
   ["Diesel rund 2,21 TND/l (≈ 0,66 €). Für 2027 keine Erhöhung geplant (Agil-Chef, 11/2026).",2,"https://fr.allafrica.com/stories/202611180620.html"],
   ["Viele Tankstellen nehmen keine Karte: Bargeld bereithalten. Im Süden teils 100 km zwischen Tankstellen.",1,"https://generationvoyage.fr/camping-car-tunisie/"],
   ["Zwei Sorten: „Gasoil“ (normal) und „Gasoil sans soufre / 50“ (schwefelarm). Für Maggies Motor geht beides.",0,""],
   ["Karte zeigt rund 470 Tankstellen, Abdeckung lückenhaft (Agil, größtes Netz, ist unterrepräsentiert; Süden dünn). Bestand nicht garantiert.",1,""],
   ["Rückreise in die EU: Tankinhalt plus 10 l im Kanister abgabenfrei.",1,"https://www.adac.de/reise-freizeit/reiseplanung/reiseziele/tunesien/einreise-zoll/"]]},
  {h:"Fähren in Tunesien", p:[
   ["Kerkennah (Sfax – Sidi Youssef): ca. 1 h, im Sommer etwa 12 Abfahrten je Richtung. Fahrzeuge mind. 1 Tag vorher online buchen. Bei Wind Ausfälle. Lkw-Preis/Höhe vorher fragen.",1,"https://appsavvytraveller.com/sfax-to-kerkennah-ferry-guide/"],
   ["Djerba: Fähre Jorf–Ajim mit bis 3 h Wartezeit. Alternative Römerdamm El Kantara (2026 so gefahren).",1,"https://www.mediaterranee.com/1352026-bac-de-djerba-jusqua-3-h-dattente-le-pont-annonce-de-nouveau.html"]]},
  {h:"Einkaufen", p:[
   ["Große Ketten: Carrefour, Monoprix, Magasin Général, Géant, MG Maxi (auf der Karte).",1,""],
   ["Alkohol nur in bestimmten größeren Märkten. Freitags kein Verkauf: von Reiseseiten genannt, nicht bestätigt. Sicherheitshalber donnerstags kaufen.",1,"https://carthagemagazine.com/alcohol-in-tunisia/"],
   ["Trinkwasser: kein Leitungswasser trinken. 2026 Wasserknappheit gemeldet: großen Vorrat halten. Wasser-Zapfstelle Nabeul (trinkbar laut Reviews).",1,"https://www.france24.com/en/africa/20260907-tunisians-tell-story-their-summer-shortages"]]},
  {h:"Klima Juli (Richtwerte)", p:[
   ["Küste tagsüber meist 30–35 °C, im Süden und bei Wüstenwind (Chergui/Schirokko) deutlich über 40 °C. Wasser 25–28 °C.",0,""],
   ["Mittags Schatten suchen, viel trinken, Fahrten morgens.",0,""]]}
 ]},
 {id:"geld", t:"Geld & Handy", icon:"geld", abschnitte:[
  {h:"Geld", p:[
   ["Kurs 15.12.2026: 1 € ≈ 3,34 TND. 1 TND = 1.000 Millimes.",1,"https://www.wallstreet-online.de/devisen/euro-tunesischer-dinar-eur-tnd-kurs"],
   ["Geldautomaten in Städten. Karte vorher für Afrika freischalten. Abhebung teils nur 300 TND.",1,"https://7globetrotters.de/einreise-tunesien-wohnmobil"],
   ["Kartenzahlung in Städten zunehmend, auf dem Land bar.",1,"https://www.ace.de/reisen/reiseinformation/laenderinformationen/tunesien/"],
   ["Wechselbelege aufheben (Rücktausch nur damit).",2,"https://www.ace.de/reisen/reiseinformation/laenderinformationen/tunesien/"]]},
  {h:"Handy & Internet", p:[
   ["Ooredoo Touristen-SIM: 10 GB/30 Tage 30 TND, 25 GB 40 TND. Pass nötig. Auch Orange und Tunisie Telecom.",2,"https://wise.com/gb/blog/tunisia-sim-card"],
   ["Läden der Anbieter stehen auf der Karte (Filter „SIM“).",1,""],
   ["Starlink: in Tunesien nicht zugelassen, Mitnahme genehmigungspflichtig.",2,"https://carthagemagazine.com/starlink-in-tunisia/"],
   ["Roaming: Tunesien liegt außerhalb der EU-Roamingzone. Auf der Fähre Satelliten-Netz, sehr teuer: Datenroaming aus.",0,""]]}
 ]},
 {id:"notfall", t:"Notfall", icon:"notfall", abschnitte:[
  {h:"Nummern", p:[
   ["Polizei 197 · Rettung (SAMU) 190 · Feuerwehr 198.",2,"https://www.tcs.ch/de/camping-reisen/reiseinformationen/laenderinfos/tunesien.php"],
   ["Garde Nationale 193 (außerhalb der Städte, auch Unfälle auf Landstraßen). 112 ist evtl. kein offizieller Notruf.",0,""],
   ["Deutsche Botschaft Tunis: +216 71 143 200, Notfall außerhalb der Bürozeit +216 98 305 090. Impasse du Lac Windermere, Les Berges du Lac 1.",1,"https://www.auswaertiges-amt.de/de/service/laender/tunesien-node/tunesien/219028"],
   ["GNV Kundendienst: +39 010 2094591.",1,"https://www.gnv.it/en/ports/liguria/genoa"]]},
  {h:"Krankenhäuser", p:[
   ["Rund 220 Kliniken und Krankenhäuser auf der Karte (Filter „Klinik“). Private Kliniken in Sousse, Sfax, Tunis, Djerba gelten als besser.",1,""]]}
 ]},
 {id:"kalender", t:"Feiertage 2027", icon:"kalender", abschnitte:[
  {h:"Im Sommer 2027", p:[
   ["25. Juli (So): Tag der Republik.",2,"https://www.officeholidays.com/countries/tunisia/2027"],
   ["13. August (Fr): Tag der Frau.",2,"https://www.officeholidays.com/countries/tunisia/2027"],
   ["ca. 14. August: Mawlid (Geburtstag des Propheten), Datum vorläufig.",1,"https://lepetitjournal.com/tunis/comprendre-tunisie/jours-feries-2027-tunisie-461258"],
   ["Ramadan, Opferfest (16./17. Mai) und Islamisches Neujahr (6. Juni) liegen vor der Reise.",1,"https://www.officeholidays.com/countries/tunisia/2027"]]}
 ]},
 {id:"sprache", t:"Sätze", icon:"sprache", abschnitte:[
  {h:"Französisch (überall verstanden)", p:[
   ["Bonjour / Merci / S'il vous plaît – Hallo / Danke / Bitte",0,""],
   ["Le plein de gasoil, s'il vous plaît. – Volltanken Diesel, bitte.",0,""],
   ["Où est-ce qu'on peut dormir avec le camping-car ? – Wo können wir mit dem Wohnmobil übernachten?",0,""],
   ["Est-ce qu'on peut rester ici cette nuit ? – Dürfen wir heute Nacht hier stehen?",0,""],
   ["Le sol est dur ou mou ? – Ist der Boden fest oder weich?",0,""],
   ["J'ai besoin d'un mécanicien pour un camion. – Ich brauche einen Lkw-Mechaniker.",0,""],
   ["Où puis-je trouver de l'eau potable ? – Wo gibt es Trinkwasser?",0,""],
   ["C'est combien ? – Was kostet das?",0,""]]},
  {h:"Tunesisch-Arabisch (Derja)", p:[
   ["Aslema – Hallo · Yaishek – Danke · Barcha – viel · Shwaya – wenig",0,""],
   ["Kaddesh? – Wie viel? · Le / Ey – Nein / Ja · Bslema – Tschüss",0,""]]}
 ]}
],

/* ---------- Fragen für Claude (unterwegs mit Netz) ---------- */
fragen: [
 "Welche Fähren fahren diese Woche von Tunis nach Genua und wann?",
 "Wo ist die nächste Tankstelle mit Diesel bei {ort}?",
 "Welche Stellplätze für ein 7,5-t-Wohnmobil gibt es bei {ort}, mit festem Boden?",
 "Wie wird das Wetter und der Wind in den nächsten 3 Tagen bei {ort}?",
 "Gibt es aktuelle Sicherheitshinweise des Auswärtigen Amts zu Tunesien?",
 "Wo finde ich eine Lkw-Werkstatt (Iveco) bei {ort}?"
]
};
