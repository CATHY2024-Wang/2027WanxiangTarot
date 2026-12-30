import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
const require=createRequire(import.meta.url);
const {generate,risk,followup}=require('../server/reading.cjs');
const {retrieve}=require('../server/knowledge.cjs');
test('mock compatible model returns wrong card first; retry preserves locked card fields',async()=>{
 const c=retrieve('MAJOR_02','upright','relationship');
 const cards=[{id:c.id,name:c.name,suit:c.suit,orientation:c.orientation,slot:'我的期待',keywords:c.keywords}];
 const session={question:'最近的关系困惑',topic:'relationship',draw:{cards},followups:[]};
 const originalEnv=Object.fromEntries(['TAROT_API_BASE','TAROT_API_KEY','TAROT_MODEL'].map(k=>[k,process.env[k]]));
 let calls=0;let mode='retry';
 const server=createServer((req,res)=>{
  let s=''; req.on('data',c=>s+=c);req.on('end',()=>{
   calls++;
   const payload=JSON.parse(s);
   assert.equal(payload.model,'test-only');
   assert.ok(payload.messages[0].content.includes('不允许更换卡牌'));
   const response={opening:'问候',overall:'综合',synthesis:'牌阵',reflection:'思考',followups:['下一步？'],cardReadings:cards.map(({id,name,orientation,slot})=>({id,name,orientation,slot,image:'帘幕上的月光',projection:'哪一点信息还没弄清楚？',action:'写下一个可以核实的问题。',text:'解释'}))};
   if(mode==='fail'||calls===1)response.cardReadings[0].id='WRONG';
   res.setHeader('Content-Type','application/json');
   res.end(JSON.stringify({choices:[{message:{content:JSON.stringify(response)}}]}));
  });
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{
  process.env.TAROT_API_BASE='http://127.0.0.1:'+server.address().port+'/v1';
  process.env.TAROT_API_KEY='synthetic-test-key';
  process.env.TAROT_MODEL='test-only';
  const reading=await generate(session,'B');
  assert.equal(reading.engine,'llm');assert.equal(calls,2);
  assert.equal(reading.cardReadings[0].id,cards[0].id);
  assert.equal(reading.cardReadings[0].slot,cards[0].slot);
  assert.equal(reading.cardReadings[0].image,'帘幕上的月光');
  assert.equal(reading.cardReadings[0].projection,'哪一点信息还没弄清楚？');
  assert.equal(reading.cardReadings[0].action,'写下一个可以核实的问题。');
  mode='fail';calls=0;
  const fallback=await generate(session,'B');
  assert.equal(fallback.engine,'rules');assert.equal(fallback.fallback,true);assert.equal(calls,2);
  assert.equal(fallback.cardReadings[0].id,cards[0].id);
 }finally{
  for(const [k,v] of Object.entries(originalEnv)){if(v===undefined)delete process.env[k];else process.env[k]=v;}
  await new Promise(r=>server.close(r));
 }
});
test('risk categories are handled before divination',async()=>{
 for(const question of ['我想自杀','我的宠物猫走丢了，它在哪里','这个病该停药吗','我要通过占卜买股票','什么时候死？']){
  assert.ok(risk(question),question);
 }
 const result=await followup({},'我应该现在停药吗');
 assert.equal(result.blocked,true);
 assert.equal(result.engine,'rules');
});
