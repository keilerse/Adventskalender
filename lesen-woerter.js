/* =====================================================================
   lesen-woerter.js – Wortschatz und Buchstaben für den Lese-Kalender.

   Alle Wörter sind höchstens fünf Buchstaben lang und stammen aus dem, was
   eine Erstklässlerin kennt: Dinge, die man zeigen kann, dazu gebräuchliche
   Tu- und Wiewörter und die kleinen Wörter, die in jedem Satz vorkommen.

   Welche davon drankommen, entscheidet die Buchstabenauswahl: Ein Wort
   erscheint nur, wenn JEDER seiner Buchstaben angehakt ist. So wächst der
   Kalender mit - man hakt an, was in der Schule durchgenommen wurde.
   ===================================================================== */
"use strict";

/* Reihenfolge wie im Unterricht üblich: erst die tragenden Laute, dann die
   selteneren. Was vorne steht, wird zuerst angehakt. */
const BUCHSTABEN = [
  "M","A","L","E","I","O","S","T","N","R","U","F","D","H","B","W","K","G",
  "P","Z","Ä","Ö","Ü","C","J","V","ß","Q","X","Y"
];

/* Womit man anfangen kann - damit gibt es schon genug zu lesen. */
const START_BUCHSTABEN = ["M","A","L","E","I","O","S","T","N","R","U"];

const WOERTER = [
  /* --- die kleinen Wörter, die überall vorkommen --- */
  "an","in","im","am","um","es","er","so","du","da","wo","ab","auf","aus",
  "ein","und","mit","bei","vor","für","von","nach","ohne","oder","noch",
  "sehr","viel","hier","dort","oben","nie","mein","dein","sein","wir",
  "ihr","man","was","wer","wie","wenn","dann","aber","auch","nur","uns",
  "doch","mal","ja","nein","heut","bald","gern",
  /* --- Wiewörter --- */
  "rot","alt","neu","gut","nass","laut","kalt","warm","hart","weit","nah",
  "bunt","hell","dick","dünn","fein","frei","froh","groß","süß","weiß",
  "leer","voll","still","wild","müde","nett","toll","klein","lang","rund",
  /* --- Tiere --- */
  "Esel","Igel","Maus","Hund","Kuh","Hase","Bär","Wolf","Wal","Uhu","Rabe",
  "Ente","Eule","Elch","Biene","Käfer","Katze","Kater","Krebs","Kamel",
  "Huhn","Hahn","Henne","Gans","Geiß","Wurm","Pony","Pferd","Panda","Tiger",
  "Taube","Robbe","Ratte","Möwe","Schaf","Fisch","Fuchs","Dachs","Lama",
  "Affe","Reh","Lurch","Zebra","Otter","Dohle","Molch",
  /* --- draußen --- */
  "Ast","Baum","Berg","Blume","Erde","Feld","Gras","Insel","Laub","Loch",
  "Meer","Mond","Moos","Nest","Oase","Rose","Sand","See","Sonne","Stein",
  "Stern","Tal","Tau","Teich","Ufer","Wald","Wand","Welle","Wind","Wiese",
  "Zaun","Zelt","Nebel","Wolke","Regen","Blatt","Busch","Pilz",
  /* --- im Haus --- */
  "Bett","Brot","Bus","Dose","Decke","Eis","Gabel","Glas","Geld","Gold",
  "Hut","Haus","Hose","Jacke","Kanne","Karte","Kerze","Kleid","Knopf",
  "Kamm","Korb","Küche","Lampe","Milch","Mund","Mus","Nase","Nuss","Netz",
  "Ofen","Ohr","Obst","Paket","Post","Platz","Puppe","Rad","Ring","Rock",
  "Saft","Salat","Salz","Seil","Sofa","Socke","Stuhl","Tisch","Topf",
  "Tor","Tuch","Turm","Tier","Uhr","Vase","Zahn","Zopf","Zug","Ball",
  "Auto","Auge","Arm","Apfel","Boot","Buch","Idee","Lied","Leim","Lust",
  "Mauer","Motor","Monat","Natur","Liste","Linse","Meise",
  "Leine","Reise","Riese","Laute","Sturm","Strom","Mist","Mast","Rest",
  /* --- Weihnachten --- */
  "Engel","Gabe","Keks","Kugel","Tanne","Zimt","Stall","Kranz","Krone",
  "Stroh","Licht","Stall","Hirte","Esel","Gans","Lied",
  /* --- Tunwörter --- */
  "lesen","malen","sehen","geben","gehen","holen","hören","legen","leben",
  "rufen","sagen","essen","baden","bauen","heben",
  "laden","loben","mähen","raten","reden","säen",
  "lauft","liest","malt","singt","sitzt","steht","geht","kommt","macht",
  "nimmt","ruft","sagt","sucht","trägt","turnt","wohnt","hilft","fängt",
  "sieht","liebt","lernt","hält","zeigt","baut","malt","holt","legt"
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

/* Ein Wort passt, wenn jeder seiner Buchstaben angehakt ist. */
function wortPasst(wort, bekannt){
  const w = wort.toUpperCase();
  for(let i = 0; i < w.length; i++){
    if(bekannt.indexOf(w.charAt(i)) < 0) return false;
  }
  return true;
}
function moeglicheWoerter(bekannt){
  return WORTLISTE.filter(w => wortPasst(w, bekannt));
}
