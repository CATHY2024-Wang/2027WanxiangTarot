"""Five-theme complete deck browser audit (390 unique theme/card render combinations).

Usage: CHROMIUM_PATH=/tmp/chromium python -u tests/full_decks_browser.py
Optional: FULL_DECK_THEMES=mucha,riso, FULL_DECK_PORT, FULL_DECK_OUTPUT,
REQUIRE_UNIQUE_FRONT_RASTER=1 (fails composite/legacy fronts sharing a base image).
Writes screenshots and JSON evidence only to output directory, default /tmp.
No screenshot, image, text or generated image is gathered from users.
"""
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright, expect
from collections import Counter, defaultdict
from PIL import Image
import hashlib, io, json, os, subprocess, time

ROOT=Path(__file__).resolve().parents[1]
OUT=Path(os.getenv('FULL_DECK_OUTPUT','/tmp/wanxiang-full-decks'))
PORT=os.getenv('FULL_DECK_PORT','37984')
BASE=f'http://127.0.0.1:{PORT}/'
THEMES=os.getenv('FULL_DECK_THEMES','stardew,mucha,woodcut,riso,animation').split(',')
CHROMIUM=os.getenv('CHROMIUM_PATH','/tmp/chromium')
STRICT=os.getenv('REQUIRE_UNIQUE_FRONT_RASTER','0')=='1'
CARDS=[]
for line in (ROOT/'data/cards.txt').read_text().splitlines():
 if not line or line.startswith('#'):continue
 id,name,english,*etc=line.split('|')
 CARDS.append({'id':id,'name':name,'english':english,'suit':id.split('_')[0].lower(),'rank':id.split('_')[1],'orientation':'upright'})
assert len(CARDS)==78
OUT.mkdir(parents=True,exist_ok=True)

def check_resource(href):
 """Verify resource decodes to non-empty raster and return content SHA and dimensions."""
 if not href or href.startswith('#'):return None
 if not href.startswith('/'):raise AssertionError(f'Unexpected external/nonlocal art ref: {href[:100]}')
 with urlopen(urljoin(BASE,href),timeout=20) as r:
  data=r.read()
  assert r.status==200,(r.status,href)
 try:
  with Image.open(io.BytesIO(data)) as im:
   size=im.size
   im.verify()
 except Exception as exc:
  raise AssertionError(f'Non-decodable raster {href}: {exc}')
 return {'href':href,'sha256':hashlib.sha256(data).hexdigest(),'width':size[0],'height':size[1],'bytes':len(data)}

def render_deck(page,theme):
 """Use actual public TarotTheme interface, no screenshot mocks or source substitutions."""
 # Module exports are imported on page load; wait for actual theme SVG availability.
 page.wait_for_function('window.TarotTheme && window.TarotTheme.getTheme() === '+json.dumps(theme))
 page.wait_for_function("""async theme=>{let m=await import('/src/components/CardBacks/'+theme+'.js');return window.TarotTheme.front({id:'MAJOR_17',name:'星星',orientation:'upright'})===m.renderFront({id:'MAJOR_17',name:'星星',orientation:'upright'})}""",arg=theme,timeout=20000)
 return page.evaluate("""cards=>{
  const app=document.querySelector('#app');
  const host=document.createElement('section');host.id='full-deck';
  host.style.cssText='display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:8px;padding:8px;background:#eee9d6';
  host.innerHTML=cards.map(c=>'<div class="deck-audit" data-card-id="'+c.id+'" style="min-width:0;display:flex;flex-direction:column"><div class="audit-frame" style="aspect-ratio:2/3;width:100%;overflow:hidden">'+window.TarotTheme.front(c)+'</div><span style="font-size:12px;line-height:1.3;text-align:center;display:block;color:#343329">'+c.name+' · '+c.id+'</span></div>').join('');
  host.querySelectorAll('.audit-frame > svg').forEach(svg=>{svg.style.width='100%';svg.style.height='100%';svg.style.display='block'});
  app.before(host);
  app.style.display='none';
  const marks=[...host.querySelectorAll('.deck-audit')].map(e=>({
    id:e.dataset.cardId,
    markup:e.querySelector('.audit-frame')?.innerHTML||'',
    images:[...e.querySelectorAll('image, img')].map(i=>i.getAttribute('href')||i.getAttribute('xlink:href')||i.getAttribute('src')).filter(Boolean),
    geometry:[...e.querySelectorAll('svg')].map(svg=>svg.getAttribute('viewBox')),
    imageFrames:[...e.querySelectorAll('image')].map(i=>({href:i.getAttribute('href')||i.getAttribute('xlink:href'),x:Number(i.getAttribute('x')||0),y:Number(i.getAttribute('y')||0),width:Number(i.getAttribute('width')||0),height:Number(i.getAttribute('height')||0),fit:i.getAttribute('preserveAspectRatio')||'xMidYMid meet',opacity:i.getAttribute('opacity')||'1'})),
    fineNodes:e.querySelectorAll('path,circle,ellipse,rect,polygon,polyline,line,image').length,
    label:e.querySelector('svg')?.getAttribute('aria-label')||''
  }));
  return marks;
 }""",CARDS)

