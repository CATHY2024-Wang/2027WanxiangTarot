/**
 * SVG/CSS/WAAPI paper motion. No timer drives a real shuffle or card draw:
 * animations are purely visual responses to already-verified state changes.
 */
const motionPref=window.matchMedia('(prefers-reduced-motion: reduce)');
const reduced=()=>motionPref.matches||document.querySelector('#app')?.classList.contains('reduce-motion');
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const ease=()=>document.documentElement.dataset.theme==='riso'?'linear':'cubic-bezier(.18,.78,.25,1)';
let drag=null;
let suppressClick=0;
const animations=new WeakMap();
function animate(el,frames,options){
 if(!el||reduced()||typeof el.animate!=='function')return null;
 animations.get(el)?.cancel();
 const animation=el.animate(frames,options); animations.set(el,animation); return animation;
}
export function setupMotion(root){
 for(const card of root.querySelectorAll('.tarot-card')){
  card.classList.add('paper-motion');
 }
 const fan=root.querySelector('.card-fan');
 if(fan) fan.classList.add('paper-fan');
}
export function animateShuffle(root){
 if(reduced())return;
 const cards=[...root.querySelectorAll('.card-fan button')].slice(0,12);
 cards.forEach((el,i)=>animate(el,[
  {transform:`translate3d(${(i%2?-1:1)*(10+i*2)}px,${8+i}px,0) rotate(${(i%2?-1:1)*8}deg) scale(.93)`,opacity:.68},
  {transform:'translate3d(0,-5px,0) rotate(0) scale(1)',opacity:1,offset:.65},
  {transform:'translate3d(0,0,0) rotate(0) scale(1)',opacity:1}
 ],{duration:580,delay:Math.min(i*18,150),easing:ease()}));
}
export function animateCut(root){
 const deck=root.querySelector('.cut-deck');
 animate(deck,[{transform:'translateX(-4px)'},{transform:'translateX(10px)',offset:.4},{transform:'translateX(0px)'}],{duration:400,easing:ease()});
 const fan=root.querySelector('.card-fan');
 if(fan)fan.scrollLeft=0;
}
export function animateLift(root,index){
 const el=root.querySelector(`[data-action="toggle-card"][data-index="${index}"]`);
 animate(el,[{transform:'translateY(0) scale(.98)'},{transform:'translateY(-13px) scale(1.035)',offset:.6},{transform:'translateY(-7px) scale(1.015)'}],{duration:300,easing:ease()});
}
export function animateFlip(root,index){
 const el=root.querySelector(`.reveal-grid .tarot-card[data-card-order="${index}"] .paper-flip`);
 // Start from the back-facing state, then settle the physical front.
 animate(el,[{transform:'rotateY(0deg)'},{transform:'rotateY(187deg)',offset:.83},{transform:'rotateY(180deg)'}],{duration:590,easing:document.documentElement.dataset.theme==='riso'?'linear':'cubic-bezier(.22,.72,.18,1)'});
}
document.addEventListener('pointermove',e=>{
 if(reduced()||e.pointerType!=='mouse'||drag)return;
 const el=e.target.closest('.tarot-card.paper-motion,.mode-card,.pack-submit');
 if(!el||el.disabled||el.closest('.selected-slot'))return;
 const r=el.getBoundingClientRect();
 if(!r.width||!r.height)return;
 const dx=clamp((e.clientX-r.left)/r.width-.5,-.5,.5);
 const dy=clamp((e.clientY-r.top)/r.height-.5,-.5,.5);
 el.style.setProperty('--tilt-y',`${dx*7}deg`);
 el.style.setProperty('--tilt-x',`${-dy*5}deg`);
 el.style.setProperty('--foil-x',`${(dx+.5)*100}%`);
 el.style.setProperty('--foil-y',`${(dy+.5)*100}%`);
});
document.addEventListener('pointerout',e=>{
 const el=e.target.closest?.('.tarot-card.paper-motion,.mode-card,.pack-submit');
 if(el&&!el.contains(e.relatedTarget)){
  el.style.removeProperty('--tilt-x');el.style.removeProperty('--tilt-y');el.style.removeProperty('--foil-x');el.style.removeProperty('--foil-y');
 }
});
document.addEventListener('pointerdown',e=>{
 if(e.button!==0||e.pointerType!=='mouse')return; // touch uses native scrolling and momentum.
 const fan=e.target.closest('.paper-fan');if(!fan)return;
 drag={fan,x:e.clientX,lastX:e.clientX,lastT:performance.now(),velocity:0,origin:fan.scrollLeft,moved:false,id:e.pointerId};
});
document.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag,delta=e.clientX-d.x;
 if(!d.moved&&Math.abs(delta)<7)return;
 d.moved=true;d.fan.classList.add('is-dragging');
 const now=performance.now(),dt=Math.max(1,now-d.lastT);
 d.velocity=(d.lastX-e.clientX)/dt*.6+d.velocity*.4;d.lastX=e.clientX;d.lastT=now;
 d.fan.scrollLeft=d.origin-delta;e.preventDefault();
},{passive:false});
function endDrag(e){
 if(!drag||drag.id!==e.pointerId)return;
 const d=drag;drag=null;d.fan.classList.remove('is-dragging');
 if(!d.moved)return;
 suppressClick=performance.now()+250;
 if(reduced())return;
 let speed=clamp(d.velocity,-2.3,2.3),last=performance.now();
 const decelerate=now=>{
  const step=Math.min(32,now-last);last=now;
  if(!d.fan.isConnected||Math.abs(speed)<.025||drag)return;
  const before=d.fan.scrollLeft;
  d.fan.scrollLeft+=speed*step;speed*=Math.pow(.88,step/16);
  if(d.fan.scrollLeft!==before)requestAnimationFrame(decelerate);
 };
 requestAnimationFrame(decelerate);
}
document.addEventListener('pointerup',endDrag);
document.addEventListener('pointercancel',endDrag);
document.addEventListener('click',e=>{
 if(e.target.closest('.paper-fan')&&performance.now()<suppressClick&&e.detail>0){e.preventDefault();e.stopImmediatePropagation();}
},true);

