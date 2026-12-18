// Bouwt lessen.js uit de zes eerste lessen (hieronder) en lessen/*.json. Gebruik: node tools/bouw.mjs
import fs from 'node:fs';
const ell=(x,y,a,b)=>`M${x-a} ${y}a${a} ${b} 0 1 0 ${2*a} 0a${a} ${b} 0 1 0 ${-2*a} 0`;
const circ=(x,y,r)=>ell(x,y,r,r);
const rad=d=>d*Math.PI/180, r1=n=>Math.round(n*10)/10;
function ster(x,y,r){let s='';for(let i=0;i<10;i++){const q=i%2?r*.45:r,a=rad(i*36-90);s+=(i?'L':'M')+r1(x+q*Math.cos(a))+' '+r1(y+q*Math.sin(a));}return s+'Z';}
const stralen=(x,y,a,b,n)=>Array.from({length:n},(_,i)=>{const h=rad(i*360/n);return `M${r1(x+a*Math.cos(h))} ${r1(y+a*Math.sin(h))}L${r1(x+b*Math.cos(h))} ${r1(y+b*Math.sin(h))}`;});
const EIGEN=[
 {id:'kat',naam:'Kat',af:'Knap gedaan! Je kat is af.',stappen:[
  {t:'Het hoofd',d:'Teken een grote cirkel. Dat is het hoofd van de kat.',p:[circ(200,150,80)]},
  {t:'Twee oren',d:'Zet twee puntjes boven op het hoofd. Dat zijn de oren.',p:['M135 105L125 40L185 75','M265 105L275 40L215 75']},
  {t:'Het lijf',d:'Teken onder het hoofd een grote boog. Maak hem onderaan dicht met een streep.',p:['M150 215C100 260 100 360 150 370H250C300 360 300 260 250 215']},
  {t:'Het gezicht',d:'Twee ronde ogen, een neusje in het midden en een lachend mondje.',p:[circ(170,140,9),circ(230,140,9),'M190 165H210L200 177Z','M200 177Q185 195 172 183','M200 177Q215 195 228 183']},
  {t:'Snorharen',d:'Teken aan elke kant twee lange strepen. Zo kan de kat goed voelen.',p:['M150 165L95 155','M150 175L95 185','M250 165L305 155','M250 175L305 185']},
  {t:'Staart en poten',d:'Een krulstaart aan de zijkant en twee streepjes voor de pootjes.',p:['M290 340C360 340 370 260 330 240','M175 370V320','M225 370V320']}]},
 {id:'vis',naam:'Vis',af:'Blub blub! Je vis is af.',stappen:[
  {t:'Het lijf',d:'Teken een groot ei dat op zijn kant ligt.',p:[ell(190,200,120,75)]},
  {t:'De staart',d:'Teken achteraan een driehoek. Daarmee zwemt de vis.',p:['M305 190L370 140V260L305 210']},
  {t:'Oog en mond',d:'Een rond oog met een stipje erin. En een klein lachje.',p:[circ(120,180,14),circ(117,180,5),'M75 215Q95 228 110 215']},
  {t:'De vinnen',d:'Een boog boven op de vis en een boog eronder.',p:['M160 128Q200 70 250 135','M170 274Q200 320 235 270']},
  {t:'Schubben',d:'Teken kleine boogjes op het lijf. Dat zijn de schubben.',p:['M150 160Q170 200 150 240','M185 180q15 20 0 40','M220 170q15 30 0 60','M255 180q15 20 0 40']},
  {t:'Bubbels',d:'Teken drie rondjes voor de mond. Van groot naar klein.',p:[circ(45,150,10),circ(32,112,7),circ(50,82,5)]}]},
 {id:'huis',naam:'Huis',af:'Wat een mooi huis! Wie woont erin?',stappen:[
  {t:'De muren',d:'Teken een groot vierkant. Dat zijn de muren.',p:['M110 190H290V350H110Z']},
  {t:'Het dak',d:'Zet een driehoek boven op het vierkant. Hij mag een beetje uitsteken.',p:['M90 190L200 90L310 190Z']},
  {t:'De deur',d:'Teken in het midden een deur. Vergeet de deurknop niet!',p:['M180 350V270H220V350',circ(212,312,3)]},
  {t:'De ramen',d:'Twee vierkantjes met een kruis erin. Links en rechts van de deur.',p:['M125 215h40v40h-40Z','M145 215v40M125 235h40','M235 215h40v40h-40Z','M255 215v40M235 235h40']},
  {t:'De schoorsteen',d:'Teken een blokje op het dak. Er komt een sliertje rook uit.',p:['M250 135V95H275V158','M262 80q-15 -15 0 -25q15 -12 0 -25']},
  {t:'Zon en gras',d:'Een ronde zon met stralen. En een streep gras naast het huis.',p:[circ(60,70,25),...stralen(60,70,34,46,8),'M30 350H110M290 350H375']}]},
 {id:'bloem',naam:'Bloem',af:'Prachtig! Je bloem staat in bloei.',stappen:[
  {t:'Het hartje',d:'Teken een klein rondje. Dat is het hart van de bloem.',p:[circ(200,140,28)]},
  {t:'De blaadjes',d:'Teken zes rondjes om het hartje heen. Ga rustig het rondje rond.',p:[0,1,2,3,4,5].map(k=>circ(r1(200+54*Math.cos(rad(k*60-90))),r1(140+54*Math.sin(rad(k*60-90))),26))},
  {t:'De steel',d:'Teken een lange lijn naar beneden. Hij mag een beetje slingeren.',p:['M200 220C190 270 210 320 200 370']},
  {t:'Groene blaadjes',d:'Teken aan elke kant van de steel een blaadje.',p:['M200 290C150 250 120 270 110 300C140 320 180 310 200 290','M202 320C250 280 280 300 290 330C260 350 220 340 202 320']},
  {t:'Een gezichtje',d:'Geef je bloem twee oogjes en een lach.',p:[circ(191,134,3),circ(209,134,3),'M188 146Q200 158 212 146']},
  {t:'Het gras',d:'Teken een streep op de grond. Zet er puntjes gras op.',p:['M80 370H320','M110 370l-6 -22M125 370l4 -20M270 370l-4 -20M288 370l7 -22']}]},
 {id:'raket',naam:'Raket',af:'Drie, twee, een... je raket kan vertrekken!',stappen:[
  {t:'De romp',d:'Teken een lange vorm met een punt bovenaan. Onderaan is hij recht.',p:['M200 60C150 110 150 220 160 290H240C250 220 250 110 200 60Z']},
  {t:'Het raam',d:'Teken een rondje in de raket. En nog een kleiner rondje erin.',p:[circ(200,150,24),circ(200,150,15)]},
  {t:'De vleugels',d:'Teken aan elke kant een driehoek. Die wijzen naar beneden.',p:['M158 230L110 300L162 290','M242 230L290 300L238 290']},
  {t:'De motor',d:'Teken een klein blokje onder de raket.',p:['M175 290V305H225V290']},
  {t:'Het vuur',d:'Teken een grote vlam onder de motor. En een kleine vlam erin.',p:['M178 305Q170 350 200 380Q230 350 222 305','M190 305Q188 335 200 352Q212 335 210 305']},
  {t:'De sterren',d:'Teken sterren om de raket heen. Hij vliegt door de ruimte!',p:[ster(70,100,18),ster(330,80,14),ster(325,210,18),ster(75,230,12)]}]},
 {id:'uil',naam:'Uil',af:'Oehoe! Je uil is af.',stappen:[
  {t:'Het lijf',d:'Teken een groot ei dat rechtop staat.',p:[ell(200,210,95,125)]},
  {t:'Grote ogen',d:'Twee grote rondjes naast elkaar. Met een kleiner rondje erin.',p:[circ(165,150,34),circ(235,150,34),circ(165,150,12),circ(235,150,12)]},
  {t:'Snavel en oren',d:'Een klein driehoekje tussen de ogen. En twee puntige oren bovenop.',p:['M190 180H210L200 200Z','M125 135L120 80L165 100','M275 135L280 80L235 100']},
  {t:'De vleugels',d:'Teken aan elke kant een boog in het lijf.',p:['M110 180Q150 250 125 290','M290 180Q250 250 275 290']},
  {t:'De veren',d:'Teken kleine boogjes op de buik. Dat zijn de veertjes.',p:['M180 240q10 12 20 0q10 12 20 0','M170 270q10 12 20 0q10 12 20 0q10 12 20 0','M180 300q10 12 20 0q10 12 20 0']},
  {t:'Tak en pootjes',d:'Teken een tak onder de uil. Met twee pootjes houdt hij zich vast.',p:['M50 342H350','M168 336q6 16 12 0q6 16 12 0','M208 336q6 16 12 0q6 16 12 0','M330 342q20 -32 42 -12q-16 20 -42 12']}]}
];
// Verbeterde stapteksten (les-id -> stapnummer vanaf 1 -> zin), toegepast op alle lessen.
const TEKST={
 kat:{2:'Teken twee driehoekjes boven op het hoofd. Dat zijn de oren.'},
 vis:{2:'Teken rechts een driehoek. Dat is de staart. Daarmee zwemt de vis.',6:'Teken links boven de vis drie rondjes. Van groot naar klein.'},
 huis:{6:'Teken een ronde zon met stralen. Teken aan elke kant van het huis een streep gras.'},
 bloem:{6:'Teken een streep op de grond. Zet er korte streepjes op. Dat is het gras.'},
 uil:{6:'Teken een tak onder de uil, met een blaadje eraan. Met twee pootjes houdt hij zich vast.'},
 dino:{7:'Teken drie driehoekjes op de rug. Dat zijn de stekels. Teken twee rondjes op het lijf.'},
 schildpad:{5:'Teken links een klein driehoekje aan het schild. Dat is het staartje.'},
 auto:{7:'Teken een kleine cirkel in elk wiel. Teken rechts een ronde lamp en links een vierkant lampje.'},
 olifant:{2:'Teken links tegen het lijf een ronde boog, als een halve cirkel. Dat is het hoofd.'},
 hond:{6:'Teken twee strepen voor de poten. Teken opzij een staart met twee kleine streepjes. Zo kwispelt hij.'},
 vlinder:{5:'Teken twee kromme strepen boven op het hoofd. Zet op elke streep een bolletje.'}
};
const VOLGORDE=['kat','hond','eenhoorn','konijn','vis','vlinder','uil','schildpad','olifant','dino','bloem','huis','auto','raket'];
const alle=new Map(EIGEN.map(l=>[l.id,l]));
for(const f of fs.readdirSync('lessen')) if(f.endsWith('.json')&&!f.startsWith('_')){const l=JSON.parse(fs.readFileSync('lessen/'+f,'utf8'));alle.set(l.id,l);}
const PAD=/^[MmLlHhVvCcSsQqTtAaZz0-9eE.,\s+-]+$/;
const uit=[];
for(const id of [...VOLGORDE,...[...alle.keys()].filter(k=>!VOLGORDE.includes(k))]){
  const l=alle.get(id); if(!l){console.error('ontbreekt:',id);continue;}
  if(!/^[a-z]+$/.test(l.id)||!l.naam||!l.af||!Array.isArray(l.stappen)||l.stappen.length<4) throw new Error('les ongeldig: '+id);
  for(const s of l.stappen){ if(!s.t||!s.d||!Array.isArray(s.p)||!s.p.length) throw new Error('stap ongeldig in '+id); for(const d of s.p) if(typeof d!=='string'||!PAD.test(d)) throw new Error('pad ongeldig in '+id+': '+d); if(/[<>&"]/.test(s.t+s.d+l.naam+l.af)) throw new Error('teken in tekst van '+id); }
  uit.push({id:l.id,naam:l.naam,af:l.af,stappen:l.stappen.map((s,i)=>({t:s.t,d:(TEKST[l.id]&&TEKST[l.id][i+1])||s.d,p:s.p}))});
}
fs.writeFileSync('lessen.js','/* Gemaakt door tools/bouw.mjs. Elke les: stappen met titel (t), uitleg (d) en lijnen (p) op een blad van 400 bij 400. */\nwindow.LESSEN=[\n'+uit.map(l=>JSON.stringify(l)).join(',\n')+'\n];\n');
// overzicht van alle eindresultaten, om te bekijken
const P=pp=>pp.map(d=>`<path d="${d}" fill="none" stroke="#262a52" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
fs.writeFileSync('lessen/_overzicht.html','<!doctype html><meta charset="utf-8"><style>body{margin:8px;font:16px Arial;display:flex;flex-wrap:wrap;gap:8px;width:1280px}figure{margin:0;border:1px solid #ccd}svg{display:block}</style>'+uit.map(l=>`<figure><svg viewBox="0 0 400 400" width="306" height="306">${P(l.stappen.flatMap(s=>s.p))}</svg><figcaption>${l.naam} (${l.stappen.length})</figcaption></figure>`).join(''));
console.log(uit.map(l=>l.id+':'+l.stappen.length).join(' '));
