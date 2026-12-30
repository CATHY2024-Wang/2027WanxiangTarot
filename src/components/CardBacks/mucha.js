/*
 * Wanxiang Tarot / Mucha edition.
 * Original hand-written line-work and generated original lithographic illustration plates.
 * Original ornamental grammar: four nested borders, clasped lilies, hairline lithographic hatching,
 * central symmetrical zodiac wheel and a 12-point sun. 22 major emblems, four suits and 14 ranks.
 */
const paper = '#f4efe6';
const vellum = '#eadbbf';
const cream = '#fff7e4';
const ink = '#493b30';
const bronze = '#99774a';
const gold = '#c5a059';
const paleGold = '#d7bb79';
const sage = '#8d9b79';
const forest = '#556c5b';
const rose = '#b57664';
const red = '#955447';
const blue = '#819a9e';
const dusk = '#6d7f8a';
const plum = '#a18a9b';
const dark = '#50484d';

const esc = value => String(value ?? '').replace(/[&<>"']/g, char =>
 ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
const P = (d, fill='none', stroke=ink, width=1) =>
 `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const C = (x,y,r,fill='none',stroke=ink,width=1) =>
 `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const E = (x,y,rx,ry,fill='none',stroke=ink,width=1) =>
 `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const R = (x,y,w,h,fill='none',stroke=ink,r=0,width=1) =>
 `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const L = (x,y,X,Y,stroke=ink,width=1) => P(`M${x} ${y}L${X} ${Y}`,'none',stroke,width);
const G = (content, transform='', extra='') => `<g transform="${transform}" ${extra}>${content}</g>`;
const T = (x,y,value,fill=ink,size=10,spacing=.8,style='Cormorant Garamond, Georgia, serif') =>
 `<text x="${x}" y="${y}" fill="${fill}" text-anchor="middle" font-family="${style}" font-size="${size}" letter-spacing="${spacing}">${esc(value)}</text>`;
const SVG = (content, label, viewBox='0 0 240 360') =>
 `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" role="img" aria-label="${esc(label)}" preserveAspectRatio="xMidYMid meet" focusable="false">${content}</svg>`;

function rayStar(x,y,r,color=paleGold,points=8,stroke='none') {
 let d='';
 for(let i=0;i<points*2;i++){
   const a=i*Math.PI/points-Math.PI/2;
   const m=i%2?r*.32:r;
   d+=(i?'L':'M')+(x+m*Math.cos(a)).toFixed(2)+' '+(y+m*Math.sin(a)).toFixed(2);
 }
 return P(d+'Z',color,stroke,.6);
}
function diamond(x,y,r,fill=gold,stroke=bronze) {
 return P(`M${x} ${y-r}L${x+r*.64} ${y}L${x} ${y+r}L${x-r*.64} ${y}Z`,fill,stroke,.55);
}
function moon(x,y,r,fill=gold,stroke=bronze) {
 return P(`M${x+r*.33} ${y-r} A${r} ${r} 0 1 0 ${x+r*.33} ${y+r} A${r*.77} ${r*.92} 0 0 1 ${x+r*.33} ${y-r}Z`,fill,stroke,.9);
}
function sun(x,y,r,fill=paleGold,stroke=bronze) {
 return C(x,y,r,fill,stroke,1)
  +Array.from({length:16},(_,i)=>{
    const a=i*Math.PI/8;
    return diamond(x+Math.cos(a)*(r+8),y+Math.sin(a)*(r+8),2.7,i%2?gold:cream,stroke);
   }).join('');
}
function leaf(x,y,s=1,angle=0,fill=sage,stroke=forest) {
 return G(
  P('M0 0 C-13 -9 -18 -25 -7 -36 C8 -29 13 -13 0 0Z',fill,stroke,.8)
  +P('M0 -1 Q-5 -18 -7 -34','none',stroke,.65)
  +P('M-2 -10L-10 -17M-4 -16L0 -26M-5 -22L-12 -25','none',stroke,.45),
  `translate(${x} ${y}) rotate(${angle}) scale(${s})`);
}
function petal() {
 return P('M0 0C-9 -6 -7 -20 0 -24 C8 -20 10 -7 0 0Z',cream,bronze,.7)
  +P('M0 -3L0 -20','none',paleGold,.7);
}
function flower(x,y,r=1,color=rose){
 let a=Array.from({length:8},(_,i)=>
  G(P('M0 0 C-9 -7 -11 -18 -1 -21 C9 -17 12 -7 0 0Z',color,bronze,.65)
   +P('M0 -1 Q-3 -11 -1 -18','none',cream,.52),`rotate(${i*45})`)).join('');
 a+=C(0,0,6.5,paleGold,bronze,.7)+C(0,0,2.2,red,bronze,.4);
 a+=Array.from({length:8},(_,i)=>C(Math.cos(i*Math.PI/4)*4,Math.sin(i*Math.PI/4)*4,.7,red,'none')).join('');
 return G(a,`translate(${x} ${y}) scale(${r})`);
}
function lily(x,y,s=1,rotate=0){
 return G(
    P('M0 24Q-10 5 -2 -9','none',forest,1.8)
   +P('M0 -3Q-27 -5 -29 -30Q-7 -34 -3 -13Q-12 -39 3 -42Q19 -38 8 -13Q32 -32 32 -15Q25 7 6 4Z',cream,bronze,.95)
   +P('M-25 -26Q-12 -17 -2 -7M3 -39L2 -11M27 -15Q17 -7 7 -4','none',paleGold,1.25)
   +P('M-8 1Q1 11 13 0Q11 21 -1 23Q-9 16 -8 1Z',rose,bronze,.8)
   +P('M-2 -4L-8 -17M2 -3L2 -24M6 -3L13 -15','none',bronze,.8)
   +C(-8,-17,2.2,gold,bronze,.35)+C(2,-24,2.2,gold,bronze,.35)+C(13,-15,2.2,gold,bronze,.35),
   `translate(${x} ${y}) rotate(${rotate}) scale(${s})`);
}
/* Hand-written filigree corner, reused via orthogonal mirror transforms.
 * Three sweeps, eight stems, engraved line highlights, flower centre, leaf veins.
 */
function corner() {
 return G(
  P('M0 49C4 14 17 0 49 0Q23 10 22 26Q24 39 42 27Q49 19 31 13Q15 7 7 32L0 49Z',paleGold,bronze,1)
  +P('M5 51Q10 24 23 22Q38 20 31 32Q7 46 21 58Q32 57 40 44','none',bronze,1.25)
  +P('M5 51Q10 24 23 22Q38 20 31 32Q7 46 21 58Q32 57 40 44','none',cream,.38)
  +P('M8 10C26 17 13 46 4 62M10 8C24 27 40 5 59 5M14 11Q18 33 39 15Q55 1 65 11','none',forest,1)
  +P('M19 21Q19 0 40 8Q39 22 19 21Z',sage,forest,.65)
  +P('M4 37Q-5 21 7 13Q20 24 4 37Z',sage,forest,.65)
  +P('M16 34Q4 28 4 16M18 21L38 9','none',forest,.65)
  +leaf(34,43,.47,-58,sage)
  +leaf(47,12,.4,100,sage)
  +flower(35,36,.38,rose)
  +C(10,10,2.1,red,bronze,.5)
  +C(24,8,1.4,cream,bronze,.4)
  +C(8,24,1.4,cream,bronze,.4)
  ,'');
}
function fourCorners(x,y,w,h,scale=1){
 const a=corner();
 return G(a,`translate(${x} ${y}) scale(${scale})`)
  +G(a,`translate(${x+w} ${y}) scale(${-scale} ${scale})`)
  +G(a,`translate(${x+w} ${y+h}) scale(${-scale} ${-scale})`)
  +G(a,`translate(${x} ${y+h}) scale(${scale} ${-scale})`);
}
function filletDots(x1,y1,x2,y2,n,fill=gold){
 return Array.from({length:n},(_,i)=>C(x1+(x2-x1)*i/(n-1),y1+(y2-y1)*i/(n-1),.8,fill,'none')).join('');
}
function vine(){
 let a = P('M0 178C-5 137 35 114 10 88C-27 50 -10 29 11 0','none',forest,1.8);
 a+=P('M0 178C-5 137 35 114 10 88C-27 50 -10 29 11 0','none',paleGold,.4);
 a+=P('M13 118Q30 106 19 99Q5 91 8 114M3 77Q-26 77 -19 54Q-13 43 -9 57','none',bronze,.85);
 a+=P('M4 144Q-14 127 -4 118Q8 116 10 135M11 27Q35 27 29 8','none',forest,1);
 a+=leaf(3,168,.74,32,sage);
 a+=leaf(10,146,.57,125,sage);
 a+=leaf(20,129,.7,-132,forest);
 a+=leaf(10,102,.73,-62,sage);
 a+=leaf(-4,84,.55,112,sage);
 a+=leaf(-8,62,.49,-90,forest);
 a+=leaf(-3,44,.72,49,sage);
 a+=flower(15,122,.47,rose);
 a+=flower(-9,72,.42,cream);
 a+=lily(11,18,.55,12);
 return a;
}
const zodiacNames=['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'];
function zodiacGlyph(i){
 switch(i){
  case 0:return P('M0 7V-2Q-8 -11 -8 -2M0 -2Q8 -11 8 -2','none',ink,1.1);
  case 1:return C(0,2,5,'none',ink,1)+P('M-7 -7Q-2 -1 0 -3Q2 -1 7 -7','none',ink,1.15);
  case 2:return P('M-6 -8H6M-6 8H6M-3 -8V8M3 -8V8','none',ink,1.15);
  case 3:return C(-4,-3,2.6,'none',ink,1)+C(4,3,2.6,'none',ink,1)+P('M-6 -6Q2 -9 7 -3M6 6Q-2 9 -7 3','none',ink,1);
  case 4:return C(-5,1,2.7,'none',ink)+P('M-2 1Q-2 -11 4 -6Q9 -1 4 5Q3 8 7 8','none',ink,1);
  case 5:return P('M-8 7V-6Q-5 -10 -3 -5V7M-3 -5Q0 -10 2 -5V7M2 -5Q5 -10 7 -5Q9 0 2 7Q4 11 8 7','none',ink,1);
  case 6:return P('M-8 5H8M-8 2H-3Q-7 -6 0 -9Q7 -6 3 2H8','none',ink,1.1);
  case 7:return P('M-8 7V-6Q-5 -10 -3 -5V7M-3 -5Q0 -10 2 -5V7M2 -5Q5 -10 7 -5V4Q7 8 4 8L9 8L7 5','none',ink,1);
  case 8:return P('M-7 7L7 -7H1M7 -7V-1M-5 -1L1 5','none',ink,1.15);
  case 9:return P('M-8 5V-6L-2 -1L1 -6V4Q7 10 8 3Q5 -4 1 3','none',ink,1.1);
  case 10:return P('M-8 -4L-4 -8L0 -4L4 -8L8 -4M-8 4L-4 0L0 4L4 0L8 4','none',ink,1.1);
  default:return P('M-5 -8Q3 0 -5 8M5 -8Q-3 0 5 8M-8 0H8','none',ink,1.15);
 }
}
function halo(x,y,r,fill=vellum){
 let a=C(x,y,r,fill,bronze,1)
  +C(x,y,r-4,'none',gold,.7)
  +C(x,y,r-8,'none',bronze,1)
  +C(x,y,r-11,'none',paleGold,.55);
 for(let i=0;i<40;i++){
  const t=i*Math.PI/20, X=x+(r-5.6)*Math.cos(t),Y=y+(r-5.6)*Math.sin(t);
  a+=C(X,Y,.83,bronze,'none');
 }
 return a;
}
function zodiacDisk(){
 const x=120,y=180;
 let a=halo(x,y,75,cream)+C(x,y,63,forest,bronze,1.3)+C(x,y,59,'none',paleGold,.8)+C(x,y,43,vellum,paleGold,1.15);
 for(let i=0;i<12;i++){
  const angle=i*Math.PI/6-Math.PI/2;
  const bx=x+Math.cos(angle)*51, by=y+Math.sin(angle)*51;
  a+=G(C(0,0,9.1,paleGold,cream,.65)+C(0,0,7.5,cream,bronze,.45)+zodiacGlyph(i),`translate(${bx} ${by}) rotate(${i*30})`);
  const d=angle+Math.PI/12;
  a+=L(x+Math.cos(d)*44,y+Math.sin(d)*44,x+Math.cos(d)*61,y+Math.sin(d)*61,paleGold,.8);
 }
 a+=C(x,y,39,paleGold,bronze,.8)+C(x,y,35,cream,bronze,.7);
 a+=Array.from({length:24},(_,i)=>{
  const angle=i*Math.PI/12;
  return P(`M${x+17*Math.cos(angle)} ${y+17*Math.sin(angle)}L${x+32*Math.cos(angle+.04)} ${y+32*Math.sin(angle+.04)}L${x+28*Math.cos(angle+.13)} ${y+28*Math.sin(angle+.13)}Z`,i%2?gold:paleGold,bronze,.35);
 }).join('');
 a+=C(x,y,18,rose,bronze,1)+C(x,y,14,cream,bronze,.85);
 a+=rayStar(x,y,12,gold,6,bronze)+C(x,y,4,red,bronze,.7);
 return a;
}
function archOutline(){
 return P('M25 316V96Q25 37 120 28Q215 37 215 96V316Z',vellum,bronze,1.8)
  +P('M30 316V98Q30 43 120 34Q210 43 210 98V316Z','none',cream,1.4)
  +P('M35 316V101Q35 49 120 40Q205 49 205 101V316Z','none',bronze,.75)
  +P('M40 316V102Q40 55 120 46Q200 55 200 102V316Z','none',paleGold,1.3);
}
const diamondLattice=()=>{
 let a='';
 for(let i=0;i<22;i++)for(let j=0;j<12;j++){
  const x=21+j*18+(i%2?9:0),y=22+i*15;
  if(x<220&&y<338) a+=diamond(x,y,1.65,i%3?'#d5c5a6':paleGold,'none');
 }
 return a;
};
let cachedBack;
export function renderBack(){
 if(cachedBack)return cachedBack;
 /* Four actual nested engraved frame layers + separate rounded inner cartouche. */
 let a=R(0,0,240,360,paper,'none',9)
  +R(5,5,230,350,'none',bronze,8,1.8)
  +R(9,9,222,342,paleGold,bronze,6,1)
  +R(13,13,214,334,cream,forest,5,1.15)
  +R(17,17,206,326,vellum,bronze,4,1)
  +R(21,21,198,318,paper,gold,4,1.6)
  +diamondLattice();
 // Generated engraved texture (explicitly base-frame referenced) within
 // the original four-layer hand-written frame. Texture pixels are exactly 180° symmetric.
 a+='<image href="/assets/mucha/back-texture.webp" x="21" y="21" width="198" height="318" preserveAspectRatio="xMidYMid slice"/>';
 a+=R(21,21,198,318,'none',paleGold,2,1.7);
 // Previous large hand-written ornaments are scaled as complementary accents,
 // not arbitrary opaque overlays over the detailed texture.
 const finish=()=>fourCorners(23,23,194,314,.28)
  +filletDots(27,9,213,9,45,bronze)+filletDots(27,351,213,351,45,bronze)
  +filletDots(9,27,9,333,71,bronze)+filletDots(231,27,231,333,71,bronze);
 a+=finish();
 cachedBack=SVG(a,'万象塔罗 · 新艺术黄道牌背').replace(/></g,'>\n<');
 return cachedBack;
}
function originalHandDrawnBackFallback(){
 let a=R(0,0,240,360,paper,'none',9)+R(5,5,230,350,'none',bronze,8,1.8);

 a+=P('M120 33Q174 74 203 102L203 258Q173 287 120 327Q67 287 37 258L37 102Q66 74 120 33Z',cream,bronze,1.3);
 a+=P('M120 39Q171 76 197 105L197 255Q170 284 120 321Q70 284 43 255L43 105Q69 76 120 39Z','none',paleGold,1.8);
 a+=G(vine(), 'translate(28 189) scale(.88)');
 a+=G(vine(), 'translate(212 189) scale(-.88 .88)');
 a+=G(vine(), 'translate(212 171) rotate(180) scale(.88)');
 a+=G(vine(), 'translate(28 171) rotate(180) scale(-.88 .88)');
 a+=fourCorners(23,23,194,314,.84);
 const end=G(
    P('M16 62 Q54 36 72 18Q90 0 108 18Q126 36 164 62Q122 53 90 35Q58 53 16 62Z',paleGold,bronze,.8)
   +P('M20 60Q59 37 72 22Q90 5 108 22Q122 38 160 60','none',cream,.65)
   +P('M66 46Q49 33 54 23Q76 23 90 14Q104 23 126 23Q131 33 114 46Z',forest,bronze,.8)
   +flower(90,25,.48,rose)
   +moon(90,60,12,paleGold,bronze)
   +rayStar(90,60,5,red,4)
   +T(90,83,'V A N X I A N G',ink,6.5,1),
  'translate(30 9)');
 a+=end+G(end,'rotate(180 120 180)');
 a+=zodiacDisk();
 a+=filletDots(27,9,213,9,45,bronze)+filletDots(27,351,213,351,45,bronze);
 a+=filletDots(9,27,9,333,71,bronze)+filletDots(231,27,231,333,71,bronze);
 return SVG(a,'万象塔罗 · 新艺术黄道牌背（手写装饰备份）').replace(/></g,'>\n<');
}

/* Engraved illustration primitives. Faces and garment folds are intentionally
 * not the geometric stick figures of the earlier prototype. All compositions
 * below use only the cultural symbolic vocabulary of tarot, not copied posters. */
function clouds(x=25,y=120,fill=cream,stroke=bronze){
 return G(P('M0 10Q8 -5 19 1Q29 -17 42 -4Q57 -12 67 2Q78 -3 86 10Q100 11 102 21H0Z',fill,stroke,1)
  +P('M9 11Q19 6 25 11Q42 -3 50 8Q64 6 73 14M41 17Q63 10 82 16','none',stroke,.65),`translate(${x} ${y})`);
}
function mountainScene(color=sage){
 return P('M31 277L57 172L91 206L130 145L168 213L208 189L208 278Z',color,forest,.95)
  +P('M57 172L64 201L76 190L91 206M130 145L120 192L142 178L154 200M208 189L195 223','none',cream,1.6)
  +P('M31 276Q65 232 109 263Q150 220 208 250V277Z',forest,bronze,.85)
  +P('M32 269Q62 247 99 269T171 264Q188 252 208 259','none',paleGold,1);
}
function water(x,y,width=160){
 return G(Array.from({length:9},(_,i)=>{
  const w=width-i*3;const yy=i*4.4;
  return P(`M0 ${yy}Q${w*.20} ${yy-6} ${w*.40} ${yy}T${w*.78} ${yy}T${w} ${yy}`,'none',i%2?blue:forest,i%3?.8:1.3);
 }).join(''),`translate(${x} ${y})`);
}
function reeds(x,y,flip=1){
 let a=P('M0 35Q15 14 0 -28M0 35Q-10 2 -19 -7M0 35Q21 10 21 -12','none',forest,1.5);
 a+=leaf(3,14,.6,35,sage)+leaf(-6,18,.4,-45,forest)+leaf(0,-9,.45,58,sage);
 a+=lily(0,-28,.42,-20)+flower(21,-13,.31,cream);
 return G(a,`translate(${x} ${y}) scale(${flip} 1)`);
}
function wings(x,y,s=1){
 let a='';
 for(let i=0;i<8;i++){
   const shift=i*3.4;
   a+=P(`M0 12Q${-21-shift} ${-35+shift} ${-49+shift} ${-44+shift}Q${-53+shift} ${-14+shift} 0 20Z`,cream,bronze,.6);
 }
 return G(a+G(a,'scale(-1 1)'),`translate(${x} ${y}) scale(${s})`);
}
function head(hair=bronze,accent=rose,look=1){
 return G(
   P('M0 -45C-15 -47 -28 -30 -29 -16Q-31 5 -19 22L-11 33L17 27Q36 10 31 -16Q23 -43 0 -45Z',hair,ink,1.15)
  +P('M-12 -37Q-21 -24 -15 -10L-13 -2Q-12 8 2 14L6 25Q16 26 17 20L12 10Q15 7 17 0L20 -8L17 -12Q18 -24 8 -35Z',cream,ink,1)
  +P('M-11 -11Q-7 -14 -3 -11M-8 -9Q-5 -7 -2 -9M7 -11Q12 -14 15 -10M9 -7L12 -5M11 -5L10 -2L13 -1M2 5Q7 8 11 4','none',ink,.78)
  +P('M-8 -40C-34 -24 -24 22 -8 27Q-21 39 -15 57Q-6 69 -17 82M1 -41Q-18 -23 -11 -4Q0 16 -3 39Q-12 69 1 81M15 -40Q40 -19 24 4Q10 24 26 39Q42 60 16 80M22 -34Q38 -17 29 -2Q20 18 33 36Q44 54 26 63','none',ink,.9)
  +P('M-7 -38Q-28 -16 -16 10Q0 30 -15 55Q-24 71 -10 81M7 -39Q-3 -19 6 -5M19 -33Q27 -12 15 2M19 25Q36 51 19 67','none',gold,1.2)
  +P('M-20 -27Q-13 -39 8 -38Q20 -38 26 -26','none',paleGold,1.6)
  +flower(-20,-29,.44,accent)
  +leaf(-15,-33,.35,72,sage)
  +C(-13,8,2.3,gold,bronze,.7),
 `scale(${look} 1)`);
}
function gown(color=rose, style='standing'){
 const kneel=style==='kneel';
 const gownShape=kneel
  ?'M-13 21Q-13 13 12 19Q24 34 19 64Q23 81 49 93Q64 100 64 128Q42 137 10 126Q-21 120 -51 132Q-60 106 -39 92Q-20 79 -21 55Q-27 31 -13 21Z'
  :'M-13 21Q-14 10 11 19Q33 36 21 62Q10 92 40 134Q54 153 51 159Q3 148 -49 160Q-44 144 -31 131Q-14 89 -23 66Q-35 39 -13 21Z';
 let a=P(gownShape,color,ink,1.35);
 a+=P('M-15 23Q-4 37 14 22L18 35Q8 56 -2 58Q-16 43 -19 35Z',cream,bronze,.8);
 a+=P('M-21 34Q-40 47 -35 63Q-30 77 -46 91Q-39 103 -32 96Q-8 76 -22 56M19 33Q39 46 30 66Q27 83 47 89Q49 90 51 82Q34 69 42 53Q46 32 25 25','none',ink,1.35);
 a+=P('M-34 84Q-41 89 -47 95Q-51 100 -46 104Q-43 109 -38 103L-31 94M41 81Q48 82 55 79Q63 81 59 86Q56 90 47 91L40 90',cream,ink,.8);
 a+=P('M-24 42Q-14 43 -4 52T17 60M-23 47Q-12 51 -17 65','none',paleGold,.8)
  +P('M-19 63Q3 70 23 57L21 64Q3 77 -20 70Z',bronze,ink,.5);
 a+=P(kneel?'M-13 73Q7 86 -22 118M-7 73Q15 95 43 123M8 72Q9 92 28 102T57 126M-24 67Q-25 99 -43 127':'M-20 69Q-7 96 -33 151M-12 71Q1 102 -10 156M-2 73Q9 100 17 155M9 70Q5 104 40 152M-27 88Q-25 115 -45 155','none',ink,1.05);
 a+=P(kneel?'M-8 76Q2 88 -32 118M2 81Q20 111 55 129M-20 114Q5 110 23 123':'M-15 71Q-10 101 -26 128M-1 72Q8 110 2 153M16 72Q18 100 28 122M-42 155Q0 145 45 154','none',paleGold,1.6);
 // Lithographic garment seam and shaded fold lines, grouped around the drape rather than filled with a flat tone.
 a+=Array.from({length:7},(_,i)=>{let x=-18+i*5;return P(kneel?`M${x} 77Q${x-5} 98 ${x-20} 120`:`M${x} 77Q${x+5} 104 ${x+4} 143`,'none',i%2?bronze:paleGold,.42);}).join('');
 a+=Array.from({length:5},(_,i)=>flower(-30+i*14,kneel?121+Math.sin(i)*2:147+Math.sin(i)*3,.18,cream)).join('');
 return a;
}
function maiden(x,y,s=1,color=rose,hair=bronze,flip=1,style='standing'){
 return G(gown(color,style)+head(hair,color,1),`translate(${x} ${y}) scale(${s*flip} ${s})`);
}
function elder(x,y,s=1,color=forest){
 return G(
  P('M-10 -42Q-35 -37 -42 -9Q-43 28 -23 52L-57 158Q-1 150 50 158Q22 123 29 70Q43 30 32 -15Q19 -46 -10 -42Z',color,ink,1.5)
  +P('M-4 -35Q-24 -34 -26 -10Q-13 -2 -9 17Q-4 29 6 26Q17 24 20 9L19 -5Q17 -27 -4 -35Z',cream,ink,1.1)
  +P('M-20 4Q-13 20 -12 17Q-6 42 8 38Q21 30 20 9Q10 25 2 21Z',vellum,ink,.8)
  +P('M-15 -5L-6 -5M-10 -3L-7 -2M5 -6L14 -5M8 -3L10 -2M2 0L-1 9L4 10M-4 17L7 19','none',ink,.9)
  +P('M-29 20Q-6 35 -26 61Q-43 95 -49 149M-13 35Q-20 83 -12 155M10 36Q31 74 10 150M25 39Q21 92 43 148','none',gold,1.6)
  +P('M-26 72Q-5 78 27 67L29 76Q-3 89 -28 81Z',bronze,ink,.6)
  +P('M-23 40Q-34 60 -49 71Q-52 80 -45 83Q-34 78 -25 68M18 45Q26 67 41 77Q49 73 50 68Q37 53 31 43',cream,ink,1.15)
  +P('M-32 -14Q-30 -35 -5 -39Q17 -44 31 -18','none',paleGold,1.4),
 `translate(${x} ${y}) scale(${s})`);
}
function jug(x,y,s=1,flip=1){
 return G(P('M-9 -31H8L7 -23Q8 -17 16 -13Q30 3 14 21Q-1 30 -16 20Q-27 3 -13 -11Q-6 -19 -9 -31Z',blue,ink,1)
  +P('M10 -20Q36 -30 36 -6Q35 11 18 7','none',bronze,2)
  +P('M-14 -12Q0 -4 16 -12M-16 15Q0 20 14 14','none',gold,1.1)
  +flower(1,4,.3,cream),`translate(${x} ${y}) scale(${s*flip} ${s})`);
}
function lantern(x,y,s=1){
 return G(
  P('M0 -37L-16 -24H16Z',paleGold,ink,1)
  +P('M-19 -24L-14 26H14L19 -24Z',gold,bronze,1)
  +P('M-13 -19L-9 20H9L13 -19Z',cream,bronze,.75)
  +rayStar(0,0,11,rose,6,bronze)
  +P('M-19 26H19L10 32H-10Z',bronze,ink,.8)
  +E(0,-38,5,8,'none',ink,1.2)
  +L(0,-24,0,26,bronze,.6),`translate(${x} ${y}) scale(${s})`);
}
function crown(x,y,s=1){
 return G(P('M-25 8L-28 -14L-12 -4L0 -22L12 -4L28 -14L25 8Z',gold,bronze,1.1)
  +R(-25,8,50,7,rose,bronze,1)+C(0,2,3,cream,bronze,.55)
  +Array.from({length:5},(_,i)=>C(-20+i*10,11,1.6,cream,bronze,.3)).join(''),`translate(${x} ${y}) scale(${s})`);
}
function tower(x,y,s=1,color=blue){
 return G(R(-22,-35,44,95,color,ink,2)
  +P('M-28 -35V-53H-17V-43H-6V-53H6V-43H17V-53H28V-35Z',color,ink,.85)
  +P('M-12 7V-12Q0 -25 12 -12V7Z',vellum,ink,1)
  +P('M-7 60V37Q0 28 7 37V60Z',dark,ink,1)
  +Array.from({length:5},(_,i)=>L(-20,-27+i*15,20,-27+i*15,bronze,.55)).join(''),`translate(${x} ${y}) scale(${s})`);
}
function throne(x,y,s=1,color=sage){
 return G(P('M-42 105V-35Q-42 -65 0 -73Q42 -65 42 -35V105Z',color,bronze,1.6)
  +R(-35,-20,70,119,'none',gold,4)
  +P('M-35 -20Q0 -64 35 -20','none',gold,2)
  +R(-55,70,110,18,vellum,bronze,4)
  +R(-49,88,7,28,bronze,ink,1)
  +R(42,88,7,28,bronze,ink,1),`translate(${x} ${y}) scale(${s})`);
}
function roseMedal(x,y,s=1){
 return G(C(0,0,27,cream,bronze,1)+C(0,0,24,'none',gold,.8)+flower(0,0,.88,rose),`translate(${x} ${y}) scale(${s})`);
}
function scales(x,y,s=1){
 return G(L(0,-39,0,40,ink,2)+P('M-33 -21H33','none',bronze,2)+C(0,-25,4,gold,bronze)
  +P('M-33 -21L-48 9H-18Z M33 -21L18 9H48Z','none',bronze,1.1)
  +P('M-50 9Q-33 29 -16 9Z M16 9Q33 29 50 9Z',gold,bronze,1)
  +P('M-15 40H15L18 46H-18Z',gold,bronze,1),`translate(${x} ${y}) scale(${s})`);
}
function cup(x,y,s=1,color=blue){
 return G(
  P('M-17 -23H17Q19 -2 3 8V25H15L18 31H-18L-15 25H-3V8Q-19 -2 -17 -23Z',color,ink,1.25)
  +E(0,-23,17,3,cream,bronze,1)
  +P('M-13 -18Q0 -10 13 -18M-10 -4Q0 2 10 -4M-2 25H3','none',gold,1.2)
  +flower(0,-9,.23,cream),`translate(${x} ${y}) scale(${s})`);
}
function cupOverflow(x,y,s=1){
 return G(cup(0,0,1,gold)+P('M-13 -22Q-16 -5 -30 6M0 -23Q-2 -9 -5 10M12 -23Q18 -8 25 7','none',blue,1.4)
  +rayStar(0,-32,8,paleGold,6,bronze),`translate(${x} ${y}) scale(${s})`);
}
function wand(x,y,s=1){
 return G(P('M-3 42L-4 -40Q0 -48 4 -40L4 42Z',bronze,ink,1)
  +P('M0 -32L-1 35','none',paleGold,.65)
  +leaf(-1,-22,.51,-60,forest)+leaf(2,-10,.6,115,sage)
  +leaf(1,7,.44,-68,forest)+C(0,-39,2.1,rose,ink,.6),`translate(${x} ${y}) scale(${s})`);
}
function sword(x,y,s=1){
 return G(P('M0 -45L9 15L0 24L-9 15Z','#d4e0d6',ink,1)
  +P('M0 -41V19','none',dusk,.9)
  +P('M-19 15Q0 21 19 15L20 18Q0 26 -20 18Z',gold,bronze,1.05)
  +R(-4,21,8,19,rose,ink,3)+C(0,43,5,gold,bronze,.7)
  +Array.from({length:4},(_,i)=>L(-3,25+i*3,3,25+i*3,cream,.55)).join(''),`translate(${x} ${y}) scale(${s})`);
}
function coin(x,y,s=1){
 return G(C(0,0,23,gold,bronze,1.4)+C(0,0,20,'none',cream,1)
  +C(0,0,16,vellum,bronze,.75)
  +P('M0 -13L8 11L-13 -4H13L-8 11Z','none',forest,1.5)
  +Array.from({length:16},(_,i)=>C(Math.cos(i*Math.PI/8)*18,Math.sin(i*Math.PI/8)*18,.6,bronze,'none')).join(''),`translate(${x} ${y}) scale(${s})`);
}
function heart(x,y,s=1,fill=rose){
 return G(P('M0 25C-55 -18 -17 -33 0 -12C17 -33 55 -18 0 25Z',fill,bronze,1.1)
  +P('M-25 -13Q-12 -22 -2 -8','none',cream,1.3),`translate(${x} ${y}) scale(${s})`);
}
function horse(x,y,s=1,fill=vellum){
 return G(P('M-44 3Q-51 -24 -25 -28Q-11 -34 2 -19L13 -14Q14 -39 32 -52L39 -41L49 -33L45 -22Q34 -18 25 -20L20 9L32 36L26 43L10 14L-6 16L-13 42H-21L-19 12Q-36 14 -44 3Z',fill,ink,1.4)
  +P('M24 -25Q17 -28 19 -39Q27 -48 32 -52M-44 -5Q-62 -12 -58 -32','none',bronze,2)
  +P('M-33 -12Q-5 -5 14 -18M-21 7Q-6 11 10 3','none',bronze,.9)
  +C(42,-30,2,ink,'none'),`translate(${x} ${y}) scale(${s})`);
}
function scroll(x,y,s=1){
 return G(P('M-18 -25Q-25 -17 -15 -10V22Q-10 29 15 22Q23 20 18 12V-20Q14 -27 -18 -25Z',cream,ink,1)
  +P('M-15 -10Q-5 -9 -6 -19Q-7 -27 -18 -25M18 12Q7 8 6 17Q5 23 15 22','none',bronze,.9)
  +Array.from({length:4},(_,i)=>L(-7,-2+i*5,12,-2+i*5,bronze,.55)).join(''),`translate(${x} ${y}) scale(${s})`);
}
function wheel(x,y,s=1){
 let a=halo(0,0,57,cream)+C(0,0,44,forest,bronze,1)+C(0,0,33,gold,bronze,1)+C(0,0,13,rose,bronze,1.1);
 for(let i=0;i<8;i++){
  const ang=i*Math.PI/4;
  a+=L(Math.cos(ang)*14,Math.sin(ang)*14,Math.cos(ang)*46,Math.sin(ang)*46,cream,1.5);
  a+=diamond(Math.cos(ang)*38,Math.sin(ang)*38,4.5,cream,bronze);
 }
 return G(a+flower(0,0,.46,cream),`translate(${x} ${y}) scale(${s})`);
}
function faceField(accent=rose){
 let a=R(0,0,240,360,paper,'none',8)
  +R(5,5,230,350,'none',bronze,6,1.5)
  +R(9,9,222,342,gold,bronze,5,.8)
  +R(13,13,214,334,paper,bronze,5,1.2)
  +R(17,17,206,326,vellum,forest,4,.75);
 a+=archOutline();
 a+=P('M30 277V106Q30 61 120 46Q210 61 210 106V277Z',cream,gold,.75);
 a+=C(120,126,74,'#efe4cc',bronze,.8);
 a+=halo(120,126,66,cream);
 a+=P('M31 276Q72 262 120 275T210 276','none',gold,.65);
 // Corner foliage, looped stems and finer gold accents create frame depth without an opaque wallpaper.
 a+=P('M34 248Q52 236 52 209T47 171M206 248Q188 236 188 209T193 171','none',bronze,.8)+leaf(50,218,.4,-22,sage)+leaf(190,218,.4,22,sage)+flower(48,239,.25,accent)+flower(192,239,.25,accent);

 a+=G(vine(),'translate(33 160) scale(.58)');
 a+=G(vine(),'translate(207 160) scale(-.58 .58)');
 a+=fourCorners(22,22,196,316,.48);
 a+=flower(120,26,.55,accent);
 return a;
}
const majorNames=['愚人','魔术师','女祭司','皇后','皇帝','教皇','恋人','战车','力量','隐者','命运之轮','正义','倒吊人','死神','节制','恶魔','高塔','星星','月亮','太阳','审判','世界'];
const majorEN=['THE FOOL','THE MAGICIAN','THE HIGH PRIESTESS','THE EMPRESS','THE EMPEROR','THE HIEROPHANT','THE LOVERS','THE CHARIOT','STRENGTH','THE HERMIT','WHEEL OF FORTUNE','JUSTICE','THE HANGED MAN','DEATH','TEMPERANCE','THE DEVIL','THE TOWER','THE STAR','THE MOON','THE SUN','JUDGEMENT','THE WORLD'];
const romans=['0','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI'];

function majorIllustration(n){
 switch(n){
 case 0: return mountainScene()+sun(172,74,16)+maiden(112,149,.73,sage,gold)+wand(155,160,.75)+roseMedal(151,113,.48)+P('M31 277L74 231L114 247L121 277Z',bronze,ink,1)+reeds(38,246);
 case 1: return sun(120,87,20)+maiden(120,145,.72,rose,bronze)+P('M78 104Q113 78 148 104Q113 132 78 104Z','none',gold,2)+R(45,245,150,22,forest,ink,4)+wand(60,225,.42)+cup(99,229,.57)+sword(139,225,.42)+coin(179,228,.66);
 case 2: return P('M43 279V92H70V279Z',dusk,ink,1)+P('M170 279V92H197V279Z',gold,ink,1)+L(49,112,65,112,cream,1)+L(175,112,191,112,cream,1)+moon(120,81,23,blue,bronze)+maiden(120,145,.78,plum,forest)+scroll(120,239,.7)+rayStar(120,72,5,red,4);
 case 3: return mountainScene('#a9ab7d')+sun(120,79,17)+throne(122,164,.92,vellum)+maiden(120,147,.74,rose,bronze)+crown(120,108,.65)+reeds(45,240)+reeds(195,240,-1)+roseMedal(173,217,.65);
 case 4: return mountainScene(dusk)+throne(120,160,.99,sage)+elder(120,139,.74,red)+crown(120,99,.77)+wand(176,215,.75)+coin(65,224,.57);
 case 5: return P('M42 250V112Q42 72 120 58Q198 72 198 112V250Z',dusk,bronze,1)+P('M49 250V114Q49 83 120 69Q191 83 191 114V250Z','none',paleGold,1.5)+elder(120,141,.73,plum)+crown(120,98,.62)+P('M145 158L179 158L179 169L170 169L170 178L161 178L161 190L145 190Z',gold,bronze,1)+P('M89 158L55 158L55 169L64 169L64 178L73 178L73 190L89 190Z',gold,bronze,1);
 case 6: return sun(120,79,19)+wings(120,115,.8)+maiden(82,148,.70,rose,bronze,1)+maiden(159,149,.70,sage,forest,-1)+heart(120,214,.65,gold)+reeds(39,246)+reeds(201,246,-1);
 case 7: return mountainScene(dusk)+sun(120,73,16)+elder(120,122,.51,dusk)+P('M58 184H182L172 252H68Z',rose,bronze,1.7)+R(63,197,114,20,gold,ink,3)+wheel(83,252,.32)+wheel(158,252,.32)+horse(59,224,.5,vellum)+G(horse(59,224,.5,forest),'translate(240 0) scale(-1 1)');
 case 8: return sun(120,75,19)+maiden(122,143,.73,sage,bronze)+G(P('M-32 27Q-42 -3 -15 -19Q2 -36 21 -20Q43 -11 37 18Q24 38 0 35Z',gold,bronze,1.3)+P('M-14 -8Q-28 -17 -23 -30Q-10 -33 -4 -17M14 -8Q28 -17 23 -30Q10 -33 4 -17','none',red,1.6)+C(0,5,19,vellum,ink,1)+C(-7,0,2,ink,'none')+C(7,0,2,ink,'none')+P('M-6 13Q0 18 6 13M0 7L-3 10H3Z','none',ink,1), 'translate(120 224)')+flower(120,98,.28,rose);
 case 9: return mountainScene(dusk)+moon(166,76,19,dusk,bronze)+elder(124,137,.80,forest)+wand(172,234,1)+lantern(61,159,.75)+L(79,164,93,180,ink,1.3);
 case 10: return clouds(35,71)+clouds(107,230)+wheel(120,177,1.1)+rayStar(51,77,7,gold,6)+rayStar(190,77,7,gold,6)+rayStar(51,257,7,gold,6)+rayStar(190,257,7,gold,6);
 case 11: return throne(120,167,.93,sage)+maiden(120,149,.73,red,bronze)+sword(172,199,.90)+scales(63,202,.66)+crown(120,109,.62);
 case 12: return P('M46 277V79Q77 59 194 79V277M49 86Q81 117 109 89','none',forest,6)+P('M120 83V108L126 119','none',red,2.5)+halo(120,223,35,cream)+G(maiden(120,168,.64,plum,bronze),'rotate(180 120 174)')+reeds(42,249);
 case 13: return mountainScene(sage)+sun(174,110,24)+horse(112,224,.9,vellum)+elder(111,158,.51,ink)+L(148,108,148,256,ink,2.2)+P('M149 107L75 99L73 151L149 163Z',dark,ink,1)+roseMedal(110,131,.52);
 case 14: return mountainScene(blue)+wings(120,146,.8)+maiden(120,145,.75,plum,bronze)+cup(62,227,.70)+cup(176,185,.70)+P('M162 177Q111 193 75 219M160 181Q108 203 78 222','none',dusk,2)+water(41,260,156);
 case 15: return moon(120,87,27,dark,bronze)+P('M87 149Q74 115 90 85Q99 109 111 118Q120 102 129 118Q142 107 151 85Q171 117 153 149Z',forest,ink,1.2)+elder(120,141,.65,plum)+P('M68 238Q80 207 100 231T140 231T174 239','none',bronze,3)+Array.from({length:7},(_,i)=>E(82+i*13,240-i%2*6,7,3.6,'none',ink,1.5)).join('');
 case 16: return mountainScene(dusk)+tower(120,196,1.25,rose)+P('M182 55L133 112L150 112L118 169L181 113H161L190 68Z',paleGold,bronze,.8)+G(crown(0,0,.65),'translate(86 91) rotate(-28)')+Array.from({length:6},(_,i)=>rayStar(50+i*29,165+Math.sin(i)*42,5,gold,4)).join('');
 case 17: return moon(183,81,15,blue,bronze)+halo(120,103,37,cream)+rayStar(120,103,29,paleGold,8,bronze)+rayStar(120,103,12,rose,8)+Array.from({length:7},(_,i)=>rayStar(49+(i*33)%144,79+(i*19)%73,4.8,gold,5,bronze)).join('')+P('M31 276Q91 221 208 249V279Z',sage,bronze,1)+maiden(126,162,.75,blue,gold,1,'kneel')+G(jug(0,0,.64),'translate(64 229) rotate(-30)')+G(jug(0,0,.50),'translate(183 233) rotate(40)')+water(42,267,158)+P('M58 233Q41 251 55 267M66 237Q54 257 68 269M185 233Q197 247 184 262','none',dusk,1.7);
 case 18: return mountainScene(dusk)+moon(120,102,39,gold,bronze)+moon(134,97,26,cream,gold)+tower(54,212,.72,blue)+tower(185,212,.72,blue)+P('M110 277Q61 238 121 203Q151 186 128 162Q152 185 135 207Q98 232 134 277Z',cream,bronze,1.1)+rayStar(53,79,6,gold,5)+rayStar(189,83,6,gold,5);
 case 19: return sun(120,119,47,gold,bronze)+C(120,119,35,cream,bronze,.85)+P('M100 114Q106 109 112 114M128 114Q134 109 140 114M120 116L117 124L122 124M109 134Q120 143 131 134','none',ink,1.15)+horse(120,237,.85,vellum)+maiden(122,210,.35,rose,gold)+Array.from({length:6},(_,i)=>flower(45+i*30,264+Math.sin(i)*4,.54,gold)).join('');
 case 20: return clouds(33,69)+clouds(111,82)+wings(120,121,.85)+maiden(120,133,.50,plum,gold)+P('M105 157L173 122L176 139L113 161L107 173L96 165Z',gold,ink,1.2)+elder(57,237,.29,sage)+elder(120,237,.30,blue)+elder(183,237,.29,rose)+rayStar(120,76,11,gold,6);
 case 21: return E(120,177,66,99,'none',forest,5)+E(120,177,59,92,'none',paleGold,1)+Array.from({length:20},(_,i)=>{const a=i*Math.PI/10;return leaf(120+65*Math.cos(a),177+96*Math.sin(a),.43,i*18+60,sage);}).join('')+maiden(120,157,.76,rose,bronze)+rayStar(43,83,10,gold,6)+rayStar(197,83,10,gold,6)+rayStar(43,270,10,gold,6)+rayStar(197,270,10,gold,6)+flower(120,79,.5,cream);
 default:return wheel(120,178,1);
 }
}
const rankText=['','王牌','二','三','四','五','六','七','八','九','十','侍从','骑士','王后','国王'];
const rankEN=['','ACE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE','TEN','PAGE','KNIGHT','QUEEN','KING'];
const suitData={
 WANDS:{cn:'权杖',eng:'WANDS',color:rose,draw:wand,accent:'火 · 创造'},
 CUPS:{cn:'圣杯',eng:'CUPS',color:blue,draw:cup,accent:'水 · 情感'},
 SWORDS:{cn:'宝剑',eng:'SWORDS',color:dusk,draw:sword,accent:'风 · 思考'},
 PENTACLES:{cn:'星币',eng:'PENTACLES',color:sage,draw:coin,accent:'土 · 现实'}
};
function identify(card){
 const id=String(card?.id??card?.cardId??card?.card_id??'').toUpperCase();
 const name=String(card?.name??card?.label??'');
 const suit=Object.keys(suitData).find(k=>id.startsWith(k)||String(card?.suit??'').toUpperCase()===k||name.startsWith(suitData[k].cn));
 if(suit){
  const suffix=id.split('_').at(-1);
  const raw=String(card?.rank??suffix).toUpperCase();
  const rankMap={ACE:1,PAGE:11,KNIGHT:12,QUEEN:13,KING:14};
  const rank=Math.max(1,Math.min(14,rankMap[raw]||Number(raw)||rankText.findIndex((s,i)=>i&&name.endsWith(s))||1));
  return {suit:suitData[suit],rank,name:name||suitData[suit].cn+rankText[rank],en:rankEN[rank]+' OF '+suitData[suit].eng,ordinal:rank>10?rankEN[rank]:rank===1?'I':romans[rank]};
 }
 let n=Number(id.match(/(?:MAJOR|ARCANA)[_-](\d+)/)?.[1]??-1);
 if(n<0)n=majorNames.findIndex(x=>name===x);
 if(n<0)n=majorEN.findIndex(x=>String(name).toUpperCase()===x||x.replace('THE ','')===String(name).toUpperCase());
 if(n<0&&name==='隐士')n=9;
 if(n<0&&name==='愚者')n=0;
 if(n<0)n=17;
 return {n,name:name||majorNames[n],en:majorEN[n],ordinal:romans[n]};
}
function pipPattern(draw,n,c){
 let a=E(120,182,70,99,'none',bronze,1)
  +E(120,182,66,95,'none',gold,.65)
  +P('M120 83Q160 91 182 120M120 281Q80 273 58 246','none',gold,1.1);
 const rows= n<=3? n:Math.ceil(n/2);
 const two=n>=4;
 let positions=[];
 if(n===1)positions=[[120,180]];
 else if(n===2)positions=[[88,179],[152,179]];
 else if(n===3)positions=[[120,121],[82,218],[158,218]];
 else for(let j=0;j<rows;j++){
  const y=105+j*155/Math.max(1,rows-1);
  if(j*2+1===n)positions.push([120,y]);
  else positions.push([87,y],[153,y]);
 }
 const scale=n<2?1.6:n<=3?.86:n<=6?.59:n<=8?.47:.39;
 positions=positions.slice(0,n);
 a+=positions.map(([x,y],i)=>G(draw(x,y,scale), n>6?`rotate(${(i%2?1:-1)*(n%3)*7} ${x} ${y})`:'')).join('');
 if(two&&n%2===0)a+=flower(120,182,.40,c);
 return a;
}
function minorIllustration(meta){
 const {suit,rank}=meta;
 const draw=suit.draw,c=suit.color;
 if(rank===1){
  return halo(120,150,61,cream)
    +rayStar(120,92,12,gold,8,bronze)
    +draw(120,179,1.85)
    +reeds(52,245)+reeds(188,245,-1)
    +P('M47 250Q80 234 120 253Q161 234 193 250','none',bronze,1.1);
 }
 if(rank<=10){
  // Pip cards have precisely n suit objects. A decorative action cue reinforces their number.
  let a=pipPattern(draw,rank,c);
  if(suit.eng==='CUPS')a+=water(44,275,151);
  if(suit.eng==='WANDS')a+=reeds(42,247)+reeds(198,247,-1);
  if(suit.eng==='SWORDS'&&rank===3)a+=heart(120,177,.44,rose);
  if(suit.eng==='PENTACLES'&&rank===2)a+=P('M72 177Q75 137 120 177Q165 217 168 177Q165 137 120 177Q75 217 72 177','none',forest,1.8);
  return a;
 }
 if(rank===11)return mountainScene(sage)+maiden(120,147,.73,c,gold)+draw(171,210,.78)+rayStar(120,90,13,gold,6,bronze);
 if(rank===12)return mountainScene(dusk)+horse(120,233,.98,vellum)+elder(115,146,.48,c)+draw(167,188,.65)+P('M45 267Q99 252 191 268','none',bronze,1.1);
 if(rank===13)return throne(120,162,.88,sage)+maiden(120,147,.73,c,bronze)+crown(120,106,.6)+draw(65,222,.66)+flower(180,244,.46,gold);
 return throne(120,161,.96,dusk)+elder(121,141,.74,c)+crown(120,102,.72)+draw(176,215,.72)+roseMedal(61,244,.52);
}
function titleBlock(meta){
 return P('M25 294Q42 286 60 294H180Q198 286 215 294V334Q196 344 180 334H60Q42 344 25 334Z',paper,bronze,1.2)
  +P('M29 298H211V330H29Z','none',gold,.8)
  +T(120,303,meta.ordinal,bronze,8.5,1.4)
  +T(120,318,meta.name,ink,meta.name.length>7?11:15,.75,'Noto Serif CJK SC, Songti SC, serif')
  +T(120,329,meta.en,ink,meta.en.length>20?6:8,.6)
  +diamond(42,314,3.9,paleGold,bronze)
  +diamond(198,314,3.9,paleGold,bronze);
}
// High-detail art plates are same-origin WebP assets. The board, frame, ornament,
// card name and suit symbols remain original hand-written SVG; no embedded external artwork.
const illustrationBase='/assets/mucha/';
const majorArtPlates=new Set(Array.from({length:22},(_,i)=>i));
const minorArtPlates=new Set(['WANDS','CUPS','SWORDS','PENTACLES']);
const reviewedMinorArt=new Set(['cups-01', 'cups-02', 'cups-03', 'cups-04', 'cups-05', 'cups-06', 'cups-07', 'cups-08', 'cups-09', 'cups-10', 'cups-11', 'cups-12', 'cups-13', 'cups-14', 'pentacles-01', 'pentacles-02', 'pentacles-03', 'pentacles-04', 'pentacles-05', 'pentacles-06', 'pentacles-07', 'pentacles-08', 'pentacles-09', 'pentacles-10', 'pentacles-11', 'pentacles-12', 'pentacles-13', 'pentacles-14', 'swords-01', 'swords-02', 'swords-03', 'swords-04', 'swords-05', 'swords-06', 'swords-07', 'swords-08', 'swords-09', 'swords-10', 'swords-11', 'swords-12', 'swords-13', 'swords-14', 'wands-01', 'wands-02', 'wands-03', 'wands-04', 'wands-05', 'wands-06', 'wands-07', 'wands-08', 'wands-09', 'wands-10', 'wands-11', 'wands-12', 'wands-13', 'wands-14']);
// Each minor has a separate commissioned scene (grid-cropped, never shared).
// Suit/count indexing is deterministic engraving, distinct from the scene's props.
function minorIndex(meta){
 const n=meta.rank>10?1:meta.rank;
 const span= n===1?0:Math.min(137,(n-1)*16);
 const scale=n===1?.30:n<4?.26:n<=6?.23:.18;
 const bar=P('M44 264Q55 260 69 264H171Q185 260 196 264L192 283H48Z',vellum,bronze,.8)
   +P('M50 266H190M51 280H189','none',gold,.5);
 return bar+Array.from({length:n},(_,i)=>{const x=n===1?120:120-span/2+span*i/(n-1);return meta.suit.draw(x,273,scale);}).join('');
}
const cardCache=new Map();
function artPlate(file,x=26,y=35,w=188,h=252){
 // The ornate arch supplies the final crop. The symbolic upper figure and whole halo
 // remain in frame for the taller pre-reference sheets; central symbolic compositions use centred crops.
 const topAligned=/major-(?:00|01|02|03|04|05|06|07|08|09|11|13|14|17)\.webp$/.test(file);
 const fit=topAligned?'xMidYMin slice':'xMidYMid slice';
 return `<image href="${illustrationBase}${file}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${fit}"/>`;
}
function artPlateFrame(meta){
 let a=R(0,0,240,360,paper,'none',8)
  +R(5,5,230,350,'none',bronze,6,1.5)
  +R(9,9,222,342,gold,bronze,5,.8)
  +R(13,13,214,334,paper,bronze,5,1.2)
  +R(17,17,206,326,vellum,forest,4,.75);
 return a;
}
function photoCard(meta){
 let a=artPlateFrame(meta);
 if(meta.suit){
   const k=meta.suit.eng.toLowerCase();
   if(minorArtPlates.has(meta.suit.eng)){
     const id=k+'-'+String(meta.rank).padStart(2,'0');
     if(reviewedMinorArt.has(id)){
       a+=artPlate('minor-'+id+'.webp',29,31,182,259);
       a+=minorIndex(meta);
     }else if(meta.rank>10){
       a+=artPlate('court-'+meta.rank+'.webp',29,31,182,270);
       a+='<image href="/assets/mucha/seal-'+k+'.png" x="100" y="238" width="40" height="40" preserveAspectRatio="xMidYMid meet"/>';
     }else{
       a+=artPlate('pip-'+k+'.webp',29,31,182,270);
       a+=E(120,180,64,99,'#f4efe669',bronze,.65)+E(120,180,60,95,'none',gold,.65);
       a+=pipPattern((x,y,scale)=>{const w=meta.rank===1?78:Math.max(24,scale*70);return '<image href="/assets/mucha/seal-'+k+'.png" x="'+(x-w/2)+'" y="'+(y-w/2)+'" width="'+w+'" height="'+w+'" preserveAspectRatio="xMidYMid meet"/>';},meta.rank,meta.suit.color);
     }
   }else return null;

 }else{
   if(!majorArtPlates.has(meta.n))return null;
   a+=artPlate('major-'+String(meta.n).padStart(2,'0')+'.webp',29,31,182,270);
 }
 // Transparent picture window derives from the reviewed base frame. Keep a distinct
 // hand-written outer metallic edge and the hand-written typography/cartouche.
 a+='<image href="/assets/mucha/frame-overlay.webp" x="0" y="0" width="240" height="360" preserveAspectRatio="none"/>'
   +R(4,4,232,352,'none',bronze,7,1.15)
   +R(8,8,224,344,'none',gold,6,.65)
   +R(12,12,216,336,'none',cream,4,.55);
 return a;
}
export function renderFront(card={}){
 const meta=identify(card);
 const key=meta.en+'|'+meta.name;
 if(cardCache.has(key))return cardCache.get(key);
 const illuminated=photoCard(meta);
 const field=illuminated?'':faceField(meta.suit?.color??rose);
 const emblem=illuminated?'':meta.suit?minorIllustration(meta):majorIllustration(meta.n);
 const accents=P('M29 282H211M33 285H207','none',bronze,.85)+G(corner(),'translate(23 287) scale(.26)')+G(corner(),'translate(217 287) scale(-.26 .26)');
 const plaque=illuminated
  ?T(120,309.5,meta.ordinal,ink,7,1.35)+T(120,322,meta.name,ink,meta.name.length>7?10.5:13.5,.6,'Noto Serif CJK SC, Songti SC, serif')+T(120,332,meta.en,ink,meta.en.length>20?5.6:6.9,.45)
  :titleBlock(meta);
 const result=SVG((illuminated??(field+emblem+accents))+plaque,meta.name+' · '+meta.en);
 if(cardCache.size>180)cardCache.clear();
 cardCache.set(key,result);
 return result;
}

/* The home poster is composed separately: tall arch, giant halo, a richly
 * engraved maiden, ascending lilies and the upright printed card at the base. */
export function renderHero(){
 // Image intrinsic size is stable and the source is local.
 return '<img class="mucha-hero-illustration" src="/assets/mucha/hero.webp" width="1536" height="1024" alt="金色光轮与植物纹样围绕一位身着青绿色绣花长袍的星之女子，她托举一束星光" decoding="async" fetchpriority="high">';
}
