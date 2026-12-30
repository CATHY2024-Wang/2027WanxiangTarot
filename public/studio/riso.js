// Original tarot reinterpretations. No source artwork is embedded or traced.
const esc=s=>String(s??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
const STAR='star', LOVE='love', HERMIT='hermit';
function identify(c={}){
 const raw=[c.id,c.name,c.symbol].filter(Boolean).join(' ').toLowerCase();
 if(/star|星星|major_17|major-17|\bxvii\b/.test(raw))return STAR;
 if(/lover|恋人|恋爱|major_06|major-06|\bvi\b/.test(raw))return LOVE;
 if(/hermit|隐士|major_09|major-09|\bix\b/.test(raw))return HERMIT;
 return 'general';
}
const latin={star:'THE STAR',love:'THE LOVERS',hermit:'THE HERMIT',general:'ARCANA'};
const han={star:'星星',love:'恋人',hermit:'隐士',general:'万象'};
const number={star:'17',love:'06',hermit:'09',general:'✳'};
const short={star:'HOPE',love:'CHOICE',hermit:'SOLITUDE',general:'REFLECTION'};
const poly=(p,f)=>`<polygon points="${p}" fill="${f}"/>`;
const circle=(x,y,r,f,stroke='none',sw=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${stroke}" stroke-width="${sw}"/>`;
const line=(x,y,x2,y2,stroke,w=1)=>`<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"/>`;
const rect=(x,y,w,h,f,stroke='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${stroke}"/>`;
const path=(d,f,stroke='none',sw=1)=>`<path d="${d}" fill="${f}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
function text(x,y,t,size,color,weight=500,anchor='start',family='Arial, sans-serif'){
 return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" font-family="${family}" text-anchor="${anchor}">${esc(t)}</text>`;
}
function star(x,y,r,c){let p=[];for(let i=0;i<16;i++){const a=(i/16)*Math.PI*2-Math.PI/2;const z=i%2?r*.24:r;p.push(`${(x+Math.cos(a)*z).toFixed(1)},${(y+Math.sin(a)*z).toFixed(1)}`);}return poly(p.join(' '),c)}
function halftone(x,y,w,h,c,step=6,alpha=.3){
 let d='';for(let iy=0;iy<h;iy+=step)d+=`M${x} ${y+iy}h${w}`;
 return `<path d="${d}" fill="none" stroke="${c}" stroke-linecap="round" stroke-width="${step*.36}" stroke-dasharray=".01 ${step}" opacity="${alpha}"/>`;
}
const bars=(x,y,w,h,c)=>Array.from({length:7},(_,i)=>rect(x+i*w/7,y,w/14,h,c)).join('');
const ruled=(x,y,w,n,c,gap=12)=>Array.from({length:n},(_,i)=>line(x,y+i*gap,x+w,y+i*gap,c,.9)).join('');
const cross=(x,y,c)=>line(x-4,y,x+4,y,c,1)+line(x,y-4,x,y+4,c,1);
const art=(inner,label)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 270" role="img" aria-label="${esc(label)}">${inner}</svg>`;
function swissScene(k,p){
 const [paper,ink,red,stone,sun]=p;
 if(k===STAR) return rect(23,45,134,145,ink)+star(106,87,48,red)+star(102,83,46,paper)+path('M23 154 Q55 119 85 162 T157 155 V191 H23Z',stone)+path('M32 168 C57 146 74 186 100 165 S143 156 157 164','none',paper,3);
 if(k===LOVE) return rect(23,45,134,145,red)+circle(68,107,42,paper)+circle(112,107,42,ink)+path('M90 81 C105 58 132 93 106 115L90 131L74 115C48 93 75 58 90 81Z',sun)+line(23,176,157,176,ink,4);
 if(k===HERMIT) return rect(23,45,134,145,ink)+poly('23,190 88,65 157,190',red)+poly('64,174 91,101 124,174',paper)+circle(95,109,10,ink)+rect(99,128,8,11,sun)+star(110,133,17,sun);
 return rect(23,45,134,145,ink)+circle(90,117,45,red)+star(90,117,29,paper)+ruled(23,178,134,2,stone,7);
}
function swissBack(p){const [paper,ink,red,stone,sun]=p;return art(rect(0,0,180,270,paper)+rect(15,15,150,240,ink)+rect(20,20,140,230,paper)+rect(32,40,116,190,red)+circle(90,135,46,ink)+circle(90,135,28,paper)+star(90,135,22,red)+line(32,135,148,135,paper,2)+line(90,40,90,230,paper,2)+text(23,34,'W / T',8,ink,900)+text(157,244,'78',8,ink,900,'end')+cross(9,135,ink)+cross(171,135,ink),'国际栅格 · 背面')}
function swissFront(c,p){const k=identify(c),[paper,ink,red,stone,sun]=p;return art(rect(0,0,180,270,paper)+text(15,29,number[k],28,red,900)+text(166,27,'MAJOR / ARCANA',6,ink,600,'end')+line(15,35,165,35,ink,2)+swissScene(k,p)+text(23,205,latin[k],12,ink,900)+text(23,224,k==='general'?(c.name||han[k]):han[k],14,ink,700)+rect(23,232,134,14,ink)+text(29,242,short[k],7,paper,700)+bars(133,236,24,7,paper)+cross(168,253,red),'国际栅格 · '+(c.name||han[k]))}

function zineScene(k,p){const [paper,ink,pink,blue,lime]=p;
 if(k===STAR)return path('M20 161 Q44 137 69 164T118 166T159 160V186H20Z',blue)+path('M20 173 Q46 157 68 175T118 171T159 175','none',paper,3)+star(106,73,36,pink)+star(103,70,33,lime)+circle(52,92,22,blue)+path('M38 110 Q56 94 77 111L84 145Q71 153 61 144L51 130L45 149Z',pink,ink,2)+path('M50 142Q72 134 91 154L84 163Q75 166 69 157L60 156L49 171L35 166Z',ink);
 if(k===LOVE)return path('M30 144 Q15 103 48 87 Q70 74 89 107Q110 72 137 87Q166 104 151 144Q136 166 90 182Z',pink)+path('M34 145Q23 107 50 89Q69 78 89 108Q111 77 137 89Q160 108 147 145','none',ink,3)+circle(60,109,23,blue)+circle(119,108,23,lime)+path('M45 117Q62 133 80 130L91 138L77 154Q49 150 34 137Z',blue)+path('M137 117Q120 134 103 129L90 138L103 154Q131 150 146 138Z',lime)+star(91,68,17,blue)+star(39,68,7,pink);
 if(k===HERMIT)return path('M20 184L49 141L75 159L116 100L160 184Z',blue)+path('M25 185L67 159L88 179L117 148L158 186Z',lime)+circle(91,107,14,pink)+path('M75 113Q91 98 106 119L118 155L64 159Z',ink)+path('M88 125L92 145L126 134','none',paper,4)+rect(124,126,15,20,pink,ink)+star(133,134,9,lime)+star(43,80,19,pink)+star(64,60,8,blue);
 return circle(90,121,60,pink)+star(87,119,52,blue)+star(96,126,40,lime);
}
function zineBack(p){const [paper,ink,pink,blue,lime]=p;let d=rect(0,0,180,270,paper)+rect(10,10,160,250,pink);for(let i=0;i<5;i++){for(let j=0;j<3;j++){const x=30+j*60,y=30+i*49;d+=star(x+3,y+3,16,blue)+star(x,y,16,lime);}}return art(d+rect(25,119,130,32,ink)+text(90,139,'WAN XIANG',13,paper,900,'middle')+text(90,20,'◇',8,ink,900,'middle')+text(90,252,'◇',8,ink,900,'middle'),'双色错位小志 · 背面')}
function zineFront(c,p){const k=identify(c),[paper,ink,pink,blue,lime]=p;return art(rect(0,0,180,270,paper)+rect(7,8,166,254,'none',blue)+rect(12,14,156,241,'none',ink)+path('M15 53L164 45L158 68L19 73Z',pink)+text(22,60,number[k]+' / '+short[k],15,ink,900)+halftone(21,81,140,110,blue,9,.13)+zineScene(k,p)+path('M14 198L169 190L165 238L17 244Z',lime)+text(90,219,latin[k],14,ink,900,'middle')+text(90,235,k==='general'?(c.name||han[k]):han[k],13,ink,800,'middle')+cross(19,22,blue)+cross(161,251,blue),'双色错位小志 · '+(c.name||han[k]))}
function archiveScene(k,p){const [paper,ink,jade,pale,gray]=p;
 let d=rect(34,53,126,142,pale)+ruled(34,60,126,11,gray,12)+line(47,53,47,195,gray,.5)+line(147,53,147,195,gray,.5);
 if(k===STAR)return d+circle(93,100,37,'none',ink,1.4)+star(93,100,28,jade)+line(47,176,147,176,ink)+path('M47 163 Q69 153 88 164T125 163T147 162','none',ink,1.8)+line(93,57,93,144,ink,.7)+line(51,100,137,100,ink,.7)+circle(117,77,5,ink)+circle(67,133,4,ink);
 if(k===LOVE)return d+circle(78,111,34,'none',ink,2)+circle(116,111,34,'none',ink,2)+path('M97 93C112 79 127 103 97 135C67 103 82 79 97 93Z',jade)+line(78,77,116,145,ink,.7)+line(116,77,78,145,ink,.7)+circle(78,111,5,ink)+circle(116,111,5,ink);
 if(k===HERMIT)return d+path('M40 189L88 79L149 189','none',ink,2)+path('M61 189L96 127L130 189','none',ink,1.4)+circle(94,105,8,jade)+circle(94,105,18,'none',ink,1)+rect(96,127,13,18,ink)+rect(97,129,11,14,jade)+line(102,159,108,179,ink,1.7)+line(102,159,94,178,ink,1.7)+line(102,147,102,160,ink,1.7);
 return d+circle(97,126,41,'none',ink,2)+star(97,126,26,jade)+circle(97,126,10,ink);
}
function archiveBack(p){const [paper,ink,jade,pale,gray]=p;return art(rect(0,0,180,270,paper)+rect(12,12,156,246,'none',ink)+rect(20,20,140,230,pale)+ruled(20,24,140,19,gray,12)+line(90,20,90,250,gray,.7)+circle(90,135,52,paper,ink,1.5)+circle(90,135,42,'none',jade,2)+circle(90,135,24,'none',ink,1)+star(90,135,17,jade)+line(90,82,90,188,ink,.8)+line(38,135,142,135,ink,.8)+text(23,34,'ARCHIVE',8,ink,900)+text(157,242,'014',8,ink,900,'end')+bars(23,230,24,9,ink),'静观档案 · 背面')}
function archiveFront(c,p){const k=identify(c),[paper,ink,jade,pale,gray]=p;return art(rect(0,0,180,270,paper)+rect(11,12,158,246,'none',ink)+rect(12,13,17,244,ink)+text(20,31,number[k],7,paper,600,'middle')+text(39,28,'TAROT FIELD MANUAL',7,ink,700)+text(39,40,'REFERENCE / 78',5.5,ink,500)+archiveScene(k,p)+text(39,212,k==='general'?(c.name||han[k]):han[k],16,ink,700)+text(39,225,latin[k],10,ink,700)+line(39,231,160,231,ink,1)+text(39,243,'OBSERVATION: '+short[k],6,ink,600)+bars(135,238,25,8,ink)+text(20,241,'◇',7,paper,700,'middle'),'静观档案 · '+(c.name||han[k]))}
function nocturneScene(k,p){const [paper,ink,acid,purple,pale]=p;
 const d=rect(12,56,156,150,ink)+halftone(19,62,145,139,pale,7,.22);
 if(k===STAR)return d+circle(95,104,40,purple)+star(99,98,43,acid)+star(94,102,40,paper)+path('M12 176Q55 142 92 172T168 170L168 206H12Z',purple)+path('M12 191Q51 159 91 188T168 184','none',acid,3);
 if(k===LOVE)return d+circle(67,123,42,purple)+circle(113,123,42,acid)+path('M90 91C109 74 140 106 119 128L90 154L61 128C40 106 71 74 90 91Z',ink)+circle(56,111,17,paper)+circle(127,109,17,pinkish(p))+path('M51 129Q63 144 85 144L90 157L72 162L41 144Z',paper)+path('M133 129Q116 144 95 144L90 157L108 162L143 144Z',pinkish(p));
 if(k===HERMIT)return d+poly('12,206 91,72 168,206',purple)+poly('49,206 97,108 137,206',ink)+circle(98,133,14,acid)+path('M86 142L105 142L120 183L70 185Z',paper)+line(105,152,132,140,paper,3)+rect(128,128,12,22,acid)+star(134,139,16,acid);
 return d+circle(90,128,44,purple)+circle(90,128,27,acid)+star(90,128,18,ink);
}
function pinkish(p){return p[4]}
function nocturneBack(p){const [paper,ink,acid,purple,pale]=p;return art(rect(0,0,180,270,ink)+rect(11,11,158,248,purple)+halftone(15,16,151,239,acid,6,.24)+circle(90,135,65,ink)+circle(90,135,55,'none',acid,2)+circle(90,135,45,acid)+path('M45 135Q90 72 135 135Q90 198 45 135Z',ink)+circle(90,135,15,paper)+star(90,135,9,acid)+text(20,32,'WX',10,paper,900)+text(160,244,'08:08',10,paper,900,'end'),'夜班双色 · 背面')}
function nocturneFront(c,p){const k=identify(c),[paper,ink,acid,purple,pale]=p;return art(rect(0,0,180,270,ink)+rect(6,6,168,258,paper)+rect(12,12,156,41,acid)+text(17,35,number[k],25,ink,900)+text(159,28,'NIGHT EDITION',7,ink,900,'end')+text(159,40,'ARCANA  /  2027',6,ink,500,'end')+nocturneScene(k,p)+rect(12,210,156,48,purple)+text(19,229,latin[k],12,paper,900)+text(19,247,k==='general'?(c.name||han[k]):han[k],14,paper,600)+bars(140,241,21,10,paper)+cross(172,11,ink),'夜班双色 · '+(c.name||han[k]))}

const defs=[
 {id:'riso-1',name:'国际栅格 / Swiss Index',concept:'像一张清晰的国际主义海报：严谨栅格、巨大编号、留白和三原色符号对话。',palette:['#F2EFE6','#20221F','#B52232','#C8C9BE','#E9AE36'],font:'Helvetica / Arial、无衬线 CJK；高对比标题',layout:'非对称信息栅格；窄红色索引、规则线、直角黑边与大留白',texture:'干净平面，印刷套准标、短条码；无模拟纸污',back:'轴对称红底几何靶心、十字准线',front:'星/相交圆/山峰人物，以负形、块面塑造卡牌主体',drawBack:swissBack,drawFront:swissFront},
 {id:'riso-2',name:'双色错位小志 / PLAY ZINE',concept:'像翻看独立艺术书展的小志：荧光两色套印、手感几何插画和贴纸式节奏。',palette:['#FFF0D4','#182D45','#F1618F','#167CB1','#BCD548'],font:'粗体 rounded/Arial Black + 普通无衬线',layout:'轻微倾斜色条、拼贴纸框、两列可错位入口；不规则标题块',texture:'独立油墨点阵、偏移双色轮廓、纸色',back:'对称错位星印与黑色腰封',front:'星河中人物、两人相拥、山中行者；剪纸轮廓和错印色块',drawBack:zineBack,drawFront:zineFront},
 {id:'riso-3',name:'静观档案 / FIELD MANUAL',concept:'把占卜当作一页观察日志：理性图解、校准线、墨绿标记，鼓励用户记录而非预测。',palette:['#F0F0E7','#233D34','#5E9A71','#DFE8DC','#B7C4B8'],font:'系统等宽 mono + 窄衬线 CJK；工整编号',layout:'档案页双栏、垂直书脊号、方格标注与索引式清单',texture:'细灰格线、淡墨层、针管线绘、位置标记',back:'中心观察圆盘与网格索引',front:'星图、相交维恩圆、山地路线/灯光，三种测绘式抽象插图',drawBack:archiveBack,drawFront:archiveFront},
 {id:'riso-4',name:'夜班双色 / NIGHT SHIFT',concept:'一张深夜地下印刷海报：饱和荧光油墨、深黑对比与图像半调，把神秘感放在现代编辑语言中。',palette:['#F5EEDC','#24283D','#E9F355','#534B9C','#EAA9CD'],font:'粗重现代无衬线、数字工业风，窄注释',layout:'反白版面、满版插画切面、分栏标题与饱和功能按钮',texture:'半调网点、复印线、墨色层次',back:'夜视椭圆和亮色圆心，印刷编号',front:'荧光星河、双人剪影、夜山持灯，胶片式块面人物',drawBack:nocturneBack,drawFront:nocturneFront}
];

function scope(v){
 const s=`.sample[data-variant='${v.id}']`, [paper,ink,a,b,c]=v.palette;
 const pre=`${s}{--r-paper:${paper};--r-ink:${ink};--r-a:${a};--r-b:${b};--r-c:${c};}
${s} .demo-page{position:relative;isolation:isolate;background:${paper};color:${ink};border:1px solid ${ink};overflow:hidden;box-shadow:none;min-height:0}
${s} .demo-header{color:${ink};border-bottom:1px solid ${ink};background:none}
${s} .demo-header *,${s} .demo-hero *,${s} .demo-choices *,${s} .demo-actions *{text-shadow:none}
${s} .demo-hero{position:relative;color:${ink};background:none;border:0}
${s} .demo-hero h1,${s} .demo-hero h2,${s} .demo-hero h3{color:inherit}
${s} .demo-cards{position:relative;background:transparent;border:0;border-radius:0}
${s} .deck-card{background:transparent;border:none;border-radius:0;box-shadow:0 4px 12px #0002}
${s} .deck-card svg{display:block;width:100%;height:auto}
${s} .choice{color:${ink};background:transparent;border:1px solid ${ink};border-radius:0;box-shadow:none}
${s} .demo-actions button,${s} .demo-actions a{background:${ink};color:${paper};border:1px solid ${ink};border-radius:0;text-shadow:none}
${s} .demo-actions button+button{background:transparent;color:${ink}}
`;
 if(v.id==='riso-1')return pre+`
${s} .demo-page{font-family:Arial,"Noto Sans SC",sans-serif;padding:17px;background-image:linear-gradient(90deg,transparent 0 93%,#B5223220 93% 93.4%, transparent 93.4%)}
${s} .demo-header{font-weight:800;letter-spacing:-.02em;border-bottom:3px solid ${ink};padding-bottom:9px}
${s} .demo-hero{border-left:8px solid ${a};padding:14px 11px;margin:15px 0}
${s} .demo-hero h1,${s} .demo-hero h2,${s} .demo-hero h3{font-family:Arial,"Noto Sans SC",sans-serif;font-weight:900;letter-spacing:-.07em;font-size:clamp(22px,2.1vw,33px);line-height:1.12}
${s} .demo-hero p{color:${ink};font-size:12px}
${s} .demo-choices{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0}
${s} .choice{padding:12px 8px;font-weight:800;border-width:2px 1px 2px 0}
${s} .choice:first-child{background:${a};color:${paper};border-color:${a}}
${s} .demo-cards{border-top:3px solid ${ink};border-bottom:1px solid ${ink};margin-top:15px;padding:12px 0}
${s} .demo-actions button:first-child{background:${a};border-color:${a}}`;
 if(v.id==='riso-2')return pre+`
${s} .demo-page{font-family:"Arial Rounded MT Bold",Arial,"Noto Sans SC",sans-serif;padding:19px;background-image:radial-gradient(${b}19 .65px,transparent .7px);background-size:5px 5px;border:2px solid ${ink}}
${s} .demo-header{font-weight:900;transform:rotate(-1.5deg);border-bottom:4px solid ${b};padding:7px;color:${paper};background:${ink}}
${s} .demo-hero{margin:12px 0;padding:15px 9px;transform:rotate(.7deg);background:${a};box-shadow:5px 5px 0 ${b};border:2px solid ${ink}}
${s} .demo-hero h1,${s} .demo-hero h2,${s} .demo-hero h3{font-family:"Arial Rounded MT Bold",Arial,"Noto Sans SC",sans-serif;font-weight:1000;font-size:clamp(24px,2.5vw,35px);letter-spacing:-.08em}
${s} .demo-choices{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}
${s} .choice{background:${c};border:2px solid ${ink};box-shadow:3px 3px 0 ${ink};transform:rotate(-1deg);padding:10px 8px;font-weight:900}
${s} .choice+ .choice{transform:rotate(1deg);background:${a}}
${s} .demo-cards{margin:10px 0;padding:12px 0;background:${paper}}
${s} .deck-card:nth-child(2n){transform:rotate(3deg);box-shadow:3px 4px 0 ${b}}
${s} .deck-card:nth-child(2n+1){transform:rotate(-2deg)}
${s} .demo-actions button:first-child{background:${b};border:2px solid ${ink};box-shadow:2px 2px 0 ${ink}}
${s} .demo-actions button+button{background:${c}}`;
 if(v.id==='riso-3')return pre+`
${s} .demo-page{font-family:"Courier New","Noto Sans SC",monospace;padding:20px 13px 20px 23px;border:1px solid ${ink};background-image:linear-gradient(90deg,${ink} 0 11px,transparent 11px),repeating-linear-gradient(0deg,transparent 0 14px,${b} 14px 15px)}
${s} .demo-header{font-size:11px;font-weight:700;letter-spacing:.08em;border-bottom:1px dashed ${ink};padding-bottom:9px}
${s} .demo-hero{padding:14px 10px;margin:10px 0;border:1px solid ${ink};background:${paper}}
${s} .demo-hero h1,${s} .demo-hero h2,${s} .demo-hero h3{font-family:"Noto Serif CJK SC","Songti SC",serif;font-weight:600;font-size:clamp(20px,2vw,28px);letter-spacing:.01em}
${s} .demo-hero p{font-family:Arial,sans-serif}
${s} .demo-choices{display:grid;grid-template-columns:1fr;gap:4px;counter-reset:riso-option}
${s} .choice{counter-increment:riso-option;background:${b};border-bottom:1px dotted ${ink};padding:9px 10px}
${s} .choice:before{content:counter(riso-option,decimal-leading-zero) " / ";color:${ink};font-weight:800;font-family:monospace}
${s} .choice:first-child{border-left:6px solid ${a}}
${s} .demo-cards{border:1px dashed ${ink};padding:9px 5px;background:${paper}}
${s} .deck-card{outline:1px solid ${c};box-shadow:none}
${s} .demo-actions button:first-child{background:${ink};color:${paper}}`;
 return pre+`
${s} .demo-page{padding:13px;background:${ink};color:${paper};font-family:Arial,"Noto Sans SC",sans-serif;border:2px solid ${ink}}
${s} .demo-header{padding:9px;background:${a};color:${ink};font-weight:900;border:none;border-bottom:4px solid ${b}}
${s} .demo-hero{padding:19px 12px;margin:10px 0;background:${b};color:${paper};border:1px solid ${a};overflow:hidden}
${s} .demo-hero:after{content:'';pointer-events:none;position:absolute;inset:0;background-image:radial-gradient(${a}45 .7px,transparent .8px);background-size:6px 6px;opacity:.38;z-index:-1}
${s} .demo-hero h1,${s} .demo-hero h2,${s} .demo-hero h3{font-family:Arial,"Noto Sans SC",sans-serif;font-weight:900;font-size:clamp(24px,2.5vw,36px);letter-spacing:-.07em}
${s} .demo-hero p{color:${paper}}
${s} .demo-choices{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);gap:4px}
${s} .choice{background:${paper};border:0;color:${ink};padding:12px 8px;font-weight:800}
${s} .choice+ .choice{background:${a}}
${s} .demo-cards{border-top:2px solid ${a};border-bottom:2px solid ${a};padding:13px 0;margin:10px 0;background-image:radial-gradient(${paper}18 1px,transparent 1px);background-size:6px 6px}
${s} .deck-card{outline:1px solid ${a};box-shadow:none}
${s} .demo-actions button:first-child{background:${a};border-color:${a};color:${ink}}
${s} .demo-actions button+button{color:${paper};border-color:${paper}}`;
}
export const family={id:'riso',name:'现代编辑与孔版印刷',variants:defs.map(v=>({
 id:v.id,name:v.name,concept:v.concept,palette:v.palette,font:v.font,layout:v.layout,texture:v.texture,back:v.back,front:v.front,css:scope(v),
 renderBack:()=>v.drawBack(v.palette), renderFront:(card={})=>v.drawFront(card,v.palette)
}))};
