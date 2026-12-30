// Four original miniature/woodcut directions. Public-domain NGA works are studied as visual references,
// never embedded in the cards. Every SVG path here is purpose-drawn.
const P={
  press:['#e9dfc8','#211c18','#a03c31','#87775c','#f7f0de'],
  gold:['#efe1b8','#213b4c','#962f3b','#be9b4c','#495d3f'],
  allegory:['#d9c5a0','#2f3129','#893f30','#4d685d','#fff3d8'],
  color:['#f0e7cd','#302924','#a64b36','#52736e','#dfaf53']
};
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
let uid=0;
const star=(x,y,r=16,n=8)=>Array.from({length:n*2},(_,i)=>{
  const a=Math.PI*i/n-Math.PI/2, rr=i%2===0?r:r*.32;
  return `${(x+rr*Math.cos(a)).toFixed(2)},${(y+rr*Math.sin(a)).toFixed(2)}`;
}).join(' ');
const line=(x1,y1,x2,y2,c,w=.8)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
const poly=(points,fill,stroke,width=1.7)=>`<polygon points="${points}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
const path=(d,fill,stroke,w=1.6,extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const circle=(x,y,r,f,s,w=1.3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const frame=(x,y,w,h,f,s,sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
const txt=(x,y,content,size,c,spacing=1)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-family="Georgia, 'Noto Serif SC', serif" font-size="${size}" font-weight="bold" letter-spacing="${spacing}">${esc(content)}</text>`;
const wrap=(inside,paper,label)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 260" role="img" aria-label="${esc(label)}" preserveAspectRatio="xMidYMid meet"><rect width="160" height="260" rx="2" fill="${paper}"/>${inside}</svg>`;
function diamond(x,y,r,c,b){return poly(`${x},${y-r} ${x+r},${y} ${x},${y+r} ${x-r},${y}`,c,b,.5)}
function hatch(id,c,step=5,opacity=.63){
 return `<defs><pattern id="${id}" width="${step}" height="${step}" patternUnits="userSpaceOnUse" patternTransform="rotate(31)"><path d="M0 0v${step}" stroke="${c}" stroke-width="1.15" opacity="${opacity}"/></pattern></defs>`;
}
function decorLeaves(x,y,a,col,ink,scale=1){
 return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${scale})">`+path('M0 12Q0 0 0 -14','none',ink,.9)+path('M0 3Q-14 -4 -12 -10Q-2 -12 0 3Z',col,ink,.7)+path('M0 -2Q12 -11 11 -16Q1 -16 0 -2Z',col,ink,.7)+'</g>';
}
function rosette(x,y,r,f,b,n=6){
 let s='';for(let i=0;i<n;i++){const a=i*360/n;s+=`<ellipse cx="${x}" cy="${y-r*.53}" rx="${r*.32}" ry="${r*.55}" fill="${f}" stroke="${b}" stroke-width=".55" transform="rotate(${a} ${x} ${y})"/>`};return s+circle(x,y,r*.25,b,f,.6);
}
function sun(x,y,r,c,b){
 let s='';for(let i=0;i<16;i++){const a=i*Math.PI/8, l=i%2?1.25:1.72;s+=line(x+r*Math.cos(a),y+r*Math.sin(a),x+r*l*Math.cos(a),y+r*l*Math.sin(a),b,.8)}
 return s+circle(x,y,r,c,b);
}
function title(card){
 const raw=card?.english||card?.name||card?.id||'Arcana';
 let v=String(raw);
 if(/17|star|星星/i.test(v+card?.id))return ['XVII · THE STAR','XVII','star'];
 if(/06|lovers|恋人/i.test(v+card?.id))return ['VI · THE LOVERS','VI','lovers'];
 if(/09|hermit|隐士/i.test(v+card?.id))return ['IX · THE HERMIT','IX','hermit'];
 return [v.toUpperCase().slice(0,19),'✧','other'];
}
function figure(x,y,scale,colors,pose='stand',mirror=1,fillHatch=''){
 const [skin,ink,robe,edge]=colors;
 const k=`<g transform="translate(${x} ${y}) scale(${scale*mirror} ${scale})">`;
 let shape='';
 if(pose==='kneel'){
  shape+=path('M0 8Q-13 20 -11 39L-3 51L22 51L30 41L10 30L8 15Z',robe,ink,1.6);
  if(fillHatch)shape+=path('M-8 21L-7 39L-2 47L19 47L24 44L6 31Z',fillHatch,ink,.6);
  shape+=path('M-3 13Q8 17 13 25L27 21L29 25L15 32L6 29',skin,ink);
  shape+=path('M-5 18Q-10 33 -16 40L-26 43L-27 38L-15 28L-15 18',skin,ink);
  shape+=path('M24 43L35 48L26 52L18 49',skin,ink);
  shape+=path('M29 19L33 13L43 16L44 23Q40 33 32 28Z',edge,ink);
  shape+=path('M-27 38L-29 31L-39 33L-39 43Q-35 49 -24 42Z',edge,ink);
  shape+=path('M40 27q4 5 -6 15m9 -12q4 7 -6 15m-72 0q-7 7 -9 15m12-13q-6 9 -8 15','none',ink,.8);
 }else if(pose==='hermit'){
  shape+=path('M-12 9Q-23 34 -26 73L22 73Q15 41 15 17L6 8Z',robe,ink,1.8);
  if(fillHatch)shape+=path('M-12 14L-22 72H-1L4 31Z',fillHatch,ink,.5);
  shape+=path('M-13 15Q-17 34 -9 49M2 17Q0 28 8 48L17 71M-6 28L-9 69M3 39L3 72','none',ink,1.05);
  shape+=path('M3 15L15 30L25 17L29 20L20 37L10 31',skin,ink);
  shape+=line(-20,13,-29,73,ink,2.1)+line(27,19,36,9,ink,.95);
  shape+=path('M30 -11H41L44 8H27Z',edge,ink,1.5)+poly('28,-11 35,-18 43,-11',robe,ink,1.2)+circle(35,-3,3,skin,ink,.7);
  shape+=path('M-10 -5Q-13 -22 0 -25Q13 -22 15 -6L7 6H-8Z',robe,ink,1.5);
 }else{
  shape+=path('M-10 11L-13 26Q-18 53 -25 78Q-6 84 21 78L15 43L12 16L6 8Z',robe,ink,1.7);
  if(fillHatch)shape+=path('M-12 28L-22 77L-9 79L0 22Z',fillHatch,ink,.6);
  shape+=path('M-6 24L-11 76M3 30L3 77M12 47L14 73M6 19L12 31','none',ink,.95);
  if(fillHatch)for(let k=0;k<7;k++)shape+=path(`M${-10-k*.8} ${38+k*4}q9 5 11 3`,'none',ink,.55+(k%2)*.35);
  shape+=path('M9 16Q18 24 24 24L35 16L38 20L26 32Q19 36 14 31',skin,ink,1.35);
  shape+=path('M-12 16Q-15 28 -24 42L-20 47L-7 35','none',ink,1.7);
  shape+=path('M-8 80L-10 84H1L5 81M12 80L14 84H26L22 80',skin,ink,.7);
 }
 shape+=path('M-7 4Q-9 11 0 14L7 9L6 0Z',skin,ink,1)+circle(0,-4,9,skin,ink,1.5);
 shape+=path('M-9 -5Q-13 -16 -1 -17Q11 -17 9 -4L5 -9Q0 -6 -7 -9Z',edge,ink,1)+line(3,-4,6,-4,ink,.75)+line(1,1,5,1,ink,.65);
 if(pose==='hermit')shape+=path('M-6 1Q-5 16 2 18Q9 13 7 4L2 7Z',skin,ink,1);
 if(fillHatch){for(let k=0;k<5;k++)shape+=path(`M${-8+k} ${-9+k*.6}q3 -4 4 -4`,'none',ink,.4+k*.1);shape+=path('M-7 -2Q-8 0 -6 4M-5 6l4 3M0 -7l-1 3','none',ink,.65);}
 return k+shape+'</g>';
}
function ground(c,ink,id,y=188){
 let s=path(`M12 ${y}Q40 ${y-12} 59 ${y-4}T98 ${y-5}T148 ${y}V216H12Z`,c,ink,1.2);
 for(let i=0;i<17;i++){const x=15+i*8;s+=path(`M${x} ${y+12+(i%3)*5}q4 -4 11 -2`,'none',ink,.7)}
 return s;
}
function pressBorder(ink,red,paper){
 let s=frame(5,5,150,250,'none',ink,1.6)+frame(9,9,142,242,'none',ink,.75)+frame(12,12,136,236,'none',red,.5);
 for(let i=0;i<5;i++){const x=19+i*30.5; s+=diamond(x,16,3,ink,ink)+diamond(x,244,3,ink,ink);}
 for(let i=0;i<11;i++){let y=30+i*20;s+=line(5,y,12,y-4,ink,.9)+line(148,y-4,155,y,ink,.9)}
 return s;
}
function pressBack(){const [p,i,r,h]=P.press;const id='wph'+uid++;
 let s=hatch(id,i,4)+pressBorder(i,r,p)+frame(17,25,126,210,`url(#${id})`,i,1.4);
 for(let a of [0,180])s+=`<g transform="rotate(${a} 80 130)">`+path('M34 60Q80 13 126 60Q117 87 80 95Q43 87 34 60Z',p,i,2)+path('M42 59Q80 35 118 59Q100 74 80 79Q61 75 42 59Z',p,i,1.1)+circle(80,61,12,i,i)+circle(80,61,6,p,i)+poly(star(80,61,10),r,p,.75)+path('M80 95Q58 107 42 106Q54 90 80 95Q105 90 118 106Q101 109 80 95Z',p,i,1.2)+'</g>';
 s+=circle(80,130,24,p,i,2)+circle(80,130,19,'none',r,.8)+poly(star(80,130,17),i,i,.6);
 return wrap(s,p,'古典木刻·双眼版牌背');
}
function pressFront(card){let [t,num,kind]=title(card),[p,i,r,h]=P.press;const id='wpf'+uid++;let pat=`url(#${id})`,cross=`url(#${id}c)`;
 let s=hatch(id,i,3.4,.65)+`<defs><pattern id="${id}c" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M-1 0L5 6M0 5L6 -1" stroke="${i}" stroke-width=".75" opacity=".8"/></pattern></defs>`+pressBorder(i,r,p)+frame(17,25,126,190,p,i,1.8);
 if(kind==='star'){
   s+=path('M18 190V80L28 70 36 77 44 57 54 82 71 76 88 101 104 91 119 60 142 86V190Z',pat,i,1.1);
   s+=path('M19 156L47 125L62 143L85 131L104 151L127 119L142 142V189H19Z',p,i,1.6);
   s+=path('M18 154L30 142L43 136L39 153L58 146L51 161L19 172Z',cross,i,.7);
 }else if(kind==='lovers'){
   s+=path('M20 190V86Q26 43 46 37L55 48Q33 62 36 94L42 130L32 190Z',cross,i,1.2);
   s+=path('M140 190V86Q134 43 114 37L105 48Q127 62 124 94L118 130L128 190Z',pat,i,1.2);
   s+=path('M46 87Q80 56 114 87M42 94Q80 65 118 94','none',i,.7);
 }else if(kind==='hermit'){
   s+=path('M18 191V79L37 54L47 79L63 38L88 80L102 66L126 24L142 54V191Z',cross,i,1.1);
   s+=path('M18 160L36 144L57 156L90 128L118 160L142 114V190H18Z',p,i,1.8);
   s+=path('M20 167L43 152 35 159 46 166 29 181 18 181Z',pat,i,.7);
 }else s+=path('M18 190V60L30 80 72 46 100 78 142 60V190Z',pat,i,1.1);
 for(let k=0;k<12;k++)s+=line(20+k*10,169+(k%3)*4,28+k*10,176+(k%3)*4,i,.48+k%3*.25);
 if(kind==='star'){
   s+=poly(star(80,58,25),p,i,1.9)+poly(star(80,58,17),r,i,1.1);for(let k=0;k<12;k++){const a=k*Math.PI/6;s+=line(80+26*Math.cos(a),58+26*Math.sin(a),80+30*Math.cos(a),58+30*Math.sin(a),i,.45+(k%2)*.35)}
   for(let [x,y] of [[34,89],[116,92],[99,31],[55,35]])s+=poly(star(x,y,5),p,i,.9);
   s+=path('M17 193Q42 183 68 192T142 192V209H17Z',p,i,1.3);
   for(let y=196;y<210;y+=4)s+=path(`M23 ${y}q10 -3 20 0t20 0 20 0 20 0 20 0`,'none',i,.7);
   s+=figure(81,125,1.08,[p,i,p,r],'kneel',1,pat);
 }else if(kind==='lovers'){
   s+=sun(80,67,15,p,r)+path('M18 190L26 108Q37 83 43 109L45 190M142 190L132 109Q123 82 116 109L115 190',cross,i,1.1);
   for(let a of [-1,1])for(let k=0;k<5;k++)s+=decorLeaves(80+a*(43+k*1.2),106+k*12,a*(k%2?75:100),p,i,.65);
   s+=figure(52,120,.86,[p,i,p,h],'stand',1,pat)+figure(108,120,.86,[p,i,p,r],'stand',-1,pat)+circle(80,142,3,r,i);
   s+=ground(p,i,id,194);
 }else if(kind==='hermit'){
   s+=poly(star(115,49,9),p,i,1.1)+path('M21 193L49 155L62 171L78 168L94 181L140 168V215H20Z',pat,i,1.2);for(let k=0;k<10;k++){let x=22+k*12;s+=line(x,205,x+8,199,i,.45+(k%3)*.3)}
   s+=figure(75,116,1.15,[p,i,p,r],'hermit',1,pat);
 }else s+=poly(star(80,119,35),p,i,1.5)+circle(80,119,22,'none',r);
 s+=frame(18,218,124,20,p,i,1.2)+txt(80,232,t,9.1,i,.4);
 return wrap(s,p,card.name+'，铜线木刻叙事版');
}
function vine(x,y,height,gold,green,red,paper,mirror=1){
 let s=`<g transform="translate(${x} ${y}) scale(${mirror} 1)">`+path(`M0 0Q-12 13 0 28T0 56T0 84T0 112T0 140T0 ${height}`,'none',gold,1.8);
 for(let k=0;k<height/17;k++){
  const h=9+k*17,dir=k%2?1:-1;
  s+=decorLeaves(0,h,dir*85,green,gold,.7)+rosette(dir*7,h,4,k%3?red:paper,gold,5);
 }
 return s+'</g>';
}
function goldBorder(p,i,r,g,v){
 let s=frame(5,5,150,250,i,g,2.2)+frame(9,9,142,242,r,g,1)+frame(20,20,120,220,p,g,2.2);
 s+=vine(14,30,196,g,v,p,r,1)+vine(146,30,196,g,v,p,r,-1);
 for(let [x,y] of [[13,14],[146,14],[13,246],[146,246]])s+=rosette(x,y,6,g,i);
 return s;
}
function gothic(x,y,w,h,f,i,wgt=1){return path(`M${x} ${y+h}V${y+30}Q${x} ${y+11} ${x+w/2} ${y}Q${x+w} ${y+11} ${x+w} ${y+30}V${y+h}Z`,f,i,wgt)}
function goldBack(){
 const [p,i,r,g,v]=P.gold;
 let s=goldBorder(p,i,r,g,v);
 for(let y=30;y<235;y+=24) for(let x=29;x<135;x+=25)s+=diamond(x+(Math.round(y/24)%2?7:0),y,4,g,p);
 s+=gothic(27,35,106,190,i,g,2.5);
 for(let [x,y] of [[52,80],[106,80],[52,185],[106,185]])s+=rosette(x,y,10,r,g,8);
 s+=circle(80,130,36,p,g,3)+circle(80,130,30,r,g,1.2)+poly(star(80,130,28,8),g,p,1)+circle(80,130,11,i,g,1.6);
 for(let a=0;a<4;a++)s+=`<g transform="rotate(${a*90} 80 130)">`+path('M80 95Q63 81 72 73Q88 75 80 95Z',v,g,.8)+'</g>';
 return wrap(s,p,'泥金细密画·花环圣窗牌背');
}
function goldFront(card){
 const [t,num,kind]=title(card),[p,i,r,g,v]=P.gold;
 let s=goldBorder(p,i,r,g,v)+gothic(26,28,108,178,i,g,2);
 for(let y=46;y<154;y+=12)for(let x=35;x<129;x+=15)s+=diamond(x+(y%24===10?4:0),y,1.5,g,g);
 s+=path('M27 172Q67 146 85 166T133 170V205H27Z',v,g,.8);
 for(let a=0;a<12;a++)s+=decorLeaves(31+a*8.5,196-(a%3)*2,a%2?45:-45,g,v,.5);
 if(kind==='star'){
   s+=poly(star(80,70,23),g,p,1.3)+circle(80,70,5,p,g,.7);
   for(let [x,y] of [[40,104],[117,97],[104,44],[54,52]])s+=poly(star(x,y,4),g,g,.5);
   s+=path('M27 191Q57 177 80 189T133 191V204H27Z','#537f91',g,.9);
   for(let k=0;k<4;k++)s+=path(`M31 ${188+k*4}q10 -2 20 0t20 0 20 0 20 0`,'none',p,.6);
   s+=figure(77,126,1.0,[p,i,r,g],'kneel');
 }else if(kind==='lovers'){
   s+=sun(80,71,15,g,p)+path('M80 60Q65 44 49 53Q40 70 61 84L80 101L99 84Q120 70 111 53Q95 44 80 60Z','none',g,1.2);
   s+=figure(50,111,.88,[p,i,r,g],'stand')+figure(110,111,.88,[p,i,'#527863',g],'stand',-1)+circle(80,133,4,g,p);
   s+=rosette(80,192,8,r,g);
 }else if(kind==='hermit'){
   s+=circle(80,89,37,g,p,1)+circle(80,89,31,'none',i,.7);
   s+=path('M26 180L46 169 62 181 77 171 89 163 110 184 134 169V205H26Z','#718f6e',g);
   s+=figure(75,106,1.23,[p,i,'#6d4b64',g],'hermit');
 }else s+=poly(star(80,110,34),g,p,1.1)+rosette(80,110,16,r,g);
 s+=frame(26,213,108,25,r,g,1.3)+txt(80,230,t,8.5,p,.2)+txt(80,25,num,8,i);
 return wrap(s,p,card.name+'，泥金细密画版');
}
function alloyBorder(p,i,r,v){
 let s=frame(4,4,152,252,'none',i,1.2)+frame(8,8,144,244,'none',i,.5)+frame(17,25,126,204,'none',i,1.1);
 for(let [x,y] of [[14,14],[146,14],[14,246],[146,246]])s+=circle(x,y,3,r,i,.5);
 return s;
}
function alloyBack(){
 const [p,i,r,v,w]=P.allegory,id='a'+uid++;let s=hatch(id,i,6,.35)+alloyBorder(p,i,r,v)+frame(19,27,122,200,`url(#${id})`,i,.8);
 s+=circle(80,130,53,p,i,1.1)+circle(80,130,47,'none',i,.7)+circle(80,130,37,'none',r,.8);
 for(let k=0;k<12;k++){let a=k*Math.PI/6;let x=80+43*Math.cos(a),y=130+43*Math.sin(a);s+=line(80+37*Math.cos(a),130+37*Math.sin(a),80+47*Math.cos(a),130+47*Math.sin(a),i,1);s+=diamond(x,y,2,r,i)}
 s+=poly('80,83 126,130 80,177 34,130','none',i,1);
 s+=poly('80,99 102,130 80,161 58,130',r,i,.7)+poly(star(80,130,21),p,i,.7)+circle(80,130,7,v,i,.7);
 for(let k=0;k<2;k++)s+=`<g transform="rotate(${k*180} 80 130)">`+path('M30 42Q50 70 79 55Q110 70 130 42Q107 50 80 35Q54 50 30 42Z',p,i,.9)+circle(80,43,5,r,i,.7)+'</g>';
 return wrap(s,p,'文艺复兴寓意铜刻·天体盘牌背');
}
function alloyFront(card){
 const [t,num,kind]=title(card),[p,i,r,v,w]=P.allegory,id='af'+uid++;let pat=`url(#${id})`;
 let s=hatch(id,i,4,.48)+alloyBorder(p,i,r,v)+frame(20,28,120,199,w,i,.8);
 s+=path('M25 191V60Q80 13 135 60V191Z',p,i,.9)+path('M29 191V61Q80 27 131 61V191Z','none',i,.7);
 s+=circle(80,82,39,'none',v,.8)+circle(80,82,35,'none',v,.5);
 for(let k=0;k<24;k++){let a=k*Math.PI/12;s+=line(80+35*Math.sin(a),82+35*Math.cos(a),80+39*Math.sin(a),82+39*Math.cos(a),i,.55)}
 s+=path('M22 191L44 177 65 186 90 176 116 185 138 177V199H22Z',pat,i,.9);
 for(let k=0;k<7;k++)s+=line(30+k*15,196,30+k*15,201,i,.7);
 if(kind==='star'){
   s+=poly(star(80,72,21),p,i,1.9)+poly(star(80,72,14),r,i,1);
   s+=path('M34 158Q48 149 53 165L28 174M126 159Q113 149 108 165L134 174','none',v,1.4);
   s+=figure(80,116,1.18,[w,i,p,r],'kneel',1,pat);
   s+=path('M40 184Q59 175 80 183T121 184','none',v,1.3);
 }else if(kind==='lovers'){
   s+=sun(80,71,12,p,r)+poly('80,89 44,132 116,132','none',i,.9);
   s+=figure(51,115,.9,[w,i,p,r],'stand',1,pat)+figure(109,115,.9,[w,i,p,v],'stand',-1,pat);
   s+=circle(80,139,5,'none',r,1.4);
 }else if(kind==='hermit'){
   s+=path('M33 160H127M37 157H123M40 153H120','none',i,.7);
   s+=figure(80,106,1.13,[w,i,p,v],'hermit',1,pat);
 }else s+=poly(star(80,118,31),r,i,1)+circle(80,118,17,p,i,1);
 s+=frame(20,201,120,25,p,i,1)+txt(80,211,num,8,r,2)+txt(80,221,t.replace(/^\S+ · /,''),9.5,i,1.1)+line(31,241,129,241,i,.5);
 return wrap(s,p,card.name+'，寓意铜刻天体版');
}
function colorBorder(p,i,r,b,g){
 let s=frame(5,5,150,250,'none',i,2)+frame(10,10,140,240,p,i,1);
 for(let y=18;y<245;y+=9)for(let x of [16,144])s+=diamond(x,y,3,y%3?r:b,i,.4);
 return s+frame(23,20,114,220,'none',i,1);
}
function colorBack(){
 const [p,i,r,b,g]=P.color;let s=colorBorder(p,i,r,b,g)+frame(26,23,108,214,b,i,1.5);
 for(let k=0;k<2;k++)s+=`<g transform="rotate(${180*k} 80 130)">`+poly('27,24 133,24 80,95',g,i,1.5)+path('M27 55Q80 105 133 55L133 73Q80 118 27 73Z',r,i,1.4)+rosette(80,51,18,p,i,8)+circle(80,51,6,r,i,.9)+'</g>';
 s+=poly('80,79 123,130 80,181 37,130',p,i,1.5)+poly('80,89 114,130 80,171 46,130',r,i,1.2)+poly(star(80,130,25),g,i,.9)+circle(80,130,9,b,i,1.3);
 return wrap(s,p,'手工套色木刻·折叶纹牌背');
}
function colorFront(card){
 const [t,num,kind]=title(card),[p,i,r,b,g]=P.color;
 let s=colorBorder(p,i,r,b,g)+frame(26,23,108,200,b,i,1.6);
 s+=path('M26 118L47 91L68 122L98 91L134 121V196H26Z',g,i,1.4)+path('M26 153L61 137L83 154L108 141L134 155V201H26Z','#818d62',i,1.5);
 for(let k=0;k<12;k++)s+=path(`M${28+k*8.7} 191l3 -6 3 5`,'none',i,.7);
 if(kind==='star'){
  s+=poly(star(80,61,29),g,i,1.8)+poly(star(80,61,15),p,i,.7);
  for(let [x,y] of [[35,77],[121,86],[50,38],[112,41]])s+=poly(star(x,y,5),p,i,.6);
  s+=path('M26 191Q54 183 74 195T134 193V200H26Z',b,i,1.3);
  s+=figure(77,120,1.05,[p,i,r,g],'kneel');
 }else if(kind==='lovers'){
  s+=path('M80 71C55 37 28 61 51 85L80 114L109 85C132 61 105 37 80 71Z',r,i,1.8)+sun(80,78,9,g,i);
  s+=figure(50,111,.89,[p,i,r,g],'stand')+figure(110,111,.89,[p,i,g,b],'stand',-1)+circle(80,134,4,p,i);
 }else if(kind==='hermit'){
  s+=circle(100,57,19,p,i,1.3)+path('M100 38Q81 57 100 76Q114 72 119 59Z',g,i,.8);
  s+=figure(76,104,1.19,[p,i,g,r],'hermit');
 }else s+=poly(star(80,116,34),r,i,2)+circle(80,116,20,g,i,1.2);
 s+=frame(26,200,108,23,g,i,1.4)+txt(80,215,t,8.2,i,.35)+frame(26,227,108,10,r,i,.7);
 for(let x=31;x<132;x+=8)s+=diamond(x,232,2,p,r);
 return wrap(s,p,card.name+'，手工套色木刻版');
}

