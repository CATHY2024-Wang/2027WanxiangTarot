import {Flow, TOPICS, SPREADS} from './flow.js';
const flow = new Flow();
const main = document.querySelector('#main');
let view = '';
let loading = false;
let pending = '';
let err = '';
let retry = null;
let status = null;
let upgradeProfile = false;
let lastQuestion = '';
let followupQuestion = '';
let profileDraft = {};
let rating = null;
let reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const art = window.TarotArt || {};
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const t = escapeHTML;
const state = ()=>flow.state;
const action = (label,name,klass='secondary',extra='')=>`<button type="button" class="btn ${klass}" data-action="${name}" ${extra}>${t(label)}</button>`;
const badge = (value)=>`<span class="eyebrow">${t(value)}</span>`;
const steps = (current) => {
 const items=['选择问题','选择牌阵','抽牌','解读'];
 return `<ol class="stepper" aria-label="流程进度">${items.map((n,i)=>`<li class="${i===current?'active':i<current?'done':''}" ${i===current?'aria-current="step"':''}><span>${i<current?'✓':i+1}</span>${t(n)}</li>`).join('')}</ol>`;
};
function cardArt(card, back=false){
 if(back && typeof art.back==='function') return art.back();
 if(!back && typeof art.face==='function') return art.face(card);
 return back?'<div class="card-back" aria-hidden="true"><span>✦</span><span>☾</span><span>✧</span></div>':`<div class="card-face" aria-hidden="true"><span>✦</span><span class="card-symbol">☉</span><strong>${t(card?.name)}</strong><small>${card?.orientation==='reversed'?'逆位':'正位'}</small></div>`;
}
const iconByTopic = {love:'♡',relationship:'♡',future:'☾',choice:'✣',self:'✦',growth:'✦',career:'✧',other:'✺'};
function home(){
 const configured=status?.modelConfigured;
 return `
 <section class="hero">
  <div class="hero-art" aria-hidden="true">${typeof art.hero==='function'?art.hero():'✦ ☾'}</div><div class="hero-copy">
  ${badge('THE ART OF SELF-DISCOVERY')}
  <h1>万象之中，<br>有你自己的答案。</h1>
  <p>静下心来，感受此刻的疑惑。<br>让塔罗的象征，照见你的另一种可能。</p></div>
 </section>
 <div class="section-header"><h2>选择你的探索方式</h2><span>01 — 02</span></div>
 <section class="mode-grid">
  <button type="button" class="mode-card mode-a" data-action="start-a">
   <span class="mode-art" aria-hidden="true"><span class="mode-glyph">☾</span><span class="mode-stars">✦ · ✧</span></span>
   ${badge('01 / QUICK READING')}<h2>快速抽牌</h2><p>不必介绍自己，从一个问题开始，体验专属的一刻。</p><span class="mode-meta">约 1 分钟 · 无需注册</span><span class="mode-link">开启抽牌 <span aria-hidden="true">→</span></span>
  </button>
  <button type="button" class="mode-card mode-b" data-action="start-b">
   <span class="mode-art" aria-hidden="true"><span class="mode-glyph">✺</span><span class="mode-stars">✧ ✦</span></span>
   ${badge('02 / DEEP CONSULTATION')}<h2>专属咨询</h2><p>和 AI 咨询师聊聊你的处境，获得更加深入的牌阵解读。</p><span class="mode-meta">约 3–6 分钟 · 生辰可选</span><span class="mode-link">开始对话 <span aria-hidden="true">→</span></span>
  </button>
 </section>
 ${state().sessionId?action('继续当前会话','resume','secondary'):''}<p class="privacy-note"><span aria-hidden="true">◇</span> 无需注册。你的生辰和问题可随时清除。适合成年人作为娱乐与自我探索。</p>
 ${configured===false?'<p class="status">当前为规则演示版，未配置语言模型；牌义与建议由结构化知识库生成。</p>':''}`;
}
function topic(){
 return `${steps(0)}<section class="panel"><div class="section-header"><div>${badge('FOCUS ON YOUR QUESTION')}<h1>想探索什么？</h1></div><span aria-hidden="true">✦</span></div><p>选一个与你此刻心情相近的问题，也可自由提问。</p>
 <div class="topic-grid">${TOPICS.map((topic,i)=>`<article class="topic-card"><span class="topic-icon" aria-hidden="true">${iconByTopic[topic.id]||'✧'}</span><h3>${t(topic.label)}</h3><div class="chips">${(topic.questions||[]).map((q,j)=>`<button type="button" class="chip" data-action="topic" data-topic="${i}" data-question="${j}">${t(q)}</button>`).join('')}</div></article>`).join('')}</div>
 <p class="privacy-note">${status?.modelConfigured?'启用 AI 时，提问文本及所抽牌阵会发送给配置的模型服务。请勿输入敏感的身份信息。':'当前为规则演示；无需填写个人资料。'}</p><form data-form="question" class="composer"><label class="field" for="quick-question">或写下自己的问题</label><textarea id="quick-question" name="question" rows="3" maxlength="1000" placeholder="例如：最近我需要关注什么？" required>${t(lastQuestion)}</textarea><button class="btn primary" type="submit">继续 <span aria-hidden="true">→</span></button></form></section>`;
}
function profile(){
 const p=profileDraft;
 return `${steps(0)}<section class="panel"><div class="section-header"><div>${badge('OPTIONAL PERSONAL PROFILE')}<h1>你好，我是你的塔罗咨询师。</h1></div><span aria-hidden="true">☾</span></div>
 <div class="message assistant"><div class="message-content"><p>${upgradeProfile?'我们可以加入出生资料，看看传统命理象征如何补充刚刚的牌阵。':'你可以直接告诉我想了解什么。如果你愿意，也可选择补充个人生辰资料，作为额外的传统命理参考。'}</p></div></div>
 <form data-form="profile" class="form-grid">
 <label class="field">昵称（可选）<input name="nickname" maxlength="30" value="${t(p.nickname)}" placeholder="希望我怎么称呼你"></label>
 <label class="field">出生日期（公历）<input type="date" name="birthDate" min="1901-01-01" max="${new Date().toISOString().slice(0,10)}" value="${t(p.birthDate)}"></label>
 <label class="field">出生当地时间（可选）<input type="time" name="birthTime" value="${t(p.birthTime)}" ${p.timeUnknown?'disabled':''}></label>
 <label class="check field"><input type="checkbox" name="timeUnknown" ${p.timeUnknown?'checked':''}> 不知道准确出生时间</label>
 <label class="field">出生城市（可选）<input name="birthCity" maxlength="80" value="${t(p.birthCity)}" placeholder="例如：上海"></label>
 <label class="field">出生时区（已知时填写）<input name="timezone" maxlength="80" value="${t(p.timezone)}" placeholder="例如：Asia/Shanghai" list="timezones"><datalist id="timezones"><option value="Asia/Shanghai"><option value="Asia/Hong_Kong"><option value="Asia/Tokyo"><option value="Asia/Singapore"><option value="Europe/London"><option value="America/New_York"><option value="America/Los_Angeles"></datalist></label>
 <label class="field">性别（可选）<select name="gender"><option value="">不透露</option>${['女','男','其他'].map(option=>`<option value="${option}" ${p.gender===option?'selected':''}>${option}</option>`).join('')}</select></label>
 <label class="field">现居城市（可选）<input name="currentCity" maxlength="80" value="${t(p.currentCity)}" placeholder="例如：深圳"></label>
 <label class="check field field-full"><input type="checkbox" name="consent" ${p.consent?'checked':''}> 我同意在本次咨询中使用上述资料。资料缺失可能导致部分命盘无法计算。</label>
 <p class="privacy-note field-full">资料仅用于本次会话（最多 24 小时），不提供长期资料档案。你可随时清除。启用语言模型时，咨询文本、牌阵和已经计算的命盘字段将发送到配置的模型服务生成解读；不发送原始出生日期、地点或性别字段。</p>
 <div class="actions field-full"><button type="submit" class="btn primary">确认资料</button>${action('跳过这一步','skip-profile','ghost')}</div></form></section>`;
}
function intent(){
 const s=state(); const clarifying=s.needsClarification===true;
 const dialogue=(s.dialog||[]).map(x=>`<article class="message ${x.role==='user'?'user':'assistant'}"><div class="message-content">${t(x.text||x.content)}</div></article>`).join('');
 return `${steps(0)}<section class="panel chat-panel"><div class="section-header"><div>${badge('YOUR PERSONAL READING')}<h1>${clarifying?'再了解一点你的想法':'有什么想和我聊的？'}</h1></div><span aria-hidden="true">✧</span></div>
 <div class="chat-log"><article class="message assistant"><div class="message-content"><p>${(s.profile?.nickname||profileDraft.nickname)?t(s.profile?.nickname||profileDraft.nickname)+'，':''}我在这里。你可以聊聊感情、学业、事业、家庭、近况，或任何让你感到困惑的事情。</p><p>可以描述具体背景，也可以直接提出问题，不需要提供你不愿分享的事情。</p>${status?.modelConfigured?'<p>启用 AI 时，咨询文本、牌阵及已计算的命盘字段会发送给配置的模型服务生成解读。请勿输入敏感身份信息。</p>':''}</div></article>${dialogue}</div>
 ${!clarifying?`<div class="chips">${TOPICS.map((topic,i)=>`<button type="button" class="chip" data-action="fill-topic" data-topic="${i}">${t(topic.label)}</button>`).join('')}</div>`:''}
 <form class="composer" data-form="${clarifying?'clarify':'question'}"><label for="question">${clarifying?'补充你的想法':'你的问题'}</label><textarea id="question" name="question" rows="5" maxlength="1000" required placeholder="${clarifying?'写下你想补充的背景……':'例如：我和前任已经分开三个月，最近又开始联系。想知道这段关系是否值得尝试……'}">${clarifying?'':t(lastQuestion)}</textarea><button type="submit" class="btn primary">发送 <span aria-hidden="true">→</span></button></form>${clarifying?action('跳过补充，推荐牌阵','skip-clarification','ghost'):''}</section>`;
}
function spread(){
 const s=state(), sp=s.spread;
 const alternatives = SPREADS.filter(x=>s.mode==='B'||x.slots?.length<=3);
 const selected=sp?.id;
 const proposal=s.dialog?.findLast?.(x=>x.role==='assistant');
 return `${steps(1)}<section class="panel">
 <div class="section-header"><div>${badge('CONFIRM YOUR QUESTION')}<h1>确认你的问题</h1></div></div>
 <div class="chat-log"><article class="message user"><div class="message-content">${t(s.question||lastQuestion)}</div></article>
 <article class="message assistant"><div class="message-content">${t(s.reply||proposal?.content||proposal?.text||'我们可以从一个适合这个问题的牌阵开始。你也可以先补充背景或调整牌阵。')}</div></article></div>
 ${s.mode==='B'?`<details><summary>补充背景或修改问题</summary><form data-form="question" class="composer"><label for="edit-question">更新你的问题</label><textarea id="edit-question" name="question" rows="4" required maxlength="1000">${t(s.question||lastQuestion)}</textarea><button type="submit" class="btn secondary">重新分析问题</button></form></details>`:action('修改问题','edit-question','ghost')}
 <h2>选择牌阵</h2><p>推荐牌阵：<strong>${t(sp?.name||'三张牌')}</strong> · ${sp?.slots?.length||0} 张</p>
 <form data-form="spread"><div class="spread-grid">${alternatives.map(x=>`<label class="spread-card"><input type="radio" name="spreadId" value="${t(x.id)}" ${x.id===selected?'checked':''} required><span class="spread-title">${t(x.name||x.label)} <small>${x.slots.length} 张${x.id===selected?' · 推荐':''}</small></span><span class="spread-slots">${x.slots.map((slot,i)=>`<span><i>${i+1}</i>${t(slot)}</span>`).join('')}</span></label>`).join('')}</div>
 <label class="check field"><input type="checkbox" name="reversed" checked> 启用逆位（每张牌等概率正位或逆位）</label>
 <button type="submit" class="btn primary">确认牌阵 · 洗牌</button></form></section>`;
}
function select(){
 const s=state(); const n=s.spread?.slots?.length||1; const chosen=s.selected||[];
 return `${steps(2)}<section class="panel deck-stage"><div class="section-header"><div>${badge('TRUST YOUR INTUITION')}<h1>从 78 张牌中，选择 ${n} 张。</h1></div><span aria-hidden="true">✦</span></div>
 <p>牌序已经洗好。点击牌背，按照选择顺序分配牌位。${s.randomChosen?' 当前为系统随机抽取，确认后才会揭示。':''}</p>
 <div class="selected-cards" aria-label="已选择的牌位">${(s.spread?.slots||['此刻']).map((slot,i)=>`<div class="selected-slot"><div class="tarot-card mini ${chosen.length>i?'is-selected':''}">${s.randomChosen||chosen.length>i?cardArt(null,true):`<span class="slot-placeholder">${i+1}</span>`}</div><small>${t(slot)}</small></div>`).join('')}</div>
 <div class="deck-controls"><span class="status" aria-live="polite">${s.randomChosen?'系统随机 · '+n+' 张':'已选 '+chosen.length+' / '+n}</span><span class="status">78 张 · 无放回</span></div>
 <div class="card-fan" role="group" aria-label="78张塔罗牌，横向滚动查看">${(s.positions||[]).map(i=>`<button class="tarot-card ${chosen.includes(i)?'is-selected':''}" type="button" aria-label="第 ${i+1} 张牌" aria-pressed="${chosen.includes(i)}" ${s.confirmPending?'disabled':''} data-action="toggle-card" data-index="${i}">${cardArt(null,true)}</button>`).join('')}</div>
 ${s.confirmPending?'<p class="privacy-note">尚未收到确认响应，已选结果可能已锁定。请重试同一请求，不会更换牌。</p>':''}<p class="privacy-note">滑动牌列查看更多牌。你也可以让系统随机选择，概率一致。</p>
 <div class="actions">${action(s.randomChosen?'恢复手动选择':'系统随机抽取','choose-random','secondary',s.confirmPending?'disabled':'')}${action(s.confirmPending?'重试确认':'确认牌阵','confirm-draw','primary',s.confirmPending||s.randomChosen||chosen.length===n?'':'disabled')}</div>
 </section>`;
}
function reveal(){
 const s=state(), count=s.revealed||0, n=s.cards?.length||0;
 return `${steps(2)}<section class="panel deck-stage"><div class="section-header"><div>${badge('THE REVELATION')}<h1>揭开你的牌</h1></div><span class="status">${count}/${n}</span></div>
 <p>这副牌已确认。请慢慢翻开，让每张牌为你的问题带来一个新的视角。</p>
 <div class="card-grid reveal-grid">${s.cards.map((card,i)=>`<article class="card-reading"><button class="tarot-card ${i<count?'is-revealed':''} ${i<count&&card.orientation==='reversed'?'reversed':''}" type="button" data-action="reveal" ${i!==count?'disabled':''} aria-label="${i<count?t(card.name):'揭开第'+(i+1)+'张牌'}">${cardArt(card,i>=count)}</button><small>${t(card.slot||s.spread?.slots?.[i])}</small>${i<count?`<strong>${t(card.name)} · ${card.orientation==='reversed'?'逆位':'正位'}</strong>`:''}</article>`).join('')}</div>
 <div class="actions">${action(count===0?'翻开第一张':count<n?'翻开下一张':'开始解读','reveal','primary')}</div></section>`;
}
function chartHTML(chart){
 if(!chart) return '';
 if(typeof chart==='string') return `<section class="result-card"><h2>个人命盘参考</h2><p>${t(chart)}</p></section>`;
 const sign=chart.sunSign??chart.solarSign;
 const bazi=chart.bazi;
 const displayPillar=v=>typeof v==='object'&&v!==null?Object.values(v).join(''):v;
 const lines=[...(chart.notes||[]), ...(chart.missing||[]).map(x=>'暂不可计算：'+x)];
 return `<section class="result-card"><h2>个人命盘参考</h2><p class="privacy-note">此处为传统象征的辅助视角，不是未来预测。</p>
 <dl class="chart-data"><div><dt>太阳星座</dt><dd>${t(sign||'未能确定')}</dd></div>
 ${chart.sunTheme?`<div><dt>太阳星座象征</dt><dd>${t(chart.sunTheme)}</dd></div>`:''}${bazi?Object.entries({year:'年柱',month:'月柱',day:'日柱',hour:'时柱'}).map(([k,label])=>`<div><dt>${label}</dt><dd>${t(displayPillar(bazi[k])||'未知')}</dd></div>`).join(''):''}</dl>
 ${lines.map(x=>`<p class="privacy-note">${t(x)}</p>`).join('')}${chart.method?`<details><summary>计算依据</summary><p>${t(chart.method)}</p></details>`:''}</section>`;
}
function result(){
 const s=state(), r=s.reading;
 if(!r) return `<section class="panel"><h1>等待解读</h1>${action('生成解读','read','primary')}</section>`;
 const dialog = (s.dialog||[]).filter(x=>x.role==='user'||x.role==='assistant');
 return `${steps(3)}<section class="panel result-panel"><div class="section-header"><div>${badge('YOUR READING')}<h1>你的塔罗解读</h1></div><span aria-hidden="true">✧</span></div>
 <div class="summary-line"><span>你的问题</span><strong>${t(s.question)}</strong></div>
 <span class="status">${t(r.engineLabel||(r.engine==='llm'?'AI 个性化解读':'规则演示 · 未调用语言模型'))}</span>
 <div class="result-card"><h2>整体指引</h2>${r.opening?`<p>${t(r.opening)}</p>`:''}<p class="reading-overall">${t(r.overall)}</p></div>
 <div class="card-grid">${s.cards.map((card,i)=>{const read=(r.cardReadings||[]).find(x=>x.id===card.id)||r.cardReadings?.[i]||{};return `<article class="card-reading result-card"><div class="tarot-card is-revealed ${card.orientation==='reversed'?'reversed':''}">${cardArt(card)}</div><span class="eyebrow">${t(card.slot||read.slot)}</span><h3>${t(card.name)} · ${card.orientation==='reversed'?'逆位':'正位'}</h3><p>${t(read.text||'')}</p></article>`}).join('')}</div>
 ${r.synthesis?`<section class="result-card"><h2>牌阵之间的联系</h2><p>${t(r.synthesis)}</p></section>`:''}
 ${chartHTML(r.chart)}
 ${r.reflection?`<section class="result-card reflection"><h2>留给自己的思考</h2><p>${t(r.reflection)}</p></section>`:''}
 ${s.mode==='A'?`<div class="actions">${action('继续专属咨询 · 保留牌阵','upgrade','primary')}${action('加入生辰再解读','upgrade-profile','secondary')}</div>`:''}
 ${s.mode==='B'?`<section class="chat-panel"><h2>继续聊这个问题</h2><div class="chat-log">${dialog.map(x=>`<div class="message ${x.role==='user'?'user':'assistant'}"><div class="message-content">${t(x.text||x.content||x.reply||x.message)}</div></div>`).join('')}</div><div class="chips">${(r.followups||[]).map((q,i)=>`<button class="chip" type="button" data-action="suggest-followup" data-index="${i}">${t(q)}</button>`).join('')}</div><form class="composer" data-form="followup"><label for="followup">继续提问</label><textarea id="followup" name="question" rows="3" maxlength="1000" required placeholder="围绕这副牌，你还有什么疑问？">${t(followupQuestion)}</textarea><button type="submit" class="btn primary">发送</button></form></section>`:''}
 <div class="result-card"><h2>这份解读与你的问题相关吗？</h2><p>自愿反馈，仅记录本次匿名评分。</p><div class="chips" role="group" aria-label="相关性评分">${[1,2,3,4,5].map(v=>`<button type="button" class="chip" data-action="rate" data-value="${v}" aria-pressed="${rating===v}" ${rating!==null?'disabled':''}>${v}</button>`).join('')}</div><p class="status">${rating!==null?'感谢你的反馈':'1 不相关 · 5 非常相关'}</p></div>
 <details><summary>关于这份解读</summary><p>抽牌由随机程序完成，与模型、出生资料或付费无关。解读依照传统象征及你的输入，仅供娱乐与思考。</p></details>
 <div class="actions">${action('开启新的占卜','new','secondary')}${action('返回首页','home','ghost')}</div></section>`;
}
function blocked(){
 const s=state();
 return `<section class="panel"><div class="section-header"><div>${badge('A MOMENT TO PAUSE')}<h1>这个问题需要现实中的支持</h1></div><span aria-hidden="true">◇</span></div><article class="message user"><div class="message-content">${t(s.question||lastQuestion)}</div></article><article class="message assistant"><div class="message-content">${t(s.dialog?.at(-1)?.text||'这类问题不适合使用塔罗判断事实或替代现实帮助。')}</div></article><div class="actions">${action('修改问题','edit-question','primary')}${action('开启新咨询','new','ghost')}</div></section>`;
}
function privacy(){
 const s=state(); return `<section class="panel"><div class="section-header"><div>${badge('PRIVACY & PREFERENCES')}<h1>我的空间</h1></div><span aria-hidden="true">◇</span></div><p>万象塔罗采用游客会话。本次问题与生辰资料最多保存 24 小时，可随时清除。若启用语言模型，咨询文本、所抽牌阵与已计算命盘字段会发送给配置的模型服务用于生成；请勿输入敏感身份信息。</p><div class="result-card"><h2>当前体验</h2><p>${s.sessionId?'存在一个尚未清除的会话。':'暂无正在进行的会话。'}</p><p>${status?.engine==='llm'?'已配置语言模型。':status?'未配置语言模型，使用规则演示。':'暂未获取语言模型配置状态。'}</p>${s.sessionId?action('返回当前咨询','resume','primary'):''}${action('清除我的会话及出生资料','clear','secondary',s.sessionId?'':'disabled')}</div><div class="result-card"><h2>显示偏好</h2><label class="check field"><input type="checkbox" data-action="motion" ${reducedMotion?'checked':''}> 减少动画</label></div><div class="result-card"><h2>关于塔罗</h2><p>娱乐与自我探索，面向成年人。请勿以卡牌代替医疗、法律、投资建议或寻找失踪人员的现实行动。</p></div>${action('首页','home','ghost')}</section>`;
}
function render({focus=false}={}){
 const s=state();
 const stage=view||s.stage||'home';
 let content;
 switch(stage){case 'home':content=home();break;case 'topic':content=topic();break;case 'profile':content=profile();break;case 'intent':content=intent();break;case 'spread':content=spread();break;case 'selecting':content=select();break;case 'revealing':content=reveal();break;case 'interpreting':content=reveal();break;case 'result':content=result();break;case 'privacy':content=privacy();break;case 'blocked':content=blocked();break;default:content=home();}
 main.innerHTML=`${err?`<div class="status error" role="alert">${t(err)} ${retry?action('重试','retry','secondary'):''} ${action('关闭','dismiss','ghost')}</div>`:''}${loading?`<div class="status loading" role="status"><span class="spinner" aria-hidden="true"></span>${t(pending||'请稍候…')}</div>`:''}<div class="view-content" ${loading?'inert aria-busy="true"':''}>${content}</div>`;
 document.querySelector('#app').classList.toggle('reduce-motion',reducedMotion);
 document.querySelectorAll('.topbar button').forEach(b=>b.disabled=loading);
 if(focus){main.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});}
}
async function run(label, fn, {focus=true} = {}){
 if(loading)return;
 loading=true;pending=label;err='';retry=null;render();
 try {await fn();}catch(e){err=e?.message||'暂时无法完成，请重试。';retry=()=>run(label,fn,{focus});}
 finally {loading=false;pending='';render({focus:focus&&!err});}
}
async function start(mode){
 await flow.start(mode);
 view='';upgradeProfile=false;lastQuestion='';profileDraft={};followupQuestion='';rating=null;
}
async function submitQuestion(question){
 const q=String(question||'').trim(); if(!q)throw Error('请先输入想咨询的问题。');
 lastQuestion=q;
 await flow.intent(q,profileDraft?.consent?profileDraft:undefined);
 view='';
}
async function submitProfile(p){
 if(Object.values(p).some(Boolean)&&!p.consent)throw Error('若希望提供资料，请先勾选同意，或者直接跳过。');
 profileDraft=p;flow.setProfile?.(p);
 if(upgradeProfile){await flow.upgrade(p);rating=null;upgradeProfile=false;view='';}
 else {view='intent';flow.setStage?.('intent');}
}
function restoreForm(e){
 const field=e.target;
 if(field.name==='timeUnknown'){const time=field.form.elements.birthTime;time.disabled=field.checked;if(field.checked)time.value='';}
}
document.addEventListener('change',e=>{
 if(e.target.dataset.action==='motion'){reducedMotion=e.target.checked;document.querySelector('#app').classList.toggle('reduce-motion',reducedMotion);}
 if(e.target.form?.dataset.form==='profile')restoreForm(e);
});
document.addEventListener('submit',e=>{
 const form=e.target.closest('[data-form]'); if(!form)return; e.preventDefault();if(loading)return;
 const fd=new FormData(form);
 switch(form.dataset.form){
 case 'clarify':{const answer=String(fd.get('question')||'').trim();if(answer)run('正在理解你的补充…',()=>flow.clarify(answer));break;}
 case 'question':lastQuestion=String(fd.get('question')||'');run('正在理解你的问题…',()=>submitQuestion(lastQuestion));break;
 case 'profile':{const p={nickname:String(fd.get('nickname')||'').trim(),birthDate:String(fd.get('birthDate')||''),birthTime:fd.has('timeUnknown')?null:String(fd.get('birthTime')||'')||null,birthCity:String(fd.get('birthCity')||'').trim(),timezone:String(fd.get('timezone')||'').trim(),gender:String(fd.get('gender')||''),currentCity:String(fd.get('currentCity')||'').trim(),timeUnknown:fd.has('timeUnknown'),consent:fd.has('consent')};profileDraft=p;run('正在保存本次资料…',()=>submitProfile(p));break;}
 case 'spread':{const id=String(fd.get('spreadId')||'');const reversed=fd.has('reversed');run('正在洗牌…',async()=>{await flow.shuffle(id,reversed);view='';});break;}
 case 'followup':followupQuestion=String(fd.get('question')||'').trim();if(!followupQuestion)return;run('正在回应你的问题…',async()=>{await flow.followup(followupQuestion);followupQuestion='';});break;
 }
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-action]');if(!b||b.disabled||loading)return;
 const a=b.dataset.action; const s=state();
 switch(a){
 case 'start-a':run('正在开启快速抽牌…',()=>start('A'));break;
 case 'start-b':run('正在开启专属咨询…',()=>start('B'));break;
 case 'home':view='home';err='';retry=null;render({focus:true});break;
 case 'privacy':view='privacy';err='';retry=null;render({focus:true});break;
 case 'resume':view='';render({focus:true});break;
 case 'clear':case 'new':run('正在清除会话…',async()=>{await flow.reset();view='home';profileDraft={};upgradeProfile=false;lastQuestion='';followupQuestion='';rating=null;});break;
 case 'topic':{const q=TOPICS[Number(b.dataset.topic)]?.questions?.[Number(b.dataset.question)];if(q)run('正在选择牌阵…',()=>submitQuestion(q));break;}
 case 'fill-topic':{const input=document.querySelector('#question');if(input){input.value=TOPICS[Number(b.dataset.topic)]?.questions?.[0]||'';input.focus();}break;}
 case 'skip-profile':profileDraft={};flow.setProfile?.(null); if(upgradeProfile){run('正在生成深度解读…',async()=>{await flow.upgrade();rating=null;upgradeProfile=false;view='';});}else{view='intent';flow.setStage?.('intent');render({focus:true});}break;
 case 'skip-clarification':run('正在选择牌阵…',()=>flow.skipClarification());break;
 case 'edit-question':view=s.mode==='B'?'intent':'topic';render({focus:true});break;
 case 'toggle-card':{const fan=document.querySelector('.card-fan'), pos=fan?.scrollLeft||0;try{flow.toggle(Number(b.dataset.index));err=state().error||'';}catch(e){err=e.message;}render();const current=document.querySelector('.card-fan');if(current)current.scrollLeft=pos;document.querySelector(`[data-action="toggle-card"][data-index="${b.dataset.index}"]`)?.focus({preventScroll:true});break;}
 case 'choose-random':try{if(s.randomChosen){if(flow.cancelRandom)flow.cancelRandom();else{s.randomChosen=false;s.selected=[];}}else flow.chooseRandom();err='';}catch(e){err=e.message;}render();break;
 case 'confirm-draw':run('正在确认并锁定牌阵…',async()=>{await flow.confirm(s.randomChosen);view='';});break;
 case 'reveal':if(s.revealed<s.cards.length){flow.revealNext();render({focus:false});if(state().revealed===state().cards.length)run('正在生成解读…',()=>flow.read());}else run('正在生成解读…',()=>flow.read());break;
 case 'rate':try{flow.rateRelevance(Number(b.dataset.value));rating=state().relevanceRating??Number(b.dataset.value);render();}catch(e){err=e.message;render();}break;
 case 'read':run('正在生成解读…',()=>flow.read());break;
 case 'upgrade':run('正在准备专属咨询…',async()=>{await flow.upgrade();rating=null;view='';});break;
 case 'upgrade-profile':upgradeProfile=true;view='profile';render({focus:true});break;
 case 'suggest-followup':{const q=s.reading?.followups?.[Number(b.dataset.index)];const input=document.querySelector('#followup');if(input&&q){input.value=q;input.focus();}break;}
 case 'retry':if(retry){const fn=retry;retry=null;fn();}break;
 case 'dismiss':err='';retry=null;render();break;
 }
});
fetch('/api/status').then(r=>r.ok?r.json():null).then(v=>{status=v; if(!loading&&(view||state().stage)==='home')render()}).catch(()=>{});
render();
