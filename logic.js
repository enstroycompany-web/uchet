// Разбор простых фраз без обращения к ИИ. Слова — начала слов.
const CATS={
 out:{'Еда':'еда еду продукт магнум small смолл хлеб молок мяс овощ фрукт супермаркет кофе кафе обед ужин завтрак ресторан пицц суши доставк бургер донер чай тамақ азық нан= нанға= сүт ет= етке= көкөніс жеміс шай дүкен түскі кешкі таңғы мейрамхана балық= қымыз','Квартира':'квартир аренд ипотек коммун комусл кск оси свет газ отоплен пәтер жалдау коммунал жарық жылу су= суға=','Бензин и авто':'бензин дизел солярк гсм заправк азс парковк автомойк шиномонтаж штраф жанармай айыппұл','Транспорт':'такси яндекс автобус метро онай каршеринг жолақы жолкире','Дом и ремонт':'ремонт мебел посуд жөнде жиһаз ыдыс','Связь и подписки':'интернет связь телефон подписк билайн актив теле2 netflix spotify','Здоровье':'аптек лекарств врач стоматолог анализ клиник дәрі= дәріге= дәріхана дәрігер емхана аурухана тіс','Одежда':'одежд обув куртк кроссовк футболк джинс киім етік көйлек шалбар','Семья и дети':'школ садик игрушк подгузник кружок мектеп балабақша бала= балаға= балалар ойыншық жаялық','Развлечения':'кино концерт игр театр боулинг ойын демалыс','Лишние расходы':'лишн артық','Земля и недвижимость':'земл участок участк жер= жерге= жердің= жерді= телім','Покупка машины':'машин авто көлік','Рассрочка и кредиты':'рассрочк кредит несие бөліп','Реклама':'реклам','Работники':'работник рабочи рабочем рабочег рабочая сотрудник бригад жұмысшы','Аренда помещения':'помещен','Бухгалтер':'бухгалтер есепші','Бизнес':'поставщик','Прочие расходы':'',
  'ГСМ и дизель':'','Бензин для компрессора':'','Газ для компрессора':'','Ремонт компрессора':'','Прочее по компрессору':''},
 in:{'Зарплата':'зарплат оклад аванс жалақы айлық','Бонус':'бонус преми сыйақы сыйлықақы','Калым':'калым колым халтур подработ шабаш таксова қосымша','Продажи и заказы':'продаж заказ клиент сату саттым тапсырыс','Возвраты':'возврат кэшбэк кешбэк қайтарым','Другой доход':'доход заработ кіріс табыс түсім','Аренда компрессора':''}};
