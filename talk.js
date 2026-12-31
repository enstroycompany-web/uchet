// Понимание фраз без интернета и без ИИ: долги, возвраты, планы, даты.
const END='(?=$|[\\s,.!?])',MONTHS='январ феврал март апрел ма июн июл август сентябр октябр ноябр декабр'.split(' ');
const NUMW={один:1,одну:1,одна:1,два:2,две:2,три:3,четыре:4,пять:5,шесть:6,семь:7,восемь:8,девять:9,десять:10,полтора:1.5};
const tidy=s=>s.replace(/\s+/g,' ').replace(/^[\s,.;:–—-]+|[\s,;:–—-]+$/g,'').trim();
const norm=s=>tidy(s.replace(/миллион[а-яё]*/gi,'млн').replace(/(^|\s)(один|одну|одна|два|две|три|четыре|пять|шесть|семь|восемь|девять|десять)(?=\s+(?:д[не]|нед|мес|тыс|млн))/gi,(_,a,w)=>a+NUMW[w.toLowerCase()]));
const addDays=(s,n)=>{const[y,m,d]=s.split('-').map(Number);return iso(new Date(y,m-1,d+n))};
const addMonths=(s,n)=>{const[y,m,d]=s.split('-').map(Number),e=new Date(y,m-1+n+1,0).getDate();return iso(new Date(y,m-1+n,Math.min(d,e)))};
const term=(n,u,t)=>/^(мес|ай)/i.test(u)?addMonths(t,n):/^год|^лет/i.test(u)?addMonths(t,12*n):addDays(t,/^нед|^апта/i.test(u)?7*n:n);
const UNIT='(дн[а-яё]*|день|сут[а-яё]*|недел[а-яё]*|месяц[а-яё]*|год[а-яё]*|лет)';
// dir: 1 — дата в будущем (план, долг), -1 — в прошлом (трата)
function dates(text,today,dir){let s=' '+text+' ',date='',time='',rep='';const day=(y,m,d)=>{const x=iso(new Date(y,m,d));return +x.slice(8)===d?x:''};
 const take=(re,f)=>{const m=s.match(re);if(!m)return false;const r=f(m);if(r===false)return false;s=s.slice(0,m.index)+' '+s.slice(m.index+m[0].length);return true};
 const[Y,M]=today.split('-').map(Number);
 const nearest=(m,d,y)=>{if(y)return day(y,m,d);for(const k of dir>0?[0,1]:[0,-1]){const x=day(Y+k,m,d);if(x&&(dir>0?x>=today:x<=today))return x}return day(Y,m,d)};
 const inMonth=d=>{for(let k=0;k<3;k++){const x=day(Y,M-1+k*dir,d);if(x&&(dir>0?x>=today:x<=today))return x}return''};
 take(new RegExp('\\sкажд(?:ый|ого|ое)\\s+месяц(?:а)?'+END,'i'),()=>{rep='month'});
 take(new RegExp('\\s(?:(кажд[а-яё]+)\\s+)?(\\d{1,2})(?:-?го|-?е)?\\s+числ[а-яё]*'+END,'i'),m=>{date=inMonth(+m[2]);if(m[1])rep='month';return!!date});
 if(!date)take(new RegExp('\\s(?:до|к|на|с)?\\s*(\\d{1,2})(?:-?го|-?е)?\\s+('+MONTHS.join('|')+')[а-яё]*(?:\\s+(20\\d\\d))?'+END,'i'),m=>{date=nearest(MONTHS.indexOf(m[2].toLowerCase()),+m[1],+m[3]||0);return!!date});
 if(!date)take(new RegExp('\\s(?:до|к|на)?\\s*(\\d{1,2})\\.(\\d{1,2})(?:\\.(20\\d\\d|\\d\\d))?'+END),m=>{if(+m[2]<1||+m[2]>12)return false;date=nearest(+m[2]-1,+m[1],m[3]?+m[3]<100?2000+ +m[3]:+m[3]:0);return!!date});
 if(!date)take(new RegExp('\\s(?:до\\s+|на\\s+)?(позавчера|вчера|сегодня|послезавтра|завтра|бүгін|кеше|ертең)'+END,'i'),m=>{date=addDays(today,{позавчера:-2,вчера:-1,кеше:-1,сегодня:0,бүгін:0,завтра:1,ертең:1,послезавтра:2}[m[1].toLowerCase()])});
 if(!date&&dir>0)take(new RegExp('\\sчерез\\s+(?:(\\d+)\\s+)?'+UNIT+END,'i'),m=>{date=term(+m[1]||1,m[2],today)});
 if(!date)take(/\s(?:в|во|до)\s+(понедельник|вторник|сред[ауы]|четверг|пятниц[ауы]|суббот[ауы]|воскресень[ея])(?:а)?(?=$|[\s,.!?])/i,m=>{const k=['вос','пон','вто','сре','чет','пят','суб'].indexOf(m[1].slice(0,3).toLowerCase()),[y,mm,d]=today.split('-').map(Number),c=new Date(y,mm-1,d).getDay();let n=(k-c+7)%7;date=addDays(today,dir>0?n||7:n?n-7:0)});
 if(dir>0)take(new RegExp('\\sв\\s+(\\d{1,2})(?:[:.\\s](\\d\\d)(?!\\d))?(?:\\s*час[а-яё]*)?(?:\\s+(утра|дня|вечера|ночи))?'+END,'i'),m=>{let h=+m[1];const p=(m[3]||'').toLowerCase();if((p==='дня'||p==='вечера')&&h<12)h+=12;if(h>23||+(m[2]||0)>59)return false;time=pad(h)+':'+(m[2]||'00')});
 return{date,time,rep,rest:tidy(s)}}