const sc=(id,css)=>css.replaceAll('§',`.sample[data-variant='${id}']`);
export const family={id:'woodcut',name:'古典木刻',variants:[
 {id:'woodcut-1',name:'黑墨刻印 · 夜读版',concept:'从 Dürer 木刻吸收交叉排线、远山和叙事人像，以粗细版框与朱印完成一页可阅读的古籍。',palette:P.press,font:'宋体/Noto Serif SC 为主；Georgia 小型大写副题。黑棕主墨、极少朱红强调。',layout:'标题居左，右侧木刻版心；入口为竖向编号条，抽牌横向排开，像整页印谱。',texture:'暖色纤维纸、压印双线、黑墨尖角与虚线分节；不用阴影和玻璃。',back:'上下对称的眼形木版与中央八角星，密斜线填充。',front:'原创新绘的星星、恋人、隐士三张：折线山脉、线刻人物、粗黑衣纹和局部朱砂。',renderBack:pressBack,renderFront:pressFront,css:sc('woodcut-1',`
 §{--paper:#e9dfc8;--ink:#211c18;--panel:#f7f0de;--accent:#a03c31;--muted:#87775c;font-family:"Noto Serif SC","Songti SC",Georgia,serif}
 § .demo-page{background:repeating-linear-gradient(0deg,#3d2b1208 0 1px,transparent 1px 5px),#e9dfc8;padding:26px;border:8px double #87775c}
 § .demo-header{border-bottom:4px double #211c18;border-top:1px solid;padding-top:8px;font-size:19px;letter-spacing:.1em}
 § .demo-hero{border-bottom:1px solid;grid-template-columns:minmax(0,1fr) minmax(88px,139px);padding:23px 0}
 § .demo-hero h3{font-family:"Noto Serif SC","Songti SC",serif;letter-spacing:.08em;font-size:clamp(25px,4vw,45px);font-weight:900}
 § .hero-deck{transform:rotate(-2deg);filter:drop-shadow(3px 3px 0 #87775c)}
 § .demo-choices{grid-template-columns:1fr;gap:6px;padding:15px 0}
 § .choice{display:grid;grid-template-columns:1.1fr 1.5fr auto;align-items:baseline;gap:8px;padding:12px 9px;min-height:0;background:none;border:0;border-top:1px dashed;border-bottom:1px dashed;position:relative}
 § .choice strong{font-family:serif;margin:0;font-size:clamp(13px,1.8vw,19px)}§ .choice .choice-link{margin:0;color:#a03c31;text-decoration:none;font-weight:800}§ .choice span{font-size:11px}
 § .demo-label{border-top:4px double #211c18}§ .deck-card svg{filter:drop-shadow(1px 2px 0 #87775c)}§ .demo-actions button{border-radius:0;border:1px solid #211c18}
 @media(max-width:580px){§ .demo-page{padding:14px;border-width:5px}§ .choice{grid-template-columns:1fr auto}§ .choice span:not(.choice-link){grid-row:2;grid-column:1/-1}}
 `)},
 {id:'woodcut-2',name:'泥金星窗 · 羊皮细密画',concept:'把装饰首字与香草羊皮纸手稿的窄幅金边、红蓝小景变成古老祈祷书式的私密空间。',palette:P.gold,font:'端庄衬线正文，标题疏排；青蓝/暗红小块、暖金细线、象牙羊皮。',layout:'封面式居中标题、独立圣窗牌背；双入口并列如相对两开书页；金藤蔓边框包住整页。',texture:'双层泥金边、深蓝书封、花朵与藤蔓。背景使用暖浅色而不是满页深紫。',back:'圣窗蓝底、十六点金菱形、中央两层花环。',front:'原创小型彩描人物在哥特尖拱里；星光以金叶、恋人以团环、隐士以暖圆光与灯笼区分。',renderBack:goldBack,renderFront:goldFront,css:sc('woodcut-2',`
 §{--paper:#efe1b8;--ink:#213b4c;--panel:#f7edcf;--accent:#962f3b;--muted:#495d3f;font-family:"Noto Serif SC","Songti SC",Georgia,serif;background:#213b4c}
 § .demo-page{margin:8px;padding:20px 30px;position:relative;background:radial-gradient(ellipse at 50% 25%,#fff6d7,#efe1b8 65%);border:6px double #be9b4c;box-shadow:inset 0 0 0 2px #962f3b}
 § .demo-page:before,§ .demo-page:after{content:'❧';position:absolute;top:4px;color:#962f3b;font-size:26px;z-index:-1}§ .demo-page:before{left:9px}§ .demo-page:after{right:9px;transform:scaleX(-1)}
 § .demo-header{color:#962f3b;justify-content:center;position:relative;border-bottom:1px solid #be9b4c;letter-spacing:.25em;font-size:18px}§ .demo-header small{position:absolute;right:0;font-size:9px;letter-spacing:0}
 § .demo-hero{grid-template-columns:minmax(0,1fr);text-align:center;justify-items:center;padding-top:18px;gap:3px}§ .hero-deck{width:72px;max-width:72px;transform:none;grid-row:1}§ .demo-hero h3{font-family:"Noto Serif SC",serif;font-size:clamp(25px,3vw,37px);letter-spacing:.16em;color:#962f3b;margin:7px 0}§ .demo-hero p{font-size:12px}
 § .choice{border:3px double #be9b4c;background:#213b4c;color:#efe1b8;border-radius:45% 45% 0 0/18% 18% 0 0;padding:14px 12px 10px;text-align:center;min-height:100px}§ .choice:last-child{background:#962f3b}§ .choice strong{font-family:"Noto Serif SC",serif;letter-spacing:.06em}§ .choice .choice-link{color:#f7e2a8}
 § .demo-cards{border-bottom:1px solid #be9b4c}§ .demo-label{border-color:#be9b4c;color:#962f3b}§ .demo-actions{justify-content:center}§ .demo-actions button{border:1px solid #be9b4c;border-radius:2px}
 @media(max-width:580px){§ .demo-page{margin:5px;padding:12px 10px}§ .demo-header{justify-content:flex-start;letter-spacing:.1em}§ .hero-deck{width:61px}§ .choice{padding:13px 7px}}
 `)},
 {id:'woodcut-3',name:'天体寓意 · 文艺复兴图谱',concept:'从十五世纪意大利 E/S 系列 Tarocchi 铜刻寓意人物中提炼圆弧刻度、疏排标题、独立人物像，而不是复制历史牌面。',palette:P.allegory,font:'克制的新古典衬线、数字罗马式、字符间距拉开；暗橄榄墨及一种锈红。',layout:'以天体刻度与图谱标签组织信息，两个入口是有目录编号的相邻展签，图片抽牌区如藏品册。',texture:'旧羊皮纸、细铜线、浅斜纹和同心圆，不使用厚花边。',back:'几何天文盘与十二次刻线；菱形与上下羽翼。',front:'纵向拱顶内单像、轮盘与基座铭签；三张对应星象、接触、探索灯。',renderBack:alloyBack,renderFront:alloyFront,css:sc('woodcut-3',`
 §{--paper:#d9c5a0;--ink:#2f3129;--panel:#fff3d8;--accent:#893f30;--muted:#4d685d;font-family:Georgia,"Noto Serif SC",serif}
 § .demo-page{padding:29px;background-color:#d9c5a0;background-image:radial-gradient(circle at 95% -10%,transparent 133px,#4d685d42 134px,transparent 135px,transparent 152px,#4d685d42 153px,transparent 154px,transparent 171px,#4d685d42 172px,transparent 173px),repeating-linear-gradient(121deg,transparent 0 8px,#2f312905 8px 9px)}
 § .demo-header{border-top:1px solid;border-bottom:1px solid;padding:9px 0;letter-spacing:.24em;color:#893f30}
 § .demo-hero{grid-template-columns:minmax(75px,120px) minmax(0,1fr);padding:20px 0;gap:20px}§ .hero-deck{grid-column:1;grid-row:1;transform:none}§ .demo-hero>div:first-child{grid-column:2;grid-row:1;border-left:1px solid #4d685d;padding-left:16px}§ .demo-hero h3{font-family:Georgia,"Noto Serif SC",serif;font-size:clamp(24px,4vw,39px);letter-spacing:.04em}
 § .demo-choices{gap:0;border:1px solid #2f3129;padding:0;margin:5px 0 19px}
 § .choice{position:relative;min-height:120px;border:none;text-align:center;background:transparent;padding:13px;border-right:1px solid #2f3129}§ .choice:last-child{border-right:0}§ .choice strong:before{content:'I · ';font-family:Georgia;color:#893f30;font-weight:400}§ .choice:last-child strong:before{content:'II · ' }§ .choice .choice-link{font-style:italic;color:#893f30}
 § .demo-label{border-top:1px solid;border-bottom:1px solid;padding:8px 0}§ .deck-card{margin:0 auto;max-width:140px}§ .demo-actions{justify-content:space-between}§ .demo-actions button{letter-spacing:.06em;background:#fff3d8;color:#2f3129}§ .demo-actions button:first-child{background:#893f30;color:#fff3d8;border-color:#893f30}
 @media(max-width:580px){§ .demo-page{padding:14px}§ .demo-hero{grid-template-columns:67px 1fr;gap:7px}§ .demo-hero>div:first-child{padding-left:8px}§ .choice{padding:8px;min-height:98px}}
 `)},
 {id:'woodcut-4',name:'套色工坊 · 朱青版',concept:'早期木刻着色的明确墨线与有限颜料分区，形成像手工印坊一样活泼而略带偏移的图形秩序。',palette:P.color,font:'有重量的宋体标题及简洁无衬线操作说明；红赭、蓝青、麦黄对比。',layout:'宽边印坊招牌，标题上方横向印记；双入口采用不等宽色块，牌组呈有节奏的横向印样。',texture:'粗线框、双色套印、偏移色块、折叶菱纹；不以模糊滤镜假装年代感。',back:'上下翻转的扇形色块及折叶菱形，五色有完整秩序。',front:'原创新描高对比剪影式人物；星星大麦黄星形、恋人朱红心、隐士双月深蓝天空。',renderBack:colorBack,renderFront:colorFront,css:sc('woodcut-4',`
 §{--paper:#f0e7cd;--ink:#302924;--accent:#a64b36;--panel:#dfaf53;--muted:#52736e;font-family:"Noto Serif SC",Georgia,serif}
 § .demo-page{padding:23px;background-image:repeating-linear-gradient(90deg,transparent 0 18px,#30292405 18px 19px);border:4px solid #302924}
 § .demo-header{border:2px solid #302924;background:#dfaf53;padding:9px 12px;box-shadow:3px 3px 0 #302924;font-size:20px}§ .demo-header span:before{content:'✺ ';color:#a64b36}
 § .demo-hero{padding:23px 1px;grid-template-columns:minmax(0,1fr) minmax(72px,132px);border-bottom:6px solid #52736e}§ .hero-deck{transform:rotate(8deg);filter:drop-shadow(-4px 4px 0 #a64b36)}§ .demo-hero h3{font-family:"Noto Serif SC",serif;font-weight:900;color:#a64b36;text-shadow:1.5px 1.5px #dfaf53;font-size:clamp(27px,3.7vw,44px)}
 § .demo-choices{grid-template-columns:1.2fr 0.8fr;gap:11px;padding:16px 0 22px}
 § .choice{border:2px solid #302924;min-height:100px;background:#dfaf53;box-shadow:3px 3px #302924;padding:14px;font-family:"Noto Sans SC",sans-serif}§ .choice:last-child{background:#52736e;color:#f0e7cd}§ .choice strong{font-family:"Noto Serif SC",serif;font-weight:900;letter-spacing:.06em}§ .choice .choice-link{margin-top:9px;text-decoration:none;border-top:1px solid;padding-top:4px;font-weight:800}
 § .demo-label{background:#a64b36;padding:6px 9px;color:#f0e7cd;border:1px solid #302924}§ .deck-card svg{filter:drop-shadow(2px 2px 0 #302924)}§ .deck-card:nth-child(even){margin-top:7px}§ .demo-actions button{border:2px solid #302924;box-shadow:2px 2px #302924;font-weight:700}
 @media(max-width:580px){§ .demo-page{padding:12px}§ .demo-choices{gap:8px}§ .choice{padding:9px;min-height:94px}§ .demo-header{font-size:16px}}
 `)}
]};
