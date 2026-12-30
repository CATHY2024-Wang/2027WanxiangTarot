// Original pastoral tarot: compact pixel scenes with a shared hand-painted 16-bit frame.
// No game, third-party deck or screenshot assets are embedded.
const C={
 ink:'#3d251e',
 shadow:'#624130',
 bark:'#98643e',
 amber:'#dba253',
 gold:'#f1ce75',
 pale:'#ffedba',
 paper:'#f8deb1',
 vanilla:'#f5e8bf',
 soil:'#b28552',
 path:'#d5ac74',
 red:'#a95945',
 flame:'#df8853',
 rose:'#e2a17f',
 dark:'#354b36',
 moss:'#4e6746',
 green:'#6d8b4c',
 leaf:'#9aac65',
 light:'#c9c982',
 dusk:'#658790',
 water:'#80aeb1',
 foam:'#cfe3d1',
 sky:'#afcfc3',
 silver:'#c5d1bc',
 night:'#304c56',
 purple:'#8c7382'
};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const r=(x,y,w,h,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
function pixel(x,y,rows,colors,size=1) {
  let out='';
  for(let j=0;j<rows.length;j++) {
    const row=rows[j];
    for(let i=0;i<row.length;) {
      const k=row[i];let end=i+1;
      while(end<row.length&&row[end]===k)end++;
      if(k!=='.'&&colors[k])out+=r(x+i*size,y+j*size,(end-i)*size,size,colors[k]);
      i=end;
    }
  }
  return out;
}
function compact(body){
  // Compact consecutive rect paint runs into path commands without changing painter order.
  let last='', commands='', out='', cursor=0;
  const re=/<rect x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)" fill="([^"]+)"\/>/g;
  const flush=()=>{if(commands)out+=`<path fill="${last}" d="${commands}"/>`;commands='';};
  for(const m of body.matchAll(re)){
    if(m.index!==cursor){flush();out+=body.slice(cursor,m.index);}
    const [_,x,y,w,h,col]=m;
    if(col!==last){flush();last=col;}
    commands+=`M${x} ${y}h${w}v${h}h-${w}Z`;
    cursor=m.index+m[0].length;
  }
  flush();out+=body.slice(cursor);return out;
}
function svg(w,h,body,preserve='xMidYMid meet'){
  body=compact(body).replace(/></g,'>\n<');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="${preserve}" shape-rendering="crispEdges" aria-hidden="true" focusable="false">\n${body}\n</svg>`;
}
function layer(x,y,w,h,col){
  return r(x+4,y,w-8,h,col)+r(x,y+4,w,h-8,col)+r(x+2,y+2,w-4,h-4,col);
}
function frame(){
  // V2: crafted timber edge, fine pinstripes and a dark botanical inlay; quieter than concentric bands.
  let a=layer(0,0,128,192,C.ink)+layer(2,2,124,188,C.shadow);
  a+=layer(4,4,120,184,C.bark)+layer(6,6,116,180,C.amber);
  a+=layer(7,7,114,178,C.ink)+layer(8,8,112,176,C.dark);
  a+=layer(12,12,104,168,C.moss)+layer(13,13,102,166,C.gold);
  a+=layer(14,14,100,164,C.paper)+layer(16,16,96,160,C.ink);
  a+=layer(17,17,94,158,C.pale);
  for(const v of [8,11,14]){a+=r(v+3,v,128-2*v-6,1,v===8?C.gold:C.soil)+r(v+3,191-v,128-2*v-6,1,v===8?C.gold:C.soil);}
  for(let i=0;i<8;i++){
    let x=11,y=20+i*21;
    a+=r(x,y,2,4,C.leaf)+r(x-1,y+2,4,1,C.amber);
    a+=r(128-x-2,192-y-4,2,4,C.leaf)+r(128-x-3,192-y-3,4,1,C.amber);
  }
  return a;
}
function botanicalCorner(x,y,sx=1,sy=1){
  const a=pixel(0,0,[
    'aaaaaaaaaaaaaaaaaa',
    'abbbbbbbbbbbbbbbbb',
    'abccccccccccccccc.',
    'abcddddd....ddd...',
    'abccd......ddedd..',
    'abcd...ggg..ddd...',
    'abcd..gGggg.......',
    'abcd.gGggg.G......',
    'abc..ggggG..g.....',
    'abc....gggGGGg....',
    'abc.......gGggg...',
    'abc........ggg....',
    'ab...ddd..........',
    'ab..ddeed.........',
    'ab...ddd..........',
    'a.................',
    'a.................',
    'a.................'
  ],{a:C.ink,b:C.amber,c:C.gold,d:C.red,e:C.pale,g:C.green,G:C.light});
  return `<g transform="translate(${x} ${y}) scale(${sx} ${sy})">${a}</g>`;
}
const flower=(x,y,k=0,s=1)=>{
  const colors=[C.rose,C.gold,C.pale,C.red];
  const color=colors[k%4];
  return pixel(x,y,['..ppp..','.ppppp.','pppyp-p','.ppppp.','..ppp..','...g...','.l.g...','..gg.l.','...gl..','...g...'],{p:color,y:C.amber,'-':C.pale,g:C.moss,l:C.leaf},s);
};
function vine(x,y,sx,sy){
  let a='';
  for(let i=0;i<9;i++){
    const Y=i*5,dx=i%2?2:0;
    a+=r(dx,Y,2,8,C.dark);
    a+=pixel(dx-4,Y+1,['ll..','.llg','..gg'],{l:C.leaf,g:C.green});
    a+=pixel(dx+2,Y+3,['.ggg','llgg','ll..'],{l:C.light,g:C.green});
    if(i===2||i===7)a+=flower(dx-2,Y-1,i,1);
  }
  return `<g transform="translate(${x} ${y}) scale(${sx} ${sy})">${a}</g>`;
}
function star(x,y,sz,col=C.pale){
  return pixel(x,y,['....a....','....a....','...aaa...','..aabaa..','aaaabaaaa','..aabaa..','...aaa...','....a....','....a....'],{a:col,b:C.gold},sz);
}
function seed(x,y,s=1){
  return pixel(x,y,[
   '..........gg..........',
   '.........gllg.........',
   '........glllg.........',
   '.......ggllgg..ggg....',
   '.......gllgg..gllgg...',
   '.......glg...gllggg...',
   '......ggg...gllgg.....',
   '....gggg..gglgg.......',
   '..gglggg.ggggg........',
   '.ggllggg.ggg..........',
   '.gglgggg.g............',
   '..ggggg.gg............',
   '...ggg.ggg............',
   '......ggg.............',
   '.....ggg..............',
   '....ggg...............',
   '....ggg...............',
   '....ggg...............'
  ],{g:C.green,l:C.light},s);
}
let cachedBack;
export function renderBack() {
  if(cachedBack)return cachedBack;
  let a=frame();
  a+=r(19,19,90,154,C.dark);
  a+=r(21,21,86,150,'#536b45');
  for(let j=0;j<10;j++)for(let i=0;i<11;i++){
    const x=23+i*8+(j%2?3:0),y=24+j*7;
    const mark=(i+j)%2===0?1:(i+j)%3===0?3:0;
    if(mark){const col=mark===1?C.leaf:'#67824f';a+=r(x,y,mark,1,col)+r(128-x-mark,191-y,mark,1,col);}
  }
  // The original hand-drawn reversible SVG stays as visible geometrical foundation.
  a+=botanicalCorner(17,17);
  a+=botanicalCorner(111,17,-1,1);
  a+=botanicalCorner(17,175,1,-1);
  a+=botanicalCorner(111,175,-1,-1);
  a+=vine(23,49,1,1)+vine(105,49,-1,1)+vine(23,143,1,-1)+vine(105,143,-1,-1);
  // Nested descending square medallion. Symmetric across both axes.
  for(let n=0;n<5;n++){
    const w=68-6*n,y=96-w/2;
    a+=layer(64-w/2,y,w,w,[C.ink,C.gold,C.bark,C.pale,C.moss][n]);
  }
  a+=layer(42,74,44,44,C.dark);
  // A reversible seed jewel: a gold-edged diamond, seed kernels and two curved tendrils.
  const jewel=pixel(54,79,[
   '........gg........','.......gppg.......','......gppppg......','.....gpddddpg.....','....gpdllll dpg....'.replace(' ',''),
   '...gpdllllldpg...','..gpdlllgglldpg..','.gpdllgggglldpg.','gpdllgggllgglldpg','gpdllgglgggglldpg',
   '.gpdllgggglldpg.','..gpdlllgglldpg..','...gpdllllldpg...','....gpdllldpg....','.....gpdddpg.....','......gppg......',
  ],{g:C.gold,p:C.amber,d:C.dark,l:C.light});
  const sprig=pixel(40,74,['......ll.....','.....lgg.....','....lgg......','...lgg.......','..ggg..ll....','.ggg..lgg....','ggg..lgg.....','ggg.ggg......','ggggg........','ggg..........','gg...........'],{g:C.green,l:C.light});
  a+=jewel+`<g transform="translate(128 192) rotate(180)">${jewel}</g>`;
  a+=sprig+`<g transform="translate(128 192) rotate(180)">${sprig}</g>`;
  a+=flower(78,78,0,.75)+`<g transform="translate(128 192) rotate(180)">${flower(78,78,0,.75)}</g>`;
  let ticks='';
  for(let i=0;i<11;i++){
    const x=36+i*5;
    ticks+=r(x,61,2,1,C.pale)+r(x,130,2,1,C.pale);
  }
  a+=ticks;
  for(const y of [61,130])a+=flower(60,y-4,0,1)+flower(45,y-4,2,1)+flower(75,y-4,2,1);
  for(let i=0;i<4;i++){
    const k=8-i*2;
    a+=r(64-k,34+i*2,2*k,2,[C.gold,C.amber,C.pale,C.ink][i]);
    a+=r(64-k,156-i*2,2*k,2,[C.gold,C.amber,C.pale,C.ink][i]);
  }
  a+=star(60,39,1)+star(60,143,1);
  // Original handcrafted corner/medallion layer remains; high precision symmetric textile is overlaid within it.
  a+=imageAsset('back-texture',17,17,94,158);
  a+=botanicalCorner(17,17)+botanicalCorner(111,17,-1,1)+botanicalCorner(17,175,1,-1)+botanicalCorner(111,175,-1,-1);
  return cachedBack=svg(128,192,a);
}
function tree(x,y,s=1,winter=false) {
  const c=winter?[C.dark,C.silver,C.foam,C.pale]:[C.dark,C.green,C.leaf,C.light];
  const rows=[
    '...........dddddd...........',
    '.........ddd1111ddd.........',
    '......ddd111222111ddd.......',
    '.....dd1112222211111dd......',
    '...dd111122222111111ddd.....',
    '..dd1122222221111dd111dd....',
    '.dd112222111111111ddd111dd..',
    '.d112222211112221111ddd11d..',
    'd111221111112222211111ddd11.',
    'dd11111111122222111111dd11d.',
    '.dd1111111111111111111dd1d..',
    '..dddddd11111111111ddddddd..',
    '....dddddddddddddddddd......',
    '............bbb.............',
    '............bcb.............',
    '............bcb.............',
    '...........bbcb.............'
  ];
  let g=pixel(x,y,rows,{d:c[0],1:c[1],2:c[2],b:C.shadow,c:C.bark},s);
  for(let i=0;i<12;i++) {
    const xx=(i*7+5)%21+3,yy=(i*5+4)%9+2;
    g+=r(x+xx*s,y+yy*s,2*s,s,i%3===0?c[3]:c[0]);
  }
  return g;
}
function pine(x,y,s=1){
  return pixel(x,y,[
    '..........1..........','.........121.........','........12221........','.......1222211.......',
    '......112222111......','.........121.........','......112222111......','.....11222221111.....',
    '....1122222211111....','...112222221111111...','.......1122111.......','.....11122222111.....',
    '....1112222221111....','...111222222211111...','..11122222221111111..','.011112222211111110.',
    '000001111111100000000','.........bbb.........','.........bcb.........','.........bcb.........'
  ],{0:C.dark,1:C.moss,2:C.leaf,b:C.shadow,c:C.bark},s);
}
function home(x,y,s=1) {
  let a=r(x+6*s,y+14*s,39*s,31*s,C.shadow)+r(x+8*s,y+16*s,35*s,27*s,C.paper);
  for(let i=0;i<6;i++)a+=r(x+8*s,y+(18+i*4)*s,35*s,s,C.soil);
  for(let i=0;i<11;i++)a+=r(x+i*2*s,y+(20-i*2)*s,(51-i*4)*s,3*s,i%3===0?C.red:C.flame);
  a+=r(x+35*s,y+2*s,4*s,13*s,C.shadow)+r(x+34*s,y+s,6*s,3*s,C.bark);
  a+=r(x+14*s,y+27*s,9*s,10*s,C.ink)+r(x+15*s,y+28*s,7*s,7*s,C.sky);
  a+=r(x+18*s,y+28*s,s,7*s,C.shadow)+r(x+15*s,y+31*s,7*s,s,C.shadow);
  a+=r(x+29*s,y+28*s,9*s,15*s,C.ink)+r(x+31*s,y+30*s,5*s,12*s,C.soil);
  a+=r(x+35*s,y+35*s,s,s,C.gold)+r(x+27*s,y+44*s,14*s,2*s,C.shadow);
  // Roof tile seams, eaves and lit panes create tangible building depth.
  for(let j=0;j<4;j++)for(let i=0;i<5-j;i++)a+=r(x+(7+j*3+i*7)*s,y+(17-j*4)*s,4*s,s,j%2?C.red:C.bark);
  a+=r(x+4*s,y+21*s,43*s,2*s,C.ink)+r(x+9*s,y+22*s,34*s,s,C.amber);
  a+=r(x+16*s,y+29*s,2*s,2*s,C.gold)+r(x+20*s,y+33*s,2*s,s,C.pale);
  a+=r(x+28*s,y+46*s,13*s,2*s,C.soil)+r(x+25*s,y+48*s,19*s,2*s,C.path);
  a+=flower(x+3*s,y+33*s,0,s*.75)+flower(x+43*s,y+35*s,2,s*.7);
  return a;
}
function person(x,y,s=1,garment=C.red,hair=C.shadow) {
  const rows=[
    '....aaaa....','...ahhhha...','..ahhhhhaa..','..ahhhwwaa..','..ahkfkwaa..','...appppa...',
    '....aaaa....','...sbbbbbs..','..ssbbbbbb..','..ppbbbbbp..','...bbbbbb...','...bdbbbb...',
    '...bdbdbb...','...dd.dd....','...aa.aa....'
  ];
  return pixel(x,y,rows,{a:C.shadow,h:hair,w:C.paper,k:C.ink,f:'#eec7a1',p:C.rose,s:C.amber,b:garment,d:C.dark},s);
}
function lantern(x,y,s=1){
  return pixel(x,y,['..aaa..','.aaaaa.','.agpga.','.agpga.','.agpga.','.agpga.','.aaaaa.','..aaa..','...a...'],{a:C.ink,g:C.gold,p:C.pale},s);
}
function moon(x,y,s=1){
  return pixel(x,y,['..pppp..','.pppp...','pppp....','ppp.....','ppp.....','pppp....','.pppp...','..pppp..'],{p:C.pale},s);
}
function sun(x,y,s=1){
  return pixel(x,y,['....g....','....g....','..ggpgg..','.ggpppgg.','ggpppppgg','.ggpppgg.','..ggpgg..','....g....','....g....'],{g:C.amber,p:C.pale},s);
}
function heart(x,y,s=1){
  return pixel(x,y,['.rr.rr.','rrrrrrr','rgrrrrr','.rrrrr.','..rrr..','...r...'],{r:C.red,g:C.rose},s);
}
function crown(x,y,s=1){
  return pixel(x,y,['g.....g.','gg...gg.','gg.g.gg.','ggggggg.','gpgpgpg.','ggggggg.'],{g:C.gold,p:C.red},s);
}
function sword(x,y,s=1){
  return pixel(x,y,['....p....','...ppp...','...ppp...','...psp...','...psp...','...psp...','...psp...','...psp...','ggggggggg','...aaa...','...aaa...','...gag...','...ggg...'],{p:C.foam,s:C.dusk,g:C.gold,a:C.shadow},s);
}
function cup(x,y,s=1){
  return pixel(x,y,['ggggggggg','gpppppppg','gpppppppg','.ggpppgg.','..ggggg..','....g....','....g....','..ggggg..','..gpgpg..'],{g:C.gold,p:C.dusk},s);
}
function wand(x,y,s=1){
  return pixel(x,y,['....a..','...aaa.','..agaa.','..agaa.','...ag..','...agg.','...aggg','..aag..','..ag...','..ag...','..a....','..a....','..a....'],{a:C.bark,g:C.leaf},s);
}
function coin(x,y,s=1){
  const rows=['...ggg...','..gpppg..','.gpppppg.','gpppgpppg','gppgggppg','gpppgpppg','.gpppppg.','..gpppg..','...ggg...'];
  return pixel(x,y,rows,{g:C.amber,p:C.gold},s);
}
function book(x,y,s=1){
  return pixel(x,y,['.aaaaaaa.','abbbabbb.','abbbabbb.','abbbabbb.','abbbabbb.','.aaaaaaa.'],{a:C.shadow,b:C.pale},s);
}
function landscape(night=false,season=0){
  let a=r(19,19,90,131,night?C.night:C.sky);
  a+=r(19,47,90,103,night?C.dark:C.green);
  a+=r(19,62,90,88,night?'#455f46':C.leaf);
  a+=r(19,91,90,59,night?'#52674c':'#7c9756');
  // Layered stepped hills and discrete bands. Fine pixels establish material.
  for(let i=0;i<9;i++){
    const x=20+i*10,y=45-(i%3)*4;
    a+=r(x,y,10,15+i%3*4,night?'#45646b':'#87ad93');
  }
  for(let i=0;i<84;i++){
    const x=21+(i*37+season*11)%86,y=63+(i*23+season*7)%84;
    a+=i%11===0?flower(x,y,i,0.75):r(x,y,2,1,i%4===0?C.light:C.moss);
  }
  if(night){
    for(let i=0;i<12;i++)a+=r(22+(i*19)%82,22+(i*13)%24,1,1,C.pale);
    a+=moon(87,25,1.2)+pine(20,50,1)+pine(86,53,1);
  } else{
    a+=r(24,29,21,2,C.foam)+r(30,26,12,5,C.foam);
    a+=r(75,34,22,2,C.foam)+r(80,31,10,5,C.foam);
    a+=tree(21,48,0.9,season===4)+tree(84,51,0.8,season===4);
  }
  // Near-ground silhouettes and planes: far hills, meadow shading, reed clusters, stones.
  for(const [x,y,k] of [[23,127,1],[91,139,1],[24,144,1],[98,116,1],[75,136,.8]]){
    a+=pixel(x,y,['.g...g.','llg.ggg','ggggggg','gddgdgg','ddddddd'],{g:C.moss,l:night?'#7a9564':C.light,d:night?'#354a38':'#668047'},k);
  }
  for(let i=0;i<10;i++){let x=24+(i*17+season*7)%80,y=110+(i*7)%32;a+=r(x,y,4,1,night?'#6b8058':'#9eb168')+r(x+1,y-1,1,2,C.leaf);}
  return a;
}
function pathRoad(){
  return r(61,69,13,81,C.path)+r(58,95,19,15,C.path)+r(53,112,24,11,C.path)+r(59,135,19,15,C.path);
}
function pool(x=38,y=94,w=53,h=44){
  let a='';
  // Handmade stepped oval shoreline (two sediment bands, deep water and moving reflections).
  for(let j=0;j<15;j++){
    const q=(j-7)/7,half=Math.round(w*(.5-.22*q*q)),yy=y+Math.round(j*h/15),rh=Math.ceil(h/15);
    a+=r(x+w/2-half,yy,half*2,rh,C.shadow);
    if(j>0&&j<14)a+=r(x+w/2-half+2,yy,half*2-4,rh,C.soil);
    if(j>1&&j<13)a+=r(x+w/2-half+5,yy,half*2-10,rh,j%4===0?C.dusk:C.water);
  }
  for(let i=0;i<6;i++)a+=r(x+12+i%3*7,y+8+i*5,12+i%2*7,1,i%2?C.foam:'#a5c6bf');
  for(const [dx,dy] of [[7,17],[w-7,h-12],[12,h-7]])a+=r(x+dx,y+dy,3,2,C.shadow)+r(x+dx,y+dy-1,2,1,C.pale)+r(x+dx-2,y+dy-5,1,5,C.moss);
  return a;
}
function cloakedHermit(x,y,s=1){
  return pixel(x,y,['......aaaa......','.....adddda.....','....addlllda....','....adpppdda....','....adpkpdda....','.....adddda.....','....addddddaa...','...adddlldddag..','...adlddddlagg..','..adddddddda.gg.','..addddlddda..g.','.addddlddddda.g.','.adddlddddddaa.g','adddddddddddaa.g','aaaaaaaaaaaaaa.g','..aa.....aa....g'],{a:C.shadow,d:C.dark,l:C.leaf,p:C.paper,k:C.ink,g:C.gold},s);
}
function kneelWater(x,y,s=1){
  return pixel(x,y,['....aaaa..........','...ahhhha.........','..ahpphpa.........','...appppa.........','....abbaab........','...abbbbbaa.......','..abbbbblapp......','..abbbllb..ppp....','..abbbllb...gpp...','..abbbbbba...ggg..','...abbbbbb...gwg..','..aabbbbbbbaa.gg..','.aabbllllbbbaa..w.','.aaaaabbbbaaaa..w.'],{a:C.shadow,h:C.bark,p:C.paper,b:C.dusk,l:C.sky,g:C.gold,w:C.foam},s);
}
function tower(x,y,s=1){
  let a=r(x+4*s,y+9*s,27*s,63*s,C.shadow)+r(x+6*s,y+10*s,23*s,62*s,'#a58b6b');
  for(let i=0;i<12;i++)a+=r(x+6*s,y+(12+i*5)*s,23*s,s,C.soil);
  for(let i=0;i<4;i++)a+=r(x+i*9*s,y,6*s,12*s,C.shadow);
  a+=r(x+12*s,y+26*s,11*s,17*s,C.ink)+r(x+15*s,y+29*s,5*s,11*s,C.gold);
  return a;
}
function throne(x,y,s=1){
  return r(x,y,34*s,59*s,C.shadow)+r(x+3*s,y+3*s,28*s,47*s,C.red)+
    r(x+5*s,y+5*s,24*s,41*s,C.flame)+r(x-5*s,y+43*s,44*s,5*s,C.gold)+r(x-3*s,y+48*s,40*s,10*s,C.bark);
}
function stone(x,y,s=1){
  return pixel(x,y,['..aaa..','.abbaa.','abbbbaa','abbbbaa','.aaaaa.'],{a:C.shadow,b:C.silver},s);
}
const MAJOR=['愚人','魔术师','女祭司','皇后','皇帝','教皇','恋人','战车','力量','隐士','命运之轮','正义','倒吊人','死神','节制','恶魔','高塔','星星','月亮','太阳','审判','世界'];
const EN=['THE FOOL','THE MAGICIAN','THE HIGH PRIESTESS','THE EMPRESS','THE EMPEROR','THE HIEROPHANT','THE LOVERS','THE CHARIOT','STRENGTH','THE HERMIT','WHEEL OF FORTUNE','JUSTICE','THE HANGED MAN','DEATH','TEMPERANCE','THE DEVIL','THE TOWER','THE STAR','THE MOON','THE SUN','JUDGEMENT','THE WORLD'];
function sunburst(x,y){
  let a=sun(x,y,3);
  for(const [dx,dy] of [[-10,-9],[26,-9],[-10,26],[26,26],[-15,9],[35,9],[9,-15],[9,35]])a+=r(x+dx,y+dy,3,3,C.gold);
  return a;
}
function circlePixels(x,y,rad,col){
  let a='';
  for(let j=-rad;j<=rad;j++){
    const dx=Math.floor(Math.sqrt(rad*rad-j*j));
    a+=r(x-dx,y+j,2*dx+1,1,col);
  }
  return a;
}
function wheel(x,y,rad){
  let a=circlePixels(x,y,rad,C.shadow)+circlePixels(x,y,rad-3,C.gold)+circlePixels(x,y,rad-7,C.leaf);
  for(let i=0;i<8;i++){
    const theta=i*Math.PI/4;
    for(let k=0;k<rad-3;k++){
      const xx=Math.round(x+k*Math.cos(theta)),yy=Math.round(y+k*Math.sin(theta));
      a+=r(xx,yy,2,2,C.bark);
    }
  }
  return a+circlePixels(x,y,4,C.gold);
}
function major(n){
  const night=[2,9,12,13,15,16,17,18,20].includes(n);
  let a=landscape(night,n);
  switch(n){
    case 0:
      a+=sun(88,25,2)+pathRoad()+person(45,92,2,C.flame)+flower(73,121,2,1.6)+r(71,83,3,37,C.shadow);
      a+=r(19,139,47,11,C.shadow)+r(19,133,48,5,C.soil);
      break;
    case 1:
      a+=r(32,108,64,8,C.bark)+r(36,116,4,20,C.shadow)+r(87,116,4,20,C.shadow);
      a+=person(53,77,2,C.red)+wand(35,89,1.3)+cup(46,96,1.2)+sword(66,87,1.2)+coin(82,98,1.1)+star(55,54,1.6,C.gold);
      break;
    case 2:
      a+=r(31,65,13,68,C.shadow)+r(84,65,13,68,C.pale)+r(33,67,2,65,C.bark)+r(85,67,2,65,C.gold);
      a+=moon(55,43,2)+person(52,78,2,C.purple)+book(54,108,2);
      break;
    case 3:
      a+=throne(46,74)+person(51,81,2,C.rose)+crown(55,75,1.8)+flower(31,121,3,2)+flower(93,120,0,2);
      break;
    case 4:
      a+=throne(46,72)+person(51,79,2,C.red)+crown(55,71,1.8)+wand(80,86,2)+stone(35,122,2);
      break;
    case 5:
      a+=home(39,45,1)+person(53,84,1.9,C.gold)+book(35,117,1.4)+person(82,115,1.4,C.green);
      break;
    case 6:
      a+=sun(55,25,2)+home(41,42,.9)+pathRoad();
      a+=person(39,98,2,C.red)+person(67,98,2,C.dusk,C.bark)+heart(57,83,2)+flower(58,125,1,1.6);
      break;
    case 7:
      a+=pathRoad()+r(32,93,65,30,C.bark)+r(36,91,57,26,C.gold)+r(39,98,50,14,C.red);
      a+=wheel(46,126,9)+wheel(82,126,9)+person(52,70,2,C.dusk)+star(60,55,1.5);
      break;
    case 8:
      a+=person(41,94,2,C.rose)+circlePixels(79,111,18,C.shadow)+circlePixels(79,111,14,C.amber)+circlePixels(79,111,9,C.gold);
      a+=r(73,108,3,2,C.ink)+r(82,108,3,2,C.ink)+r(77,115,5,2,C.ink)+heart(61,72,1.5);
      break;
    case 9:
      a+=pathRoad()+pine(24,69,1.1)+pine(87,77,1.1)+r(66,128,29,10,C.soil)+r(72,126,17,8,C.amber)+cloakedHermit(48,94,2.4);
      a+=lantern(86,89,1.6)+r(87,84,2,9,C.bark)+r(84,82,7,2,C.amber);
      break;
    case 10:
      a+=wheel(64,94,32)+star(59,44,1.5)+star(59,132,1.5)+cloud(25,60);
      break;
    case 11:
      a+=person(48,81,2.2,C.red)+sword(80,86,2)+r(35,82,2,46,C.shadow)+r(24,88,25,2,C.gold);
      a+=r(24,100,12,3,C.gold)+r(38,100,12,3,C.gold)+r(28,90,1,12,C.shadow)+r(45,90,1,12,C.shadow);
      break;
    case 12:
      a+=tree(46,48,1.4)+r(35,66,57,3,C.shadow)+r(62,66,2,22,C.bark);
      a+=`<g transform="rotate(180 64 112)">${person(50,92,2.3,C.dusk)}</g>`+sun(58,120,1.5);
      break;
    case 13:
      a+=stone(32,112,3)+stone(80,117,2.4)+r(60,83,3,51,C.silver)+r(49,99,25,3,C.silver)+flower(49,128,2,2)+flower(77,127,0,1.8);
      break;
    case 14:
      a+=pool(41,105,46,32)+person(52,77,2,C.dusk)+cup(31,94,2)+cup(82,75,2);
      for(let i=0;i<15;i++)a+=r(48+i*2,104-i*2,2,2,C.foam);
      break;
    case 15:
      a+=tower(49,73,1.1)+circlePixels(64,76,17,C.shadow)+circlePixels(64,76,13,C.red);
      a+=r(48,54,5,16,C.gold)+r(76,54,5,16,C.gold)+heart(56,100,2);
      break;
    case 16:
      a+=tower(48,66,1.4);
      for(let i=0;i<20;i++)a+=r(90-i*2,30+i*3,4,4,C.gold);
      a+=star(33,96,2,C.flame)+stone(28,129,2);
      break;
    case 17:
      a+=star(57,24,3)+star(38,39,1.4)+star(88,37,1.6)+pool(35,99,58,43);
      a+=kneelWater(61,82,2.3)+cup(37,99,1.4)+r(49,116,9,1,C.foam)+flower(30,127,2,1.2);
      break;
    case 18:
      a+=moon(54,26,3)+tower(24,79,.8)+tower(81,79,.8)+pool(45,110,42,28);
      a+=pathRoad()+pine(23,65,.9)+pine(86,65,.9);
      break;
    case 19:
      a+=sunburst(52,27)+home(44,59,.9)+person(55,111,1.8,C.gold)+flower(28,118,3,2)+flower(93,123,0,2);
      break;
    case 20:
      a+=star(60,29,2)+r(40,79,44,5,C.gold)+r(41,74,5,16,C.gold)+r(80,72,5,20,C.amber);
      a+=person(32,113,1.5,C.dusk)+person(55,106,2,C.pale)+person(82,113,1.5,C.rose);
      break;
    case 21:
      a+=person(52,87,2.2,C.flame)+sun(57,29,1.6);
      for(let i=0;i<18;i++){
        const th=i*Math.PI/9;
        a+=flower(61+37*Math.cos(th),83+47*Math.sin(th),i,1.2);
      }
      break;
    default:
      a+=sun(55,29,2)+book(52,91,2.5);
  }
  return a;
}
function cloud(x,y){return r(x,y,16,3,C.foam)+r(x+4,y-3,8,6,C.foam)}
const SUITS={WANDS:[wand,'权杖',C.red],CUPS:[cup,'圣杯',C.dusk],SWORDS:[sword,'宝剑',C.silver],PENTACLES:[coin,'星币',C.amber]};
const COURTS=['侍从','骑士','皇后','国王'];
const RANKS=['','王牌','二','三','四','五','六','七','八','九','十'];
function metadata(card={}){
  let id=String(card.id||card.card_id||'').toUpperCase(),name=String(card.name||card.name_zh||'');
  const m=id.match(/^MAJOR[_-]?(\d{1,2})$/);
  if(m||MAJOR.includes(name)){
    const n=m?Number(m[1]):MAJOR.indexOf(name);
    return {n,name:name||MAJOR[n],en:EN[n],number:String(n).padStart(2,'0'),major:true};
  }
  const match=id.match(/(WANDS|CUPS|SWORDS|PENTACLES)[_-](ACE|PAGE|KNIGHT|QUEEN|KING|\d{1,2})$/);
  if(match){
    const suit=match[1],rank=match[2],num=rank==='ACE'?1: ['PAGE','KNIGHT','QUEEN','KING'].includes(rank)?11+['PAGE','KNIGHT','QUEEN','KING'].indexOf(rank):Number(rank);
    return {suit,num,number:num<11?String(num).padStart(2,'0'):rank,major:false,name:name||SUITS[suit][1]+(num<=10?RANKS[num]:COURTS[num-11]),en:rank+' OF '+suit};
  }
  const n=Math.max(0,MAJOR.indexOf(name));
  return {n,name:name||MAJOR[n],en:EN[n],number:String(n).padStart(2,'0'),major:true};
}
function detailedSuitGlyph(suit,x,y,scale){
  // Exact-count symbols on top of individually designed fine-grain environments.
  const palette={
   WANDS:[C.shadow,'#9b5d32','#c58e50','#ffd58e','#618148','#96a866'],
   CUPS:[C.shadow,'#ad773a','#dca34c','#ffe2a0','#728e96','#abc5c0'],
   SWORDS:[C.shadow,'#7c8d90','#b4c6be','#eaf1d5','#aa793f','#e9bf73'],
   PENTACLES:[C.shadow,'#9e632c','#d6a140','#ffdfa0','#c08938','#f7ce7b']
  }[suit];
  const [shade,base,mid,light,accent,bright]=palette;
  const glyph={
    WANDS:['........aaaa..','.......abccba.','.......abccba.','......abbcba..','.....abbbba...','....abbcba....','....abbcba....','...abbcba.....','...abba.......','...abba....ee.','..abcba...eeff','..abcba..effe.','..abcba.effe..','.abccbaeffe...','.abccbaee.....','.abcba........','abba..........','abca..........','aba...........','aa............'],
    CUPS:['.aaaaaaaaaaaa.','abccccccccccba','abdddddddddcba','aabccccccccbaa','.abccccccccba.','.abccffecccba.','..abccfccba...','..abcccccba...','...abcccba....','....ababa.....','.....aba......','.....aba......','....aba.......','...abccba.....','..abccccba....','.abddddddba...','.aaaaaaaaaa...'],
    SWORDS:['......aa......','.....acca.....','.....acca.....','.....acda.....','.....acda.....','.....acda.....','.....acda.....','.....acda.....','.....acda.....','.....acda.....','.....acda.....','....aefea.....','..abeeeeeeba..','..aaaaeaaaaa..','.....aba......','.....aba......','.....aba......','....abeba.....','....abbba.....','.....aaa......'],
    PENTACLES:['....aaaaaa....','..aabbbbbb Baa.'.replace(' B','b'),'.abbcccccccbba','abccddddddccba','abcdceccdccdba','abcdcddcdccdba','abcdcededccdba','abcdcddcdccdba','abcdcecedccdba','abcdddddddccba','.abbcccccccbba','..aabbbbbbaa..','....aaaaaa....']
  }[suit];
  let g=pixel(x+1,y+1,glyph,{a:'#2e261f',b:'#2e261f',c:'#2e261f',d:'#2e261f',e:'#2e261f',f:'#2e261f'},scale);
  g+=pixel(x,y,glyph,{a:shade,b:base,c:mid,d:light,e:accent,f:bright},scale);
  if(suit==='PENTACLES') {
    // Recognizable five-point pentacle engraved into each separate coin.
    const ps=scale;
    g+=pixel(x+4*ps,y+3*ps,['..e..','..e..','eeeee','.eee.','.e.e.'],{e:C.shadow},ps);
  }
  return g;
}
const FRAMED_MINORS=new Set(['WANDS_QUEEN','WANDS_KING','CUPS_ACE','CUPS_02','CUPS_03','CUPS_04','SWORDS_09','SWORDS_10','SWORDS_PAGE','SWORDS_KNIGHT','SWORDS_QUEEN','SWORDS_KING']);
function minorId(m){
  const rank=m.num===1?'ACE':m.num<=10?String(m.num).padStart(2,'0'):['PAGE','KNIGHT','QUEEN','KING'][m.num-11];
  return m.suit+'_'+rank;
}
function minor(m) {
  const id=minorId(m);
  if(FRAMED_MINORS.has(id))return imageAsset('framed-minor-'+id.toLowerCase(),0,0,128,192,'none');
  return imageAsset('minor-'+id.toLowerCase(),15,17,98,148);
}
function minorBadge(m){
  // A compact semantic seal and separate exact number on top; generated image counts may differ.
  // Decorative glyph identifies suit but is not an additional narrative object.
  const W=17,H=22,x=94,y=139;
  return layer(x,y,W,H,C.shadow)+layer(x+1,y+1,W-2,H-2,C.gold)+layer(x+2,y+2,W-4,H-4,C.dark)+detailedSuitGlyph(m.suit,x+3,y+3,.76);
}
const PHOTO_MAJORS=new Set(Array.from({length:22},(_,n)=>n));
function imageAsset(file,x,y,w,h,fit='xMidYMid slice',ext='webp'){
  const filename=ext==='png'?file+'.png':file+'-v3.webp';
  return `<image href="/assets/stardew/${filename}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${fit}"/>`;
}
export function renderFront(card={}) {
  const m=metadata(card);
  let a=frame();
  const framed=m.major&&[6,9,17].includes(m.n);
  if(framed)a+=imageAsset('framed-major-'+String(m.n).padStart(2,'0'),0,0,128,192,'none');
  else{
    a+=imageAsset('base_frame',0,0,128,192,'none','png');
    a+=m.major&&PHOTO_MAJORS.has(m.n)?imageAsset('major-'+String(m.n).padStart(2,'0'),15,17,98,148):m.major?major(m.n):minor(m);
  }
  if(!m.major)a+=minorBadge(m);
  // The labels are authored by code, never by a generated image.
  const size=m.name.length>7?7:9;
  a+=`<text x="64" y="176" text-anchor="middle" fill="${C.ink}" font-family="Noto Serif CJK SC,serif" font-weight="700" font-size="${size}" shape-rendering="auto">${esc(m.name)}</text>`;
  a+=`<text x="64" y="181.5" text-anchor="middle" fill="${C.shadow}" font-family="Pixelify Sans,monospace" font-size="4.1" shape-rendering="auto">${esc(m.en||'TAROT')}</text>`;
  a+=layer(48,17,32,10,C.ink)+layer(49,18,30,8,C.gold);
  a+=`<text x="64" y="24.4" text-anchor="middle" fill="${C.ink}" font-family="Pixelify Sans,monospace" font-size="6" shape-rendering="auto">${esc(m.number)}</text>`;
  return svg(128,192,a);
}
function renderHeroVector(){
  let a=r(0,0,440,180,C.sky);
  a+=r(0,44,440,136,'#a9bd8a')+r(0,75,440,105,C.leaf)+r(0,109,440,71,C.green);
  for(let i=0;i<14;i++){
    const x=i*35,y=45-(i%3)*6;
    a+=r(x,y,35,32+i%3*6,'#7c9e84');
  }
  a+=sunburst(367,15);
  for(let i=0;i<6;i++)a+=cloud(31+i*74,18+(i%2)*6);
  for(let i=0;i<10;i++)a+=tree(i*45-6,70+(i%2)*9,1.7);
  a+=home(308,48,2.15);
  for(let i=0;i<114;i++){
    const x=(i*37+7)%433,y=114+(i*17)%61;
    a+=i%5===0?flower(x,y,i,.9):r(x,y,2,1,i%3===0?C.light:C.moss);
  }
  a+=r(301,133,54,47,C.path)+r(266,154,91,26,C.path)+r(270,159,20,1,C.soil);
  a+=person(286,133,1.8,C.red)+person(344,142,1.3,C.rose);
  // Warm fog for text; high contrast in left column despite scene complexity.
  a+=`<defs><linearGradient id="pastoral-fade"><stop stop-color="#f6edce" stop-opacity=".96"/><stop offset=".36" stop-color="#f6edce" stop-opacity=".86"/><stop offset=".62" stop-color="#f6edce" stop-opacity=".22"/><stop offset="1" stop-color="#f6edce" stop-opacity="0"/></linearGradient></defs><rect width="440" height="180" fill="url(#pastoral-fade)"/>`;
  return svg(440,180,a,'xMidYMid slice');
}

export function renderHero(){
  return svg(440,180,imageAsset('hero',0,0,440,180,'xMidYMid slice'),'xMidYMid slice');
}
