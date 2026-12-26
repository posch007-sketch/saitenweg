'use strict';
/* Lieder, Übungen, Akkorde und Rhythmen.
   Notenschreibweise: Ton + Dauer in Schlägen, z. B. "G3" = Viertel, "G3*2" = Halbe, "r" = Pause, "|" = Taktstrich,
   "6/3" = Saite 6, Bund 3, "+" = gleichzeitig, "[C]" = Akkordwechsel. Tonhöhen klingend (tiefe E-Saite = E2).
   Neues Lied: einen weiteren SONGS-Eintrag ergänzen, sonst nichts. */
const CHORDS={ // Bünde tief->hoch, x = nicht spielen; f = Finger
E:['022100','023100'],Em:['022000','023000'],E7:['020100','020100'],A:['x02220','001230'],Am:['x02210','002310'],A7:['x02020','002030'],
D:['xx0232','000132'],Dm:['xx0231','000231'],D7:['xx0212','000213'],G:['320003','210003'],G7:['320001','320001'],C:['x32010','032010'],C7:['x32310','032410'],
F:['133211','134211'],Fmaj7:['xx3210','003210'],Bm:['x24432','013421'],B7:['x21202','021304'],'F#m':['244222','134111'],
E5:['022xxx','012000'],A5:['x022xx','001200'],D5:['xx023x','000120'],G5:['355xxx','134000'],Em7:['022030','012030'],Cadd9:['x32030','021030']};

