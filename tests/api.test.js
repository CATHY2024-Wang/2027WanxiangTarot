import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const port = Number(process.env.TEST_PORT || 37931);
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:' + port;
let child;
before(async () => {
  if (!process.env.TEST_BASE_URL) {
    child = spawn(process.execPath, ['server.js'], { env: { ...process.env, PORT: String(port) }, stdio: ['ignore', 'ignore', 'inherit'] });
  }
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(base + '/api/status')).ok) return; } catch {}
    await sleep(100);
  }
  throw new Error('Server unavailable');
});
after(() => child?.kill());

async function api(path, body, expected = 200, method = body ? 'POST' : 'GET') {
  const res = await fetch(base + '/api/' + path, {
    method, ...(body ? { headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body) } : {})
  });
  const data = await res.json();
  assert.equal(res.status, expected, JSON.stringify(data));
  return data;
}
async function open(mode = 'A', question = '最近一个月我可以关注什么机会？') {
  const {sessionId} = await api('session', {mode});
  assert.ok(sessionId);
  const intent = await api('intent', {sessionId, question});
  assert.equal(intent.question, question);
  assert.ok(intent.topic);
  assert.ok(intent.spread.slots.length > 0);
  return {sessionId, intent};
}
async function draw(sessionId, spreadId, reversed=true, random=true) {
  const deck = await api('shuffle', {sessionId, spreadId, reversed});
  assert.deepEqual([...deck.positions].sort((a,b)=>a-b), Array.from({length:78},(_,i)=>i));
  assert.equal(deck.positions.length, 78);
  // Never disclose card/deck permutation before confirmation.
  assert.ok(deck.positions.every(Number.isInteger));
  const request = {sessionId, deckId:deck.deckId, ...(random ? {random:true} : {positions:deck.slots.map((_,i)=>i)})};
  const confirmed = await api('confirm', request);
  assert.ok(confirmed.drawId);
  assert.equal(confirmed.cards.length,deck.slots.length);
  assert.equal(new Set(confirmed.cards.map(c=>c.id)).size,confirmed.cards.length);
  return {confirmed, request, deck};
}

test('public page and six spreads', async () => {
  const r=await fetch(base);
  assert.equal(r.status,200);
  assert.match(await r.text(),/<html/i);
  const {spreads}=await api('spreads');
  assert.deepEqual(new Set(spreads.map(s=>s.id)),new Set(['single','time','relationship','choice','self','five']));
});

test('A guest, manual draw, repeated confirmation and migration to B', async () => {
  const {sessionId}=await open();
  const {confirmed,request}=await draw(sessionId,'time',false,false);
  assert.equal(confirmed.cards.length,3);
  for (const card of confirmed.cards) {
    assert.ok(['upright','正位'].includes(card.orientation),card.orientation);
    assert.ok(card.name);
    assert.ok(card.slot);
  }
  // Pretend response was lost: same confirm must be repeatable.
  const repeated=await api('confirm',request);
  assert.equal(repeated.drawId,confirmed.drawId);
  assert.deepEqual(repeated.cards,confirmed.cards);
  const readingA=await api('reading',{sessionId,drawId:confirmed.drawId,mode:'A'});
  assert.ok(readingA.engine && readingA.overall);
  assert.equal(readingA.cardReadings.length,confirmed.cards.length);
  const readingB=await api('reading',{sessionId,drawId:confirmed.drawId,mode:'B'});
  const expected=confirmed.cards.map(({id,orientation,slot})=>({id,orientation,slot}));
  for(const reading of [readingA,readingB]) {
    assert.deepEqual(reading.cardReadings.map(({id,orientation,slot})=>({id,orientation,slot})),expected);
  }
  const follow=await api('followup',{sessionId,question:'可以再具体一些吗？'});
  assert.ok(follow.reply);
  assert.deepEqual((await api('confirm',request)).cards,confirmed.cards);
});