// Компрессор считается отдельно: раздел записи определяется её категорией.
// Аренда — это доход: компрессор сдают клиентам.
const RENT='Аренда компрессора',COMP=[RENT,'ГСМ и дизель','Бензин для компрессора','Газ для компрессора','Ремонт компрессора','Прочее по компрессору'];
// Второй учёт можно выключить или назвать иначе. rent — сдача в аренду по дням (компрессор), tax — налог в процентах.
const BIZ={on:true,rent:true,name:'Компрессор',tax:10,labels:{}};
const GEN={[RENT]:'Доход','ГСМ и дизель':'Топливо','Бензин для компрессора':'Материалы','Газ для компрессора':'Помещение','Ремонт компрессора':'Ремонт','Прочее по компрессору':'Прочее'};
const lab=c=>COMP.includes(c)?BIZ.labels[c]||(BIZ.rent&&BIZ.name==='Компрессор'?c:GEN[c]):c;
function setBiz(d){const t=+d?.tax;BIZ.on=d?.on!==false;BIZ.rent=d?.rent===true;BIZ.name=String(d?.name||'').trim().slice(0,24)||'Бизнес';BIZ.tax=t>=0&&t<100?t:0;BIZ.labels={};for(const c of COMP){const v=String(d?.labels?.[c]||'').trim().slice(0,30);if(v)BIZ.labels[c]=v}}
const bookOf=c=>COMP.includes(c)?'comp':'me';
const OLD={'Другое':'Прочие расходы','Кредиты и долги':'Рассрочка и кредиты','Продукты':'Еда','Кафе и еда':'Еда','Дом и счета':'Квартира','Доход от компрессора':RENT,[RENT]:'Прочее по компрессору'};
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const okDate=s=>{if(!/^\d{4}-\d\d-\d\d$/.test(s||''))return false;const[y,m,d]=s.split('-').map(Number),x=new Date(y,m-1,d);return iso(x)===s};
const shift=(m,n)=>{const[y,k]=m.split('-').map(Number);return iso(new Date(y,k-1+n,1)).slice(0,7)};
function num(s){s=String(s??'').toLowerCase().replace(/₸|тенге|теңге|тг\.?/g,'').trim();
 const m=s.match(/^(\d[\d\s]*(?:[.,]\d+)?)\s*(к|тыс(?:яч[аи]?)?\.?|тыщ[аи]?|мың|млн\.?)?$/);if(!m)return NaN;
 let a=m[1].replace(/\s/g,'');if(!m[2]&&/^\d{1,3}([.,]\d{3})+$/.test(a))a=a.replace(/[.,]/g,'');
 const v=parseFloat(a.replace(',','.'))*(m[2]?(m[2].startsWith('мл')?1e6:1e3):1);return v>0&&v<1e12?Math.round(v*100)/100:NaN}
function guess(t,book){const w=t.toLowerCase().split(/[^a-zа-яёәғқңөұүһі0-9]+/),at=(x,k)=>k.endsWith('=')?x===k.slice(0,-1):x.startsWith(k),has=s=>s.split(' ').some(k=>w.some(x=>at(x,k)));

 if(has('реклам жарнама таргет тагет target контекстн контекст olx олх оликс директ продвижен'))return{type:'out',cat:'Реклама'};
 if(book!=='comp'){const wrk=has('работник рабочи рабочем рабочег сотрудник бригад жұмысшы');if(wrk||has('зарплат жалақы аванс оклад')&&has('отдал заплатил выдал выплатил оплатил төледім бердім'))return{type:'out',cat:'Работники'};
  if(has('бухгалтер есепші'))return{type:'out',cat:'Бухгалтер'};if(has('помещен')||has('аренд жалдау')&&has('офис склад цех бокс павильон бутик орынжай'))return{type:'out',cat:'Аренда помещения'}}
 if(has('лишн артық'))return{type:'out',cat:'Лишние расходы'};
 if(has('рассрочк несие'))return{type:'out',cat:'Рассрочка и кредиты'};
 if(has('машин көлік')&&has('ремонт мойк масл запчаст страхов техосмотр жөнде жуу май= майы= сақтандыру'))return{type:'out',cat:'Бензин и авто'};
 if(BIZ.on&&BIZ.name!=='Компрессор'){const st=s=>s.toLowerCase().split(/[^a-zа-яёәғқңөұүһі0-9]+/).filter(x=>x.length>3).map(x=>x.slice(0,Math.max(4,x.length-2))),hit=s=>st(s).some(k=>w.some(x=>x.startsWith(k)));
  if(book==='comp'||hit(BIZ.name)){for(const c of COMP.slice(1,-1))if(hit(lab(c))||hit(LK(lab(c))))return{type:'out',cat:c};if(has('доход продал продаж оплат клиент выручк заработ заказ приход сдал аренд кіріс сату сатт түсім табыс тапсырыс жалға')||hit(lab(RENT)))return{type:'in',cat:RENT};return{type:'out',cat:'Прочее по компрессору'}}}
 else if(BIZ.on){
 const comp=has('компрессор компресор'),sold=(has('сдал сдаю сдан сдаем сдаём')||/жалға\s+бер/i.test(t))&&!has('квартир комнат дом пәтер бөлме үй');
 const fuel=has('дизтопл солярк гсм жжм')||w.some(x=>/^дизел(ь|я|ю|ем|е|ьге|ьді)?$/.test(x));
 if(comp||fuel||sold||book==='comp'){
  if(fuel)return{type:'out',cat:'ГСМ и дизель'};
  if(has('бензин'))return{type:'out',cat:'Бензин для компрессора'};
  if(w.some(x=>/^газ(а|у|ом|ға|ды)?$/.test(x)))return{type:'out',cat:'Газ для компрессора'};
  if(has('ремонт запчаст фильтр масл шланг ремен жөнде сүзгі май= майы='))return{type:'out',cat:'Ремонт компрессора'};
  if(sold||has('аренд прокат доход оплат клиент выручк заработ кіріс табыс түсім жалдан'))return{type:'in',cat:RENT};
  return{type:'out',cat:'Прочее по компрессору'}}}
 for(const type of['in','out'])for(const c in CATS[type])if(CATS[type][c].split(' ').some(k=>k&&w.some(x=>at(x,k))))return{type,cat:c};return null}
