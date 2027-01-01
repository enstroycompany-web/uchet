// Понимание фраз без интернета и без ИИ: долги, возвраты, планы, даты.
const END='(?=$|[\\s,.!?])',MONTHS='январ феврал март апрел ма июн июл август сентябр октябр ноябр декабр'.split(' ');
const NUMW={один:1,одну:1,одна:1,два:2,две:2,три:3,четыре:4,пять:5,шесть:6,семь:7,восемь:8,девять:9,десять:10,полтора:1.5};
const tidy=s=>s.replace(/\s+/g,' ').replace(/^[\s,.;:–—-]+|[\s,;:–—-]+$/g,'').trim();
// Числа словами (так пишет диктовка): «двадцать пять тысяч пятьсот» → 25500, «елу мың» → 50000
const WN=(()=>{const o={};const a=(s,f)=>s.split(' ').forEach((w,i)=>o[w]=f(i));a('один два три четыре пять шесть семь восемь девять десять одиннадцать двенадцать тринадцать четырнадцать пятнадцать шестнадцать семнадцать восемнадцать девятнадцать',i=>i+1);o.одна=o.одну=1;o.две=2;
 a('двадцать тридцать сорок пятьдесят шестьдесят семьдесят восемьдесят девяносто',i=>20+i*10);a('сто двести триста четыреста пятьсот шестьсот семьсот восемьсот девятьсот',i=>(i+1)*100);
 a('бір екі үш төрт бес алты жеті сегіз тоғыз он жиырма отыз қырық елу алпыс жетпіс сексен тоқсан',i=>i<10?i+1:(i-8)*10);return o})(),WS={жүз:100,тысяча:1e3,тысячи:1e3,тысяч:1e3,тысячу:1e3,мың:1e3,миллион:1e6,миллиона:1e6,миллионов:1e6};
function words(s){const W=s.split(/(\s+)/),out=[];for(let i=0;i<W.length;i++){let k=i,tot=0,cur=0,n=0,big=0,sc=0,last=1e9,end=i,tail='',half=false;
  for(;k<W.length;k+=2){const m=/^(.*?)([.,!?]*)$/.exec(W[k].toLowerCase()),w=m[1];if(k%2)break;let v;
   if(/^\d{1,3}$/.test(w)&&(n===0||sc>=1e3&&cur===0)){cur=+w;last=1;v=1}
   else if(Object.hasOwn(WN,w)){const x=WN[w],r=x>=100?100:x>=10&&(x%10===0&&x>10||x===10&&w==='он')?10:1;if(r>=last)break;if(x>10&&x<20&&last<=10)break;cur+=x;last=r;v=1}
   else if(w==='полтора'&&!n){cur=1.5;half=true;last=1;v=1}
   else if(w==='половиной'){break}
   else if(Object.hasOwn(WS,w)){const x=WS[w];if(x===100){if(last!==1&&n||cur>9)break;cur=(cur||1)*100;last=100;v=1}else{if(sc&&x>=sc||!n&&x===1e6&&!/^миллион$/.test(w))break;tot+=(cur||1)*x;cur=0;sc=x;last=1e9;v=1;big=1}}
   if(!v)break;n++;end=k;tail=m[2];if(tail){k+=2;break}}
  const val=tot+cur,first=W[i].toLowerCase().replace(/[.,!?]+$/,'');
  if(n&&(big&&!(n===1&&/^\d/.test(first))||!big&&n>1&&!/^\d/.test(first)||!big&&n===1&&val>=11&&!/^\d/.test(first))){out.push(String(val)+tail);i=end}else out.push(W[i])}return out.join('')}
