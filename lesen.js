/* =====================================================================
   lesen.js – Lese-Adventskalender für die erste Klasse.

   Derselbe Kalender wie beim Rechnen, aber hinter den Türchen stehen zehn
   Wörter zum Vorlesen statt zehn Aufgaben. Richtig oder falsch entscheidet
   kein Programm: Das Kind liest vor, die Erwachsenen tippen "Gelesen" oder
   "Nochmal". Was auf "Nochmal" geht, kommt am Ende noch einmal.

   Welche Wörter vorkommen, bestimmen die angehakten Buchstaben (siehe
   lesen-woerter.js). So wächst der Kalender mit dem Unterricht mit.

   Bewusst eigene Datei statt Umbau von advent.js: Der Rechen-Kalender läuft
   seit dem 1. Dezember und wird nicht angefasst.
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
  const WOERTER_PRO_TAG = 10;

  const probeTag = (function(){
    const m = /[?&]tag=(\d{1,2})/.exec(location.search);
    if(!m) return 0;
    const n = Number(m[1]);
    return (n >= 1 && n <= TUEREN) ? n : 0;
  })();
  const probe = probeTag > 0;

  /* ================= Kinder ================= */
  const BILDER = ["🦊","🐼","🦁","🐯","🐸","🐵","🦉","🐧","🦄","🐙","🐝","🦖",
                  "⭐","🎄","🎅","⛄","🦌","🍪","🎁","🔔","🧝","🐻"];
  const neueKennung = () => "k" + Date.now().toString(36) + Math.random().toString(36).slice(2,7);

  function kinderLaden(){
    try{
      const e = JSON.parse(localStorage.getItem("advent.kinder") || "null");
      if(Array.isArray(e) && e.length) return e.filter(x => x && x.id);
    }catch(err){}
    try{
      const l = JSON.parse(localStorage.getItem("rechenritter.konten") || "[]");
      if(Array.isArray(l) && l.length){
        const aus = l.filter(x => x && x.id)
                     .map(x => ({ id:x.id, name:x.name || "Kind", bild:x.bild || "🙂" }));
        if(aus.length) return aus;
      }
    }catch(err){}
    return [{ id: neueKennung(), name:"Kind", bild:"⭐" }];
  }
  function kinderSichern(){
    try{
      localStorage.setItem("advent.kinder", JSON.stringify(kinder));
      localStorage.setItem("lesen.aktiv", kind.id);
    }catch(e){}
  }
  let kinder = kinderLaden();
  function kindLesen(){
    let id = null;
    try{ id = localStorage.getItem("lesen.aktiv"); }catch(e){}
    return kinder.filter(k => k.id === id)[0] || kinder[0];
  }
  let kind = kindLesen();

  /* Eigene Ablage: Das Lesen hat seinen eigenen Baum, auch wenn dasselbe
     Kind nebenan rechnet. */
  const standKey = () => (probe ? "lesen.probe." : "lesen.") + kind.id;
  const buchstKey = () => "lesen.buchstaben." + kind.id;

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
  const geschafft = () => Object.keys(stand[JAHR] || {})
                                .filter(t => stand[JAHR][t].fertig).length;

  function buchstabenLaden(){
    try{
      const b = JSON.parse(localStorage.getItem(buchstKey()) || "null");
      if(Array.isArray(b) && b.length) return b.filter(x => BUCHSTABEN.indexOf(x) >= 0);
    }catch(e){}
    return START_BUCHSTABEN.slice();
  }
  function buchstabenSichern(){
    try{ localStorage.setItem(buchstKey(), JSON.stringify(bekannt)); }catch(e){}
  }
  let bekannt = buchstabenLaden();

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

  /* ================= Datum ================= */
  function heute(){
    if(probe) return probeTag;
    const d = new Date();
    if(d.getFullYear() !== JAHR || d.getMonth() !== 11) return 0;
    return Math.min(TUEREN, d.getDate());
  }
  const offen = t => t <= heute();

  /* ================= Klang =================
     Ein Glockenspiel aus zwei Sinustönen: der Grundton und die Oktave
     darüber, die schneller ausklingt. Das gibt den hellen, metallischen
     Anschlag, ohne dass eine Datei geladen werden muss. */
  let hall = null;
  function hallHolen(){
    if(!hall){
      try{ hall = new (window.AudioContext || window.webkitAudioContext)(); }catch(e){}
    }
    return hall;
  }
  function glocke(hz, start, laut, dauer){
    const h = hallHolen();
    if(!h) return;
    const t = h.currentTime + (start || 0);
    [[1, dauer || 1.5, laut || .16], [2, (dauer || 1.5) * .45, (laut || .16) * .35]].forEach(p => {
      const o = h.createOscillator(), g = h.createGain();
      o.type = "sine"; o.frequency.value = hz * p[0];
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(p[2], t + .012);
      g.gain.exponentialRampToValueAtTime(.0001, t + p[1]);
      o.connect(g); g.connect(h.destination);
      o.start(t); o.stop(t + p[1] + .06);
    });
  }

  const NOTEN = { C:523.25, D:587.33, E:659.25, F:698.46, G:783.99, A:880.00,
                  H:987.77, c:1046.50, d:1174.66, e:1318.51, f:1396.91, g:1567.98,
                  G1:392.00, A1:440.00, H1:493.88 };

  /* Eine Fünftonleiter - damit klingt jeder Ton zu jedem anderen gut. So
     baut sich über die zehn Wörter von selbst eine kleine Melodie auf. */
  const LEITER = ["C","D","E","G","A","c","d","e","g","c"];

  /* Alles Volkslieder, lange gemeinfrei. Vereinfacht auf die bekannte
     Anfangszeile - mehr braucht es für einen Jubel nicht.
     [Ton, Dauer in Vierteln] */
  const LIEDER = [
    { name:"Morgen kommt der Weihnachtsmann",
      noten:[["C",1],["C",1],["G",1],["G",1],["A",1],["A",1],["G",2],
             ["F",1],["F",1],["E",1],["E",1],["D",1],["D",1],["C",2]] },
    { name:"O Tannenbaum",
      noten:[["G1",1],["C",2],["C",1],["C",1],["D",2],["E",2],["E",1],["E",1],
             ["F",2],["E",1],["D",1],["C",3]] },
    { name:"Stille Nacht",
      noten:[["G",1.5],["A",.5],["G",1],["E",2],["G",1.5],["A",.5],["G",1],["E",2],
             ["d",2],["d",1],["H",2],["c",2],["c",1],["G",2]] },
    { name:"Glockenspiel",
      noten:[["C",1],["E",1],["G",1],["c",1],["G",1],["E",1],["C",2]] }
  ];
  function liedSpielen(nr){
    const lied = LIEDER[nr % LIEDER.length];
    let t = 0;
    lied.noten.forEach(n => {
      glocke(NOTEN[n[0]] || 523.25, t, .17, Math.max(.7, n[1] * .5));
      t += n[1] * 0.3;
    });
    return lied.name;
  }
  const klangNochmal = () => { glocke(392, 0, .1, .5); glocke(349.23, .12, .1, .6); };

  /* ================= Zwei Handys ================= */
  const DB = "https://adventskalender-45649-default-rtdb.europe-west1.firebasedatabase.app";
  function codeLaden(){
    let c = null;
    try{ c = localStorage.getItem("advent.code"); }catch(e){}
    if(c && c.length >= 24) return c;
    c = "";
    const zeichen = "abcdefghijkmnpqrstuvwxyz23456789";
    const roh = new Uint8Array(32);
    (window.crypto || window.msCrypto).getRandomValues(roh);
    for(let i=0;i<32;i++) c += zeichen[roh[i] % zeichen.length];
    try{ localStorage.setItem("advent.code", c); }catch(e){}
    return c;
  }
  let code = codeLaden();
  /* Eigener Zweig in der Datenbank - der Rechen-Kalender des Kindes bleibt
     davon unberührt. Punkte dürfen in keinem Schlüssel stehen. */
  const dbZweig = () => kind.id + "-lesen";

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
  let syncLaeuft = false;
  function syncen(still){
    if(probe){ if(!still) syncSagen("Probelauf – es wird nichts abgeglichen."); return Promise.resolve(false); }
    if(syncLaeuft) return Promise.resolve(false);
    if(!navigator.onLine){ if(!still) syncSagen("Kein Netz – wird später nachgeholt."); return Promise.resolve(false); }
    syncLaeuft = true;
    if(!still) syncSagen("Gleiche ab …", "laeuft");
    const pfad = DB + "/familien/" + code + "/" + dbZweig() + ".json";
    return fetch(pfad)
      .then(r => r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status)))
      .then(fremd => {
        const vereint = staendeVereinen(stand, vonDraht(fremd));
        const anders = JSON.stringify(vereint) !== JSON.stringify(stand);
        stand = vereint;
        if(anders){ standSichern(); tuerenZeichnen(); baumZeichnen(false); }
        return fetch(pfad, { method:"PUT", body: JSON.stringify(zuDraht(stand)) });
      })
      .then(r => {
        if(!r.ok) throw new Error("HTTP " + r.status);
        syncSagen("Abgeglichen " + new Date().toLocaleTimeString("de-AT",
                  { hour:"2-digit", minute:"2-digit" }));
        return true;
      })
      .catch(() => { syncSagen("Abgleich klappt gerade nicht.", "schief"); return false; })
      .then(x => { syncLaeuft = false; return x; });
  }

  const b64 = s => btoa(unescape(encodeURIComponent(s)))
                     .replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  const entb64 = s => decodeURIComponent(escape(
                      atob(s.replace(/-/g,"+").replace(/_/g,"/"))));
  function koppelLink(){
    const paket = { c: code, k: kinder.map(k => [k.id, k.name, k.bild]) };
    return location.origin + location.pathname + "#v=" + b64(JSON.stringify(paket));
  }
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
        const altStand = standLaden();
        kinder = p.k.map(x => ({ id:x[0], name:x[1] || "Kind", bild:x[2] || "⭐" }));
        kind = kinder[0];
        kinderSichern();
        stand = (Object.keys(altStand).length && altKind !== kind.id)
                ? staendeVereinen(standLaden(), altStand) : standLaden();
        standSichern();
        bekannt = buchstabenLaden();
      }
      history.replaceState(null, "", location.pathname);
      return altCode !== code;
    }catch(e){ return false; }
  }

  /* ================= Schnee und Baum ================= */
  function schneeBauen(){
    const box = $("schnee"), zeichen = ["❄","❅","❆","•"];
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
    LICHT_PLATZ.length = 0;
    const jeLage = [5,8,11];
    lagen.forEach((l,i) => {
      for(let k=0;k<jeLage[i];k++){
        const anteil = (k + 1) / (jeLage[i] + 1);
        const yrel = .35 + anteil * .55;
        const breite = l.b * yrel;
        LICHT_PLATZ.push({ x: 75 - breite/2 + breite * ((k * 0.618) % 1),
                           y: l.y - l.h + l.h * yrel });
      }
    });
    LICHT_PLATZ.forEach(p => {
      const li = document.createElement("i");
      li.className = "licht";
      li.style.left = p.x + "px"; li.style.top = p.y + "px";
      baum.appendChild(li);
    });
    const stern = document.createElement("div");
    stern.className = "baum-stern"; stern.id = "baum-stern"; stern.textContent = "⭐";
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

  /* ================= Türchen ================= */
  const GABEN = ["🎁","🍪","⭐","🔔","🕯️","🧦","🍊","🎄","❄️","🍫","🦌","🛷",
                 "🧸","🎅","⛄","🌰","🎀","🍬","🕊️","🏮","🧤","🍎","🎶","👼"];
  const gabeFuer = t => GABEN[(t-1) % GABEN.length];

  function tuerenZeichnen(){
    const box = $("tueren");
    box.innerHTML = "";
    const h = heute();
    for(let t=1; t<=TUEREN; t++){
      const d = tagStand(t);
      const b = document.createElement("button");
      b.type = "button"; b.dataset.tag = t;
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
      ? "Der Kalender startet am 1. Dezember."
      : h2 >= TUEREN ? "Heiliger Abend – alle Türchen sind offen."
      : "Heute ist das " + h2 + ". Türchen dran. Verpasste kannst du nachholen.";
  }

  /* ================= Ein Türchen lesen ================= */
  const lauf = { tag:0, woerter:[], nr:0, nochmal:[], gelesen:0, wiederholt:0,
                 zaehler:0, gesperrt:false };

  /* Zehn Wörter aus dem, was die Buchstaben hergeben. Sind es weniger als
     zehn mögliche, kommen welche doppelt - das ist beim Lesenlernen kein
     Schaden, sondern Übung. */
  function tagWoerter(){
    const moeglich = moeglicheWoerter(bekannt);
    if(!moeglich.length) return [];
    const aus = [];
    while(aus.length < WOERTER_PRO_TAG){
      mische(moeglich).forEach(w => { if(aus.length < WOERTER_PRO_TAG) aus.push(w); });
    }
    /* Kurze zuerst, dann wird es länger - so fängt jeder Tag leicht an. */
    return aus.sort((a,b) => a.length - b.length);
  }

  function spaeter(fn, ms){
    const z = lauf.zaehler;
    setTimeout(()=>{ if(z === lauf.zaehler) fn(); }, ms);
  }

  function tagOeffnen(t){
    lauf.zaehler++;
    lauf.tag = t;
    lauf.woerter = tagWoerter();
    lauf.nr = 0; lauf.nochmal = []; lauf.gelesen = 0; lauf.wiederholt = 0;
    lauf.gesperrt = false;
    if(!lauf.woerter.length){
      alert("Es sind noch keine Buchstaben angehakt – bitte zuerst welche auswählen.");
      $("ov-buchstaben").classList.add("is-offen");
      return;
    }
    $("tag-nr").textContent = t;
    schlittenBauen();
    glocke(NOTEN.c, 0, .12, 1.1); glocke(NOTEN.g, .1, .1, 1.1);
    $("ov-tag").classList.add("is-offen");
    wortZeigen();
  }
  function schlittenBauen(){
    const box = $("schlitten");
    box.innerHTML = "";
    for(let i=0;i<WOERTER_PRO_TAG;i++){
      const g = document.createElement("span");
      g.className = "gabe-platz"; g.textContent = "🎁";
      box.appendChild(g);
    }
  }
  function wortZeigen(){
    const el = $("wort");
    el.textContent = lauf.woerter[lauf.nr];
    el.classList.remove("weg","kommt"); void el.offsetWidth; el.classList.add("kommt");
    $("tag-fortschritt").textContent = (lauf.nr+1) + " von " + lauf.woerter.length;
    lauf.gesperrt = false;
  }
  function weiter(gelesen){
    if(lauf.gesperrt) return;
    lauf.gesperrt = true;
    if(gelesen){
      lauf.gelesen++;
      const g = $("schlitten").children[lauf.gelesen-1];
      if(g) g.classList.add("voll");
      /* Jedes gelesene Wort spielt den nächsten Ton - nach zehn Wörtern ist
         eine kleine Melodie zusammengekommen. */
      glocke(NOTEN[LEITER[Math.min(lauf.gelesen-1, LEITER.length-1)]], 0, .16, 1.4);
    }else{
      lauf.nochmal.push(lauf.woerter[lauf.nr]);
      lauf.wiederholt++;
      klangNochmal();
    }
    $("wort").classList.add("weg");
    spaeter(()=>{
      lauf.nr++;
      if(lauf.nr >= lauf.woerter.length){
        if(lauf.nochmal.length){
          /* Die schwierigen noch einmal, dann ist der Tag fertig. */
          lauf.woerter = lauf.nochmal;
          lauf.nochmal = [];
          lauf.nr = 0;
          wortZeigen();
          return;
        }
        tagFertig();
        return;
      }
      wortZeigen();
    }, 320);
  }

  function konfetti(){
    const zeichen = ["⭐","❄️","🎁","🔔","🍪","🎄","✨","🧸"];
    for(let i=0;i<22;i++){
      const f = document.createElement("div");
      f.className = "konfetti";
      f.textContent = waehle(zeichen);
      f.style.left = zufall(2,96) + "%";
      f.style.animationDuration = (zufall(26,46)/10) + "s";
      f.style.animationDelay = (zufall(0,16)/10) + "s";
      f.style.setProperty("--drift", zufall(-60,60) + "px");
      document.body.appendChild(f);
      setTimeout(()=>f.remove(), 7000);
    }
  }

  function tagFertig(){
    const t = lauf.tag;
    /* Wer kein Wort wiederholen musste, bekommt drei Sterne. Gezählt wird,
       wie oft "Nochmal" gedrückt wurde - nicht, wie oft am Ende "Gelesen"
       dasteht: Ein wiederholtes Wort wird ja schliesslich auch gelesen. */
    const sterne = lauf.wiederholt === 0 ? 3 : lauf.wiederholt <= 2 ? 2 : 1;
    const alt = tagStand(t);
    if(!alt || sterne > (alt.sterne || 0)){
      stand[JAHR] = stand[JAHR] || {};
      stand[JAHR][t] = { fertig:true,
                         richtig: WOERTER_PRO_TAG,
                         sterne: Math.max(sterne, (alt && alt.sterne) || 0) };
      standSichern();
    }
    const neuesLicht = !alt;
    $("ov-tag").classList.remove("is-offen");
    const lied = liedSpielen(t - 1);
    konfetti();
    $("fertig-bild").textContent = gabeFuer(t);
    $("fertig-titel").textContent = "Türchen " + t + " gelesen!";
    $("fertig-text").textContent = WOERTER_PRO_TAG + " Wörter geschafft.";
    $("fertig-spruch").textContent = "🔔 " + lied;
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

  /* ================= Buchstaben ================= */
  function buchstabenZeichnen(){
    const box = $("buchstaben");
    box.innerHTML = "";
    BUCHSTABEN.forEach(b => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "buchstabe" + (bekannt.indexOf(b) >= 0 ? " an" : "");
      el.dataset.buchstabe = b;
      el.textContent = b;
      el.addEventListener("click", ()=>{
        const i = bekannt.indexOf(b);
        if(i >= 0) bekannt.splice(i,1); else bekannt.push(b);
        buchstabenSichern();
        buchstabenZeichnen();
      });
      box.appendChild(el);
    });
    const n = moeglicheWoerter(bekannt).length;
    const el = $("wortzahl");
    el.textContent = n === 0 ? "Noch kein Wort möglich – bitte mehr anhaken."
                   : n + (n === 1 ? " Wort" : " Wörter") + " sind damit möglich";
    el.className = "wortzahl" + (n < 10 ? " wenig" : "");
  }

  /* ================= Kinder ================= */
  function kindGitterZeichnen(){
    const box = $("kind-gitter");
    box.innerHTML = "";
    kinder.forEach(k => {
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
      bekannt = buchstabenLaden();      /* jedes Kind kann woanders stehen */
      kindZeichnen(); tuerenZeichnen(); baumZeichnen(false);
      syncen(true);
    }
    $("ov-kind").classList.remove("is-offen");
  }
  let nameFuer = null, nameBild = "⭐";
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
    $("name-titel").textContent = k ? "Kind umbenennen" : "Neues Kind";
    $("name-feld").value = k ? (k.name || "") : "";
    $("btn-name-weg").hidden = !k || kinder.length < 2;
    bildWahlZeichnen();
    $("ov-kind").classList.remove("is-offen");
    $("ov-name").classList.add("is-offen");
    setTimeout(()=>$("name-feld").focus(), 60);
  }
  function nameSpeichern(){
    const n = ($("name-feld").value || "").trim().slice(0,14) || "Kind";
    if(nameFuer){ nameFuer.name = n; nameFuer.bild = nameBild; }
    else{
      const neu = { id: neueKennung(), name:n, bild:nameBild };
      kinder.push(neu); kind = neu;
      stand = standLaden(); bekannt = buchstabenLaden();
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
    try{ localStorage.removeItem("lesen." + weg);
         localStorage.removeItem("lesen.buchstaben." + weg); }catch(e){}
    if(kind.id === weg) kind = kinder[0];
    kinderSichern();
    stand = standLaden(); bekannt = buchstabenLaden();
    $("ov-name").classList.remove("is-offen");
    kindZeichnen(); tuerenZeichnen(); baumZeichnen(false);
    kindGitterZeichnen();
    $("ov-kind").classList.add("is-offen");
  }
  function kindZeichnen(){
    $("kind-bild").textContent = kind.bild || "🙂";
    $("kind-name").textContent = kind.name || "Kind";
  }

  /* ================= Probelauf ================= */
  function probeZeichnen(){
    const b = $("probe-banner");
    b.hidden = !probe;
    if(!probe) return;
    $("probe-text").textContent = "Probelauf: So sieht der " + probeTag + ". Dezember aus.";
    document.body.classList.add("ist-probe");
    $("probe-tage").value = String(probeTag);
    syncSagen("Probelauf – es wird nichts abgeglichen.");
  }
  function probeLeeren(){
    kinder.forEach(k => { try{ localStorage.removeItem("lesen.probe." + k.id); }catch(e){} });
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

  $("btn-gelesen").addEventListener("click", ()=>weiter(true));
  $("btn-nochmal").addEventListener("click", ()=>weiter(false));
  $("btn-tag-zu").addEventListener("click", ()=>{
    lauf.zaehler++;
    $("ov-tag").classList.remove("is-offen");
  });
  $("btn-fertig-zu").addEventListener("click", ()=>$("ov-fertig").classList.remove("is-offen"));

  $("btn-buchstaben").addEventListener("click", ()=>{
    buchstabenZeichnen();
    $("ov-buchstaben").classList.add("is-offen");
  });
  $("btn-b-ok").addEventListener("click", ()=>$("ov-buchstaben").classList.remove("is-offen"));
  $("btn-b-start").addEventListener("click", ()=>{
    bekannt = START_BUCHSTABEN.slice(); buchstabenSichern(); buchstabenZeichnen();
  });
  $("btn-b-alle").addEventListener("click", ()=>{
    bekannt = BUCHSTABEN.slice(); buchstabenSichern(); buchstabenZeichnen();
  });

  $("btn-kind").addEventListener("click", ()=>{
    kindGitterZeichnen(); $("ov-kind").classList.add("is-offen");
  });
  $("btn-kind-zu").addEventListener("click", ()=>$("ov-kind").classList.remove("is-offen"));
  $("btn-kind-neu").addEventListener("click", ()=>nameOeffnen(null));
  $("btn-kind-aendern").addEventListener("click", ()=>nameOeffnen(kind));
  $("btn-name-ok").addEventListener("click", nameSpeichern);
  $("btn-name-weg").addEventListener("click", nameLoeschen);
  $("btn-name-zu").addEventListener("click", ()=>{
    $("ov-name").classList.remove("is-offen");
    kindGitterZeichnen(); $("ov-kind").classList.add("is-offen");
  });
  $("name-feld").addEventListener("keydown", e => { if(e.key === "Enter") nameSpeichern(); });

  $("btn-koppeln").addEventListener("click", ()=>{
    $("koppel-link").textContent = koppelLink();
    $("koppel-hinweis").textContent = "";
    $("btn-teilen").hidden = !navigator.share;
    $("ov-koppeln").classList.add("is-offen");
  });
  $("btn-koppel-zu").addEventListener("click", ()=>$("ov-koppeln").classList.remove("is-offen"));
  $("btn-teilen").addEventListener("click", ()=>{
    if(navigator.share) navigator.share({ title:"Lese-Adventskalender", url:koppelLink() }).catch(()=>{});
  });
  $("btn-kopieren").addEventListener("click", ()=>{
    const url = koppelLink();
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(url)
        .then(()=>$("koppel-hinweis").textContent = "Link kopiert.")
        .catch(()=>$("koppel-hinweis").textContent = "Bitte den Link oben von Hand kopieren.");
    }else{
      $("koppel-hinweis").textContent = "Bitte den Link oben von Hand kopieren.";
    }
  });

  probeZeichnen();
  $("btn-probe-weg").addEventListener("click", probeLeeren);
  $("probe-tage").addEventListener("change", e => {
    const t = Number(e.target.value);
    location.search = t ? "?tag=" + t : "";
  });
  if(vomLink) syncSagen("Mit dem anderen Handy verbunden.");
  syncen(true);
  document.addEventListener("visibilitychange", ()=>{ if(!document.hidden) syncen(true); });

  window.LESEN = { lauf:lauf, standJetzt:()=>stand, bekannt:()=>bekannt,
                   tagWoerter:tagWoerter, heute:heute, kind:()=>kind,
                   kinder:()=>kinder, code:()=>code, dbZweig:dbZweig,
                   probe:probe, probeTag:probeTag, syncen:syncen,
                   staendeVereinen:staendeVereinen, LIEDER:LIEDER };
})();