// Платёж каждый месяц: paid — последний оплаченный месяц, from — с какого месяца начинать
const okM=m=>/^\d{4}-(0[1-9]|1[0-2])$/.test(m||''),pay=d=>{const a=+d?.amount,n=Math.round(+d?.day),b=d?.before==null||d.before===''?3:Math.round(+d.before);return{name:String(d?.name||'').trim().slice(0,80),amount:a>0?Math.round(a*100)/100:0,day:n>=1&&n<=31?n:1,before:b>=0&&b<=14?b:3,cat:CATS.out[d?.cat]!==undefined?d.cat:'Прочие расходы',from:okM(d?.from)?d.from:iso(new Date()).slice(0,7),paid:okM(d?.paid)?d.paid:'',at:+d?.at||Date.now(),...(d?.plus?{plus:String(d.plus).slice(0,30)}:{}),...(d?.tel?{tel:String(d.tel).replace(/[^\d+ ()-]/g,'').trim().slice(0,30)}:{})}};
const payDue=p=>{const m=p.paid>=p.from?shift(p.paid,1):p.from,[y,k]=m.split('-').map(Number);return m+'-'+pad(Math.min(p.day,new Date(y,k,0).getDate()))};
const payCat=n=>{const g=guess(n);return g?.type==='out'?g.cat:/зарплат|жалақы|оклад|аванс/i.test(n)?'Работники':'Прочие расходы'};
// Вид рекламы по словам в записи
const adOf=s=>/olx|олх|олик/i.test(s)?'OLX':/тарг|тагет|target|инстаграм|instagram|facebook|фейсбук/i.test(s)?'Таргет':/контекст|директ|google|гугл/i.test(s)?'Контекстная':'Другая реклама';
const LK=c=>typeof tr==='function'?tr(c):'';
// Казахские глаголы траты: «тамаққа 3000 жұмсадым»
const KV=/(^|\s)(?:сатып\s+алдым|жұмсадым|жұмсадық|жұмсалды|төледім|төледік|кетті|бердім|алдым|құйдым|шықты)(?=$|\s)/gi;
// Налог 10% берётся с суммы аренды. По умолчанию он есть; нет — только если сказано «наличные», «Kaspi» или «без налога».
const taxOf=x=>x.type==='in'&&x.tax?Math.round(x.amount*BIZ.tax)/100:0;
const saysTax=t=>BIZ.tax>0&&(/безнал|(^|\s)с\s+налог|салықпен/i.test(t)||!/налич|касп|kaspi|без\s+налог|салықсыз|қолма|(^|[\s,])(нал|налом|кэш|кеш)(?=$|[\s,.])/i.test(t));
// {items, sure}: sure=false — лучше спросить ИИ. items=null — не разобрано.
function parse(text,date,book){if(/(^|\s)(стоимост|стоит|стоят|цена|общая|осталось|құны|тұрады)/i.test(text)||/(^|\s)(в\s+долг|долг|должен|занял|одолж|взаймы|қарыз)/i.test(text))return{items:null,sure:false};
 const items=[],ctx=BIZ.on&&BIZ.name==='Компрессор'&&/компрес|гсм|дизел|солярк/i.test(text);let sure=true;
 for(const p of text.replace(/,\s*(?=(?:с\s+|без\s+|за\s+|на\s+|через\s+|оплата\s+)*(?:налог|безнал|нал|касп|kaspi|қолма|салық))/gi,' ').split(/\n|;|,\s+/).map(s=>s.trim()).filter(Boolean)){
  const n='(\\d[\\d\\s]*(?:[.,]\\d+)?\\s*(?:(?:к|тыс(?:яч[аи]?)?\\.?|тыщ[аи]?|мың|млн\\.?)(?![а-яё]))?\\s*(?:₸|тенге|теңге|тг\\.?)?)';
  const N='((?:\\d{1,3}(?:\\s\\d{3})+|\\d+)(?:[.,]\\d+)?\\s*(?:к|тыс(?:яч[аи]?)?\\.?|тыщ[аи]?|мың)?)(?![а-яё\\d])',D='(\\d{1,3})\\s*(?:дня|дней|день|дн|сут[а-яё]*|күн[а-яё]*)\\.?';
  let q=p.match(new RegExp(D+'\\s*(?:по|на|[xх*×])\\s*'+N,'i')),k=q&&[+q[1],num(q[2])];
  if(!q&&(q=p.match(new RegExp('по\\s*'+N+'\\s*(?:тенге|теңге|тг|₸)?\\s*(?:на\\s*)?'+D,'i'))))k=[+q[2],num(q[1])];
  if(!q&&/жалға\s+бер|компрессор/i.test(p)){if(q=p.match(new RegExp('(\\d{1,3})\\s*күн[а-яғқңіөұү]*\\s+(?:күніне\\s+)?'+N,'i')))k=[+q[1],num(q[2])];else if(q=p.match(new RegExp('күніне\\s+'+N+'.*?\\s(\\d{1,3})\\s*күн','i')))k=[+q[2],num(q[1])]}
  if(BIZ.on&&BIZ.rent&&k&&k[0]>0&&k[1]>0){const g=guess(p,book);if(g?.cat!==RENT)return{items:null,sure:false};
   if(/вчера|завтра|сегодня|\d+\s*(январ|феврал|март|апрел|ма[яй]|июн|июл|август|сентябр|октябр|ноябр|декабр)/i.test(p))sure=false;
   items.push({...g,...(saysTax(p)?{tax:true}:{}),note:p.slice(0,200),amount:k[0]*k[1],date});continue}
  const core=p.replace(/(?:с|без)\s+налог[а-яё]*(?:\s*10\s*%)?|безнал[а-яё]*|налич[а-яё]*|қолма-?\s?қол[а-яғқ]*|салықсыз|салықпен|(?:(?:оплата|на|через)\s+)*(?:касп[а-яё]*|kaspi)|(?:^|\s)нал(?:ом)?(?=\s|$)/gi,' ').replace(/\s+/g,' ').trim().replace(KV,(v,a)=>/жалға/i.test(p)?v:a).trim();
  let m=core.match(new RegExp('^(\\D+?)\\s+'+n+'$','i')),note,a;
  if(m){note=m[1];a=num(m[2])}else if(m=core.match(new RegExp('^'+n+'\\s+(\\D+)$','i'))){a=num(m[1]);note=m[2]}
  else if((m=core.match(new RegExp('^(\\D+?)\\s+'+n+'\\s+(\\D+)$','i')))&&num(m[2])>=100){a=num(m[2]);note=m[1]+' '+m[3]}
  if(!m||!(a>0))return{items:null,sure:false};
  const g=guess(note,ctx&&/(^|\s)(бензин|газ)/i.test(note)?'comp':book);
  if(!g||/(^|\s)(встреч|созвон|позвон|кездесу|ертең|бүгін|вчера|позавчера|завтра|сегодня|понедельник|вторник|сред[ау]|четверг|пятниц|суббот|воскресень|январ|феврал|март|апрел|ма[яй]|июн|июл|август|сентябр|октябр|ноябр|декабр|числа|получил|вернул|продал|доллар|евро|рубл|напомни|надо|нужно|оплатить|купить)/i.test(note)||/[$€]/.test(p))sure=false;
  items.push({type:g?.type||'out',cat:g?.cat||'Прочие расходы',...(g?.cat===RENT&&saysTax(p)?{tax:true}:{}),note:note.replace(/[-–—:]\s*$/,'').trim(),amount:a,date})}
 return{items:items.length?items:null,sure:sure&&!!items.length}}
