/* Wanxiang Tarot — original geometric illustrations. No external image assets.
 * Renderer returns trusted markup; all data placed in text is escaped.
 */
(function (root) {
'use strict';
const gold='#dfc28b',ink='#222238',paper='#e7d3a8',navy='#182439',lilac='#8c80b6',rust='#a6635f',green='#5c877e';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const line=(x1,y1,x2,y2,c=ink,w=1.6)=>`<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const path=(d,fill='none',stroke=ink,w=1.6)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const circle=(x,y,r,fill='none',stroke=ink,w=1.2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const ellipse=(x,y,rx,ry,fill='none',stroke=ink,w=1.2)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const rect=(x,y,w,h,fill='none',stroke=ink,rad=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>`;
const star=(x,y,r,c=gold)=>path(`M${x} ${y-r} Q${x+1} ${y-1} ${x+r} ${y} Q${x+1} ${y+1} ${x} ${y+r} Q${x-1} ${y+1} ${x-r} ${y} Q${x-1} ${y-1} ${x} ${y-r}Z`,c,'none');
const moon=(x,y,r,color=gold)=>path(`M${x} ${y-r} A${r} ${r} 0 1 0 ${x} ${y+r} A${r*.72} ${r*.85} 0 0 1 ${x} ${y-r}Z`,color,'none');
const sun=(x,y,r,fill=gold,stroke=ink)=>{
 let marks='';for(let i=0;i<12;i++){let a=i*Math.PI/6;marks+=line(x+(r+4)*Math.cos(a),y+(r+4)*Math.sin(a),x+(r+12)*Math.cos(a),y+(r+12)*Math.sin(a),stroke,1.2)}
 return circle(x,y,r,fill,stroke)+marks;
};
const frame=(interior)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 270" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">${interior}</svg>`;
const orbit=(x,y,r,col=gold)=>circle(x,y,r,'none',col,.8)+circle(x,y,r*.87,'none',col,.55)+star(x,y-r,5,col)+star(x+r,y,5,col)+star(x,y+r,5,col)+star(x-r,y,5,col);
const back=()=>frame(rect(0,0,180,270,navy,'none',8)+rect(6,6,168,258,'none',gold,7)+rect(12,12,156,246,'none','#ad916750',5)+
 path('M90 16L164 80L164 190L90 254L16 190L16 80Z','none','#ad916784',1)+path('M90 32L152 90L152 180L90 238L28 180L28 90Z','none','#ad916740',.8)+
 orbit(90,135,57)+ellipse(90,135,43,67,'none','#dfc28b86',.8)+ellipse(90,135,67,43,'none','#dfc28b86',.8)+
 circle(90,135,27,'#202b43',gold)+moon(90,135,16)+star(102,125,5)+
 [[20,20],[160,20],[20,250],[160,250],[90,39],[90,231],[38,73],[142,73],[38,197],[142,197]].map(([x,y])=>star(x,y,x===90?5:3)).join('')+
 line(70,54,110,54,gold,.8)+line(70,216,110,216,gold,.8)+
 [42,56,124,138].map(x=>circle(x,135,1.5,gold,'none')).join('')+
 `<text x="90" y="245" text-anchor="middle" font-size="7" letter-spacing="2" fill="${gold}" font-family="serif">WANXIANG</text>`);
const majorNames=['愚者','魔术师','女祭司','皇后','皇帝','教皇','恋人','战车','力量','隐士','命运之轮','正义','倒吊人','死神','节制','恶魔','高塔','星星','月亮','太阳','审判','世界'];
const majorTitles=['THE FOOL','THE MAGICIAN','THE HIGH PRIESTESS','THE EMPRESS','THE EMPEROR','THE HIEROPHANT','THE LOVERS','THE CHARIOT','STRENGTH','THE HERMIT','WHEEL OF FORTUNE','JUSTICE','THE HANGED MAN','DEATH','TEMPERANCE','THE DEVIL','THE TOWER','THE STAR','THE MOON','THE SUN','JUDGEMENT','THE WORLD'];
const figure=(x,y,s=1,c=rust)=>`<g transform="translate(${x} ${y}) scale(${s})">${circle(0,-20,9,paper,ink)}${path('M-9 -12L-17 25Q0 33 17 25L9 -12Z',c,ink)}${line(-5,30,-9,44)}${line(5,30,9,44)}${line(-11,-7,-23,9)}${line(11,-7,23,9)}</g>`;
const mountains=()=>path('M16 182L49 118L73 143L112 95L164 182Z','#a8afa1',ink,1)+path('M16 182L64 157L92 181L127 142L164 182Z','#7d9187',ink,1);
const cup=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${path('M-13 -12H13Q13 9 0 9Q-13 9 -13 -12Z','#a1b5b1',ink)}${line(0,9,0,22)}${path('M-8 22H8L11 25H-11Z',gold,ink)}</g>`;
const sword=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${path('M0 -30L5 7L0 15L-5 7Z','#dce1d6',ink)}${line(-13,15,13,15,ink,2)}${rect(-3,15,6,13,rust,ink,2)}${circle(0,30,4,gold,ink)}</g>`;
const wand=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${path('M-3 29L-2 -30L4 -27L2 29Z','#8e6d47',ink)}${path('M2 -17Q20 -27 13 -5Q4 -1 2 -17Z',green,ink,1)}${path('M-2 2Q-20 -9 -16 11Q-8 18 -2 2Z',green,ink,1)}</g>`;
const pent=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${circle(0,0,17,gold,ink,1.8)}${circle(0,0,13,'none','#9c7138',.7)}${path('M0 -11L6.5 9L-10 -3H10L-6.5 9Z','none',ink,1.5)}</g>`;
const wreath=(x,y,rx,ry)=>ellipse(x,y,rx,ry,'none',green,6)+ellipse(x,y,rx-7,ry-7,'none','#f1d9a6',1);
const crown=(x,y)=>`<g transform="translate(${x} ${y})">${path('M-20 9L-25 -12L-9 -1L0 -17L9 -1L25 -12L20 9Z',gold,ink)}${rect(-20,9,40,5,rust,ink,2)}</g>`;
const throne=()=>rect(58,74,64,108,lilac,ink,8)+rect(46,153,88,15,'#9c8665',ink,5)+rect(54,168,7,23,'#9c8665',ink)+rect(119,168,7,23,'#9c8665',ink);
function majorArt(n){
 switch(n){
  case 0:return mountains()+sun(133,77,15)+figure(74,133,1.05,green)+line(93,123,112,98)+circle(116,98,7,rust)+path('M20 196L46 165L88 173L106 196Z','#856a4f',ink)+star(47,55,7,rust);
  case 1:return orbit(90,101,43,ink)+star(90,61,11,rust)+figure(90,115,.85,lilac)+rect(35,157,110,12,'#a28463',ink,3)+wand(45,147,.45)+cup(74,143,.5)+sword(103,146,.45)+pent(133,146,.55);
  case 2:return rect(36,61,22,133,navy,ink)+rect(122,61,22,133,'#d8c097',ink)+moon(92,81,22,navy)+figure(90,126,1.15,lilac)+path('M59 170H121L112 183H68Z',paper,ink)+star(90,69,6,gold);
  case 3:return mountains()+wreath(90,116,52,65)+figure(90,130,1.05,rust)+crown(90,100)+cup(119,166,.65)+star(44,63,8,rust);
  case 4:return mountains()+throne()+figure(90,119,1.05,rust)+crown(90,91)+line(130,92,130,179,ink,3)+sun(130,88,8);
  case 5:return rect(40,66,100,118,'#b9ab95',ink,4)+rect(48,77,12,107,green,ink)+rect(120,77,12,107,green,ink)+figure(90,122,.92,lilac)+crown(90,91)+line(126,95,126,169,ink,3)+path('M116 112H136 M119 104H133 M122 98H130','none',gold,2)+star(34,63,7,rust);
  case 6:return sun(90,80,19)+wreath(90,130,60,55)+figure(63,145,.76,green)+figure(117,145,.76,rust)+path('M90 139C58 113 80 103 90 116C100 103 122 113 90 139Z',rust,ink);
  case 7:return mountains()+rect(42,111,96,54,navy,ink,3)+figure(90,113,.8,lilac)+rect(41,144,98,25,'#b79a69',ink,3)+circle(57,178,11,paper,ink)+circle(123,178,11,paper,ink)+star(90,61,12,rust);
  case 8:return sun(90,69,13)+figure(90,116,.9,green)+circle(90,162,27,rust,ink)+circle(90,162,19,'#c49358',ink)+circle(84,157,2,ink,'none')+circle(96,157,2,ink,'none')+path('M82 169Q90 177 98 169','none',ink)+path('M79 150L90 147L101 150','none',ink);
  case 9:return mountains()+figure(85,127,1.1,navy)+line(116,89,116,191,ink,2.5)+rect(36,102,19,30,gold,ink,3)+path('M39 100L45 90L51 100','none',ink)+star(45,117,6,ink)+moon(132,64,15,navy);
  case 10:return orbit(90,134,58,ink)+circle(90,134,45,lilac,ink)+circle(90,134,31,paper,ink)+circle(90,134,11,gold,ink)+Array.from({length:8},(_,i)=>{let a=i*Math.PI/4;return line(90+11*Math.cos(a),134+11*Math.sin(a),90+45*Math.cos(a),134+45*Math.sin(a),ink)}).join('')+star(90,63,10,rust)+star(90,206,10,rust);
  case 11:return rect(41,73,98,118,'#bcad98',ink,4)+figure(90,122,1,green)+sword(130,126,.9)+line(45,109,45,162,ink,2)+line(24,120,66,120)+path('M24 120L17 141H31Z M66 120L59 141H73Z',gold,ink)+path('M13 142Q24 153 35 142M55 142Q66 153 77 142','none',ink,2);
  case 12:return line(38,75,142,75,ink,4)+line(41,74,41,203,ink,3)+line(139,74,139,203,ink,3)+line(90,75,90,92,rust,2)+`<g transform="rotate(180 90 139)">${figure(90,139,1.2,lilac)}</g>`+sun(90,169,16);
  case 13:return mountains()+path('M47 173Q90 109 133 173L133 185H47Z',navy,ink)+circle(90,137,26,paper,ink)+circle(80,135,5,ink,'none')+circle(100,135,5,ink,'none')+path('M90 139L86 145H94Z',ink,ink)+rect(80,152,20,11,'#c7ab83',ink,2)+sun(128,83,13,rust,ink);
  case 14:return mountains()+figure(90,135,.9,lilac)+path('M57 102L29 132L61 146M123 102L151 132L119 146',gold,ink)+cup(52,148,.68)+cup(128,121,.68)+path('M61 142Q87 131 118 119','none',green,3)+sun(90,68,15);
  case 15:return circle(90,130,51,navy,ink)+path('M64 114L48 88L79 102L90 92L101 102L132 88L116 114',rust,ink)+circle(90,126,28,rust,ink)+star(90,107,8,gold)+circle(80,128,3,ink,'none')+circle(100,128,3,ink,'none')+path('M77 141Q90 151 103 141','none',ink)+ellipse(90,180,36,12,'none',ink,2);
  case 16:return mountains()+rect(62,85,56,104,'#ad9d8b',ink,2)+rect(79,117,22,25,navy,ink,2)+path('M58 85H122V72H110V81H98V72H84V81H72V72H58Z',rust,ink)+path('M131 43L83 91L110 87L82 127L136 78L112 80Z',gold,ink)+star(41,102,8,rust)+star(136,155,8,rust);
  case 17:return mountains()+star(90,85,28,gold)+star(90,85,16,rust)+orbit(90,85,37,ink)+star(44,73,9,navy)+star(138,73,9,navy)+figure(83,145,.76,lilac)+cup(55,161,.65)+path('M48 176Q31 185 22 196M61 177Q46 188 38 198','none',green,2);
  case 18:return mountains()+moon(90,91,28,navy)+star(60,61,7,rust)+star(123,71,6,rust)+rect(28,120,24,72,'#9b8f7d',ink)+rect(128,120,24,72,'#9b8f7d',ink)+path('M82 196Q50 176 92 158Q127 142 94 133L106 133Q144 146 101 168Q77 182 105 196Z','#b9c4b0',ink);
  case 19:return sun(90,113,40,gold,rust)+circle(90,113,28,'#d9aa5f',ink)+circle(79,107,3,ink,'none')+circle(101,107,3,ink,'none')+path('M76 120Q90 132 104 120','none',ink,1.8)+path('M20 188Q41 161 60 185Q80 151 100 185Q121 153 160 188','none',green,3)+star(90,189,12,rust);
  case 20:return sun(90,84,17)+path('M75 106L131 85L132 115L76 110L59 118L54 107Z',gold,ink)+path('M36 147H61V190H36Z M77 147H102V190H77Z M118 147H143V190H118Z',lilac,ink)+figure(49,143,.45,green)+figure(90,143,.45,green)+figure(131,143,.45,green);
  case 21:return wreath(90,131,55,66)+ellipse(90,131,43,54,'none',gold,2)+figure(90,134,1.05,lilac)+star(90,70,9,rust)+star(90,192,9,rust)+star(30,69,8,navy)+star(150,69,8,navy)+star(30,192,8,navy)+star(150,192,8,navy);
  default:return orbit(90,135,48,ink)+star(90,135,30,rust);
 }
}
const suitMeta=[
 {label:'权杖',eng:'WANDS',aliases:['wand','wands','权杖','权棒'],draw:wand,color:'#ae835e'},
 {label:'圣杯',eng:'CUPS',aliases:['cup','cups','圣杯','杯'],draw:cup,color:'#6d9d9f'},
 {label:'宝剑',eng:'SWORDS',aliases:['sword','swords','宝剑','剑'],draw:sword,color:'#8f87b7'},
 {label:'星币',eng:'PENTACLES',aliases:['pentacle','pentacles','coins','coin','pent','星币','钱币','星幣'],draw:pent,color:'#b89a59'}
];
const rankLabels=['','王牌','二','三','四','五','六','七','八','九','十','侍从','骑士','皇后','国王'];
const rankEng=['','ACE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE','TEN','PAGE','KNIGHT','QUEEN','KING'];
const majorAliases=[['fool'],['magician'],['high_priestess','high-priestess','priestess'],['empress'],['emperor'],['hierophant'],['lovers'],['chariot'],['strength'],['hermit'],['wheel'],['justice'],['hanged_man','hanged-man','hanged'],['death'],['temperance'],['devil'],['tower'],['star'],['moon'],['sun'],['judgement','judgment'],['world']];
function identify(card){
 const id=String(card?.id??card?.card_id??card?.cardId??'').toLowerCase();
 const label=String(card?.name??card?.name_zh??card?.title??card?.label??card?.nameZh??'');
 const sraw=String(card?.suit??'').toLowerCase();
 const sm=suitMeta.find(m=>m.aliases.some(a=>sraw===a||id.includes(a)||label.includes(a)));
 if(sm){
   const rawRank=String(card?.rank??card?.number??card?.value??'').toLowerCase();
   let rank=Number(rawRank)||0;
   if(!rank) rank=rankEng.findIndex((v,i)=>i&&([rawRank,id.split(/[_-]/).at(-1)].some(s=>s===v.toLowerCase())));
   if(rank<1){const m=id.match(/(?:_|-)(\d{1,2})$/);if(m)rank=Number(m[1]);}
   if(rank<1){rank=rankLabels.findIndex((v,i)=>i&&label.includes(v));if(rank<1&&label.includes('一'))rank=1;}
   if(rank<1&&rawRank==='ace')rank=1;if(rank<1)rank=1;
   return {sm,rank:Math.max(1,Math.min(14,rank)),label:label||sm.label+rankLabels[rank],title:rankEng[rank]+' OF '+sm.eng};
 }
 let n=majorNames.findIndex(name=>label.includes(name));
 if(n<0){const m=id.match(/(?:major|arcana|m)[_\- ]?(\d{1,2})$/i);if(m)n=Number(m[1]);}
 if(n<0&&card?.number!==undefined&&String(card.number)!==''){n=Number(card.number)}
 if(n<0)n=majorAliases.findIndex(a=>a.some(v=>id===v||id.endsWith('_'+v)||id.endsWith('-'+v)));
 if(Number.isInteger(n)&&n>=0&&n<22)return {n,label:label||majorNames[n],title:majorTitles[n]};
 return {n:-1,label:label||'万象之牌',title:'WANXIANG TAROT'};
}
function minorArt(sm,rank){
 let g=ellipse(90,132,60,85,'none',sm.color,1.2)+ellipse(90,132,55,79,'none',sm.color,.55);
 if(rank===1) return g+sun(90,75,13,gold,sm.color)+sm.draw(90,131,2.25)+star(90,192,12,sm.color);
 if(rank>=11){
  g+=rank===14||rank===13?throne():mountains();
  g+=figure(90,132,1.12,sm.color)+ (rank>=13?crown(90,104):star(90,94,11,gold)) + sm.draw(129,143,.82)+star(39,74,8,rust);
  return g;
 }
 // Deliberately symmetric suit glyph arrangements give each pip card a readable rank.
 let count=rank;let rows=Math.ceil(count/2);
 for(let i=0;i<count;i++){
  let r=Math.floor(i/2),single=(i===count-1&&count%2===1),x=single?90:(i%2===0?58:122),y=rows===1?136:82+r*(102/(rows-1));
  g+=sm.draw(x,y,rank>=7?.58:rank>=5?.72:.95);
 }
 return g;
}
function face(card={}){
 const meta=identify(card),fill=meta.sm?.color||lilac,art=meta.sm?minorArt(meta.sm,meta.rank):majorArt(meta.n);
 const idLabel=meta.sm?rankEng[meta.rank]:meta.n<0?'✧':String(meta.n).padStart(2,'0');
 const name=esc(meta.label),title=esc(meta.title),zhSize=String(meta.label).length>7?13:17,engSize=String(meta.title).length>22?6.9:8.4;
 return frame(rect(0,0,180,270,paper,'none',8)+rect(5,5,170,260,'none','#997e54',7)+rect(10,10,160,250,'none',ink,4)+
 rect(15,35,150,171,'#d3c8ad',ink,2)+circle(90,122,65,'#e6d8b9','#a5977e',.6)+
 [23,157].map(x=>star(x,43,4,fill)+star(x,198,4,fill)).join('')+
 art+
 `<text x="90" y="25" text-anchor="middle" font-family="Georgia,serif" font-size="10" fill="${ink}" letter-spacing="2">${esc(idLabel)}</text>`+
 line(26,217,154,217,'#a9946c',.8)+
 `<text x="90" y="239" text-anchor="middle" font-family="Noto Serif CJK SC, serif" font-weight="600" font-size="${zhSize}" fill="${ink}">${name}</text><text x="90" y="252" text-anchor="middle" font-family="Georgia,serif" font-size="${engSize}" letter-spacing=".7" fill="${ink}">${title}</text>`);
}
function hero(){
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 300" aria-hidden="true" focusable="false">${orbit(234,150,124,'#bca37a99')}${ellipse(234,150,151,68,'none','#b5a5e353',1)}${ellipse(234,150,68,151,'none','#b5a5e339',1)}${circle(234,150,91,'#242139','#b5a5e33b',.9)}${moon(221,117,54,gold)}${star(259,94,11,gold)}${star(274,122,6,gold)}${star(183,81,5,gold)}${star(341,41,7,gold)}${star(108,236,6,gold)}${star(345,248,8,gold)}<g transform="translate(178 130) rotate(-13 49 74) scale(.55)">${back().replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g><g transform="translate(242 133) rotate(12 49 74) scale(.55)">${face({id:'major_17',name:'星星'}).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g>${star(333,169,5,gold)}${star(112,80,5,gold)}</svg>`;
}
root.TarotArt=Object.freeze({back,face,hero});
})(typeof window!=='undefined'?window:globalThis);
