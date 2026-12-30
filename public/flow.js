/**
 * UI state controller. The server owns session, shuffled deck, card identities,
 * orientations, and locked draws. This controller owns selection/reveal only.
 */
export const TOPICS = [
  {id:'relationship',label:'感情',description:'暧昧、分手、相处',questions:['这段感情，我还要继续吗？','未来的伴侣，会是什么样的人？','我们关系忽近忽远，我该怎么办？']},
  {id:'future',label:'近期变化',description:'工作、学习、生活的变化',questions:['接下来一个月，有什么值得我留意？','最近做什么比较有机会？','新的环境让我不安，怎样准备？']},
  {id:'choice',label:'难做的决定',description:'去留、两难、重新开始',questions:['面对这个选择，我该坚持还是换条路？','工作和生活的选择，我该看重什么？','我为什么迟迟拿不定主意？']},
  {id:'self',label:'自己',description:'疲惫、迷茫、想重新振作',questions:['我为什么总觉得自己不够好？','最近有点累，我最需要什么？','我想走出现在的状态，可以从哪里开始？']}
];

const spread = (id,name,slots,description,mode='A/B') => ({id,name,label:name,slots,description,mode});
export const SPREADS = [
  spread('single','单张指引',['此刻的主题 / 提醒'],'轻量快速，关注一个提醒。'),
  spread('time','时间三张牌',['过去的影响','当下状态','可能的方向'],'探索近期变化。'),
  spread('relationship','关系三张牌',['自己的期待','互动模式','可尝试的方向'],'理解关系中的期待与互动。'),
  spread('choice','选择三张牌',['选项 A 的考虑点','选项 B 的考虑点','判断标准'],'整理选项与判断标准。'),
  spread('self','自我三张牌',['当前感受','需要留意的部分','可采取的行动'],'探索自己此刻的感受。'),
  spread('five','五张综合牌阵',['现状','资源','挑战','可行行动','综合方向'],'观察更复杂的开放性问题。','B')
];

export function recommendSpread(topic,mode='A') {
  return SPREADS.find(s=>s.id===({relationship:'relationship',romance:'relationship',future:'time',time:'time',choice:'choice',self:'self'}[topic] || (mode==='B'?'five':'single')));
}
function initialState() {
  return {stage:'home',mode:'A',sessionId:null,question:'',profile:null,topic:null,
    spread:null,deckId:null,positions:[],selected:[],randomChosen:false,cutOffset:0,
    reversed:true,drawId:null,cards:[],revealed:0,reading:null,dialog:[],busy:false,error:'',
    needsClarification:false,clarificationCount:0,originalQuestion:'',confirmPending:false,relevanceRating:null,blocked:false};
}
async function jsonApi(path, data, method='POST') {
  const opts={method,headers:{Accept:'application/json'},cache:'no-store'};
  if(data!==undefined){opts.headers['Content-Type']='application/json';opts.body=JSON.stringify(data);}
  const res=await fetch('/api/'+path,opts);
  let body;
  try{body=await res.json()}catch{body=null}
  if(!res.ok)throw new Error(body?.error?.message||body?.error||body?.message||'连接暂时不可用，请重试。');
  return body||{};
}
function cleanProfile(profile) {
  if(!profile||profile.consent!==true)return null;
  const out={consent:true};
  for(const key of ['nickname','birthDate','birthTime','birthCity','timezone','gender','currentCity']){
    if(typeof profile[key]==='string'&&profile[key].trim())out[key]=profile[key].trim();
    else if(key==='birthTime'&&profile[key]===null)out[key]=null;
  }
  if(profile.timeUnknown===true){out.timeUnknown=true;out.birthTime=null;}
  return out;
}
function normalizeQuestion(value) {
  const text=String(value??'').trim();
  if(!text)throw new Error('请先填写你想咨询的问题。');
  if(text.length>1000)throw new Error('问题请控制在 1000 字以内。');
  return text;
}
export class Flow {
  constructor(api=jsonApi) { this.api=api; this.state=initialState(); this.events=[]; this.startedAt=Date.now(); }
  // Strictly allowlisted anonymous local events. Do not include sessionId, questions,
  // birth data, card identities, timestamps, or arbitrary payloads.
  _event(name,details={}) {
    const allowed=['entry_started','profile_chosen','intent_submitted','clarification_requested','clarification_answered','intent_confirmed','deck_ready','draw_confirmed','reading_completed','upgraded','followup_completed','operation_failed','session_cleared','relevance_rated','intent_blocked','deck_cut'];
    if(!allowed.includes(name))return;
    const topicMap={relationship:'relationship',love:'relationship',romance:'relationship',future:'future',time:'future',choice:'choice',self:'self',growth:'self',career:'career',other:'other'};
    const event={name,mode:this.state.mode==='B'?'B':'A',elapsedMs:Math.round(Math.max(0,Date.now()-this.startedAt)/1000)*1000};
    if(Object.hasOwn(topicMap,this.state.topic))event.topic=topicMap[this.state.topic];
    if(['single','time','relationship','choice','self','five'].includes(this.state.spread?.id))event.spreadId=this.state.spread.id;
    if(['manual','random'].includes(details.method))event.method=details.method;
    if(typeof details.provided==='boolean')event.profileProvided=details.provided;
    if(['A','B'].includes(details.from))event.from=details.from;
    if(Number.isInteger(details.rating)&&details.rating>=1&&details.rating<=5)event.rating=details.rating;
    this.events.push(event);if(this.events.length>250)this.events.shift();
  }
  getAnalytics(){return this.events.map(event=>({...event}));}
  clearAnalytics(){this.events.length=0;}

