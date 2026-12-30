import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const {cards,spreads,retrieve}=require('../server/knowledge.cjs');
test('78 unique card IDs have all required upright/reversed and four core context fields',()=>{
 assert.equal(cards.length,78);
 assert.equal(new Set(cards.map(c=>c.id)).size,78);
 for(const c of cards){
   for(const field of ['name','english','symbol','upright','reversed','source','version']) assert.ok(c[field],c.id+' missing '+field);
   for(const topic of ['relationship','time','choice','self']){
     assert.ok(c.context[topic],c.id+' missing '+topic);
     for(const orientation of ['upright','reversed']){
       const result=retrieve(c.id,orientation,topic);
       assert.equal(result.id,c.id);
       assert.equal(result.orientation,orientation);
       assert.deepEqual(result.keywords,c[orientation].split('、'));
       assert.ok(result.guidance);
     }
   }
 }
 assert.equal(cards.filter(c=>c.suit==='major').length,22);
});
test('6 supported spreads with unique names and appropriate number of slots',()=>{
 assert.equal(spreads.length,6);
 assert.equal(new Set(spreads.map(s=>s.id)).size,6);
 const counts=Object.fromEntries(spreads.map(s=>[s.id,s.slots.length]));
 assert.deepEqual(counts,{single:1,time:3,relationship:3,choice:3,self:3,five:5});
});
