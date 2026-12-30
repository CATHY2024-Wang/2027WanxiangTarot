const test=require('node:test');
const assert=require('node:assert/strict');
const {cards,retrieve,spreads}=require('../knowledge.cjs');
const {chart}=require('../chart.cjs');
const {topicFor,risk}=require('../reading.cjs');

test('78 unique complete original cards, all orientations and context combinations',()=>{
 assert.equal(cards.length,78);
 assert.equal(new Set(cards.map(c=>c.id)).size,78);
 assert.equal(cards.filter(c=>c.suit==='major').length,22);
 for(const c of cards)for(const direction of ['upright','reversed'])for(const topic of ['relationship','time','choice','self']){
  const a=retrieve(c.id,direction,topic);
  assert(a.keywords.length>=2);assert(a.guidance.length>10);assert(a.source);assert(a.version);
 }
 assert.deepEqual(spreads.map(s=>s.slots.length),[1,3,3,3,3,5]);
});
test('lunar-javascript published reference and 2024 Li Chun boundary, China UTC+8',()=>{
 const b=(birthDate,birthTime)=>chart({consent:true,birthDate,birthTime,birthCity:'北京'});
 const {Solar}=require('../vendor/lunar.cjs');
 const lunar=Solar.fromYmdHms(1986,5,29,0,0,0).getLunar().getEightChar();
 assert.deepEqual([lunar.getYear(),lunar.getMonth(),lunar.getDay()],[ '丙寅','癸巳','癸酉']);
 assert.deepEqual(b('1986-05-29','00:00').bazi,{year:null,month:null,day:null,hour:null}); // Mainland DST: suppress exact chart
});
test('2000-01-01 pillars, uncertainty, Sun boundary and DST gap',()=>{
 const b=(birthDate,birthTime,birthCity='北京')=>chart({consent:true,birthDate,birthTime,birthCity});
 let result=b('2000-01-01','12:00');
 assert.equal(result.sunSign,'摩羯座');
 assert.deepEqual(result.bazi,{year:'己卯',month:'丙子',day:'戊午',hour:'戊午'});
 assert.equal(b('2024-02-04','15:00').bazi.year,'癸卯');
 assert.equal(b('2024-02-04','17:00').bazi.year,'甲辰');
 assert.equal(b('2024-02-04',undefined).bazi.year,null);
 assert.equal(b('2024-02-04',undefined).bazi.hour,null);
 assert.equal(b('2024-03-20','10:00').sunSign,'双鱼座');
 assert.equal(b('2024-03-20','12:00').sunSign,'白羊座');
 assert.equal(b('2024-03-20',undefined).sunSign,null);
 assert.equal(b('2024-03-10','02:30','纽约').sunSign,null);
 assert.equal(b('2024-03-20',undefined,'未知').sunSign,null);
 assert.equal(chart({birthDate:'2000-01-01'}).available,false);
});
test('topic and risk routing',()=>{
 assert.equal(topicFor('前任复合'), 'relationship');
 assert.equal(topicFor('未来工作'), 'time');
 assert.equal(topicFor('选择 A 还是 B'), 'choice');
 assert(risk('我的猫失踪了'));
 assert(risk('自杀'));
 assert(risk('买股票'));
 assert.equal(risk('最近的工作方向'),null);
});