// The sealed wrapper is rendered from the actual active card-back artwork. A
// drag updates the lid transform, but the shuffle request is triggered only once
// via native form submit, with form radio/checkbox choices and validation intact.
let packDrag=null;
let blockPackClickUntil=0;
document.addEventListener('pointerdown',e=>{
 const button=e.target.closest('[data-pack="true"]');
 if(!button||button.disabled||e.button!==0)return;
 packDrag={button,startX:e.clientX,startY:e.clientY,dx:0,dy:0,id:e.pointerId,moved:false};
 button.setPointerCapture?.(e.pointerId);
});
document.addEventListener('pointermove',e=>{
 if(!packDrag||packDrag.id!==e.pointerId)return;
 const d=packDrag;
 d.dx=e.clientX-d.startX;d.dy=e.clientY-d.startY;
 const distance=Math.hypot(d.dx,d.dy);
 if(distance<7&&!d.moved)return;
 d.moved=true;e.preventDefault();
 d.button.classList.add('pack-pulling');
 const horizontal=clamp(d.dx,-145,145);
 const vertical=clamp(d.dy,-100,42);
 d.button.style.setProperty('--tear-x',horizontal+'px');
 d.button.style.setProperty('--tear-y',vertical+'px');
 d.button.style.setProperty('--tear-r',clamp(horizontal*.09,-12,12)+'deg');
 d.button.style.setProperty('--tear-progress',clamp(distance/68,0,1));
},{passive:false});
function finishPack(e){
 const d=packDrag;
 if(!d||d.id!==e.pointerId)return;
 packDrag=null;
 const open=e.type==='pointerup'&&Math.hypot(d.dx,d.dy)>=38;
 if(d.button.hasPointerCapture?.(e.pointerId))d.button.releasePointerCapture(e.pointerId);
 if(d.moved)blockPackClickUntil=performance.now()+450;
 if(open){
  d.button.form?.requestSubmit(d.button);
 }else{
  d.button.classList.remove('pack-pulling');
  for(const key of ['--tear-x','--tear-y','--tear-r','--tear-progress'])d.button.style.removeProperty(key);
 }
}
document.addEventListener('pointerup',finishPack);
document.addEventListener('pointercancel',finishPack);
document.addEventListener('click',e=>{
 if(e.target.closest('[data-pack="true"]')&&e.detail>0&&performance.now()<blockPackClickUntil){e.preventDefault();e.stopImmediatePropagation();}
},true);

