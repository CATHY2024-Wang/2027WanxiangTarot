import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, randomInt, randomUUID } from 'node:crypto';
import knowledge from './server/knowledge.cjs';
import reading from './server/reading.cjs';
import chartModule from './server/chart.cjs';

const { cards, spreads, getSpread, retrieve }=knowledge;
const { topics, skills, configured, topicFor, risk, isMindReading, generate, followup }=reading;
const {chart, parseDate}=chartModule;
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'public');
const TTL=24*60*60*1000, MAX_SESSIONS=5000;
const sessions=new Map();
const err=(code,message)=>Object.assign(new Error(message),{code});
const str=(v,max=1000)=>typeof v==='string'?v.trim().slice(0,max):'';
const modeOf=v=>v==='B'||v==='b'||v==='deep'?'B':'A';
function publicSession(s){return {sessionId:s.id,mode:s.mode,phase:s.phase};}
function session(id){
 const s=sessions.get(str(id,128));
 if(!s||Date.now()-s.created>=TTL){if(s)sessions.delete(s.id);throw err(404,'会话已结束或不存在，请重新开始。');}
 return s;
}
function cleanProfile(input){
 if(input==null||input.consent!==true)return null;
 if(typeof input!=='object'||Array.isArray(input))throw err(400,'个人信息格式不正确。');
 const p={consent:true,timeUnknown:input.timeUnknown===true};
 for(const k of ['nickname','birthDate','birthTime','birthCity','currentCity','gender','timezone']){
   if(input[k]!==null&&input[k]!==undefined&&typeof input[k]!=='string')throw err(400,'个人信息字段格式不正确。');
   const value=str(input[k],120);if(value)p[k]=value;
 }
 if(p.birthDate&&!parseDate(p.birthDate))throw err(400,'请输入有效公历出生日期（1901–2100）。');
 if(p.birthDate&&p.birthDate>new Date().toISOString().slice(0,10))throw err(400,'出生日期不能在未来。');
 if(p.timeUnknown)delete p.birthTime;
 if(p.birthTime&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(p.birthTime))throw err(400,'出生时间格式应为 HH:MM。');
 return p;
}
function newSession(body){
 if(sessions.size>=MAX_SESSIONS)throw err(503,'服务繁忙，请稍后重试。');
 const s={id:randomBytes(24).toString('base64url'),mode:modeOf(body.mode),phase:'mode_selected',created:Date.now(),profile:null,question:null,clarification:'',topic:'self',spread:null,deck:null,draw:null,readings:new Map(),lastReading:null,followups:[],blocked:false,needsClarification:false};
 sessions.set(s.id,s);
 return publicSession(s);
}
function intent(body){
 const s=session(body.sessionId);
 if(s.draw)throw err(409,'牌阵已确认，修改问题需开启新会话。');
 if(body.mode)s.mode=modeOf(body.mode);
 if(Object.hasOwn(body,'profile'))s.profile=cleanProfile(body.profile);
 const q=str(body.question,1500),clarification=str(body.clarification,1500);
 if(!q)throw err(400,'请先输入想咨询的问题。');
 const full=q+(clarification?'；补充：'+clarification:'');
 const safety=risk(full);
 const topic=['relationship','time','choice','self'].includes(body.topic)?body.topic:topicFor(full);
 const unspecified=topic==='self'&&q.length<15&&!/自己|成长|感受|生活|内心|压力|需要|情绪|关注|提醒/.test(q);
 const needs=s.mode==='B'&&!clarification&&!body.skipClarification&&(unspecified||isMindReading(q));
 s.question=q;s.clarification=clarification;s.topic=topic;s.blocked=!!safety;s.needsClarification=needs&&!safety;s.deck=null;
 s.spread=getSpread(body.spreadId)||getSpread(s.mode==='A'&&body.cardCount===1?'single':topic);
 if(s.mode==='A'&&s.spread.id==='five')s.spread=getSpread(topic);
 s.phase=s.blocked?'blocked':s.needsClarification?'clarification':'intent_confirmed';
 const msg=safety|| (needs?(isMindReading(q)?'这段关系里，你更希望看到自己下一步能做什么，还是梳理已经发生的互动？塔罗不能读出他人的内心。':'你愿意再说说这件事发生在什么背景下，或最想弄清楚哪一点吗？也可以直接开始抽牌。'):`我理解你想了解「${q}」${clarification?'，也听到了你的补充情况':''}。我们可以用「${s.spread.name}」梳理${topics[topic].name}，看看有哪些可供反思的方向。`);
 return {...publicSession(s),question:q,topic,spread:s.spread,reply:msg,blocked:s.blocked,needsClarification:s.needsClarification};
}
function shuffled(input){
 const result=[...input];
 for(let i=result.length-1;i>0;i--){const j=randomInt(i+1);[result[i],result[j]]=[result[j],result[i]];}
 return result;
}
function shuffle(body){
 const s=session(body.sessionId);
 if(!s.question||!s.spread)throw err(409,'请先确认咨询问题和牌阵。');
 if(s.blocked)throw err(409,'此问题不适合抽牌，请先参考现实建议。');
 if(s.needsClarification)throw err(409,'请先完成或明确跳过澄清。');
 if(s.draw)throw err(409,'已经确认牌阵，不能换牌。');
 const spread=body.spreadId?getSpread(body.spreadId):s.spread;
 if(!spread||(s.mode==='A'&&spread.id==='five'))throw err(400,'当前模式不支持该牌阵。');
 const reversed=body.reversed!==false;
 const deck=shuffled(cards.map(c=>({id:c.id,orientation:reversed&&randomInt(2)?'reversed':'upright'})));
 s.spread=spread;s.deck={id:randomUUID(),cards:deck,reversed};
 s.phase='deck_shuffled';
 return {...publicSession(s),deckId:s.deck.id,positions:deck.map((_,i)=>i),slots:spread.slots,spread,reversed};
}
function confirm(body){
 const s=session(body.sessionId);
 if(s.blocked)throw err(409,'此问题不适合抽牌。');
 if(s.draw){
    if(body.deckId!==s.deck.id)throw err(409,'牌组已锁定，牌组编号不一致。');
    return {...publicSession(s),drawId:s.draw.id,cards:s.draw.cards};
 }
 if(!s.deck||body.deckId!==s.deck.id)throw err(409,'牌组失效，请重新洗牌。');
 const count=s.spread.slots.length;
 const positions=body.random===true?shuffled(s.deck.cards.map((_,i)=>i)).slice(0,count):body.positions;
 if(!Array.isArray(positions)||positions.length!==count||new Set(positions).size!==count||positions.some(p=>!Number.isInteger(p)||p<0||p>=78))throw err(400,`请选择 ${count} 张不同的牌。`);
 const selected=positions.map((index,i)=>{
   const {id,orientation}=s.deck.cards[index], k=retrieve(id,orientation,s.topic);
   return {id,name:k.name,english:k.english,suit:k.suit,rank:k.rank,orientation,slot:s.spread.slots[i],slotIndex:i,keywords:k.keywords,symbol:k.symbol};
 });
 s.draw={id:randomUUID(),cards:selected};s.phase='draw_confirmed';
 return {...publicSession(s),drawId:s.draw.id,cards:selected};
}
async function interpret(body){
 const s=session(body.sessionId);
 if(!s.draw||body.drawId!==s.draw.id)throw err(404,'未找到此会话中的已确认牌阵。');
 if(body.mode)s.mode=modeOf(body.mode);
 if(Object.hasOwn(body,'profile'))s.profile=cleanProfile(body.profile);
 const key=JSON.stringify([s.mode,s.profile]);
 if(!s.readings.has(key)){
   // Capture immutable per-request state; coalesce duplicate concurrent requests.
   const snapshot={...s,profile:s.profile?{...s.profile}:null};
   s.readings.set(key,generate(snapshot,s.mode).catch(e=>{s.readings.delete(key);throw e;}));
 }
 const result=await s.readings.get(key);
 s.phase='result';s.lastReading=result;
 return {...publicSession(s),drawId:s.draw.id,...result};
}
async function ask(body){
 const s=session(body.sessionId);
 const q=str(body.question,1500);
 if(!q)throw err(400,'请先输入追问。');
 if(!s.draw||!s.lastReading)throw err(409,'请先完成一次解读。');
 const result=await followup(s,q);
 s.followups.push({question:q,reply:result.reply});
 if(s.followups.length>10)s.followups.shift();
 s.phase='followup';
 return {...publicSession(s),drawId:s.draw.id,...result};
}
function cleanup(){for(const [id,s] of sessions)if(Date.now()-s.created>=TTL)sessions.delete(id);}
const timer=setInterval(cleanup,60000);timer.unref();
function json(res,status,data){
 res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});
 res.end(JSON.stringify(data));
}
async function readJson(req){
 if(!String(req.headers['content-type']||'').startsWith('application/json'))throw err(415,'请求应采用 JSON 格式。');
 const chunks=[];let size=0;
 for await(const chunk of req){size+=chunk.length;if(size>32768)throw err(413,'请求内容太长。');chunks.push(chunk);}
 try{const v=JSON.parse(Buffer.concat(chunks).toString('utf8')||'{}');if(!v||typeof v!=='object'||Array.isArray(v))throw new Error();return v;}catch{throw err(400,'JSON 格式不正确。');}
}
const aliases={'/api/session/start':'/api/session','/api/session/create':'/api/session','/api/intent/update':'/api/intent','/api/spread/shuffle':'/api/shuffle','/api/draw/confirm':'/api/confirm','/api/deck/shuffle':'/api/shuffle','/api/reading/generate':'/api/reading','/api/consultation/followup':'/api/followup'};
async function api(req,res,url){
 const route=aliases[url.pathname]||url.pathname;
 if(req.method==='GET'){
  if(route==='/api/status')return json(res,200,{engine:configured()?'llm':'rules',modelConfigured:configured(),chartCapabilities:{sun:true,bazi:'china-utc8'},knowledgeVersion:'knowledge-v1',skills:Object.values(skills),sessionTTLHours:24});
  if(route==='/api/spreads')return json(res,200,{spreads});
  if(route==='/api/cards')return json(res,200,{cards});
  throw err(404,'接口不存在。');
 }
 if(req.method==='DELETE'&&route==='/api/session'){
   const id=url.searchParams.get('sessionId');if(id)sessions.delete(id);return json(res,200,{deleted:true});
 }
 if(req.method!=='POST')throw err(405,'不支持的请求方法。');
 const body=await readJson(req);
 const map={'/api/session':newSession,'/api/intent':intent,'/api/shuffle':shuffle,'/api/confirm':confirm,'/api/reading':interpret,'/api/followup':ask,'/api/chart':b=>chart(cleanProfile(b.profile)),'/api/session/delete':b=>{sessions.delete(str(b.sessionId,128));return {deleted:true};}};
 if(!Object.hasOwn(map,route))throw err(404,'接口不存在。');
 return json(res,200,await map[route](body));
}
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.ico':'image/x-icon','.json':'application/json; charset=utf-8'};
async function staticFile(req,res,url){
 if(!['GET','HEAD'].includes(req.method))throw err(405,'不支持的请求方法。');
 let decoded;try{decoded=decodeURIComponent(url.pathname);}catch{throw err(400,'无效路径。');}
 const page=decoded==='/'?'/index.html':(decoded==='/studio'||decoded==='/studio/')?'/studio/index.html':decoded;
 const exposedSource=/^\/src\/(?:styles\/(?:themes\/(?:stardew|mucha|woodcut|riso|animation)\.css|ritual\.css)|components\/CardBacks\/(?:stardew|mucha|woodcut|riso|animation)\.js)$/.test(page);
 if(page.startsWith('/src/')&&!exposedSource)throw err(404,'页面不存在。');
 const allowedRoot=exposedSource?path.dirname(root):root;
 const file=path.resolve(allowedRoot,'.'+page);
 if(!file.startsWith(allowedRoot+path.sep))throw err(404,'页面不存在。');
 const ext=path.extname(file);
 if(!Object.hasOwn(mime,ext))throw err(404,'页面不存在。');
 let buf;try{buf=await readFile(file);}catch{throw err(404,'页面不存在。');}
 res.writeHead(200,{'Content-Type':mime[ext],'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cache-Control':'no-cache'});
 res.end(req.method==='HEAD'?undefined:buf);
}
export const server=http.createServer(async (req,res)=>{
 try{
   const url=new URL(req.url,'http://localhost');
   if(url.pathname.startsWith('/api/'))await api(req,res,url);
   else await staticFile(req,res,url);
 }catch(e){
   if(!res.headersSent)json(res,typeof e.code==='number'?e.code:500,{error:typeof e.code==='number'?e.message:'服务暂时出现问题，请稍后重试。'});
   else res.end();
 }
});
const listenPort=Number(process.env.PORT||3000);
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 server.listen(listenPort,process.env.HOST||'127.0.0.1',()=>console.log('万象塔罗 listening at port '+server.address().port+' ('+(configured()?'LLM configured':'Rules demo')+')'));
}