  _assert(condition,message){if(!condition){this.state.error=message;throw new Error(message);}}
  _update(values){Object.assign(this.state,values);return this.state;}
  async _run(task) {
    this._assert(!this.state.busy,'正在处理，请稍候。');
    this._update({busy:true,error:''});
    try{return await task();}
    catch(e){this._update({error:e?.message||'操作失败，请重试。'});this._event('operation_failed');throw e;}
    finally{this._update({busy:false});}
  }
  setStage(stage){
    const allowed=['home','topic','profile','intent','spread','selecting','revealing','interpreting','result','blocked'];
    this._assert(allowed.includes(stage),'当前步骤无效。');
    this._assert(!this.state.busy,'正在处理，请稍候。');
    this._update({stage,error:''});
    return this.state;
  }
  setProfile(profile){this._update({profile:cleanProfile(profile)});this._event('profile_chosen',{provided:!!this.state.profile});return this.state.profile;}
  async start(mode='A'){
    this._assert(['A','B'].includes(mode),'请选择一种占卜方式。');
    return this._run(async()=>{
      // Delete previous session only if explicitly starting a new consultation.
      if(this.state.sessionId)await this.api('session?sessionId='+encodeURIComponent(this.state.sessionId),undefined,'DELETE');
      this.state=Object.assign(initialState(),{mode,busy:true});this.clearAnalytics();this.startedAt=Date.now();
      const data=await this.api('session',{mode});
      this._assert(data.sessionId,'未能建立咨询，请重试。');
      this._update({sessionId:data.sessionId,stage:mode==='A'?'topic':'profile'});this._event('entry_started');
      return data;
    });
  }
  async intent(question,profile=this.state.profile,options={}){
    this._assert(this.state.sessionId,'请先开始咨询。');
    this._assert(!this.state.drawId&&!this.state.confirmPending,'牌阵已确认或正在确认，请开启新占卜以修改问题。');
    let q;
    try{q=normalizeQuestion(question)}catch(e){this._update({error:e.message});throw e}
    return this._run(async()=>{
      const clean=cleanProfile(profile);
      const clarification=typeof options.clarification==='string'?normalizeQuestion(options.clarification):null;
      const skipClarification=options.skipClarification===true || this.state.clarificationCount>=2 || this.state.mode==='A';
      const request={sessionId:this.state.sessionId,question:q,mode:this.state.mode,...(clean?{profile:clean}:{}),...(clarification?{clarification}:{}),...(skipClarification?{skipClarification:true}:{})};
      const data=await this.api('intent',request);
      if(data.blocked===true){
        this._update({blocked:true,question:data.question||q,originalQuestion:q,profile:clean,topic:data.topic,spread:null,deckId:null,
          positions:[],selected:[],randomChosen:false,needsClarification:false,clarificationCount:0,stage:'blocked',
          dialog:[...this.state.dialog,{role:'user',text:clarification??q},...(data.reply?[{role:'assistant',text:data.reply}]:[])]});
        this._event('intent_blocked');
        return data;
      }
      const needsClarification=this.state.mode==='B'&&data.needsClarification===true&&!skipClarification;

      this._assert(data.spread?.slots?.length>0,'未获得可用牌阵，请重试。');
      const s=data.spread;
      const dialogEntry=options.skipClarification===true?null:clarification??q;
      this._update({question:data.question||q,originalQuestion:q,profile:clean,topic:data.topic,needsClarification,blocked:false,
        clarificationCount:needsClarification?(clarification?this.state.clarificationCount+1:1):0,
        spread:{...s,label:s.label||s.name},stage:needsClarification?'intent':'spread',deckId:null,positions:[],selected:[],randomChosen:false,
        dialog:[...this.state.dialog,...(dialogEntry?[{role:'user',text:dialogEntry}]:[]),...(data.reply?[{role:'assistant',text:data.reply}]:[])]});
      this._event('profile_chosen',{provided:!!clean});
      this._event(clarification?'clarification_answered':'intent_submitted');
      this._event(needsClarification?'clarification_requested':'intent_confirmed');
      return data;
    });
  }
  async clarify(answer){
    this._assert(this.state.needsClarification,'当前没有待补充的问题。');
    return this.intent(this.state.originalQuestion,this.state.profile,{clarification:answer});
  }
  async skipClarification(){
    this._assert(this.state.needsClarification,'当前没有待补充的问题。');
    return this.intent(this.state.originalQuestion,this.state.profile,{skipClarification:true});
  }
  async shuffle(spreadId=this.state.spread?.id,reversed=true){
    this._assert(this.state.sessionId&&this.state.question,'请先确认问题。');
    this._assert(!this.state.drawId&&!this.state.confirmPending,'牌阵已确认或正在确认，不可重洗。');
    this._assert(!this.state.needsClarification&&!this.state.blocked,'请先确认咨询意图。');
    const selectedSpread=SPREADS.find(s=>s.id===spreadId)||this.state.spread;
    this._assert(selectedSpread&&!(selectedSpread.id==='five'&&this.state.mode==='A'),'请选择当前模式支持的牌阵。');
    return this._run(async()=>{
      const data=await this.api('shuffle',{sessionId:this.state.sessionId,spreadId:selectedSpread.id,reversed:!!reversed});
      this._assert(data.deckId&&Array.isArray(data.positions)&&data.positions.length===78,'洗牌失败，请重试。');
      this._update({deckId:data.deckId,positions:data.positions,selected:[],randomChosen:false,cutOffset:0,reversed:!!reversed,
        spread:{...selectedSpread,slots:data.slots||selectedSpread.slots},stage:'selecting'});this._event('deck_ready');
      return data;
    });
  }
  cut(offset){
    this._assert(this.state.deckId&&this.state.positions.length===78&&!this.state.drawId&&!this.state.confirmPending,'只有确认前的牌叠可以切开。');
    this._assert(!this.state.busy&&!this.state.randomChosen&&!this.state.selected.length,'请先放回所有已选的牌，再切牌。');
    this._assert(Number.isInteger(offset)&&offset>0&&offset<78,'请选择牌叠内部的位置。');
    const p=this.state.positions;
    this._update({positions:[...p.slice(offset),...p.slice(0,offset)],cutOffset:(this.state.cutOffset+offset)%p.length,error:''});
    this._event('deck_cut');
    return this.state.positions;
  }
  toggle(index){
    this._assert(this.state.deckId&&!this.state.drawId&&!this.state.confirmPending,'目前不能选择牌卡。');
    this._assert(!this.state.busy,'正在处理，请稍候。');
    this._assert(this.state.positions.includes(index),'请选择有效的牌卡。');
    const selected=[...this.state.selected], old=selected.indexOf(index);
    if(old>=0)selected.splice(old,1);
    else if(selected.length<this.state.spread.slots.length)selected.push(index);
    else {this._update({error:'选牌数量已满，可取消一张后再选择。'});return this.state.selected;}
    this._update({selected,randomChosen:false,error:''});
    return selected;
  }
  chooseRandom(){
    this._assert(this.state.deckId&&!this.state.drawId&&!this.state.confirmPending,'目前不能选择牌卡。');
    this._assert(!this.state.busy,'正在处理，请稍候。');
    this._update({selected:[],randomChosen:true,error:''});
    return this.state;
  }
  cancelRandom(){
    this._assert(this.state.deckId&&!this.state.drawId&&!this.state.confirmPending,'目前不能选择牌卡。');
    this._assert(!this.state.busy,'正在处理，请稍候。');
    this._update({selected:[],randomChosen:false,error:''});
    return this.state;
  }
  async confirm(random=this.state.randomChosen){
    this._assert(this.state.deckId,'请先洗牌。');
    if(this.state.drawId)return {drawId:this.state.drawId,cards:this.state.cards};
    if(this.state.confirmPending)random=this.state.randomChosen;
    this._assert(random||this.state.selected.length===this.state.spread.slots.length,'请选足牌数后确认。');
    return this._run(async()=>{
      // After sending a confirm request, an unknown network response can still mean
      // the server already locked the draw. Only allow retrying the unchanged request.
      if(!this.state.confirmPending)this._update({confirmPending:true,randomChosen:!!random});
      random=this.state.randomChosen;
      const data=await this.api('confirm',{sessionId:this.state.sessionId,deckId:this.state.deckId,
        ...(random?{random:true}:{positions:[...this.state.selected]})});
      this._assert(data.drawId&&Array.isArray(data.cards)&&data.cards.length===this.state.spread.slots.length,'确认牌阵失败，请重试。');
      this._update({drawId:data.drawId,cards:data.cards,revealed:0,randomChosen:!!random,stage:'revealing',confirmPending:false});this._event('draw_confirmed',{method:random?'random':'manual'});
      return data;
    });
  }
  revealNext(){
    this._assert(this.state.drawId&&this.state.cards.length,'请先确认牌阵。');
    if(this.state.revealed>=this.state.cards.length)return this.state.revealed;
    const revealed=this.state.revealed+1;
    this._update({revealed,stage:revealed===this.state.cards.length?'interpreting':'revealing'});
    return revealed;
  }
  async read({mode=this.state.mode,profile=this.state.profile}={}){
    this._assert(this.state.drawId,'请先确认牌阵。');
    this._assert(this.state.revealed===this.state.cards.length,'请翻开全部牌卡。');
    return this._run(async()=>{
      const clean=cleanProfile(profile);
      const data=await this.api('reading',{sessionId:this.state.sessionId,drawId:this.state.drawId,mode,...(clean?{profile:clean}:{})});
      this._assert(data&&Array.isArray(data.cardReadings)&&data.cardReadings.length===this.state.cards.length,'解读暂未完成，请重试。');
      const from=this.state.mode;this._update({mode,profile:clean,reading:data,stage:'result',relevanceRating:null});this._event('reading_completed');if(mode==='B'&&from==='A')this._event('upgraded',{from});
      return data;
    });
  }
  async upgrade(profile=this.state.profile){
    this._assert(this.state.drawId,'请先完成一次抽牌。');
    return this.read({mode:'B',profile});
  }
  async followup(question){
    this._assert(this.state.drawId&&this.state.reading,'请先阅读解读，再继续咨询。');
    let q;
    try{q=normalizeQuestion(question)}catch(e){this._update({error:e.message});throw e}
    return this._run(async()=>{
      const data=await this.api('followup',{sessionId:this.state.sessionId,question:q});
      this._assert(data.reply,'暂未收到回复，请重试。');
      this._update({dialog:[...this.state.dialog,{role:'user',text:q},{role:'assistant',text:data.reply}],stage:'result'});this._event('followup_completed');
      return data;
    });
  }
  rateRelevance(value){
    this._assert(!!this.state.reading&&this.state.stage==='result','请先完成一次解读。');
    this._assert(Number.isInteger(value)&&value>=1&&value<=5,'请从 1 到 5 中选择一个评分。');
    if(this.state.relevanceRating===null){this._event('relevance_rated',{rating:value});}
    else {const previous=this.events.findLast(e=>e.name==='relevance_rated');if(previous)previous.rating=value;}
    this._update({relevanceRating:value});
    return value;
  }
  async reset(){
    return this._run(async()=>{
      if(this.state.sessionId)await this.api('session?sessionId='+encodeURIComponent(this.state.sessionId),undefined,'DELETE');
      this.state=initialState();this.clearAnalytics();
      return this.state;
    });
  }
}
export const createFlow = (api) => new Flow(api);