const RHYTHMS=[
{id:'rock',n:'Rock',bpm:96,beats:4,res:4,k:'x.......x.x.....',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.',st:'D...D.U...U.D.U.',pr:'Em G D A',t:'Der wichtigste Rhythmus überhaupt. Zähle 1 und 2 und 3 und 4 und.'},
{id:'pop',n:'Pop',bpm:104,beats:4,res:4,k:'x.....x.x.......',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.',st:'D...D.U...U.D.U.',pr:'G D Em C',t:'Mit diesen vier Akkorden begleitest du unzählige Popsongs.'},
{id:'ballade',n:'Ballade',bpm:68,beats:4,res:4,k:'x.........x.....',s:'....x.......x...',h:'x.x.x.x.x.x.x.x.',st:'D.......D.U.....',pr:'C G Am Fmaj7',t:'Langsam und ruhig. Lass die Akkorde lange ausklingen.'},
{id:'blues',n:'Blues-Shuffle',bpm:92,beats:4,res:3,k:'x.....x.....',s:'...x.....x..',h:'x.xx.xx.xx.x',st:'D.UD.UD.UD.U',pr:'A7 D7 A7 E7',t:'Lang-kurz, lang-kurz: Die Achtel hüpfen wie ein Herzschlag.'},
{id:'rnr',n:"Rock 'n' Roll",bpm:152,beats:4,res:3,k:'x.....x.....',s:'...x.....x..',h:'x..x.xx..x.x',st:'D..D.UD..D.U',pr:'A D A E',t:'Schneller Shuffle im Stil der 50er. Das Handgelenk bleibt locker.'},
{id:'country',n:'Country-Zug',bpm:108,beats:4,res:4,k:'x...x...x...x...',s:'ooxoooxoooxoooxo',h:'................',st:'D...D.U.D...D.U.',pr:'G C D7 G',t:'Der Besen rollt wie ein Zug. Spiele die 1 und 3 auf den tiefen Saiten.'},
{id:'walzer',n:'Walzer',bpm:112,beats:3,res:4,k:'x...........',s:'....o...o...',h:'x...x...x...',st:'D...D...D...',pr:'C F G C',t:'1-2-3, 1-2-3. Die 1 kräftig, 2 und 3 leicht.'},
{id:'sechs',n:'6/8-Ballade',bpm:78,beats:3,res:4,k:'x.........x.',s:'......x.....',h:'x.x.x.x.x.x.',st:'D.D.U.D.D.U.',pr:'Am C D F',t:'Wiegend in Sechsergruppen, zum Beispiel für „House of the Rising Sun“.'},
{id:'reggae',n:'Reggae',bpm:76,beats:4,res:4,k:'........x.......',s:'........x.......',h:'x.x.x.x.x.x.x.x.',st:'....D.......D...',pr:'Am G Am G',t:'Kurz und trocken auf 2 und 4. Greifhand sofort lösen.'},
{id:'funk',n:'Funk',bpm:92,beats:4,res:4,k:'x..x......x.....',s:'....x..o.o..x...',h:'xxxxxxxxxxxxxxxx',st:'D..UD.U..UD.D.U.',pr:'Em7 A7 Em7 A7',t:'Die Schlaghand läuft in Sechzehnteln immer weiter, auch ohne Ton.'},
{id:'latin',n:'Latin',bpm:112,beats:4,res:4,k:'x.....x.x.....x.',s:'x.....x.....x...',h:'x.x.x.x.x.x.x.x.',st:'D..UD.U.D..UD.U.',pr:'Am Dm E7 Am',t:'Sommer, Strand, Spanien. Betone die Zwischenschläge.'},
{id:'metal',n:'Metal-Galopp',bpm:112,beats:4,res:4,k:'x.xxx.xxx.xxx.xx',s:'....x.......x...',h:'x...x...x...x...',st:'D.DUD.DUD.DUD.DU',pr:'E5 G5 A5 E5',t:'Lang-kurz-kurz. Handballen leicht auf die Saiten legen.'}];

const SONGS=[
{id:'freude',t:'Freude, schöner Götterfunken',by:'Ludwig van Beethoven, 1824',g:'Klassik',lv:1,key:'C',ts:4,bpm:92,st:'pop',
n:`[C]E4 E4 F4 G4|[G]G4 F4 E4 D4|[C]C4 C4 D4 E4|[C]E4*1.5 D4*.5 [G]D4*2|[C]E4 E4 F4 G4|[G]G4 F4 E4 D4|[C]C4 C4 D4 E4|[G]D4*1.5 C4*.5 [C]C4*2|
[G]D4 D4 [C]E4 C4|[G]D4 E4*.5 F4*.5 [C]E4 C4|[G]D4 E4*.5 F4*.5 [C]E4 D4|[Am]C4 D4 [G]G3*2|[C]E4 E4 F4 G4|[G]G4 F4 E4 D4|[C]C4 C4 D4 E4|[G]D4*1.5 C4*.5 [C]C4*2`,
l:'Freu- de, schö- ner Göt- ter- fun- ken, Toch- ter aus E- ly- si- um! Wir be- tre- ten feu- er- trun- ken, Himm- li- sche, dein Hei- lig- tum. Dei- ne Zau- ber bin- den _ wie- der, was die _ Mo- de streng ge- teilt; al- le Men- schen wer- den Brü- der, wo dein sanf- ter Flü- gel weilt.',
tip:'Nur Töne auf den obersten zwei Saiten und einmal die leere G-Saite. Perfekt als erstes Lied.'},
{id:'drei',t:'Drei-Töne-Lied',by:'Eigene Übung',g:'Volkslied',lv:1,key:'C',ts:4,bpm:80,st:'pop',
n:`[G]B3 B3 C4*2|[G]B3 C4 D4*2|[G]D4 C4 B3 C4|[G]D4*2 B3*2|B3 B3 C4*2|B3 C4 D4*2|D4 C4 B3 C4|B3*4`,
tip:'Nur die H-Saite: leer, 1. Bund, 3. Bund. Dein allererstes Lied.'},
{id:'jakob',t:'Bruder Jakob',by:'Traditionell',g:'Volkslied',lv:1,key:'G',ts:4,bpm:96,st:'country',
n:`[G]G3 A3 B3 G3|G3 A3 B3 G3|B3 C4 D4*2|B3 C4 D4*2|D4*.5 E4*.5 D4*.5 C4*.5 B3 G3|D4*.5 E4*.5 D4*.5 C4*.5 B3 G3|G3 D3 G3*2|G3 D3 G3*2`,
l:'Bru- der Ja- kob, Bru- der Ja- kob, schläfst du noch? Schläfst du noch? Hörst du nicht die Glo- cken? Hörst du nicht die Glo- cken? Ding, dang, dong. Ding, dang, dong.',tip:'Nur ein Akkord. Ideal, um zum ersten Mal beim Begleiten zu singen.'},
{id:'entchen',t:'Alle meine Entchen',by:'Traditionell',g:'Volkslied',lv:1,key:'G',ts:4,bpm:100,st:'pop',
n:`[G]G3 A3 B3 C4|D4*2 D4*2|[C]E4 E4 E4 E4|[G]D4*4|[C]E4 E4 E4 E4|[G]D4*4|[C]C4 C4 C4 C4|[G]B3*2 B3*2|[D]A3 A3 A3 A3|[G]G3*4`,
l:'Al- le mei- ne Ent- chen schwim- men auf dem See, schwim- men auf dem See, Köpf- chen in das Was- ser, Schwänz- chen in die Höh.',tip:'Eine Tonleiter als Lied. Achte auf gleich laute Töne.'},
{id:'haenschen',t:'Hänschen klein',by:'Traditionell',g:'Volkslied',lv:1,key:'C',ts:4,bpm:100,st:'pop',
n:`[C]G4 E4 E4*2|[G]F4 D4 D4*2|[C]C4 D4 E4 F4|G4 G4 G4*2|G4 E4 E4*2|[G]F4 D4 D4*2|[C]C4 E4 G4 G4|C4*4|[G]D4 D4 D4 D4|D4 E4 F4*2|[C]E4 E4 E4 E4|E4 F4 G4*2|G4 E4 E4*2|[G]F4 D4 D4*2|[C]C4 E4 G4 G4|C4*4`,
l:'Häns- chen klein ging al- lein in die wei- te Welt hin- ein. Stock und Hut steht ihm gut, ist gar wohl- ge- mut. A- ber Mut- ter wei- net sehr, hat ja nun kein Häns- chen mehr. Da be- sinnt sich das Kind, läuft nach Haus ge- schwind.',tip:'Zeigefinger für Bund 1, Ringfinger für Bund 3.'},
{id:'saints',t:'When the Saints Go Marching In',by:'Traditional',g:'Gospel & Blues',lv:2,key:'G',ts:4,bpm:112,st:'rnr',sw:1,
n:`[G]r G3 B3 C4|D4*4|r G3 B3 C4|D4*4|r G3 B3 C4|D4*2 B3*2|G3*2 B3*2|[D7]A3*4|r B3 B3 A3|[G]G3*3 G3|[G]B3*2 D4 D4|[C]D4 C4*3|r*2 B3 C4|[G]D4*2 B3*2|[D7]G3*2 A3*2|[G]G3*4`,
l:'Oh when the saints go march- ing in, oh when the saints go march- ing in, Lord, how I want to be in that num- ber, when the saints go march- ing in.',tip:'Drei Akkorde und viel gute Laune. Auch als Shuffle ein Partylied.'},
{id:'jingle',t:'Jingle Bells (Refrain)',by:'James Lord Pierpont, 1857',g:'Weihnachten',lv:2,key:'G',ts:4,bpm:112,st:'country',
n:`[G]B3 B3 B3*2|B3 B3 B3*2|B3 D4 G3*1.5 A3*.5|B3*4|[C]C4 C4 C4*1.5 C4*.5|[G]C4 B3 B3 B3*.5 B3*.5|[A7]B3 A3 A3 B3|[D7]A3*2 D4*2|[G]B3 B3 B3*2|B3 B3 B3*2|B3 D4 G3*1.5 A3*.5|B3*4|[C]C4 C4 C4*1.5 C4*.5|[G]C4 B3 B3 B3*.5 B3*.5|[D7]D4 D4 C4 A3|[G]G3*4`,
l:'Jin- gle bells, jin- gle bells, jin- gle all the way! Oh what fun it is to ride in a one- horse o- pen sleigh, hey! Jin- gle bells, jin- gle bells, jin- gle all the way! Oh what fun it is to ride in a one- horse o- pen sleigh.',tip:'Viele Tonwiederholungen: gleichmäßig zählen.'},
{id:'stille',t:'Stille Nacht',by:'Gruber / Mohr, 1818',g:'Weihnachten',lv:2,key:'C',ts:3,comp:1,bpm:66,st:'sechs',
n:`[C]G3*.75 A3*.25 G3*.5 E3*1.5|G3*.75 A3*.25 G3*.5 E3*1.5|[G]D4 D4*.5 B3*1.5|[C]C4 C4*.5 G3*1.5|[F]A3 A3*.5 C4*.75 B3*.25 A3*.5|[C]G3*.75 A3*.25 G3*.5 E3*1.5|[F]A3 A3*.5 C4*.75 B3*.25 A3*.5|[C]G3*.75 A3*.25 G3*.5 E3*1.5|[G]D4 D4*.5 F4*.75 D4*.25 B3*.5|[C]C4*1.5 E4*1.5|C4*.5 G3*.5 E3*.5 [G]G3*.75 F3*.25 D3*.5|[C]C3*3`,
l:'Stil- _ le Nacht, hei- li- ge Nacht! Al- les schläft, ein- sam wacht nur das trau- te, hoch- hei- li- ge Paar. Hol- der Kna- be im lo- cki- gen Haar, schlaf in himm- li- scher Ruh, _ schlaf _ in himm- li- scher Ruh.',tip:'Ruhig wiegen und die langen Töne ganz ausklingen lassen.'},
{id:'tannenbaum',t:'O Tannenbaum',by:'Traditionell / Anschütz, 1824',g:'Weihnachten',lv:2,key:'G',ts:3,bpm:88,st:'walzer',pick:.5,
n:`D3*.5|[G]G3*.75 G3*.25 G3 A3|B3*.75 B3*.25 B3*1.5 B3*.5|[D7]A3*.5 B3*.5 C4 F#3|[G]A3 G3 r*.5 D4*.5|D4*.5 B3*.5 [C]E4*1.5 D4*.5|[D7]D4*.75 C4*.25 C4*1.5 C4*.5|C4*.5 A3*.5 D4*1.5 C4*.5|[G]C4*.75 B3*.25 B3 r*.5 D3*.5|G3*.75 G3*.25 G3 A3|B3*.75 B3*.25 B3*1.5 B3*.5|[D7]A3*.5 B3*.5 C4 F#3|[G]A3 G3 r`,
l:'O Tan- nen- baum, o Tan- nen- baum, wie grün sind dei- ne Blät- ter! Du grünst nicht nur zur Som- mer- zeit, nein, auch im Win- ter, wenn es schneit. O Tan- nen- baum, o Tan- nen- baum, wie grün sind dei- ne Blät- ter!',tip:'Beginnt mit einem Auftakt: Der erste Ton kommt vor der 1.'},
{id:'amazing',t:'Amazing Grace',by:'John Newton, 1779 / Traditional',g:'Gospel & Blues',lv:2,key:'G',ts:3,bpm:80,st:'walzer',pick:1,
n:`D3|[G]G3*2 B3*.5 G3*.5|B3*2 A3|[C]G3*2 E3|[G]D3*2 D3|G3*2 B3*.5 G3*.5|[Em]B3*2 A3|[D]D4*3|[D7]D4*2 B3|[G]D4*2 B3*.5 G3*.5|[G7]B3*2 A3|[C]G3*2 E3|[G]D3*2 D3|[Em]G3*2 B3*.5 G3*.5|[D7]B3*2 A3|[G]G3*3|G3*2`,
l:'A- ma- zing _ grace, how sweet the sound that saved a _ wretch like me! _ I once was _ lost, but now am found, was blind, but _ now I see. _',tip:'Der Klassiker für Gefühl: jeden Ton singen lassen.'},
{id:'aura',t:'Aura Lee (Melodie von „Love Me Tender“)',by:'Poulton / Fosdick, 1861',g:'Country & Folk',lv:2,key:'G',ts:4,bpm:80,st:'ballade',
n:`[G]D3 G3 F#3 G3|[A7]A3 E3 A3*2|[D7]G3 F#3 E3 F#3|[G]G3*4|D3 G3 F#3 G3|[A7]A3 E3 A3*2|[D7]G3 F#3 E3 F#3|[G]G3*4|B3 B3 B3*2|[Em]B3 B3 B3*2|[C]B3 A3 G3 A3|[G]B3*4|B3 B3 C4 B3|[A7]A3 E3 A3*2|[D7]G3 F#3 E3 F#3|[G]G3*4`,
l:"When the black- bird in the spring, 'neath the wil- low tree, sat and piped, I heard him sing, sing- ing Au- ra Lee. Au- ra Lee! Au- ra Lee! Maid with gold- en hair, sun- shine came a- long with thee, swal- lows in the air.",tip:'Elvis hat diese Melodie von 1861 weltberühmt gemacht. Hier mit dem gemeinfreien Originaltext.'},
{id:'clementine',t:'Oh My Darling, Clementine',by:'Percy Montrose, 1884',g:'Country & Folk',lv:2,key:'G',ts:3,bpm:104,st:'walzer',pick:1,
n:`G3*.5 G3*.5|[G]G3 D3 B3*.5 B3*.5|B3 G3 G3*.5 B3*.5|D4 D4 C4*.5 B3*.5|[D7]A3*2 A3*.5 B3*.5|C4 C4 B3*.5 A3*.5|[G]B3 G3 G3*.5 B3*.5|[D7]A3 D3 F#3*.5 A3*.5|[G]G3*2 G3*.5 G3*.5|G3 D3 B3*.5 B3*.5|B3 G3 G3*.5 B3*.5|D4 D4 C4*.5 B3*.5|[D7]A3*2 A3*.5 B3*.5|C4 C4 B3*.5 A3*.5|[G]B3 G3 G3*.5 B3*.5|[D7]A3 D3 F#3*.5 A3*.5|[G]G3*2`,
l:'In a cav- ern, in a can- yon, ex- ca- vat- ing for a mine, dwelt a min- er, for- ty- nin- er, and his daugh- ter, Clem- en- tine. Oh my dar- ling, oh my dar- ling, oh my dar- ling Clem- en- tine, thou art lost and gone for- ev- er, dread- ful sor- ry, Clem- en- tine.',tip:'Nur zwei Akkorde: G und D7. Prima zum Wechseln üben.'},
{id:'susanna',t:'Oh! Susanna',by:'Stephen Foster, 1848',g:'Country & Folk',lv:3,key:'G',ts:4,bpm:112,st:'country',pick:1,
n:`G3*.5 A3*.5|[G]B3 D4 D4*1.5 E4*.5|D4 B3 G3*1.5 A3*.5|B3 B3 A3 G3|[D7]A3*3 G3*.5 A3*.5|[G]B3 D4 D4*1.5 E4*.5|D4 B3 G3*1.5 A3*.5|B3 B3 [D7]A3 A3|[G]G3*4|[C]C4*2 C4*2|E4 E4*2 E4|[G]D4 D4 B3 G3|[D7]A3*3 G3*.5 A3*.5|[G]B3 D4 D4*1.5 E4*.5|D4 B3 G3*1.5 A3*.5|B3 B3 [D7]A3 A3|[G]G3*3`,
l:"I _ come from A- la- ba- ma with my ban- jo on my knee, I'm _ go- ing to Loui- si- a- na, my true love for to see. Oh, Su- san- na, oh don't you cry for me, I _ come from A- la- ba- ma with my ban- jo on my knee.",tip:'Country pur. Wechsle beim Begleiten zwischen Basston und Akkord.'},
{id:'auld',t:'Auld Lang Syne',by:'Robert Burns, 1788',g:'Country & Folk',lv:3,key:'G',ts:4,bpm:88,st:'ballade',pick:1,
n:`D3|[G]G3*1.5 G3*.5 G3 B3|[D]A3*1.5 G3*.5 A3 B3|[G]G3*1.5 G3*.5 B3 D4|[C]E4*3 E4|[G]D4*1.5 B3*.5 B3 G3|[D]A3*1.5 G3*.5 A3 B3|[C]G3*1.5 E3*.5 [D7]E3 D3|[G]G3*3 E4|D4*1.5 B3*.5 B3 G3|[D]A3*1.5 G3*.5 A3 E4|[G]D4*1.5 B3*.5 B3 D4|[C]E4*3 E4|[G]D4*1.5 B3*.5 B3 G3|[D]A3*1.5 G3*.5 A3 B3|[C]G3*1.5 E3*.5 [D7]E3 D3|[G]G3*3`,
l:"Should auld ac- quain- tance be for- got, and ne- ver brought to mind? Should auld ac- quain- tance be for- got, and days of auld lang syne? For auld _ lang _ syne, my dear, for auld _ lang _ syne, we'll tak' a cup o' kind- ness yet, for auld _ lang _ syne.",tip:'Das Silvesterlied der ganzen Welt.'},
{id:'gedanken',t:'Die Gedanken sind frei',by:'Traditionell',g:'Volkslied',lv:3,key:'C',ts:3,bpm:100,st:'walzer',pick:1,
n:`G3*.5 G3*.5|[C]C4*1.5 D4*.5 E4*.5 C4*.5|G3*2 E3|[G]F3 D3 G3|[C]E3 C3 G3*.5 G3*.5|C4*1.5 D4*.5 E4*.5 C4*.5|G3*2 E3|[G]F3 D3 G3|[C]E3 C3 C4|[G]B3 D4 B3|[C]C4 E4 C4|[G]B3 D4 B3|[C]C4 E4 C4|[F]A3*1.5 B3*.5 C4*.5 A3*.5|[C]G3*2 C4*.5 E4*.5|[G]D4 C4 B3|[C]C4*2`,
l:'Die Ge- dan- _ ken sind frei, wer kann sie er- ra- ten? Sie _ flie- _ hen vor- bei wie nächt- li- che Schat- ten. Kein Mensch kann sie wis- sen, kein Jä- ger er- schie- ßen, es blei- _ bet da- bei: Die Ge- dan- ken sind frei!',tip:'Hier kommen alle Saiten von A bis hoch E vor.'},
{id:'mussi',t:'Muss i denn (Melodie von „Wooden Heart“)',by:'Volkslied aus Schwaben, 1827',g:'Volkslied',lv:3,key:'G',ts:4,bpm:104,st:'country',pick:1,
n:`G3*.5 A3*.5|[G]B3 B3*.5 D4*.5 [C]C4 C4*.5 E4*.5|[G]D4 D4*.5 C4*.5 B3*2|D4 D4*.5 C4*.5 B3 B3*.5 D4*.5|[D7]C4 C4 A3 D4|[G]B3*2 r G3*.5 A3*.5|B3 B3*.5 D4*.5 [C]C4 C4*.5 E4*.5|[G]D4 D4*.5 C4*.5 B3*2|D4 D4*.5 C4*.5 B3 B3*.5 D4*.5|[D7]C4 C4 A3 D4|[G]B3*2 r B3*.5 G3*.5|[D7]A3*1.5 B3*.5 A3 A3|[G]B3*1.5 C4*.5 D4 D4*.5 D4*.5|[C]E4 E4 G4 F#4*.5 E4*.5|[D]D4*2 r G3*.5 B3*.5|[G]D4 D4*.5 E4*.5 D4 D4*.5 G4*.5|D4 D4*.5 C4*.5 B3*2|D4 D4*.5 C4*.5 B3 B3*.5 D4*.5|[D7]C4 C4 A3 D4|[G]B3*2 r`,
l:'Muss i denn, muss i denn zum Städ- te- le hin- aus, Städ- te- le hin- aus, und du, mein Schatz, bleibst hier? Wenn i komm, wenn i komm, wenn i wie- der- um komm, wie- der- um komm, kehr i ein, mein Schatz, bei dir. Kann i gleich net all- weil bei dir sein, han i doch mein Freud _ an dir. Wenn i komm, wenn i komm, wenn i wie- der- um komm, wie- der- um komm, kehr i ein, mein Schatz, bei dir.',tip:'Auch dieses Volkslied hat Elvis gesungen.'},
{id:'bonnie',t:'My Bonnie Lies Over the Ocean',by:'Traditional',g:'Country & Folk',lv:3,key:'C',ts:3,bpm:120,st:'walzer',pick:1,
n:`G3|[C]E4 D4 C4|[F]D4 C4 A3|[C]G3 E3*2|r*2 G3|E4 D4 C4|[Am]C4 B3 C4|[G]D4*3|r*2 G3|[C]E4 D4 C4|[F]D4 C4 A3|[C]G3 E3*2|r*2 G3|[F]A3 D4 C4|[G]B3 A3 B3|[C]C4*3|r*3|G3*3|C4*3|[F]A3*3|[Dm]D4*2 C4|[G]B3 B3 B3|B3 A3 B3|[C]C4*2 D4|E4*3|G3*3|C4*3|[F]A3*3|[Dm]D4*2 C4|[G]B3 B3 B3|B3 A3 B3|[C]C4*3|r*3`,
l:'My Bon- nie lies o- ver the o- cean, my Bon- nie lies o- ver the sea, my Bon- nie lies o- ver the o- cean, oh bring back my Bon- nie to me. Bring back, bring back, oh bring back my Bon- nie to me, to me. Bring back, bring back, oh bring back my Bon- nie to me.',tip:'Walzer zum Mitsingen. Lange Töne voll auszählen.'},
{id:'sailor',t:'Drunken Sailor',by:'Traditionelles Shanty',g:'Rock & E-Gitarre',lv:3,key:'Em',ts:4,bpm:126,st:'rock',
n:`[Am]E4 E4*.5 E4*.5 E4 E4*.5 E4*.5|E4 A3 C4 E4|[G]D4 D4*.5 D4*.5 D4 D4*.5 D4*.5|D4 G3 B3 D4|[Am]E4 E4*.5 E4*.5 E4 E4*.5 E4*.5|E4 F#4 G4 A4|[Em]G4 E4 D4 B3|[Am]A3*2 A3*2|E4*2 E4 E4|E4 A3 C4 E4|[G]D4*2 D4 D4|D4 G3 B3 D4|[Am]E4*2 E4 E4|E4 F#4 G4 A4|[Em]G4 E4 D4 B3|[Am]A3*2 A3*2`,
l:'What shall we do with the drun- ken sai- lor, what shall we do with the drun- ken sai- lor, what shall we do with the drun- ken sai- lor, ear- ly in the mor- ning? Way, hay, and up she ri- ses, way, hay, and up she ri- ses, way, hay, and up she ri- ses, ear- ly in the mor- ning!',tip:'Mit Verzerrung wird das Seemannslied zum Folk-Rock-Kracher.'},
{id:'scar',t:'Scarborough Fair',by:'Traditional, England',g:'Country & Folk',lv:4,key:'Em',ts:3,bpm:104,st:'walzer',
n:`[Am]A3*2 A3|E4 E4 E4|[G]B3*1.5 C4*.5 B3|[Am]A3*3|r E4 G4|A4*2 G4|[D]E4 F#4 D4|[Am]E4*3|r*2 A4|A4*2 A4|[C]G4*2 E4|E4 D4 C4|[G]B3 G3*2|[Am]A3*2 E4|[G]D4*2 C4|B3 A3 G3|[Am]A3*3`,
l:'Are you go- ing to Scar- bo- rough Fair? Pars- ley, sage, rose- ma- ry and thyme. Re- mem- ber me to one who lives there, _ she once was a true love of mine.',tip:'Mittelalterliche Stimmung. Für A4 greift der kleine Finger Bund 5.'},
{id:'koro',t:'Korobeiniki',by:'Russisches Volkslied, 19. Jh.',g:'Rock & E-Gitarre',lv:4,key:'Am',ts:4,bpm:120,st:'rock',
n:`[E]E4 B3*.5 C4*.5 D4 C4*.5 B3*.5|[Am]A3 A3*.5 C4*.5 E4 D4*.5 C4*.5|[E]B3*1.5 C4*.5 D4 E4|[Am]C4 A3 A3*2|[Dm]r*.5 D4 F4*.5 A4 G4*.5 F4*.5|[C]E4*1.5 C4*.5 E4 D4*.5 C4*.5|[E]B3 B3*.5 C4*.5 D4 E4|[Am]C4 A3 A3*2|[E]E4 B3*.5 C4*.5 D4 C4*.5 B3*.5|[Am]A3 A3*.5 C4*.5 E4 D4*.5 C4*.5|[E]B3*1.5 C4*.5 D4 E4|[Am]C4 A3 A3*2|[Dm]r*.5 D4 F4*.5 A4 G4*.5 F4*.5|[C]E4*1.5 C4*.5 E4 D4*.5 C4*.5|[E]B3 B3*.5 C4*.5 D4 E4|[Am]C4 A3 A3*2`,
tip:'Kennst du aus einem berühmten Klötzchenspiel. Wird bei jedem Durchgang gern schneller.'},
{id:'berg',t:'In der Halle des Bergkönigs',by:'Edvard Grieg, 1875',g:'Rock & E-Gitarre',lv:4,key:'Em',ts:4,bpm:96,st:'metal',
n:`[E5]E2*.5 F#2*.5 G2*.5 A2*.5 B2*.5 G2*.5 B2|A#2*.5 F#2*.5 A#2 A2*.5 F2*.5 A2|E2*.5 F#2*.5 G2*.5 A2*.5 B2*.5 G2*.5 B2*.5 E3*.5|[G5]D3*.5 B2*.5 G2*.5 B2*.5 D3*2|[E5]E2*.5 F#2*.5 G2*.5 A2*.5 B2*.5 G2*.5 B2|A#2*.5 F#2*.5 A#2 A2*.5 F2*.5 A2|E2*.5 F#2*.5 G2*.5 A2*.5 B2*.5 G2*.5 B2*.5 E3*.5|[G5]D3*.5 B2*.5 G2*.5 B2*.5 D3*2|[E5]E3*.5 F#3*.5 G3*.5 A3*.5 B3*.5 G3*.5 B3|A#3*.5 F#3*.5 A#3 A3*.5 F3*.5 A3|E3*.5 F#3*.5 G3*.5 A3*.5 B3*.5 G3*.5 B3*.5 E4*.5|[G5]D4*.5 B3*.5 G3*.5 B3*.5 D4*2|[E5]6/0+5/2+4/2*4`,
tip:'Klassik, die wie Metal klingt. Langsam beginnen und Runde für Runde steigern.'},
{id:'canon',t:'Kanon in D (vereinfacht)',by:'nach Johann Pachelbel',g:'Klassik',lv:4,key:'D',ts:4,bpm:76,st:'ballade',
n:`[D]F#4*2 [A]E4*2|[Bm]D4*2 [F#m]C#4*2|[G]B3*2 [D]A3*2|[G]B3*2 [A]C#4*2|[D]F#4 D4 [A]E4 C#4|[Bm]D4 B3 [F#m]C#4 A3|[G]B3 G3 [D]A3 F#3|[G]B3 G3 [A]C#4 A3|[D]F#4*.5 E4*.5 D4*.5 F#4*.5 [A]E4*.5 D4*.5 C#4*.5 E4*.5|[Bm]D4*.5 C#4*.5 B3*.5 D4*.5 [F#m]C#4*.5 B3*.5 A3*.5 C#4*.5|[G]B3*.5 A3*.5 G3*.5 B3*.5 [D]A3*.5 G3*.5 F#3*.5 A3*.5|[G]B3*.5 A3*.5 G3*.5 B3*.5 [A]C#4*.5 B3*.5 A3*.5 C#4*.5|[D]D4*4`,
tip:'Dreimal dieselbe Akkordfolge, jedes Mal bewegter.'},
{id:'green',t:'Greensleeves',by:'Traditional, 16. Jh.',g:'Klassik',lv:5,key:'Am',ts:3,comp:1,bpm:72,st:'sechs',pick:.5,
n:`A3*.5|[Am]C4 D4*.5 E4*.75 F4*.25 E4*.5|[G]D4 B3*.5 G3*.75 A3*.25 B3*.5|[Am]C4 A3*.5 A3*.75 G#3*.25 A3*.5|[E]B3 G#3*.5 E3 A3*.5|[Am]C4 D4*.5 E4*.75 F4*.25 E4*.5|[G]D4 B3*.5 G3*.75 A3*.25 B3*.5|[Am]C4*.75 B3*.25 A3*.5 [E]G#3*.75 F#3*.25 G#3*.5|[Am]A3*1.5 A3*1.5|[C]G4*1.5 G4*.75 F#4*.25 E4*.5|[G]D4 B3*.5 G3*.75 A3*.25 B3*.5|[Am]C4 A3*.5 A3*.75 G#3*.25 A3*.5|[E]B3 G#3*.5 E3*1.5|[C]G4*1.5 G4*.75 F#4*.25 E4*.5|[G]D4 B3*.5 G3*.75 A3*.25 B3*.5|[Am]C4*.75 B3*.25 A3*.5 [E]G#3*.75 F#3*.25 G#3*.5|[Am]A3*3`,
tip:'Punktierte Rhythmen im 6/8-Takt, sanft schaukelnd.'},
{id:'house',t:'House of the Rising Sun (Zupfmuster)',by:'Traditional, eigenes Arrangement',g:'Rock & E-Gitarre',lv:5,key:'Am',ts:3,comp:1,bpm:84,st:'sechs',arp:'Am C D F|Am C E E|Am C D F|Am E Am E|Am',tip:'Akkord greifen und liegen lassen, dann Saite für Saite zupfen. Jeder Ton klingt weiter.'},
{id:'elise',t:'Für Elise (Thema)',by:'Ludwig van Beethoven, 1810',g:'Klassik',lv:6,key:'Am',ts:1.5,bpm:52,st:'ballade',pick:.5,nod:1,
n:`E4*.25 D#4*.25|[Am]E4*.25 D#4*.25 E4*.25 B3*.25 D4*.25 C4*.25|A3*.5 r*.25 C3*.25 E3*.25 A3*.25|[E]B3*.5 r*.25 E3*.25 G#3*.25 B3*.25|[Am]C4*.5 r*.25 E3*.25 E4*.25 D#4*.25|E4*.25 D#4*.25 E4*.25 B3*.25 D4*.25 C4*.25|A3*.5 r*.25 C3*.25 E3*.25 A3*.25|[E]B3*.5 r*.25 E3*.25 C4*.25 B3*.25|[Am]A3*1.5`,tip:'Finger auf der H-Saite liegen lassen. Erst mit halbem Tempo.'},
{id:'romanze',t:'Spanische Romanze (Teil 1)',by:'Anonym, 19. Jh.',g:'Klassik',lv:8,key:'Em',ts:3,bpm:72,st:'walzer',nod:1,rom:1,tip:'Ringfinger zupft die Melodie auf der hohen E-Saite, Mittel- und Zeigefinger füllen auf.'},
{id:'powerrock',t:'Erste Powerchords',by:'Eigene Übung',g:'Rock & E-Gitarre',lv:3,key:'Em',ts:4,bpm:92,st:'rock',
n:`[E5]6/0+5/2*2 6/0+5/2*2|[A5]5/0+4/2*2 5/0+4/2*2|[D5]4/0+3/2*2 4/0+3/2*2|[A5]5/0+4/2*2 5/0+4/2*2|[E5]6/0+5/2 6/0+5/2 6/0+5/2 6/0+5/2|[A5]5/0+4/2 5/0+4/2 5/0+4/2 5/0+4/2|[D5]4/0+3/2 4/0+3/2 [A5]5/0+4/2 5/0+4/2|[E5]6/0+5/2*4`,tip:'Zwei Töne, ein Finger, voller Rocksound. Die übrigen Saiten dämpfen.'},
{id:'vollgas',t:'Vollgas-Riff',by:'Eigene Übung',g:'Rock & E-Gitarre',lv:4,key:'Em',ts:4,bpm:100,st:'rock',
n:`[E5]6/0*.5 6/0*.5 6/3*.5 6/0*.5 5/0*.5 6/0*.5 5/1*.5 5/0*.5|6/0*.5 6/0*.5 6/3*.5 6/0*.5 6/3 6/0|6/0*.5 6/0*.5 6/3*.5 6/0*.5 5/0*.5 6/0*.5 5/1*.5 5/0*.5|[G5]6/3+5/5*2 [A5]5/0+4/2*2|[E5]6/0*.5 6/0*.5 6/3*.5 6/0*.5 5/0*.5 6/0*.5 5/1*.5 5/0*.5|6/0*.5 6/0*.5 6/3*.5 6/0*.5 6/3 6/0|[A5]5/0+4/2 5/0+4/2 [G5]6/3+5/5 6/3+5/5|[E5]6/0+5/2*4`,tip:'Nur Abschläge und Handballen leicht auflegen, dann drückt es richtig.'},
{id:'bluesa',t:'12-Takt-Blues in A',by:'Eigene Übung',g:'Gospel & Blues',lv:4,key:'A',ts:4,bpm:92,st:'blues',sw:1,boogie:'A A A A D D A A E D A E|A',tip:'Das Fundament von Blues und Rock ’n’ Roll. Danach kannst du mit anderen jammen.'},
{id:'bluessolo',t:'Blues-Solo in A',by:'Eigene Übung',g:'Gospel & Blues',lv:6,key:'Am',ts:4,bpm:80,st:'blues',sw:1,
n:`[A7]r*2 3/5*.5 3/7*.5 2/5|2/8*1.5 2/5*.5 3/7*2|r 3/7*.5 3/5*.5 4/7 3/5|4/7*4|[D7]r*2 3/5*.5 3/7*.5 2/5|2/8*.5 1/5*.5 2/8 2/5 3/7|[A7]3/5*.5 3/7*.5 3/5 4/7*2|r*4|[E7]1/5 2/8*.5 2/5*.5 3/7*2|[D7]2/5 3/7*.5 3/5*.5 4/7*2|[A7]3/5*.5 3/7*.5 2/5 3/7*.5 3/5*.5 4/7|4/7*4`,tip:'Alles aus der a-Moll-Pentatonik im 5. Bund. Pausen gehören dazu.'},
{id:'andalus',t:'Abend in Andalusien',by:'Eigene Übung',g:'Klassik',lv:5,key:'Am',ts:4,bpm:92,st:'latin',
n:`[Am]A3*.5 B3*.5 C4 E4*2|[G]D4*.5 C4*.5 B3 G3*2|[Fmaj7]A3*.5 B3*.5 C4 A3*2|[E]G#3*.5 A3*.5 B3 E3*2|[Am]E4 C4*.5 B3*.5 A3*2|[G]D4 B3*.5 A3*.5 G3*2|[Fmaj7]C4*.5 B3*.5 A3*.5 G#3*.5 A3*2|[E]G#3*4`,tip:'Vier Akkorde abwärts und schon riecht es nach Flamenco.'}];

const _run=(p,ss)=>ss.map(s=>p.map(f=>`${s}/${f}*.5`).join(' ')).join('|');
const EX=[
{id:'spinne',t:'Spinne 1-2-3-4',lv:1,bpm:50,max:120,n:_run([5,6,7,8],[6,5,4,3,2,1])+'|'+_run([8,7,6,5],[1,2,3,4,5,6]),tip:'Ein Finger pro Bund (5. bis 8. Bund). Finger liegen lassen und dicht über den Saiten bleiben.',goal:'Unabhängige Finger'},
{id:'wechsel',t:'Wechselschlag',lv:1,bpm:60,max:140,n:'6/0*.5 6/0*.5 6/0*.5 6/0*.5|5/0*.5 5/0*.5 5/0*.5 5/0*.5|4/0*.5 4/0*.5 4/0*.5 4/0*.5|3/0*.5 3/0*.5 3/0*.5 3/0*.5|2/0*.5 2/0*.5 2/0*.5 2/0*.5|1/0*.5 1/0*.5 1/0*.5 1/0*.5',tip:'Ab, auf, ab, auf. Kleine Bewegung aus dem Handgelenk.',goal:'Ruhige Schlaghand'},
{id:'p1324',t:'Spinne 1-3-2-4',lv:3,bpm:50,max:110,n:_run([5,7,6,8],[6,5,4,3,2,1])+'|'+_run([8,6,7,5],[1,2,3,4,5,6]),tip:'Durcheinander trainiert das Gehirn mehr als die Reihenfolge.',goal:'Koordination'},
{id:'gdur',t:'G-Dur-Tonleiter',lv:3,bpm:60,max:130,key:'G',n:'G2*.5 A2*.5 B2*.5 C3*.5|D3*.5 E3*.5 F#3*.5 G3*.5|A3*.5 B3*.5 C4*.5 D4*.5|E4*.5 F#4*.5 G4|G4*.5 F#4*.5 E4*.5 D4*.5|C4*.5 B3*.5 A3*.5 G3*.5|F#3*.5 E3*.5 D3*.5 C3*.5|B2*.5 A2*.5 G2',tip:'Sprich die Notennamen beim Spielen mit.',goal:'Griffbrett kennenlernen'},
{id:'penta',t:'a-Moll-Pentatonik',lv:4,bpm:60,max:140,key:'Am',n:'6/5*.5 6/8*.5 5/5*.5 5/7*.5|4/5*.5 4/7*.5 3/5*.5 3/7*.5|2/5*.5 2/8*.5 1/5*.5 1/8*.5|1/8*.5 1/5*.5 2/8*.5 2/5*.5|3/7*.5 3/5*.5 4/7*.5 4/5*.5|5/7*.5 5/5*.5 6/8*.5 6/5*.5',tip:'Die Solo-Tonleiter von Rock und Blues.',goal:'Erste Soli'},
{id:'hammer',t:'Hammer-on und Pull-off',lv:5,bpm:50,max:120,n:'3/5*.5 3/7*.5 3/5*.5 3/7*.5|2/5*.5 2/7*.5 2/5*.5 2/7*.5|1/5*.5 1/7*.5 1/5*.5 1/7*.5|1/7*.5 1/5*.5 1/7*.5 1/5*.5|2/7*.5 2/5*.5 2/7*.5 2/5*.5|3/7*.5 3/5*.5 3/7*.5 3/5*.5',tip:'Nur den ersten Ton anschlagen, den zweiten mit dem Finger aufhämmern oder abziehen.',goal:'Kraft und Fluss'},
{id:'sprung',t:'Saitensprünge',lv:6,bpm:50,max:110,n:'6/5*.5 4/7*.5 5/5*.5 3/7*.5|4/5*.5 2/8*.5 3/5*.5 1/8*.5|1/5*.5 3/7*.5 2/5*.5 4/7*.5|3/5*.5 5/7*.5 4/5*.5 6/8*.5',tip:'Blick auf die Schlaghand, die Greifhand kennt den Weg.',goal:'Treffsicherheit'},
{id:'stretch',t:'Dehnung 1-2-4',lv:6,bpm:46,max:100,n:['6','5','4','3','2','1'].map(s=>`${s}/7*.5 ${s}/8*.5 ${s}/10*.5 ${s}/8*.5`).join('|'),tip:'Daumen mittig hinter dem Hals. Bei Ziehen im Handgelenk sofort pausieren.',goal:'Reichweite'},
{id:'sech',t:'Sechzehntel-Läufer',lv:7,bpm:50,max:110,n:['6/5 6/6 6/7 6/8 5/5 5/6 5/7 5/8','4/5 4/6 4/7 4/8 3/5 3/6 3/7 3/8','2/5 2/6 2/7 2/8 1/5 1/6 1/7 1/8','1/8 1/7 1/6 1/5 2/8 2/7 2/6 2/5','3/8 3/7 3/6 3/5 4/8 4/7 4/6 4/5','5/8 5/7 5/6 5/5 6/8 6/7 6/6 6/5'].map(b=>b.split(' ').map(x=>x+'*.25').join(' ')).join('|'),tip:'Erst wenn es sauber klingt, das Tempo erhöhen.',goal:'Geschwindigkeit'}];
EX.forEach(e=>{e.ex=1;e.ts=2;e.key=e.key||'C';e.st='rock';e.g='Fingerfitness';e.by=e.goal});

/* ---------- Übersetzen in Ereignisse ---------- */
const OPEN=[64,59,55,50,45,40]; // Saite 1..6
const NN={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const nameToMidi=s=>{const m=/^([A-G])(#?)(\d)$/.exec(s);if(!m)throw Error('Note '+s);return NN[m[1]]+(m[2]?1:0)+12*(+m[3]+1)};
const SHARP=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const midiName=m=>SHARP[m%12]+(Math.floor(m/12)-1);
function place(m){let b=null;for(let s=1;s<=6;s++){const f=m-OPEN[s-1];if(f>=0&&f<=12){const c=f<=4?f:20+f;if(!b||c<b.c)b={s,f,c}}}if(!b)throw Error('Lage '+m);return{s:b.s,f:b.f,m}}
// Leichte Fassungen: wenige Finger, nur dünne Saiten
const EASY={C:['xxx010','xxx010'],G:['xx0003','xx0003'],G7:['xxx001','xxx001'],Em:['xxx000','xxx000'],E:['xxx100','xxx100'],E7:['xx0100','xx0100'],Am:['xxx210','xxx210'],A:['xxx220','xxx120'],A7:['xxx020','xxx020'],D:['xxx232','xxx132'],D7:['xxx212','xxx213'],Dm:['xxx231','xxx231'],F:['xxx211','xxx211'],Fmaj7:['xxx210','xxx210'],C7:['xxx310','xxx310'],Bm:['xxx432','xxx321'],B7:['xxx202','xxx102'],'F#m':['xxx222','xxx111']};
let EASYON=false;
const shape=(c,full)=>!full&&EASYON&&EASY[c]||CHORDS[c];
function chordNotes(c,full){const sh=shape(c,full)[0];return[...sh].map((x,i)=>x==='x'?null:{s:6-i,f:+x,m:OPEN[5-i]+ +x}).filter(Boolean)}
const chordPcs=(c,full)=>[...new Set(chordNotes(c,full).map(n=>n.m%12))];
function expand(S){
 if(S.arp)return S.arp.split('|').map((p,pi,all)=>p.split(' ').map(c=>{const N=chordNotes(c),by=s=>N.find(n=>n.s===s),b=N[0];
   if(pi===all.length-1)return `[${c}]`+N.map(n=>`${n.s}/${n.f}`).join('+')+'*3';
   return `[${c}]`+[b,by(3),by(2),by(1),by(2),by(3)].map(n=>`${n.s}/${n.f}*.5`).join(' ')}).join('|')).join('|');
 if(S.boogie)return S.boogie.split('|').map((p,i)=>p.split(' ').map(c=>{const r={A:[5,0],D:[4,0],E:[6,0]}[c],a=`${r[0]}/0+${r[0]-1}/2*.5`,b=`${r[0]}/0+${r[0]-1}/4*.5`;
   return i?`[${c}7]${r[0]}/0+${r[0]-1}/2*4`:`[${c}7]${a} ${a} ${b} ${b} ${a} ${a} ${b} ${b}`}).join('|')).join('|');
 if(S.rom){const T=(m,i,j)=>m.map((f,k)=>`1/${f}${k===0&&j[2]!=null?'+'+j[2]:''}*T 2/${i}*T 3/${j[0]}*T`).join(' ');
   const e=['6/0'],B=[['Em',[7,7,7],0,0],['',[7,5,3],0,0],['',[3,2,0],0,0],['',[0,3,7],0,0],['',[12,12,12],0,0],['',[12,10,8],0,0],['Am',[8,7,5],5,5,'5/0'],['',[5,7,8],5,5,'5/0'],['B7',[7,8,7],7,8,'5/2'],['',[11,8,7],7,8,'5/2'],['Em',[7,5,3],0,0],['',[3,2,0],0,0],['B7',[2,2,2],0,2,'5/2'],['',[2,3,2],0,2,'5/2'],['Em',[0,0,0],0,0]];
   return B.map(([c,m,i,j,b])=>(c?`[${c}]`:'')+T(m,i,[j,0,b||'6/0'])).join('|')+'|1/0+2/0+3/0+6/0*3'}
 return S.n}
function compileRaw(S){const notes=[],add=(b,d)=>{while(d>.04){const x=[4,3,2,1.5,1,.75,.5,.25].find(v=>v<=d+.01)||d;notes.push({b,d:x,r:1});b+=x;d-=x}};
 const fill=(a,z)=>{for(let i=0;i<S.B.length&&a<z-.04;i++){const e=S.B[i+1]??S.len;if(e<=a+.01)continue;const q=Math.min(z,e);add(a,q-a);a=q}};let p=0;if(S.N.length){for(const[b,d,ps,l]of S.N){if(b>p+.04)fill(p,b);notes.push({b,d,p:ps.map(([s,f])=>({s,f,m:OPEN[s-1]+f})),l});p=Math.max(p,b+d)}fill(p,S.len)}
 notes.forEach((n,i)=>n.i=i);const bars=S.B.map((b,i)=>({b,e:S.B[i+1]??S.len}));const ch=S.C.map(([b,c],i)=>({b,c,e:S.C[i+1]?S.C[i+1][0]:S.len}));
 for(const n of notes){n.t=S.sw?swing(n.b):n.b;n.te=S.sw?swing(n.b+n.d):n.b+n.d}const pl=notes.filter(n=>!n.r);
 return hideC(S,{notes,bars,ch,len:S.len,min:pl.length?Math.max(.24,Math.min(...pl.map(n=>n.d))):1,txt:(S.T||[]).map(([b,d,l])=>({t:b,te:b+d,l})),nomel:!pl.length,left:0,noly:0})}
const swing=x=>{const f=Math.floor(x+1e-6),r=x-f;return f+(r<=.5?r*4/3:2/3+(r-.5)*2/3)};
const hideC=(S,c)=>{Object.defineProperty(S,'_c',{value:c,configurable:true,writable:true,enumerable:false});return c}; // nicht mitspeichern
function compile(S){
 if(S._c)return S._c;if(S.own)return compileRaw(S);
 const notes=[],bars=[],ch=[];let b=0,first=true;const txt=expand(S).replace(/\n/g,'');
 const ly=S.l?S.l.split(' '):null;let li=0;const bar0=S.pick||0;
 for(const bar of txt.split('|')){if(!bar.trim())continue;const st=b;
  for(let tk of bar.trim().split(/\s+/)){let m;while((m=/^\[([^\]]+)\]/.exec(tk))){ch.push({b,c:m[1]});tk=tk.slice(m[0].length)}
   let[p,d]=tk.split('*');d=d==null?1:d==='T'?1/3:+d;
   if(p==='r')notes.push({b,d,r:1});
   else{const ps=p.split('+').map(x=>/^\d\//.test(x)?(([s,f])=>({s:+s,f:+f,m:OPEN[s-1]+ +f}))(x.split('/')):place(nameToMidi(x)));
    const n={b,d,p:ps,i:notes.length};if(ly&&li<ly.length)n.l=ly[li++];notes.push(n)}
   b+=d}
  b=Math.round(b*48)/48;bars.push({b:st,e:b,pick:first&&bar0>0});first=false}
 // Auftakt: vorne auffüllen, damit Takt 1 auf einer Taktgrenze liegt
 const shift=bar0?S.ts-bar0:0;
 for(const a of[notes,ch])for(const x of a)x.b+=shift;for(const x of bars){x.b+=shift;x.e+=shift}
 if(shift)bars[0].b=0;
 if(ch.length&&ch[0].b>0&&!bar0)ch[0].b=0;
 ch.forEach((c,i)=>c.e=i+1<ch.length?ch[i+1].b:b+shift);
 const w=x=>S.sw?swing(x):x;
 for(const n of notes){n.t=w(n.b);n.te=w(n.b+n.d)}
 const min=Math.min(...notes.map(n=>n.d));
 return hideC(S,{notes,bars,ch,len:b+shift,min,txt:[],nomel:false,left:ly?ly.length-li:0,noly:ly?notes.filter(n=>!n.r).length-li:0})}
const ALL=[...SONGS,...EX],byId=Object.fromEntries(ALL.map(s=>[s.id,s]));
if(typeof module!=='undefined')module.exports={EASY,shape,SONGS,EX,ALL,CHORDS,RHYTHMS,compile,chordNotes,chordPcs,OPEN,midiName};
