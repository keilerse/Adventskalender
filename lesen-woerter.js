/* =====================================================================
   lesen-woerter.js – Wortschatz, Buchstaben und Laute für den Lese-Kalender.

   Alle Wörter sind höchstens fünf Buchstaben lang und stammen aus dem, was
   eine Erstklässlerin kennt.

   WICHTIG ist dabei die Unterscheidung zwischen Buchstaben und Lauten:
   Wer E und I kennt, kann "ein" noch lange nicht lesen - *ei* ist ein
   eigener Laut und wird eigens gelernt. Dasselbe gilt für au, eu, äu, ch,
   sch, ie, pf, ng, qu und ck. Ein Wort erscheint deshalb nur, wenn jeder
   seiner Bausteine angehakt ist, und dabei zählt die Lautverbindung, nicht
   der Einzelbuchstabe.
   ===================================================================== */
"use strict";

/* Reihenfolge wie im Unterricht üblich: erst die tragenden Laute, dann die
   selteneren. */
const BUCHSTABEN = [
  "M","A","L","E","I","O","S","T","N","R","U","F","D","H","B","W","K","G",
  "P","Z","Ä","Ö","Ü","C","J","V","Q","X","Y"
];

/* Die Lautverbindungen. Sie werden getrennt angehakt - und sie gehen beim
   Zerlegen eines Wortes VOR den Einzelbuchstaben, sonst käme "ein" durch,
   sobald E und I bekannt sind. Die längste passt zuerst, damit "sch" nicht
   als "s"+"ch" durchrutscht. */
const LAUTE = ["SCH","EI","AU","EU","ÄU","CH","IE","PF","NG","QU","CK"];

/* Womit man anfangen kann: die elf tragenden Buchstaben, noch keine
   Lautverbindung. */
const START_BUCHSTABEN = ["M","A","L","E","I","O","S","T","N","R","U"];

const WOERTER = [
  /* --- die kleinen Wörter, die überall vorkommen --- */
  "an","in","im","am","um","es","er","so","du","da","wo","ab","aus","und",
  "mit","bei","vor","für","von","nach","ohne","oder","noch","sehr","viel",
  "hier","dort","oben","nie","mein","dein","sein","wir","ihr","man","was",
  "wer","wie","wenn","dann","aber","auch","nur","uns","doch","mal","ja",
  "nein","bald","gern","ein","als","bis","denn","dem","den","der","das",
  /* --- Wiewörter --- */
  "rot","alt","neu","gut","nass","laut","kalt","warm","hart","weit","nah",
  "bunt","hell","dick","dünn","fein","frei","froh","leer","voll","still",
  "wild","müde","nett","toll","klein","lang","rund","fest","flott","glatt",
  "krumm","mutig","roh","satt","stolz","total","wund","zart",
  /* --- Tiere --- */
  "Esel","Igel","Maus","Hund","Kuh","Hase","Bär","Wolf","Wal","Uhu","Rabe",
  "Ente","Eule","Elch","Biene","Käfer","Katze","Kater","Krebs","Kamel",
  "Huhn","Hahn","Henne","Gans","Wurm","Pony","Pferd","Panda","Tiger",
  "Taube","Robbe","Ratte","Möwe","Schaf","Fisch","Fuchs","Dachs","Lama",
  "Affe","Reh","Lurch","Zebra","Otter","Dohle","Molch","Puma","Dogge","Nager",
  "Löwe","Esel","Made","Mader","Lurch",
  /* --- draußen --- */
  "Ast","Baum","Berg","Blume","Erde","Feld","Gras","Insel","Laub","Loch",
  "Meer","Mond","Moos","Nest","Oase","Rose","Sand","See","Sonne","Stein",
  "Stern","Tal","Tau","Teich","Ufer","Wald","Wand","Welle","Wind","Wiese",
  "Zaun","Zelt","Nebel","Wolke","Regen","Blatt","Busch","Pilz","Hafen",
  "Halde","Lager","Weide","Boden","Hügel","Mulde","Natur","Monat","Osten","Sumpf","Halm","Stamm",
  /* --- im Haus --- */
  "Bett","Brot","Bus","Dose","Decke","Eis","Gabel","Glas","Geld","Gold",
  "Hut","Haus","Hose","Jacke","Kanne","Karte","Kerze","Kleid","Knopf",
  "Kamm","Korb","Küche","Lampe","Milch","Mund","Mus","Nase","Nuss","Netz",
  "Ofen","Ohr","Obst","Paket","Post","Platz","Puppe","Rad","Ring","Rock",
  "Saft","Salat","Salz","Seil","Sofa","Socke","Stuhl","Tisch","Topf",
  "Tor","Tuch","Turm","Tier","Uhr","Vase","Zahn","Zopf","Zug","Ball",
  "Auto","Auge","Arm","Apfel","Boot","Buch","Idee","Lied","Leim","Lust",
  "Mauer","Motor","Liste","Linse","Laute","Sturm","Strom","Mist","Mast",
  "Rest","Torte","Motte","Rolle","Tonne","Nonne","Tasse","Tante","Ernte",
  "Liter","Meter","Lotse","Noten","Rosen","Salon","Sorte","Mitte","Latte",
  "Matte","Note","Rost","Last","List","Lot","Los","Ton","Mus",
  /* --- Weihnachten --- */
  "Engel","Gabe","Keks","Kugel","Tanne","Zimt","Stall","Kranz","Krone",
  "Stroh","Licht","Hirte","Rute","Lamm","Stall","Esel","Stern",
  /* --- Tunwörter --- */
  "lesen","malen","sehen","geben","gehen","holen","hören","legen","leben",
  "rufen","sagen","essen","baden","bauen","heben","laden","loben","mähen",
  "raten","säen","malt","sitzt","steht","geht","ruft","sagt","sucht",
  "trägt","turnt","wohnt","hilft","hält","zeigt","baut","holt","legt",
  "lernt","liebt","sieht","rollt","lebt","redet","lotst","mault"
];

/* Doppelte und zu lange raus - beim Schreiben einer langen Liste schleichen
   sich beide ein, und still verschluckte Einträge sind schlechter als eine
   Liste, die man beim Testen gleich sieht. */
const WORTLISTE = (function(){
  const gesehen = {}, aus = [];
  WOERTER.forEach(w => {
    const k = w.toLowerCase();
    if(!gesehen[k] && k.length <= 5){ gesehen[k] = 1; aus.push(w); }
  });
  return aus;
})();

/* Ein Wort in seine Bausteine zerlegen: Lautverbindungen zuerst, die
   längste zuerst. "Schaf" wird zu SCH-A-F, "ein" zu EI-N - und nicht zu
   E-I-N, denn so liest es kein Kind. */
function wortTeile(wort){
  const w = wort.toUpperCase();
  const teile = [];
  let i = 0;
  while(i < w.length){
    let laut = null;
    for(let l = 3; l >= 2 && !laut; l--){
      const stueck = w.substr(i, l);
      if(LAUTE.indexOf(stueck) >= 0) laut = stueck;
    }
    if(laut){ teile.push(laut); i += laut.length; }
    else { teile.push(w.charAt(i)); i++; }
  }
  return teile;
}

/* Ein Wort passt, wenn jeder Baustein angehakt ist. */
function wortPasst(wort, bekannt){
  const teile = wortTeile(wort);
  for(let i = 0; i < teile.length; i++){
    if(bekannt.indexOf(teile[i]) < 0) return false;
  }
  return true;
}
function moeglicheWoerter(bekannt){
  return WORTLISTE.filter(w => wortPasst(w, bekannt));
}