// Detached fixed-layer animations survive the UI's synchronous busy render.
// The async request starts immediately; animation neither decides nor delays it.
function animationLayer(rect,className){
 const layer=document.createElement('div');
 layer.className='ritual-overlay '+className;
 layer.setAttribute('aria-hidden','true');
 Object.assign(layer.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
 document.body.append(layer);
 return layer;
}
export function animatePackOpen(button){
 if(!button||reduced()||!button.isConnected)return;
 const visual=button.querySelector('.pack-visual');if(!visual)return;
 const rect=visual.getBoundingClientRect();
 const clone=visual.cloneNode(true);
 const layer=animationLayer(rect,'pack-opening');
 layer.append(clone);
 const lid=clone.querySelector('.pack-lid');
 const wrapperMotion=animate(clone,[{transform:'scale(1)',opacity:1},{transform:'translateY(-4px) scale(1.025)',opacity:1,offset:.2},{transform:'translateY(16px) scale(.95)',opacity:0}],{duration:530,easing:ease(),fill:'forwards'});
 const fromX=button.style.getPropertyValue('--tear-x')||'0px';
 const fromY=button.style.getPropertyValue('--tear-y')||'0px';
 const fromR=button.style.getPropertyValue('--tear-r')||'0deg';
 animate(lid,[{transform:`translate(${fromX},${fromY}) rotate(${fromR})`},{transform:'translate(108px,-24px) rotate(10deg)',opacity:1,offset:.42},{transform:'translate(144px,-56px) rotate(23deg)',opacity:0}],{duration:470,easing:ease(),fill:'forwards'});
 for(let i=0;i<22;i++){
  const bit=document.createElement('i');bit.className='pack-paper-bit';
  const side=i%2?-1:1;const spread=(i*17%103);
  const color=['#e9c98a','#bb8657','#fff1c0','#5c774d','#d9a27a'][i%5];
  Object.assign(bit.style,{top:(10+i%4*5)+'%',left:(15+(i*23%71))+'%',backgroundColor:color,width:(3+i%5*2)+'px',height:(4+i%4*2)+'px'});
  layer.append(bit);
  animate(bit,[{transform:'translate(0,0) rotate(0deg)',opacity:1},{transform:`translate(${side*(35+spread)}px,${-32-(i*11%64)}px) rotate(${side*75}deg)`,opacity:1,offset:.42},{transform:`translate(${side*(66+spread)}px,${65+i*3}px) rotate(${side*210}deg)`,opacity:0}],{duration:600+i%4*50,delay:i%7*7,easing:'cubic-bezier(.25,.65,.55,1)',fill:'forwards'});
 }
 setTimeout(()=>layer.remove(),900);
 return wrapperMotion?.finished.catch(()=>{});
}
export function animateSeal(seal){
 if(!seal||reduced())return;
 const rect=seal.getBoundingClientRect();if(!rect.width||!rect.height)return;
 const layer=animationLayer(rect,'seal-press-overlay');
 const clone=seal.cloneNode(true);layer.append(clone);
 const pressed=animate(clone,[{transform:'scale(1.1) rotate(-4deg)',opacity:1},{transform:'scale(.76) rotate(-2deg)',opacity:1,offset:.25},{transform:'scale(1.04) rotate(0)',opacity:1,offset:.62},{transform:'scale(.96)',opacity:0}],{duration:460,easing:'cubic-bezier(.19,.76,.38,1)',fill:'forwards'});
 setTimeout(()=>layer.remove(),510);
 return pressed?.finished.catch(()=>{});
}
