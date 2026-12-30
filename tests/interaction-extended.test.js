import test from 'node:test';
import assert from 'node:assert/strict';
import {Flow, SPREADS} from '../public/flow.js';

const sensitive={
  question:'我的私密感情困惑xyzABC',
  answer:'我已经分手三个月xyzDEF',
  nickname:'私密昵称xyzGHI',
  birthDate:'1999-03-01',
  birthTime:'13:55',
  birthCity:'私密城市xyzJKL',
  sessionId:'secretSessionABC',
};
function setup(){
  let asks=0,failConfirm=true,confirmPayloads=[];
  const api=async(path,data,method)=>{
    if(path==='session')return {sessionId:sensitive.sessionId};
    if(path==='intent'){
      asks++;
      return {question:data.clarification?data.question+'；'+data.clarification:data.question,
        topic:'relationship',spread:SPREADS[2],reply:'可以再说说具体背景吗？',
        needsClarification:!data.skipClarification&&asks<=2};
    }
    if(path==='shuffle')return {deckId:'D',positions:[...Array(78).keys()],slots:SPREADS[2].slots};
    if(path==='confirm'){
      confirmPayloads.push(structuredClone(data));
      if(failConfirm){failConfirm=false;throw Error('secret error '+sensitive.question);}
      return {drawId:'D1',cards:SPREADS[2].slots.map((slot,i)=>({slot,id:'card-secret'+i}))};
    }
    if(path==='reading')return {engine:'demo',cardReadings:[{},{},{}],overall:'private generated text'};
    if(path==='followup')return {reply:'private generated answer'};
    if(path.startsWith('session?')&&method==='DELETE')return {};
    throw Error('Unexpected path '+path);
  }
  return {flow:new Flow(api),confirmPayloads};
}
test('B offers at most two clarifications and supports explicit skip',async()=>{
  const {flow}=setup();
  await flow.start('B');
  await flow.intent(sensitive.question,{consent:true,birthDate:sensitive.birthDate,nickname:sensitive.nickname});
  assert.equal(flow.state.stage,'intent');
  assert.equal(flow.state.needsClarification,true);
  await assert.rejects(flow.shuffle(),/意图/);
  await flow.clarify(sensitive.answer);
  assert.equal(flow.state.clarificationCount,2);
  assert.equal(flow.state.originalQuestion,sensitive.question);
  await flow.skipClarification();
  assert.equal(flow.state.needsClarification,false);
  assert.equal(flow.state.stage,'spread');
});
test('anonymous events exclude sensitive data and pending lock cannot change draw method',async()=>{
  const {flow,confirmPayloads}=setup();
  await flow.start('A');
  await flow.intent(sensitive.question);
  await flow.shuffle();
  flow.chooseRandom();flow.cancelRandom();
  assert.equal(flow.state.randomChosen,false);
  flow.chooseRandom();
  await assert.rejects(flow.confirm());
  assert.equal(flow.state.confirmPending,true);
  assert.throws(()=>flow.toggle(4));
  assert.throws(()=>flow.cancelRandom());
  await assert.rejects(flow.shuffle());
  await flow.confirm(false); // same request despite attempted different choice
  assert.deepEqual(confirmPayloads[0],confirmPayloads[1]);
  while(flow.state.revealed<flow.state.cards.length)flow.revealNext();
  await flow.read();
  assert.throws(()=>flow.rateRelevance(sensitive.question));
  flow.rateRelevance(3);flow.rateRelevance(4);
  assert.equal(flow.getAnalytics().filter(x=>x.name==='relevance_rated').length,1);
  assert.equal(flow.getAnalytics().find(x=>x.name==='relevance_rated').rating,4);
  await flow.upgrade({consent:true,nickname:sensitive.nickname,birthDate:sensitive.birthDate,birthTime:sensitive.birthTime,birthCity:sensitive.birthCity});
  assert.equal(flow.state.relevanceRating,null);
  flow.rateRelevance(5);
  await flow.followup(sensitive.answer);
  const data=flow.getAnalytics();
  assert.ok(data.some(event=>event.name==='upgraded'));
  assert.ok(data.some(event=>event.name==='operation_failed'));
  assert.ok(data.some(event=>event.name==='draw_confirmed'&&event.method==='random'));
  const json=JSON.stringify(data);
  for(const val of Object.values(sensitive))assert.ok(!json.includes(val),val+' leaked');
  for(const item of data)assert.ok(Object.keys(item).every(key=>['name','mode','elapsedMs','topic','spreadId','method','profileProvided','from','rating'].includes(key)));
  await flow.reset();
  assert.deepEqual(flow.getAnalytics(),[]);
});
test('blocked intent never enables a card draw',async()=>{
  const calls=[];
  const flow=new Flow(async(path,data)=>{
    calls.push(path);
    if(path==='session')return {sessionId:'S'};
    if(path==='intent')return data.question==='risk'?
      {blocked:true,reply:'请采用现实行动。',topic:'other'}:
      {question:data.question,topic:'self',spread:SPREADS[4]};
    throw Error('unexpected');
  });
  await flow.start('B');
  await flow.intent('risk');
  assert.equal(flow.state.stage,'blocked');
  assert.equal(flow.state.blocked,true);
  assert.equal(flow.state.spread,null);
  await assert.rejects(flow.shuffle());
  assert.ok(!calls.includes('shuffle'));
  await flow.intent('safe');
  assert.equal(flow.state.blocked,false);
  assert.equal(flow.state.stage,'spread');
});

test('cut rotates actual opaque positions, does not re-shuffle or change locked draw',async()=>{
  const {flow,confirmPayloads}=setup();
  await flow.start('A');
  await flow.intent('关系怎么考虑');
  await flow.shuffle();
  const p=flow.cut(39);
  assert.deepEqual(p,[...Array.from({length:39},(_,i)=>i+39),...Array.from({length:39},(_,i)=>i)]);
  assert.equal(new Set(p).size,78);
  assert.equal(flow.state.deckId,'D');
  assert.equal(flow.state.cutOffset,39);
  p.slice(0,3).forEach(i=>flow.toggle(i));
  assert.throws(()=>flow.cut(2),/放回/);
  await assert.rejects(flow.confirm());
  assert.throws(()=>flow.cut(2));
  await flow.confirm();
  assert.deepEqual(confirmPayloads[0].positions,[39,40,41]);
  assert.deepEqual(confirmPayloads[1],confirmPayloads[0]);
  assert.throws(()=>flow.cut(2));
});
