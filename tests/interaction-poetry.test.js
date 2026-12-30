import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const poetic=require('../data/poetic-readings.json');
const {retrieve,cards}=require('../server/knowledge.cjs');
const {generate}=require('../server/reading.cjs');
test('all 78 cards and both orientations have distinct three-part original readings',async()=>{
 assert.equal(Object.keys(poetic).length,78);
 for(const field of ['image','projection','action']){
  const values=Object.values(poetic).flatMap(row=>Object.values(row).map(x=>x[field]));
  assert.equal(values.length,156);
  assert.equal(new Set(values).size,156);
  assert.ok(values.every(x=>typeof x==='string'&&x.length>=10&&x.length<=150));
 }
 const old=Object.fromEntries(['TAROT_API_KEY','OPENAI_API_KEY'].map(k=>[k,process.env[k]]));
 try{
  delete process.env.TAROT_API_KEY;delete process.env.OPENAI_API_KEY;
  for(const base of cards)for(const orientation of ['upright','reversed']){
   const c=retrieve(base.id,orientation,'self');
   const draw={cards:[{id:c.id,name:c.name,suit:c.suit,orientation,slot:'当前感受',keywords:c.keywords}]};
   const r=await generate({draw,topic:'self',question:'我最近有点累'},'B');
   assert.equal(r.engine,'rules');
   for(const field of ['image','projection','action'])assert.equal(r.cardReadings[0][field],poetic[c.id][orientation][field]);
  }
 }finally{for(const [k,v] of Object.entries(old)){if(v===undefined)delete process.env[k];else process.env[k]=v;}}
});
