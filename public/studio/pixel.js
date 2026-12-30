// 万象塔罗 · 田园像素系列：four original pixel-art directions.
// All artwork is constructed from original SVG pixels; no game assets are incorporated.
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const pixel=(x,y,arr,p,s=1)=>arr.map((row,j)=>{let art='';for(let i=0;i<row.length;){const k=row[i];let end=i+1;while(end<row.length&&row[end]===k)end++;if(k!=='.')art+=rect(x+i*s,y+j*s,(end-i)*s,s,p[k]||k);i=end}return art}).join('');
const sqstar=(x,y,c)=>rect(x-1,y-4,3,9,c)+rect(x-4,y-1,9,3,c);
const dither=(x,y,w,h,c,step=4)=>Array.from({length:Math.ceil(h/step)},(_,j)=>Array.from({length:Math.ceil(w/step)},(_,i)=>(i+j)%3===0?rect(x+i*step,y+j*step,1,1,c):'').join('')).join('');
function frame(w,h,c,content){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><rect width="${w}" height="${h}" fill="${c}"/>${content}</svg>`}
function edge(w,h,x,y,c){return rect(x,y,w-2*x,2,c)+rect(x,h-y-2,w-2*x,2,c)+rect(x,y+2,2,h-2*y-4,c)+rect(w-x-2,y+2,2,h-2*y-4,c)}
const p=[
 {a:'#684b3c',b:'#f9dfac',c:'#6e945e',d:'#d47f5d',e:'#f5f0d9',sky:'#a4d2d3',deep:'#426c50',light:'#e8a860',leaf:'#8eaf70'},
 {a:'#1e2634',b:'#e3b779',c:'#48745b',d:'#718ca5',e:'#ede0bb',sky:'#4b6980',deep:'#294b45',light:'#f4d69b',leaf:'#6d9c72'},
 {a:'#3d3449',b:'#edc993',c:'#b9736a',d:'#7886a8',e:'#f8e8d3',sky:'#5b678c',deep:'#464a68',light:'#ffe0a1',leaf:'#858b9a'},
 {a:'#394844',b:'#f1e9c8',c:'#73927b',d:'#b57d52',e:'#e6d8ad',sky:'#adc5a7',deep:'#516b5f',light:'#f4dca2',leaf:'#8ea67f'}
];
const tinyTree=(x,y,P,s=1)=>pixel(x,y,['....T....','...TTT...','..TTTTT..','.TTTTTtT.','TTtTTTTTT','.TTTTTTT.','...LLL...','....L....','....L....'],{T:P.c,t:P.leaf,L:P.a},s);
const pine=(x,y,P,s=1)=>pixel(x,y,['.....t.....','....ttt....','...ttttt...','....ttt....','..TTTTTtt..','.TTTTTTTtt.','...TTTTt...','..TTTTTTT..','TTTTTTTTTtt','....LLL....','.....L.....'],{T:P.deep,t:P.c,L:P.a},s);
const flower=(x,y,P,s=1)=>pixel(x,y,['..b..','.bab.','bbbbb','.bab.','..g..','.ggg.','..g..'],{a:P.light,b:P.d,g:P.c},s);
const cottage=(x,y,P,s=1)=>pixel(x,y,['......rrr......','.....rrrrr.....','....rrrrrrr....','...rrrrrrrrr...','..rrrrrrrrrrr..','.rrrrrrrrrrrrr.','rrrrrrrrrrrrrrr','.bbbbbbbbbbbbb.','.bllbllbllbllb.','.bllbllbllbllb.','.bbbbbbbbbllbb.','.bbddbdbbbllbb.','.bbdddbbbbbbbb.','.bbbbbbbbbbbbb.'],{r:P.d,b:P.b,l:P.light,d:P.a},s);
const lantern=(x,y,P,s=1)=>pixel(x,y,['..aa..','.aaaa.','.alla.','.alla.','.alla.','.alla.','.aaaa.','..aa..'],{a:P.a,l:P.light},s);
const person=(x,y,P,s=1,staff=false)=>pixel(x,y,staff?['....a......','...aaa.....','...aba.....','...bbb..a..','..ccccc.a..','..ccccc.a..','..ccccc.a..','..ccccc.a..','...d.d..a..','...d.d..a..']:['..aaa..','.aaaaa.','.ababa.','..bbb..','..ccc..','.ccccc.','.ccccc.','..d.d..','..d.d..'],{a:P.a,b:P.b,c:P.d,d:P.deep},s);
const book=(x,y,P,s=1)=>pixel(x,y,['.aaaaaaa.','abbbabbb.','abbbabbb.','abbbabbb.','abbbabbb.','.aaaaaaa.'],{a:P.a,b:P.b},s);
const sprout=(x,y,P,s=1)=>pixel(x,y,['...g...','...gg..','..ggg..','g.g....','.gg....','..g....','..g....','bbbbb..'],{g:P.c,b:P.a},s);
const cup=(x,y,P,s=1)=>pixel(x,y,['..l.l....','...l.....','.bbbbbb..','.bllllbb.','.bllllb.b','.bllllbbb','..bbbb...','.aaaaaa..'],{l:P.light,b:P.b,a:P.a},s);
const fern=(x,y,P,s=1)=>pixel(x,y,['....g....','...g.g...','..g.g.g..','...g.g...','.g.g.g.g.','..g.g.g..','...ggg...','....g....','....g....'],{g:P.c},s);
const star=(x,y,P,s=1)=>pixel(x,y,['....t....','....t....','...ttt...','..ttttt..','ttttttttt','..ttttt..','...ttt...','....t....','....t....'],{t:P.light},s);
const moon=(x,y,P,s=1)=>pixel(x,y,['..llll.','.llll..','llll...','llll...','llll...','.llll..','..llll.'],{l:P.light},s);
const sparkles=(P,seed=3,count=16)=>Array.from({length:count},(_,i)=>{let x=(i*17+seed*11)%46+9,y=(i*11+seed*7)%34+7;return (i%4===0?sqstar(x,y,P.light):rect(x,y,1,1,P.light))}).join('');
function classify(card){
 let n=String(card?.name||'').toLowerCase(),i=String(card?.id||'').toUpperCase();
 if(i.includes('17')||i.includes('STAR')||n.includes('star')||n.includes('星星'))return 'star';
 if(i.includes('06')||i.includes('LOVER')||n.includes('lover')||n.includes('恋人'))return 'lovers';
 if(i.includes('09')||i.includes('HERMIT')||n.includes('hermit')||n.includes('隐士'))return 'hermit';
 return 'other';
}
function frontLabel(card,kind){
 const map={star:'星星 · 新的希望',lovers:'恋人 · 彼此选择',hermit:'隐士 · 自己的路',other:'万象 · 自我探索'};
 // Preserve card name rather than silently relabel an unknown card.
 return card?.name||map[kind];
}
// Fine half-grid pixellating: the 128-cell illustration space offers 16-bit-like tonal detail.
function g2(s){return '<g transform="scale(.5)">'+s+'</g>'}
const tones={farm:['#305a46','#416c4e','#62874f','#82a367','#aabf78','#dbe0a1','#604b42','#95775d','#c2a578','#e5bd79','#b45e47','#d4885f','#edb07a','#fcdbab','#8fb8bd','#b8d5d2'],forest:['#1a353b','#254748','#365956','#46736a','#608a70','#83a182','#4f514b','#727c67','#9b9d78','#e1c18a','#976958','#b48371','#dbac87','#f4d29e','#546e86','#8faaba']};
function treeFine(x,y,s=1,theme='farm'){
 const c=tones[theme], silhouette=['...........222222...........','.........2223333222.........','......222333343333222.......','.....22333444443333322......','...22333344444333333222.....','..2233444444433332233322....','.2233444433333333322233322..','.2334444433334443333222332..','233344333333444443333222332.','223333333334444433333322332.','.2233333333333333333332232..','..222222333333333333222222..','....222222222222222222......','............777.............','............768.............','............768.............','...........66788............'];
 let z=pixel(x,y,silhouette,{'2':c[0],'3':c[2],'4':c[3],'6':c[6],'7':c[7],'8':c[8]},s);
 for(let i=0;i<11;i++){let xx=(i*7+5)%21+3,yy=(i*5+4)%9+2;z+=rect(x+xx*s,y+yy*s,2*s,s,i%3===0?c[4]:c[1]);}
 return z;
}
function pineFine(x,y,s=1){
 const c=tones.forest, rows=['..........4..........','.........454.........','........45554........','.......4555544.......','......445555444......','.........454.........','......445555444......','.....44555554444.....','....4455555544444....','...445555554444444...','.......4455444.......','.....44455555444.....','....4445555554444....','...444555555544444...','..44455555554444444..','.344445555544444443.','333334444444433333333','.........777.........','.........676.........','.........676.........'];
 return pixel(x,y,rows,{'3':c[0],'4':c[2],'5':c[3],'6':c[6],'7':c[8]},s);
}
function floraFine(x,y,P,seed=0){
 let s=rect(x+2,y+3,1,5,P.deep)+rect(x,y+5,2,2,P.c)+rect(x+3,y+5,2,1,P.c);
 const colors=['#ebc37b','#d47f5d','#fae4ba','#e5a1aa'];const c=colors[seed%4];
 return s+rect(x+1,y+1,3,3,c)+rect(x+2,y,1,5,c)+rect(x+2,y+2,1,1,P.a);
}
function villagerFine(x,y,P,s=1,cloak=false,alt=false){
 const rows=['....aaaa....','...ahhhha...','..ahhhhhaa..','..ahhhwwaa..','..ahkfkwaa..','...appppa...', '....aaaa....','...sbbbbbs..','..ssbbbbbb..','..ppbbbbbp..','...bbbbbb...','...bdbbbb...','...bdbdbb...','...dd.dd....','...aa.aa....'];
 const c=cloak?'#668476':alt?'#8f9eae':'#c87955';return pixel(x,y,rows,{a:'#654e46',h:alt?'#ab7e56':'#785342',w:'#e3c19b',k:'#4d3d3a',f:'#eec7a1',p:'#e2a27e',s:'#ddbb8a',b:c,d:'#426c50'},s);
}
function houseFine(x,y,P){
 let s=rect(x+6,y+14,39,31,'#8c6950')+rect(x+8,y+16,35,27,'#ddb477')+rect(x+8,y+27,35,3,'#c69a62');
 for(let i=0;i<6;i++)s+=rect(x+8,y+18+i*4,35,1,'#bc905f');
 for(let i=0;i<11;i++)s+=rect(x+i*2,y+20-i*2,51-i*4,3,i%3===0?'#914e40':'#bb6e50');
 s+=rect(x+35,y+2,4,13,'#6c544a')+rect(x+34,y+1,6,3,'#8e7161')+
 rect(x+14,y+27,9,10,'#6c594e')+rect(x+15,y+28,7,7,'#b9d0cb')+rect(x+18,y+28,1,7,'#82674e')+rect(x+15,y+31,7,1,'#82674e')+
 rect(x+29,y+28,9,15,'#6c594e')+rect(x+31,y+30,5,12,'#9b7655')+rect(x+35,y+35,1,1,'#f2d190')+rect(x+27,y+44,14,2,'#70574d');
 return s;
}
function farmScene(P,kind){
 const c=tones.farm;let s=rect(14,14,100,138,'#8ebebf')+rect(14,14,100,20,'#a9c9cc');
 // Pastel cloud and terraced hills, hand-built pixel bands.
 s+=rect(17,22,18,3,'#e2e4c8')+rect(21,19,11,6,'#e2e4c8')+rect(74,29,24,3,'#d1ded0')+rect(79,25,13,7,'#d1ded0');
 const hill=['..................................................','..........222222.....................22222........','........222222222...................22222222......','.....222222222222222222..........22222222222222...','...22222222222222222222222222222222222222222222222','22222222222222222222222222222222222222222222222222'];
 s+=pixel(14,31,hill,{'2':'#739a87'},2)+rect(14,43,100,109,c[3])+rect(14,60,100,92,c[2]);
 s+=rect(14,62,100,2,c[1])+rect(14,73,100,2,c[3])+rect(14,93,100,2,c[3]);
 for(let i=0;i<110;i++){let x=(i*37+5)%96+16,y=(i*29+11)%88+62;if(i%7===0)s+=floraFine(x,y,P,i);else s+=rect(x,y,2,1,i%3===0?c[1]:c[4]);}
 s+= treeFine(16,39,.95)+treeFine(86,35,.95);
 if(kind==='star'){
   s+=star(85,20,P,2)+sqstar(32,27,'#fff2c9')+sqstar(70,17,'#ffefb9');
   // Terraced pond, blue glints and reeds.
   s+=rect(39,92,51,43,c[1])+rect(42,89,46,44,c[6])+rect(45,91,40,38,'#8fb8bd')+rect(47,94,36,32,'#7da8ab');
   s+=rect(50,95,19,1,'#d8e7d1')+rect(63,105,17,1,'#b9d6cc')+rect(51,121,21,1,'#bed5ba')+rect(54,116,9,4,'#6e996c')+floraFine(58,114,P,2);
   for(let x of [44,83])for(let y of [96,111,124])s+=rect(x,y,1,5,c[1])+rect(x-1,y,3,1,c[4]);
   s+=villagerFine(74,80,P,1,false)+floraFine(35,124,P,0)+floraFine(89,119,P,3);
 }else if(kind==='lovers'){
   s+=houseFine(40,39,P)+rect(54,84,20,63,'#c99c69')+rect(55,84,18,63,'#dbb383');
   for(let y=91;y<147;y+=8)s+=rect(57,y,14,1,'#c89f73');
   s+=villagerFine(35,101,P,1.6,false)+villagerFine(75,101,P,1.6,false,true)+flower(57,107,P,2)+pixel(54,87,['.dd.dd.','ddddddd','.ddddd.','..ddd..','...d...'],{d:'#c97063'},2);
 }else if(kind==='hermit'){
   s+=rect(59,59,14,90,'#dbb383')+rect(56,74,21,14,'#dbb383')+rect(52,88,25,12,'#dbb383');
   s+=treeFine(15,58,1.2)+treeFine(87,59,1.0)+treeFine(16,86,1.1)+villagerFine(47,108,P,1.7,true);
   s+=lantern(74,114,P,1.6)+rect(73,105,1,22,c[6])+rect(71,106,4,2,c[6]);
 }else s+=houseFine(40,45,P)+sprout(47,109,P,3);
 return s;
}
function forestScene(P,kind){
 const c=tones.forest;let s=rect(12,16,104,136,c[0])+rect(13,17,102,35,'#304954')+rect(13,46,102,105,c[1]);
 for(let i=0;i<125;i++){let x=(i*37+5)%100+14,y=(i*29+11)%104+45;s+=rect(x,y,2,1,i%5===0?c[4]:c[2]);if(i%13===0)s+=floraFine(x,y,P,i);}
 for(let i=0;i<5;i++){let x=9+i*23;s+=pineFine(x,33+(i%2)*7,1.1);}
 s+=pineFine(13,69,1.3)+pineFine(88,65,1.3);
 for(let i=0;i<12;i++){let x=(i*23)%91+18,y=(i*17)%27+18;s+=rect(x,y,1,1,i%4===0?P.light:'#8faaba');}
 if(kind==='star'){
   s+=star(55,26,P,2.8)+sqstar(91,32,P.light)+sqstar(34,23,P.light);
   s+=rect(35,82,58,52,c[0])+rect(38,79,52,50,c[2])+rect(41,82,46,44,c[3])+rect(45,86,38,36,c[1]);
   for(let y=86;y<122;y+=8)s+=rect(45,y,38,1,c[2]);
   s+=rect(61,80,5,30,P.light)+rect(52,105,23,6,c[9])+rect(57,111,13,5,c[7])+sprout(58,121,P,2);
   s+=floraFine(39,133,P,3)+floraFine(88,122,P,1);
 }else if(kind==='lovers'){
   s+=rect(28,89,72,48,c[0])+rect(31,87,66,46,c[2])+rect(36,92,56,36,c[3])+rect(34,124,60,5,c[7]);
   s+=villagerFine(41,94,P,1.8,false)+villagerFine(72,94,P,1.8,false,true)+pixel(57,69,['.dd.dd.','ddddddd','.ddddd.','..ddd..','...d...'],{d:P.light},2);
   s+=floraFine(30,120,P,3)+floraFine(94,112,P,2);
 }else if(kind==='hermit'){
   s+=moon(85,22,P,2.2)+rect(42,93,46,44,c[0])+rect(42,93,46,5,c[8])+rect(37,121,55,4,c[7]);
   s+=villagerFine(52,94,P,2,true)+lantern(79,100,P,2)+rect(80,95,1,30,c[9])+rect(73,95,8,1,c[9]);
 }else s+=book(42,88,P,4)+lantern(76,94,P,2);
 return s;
}
function artFarm(P,kind){return g2(farmScene(P,kind))}
function artGuild(P,kind){return g2(forestScene(P,kind))}
function artTea(P,kind){
 let s=rect(6,8,52,68,P.sky)+sparkles(P,5,22)+rect(6,49,52,27,P.a)+rect(7,50,50,3,P.d)+rect(7,70,50,2,P.b);
 for(let x=13;x<58;x+=14)s+=rect(x,8,2,38,P.a);
 if(kind==='star')s+=star(24,17,P,2)+moon(42,19,P,1)+rect(9,57,46,10,P.b)+cup(20,48,P,2)+lantern(43,52,P,1);
 else if(kind==='lovers')s+=pixel(26,21,['d.d','ddd','.d.'],{d:P.light},4)+rect(9,57,46,10,P.b)+cup(12,49,P,2)+cup(37,49,P,2)+flower(28,54,P,1);
 else if(kind==='hermit')s+=moon(42,18,P,2)+person(13,37,P,2,true)+rect(33,57,21,10,P.b)+cup(35,50,P,2)+lantern(9,14,P,2);
 else s+=cup(23,44,P,3)+lantern(10,20,P,2)+lantern(42,20,P,2);
 return s;
}
function artHerb(P,kind){
 let s=rect(7,7,50,69,P.b)+dither(8,8,48,65,'#ded3ab',5);
 s+=rect(32,12,1,55,P.c)+rect(11,42,41,1,P.c);
 if(kind==='star')s+=star(23,17,P,2)+fern(17,37,P,2)+flower(38,47,P,2)+sqstar(46,23,P.d);
 else if(kind==='lovers')s+=flower(17,18,P,3)+flower(34,33,{...P,d:P.c},3)+rect(31,33,2,25,P.d)+pixel(29,57,['d.d','ddd','.d.'],{d:P.d},2);
 else if(kind==='hermit')s+=pine(21,14,P,3)+lantern(40,48,P,2)+sprout(13,55,P,2)+rect(15,70,33,1,P.d);
 else s+=fern(21,20,P,3)+book(25,56,P,2);
 // Field-drawing scale and specimen numbers, no image copied from source.
 s+=rect(53,11,1,56,P.d)+Array.from({length:10},(_,i)=>rect(50-(i%5===0?2:0),12+i*5,3+(i%5===0?2:0),1,P.d)).join('');
 return s;
}
const arts=[artFarm,artGuild,artTea,artHerb];
function back(n){
 const P=p[n],bg=P.a;
 let s='';
 if(n===0){
  s=rect(0,0,64,96,P.b)+edge(64,96,2,2,P.a)+edge(64,96,5,5,P.d)+rect(9,11,46,74,P.e)+dither(10,12,44,71,P.b,4);
  s+=flower(11,13,P,2)+flower(44,69,P,2)+flower(43,13,P,2)+flower(11,68,P,2)+sprout(24,34,P,4)+rect(14,27,36,2,P.c)+rect(14,66,36,2,P.c);
 }
 if(n===1){
  s=edge(64,96,3,3,P.b)+edge(64,96,6,6,P.deep)+dither(8,9,48,78,P.deep,4);
  s+=pixel(11,24,['.....bbbb.....','....bccccb....','...bcccccbb...','..bccccccccb..','.bccccccccccb.','bccccccccccccb','bccccccccccccb','.bccccccccccb.','..bccccccccb..','...bcccccbb...','....bccccb....','.....bbbb.....'],{b:P.b,c:P.deep},3)+star(18,34,P,3)+pine(13,65,P,2)+pine(33,65,P,2);
 }
 if(n===2){
  s=rect(0,0,64,96,P.a)+edge(64,96,3,3,P.b)+rect(8,8,48,80,P.sky)+sparkles(P,4,24)+moon(17,18,P,3)+rect(8,59,48,29,P.a)+rect(8,63,48,3,P.d)+cup(20,52,P,3)+lantern(45,42,P,1);
 }
 if(n===3){
  s=rect(0,0,64,96,P.b)+rect(4,5,56,86,P.e)+edge(64,96,3,4,P.a)+edge(64,96,9,10,P.d)+dither(11,12,42,71,'#d7c69c',3);
  s+=fern(13,20,P,4)+sprout(35,53,P,3)+rect(13,73,38,1,P.d)+rect(13,77,25,1,P.d)+rect(13,81,29,1,P.d);
 }
 return frame(64,96,bg,s);
}
function front(n,card={}){
 const P=p[n],kind=classify(card),label=frontLabel(card,kind);let s='';
 if(n===0)s=rect(0,0,64,96,P.b)+edge(64,96,2,2,P.a)+edge(64,96,5,5,P.d);
 if(n===1)s=rect(0,0,64,96,P.a)+edge(64,96,2,2,P.b)+rect(4,4,56,78,P.deep);
 if(n===2)s=rect(0,0,64,96,P.a)+edge(64,96,3,3,P.d)+rect(5,5,54,78,P.sky);
 if(n===3)s=rect(0,0,64,96,P.b)+edge(64,96,2,2,P.a)+edge(64,96,5,5,P.d);
 s+=arts[n](P,kind)+rect(6,77,52,12,n===1||n===2?P.a:P.e)+rect(9,79,46,1,n===1||n===2?P.b:P.d);
 const f=n===1||n===2?P.b:P.a;
 // A legible native name complements pixel image; not an external typeface.
 const subtitle=kind==='star'?'HOPE':kind==='lovers'?'CHOICE':kind==='hermit'?'LIGHT':'TAROT';
 const sz=label.length>12?3.5:label.length>7?4.2:5.2;
 s+=`<text x="32" y="84.4" text-anchor="middle" shape-rendering="auto" font-family="monospace, sans-serif" font-size="${sz}" fill="${f}">${esc(label)}</text><text x="32" y="88" text-anchor="middle" shape-rendering="auto" font-family="monospace" letter-spacing=".6" font-size="2.5" fill="${f}">${subtitle}</text>`;
 return frame(64,96,n===1||n===2?P.a:P.b,s);
}
function scenicBackdrop(P,n){
 let s='';
 if(n===0){
  s=rect(0,0,320,105,'#a9c9cc')+rect(0,78,320,27,'#82a367');
  s+=rect(0,85,320,20,'#93af72')+rect(0,94,320,11,'#63864f');
  for(let i=0;i<6;i++)s+=treeFine(8+i*53,57+(i%2)*7,1.12);
  s+=houseFine(249,39,P);
  for(let i=0;i<55;i++)s+=floraFine((i*39)%316,84+(i*13)%17,P,i);
  s+=rect(15,18,25,3,'#e2e4c8')+rect(22,14,14,7,'#e2e4c8')+rect(260,14,31,2,'#d1ded0');
 }else{
  s=rect(0,0,320,105,'#263c43')+rect(0,58,320,47,'#294b45');
  for(let i=0;i<14;i++)s+=pineFine(i*24-4,56+(i%3)*6,1.45);
  for(let i=0;i<36;i++)s+=rect((i*47)%320,(i*17)%45+6,1,1,i%4===0?'#d5b987':'#7e9392');
  s+=lantern(300,76,P,2)+lantern(10,76,P,2)+rect(0,99,320,6,'#1e353a');
 }
 return 'url("data:image/svg+xml,'+encodeURIComponent(frame(320,105,n===0?'#a9c9cc':'#263c43',s))+'")';
}
function scoped(id,n){
 const q=`.sample[data-variant='${id}']`,P=p[n],base=`
 ${q} .demo-page{color:${P.a};background:${P.e};border:4px solid ${P.a};border-radius:2px;box-shadow:4px 4px 0 ${P.a};font-family:monospace,"Noto Sans CJK SC","Microsoft Yahei",sans-serif;isolation:isolate;position:relative;overflow:hidden}
 ${q} .demo-page *{border-radius:0}
 ${q} .demo-header{color:${P.a};font-size:12px;border-bottom:3px double ${P.a};letter-spacing:.04em;font-weight:800}
 ${q} .demo-hero{position:relative;line-height:1.4}
 ${q} .demo-hero h2,${q} .demo-hero h3,${q} .demo-hero h1{font-family:monospace,"Noto Sans CJK SC",sans-serif;font-weight:900;letter-spacing:.02em}
 ${q} .choice{border:2px solid ${P.a};background:${P.b};color:${P.a};box-shadow:3px 3px 0 ${P.a};padding:9px}
 ${q} .choice p,${q} .choice small,${q} .demo-hero p{color:inherit;opacity:.92}
 ${q} .demo-cards{padding:10px}
 ${q} .deck-card{border:0;background:transparent;box-shadow:3px 3px 0 ${P.a};image-rendering:pixelated;overflow:hidden}
 ${q} .demo-actions button,${q} .demo-actions .btn,${q} .demo-actions a{background:${P.c};border:2px solid ${P.a};color:${P.e};font-weight:bold;box-shadow:2px 2px 0 ${P.a};font-family:inherit}
 ${q} svg{image-rendering:pixelated}
 ${q} .demo-page:focus-within{outline:2px solid ${P.d};outline-offset:3px}
 ${q} .choice:focus-visible,${q} .demo-actions button:focus-visible{outline:3px solid ${P.d};outline-offset:2px}
 @media(max-width:580px){${q} .demo-hero h3{font-size:22px;line-height:1.3}
 ${q} .hero-deck{max-width:78px}
 ${q} .demo-hero{grid-template-columns:minmax(0,1fr) 72px;gap:6px}}
 `;
 if(n===0)return base+`
 ${q} .demo-page{background-color:${P.e};background-image:linear-gradient(0deg,transparent 85%,#6e945e24 85%),linear-gradient(90deg,transparent 85%,#6e945e1c 85%);background-size:12px 12px}
 ${q} .demo-header{background:${P.b};padding:6px;border:2px solid ${P.a};box-shadow:2px 2px 0 ${P.d}}
 ${q} .demo-hero{background-image:linear-gradient(90deg,#d3e4d0d9 0%,#d3e4d0b3 65%,#d3e4d020 100%),${scenicBackdrop(P,0)};background-size:cover;background-position:center bottom;border:3px solid ${P.deep};padding:20px 10px 46px;color:${P.a};text-align:center;box-shadow:inset 0 -14px 0 #63864f}
 ${q} .demo-hero:after{content:'✿  ▥  ▥  ✿';position:absolute;bottom:3px;left:0;right:0;color:${P.e};text-shadow:2px 2px ${P.deep};font-size:14px}
 ${q} .demo-choices{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:5px}
 ${q} .choice{border-top:7px solid ${P.d};position:relative}
 ${q} .choice:nth-child(2){border-top-color:${P.c};transform:translateY(4px)}
 ${q} .demo-cards{border:2px dashed ${P.c};background:${P.b};margin-top:8px}
 `;
 if(n===1)return base+`
 ${q} .demo-page{color:${P.e};background:repeating-linear-gradient(0deg,${P.a} 0px,${P.a} 14px,#273746 14px,#273746 16px);border:3px solid ${P.b};box-shadow:4px 4px 0 ${P.a}}
 ${q} .demo-header{background:${P.deep};color:${P.b};padding:7px;border:2px solid ${P.b};text-align:left}
 ${q} .demo-hero{background-image:linear-gradient(90deg,#20373ceb 0%,#20373cb3 62%,#20373c24 100%),${scenicBackdrop(P,1)};background-size:cover;background-position:center bottom;color:${P.e};border:2px solid ${P.c};padding:13px 10px 11px 29px;border-left:9px solid ${P.b};text-align:left}
 ${q} .demo-hero:before{content:'★';color:${P.b};position:absolute;left:8px;top:14px}
 ${q} .demo-choices{display:grid;grid-template-columns:1fr;gap:7px}
 ${q} .choice{background:#304c49;color:${P.e};border:2px solid ${P.c};border-left:10px solid ${P.b};box-shadow:none;position:relative;padding:9px 28px 9px 10px}
 ${q} .choice:nth-child(2){border-left-color:${P.d}}
 ${q} .choice:after{content:'▶';position:absolute;right:8px;top:13px;color:${P.b}}
 ${q} .demo-cards{background:#101e29;border:2px solid ${P.b};margin-block:4px}
 ${q} .demo-actions button,${q} .demo-actions .btn,${q} .demo-actions a{background:${P.b};color:${P.a}}
 `;
 if(n===2)return base+`
 ${q} .demo-page{color:${P.e};background:${P.a};background-image:linear-gradient(90deg,transparent 89%,#edd19f10 89%),linear-gradient(0deg,transparent 89%,#edd19f10 89%);background-size:18px 18px;border:3px solid ${P.b}}
 ${q} .demo-header{background:${P.a};color:${P.b};border-bottom:3px solid ${P.b};text-align:center;padding:7px}
 ${q} .demo-hero{display:flex;flex-direction:column;justify-content:center;min-height:106px;text-align:center;padding:14px 13px 28px;background:${P.sky};color:${P.e};border:7px solid ${P.a};outline:2px solid ${P.d};box-shadow:inset 0 0 0 2px ${P.b}}
 ${q} .demo-hero:after{content:'☾     ✦     ✦';position:absolute;bottom:4px;left:0;right:0;color:${P.b};font-size:15px}
 ${q} .demo-choices{display:grid;grid-template-columns:1fr 1fr;gap:8px}
 ${q} .choice{color:${P.a};background:${P.b};border:2px solid ${P.d};box-shadow:0 5px 0 ${P.c};border-bottom:6px solid ${P.c};text-align:center}
 ${q} .choice:nth-child(2){background:#f0ddc2;transform:translateY(6px)}
 ${q} .demo-cards{margin-top:9px;border:3px solid ${P.d};border-top:8px solid ${P.b};background:#594a50;box-shadow:inset 0 5px 0 #b9736a55}
 ${q} .demo-actions button,${q} .demo-actions .btn,${q} .demo-actions a{background:${P.b};color:${P.a};border-color:${P.d}}
 `;
 return base+`
 ${q} .demo-page{background:${P.b};background-image:repeating-linear-gradient(0deg,transparent 0 18px,#39484411 18px 19px);border:3px solid ${P.a};box-shadow:inset 10px 0 0 ${P.d},4px 4px 0 ${P.a};padding-left:15px}
 ${q} .demo-header{color:${P.a};border-bottom:2px solid ${P.d};padding:6px 0}
 ${q} .demo-hero{border:1px dashed ${P.c};background:#f2ebcb;padding:11px 8px 11px 29px;text-align:left}
 ${q} .demo-hero:before{content:'✳';color:${P.c};font-size:21px;position:absolute;left:5px;top:13px}
 ${q} .demo-choices{display:grid;grid-template-columns:1fr;gap:0;background:#e6d8ad;border:1px solid ${P.c}}
 ${q} .choice{border:0;border-bottom:1px dashed ${P.c};background:transparent;box-shadow:none;color:${P.a};text-align:left;display:grid;grid-template-columns:1fr;position:relative;padding:8px 6px 8px 24px}
 ${q} .choice:before{content:'▣';position:absolute;left:5px;top:10px;color:${P.d}}
 ${q} .choice:last-child{border-bottom:0}
 ${q} .demo-cards{background:transparent;border:0;border-top:2px solid ${P.c};padding-top:10px}
 ${q} .demo-cards .deck-card:nth-child(2){transform:translateY(4px) rotate(-2deg)}
 ${q} .demo-cards .deck-card:nth-child(3){transform:translateY(-4px) rotate(2deg)}
 ${q} .demo-actions button,${q} .demo-actions .btn,${q} .demo-actions a{background:${P.a};color:${P.b};border:2px solid ${P.d}}
 `;
}
const info=[
 {name:'春日农舍 · 种子信笺',concept:'把抽牌视为种下一粒问题的种子：打开邮箱、选一张信、看见发芽。温暖的白昼村落，适合第一次进入及低压力快读。',font:'像素等宽英文 + 温润中文无衬线；大标题粗体',layout:'横向村庄景框 + 双种子袋并列入口 + 木箱卡架',texture:'纸张 4px 栅格、土壤点纹、阶梯像素边',back:'种子袋图记：正交四角花、发芽种子、双边框',front:'村落微景：草甸、水渠、农舍与人物；星星池塘、恋人两人、隐士林径。'},
 {name:'秘林公会 · 林间任务板',concept:'把困惑写成待探索任务，夜林公会可接任务与查看地图。更有游戏感但不采用积分惩罚。',font:'紧凑等宽标签、粗标题与明确任务编号',layout:'暗色公会牌匾 + 单列任务板 + 道具式横排牌托',texture:'木板条、2px 高亮像素描边、深绿树冠和金色徽章',back:'林间公会徽章：像素多边形徽章、星标、松树',front:'深绿夜林小地图；星星遗迹、恋人两位访客、隐士提灯。'},
 {name:'暮色茶屋 · 灯火灵感',concept:'坐在傍晚茶桌旁，打开两扇窗，等待另一种视角。适合需要陪伴、情绪宽慰的用户。',font:'等宽英文字号配中文柔和粗体，居中门牌式标题',layout:'室内窗框居中 + 并列茶单 + 桌面牌架',texture:'深紫窗格、木桌高光、像素星点与灯影',back:'杯与月亮：暮色窗景、木台、温暖灯笼',front:'像素茶屋内部；星星对应一杯茶和星窗，恋人对应双杯，隐士对应独坐与提灯。'},
 {name:'山野图鉴 · 植物标本',concept:'把塔罗体验看作个人观察手册：收集线索而非接受断言，适合自我探索与收藏。',font:'窄栏等宽资料标签 + 观察手册中文正文',layout:'左侧装订书脊 + 单列条目索引 + 错落贴卡',texture:'暖纸横线、标本测量刻度、手工拼贴边',back:'压平蕨叶与种芽的标本页：纸纹、编号线',front:'自然图鉴标本构图：星星/夜花、恋人/双花、隐士/古松与小灯。'}
];
export const family={id:'pixel',name:'田园像素',variants:info.map((o,n)=>{
 const id='pixel-'+(n+1),P=p[n];return {...o,id,palette:[P.a,P.b,P.c,P.d,P.e],css:scoped(id,n),renderBack:()=>back(n),renderFront:(card)=>front(n,card)};
})};
