// Original vectors: four art-newspaper / botanical / theatre / secession visual systems.
// All references motivate visual grammar only; no source scan is embedded.
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const C=(x,y,r,fill,stroke='none',w=.8)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const P=(d,f='none',s='#402e30',w=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const R=(x,y,w,h,f,s='none',rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="${s}" stroke-width="1"/>`;
const L=(x,y,X,Y,s,w=1)=>P(`M${x} ${y}L${X} ${Y}`,'none',s,w);
const T=(x,y,txt,color,size=8,font='Georgia,serif',spacing=.7)=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="middle" font-family="${font}" font-size="${size}" letter-spacing="${spacing}">${e(txt)}</text>`;
const star=(x,y,r,fill,stroke='none')=>P(Array.from({length:16},(_,i)=>{let a=i*Math.PI/8-Math.PI/2,v=i%2?r*.32:r;return(i?'L':'M')+(x+v*Math.cos(a)).toFixed(1)+' '+(y+v*Math.sin(a)).toFixed(1)}).join('')+'Z',fill,stroke,.6);
const svg=(content,label)=>`<svg viewBox="0 0 180 280" role="img" aria-label="${e(label)}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`;
const ellipse=(x,y,rx,ry,f,s='none',w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const group=(contents,transform)=>`<g transform="${transform}">${contents}</g>`;
const leaf=(x,y,angle,f,ink)=>group(P('M0 0 Q-17 -7 -9 -30 Q11 -20 0 0Z',f,ink,.7)+P('M0 0Q-4 -14 -9 -30','none',ink,.6),`translate(${x} ${y}) rotate(${angle})`);
function blossom(x,y,r,petal,center,ink,count=6){return group(Array.from({length:count},(_,i)=>ellipse(0,-r*.61,r*.37,r*.65,petal,ink,.55).replace('<ellipse','<ellipse transform="rotate('+i*360/count+')"')).join('')+C(0,0,r*.35,center,ink,.7),`translate(${x} ${y})`)}
function vine(x,y,flip,palette,flower='rose'){
 const [paper,ink,accent,botanical,gold]=palette;
 let a=P('M0 0 C36 -20 -17 -32 11 -59S12 -113 1 -137','none',botanical,1.8);
 for(const [xx,yy,ang] of [[5,-13,-50],[14,-40,65],[5,-66,-43],[15,-91,55],[3,-124,-42]])a+=leaf(xx,yy,ang,botanical,ink);
 a+=blossom(1,-139,8,flower==='iris'?accent:paper,gold,ink,flower==='iris'?3:7);
 return group(a,`translate(${x} ${y}) scale(${flip} 1)`);
}
const borderOrbits=(x,y,r,p,ink,gold)=>C(x,y,r,p,ink,1.3)+C(x,y,r-5,'none',gold,.9)+C(x,y,r-9,'none',ink,.8)+Array.from({length:12},(_,i)=>{let a=i*Math.PI/6;return star(x+Math.cos(a)*(r-12),y+Math.sin(a)*(r-12),2.5,gold)}).join('');
const labs=card=>{const raw=(card?.name||'').toUpperCase(),id=(card?.id||'').toUpperCase();return (/STAR|星星|17/.test(raw+' '+id)?['XVII','THE STAR','星星','star']:/LOVERS|恋人|戀人|06/.test(raw+' '+id)?['VI','THE LOVERS','恋人','lovers']:/HERMIT|隐士|隱士|09/.test(raw+' '+id)?['IX','THE HERMIT','隐士','hermit']:['✳',raw||'TAROT',card?.name||'象征','generic']);}
const label=(card,y,ink)=>{const [num,name]=labs(card);return T(90,y,num,ink,8)+T(90,y+12,name,ink,9,'Georgia,serif',1.2)};
const genericSymbol=(x,y,col,ink)=>C(x,y,20,'none',ink)+star(x,y,16,col,ink)+C(x,y,6,ink);
// A1: Belle Époque zodiac poster portrait. Rounded silhouette and swirling tresses.
function portraitFigure(kind,p){
 const [paper,ink,pink,green,gold]=p;
 const woman=(x,y,scale,mirror=1,robe=pink)=>group(
 P('M-11 -2 C-26 -2 -27 -24 -10 -30 C-9 -46 20 -45 28 -25 Q38 -9 12 12 L19 43 Q32 63 27 100 L-29 100 Q-24 70 -31 48 Q-35 22 -11 -2Z',green,ink,1.4)
 +P('M-1 -30 C-16 -38 -22 -11 -8 2 L-5 9 Q1 13 5 8 L7 -3 Q14 -9 10 -14 Q19 -18 11 -27Z',paper,ink,1)
 +P('M-12 15 C-23 22 -20 39 -35 44 Q-45 44 -47 34 Q-49 26 -44 24 L-41 34 Q-32 28 -28 13 Q-23 5 -12 15Z',paper,ink,.9)
 +P('M-13 15 Q-9 31 12 9 Q26 21 26 57 Q16 72 45 101 L-39 101 Q-12 70 -23 50 Q-34 36 -13 15Z',robe,ink,1.2)
 +P('M-17 41 Q-8 60 -26 96M-9 38 Q6 69 16 97M8 28 Q23 62 33 98','none',ink,.85)
 +P('M-10 -27 C-35 10 21 1 15 32S-7 74 20 73 M18 -31 Q32 4 18 15 Q7 25 35 44 Q51 57 28 78','none',gold,2)
 +P('M-15 -31C-25 -17 -16 -7 -5 0Q16 10 1 31T5 65 M13 -37Q35 -24 24 -7T24 33Q42 57 19 88M-22 18Q-31 29 -21 43Q-15 52 -4 45','none',ink,.8)
 +P('M-22 31Q0 46 1 72Q-3 90 -17 98M-14 29Q5 42 9 59T27 92 M4 21Q18 44 17 68 T42 100M-27 62Q-7 81 -35 101','none',gold,1.25)
 +Array.from({length:7},(_,i)=>C(-30+i*10,95+Math.sin(i)*2,1.1,gold)).join('')
 +P('M-9 -22Q-3 -24 2 -22 M-5 -20L-2 -16 M0 -12Q3 -10 6 -12','none',ink,.7)
 +blossom(-12,-30,7,pink,gold,ink),`translate(${x} ${y}) scale(${scale*mirror} ${scale})`);
 let art=borderOrbits(90,85,58,paper,ink,gold);
 if(kind==='star')art+=star(91,42,17,gold,ink)+woman(101,103,.98)+P('M23 187 Q72 159 85 187 T153 185 M18 195 Q55 170 90 199 T162 190','none',green,1.3)+Array.from({length:12},(_,i)=>C(28+i*11,204+Math.sin(i)*4,1.25,gold)).join('');
 else if(kind==='lovers')art+=woman(59,104,.79,1,pink)+woman(123,107,.79,-1,gold)+P('M83 146Q90 134 97 146Q92 157 90 159Q84 153 83 146Z',pink,ink)+blossom(90,46,10,pink,gold,ink);
 else if(kind==='hermit')art+=P('M104 48Q69 53 51 95L45 209L135 209Q116 189 118 153L122 83Z',green,ink,1.5)+P('M103 50 Q77 60 72 91Q87 84 92 105Q105 111 117 78Z',paper,ink,1.15)+P('M72 110Q89 138 60 201M111 123 Q95 157 114 201M91 110Q78 151 90 209','none',gold,1.4)+L(50,112,50,208,ink,2)+R(24,88,31,39,paper,ink,2)+P('M24 89L40 76L55 89M24 127L40 137L55 127','none',ink,1.5)+star(40,107,11,gold,ink);
 else art+=woman(90,110,.95)+genericSymbol(90,46,gold,ink);
 return art;
}
const p1=['#f2dfb4','#483326','#b86d5e','#72806a','#c89c52'];
const posterBack=()=>svg(R(0,0,180,280,p1[0])+R(7,7,166,266,'none',p1[1],5)+R(11,11,158,258,'none',p1[4],5)+borderOrbits(90,140,60,p1[0],p1[1],p1[4])+star(90,140,30,p1[4],p1[1])+C(90,140,12,p1[2],p1[1])+vine(18,253,1,p1)+vine(162,253,-1,p1)+group(vine(18,253,1,p1)+vine(162,253,-1,p1),'rotate(180 90 140)')+T(90,31,'V A N X I A N G',p1[1],7)+group(T(90,31,'V A N X I A N G',p1[1],7),'rotate(180 90 140)'),'黄道肖像牌背');
const posterFront=card=>svg(R(0,0,180,280,p1[0])+R(6,6,168,268,'none',p1[1],4)+P('M16 230V90Q16 21 90 21Q164 21 164 90V230Z','#e9d0a2',p1[1],1.15)+portraitFigure(labs(card)[3],p1)+vine(15,231,1,p1)+vine(165,231,-1,p1)+R(20,232,140,36,p1[0],p1[4],10)+label(card,246,p1[1]),card.name||'Tarot poster');

// A2: botanical folio — forms are botanical, no reused portrait figure.
const p2=['#f5ead4','#294c47','#8d6eab','#769583','#ce9d55'];
function iris(x,y,s,p,twist=0){
 const [paper,ink,petal,green,gold]=p;
 return group(P('M0 29Q-10 0 3 -22','none',green,2)+leaf(-3,20,45,green,ink)+leaf(1,17,-65,green,ink)
 +P('M2 -12 Q-34 -35 -31 -13Q-22 8 0 1Q-16 -26 0 -36Q15 -35 10 -15Q41 -31 31 -9Q25 7 6 3Q16 26 -2 30Q-15 15 -2 1Z',petal,ink,1.15)
 +P('M-26 -14Q-10 -13 0 1M-1 -29L2 -8M26 -15Q12 -10 6 3M0 7L-2 20','none',paper,1.1)
 +ellipse(2,-2,5,3,gold,ink,.5),`translate(${x} ${y}) rotate(${twist}) scale(${s})`);
}
function plantBranch(x,y,s,p,flip=1){
 const [,ink,accent,green,gold]=p;
 return group(P('M0 0C-25 -45 37 -80 8 -129S17 -180 6 -196','none',green,2.5)+Array.from({length:9},(_,i)=>leaf(5+Math.sin(i)*9,-12-i*19,(i%2?65:-70),green,ink)).join('')+iris(6,-199,.73,p)+blossom(23,-156,6,accent,gold,ink,5),`translate(${x} ${y}) scale(${s*flip} ${s})`);
}
const botBack=()=>svg(R(0,0,180,280,p2[0])+R(6,6,168,268,'none',p2[1],22)+P('M90 15C160 42 158 105 90 140C22 175 20 238 90 265C160 238 158 175 90 140C22 105 20 42 90 15Z','none',p2[3],2.2)+plantBranch(38,244,1.03,p2)+group(plantBranch(38,244,1.03,p2),'rotate(180 90 140)')+ellipse(90,140,27,46,p2[0],p2[3])+iris(90,134,.8,p2)+C(90,186,3,p2[4]),'鸢尾植物纹牌背');
const botFront=card=>{
 const k=labs(card)[3],[paper,ink,purple,green,gold]=p2;
 let a=P('M26 220Q-2 124 22 79T91 35Q156 40 157 123T154 220Z','#e5e8d0',green,1.4);
 if(k==='star')a+=C(90,79,32,paper,green)+star(90,79,23,gold,ink)+Array.from({length:7},(_,i)=>star(39+(i*23)%105,55+(i*37)%97,4,gold)).join('')+plantBranch(55,210,.62,p2)+plantBranch(127,211,.63,p2,-1)+P('M31 221Q68 204 85 226T149 218','none',green,2);
 else if(k==='lovers')a+=P('M34 213C24 148 90 155 74 94S32 56 40 36M146 213C156 148 90 155 106 94S148 56 140 36','none',green,2)+iris(66,112,1.15,p2,-25)+iris(114,112,1.15,p2,25)+leaf(64,189,-40,green,ink)+leaf(116,189,40,green,ink)+P('M90 161 C64 135 50 115 72 108 C86 103 90 120 90 120C90 120 94 103 108 108C130 115 116 135 90 161Z','none',gold,1.3);
 else if(k==='hermit')a+=P('M66 37 C109 66 132 109 111 196 Q82 222 62 194Q45 143 75 99Q105 60 66 37Z',green,ink,1.2)+P('M40 201Q64 110 90 72Q117 132 140 202Z','none',green,2)+R(72,112,36,49,paper,ink,5)+P('M72 112L90 97L108 112M72 161L90 173L108 161','none',ink,1.35)+star(90,136,14,gold,ink)+iris(42,174,.72,p2,-35)+iris(139,179,.66,p2,35);
 else a+=plantBranch(90,222,.95,p2)+genericSymbol(105,73,gold,ink);
 return svg(R(0,0,180,280,paper)+R(6,6,168,268,'none',ink,22)+a+P('M12 237Q51 223 90 237T168 237','none',green,1.5)+label(card,250,ink),card.name||'Botanical tarot');
};
// A3: theatre print — sharp black contour, asymmetric Japanese-inspired scene.
const p3=['#f6ecd6','#231f25','#a03c45','#60585c','#b59252'];
function blackFigure(x,y,s,mir=1,kind='woman'){
 const [,ink,red]=p3;
 const cape=kind==='hermit'?'M0 -39Q-31 -13 -30 26L-49 103Q3 91 45 106L24 -13Z':'M-11 0Q-35 20 -21 48L-46 102Q1 83 47 108Q12 54 28 18L12 0Z';
 return group(P(cape,ink,ink,1.1)+P('M-15 -30Q-11 -46 6 -38Q24 -31 15 -18L10 -8Q5 2 -8 -10L-13 -12Z','#f6ecd6',ink,1)+P('M-14 -34Q-30 -18 -13 -6Q-30 4 -22 21L-8 6L-2 -30Q9 -37 16 -20L28 -6Q30 -43 9 -47Z',ink,ink)+P('M-8 -23 L-1 -23 M0 -19L5 -13 M0 -9L5 -8','none',ink,.85)+P('M-13 8Q-30 34 -12 61M3 11Q-9 52 8 92M17 13Q2 46 29 87','none','#f6ecd6',1.4)+P('M-20 27Q4 44 23 22','none',red,3),`translate(${x} ${y}) scale(${s*mir} ${s})`);
}
function wave(y,ink){return P(`M8 ${y}Q25 ${y-30} 51 ${y-5}T97 ${y-3}T172 ${y-13}`,'none',ink,1.9)}
const theatreBack=()=>{const [paper,ink,red,grey,gold]=p3;
 let q=R(0,0,180,280,ink)+R(8,8,164,264,paper,paper)+P('M8 8H172V81C105 12 32 125 8 88Z',ink,ink)+P('M172 272H8V199C75 268 148 155 172 192Z',ink,ink)+P('M13 62Q101 19 96 96T88 140T92 184Q79 261 167 218','none',red,5)+group(P('M13 62Q101 19 96 96T88 140T92 184Q79 261 167 218','none',red,5),'rotate(180 90 140)')+C(90,140,26,paper,ink,2)+P('M70 140Q90 107 110 140Q90 173 70 140Z',red,ink)+C(90,140,8,ink);
 return svg(q,'剧场黑白线描牌背');
};
function theatreFront(card){
 const k=labs(card)[3],[paper,ink,red,grey,gold]=p3;
 let q=R(0,0,180,280,paper)+R(5,5,170,270,'none',ink)+P('M15 230V20H165V230Z','none',ink,1.2)+P('M17 21H162V65Q130 19 105 65T17 85Z',ink,ink);
 if(k==='star')q+=C(129,101,31,paper,ink,1.3)+star(129,101,23,red,ink)+blackFigure(56,121,1.23)+wave(212,ink)+wave(224,ink)+Array.from({length:5},(_,i)=>C(127-i*9,158+i*8,2,red)).join('');
 else if(k==='lovers')q+=blackFigure(51,119,.99)+blackFigure(125,119,.99,-1)+P('M60 71 Q90 40 120 71 L103 111 Q90 121 77 111Z',red,ink)+P('M69 103 Q90 85 111 103','none',paper,1.3)+wave(223,ink);
 else if(k==='hermit')q+=blackFigure(69,117,1.12,1,'hermit')+P('M106 119L139 101L157 109M139 101V130','none',ink,2)+R(124,130,29,39,red,ink,2)+star(138,149,10,paper)+L(111,136,111,223,ink,2.2)+P('M13 230 L163 210 L163 230Z',ink,ink);
 else q+=blackFigure(68,120,1.15)+genericSymbol(129,106,red,ink);
 return svg(q+R(14,238,152,29,ink)+T(90,248,labs(card)[0],paper,7)+T(90,260,labs(card)[1],paper,9,'Georgia,serif',2),card.name||'Theatre tarot');
}
// A4: Vienna geometric secession / mosaic; geometric figures and modular pattern.
const p4=['#f3e5bd','#353730','#d5aa48','#779b8e','#a9584c'];
function mosaic(x,y,w,h,p){
 const [paper,ink,gold,green,red]=p;
 const sq=7;let q='';
 for(let i=0;i<Math.ceil(w/sq);i++)for(let j=0;j<Math.ceil(h/sq);j++){
  let fill=[gold,green,red,paper,ink][(i*3+j*7+(i*j)%4)%5];
  q+=R(x+i*sq,y+j*sq,Math.min(sq-1,w-i*sq),Math.min(sq-1,h-j*sq),fill);
 }
 return q;
}
function tileBorder(p){const [paper,ink,gold]=p;return R(5,5,170,270,'none',ink)+R(10,10,160,260,'none',gold)+Array.from({length:19},(_,i)=>{let f=i%3===0?gold:paper;return R(13,16+i*13,8,8,f,ink)+R(159,16+i*13,8,8,f,ink)}).join('')}
const tileBack=()=>{const [paper,ink,gold,green,red]=p4;return svg(R(0,0,180,280,paper)+tileBorder(p4)+mosaic(26,22,128,58,p4)+group(mosaic(26,22,128,58,p4),'rotate(180 90 140)')+R(36,92,108,96,gold,ink)+R(47,103,86,74,paper,ink)+C(90,140,32,green,ink)+C(90,140,24,paper,ink)+star(90,140,19,red,ink)+C(90,140,4,gold,ink),'金箔几何牌背')}
function tileFront(card){
 const k=labs(card)[3],[paper,ink,gold,green,red]=p4;
 let q=R(0,0,180,280,paper)+tileBorder(p4)+R(26,22,128,205,gold,ink)+mosaic(31,27,118,41,p4);
 if(k==='star')q+=R(33,77,114,101,green,ink)+C(90,106,35,paper,ink)+star(90,106,26,gold,ink)+P('M36 197H144V220H36Z',green,ink)+Array.from({length:7},(_,i)=>C(43+15*i,183-Math.sin(i)*8,4,paper,ink)).join('')+P('M46 210Q68 160 90 181Q112 158 134 210Z',red,ink);
 else if(k==='lovers')q+=C(73,109,26,paper,ink)+C(107,109,26,paper,ink)+P('M54 132Q68 99 88 143V212H46Z',green,ink)+P('M126 132Q112 99 92 143V212H134Z',red,ink)+mosaic(54,152,27,52,p4)+mosaic(100,152,27,52,p4)+C(90,143,10,gold,ink)+P('M80 116Q90 104 100 116','none',ink,3);
 else if(k==='hermit')q+=C(90,105,30,paper,ink)+P('M90 74Q52 96 51 153L46 212H134L129 153Q128 96 90 74Z',green,ink)+P('M90 89 Q67 108 77 134H104Q114 108 90 89Z',paper,ink)+mosaic(67,149,45,62,p4)+R(115,114,29,35,red,ink)+star(129.5,131.5,10,paper)+L(118,152,118,216,ink,2.4);
 else q+=R(43,82,94,115,green,ink)+genericSymbol(90,139,gold,ink)+mosaic(44,200,92,20,p4);
 return svg(q+R(26,238,128,31,ink)+T(90,250,labs(card)[0],paper,7,'Georgia,serif',2)+T(90,262,labs(card)[1],paper,8.7,'Georgia,serif',1.8),card.name||'Secession tarot');
}
const selector=id=>`.sample[data-variant='${id}']`;
function css(id,p,kind){
 const s=selector(id),[paper,ink,a,b,g]=p;
 const base=`${s}{--paper:${paper};--ink:${ink};--accent:${a};--secondary:${b};--gold:${g};background:${paper};color:${ink};font-family:Georgia,'Noto Serif SC','Songti SC',serif;text-shadow:none;border:1px solid ${ink}}
 ${s} .demo-page{background:${paper};color:${ink};padding:18px;box-sizing:border-box;position:relative;overflow:hidden;display:block}
 ${s} .demo-header{font-size:12px;letter-spacing:.14em;position:relative;display:flex;justify-content:space-between;padding:12px 4px;border-bottom:1px solid ${ink};color:${ink}}
 ${s} .demo-hero h1,${s} .demo-hero h2,${s} .demo-hero h3{font-family:Georgia,'Noto Serif SC','Songti SC',serif;font-weight:500;color:${ink};line-height:1.15}
 ${s} .demo-hero p{font-size:12px;color:${ink};line-height:1.6}
 ${s} .demo-choices{gap:8px;position:relative}
 ${s} .choice{box-sizing:border-box;color:${ink};border:1px solid ${b};background:${paper};padding:11px;position:relative;overflow:hidden}
 ${s} .choice strong,${s} .choice h3{color:${ink};font-family:Georgia,'Noto Serif SC','Songti SC',serif}
 ${s} .deck-card{background:transparent;box-shadow:0 3px 7px ${ink}33;border:none;border-radius:0;overflow:hidden;padding:0;}
 ${s} .deck-card svg{display:block;width:100%;height:100%;object-fit:contain}
 ${s} .demo-cards{padding:8px 0;gap:8px}
 ${s} .demo-actions button{border-radius:0;background:${ink};color:${paper};border:1px solid ${ink};letter-spacing:.09em;padding:9px 14px}
 ${s} .demo-actions button+button{background:transparent;color:${ink}}
 `;
 if(kind===1)return base+`${s} .demo-page{border:9px double ${g};background:radial-gradient(ellipse at 50% 25%,#f9ebc8 0 29%,transparent 29.4%),linear-gradient(135deg,#ead4a6,${paper})}
 ${s} .demo-hero{position:relative;grid-template-columns:minmax(0,1fr) minmax(76px,122px);display:grid;border:2px solid ${b};border-radius:48% 48% 12px 12px / 69% 69% 10px 10px;min-height:132px;padding:34px 16px 13px;text-align:center;background:radial-gradient(circle at 50% 24%,transparent 0 23px,${g} 24px 25px,transparent 26px 30px,${g}55 31px,transparent 32px)}
 ${s} .demo-hero p{margin-inline:auto;max-width:29rem}
 ${s} .demo-hero:before{content:'✹ ◇ ✹';position:absolute;top:8px;left:50%;transform:translateX(-50%);pointer-events:none;color:${a};letter-spacing:.25em}
 ${s} .demo-choices{display:grid;grid-template-columns:1fr 1fr;margin-top:10px}
 ${s} .choice{border:3px double ${g};border-radius:48% 48% 5px 5px / 16px 16px 5px 5px;background:#ead2ab;text-align:center}
 ${s} .choice:before{content:'✿';display:block;color:${a};font-size:17px}
 ${s} .demo-cards{justify-content:center;border-bottom:3px double ${g};margin-bottom:11px}`;
 if(kind===2)return base+`${s} .demo-page{background:linear-gradient(90deg,${b}33 0 7px,transparent 7px calc(100% - 7px),${b}33 calc(100% - 7px)),${paper};padding:20px 16px}
 ${s} .demo-header{border:0;color:${b};padding-bottom:6px}
 ${s} .demo-hero{border:0;border-left:2px solid ${b};padding:12px 18px 9px 12px;text-align:left;background:radial-gradient(ellipse at 95% 20%,${a}22,transparent 45%)}
 ${s} .demo-hero:after{content:'❧';position:absolute;right:16px;top:48px;color:${b};font-size:36px;opacity:.6}
 ${s} .demo-choices{display:flex;flex-direction:column;margin-top:12px}
 ${s} .choice{border:0;border-radius:0 30px 30px 0;background:#dce0c8;text-align:left;padding-left:16px}
 ${s} .choice:nth-child(2){background:#e7dce7;border-radius:30px 0 0 30px;padding-left:24px}
 ${s} .choice:after{content:'❦';position:absolute;right:14px;top:0px;font-size:27px;color:${b}}
 ${s} .demo-cards{justify-content:flex-start;border-top:1px solid ${b};margin-top:12px}
 ${s} .demo-actions button{border-radius:99px;background:${ink};color:${paper}}
 ${s} .demo-actions button+button{background:transparent;color:${ink}}`;
 if(kind===3)return base+`${s}{background:${ink};color:${paper};font-family:Georgia,'Noto Serif SC',serif}
 ${s} .demo-page{background:${paper};border-left:12px solid ${ink};border-right:3px solid ${ink};padding:10px 12px 16px}
 ${s} .demo-header{letter-spacing:.24em;border-bottom:3px solid ${ink};text-transform:uppercase}
 ${s} .demo-hero{position:relative;border:none;padding:13px 10px 9px 4px;text-align:left;background:none;min-height:116px}
 ${s} .demo-hero:before{content:'';position:absolute;right:-23px;top:2px;width:90px;height:86px;background:${ink};border-radius:50% 0 15% 90%;clip-path:polygon(0 0,100% 0,100% 100%,70% 65%,40% 58%)}
 ${s} .demo-hero h1,${s} .demo-hero h2,${s} .demo-hero h3{position:relative;font-weight:700;letter-spacing:-.03em;max-width:83%}
 ${s} .demo-choices{display:grid;grid-template-columns:1.2fr .8fr}
 ${s} .choice{background:${ink};color:${paper};border:0;padding:9px}
 ${s} .choice strong,${s} .choice h3,${s} .choice p{color:${paper}}
 ${s} .choice:nth-child(2){background:${a};transform:translateY(9px)}
 ${s} .demo-cards{margin-top:19px;border-top:4px solid ${ink};justify-content:flex-end}
 ${s} .demo-actions button{background:${a};border:1px solid ${a}}
 ${s} .demo-actions button+button{color:${ink};border-color:${ink}}`;
 return base+`${s} .demo-page{background:${paper};border:7px solid ${ink};padding:9px;background-image:linear-gradient(90deg,${g}1a 0 1px,transparent 1px),linear-gradient(0deg,${g}1a 0 1px,transparent 1px);background-size:13px 13px}
 ${s} .demo-header{background:${ink};color:${paper};padding:7px;border:0;font-family:Georgia,serif;letter-spacing:.27em}
 ${s} .demo-hero{padding:11px 9px;background:#e2ba76;border:3px double ${ink};text-align:center;margin-top:6px}
 ${s} .demo-hero h1,${s} .demo-hero h2,${s} .demo-hero h3{font-family:'Times New Roman','Noto Serif SC',serif;letter-spacing:.07em;font-weight:700}
 ${s} .demo-choices{display:grid;grid-template-columns:1fr 1fr;gap:3px;margin-top:5px}
 ${s} .choice{background:${b};border:3px solid ${ink};text-align:center;border-radius:0;padding:10px 4px}
 ${s} .choice:nth-child(2){background:#9a493b;color:#fff5dd}
 ${s} .choice:nth-child(2) strong,${s} .choice:nth-child(2) h3,${s} .choice:nth-child(2) span{color:#fff5dd}
 ${s} .choice:before{content:'◈';display:block;color:${ink};font-size:21px;line-height:1}
 ${s} .demo-cards{background:${paper};border:2px solid ${ink};justify-content:space-around;margin-top:7px;padding:7px}
 ${s} .demo-actions{background:${paper};padding:9px 4px;margin-top:5px;border-top:3px solid ${ink}}
 ${s} .demo-actions button{background:${ink};border-color:${ink};font-weight:bold}`;
}
const goldSafe=c=>c;
export const family={id:'nouveau',name:'新艺术运动',variants:[
 {id:'nouveau-1',name:'黄道肖像 · Zodiac Salon',concept:'巴黎海报：以金色光轮、卷发、窄拱构成情绪邀请；花束与饰边包围舞台。',palette:p1,font:'Georgia + 宋体；高对比衬线大标题',layout:'封套式海报，正中光轮，双拱形入口',texture:'石版套色纸、细金线、扇形星位',back:'双向对称黄道光轮与矢车菊藤',front:'长发人物、圆轮、连续线；星星/恋人/隐士均独立构图',css:css('nouveau-1',p1,1),renderBack:posterBack,renderFront:posterFront},
 {id:'nouveau-2',name:'鸢尾图鉴 · Iris Folio',concept:'植物习作与装饰纹样：让真实生长的茎叶接管构图，不使用人物牌。',palette:p2,font:'Georgia + 宋体；低密度图鉴小字',layout:'窄边框、左对齐题记、流线型纵向双入口',texture:'淡纸底、鸢尾瓣、叶脉、墨绿细线',back:'两株交织鸢尾与梭形中轴',front:'植物叙事：星花与水、双花相交、叶间灯笼',css:css('nouveau-2',p2,2),renderBack:botBack,renderFront:botFront},
 {id:'nouveau-3',name:'暗红剧场 · Théâtre Noir',concept:'英法新艺术运动中的黑白版画与剧场印刷品，借高反差剪影和非对称留白营造戏剧性。',palette:p3,font:'Georgia Bold + 宋体；大字号强黑白对比',layout:'偏左标题，右上剪影装饰，错层不等宽入口',texture:'黑墨实块、单色套红、曲线版画',back:'黑白翻转剪影、红色双弧与中心眼形纹',front:'黑白人物剪影剧场：星、双人幕、执灯隐士',css:css('nouveau-3',p3,3),renderBack:theatreBack,renderFront:theatreFront},
 {id:'nouveau-4',name:'金箔拼嵌 · Secession Tiles',concept:'1890年代末至20世纪初维也纳分离派，将花体曲线转译为砖块、方格与几何符号。',palette:p4,font:'Times New Roman + 宋体；宽字距横向铭牌',layout:'硬边网格，矩形展框，等宽图块入口',texture:'金箔拼贴、三色方块、缝线与几何圆',back:'双色方格砖、镜像金箔与几何星印',front:'模块化图像：几何星、交叠双人、拼贴灯与隐士',css:css('nouveau-4',p4,4),renderBack:tileBack,renderFront:tileFront}
]};