const MONEY=/(\d{1,3}(?:\s\d{3})+|\d+(?:[.,]\d+)?)\s*(к(?![а-яё])|тыс(?:яч[аи]?)?\.?|тыщ[аи]?|млн\.?)?\s*(?:₸|тенге|тг\.?)?(?=$|[\s,.!?])/i;
const money=s=>{const m=s.match(MONEY);if(!m)return null;const v=num(m[1]+(m[2]?' '+m[2]:''));return v>0?{v,rest:tidy(s.slice(0,m.index)+' '+s.slice(m.index+m[0].length))}:null};
const cap=s=>s.split(' ').map(w=>w?w[0].toUpperCase()+w.slice(1):w).join(' ');
const uncase=(w,k)=>{const l=w.toLowerCase();if(w.length<4)return w;if(k==='dat'){if(l.endsWith('у'))return w.slice(0,-1);if(l.endsWith('ю'))return w.slice(0,-1)+'й';if(l.endsWith('е'))return w.slice(0,-1)+'а'}
 if(k==='gen'){if(l.endsWith('а'))return w.slice(0,-1);if(l.endsWith('я'))return w.slice(0,-1)+'й';if(/[ыи]$/.test(l))return w.slice(0,-1)+'а'}return w};
const FILL=new RegExp('(^|\\s)(?:у\\s+меня|меня|мне|мой|деньг[а-яё]*|денег|в\\s+долг|взаймы|долг[а-яё]*|сумм[а-яё]*|на|до|в|все|всё|полностью|его|ему|ей)(?=$|\\s)','gi');
function person(s,k,known=[]){let p=tidy(s);for(let i=0;i<3;i++)p=tidy(p.replace(FILL,' '));p=p.replace(/[^A-Za-zА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі .-]/g,'').trim();if(!p)return'';
 const l=p.toLowerCase(),hit=known.find(n=>n.toLowerCase()===l)||known.find(n=>{const a=n.toLowerCase().split(' ')[0],b=l.split(' ')[0],q=Math.max(3,a.length-1);return a.slice(0,q)===b.slice(0,q)&&Math.abs(a.length-b.length)<=2});
 return hit||cap(p.split(' ').slice(0,3).map(w=>k?uncase(w,k):w).join(' '))}
