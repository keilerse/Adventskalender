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
     Der Kalender liegt auf derselben Adresse wie der Rechen-Ritter, also
     teilen sich beide den Speicher des Browsers. Die Konten werden nur
     gelesen; angelegt werden sie drüben. */
  function kindListe(){
    try{
      const l = JSON.parse(localStorage.getItem("rechenritter.konten") || "[]");
      return Array.isArray(l) ? l.filter(x => x && x.id) : [];
    }catch(e){ return []; }
  }
  function kindLesen(){
    const l = kindListe();
    try{
      const id = localStorage.getItem("rechenritter.aktiv");
      const k = l.filter(x => x.id === id)[0];
      if(k) return k;
    }catch(e){}
    return l.length ? l[0] : { id:"gast", name:"Du", bild:"🙂" };
  }
  let kind = kindLesen();
  const standKey = () => "advent." + kind.id;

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

  /* ================= Datum =================
     Ein Türchen ist auf, sobald sein Tag da ist; verpasste bleiben offen,
     damit ein vergessener Tag nicht verloren ist. Künftige bleiben zu. */
  function heute(){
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
  const klangGut    = () => { ton(784,.12,"triangle",0,.12); ton(1047,.18,"triangle",.09,.12); };
  const klangDaneben= () => ton(170,.24,"sawtooth",0,.09);
  /* "Kling, Glöckchen, klingelingeling" - die ersten Töne. */
  const KLING = [659,659,659, 587,587,587, 523,587,659,523];
  const klangFertig = () => KLING.forEach((h,i)=>ton(h,.26,"triangle",i*.17,.12));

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
      klangGut();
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
    klangFertig();
    $("fertig-bild").textContent = gabeFuer(t);
    $("fertig-titel").textContent = "Türchen " + t + " geschafft!";
    $("fertig-text").textContent = lauf.richtig + " von " + AUFGABEN + " auf Anhieb richtig.";
    $("fertig-spruch").textContent = SPRUECHE[(t-1) % SPRUECHE.length];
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
  }

  /* ================= Kinderwahl ================= */
  function kindGitterZeichnen(){
    const box = $("kind-gitter");
    box.innerHTML = "";
    const liste = kindListe();
    if(!liste.length){
      const p = document.createElement("p");
      p.className = "hinweis";
      p.textContent = "Noch kein Kind angelegt – das geht im Rechen-Ritter.";
      box.appendChild(p);
      return;
    }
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
      try{ localStorage.setItem("rechenritter.aktiv", id); }catch(e){}
      lauf.zaehler++;
      kind = kindLesen();
      stand = standLaden();
      kindZeichnen();
      tuerenZeichnen();
      baumZeichnen(false);
    }
    $("ov-kind").classList.remove("is-offen");
  }
  function kindZeichnen(){
    $("kind-bild").textContent = kind.bild || "🙂";
    $("kind-name").textContent = kind.name || "Du";
  }

  /* ================= Start ================= */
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
  });
  $("btn-fertig-zu").addEventListener("click", ()=>$("ov-fertig").classList.remove("is-offen"));
  $("btn-kind").addEventListener("click", ()=>{
    kindGitterZeichnen();
    $("ov-kind").classList.add("is-offen");
  });
  $("btn-kind-zu").addEventListener("click", ()=>$("ov-kind").classList.remove("is-offen"));

  /* Für die Testläufe sichtbar, sonst nichts nach aussen. */
  window.ADVENT = { lauf:lauf, standJetzt:()=>stand, tagAufgaben:tagAufgaben,
                    tagStufe:tagStufe, staendeVereinen:staendeVereinen,
                    heute:heute, JAHR:JAHR, TUEREN:TUEREN, AUFGABEN:AUFGABEN };
})();
