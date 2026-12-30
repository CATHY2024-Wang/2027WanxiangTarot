// Original two-plate relief illustrations for the Wanxiang print edition.
const PAPER='#f3eddf';
const INK='#2448a5';
const DARK='#20231f';
const RED='#e63c29';
const YELLOW='#f2c928';
const ASSET='/assets/riso/';
const bitmap=(file,x,y,w,h,fit='xMidYMid meet')=>`<image href="${ASSET}${file}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${fit}"/>`;
const DUST='#dcdbe6';
const WHITE='#faf4e9';
const esc=v=>String(v??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
const R=(x,y,w,h,fill='none',stroke='none',sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const C=(x,y,r,fill='none',stroke='none',sw=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const E=(x,y,rx,ry,fill='none',stroke='none',sw=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const L=(a,b,c,d,col=INK,w=1)=>`<path d="M${a} ${b}L${c} ${d}" stroke="${col}" stroke-width="${w}" stroke-linecap="square" fill="none"/>`;
const P=(path,fill='none',stroke='none',sw=1)=>`<path d="${path}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
const G=(t,inside,attrs='')=>`<g transform="${t}" ${attrs}>${inside}</g>`;
const txt=(x,y,v,size,col=INK,weight=700,align='start')=>`<text x="${x}" y="${y}" fill="${col}" font-family="IBM Plex Mono,Arial,'Noto Sans SC',sans-serif" font-size="${size}" font-weight="${weight}" text-anchor="${align}">${esc(v)}</text>`;
const pretty=d=>d.replace(/></g,'>\n<');
const svg=(d,label,wide=false)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${wide?'600 390':'240 360'}" role="img" aria-label="${esc(label)}" preserveAspectRatio="xMidYMid meet">
${pretty(d)}
</svg>`;
const twinkle=(x,y,r,fill=RED)=>{
 let pts=[];
 for(let n=0;n<16;n++){const a=n*Math.PI/8-Math.PI/2,d=n%2?r*.22:r;pts.push(`${(x+Math.cos(a)*d).toFixed(2)},${(y+Math.sin(a)*d).toFixed(2)}`)}
 return `<polygon points="${pts.join(' ')}" fill="${fill}"/>`;
};
function dotScreen(x,y,w,h,col=INK,step=5,opacity=.35){
 let d='';for(let iy=0;iy<=h;iy+=step)d+=`M${x} ${y+iy}h${w}`;
 return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${step*.31}" stroke-linecap="round" stroke-dasharray=".01 ${step}" opacity="${opacity}"/>`;
}
const reg=(x,y,c=INK)=>C(x,y,3.1,'none',c,.65)+L(x-6,y,x+6,y,c,.65)+L(x,y-6,x,y+6,c,.65);
const center=(inside)=>G('translate(120 180)',inside);
const radial=(n,shape)=>Array.from({length:n},(_,i)=>G(`rotate(${360*i/n})`,shape)).join('');
const twin=(shape)=>shape+G('rotate(180)',shape);
const mirrored=(s)=>s+G('scale(-1 1)',s)+G('scale(1 -1)',s)+G('scale(-1 -1)',s);
function jewel(x,y,col=RED){return P(`M${x} ${y-5}l5 5-5 5-5-5z`,col)}
function backCorner(){
 let d='';
 d+=P('M11 35V11H35 M14 33V14H33','none',INK,1.2);
 d+=P('M17 29V17H29L17 29Z',RED);
 d+=P('M22 21 C37 20 44 35 36 47 C32 53 22 54 19 62','none',INK,1.3);
 d+=P('M20 64C19 51 29 46 32 46 C34 55 28 62 20 64Z',INK);
 d+=P('M42 36C38 31 39 23 45 19 C50 28 47 34 42 36Z',RED);
 d+=P('M29 28C34 29 39 34 36 40L26 34Z',INK);
 d+=C(18,41,2,INK);
 d+=C(38,17,1.3,RED);
 d+=C(44,47,2.5,'none',RED,1.2);
 d+=L(12,32,12,66,INK,.6);
 d+=L(32,12,66,12,INK,.6);
 d+=jewel(51,19,INK);
 d+=jewel(19,72,RED);
 d+=reg(10,10,INK);
 d+=P('M54 25q5 7 12 6q-4 -9 -12 -6Z',RED);
 d+=P('M25 79q7 -5 6 -12q-9 4 -6 12Z',INK);
 return d;
}
function edgeMark(x,y,angle=0){
 return G(`translate(${x} ${y}) rotate(${angle})`,
   R(-6,-2,12,4,PAPER)+
   L(-8,0,8,0,INK,.8)+
   C(0,0,2,RED)+
   C(-9,0,.9,INK)+C(9,0,.9,INK));
}
function printBorder(){
 let d=R(0,0,240,360,PAPER);
 // Five nested straight-line impressions alternate paper and ink.
 d+=R(5,5,230,350,'none',INK,2.1);
 d+=R(9,9,222,342,'none',RED,.7);
 d+=R(13,13,214,334,'none',INK,1.1);
 d+=R(23,23,194,314,'none',INK,2.3);
 d+=R(28,28,184,304,'none',RED,.8);
 d+=R(31,31,178,298,'none',INK,.8);
 d+=R(33,33,174,294,'none',INK,.45);
 d+=backCorner();
 d+=G('translate(240 0) scale(-1 1)',backCorner());
 d+=G('translate(0 360) scale(1 -1)',backCorner());
 d+=G('translate(240 360) scale(-1 -1)',backCorner());
 d+=Array.from({length:12},(_,i)=>C(44+i*13.8,15,1.5,INK)+C(44+i*13.8,345,1.5,INK)).join('');
 d+=Array.from({length:19},(_,i)=>C(16,55+i*13.9,1.5,RED)+C(224,55+i*13.9,1.5,RED)).join('');
 d+=edgeMark(120,24);
 d+=edgeMark(120,336);
 d+=edgeMark(24,180,90);
 d+=edgeMark(216,180,90);
 d+=P('M36 82L36 278M204 82L204 278','none',INK,.7);
 d+=P('M39 92L39 268M201 92L201 268','none',RED,.7);
 d+=dotScreen(40,88,8,184,RED,3.8,.38);
 d+=dotScreen(192,88,8,184,RED,3.8,.38);
 return d;
}
function printRosette(){
 // Every ornamental layer has mirror or rotational symmetry. The coral plate is
 // offset symmetrically from the blue plate, rather than leaking information when reversed.
 let d='';
 d+=P('M0 -145L77 -85L77 85L0 145L-77 85L-77 -85Z',PAPER,INK,1.3);
 d+=P('M0 -133L68 -79L68 79L0 133L-68 79L-68 -79Z',INK);
 d+=P('M0 -125L61 -74L61 74L0 125L-61 74L-61 -74Z',PAPER);
 d+=P('M0 -117L54 -68L54 68L0 117L-54 68L-54 -68Z','none',RED,.9);
 d+=E(0,0,63,87,'none',INK,1.2);
 d+=E(0,0,57,82,'none',RED,1);
 d+=E(0,0,52,76,'none',INK,.65);
 d+=E(0,0,46,70,'none',INK,1);
 d+=twin(P('M0 -113L17 -93L0 -73L-17 -93Z',RED)+P('M0 -105L10 -93L0 -81L-10 -93Z',PAPER));
 d+=twin(P('M0 -110V-90M-6 -100H6','none',INK,.65));
 d+=mirrored(P('M9 -76Q24 -95 45 -65Q27 -66 9 -76Z',INK)+P('M12 -77L34 -75','none',PAPER,.6));
 d+=mirrored(P('M-43 -54Q-18 -67 -4 -46Q-29 -46 -43 -54Z',RED));
 d+=mirrored(P('M-48 -40Q-24 -46 -16 -26Q-37 -24 -48 -40Z',INK));
 d+=mirrored(P('M-58 -16Q-44 -21 -34 -12Q-47 -6 -58 -16Z',RED));
 d+=C(0,0,50,PAPER,INK,2);
 d+=C(0,0,46,'none',RED,1.4);
 d+=C(0,0,42,INK);
 d+=C(0,0,38,PAPER);
 d+=radial(16,P('M0 -37L3.6 -29L0 -22L-3.6 -29Z',INK));
 d+=radial(16,C(0,-40,.8,PAPER));
 d+=C(0,0,24,RED);
 d+=C(0,0,20,PAPER);
 d+=radial(8,P('M0 -21C8 -16 7 -10 0 -5C-7 -10 -8 -16 0 -21Z',INK));
 d+=C(0,0,12,RED);
 d+=C(0,0,9.5,PAPER);
 d+=twinkle(0,0,8,INK);
 d+=twin(P('M-18 108Q0 80 18 108Q0 132 -18 108Z',INK));
 d+=twin(C(0,108,4.5,RED));
 d+=twin(twinkle(0,141,9,RED));
 d+=twin(C(0,141,2,INK));
 d+=twin(P('M-29 104Q-41 91 -43 79 Q-30 82 -29 104Z',RED));
 d+=twin(P('M29 104Q41 91 43 79 Q30 82 29 104Z',RED));
 return d;
}
// V3: a calibrated circular mark, a deliberate amount of ink surrounded by paper.
// The ticks are real individually placed geometry (not source padding).
function compassPlate(){
 const O='translate(120 180)';
 let d='';
 d+=R(0,0,240,360,PAPER);
 d+=R(9,9,222,342,'none',DARK,.7);
 d+=R(13,13,214,334,'none',DARK,.3);
 // Cropping lines and four sparse mirrored corner ornaments.
 const corner=R(18,18,12,1.2,DARK)+R(18,18,1.2,12,DARK)+R(21,21,3.5,3.5,RED)+L(18,33,31,20,DARK,.45);
 d+=corner;
 d+=G('translate(240 0) scale(-1 1)',corner);
 d+=G('translate(0 360) scale(1 -1)',corner);
 d+=G('translate(240 360) scale(-1 -1)',corner);
 d+=L(120,32,120,328,DARK,.55);
 d+=L(32,180,208,180,DARK,.55);
 d+=C(120,180,82,PAPER,DARK,1);
 d+=C(120,180,77,'none',DARK,.6);
 // Graduated outer registration marks. Twelve index marks are longer, with
 // sixty minute intervals between them. They read as an instrument dial.
 for(let i=0;i<72;i++){
   const a=i*Math.PI/36;
   const inner=i%6===0?70:75;
   d+=L(120+inner*Math.cos(a),180+inner*Math.sin(a),
        120+80*Math.cos(a),180+80*Math.sin(a),DARK,i%6===0?1.1:.42);
 }
 d+=C(120,180,64,PAPER,DARK,.85);
 d+=C(120,180,60,INK);
 d+=C(120,180,52,PAPER);
 d+=C(120,180,42,'none',DARK,.6);
 d+=C(120,180,24,YELLOW);
 d+=P('M120 160L140 180L120 200L100 180Z',DARK);
 d+=P('M120 170L130 180L120 190L110 180Z',PAPER);
 // The generated square was made symmetric by a 180° repeat of one half.
 d+=bitmap('back-symmetric.png',56,116,128,128);
 // Paired overprint offsets are in opposite directions, preserving the 180°
 // invariance required for an anonymous card back.
 d+=C(120.65,180,61,'none',RED,.65);
 d+=C(119.35,180,61,'none',RED,.65);
 // A discrete inner analog index. Small enough not to compete with the mark.
 for(let i=0;i<24;i++){
   const a=i*Math.PI/12, x=120+66*Math.cos(a),y=180+66*Math.sin(a);
   d+=C(x,y,i%6===0?1.5:.7,DARK);
 }
 d+=R(113,40,14,14,RED);
 d+=R(113,306,14,14,RED);
 d+=R(117,44,6,6,PAPER);
 d+=R(117,310,6,6,PAPER);
 d+=L(94,47,108,47,DARK,.5);
 d+=L(132,47,146,47,DARK,.5);
 d+=L(94,313,108,313,DARK,.5);
 d+=L(132,313,146,313,DARK,.5);
 d+=C(120,47,1.5,DARK);
 d+=C(120,313,1.5,DARK);
 return d;
}
export function renderBack(){
 return svg(compassPlate(),'万象塔罗 · 对称坐标印版');
}

const MAJORS=[
 ['愚人','THE FOOL'],
 ['魔术师','THE MAGICIAN'],
 ['女祭司','THE HIGH PRIESTESS'],
 ['皇后','THE EMPRESS'],
 ['皇帝','THE EMPEROR'],
 ['教皇','THE HIEROPHANT'],
 ['恋人','THE LOVERS'],
 ['战车','THE CHARIOT'],
 ['力量','STRENGTH'],
 ['隐者','THE HERMIT'],
 ['命运之轮','WHEEL OF FORTUNE'],
 ['正义','JUSTICE'],
 ['倒吊人','THE HANGED MAN'],
 ['死神','DEATH'],
 ['节制','TEMPERANCE'],
 ['恶魔','THE DEVIL'],
 ['高塔','THE TOWER'],
 ['星星','THE STAR'],
 ['月亮','THE MOON'],
 ['太阳','THE SUN'],
 ['审判','JUDGEMENT'],
 ['世界','THE WORLD']
];
const SUITS={
 WANDS:{name:'权杖',en:'WANDS',symbol:'wand',no:0},
 CUPS:{name:'圣杯',en:'CUPS',symbol:'cup',no:1},
 SWORDS:{name:'宝剑',en:'SWORDS',symbol:'sword',no:2},
 PENTACLES:{name:'星币',en:'PENTACLES',symbol:'coin',no:3}
};
const RANKS=['','王牌','二','三','四','五','六','七','八','九','十','侍从','骑士','王后','国王'];
const ENR=['','ACE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE','TEN','PAGE','KNIGHT','QUEEN','KING'];
const rankCodes={ACE:1,PAGE:11,KNIGHT:12,QUEEN:13,KING:14};
function readCard(c={}){
 const id=String(c.id||'').toUpperCase();
 const m=id.match(/^MAJOR[_-](\d\d?)$/);
 if(m&&MAJORS[+m[1]])return {major:true,n:+m[1],name:c.name||MAJORS[+m[1]][0],en:MAJORS[+m[1]][1]};
 const s=id.match(/^(WANDS|CUPS|SWORDS|PENTACLES)[_-](.+)$/);
 if(s){const n=rankCodes[s[2]]||Number(s[2]);if(n>=1&&n<=14)return {major:false,n,suit:SUITS[s[1]],name:c.name||SUITS[s[1]].name+RANKS[n],en:ENR[n]+' OF '+SUITS[s[1]].en};}
 const needle=(String(c.name||'')+' '+String(c.english||'')).toUpperCase();
 const n=MAJORS.findIndex(a=>needle.includes(a[0])||needle.includes(a[1]));
 return {major:true,n:n>=0?n:0,name:c.name||MAJORS[n>=0?n:0][0],en:MAJORS[n>=0?n:0][1]};
}
const mountains=()=>P('M21 276L77 157L113 217L161 117L220 276Z',INK)+P('M21 276L91 204L136 269L182 195L220 276Z',RED)+P('M161 117L140 178L157 166L176 183Z',PAPER);
const hills=()=>P('M20 278Q68 210 120 253T220 236V281H20Z',INK)+P('M20 281Q75 250 128 279T220 258V286H20Z',RED);
const water=()=>P('M20 248Q60 226 100 247T180 245T220 244V280H20Z',INK)+P('M20 260Q70 242 112 260T220 258','none',PAPER,1.8)+P('M20 272Q70 254 112 272T220 270','none',PAPER,1.8);
const rays=(x,y,r,col=RED)=>G(`translate(${x} ${y})`,radial(16,L(0,r+4,0,r+14,col,1.6)));
const sun=(x,y,r,col=RED)=>C(x,y,r,col)+C(x,y,r*.77,'none',PAPER,.8)+rays(x,y,r,col);
const moon=(x,y,r,col=INK)=>P(`M${x+r*.4} ${y-r} A${r} ${r} 0 1 0 ${x+r*.4} ${y+r} A${r*.82} ${r*.9} 0 0 1 ${x+r*.4} ${y-r}Z`,col);
function wings(x,y,s=1){return G(`translate(${x} ${y}) scale(${s})`,
 P('M0 0 C-8 -28 -59 -58 -75 -31 Q-47 9 -12 24L0 0Z',RED)+
 P('M0 0 C8 -28 59 -58 75 -31 Q47 9 12 24L0 0Z',RED)+
 P('M-65 -31L-10 13 M-53 -12L-11 16 M65 -31L10 13 M53 -12L11 16','none',PAPER,1.2));}
function figure(x,y,s=1,col=INK,pose=0){
 // Three silkscreen figure glyphs, drawn in distinct poses. Ink reserves create fold/facial depth.
 const reach=pose===2,raised=pose===1;
 const arms=raised?'M-13 -5Q-34 -17 -38 -37M13 -5Q34 -17 38 -37':reach?'M-13 -5L-33 5L-47 -8M13 -5L34 -23L46 -36':'M-14 -6L-29 14L-23 25M14 -6L29 14L23 25';
 const silhouette=reach?'M-12 -15L-23 11L-32 39L-6 46L27 35L21 9L13 -15Z':'M-13 -15L-22 7L-30 38Q0 54 30 38L22 7L13 -15Z';
 let d=C(0,-29,14,PAPER,INK,1.8)+P('M-13 -33Q-8 -46 7 -43L15 -26L4 -31L-13 -21Z',col);
 d+=P(silhouette,col)+P(arms,'none',DARK,4.2);
 d+=P(reach?'M-12 43L-23 66M11 45L28 63':'M-11 46L-18 67M11 46L18 67','none',INK,4.4);
 d+=P(reach?'M-27 67H-16M23 64H35':'M-23 67H-12M12 67H23','none',RED,3.5);
 d+=P('M-9 -8L7 -3L-2 36M-15 11L-22 36M14 11L22 36','none',PAPER,1.3);
 d+=P('M-17 12L-21 32L-8 37L-4 17Z',col===INK?DARK:INK,'none',0);
 d+=P('M-7 -24h3m7 0h3M-2 -19q3 2 6 0','none',INK,1.25);
 d+=Array.from({length:5},(_,i)=>L(-17+i*2,28,-15+i*2,33,PAPER,.45)).join('');
 return G(`translate(${x} ${y}) scale(${s})`,d);
}
function profile(x,y,dir,col){
 return G(`translate(${x} ${y}) scale(${dir} 1)`,
   P('M-8 55L-36 47V4C-41 -10 -36 -32 -23 -47Q8 -71 30 -44C42 -30 41 -13 27 0L36 10L22 16L20 33L4 36L7 55Z',col)+
   P('M-25 -41Q-40 -15 -24 2Q-17 -8 -18 -20L-7 -33Q10 -18 28 -17L30 -44Q8 -69 -25 -41Z',DARK)+
   P('M13 -13L23 -12M16 24Q11 31 4 30','none',PAPER,1.6));
}
function lantern(x,y,s=1){return G(`translate(${x} ${y}) scale(${s})`,
 R(-16,-22,32,40,RED,INK,1.8)+
 R(-11,-16,22,27,PAPER,INK,1)+
 P('M-16 -22L0 -35L16 -22M0 -35V-43M-16 18H16','none',INK,2)+
 twinkle(0,-2,12,RED));}
function wreath(x,y,rx,ry){return G(`translate(${x} ${y}) scale(${rx/50} ${ry/50})`,
 E(0,0,49,49,'none',INK,2)+
 radial(16,P('M0 -49Q-12 -57 -10 -66Q2 -66 0 -49Z',RED)+P('M0 -49Q12 -57 10 -66Q-2 -66 0 -49Z',INK)));
}
function crown(x,y,s=1){return G(`translate(${x} ${y}) scale(${s})`,
 P('M-31 -5L-38 -35L-12 -19L0 -43L12 -19L38 -35L31 -5Z',RED,INK,1.7)+
 R(-31,-5,62,8,INK)+
 C(0,-18,3,PAPER)+C(-22,-15,2,PAPER)+C(22,-15,2,PAPER));
}
function throne(){return R(70,111,100,133,INK)+R(79,120,82,115,PAPER,INK,1.5)+R(58,233,124,13,RED)+R(61,246,11,28,INK)+R(168,246,11,28,INK);}
function wand(x,y,s=1,col=INK){return G(`translate(${x} ${y}) scale(${s})`,
 P('M-3 31L-4 -34L3 -39L5 31Z',col)+
 P('M1 -23Q23 -37 17 -11Q12 -3 1 -10Z',RED)+
 P('M0 5Q-22 -12 -18 9Q-7 20 0 15Z',RED)+
 L(-2,24,1,-25,PAPER,.8));}
function cup(x,y,s=1,col=INK){return G(`translate(${x} ${y}) scale(${s})`,
 P('M-23 -30H23L18 -7Q13 10 0 9Q-13 10 -18 -7Z',col)+
 E(0,-30,23,5,RED)+
 E(0,-30,17,2,PAPER)+
 R(-3,7,6,21,RED)+
 P('M-15 28H15L21 34H-21Z',col)+
 L(-13,-19,-10,-8,PAPER,1.3));}
function sword(x,y,s=1,col=INK){return G(`translate(${x} ${y}) scale(${s})`,
 P('M0 -42L9 5L0 22L-9 5Z',col)+
 L(0,-33,0,8,PAPER,1.2)+
 R(-19,17,38,5,RED)+
 R(-4,21,8,18,col)+
 C(0,42,5,RED));}
function coin(x,y,s=1,col=INK){return G(`translate(${x} ${y}) scale(${s})`,
 C(0,0,27,col)+C(0,0,23,'none',PAPER,1)+C(0,0,18,RED)+
 P('M0 -16L5 0L17 0L7 7L10 18L0 10L-10 18L-7 7L-17 0L-5 0Z',PAPER)+
 radial(12,C(0,-21,.7,PAPER)));}
const symbolFns={wand,cup,sword,coin};
function starField(){
 let d='';
 [[45,96,7],[78,80,9],[173,86,9],[196,126,7],[35,151,6],[193,176,5],[152,75,5]].forEach(([x,y,r])=>d+=twinkle(x,y,r,INK));
 return d;
}
function majorScene(n){
 let a='';
 switch(n){
  case 0:
   a+=mountains()+sun(182,107,20);
   a+=P('M20 282L20 240L73 192L127 235L149 281Z',DARK);
   a+=figure(98,182,.9,RED,2)+wand(154,160,.76);
   a+=P('M126 259Q140 242 157 247L165 257L173 248L174 272H126Z',PAPER,INK,1.8);
   a+=C(166,257,2,INK)+twinkle(157,112,9);
   break;
  case 1:
   a+=C(120,147,63,'none',INK,1.4)+E(120,147,50,66,'none',RED,1.4);
   a+=P('M94 103Q120 78 146 103Q120 128 94 103Z','none',RED,2);
   a+=figure(120,163,.95,INK,1)+R(35,238,170,14,RED)+R(43,252,154,24,INK);
   a+=wand(56,225,.42)+cup(96,222,.42)+sword(138,218,.42)+coin(179,221,.49);
   break;
  case 2:
   a+=R(28,83,28,182,INK)+R(184,83,28,182,RED);
   a+=txt(42,104,'B',12,PAPER,800,'middle')+txt(198,104,'J',12,PAPER,800,'middle');
   a+=moon(120,113,36,INK)+figure(120,172,1.05,RED);
   a+=P('M86 241H154L147 256H93Z',PAPER,INK,1.5)+L(120,241,120,254,INK,1);
   a+=twinkle(120,81,10,RED)+water();
   break;
  case 3:
   a+=hills()+wreath(120,168,63,68)+figure(120,174,1,RED)+crown(120,122,.72);
   a+=cup(182,250,.55)+Array.from({length:7},(_,i)=>wand(31+i*8,238+i%2*8,.36)).join('');
   break;
  case 4:
   a+=mountains()+throne()+figure(120,186,.96,RED)+crown(120,134,.77)+wand(189,201,1.03);
   a+=coin(53,235,.65)+C(120,96,16,'none',RED,1.5);
   break;
  case 5:
   a+=P('M27 277V151Q27 81 120 81Q213 81 213 151V277Z',INK)+P('M48 277V151Q48 103 120 103Q192 103 192 151V277Z',PAPER);
   a+=figure(120,178,.9,RED)+crown(120,131,.65)+wand(183,172,.7);
   a+=figure(61,235,.42,INK)+figure(179,235,.42,INK);
   a+=P('M77 267L159 220M163 267L81 220','none',RED,4);
   break;
  case 6:
   a+=sun(120,101,22)+wings(120,141,.75);
   a+=profile(73,193,1,INK)+profile(166,193,-1,RED);
   a+=P('M120 180C133 161 154 183 142 202L120 222L98 202C86 183 107 161 120 180Z',PAPER,INK,1.7);
   a+=P('M23 281Q67 258 86 273T153 269T217 280','none',RED,2);
   a+=P('M33 269Q49 255 55 231M33 269Q20 250 31 239M207 269Q191 255 185 231M207 269Q220 250 209 239','none',INK,1.3);
   a+=P('M33 257Q48 246 48 233Q33 235 33 257Z M207 257Q192 246 192 233Q207 235 207 257Z',RED);
   a+=P('M29 246Q19 230 24 223Q33 230 29 246Z M211 246Q221 230 216 223Q207 230 211 246Z',INK);
   a+=L(120,172,120,154,INK,1.1)+C(120,151,2.4,RED);
   a+=E(120,101,30,30,'none',INK,.7);
   a+=P('M102 101Q120 87 138 101Q120 115 102 101Z','none',INK,1);
   a+=C(120,101,3.1,INK);
   a+=Array.from({length:3},(_,i)=>twinkle(44+i*73,110+(i%2)*13,5,INK)).join('');
   break;
  case 7:
   a+=mountains()+R(55,164,130,62,INK)+R(58,171,124,14,RED)+figure(120,166,.8,RED);
   a+=R(48,225,144,18,INK)+C(73,248,21,PAPER,INK,2)+C(166,248,21,PAPER,INK,2);
   a+=P('M32 251L48 214L68 242L43 266Z',DARK)+P('M172 242L192 214L208 251L197 266Z',RED);
   a+=twinkle(120,96,19,INK);
   break;
  case 8:
   a+=sun(120,104,18)+figure(120,153,.77,RED);
   a+=C(120,231,40,INK);
   a+=C(120,231,30,RED)+C(111,224,3,INK)+C(129,224,3,INK);
   a+=P('M111 240Q120 251 129 240 M107 216Q120 207 133 216','none',PAPER,1.8)+C(120,234,4,INK);
   a+=P('M110 94Q120 82 130 94Q140 106 120 110Q100 106 110 94Z','none',PAPER,1.2);
   break;
  case 9:
   a+=mountains()+moon(177,108,28,RED)+figure(115,179,1.06,INK);
   a+=wand(159,211,.95)+lantern(64,172,.87);
   a+=L(64,164,94,159,INK,2)+P('M29 263L61 232L80 240','none',PAPER,1);
   a+=twinkle(53,119,9,RED)+twinkle(76,97,5);
   a+=P('M150 144L144 151L150 158M145 165L135 176M159 196L144 209M160 230L141 250','none',PAPER,1);
   a+=P('M43 163L36 157M39 178L28 178M45 191L38 198M83 154L92 145M85 175L98 175','none',RED,1.1);
   a+=P('M24 275L41 267L53 273M160 277L173 263L191 270L205 259','none',PAPER,1.7);
   a+=P('M85 278Q102 265 128 280','none',PAPER,1.2);
   break;
  case 10:
   a+=C(120,185,78,INK)+C(120,185,69,PAPER)+C(120,185,59,RED)+C(120,185,48,PAPER)+C(120,185,13,INK);
   a+=G('translate(120 185)',radial(12,L(0,14,0,57,INK,1.5)+C(0,65,1.5,PAPER)));
   a+=twinkle(120,185,11,RED)+twinkle(36,100,12,RED)+twinkle(205,100,12,RED)+twinkle(38,271,12,RED)+twinkle(205,271,12,RED);
   break;
  case 11:
   a+=throne()+figure(120,179,.83,INK)+crown(120,127,.57)+sword(184,183,.94);
   a+=L(48,127,48,232,INK,2)+L(21,155,75,155,INK,2.2)+P('M22 155L10 186H34Z M74 155L62 186H86Z',RED,INK,1)+P('M10 186Q22 200 34 186M62 186Q74 200 86 186','none',INK,1.8);
   break;
  case 12:
   a+=R(38,91,164,11,INK)+R(45,101,9,151,INK)+R(188,101,9,151,INK);
   a+=L(120,91,120,112,RED,4)+G('rotate(180 120 178)',figure(120,178,1.11,RED));
   a+=C(120,243,34,'none',RED,2)+rays(120,243,19,RED);
   break;
  case 13:
   a+=hills()+P('M45 272Q58 191 120 172Q182 191 195 272Z',INK)+C(120,172,50,PAPER,INK,2);
   a+=E(102,170,10,14,INK)+E(138,170,10,14,INK)+P('M120 183L113 196H127Z',INK)+R(101,206,38,15,RED);
   a+=sun(184,102,18)+P('M36 247L68 135L97 134','none',RED,4);
   break;
  case 14:
   a+=hills()+wings(120,162,.91)+figure(120,172,.95,INK)+cup(57,220,.65)+cup(183,183,.65);
   a+=P('M81 214Q114 192 161 184','none',RED,5)+P('M81 219Q115 200 161 188','none',PAPER,1)+sun(120,102,19);
   break;
  case 15:
   a+=C(120,186,83,INK)+P('M89 155L54 116L99 137L120 121L141 137L186 116L151 155Z',RED);
   a+=C(120,175,46,RED)+twinkle(120,157,17,PAPER)+C(104,180,4,INK)+C(136,180,4,INK);
   a+=P('M103 203Q120 219 137 203','none',INK,2)+E(120,260,67,12,'none',RED,3)+E(73,241,14,22,'none',INK,3)+E(167,241,14,22,'none',INK,3);
   break;
  case 16:
   a+=mountains()+R(83,119,76,160,INK)+P('M74 119H168V101H150V114H132V101H114V114H92V101H74Z',RED);
   a+=R(104,150,32,38,PAPER)+R(104,217,32,62,RED)+P('M188 75L118 145H147L99 196L193 106H161Z',RED);
   a+=twinkle(58,146,14,RED)+twinkle(190,200,12,INK)+twinkle(72,238,8,PAPER);
   break;
  case 17:
   a+=starField()+C(127,131,52,'none',INK,1.3)+C(127,131,47,'none',RED,.8);
   a+=twinkle(127,131,46,RED)+twinkle(125,129,39,INK)+twinkle(125,129,21,PAPER);
   a+=water()+figure(111,224,.66,RED)+cup(62,238,.46)+cup(166,221,.42);
   a+=P('M72 252Q77 266 104 277M166 236Q178 247 220 249','none',PAPER,2.4);
   a+=L(20,286,220,286,RED,1);
   a+=G('translate(127 131)',radial(12,C(0,49,1.25,INK)));
   a+=P('M30 235Q43 225 58 235M35 232Q43 228 49 232M171 248Q188 238 201 246','none',PAPER,1.3);
   a+=P('M50 256L56 260M45 267L60 267M169 262L177 268M172 276L188 276','none',PAPER,1.2);
   a+=P('M91 251Q91 241 99 237Q104 245 101 250','none',PAPER,1);
   a+=P('M30 279L34 266L40 275L44 268L48 279Z',RED);
   a+=P('M195 279L199 264L204 274L209 269L213 279Z',RED);
   break;
  case 18:
   a+=mountains()+moon(120,130,43,RED)+C(120,130,52,'none',INK,1.3);
   a+=R(35,184,48,78,INK)+R(157,184,48,78,INK)+R(49,198,17,28,PAPER)+R(174,198,17,28,PAPER);
   a+=P('M103 282Q69 261 131 233Q156 220 115 192L126 192Q171 222 139 241Q95 260 132 282Z',PAPER,INK,1);
   a+=twinkle(40,113,7)+twinkle(192,110,7)+twinkle(172,158,6);
   break;
  case 19:
   a+=sun(120,152,62)+C(120,152,44,PAPER)+C(108,142,3,INK)+C(132,142,3,INK);
   a+=P('M102 164Q120 181 138 164','none',INK,2.4)+hills()+figure(120,232,.58,RED,1);
   a+=P('M49 263Q34 239 38 217Q58 236 49 263Z',INK)+P('M191 263Q206 239 202 217Q182 236 191 263Z',INK);
   break;
  case 20:
   a+=C(120,141,49,'none',RED,1.5)+wings(120,147,.93)+figure(120,145,.65,INK);
   a+=P('M125 159L170 135L176 151L134 167Z',RED,INK,1.4)+P('M168 132L184 156','none',INK,2.5);
   a+=R(23,254,194,20,INK)+figure(58,235,.54,RED,1)+figure(120,235,.54,RED,1)+figure(182,235,.54,RED,1);
   break;
  case 21:
   a+=wreath(120,183,68,90)+figure(120,169,.93,RED,1);
   a+=twinkle(37,99,12,INK)+sun(201,102,12)+moon(42,270,15)+C(196,270,14,RED)+C(196,270,7,PAPER);
   a+=P('M74 251Q120 269 166 251','none',INK,1.8);
   break;
 }
 return a;
}
function pipSlots(n){
 if(n===1)return [[120,177,1.56]];
 const map={
 2:[[120,125],[120,235]],
 3:[[72,129],[168,129],[120,230]],
 4:[[72,125],[168,125],[72,232],[168,232]],
 5:[[72,115],[168,115],[120,179],[72,243],[168,243]],
 6:[[69,111],[171,111],[69,179],[171,179],[69,247],[171,247]],
 7:[[65,111],[175,111],[65,179],[175,179],[65,247],[175,247],[120,179]],
 8:[[64,105],[176,105],[64,155],[176,155],[64,205],[176,205],[64,255],[176,255]],
 9:[[57,107],[120,107],[183,107],[57,179],[120,179],[183,179],[57,251],[120,251],[183,251]],
 10:[[58,104],[182,104],[58,153],[182,153],[58,202],[182,202],[58,251],[182,251],[120,128],[120,227]]
 };
 return map[n].map(([x,y])=>[x,y,n<=3?.9:n<=6?.72:.57]);
}
function courtScene(n,suit){
 const glyph=symbolFns[suit.symbol];
 let a=R(31,96,178,180,'none',INK,1)+dotScreen(38,105,164,164,RED,6,.19);
 a+=C(120,176,62,PAPER,INK,1.2);
 if(n===11){
  a+=figure(120,178,.92,INK,2)+glyph(178,145,.78)+twinkle(50,109,11);
 }else if(n===12){
  a+=P('M42 219Q86 171 152 194L176 153L198 169L188 207L163 233L111 231L95 269H76L79 236L64 268H43Z',INK)+P('M152 194L180 183','none',PAPER,2)+figure(115,155,.72,RED)+glyph(177,139,.62);
 }else if(n===13){
  a+=throne()+figure(120,181,.83,RED)+crown(120,128,.67)+glyph(180,210,.79)+wreath(120,175,65,75);
 }else{
  a+=throne()+figure(120,183,.94,INK)+crown(120,130,.80)+glyph(179,186,.93)+R(46,264,148,8,RED);
 }
 a+=txt(120,270,['','','','','','','','','','','','P','N','Q','K'][n],9,PAPER,900,'middle');
 return a;
}
function minorScene(n,suit){
 if(n>10)return courtScene(n,suit);
 const glyph=symbolFns[suit.symbol];
 let a=R(30,92,180,180,'none',INK,.75)+dotScreen(42,102,156,160,RED,6,.10);
 // Suit-specific register screens: crops reflect the suit's visual logic rather than identical circles.
 if(suit.symbol==='wand'){
   a+=P('M120 102V260M114 102V260','none',RED,.65);
   for(let i=0;i<5;i++)a+=P(`M38 ${115+i*31}L120 ${128+i*28}L202 ${115+i*31}`,'none',INK,.55);
 }else if(suit.symbol==='cup'){
   for(let i=0;i<4;i++)a+=P(`M39 ${117+i*40}Q75 ${108+i*40} 120 ${117+i*40}T201 ${117+i*40}`,'none',INK,.62)+L(39,121+i*40,201,121+i*40,RED,.5);
 }else if(suit.symbol==='sword'){
   a+=P('M39 112L201 252M39 252L201 112M30 180H210','none',RED,.7)+R(43,102,154,159,'none',INK,.4);
 }else {
   a+=E(120,181,74,85,'none',INK,.85)+E(120,181,66,77,'none',RED,.65);a+=twinkle(42,104,4,INK)+twinkle(198,260,4,INK);
 }
 for(const [x,y,s] of pipSlots(n)){a+=glyph(x,y,s,INK);}
 return a;
}
function frontFrame(meta){
 const ix=meta.major?String(meta.n).padStart(2,'0'):meta.n>10?['P','N','Q','K'][meta.n-11]:String(meta.n).padStart(2,'0');
 const title=(x,y,v,size,weight=700,anchor='start')=>`<text x="${x}" y="${y}" fill="${DARK}" font-family="Arial, 'Noto Sans SC', sans-serif" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${esc(v)}</text>`;
 let d=R(0,0,240,360,PAPER);
 // Extracted uninterrupted paper stock, no old enclosing illustration frame.
 d+=bitmap('paper-stock.webp',0,0,240,360,'none');
 d+=L(10,10,230,10,DARK,.65);
 d+=title(10,34,ix,27,800);
 d+=title(230,23,'万象塔罗',8,700,'end');
 d+=title(230,34,meta.major?'大阿卡那 / 22':meta.suit.name+' / 14',7,500,'end');
 d+=R(230,10,4,4,RED);
 // Bottom caption follows the same 10-unit inset, two columns and baseline.
 d+=L(10,317,230,317,DARK,.65);
 d+=title(10,337,meta.name,19,800);
 d+=title(10,348,meta.en,meta.en.length>20?8:9,700);
 d+=R(219,325,11,24,INK);
 d+=L(10,353,230,353,DARK,.65);
 return d;
}
// Three original editorial plates: not variations of the same centered picture.
// Star uses a descending diagonal and a large crop; Lovers builds a junction;
// Hermit constructs a solitary vertical line through overlapping elevations.
function starPlate(){
 let d='';
 d+=C(165,133,55,INK);
 d+=P('M111 163L193 89L204 102L123 176Z',RED);
 d+=twinkle(158,134,37,PAPER);
 d+=twinkle(158,134,12,RED);
 d+=C(59,99,4,DARK)+C(80,119,2.5,DARK)+C(41,146,2,DARK);
 d+=C(91,81,2.5,INK);
 d+=L(23,191,224,191,DARK,.85);
 // Water: rhythm shifts from wide bars to narrower arcs below the image.
 d+=P('M16 233Q64 206 108 225T192 223L224 209V245Q180 266 130 250T16 260Z',INK);
 d+=P('M16 260Q64 237 109 256T192 254L224 243V277Q180 292 130 280T16 290Z',RED);
 d+=P('M16 252Q64 227 108 245T192 243L224 229','none',PAPER,3);
 d+=P('M16 281Q64 257 109 274T192 273L224 262','none',PAPER,2);
 return d;
}
function loversPlate(){
 let d='';
 // Equal circles share an overlap, without converting the archetype into a literal cartoon.
 d+=C(81,167,58,INK);
 d+=C(159,167,58,RED);
 d+=P('M120 124A58 58 0 0 1 120 210A58 58 0 0 1 120 124Z','#713d57');
 d+=P('M120 157A9 9 0 0 1 135 163Q135 170 120 181Q105 170 105 163A9 9 0 0 1 120 157Z',PAPER);
 d+=C(81,167,39,'none',PAPER,1.2);
 d+=C(159,167,39,'none',PAPER,1.2);
 d+=P('M22 252H92L120 226L148 252H218','none',DARK,2.2);
 d+=C(22,252,3.2,DARK)+C(218,252,3.2,DARK);
 d+=R(114,87,12,12,DARK);
 d+=L(120,87,120,106,DARK,.6);
 d+=L(120,228,120,276,DARK,.6);
 d+=C(120,276,2.6,RED);
 return d;
}
function hermitPlate(){
 let d='';
 d+=P('M16 288L100 121L183 288Z',INK);
 d+=P('M87 288L172 163L224 288Z',RED);
 d+=P('M87 288L132 222L165 288Z','#713d57');
 d+=P('M99 121L65 192L100 181L128 204L108 151Z',PAPER);
 // A single upright mark is the traveler; the lantern is a deliberately small focus.
 d+=R(97,153,7,92,DARK);
 d+=C(101,142,8,DARK);
 d+=L(101,174,124,151,DARK,4);
 d+=L(124,151,124,137,DARK,2);
 d+=R(116,120,16,18,PAPER,DARK,.8);
 d+=R(120,124,8,10,RED);
 d+=L(101,245,88,270,PAPER,1.5);
 d+=L(101,245,114,270,PAPER,1.5);
 d+=P('M18 101H116','none',DARK,.65);
 d+=C(215,112,3.4,DARK);
 d+=L(215,112,177,150,DARK,.8);
 return d;
}
function minorImageArt(meta){
 const {n,suit}=meta;
 const file=suit.symbol+'-'+String(n).padStart(2,'0')+'.webp';
 let d=bitmap(file,10,40,220,270,'xMidYMid meet');
 // The separate typeset index strip communicates the exact number and suit
 // without confusing generative artistic repetitions with numerical pips.
 // The count sits in the right caption column, outside the artwork field.
 d+=L(132,321,132,348,DARK,.5);
 if(n>10){
   d+=symbolFns[suit.symbol](173,336,.3,DARK);
 }else{
   const glyph=symbolFns[suit.symbol];
   const step=13;
   for(let i=0;i<n;i++){
     d+=glyph(142+(i%5)*step,328+Math.floor(i/5)*13,.19,DARK);
   }
 }
 return d;
}
export function renderFront(card={}){
 const meta=readCard(card);
 const artwork=meta.major&&({17:'star.webp',6:'lovers.webp',9:'hermit.webp'}[meta.n]||'major-'+String(meta.n).padStart(2,'0')+'.webp');
 // Every major uses its own generated geometric art panel; the 56 minors
 // use their own generated panel plus a separate exact pip index.
 const art=artwork?bitmap(artwork,10,40,220,270,'xMidYMid meet'):minorImageArt(meta);
 return svg(frontFrame(meta)+`<g style="isolation:isolate">${art}</g>`,meta.name+' · '+meta.en);
}
export function renderHero(){
 let d=R(0,0,600,390,PAPER);
 d+=bitmap('hero.webp',0,0,600,390,'xMidYMid slice');
 return svg(d,'万象塔罗 · 几何纸本编辑插图',true);
}