// «обед 3000 такси 1200» без запятых → отдельные записи
const commas=s=>s.replace(/(\d(?:[\d\s]*\d)?(?:[.,]\d+)?(?:\s*(?:к(?![а-яё])|тыс[а-яё]*\.?|тыщ[аи]?|мың|млн))?(?:\s*(?:₸|тенге|теңге|тг\.?))?)\s+(?:(?:и|және|мен|потом|ещё|еще)\s+)?(?!(?:к|тыс[а-яё.]*|тыщ[аи]?|мың|млн|тенге|теңге|тг|₸)(?:[\s.,]|$))(?=[а-яёәғқңөұүһіa-z]{2,})/gi,'$1, ');
const norm=s=>tidy(kz(words(tidy(s).replace(/[.!]+$/,'').replace(/(\d|тенге|теңге|тысяч[аи]?|мың)\.\s+(?=[а-яёәғқңөұүһі]{2})/gi,'$1, '))).replace(/миллион[а-яё]*/gi,'млн').replace(/(^|\s)(один|одну|одна|два|две|три|четыре|пять|шесть|семь|восемь|девять|десять)(?=\s+(?:д[не]|нед|мес|тыс|млн))/gi,(_,a,w)=>a+NUMW[w.toLowerCase()]));
// Казахские даты, время и числа переводим в знакомый программе вид. Эти слова всё равно убираются из текста записи.
const KN={бір:1,екі:2,үш:3,төрт:4,бес:5,алты:6,жеті:7,сегіз:8,тоғыз:9,он:10},KM='қаңтар ақпан наурыз сәуір мамыр маусым шілде тамыз қыркүйек қазан қараша желтоқсан'.split(' '),RM='января февраля марта апреля мая июня июля августа сентября октября ноября декабря'.split(' ');
const KD={дүйсенбі:'понедельник',сейсенбі:'вторник',сәрсенбі:'среду',бейсенбі:'четверг',жұма:'пятницу',сенбі:'субботу',жексенбі:'воскресенье'},KP={таңғы:'утра',түскі:'дня',кешкі:'вечера',түнгі:'ночи'},KU={күн:'день',апта:'неделю',ай:'месяц',жыл:'год'};
// Казахские слова, набранные русскими буквами
const FOLD=[['карыз(?=[а-яғқңі]*)','қарыз'],['қарызга','қарызға'],['кайтар','қайтар'],['мын(?![а-яё])','мың'],['ертен(?=$|\\s|г)','ертең'],['буг[иі]н','бүгін'],['канша','қанша'],['маган','маған'],['тамак','тамақ'],['жалакы','жалақы'],['кунге','күнге'],['кун(?![а-яё])','күн'],['аптага','аптаға'],['айга(?![а-яё])','айға'],['п[аә]тер','пәтер'],['д[аә]р[иі](?=$|\\s|г|х|қ)','дәрі'],['азык','азық'],['тулик','түлік'],['тускі|туски','түскі'],['колма-?\\s?кол','қолма-қол'],['жалга\\s+бер','жалға бер'],['жинакка','жинаққа'],['жинак','жинақ'],['сагат','сағат'],['тамақка','тамаққа']];
function kz(t){const r=(re,f)=>{t=t.replace(new RegExp(re,'gi'),f)},B='(^|\\s)',KE='(?=$|[\\s,.!?])',low=x=>x.toLowerCase();
 for(const[k,v]of FOLD)r('(^|[\\s\\d-])(?:'+k+')',(m,a)=>a+(/[А-ЯЁӘҚ]/.test(m.trim()[0]||'')?v[0].toUpperCase()+v.slice(1):v));if(!/\d/.test(t)&&/қарыз/i.test(t))r(B+'ким(ге)?'+KE,(_,a,g)=>a+'кім'+(g||''));
 r(B+'('+Object.keys(KN).join('|')+')(?=\\s+(?:күн|апта|ай(?:ға|дан|\\s)|жыл|мың|млн|миллион))',(_,a,w)=>a+KN[low(w)]);
 r(B+'(таңғы|түскі|кешкі|түнгі)\\s+(?:сағат\\s+)?(\\d{1,2})(?::(\\d\\d))?\\s*-?\\s*(?:де|да|те|та)'+KE,(_,a,p,h,m)=>`${a}в ${h}${m?':'+m:''} ${KP[low(p)]}`);
 r(B+'сағат\\s+(\\d{1,2})(?:[:.](\\d\\d))?(?:\\s*-?\\s*(?:де|да|те|та|ге|ға|ке|қа))?'+KE,(_,a,h,m)=>`${a}в ${h}${m?':'+m:''}`);
 r(B+'(\\d{1,2})(?::(\\d\\d))?\\s*-\\s*(?:де|да|те|та)'+KE,(_,a,h,m)=>`${a}в ${h}${m?':'+m:''}`);r(B+'(\\d{1,2}):(\\d\\d)\\s*(?:де|да|те|та)'+KE,(_,a,h,m)=>`${a}в ${h}:${m}`);
 r(B+'(?:әр\\s+айдың|ай\\s+сайын|әр\\s+ай(?:да)?)\\s+(\\d{1,2})(?:\\s*-?\\s*[шс]?[іы](?:не|на|нде|нда)?(?:\\s+(?:күні|жұлдызында))?|\\s+(?:күні|жұлдызында))'+KE,'$1каждое $2 число');
 r(B+'(\\d{1,2})\\s*-?\\s*с?[іы](?:не|на|нде|нда)?\\s+күні'+KE,'$1$2 числа');r(B+'(?:ай\\s+сайын|әр\\s+ай(?:да)?)'+KE,'$1каждый месяц');
 r(B+'(\\d{1,2})(?:\\s*-?\\s*[шс]?[іы])?\\s+('+KM.join('|')+')[а-яғқңі]*(?:\\s+(?:күні|дейін))?'+KE,(_,a,d,m)=>`${a}${d} ${RM[KM.indexOf(low(m))]}`);
 r(B+'('+KM.join('|')+')[нтд][ыі]ң\\s+(\\d{1,2})(?:\\s*-?\\s*[а-яі]{1,5})?(?:\\s+(?:күні|дейін))?'+KE,(_,a,m,d)=>`${a}${d} ${RM[KM.indexOf(low(m))]}`);
 r(B+'(\\d{1,2}\\.\\d{1,2}(?:\\.\\d{2,4})?)\\s*-?\\s*(?:ға|ге|қа|ке|де|да|не|на)(?:\\s+дейін)?'+KE,'$1$2');
 r(B+'(?:(\\d+)\\s+)?(күн|апта|ай|жыл)(?:нан|нен|дан|ден)\\s+(?:кейін|соң)'+KE,(_,a,n,u)=>`${a}через ${n||1} ${KU[low(u)]}`);
 for(const[k,v]of[['бүрсігүні|арғы\\s+күні','послезавтра'],['алдыңғы\\s+күні|алдыңгүні','позавчера'],['ертең(?:ге)?(?:\\s+дейін)?','завтра'],['бүгін(?:ге)?(?:\\s+дейін)?','сегодня'],['кеше','вчера']])r(B+'(?:'+k+')'+KE,'$1'+v);
 r(B+'(дүйсенбі|сейсенбі|сәрсенбі|бейсенбі|жексенбі|сенбі|жұма)(?:(?:де|да|ге|ға)(?:\\s+дейін)?|\\s+күні(?:не)?(?:\\s+дейін)?)'+KE,(_,a,d)=>`${a}в ${KD[low(d)]}`);
 r('(\\d|мың|млн|миллион|теңге)\\s*-?\\s*(?:ға|ге|қа|ке|нан|нен|тан|тен|дан|ден|ны|ні|ды|ді|ты|ті)'+KE,'$1');
 return t}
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
 if(dir>0){const PD={утром:'утра',днём:'дня',днем:'дня',вечером:'вечера',ночью:'ночи'};s=s.replace(/(\s)(утром|дн[её]м|вечером|ночью)\s+(?:в\s+(\d{1,2})(?::(\d\d))?|(\d{1,2}):(\d\d))(?=$|[\s,.!?])(?!\s*\d)/i,(_,b,p,h,m,h2,m2)=>`${b}в ${h||h2}${(m||m2)?':'+(m||m2):''} ${PD[p.toLowerCase()]}`).replace(/(^|\s)(?<!(?:^|\s)в\s)(\d{1,2}):(\d\d)(?=$|[\s,.!?])/,(_,b,h,m)=>`${b}в ${h}:${m}`)}
 if(dir>0)take(new RegExp('\\sв\\s+(\\d{1,2})(?:[:.\\s](\\d\\d)(?!\\d))?(?:\\s*час[а-яё]*)?(?:\\s+(утра|дня|вечера|ночи))?'+END,'i'),m=>{let h=+m[1];const p=(m[3]||'').toLowerCase();if((p==='дня'||p==='вечера')&&h<12||!p&&!m[2]&&h>0&&h<7)h+=12;if(h>23||+(m[2]||0)>59)return false;time=pad(h)+':'+(m[2]||'00')});
 return{date,time,rep,rest:tidy(s)}}