function clean(x,today){const type=x?.type==='in'?'in':'out',amount=typeof x?.amount==='number'?Math.round(x.amount*100)/100:num(x?.amount);if(!(amount>0&&amount<1e12))return null;
 const cat=Object.hasOwn(CATS[type],x.cat)?x.cat:OLD[x.cat]||x.cat;return{...(typeof x.rent==='string'&&/^[a-z0-9]{1,40}$/.test(x.rent)?{rent:x.rent}:{}),...(x.tax===true&&type==='in'&&cat===RENT?{tax:true}:{}),type,amount,cat:Object.hasOwn(CATS[type],cat)?cat:type==='in'?'Другой доход':'Прочие расходы',note:String(x.note||'').slice(0,200),date:okDate(x.date)?x.date:today}}
// Доля партнёра в прибыли компрессора; убыток делится так же. Тиын округляется в пользу партнёра.
const split=(net,pc)=>{const p=Math.round(net*pc)/100;return[Math.round((net-p)*100)/100,p]};
// Аренды и их расходы. Расход относится к выбранной аренде, иначе к последней начатой на его дату.
const rentDays=x=>{const m=String(x.note||'').match(/(\d{1,3})\s*(?:дня|дней|день|дн|сут|күн)/i);return m&&+m[1]>0?+m[1]:1};
function rents(rows){const by=(a,b)=>a.date.localeCompare(b.date)||a.at-b.at,R=rows.filter(x=>x.type==='in'&&x.cat===RENT).sort(by).map(x=>({x,days:rentDays(x),inc:x.amount,tax:taxOf(x),out:0,cats:{}})),free=[];
 for(const e of rows.filter(x=>x.type==='out'&&bookOf(x.cat)==='comp')){const r=R.find(r=>r.x.id===e.rent)||[...R].reverse().find(r=>r.x.date<e.date||r.x.date===e.date&&r.x.at<=e.at)||R.find(r=>r.x.date===e.date);if(!r){free.push(e);continue}r.out+=e.amount;r.cats[e.cat]=(r.cats[e.cat]||0)+e.amount}
 return{list:R.reverse(),free}}
