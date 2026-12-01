/* =====================================================================
   musik.js – Glockenspiel und Hintergrundmusik für beide Kalender.

   Es wird keine Datei geladen: Jeder Ton entsteht aus zwei Sinusschwingungen
   - dem Grundton und der Oktave darüber, die schneller ausklingt. Das ergibt
   den hellen, metallischen Anschlag eines Glockenspiels. Damit stellt sich
   auch die Frage nach Tonrechten nicht: Es gibt nichts zu lizenzieren.

   Die Lieder sind Volkslieder, lange gemeinfrei, und auf die bekannte
   Anfangszeile gekürzt - mehr braucht es für einen Jubel nicht.
   ===================================================================== */
"use strict";

const NOTEN = {
  G1:392.00, A1:440.00, H1:493.88,
  C:523.25, D:587.33, E:659.25, F:698.46, G:783.99, A:880.00, H:987.77,
  c:1046.50, d:1174.66, e:1318.51, f:1396.91, g:1567.98
};

/* Eine Fünftonleiter: Darin klingt jeder Ton zu jedem anderen gut. Deshalb
   kann man sie Schritt für Schritt hochgehen, ohne dass es je schief wird -
   genau das, was ein Kind nach jeder richtigen Antwort hören soll. */
const LEITER = ["C","D","E","G","A","c","d","e","g","c"];

/* [Ton, Dauer in Vierteln] */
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
  { name:"Kling, Glöckchen",
    noten:[["E",1],["E",1],["E",2],["D",1],["D",1],["D",2],
           ["C",1],["D",1],["E",1],["C",2]] }
];

const MUSIK = (function(){
  let hall = null;
  function hallHolen(){
    if(!hall){
      try{ hall = new (window.AudioContext || window.webkitAudioContext)(); }catch(e){}
    }
    /* Browser halten den Klang an, bis der Mensch etwas angetippt hat. */
    if(hall && hall.state === "suspended") hall.resume();
    return hall;
  }

  function glocke(hz, start, laut, dauer){
    const h = hallHolen();
    if(!h) return;
    const t = h.currentTime + (start || 0);
    const d = dauer || 1.5, v = laut || .16;
    [[1, d, v], [2, d * .45, v * .35]].forEach(p => {
      const o = h.createOscillator(), g = h.createGain();
      o.type = "sine"; o.frequency.value = hz * p[0];
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(p[2], t + .012);
      g.gain.exponentialRampToValueAtTime(.0001, t + p[1]);
      o.connect(g); g.connect(h.destination);
      o.start(t); o.stop(t + p[1] + .06);
    });
  }

  /* Der n-te Ton der Fünftonleiter - nach zehn Antworten ist von selbst
     eine kleine Melodie zusammengekommen. */
  function stufe(n, laut){
    glocke(NOTEN[LEITER[Math.max(0, Math.min(n, LEITER.length-1))]], 0, laut || .16, 1.4);
  }

  /* Ein Lied einmal spielen. takt = Sekunden je Viertel. */
  function lied(nr, laut, takt){
    const l = LIEDER[((nr % LIEDER.length) + LIEDER.length) % LIEDER.length];
    const s = takt || .3;
    let t = 0;
    l.noten.forEach(n => {
      glocke(NOTEN[n[0]] || NOTEN.C, t, laut || .17, Math.max(.7, n[1] * .5));
      t += n[1] * s;
    });
    return { name: l.name, dauer: t };
  }

  /* ---- Hintergrundmusik ----
     Leise, langsam, mit Pausen zwischen den Liedern: Sie soll den Raum füllen,
     nicht den Vordergrund besetzen. Standardmässig AUS - Musik, die von selbst
     losgeht, ist eine Zumutung.

     Drei Dinge entscheiden, ob gerade gespielt wird:
       gewollt   - was der Mensch eingestellt hat, bleibt gespeichert
       pausiert  - ein Türchen ist offen; dort klingen die eigenen Töne, und
                   zwei Melodien übereinander ergeben Brei
       versteckt - die Seite liegt in der Tasche
     Gespielt wird nur, wenn alle drei es erlauben. */
  const KEY = "advent.musik";
  let gewollt = false, pausiert = false, laeuft = false, uhr = null, naechstes = 0;
  try{ gewollt = localStorage.getItem(KEY) === "an"; }catch(e){}

  function weiter(){
    if(!laeuft) return;
    const l = lied(naechstes++, .055, .52);     /* leise und gemächlich */
    uhr = setTimeout(weiter, (l.dauer + 3.5) * 1000);
  }
  /* Eine Stelle entscheidet, ob Klang kommt - so können sich die drei
     Schalter nicht widersprechen. */
  function pruefen(){
    const soll = gewollt && !pausiert && !document.hidden;
    if(soll === laeuft) return;
    if(soll){
      laeuft = true;
      hallHolen();
      naechstes = Math.floor(Math.random() * LIEDER.length);
      weiter();
    }else{
      laeuft = false;
      if(uhr){ clearTimeout(uhr); uhr = null; }
    }
  }
  function umschalten(){
    gewollt = !gewollt;
    try{ localStorage.setItem(KEY, gewollt ? "an" : "aus"); }catch(e){}
    pruefen();
    return gewollt;
  }
  /* Solange ein Türchen offen ist: still. */
  function pausieren(){ pausiert = true; pruefen(); }
  function fortsetzen(){ pausiert = false; pruefen(); }
  function starten(){ gewollt = true; pruefen(); }

  document.addEventListener("visibilitychange", pruefen);

  /* musikAn() meldet den WUNSCH, nicht ob gerade Töne kommen - sonst zeigte
     der Knopf "aus", während nur ein Türchen offen ist. */
  return { glocke:glocke, stufe:stufe, lied:lied, LIEDER:LIEDER, NOTEN:NOTEN,
           musikAn:()=>gewollt, musikGemerkt:()=>gewollt, musikKlingt:()=>laeuft,
           umschalten:umschalten, starten:starten,
           pausieren:pausieren, fortsetzen:fortsetzen };
})();
