/* =====================================================================
   advent.js – Rechen-Adventskalender.

   24 Türchen, hinter jedem zehn Aufgaben im Zahlenraum bis 100. Die
   Aufgaben sind dieselben wie im Hochhaus (siehe Rechen-Ritter): Zehner
   und Einer bleiben getrennt, KEINE Aufgabe überschreitet den Zehner.
   Darum wird die Antwort auch hier aus Zehnern und Einern zusammengesetzt
   statt auf einem Feld von 0 bis 99 gesucht.

   Der Spielstand ist bewusst so geschnitten, dass er sich zwischen zwei
   Geräten widerspruchsfrei zusammenführen lässt: Er wächst nur. Je Kind,
   Jahr und Tag steht dort, was erreicht wurde; zwei Stände werden
   vereinigt, indem man das jeweils bessere Ergebnis behält. Punkte werden
   NICHT gespeichert, sondern aus den Tagen gerechnet - eine Summe liesse
   sich beim Zusammenführen nicht sauber mischen.
   ===================================================================== */
(function(){
  "use strict";

  const $ = id => document.getElementById(id);
  const zufall = (a,b) => Math.floor(Math.random()*(b-a+1))+a;
  const waehle = a => a[Math.floor(Math.random()*a.length)];
  function mische(a){
    const k = a.slice();
    for(let i=k.length-1;i>0;i--){ const j=zufall(0,i); const h=k[i]; k[i]=k[j]; k[j]=h; }
    return k;
  }

  const JAHR = 2026;
  const TUEREN = 24;
  const AUFGABEN = 10;

  /* ================= Probemodus =================
     Vor dem 1. Dezember ist alles zu - zum Ausprobieren taugt der Kalender
     dann nicht. Mit ?tag=10 in der Adresse tut er so, als wäre der 10.
     Dezember.

     Der Probelauf rührt den echten Kalender nicht an: Er schreibt in einen
     eigenen Spielstand und gleicht NICHT mit dem anderen Handy ab. Sonst
     stünden am 1. Dezember schon offene Türchen da. */
  const probeTag = (function(){
    const m = /[?&]tag=(\d{1,2})/.exec(location.search);
    if(!m) return 0;
    const n = Number(m[1]);
    return (n >= 1 && n <= TUEREN) ? n : 0;
  })();
  const probe = probeTag > 0;

  /* Ein Spruch je Türchen - mal Witz, mal Weihnachtswissen. */
  const SPRUECHE = [
    "Warum rechnet der Weihnachtsmann so gern? Weil er auf jede Frage eine Gabe hat.",
    "Der erste Adventskranz hatte 24 Kerzen – vier grosse für die Sonntage und zwanzig kleine.",
    "Was sagt der Schneemann zum anderen? „Riechst du auch Karotten?“",
    "Rentiere können ihr Fell im Winter aufstellen – dann wärmt es wie eine dicke Decke.",
    "Warum war der Keks traurig? Weil seine Mutter eine Waffel war.",
    "Heute ist Nikolaus! Der heilige Nikolaus lebte vor über 1700 Jahren in der Türkei.",
    "Wie nennt man einen Schneemann im Sommer? Eine Pfütze.",
    "In Island gibt es nicht einen Weihnachtsmann, sondern dreizehn.",
    "Was ist weiss und fliegt nach oben? Ein verwirrter Schneeflocke.",
    "Eine Schneeflocke hat fast immer sechs Zacken – keine gleicht der anderen.",
    "Warum zittert der Tannenbaum? Er hat kalte Füsse, er steht ja barfuss im Schnee.",
    "Der grösste Adventskalender der Welt war ein ganzes Rathaus mit 24 Fenstern.",
    "Was macht ein Rentier, wenn es müde ist? Es legt sich aufs Ohr – auf das Rentier-Ohr.",
    "Weihnachtssterne kommen aus Mexiko und werden dort über drei Meter hoch.",
    "Warum kann man mit Rentieren gut rechnen? Sie haben immer alles im Geweih.",
    "Glöckchen am Schlitten gab es wirklich: Im Schnee hört man Pferde sonst nicht kommen.",
    "Was sagt der eine Keks zum anderen? „Du bist ja total verkrümelt.“",
    "Der Christbaum kam vor etwa 500 Jahren in die Stuben – vorher stand er draussen.",
    "Warum hat der Schneemann in die Sonne geschaut? Er wollte mal abnehmen.",
    "Rentiere sehen UV-Licht. Im Schnee erkennen sie damit Spuren, die wir nicht sehen.",
    "Was ist rot, hat einen Bart und rechnet gern? Der Rechen-Weihnachtsmann.",
    "Das Lied „Stille Nacht“ kommt aus Österreich – aus Oberndorf bei Salzburg.",
    "Warum freut sich die Null an Weihnachten? Weil sie endlich eingeladen ist.",
    "Morgen ist Weihnachten! Du hast alle 24 Türchen geschafft – das schafft nicht jeder."
  ];

  /* ================= Kinder =================
     Der Kalender führt eine eigene Liste. Beim allerersten Start übernimmt
     er die Kinder aus dem Rechen-Ritter, der auf derselben Adresse liegt und
     sich deshalb den Speicher des Browsers mit ihm teilt - so muss niemand
     Namen doppelt eintippen. Danach ist die Liste eigenständig: Umbenennen
     hier ändert den Rechen-Ritter nicht.

     Die Kennungen sind wichtig: Sie müssen auf beiden Handys gleich sein,
     sonst lässt sich der Fortschritt nicht zusammenführen. Darum wandern sie
     beim Verbinden mit über den Link. */
  const BILDER = ["🦊","🐼","🦁","🐯","🐸","🐵","🦉","🐧","🦄","🐙","🐝","🦖",
                  "⭐","🎄","🎅","⛄","🦌","🍪","🎁","🔔","🧝","🐻"];

  function neueKennung(){
    return "k" + Date.now().toString(36) + Math.random().toString(36).slice(2,7);
  }
  function kinderLaden(){
    try{
      const eigen = JSON.parse(localStorage.getItem("advent.kinder") || "null");
      if(Array.isArray(eigen) && eigen.length) return eigen.filter(x => x && x.id);
    }catch(e){}
    /* Erster Start: aus dem Rechen-Ritter übernehmen. */
    try{
      const l = JSON.parse(localStorage.getItem("rechenritter.konten") || "[]");
      if(Array.isArray(l) && l.length){
        const aus = l.filter(x => x && x.id)
                     .map(x => ({ id:x.id, name:x.name || "Kind", bild:x.bild || "🙂" }));
        if(aus.length) return aus;
      }
    }catch(e){}
    return [{ id: neueKennung(), name:"Kind", bild:"⭐" }];
  }
  function kinderSichern(){
    try{
      localStorage.setItem("advent.kinder", JSON.stringify(kinder));
      localStorage.setItem("advent.aktiv", kind.id);
    }catch(e){}
  }
  let kinder = kinderLaden();
  const kindListe = () => kinder;
  function kindLesen(){
    let id = null;
    try{ id = localStorage.getItem("advent.aktiv"); }catch(e){}
    return kinder.filter(k => k.id === id)[0] || kinder[0];
  }
  let kind = kindLesen();
  const standKey = () => (probe ? "advent.probe." : "advent.") + kind.id;

  /* ================= Spielstand =================
     { "2026": { "1": {fertig:true, richtig:9, sterne:3}, ... } }
     Nur wachsend, damit zwei Geräte sich vereinigen lassen. */
  function standLaden(){
    try{
      const d = JSON.parse(localStorage.getItem(standKey()) || "{}");
      return (d && typeof d === "object") ? d : {};
    }catch(e){ return {}; }
  }
  function standSichern(){
    try{ localStorage.setItem(standKey(), JSON.stringify(stand)); }catch(e){}
  }
  let stand = standLaden();
  const tagStand = t => (stand[JAHR] || {})[t] || null;

  /* Zwei Stände vereinigen: je Tag das bessere Ergebnis gewinnt. Diese
     Funktion ist die ganze Vorarbeit für die spätere Synchronisierung
     zwischen zwei Handys - sie ist unabhängig von der Reihenfolge. */
  function staendeVereinen(a, b){
    const aus = {};
    [a, b].forEach(q => {
      Object.keys(q || {}).forEach(jahr => {
        aus[jahr] = aus[jahr] || {};
        Object.keys(q[jahr] || {}).forEach(tag => {
          const neu = q[jahr][tag], alt = aus[jahr][tag];
          if(!alt || (neu.richtig || 0) > (alt.richtig || 0)) aus[jahr][tag] = neu;
        });
      });
    });
    return aus;
  }

  const geschafft = () => Object.keys(stand[JAHR] || {})
                                .filter(t => stand[JAHR][t].fertig).length;

  /* ================= Zwei Handys =================
     Gesynct wird über eine Firebase-Datenbank, erreichbar über zwei
     gewöhnliche fetch-Aufrufe - kein SDK, kein Anmelden.

     Den Familiencode würfelt das erste Handy selbst aus; niemand muss etwas
     eintippen. Auf das zweite Handy kommt er über einen Link, den man einmal
     verschickt: darin stecken der Code UND die Kinder samt ihren Kennungen.
     Ohne die gleichen Kennungen liesse sich der Fortschritt nicht paaren.

     Firebase macht aus Schlüsseln wie "1" oder "2026" von sich aus Listen.
     Auf der Leitung heissen die Tage deshalb t1..t24 und die Jahre j2026. */
  const DB = "https://adventskalender-45649-default-rtdb.europe-west1.firebasedatabase.app";
  const CODE_LAENGE = 32;

  function codeLaden(){
    let c = null;
    try{ c = localStorage.getItem("advent.code"); }catch(e){}
    if(c && c.length >= 24) return c;
    c = "";
    const zeichen = "abcdefghijkmnpqrstuvwxyz23456789";
    const roh = new Uint8Array(CODE_LAENGE);
    (window.crypto || window.msCrypto).getRandomValues(roh);
    for(let i=0;i<CODE_LAENGE;i++) c += zeichen[roh[i] % zeichen.length];
    try{ localStorage.setItem("advent.code", c); }catch(e){}
    return c;
  }
  let code = codeLaden();

  const zuDraht = st => {
    const aus = {};
    Object.keys(st || {}).forEach(j => {
      aus["j"+j] = {};
      Object.keys(st[j] || {}).forEach(t => aus["j"+j]["t"+t] = st[j][t]);
    });
    return aus;
  };
  const vonDraht = o => {
    const aus = {};
    Object.keys(o || {}).forEach(j => {
      if(j.charAt(0) !== "j") return;
      aus[j.slice(1)] = {};
      Object.keys(o[j] || {}).forEach(t => {
        if(t.charAt(0) === "t") aus[j.slice(1)][t.slice(1)] = o[j][t];
      });
    });
    return aus;
  };

  function syncSagen(text, art){
    const el = $("sync-zeile");
    el.textContent = text || "";
    el.className = "sync-zeile" + (art ? " " + art : "");
  }

  /* Holen, mit dem Eigenen vereinen, zurückschreiben. Das ist gefahrlos in
     jeder Reihenfolge und beliebig oft - deshalb braucht es keine Sperren. */
  let syncLaeuft = false;
  function syncen(still){
    /* Im Probelauf bleibt die Datenbank unberührt. */
    if(probe){ if(!still) syncSagen("Probelauf – es wird nichts abgeglichen."); return Promise.resolve(false); }
    if(syncLaeuft) return Promise.resolve(false);
    if(!navigator.onLine){ if(!still) syncSagen("Kein Netz – wird später nachgeholt."); return Promise.resolve(false); }
    syncLaeuft = true;
    if(!still) syncSagen("Gleiche ab …", "laeuft");
    const pfad = DB + "/familien/" + code + "/" + kind.id + ".json";
    return fetch(pfad)
      .then(r => r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status)))
      .then(fremd => {
        const vereint = staendeVereinen(stand, vonDraht(fremd));
        const geaendert = JSON.stringify(vereint) !== JSON.stringify(stand);
        stand = vereint;
        if(geaendert){ standSichern(); tuerenZeichnen(); baumZeichnen(false); }
        return fetch(pfad, { method:"PUT", body: JSON.stringify(zuDraht(stand)) });
      })
      .then(r => {
        if(!r.ok) throw new Error("HTTP " + r.status);
        syncSagen("Abgeglichen " + new Date().toLocaleTimeString("de-AT",
                  { hour:"2-digit", minute:"2-digit" }));
        return true;
      })
      .catch(e => {
        syncSagen("Abgleich klappt gerade nicht.", "schief");
        return false;
      })
      .then(x => { syncLaeuft = false; return x; });
  }

  /* Der Link für das zweite Handy: Code und Kinder stecken hinter der Raute,
     die schickt der Browser nie an den Server. */
  const b64 = s => btoa(unescape(encodeURIComponent(s)))
                     .replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  const entb64 = s => decodeURIComponent(escape(
                      atob(s.replace(/-/g,"+").replace(/_/g,"/"))));
  function koppelLink(){
    const paket = { c: code, k: kinder.map(k => [k.id, k.name, k.bild]) };
    return location.origin + location.pathname + "#v=" + b64(JSON.stringify(paket));
  }

  /* Wurde die Seite über einen solchen Link geöffnet, übernimmt sie Code und
     Kinder - und nimmt mit, was auf diesem Handy schon gerechnet wurde. */
  function linkEinlesen(){
    const h = location.hash || "";
    if(h.indexOf("#v=") !== 0) return false;
    try{
      const p = JSON.parse(entb64(h.slice(3)));
      if(!p || !p.c || p.c.length < 24) return false;
      const altCode = code, altKind = kind.id;
      code = p.c;
      try{ localStorage.setItem("advent.code", code); }catch(e){}
      if(Array.isArray(p.k) && p.k.length){
        /* Was dieses Handy schon gerechnet hat, dem ersten Kind zuschlagen -
           sonst wäre es nach dem Verbinden verschwunden. */
        const altStand = standLaden();
        kinder = p.k.map(x => ({ id:x[0], name:x[1] || "Kind", bild:x[2] || "⭐" }));
        kind = kinder[0];
        kinderSichern();
        if(Object.keys(altStand).length && altKind !== kind.id){
          stand = staendeVereinen(standLaden(), altStand);
          standSichern();
        }else{
          stand = standLaden();
        }
      }
      history.replaceState(null, "", location.pathname);
      return altCode !== code;
    }catch(e){ return false; }
  }

  /* ================= Datum =================
     Ein Türchen ist auf, sobald sein Tag da ist; verpasste bleiben offen,
     damit ein vergessener Tag nicht verloren ist. Künftige bleiben zu. */
  function heute(){
    if(probe) return probeTag;
    const d = new Date();
    if(d.getFullYear() !== JAHR || d.getMonth() !== 11) return 0;   /* 11 = Dezember */
    return Math.min(TUEREN, d.getDate());
  }
  const offen = t => t <= heute();

  /* ================= Klang ================= */
  let hall = null;
  function ton(hz, dauer, art, start, laut){
    try{
      if(!hall) hall = new (window.AudioContext || window.webkitAudioContext)();
      const o = hall.createOscillator(), g = hall.createGain();
      o.type = art || "sine"; o.frequency.value = hz;
      const t = hall.currentTime + (start || 0);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(laut || .12, t + .02);
      g.gain.exponentialRampToValueAtTime(.0001, t + dauer);
      o.connect(g); g.connect(hall.destination);
      o.start(t); o.stop(t + dauer + .05);
    }catch(e){}
  }
  /* Schlittenglöckchen: hohe Töne dicht hintereinander. */
  const gloeckchen = () => { for(let i=0;i<5;i++) ton(1800 + zufall(-260,260), .13, "triangle", i*.07, .07); };
  /* Schaltet die Hintergrundmusik und merkt sich das. */
  /* Ein kurzes Kürzel des Familiencodes. Stimmen die fünf Zeichen auf beiden
     Handys überein, gehören sie zusammen - sonst ist der Link nicht
     angekommen, und das sieht man sofort statt es zu erraten. */
  function familieZeichnen(){
    const el = $("familie-zeile");
    if(el) el.textContent = "Familie " + code.slice(0, 5);
  }

  function musikZeichnen(){
    const el = $("btn-musik");
    const an = MUSIK.musikAn();
    el.textContent = (an ? "🔔" : "🔕") + " Weihnachtsmusik";
    el.classList.toggle("an", an);
  }
  const klangDaneben= () => ton(170,.24,"sawtooth",0,.09);
  /* Jede richtige Antwort spielt den nächsten Ton einer Fünftonleiter - nach
     zehn Aufgaben ist von selbst eine kleine Melodie zusammengekommen. Das
     Glockenspiel und die Lieder stehen in musik.js, beide Kalender teilen
     sie sich. */
  const klangGut = n => MUSIK.stufe(n - 1);
  const klangFertig = tag => MUSIK.lied(tag - 1).name;

  /* ================= Aufgaben =================
     Dieselben Formen wie im Hochhaus. Kein Zehnerübergang: Bei Zehner-
     aufgaben bleibt der Einer stehen, bei Eineraufgaben das Stockwerk. */
  function aufgabe(a, b, op){
    const e = op === "-" ? a - b : a + b;
    return { a:a, b:b, op:op || "+", ergebnis:e, zehner:Math.floor(e/10), einer:e%10 };
  }
  /* 1 - Nachbarn: 21+3, 21+4, 21+5 */
  function formNachbar(op){
    if(op === "+"){
      const e = zufall(0,7), b = zufall(1, 9-e);
      return aufgabe(zufall(1,9)*10 + e, b, "+");
    }
    const e = zufall(1,9), b = zufall(1, e);
    return aufgabe(zufall(1,9)*10 + e, b, "-");
  }
  /* 2 - gleiches Fenster: dieselbe Einerrechnung in einem anderen Stock */
  function formFenster(op){
    if(op === "+"){
      const e = zufall(1,8), b = zufall(1, 9-e);
      return aufgabe(zufall(0,9)*10 + e, b, "+");
    }
    const e = zufall(1,9), b = zufall(1, e);
    return aufgabe(zufall(0,9)*10 + e, b, "-");
  }
  /* 3 - ganze Stockwerke: 25+30, 43-20 */
  function formStock(op){
    const e = zufall(0,9);
    if(op === "+"){
      const z = zufall(1,6);
      return aufgabe(z*10 + e, zufall(1, 9-z)*10, "+");
    }
    const z = zufall(3,9);
    return aufgabe(z*10 + e, zufall(1, z)*10, "-");
  }
  const FORMEN = { 1:formNachbar, 2:formFenster, 3:formStock };

  /* Der Dezember zieht an: erst nur Plus und die einfachen Formen, ab der
     Mitte kommt Minus dazu, zum Schluss ist alles gemischt. */
  function tagStufe(tag){
    if(tag <= 6)  return { ops:["+"],     formen:[1,2]   };
    if(tag <= 12) return { ops:["+"],     formen:[1,2,3] };
    if(tag <= 18) return { ops:["+","-"], formen:[1,2]   };
    return              { ops:["+","-"], formen:[1,2,3] };
  }

  /* Zehn Aufgaben für einen Tag. Gleiche Aufgabe nie zweimal hintereinander. */
  function tagAufgaben(tag){
    const st = tagStufe(tag), aus = [];
    let letzte = "";
    while(aus.length < AUFGABEN){
      const n = FORMEN[waehle(st.formen)](waehle(st.ops));
      const schl = n.a + n.op + n.b;
      if(schl === letzte) continue;
      letzte = schl;
      aus.push(n);
    }
    return aus;
  }

  /* ================= Schnee ================= */
  function schneeBauen(){
    const box = $("schnee");
    const zeichen = ["❄","❅","❆","•"];
    for(let i=0;i<34;i++){
      const f = document.createElement("div");
      f.className = "flocke";
      f.textContent = waehle(zeichen);
      f.style.left = zufall(0,100) + "%";
      f.style.fontSize = zufall(7,18) + "px";
      f.style.opacity = (zufall(25,80)/100);
      f.style.animationDuration = zufall(9,22) + "s";
      f.style.animationDelay = "-" + zufall(0,22) + "s";
      f.style.setProperty("--drift", zufall(-70,70) + "px");
      box.appendChild(f);
    }
  }

  /* ================= Der Baum =================
     Drei Tannenlagen, 24 Lichter - je geschafftem Türchen eines mehr. */
  const LICHT_PLATZ = [];
  function baumBauen(){
    const baum = $("baum");
    baum.innerHTML = "";
    const lagen = [{b:44,h:40,y:16},{b:68,h:46,y:48},{b:92,h:52,y:84}];
    lagen.forEach(l => {
      const t = document.createElement("i");
      t.className = "baum-teil";
      t.style.borderLeftWidth = (l.b/2) + "px";
      t.style.borderRightWidth = (l.b/2) + "px";
      t.style.borderBottomWidth = l.h + "px";
      t.style.top = (l.y - l.h) + "px";
      baum.appendChild(t);
    });
    const stamm = document.createElement("i");
    stamm.className = "baum-stamm";
    stamm.style.bottom = (150 - 84 - 16) + "px";
    baum.appendChild(stamm);

    /* Die Lichter auf den Lagen verteilen, von oben nach unten. */
    LICHT_PLATZ.length = 0;
    const jeLage = [5,8,11];
    lagen.forEach((l,i) => {
      for(let k=0;k<jeLage[i];k++){
        const anteil = (k + 1) / (jeLage[i] + 1);
        /* Innerhalb des Dreiecks bleiben: unten ist es breiter als oben. */
        const yrel = .35 + anteil * .55;
        const breite = l.b * yrel;
        LICHT_PLATZ.push({
          x: 75 - breite/2 + breite * ((k * 0.618) % 1),
          y: l.y - l.h + l.h * yrel
        });
      }
    });
    LICHT_PLATZ.forEach(p => {
      const li = document.createElement("i");
      li.className = "licht";
      li.style.left = p.x + "px";
      li.style.top = p.y + "px";
      baum.appendChild(li);
    });
    const stern = document.createElement("div");
    stern.className = "baum-stern";
    stern.id = "baum-stern";
    stern.textContent = "⭐";
    baum.appendChild(stern);
  }

  const FARBEN = ["#ffd36e","#ff6b5b","#6ec8ff","#8ef0a4","#ff9fe0"];
  function baumZeichnen(neuesLicht){
    const n = geschafft();
    const lichter = $("baum").querySelectorAll(".licht");
    lichter.forEach((li,i) => {
      const an = i < n;
      li.classList.toggle("an", an);
      li.style.background = an ? FARBEN[i % FARBEN.length] : "";
      li.style.boxShadow = an ? "0 0 8px " + FARBEN[i % FARBEN.length] : "";
      li.style.animationDelay = (i * 0.21) + "s";
    });
    if(neuesLicht && lichter[n-1]){
      const li = lichter[n-1];
      li.classList.remove("neu"); void li.offsetWidth; li.classList.add("neu");
    }
    $("baum-stern").classList.toggle("an", n >= TUEREN);
    $("baum-text").textContent = n === 0
      ? "Noch kein Licht – mach das erste Türchen auf!"
      : n >= TUEREN ? "Alle 24 Lichter brennen. Frohe Weihnachten!"
      : n + " von 24 Lichtern brennen";
  }

  /* ================= Die Türchen ================= */
  function tuerenZeichnen(){
    const box = $("tueren");
    box.innerHTML = "";
    const h = heute();
    for(let t=1; t<=TUEREN; t++){
      const d = tagStand(t);
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.tag = t;
      if(d && d.fertig){
        b.className = "tuer auf";
        b.innerHTML = '<span class="nr">' + t + '</span>' +
                      '<span class="gabe">' + gabeFuer(t) + '</span>' +
                      '<span class="sterne-mini">' + "⭐".repeat(d.sterne || 1) + '</span>';
      }else if(offen(t)){
        b.className = "tuer" + (t === h ? " heute" : " offen-alt");
        b.innerHTML = '<span class="nr">' + t + '</span>';
      }else{
        b.className = "tuer zu";
        b.innerHTML = '<span class="nr">' + t + '</span><span class="schloss">❄</span>';
        b.disabled = true;
      }
      if(!b.disabled) b.addEventListener("click", ()=>tagOeffnen(t));
      box.appendChild(b);
    }
    const h2 = heute();
    $("fuss").textContent = h2 === 0
      ? "Der Kalender startet am 1. Dezember. Bis dahin darfst du schon üben."
      : h2 >= TUEREN ? "Heiliger Abend – alle Türchen sind offen."
      : "Heute ist das " + h2 + ". Türchen dran. Verpasste kannst du nachholen.";
  }

  /* Jedes Türchen hat seine eigene Gabe - immer dieselbe, damit die Kinder
     sie wiedererkennen. */
  const GABEN = ["🎁","🍪","⭐","🔔","🕯️","🧦","🍊","🎄","❄️","🍫","🦌","🛷",
                 "🧸","🎅","⛄","🌰","🎀","🍬","🕊️","🏮","🧤","🍎","🎶","👼"];
  const gabeFuer = t => GABEN[(t-1) % GABEN.length];

  /* ================= Ein Türchen spielen ================= */
  const lauf = { tag:0, aufgaben:[], nr:0, richtig:0, fehler:0,
                 zehner:null, einer:null, gesperrt:false, zaehler:0 };

  function tagOeffnen(t){
    /* Im Türchen klingen die eigenen Töne - die Hintergrundmusik schweigt
       solange, sonst liegt beides übereinander. */
    MUSIK.pausieren();
    lauf.zaehler++;
    lauf.tag = t;
    lauf.aufgaben = tagAufgaben(t);
    lauf.nr = 0; lauf.richtig = 0; lauf.fehler = 0;
    $("tag-nr").textContent = t;
    schlittenBauen();
    gloeckchen();
    $("ov-tag").classList.add("is-offen");
    aufgabeZeigen();
  }

  function schlittenBauen(){
    const box = $("schlitten");
    box.innerHTML = "";
    for(let i=0;i<AUFGABEN;i++){
      const g = document.createElement("span");
      g.className = "gabe-platz";
      g.textContent = "🎁";
      box.appendChild(g);
    }
  }

  function tastenBauen(reiheId, handler){
    const reihe = $(reiheId);
    reihe.innerHTML = "";
    for(let i=0;i<10;i++){
      const b = document.createElement("button");
      b.type = "button"; b.className = "taste";
      b.textContent = i; b.dataset.wert = i;
      b.addEventListener("click", ()=>handler(i));
      reihe.appendChild(b);
    }
  }
  function wahlSetzen(reiheId, wert){
    $(reiheId).querySelectorAll(".taste").forEach(b =>
      b.classList.toggle("gewaehlt", Number(b.dataset.wert) === wert));
  }
  function knopfPruefen(){
    const fertig = lauf.zehner !== null && lauf.einer !== null;
    $("btn-ab").disabled = !fertig || lauf.gesperrt;
    $("knopf-zahl").textContent = fertig ? (lauf.zehner*10 + lauf.einer) : "";
  }

  function aufgabeZeigen(){
    const n = lauf.aufgaben[lauf.nr];
    $("tag-fortschritt").textContent = (lauf.nr+1) + " von " + AUFGABEN;
    $("aufgabe").innerHTML = n.a + " " + (n.op === "-" ? "−" : "+") + " " + n.b +
                             ' = <span class="luecke">?</span>';
    $("meldung").textContent = "";
    $("meldung").className = "meldung";
    lauf.zehner = null; lauf.einer = null; lauf.gesperrt = false;
    wahlSetzen("reihe-zehner", -1);
    wahlSetzen("reihe-einer", -1);
    $("reihe-zehner").classList.remove("gesperrt");
    $("reihe-einer").classList.remove("gesperrt");
    knopfPruefen();
  }

  function funkeln(anzahl){
    const k = $("btn-ab").getBoundingClientRect();
    for(let i=0;i<anzahl;i++){
      const f = document.createElement("div");
      f.className = "funke";
      f.textContent = waehle(["✨","⭐","❄️"]);
      f.style.left = (k.left + k.width/2) + "px";
      f.style.top = (k.top) + "px";
      f.style.setProperty("--dx", zufall(-70,70) + "px");
      f.style.setProperty("--dy", zufall(-80,-24) + "px");
      f.style.animationDelay = (i*45) + "ms";
      document.body.appendChild(f);
      setTimeout(()=>f.remove(), 1200 + i*45);
    }
  }

  /* Wer das Fenster zumacht, lässt keine Zeitgeber zurück. */
  function spaeter(fn, ms){
    const z = lauf.zaehler;
    setTimeout(()=>{ if(z === lauf.zaehler) fn(); }, ms);
  }

  function abschicken(){
    if(lauf.gesperrt) return;
    if(lauf.zehner === null || lauf.einer === null) return;
    lauf.gesperrt = true;
    $("btn-ab").disabled = true;
    $("reihe-zehner").classList.add("gesperrt");
    $("reihe-einer").classList.add("gesperrt");

    const n = lauf.aufgaben[lauf.nr];
    const richtig = lauf.zehner === n.zehner && lauf.einer === n.einer;
    if(richtig){
      lauf.richtig++;
      const g = $("schlitten").children[lauf.richtig-1];
      if(g) g.classList.add("voll");
      klangGut(lauf.richtig);
      funkeln(4);
      $("meldung").textContent = waehle(["Richtig!","Stimmt genau!","Super!","Treffer!","Prima!"]);
      $("meldung").className = "meldung gut";
    }else{
      lauf.fehler++;
      klangDaneben();
      $("meldung").textContent = "Richtig wäre " + n.ergebnis + ".";
      $("meldung").className = "meldung schlecht";
    }
    spaeter(()=>{
      lauf.nr++;
      if(lauf.nr >= lauf.aufgaben.length) tagFertig();
      else aufgabeZeigen();
    }, richtig ? 850 : 2100);
  }

  const sterneFuer = f => f === 0 ? 3 : f <= 2 ? 2 : 1;

  function tagFertig(){
    const t = lauf.tag;
    const sterne = sterneFuer(lauf.fehler);
    const alt = tagStand(t);
    /* Nur verbessern, nie verschlechtern - das macht den Stand vereinbar. */
    if(!alt || lauf.richtig > (alt.richtig || 0)){
      stand[JAHR] = stand[JAHR] || {};
      stand[JAHR][t] = { fertig:true, richtig:lauf.richtig, sterne:sterne };
      standSichern();
    }
    const neuesLicht = !alt;
    $("ov-tag").classList.remove("is-offen");
    const lied = klangFertig(t);
    $("fertig-bild").textContent = gabeFuer(t);
    $("fertig-titel").textContent = "Türchen " + t + " geschafft!";
    $("fertig-text").textContent = lauf.richtig + " von " + AUFGABEN + " auf Anhieb richtig.";
    $("fertig-spruch").textContent = SPRUECHE[(t-1) % SPRUECHE.length];
    $("fertig-lied").textContent = "🔔 " + lied;
    $("fertig-sterne").innerHTML = "";
    for(let i=0;i<3;i++){
      spaeter(()=>{
        const st = document.createElement("span");
        st.className = "stern" + (i < sterne ? " voll" : "");
        st.textContent = i < sterne ? "⭐" : "☆";
        $("fertig-sterne").appendChild(st);
      }, 300 + i*260);
    }
    $("ov-fertig").classList.add("is-offen");
    tuerenZeichnen();
    baumZeichnen(neuesLicht);
    syncen(true);
  }

  /* ================= Kinderwahl ================= */
  function kindGitterZeichnen(){
    const box = $("kind-gitter");
    box.innerHTML = "";
    const liste = kindListe();
    liste.forEach(k => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "kind-knopf" + (k.id === kind.id ? " aktiv" : "");
      b.dataset.kind = k.id;
      b.innerHTML = '<span class="kind-knopf-bild">' + (k.bild || "🙂") + '</span>' +
                    '<span class="kind-knopf-name">' + (k.name || "?") + '</span>';
      b.addEventListener("click", ()=>kindWechseln(k.id));
      box.appendChild(b);
    });
  }
  function kindWechseln(id){
    if(id !== kind.id){
      lauf.zaehler++;
      kind = kinder.filter(k => k.id === id)[0] || kinder[0];
      kinderSichern();
      stand = standLaden();
      kindZeichnen();
      tuerenZeichnen();
      baumZeichnen(false);
      syncen(true);
    }
    $("ov-kind").classList.remove("is-offen");
  }

  /* ---- Name und Bild ---- */
  let nameFuer = null;          /* null = neuer Spieler */
  let nameBild = "⭐";
  function bildWahlZeichnen(){
    const box = $("bild-wahl");
    box.innerHTML = "";
    BILDER.forEach(b => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "bild-knopf" + (b === nameBild ? " gewaehlt" : "");
      el.textContent = b;
      el.addEventListener("click", ()=>{ nameBild = b; bildWahlZeichnen(); });
      box.appendChild(el);
    });
  }
  function nameOeffnen(k){
    nameFuer = k;
    nameBild = k ? (k.bild || "⭐") : waehle(BILDER);
    $("name-titel").textContent = k ? "Spieler umbenennen" : "Neuer Spieler";
    $("name-feld").value = k ? (k.name || "") : "";
    /* Den letzten Spieler kann man nicht löschen - sonst stünde man ohne da. */
    $("btn-name-weg").hidden = !k || kinder.length < 2;
    bildWahlZeichnen();
    $("ov-kind").classList.remove("is-offen");
    $("ov-name").classList.add("is-offen");
    setTimeout(()=>$("name-feld").focus(), 60);
  }
  function nameSpeichern(){
    const n = ($("name-feld").value || "").trim().slice(0,14) || "Kind";
    if(nameFuer){
      nameFuer.name = n; nameFuer.bild = nameBild;
    }else{
      const neu = { id: neueKennung(), name:n, bild:nameBild };
      kinder.push(neu);
      kind = neu;
      stand = standLaden();
    }
    kinderSichern();
    $("ov-name").classList.remove("is-offen");
    kindZeichnen(); tuerenZeichnen(); baumZeichnen(false);
    kindGitterZeichnen();
    $("ov-kind").classList.add("is-offen");
  }
  function nameLoeschen(){
    if(!nameFuer || kinder.length < 2) return;
    const weg = nameFuer.id;
    kinder = kinder.filter(k => k.id !== weg);
    try{ localStorage.removeItem("advent." + weg); }catch(e){}
    if(kind.id === weg) kind = kinder[0];
    kinderSichern();
    stand = standLaden();
    $("ov-name").classList.remove("is-offen");
    kindZeichnen(); tuerenZeichnen(); baumZeichnen(false);
    kindGitterZeichnen();
    $("ov-kind").classList.add("is-offen");
  }
  function kindZeichnen(){
    $("kind-bild").textContent = kind.bild || "🙂";
    $("kind-name").textContent = kind.name || "Du";
  }

  /* Oben ein deutlicher Streifen, damit niemand den Probelauf mit dem
     echten Kalender verwechselt. */
  function probeZeichnen(){
    const b = $("probe-banner");
    b.hidden = !probe;
    if(!probe) return;
    $("probe-text").textContent = "Probelauf: So sieht der " + probeTag + ". Dezember aus.";
    document.body.classList.add("ist-probe");
    $("probe-tage").value = String(probeTag);
    /* Gleich sagen, dass hier nichts gespeichert wird, was zählt. */
    syncSagen("Probelauf – es wird nichts abgeglichen.");
  }
  function probeLeeren(){
    kinder.forEach(k => { try{ localStorage.removeItem("advent.probe." + k.id); }catch(e){} });
    stand = standLaden();
    tuerenZeichnen(); baumZeichnen(false);
    syncSagen("Probelauf zurückgesetzt.");
  }

  /* ================= Start ================= */
  const vomLink = linkEinlesen();
  schneeBauen();
  baumBauen();
  kindZeichnen();
  tuerenZeichnen();
  baumZeichnen(false);
  tastenBauen("reihe-zehner", w => {
    if(lauf.gesperrt) return;
    lauf.zehner = w; wahlSetzen("reihe-zehner", w); knopfPruefen();
  });
  tastenBauen("reihe-einer", w => {
    if(lauf.gesperrt) return;
    lauf.einer = w; wahlSetzen("reihe-einer", w); knopfPruefen();
  });
  $("btn-ab").addEventListener("click", abschicken);
  $("btn-tag-zu").addEventListener("click", ()=>{
    lauf.zaehler++;
    $("ov-tag").classList.remove("is-offen");
    MUSIK.fortsetzen();
  });
  $("btn-fertig-zu").addEventListener("click", ()=>{
    $("ov-fertig").classList.remove("is-offen");
    MUSIK.fortsetzen();
  });
  $("btn-kind").addEventListener("click", ()=>{
    kindGitterZeichnen();
    $("ov-kind").classList.add("is-offen");
  });
  $("btn-kind-zu").addEventListener("click", ()=>$("ov-kind").classList.remove("is-offen"));
  $("btn-kind-neu").addEventListener("click", ()=>nameOeffnen(null));
  $("btn-kind-aendern").addEventListener("click", ()=>nameOeffnen(kind));
  $("btn-name-ok").addEventListener("click", nameSpeichern);
  $("btn-name-weg").addEventListener("click", nameLoeschen);
  $("btn-name-zu").addEventListener("click", ()=>{
    $("ov-name").classList.remove("is-offen");
    kindGitterZeichnen();
    $("ov-kind").classList.add("is-offen");
  });
  $("name-feld").addEventListener("keydown", e => { if(e.key === "Enter") nameSpeichern(); });

  $("btn-koppeln").addEventListener("click", ()=>{
    $("koppel-link").textContent = koppelLink();
    $("koppel-hinweis").textContent =
      "Auf beiden Handys muss danach dasselbe Kürzel stehen: " + code.slice(0, 5);
    $("btn-teilen").hidden = !navigator.share;
    $("ov-koppeln").classList.add("is-offen");
  });
  $("btn-koppel-zu").addEventListener("click", ()=>$("ov-koppeln").classList.remove("is-offen"));
  $("btn-teilen").addEventListener("click", ()=>{
    const url = koppelLink();
    if(navigator.share) navigator.share({ title:"Rechen-Adventskalender", url:url })
      .catch(()=>{});
  });
  $("btn-kopieren").addEventListener("click", ()=>{
    const url = koppelLink();
    const fertig = ()=>$("koppel-hinweis").textContent = "Link kopiert.";
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(fertig)
        .catch(()=>$("koppel-hinweis").textContent = "Bitte den Link oben von Hand kopieren.");
    }else{
      $("koppel-hinweis").textContent = "Bitte den Link oben von Hand kopieren.";
    }
  });

  probeZeichnen();
  $("btn-musik").addEventListener("click", ()=>{ MUSIK.umschalten(); musikZeichnen(); });
  musikZeichnen();
  familieZeichnen();
  /* Gemerkt heisst: beim nächsten Besuch wieder an - aber erst, wenn der
     Browser Klang erlaubt, also nach der ersten Berührung. */
  if(MUSIK.musikGemerkt()){
    const anwerfen = ()=>{ MUSIK.fortsetzen(); musikZeichnen();
      document.removeEventListener("pointerdown", anwerfen); };
    document.addEventListener("pointerdown", anwerfen);
  }
  $("btn-probe-weg").addEventListener("click", probeLeeren);
  $("probe-tage").addEventListener("change", e => {
    const t = Number(e.target.value);
    location.search = t ? "?tag=" + t : "";
  });
  if(vomLink){ syncSagen("Mit dem anderen Handy verbunden."); familieZeichnen(); }
  syncen(true);
  /* Beim Zurückkommen auf die Seite noch einmal abgleichen - dann ist der
     Stand aktuell, auch wenn das andere Handy zwischendurch gerechnet hat. */
  document.addEventListener("visibilitychange", ()=>{
    if(!document.hidden) syncen(true);
  });

  /* Für die Testläufe sichtbar, sonst nichts nach aussen. */
  window.ADVENT = { lauf:lauf, standJetzt:()=>stand, tagAufgaben:tagAufgaben,
                    tagStufe:tagStufe, staendeVereinen:staendeVereinen,
                    heute:heute, JAHR:JAHR, TUEREN:TUEREN, AUFGABEN:AUFGABEN,
                    code:()=>code, kinder:()=>kinder, kind:()=>kind,
                    koppelLink:koppelLink, zuDraht:zuDraht, vonDraht:vonDraht,
                    syncen:syncen, DB:DB, probe:probe, probeTag:probeTag };
})();
