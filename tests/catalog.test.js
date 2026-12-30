import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {CATALOG_KEY,CARD_GROUPS,isCardId,printClass,readCollection,rememberCard,forgetCollection} from '../public/catalog.js';
const require=createRequire(import.meta.url);
const {cards}=require('../server/knowledge.cjs');
function storage(initial={}) { const saved=new Map(Object.entries(initial));return {getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v),removeItem:k=>saved.delete(k)}; }
test('all 78 public card IDs are valid, edition labels non-unique and independent of draw',()=>{
  assert.equal(cards.length,78);
  assert.ok(cards.every(c=>isCardId(c.id)));
  assert.equal(CARD_GROUPS.reduce((a,g)=>a+g.total,0),78);
  assert.deepEqual(new Set(cards.map(c=>printClass(c.id))),new Set(['N','R','SR','SSR','UR']));
  for(const card of cards){
    assert.equal(printClass(card.id),printClass(card.id));
    assert.equal(isCardId(card.id+';private question'),false);
  }
});
test('local catalog stores only unique canonical IDs, rejects other data, clears separately',()=>{
  const s=storage({[CATALOG_KEY]:JSON.stringify(['MAJOR_00','MAJOR_00','secret natal profile','bogus'])});
  const set=readCollection(s);
  assert.deepEqual([...set],['MAJOR_00']);
  assert.equal(rememberCard(s,'CUPS_ACE',set),true);
  assert.equal(rememberCard(s,'CUPS_ACE',set),false);
  assert.equal(rememberCard(s,'question content',set),false);
  assert.deepEqual(JSON.parse(s.getItem(CATALOG_KEY)),['CUPS_ACE','MAJOR_00']);
  assert.equal(forgetCollection(s,set),true);
  assert.equal(s.getItem(CATALOG_KEY),undefined);
  assert.equal(set.size,0);
});
test('denied or corrupt storage never breaks the app or loses the in-memory experience',()=>{
  const s={getItem(){throw Error('denied')},setItem(){throw Error('denied')},removeItem(){throw Error('denied')}};
  const collection=readCollection(s);
  assert.equal(rememberCard(s,'CUPS_10',collection),true);
  assert.equal(collection.size,1);
  assert.equal(forgetCollection(s,collection),false);
  assert.equal(collection.size,0);
  assert.deepEqual([...readCollection(storage({[CATALOG_KEY]:'not json'}))],[]);
});
