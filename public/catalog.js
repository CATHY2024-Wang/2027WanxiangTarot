/** Private, device-local illustrated card index. No browsing, collection or rarity
 * state is sent to the draw/reading service or included in its random algorithm. */
export const CATALOG_KEY = 'wanxiang.card-catalog.v1';
export const CARD_GROUPS = [
  {id:'major',label:'大阿卡那',index:'I',total:22},
  {id:'wands',label:'权杖',index:'II',total:14},
  {id:'cups',label:'圣杯',index:'III',total:14},
  {id:'swords',label:'宝剑',index:'IV',total:14},
  {id:'pentacles',label:'星币',index:'V',total:14},
];
const VALID = /^(?:MAJOR_(?:0[0-9]|1[0-9]|2[01])|(?:WANDS|CUPS|SWORDS|PENTACLES)_(?:ACE|0[2-9]|10|PAGE|KNIGHT|QUEEN|KING))$/;
export const isCardId = id => typeof id === 'string' && VALID.test(id);
/** Print-edition labels, NOT draw weights, monetary values, or unlock conditions. */
export function printClass(id) {
  if(!isCardId(id)) return 'N';
  if(/^MAJOR_(?:17|18|19|21)$/.test(id)) return 'UR';
  if(id.startsWith('MAJOR_')) return 'SSR';
  if(/_(?:PAGE|KNIGHT|QUEEN|KING)$/.test(id)) return 'SR';
  if(id.endsWith('_ACE')) return 'R';
  return 'N';
}
export function readCollection(storage) {
  try{
    const data = JSON.parse(storage.getItem(CATALOG_KEY)||'[]');
    return new Set(Array.isArray(data)?data.filter(isCardId):[]);
  }catch{return new Set();}
}
export function storeCollection(storage, ids) {
  try{storage.setItem(CATALOG_KEY,JSON.stringify([...new Set(ids)].filter(isCardId).sort()));return true;}catch{return false;}
}
export function rememberCard(storage, id, collection) {
  if(!isCardId(id))return false;
  const added=!collection.has(id);
  if(added){collection.add(id);storeCollection(storage,collection);}
  return added;
}
export function forgetCollection(storage, collection) {
  collection.clear();
  try{storage.removeItem(CATALOG_KEY);return true;}catch{return false;}
}
