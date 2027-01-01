/* Foody – Zutaten und Gerichte
   ------------------------------------------------------------------
   Preise sind grobe Schätzungen für Discounter-Eigenmarken, keine echten Ladenpreise.
   Alle Mengen in den Gerichten gelten für 4 Personen. */
(() => {
"use strict";

/* Abteilungen in der Reihenfolge, in der man durch den Laden läuft */
const ABTEILUNGEN = {
  gem: "Obst & Gemüse",
  brot: "Brot",
  kuehl: "Kühlregal",
  fleisch: "Fleisch & Wurst",
  tk: "Tiefkühl",
  regal: "Nudeln, Reis & Dosen",
  basis: "Gewürze & Grundvorrat",
  sonst: "Sonstiges"
};

/* id: [Name, Abteilung, Einheit, Packungsgröße, Packungspreis €, weitere Namen zum Erkennen] */
const Z = {
  kartoffeln:   ["Kartoffeln", "gem", "g", 2000, 2.3, "kartoffel"],
  zwiebeln:     ["Zwiebeln", "gem", "Stk", 8, 1.2, "zwiebel"],
  knoblauch:    ["Knoblauch", "gem", "Zehe", 10, 0.6, "knoblauchzehe|knoblauchzehen"],
  moehren:      ["Möhren", "gem", "g", 1000, 1.2, "möhre|karotte|karotten|mohrrüben"],
  paprika:      ["Paprika", "gem", "Stk", 3, 1.9, "paprikaschote|paprikaschoten|rote paprika"],
  zucchini:     ["Zucchini", "gem", "Stk", 1, 0.7, ""],
  brokkoli:     ["Brokkoli", "gem", "Stk", 1, 1.3, "broccoli"],
  blumenkohl:   ["Blumenkohl", "gem", "Stk", 1, 2.0, ""],
  lauch:        ["Lauch", "gem", "Stk", 1, 0.8, "porree|lauchstange|lauchstangen"],
  weisskohl:    ["Weißkohl", "gem", "Stk", 1, 1.8, "weisskohl|kohl|spitzkohl"],
  gurke:        ["Gurke", "gem", "Stk", 1, 0.8, "salatgurke|gurken"],
  tomaten:      ["Tomaten", "gem", "g", 500, 1.6, "tomate|kirschtomaten"],
  salat:        ["Eisbergsalat", "gem", "Stk", 1, 1.1, "salat|kopfsalat|blattsalat"],
  champignons:  ["Champignons", "gem", "g", 400, 1.7, "pilze|champignon"],
  lauchzwiebeln:["Lauchzwiebeln", "gem", "Bund", 1, 0.7, "frühlingszwiebel|frühlingszwiebeln|lauchzwiebel"],

  broetchen:    ["Brötchen", "brot", "Stk", 4, 1.0, "burgerbrötchen|semmel"],
  wraps:        ["Wraps", "brot", "Stk", 8, 1.6, "tortillas|tortilla|weizentortillas|wrap"],

  milch:        ["Milch", "kuehl", "ml", 1000, 1.1, ""],
  sahne:        ["Kochsahne", "kuehl", "ml", 200, 0.8, "sahne|schlagsahne|cremefine"],
  quark:        ["Quark", "kuehl", "g", 500, 1.2, "magerquark|speisequark"],
  joghurt:      ["Naturjoghurt", "kuehl", "g", 500, 0.8, "joghurt"],
  kaese:        ["Geriebener Käse", "kuehl", "g", 250, 2.0, "käse|reibekäse|gouda|emmentaler|geriebener gouda"],
  feta:         ["Hirtenkäse", "kuehl", "g", 200, 1.3, "feta|fetakäse|schafskäse"],
  butter:       ["Butter", "kuehl", "g", 250, 1.9, "margarine"],
  eier:         ["Eier", "kuehl", "Stk", 10, 2.2, "ei"],

  hack:         ["Hackfleisch", "fleisch", "g", 500, 4.8, "gehacktes|hack|rinderhack|gemischtes hackfleisch|rinderhackfleisch"],
  haehnchen:    ["Hähnchenbrust", "fleisch", "g", 600, 6.0, "hähnchen|hähnchenbrustfilet|hähnchenfilet|hühnerbrust"],
  schenkel:     ["Hähnchenschenkel", "fleisch", "g", 1200, 4.5, "hähnchenkeulen"],
  bratwurst:    ["Bratwürste", "fleisch", "Stk", 5, 3.0, "bratwurst"],
  wiener:       ["Wiener Würstchen", "fleisch", "Stk", 5, 2.4, "würstchen|wiener"],
  schinken:     ["Kochschinken", "fleisch", "g", 200, 1.9, "schinken|gekochter schinken"],
  speck:        ["Speckwürfel", "fleisch", "g", 250, 2.3, "speck|schinkenwürfel"],

  fischst:      ["Fischstäbchen", "tk", "Stk", 15, 2.7, ""],
  seelachs:     ["Seelachsfilet", "tk", "g", 800, 6.5, "seelachs|fischfilet"],
  erbsen:       ["Erbsen (TK)", "tk", "g", 750, 1.6, "erbsen"],
  spinat:       ["Blattspinat (TK)", "tk", "g", 450, 1.2, "spinat|blattspinat"],

  spaghetti:    ["Spaghetti", "regal", "g", 500, 0.8, ""],
  nudeln:       ["Nudeln", "regal", "g", 500, 0.8, "penne|fusilli|pasta|kurze nudeln|makkaroni"],
  lasagne:      ["Lasagneplatten", "regal", "g", 500, 1.2, "lasagneblätter"],
  gnocchi:      ["Gnocchi", "regal", "g", 500, 1.0, ""],
  reis:         ["Reis", "regal", "g", 1000, 1.6, "langkornreis"],
  linsen:       ["Rote Linsen", "regal", "g", 500, 1.6, "rote linse"],
  tellerlinsen: ["Tellerlinsen", "regal", "g", 500, 1.5, "linsen|braune linsen"],
  passata:      ["Passierte Tomaten", "regal", "g", 500, 0.7, "passata"],
  dosentom:     ["Stückige Tomaten", "regal", "g", 400, 0.6, "dosentomaten|gehackte tomaten|tomaten aus der dose"],
  tommark:      ["Tomatenmark", "regal", "g", 200, 0.8, ""],
  kidney:       ["Kidneybohnen", "regal", "Dose", 1, 0.7, "kidneybohne|bohnen"],
  mais:         ["Mais", "regal", "Dose", 1, 0.8, ""],
  kichererbsen: ["Kichererbsen", "regal", "Dose", 1, 0.8, ""],
  thunfisch:    ["Thunfisch", "regal", "Dose", 1, 1.1, ""],
  kokosmilch:   ["Kokosmilch", "regal", "ml", 400, 1.2, ""],
  mehl:         ["Mehl", "regal", "g", 1000, 0.8, "weizenmehl"],
  broesel:      ["Semmelbrösel", "regal", "g", 400, 0.8, "paniermehl"],
  hefe:         ["Trockenhefe", "regal", "Pck", 4, 0.6, "hefe"],
  apfelmus:     ["Apfelmus", "regal", "Glas", 1, 1.0, "apfelmark"],
  gewgurken:    ["Gewürzgurken", "regal", "Glas", 1, 1.3, "essiggurken|gewürzgurke"],

  salz:         ["Salz", "basis", "", 1, 0.4, ""],
  pfeffer:      ["Pfeffer", "basis", "", 1, 1.2, ""],
  oel:          ["Öl", "basis", "", 1, 1.9, "rapsöl|sonnenblumenöl|olivenöl|pflanzenöl"],
  paprikapulver:["Paprikapulver", "basis", "", 1, 0.9, "paprika edelsüß"],
  curry:        ["Currypulver", "basis", "", 1, 0.9, "curry"],
  kuemmel:      ["Kreuzkümmel", "basis", "", 1, 1.0, "cumin"],
  oregano:      ["Oregano", "basis", "", 1, 0.8, "italienische kräuter"],
  kraeuter:     ["Kräuter (TK oder getrocknet)", "basis", "", 1, 0.9, "petersilie|schnittlauch|kräuter|basilikum|dill"],
  muskat:       ["Muskat", "basis", "", 1, 1.0, "muskatnuss"],
  zucker:       ["Zucker", "basis", "", 1, 0.9, ""],
  essig:        ["Essig", "basis", "", 1, 0.8, "weißweinessig|apfelessig"],
  senf:         ["Senf", "basis", "", 1, 0.6, ""],
  bruehe:       ["Gemüsebrühe", "basis", "", 1, 1.2, "brühe|brühpulver"],
  sojasosse:    ["Sojasoße", "basis", "", 1, 1.3, "sojasauce"],
  ketchup:      ["Ketchup", "basis", "", 1, 1.3, ""]
};

const ZUTATEN = {};
for (const [id, [n, d, u, p, e, syn]] of Object.entries(Z)) {
  ZUTATEN[id] = { id, n, d, u, p, e, basis: d === "basis", syn: syn ? syn.split("|") : [] };
}

/* ------------------------------------------------------------------
   Gerichte
   zut:   "id menge" – ein ! dahinter heißt: kommt getrennt auf den Tisch, jeder nimmt es oder lässt es
   base:  Beilage, damit nicht dreimal hintereinander Nudeln kommen
   art:   veggie | flex (Fleisch nur auf einer Tellerhälfte) | fleisch | fisch
   g / n: so wird daraus der Teller für den Gemüse-Fan / den Nudel-und-Fleisch-Fan
   tg/tn: Zeichnung der linken / rechten Tellerhälfte
------------------------------------------------------------------- */
const R = [
{ id: "bolognese", name: "Spaghetti mit Linsen-Hack-Bolognese", zeit: 35, base: "Nudeln", art: "fleisch",
  zut: "spaghetti 500, hack 300, linsen 80, moehren 200, zwiebeln 1, knoblauch 1, passata 500, tommark 40, kaese 80!, oel, salz, pfeffer, oregano",
  steps: ["Zwiebel, Knoblauch und Möhren fein reiben oder hacken und in Öl 5 Minuten anschwitzen.", "Linsen, passierte Tomaten, Tomatenmark und 200 ml Wasser dazugeben, 15 Minuten köcheln.", "Hack in einer zweiten Pfanne krümelig braten, salzen und pfeffern.", "Spaghetti kochen. Soße mit Oregano, Salz und Pfeffer abschmecken, dann das Hack unterrühren.", "Mit Käse servieren."],
  g: "Soße stückig lassen und eine extra geraspelte Möhre darüber.", n: "Soße fein pürieren, bevor das Hack hineinkommt. Dann ist kein Stückchen mehr drin.",
  tg: "spaghetti fleck:#C83E26 moehre*6 linse*12", tn: "spaghetti fleck:#B93720 hack*13 kaese*7" },

{ id: "ofenkartoffeln", name: "Ofenkartoffeln mit Kräuterquark", zeit: 50, base: "Kartoffeln", art: "flex",
  zut: "kartoffeln 1200, quark 500, joghurt 100, gurke 1!, wiener 3!, oel, salz, pfeffer, paprikapulver, kraeuter",
  steps: ["Ofen auf 200 °C vorheizen. Kartoffeln waschen, in Spalten schneiden, mit Öl, Salz und Paprikapulver mischen.", "Auf dem Blech 35 bis 40 Minuten backen, einmal wenden.", "Quark mit Joghurt, Kräutern, Salz und Pfeffer glatt rühren.", "Gurke in Scheiben schneiden. Würstchen 5 Minuten in heißem Wasser ziehen lassen."],
  g: "Viel Gurke und Quark, Würstchen weglassen.", n: "Knusprige Spalten mit Würstchen, Quark als Dip daneben.",
  tg: "ecke*7 gurke*6 quark*1", tn: "ecke*9 wurst*2 quark*1" },

{ id: "haehnchenpfanne", name: "Hähnchen-Gemüse-Pfanne mit Reis", zeit: 30, base: "Reis", art: "flex",
  zut: "reis 300, haehnchen 400!, paprika 2!, moehren 200!, brokkoli 1!, knoblauch 1, sojasosse, oel, zucker, pfeffer",
  steps: ["Reis nach Packung kochen.", "Hähnchen in Streifen schneiden, in Öl rundum braten, bis es ganz durch ist. Herausnehmen.", "Möhren, Brokkoli und Paprika in derselben Pfanne 7 Minuten braten.", "Mit 5 EL Sojasoße, 1 TL Zucker, Knoblauch und einem Schuss Wasser ablöschen.", "Hähnchen und Gemüse in getrennten Schüsseln auf den Tisch stellen."],
  g: "Doppelt Gemüse, Hähnchen nach Lust.", n: "Nur Reis, Hähnchen und Soße.",
  tg: "reis brokkoli*4 moehre*4 paprika*4", tn: "reis haehnchen*7" },

{ id: "nudelauflauf", name: "Nudelauflauf, halb Brokkoli, halb Schinken", zeit: 45, base: "Nudeln", art: "flex",
  zut: "nudeln 400, brokkoli 1!, schinken 150!, sahne 200, milch 200, eier 2, kaese 150, salz, pfeffer, muskat",
  steps: ["Ofen auf 190 °C vorheizen. Nudeln 2 Minuten kürzer kochen als angegeben, Brokkoli die letzten 3 Minuten in einem Sieb mitgaren.", "Sahne, Milch und Eier verquirlen, mit Salz, Pfeffer und Muskat würzen.", "Nudeln in die Form geben. Auf die eine Hälfte Brokkoli, auf die andere Schinkenwürfel verteilen.", "Guss darüber, Käse darauf, 25 Minuten backen."],
  g: "Die Brokkoli-Hälfte.", n: "Die Schinken-Hälfte, ganz ohne Grün.",
  tg: "fleck:#F8E7B0 penne*9 brokkoli*6 kaese*5", tn: "fleck:#F8E7B0 penne*11 schinken*8 kaese*6" },

{ id: "chili", name: "Chili aus einem Topf", zeit: 40, base: "Reis", art: "fleisch",
  zut: "hack 400, reis 250, kidney 1, mais 1, dosentom 800, paprika 1, zwiebeln 1, knoblauch 1, tommark 30, joghurt 150!, oel, salz, paprikapulver, kuemmel",
  steps: ["Hack mit Zwiebel und Knoblauch kräftig anbraten, Tomatenmark kurz mitrösten.", "Tomaten dazugeben, mit Paprikapulver, Kreuzkümmel und Salz würzen, 10 Minuten köcheln.", "Zwei große Kellen Hacksoße abnehmen und warm stellen.", "Paprika, abgespülte Bohnen und Mais in den Topf geben, 10 Minuten weiterköcheln.", "Mit Reis und einem Klecks Joghurt servieren."],
  g: "Das volle Chili mit Bohnen, Mais und Paprika.", n: "Die abgenommene Hacksoße pur auf Reis.",
  tg: "reis fleck:#B93720 bohne*7 mais*9 paprika*3", tn: "reis fleck:#A93620 hack*14" },

{ id: "puffer", name: "Kartoffelpuffer mit Apfelmus", zeit: 40, base: "Kartoffeln", art: "veggie",
  zut: "kartoffeln 1200, zwiebeln 1, eier 2, mehl 50, moehren 200!, apfelmus 1!, oel, salz, pfeffer",
  steps: ["Kartoffeln und Zwiebel reiben, in einem Tuch gut ausdrücken.", "Mit Eiern, Mehl, Salz und Pfeffer mischen und den Teig halbieren.", "In die eine Hälfte geriebene Möhren rühren.", "Portionsweise in heißem Öl von beiden Seiten goldbraun braten. Die ohne Möhre zuerst."],
  g: "Puffer mit Möhre, dazu gern ein Klecks Joghurt.", n: "Puffer pur mit Apfelmus.",
  tg: "puffer*3 moehre*6", tn: "puffer*3 mus*1" },

{ id: "pizza", name: "Blechpizza, halb und halb", zeit: 90, base: "Brot", art: "flex",
  zut: "mehl 500, hefe 1, passata 300, kaese 200, paprika 1!, champignons 200!, schinken 150!, oel, salz, zucker, oregano",
  steps: ["Mehl, Hefe, 1 TL Salz, 1 TL Zucker, 3 EL Öl und 300 ml warmes Wasser verkneten. Abgedeckt 45 Minuten gehen lassen.", "Ofen auf 220 °C vorheizen. Teig auf dem Blech ausrollen.", "Passierte Tomaten mit Salz und Oregano würzen und verstreichen.", "Eine Hälfte mit Paprika und Pilzen, die andere mit Schinken belegen. Käse über alles.", "18 bis 20 Minuten backen."],
  g: "Die Gemüse-Hälfte.", n: "Die Schinken-Hälfte.",
  tg: "teig fleck:#D2492F kaese*9 paprika*4 champignon*4", tn: "teig fleck:#D2492F kaese*12 schinken*8" },

{ id: "linsensuppe", name: "Rote-Linsen-Suppe mit Möhren", zeit: 30, base: "Suppe", art: "flex",
  zut: "linsen 300, moehren 400, zwiebeln 1, knoblauch 1, kokosmilch 400, tommark 30, wiener 3!, broetchen 4!, oel, bruehe, curry, salz",
  steps: ["Zwiebel und Knoblauch in Öl anschwitzen, Currypulver und Tomatenmark kurz mitrösten.", "Möhren, Linsen und 1 Liter Brühe dazugeben, 15 Minuten kochen.", "Kokosmilch einrühren und abschmecken.", "Für die glatte Variante die Hälfte pürieren. Würstchen in Scheiben darin warm werden lassen."],
  g: "Suppe stückig mit vielen Möhren.", n: "Glatt püriert mit Würstchen und Brötchen.",
  tg: "voll:#E89A3C moehre*7 linse*16", tn: "voll:#E89A3C wurstscheibe*8" },

{ id: "hackbaellchen", name: "Hackbällchen mit Püree, Erbsen und Möhren", zeit: 45, base: "Kartoffeln", art: "fleisch",
  zut: "hack 500, broetchen 1, eier 1, zwiebeln 1, kartoffeln 1000, milch 200, butter 30, erbsen 250!, moehren 300!, oel, salz, pfeffer, senf, muskat",
  steps: ["Kartoffeln schälen und 20 Minuten kochen. Brötchen in Wasser einweichen und ausdrücken.", "Hack mit Brötchen, Ei, geriebener Zwiebel, 1 TL Senf, Salz und Pfeffer verkneten und Bällchen formen.", "Bällchen in Öl rundum 10 bis 12 Minuten braten, bis sie durch sind.", "Möhren 8 Minuten dünsten, Erbsen die letzten 3 Minuten dazu.", "Kartoffeln mit Milch, Butter und Muskat stampfen."],
  g: "Ein großer Löffel Erbsen und Möhren, zwei Bällchen.", n: "Püree mit Bällchen. Schmecken auch mit Nudeln.",
  tg: "pueree erbse*14 moehre*6 ball*2", tn: "pueree ball*5" },

{ id: "bratnudeln", name: "Gebratene Nudeln mit Ei", zeit: 25, base: "Nudeln", art: "veggie",
  zut: "spaghetti 400, eier 4, moehren 200!, weisskohl 0.25!, lauchzwiebeln 1!, knoblauch 1, sojasosse, oel, zucker",
  steps: ["Spaghetti kochen, abschrecken und mit etwas Öl mischen.", "Eier verquirlen, in der Pfanne stocken lassen, zerteilen und herausnehmen.", "Nudeln in heißem Öl 5 Minuten knusprig braten, mit 4 EL Sojasoße und 1 TL Zucker würzen, Ei dazu. Eine Portion abnehmen.", "Kohl und Möhren in feinen Streifen 5 Minuten braten und mit dem Rest der Nudeln mischen. Lauchzwiebeln darüber."],
  g: "Mit Kohl, Möhren und Lauchzwiebeln.", n: "Nur Nudeln, Ei und Sojasoße.",
  tg: "spaghetti:#D9A648 kohl*6 moehre*5 lauch*5", tn: "spaghetti:#D9A648 ruehrei*8" },

{ id: "fischstaebchen", name: "Fischstäbchen mit Püree und Gurkensalat", zeit: 35, base: "Kartoffeln", art: "fisch",
  zut: "fischst 15, kartoffeln 1000, milch 200, butter 30, gurke 1!, joghurt 150!, salz, pfeffer, muskat, essig, zucker, kraeuter",
  steps: ["Kartoffeln schälen und 20 Minuten kochen.", "Gurke hobeln, mit Joghurt, 1 EL Essig, einer Prise Zucker, Salz und Kräutern mischen.", "Fischstäbchen im Ofen oder in der Pfanne nach Packung knusprig backen.", "Kartoffeln mit Milch, Butter und Muskat stampfen."],
  g: "Viel Gurkensalat.", n: "Püree und Fischstäbchen, Ketchup daneben.",
  tg: "pueree gurke*8 staebchen*2", tn: "pueree staebchen*4" },

{ id: "wraps", name: "Wraps zum Selberfüllen", zeit: 25, base: "Brot", art: "flex",
  zut: "wraps 8, haehnchen 400!, kidney 1!, mais 1!, salat 0.5!, tomaten 250!, kaese 100!, joghurt 200!, oel, salz, paprikapulver, kuemmel",
  steps: ["Hähnchen klein schneiden, mit Paprikapulver, Kreuzkümmel und Salz würzen und in Öl braten, bis es ganz durch ist.", "Bohnen und Mais abspülen und kurz erwärmen.", "Salat und Tomaten klein schneiden. Joghurt mit Salz und Paprikapulver verrühren.", "Wraps in der trockenen Pfanne kurz erwärmen. Alles in Schüsseln auf den Tisch, jeder füllt selbst."],
  g: "Bohnen, Mais, Salat und Tomaten.", n: "Hähnchen und Käse, sonst nichts.",
  tg: "teig salat*5 bohne*6 mais*8 tomate*3", tn: "teig haehnchen*6 kaese*9" },

{ id: "lasagne", name: "Lasagne, halb Spinat, halb Hack", zeit: 75, base: "Nudeln", art: "flex",
  zut: "lasagne 250, hack 300!, spinat 450!, passata 700, zwiebeln 1, knoblauch 1, milch 500, butter 40, mehl 40, kaese 150, oel, salz, pfeffer, muskat, oregano",
  steps: ["Spinat auftauen und ausdrücken. Ofen auf 190 °C vorheizen.", "Zwiebel und Knoblauch anschwitzen, passierte Tomaten und Oregano dazu, 10 Minuten köcheln. Hack getrennt anbraten.", "Butter schmelzen, Mehl einrühren, Milch nach und nach dazugeben, aufkochen und mit Muskat würzen.", "In die Form schichten: Platten, Tomatensoße, helle Soße. Dabei links Spinat, rechts Hack verteilen.", "Käse darauf, 35 Minuten backen."],
  g: "Die Spinat-Hälfte.", n: "Die Hack-Hälfte.",
  tg: "fleck:#E8C877 blatt*8 kaese*7 tomate*2", tn: "fleck:#D9793F hack*12 kaese*9" },

{ id: "pfannkuchen", name: "Herzhaft gefüllte Pfannkuchen", zeit: 35, base: "Brot", art: "flex",
  zut: "mehl 300, milch 500, eier 4, spinat 300!, feta 200!, schinken 150!, kaese 100!, oel, salz, muskat",
  steps: ["Mehl, Milch, Eier und eine Prise Salz glatt rühren, 10 Minuten stehen lassen.", "Spinat auftauen, erwärmen, mit Salz und Muskat würzen, Hirtenkäse hineinbröseln.", "Pfannkuchen in Öl ausbacken und im Ofen bei 80 °C warm halten.", "Nach Wunsch füllen und einklappen."],
  g: "Spinat und Hirtenkäse.", n: "Schinken und Käse. Der letzte geht auch süß.",
  tg: "pfannkuchen*2 blatt*6 feta*5", tn: "pfannkuchen*2 schinken*6 kaese*6" },

{ id: "lauchsuppe", name: "Kartoffel-Lauch-Suppe", zeit: 35, base: "Suppe", art: "flex",
  zut: "kartoffeln 800, lauch 2, moehren 200, sahne 200, hack 250!, broetchen 4!, oel, bruehe, salz, pfeffer, muskat",
  steps: ["Lauch in Ringe, Kartoffeln und Möhren in Würfel schneiden. In Öl 5 Minuten anschwitzen.", "1 Liter Brühe dazugeben und 15 Minuten kochen.", "Hack separat krümelig braten, salzen und pfeffern.", "Sahne in die Suppe rühren, mit Muskat abschmecken, nach Wunsch pürieren."],
  g: "Stückig mit Lauchringen.", n: "Püriert mit Hack obendrauf und Brötchen.",
  tg: "voll:#EFE2A8 lauch*9 moehre*4 kartoffel*3", tn: "voll:#EFE2A8 hack*13" },

{ id: "moehrenstampf", name: "Bratwurst mit Möhrenstampf", zeit: 35, base: "Kartoffeln", art: "fleisch",
  zut: "bratwurst 4!, kartoffeln 800, moehren 500, zwiebeln 1!, milch 150, butter 30, oel, salz, pfeffer, muskat",
  steps: ["Kartoffeln und Möhren schälen und in zwei Töpfen 20 Minuten kochen.", "Bratwürste in etwas Öl rundum braten, Zwiebelringe daneben goldbraun werden lassen.", "Kartoffeln mit Milch, Butter und Muskat stampfen. Eine Portion Püree abnehmen.", "Möhren in den Rest stampfen und abschmecken."],
  g: "Möhrenstampf mit Zwiebeln, halbe Wurst.", n: "Helles Püree mit Bratwurst.",
  tg: "pueree:#F2B45A moehre*5 zwiebel*4 wurst*1", tn: "pueree wurst*2" },

{ id: "curry", name: "Blumenkohl-Kartoffel-Curry", zeit: 40, base: "Reis", art: "flex",
  zut: "blumenkohl 1!, kartoffeln 400, kichererbsen 1!, haehnchen 300!, kokosmilch 400, dosentom 400, zwiebeln 1, knoblauch 1, reis 250, oel, curry, salz, zucker",
  steps: ["Reis kochen. Zwiebel und Knoblauch in Öl anschwitzen, 2 EL Currypulver kurz mitrösten.", "Tomaten und Kokosmilch dazugeben, 5 Minuten köcheln, mit Salz und etwas Zucker abschmecken.", "Ein Drittel der Soße in eine zweite Pfanne geben und gewürfeltes Hähnchen darin 10 Minuten garen, bis es ganz durch ist.", "Kartoffeln und Blumenkohl in der restlichen Soße 15 Minuten garen, Kichererbsen die letzten 5 Minuten dazu."],
  g: "Blumenkohl, Kartoffeln und Kichererbsen.", n: "Hähnchen in Currysoße mit Reis.",
  tg: "reis fleck:#E8A92E blumenkohl*4 kicher*7 kartoffel*2", tn: "reis fleck:#E8A92E haehnchen*6" },

{ id: "onepot", name: "One-Pot-Nudeln mit Tomate und Spinat", zeit: 20, base: "Nudeln", art: "veggie",
  zut: "nudeln 450, dosentom 800, zwiebeln 1, knoblauch 1, sahne 100, spinat 200!, feta 200!, kaese 80!, oel, bruehe, oregano, salz, pfeffer",
  steps: ["Zwiebel und Knoblauch im großen Topf anschwitzen.", "Nudeln, Tomaten und 700 ml Brühe dazugeben, unter Rühren 11 bis 12 Minuten kochen.", "Sahne und Oregano einrühren und abschmecken. Eine Portion abnehmen.", "Aufgetauten Spinat unter den Rest heben und Hirtenkäse darüberbröseln."],
  g: "Mit Spinat und Hirtenkäse.", n: "Nudeln mit Tomatensahne und geriebenem Käse.",
  tg: "fleck:#DF6A45 penne*9 blatt*6 feta*5", tn: "fleck:#DF6A45 penne*12 kaese*9" },

{ id: "reispfanne", name: "Reispfanne mit Hack und Zucchini", zeit: 30, base: "Reis", art: "fleisch",
  zut: "reis 300, hack 400, zucchini 2!, paprika 1!, zwiebeln 1, tommark 50, joghurt 150!, oel, bruehe, paprikapulver, salz, pfeffer",
  steps: ["Reis kochen.", "Hack mit Zwiebel anbraten, Tomatenmark und Paprikapulver mitrösten, 150 ml Brühe dazu.", "Zucchini und Paprika würfeln und in einer zweiten Pfanne in Öl 6 Minuten braten.", "Reis unter das Hack mischen. Gemüse und Joghurt dazustellen."],
  g: "Halb Reispfanne, halb Gemüse.", n: "Hack-Reis pur.",
  tg: "reis zucchini*7 paprika*4 hack*4", tn: "reis:#F3D2A0 hack*14" },

{ id: "senfeier", name: "Eier in Senfsoße mit Kartoffeln", zeit: 30, base: "Kartoffeln", art: "veggie",
  zut: "eier 8, kartoffeln 1000, butter 40, mehl 40, milch 400, salat 0.5!, gurke 0.5!, senf, bruehe, salz, pfeffer, zucker, essig, oel",
  steps: ["Kartoffeln schälen und 20 Minuten kochen. 6 Eier 9 Minuten kochen und pellen.", "Butter schmelzen, Mehl einrühren, Milch und 200 ml Brühe nach und nach dazugeben und aufkochen.", "3 EL Senf einrühren und mit Salz und einer Prise Zucker abschmecken.", "2 Eier als Spiegeleier braten. Salat mit Essig und Öl anmachen."],
  g: "Gekochte Eier in Senfsoße mit großem Salat.", n: "Spiegelei mit Kartoffeln, Soße daneben.",
  tg: "fleck:#F2D56B halbesei*3 kartoffel*3 salat*4", tn: "kartoffel*6 ei*1" },

{ id: "ofengemuese", name: "Ofengemüse mit Hirtenkäse und Nudeln", zeit: 40, base: "Nudeln", art: "veggie",
  zut: "nudeln 450, paprika 2!, zucchini 2!, tomaten 500!, feta 200!, zwiebeln 1, knoblauch 2, passata 300, kaese 60!, oel, oregano, salz, pfeffer",
  steps: ["Ofen auf 200 °C vorheizen. Paprika, Zucchini und Tomaten grob schneiden, mit Öl, Salz und Oregano aufs Blech geben.", "Hirtenkäse in die Mitte setzen und 25 Minuten backen.", "Passierte Tomaten mit Knoblauch, Salz und einer Prise Oregano 10 Minuten köcheln.", "Nudeln kochen. Ofengemüse und Tomatensoße getrennt dazu reichen."],
  g: "Nudeln mit Ofengemüse und Hirtenkäse.", n: "Nudeln mit glatter Tomatensoße und Käse.",
  tg: "penne*7 paprika*4 zucchini*4 tomate*4 feta*4", tn: "fleck:#CC4128 penne*12 kaese*8" },

{ id: "blechhaehnchen", name: "Hähnchenschenkel vom Blech", zeit: 60, base: "Kartoffeln", art: "fleisch",
  zut: "schenkel 1200, kartoffeln 1000, moehren 500!, zwiebeln 2!, knoblauch 2, oel, salz, pfeffer, paprikapulver",
  steps: ["Ofen auf 200 °C vorheizen. Öl mit Paprikapulver, Salz, Pfeffer und Knoblauch verrühren.", "Kartoffeln in Spalten, Möhren in Stücke, Zwiebeln in Achtel schneiden. Kartoffeln auf die eine Blechseite, Gemüse auf die andere.", "Schenkel mit dem Würzöl einreiben und obenauf legen.", "45 bis 50 Minuten backen, bis beim Einstechen klarer Saft austritt."],
  g: "Viel Ofenmöhre und Zwiebel.", n: "Schenkel mit knusprigen Kartoffeln.",
  tg: "ecke*4 moehre*9 zwiebel*4", tn: "ecke*6 schenkel*1" },

{ id: "krautnudeln", name: "Krautnudeln mit Speck", zeit: 35, base: "Nudeln", art: "flex",
  zut: "nudeln 450, weisskohl 0.5!, speck 150!, zwiebeln 1, butter 30, kaese 60!, oel, salz, pfeffer, paprikapulver, zucker",
  steps: ["Kohl in feine Streifen schneiden. Nudeln kochen.", "Speck in der Pfanne knusprig braten und herausnehmen.", "Zwiebel und Kohl mit einer Prise Zucker in Öl 15 Minuten goldbraun braten, mit Paprikapulver, Salz und Pfeffer würzen.", "Eine Portion Nudeln nur in Butter schwenken, den Rest mit dem Kohl mischen."],
  g: "Nudeln mit viel gebratenem Kohl.", n: "Butternudeln mit Speck und Käse.",
  tg: "penne*8 kohl*10", tn: "penne*11 speck*9 kaese*5" },

{ id: "tomatensuppe", name: "Tomatensuppe mit Käsebrötchen", zeit: 30, base: "Suppe", art: "veggie",
  zut: "dosentom 1200, zwiebeln 2, moehren 200, knoblauch 1, sahne 100, reis 80, broetchen 4, kaese 150, oel, bruehe, zucker, salz, oregano",
  steps: ["Zwiebeln, Knoblauch und Möhren klein schneiden und in Öl anschwitzen.", "Tomaten und 600 ml Brühe dazugeben, 15 Minuten kochen.", "Reis getrennt kochen. Brötchen halbieren, mit Käse bestreuen und bei 200 °C 8 Minuten überbacken.", "Suppe pürieren, Sahne einrühren, mit Zucker, Salz und Oregano abschmecken."],
  g: "Suppe mit Kräutern und einem Löffel Reis.", n: "Suppe glatt, zum Tunken mit zwei Käsebrötchen.",
  tg: "voll:#D2482D reiskorn*14 blatt*3", tn: "voll:#D2482D toast*2" },

{ id: "seelachs", name: "Seelachs in Tomatensoße mit Reis", zeit: 30, base: "Reis", art: "fisch",
  zut: "seelachs 600, passata 500, paprika 1!, zwiebeln 1, reis 300, eier 1, broesel 60, mehl 30, oel, salz, pfeffer, oregano",
  steps: ["Fisch auftauen und trocken tupfen. Reis kochen.", "Zwiebel und Paprika anschwitzen, passierte Tomaten und Oregano dazu, 8 Minuten köcheln.", "Die Hälfte des Fischs in Stücken in der Soße 6 bis 8 Minuten gar ziehen lassen.", "Die andere Hälfte in Mehl, Ei und Semmelbröseln wenden und in Öl goldbraun braten."],
  g: "Fisch in Paprika-Tomaten-Soße.", n: "Fisch selbst paniert mit Reis.",
  tg: "reis fleck:#D2482D filet*3 paprika*4", tn: "reis staebchen*3" },

{ id: "gnocchi", name: "Gnocchi-Pfanne mit Pilzen", zeit: 20, base: "Kartoffeln", art: "flex",
  zut: "gnocchi 1000, champignons 400!, spinat 200!, schinken 150!, zwiebeln 1, sahne 200, kaese 60!, oel, salz, pfeffer, muskat",
  steps: ["Gnocchi ohne Kochen in Öl 8 Minuten goldbraun braten. Herausnehmen.", "Zwiebel glasig braten, Sahne und 100 ml Wasser dazu, mit Muskat, Salz und Pfeffer würzen.", "Pilze und aufgetauten Spinat in einer zweiten Pfanne 6 Minuten braten.", "Eine Portion Gnocchi mit Schinken und Soße mischen, den Rest mit dem Gemüse."],
  g: "Mit Pilzen und Spinat.", n: "Mit Schinken, Sahnesoße und Käse.",
  tg: "fleck:#F6E9C6 gnocchi*8 champignon*5 blatt*5", tn: "fleck:#F6E9C6 gnocchi*10 schinken*6" },

{ id: "linseneintopf", name: "Linseneintopf mit Würstchen", zeit: 50, base: "Suppe", art: "flex",
  zut: "tellerlinsen 300, kartoffeln 400, moehren 300, lauch 1, zwiebeln 1, tommark 30, wiener 4!, broetchen 4!, oel, bruehe, essig, zucker, salz, pfeffer",
  steps: ["Zwiebel, Möhren und Lauch klein schneiden und in Öl anschwitzen, Tomatenmark mitrösten.", "Linsen und 1,2 Liter Brühe dazugeben, 20 Minuten kochen.", "Kartoffelwürfel dazu und weitere 15 Minuten garen.", "Mit 2 EL Essig, einer Prise Zucker, Salz und Pfeffer abschmecken. Würstchen darin erwärmen."],
  g: "Viel Gemüse aus dem Topf.", n: "Würstchen mit Brötchen, etwas Eintopf dazu.",
  tg: "voll:#A8702F linse*18 moehre*6 lauch*4", tn: "voll:#A8702F linse*8 wurstscheibe*8" },

{ id: "burger", name: "Burger mit Kartoffelecken", zeit: 50, base: "Kartoffeln", art: "fleisch",
  zut: "hack 500, broetchen 4, kartoffeln 1000, salat 0.5!, tomaten 250!, zwiebeln 1!, gewgurken 1!, kaese 80!, oel, salz, pfeffer, paprikapulver, senf, ketchup",
  steps: ["Ofen auf 200 °C vorheizen. Kartoffeln in Ecken schneiden, mit Öl, Salz und Paprikapulver 35 Minuten backen.", "Hack mit Salz und Pfeffer verkneten, 4 flache Scheiben formen.", "Scheiben in heißem Öl von jeder Seite 4 bis 5 Minuten durchbraten, zum Schluss Käse darauf.", "Brötchen antoasten. Salat, Tomaten, Zwiebeln und Gurken auf den Tisch stellen."],
  g: "Burger mit allem, dazu Salat statt Extra-Ecken.", n: "Nur Fleisch, Käse und Ketchup.",
  tg: "burger*1 salat*5 tomate*4", tn: "burger*1 ecke*7" },

{ id: "shakshuka", name: "Eier in Tomaten-Paprika-Soße", zeit: 25, base: "Brot", art: "veggie",
  zut: "eier 8, dosentom 800, paprika 2, zwiebeln 1, knoblauch 1, feta 100!, broetchen 6, oel, paprikapulver, kuemmel, salz, zucker",
  steps: ["Zwiebel, Knoblauch und Paprika in Öl 6 Minuten braten.", "Tomaten, Paprikapulver, Kreuzkümmel, Salz und eine Prise Zucker dazu, 10 Minuten köcheln.", "Eine Portion Soße abnehmen und pürieren.", "Mulden in die Soße drücken, 6 Eier hineinschlagen und zugedeckt 7 Minuten stocken lassen. Aus 2 Eiern Rührei machen."],
  g: "Eier aus der Soße mit Hirtenkäse.", n: "Rührei mit glatter Soße und Brötchen zum Tunken.",
  tg: "voll:#CC4128 ei*1 paprika*5 feta*5", tn: "ruehrei*10 toast*2" },

{ id: "kaesenudeln", name: "Käsenudeln mit Röstzwiebeln und Salat", zeit: 30, base: "Nudeln", art: "veggie",
  zut: "nudeln 500, kaese 250, milch 150, zwiebeln 3!, butter 30, salat 0.5!, gurke 0.5!, moehren 100!, oel, essig, senf, salz, pfeffer, muskat",
  steps: ["Zwiebeln in Ringen in Butter 15 Minuten langsam goldbraun braten.", "Nudeln kochen und abgießen, dabei eine Tasse Kochwasser auffangen.", "Nudeln mit Milch, Käse und etwas Kochwasser bei kleiner Hitze cremig rühren, mit Muskat würzen.", "Salat, Gurke und geraspelte Möhre mit Essig, Öl und Senf anmachen."],
  g: "Kleine Portion Nudeln, großer Salat, Röstzwiebeln.", n: "Käsenudeln pur.",
  tg: "penne*6 zwiebel*4 salat*6 gurke*4", tn: "fleck:#F7D774 penne*12 kaese*8" },

{ id: "bauernfruehstueck", name: "Bauernfrühstück", zeit: 35, base: "Kartoffeln", art: "flex",
  zut: "kartoffeln 1000, eier 8, milch 50, speck 125!, zwiebeln 1, paprika 1!, gewgurken 1!, tomaten 250!, oel, salz, pfeffer, kraeuter",
  steps: ["Kartoffeln kochen (gern vom Vortag), pellen und in Scheiben schneiden.", "In Öl 10 Minuten knusprig braten, Zwiebel die letzten 3 Minuten dazu.", "Pfanne teilen: eine Seite Paprikawürfel, andere Seite Speck.", "Eier mit Milch, Salz und Pfeffer verquirlen, darübergießen und stocken lassen.", "Mit Gewürzgurke und Tomaten servieren."],
  g: "Die Paprika-Seite mit Tomaten und Gurke.", n: "Die Speck-Seite.",
  tg: "fleck:#F7DE80 kartoffel*5 paprika*5 tomate*3", tn: "fleck:#F7DE80 kartoffel*6 speck*9" },

{ id: "thunfischnudeln", name: "Thunfisch-Nudeln mit Mais", zeit: 20, base: "Nudeln", art: "fisch",
  zut: "nudeln 500, thunfisch 2!, dosentom 400, mais 1!, zwiebeln 1, knoblauch 1, sahne 100, kaese 60!, oel, oregano, salz, pfeffer",
  steps: ["Nudeln kochen.", "Zwiebel und Knoblauch in Öl anschwitzen, Tomaten und Oregano dazu, 8 Minuten köcheln, Sahne einrühren.", "Eine Portion Soße abnehmen.", "Abgetropften Thunfisch und Mais in den Rest geben und kurz erwärmen."],
  g: "Mit Mais und Thunfisch, dazu passt Salat.", n: "Nudeln mit Tomatensahne und Käse, Thunfisch nach Lust.",
  tg: "fleck:#E58157 penne*8 mais*12 thunfisch*4", tn: "fleck:#E58157 penne*12 kaese*9" }
];

for (const r of R) {
  r.zut = r.zut.split(",").map(s => {
    const [id, m] = s.trim().split(/\s+/);
    if (!ZUTATEN[id]) throw new Error(`Unbekannte Zutat ${id} in ${r.id}`);
    return { id, m: m ? parseFloat(m) : 0, extra: !!m && m.endsWith("!") };
  });
}

window.FOODY = { ABTEILUNGEN, ZUTATEN, GERICHTE: R };
})();
