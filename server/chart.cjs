'use strict';
const {Solar}=require('./vendor/lunar.cjs');
const {SunPosition}=require('./vendor/astronomy.cjs');

const signs=['白羊座','金牛座','双子座','巨蟹座','狮子座','处女座','天秤座','天蝎座','射手座','摩羯座','水瓶座','双鱼座'];
const signThemes=['主动尝试与行动','稳定和感官需求','沟通与多重可能','情感安全与归属','创造及自我表达','秩序和细节','平衡及协作','深度和边界','学习与探索','长期计划与责任','独立和群体','想象力与共情'];
const chineseZone='Asia/Shanghai';
const cityZone={
 '北京':chineseZone,'上海':chineseZone,'广州':chineseZone,'深圳':chineseZone,'成都':chineseZone,'杭州':chineseZone,'武汉':chineseZone,'南京':chineseZone,'重庆':chineseZone,'天津':chineseZone,'西安':chineseZone,'长沙':chineseZone,'郑州':chineseZone,'沈阳':chineseZone,'大连':chineseZone,'青岛':chineseZone,'济南':chineseZone,'厦门':chineseZone,'福州':chineseZone,'昆明':chineseZone,'哈尔滨':chineseZone,'合肥':chineseZone,'南宁':chineseZone,'海口':chineseZone,'兰州':chineseZone,'乌鲁木齐':chineseZone,'拉萨':chineseZone,'中国大陆':chineseZone,
 '香港':'Asia/Hong_Kong','澳门':'Asia/Macau','台北':'Asia/Taipei','新加坡':'Asia/Singapore','东京':'Asia/Tokyo','大阪':'Asia/Tokyo','首尔':'Asia/Seoul','伦敦':'Europe/London','巴黎':'Europe/Paris','柏林':'Europe/Berlin','纽约':'America/New_York','洛杉矶':'America/Los_Angeles','旧金山':'America/Los_Angeles','芝加哥':'America/Chicago','悉尼':'Australia/Sydney','墨尔本':'Australia/Melbourne','多伦多':'America/Toronto','温哥华':'America/Vancouver',
 'beijing':chineseZone,'shanghai':chineseZone,'chongqing':chineseZone,'guangzhou':chineseZone,'shenzhen':chineseZone,'hong kong':'Asia/Hong_Kong','taipei':'Asia/Taipei','singapore':'Asia/Singapore','tokyo':'Asia/Tokyo','london':'Europe/London','new york':'America/New_York','los angeles':'America/Los_Angeles'
};
function validZone(zone){
 if(typeof zone!=='string'||zone.length>100)return null;
 try{return new Intl.DateTimeFormat('en-US',{timeZone:zone}).resolvedOptions().timeZone;}catch{return null;}
}
function zoneFor(profile){
 const explicit=String(profile.timezone||'').trim();
 if(explicit){return validZone(explicit);}
 const city=String(profile.birthCity||'').trim().replace(/市$/,'').toLowerCase();
 return cityZone[city]||null;
}
function components(t,zone){
 const out=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'}).formatToParts(t).map(x=>[x.type,x.value]));
 return [out.year,out.month,out.day,out.hour,out.minute,out.second].map(Number);
}
function toInstant(y,m,d,h,min,zone){
 const local=Date.UTC(y,m-1,d,h,min,0), offsets=new Set();
 for(let i=-48;i<=48;i+=6){const x=new Date(local+i*3600000);const [a,b,c,e,f,g]=components(x,zone);offsets.add(Date.UTC(a,b-1,c,e,f,g)-x.getTime());}
 const choices=[...offsets].map(off=>local-off).filter(x=>components(new Date(x),zone).slice(0,5).every((v,i)=>v===[y,m,d,h,min][i]));
 return [...new Set(choices)].sort().map(x=>new Date(x));
}
function parseDate(v){
 if(typeof v!=='string'||!/^\d{4}-\d\d-\d\d$/.test(v))return null;
 const [y,m,d]=v.split('-').map(Number), dt=new Date(Date.UTC(y,m-1,d));
 if(y<1901||y>2100||dt.toISOString().slice(0,10)!==v)return null;
 return [y,m,d];
}
function getPillars(y,m,d,h,min=0){
 const x=Solar.fromYmdHms(y,m,d,h,min,0).getLunar().getEightChar();
 x.setSect(2);
 return {year:x.getYear(),month:x.getMonth(),day:x.getDay(),hour:x.getTime()};
}
function chart(profile){
 const out={available:false,sunSign:null,solarSign:null,bazi:{year:null,month:null,day:null,hour:null},notes:[],missing:[],method:'astronomy-engine 2.1.19 热带黄道；lunar-javascript 1.8.3 节气、民用时钟与零时换日',timezone:null};
 if(!profile||profile.consent!==true){out.missing.push('未明确同意处理出生资料');return out;}
 const date=parseDate(profile.birthDate);if(!date){out.missing.push('有效公历出生日期（1901–2100）');return out;}
 const [y,m,d]=date;
 const zone=zoneFor(profile);out.timezone=zone;
 const supplied=profile.timeUnknown!==true&&typeof profile.birthTime==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(profile.birthTime);
 const clock=supplied?profile.birthTime.split(':').map(Number):null;
 if(!zone)out.missing.push('可确定的出生地时区');
 if(!supplied)out.missing.push('准确出生时间');
 let times=[];
 if(clock&&zone){
   times=toInstant(y,m,d,...clock,zone);
   if(times.length!==1)out.notes.push(times.length?'出生时间处于夏令时重复时段，存在两个可能时刻。':'出生时间落在夏令时跳过的时段或不合法，不生成确定星座。');
 }else if(zone){
   // Unknown time: bracket the entire local civil date, even where midnight is unavailable.
   for(let hour=0;hour<24;hour++)times.push(...toInstant(y,m,d,hour,0,zone),...toInstant(y,m,d,hour,59,zone));
   times.sort((a,b)=>a-b);
   if(times.length>1)times=[times[0],times.at(-1)];
 }else{
   // Without a reliable zone, conservatively span UTC−12 to UTC+14, all times.
   times=[new Date(Date.UTC(y,m-1,d)-14*3600000),new Date(Date.UTC(y,m-1,d,23,59,59)+12*3600000)];
 }
 if(times.length){
   const candidates=times.map(t=>Math.floor(((SunPosition(t).elon%360+360)%360)/30));
   if(candidates.every(n=>n===candidates[0])){out.sunSign=out.solarSign=signs[candidates[0]];out.sunTheme=signThemes[candidates[0]];}
   else out.notes.push('出生时刻可能跨越黄道星座交界，不给出确定太阳星座。');
 }
 if(zone===chineseZone){
   // Package solar terms are based on UTC+8; suppress exact four pillars during mainland DST.
   if(clock&&times.length===1){
     const offset=(Date.UTC(y,m-1,d,clock[0],clock[1])-times[0].getTime())/3600000;
     if(offset===8)out.bazi=getPillars(y,m,d,...clock);
     else out.notes.push('该出生时间的历史民用偏移非 UTC+8；本版八字不处理该时区的夏令时/历史时间修正。');
   }else if(!clock){
     const offsets=times.map(t=>{const [a,b,c,h,n,s]=components(t,chineseZone);return (Date.UTC(a,b-1,c,h,n,s)-t.getTime())/3600000;});
     if(offsets.length&&offsets.every(n=>n===8)){
        const p1=getPillars(y,m,d,0),p2=getPillars(y,m,d,23,59);
        for(const key of ['year','month','day'])if(p1[key]===p2[key])out.bazi[key]=p1[key];
        out.notes.push('出生时间未知：省略时柱，节气边界不确定的年月柱也省略。');
     }else out.notes.push('历史民用时间偏移未验证，暂不计算八字。');
   }
 }else out.notes.push('八字首版只支持已确定的中国大陆 UTC+8 民用时钟，不推定境外时区或真太阳时。');
 if(zone===chineseZone)out.notes.push('八字规则：立春划年、节气划月、民用时间零时换日，不校正真太阳时。');
 out.notes.push('此处仅为传统象征体系与天文/历法数据，不能用于可靠预测。');
 out.available=Boolean(out.sunSign||Object.values(out.bazi).some(Boolean));
 return out;
}
module.exports={chart,toInstant,parseDate};
