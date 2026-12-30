/* Original natural animation edition — watercolor/pencil artwork and a hand-drawn botanical card frame.
 * Generated source artwork: public/assets/animation; no licensed film characters or copied film scenes.
 */
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const A='/assets/animation/';
const ink='#515943', olive='#778259', moss='#6a7c59', ochre='#c79c55', cream='#f6e4bb', deep='#3f5848', rust='#ad795b';
const P=(d,f='none',s=ink,w=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const C=(x,y,r,f=cream,s='none',w=.6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const E=(x,y,rx,ry,f=cream,s='none',w=.7)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const R=(x,y,w,h,f='none',s=ink,sw=1,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
const G=(x,transform,more='')=>`<g transform="${transform}" ${more}>${x}</g>`;
const text=(x,y,t,size=12,fill=ink)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Noto Serif SC, serif" font-size="${size}" fill="${fill}" letter-spacing="1">${esc(t)}</text>`;
const svg=(body,label,box='0 0 240 360')=>`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${box}" role="img" aria-label="${esc(label)}" preserveAspectRatio="xMidYMid meet">${body}</svg>`;
const leaf=(x,y,a=0,scale=1,color=moss)=>G(
 P('M0 0Q-15 -9 -8 -24Q4 -25 5 -12Q5 -4 0 0Z',color,deep,.64)
 +P('M0 -1L-6 -22M-1 -6L-9 -12M-4 -13L2 -17','none',cream,.58),
 `translate(${x} ${y}) rotate(${a}) scale(${scale})`);
const flower=(x,y,s=1,color='#e8cf96')=>G(
 [0,72,144,216,288].map(a=>G(E(0,-5,3.6,6.3,color,rust,.45),`rotate(${a})`)).join('')
 +C(0,0,2.8,ochre,rust,.6)+C(1,0,.85,deep),
 `translate(${x} ${y}) scale(${s})`);
const corner=()=>[
 P('M0 42Q4 16 20 11Q37 4 47 0', 'none',deep,1.2),
 P('M2 48Q13 27 12 20T22 6','none',olive,.65),
 P('M6 35Q18 14 35 15','none',olive,.65),
 P('M15 21Q28 34 37 26','none',deep,.7),
 leaf(13,22,-35,.52),leaf(22,15,60,.68),leaf(29,17,105,.49),
 leaf(12,35,-68,.42),leaf(38,9,86,.38),flower(37,25,.65),flower(5,43,.48),
 P('M18 33Q13 38 18 44','none',rust,.75),C(18,44,1.5,ochre)
].join('');
const backMarkup=`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 360" role="img" aria-label="手绘自然动画风牌背">
<title>林间灯与四季花园</title>
<defs>
  <linearGradient id="aniPaper" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#e9d6aa"/>
    <stop offset=".5" stop-color="#f6e8c5"/>
    <stop offset="1" stop-color="#d8c69d"/>
  </linearGradient>
  <radialGradient id="aniGlow">
    <stop offset="0" stop-color="#ffefb2"/>
    <stop offset=".65" stop-color="#e1b465"/>
    <stop offset="1" stop-color="#a6753d"/>
  </radialGradient>
</defs>
<!-- Layer 1: physical paper and watercolor botanical texture. -->
<rect x="0" y="0" width="240" height="360" rx="5" fill="url(#aniPaper)"/>
<image href="/assets/animation/card-back.webp" x="5" y="5" width="230" height="350" preserveAspectRatio="none"/>
<!-- Layer 2: outer nested ruling, gently coloured ink and short engraver ticks. -->
<rect x="4" y="4" width="232" height="352" rx="5" fill="none" stroke="#536249" stroke-width="1.8"/>
<rect x="9" y="9" width="222" height="342" rx="4" fill="none" stroke="#b3975e" stroke-width=".9"/>
<rect x="16" y="16" width="208" height="328" rx="3" fill="none" stroke="#67806a" stroke-width=".9"/>
<rect x="21" y="21" width="198" height="318" rx="3" fill="none" stroke="#997b4c" stroke-width=".55"/>
<path d="M30 16V21M40 16V21M50 16V21M60 16V21M70 16V21M80 16V21M90 16V21M100 16V21M110 16V21" stroke="#8e9369" stroke-width=".7"/>
<path d="M130 16V21M140 16V21M150 16V21M160 16V21M170 16V21M180 16V21M190 16V21M200 16V21M210 16V21" stroke="#8e9369" stroke-width=".7"/>
<path d="M30 339V344M40 339V344M50 339V344M60 339V344M70 339V344M80 339V344M90 339V344M100 339V344M110 339V344" stroke="#8e9369" stroke-width=".7"/>
<path d="M130 339V344M140 339V344M150 339V344M160 339V344M170 339V344M180 339V344M190 339V344M200 339V344M210 339V344" stroke="#8e9369" stroke-width=".7"/>
<path d="M16 70H21M16 90H21M16 110H21M16 130H21M16 150H21M16 170H21M16 190H21M16 210H21M16 230H21M16 250H21M16 270H21M16 290H21" stroke="#8e9369" stroke-width=".8"/>
<path d="M219 70H224M219 90H224M219 110H224M219 130H224M219 150H224M219 170H224M219 190H224M219 210H224M219 230H224M219 250H224M219 270H224M219 290H224" stroke="#8e9369" stroke-width=".8"/>
<!-- Layer 3: original corner plants reflected along both axes and two wind lines. -->
<g transform="translate(24 24)">${corner()}</g>
<g transform="translate(216 24) scale(-1 1)">${corner()}</g>
<g transform="translate(24 336) scale(1 -1)">${corner()}</g>
<g transform="translate(216 336) scale(-1 -1)">${corner()}</g>
<path d="M31 80C15 135 46 158 37 180C46 202 15 225 31 280" stroke="#dde0bc" stroke-width="5" fill="none"/>
<path d="M209 80C225 135 194 158 203 180C194 202 225 225 209 280" stroke="#dde0bc" stroke-width="5" fill="none"/>
<path d="M31 80C15 135 46 158 37 180C46 202 15 225 31 280" stroke="#5a745a" stroke-width="1.2" fill="none"/>
<path d="M209 80C225 135 194 158 203 180C194 202 225 225 209 280" stroke="#5a745a" stroke-width="1.2" fill="none"/>
<path d="M40 73Q68 68 86 83Q103 99 116 74Q120 70 124 74Q137 99 154 83Q172 68 200 73" stroke="#8f9368" stroke-width="1" fill="none"/>
<path d="M40 287Q68 292 86 277Q103 261 116 286Q120 290 124 286Q137 261 154 277Q172 292 200 287" stroke="#8f9368" stroke-width="1" fill="none"/>
<circle cx="120" cy="74" r="3.8" fill="#d4a562" stroke="#886d49" stroke-width=".6"/>
<circle cx="120" cy="286" r="3.8" fill="#d4a562" stroke="#886d49" stroke-width=".6"/>
<!-- Layer 4: concentric circular greenhouse window, leaves and central lantern. -->
<circle cx="120" cy="180" r="76" fill="#ecdbb7" stroke="#536249" stroke-width="1.5"/>
<circle cx="120" cy="180" r="70" fill="none" stroke="#d6b678" stroke-width="3.5"/>
<circle cx="120" cy="180" r="65" fill="#bfcbb1" stroke="#637761" stroke-width="1"/>
<circle cx="120" cy="180" r="61" fill="#f2dfb4" stroke="#ad8e55" stroke-width="1"/>
<path d="M75 194Q74 149 88 139Q120 110 152 139Q166 149 165 194L165 219H75Z" fill="#acc1a4" stroke="#4e684f" stroke-width="2"/>
<path d="M83 193Q83 153 96 144Q120 122 144 144Q157 153 157 193V211H83Z" fill="#c9d9ca" stroke="#b28949" stroke-width="1.6"/>
<path d="M86 177Q95 165 105 171Q114 155 124 168Q134 152 154 170V209H86Z" fill="#8da68c" stroke="none"/>
<path d="M87 187Q110 170 124 184Q143 171 154 187V209H87Z" fill="#6f9471" stroke="none"/>
<path d="M87 201Q108 188 127 201Q142 192 154 199V209H87Z" fill="#d5c68a" stroke="none"/>
<path d="M120 131V211M87 178H153" stroke="#9f7542" stroke-width="1.6"/>
<path d="M95 209V220H145V209M84 221H155" fill="none" stroke="#536249" stroke-width="2"/>
<!-- Hand-drawn central lantern drawn as glass and brass object: hook, roof, shell, cross rails. -->
<path d="M120 110V136" stroke="#65523b" stroke-width="1.4"/>
<circle cx="120" cy="140" r="5.5" stroke="#856035" stroke-width="1.6" fill="none"/>
<path d="M108 151L120 141L132 151Z" fill="#c3995e" stroke="#815b36" stroke-width="1.3"/>
<path d="M108 152H132L136 158H104Z" fill="#e4bd76" stroke="#815b36" stroke-width="1.5"/>
<path d="M107 159H133L130 185H110Z" fill="url(#aniGlow)" stroke="#815b36" stroke-width="1.6"/>
<path d="M120 159V184M108 169H132M109 176H131" fill="none" stroke="#9f6f38" stroke-width=".8"/>
<path d="M107 185H133L130 190H110Z" fill="#bb8b4f" stroke="#6b5232" stroke-width="1.3"/>
<path d="M114 166Q113 177 120 180Q128 176 125 166Q120 172 119 165Z" fill="#fff0a6" stroke="#d0a759" stroke-width=".5"/>
<path d="M103 160L99 156M136 160L142 156M103 182L98 186M136 182L142 186" stroke="#a57d42" stroke-width=".9"/>
<!-- Fine botanical ornaments situated at the eight compass points. -->
<g transform="translate(59 124)">${leaf(0,0,-28,.8)}${flower(-2,3,.65)}</g>
<g transform="translate(181 124) scale(-1 1)">${leaf(0,0,-28,.8)}${flower(-2,3,.65)}</g>
<g transform="translate(59 236) scale(1 -1)">${leaf(0,0,-28,.8)}${flower(-2,3,.65)}</g>
<g transform="translate(181 236) scale(-1 -1)">${leaf(0,0,-28,.8)}${flower(-2,3,.65)}</g>
<g transform="translate(59 180)">${leaf(0,4,-75,.67)}${leaf(0,-4,-105,.67)}${flower(0,0,.48,'#f7e7b8')}</g>
<g transform="translate(181 180) scale(-1 1)">${leaf(0,4,-75,.67)}${leaf(0,-4,-105,.67)}${flower(0,0,.48,'#f7e7b8')}</g>
<g transform="translate(120 116)">${leaf(-4,0,-55,.58)}${leaf(4,0,55,.58)}${flower(0,2,.5)}</g>
<g transform="translate(120 244) scale(1 -1)">${leaf(-4,0,-55,.58)}${leaf(4,0,55,.58)}${flower(0,2,.5)}</g>
<circle cx="79" cy="117" r="1.4" fill="#a07e49"/>
<circle cx="161" cy="117" r="1.4" fill="#a07e49"/>
<circle cx="79" cy="243" r="1.4" fill="#a07e49"/>
<circle cx="161" cy="243" r="1.4" fill="#a07e49"/>
<circle cx="58" cy="165" r="1.6" fill="#e6c388"/>
<circle cx="182" cy="165" r="1.6" fill="#e6c388"/>
<circle cx="58" cy="195" r="1.6" fill="#e6c388"/>
<circle cx="182" cy="195" r="1.6" fill="#e6c388"/>
<path d="M66 92Q104 102 120 80Q136 102 174 92" fill="none" stroke="#6f8b67" stroke-width=".9"/>
<path d="M66 268Q104 258 120 280Q136 258 174 268" fill="none" stroke="#6f8b67" stroke-width=".9"/>
<path d="M91 96Q96 105 105 100M135 100Q144 105 149 96" fill="none" stroke="#9ab081" stroke-width=".8"/>
<path d="M91 264Q96 255 105 260M135 260Q144 255 149 264" fill="none" stroke="#9ab081" stroke-width=".8"/>
<path d="M120 46L125 55L120 64L115 55Z" fill="#c99d5f" stroke="#7e6a46" stroke-width=".8"/>
<path d="M120 296L125 305L120 314L115 305Z" fill="#c99d5f" stroke="#7e6a46" stroke-width=".8"/>
<circle cx="120" cy="55" r="1.1" fill="#f8edcc"/>
<circle cx="120" cy="305" r="1.1" fill="#f8edcc"/>
<!-- Tiny fern fronds, seed beads, and window cross-hatch: deliberate engraving texture. -->
<path d="M93 43Q101 35 109 43" fill="none" stroke="#708466" stroke-width=".65"/>
<path d="M131 43Q139 35 147 43" fill="none" stroke="#708466" stroke-width=".65"/>
<path d="M93 317Q101 325 109 317" fill="none" stroke="#708466" stroke-width=".65"/>
<path d="M131 317Q139 325 147 317" fill="none" stroke="#708466" stroke-width=".65"/>
<path d="M96 42L93 38M100 40L98 35M105 40L106 35" fill="none" stroke="#9da76f" stroke-width=".6"/>
<path d="M135 40L134 35M140 40L142 35M144 42L147 38" fill="none" stroke="#9da76f" stroke-width=".6"/>
<path d="M96 318L93 322M100 320L98 325M105 320L106 325" fill="none" stroke="#9da76f" stroke-width=".6"/>
<path d="M135 320L134 325M140 320L142 325M144 318L147 322" fill="none" stroke="#9da76f" stroke-width=".6"/>
<circle cx="91" cy="51" r="1.2" fill="#a78a53"/>
<circle cx="97" cy="56" r="1" fill="#a78a53"/>
<circle cx="103" cy="60" r=".8" fill="#a78a53"/>
<circle cx="149" cy="51" r="1.2" fill="#a78a53"/>
<circle cx="143" cy="56" r="1" fill="#a78a53"/>
<circle cx="137" cy="60" r=".8" fill="#a78a53"/>
<circle cx="91" cy="309" r="1.2" fill="#a78a53"/>
<circle cx="97" cy="304" r="1" fill="#a78a53"/>
<circle cx="103" cy="300" r=".8" fill="#a78a53"/>
<circle cx="149" cy="309" r="1.2" fill="#a78a53"/>
<circle cx="143" cy="304" r="1" fill="#a78a53"/>
<circle cx="137" cy="300" r=".8" fill="#a78a53"/>
<path d="M42 153Q35 158 39 162Q45 166 48 156" fill="none" stroke="#7d906a" stroke-width=".7"/>
<path d="M198 153Q205 158 201 162Q195 166 192 156" fill="none" stroke="#7d906a" stroke-width=".7"/>
<path d="M42 207Q35 202 39 198Q45 194 48 204" fill="none" stroke="#7d906a" stroke-width=".7"/>
<path d="M198 207Q205 202 201 198Q195 194 192 204" fill="none" stroke="#7d906a" stroke-width=".7"/>
<path d="M95 205L101 209M103 201L111 209M113 198L120 205" stroke="#e6d5a4" stroke-width=".6" fill="none"/>
<path d="M145 205L139 209M137 201L129 209M127 198L120 205" stroke="#e6d5a4" stroke-width=".6" fill="none"/>
<path d="M92 150Q98 144 106 141M93 155Q100 148 107 146" stroke="#e8edd8" stroke-width=".7" fill="none"/>
<path d="M148 150Q142 144 134 141M147 155Q140 148 133 146" stroke="#e8edd8" stroke-width=".7" fill="none"/>

</svg>`;
export const renderBack=()=>backMarkup;
// Every card identity is fixed by its ID, never its position or draw orientation.
const ranks=['ACE','02','03','04','05','06','07','08','09','10','PAGE','KNIGHT','QUEEN','KING'];
const suits=['WANDS','CUPS','SWORDS','PENTACLES'];
const suitCN={WANDS:'权杖',CUPS:'圣杯',SWORDS:'宝剑',PENTACLES:'星币'};
const rankCN=['王牌','二','三','四','五','六','七','八','九','十','侍从','骑士','王后','国王'];
const majorNames=['愚人','魔术师','女祭司','皇后','皇帝','教皇','恋人','战车','力量','隐者','命运之轮','正义','倒吊人','死神','节制','恶魔','高塔','星星','月亮','太阳','审判','世界'];
const assetIds=new Set([
 ...Array.from({length:22},(_,i)=>'MAJOR_'+String(i).padStart(2,'0')),
 ...suits.flatMap(s=>ranks.map(r=>s+'_'+r))
]);
const normalize=card=>typeof card?.id==='string'&&assetIds.has(card.id.toUpperCase())?card.id.toUpperCase():'MAJOR_00';
const label=id=>id.startsWith('MAJOR_')?majorNames[Number(id.slice(6))]:suitCN[id.split('_')[0]]+rankCN[ranks.indexOf(id.split('_')[1])];
const inkFrame=()=> [
 R(3,3,234,354,'none',ink,1.5,3),R(7,7,226,346,'none',ochre,.75,3),
 R(12,12,216,336,'none',olive,.8,3),R(16,16,208,300,'none',ochre,.8,2),
 R(18,18,204,296,'none',ink,.65,2),
 P('M18 318H222M18 322H222','none',olive,.7),
 G(corner(),'translate(17 17) scale(.32)'),G(corner(),'translate(223 17) scale(-.32 .32)'),
 G(corner(),'translate(17 343) scale(.32 -.32)'),G(corner(),'translate(223 343) scale(-.32 -.32)')
].join('');
export function renderFront(card={}){
 const id=normalize(card),name=card.name||label(id);
 const prefix=id.startsWith('MAJOR_')?String(Number(id.slice(6))):suitCN[id.split('_')[0]];
 const scene=R(18,18,204,296,'#e3d4af','none')+`<image href="${A}${id}.webp" x="18" y="18" width="204" height="296" preserveAspectRatio="xMidYMid meet"/>`;
 return svg(
 R(0,0,240,360,'#f3dfb5',ink,.8,3)+scene
 +R(17,315,206,27,'#f5e8cb',olive,.75,2)+inkFrame()
 +text(120,334,name,13,ink)+text(30,334,prefix,7,deep)
 +leaf(210,331,65,.35,olive)+flower(211,334,.42,'#ebdcad'),
 name);
}
export const renderHero=()=>svg(`
<image href="${A}hero.webp" x="0" y="0" width="840" height="560" preserveAspectRatio="xMidYMid slice"/>
`,'花房、山间小镇与阳光','0 0 840 560');