const MONEY=/(\d{1,3}(?:\s\d{3})+|\d+(?:[.,]\d+)?)\s*(к(?![а-яё])|тыс(?:яч[аи]?)?\.?|тыщ[аи]?|мың|млн\.?)?\s*(?:₸|тенге|теңге|тг\.?)?(?=$|[\s,.!?])/i;
const money=s=>{const m=s.match(MONEY);if(!m)return null;const v=num(m[1]+(m[2]?' '+m[2]:''));return v>0?{v,rest:tidy(s.slice(0,m.index)+' '+s.slice(m.index+m[0].length))}:null};
const cap=s=>s.split(' ').map(w=>w?w[0].toUpperCase()+w.slice(1):w).join(' ');
const uncase=(w,k)=>{const l=w.toLowerCase();if(w.length<4)return w;if(k==='dat'){if(l.endsWith('у'))return w.slice(0,-1);if(l.endsWith('ю'))return w.slice(0,-1)+'й';if(l.endsWith('е'))return w.slice(0,-1)+'а'}
 if(k==='gen'){if(l.endsWith('а'))return w.slice(0,-1);if(l.endsWith('я'))return w.slice(0,-1)+'й';if(/[ыи]$/.test(l))return w.slice(0,-1)+'а'}return w};
const FILL=new RegExp('(^|\\s)(?:у\\s+меня|меня|мне|мой|деньг[а-яё]*|денег|в\\s+долг|взаймы|долг[а-яё]*|сумм[а-яё]*|на|до|в|все|всё|полностью|его|ему|ей)(?=$|\\s)','gi');
function person(s,k,known=[]){let p=tidy(s);for(let i=0;i<3;i++)p=tidy(p.replace(FILL,' '));p=p.replace(/[^A-Za-zА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі .-]/g,'').trim();if(!p)return'';
 const l=p.toLowerCase(),hit=known.find(n=>n.toLowerCase()===l)||known.find(n=>{const a=n.toLowerCase().split(' ')[0],b=l.split(' ')[0],q=Math.max(3,a.length-1);return a.slice(0,q)===b.slice(0,q)&&Math.abs(a.length-b.length)<=2});
 return hit||cap(p.split(' ').slice(0,3).map(w=>k?uncase(w,k):w).join(' '))}
