// Original monochrome miniatures, with hand-drawn paths (no museum image reproduction).
// Renderers preserve the backend's immutable card ID; orientation is handled by product CSS.
const paper='#f5efdf';
const ink='#151511';
const white='#fffdf4';
let serial=0;
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const romans=['N','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI'];
function idOf(){return 'wc'+(++serial);}
const path=(d,f='none',s=ink,w=1,extra='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const circle=(x,y,r,f='none',s=ink,w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const rect=(x,y,w,h,f='none',s=ink,b=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${b}"/>`;
const line=(x,y,x2,y2,w=.8,s=ink)=>path(`M${x} ${y}L${x2} ${y2}`,'none',s,w);
const ell=(x,y,rx,ry,f,s=ink,w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
function star(x,y,r,n=8,inner=.35){
 return Array.from({length:n*2},(_,i)=>{
 const a=i*Math.PI/n-Math.PI/2;
 const l=r*(i%2?inner:1);
 return `${(x+l*Math.cos(a)).toFixed(2)} ${(y+l*Math.sin(a)).toFixed(2)}`;
 }).join(' ');
}
const polygon=(pts,f=ink,s=ink,w=1)=>`<polygon points="${pts}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round"/>`;
const text=(x,y,t,size=8,s=ink,spacing=.8)=>`<text x="${x}" y="${y}" font-family="Spectral, Georgia, 'Noto Serif SC', serif" font-size="${size}" text-anchor="middle" fill="${s}" letter-spacing="${spacing}" font-weight="bold">${escape(t)}</text>`;
const group=(t,b)=>`<g transform="${t}">${b}</g>`;
function textures(id){
 return `<defs>
  <pattern id="${id}diag" patternUnits="userSpaceOnUse" width="4.6" height="4.6" patternTransform="rotate(31)">
    <path d="M.12 -.25Q.43 1.8 0 4.8" fill="none" stroke="${ink}" stroke-width=".82"/>
    <path d="M1.8 .2Q2 2.1 1.75 4.4" fill="none" stroke="${ink}" stroke-width=".28"/>
  </pattern>
  <pattern id="${id}cross" patternUnits="userSpaceOnUse" width="4" height="4">
    <path d="M-1 -1L5 5M-1 3L1 5M3 -1L5 1" stroke="${ink}" stroke-width=".64"/>
    <path d="M-1 5L5 -1M-1 1L1 -1M3 5L5 3" stroke="${ink}" stroke-width=".42"/>
  </pattern>
  <pattern id="${id}white" patternUnits="userSpaceOnUse" width="5" height="5">
    <path d="M-1 2L2 -1M1 6L6 1M4 6L6 4" stroke="${paper}" stroke-width=".65"/>
  </pattern>
  <pattern id="${id}dots" patternUnits="userSpaceOnUse" width="4" height="4">
    <circle cx="1" cy="1" r=".48" fill="${ink}"/>
    <path d="M2.4 3h.5" stroke="${ink}" stroke-width=".3"/>
  </pattern>
  <filter id="${id}grain" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".79" numOctaves="3" seed="19" stitchTiles="stitch" result="noise"/>
    <feColorMatrix type="saturate" values="0" in="noise" result="mono"/>
    <feComponentTransfer in="mono" result="faint"><feFuncA type="linear" slope=".19"/></feComponentTransfer>
    <feBlend in="SourceGraphic" in2="faint" mode="multiply"/>
  </filter>
 </defs>`;
}
function layer(id){
 // Restrict grain to the paper instead of blurring the crisp black lines.
 return `<rect width="160" height="260" fill="${paper}" filter="url(#${id}grain)"/>`;
}
function flower(x,y,r=7,f=ink,n=8){
 let out='';
 for(let i=0;i<n;i++){
   const a=i*Math.PI*2/n;
   out+=`<ellipse cx="${(x+r*.45*Math.cos(a)).toFixed(2)}" cy="${(y+r*.45*Math.sin(a)).toFixed(2)}" rx="${r*.54}" ry="${r*.23}" transform="rotate(${i*360/n} ${(x+r*.45*Math.cos(a)).toFixed(2)} ${(y+r*.45*Math.sin(a)).toFixed(2)})" fill="${f}" stroke="${f===ink?paper:ink}" stroke-width=".48"/>`;
 }
 return out+circle(x,y,r*.21,f===ink?paper:ink,ink,.7);
}
function leaf(x,y,a=0,s=1){
 return group(`translate(${x} ${y}) rotate(${a}) scale(${s})`,`
  <path d="M0 7Q-13 2-11 -12Q1 -12 2 3Q3 -10 12 -14Q17 -6 2 6L1 17Z" fill="${ink}" stroke="${ink}" stroke-width=".8"/>
  <path d="M1 12Q2 4-8 -7M1 6Q7 -4 11 -8" fill="none" stroke="${paper}" stroke-width=".7"/>
  <path d="M-4 0l-4 -1m13 -3l4 -1" stroke="${paper}" stroke-width=".45"/>
 `);
}
function corner(){
 return `<g>
  <path d="M10 31Q12 10 31 10M10 39Q25 33 39 10" fill="none" stroke="${ink}" stroke-width="1.6"/>
  <path d="M11 12Q32 7 36 20Q38 30 25 32Q17 28 25 22Q30 17 35 23" fill="none" stroke="${ink}" stroke-width="1.6"/>
  <path d="M13 17Q12 33 30 33Q42 28 36 16Q32 8 23 16" fill="none" stroke="${ink}" stroke-width=".68"/>
  <path d="M10 25Q16 16 22 16Q25 23 18 27Z" fill="${ink}"/>
  <path d="M25 10Q32 16 30 24Q24 19 25 10Z" fill="${ink}"/>
  ${flower(16,16,5,ink,6)}
  ${leaf(31,26,90,.55)}
  <circle cx="35" cy="35" r="2.1" fill="${ink}" stroke="${paper}" stroke-width=".4"/>
 </g>`;
}
function border(id,front=false){
 // V2 independent audit: the hand-cut perimeter is deliberately thinner.
 // The actual laid-paper master remains the visual ground; the fine plant
 // corners survive, instead of being covered by thick repeating ovals.
 let side='';
 for(let k=0;k<13;k++){
  const y=37+k*15.4;
  side+=path(`M8 ${y}q4 -3 7 0q-4 4 -7 0Z`,'none',ink,.38);
  side+=line(10,y,13,y,.34);
 }
 const cropMarks=path('M4 12V4H12M148 4H156V12M4 248V256H12M148 256H156V248','none',ink,.7);
 return `<g aria-hidden="true">
  <image href="/assets/woodcut/base_frame.png" x="3" y="3" width="154" height="254" preserveAspectRatio="none"/>
  ${rect(3,3,154,254,'none',ink,1.45)}
  ${rect(6.2,6.2,147.6,247.6,'none',ink,.55)}
  ${rect(11,12,138,236,'none',ink,.62)}
  ${rect(14,15,132,230,'none',ink,.35)}
  ${cropMarks}
  ${side}
  ${group('translate(160 0) scale(-1 1)',side)}
  ${group('translate(7 7) scale(.46)',corner())}
  ${group('translate(153 7) scale(-.46 .46)',corner())}
  ${group('translate(7 253) scale(.46 -.46)',corner())}
  ${group('translate(153 253) scale(-.46 -.46)',corner())}
 </g>`;
}
function beams(cx,cy,r=18,long=27,n=32,colour=ink){
 let out='';
 for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n;
   let b=r+3, c=i%3?long-4:long;
   out+=line(cx+b*Math.cos(a),cy+b*Math.sin(a),cx+c*Math.cos(a),cy+c*Math.sin(a),i%2?.5:1.1,colour);
 }
 return out;
}
function moon(x,y,r=10,f=paper,s=ink){
 return path(`M${x} ${y-r}A${r} ${r} 0 1 0 ${x} ${y+r}Q${x-r*.8} ${y} ${x} ${y-r}Z`,f,s,1.3);
}
function ribbon(id,rot=0){
 return group(`rotate(${rot} 80 130)`,`
  <path d="M37 59Q80 34 123 59L115 74Q80 52 45 74Z" fill="${paper}" stroke="${ink}" stroke-width="1.5"/>
  <path d="M40 59Q80 42 120 59M44 69Q80 51 116 69" fill="none" stroke="${ink}" stroke-width=".6"/>
  <path d="M47 75Q54 104 80 92Q106 104 113 75Q119 103 105 113Q91 123 80 106Q69 123 55 113Q41 103 47 75Z" fill="${ink}" stroke="${ink}" stroke-width="1.1"/>
  <path d="M50 81Q56 101 78 98M82 98Q104 101 110 81M55 105Q70 117 78 102M82 102Q90 117 105 105" fill="none" stroke="${paper}" stroke-width=".7"/>
  ${moon(58,79,9,paper,ink)}
  ${group('translate(102 79) rotate(180)',moon(0,0,9,paper,ink))}
  ${polygon(star(80,74,8),ink,ink,.6)}
 `);
}
const begin=(id,label,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 260" role="img" aria-label="${escape(label)}" class="woodcut-svg">${textures(id)}${layer(id)}${body}</svg>`;
export function renderBack(){
 const id=idOf();
 const field=`url(#${id}cross)`;
 const center=`<g>
  ${rect(30,28,100,204,field,ink,1.2)}
  ${path('M30 48Q80 8 130 48V212Q80 252 30 212Z',paper,ink,1.8)}
  ${path('M32 49Q80 17 128 49V211Q80 243 32 211Z','none',ink,.55)}
  ${ribbon(id,0)}
  ${ribbon(id,180)}
  <g transform="translate(80 130)">
   <g>
    ${circle(0,0,38,ink,ink,1)}
    ${circle(0,0,35,'none',paper,.7)}
    ${Array.from({length:24},(_,k)=>group(`rotate(${k*15})`,path('M0 -37l1.1 2.5L0 -32-1.1 -34.5Z',paper,paper,.28))).join('')}
    ${circle(0,0,31,paper,paper,1)}
    <g>
     ${beams(0,0,18,28,32,ink)}
     ${polygon(star(0,0,25,16,.76),paper,ink,.8)}
     ${polygon(star(0,0,22,8,.38),ink,ink,.75)}
     ${circle(0,0,13,paper,ink,1.3)}
     <g>
      ${path('M-11 0Q0 -11 11 0Q0 11 -11 0Z',ink,ink,.65)}
      ${circle(0,0,4,paper,ink,.75)}
      ${circle(0,0,2,ink,ink,.4)}
     </g>
    </g>
   </g>
  </g>
  ${flower(80,34,7,ink)}
  ${flower(80,226,7,ink)}
  ${leaf(37,120,-90,.65)}
  ${leaf(123,120,90,.65)}
  ${leaf(37,140,-90,.65)}
  ${leaf(123,140,90,.65)}
 </g>`;
 const print=`<g>
  <defs>
   <clipPath id="${id}upper"><rect x="15" y="17" width="130" height="113"/></clipPath>
  </defs>
  <g clip-path="url(#${id}upper)">
   <image href="/assets/woodcut/engraved_back.webp" x="15" y="17" width="130" height="226" preserveAspectRatio="xMidYMid slice"/>
  </g>
  <g transform="rotate(180 80 130)">
   <g clip-path="url(#${id}upper)">
    <image href="/assets/woodcut/engraved_back.webp" x="15" y="17" width="130" height="226" preserveAspectRatio="xMidYMid slice"/>
   </g>
  </g>
  ${rect(15,17,130,226,'none',ink,.95)}
  ${rect(17,19,126,222,'none',paper,.45)}
 </g>`;
 return begin(id,'万象塔罗，黑白木刻对称牌背',border(id)+center+print);
}
function faceHead(id,num,name){
 const numLabel=num==='N'&&name==='THE FOOL'?'0':num;
 return `<g>
 ${border(id,true)}
 ${rect(15,31,130,198,paper,ink,.75)}
 ${rect(18,34,124,192,'none',ink,.45)}
 ${path('M39 19H121L127 27H33Z',paper,ink,.6)}
 ${text(80,25,numLabel,8.3,ink,1.4)}
 ${path('M16 235H144M18 246H142','none',ink,.55)}
 ${text(80,243,name,name.length>16?5.9:7.2,ink,.32)}
 </g>`;
}
function terrain(id,type='ridge',y=189){
 const d=`url(#${id}diag)`,c=`url(#${id}cross)`;
 let out='';
 if(type==='ridge'){
 out+=path('M31 148L42 122 48 137 62 102 71 135 85 115 95 139 114 97 130 133V206H31Z',c,ink,.9);
 out+=path('M31 174L45 154 53 162 68 145 87 176 107 155 130 170V220H31Z',paper,ink,1.5);
 // Fine, interrupted ridge engravings distinguish the first rock plane from the far crosshatched slopes.
 for(let k=0;k<9;k++){const x=33+k*11;const yy=178+k%3*3;out+=path(`M${x} ${yy}q4 -5 8 -6m-8 9l4 -3`,'none',ink,.42+(k%3)*.15);}
 out+=path('M31 206L48 190 62 197 83 189 108 202 130 182V220H31Z',d,ink,1.5);
 }else if(type==='river'){
 out+=path('M31 175L43 143 59 153 73 125 91 153 108 127 130 159V194H31Z',d,ink,1);
 out+=path('M31 182Q53 170 68 184T105 178T130 183V220H31Z',paper,ink,1);
 for(let k=0;k<7;k++){let yy=187+k*4;out+=path(`M33 ${yy}q9 -3 18 0t18 0 18 0 18 0 18 0`,'none',ink,.65+(k%3)*.24);out+=path(`M${39+k%3*5} ${yy+1}q5 2 11 0m47 0q5 2 9 0`,'none',ink,.36);}
 }else if(type==='grove'){
 out+=path('M31 220V80Q50 57 57 66L49 220Z',d,ink,.9);
 out+=path('M130 220V80Q112 57 104 66L112 220Z',c,ink,.9);
 for(let k=0;k<5;k++){
  out+=leaf(42,88+k*14,k%2?50:-50,.62);
  out+=leaf(119,88+k*14,k%2?-50:50,.62);
 }
 out+=path('M31 203Q59 187 79 202T130 201V220H31Z',paper,ink,1.1);
 }else if(type==='hall'){
 out+=path('M35 212V84Q80 42 125 84V212Z','none',ink,1.8);
 out+=path('M40 211V87Q80 49 120 87V211Z',d,ink,.8);
 out+=path('M45 211V91Q80 63 115 91V211Z',paper,ink,1.1);
 for(let k=0;k<9;k++)out+=line(33,211-k*14,41,211-k*14,.52);
 out+=rect(31,211,99,9,c,ink,.8);
 }else if(type==='sky'){
 out+=path('M31 48H130V219H31Z',`url(#${id}dots)`,ink,.5);
 out+=path('M31 198L52 184 73 197 97 169 130 195V220H31Z',paper,ink,.8);
 }
 // Engraved foothill marks, individual weighted strokes.
 for(let k=0;k<16;k++){
   const x=33+k*6;
   out+=path(`M${x} ${y+19+k%4}q2 -2 5 -1`,'none',ink,.48+(k%3)*.15);
 }
 return out;
}
function visage(x,y,s=1,turn=1,headwear='hair'){
 let beard=headwear==='hood'||headwear==='crown';
 let h=`<path d="M-5 -1Q-9 -9 -5 -15Q3 -20 8 -12L7 -7L10 -3L7 -2L6 3Q1 7 -5 3Z" fill="${paper}" stroke="${ink}" stroke-width="1.2"/>
  <path d="M0 -8l3 -.8M6 -6l1 2M3 1l3 .2" fill="none" stroke="${ink}" stroke-width=".62"/>
  <path d="M-6 -5Q-10 -1 -6 0M-2 3l-1 6 8 -1 1 -4" fill="${paper}" stroke="${ink}" stroke-width=".82"/>
  <path d="M-7 -11Q-9 -19 0 -20Q9 -19 10 -12L6 -10L1 -14L-3 -11Z" fill="${ink}" stroke="${ink}" stroke-width=".7"/>
  <path d="M-6 -14l7 -3m-5 1l9 -1m-3 2l4 3" stroke="${paper}" stroke-width=".45"/>
 `;
 if(beard)h+=path('M-4 2Q-2 12 6 13Q11 9 7 0Q4 7 0 3Z',paper,ink,.9)+path('M0 5l2 5m1 -5l2 5m1 -6l1 4','none',ink,.5);
 if(headwear==='hood')h=path('M-10 0Q-14 -16 -5 -23Q10 -25 15 -8L9 6H-8Z',ink,ink,1.3)+h;
 if(headwear==='crown')h+=polygon('-8,-20 -6,-28 -1,-23 4,-29 7,-23 12,-27 10,-19',paper,ink,1.1);
 return group(`translate(${x} ${y}) scale(${s*turn} ${s})`,h);
}
function person(id,x,y,s=1,turn=1,pose='walk',wear='hair'){
 const diag=`url(#${id}diag)`,cross=`url(#${id}cross)`;
 let p='';
 if(pose==='kneel'){
 p+=path('M-7 6Q-17 16 -15 35L-6 47L20 47L31 39L11 26L8 10Z',paper,ink,1.5);
 p+=path('M-12 18L-12 32L-4 44L18 44L25 39L7 28Z',diag,ink,.7);
 p+=path('M4 10Q13 13 17 25L31 20L34 24L17 33L6 28',paper,ink,1.1);
 p+=path('M-8 13Q-12 25 -17 33L-28 37L-30 33L-20 23L-19 13',paper,ink,1.1);
 p+=path('M31 17L36 11L43 16L42 21Q39 30 31 26Z',paper,ink,1.1);
 p+=path('M-30 34L-35 27L-43 32L-40 37Q-35 44 -28 38Z',paper,ink,1.1);
 p+=path('M40 25q5 7 -6 16m9 -13q3 8 -5 15m-73 -1q-6 5 -9 12m13 -13q-5 5 -8 13','none',ink,.9);
 p+=path('M9 46L25 48L35 44L31 40L21 42M-4 47l-5 4 13 1','none',ink,1.25);
 }else if(pose==='seated'){
 p+=path('M-22 7H20V62H-22Z',cross,ink,1);
 p+=path('M-7 2Q-16 16 -13 31L-24 54L15 54L22 43L7 30L11 6Z',paper,ink,1.4);
 p+=path('M-10 20L-7 31L-19 50L7 50L15 43L3 29Z',diag,ink,.7);
 p+=path('M9 9L20 19L29 7L33 12L22 27L13 23',paper,ink,1.1);
 p+=path('M-4 53L-5 63L11 65L14 53M15 53l4 10 12 1',paper,ink,.9);
 p+=line(31,3,29,56,1.8);
 }else{
 p+=path('M-8 3Q-17 19 -15 41L-22 77Q-1 84 20 75L16 46L12 11L6 5Z',paper,ink,1.5);
 p+=path('M-13 22L-17 42L-20 74L-7 77L1 48L6 11Z',cross,ink,.6);
 p+=path('M-8 12Q-5 31 -12 48L-17 72M1 16Q6 36 2 56L2 76M8 23L14 45L14 72','none',ink,1.0);
 for(let k=0;k<8;k++)p+=path(`M${-15+k*.3} ${34+k*5}q7 4 9 1`,'none',ink,.4+(k%3)*.22);
 p+=path('M-8 11Q-17 21 -23 37L-20 41L-9 28',paper,ink,1.3);
 p+=path('M8 10L18 21L26 9L31 13L20 29L11 24',paper,ink,1.2);
 p+=path('M-10 77L-12 84L0 84L3 79M11 78L13 84H25L20 78',paper,ink,1.05);
 if(pose==='hermit')p+=path('M-14 7L-17 23L-28 45L-24 48L-13 37',paper,ink,1)+line(-24,38,-31,84,2)+path('M27 -10L38 -10L40 7L25 7Z',paper,ink,1.2)+path('M25 -11L33 -18L40 -11Z',ink,ink,.7)+circle(33,-3,3,ink,ink,.5)+line(29,6,29,-9,.6)+line(37,6,37,-9,.6);
 if(pose==='walk')p+=line(28,0,33,71,1.5);
 }
 p+=visage(0,-1,1,1,wear);
 return group(`translate(${x} ${y}) scale(${s*turn} ${s})`,p);
}
function wing(x,y,turn=1,s=1){
 return group(`translate(${x} ${y}) scale(${s*turn} ${s})`,path('M0 0Q-26 -26 -47 -22Q-38 -4 -17 18Q-4 27 8 12Z',paper,ink,1.5)+path('M-43 -19L-12 12M-35 -20L-6 12M-30 -14L-4 16M-23 -11L0 17M-17 -7L3 17','none',ink,.85)+path('M-41 -12L-27 -9M-31 1L-14 3M-19 10L-4 12','none',ink,.55));
}
function portal(x,y,w,h,id){
 return path(`M${x} ${y+h}V${y+26}Q${x+w*.16} ${y+7} ${x+w/2} ${y}Q${x+w*.84} ${y+7} ${x+w} ${y+26}V${y+h}Z`,'none',ink,1.4)+path(`M${x+3} ${y+h}V${y+28}Q${x+w*.21} ${y+11} ${x+w/2} ${y+4}Q${x+w*.79} ${y+11} ${x+w-3} ${y+28}V${y+h}`,'none',ink,.7);
}
function sunface(x,y,r=16){
 return beams(x,y,r,r+10,24)+circle(x,y,r,paper,ink,1.4)+circle(x,y,r-3,'none',ink,.6)+path(`M${x-7} ${y-3}q3 -2 5 0m4 0q3 -2 5 0m-5 0l-2 5 3 1m-6 4q4 2 8 -1`,'none',ink,.7);
}
function tower(id,x=52,y=87,w=56,h=111){
 let o=rect(x,y,w,h,`url(#${id}diag)`,ink,1.7)+rect(x+5,y+8,w-10,h-13,paper,ink,.7);
 for(let k=0;k<8;k++){
  const yy=y+11+k*(h-15)/8;
  o+=line(x+5,yy,x+w-5,yy,.8);
  for(let j=0;j<5;j++)o+=line(x+7+j*10+(k%2?3:0),yy,x+7+j*10+(k%2?3:0),yy+(h-15)/8,.56);
 }
 o+=path(`M${x-3} ${y+3}V${y-11}H${x+7}V${y-1}H${x+17}V${y-11}H${x+27}V${y-1}H${x+37}V${y-11}H${x+47}V${y-1}H${x+w+3}V${y+3}Z`,ink,ink,1.2);
 o+=path(`M${x+19} ${y+h}V${y+h-29}Q${x+28} ${y+h-43} ${x+37} ${y+h-29}V${y+h}Z`,ink,ink,1);
 return o;
}
function balance(x,y,s=1){
 return group(`translate(${x} ${y}) scale(${s})`,path('M-26 0H26M0 -27V31M-13 32H13','none',ink,1.7)+circle(0,-2,4,paper,ink,1)+path('M-25 0l-10 18h20Zm50 0l-10 18h20Z',paper,ink,1.1)+path('M-35 18Q-25 26-15 18M15 18Q25 26 35 18','none',ink,1.1));
}
function wheel(x,y,r=29){
 let o=circle(x,y,r,paper,ink,2)+circle(x,y,r-4,'none',ink,.8)+circle(x,y,r*.25,ink,ink,.7);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;o+=line(x+r*.25*Math.cos(a),y+r*.25*Math.sin(a),x+(r-6)*Math.cos(a),y+(r-6)*Math.sin(a),1.5);}
 return o+polygon(star(x,y,r*.86,8,.28),'none',ink,.6);
}
function sword(x,y,s=1,angle=0){
 const facets=Array.from({length:12},(_,i)=>line(-2.4,-14+i*2,0,-10+i*2,.28)).join('');
 const grip=Array.from({length:5},(_,i)=>line(-1.9,14.8+i*1.2,1.9,16+i*1.2,.35,paper)).join('');
 return group(`translate(${x} ${y}) rotate(${angle}) scale(${s})`,
  polygon('0,-22 4,-10 3,12 -3,12 -4,-10',paper,ink,1.3)
  +polygon('0,-22 4,-10 3,12 0,12',ink,ink,.45)
  +line(0,-18,0,11,.7,paper)+facets
  +path('M-12 10Q-7 6 -5 11L-4 13H4L5 11Q7 6 12 10L9 15L4 16H-4L-9 15Z',paper,ink,1.1)
  +rect(-2,14,4,8,ink,ink,.65)+grip
  +circle(0,24,3,paper,ink,1)+circle(0,24,1.2,ink,ink,.45));
}
function cup(x,y,s=1){
 let carving=Array.from({length:11},(_,i)=>path(`M${-10+i*2} -9q${i%2?-2:1} 6 ${3-i*.35} 11`,'none',ink,.35+(i%3)*.1)).join('');
 return group(`translate(${x} ${y}) scale(${s})`,
  ell(0,-13,14,4,ink,ink,1.25)+ell(0,-13,11,2.1,paper,paper,.7)
  +path('M-14 -13Q-13 4 0 7Q13 4 14 -13Z',paper,ink,1.3)
  +path('M0 -8Q2 0 11 -6Q7 4 1 7Z',ink,ink,.4)+carving
  +path('M-11 -9Q0 -5 11 -9M-8 0Q0 3 8 0','none',ink,.75)
  +path('M-3 7Q-1 12 -3 16L-10 20H10L3 16Q1 12 3 7Z',paper,ink,.9)
  +line(-8,18,8,18,.6)+line(0,8,0,16,.62)
  +path('M-2 10l4 2m-4 1l4 2','none',ink,.42));
}
function wand(x,y,s=1,angle=0){
 let grain=Array.from({length:13},(_,i)=>path(`M${i%2?-2.4:-1} ${-19+i*2.7}q1 1 .4 2`,'none',ink,.34)).join('');
 return group(`translate(${x} ${y}) rotate(${angle}) scale(${s})`,
  path('M-4 24Q-4 6 -3 -19L0 -24L4 -21L3 25Z',paper,ink,1.2)
  +path('M.8 -21L4 -21L3 25L1.5 23Z',ink,ink,.4)+grain
  +path('M-2 -8Q-18 -20 -15 -8Q-10 -1 -2 -8Z',ink,ink,.65)
  +path('M3 -13Q13 -24 18 -18Q16 -9 3 -13Z',ink,ink,.65)
  +path('M2 0Q13 -8 16 -1Q12 8 2 0Z',ink,ink,.65)
  +path('M-12 -10L-3 -8M4 -13L14 -17M4 0L13 -2','none',paper,.53)
  +path('M0 -4L-9 -13M0 2L13 -4','none',ink,.45));
}
function coin(x,y,s=1){
 let cuts=Array.from({length:24},(_,i)=>{let a=i*Math.PI/12;return line(13.2*Math.cos(a),13.2*Math.sin(a),15*Math.cos(a),15*Math.sin(a),.6,paper)}).join('');
 return group(`translate(${x} ${y}) scale(${s})`,
 circle(0,0,16,ink,ink,.7)+cuts
 +circle(0,0,12.4,paper,ink,1)+circle(0,0,10.5,'none',ink,.45)
 +polygon(star(0,0,9.8,5,.41),ink,ink,.59)
 +polygon(star(0,0,6.8,5,.41),'none',paper,.42)
 +circle(0,0,1.4,paper,ink,.35));
}
const suitDraw={WANDS:wand,CUPS:cup,SWORDS:sword,PENTACLES:coin};
function lion(x,y,s=1){
 return group(`translate(${x} ${y}) scale(${s})`,path('M-25 6Q-12 -10 8 -8Q18 -3 18 9L14 19H8L4 10L-14 10L-18 20H-25L-22 9Q-37 12 -40 -2Q-40 -10 -34 -12','none',ink,2)+path('M-14 -12Q-20 -24 -8 -29Q3 -28 7 -17L5 -9L-5 -5Z',ink,ink,1.1)+path('M-13 -19Q-7 -24 -2 -17L2 -15L-3 -10H-12Z',paper,ink,1.1)+circle(-8,-18,1,ink,ink,.4)+path('M6 -10Q15 -17 18 -4Q25 4 19 12L15 13','none',ink,1.1));
}
function horse(x,y,s=1){
 return group(`translate(${x} ${y}) scale(${s})`,path('M-26 10Q-27 -4 -10 -8L11 -5L18 -22L27 -26L37 -11L33 -4L24 -6L19 11L18 29H11L7 12H-6L-12 28H-19L-16 10Q-29 20 -36 9','none',ink,2)+path('M-26 9Q-25 -4-9 -8L11 -5L22 -24L25 -22L31 -12L23 -9L18 10L13 25H11L7 11H-7L-12 25H-17L-15 9Z',paper,ink,1.3)+path('M-18 -3L13 1M-15 1L12 5M24 -21L20 -5','none',ink,.6)+circle(28,-15,1.2,ink,ink,.5));
}
function portraitId(x,y,z,turn=1,hood=false){
 const beard=hood;
 const fill=paper;
 let s=path('M-7 8Q-12 1 -11 -10Q-9 -19 -1 -21Q8 -21 11 -12L10 -5L13 -1L9 0L9 5Q7 9 2 10L0 14L-5 15L-5 9Z',fill,ink,1.05);
 s+=path('M-5 -12Q1 -15 7 -10M-3 -8Q2 -11 7 -7M0 -7l4 1 1 2M8 -5l1 5h-3M4 4q3 2 5 0M-8 -5q-1 -5 2 -5l1 4','none',ink,.63);
 s+=circle(4,-7,1.1,ink,ink,.25);
 s+=path('M-11 -2Q-14 -12 -8 -18Q1 -23 7 -17L9 -14Q2 -18 -3 -12Q-6 -8 -6 -1Z',ink,ink,1.05);
 for(let i=0;i<7;i++)s+=path(`M${-11+i*.9} ${-13-i*.38}q3 -3 6 -3`,'none',paper,.4+i%2*.13);
 if(beard){
   s+=path('M-6 3Q-5 18 3 21Q10 16 9 4Q6 10 1 5L2 11L-2 8Z',paper,ink,1.1);
   s+=path('M-4 8l5 8m-3 -4l5 7m0 -12l2 9m2 -10l-1 9M6 -1l-3 2','none',ink,.54);
 }
 return group(`translate(${x} ${y}) scale(${z*turn} ${z})`,s);
}
function drapery(id,d,lines,shadow){
 const h=`url(#${id}diag)`,c=`url(#${id}cross)`;
 let s=path(d,paper,ink,1.45)+path(shadow,h,ink,.55);
 // A second darker ink reserve on the deepest folds keeps white cuts narrow.
 s+=path(shadow,`url(#${id}dots)`,'none',.1,'opacity=".5"');
 for(let k=0;k<lines.length;k++)s+=path(lines[k],'none',ink,.45+(k%4)*.27);
 return s;
}
function detailedStar(id){
 const diag=`url(#${id}diag)`,cross=`url(#${id}cross)`;
 let s=terrain(id,'river',189);
 // Glints and hand-cut ripples break the regular outline and suggest motion.
 s+=beams(80,71,21,29,26)+polygon(star(80,71,24,8,.31),ink,ink,1)+polygon(star(80,71,12,8,.38),paper,paper,.6);
 for(const [x,y,r] of [[40,65,5],[119,64,4],[49,85,3],[110,89,4],[36,97,4],[124,108,3],[61,57,3]])s+=polygon(star(x,y,r,5,.38),ink,ink,.5);
 // A distinct seated/kneeling body: tilted head, visible wrists and ewers.
 s+=path('M48 176Q44 155 54 147Q61 136 68 136L76 126L89 131L101 153L95 173Z',paper,ink,1.4);
 s+=drapery(id,'M65 137Q61 152 69 167Q75 176 90 178L106 177Q119 185 116 194L96 195L79 188Q68 197 50 198L45 189Q55 181 58 170Q57 148 65 137Z',
 ['M69 144Q65 156 72 172','M74 150Q75 166 82 174','M62 169Q60 182 53 191','M67 176Q65 184 59 190','M80 176Q89 179 102 177','M88 182Q100 181 110 186','M77 181L89 189','M65 178q-4 11 -11 16','M69 178L63 189','M92 191q13 -4 21 -1'],
 'M63 146L60 163 65 176 55 185 48 190 54 196 68 190 77 183 73 174 68 166Z');
 s+=path('M84 135Q91 146 99 154L107 157L110 163L105 168L96 161L86 151M59 135Q49 146 46 155L36 167L39 171L48 170L56 157L67 148',paper,ink,1.25);
 s+=path('M109 156q7 -8 14 -3l4 9q0 8 -9 11l-6 -6 2 -8Z',cross,ink,1.1)+path('M112 157q7 3 13 1m-9 1q-1 7 3 12','none',ink,.65);
 s+=path('M39 163Q36 156 30 158L28 165Q28 173 37 174L41 168Z',diag,ink,.9);
 s+=path('M121 171q2 4 -4 11q-5 7 -2 13m10 -24q2 5 -3 12q-4 6 -3 12m-83 -22q-3 9 4 15m-8 -15q-1 10 5 16','none',ink,.82);
 s+=path('M89 194q7 5 15 5m-3 -6q6 3 13 1','none',ink,.81);
 s+=portraitId(78,131,.91,1,false);
 s+=path('M70 112Q61 121 64 136Q62 140 58 148L65 144L69 133L72 121Z',ink,ink,.7)+path('M65 120l-1 10m3 -8l-1 13','none',paper,.5);
 for(let k=0;k<8;k++)s+=path(`M${33+k*12} ${206+k%3}q8 -2 13 0`,'none',ink,.48+k%3*.2);
 return s;
}
function detailedHermit(id){
 const d=`url(#${id}diag)`,c=`url(#${id}cross)`;
 let s=terrain(id,'ridge');
 s+=moon(113,68,11,paper,ink)+beams(113,68,11,17,15);
 // Broad cloth folds, visible bent shoulders, profile, beard and deliberate hand pose.
 s+=path('M71 108Q67 94 78 86Q91 84 99 101L96 118L86 128L65 126Z',ink,ink,1.4);
 s+=drapery(id,'M71 119Q58 130 55 151L43 199Q58 202 77 198Q92 205 112 197L109 179L104 151Q101 133 91 121L87 119Z',
 ['M70 124Q61 137 62 154L57 192','M76 126Q74 153 67 176L62 197','M82 136Q80 157 84 179L83 199','M90 132Q97 153 96 170L104 196','M63 151L55 190','M72 157Q79 160 75 175','M100 160Q102 179 107 191','M59 193Q68 195 76 191','M86 196Q95 196 100 193','M63 165L60 185','M88 159Q89 181 92 194','M96 179l3 15'],
 'M70 125Q59 143 58 157L47 197L62 199L68 176L77 155L80 132Z');
 s+=path('M73 130Q66 146 59 156L52 162L47 161Q46 158 50 154L58 145L61 134Z',paper,ink,1.1);
 s+=path('M89 128Q103 133 103 144L110 140L116 126L121 128L117 144L107 154Q100 158 94 151L88 141',paper,ink,1.3);
 s+=path('M116 127Q117 124 121 124L125 128L124 132L119 131M50 154L51 159M48 156L51 160','none',ink,.65);
 s+=path('M49 155L38 203L43 205L54 156Z',paper,ink,1.4)+path('M48 159L40 202','none',ink,.55);
 s+=path('M111 103H125L127 122H108Z',paper,ink,1.5)+path('M110 103L117 96L126 103Z',ink,ink,1)+line(111,105,111,122,.65)+line(124,105,124,122,.8)+path('M114 114Q115 110 117 108Q121 111 120 115L117 119Z',ink,ink,.75)+beams(117,114,15,21,16);
 s+=portraitId(83,109,1.05,1,true);
 s+=path('M70 112Q66 101 73 94Q82 87 89 94L95 102Q85 94 77 103L78 116Z',ink,ink,1.1)+path('M72 98q7 -7 14 -3M70 101q1 -3 3 -4M75 95l-4 7','none',paper,.7);
 return s;
}
function detailedLovers(id){
 const d=`url(#${id}diag)`,c=`url(#${id}cross)`;
 let s=terrain(id,'grove');
 s+=sunface(80,76,14)+wing(80,84,1,.81)+wing(80,84,-1,.81);
 // A romantic narrative without simply mirroring the same generic person.
 s+=drapery(id,'M49 122Q34 129 34 155Q37 174 32 198L62 201L70 193L66 166L66 140Q61 125 55 122Z',
 ['M40 133Q38 146 42 163L36 195','M46 133Q41 160 48 179L45 198','M52 136Q54 150 51 165L57 197','M59 145Q61 167 64 194','M45 175l-5 19','M47 187l2 11','M53 178q5 8 7 16','M38 192Q47 197 58 196'],
 'M39 132Q35 147 38 165L33 194L42 199L45 182L43 164L47 146Z');
 s+=drapery(id,'M103 123Q93 128 87 145L92 164L87 193Q98 203 123 198L126 192L119 162L121 145Q118 128 110 123Z',
 ['M104 130Q98 149 102 161L96 194','M108 132Q110 157 107 176L112 196','M116 136L115 160L121 189','M95 156Q98 161 97 179','M102 174l-3 17','M115 180l3 14','M95 193q10 6 25 2','M106 157l-3 12'],
 'M115 128L121 143L118 161L124 188L125 196L115 198L111 177L110 155Z');
 s+=portraitId(52,120,.89,1,false)+portraitId(107,121,.91,-1,false);
 s+=path('M42 104Q36 118 40 131L33 144Q36 148 42 139L46 119L48 111Z',ink,ink,.9)+path('M39 111Q39 123 38 133m3 -14l1 9','none',paper,.52);
 s+=path('M117 109Q126 117 126 129L122 135Q117 123 114 114Z',ink,ink,.8);
 s+=path('M61 130Q67 139 71 143L78 139L81 141L81 145L70 151Q64 149 58 142M99 131L93 141L86 144L81 140L78 142L80 147L90 151Q98 148 103 140',paper,ink,1.3);
 s+=path('M78 141l3 3 3 -1m-5 4l6 -2','none',ink,.56);
 s+=path('M40 137Q30 148 35 157M118 137Q128 149 122 158','none',ink,1.2);
 s+=path('M40 199l-2 5 12 1 4 -5M100 200l-3 5h12l3 -6','none',ink,1);
 for(let k=0;k<10;k++)s+=path(`M${33+k*10} ${208+k%3}l5 -2`,'none',ink,.55);
 return s;
}

function mainScene(n,id){
 const diag=`url(#${id}diag)`,cross=`url(#${id}cross)`;
 let b='';
 switch(n){
 case 0:
  b=terrain(id,'ridge')+sunface(107,68,13)+path('M31 209L52 177 69 167 67 186 58 220H31Z',cross,ink,1.4)+person(id,74,106,.9,1,'walk')+circle(104,110,8,paper,ink,1.2)+flower(39,181,5);break;
 case 1:
  b=terrain(id,'hall')+path('M63 72q6 -11 17 0q11 11 17 0q-6 -11 -17 0q-11 11 -17 0','none',ink,1.4)+person(id,80,108,.95,1,'walk')+rect(41,171,78,12,cross,ink,1.5)+rect(46,183,5,22,ink,ink,1)+rect(107,183,5,22,ink,ink,1)+cup(53,161,.46)+coin(70,163,.55)+sword(90,160,.6,75)+wand(107,158,.5,65);break;
 case 2:
  b=terrain(id,'hall')+rect(34,58,15,126,diag,ink,1.2)+rect(111,58,15,126,ink,ink,1.2)+person(id,80,108,1,1,'seated','crown')+moon(88,78,18,paper,ink)+path('M60 147Q80 140 99 147L96 156Q79 150 60 156Z',paper,ink,1.1);break;
 case 3:
  b=terrain(id,'grove')+person(id,77,111,1,1,'seated','crown')+flower(103,86,13)+[0,1,2,3,4].map((k)=>wand(44+k*17,198,.65,k%2?8:-8)).join('')+circle(105,180,11,paper,ink,1.3)+path('M105 168v24m-5 -17h10','none',ink,.9);break;
 case 4:
  b=terrain(id,'ridge')+rect(44,82,72,102,cross,ink,2)+rect(50,88,60,94,paper,ink,1)+person(id,80,106,1.07,1,'seated','crown')+sunface(80,64,10)+circle(109,151,8,paper,ink,1.3);break;
 case 5:
  b=terrain(id,'hall')+person(id,80,91,1.07,1,'seated','crown')+person(id,50,165,.58,1,'kneel')+person(id,110,165,.58,-1,'kneel')+path('M49 199L109 212M109 199L49 212','none',ink,1.8)+circle(49,199,4,'none',ink,1.2)+circle(109,199,4,'none',ink,1.2);break;
 case 6:
  b=detailedLovers(id);break;
 case 7:
  b=terrain(id,'ridge')+person(id,80,101,.87,1,'stand','crown')+path('M41 141H119V183H41Z',diag,ink,1.8)+rect(47,148,66,29,paper,ink,1)+wheel(48,188,12)+wheel(112,188,12)+horse(52,171,.58)+horse(108,171,.58);break;
 case 8:
  b=terrain(id,'grove')+path('M62 73q6 -10 18 0q12 10 18 0q-6 -10 -18 0q-12 10 -18 0','none',ink,1.2)+person(id,67,111,1,1,'stand')+lion(97,176,.85)+flower(104,113,8);break;
 case 9:
  b=detailedHermit(id);break;
 case 10:
  b=terrain(id,'sky')+wheel(80,130,44)+wing(78,70,1,.55)+wing(82,70,-1,.55)+sunface(80,61,8)+polygon(star(39,194,9),ink,ink,.6)+polygon(star(120,194,9),ink,ink,.6);break;
 case 11:
  b=terrain(id,'hall')+person(id,80,107,.95,1,'seated','crown')+balance(80,84,.8)+sword(106,170,.75,0);break;
 case 12:
  b=terrain(id,'grove')+path('M39 80H121M47 80V218M113 80V218','none',ink,3)+group('translate(80 157) rotate(180)',person(id,0,0,.98,1,'stand'))+circle(80,157,20,'none',ink,1);break;
 case 13:
  b=terrain(id,'ridge')+horse(80,170,.9)+person(id,72,98,.9,1,'stand','hood')+path('M111 154V60L128 68L114 77Z',ink,ink,1.2)+flower(120,68,4,paper);break;
 case 14:
  b=terrain(id,'river')+wing(80,99,1,.76)+wing(80,99,-1,.76)+person(id,80,112,.96,1,'stand')+cup(51,130,.72)+cup(106,153,.72)+path('M57 129Q82 132 96 150M59 132Q82 136 96 153','none',ink,.7);break;
 case 15:
  b=terrain(id,'hall')+wing(80,93,1,1)+wing(80,93,-1,1)+polygon(star(80,70,20,5,.42),'none',ink,1.1)+person(id,80,110,.85,1,'seated')+path('M71 90L59 68L71 74M89 90L101 68L89 74','none',ink,1.5)+person(id,49,166,.58,1,'stand')+person(id,111,166,.58,-1,'stand')+path('M48 194Q80 208 112 194','none',ink,1.4);break;
 case 16:
  b=terrain(id,'ridge')+tower(id,52,95,56,111)+polygon('103,45 78,78 94,77 64,117 75,82 60,84',ink,ink,1.3)+flower(44,97,10)+group('rotate(-35 39 179)',person(id,39,166,.47,1,'stand'))+group('rotate(35 121 183)',person(id,121,167,.47,-1,'stand'));break;
 case 17:
  b=detailedStar(id);break;
 case 18:
  b=terrain(id,'river')+moon(86,72,22,paper,ink)+beams(80,72,20,29,25)+tower(id,37,117,19,74)+tower(id,104,117,19,74)+lion(58,189,.42)+lion(111,189,.42);break;
 case 19:
  b=terrain(id,'grove')+sunface(80,75,21)+horse(80,171,.87)+person(id,75,105,.67,1,'stand')+path('M100 136V77L124 91L100 102Z',paper,ink,1.2)+flower(42,90,9);break;
 case 20:
  b=terrain(id,'ridge')+wing(80,91,1,1)+wing(80,91,-1,1)+person(id,80,89,.67,1,'stand')+path('M85 105L115 91L119 96L91 109Z',paper,ink,1.3)+rect(35,174,30,30,diag,ink,1)+rect(94,174,30,30,diag,ink,1)+person(id,51,161,.48,1,'stand')+person(id,109,161,.48,-1,'stand');break;
 case 21:
  b=terrain(id,'sky')+ell(80,130,39,69,'none',ink,1.8)+ell(80,130,35,65,'none',ink,.7)+person(id,80,113,1.02,1,'stand');
  for(let a=0;a<360;a+=20){const t=a*Math.PI/180;b+=leaf(80+39*Math.sin(t),130+64*Math.cos(t),-a,.65)}
  for(let [x,y] of [[39,61],[121,61],[39,203],[121,203]])b+=flower(x,y,7,ink,6);break;
 default:b=terrain(id,'sky')+wheel(80,130,38);
 }
 return b;
}
// Verified generated print blocks are explicitly listed; other cards retain original SVG.
const fineEngravings=new Map([
 ['MAJOR_00','major_00'],['MAJOR_01','major_01'],['MAJOR_02','major_02'],['MAJOR_03','major_03'],['MAJOR_04','major_04'],['MAJOR_05','major_05'],
 ['MAJOR_06','lovers'],['MAJOR_09','hermit'],['MAJOR_17','star'],
 ['MAJOR_07','major_07'],['MAJOR_08','major_08'],['MAJOR_10','major_10'],['MAJOR_11','major_11'],['MAJOR_12','major_12'],['MAJOR_13','major_13'],
 ['MAJOR_14','major_14'],['MAJOR_15','major_15'],['MAJOR_16','major_16'],['MAJOR_18','major_18'],['MAJOR_19','major_19'],['MAJOR_20','major_20'],
 ['MAJOR_21','major_21'],['WANDS_PAGE','wands_page'],['WANDS_KNIGHT','wands_knight'],['WANDS_QUEEN','wands_queen'],['WANDS_KING','wands_king'],['CUPS_PAGE','cups_page'],['CUPS_ACE','cups_ace'],['CUPS_KNIGHT','cups_knight'],['CUPS_QUEEN','cups_queen'],['CUPS_KING','cups_king'],
 ['SWORDS_PAGE','swords_page'],['SWORDS_KNIGHT','swords_knight'],['SWORDS_QUEEN','swords_queen'],['SWORDS_KING','swords_king'],
 ['PENTACLES_PAGE','pentacles_page'],['PENTACLES_KNIGHT','pentacles_knight'],['PENTACLES_QUEEN','pentacles_queen'],['PENTACLES_KING','pentacles_king']
]);
const verticalEngravings=new Set(['lovers','hermit','star']);
// Numeric narrative plates are added from the visually checked batch manifest.
// The counted glyph strip is authoritative: generated scene objects can differ.
const narrativePips=new Map([
 ['WANDS_ACE','wands_ace'],['WANDS_02','wands_02'],['WANDS_03','wands_03'],['WANDS_04','wands_04'],['WANDS_05','wands_05'],
 ['WANDS_06','wands_06'],['WANDS_07','wands_07'],['WANDS_08','wands_08'],['WANDS_09','wands_09'],['WANDS_10','wands_10'],
 ['CUPS_02','cups_02'],['CUPS_03','cups_03'],['CUPS_04','cups_04'],['CUPS_05','cups_05'],['CUPS_06','cups_06'],
 ['CUPS_07','cups_07'],['CUPS_08','cups_08'],['CUPS_09','cups_09'],['CUPS_10','cups_10'],['SWORDS_ACE','swords_ace'],
 ['SWORDS_02','swords_02'],['SWORDS_03','swords_03'],['SWORDS_04','swords_04'],['SWORDS_05','swords_05'],['SWORDS_06','swords_06'],
 ['SWORDS_07','swords_07'],['SWORDS_08','swords_08'],['SWORDS_09','swords_09'],['SWORDS_10','swords_10'],['PENTACLES_ACE','pentacles_ace'],
 ['PENTACLES_02','pentacles_02'],['PENTACLES_03','pentacles_03'],['PENTACLES_04','pentacles_04'],['PENTACLES_05','pentacles_05'],['PENTACLES_06','pentacles_06'],
 ['PENTACLES_07','pentacles_07'],['PENTACLES_08','pentacles_08'],['PENTACLES_09','pentacles_09'],['PENTACLES_10','pentacles_10']
]);
function pipEngraving(name,id,suit,rank){
 const n=rank==='ACE'?1:Number(rank);
 const countStrip=Array.from({length:n},(_,i)=>{
  const x=80+(i-(n-1)/2)*Math.min(16,116/n);
  return suitDraw[suit](x,217,.24,0);
 }).join('');
 return `<g class="woodcut-intaglio woodcut-narrative" data-pip-count="${n}">
  ${rect(18,34,124,192,paper,ink,.35)}
  <image href="/assets/woodcut/${name}.jpg" x="18" y="34" width="124" height="174" preserveAspectRatio="xMidYMid meet"/>
  ${rect(18,34,124,174,'none',ink,.42)}
  ${rect(18,208,124,18,paper,ink,.42)}
  ${countStrip}
 </g>`;
}
function rasterEngraving(name,id){
 const href='/assets/woodcut/'+name+'.jpg';
 // Square engraving cells keep their aspect ratio with a modest crop (rather
 // than being reduced to nearly half the card by repetitive floral headers).
 // The three existing portrait originals can fill the 124x192 plate.
 const isPortrait=verticalEngravings.has(name);
 const top=isPortrait?34:45, height=isPortrait?192:170;
 const fit=isPortrait?'xMidYMid slice':name==='major_15'?'xMidYMin slice':'xMidYMid slice';
 const band= (yy,flip=false)=>group(`translate(80 ${yy}) scale(1 ${flip?-1:1})`,
    path('M-60 0Q-38 -10 -17 -1Q0 5 17 -1Q38 -10 60 0','none',ink,.54)
   +path('M-60 2Q-38 -7 -17 1Q0 7 17 1Q38 -7 60 2','none',ink,.3)
   +Array.from({length:10},(_,i)=>{const x=-54+i*12;return path(`M${x} -1q3 -4 6 -4m-3 5l4 -3`,'none',ink,.38)}).join('')
  );
 return `<g class="woodcut-intaglio">
  ${rect(18,34,124,192,paper,ink,.35)}
  ${isPortrait?'':band(41)}
  ${isPortrait?'':band(219,true)}
  <image href="${href}" x="18" y="${top}" width="124" height="${height}" preserveAspectRatio="${fit}"/>
  ${rect(18,top,124,height,'none',ink,.42)}
 </g>`;
}
const englishMajor=['THE FOOL','THE MAGICIAN','THE HIGH PRIESTESS','THE EMPRESS','THE EMPEROR','THE HIEROPHANT','THE LOVERS','THE CHARIOT','STRENGTH','THE HERMIT','WHEEL OF FORTUNE','JUSTICE','THE HANGED MAN','DEATH','TEMPERANCE','THE DEVIL','THE TOWER','THE STAR','THE MOON','THE SUN','JUDGEMENT','THE WORLD'];
const labels={WANDS:'WANDS',CUPS:'CUPS',SWORDS:'SWORDS',PENTACLES:'COINS'};
function pipLayout(n){
 // Different count-based compositions, deliberately aligned like an early pip deck.
 if(n===1)return [[80,127]];
 if(n===2)return [[56,110],[104,143]];
 if(n===3)return [[80,85],[54,148],[106,148]];
 if(n===4)return [[56,89],[104,89],[56,165],[104,165]];
 if(n===5)return [[51,88],[109,88],[80,128],[51,166],[109,166]];
 if(n===6)return [[55,80],[105,80],[55,125],[105,125],[55,171],[105,171]];
 if(n===7)return [[56,73],[104,73],[56,109],[104,109],[80,138],[56,173],[104,173]];
 if(n===8)return [[55,72],[105,72],[55,110],[105,110],[55,148],[105,148],[55,186],[105,186]];
 if(n===9)return [[51,85],[80,85],[109,85],[51,128],[80,128],[109,128],[51,171],[80,171],[109,171]];
 return [[56,69],[104,69],[56,101],[104,101],[56,132],[104,132],[56,164],[104,164],[56,196],[104,196]];
}
function pipScene(id,suit,rank){
 const draw=suitDraw[suit], num=rank==='ACE'?1:Number(rank);
 let b=path('M30 220V78Q40 56 80 50Q120 56 130 78V220Z',paper,ink,.8);
 if(Number.isFinite(num)){
  // A restrained etched vignette behind each counted symbol. Different
  // carved surrounds for woods, waves, wind and soil, with generous paper
  // reserve in the central field. This remains an original vector pip print.
  let edge='';
  edge+=path('M35 203Q43 168 35 141T38 81Q49 62 80 57Q111 62 122 81Q132 110 125 141T125 203','none',ink,.8);
  edge+=path('M38 203Q45 169 40 141T42 84Q53 66 80 61Q107 66 118 84Q127 111 120 141T122 203','none',ink,.4);
  for(let i=0;i<22;i++){
   const y=81+i*5.5;
   edge+=path(`M33 ${y}q3 -3 6 -3m82 3q3 0 5 3`,'none',ink,.42+(i%3)*.09);
  }
  if(suit==='WANDS'){
   edge+=path('M34 214Q17 163 35 127Q49 102 30 65M126 214Q143 163 125 127Q111 102 130 65','none',ink,1.4);
   for(let i=0;i<8;i++){const y=83+i*16;edge+=leaf(33,y,i%2?-28:140,.39)+leaf(127,y,i%2?28:-140,.39);}
  }else if(suit==='CUPS'){
   for(let i=0;i<9;i++){const y=83+i*14;edge+=path(`M27 ${y}q8 -7 15 0t10 2M133 ${y}q-8 -7 -15 0t-10 2`,'none',ink,.72);}
   edge+=path('M30 207q17 -6 33 0t34 0t33 0M30 212q17 -6 33 0t34 0t33 0M30 217q17 -6 33 0t34 0t33 0','none',ink,.6)
  }else if(suit==='SWORDS'){
   for(let i=0;i<13;i++){let y=75+i*10.5;edge+=path(`M29 ${y}l13 -7m76 0l13 7M31 ${y+3}l10 -5m78 0l10 5`,'none',ink,.5);}
   edge+=path('M30 214L55 206L80 215L106 207L130 214','none',ink,.6)
  }else{
   for(let i=0;i<7;i++){let y=91+i*17;edge+=leaf(32,y,i%2?160:-35,.45)+leaf(128,y,i%2?-160:35,.45);}
   edge+=path('M30 214Q53 195 80 212Q107 195 130 214','none',ink,1);
  }
  edge+=path('M31 218Q51 205 80 218Q109 205 129 218L129 222H31Z',`url(#${id}diag)`,ink,.65);
  edge+=flower(80,56,4,paper,6)+group('rotate(180 80 136)',flower(80,56,4,paper,6));
  b+=edge;
  const locs=pipLayout(num);
  const sz=num===1?2.05:num<=3?1.0:num<=5?.74:num<=8?.59:.52;
  for(let i=0;i<locs.length;i++){
   const [x,y]=locs[i];
   // Deliberately inked small engraved aura on ace only, never extra suit symbols.
   if(num===1)b+=circle(x,y,34,'none',ink,.55)+beams(x,y,34,40,30,ink);
   b+=draw(x,y,sz,(suit==='WANDS'||suit==='SWORDS')&&num>1?(i%2?11:-11):0);
  }
 }else{
  const pos={PAGE:'stand',KNIGHT:'stand',QUEEN:'seated',KING:'seated'}[rank]||'stand';
  b+=terrain(id,rank==='KNIGHT'?'ridge':rank==='PAGE'?'grove':'hall');
  if(rank==='KNIGHT')b+=horse(80,181,1);
  if(rank==='QUEEN'||rank==='KING')b+=rect(46,83,68,105,`url(#${id}diag)`,ink,1.4)+rect(50,87,60,98,paper,ink,.8);
  b+=person(id,77,rank==='KNIGHT'?103:112,rank==='PAGE'?.97:1.04,rank==='KING'?-1:1,pos,rank==='PAGE'||rank==='KNIGHT'?'hair':'crown');
  b+=draw(rank==='KING'?48:111,150,.7,suit==='WANDS'?7:0);
 }
 return b;
}
export function renderFront(card={}){
 const id=idOf(),raw=String(card.id||'').toUpperCase(),parts=raw.split('_'),suit=parts[0],rank=parts[1];
 let label=String(card.name||card.english||raw||'ARCANA'),num='',name='',scene='';
 if(suit==='MAJOR'&&/^(?:0[0-9]|1[0-9]|2[01])$/.test(rank)){
  let n=Number(rank);
  num=romans[n];name=englishMajor[n];scene=fineEngravings.has(raw)?rasterEngraving(fineEngravings.get(raw),id):mainScene(n,id);
 }else if(Object.hasOwn(suitDraw,suit)&&(/^(?:ACE|0[2-9]|10|PAGE|KNIGHT|QUEEN|KING)$/.test(rank))){
  num=rank==='ACE'?'I':/^\d+$/.test(rank)?romans[Number(rank)]:({PAGE:'P',KNIGHT:'N',QUEEN:'Q',KING:'K'}[rank]);
  name=`${num} · ${labels[suit]}`;scene=narrativePips.has(raw)?pipEngraving(narrativePips.get(raw),id,suit,rank):fineEngravings.has(raw)?rasterEngraving(fineEngravings.get(raw),id):group('translate(-18 -5) scale(1.225 1.02)',pipScene(id,suit,rank));
 }else{
  num='✤';name=label.slice(0,16);
  scene=portal(38,50,84,150,id)+wheel(80,130,32);
 }
 return begin(id,label+' 木刻牌面',faceHead(id,num,name)+scene);
}
export function renderHero(){
 const id=idOf();
 // Printer's device, horizontal portrait composition, separately clipped to avoid
 // heavy effects extending beyond the actual web hero.
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 228" role="img" aria-label="古典精细铜刻：炼金术师与天文观测室" class="woodcut-hero">
 ${textures(id)}
 ${rect(2,2,316,224,paper,ink,2)}
 ${rect(6,6,308,216,'none',ink,1)}
 ${rect(10,10,300,208,'none',ink,.5)}
 ${group('translate(15 15) scale(.74)',corner())}
 ${group('translate(305 15) scale(-.74 .74)',corner())}
 ${group('translate(15 212) scale(.74 -.74)',corner())}
 ${group('translate(305 212) scale(-.74 -.74)',corner())}
 ${rect(19,19,282,187,'none',ink,1.4)}
 <image href="/assets/woodcut/hero.jpg" x="20" y="20" width="280" height="185" preserveAspectRatio="xMidYMid slice" class="woodcut-intaglio"/>

 ${text(160,218,'LUMEN IN NOCTE',8,ink,2.5)}
 </svg>`;
}
