'use strict';
const fs=require('node:fs');
const path=require('node:path');
const raw=fs.readFileSync(path.join(__dirname,'../data/cards.txt'),'utf8').split('\n').filter(x=>x.trim()&&!x.startsWith('#'));
const cards=raw.map(line=>{
 const [id,name,english,symbol,u,r,relationship,time,choice,self]=line.split('|');
 const [suit,rank]=id.split('_');
 const context={relationship,time,choice,self};
 return {id,name,english,suit:suit.toLowerCase(),rank,symbol,upright:u,reversed:r,context,source:'MVP 原创简要要义；基于传统 RWS 塔罗常见象征（未复制牌面或解说文本）',version:'knowledge-v1'};
});
if(cards.length!==78||new Set(cards.map(c=>c.id)).size!==78)throw new Error('牌义库需恰好78张唯一牌');
const byId=new Map(cards.map(c=>[c.id,c]));
const spreads=[
 {id:'single',name:'灵感单张',slots:['此刻的主题与提醒']},
 {id:'time',name:'时序三张',slots:['过去的影响','当下状态','可能的方向']},
 {id:'relationship',name:'关系三张',slots:['我的期待','互动模式','可尝试的方向']},
 {id:'choice',name:'选择三张',slots:['选项 A 的考虑点','选项 B 的考虑点','判断标准']},
 {id:'self',name:'自我三张',slots:['当前感受','需要留意的部分','可采取的行动']},
 {id:'five',name:'综合五张',slots:['现状','资源','挑战','可行行动','综合方向']}
];
const getSpread=id=>spreads.find(s=>s.id===id);
const getCard=id=>byId.get(id);
function retrieve(id,orientation,topic){
 const card=getCard(id);
 if(!card)throw new Error('未知牌');
 const kw=card[orientation];
 const scene=card.context[topic]||card.context.self;
 return {...card,orientation,keywords:kw.split('、'),guidance:orientation==='reversed'?`从「${scene}」检视哪些部分受阻、过量或尚未准备好；以「${kw}」为象征线索。`:`在「${scene}」中考虑「${kw}」带来的视角，不替代现实证据。`};
}
module.exports={cards,spreads,getSpread,getCard,retrieve};
