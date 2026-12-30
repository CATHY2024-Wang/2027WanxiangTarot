import test from 'node:test';
import assert from 'node:assert/strict';
import { Flow, TOPICS, SPREADS } from '../public/flow.js';

function createFake() {
  const calls=[];
  let failConfirm=false, failRead=false, n=0, drawLocked;
  const api=async (path,data,method='POST')=>{
    calls.push({path,data,method});
    if(path==='session') return {sessionId:'S'+(++n)};
    if(path==='intent') return {question:data.question,topic:'relationship',spread:SPREADS[2],reply:'了解了'};
    if(path==='shuffle') return {deckId:'D'+n,positions:Array.from({length:78},(_,i)=>i),slots:SPREADS.find(s=>s.id===data.spreadId).slots};
    if(path==='confirm'){
      if(!drawLocked) drawLocked={drawId:'LOCKED',cards:[0,1,2].map((i)=>({id:i,name:'牌'+i,orientation:'upright',slot:SPREADS[2].slots[i]}))};
      if(failConfirm){failConfirm=false; throw Error('Network failed after lock')}
      return drawLocked;
    }
    if(path==='reading'){
      if(failRead){failRead=false;throw Error('Temporary reading failure')}
      return {engine:'demo',cardReadings:drawLocked.cards,overall:'解读'};
    }
    if(path==='followup') return {reply:'请保持原牌阵'};
    if(path.startsWith('session?')&&method==='DELETE')return {};
    throw new Error('Unknown fake '+path);
  };
  return {api,calls,failConfirm:()=>failConfirm=true,failRead:()=>failRead=true};
}
test('state machine guest path, no privacy before consent, lost confirm and reading response recovery',async()=>{
  const f=createFake();
  const s=new Flow(f.api);
  await s.start('A');assert.equal(s.state.stage,'topic');
  assert.equal(TOPICS.length,4);
  assert.equal(s.setProfile({nickname:'不得提交',consent:false}),null);
  await s.intent('这段关系如何考虑？');
  assert.equal(s.state.stage,'spread');
  assert.ok(!('profile' in f.calls.find(c=>c.path==='intent').data));
  await assert.rejects(s.shuffle('five'),/支持/);
  await s.shuffle('relationship');
  assert.equal(s.state.positions.length,78);
  assert.equal(s.state.stage,'selecting');
  s.toggle(2);s.toggle(3);s.toggle(4);s.toggle(5);
  assert.deepEqual(s.state.selected,[2,3,4]);
  s.toggle(2);s.toggle(9);assert.deepEqual(s.state.selected,[3,4,9]);
  f.failConfirm();
  await assert.rejects(s.confirm(),/Network failed/);
  assert.equal(s.state.stage,'selecting');assert.equal(s.state.drawId,null);
  assert.equal(s.state.busy,false);
  const confirmed=await s.confirm();
  assert.equal(s.state.stage,'revealing');
  assert.equal(confirmed.drawId,'LOCKED');
  await assert.rejects(s.shuffle(),/确认/);
  await assert.rejects(s.intent('再次提问'),/确认/);
  await assert.rejects(s.read(),/翻开/);
  assert.equal(s.revealNext(),1);assert.equal(s.revealNext(),2);assert.equal(s.revealNext(),3);assert.equal(s.revealNext(),3);
  assert.equal(s.state.stage,'interpreting');
  f.failRead();
  await assert.rejects(s.read(),/Temporary/);
  assert.equal(s.state.drawId,'LOCKED');
  await s.read();
  assert.equal(s.state.stage,'result');
  const cards=s.state.cards;
  await s.upgrade({birthDate:'2000-01-15',consent:true});
  assert.equal(s.state.mode,'B');
  assert.equal(s.state.cards,cards);
  assert.equal(f.calls.filter(c=>c.path==='shuffle').length,1);
  assert.equal(f.calls.filter(c=>c.path==='reading').at(-1).data.drawId,'LOCKED');
  await s.followup('可以再解释一下吗？');
  assert.equal(s.state.dialog.at(-1).role,'assistant');
  await s.reset();
  assert.equal(s.state.stage,'home');
  assert.equal(s.state.profile,null);
  assert.equal(s.state.drawId,null);
  assert.equal(f.calls.at(-1).method,'DELETE');
});
test('B optional profile and random selection route',async()=>{
  const f=createFake();
  const s=new Flow(f.api);
  await s.start('B');
  assert.equal(s.state.stage,'profile');
  const profile=s.setProfile({consent:true,birthDate:'2000-01-01',birthTime:'',extra:'do not expose'});
  assert.equal(profile.birthDate,'2000-01-01');
  assert.ok(!('extra' in profile));
  await s.intent('感情问题');
  await s.shuffle('relationship');
  s.chooseRandom();
  assert.equal(s.state.randomChosen,true);
  await s.confirm();
  assert.equal(f.calls.filter(c=>c.path==='confirm').at(-1).data.random,true);
});
test('B clarification flow is bounded and telemetry omits private input',async()=>{
  let intentCount=0;
  const f=createFake();
  const flow=new Flow(async(path,data,method)=>{
    if(path==='intent'){
      intentCount++;
      const res=await f.api(path,data,method);
      return {...res,needsClarification:!data.skipClarification,reply:'还想了解什么？'};
    }
    return f.api(path,data,method);
  });
  await flow.start('B');
  flow.setProfile({consent:true,birthDate:'2000-02-02',birthTime:'14:00',timeUnknown:true,nickname:'私密昵称'});
  const privateText='勿把这份私人问题写入埋点';
  await flow.intent(privateText);
  assert.equal(flow.state.needsClarification,true);
  assert.equal(flow.state.stage,'intent');
  await assert.rejects(flow.shuffle(),/咨询意图/);
  await flow.clarify('第一轮补充');
  assert.equal(flow.state.needsClarification,true);
  await flow.clarify('第二轮补充');
  assert.equal(flow.state.needsClarification,false);
  assert.equal(flow.state.stage,'spread');
  assert.equal(intentCount,3);
  const calls=f.calls.filter(c=>c.path==='intent');
  assert.equal(calls[0].data.profile.birthTime,null);
  assert.equal(calls.at(-1).data.skipClarification,true);
  const events=JSON.stringify(flow.getAnalytics());
  for(const privateValue of [privateText,'2000-02-02','私密昵称','第一轮补充','第二轮补充','sessionId','birthDate','cardId']){
    assert.ok(!events.includes(privateValue),'private event field '+privateValue);
  }
});