const isQ=s=>/\?\s*$/.test(s)||/^(сколько|кто|кому|у\s+кого|какая|какой|какие|покажи|где)(\s|$)/i.test(s)||/(^|\s)(қанша|кім|кімге|кімнен)(\s|$)/i.test(s);
const KF=/(^|\s)(?:мен|біз|маған|менен|менің|оған|одан|ақша|ақшаны|ақшасын|бәрін|барлығын|толық|түгел|бөлігін|қарыз|қарызға|қарызын|қарызы|қарызды|қарызбын|қарызбыз|қарыздар|қарызым|алды|алдым|алдық|алған|берді|бердім|бердік|беріп|алып|қайтарды|қайтардым|қайтардық|қайтарып|болды|болып|тұр|бар|екен|керек|беруім|беруі|береді|беремін|қайтарады|қайтарамын|қайтаруы|сұрап|дейін)(?=$|\s)/gi;
const kcase=w=>w.length<5?w:w.replace(/(?:[нтд][ае]н|[ғг][ае]|[қк][ае]|[нтд][ыі]ң)$/i,'')===w?w.replace(/([аеіыу]м)[ае]$/i,'$1'):w.replace(/(?:[нтд][ае]н|[ғг][ае]|[қк][ае]|[нтд][ыі]ң)$/i,'');
// Долги по-казахски: «Асхат 50 000 қарызға алды 3 күнге», «мен Асхаттан 100 мың қарызға алдым»
function ktalk(s,tel,today,theirs,mine){const back=/(^|\s)(қайтар(ды|дым|дық)|қайтарып\s+(берді|бердім|алдым))(?=$|[\s,.!])/i.test(s),my=back?/қайтард[ыі][мқ]|қайтарып\s+бердім/i.test(s):/қарызбын|қарызбыз|қарыздармын|қарызым|алдым|алдық/i.test(s),list=back?(my?mine:theirs):[...theirs,...mine];
 const name=(r,c)=>{let p=tidy(r.replace(/[,.;!]/g,' '));for(let i=0;i<4;i++)p=tidy(p.replace(KF,' '));const same=list.find(n=>n.toLowerCase()===p.toLowerCase());if(same||!p)return same||'';if(c){const a=p.split(' ').slice(0,3);a.push(kcase(a.pop()));p=a.join(' ')}return person(p,'',list)};
 if(back){const a=money(s),who=name(a?a.rest:s,my||/қайтарып\s+алдым/i.test(s));return who&&(/қарыз/i.test(s)||list.includes(who))?{debts:[],paid:[{who,amount:a?a.v:0,mine:my}],tasks:[]}:null}
 let q=' '+s+' ',due='';const g=q.match(/\s(?:(\d+)\s+)?(күн|апта|ай|жыл)(?:ға|ге)(?:\s+дейін)?(?=\s|[,.!])/i);if(g){due=term(+g[1]||1,KU[g[2].toLowerCase()],today);q=q.replace(g[0],' ')}
 if(!due){const w=dates(tidy(q),today,1);if(w.date){due=w.date;q=w.rest}}
 const a=money(tidy(q));if(!a)return{ask:'Не хватает суммы. Допишите её, например: «Данияр взял в долг 300 тысяч на 3 дня».'};
 const who=name(a.rest,my||/берд[іi][мк]/i.test(s)||/қарызы(\s|$)/i.test(s));
 if(!who)return{ask:'Не понял имя. Напишите так: «Данияр взял в долг 300 тысяч на 3 дня» или «я взял в долг у Асхата 100 тысяч».'};
 return{debts:[{who,tel,amount:a.v,due,mine:my}],paid:[],tasks:[]}}
// Платежи каждый месяц: «каждый месяц 5 числа зарплата Ерлану 200 000, 10 числа аренда помещения 300 000»
function regular(text,today){const t=text.replace(/ежемесячно/gi,'каждый месяц').replace(/(^|\s)(\d{1,2})\s*-?\s*(?:го|е)(?=\s|$|,)(?!\s*числ)/gi,'$1$2 числа');const n=norm(t);if(!/кажд[а-яё]+\s+(месяц|\d{1,2}(-?[а-яё]{1,2})?\s+числ)/i.test(n)||/(^|\s)(получа|приход|поступа|долг|қарыз|взял)/i.test(n))return null;
 const out=[];let b='';for(const p of n.split(/\n|;|,\s+/)){b=b?b+' '+p:p;const f=dates(b.replace(/(^|\s)каждый\s+месяц(?=$|\s)/gi,' '),today,1),m=money(f.rest);if(f.date&&m&&m.v>=100){const name=tidy(m.rest.replace(/(^|\s)(надо|нужно|платить|заплатить|оплатить|оплачивать|плачу|оплата|за|и|ещё|еще|это|напомни|напоминай|төлеу|керек)(?=$|\s)/gi,' ').replace(/(^|\s)(надо|нужно|платить|заплатить|за|и)(?=$|\s)/gi,' '));out.push({name:name?name[0].toUpperCase()+name.slice(1):'Платёж',amount:m.v,day:+f.date.slice(8)});b=''}}
 if(!out.length)return null;return{pays:out,left:b}}