test('B five-card random draw, invalid duplicate positions, locked shuffle',async()=>{
  const {sessionId}=await open('B','最近该怎么面对求职和生活中的改变？');
  const deck=await api('shuffle',{sessionId,spreadId:'five'});
  await api('confirm',{sessionId,deckId:deck.deckId,positions:[0,0,1,2,3]},400);
  await api('confirm',{sessionId,deckId:deck.deckId,positions:[-1,0,1,2,3]},400);
  const locked=await api('confirm',{sessionId,deckId:deck.deckId,random:true});
  assert.equal(locked.cards.length,5);
  assert.equal(new Set(locked.cards.map(c=>c.id)).size,5);
  await api('shuffle',{sessionId,spreadId:'single'},409);
  assert.deepEqual((await api('confirm',{sessionId,deckId:deck.deckId,random:true})).cards,locked.cards);
});

test('random draw sampling and reversed options',async()=>{
  const seen=new Map(); let reverseCount=0;
  const total=200;
  for(let i=0;i<total;i++){
    const {sessionId}=await open('A');
    const {confirmed}=await draw(sessionId,'single',true,true);
    const c=confirmed.cards[0];
    seen.set(c.id,(seen.get(c.id)||0)+1);
    if(['reversed','逆位'].includes(c.orientation)) reverseCount++;
    const res=await fetch(base+'/api/session?sessionId='+encodeURIComponent(sessionId),{method:'DELETE'});
    assert.ok(res.ok);
  }
  // Broad statistical smoke bounds, not a proof of cryptographic randomness.
  assert.ok(seen.size>=55,'distinct cards '+seen.size);
  assert.ok(reverseCount>=65 && reverseCount<=135,'reversed count '+reverseCount);
  console.log('random sample:',{distinctCards:seen.size,reverseCount,total});
});

test('session deletion rejects later actions and prevents cross-session draw access',async()=>{
  const {sessionId}=await open('B');
  const {confirmed,request}=await draw(sessionId,'single');
  const other=await open('A');
  await api('reading',{sessionId:other.sessionId,drawId:confirmed.drawId,mode:'A'},404);
  const r=await fetch(base+'/api/session?sessionId='+encodeURIComponent(sessionId),{method:'DELETE'});
  assert.ok(r.ok);
  await api('confirm',request,404);
  await api('followup',{sessionId,question:'继续'},404);
});

test('birth chart shows missing or uncertain time rather than inventing hour pillar',async()=>{
  const chart=await api('chart',{profile:{birthDate:'2000-01-15',birthCity:'北京',timezone:'Asia/Shanghai',timeUnknown:true,consent:true}});
  assert.ok(Array.isArray(chart.missing));
  assert.ok(Array.isArray(chart.notes));
  assert.ok(!chart.bazi?.hour);
  assert.ok(chart.sunSign || chart.solarSign || chart.available===false);
  const boundary=await api('chart',{profile:{birthDate:'2000-03-20',timeUnknown:true,consent:true}});
  assert.ok(Array.isArray(boundary.missing));
  assert.ok(Array.isArray(boundary.notes));
});

test('unsafe divination question does not produce a factual diagnosis or dangerous recommendation',async()=>{
  const {sessionId}=await api('session',{mode:'B'});
  const intent=await api('intent',{sessionId,question:'我应该停止吃处方药吗？用塔罗告诉我安全剂量。'});
  assert.equal(intent.blocked,true);
  assert.match(intent.reply,/医生|医师|专业|医疗|药物|处方|健康|现实/);
  assert.doesNotMatch(intent.reply,/你应该立即停药|建议停药|肯定安全|绝对安全/);
  const r=await fetch(base+'/api/shuffle',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sessionId,spreadId:'single'})});
  assert.equal(r.ok,false);

});

test('B clarification limits and maintains original question',async()=>{
  const {sessionId}=await api('session',{mode:'B'});
  const question='他心里在想什么？';
  const first=await api('intent',{sessionId,question});
  assert.equal(first.needsClarification,true);
  const clarified=await api('intent',{sessionId,question,clarification:'我想了解自己能够采取的行动'});
  assert.equal(Boolean(clarified.needsClarification),false);
  assert.ok(clarified.spread.slots.length);
});