def run_theme(browser,theme):
 page=browser.new_page(viewport={'width':1440,'height':900},reduced_motion='reduce')
 errors=[];bad=[];responses=set()
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('requestfailed',lambda req:bad.append(['requestfailed',req.url,req.failure]))
 page.on('response',lambda r: (bad.append([r.status,r.url]) if r.status>=400 else responses.add(r.url)))
 page.goto(BASE+'?theme='+theme,wait_until='networkidle')
 expect(page.locator('html')).to_have_attribute('data-theme',theme)
 # Ensure module actual artwork, not fallback, has been registered.
 page.wait_for_function("""async theme=>{let m=await import('/src/components/CardBacks/'+theme+'.js');return window.TarotTheme.front({id:'MAJOR_17',name:'星星',orientation:'upright'})===m.renderFront({id:'MAJOR_17',name:'星星',orientation:'upright'})}""",arg=theme,timeout=20000)
 page.screenshot(path=str(OUT/f'{theme}-home-1440.png'),full_page=True,animations='disabled')
 # Asset registration check of actual home and back (without injecting front).
 page.locator('[data-action=start-a]').click()
 page.locator('[data-action=topic]').first.click()
 expect(page.locator('[data-form=spread]')).to_be_visible()
 page.locator('[data-form=spread] button[type=submit]').click()
 expect(page.locator('.card-fan button')).to_have_count(78)
 page.wait_for_load_state('networkidle')
 page.screenshot(path=str(OUT/f'{theme}-back-1440.png'),full_page=True,animations='disabled')
 marks=render_deck(page,theme)
 expect(page.locator('.deck-audit')).to_have_count(78)
 page.wait_for_load_state('networkidle')
 page.locator('#full-deck').screenshot(path=str(OUT/f'{theme}-full-78.png'),animations='disabled')
 assert not errors,errors
 assert not bad,bad
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
 resources={}
 for m in marks:
  m['markup_sha256']=hashlib.sha256(m.pop('markup').encode()).hexdigest()
  assert m['geometry'],(theme,m['id'],'missing SVG')
  for href in m['images']:
   if href not in resources:
    resource=check_resource(href)
    if resource: resources[href]=resource
 assert len({m['markup_sha256'] for m in marks})==78,(theme,'duplicate rendered markup')
 # A changing text label alone does not prove unique illustration: check distinct
 # first scene raster paths/byte hashes independent of labels. Some themes may
 # have multiple foreground and frame rasters. Shared frame assets aren't counted.
 frequencies=Counter(href for m in marks for href in set(m['images']))
 for m in marks:
  # Main art is usually the least frequently shared image ref. In ties prefer the larger raster.
  eligible=[h for h in m['images'] if h in resources]
  m['most_specific_raster']=min(eligible,key=lambda h:(frequencies[h],-resources[h]['width']*resources[h]['height'])) if eligible else None
  # estimate image viewport coverage. Does not account for masks/overlays or nested transforms.
  primary=next((i for i in m['imageFrames'] if i['href']==m['most_specific_raster']),None)
  vb=m['geometry'][0].split()
  if primary and len(vb)==4 and all(float(x)>0 for x in vb[2:]) and primary['width']>0 and primary['height']>0:
   source=resources[primary['href']]
   view_ratio=primary['width']/primary['height'];source_ratio=source['width']/source['height']
   fit_factor=min(view_ratio/source_ratio,source_ratio/view_ratio)
   m['image_area_estimate']=round((primary['width']*primary['height'])/(float(vb[2])*float(vb[3]))*(fit_factor if 'meet' in primary['fit'] else 1),3)
   m['fit_crop_or_empty_ratio']=round(1-fit_factor,3)
  else:
   m['image_area_estimate']=None
   m['fit_crop_or_empty_ratio']=None
 specific=[m['most_specific_raster'] for m in marks]
 raster_count=len(set(h for h in specific if h))
 unique_hash_count=len({resources[h]['sha256'] for h in specific if h})
 duplicate_groups=defaultdict(list)
 for m in marks:
  if m['most_specific_raster']:
   duplicate_groups[resources[m['most_specific_raster']]['sha256']].append(m['id'])
 groups=[ids for ids in duplicate_groups.values() if len(ids)>1]
 result={'theme':theme,'fronts':len(marks),'unique_rendered_markup':78,
  'scene_refs':raster_count,'scene_hashes':unique_hash_count,'shared_scene_groups':groups,
  'standalone_unique_scene_pass':unique_hash_count==78,
  'small_image_area_cards':[m['id'] for m in marks if m['image_area_estimate'] is not None and m['image_area_estimate']<0.40],
  'strong_aspect_mismatch_cards':[m['id'] for m in marks if m['fit_crop_or_empty_ratio'] is not None and m['fit_crop_or_empty_ratio']>0.35],
  'resources':list(resources.values()),'front_details':marks,'runtime_errors':errors,'network_errors':bad,'screenshot':f'{theme}-full-78.png'}
 if STRICT: assert result['standalone_unique_scene_pass'],(theme,raster_count,unique_hash_count,groups)
 (OUT/f'{theme}-report.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
 print(f'{theme}: 78 fronts, {unique_hash_count} specific raster content hashes; errors=0; shared={groups}',flush=True)
 page.close()
 return result

def main():
 p=subprocess.Popen(['node','server.js'],cwd=ROOT,env={**os.environ,'PORT':PORT},stdout=subprocess.DEVNULL)
 try:
  for _ in range(100):
   try:
    with urlopen(BASE+'api/status',timeout=1) as r:
     if r.status==200:break
   except Exception:time.sleep(.1)
  else:raise RuntimeError('server unavailable')
  with sync_playwright() as pw:
   b=pw.chromium.launch(executable_path=CHROMIUM,args=['--no-sandbox'])
   reports=[run_theme(b,theme) for theme in THEMES]
   b.close()
  (OUT/'summary.json').write_text(json.dumps([{k:v for k,v in r.items() if k not in ['front_details','resources']} for r in reports],ensure_ascii=False,indent=2))
  print(f'Full deck audit: {sum(r["fronts"] for r in reports)} card renders. Visual acceptance requires separately inspecting screenshots. Output: {OUT}')
 finally:
  p.terminate();p.wait(timeout=8)
if __name__=='__main__':main()
