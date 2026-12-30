import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const groups = [['pixel','pixel'],['nouveau','art-nouveau'],['woodcut','woodcut'],['riso','risograph']];
const cards = [
  {id:'MAJOR_17',name:'星星',english:'The Star',orientation:'upright',symbol:'星光、水与希望'},
  {id:'MAJOR_06',name:'恋人',english:'The Lovers',orientation:'upright',symbol:'选择、关系与联结'},
  {id:'MAJOR_09',name:'隐士',english:'The Hermit',orientation:'upright',symbol:'灯火、独处与寻找'},
];
const fieldList = ['name','concept','font','layout','texture','back','front','css'];
const cssScope = id => new RegExp(`^\\.sample\\[data-variant\\s*=\\s*(['"]?)${id}\\1\\]`);

// Removes text and accessibility labels before comparing so a changed title alone
// cannot make three ostensibly distinct illustrations pass. This is only a
// structural heuristic, never an assessment of artistic quality or recognizability.
function geometry(svg) {
  return svg.replace(/<(?:text|title|desc|metadata)\b[^>]*>[\s\S]*?<\/(?:text|title|desc|metadata)\s*>/gi,'')
    .replace(/\s(?:id|aria-[\w-]+|role|class|data-[\w-]+)\s*=\s*(?:"[^"]*"|'[^']*')/gi,'')
    .replace(/\s+/g,' ').trim();
}
function verifySVG(svg,label) {
  assert.equal(typeof svg,'string',`${label}: SVG must be a string`);
  assert.match(svg,/^\s*<svg\b[^>]*>/i,`${label}: missing SVG root`);
  assert.match(svg,/<\/svg>\s*$/i,`${label}: missing closing SVG`);
  assert.match(svg, /\bviewBox\s*=\s*['"][-\d.\s]+['"]/i,`${label}: scalable viewBox required`);
  assert.ok(!/\b(?:undefined|NaN|Infinity)\b/.test(svg),`${label}: unresolved values`);
  assert.ok(!/<(?:script|foreignObject|iframe)\b|\bon\w+\s*=|(?:href|src)\s*=\s*["'](?:https?:|\/\/|javascript:|data:)|url\(\s*['"]?(?:https?:|\/\/|javascript:|data:)/i.test(svg),`${label}: executable or external/embedded asset`);
  assert.match(svg,/<(?:path|circle|ellipse|rect|polygon|polyline|line|use)\b/i,`${label}: illustration geometry missing`);
}

// Scan braces and quote-aware selector lists; permit media/supports/container/layer
// grouping but reject globals, unscoped selector branches and imported resources.
function verifyCSS(css,id) {
  assert.equal(typeof css,'string');
  let s=css.replace(/\/\*[\s\S]*?\*\//g,'');
  assert.ok(!/@import\b|url\(\s*['"]?(?:https?:|\/\/|javascript:)/i.test(s),`${id}: imports or external assets`);
  for(const embedded of s.matchAll(/url\(\s*['"]?(data:[^'"\s)]+)/gi)){
    const uri=embedded[1];assert.match(uri,/^data:image\/(?:svg\+xml|png|jpeg|webp|gif)(?:;base64)?,/i,`${id}: unexpected embedded MIME type`);
    if(/^data:image\/svg\+xml,/i.test(uri)) {const decoded=decodeURIComponent(uri.slice(uri.indexOf(',')+1));verifySVG(decoded,`${id} embedded texture`);}
  }
  const stack=[]; let quote='',escaped=false,segment='',brackets=0,parens=0,count=0;
  const selectors = x => {
    const out=[];let start=0;qloop:for(let i=0,q='',p=0,b=0;i<x.length;i++){
      const c=x[i];if(q){if(c==='\\'){i++;continue qloop;}if(c===q)q='';continue;}
      if(c==='"'||c==="'")q=c;
      else if(c==='(')p++;else if(c===')')p--;
      else if(c==='[')b++;else if(c===']')b--;
      else if(c===','&&!p&&!b){out.push(x.slice(start,i).trim());start=i+1;}
    }out.push(x.slice(start).trim());return out;
  };
  for(const c of s){
    if(quote){segment+=c;if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c===quote)quote='';continue;}
    if(c==='"'||c==="'"){quote=c;segment+=c;continue;}
    if(c==='[')brackets++;else if(c===']')brackets--;else if(c==='(')parens++;else if(c===')')parens--;
    if(!brackets&&!parens&&c==='{'){
      const p=segment.trim();segment='';
      if(/^@(?:media|supports|container|layer)\b/i.test(p))stack.push('group');
      else {
        assert.ok(!stack.includes('rule'),`${id}: unsupported nested selector ${p}`);
        for(const sel of selectors(p))assert.match(sel,cssScope(id),`${id}: unscoped selector ${sel}`);
        stack.push('rule');count++;
      }
    }else if(!brackets&&!parens&&c==='}'){
      assert.ok(stack.length,`${id}: unmatched CSS brace`);stack.pop();segment='';
    }else if(!brackets&&!parens&&c===';'&&!stack.includes('rule')){
      assert.ok(!segment.trim(),`${id}: global rule ${segment.trim()}`);segment='';
    }else segment+=c;
  }
  assert.equal(stack.length,0,`${id}: unclosed CSS rule`);
  assert.ok(count>0,`${id}: missing variant CSS`);
}

const load = id => import(new URL(`../public/studio/${id}.js`,import.meta.url));
for(const [id] of groups){
  test(`studio ${id}: 4 variants, complete schema, offline SVGs and scoped CSS`,async()=>{
    const {family}=await load(id);
    assert.ok(family,`${id}: missing named family export`);
    assert.equal(family.id,id);assert.ok(family.name?.trim());
    assert.ok(Array.isArray(family.variants));assert.equal(family.variants.length,4);
    const backs=[];const sets=[];
    for(const [i,v] of family.variants.entries()){
      const lbl=`${id}-${i+1}`;assert.equal(v.id,lbl);
      for(const field of fieldList)assert.ok(typeof v[field]==='string'&&v[field].trim(),`${lbl}: missing ${field}`);
      assert.ok(Array.isArray(v.palette)&&v.palette.length===5,`${lbl}: expected five palette entries`);
      for(const value of v.palette)assert.match(value,/^#(?:[\da-f]{3}|[\da-f]{6})$/i,`${lbl}: palette hex color`);
      assert.equal(typeof v.renderBack,'function');assert.equal(typeof v.renderFront,'function');
      const back=v.renderBack();verifySVG(back,`${lbl} back`);backs.push(geometry(back));
      const fronts=cards.map(c=>{const svg=v.renderFront(c);verifySVG(svg,`${lbl} ${c.name}`);return geometry(svg)});
      assert.equal(new Set(fronts).size,3,`${lbl}: fronts indistinct beyond text`);
      assert.ok(!fronts.includes(geometry(back)),`${lbl}: face duplicates back`);
      sets.push(fronts.join('\x1e'));
      verifyCSS(v.css,lbl);
    }
    assert.equal(new Set(backs).size,4,`${id}: variants reuse identical back geometry`);
    assert.equal(new Set(sets).size,4,`${id}: variants reuse identical face geometry`);
  });
}

test('studio: all 16 ids globally unique, at least 16 distinct card back SVGs',async()=>{
  const variants=(await Promise.all(groups.map(async([id])=>(await load(id)).family.variants))).flat();
  assert.equal(variants.length,16);
  assert.equal(new Set(variants.map(v=>v.id)).size,16);
  assert.equal(new Set(variants.map(v=>geometry(v.renderBack()))).size,16);
});

function parseCSV(content){
  const out=[];let row=[],field='',quoted=false;
  content=content.replace(/^\uFEFF/,'');
  for(let i=0;i<content.length;i++){
    const c=content[i];
    if(c==='"'){if(quoted&&content[i+1]==='"'){field+='"';i++;}else if(quoted||field==='')quoted=!quoted;else field+='"';}
    else if(c===','&&!quoted){row.push(field);field='';}
    else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&content[i+1]==='\n')i++;row.push(field);if(row.some(x=>x.trim()))out.push(row);row=[];field='';}
    else field+=c;
  }
  assert.ok(!quoted,'unterminated CSV quote');row.push(field);if(row.some(x=>x.trim()))out.push(row);
  assert.ok(out.length>1,'CSV contains no reference records');
  assert.ok(out.slice(1).every(r=>r.length===out[0].length),'CSV column counts differ');
  return {headers:out[0].map(x=>x.trim().toLowerCase()),rows:out.slice(1)};
}
function canonicalURL(raw){
  try{const x=new URL(raw.trim());if(!['http:','https:'].includes(x.protocol))return '';
    x.hash='';for(const k of [...x.searchParams.keys()])if(/^utm_|^fbclid$|^gclid$|^spm(_id_from)?$/i.test(k))x.searchParams.delete(k);x.searchParams.sort();
    return `${x.hostname.toLowerCase().replace(/^www\./,'')}${x.pathname.replace(/\/+$/,'')}${x.search}`;
  }catch{return '';}
}
const col=(headers,pattern)=>headers.findIndex(h=>pattern.test(h));
const norm=s=>(s||'').normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ');
async function evidenceReport(style){
  const dir=path.join(root,'docs','design-skills',style);
  const file=(await readdir(dir)).find(f=>/^references?\.csv$/i.test(f));
  assert.ok(file,`${style}: reference.csv missing`);
  const {headers,rows}=parseCSV(await readFile(path.join(dir,file),'utf-8'));
  const title=col(headers,/^(title|work(?:_title)?|name|reference(?:_title)?|作品|作品名|标题|名称)$/i);
  const object=col(headers,/^(?:image_url|image_link|image|artwork_url|object_url|asset_url|full_image_url|图像链接|图片链接)$/i);
  const page=col(headers,/^(?:url|source(?:_url|_page)?|link|reference_url|evidence_url|work_url|page_url|链接|来源(?:链接)?|证据链接)$/i);
  const source=object>=0?object:page;
  const creator=col(headers,/^(?:author|creator|artist|maker|institution|creator_or_publisher|作者|创作者|机构)$/i);
  const id=col(headers,/^(?:id|reference_id|ref_id|object_id|accession(?:_number)?|作品编号|编号)$/i);
  const note=col(headers,/^(?:note[s]?|observations?|observation_tags|visual_observation[s]?|observed_details|visual_details|reason|takeaway|design_insight|analysis|观察(?:备注)?|设计观察|分析)$/i);
  const explicitStatus=col(headers,/^(?:evidence_status|verification_status|review|核验状态|证据状态)$/i);
  const status=explicitStatus>=0?explicitStatus:col(headers,/^(?:status|verified)$/i);
  const hash=col(headers,/^(?:sha256|sha_256|image_sha256|checksum|hash)$/i);
  assert.ok(title>=0,`${style}: title column missing: ${headers}`);
  assert.ok(source>=0,`${style}: source URL column missing: ${headers}`);
  const keys=new Set(),titleKeys=new Set(),ids=new Set(),pages=new Set(),hashes=new Set();let duplicate=0,withURL=0,withNote=0,explicitUnverified=0;let missingTitles=0,duplicateIDs=0,duplicateHash=0,withHash=0,reportedVisual=0;const statusCount={};
  for(const row of rows){
    const url=canonicalURL(row[source]||'');const pageURL=page>=0?canonicalURL(row[page]||''):'';if(pageURL)pages.add(pageURL);
    const work=norm(row[title]);const maker=creator>=0?norm(row[creator]):'';
    const fingerprint=hash>=0?norm(row[hash]):'';if(fingerprint){if(hashes.has(fingerprint))duplicateHash++;hashes.add(fingerprint);withHash++;}
    if(!work)missingTitles++;if(note>=0&&row[note]?.trim())withNote++;
    const refId=id>=0?norm(row[id]):'';if(refId){if(ids.has(refId))duplicateIDs++;ids.add(refId)}
    if(status>=0){const state=row[status]?.trim()||'(blank)';statusCount[state]=(statusCount[state]||0)+1;
      if(/unverified|pending|not seen|not visually|metadata.only|无法|待核验|待验证|未核|未查看|未访问|未观察|仅元数据/i.test(state))explicitUnverified++;
      else if(/visually inspected|visual(?:ly)? review|observed.thumbnail|contact.sheet|接触表|人工|缩略图复核|观察复核|已看|已目视/i.test(state))reportedVisual++;
    }
    if(!url)continue;withURL++;
    const workKey=work&&maker?`${work}|${maker}`:'';
    if(keys.has(url)||(workKey&&titleKeys.has(workKey)))duplicate++;
    else if(work)keys.add(url);
    if(workKey)titleKeys.add(workKey);
  }
  return {rows:rows.length,withURL,distinctSourcePages:pages.size,withNote,duplicate,duplicateIDs,duplicateHash,withHash,missingTitles,unique:keys.size,explicitUnverified,reportedVisual,statusCount,statusColumn:status>=0,noteColumn:note>=0,keys,hashes};
}
for(const [,style] of groups){
  test(`studio references ${style}: inspect evidence rows, detect duplicates, verify target of 100`,async t=>{
    const e=await evidenceReport(style);const {keys,hashes,...details}=e;t.diagnostic(JSON.stringify(details));
    assert.equal(e.missingTitles,0,`${style}: empty title records`);
    assert.equal(e.duplicateIDs,0,`${style}: duplicate reference IDs`);
    assert.equal(e.duplicateHash,0,`${style}: duplicate reference image hashes`);
    assert.equal(e.duplicate,0,`${style}: duplicated source URL or title+creator`);
    assert.ok(e.unique>=100,`${style}: only ${e.unique}/100 unique titled URL rows; source inspection still requires human review`);
    if(e.explicitUnverified)t.diagnostic(`${e.explicitUnverified} rows explicitly unverified; not evidence of visual inspection.`);
    if(!e.noteColumn||!e.statusColumn)t.diagnostic('No recognized observation/status column; manual evidence review mandatory.');
  });
}
test('studio references: report cross-family duplicate sources (not proof of visual verification)',async t=>{
  const seen=new Set(),fingerprints=new Set();let total=0,dup=0,hashDup=0,hashTotal=0;
  for(const [,style] of groups){const report=await evidenceReport(style);for(const x of report.keys){total++;if(seen.has(x)){dup++;t.diagnostic(`${style}: duplicates an earlier family source ${x}`)}seen.add(x);}
    for(const x of report.hashes){hashTotal++;if(fingerprints.has(x))hashDup++;fingerprints.add(x);}}
  t.diagnostic(`Recorded source URLs: ${total}; cross-family duplicates: ${dup}; global distinct URL keys: ${seen.size}; provided image hashes: ${hashTotal}; duplicate hashes across families: ${hashDup}; global distinct hashes: ${fingerprints.size}. Actual visual evidence and permissions require manual verification.`);
});