const isQ=s=>/\?\s*$/.test(s)||/^(сколько|кто|какая|какой|какие|покажи|где|қанша|кім)(\s|$)/i.test(s);
// null — это не долг и не план
function talk(raw,today,theirs=[],mine=[]){let s=norm(raw),tel='';
 s=tidy(s.replace(/(?:\+7|(?<!\d)8|(?<!\d)7)[\s(-]*\d{3}[\s)-]*\d{3}[\s-]*\d\d[\s-]*\d\d(?!\d)/,m=>{tel=m.trim();return' '}));
 const known=[...theirs,...mine],back=/(^|\s)(вернул[аи]?|отдал[аи]?|возвратил[аи]?|қайтарды)(\s|$)/i.test(s),lend=/(^|\s)(долг[а-яё]*|взаймы|одолжил[аи]?|занял[аи]?|должен|должна|должны|қарыз[а-яё]*)(\s|$)/i.test(s);
 if(back){const a=money(s),r=a?a.rest:s,m=r.match(/^(.*?)(?:^|\s)(?:вернул[аи]?|отдал[аи]?|возвратил[аи]?)(?:\s+(.*))?$/i);
  if(m){const L=tidy(m[1]||''),R=tidy(m[2]||''),my=!L||/^я$/i.test(L),list=my?mine:theirs,who=my?person(R,'dat',list):person(L,'',list);
   if(who&&(lend||list.includes(who)))return{debts:[],paid:[{who,amount:a?a.v:0,mine:my}],tasks:[]}}}
 if(lend&&!back){let due='',q=' '+s+' ';const g=q.match(new RegExp('\\sна\\s+(?:(\\d+)\\s+)?'+UNIT+END,'i'));if(g){due=term(+g[1]||1,g[2],today);q=q.replace(g[0],' ')}
  if(!due){const w=dates(tidy(q),today,1);if(w.date){due=w.date;q=w.rest}}
  const a=money(tidy(q));if(!a)return{ask:'Напишите имя и сумму, например: «Хайдар взял в долг 300 тысяч на 3 дня».'};
  const r=a.rest;let m,who='',my=false;
  if((m=r.match(/(?:^|\s)у\s+(?!меня)(.+)$/i))&&/(^|\s)(я|взял|занял|взяли|заняли|должен)(\s|$)/i.test(r)){my=true;who=person(m[1].replace(/(^|\s)(взял|занял)[аи]?(\s|$)/i,' '),'gen',known)}
  else if(m=r.match(/^я\s+(?:должен|должна)\s*(.*)$/i)){my=true;who=person(m[1],'dat',known)}
  else if(m=r.match(/^(?:я\s+)?(?:дал|одолжил|занял)[аи]?\s+(.*)$/i))who=person(m[1],'dat',known);
  else if(m=r.match(/^(.+?)\s+(?:взял|занял|должен|должн|одолжил)[а-я]*(?:\s|$)/i))who=person(m[1],'',known);
  else if((m=r.match(/^(?:должен|должна)\s+(.*)$/i))){my=true;who=person(m[1],'dat',known)}
  if(!who||/^я$/i.test(who))return{ask:'Не понял имя. Напишите так: «Хайдар взял в долг 300 тысяч на 3 дня» или «я взял в долг у Асхата 100 тысяч».'};
  return{debts:[{who,tel,amount:a.v,due,mine:my}],paid:[],tasks:[]}}
 if(/(^|\s)(напомн|встреч|созвон|позвон|заплатить|оплатить|купить|надо|нужно|не забыть|кажд|завтра|послезавтра|через)/i.test(s)&&!/(^|\s)сдал/i.test(s)){const w=dates(s,today,1);let t=tidy(w.rest.replace(/^(напомни(?:ть|те)?|напоминание|надо|нужно|не забыть)(\s+мне)?(\s+что)?\s*/i,''));
  if(!t)return{ask:'Напишите, о чём напомнить, например: «завтра в 15:00 встреча с клиентом».'};
  return{debts:[],paid:[],tasks:[{text:t[0].toUpperCase()+t.slice(1),due:w.date||(w.time||w.rep?today:''),time:w.time,rep:w.rep,kind:/встреч|созвон/i.test(t)?'meet':'todo'}]}}
 return null}
if(typeof module!=='undefined')module.exports={dates,talk,money,norm,isQ,tidy};