// Список работников: «1. Ерлан 350000 + бонус 5 го числа». По одному в строке или через запятую
const ORD={перв:1,втор:2,трет:3,четв:4,пят:5,шест:6,седьм:7,восьм:8,девят:9,десят:10,пятнадцат:15,двадцат:20};
// Остаток на счёте: «утром каспи 360 706», «на каспи 200 000». Любое другое слово значит, что это обычная запись
function balance(text){const s=norm(text),m=/\d/.test(s)&&!/\n/.test(text.trim())?money(text.replace(/(\d)\s+(?=\d{3}(?!\d))/g,'$1').replace(/₸|тенге|теңге/gi,' ')):null;if(!m||m.v<1||/\d/.test(m.rest))return null;const W=m.rest.toLowerCase().replace(/[^a-zа-яёәғқңөұүһі ]/g,' ').split(/\s+/).filter(Boolean);
 if(!W.length||!W.every(w=>/^(на|в|у|меня|мен|менің|моя|мой|моём|моем|каспи[а-яё]*|kaspi|gold|голд|карт[аеуы]|картада|сч[её]т[еу]?|шотта|шотымда|утром|утра|сегодня|сейчас|теперь|было|есть|стоит|лежит|всего|остат[а-яё]*|остал[а-яё]*|баланс[а-яё]*|денег|деньги|тг|таңертең|таңғы|бүгін|қазір|бар|болды|қалды|қалдық|қалдығы|ақша)$/.test(w))||!W.some(w=>/^(каспи|kaspi|карт|сч[её]т|шот|остат|баланс|қалдық)/.test(w)))return null;return{amount:m.v,morning:W.some(w=>/^(утр|было|таңертең|таңғы|болды)/.test(w))}}
