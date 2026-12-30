import {Flow, TOPICS, SPREADS} from './flow.js';
import {setupMotion,animateShuffle,animateCut,animateLift,animateFlip,animatePackOpen,animateSeal} from './motion.js';
import {CARD_GROUPS,printClass,isCardId,readCollection,rememberCard,forgetCollection} from './catalog.js';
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
let profileExpanded = false;
let shuffleRequested = false;
let spreadExpanded = false;
let rating = null;
let cutPosition = 39;
let reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const deviceStorage = {getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value),removeItem:key=>localStorage.removeItem(key)};
const collection = readCollection(deviceStorage);
let catalogGroup = 'major';
let catalogCards = null;
let catalogReturning = '';
let newlyCollected = '';
let confirmCollectionClear = false;
const art = window.TarotArt || {};
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const t = escapeHTML;
const state = ()=>flow.state;
const action = (label,name,klass='secondary',extra='')=>`<button type="button" class="btn ${klass}" data-action="${name}" ${extra}>${name==='confirm-draw'?'<span class="ritual-seal" aria-hidden="true"></span>':''}${t(label)}</button>`;
const steps = (current) => {
 const items=['问题','牌阵','抽牌','解读'];
 return `<ol class="stepper" aria-label="流程进度">${items.map((n,i)=>`<li class="${i===current?'active':i<current?'done':''}" ${i===current?'aria-current="step"':''}><span>${i<current?'✓':i+1}</span>${t(n)}</li>`).join('')}</ol>`;
};
function cardArt(card, back=false){
 const theme=window.TarotTheme;
 if(back && typeof theme?.back==='function')return theme.back();
 if(!back && typeof theme?.front==='function')return theme.front(card);
 if(back && typeof art.back==='function') return art.back();
 if(!back && typeof art.face==='function') return art.face(card);
 return back?'<div class="card-back" aria-hidden="true"><span>☾</span></div>':`<div class="card-face" aria-hidden="true"><span class="card-symbol">☉</span><strong>${t(card?.name)}</strong><small>${card?.orientation==='reversed'?'逆位':'正位'}</small></div>`;
}
const iconByTopic = {love:'♡',relationship:'♡',future:'☾',choice:'↔',self:'○',growth:'○',career:'↗',other:'○'};
function home(){
 const configured=status?.modelConfigured;
 return `
 <section class="hero">
  <div class="hero-art" aria-hidden="true">${typeof window.TarotTheme?.hero==='function'?window.TarotTheme.hero():typeof art.hero==='function'?art.hero():'☾'}</div><div class="hero-copy">

  <h1>今天，<br>你想问些什么？</h1>
  <p>感情上的疑惑、难做的决定，或只是好奇接下来会怎样。抽几张牌，从你在意的那件事聊起。</p></div>
 </section>
 <div class="section-header"><h2>选一种方式</h2></div>
 <section class="mode-grid">
  <button type="button" class="mode-card mode-a" data-action="start-a">
   <span class="mode-art" aria-hidden="true"><span class="mode-glyph">☾</span></span>
   <h2>快速抽牌</h2><p>选好问题，抽牌，看看它们给你什么启发。</p><span class="mode-meta">约 1 分钟 · 无需注册</span><span class="mode-link">去抽牌 <span aria-hidden="true">→</span></span>
  </button>
  <button type="button" class="mode-card mode-b" data-action="start-b">
   <span class="mode-art" aria-hidden="true"><span class="mode-glyph">✺</span></span>
   <h2>专属咨询</h2><p>有件事放不下？先聊聊发生了什么，再决定怎么抽牌。</p><span class="mode-meta">约 3–6 分钟 · 生辰可选</span><span class="mode-link">开始对话 <span aria-hidden="true">→</span></span>
  </button>
 </section>
 <section class="catalog-banner" aria-label="塔罗图鉴"><div class="catalog-banner-copy"><span class="eyebrow">THE CARD INDEX / 78</span><h2>万象牌册</h2><p>78 幅牌面的故事。所有牌都可以自由查看，翻过的牌会留下一枚书签。</p></div><div class="catalog-banner-side">${collectionProgress()}${action('翻阅图鉴','catalog','secondary')}</div></section>
 ${state().sessionId?action('继续当前会话','resume','secondary'):''}<p class="privacy-note"> 无需注册。问题和生辰资料可以随时清除。塔罗适合成年人娱乐或梳理想法。</p>
 ${configured===false?'<p class="status">当前为规则演示版，未配置语言模型；牌义与建议由结构化知识库生成。</p>':''}`;
}
function topic(){
 return `${steps(0)}<section class="panel"><div class="section-header"><div><h1>最近有什么事，让你放不下？</h1></div></div><p>挑一个像你现在的处境的问题，也可以自己写。</p>
 <div class="topic-grid">${TOPICS.map((topic,i)=>`<article class="topic-card"><span class="topic-icon" aria-hidden="true">${iconByTopic[topic.id]||'○'}</span><h3>${t(topic.label)}</h3><p>${t(topic.description)}</p><div class="chips">${(topic.questions||[]).map((q,j)=>`<button type="button" class="chip" data-action="topic" data-topic="${i}" data-question="${j}">${t(q)}</button>`).join('')}</div></article>`).join('')}</div>
 <p class="privacy-note">${status?.modelConfigured?'启用 AI 时，提问文本及所抽牌阵会发送给配置的模型服务。请勿输入敏感的身份信息。':'当前为规则演示；无需填写个人资料。'}</p><form data-form="question" class="composer"><label class="field" for="quick-question">没找到合适的？直接问</label><textarea id="quick-question" name="question" rows="3" maxlength="1000" placeholder="比如：最近想辞职，又怕找不到下一份工作。" required>${t(lastQuestion)}</textarea><button class="btn primary" type="submit">看适合的牌阵 <span aria-hidden="true">→</span></button></form></section>`;
}
function profile(){
 const p=profileDraft;
 return `${steps(0)}<section class="panel"><div class="section-header"><div><h1>${upgradeProfile?"用出生资料补充解读":"先从你在意的事聊起。"}</h1></div></div>
 <div class="message assistant"><div class="message-content"><p>${upgradeProfile?'原来的牌不会改变。加上出生日期和地点，可以看看星座或八字的传统说法。':'你好。你可以直接告诉我最近在为什么事烦恼，不必先填资料。想结合星座或八字时，再补充出生信息。'}</p></div></div>
 ${action(upgradeProfile?'不填资料，继续聊':'先说说我的事','skip-profile','primary')}
 <details class="profile-details" ${upgradeProfile||profileExpanded?'open':''}><summary>补充出生资料（可选）</summary>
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
 <div class="actions field-full"><button type="submit" class="btn primary">带上资料，继续</button></div></form></details></section>`;
}
function intent(){
 const s=state(); const clarifying=s.needsClarification===true;
 const dialogue=(s.dialog||[]).map(x=>`<article class="message ${x.role==='user'?'user':'assistant'}"><div class="message-content">${t(x.text||x.content)}</div></article>`).join('');
 return `${steps(0)}<section class="panel chat-panel"><div class="section-header"><div><h1>${clarifying?'再聊一点':'想聊哪件事？'}</h1></div></div>
 <div class="chat-log"><article class="message assistant"><div class="message-content"><p>${(s.profile?.nickname||profileDraft.nickname)?t(s.profile?.nickname||profileDraft.nickname)+'，':''}先说说发生了什么吧。只说你愿意说的部分就好。</p>${status?.modelConfigured?'<p>启用 AI 时，咨询文本、牌阵及已计算的命盘字段会发送给配置的模型服务生成解读。请勿输入敏感身份信息。</p>':''}</div></article>${dialogue}</div>
 ${!clarifying?`<div class="chips">${TOPICS.map((topic,i)=>`<button type="button" class="chip" data-action="fill-topic" data-topic="${i}">${t(topic.label)}</button>`).join('')}</div>`:''}
 <form class="composer" data-form="${clarifying?'clarify':'question'}"><label for="question">${clarifying?'想补充什么？':'想问的事'}</label><textarea id="question" name="question" rows="5" maxlength="1000" required placeholder="${clarifying?'不确定的地方也可以先放着。':'比如分开三个月的人突然联系我，又不说清楚为什么。'}">${clarifying?'':t(lastQuestion)}</textarea><button type="submit" class="btn primary">发送 <span aria-hidden="true">→</span></button></form>${clarifying?action('就按刚才的问题抽牌','skip-clarification','ghost'):''}</section>`;
}
function spread(){
 const s=state(), sp=s.spread;
 const alternatives = SPREADS.filter(x=>s.mode==='B'||x.slots?.length<=3);
 const selected=sp?.id;
 const spreadOption=x=>`<label class="spread-card"><input type="radio" name="spreadId" value="${t(x.id)}" ${x.id===selected?'checked':''} required><span class="spread-title">${t(x.name||x.label)} <small>${x.slots.length} 张${x.id===selected?' · 推荐':''}</small></span><span class="spread-slots">${x.slots.map((slot,i)=>`<span><i>${i+1}</i>${t(slot)}</span>`).join('')}</span></label>`;
 const proposal=s.dialog?.findLast?.(x=>x.role==='assistant');
 return `${steps(1)}<section class="panel">
 <div class="section-header"><div><h1>${s.mode==='A'?'准备抽牌':'按这个问题来抽牌，可以吗？'}</h1></div></div>
 <div class="chat-log"><article class="message user"><div class="message-content">${t(s.question||lastQuestion)}</div></article>
 <article class="message assistant"><div class="message-content">${t(s.reply||proposal?.content||proposal?.text||'先看看这几张牌。想改问题的话，还来得及。')}</div></article></div>
 ${s.mode==='B'?`<details><summary>这个问题我还想改一下</summary><form data-form="question" class="composer"><label for="edit-question">改成你真正想问的事</label><textarea id="edit-question" name="question" rows="4" required maxlength="1000">${t(s.question||lastQuestion)}</textarea><button type="submit" class="btn secondary">用这个问题</button></form></details>`:action('修改问题','edit-question','ghost')}
 <h2>建议抽 ${sp?.slots?.length||0} 张</h2><p>${t(sp?.name||'三张牌')} · 每个位置对应一个观察角度。</p>
 <form data-form="spread"><div class="spread-grid">${alternatives.filter(x=>x.id===selected).map(spreadOption).join('')}</div>
 <details class="spread-alternatives" ${spreadExpanded?'open':''}><summary>想换一种牌阵？</summary><div class="spread-grid">${alternatives.filter(x=>x.id!==selected).map(spreadOption).join('')}</div></details>
 <label class="check field"><input type="checkbox" name="reversed" checked> 允许抽到逆位（正、逆位各半）</label>
 <button type="submit" class="btn primary pack-submit" ${window.TarotTheme?.getTheme()==='stardew'?'data-pack="true" aria-label="按这个牌阵洗牌：拖动封口或点击撕包"':''}><span class="ritual-seal" aria-hidden="true"></span><span class="pack-action-label">按这个牌阵洗牌</span><span class="pack-visual" aria-hidden="true"><span class="pack-artwork"></span><span class="pack-card-art">${window.TarotTheme?.getTheme()==='stardew'?cardArt(null,true):''}</span><span class="pack-lid"><span class="pack-seal-art"></span><b>拉开 &rarr;</b></span><span class="pack-title">万象<br><small>THE ARCANA</small></span><span class="pack-edition">78 CARDS &nbsp; / &nbsp; 01</span></span><span class="pack-instruction" aria-hidden="true">拉动封口，或轻点撕开</span></button></form></section>`;
}
function select(){
 const s=state(); const n=s.spread?.slots?.length||1; const chosen=s.selected||[];
 return `${steps(2)}<section class="panel deck-stage"><div class="section-header"><div><h1>${n===1?"选一张牌":`选出 ${n} 张牌`}。</h1></div></div>
 <p>${s.randomChosen?'这次交给系统随机选，还可以改回手选。':'牌已经洗好。可以切开牌叠，再从中选牌；也可以直接选。'}</p>
 <div class="cut-controls">
 <div class="cut-deck"><label for="cut-position">切牌位置</label><input type="range" id="cut-position" min="1" max="77" value="${cutPosition}" ${chosen.length||s.randomChosen||s.confirmPending?'disabled':''} aria-describedby="cut-note"><output for="cut-position" id="cut-output">${cutPosition}</output></div>
 ${action('从这里切开','cut-deck','secondary',chosen.length||s.randomChosen||s.confirmPending?'disabled':'')}
 </div><p class="cut-note" id="cut-note">${s.cutOffset?'已切牌，牌序起点移动至第 '+(s.cutOffset+1)+' 张。':'切牌可选，移动牌叠起点，不会查看牌面。'}</p>
 <div class="selected-cards" aria-label="已选择的牌位">${(s.spread?.slots||['此刻']).map((slot,i)=>`<div class="selected-slot"><div class="tarot-card mini ${chosen.length>i?'is-selected':''}">${s.randomChosen||chosen.length>i?cardArt(null,true):`<span class="slot-placeholder">${i+1}</span>`}</div><small>${t(slot)}</small>${chosen.length>i&&!s.confirmPending?action("退回这张","remove-selected","ghost",`data-index="${chosen[i]}"`):""}</div>`).join('')}</div>
 <div class="deck-controls"><span class="status" aria-live="polite">${s.randomChosen?'随机抽 · '+n+' 张':'已选 '+chosen.length+' / '+n}</span><span class="status">78 张，不重复</span></div>
 <div class="card-fan" role="group" aria-label="78张塔罗牌，横向滚动查看">${(s.positions||[]).map(i=>`<button class="tarot-card ${chosen.includes(i)?'is-selected':''}" type="button" aria-label="第 ${i+1} 张牌" aria-pressed="${chosen.includes(i)}" ${s.confirmPending?'disabled':''} data-action="toggle-card" data-index="${i}">${cardArt(null,true)}</button>`).join('')}</div>
 ${s.confirmPending?'<p class="privacy-note">刚才没有收到回应。再确认一次就好，原来的牌不会换掉。</p>':''}<p class="privacy-note">手选和随机的概率一样。确认前还可以更换，确认后这副牌就定了。</p>
 <div class="actions">${action(s.randomChosen?'我还是想自己选':'让系统替我抽','choose-random','secondary',s.confirmPending?'disabled':'')}${action(s.confirmPending?'再确认一次':'选好了，翻牌','confirm-draw','primary',s.confirmPending||s.randomChosen||chosen.length===n?'':'disabled')}</div>
 </section>`;
}
function reveal(){
 const s=state(), count=s.revealed||0, n=s.cards?.length||0;
 return `${steps(2)}<section class="panel deck-stage"><div class="section-header"><div><h1>${count===n?"牌已经翻完":"看看你抽到了什么"}</h1></div><span class="status">${count}/${n}</span></div>
 <p>${count===n?'先看看牌面，再读解读。':'这几张已经选好。按顺序翻开，一张一张看。'}</p>
 <div class="card-grid reveal-grid">${s.cards.map((card,i)=>`<article class="card-reading"><button class="tarot-card ${i<count?'is-revealed':''} ${i<count&&card.orientation==='reversed'?'reversed':''}" type="button" data-action="reveal" data-card-order="${i}" ${i!==count?'disabled':''} aria-label="${i<count?t(card.name):'揭开第'+(i+1)+'张牌'}"><span class="paper-flip"><span class="paper-side paper-back">${cardArt(null,true)}</span>${i<count?`<span class="paper-side paper-front">${cardArt(card)}</span>`:''}</span></button><small>${t(card.slot||s.spread?.slots?.[i])}</small>${i<count?`<strong>${t(card.name)} · ${card.orientation==='reversed'?'逆位':'正位'}</strong><div class="collected-meta"><span aria-label="印刷版式 ${printClass(card.id)}" class="rarity-badge rarity-${printClass(card.id).toLowerCase()}">${printClass(card.id)}</span><small>${newlyCollected===card.id?'已在本地记录':'图鉴中的牌'}</small></div>`:''}</article>`).join('')}</div>
 <div class="actions">${action(count===0?'翻开第一张':count<n?'翻开下一张':'看看牌怎么说','reveal','primary')}</div>${count>0?`<p class="catalog-inline">图鉴已记录 ${collection.size}/78 张。 ${action('翻阅图鉴','catalog','ghost')}</p>`:''}</section>`;
}
function chartHTML(chart){
 if(!chart) return '';
 if(typeof chart==='string') return `<section class="result-card"><h2>生辰资料的参考</h2><p>${t(chart)}</p></section>`;
 const sign=chart.sunSign??chart.solarSign;
 const bazi=chart.bazi;
 const displayPillar=v=>typeof v==='object'&&v!==null?Object.values(v).join(''):v;
 const lines=[...(chart.notes||[]), ...(chart.missing||[]).map(x=>'暂不可计算：'+x)];
 return `<section class="result-card"><h2>生辰资料的参考</h2><p class="privacy-note">这是星座和八字的传统说法，不代表真实未来。</p>
 <dl class="chart-data"><div><dt>太阳星座</dt><dd>${t(sign||'未能确定')}</dd></div>
 ${chart.sunTheme?`<div><dt>太阳星座象征</dt><dd>${t(chart.sunTheme)}</dd></div>`:''}${bazi?Object.entries({year:'年柱',month:'月柱',day:'日柱',hour:'时柱'}).map(([k,label])=>`<div><dt>${label}</dt><dd>${t(displayPillar(bazi[k])||'未知')}</dd></div>`).join(''):''}</dl>
 ${lines.map(x=>`<p class="privacy-note">${t(x)}</p>`).join('')}${chart.method?`<details><summary>计算依据</summary><p>${t(chart.method)}</p></details>`:''}</section>`;
}
function readingTriad(read){
 if(!read.image||!read.projection||!read.action)return `<p>${t(read.text||'')}</p>`;
 return `<dl class="reading-triad"><div class="image-reading"><dt>画面</dt><dd>${t(read.image)}</dd></div><div><dt>问问自己</dt><dd>${t(read.projection)}</dd></div><div><dt>可以试试</dt><dd>${t(read.action)}</dd></div></dl>`;
}
function result(){
 const s=state(), r=s.reading;
 if(!r) return `<section class="panel"><h1>牌已就绪</h1>${action('生成解读','read','primary')}</section>`;
 const dialog = (s.dialog||[]).filter(x=>x.role==='user'||x.role==='assistant');
 return `${steps(3)}<section class="panel result-panel"><div class="section-header"><div><h1>这次抽到的牌</h1></div></div>
 <div class="summary-line"><span>你的问题</span><strong>${t(s.question)}</strong></div>
 <span class="status">${t(r.engineLabel||(r.engine==='llm'?'AI 个性化解读':'规则演示 · 未调用语言模型'))}</span>
 <div class="result-card"><h2>先说说这副牌</h2>${r.opening?`<p>${t(r.opening)}</p>`:''}<p class="reading-overall">${t(r.overall)}</p></div>
 <div class="card-grid">${s.cards.map((card,i)=>{const read=(r.cardReadings||[]).find(x=>x.id===card.id)||r.cardReadings?.[i]||{};return `<article class="card-reading result-card"><div class="tarot-card is-revealed ${card.orientation==='reversed'?'reversed':''}">${cardArt(card)}</div><span class="eyebrow">${t(card.slot||read.slot)}</span><h3>${t(card.name)} · ${card.orientation==='reversed'?'逆位':'正位'}</h3>${readingTriad(read)}</article>`}).join('')}</div>
 ${r.synthesis?`<section class="result-card"><h2>把几张牌放在一起看</h2><p>${t(r.synthesis)}</p></section>`:''}
 ${chartHTML(r.chart)}
 ${r.reflection?`<section class="result-card reflection"><h2>接下来可以做什么</h2><p>${t(r.reflection)}</p></section>`:''}
 ${s.mode==='A'?`<div class="actions">${action('拿这副牌继续聊','upgrade','primary')}${action('加上生辰资料','upgrade-profile','secondary')}</div>`:''}
 ${s.mode==='B'?`<section class="chat-panel"><h2>还有哪里想弄明白？</h2><div class="chat-log">${dialog.map(x=>`<div class="message ${x.role==='user'?'user':'assistant'}"><div class="message-content">${t(x.text||x.content||x.reply||x.message)}</div></div>`).join('')}</div><div class="chips">${(r.followups||[]).map((q,i)=>`<button class="chip" type="button" data-action="suggest-followup" data-index="${i}">${t(q)}</button>`).join('')}</div><form class="composer" data-form="followup"><label for="followup">继续问</label><textarea id="followup" name="question" rows="3" maxlength="1000" required placeholder="比如：这张逆位该怎么理解？">${t(followupQuestion)}</textarea><button type="submit" class="btn primary">发送</button></form></section>`:''}
 <div class="result-card"><h2>这次有说到你在意的地方吗？</h2><p>可跳过。评分只记录本次匿名数字。</p><div class="chips" role="group" aria-label="相关性评分">${[1,2,3,4,5].map(v=>`<button type="button" class="chip" data-action="rate" data-value="${v}" aria-pressed="${rating===v}" ${rating!==null?'disabled':''}>${v}</button>`).join('')}</div><p class="status">${rating!==null?'感谢你的反馈':'1 没说到 · 5 很贴切'}</p></div>
 <details><summary>选牌和解读是怎么来的？</summary><p>抽牌由随机程序完成，与模型、出生资料或付费无关。解读依照传统象征及你的输入，仅供娱乐与思考。</p></details>
 <div class="actions">${action('翻阅图鉴','catalog','secondary')}${action('再问一件事','new','secondary')}${action('返回首页','home','ghost')}</div></section>`;
}
function blocked(){
 const s=state();
 return `<section class="panel"><div class="section-header"><div><h1>这个问题需要现实中的支持</h1></div></div><article class="message user"><div class="message-content">${t(s.question||lastQuestion)}</div></article><article class="message assistant"><div class="message-content">${t(s.dialog?.at(-1)?.text||'这类问题不适合使用塔罗判断事实或替代现实帮助。')}</div></article><div class="actions">${action('修改问题','edit-question','primary')}${action('开启新咨询','new','ghost')}</div></section>`;
}
function collectionProgress(){
 return `<div class="catalog-progress"><span class="catalog-progress-count"><strong>${collection.size}</strong><small> / 78 已记录</small></span><progress aria-label="已记录牌数" value="${collection.size}" max="78"></progress></div>`;
}
async function openCatalog(){
 const returning=view||state().stage||'home';
 if(!catalogCards){
   const r=await fetch('/api/cards',{cache:'no-store'});
   if(!r.ok)throw Error('牌册暂时没有打开，请再试一次。');
   const data=await r.json();
   if(!Array.isArray(data.cards)||data.cards.length!==78||new Set(data.cards.map(c=>c.id)).size!==78||data.cards.some(c=>!isCardId(c.id)))throw Error('暂时无法读取完整的牌册。');
   catalogCards=data.cards;
 }
 catalogReturning=returning;view='catalog';confirmCollectionClear=false;
}
function catalog(){
 const selected= CARD_GROUPS.find(g=>g.id===catalogGroup)||CARD_GROUPS[0];
 const cards=catalogCards?.filter(c=>c.suit===selected.id)||[];
 return `<section class="panel catalog-panel"><header class="catalog-header"><div><span class="eyebrow">万象印刷档案 · 001—078</span><h1>万象牌册</h1><p>一套牌，五种画风。切换画风即可细看不同印刷版。</p></div>${collectionProgress()}</header>
 <p class="catalog-explainer">N / R / SR / SSR / UR 是图鉴版式标签：数字牌、王牌、宫廷牌及两类大阿卡那。所有牌的抽取概率相同；无需付费或解锁。记录只保存在本设备。</p>
 <div class="catalog-tabs" role="group" aria-label="选择牌花色">${CARD_GROUPS.map(g=>`<button type="button" data-action="catalog-group" data-group="${g.id}" aria-pressed="${g.id===selected.id}"><span>${g.index}</span><strong>${g.label}</strong><small>${g.total} 张</small></button>`).join('')}</div>
 <div class="catalog-section-title"><h2>${selected.label}</h2><span>${cards.filter(c=>collection.has(c.id)).length}/${selected.total} 已记录</span></div>
 ${!catalogCards?'<p role="status">正在展开牌册…</p>':`<div class="catalog-grid">${cards.map(c=>{const r=printClass(c.id);return `<article class="catalog-card ${collection.has(c.id)?'is-collected':''}" data-card-id="${t(c.id)}"><div class="catalog-card-top"><span class="catalog-index">№ ${String(catalogCards.indexOf(c)+1).padStart(2,'0')}</span><span class="rarity-badge rarity-${r.toLowerCase()}" title="印刷版式标签">${r}</span></div><div class="tarot-card catalog-art" aria-hidden="true">${cardArt(c)}</div><h3>${t(c.name)}</h3><p class="catalog-card-english">${t(c.english)}</p><p class="catalog-card-status ${collection.has(c.id)?'is-collected':''}">${collection.has(c.id)?'已记录':'尚未记录'}</p><details><summary>牌义</summary><p><strong>意象：</strong>${t(c.symbol)}</p><p><strong>正位：</strong>${t(c.upright)}</p><p><strong>逆位：</strong>${t(c.reversed)}</p></details></article>`}).join('')}</div>`}
 <div class="actions">${action('返回','catalog-return','primary')}${action('清除本地记录','catalog-clear','ghost',collection.size?'':'disabled')}</div>
 ${confirmCollectionClear?`<div class="catalog-clear-confirm" role="group" aria-label="确认清除牌册记录"><p>清除这台设备的牌册记录？已记录的牌会恢复未记录状态，不影响当前咨询。</p>${action('确定清除','catalog-clear-confirm','secondary')}${action('保留记录','catalog-clear-cancel','ghost')}</div>`:''}
 </section>`;
}
function privacy(){
 const s=state(); return `<section class="panel"><div class="section-header"><div><h1>我的资料和设置</h1></div></div><p>万象塔罗采用游客会话。本次问题与生辰资料最多保存 24 小时，可随时清除。若启用语言模型，咨询文本、所抽牌阵与已计算命盘字段会发送给配置的模型服务用于生成；请勿输入敏感身份信息。</p><div class="result-card"><h2>这次咨询</h2><p>${s.sessionId?'你还有一次没结束的咨询。':'现在没有进行中的咨询。'}</p><p>${status?.engine==='llm'?'已配置语言模型。':status?'未配置语言模型，使用规则演示。':'暂未获取语言模型配置状态。'}</p>${s.sessionId?action('返回当前咨询','resume','primary'):''}${action('清除本次问题和资料','clear','secondary',s.sessionId?'':'disabled')}</div><div class="result-card"><h2>显示偏好</h2><label class="check field"><input type="checkbox" data-action="motion" ${reducedMotion?'checked':''}> 减少动画</label></div><div class="result-card"><h2>本地图鉴记录</h2><p>仅在浏览器中保存已翻过的牌号，不保存问题、生辰、牌位、抽取顺序或日期。记录可以在牌册中单独清除。</p>${action('查看或清除牌册','catalog','secondary')}</div><div class="result-card"><h2>关于塔罗</h2><p>娱乐与自我探索，面向成年人。请勿以卡牌代替医疗、法律、投资建议或寻找失踪人员的现实行动。</p></div>${action('首页','home','ghost')}</section>`;
}
function render({focus=false}={}){
 const s=state();
 const stage=view||s.stage||'home';
 let content;
 switch(stage){case 'home':content=home();break;case 'topic':content=topic();break;case 'profile':content=profile();break;case 'intent':content=intent();break;case 'spread':content=spread();break;case 'selecting':content=select();break;case 'revealing':content=reveal();break;case 'interpreting':content=reveal();break;case 'result':content=result();break;case 'privacy':content=privacy();break;case 'catalog':content=catalog();break;case 'blocked':content=blocked();break;default:content=home();}
 main.innerHTML=`${err?`<div class="status error" role="alert">${t(err)} ${retry?action('重试','retry','secondary'):''} ${action('关闭','dismiss','ghost')}</div>`:''}${loading?`<div class="status loading" role="status"><span class="spinner" aria-hidden="true"></span>${t(pending||'请稍候…')}</div>`:''}<div class="view-content" ${loading?'inert aria-busy="true"':''}>${content}</div>`;
 document.querySelector('#app').classList.toggle('reduce-motion',reducedMotion);
 setupMotion(main);
 document.querySelectorAll('.topbar button').forEach(b=>b.disabled=loading);
 if(focus){main.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});}
}
async function run(label, fn, {focus=true,hold} = {}){
 if(loading)return;
 loading=true;pending=label;err='';retry=null;
 if(hold){
   // The moving wrapper/seal lives in a fixed visual layer. Keep its original
   // layout in place until the brief animation finishes; do not duplicate it.
   main.classList.add('ritual-playing');
   const content=main.querySelector('.view-content');
   if(content){content.inert=true;content.setAttribute('aria-busy','true');}
   document.querySelectorAll('.topbar button,#theme-select').forEach(el=>el.disabled=true);
 }else render();
 try {await fn();}catch(e){err=e?.message||'暂时无法完成，请重试。';retry=()=>run(label,fn,{focus});}
 finally {if(hold){await hold;main.classList.remove('ritual-playing');document.querySelector('#theme-select').disabled=false;}loading=false;pending='';render({focus:focus&&!err});if(shuffleRequested&&!err){shuffleRequested=false;animateShuffle(main);}else if(err)shuffleRequested=false;}
}
async function start(mode){
 await flow.start(mode);
 view='';upgradeProfile=false;profileExpanded=false;spreadExpanded=false;lastQuestion='';profileDraft={};followupQuestion='';rating=null;newlyCollected='';
}
async function submitQuestion(question){
 spreadExpanded=false;const q=String(question||'').trim(); if(!q)throw Error('请先输入想咨询的问题。');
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
document.addEventListener('toggle',e=>{
 if(e.target.classList.contains('profile-details'))profileExpanded=e.target.open;
 if(e.target.classList.contains('spread-alternatives'))spreadExpanded=e.target.open;
},true);
document.addEventListener('input',e=>{
 if(e.target.id==='cut-position'){cutPosition=Number(e.target.value);document.querySelector('#cut-output').value=String(cutPosition);}
});
document.addEventListener('change',e=>{
 if(e.target.dataset.action==='motion'){reducedMotion=e.target.checked;document.querySelector('#app').classList.toggle('reduce-motion',reducedMotion);}
 if(e.target.form?.dataset.form==='profile')restoreForm(e);
});
document.addEventListener('submit',e=>{
 const form=e.target.closest('[data-form]'); if(!form)return; e.preventDefault();if(loading)return;
 const fd=new FormData(form);
 switch(form.dataset.form){
 case 'clarify':{const answer=String(fd.get('question')||'').trim();if(answer)run('读一下你补充的话…',()=>flow.clarify(answer));break;}
 case 'question':lastQuestion=String(fd.get('question')||'');run('看看怎么问更合适…',()=>submitQuestion(lastQuestion));break;
 case 'profile':{const p={nickname:String(fd.get('nickname')||'').trim(),birthDate:String(fd.get('birthDate')||''),birthTime:fd.has('timeUnknown')?null:String(fd.get('birthTime')||'')||null,birthCity:String(fd.get('birthCity')||'').trim(),timezone:String(fd.get('timezone')||'').trim(),gender:String(fd.get('gender')||''),currentCity:String(fd.get('currentCity')||'').trim(),timeUnknown:fd.has('timeUnknown'),consent:fd.has('consent')};profileDraft=p;run('正在保存本次资料…',()=>submitProfile(p));break;}
 case 'spread':{const id=String(fd.get('spreadId')||'');const reversed=fd.has('reversed');const hold=e.submitter?.dataset.pack==='true'?animatePackOpen(e.submitter):window.TarotTheme?.getTheme()==='woodcut'?animateSeal(e.submitter?.querySelector('.ritual-seal')):undefined;run('正在洗牌…',async()=>{await flow.shuffle(id,reversed);cutPosition=39;shuffleRequested=true;view='';},{hold});break;}
 case 'followup':followupQuestion=String(fd.get('question')||'').trim();if(!followupQuestion)return;run('正在回复…',async()=>{await flow.followup(followupQuestion);followupQuestion='';});break;
 }
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-action]');if(!b||b.disabled||loading)return;
 const a=b.dataset.action; const s=state();
 switch(a){
 case 'start-a':run('准备牌组…',()=>start('A'));break;
 case 'start-b':run('准备咨询…',()=>start('B'));break;
 case 'home':view='home';err='';retry=null;render({focus:true});break;
 case 'privacy':view='privacy';err='';retry=null;render({focus:true});break;
 case 'catalog':run('展开牌册…',openCatalog);break;
 case 'catalog-group':if(CARD_GROUPS.some(g=>g.id===b.dataset.group)){catalogGroup=b.dataset.group;render();document.querySelector(`[data-action="catalog-group"][data-group="${catalogGroup}"]`)?.focus({preventScroll:true});}break;
 case 'catalog-return':view=catalogReturning==='home'?'home':catalogReturning==='privacy'?'privacy':'';confirmCollectionClear=false;render({focus:true});break;
 case 'catalog-clear':confirmCollectionClear=true;render();document.querySelector('[data-action="catalog-clear-confirm"]')?.focus();break;
 case 'catalog-clear-cancel':confirmCollectionClear=false;render();document.querySelector('[data-action="catalog-clear"]')?.focus();break;
 case 'catalog-clear-confirm':if(confirmCollectionClear){forgetCollection(deviceStorage,collection);newlyCollected='';confirmCollectionClear=false;render({focus:true});}break;
 case 'resume':view='';render({focus:true});break;
 case 'clear':case 'new':run('正在清除会话…',async()=>{await flow.reset();view='home';profileDraft={};upgradeProfile=false;lastQuestion='';followupQuestion='';rating=null;});break;
 case 'topic':{const q=TOPICS[Number(b.dataset.topic)]?.questions?.[Number(b.dataset.question)];if(q)run('准备牌阵…',()=>submitQuestion(q));break;}
 case 'fill-topic':{const input=document.querySelector('#question');if(input){input.value=TOPICS[Number(b.dataset.topic)]?.questions?.[0]||'';input.focus();}break;}
 case 'skip-profile':profileDraft={};flow.setProfile?.(null); if(upgradeProfile){run('正在补上新资料的解读…',async()=>{await flow.upgrade();rating=null;upgradeProfile=false;view='';});}else{view='intent';flow.setStage?.('intent');render({focus:true});}break;
 case 'skip-clarification':run('准备牌阵…',()=>flow.skipClarification());break;
 case 'edit-question':view=s.mode==='B'?'intent':'topic';render({focus:true});break;
 case 'cut-deck':try{flow.cut(cutPosition);err='';}catch(e){err=e.message;}render();animateCut(main);document.querySelector('[data-action="cut-deck"]')?.focus({preventScroll:true});break;
 case 'remove-selected':case 'toggle-card':{const fan=document.querySelector('.card-fan'), pos=fan?.scrollLeft||0;try{flow.toggle(Number(b.dataset.index));err=state().error||'';}catch(e){err=e.message;}render();const current=document.querySelector('.card-fan');if(current)current.scrollLeft=pos;if(state().selected.includes(Number(b.dataset.index)))animateLift(main,Number(b.dataset.index));document.querySelector(`[data-action="toggle-card"][data-index="${b.dataset.index}"]`)?.focus({preventScroll:true});break;}
 case 'choose-random':try{if(s.randomChosen){if(flow.cancelRandom)flow.cancelRandom();else{s.randomChosen=false;s.selected=[];}}else flow.chooseRandom();err='';}catch(e){err=e.message;}render();break;
 case 'confirm-draw':{const hold=window.TarotTheme?.getTheme()==='woodcut'?animateSeal(b.querySelector('.ritual-seal')):undefined;run('正在记下你选的牌…',async()=>{await flow.confirm(s.randomChosen);view='';},{hold});break;}
 case 'reveal':if(s.revealed<s.cards.length){const index=s.revealed;flow.revealNext();newlyCollected=rememberCard(deviceStorage,s.cards[index]?.id,collection)?s.cards[index].id:'';render({focus:false});animateFlip(main,index);document.querySelector('.reveal-grid + .actions [data-action="reveal"]')?.focus({preventScroll:true});}else run('正在写解读…',()=>flow.read());break;
 case 'rate':try{flow.rateRelevance(Number(b.dataset.value));rating=state().relevanceRating??Number(b.dataset.value);render();}catch(e){err=e.message;render();}break;
 case 'read':run('正在生成解读…',()=>flow.read());break;
 case 'upgrade':run('继续看这副牌…',async()=>{await flow.upgrade();rating=null;view='';});break;
 case 'upgrade-profile':upgradeProfile=true;view='profile';render({focus:true});break;
 case 'suggest-followup':{const q=s.reading?.followups?.[Number(b.dataset.index)];const input=document.querySelector('#followup');if(input&&q){input.value=q;input.focus();}break;}
 case 'retry':if(retry){const fn=retry;retry=null;fn();}break;
 case 'dismiss':err='';retry=null;render();break;
 }
});
window.addEventListener('tarot:themechange',()=>{
 // Theme changes affect decoration only. Keep unsent text, selected radio,
 // expanded sections and keyboard/scroll position even on initial SVG-load event.
 const controls=[...main.querySelectorAll('input, textarea, select')].map(el=>({value:el.value,checked:el.checked,disabled:el.disabled,selectStart:el.selectionStart,selectEnd:el.selectionEnd,selectDirection:el.selectionDirection}));
 const details=[...main.querySelectorAll('details')].map(el=>el.open);
 const focusCandidates=[...main.querySelectorAll('input, textarea, select, button, summary')];
 const active=focusCandidates.indexOf(document.activeElement);
 const scrolling=[...main.querySelectorAll('.card-fan, textarea, .chat-log')].map(el=>[el.scrollLeft,el.scrollTop]);
 const scroll=[window.scrollX,window.scrollY];
 render();
 [...main.querySelectorAll('input, textarea, select')].forEach((el,i)=>{
   const saved=controls[i];if(!saved)return;
   el.value=saved.value;
   if(el instanceof HTMLInputElement){el.checked=saved.checked;el.disabled=saved.disabled;}
   if(saved.selectStart!=null&&typeof el.setSelectionRange==='function')try{el.setSelectionRange(saved.selectStart,saved.selectEnd,saved.selectDirection);}catch{}
 });
 [...main.querySelectorAll('details')].forEach((el,i)=>{if(details[i]!==undefined)el.open=details[i];});
 [...main.querySelectorAll('.card-fan, textarea, .chat-log')].forEach((el,i)=>{if(scrolling[i]){el.scrollLeft=scrolling[i][0];el.scrollTop=scrolling[i][1];}});
 if(active>=0)[...main.querySelectorAll('input, textarea, select, button, summary')][active]?.focus({preventScroll:true});
 window.scrollTo({left:scroll[0],top:scroll[1],behavior:'instant'});
});
fetch('/api/status').then(r=>r.ok?r.json():null).then(v=>{status=v; if(!loading&&(view||state().stage)==='home')render()}).catch(()=>{});
render();