// Покупка частями: сколько стоит всего; оплачено = записи этой категории с месяца from + pre (оплачено раньше)
const buy=b=>{const t=num(String(b?.total??'').replace('.',','));return{name:String(b?.name||'').trim().slice(0,60),total:t>0?t:0,cat:Object.hasOwn(CATS.out,b?.cat)?b.cat:'Прочие расходы',from:/^\d{4}-\d\d$/.test(b?.from||'')?b.from:'',pre:Math.max(0,+b?.pre||0),at:+b?.at||Date.now()}};
// Долги: кто взял деньги у человека; mine — у кого взял он сам
const debt=d=>{const amount=num(String(d?.amount??'').replace('.',',')),back=Math.max(0,+d?.back||0);return{who:String(d?.who||'').trim().slice(0,80),tel:String(d?.tel||'').replace(/[^\d+ ()-]/g,'').trim().slice(0,30),amount:amount>0?amount:0,back:Math.min(back,amount>0?amount:0),date:okDate(d?.date)?d.date:'',due:okDate(d?.due)?d.due:'',at:+d?.at||Date.now(),...(d?.mine===true?{mine:true}:{})}};
const owed=d=>Math.round((d.amount-d.back)*100)/100;
const daysTo=(due,today)=>{const f=s=>{const[y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)};return Math.round((f(due)-f(today))/864e5)};
// Месяц — то же число следующего месяца; если такого нет, последний день.
const nextMonth=s=>{const[y,m,d]=s.split('-').map(Number),e=new Date(y,m+1,0).getDate();return iso(new Date(y,m,Math.min(d,e)))};
// О долге на две недели и дольше предупреждаем за 3 дня, о коротком — за день.
const soonDebt=(d,t)=>!!d.due&&daysTo(d.due,t)<=(d.date&&daysTo(d.due,d.date)>=14?3:1);
// Планы: встречи и напоминания
const okTime=s=>/^([01]\d|2[0-3]):[0-5]\d$/.test(s||'');
const plan=t=>({text:String(t?.text||'').trim().slice(0,300),due:okDate(t?.due)?t.due:'',time:okDate(t?.due)&&okTime(t?.time)?t.time:'',kind:t?.kind==='meet'?'meet':'todo',done:!!t?.done,at:+t?.at||Date.now(),...(t?.cal&&okDate(t?.due)?{cal:1}:{}),...(t?.rep==='month'&&okDate(t?.due)?{rep:'month',day:t.day>=1&&t.day<=31?+t.day:+t.due.slice(8)}:{})});
// Следующий месяц для повтора: число day, а если его нет в месяце — последнее.
const nextRep=t=>{const[y,m]=t.due.split('-').map(Number),e=new Date(y,m+1,0).getDate();return iso(new Date(y,m,Math.min(t.day,e)))};
const late=(t,now)=>!t.done&&!!t.due&&(t.due+' '+(t.time||'99'))<iso(now)+' '+pad(now.getHours())+':'+pad(now.getMinutes());
// За сколько минут напоминать: за час и за 10 минут; если столько уже не осталось, то в само время
const offs=(t,from)=>{const m=(new Date(t.due+'T'+t.time+':00')-from)/6e4,o=[60,10].filter(x=>m>x);return o.length===2?o:[...o,0]};
function ics(t){const q=s=>s.replace(/\\/g,'\\\\').replace(/[,;]/g,'\\$&').replace(/\r?\n/g,'\\n'),d=t.due.replace(/-/g,''),[y,m,x]=t.due.split('-').map(Number);let when,al;
 if(t.time){const[h,n]=t.time.split(':').map(Number),e=new Date(y,m-1,x,h,n+(t.kind==='meet'?60:15));when=`DTSTART:${d}T${t.time.replace(':','')}00\r\nDTEND:${iso(e).replace(/-/g,'')}T${pad(e.getHours())}${pad(e.getMinutes())}00`;al=offs(t,Date.now()).map(x=>x===60?'-PT1H':x?'-PT10M':'PT0M')}
 else{when=`DTSTART;VALUE=DATE:${d}\r\nDTEND;VALUE=DATE:${iso(new Date(y,m-1,x+1)).replace(/-/g,'')}`;al=['PT9H']}
 return`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Moy uchet//RU\r\nBEGIN:VEVENT\r\nUID:${t.id}@moy-uchet\r\nDTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g,'')}\r\n${when}${t.rep==='month'?'\r\nRRULE:FREQ=MONTHLY':''}\r\nSUMMARY:${q(t.text)}${al.map(a=>`\r\nBEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:${q(t.text)}\r\nTRIGGER:${a}\r\nEND:VALARM`).join('')}\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n`}
if(typeof module!=='undefined')module.exports={num,parse,clean,okDate,shift,guess,rents,taxOf,saysTax,debt,owed,daysTo,nextMonth,soonDebt,buy,split,plan,nextRep,ics,offs,adOf,pay,payDue,payCat,BIZ,setBiz,lab};