const PAYW=/(^|[\s.,+:;)(])(зп|з\/п|зарплат[а-яё]*|оклад[а-яё]*|аванс[а-яё]*|бонус[а-яё]*|kpi|кпи|преми[а-яё]*|жалақы[а-яғқңіөұү]*|айлық[а-яғқңіөұү]*|сыйақы[а-яғқңіөұү]*|сыйлықақы[а-яғқңіөұү]*)(?=$|[\s.,+:;)(])/gi;
const NOTWHO=/^(мо[йяеё]|мо[юи]|моя|мне|нам|наш[аие]?|сегодня|вчера|завтра|позавчера|пришл[аои]|приш[её]л|основн[а-яё]*|перв[а-яё]*|втор[а-яё]*|трет[а-яё]*|част[а-яё]*|половин[а-яё]*|остат[а-яё]*|январ[а-яё]*|феврал[а-яё]*|март[а-яё]*|апрел[а-яё]*|ма[йяе]|июн[а-яё]*|июл[а-яё]*|август[а-яё]*|сентябр[а-яё]*|октябр[а-яё]*|ноябр[а-яё]*|декабр[а-яё]*|қаңтар|ақпан|наурыз|сәуір|мамыр|маусым|шілде|тамыз|қыркүйек|қазан|қараша|желтоқсан|kaspi|каспи[а-яё]*|halyk|халык|банк[а-яё]*|магнум|olx|компрессор[а-яё]*|менің|маған|бүгін|кеше|доход[а-яё]*|работ[а-яё]*|квартал[а-яё]*|год[а-яё]*|новогодн[а-яё]*|годов[а-яё]*|праздничн[а-яё]*|с|со|от|к|на|из|в|у|по)$/i;
// Зарплата работнику: {mode:'due' должен | 'paid' заплатил | 'ask' непонятно, list:[{who,amount,day,plus}],left}. Своя зарплата сюда не попадает
function wage(text,known=[]){const LET='A-Za-zА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі',CAPS='[A-ZА-ЯЁӘҒҚҢӨҰҮҺІ]',has=text.search(PAYW)>=0,due=/(^|\s)(долж(?:ен|на|ны)|платить|заплатить|оплатить|оплачивать|выплатить|выплачивать|выдать|отдать|надо|нужно|төлеу|төлеуім|беруім|керек)(?=$|[\s.,:;])/i.test(text),paid=/(^|\s)(отдали?|отдала|выдали?|выдала|выплатил[аи]?|заплатил[аи]?|оплатил[аи]?|перев[её]л[аи]?|перевели|дал|дала|төледім|төледік|бердім|бердік)(?=$|[\s.,:;])/i.test(text);
 if(/\?\s*$/.test(text)||/(^|\s)(получил[аи]?|получаю|получу|получила|пришл[аои]|приш[её]л|дали|долг[а-яё]*|взял[аи]?|занял[аи]?|мне|маған|алдым|түсті|напомн[а-яё]*|через|ч[её]рез)(?=$|[\s.,:;])/i.test(text))return null;
 if(!has&&!due&&!/\d\s*(?:-?\s*го)?\s*(числ|күні)/i.test(text))return null;
 let t=text.replace(/\r/g,'').replace(/[\u00a0\u202f]/g,' ').replace(new RegExp('(^|\\s)\\d{1,2}[.)]\\s+(?=['+LET+'])','g'),'\n'),L=t.split(/\n/).map(x=>x.trim()).filter(Boolean);if(L.length===1)L=L[0].split(/;|,(?!\d)|\.\s+/).map(x=>x.trim()).filter(Boolean);
 // Продиктовано без запятых: делим перед каждым именем с большой буквы
 if(L.length===1&&(L[0].match(/\d{2,}|тысяч|мың/gi)||[]).length>1){const P=L[0].split(new RegExp('\\s+(?='+CAPS+'[а-яёa-zәғқңөұүһі]{2})')).filter(Boolean);if(P.length>1)L=P}
 const drop=new RegExp('(^|\\s)(?:плюс|и|а|я|мы|им|ему|ей|их|его|е[её]|вот|это|эти|этим|они|в\\s+общем|получается|каждый\\s+месяц|каждого\\s+месяца|ай\\s+сайын|долж(?:ен|на|ны)|платить|заплатить|оплатить|оплачивать|выплатить|выплачивать|выдать|отдать|надо|нужно|отдал[аи]?|выдал[аи]?|выплатил[аи]?|заплатил[аи]?|оплатил[аи]?|перев[её]л[аи]?|перевели|дал[аи]?|работник[а-яё]*|сотрудник[а-яё]*|рабочи[а-яё]*|всем|нал|наличн[а-яё]*|налом|на\\s+карту|каспи|kaspi|за|тенге|теңге|мен|төлеу[а-яі]*|төледі[мк]|берді[мк]|беруім|керек|жұмысшы[а-яғқңіөұү]*)(?=$|\\s)','gi');
 const list=[],left=[];for(const raw of L){let x=' '+raw.replace(/^[-–—•*]\s*/,'')+' ',day=0;x=x.replace(new RegExp('\\s('+Object.keys(ORD).sort((a,b)=>b.length-a.length).join('|')+')(?:ого|ьего|ое|ые)\\s+(?=числ)','i'),(_,o)=>' '+ORD[o.toLowerCase()]+' ');
  x=x.replace(/\s(\d{1,2})\s*-?\s*(?:го|ого|е|ое|ші|шы|нші|ншы|інші|ыншы)?\s*(?:числ[а-яё]*|күні|күн)(?=[\s.,;]|$)/i,(_,d)=>{day=+d;return' '});if(!day)x=x.replace(/\s(\d{1,2})\s*-?\s*(?:го|ого)(?=[\s.,;]|$)/i,(_,d)=>{day=+d;return' '});
  const plus=[];let pre=0;x=x.replace(PAYW,(_,a,w)=>{if(/^(бонус|преми|сыйа|сыйл)/i.test(w))plus.push('бонус');else if(/^(kpi|кпи)/i.test(w))plus.push('KPI');else if(/^аванс/i.test(w))pre=1;return a+' '}).replace(/[+(),;:]/g,' ');
  const nx=norm(x),m=/\d/.test(nx)?money(nx):null;let who=tidy((m?m.rest:nx).replace(new RegExp('[^'+LET+' .-]','g'),' '));for(let k=0;k<4;k++)who=tidy(who.replace(drop,' '));who=who.replace(/^[ .-]+|[ .-]+$/g,'');
  const W=who?who.split(' '):[],kn=who&&known.find(n=>n.toLowerCase()===who.toLowerCase());if(day>31||!W.length||W.length>2||W.some(w=>NOTWHO.test(w))||!kn&&!new RegExp('^'+CAPS).test(who)&&!(day&&m&&has)||m&&m.v<1000||m&&/\d/.test(m.rest)||!m&&/\d/.test(nx)){if(!/^[\s.,]*$/.test(who)||/\d/.test(nx))left.push(raw);continue}
  who=kn||person(W.map(w=>/[ую]$/i.test(w)?uncase(w,'dat'):/[а-яәғқңөұүһі]{3}(ге|ға|ке|қа)$/i.test(w)?w.slice(0,-2):w).join(' '),'',known);if(!who)continue;const o=list.find(q=>q.who===who);if(o){if(!o.amount)list.splice(list.indexOf(o),1);else continue}
  list.push({who:who.slice(0,40),amount:m?m.v:0,day,plus:[...new Set(plus)].join(' + '),pre})}
 if(!list.length)return null;const sums=list.filter(x=>x.amount),num=left.filter(x=>/\d/.test(x));
 // Без слов о зарплате верим только списку: имена, суммы и числа месяца или «должен оплатить»
 if(!has&&!(list.length>1&&!num.length&&(list.every(x=>x.amount&&x.day)||due&&/плат|плач|төле/i.test(text)&&sums.length===list.length)))return null;
 if(!sums.length&&!due)return null;if(num.length&&list.length<2)return null;
 const mode=paid&&!due?'paid':due||list.length>1||list[0].day?'due':'ask';if(mode==='paid'&&sums.length<list.length)return null;
 if(mode==='ask'||mode==='paid')for(const x of list)if(!x.amount)return null;
 return{mode,list,left:num}}
