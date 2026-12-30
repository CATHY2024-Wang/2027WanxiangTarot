/** The root dataset is the one source of truth; theme changes never touch a draw. */
const THEMES = Object.freeze({
  stardew:{label:'田园像素',color:'#f7dfaa'},
  mucha:{label:'新艺术',color:'#f4efe6'},
  woodcut:{label:'古典木刻',color:'#eee2ca'},
  riso:{label:'孔版印刷',color:'#f3ecdf'},
  animation:{label:'手绘动画',color:'#f5f0d8'},
});
const valid = value => Object.hasOwn(THEMES,value);
const root=document.documentElement;
const select=document.getElementById('theme-select');
const query=new URLSearchParams(location.search).get('theme');
let remembered='';try{remembered=localStorage.getItem('wanxiang.theme')||'';}catch{}
let current=valid(query)?query:valid(remembered)?remembered:'mucha';
const assets=new Map();
const backSymbols=new Map();
const oldArt=window.TarotArt||{};
let ready=false;
const setTheme=(id,{persist=true,notify=true}={})=>{
  if(!valid(id))return false;
  current=id;root.dataset.theme=id;
  if(select)select.value=id;
  const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=THEMES[id].color;
  if(persist)try{localStorage.setItem('wanxiang.theme',id);}catch{}
  if(notify&&ready)window.dispatchEvent(new CustomEvent('tarot:themechange',{detail:{theme:id}}));
  return true;
};
function cachedBack(theme,fn){
  if(!backSymbols.has(theme)){
    const parsed=new DOMParser().parseFromString(fn(),'image/svg+xml');
    const svg=parsed.documentElement;
    if(svg.localName!=='svg')return fn();
    const ns='http://www.w3.org/2000/svg';
    const container=document.createElementNS(ns,'svg');container.setAttribute('aria-hidden','true');container.style.cssText='position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    const symbol=document.createElementNS(ns,'symbol');const id='wanxiang-back-'+theme;
    symbol.id=id;const viewBox=svg.getAttribute('viewBox')||'0 0 160 260';symbol.setAttribute('viewBox',viewBox);
    for(const child of Array.from(svg.childNodes))symbol.append(document.importNode(child,true));
    for(const attr of ['shape-rendering','preserveAspectRatio','color-interpolation-filters'])if(svg.hasAttribute(attr))symbol.setAttribute(attr,svg.getAttribute(attr));
    container.append(symbol);document.body.append(container);
    backSymbols.set(theme,`<svg xmlns="${ns}" viewBox="${viewBox}" aria-hidden="true"><use href="#${id}" width="100%" height="100%"/></svg>`);
  }
  return backSymbols.get(theme);
}
function render(kind,arg){const fn=assets.get(current)?.[kind];if(fn)return kind==='renderBack'?cachedBack(current,fn):fn(arg);const fallback={renderBack:oldArt.back,renderFront:oldArt.face,renderHero:oldArt.hero}[kind];return typeof fallback==='function'?fallback(arg):'';}
window.TarotTheme=Object.freeze({setTheme,getTheme:()=>current,back:()=>render('renderBack'),front:card=>render('renderFront',card),hero:()=>render('renderHero'),themes:THEMES});
setTheme(current,{persist:false,notify:false});
if(select){select.addEventListener('change',()=>setTheme(select.value));}
await Promise.all(Object.keys(THEMES).map(async theme=>{
 try{const module=await import(`/src/components/CardBacks/${theme}.js`);if(!['renderBack','renderFront','renderHero'].every(x=>typeof module[x]==='function'))throw Error('invalid artwork module');assets.set(theme,module);}catch(e){console.warn(`Theme ${theme} unavailable:`,e.message);}
}));
ready=true;window.dispatchEvent(new CustomEvent('tarot:themechange',{detail:{theme:current}}));
