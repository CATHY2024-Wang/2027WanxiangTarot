import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const { chart,toInstant,parseDate }=require('../server/chart.cjs');

test('verified astronomical date and China local pillars for known example',()=>{
  // 2000-01-15 Beijing midday: Capricorn; before 立春, 己卯 year.
  const r=chart({birthDate:'2000-01-15',birthTime:'12:00',birthCity:'北京',consent:true});
  assert.equal(r.sunSign,'摩羯座');
  assert.equal(r.bazi.year,'己卯');
  assert.ok(r.bazi.month && r.bazi.day && r.bazi.hour);
  assert.equal(r.timezone,'Asia/Shanghai');
});
test('unknown time never fabricates hour pillar or definitive sign on day boundary',()=>{
  const r=chart({birthDate:'2000-01-15',birthTime:'12:00',timeUnknown:true,birthCity:'北京',consent:true});
  assert.equal(r.sunSign,'摩羯座');
  assert.equal(r.bazi.hour,null);
  assert.ok(r.missing.includes('准确出生时间'));
  const cusp=chart({birthDate:'2000-03-20',birthCity:'北京',timeUnknown:true,consent:true});
  assert.equal(cusp.sunSign,null);
  assert.equal(cusp.bazi.hour,null);
});
test('daylight-saving gaps and repeated local times are distinguished',()=>{
  assert.equal(toInstant(2024,3,10,2,30,'America/New_York').length,0);
  assert.equal(toInstant(2024,11,3,1,30,'America/New_York').length,2);
  const gap=chart({birthDate:'2024-03-10',birthTime:'02:30',birthCity:'纽约',consent:true});
  assert.equal(gap.sunSign,null);
  assert.ok(Object.values(gap.bazi).every(v=>v===null));
});
test('invalid dates, unsupported zones, and consent fail closed',()=>{
  assert.equal(parseDate('2023-02-29'),null);
  const invalid=chart({birthDate:'2023-02-29',consent:true});
  assert.equal(invalid.available,false);
  const noConsent=chart({birthDate:'2000-01-15',birthTime:'12:00',birthCity:'北京'});
  assert.equal(noConsent.available,false);
  const foreign=chart({birthDate:'2000-01-15',birthTime:'12:00',birthCity:'纽约',consent:true});
  assert.equal(foreign.sunSign,'摩羯座');
  assert.ok(Object.values(foreign.bazi).every(v=>v===null));
});