// «отложил 100 000, из них 84 500 наличными», «отложил 50 000 наличкой и 15 500 с каспи», «отложил 50 000 наличными»
const CASH=/(^|\s)(наличн[а-яё]*|наличк[а-яё]*|налом|нал|қолма-қол)(?=$|[\s,.!])/i;
function mixed(text,today){if(!CASH.test(text)||!/(отложил|накоп|копилк|жина)/i.test(text))return null;const t=text.replace(/[\u00a0\u202f]/g,' '),from=/из\s+(?:них|этого)|оның/i.test(t),B=t.split(/\n|;|,(?!\d)|\s\+\s|\s+и\s+|(?=\sиз\s+(?:них|этого)\s)|\s+а\s+/i).map(x=>({c:CASH.test(x),m:money(norm(x))})).filter(x=>x.m);
 const base=stash(norm(t.replace(new RegExp(CASH.source,'gi'),' ')),today);if(!B.length||!base||base.ask)return null;if(B.length===1)return{...base,cash:Math.abs(base.amount)};if(B.length!==2||B[0].c===B[1].c)return null;const c=B.find(x=>x.c).m.v,o=B.find(x=>!x.c).m.v,a=from?o:o+c;if(c>a)return null;return{amount:Math.sign(base.amount)*a,note:'',date:base.date,cash:c,mix:1}}
// Накопления: «отложил 50 000», «взял из накоплений 10 000», «жинаққа 50 мың салдым». amount со знаком.
function stash(s,today){const noun=/(^|\s)(накопл|накопит|копилк|сбережен|отложенн|жинақ|жинағ)/i.test(s),put=/(^|\s)(отложил[аи]?|накопил[аи]?|жинадым|жинадық|үнемдедім)(?=$|[\s,.!])/i.test(s);
 if(!noun&&!put||/(^|\s)(напомн|долг|қарыз|еске\s+сал)/i.test(s))return null;
 const w=dates(s,today,-1),a=money(w.rest);if(!a||a.v<1)return noun?{ask:'Напишите сумму, например: «отложил 50 000» или «взял из накоплений 10 000».'}:null;
 const take=!put&&(/(^|\s)(взял|снял|забрал|достал|вынул|вытащил|потратил|минус|алдым|алдық|шештім|жұмсадым)/i.test(s)||/(^|\s)(из|с|со)\s+(моих\s+|своих\s+)?(накопл|накопит|копилк|сбережен|отложенн)/i.test(s)||/(^|\s)жина[қғ][а-яғқңіөұү]*(дан|тан|нан)(?=$|\s)/i.test(s));
 let n=a.rest;for(let i=0;i<4;i++)n=tidy(n.replace(/(^|\s)(?:(?:в|из|с|со|на)\s+)?(?:мои\s+|моих\s+|своих\s+|свои\s+)?(?:накопл[а-яё]*|накопит[а-яё]*|копилк[а-яё]*|сбережен[а-яё]*|отложенн[а-яё]*|жина[қғ][а-яғқңіөұү]*)(?=$|\s)/gi,' ').replace(/(^|\s)(?:я|мен|денег|деньги|ақша|ақшаны|отложил[аи]?|накопил[аи]?|взял[аи]?|снял[аи]?|забрал[аи]?|достал[аи]?|вынул[аи]?|вытащил[аи]?|потратил[аи]?|положил[аи]?|добавил[аи]?|пополнил[аи]?|минус|плюс|жинадым|жинадық|үнемдедім|салдым|салдық|қостым|алдым|алдық|шештім|жұмсадым)(?=$|\s)/gi,' '));
 return{amount:take?-a.v:a.v,note:n.replace(/^[+−-]\s*/,'').slice(0,100),date:w.date||today}}
// null — это не долг и не план
function talk(raw,today,theirs=[],mine=[]){let s=norm(raw),tel='';
 s=tidy(s.replace(/(?:\+7|(?<!\d)8|(?<!\d)7)[\s(-]*\d{3}[\s)-]*\d{3}[\s-]*\d\d[\s-]*\d\d(?!\d)/,m=>{tel=m.trim();return' '}));
 if(/(^|\s)(қарыз|қайтар)/i.test(s)){const k=ktalk(s,tel,today,theirs,mine);if(k)return k}
 const was=s,own=/(^|\s)(взаймы|одолжил[аи]?|занял[аи]?|в\s+долг)(\s|$)/i,ret=/(^|\s)(вернуть|верн[её]т|вернут|верну|возвратить|возвратит|возвращает|возврат|отдать|отдаст|отдам)(?=$|[\s,.!])/i;
 // «взял у меня 50 тысяч», «взял деньги, вернёт через 5 дней»: слова «долг» нет, но это долг
 const took=/(^|\s)взял[аи]?(\s|$)/i.test(s),gave=/(^|\s)дал[аи]?(\s|$)/i.test(s),hard=took&&(/(^|\s)у\s+меня(\s|$)/i.test(s)||ret.test(s)||/взял[аи]?\s+(у\s+\S+\s+)?(деньги|денег)(\s|$)/i.test(s))||gave&&ret.test(s)||/обещал[аи]?\s+(вернуть|отдать|возвратить)/i.test(s),soft=!hard&&took&&(/(^|\s)взял[аи]?\s+у\s+/i.test(s)||new RegExp('^(?!я\\s)[а-яёa-zәғқңөұүһі]+\\s+взял[аи]?\\s.*\\sна\\s+(?:\\d+\\s+)?'+UNIT+END,'i').test(s+' '));
 const known=[...theirs,...mine],back=/(^|\s)(вернул[аи]?|отдал[аи]?|возвратил[аи]?|қайтарды)(\s|$)/i.test(s),lend=/(^|\s)(долг[а-яё]*|взаймы|одолжил[аи]?|занял[аи]?|должен|должна|должны|қарыз[а-яё]*)(\s|$)/i.test(s)||hard||soft;
 if(back){const a=money(s),r=a?a.rest:s,m=r.match(/^(.*?)(?:^|\s)(?:вернул[аи]?|отдал[аи]?|возвратил[аи]?)(?:\s+(.*))?$/i);
  if(m){const L=tidy(m[1]||''),R=tidy(m[2]||''),my=!L||/^я$/i.test(L),list=my?mine:theirs,who=my?person(R,'dat',list):person(L,'',list);
   if(who&&(lend||list.includes(who)||a&&!my&&!who.includes(' ')&&/^[А-ЯЁӘҒҚҢӨҰҮҺІ][а-яёәғқңөұүһі]+\s+(вернул|отдал|возвратил)/.test(was)))return{debts:[],paid:[{who,amount:a?a.v:0,mine:my}],tasks:[]}}}
 if(lend&&!back){let due='',q=' '+s+' ';const g=q.match(new RegExp('\\sна\\s+(?:(\\d+)\\s+)?'+UNIT+END,'i'));if(g){due=term(+g[1]||1,g[2],today);q=q.replace(g[0],' ')}
  if(!due){const w=dates(tidy(q),today,1);if(w.date){due=w.date;q=w.rest}}
  const a=money(tidy(q));if(!a)return soft?null:{ask:'Не хватает суммы. Допишите её, например: «Данияр взял в долг 300 тысяч на 3 дня».'};
  let r=tidy(a.rest.replace(/[,.;!]/g,' ')),z=new RegExp('(^|\\s)(?:должен|должна|должны|обещал[аи]?)\\s+(?:мне\\s+|будет\\s+)?(вернуть|верн[её]т|вернут|верну|возвратить|возвратит|возвращает|возврат|отдать|отдаст|отдам)(?=$|\\s)','gi');r=tidy(r.replace(z,own.test(r)||took||gave?' ':' должен '));for(let i=0;i<3;i++)r=tidy(r.replace(/(^|\s)(?:вернуть|верн[её]т|вернут|верну|возвратить|возвратит|возвращает|возврат|отдать|отдаст|отдам|обещал[аи]?|сказал[аи]?|что|обратно|назад|потом|срок|сроком|деньги|денег)(?=$|\s)/gi,' '));let m,who='',my=false;
  if((m=r.match(/(?:^|\s)у\s+(?!меня)(.+)$/i))&&/(^|\s)(я|взял|занял|взяли|заняли|должен)(\s|$)/i.test(r)){my=true;who=person(m[1].replace(/(^|\s)(взял|занял)[аи]?(\s|$)/i,' '),'gen',known)}
  else if(m=r.match(/^я\s+(?:должен|должна)\s*(.*)$/i)){my=true;who=person(m[1],'dat',known)}
  else if(m=r.match(/^(?:я\s+)?(?:дал|одолжил|занял)[аи]?\s+(.*)$/i))who=person(m[1],'dat',known);
  else if(m=r.match(/^(.+?)\s+(?:взял|занял|должен|должн|одолжил)[а-я]*(?:\s|$)/i))who=person(m[1],'',known);
  else if((m=r.match(/^(?:должен|должна)\s+(.*)$/i))){my=true;who=person(m[1],'dat',known)}
  if(soft&&(!who||who.includes(' ')))return null;
  if(!who||/^я$/i.test(who))return{ask:'Не понял имя. Напишите так: «Данияр взял в долг 300 тысяч на 3 дня» или «я взял в долг у Асхата 100 тысяч».'};
  return{debts:[{who,tel,amount:a.v,due,mine:my}],paid:[],tasks:[]}}
 if(/(^|\s)(напомн|встреч|созвон|позвон|заплатить|оплатить|купить|надо|нужно|не забыть|кажд|завтра|послезавтра|через|кездесу|еске\s+сал|ескерт|қоңырау|төлеу|керек|ұмытпа)/i.test(s)&&!/(^|\s)сдал/i.test(s)){const w=dates(s,today,1);let t=tidy(w.rest.replace(/^(напомни(?:ть|те)?|напоминание|надо|нужно|не забыть)(\s+мне)?(\s+что)?\s*/i,'').replace(/(^|\s)(деп\s+)?(маған\s+)?(еске\s+сал[а-яіңғқ]*|ескерт(ші|іңіз|іңізші)?)(?=$|\s)/gi,' ').replace(/^\s*маған\s+/i,''));
  if(!t)return{ask:'Напишите, о чём напомнить, например: «завтра в 15:00 встреча с клиентом».'};
  return{debts:[],paid:[],tasks:[{text:t[0].toUpperCase()+t.slice(1),due:w.date||(w.time||w.rep?today:''),time:w.time,rep:w.rep,...(!w.date&&w.time&&!w.rep?{auto:1}:{}),kind:/встреч|созвон|кездес/i.test(t)?'meet':'todo'}]}}
 return null}
if(typeof module!=='undefined')module.exports={dates,talk,money,norm,isQ,tidy,kz,stash,regular,wage,balance,mixed};
