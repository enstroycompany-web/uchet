// Чтение чеков в телефоне, без интернета. Распознаёт Tesseract (папка ocr), суммы ищет receipt().
const LABEL=[[/итог|к\s*оплат|всего|барл[ыі]|жиын|(тел|төл|тол)[ее]уге/i,3],[/сумма|оплачен|платеж|платёж|картой|карта|безнал|наличн/i,2]];
const SKIP=/иин|бин|рнм|знм|(^|\s)фп|чек\w*\s*№|№|(^|\s)тел[\s.:]|ндс|сдач|скидк|бонус|остат|баланс|комисс|смена|кассир|доступн|пр\.|ул\./i;
const RMON='январ феврал март апрел ма[яй] июн июл август сентябр октябр ноябр декабр'.split(' ');
const AMT=/(^|[^\d*№.,])([+＋]?\s?)(\d{1,3}(?:[ \u00a0']\d{3})+|\d{1,3}(?:[.,]\d{3})+(?!\d)|\d{1,8})(?:[.,](\d{2}))?(?![\d.,]*\d)[\s|]*(₸|тг\.?|т|t|₽)?(?=$|[^\dа-яёa-z])/gi;
const amounts=s=>{const o=[];for(const m of s.replace(/\d{1,2}[.:/-]\d{1,2}[.:/-]\d{2,4}/g,' ').replace(/\d{1,2}:\d{2}(:\d{2})?/g,' ').matchAll(AMT)){const v=+(m[3].replace(/\D/g,'')+'.'+(m[4]||'0'));if(v>0&&v<1e9)o.push({v,sign:!!m[5],form:/[ \u00a0'.,]/.test(m[3])||!!m[4],plus:/[+＋]/.test(m[2])})}return o};
// Выписка банка (PDF): строка начинается с даты, потом сумма со знаком, вид операции и подробности
function statement(text,today){const ops=[];const Q=text.split('\n');for(const[i,s]of Q.entries()){const m=s.replace(/[\u00a0\u202f\u2009]/g,' ').match(/^[\s|]*(\d\d)\.(\d\d)\.(\d{4}|\d\d)[\s|]+(?:\d\d:\d\d(?::\d\d)?[\s|]+)?([-+\u2212\u2013\u2014])[\s|]*(\d{1,3}(?: \d{3})+|\d+)(?:[.,](\d\d))?(?!\d)\s*(?:₸|KZT|тг\.?|[TТ](?=[\s|]|$)|[^\s|\dA-Za-zА-Яа-яЁё](?=[\s|]|$))?[\s|]*(.*)$/);if(!m)continue;
  const y=m[3].length===2?'20'+m[3]:m[3],date=y+'-'+m[2]+'-'+m[1];if(+m[2]<1||+m[2]>12||+m[1]<1||+m[1]>31||date>today)continue;const amount=+(m[5].replace(/ /g,'')+'.'+(m[6]||'0'));if(!(amount>0&&amount<1e9))continue;
  const type=m[4]==='+'?'in':'out',w=m[7].split('|').map(x=>x.trim()).filter(Boolean);if(w.length===1&&!/\s/.test(w[0])){const t=[Q[i-1],Q[i+1]].map(x=>(x||'').trim()).find(x=>/^[A-Za-zА-Яа-яЁё]/.test(x)&&!x.includes('|')&&x.length<80);if(t)w.push(t)}const all=w.join(' '),note=(w.length>1?w.slice(1).join(' '):all.replace(/^(Покупка|Перевод|Пополнение|Снятие|Разное|Purchases?|Transfers?|Replenishment|Withdrawals?|Others?|Сатып алу|Аударым|Толықтыру)\s+(?=\S)/i,'')).slice(0,120)||'Операция';
  const own=/депозит|deposit|сво(й|его|им|ём)|own account|өз(ім)?нің/i.test(all),g=type==='out'&&rcat(all)||(typeof guess==='function'?guess(all,'me')?.cat:'')||'',ok=typeof CATS==='undefined'||Object.hasOwn(CATS[type],g);
  ops.push({amount,date,note,type,own,cat:type==='in'?(/возврат|refund|қайтар/i.test(all)?'Возвраты':ok&&g||'Другой доход'):ok&&g||'Прочие расходы'})}
 return ops.length?{ops,sure:true,all:[],st:true}:null}
function receipt(text,today){const st=statement(text,today);if(st&&st.ops.length>1)return st;const L=text.split('\n').map(s=>s.replace(/\s+/g,' ').replace(/^[\s|]+|[\s|]+$/g,'').trim()).filter(Boolean),[Y]=today.split('-').map(Number);
 const full=(d,m,y)=>{const mk=k=>{const x=iso(new Date(k,m-1,d));return+x.slice(8)===d&&+x.slice(5,7)===m?x:''};if(y)return mk(y<100?2000+y:y);const a=mk(Y);return a&&a<=today?a:mk(Y-1)};
 const dm=s=>{let m=s.match(/(?:^|\D)(\d{1,2})[./-](\d{1,2})[./-](20\d\d|\d\d)(?!\d)/);if(m&&+m[2]>0&&+m[2]<13)return full(+m[1],+m[2],+m[3]);m=s.match(new RegExp('(?:^|\\D)(\\d{1,2})\\s+('+RMON.join('|')+')[а-я]*(?:\\s+(20\\d\\d))?','i'));if(m)return full(+m[1],RMON.findIndex(r=>new RegExp('^'+r,'i').test(m[2]))+1,+m[3]||0);return''};
 // Список операций банка: строки-даты и под ними суммы
 const head=L.map(s=>/\d{1,2}:\d{2}/.test(s)||s.length>24?'':/^(сегодня|вчера)/i.test(s)?(/^с/i.test(s)?today:iso(new Date(+today.slice(0,4),+today.slice(5,7)-1,+today.slice(8)-1))):/^\W*\d{1,2}\s+[а-я]/i.test(s)?dm(s):'');
 const total=L.some(s=>LABEL[0][0].test(s));
 if(!total&&head.some(Boolean)){const ops=[];let d='';L.forEach((s,i)=>{if(head[i]){d=head[i];return}if(!d||SKIP.test(s))return;const a=amounts(s).filter(x=>x.sign&&(x.form||x.v>=10)).pop();if(!a)return;
   let who='';for(let k=i+1;k<L.length&&k<i+4&&!head[k];k++){if(amounts(L[k]).some(x=>x.sign))break;const m=L[k].match(/(?:^|[^А-Яа-яЁё])([А-ЯЁӘҒҚҢӨҰҮІ][а-яёәғқңөұүһі]{2,}(?:\s+[А-ЯЁӘҒҚҢӨҰҮІ][а-яёәғқңөұүһі]*\.?)?)/);if(m&&!/^(Клиент|Казр|Кавр|Карт|Перевод|Покупк)/.test(m[1])){who=m[1].trim();break}}
   ops.push({amount:a.v,date:d,note:who||(typeof tr==='function'?tr('Операция'):'Операция'),type:a.plus?'in':'out'})});if(ops.length>1)return{ops,sure:true,all:[]}}
 let best=0,sum=0;const all=[];const add=v=>{if(v>=1&&!all.includes(v))all.push(v)};
 L.forEach((s,i)=>{const w=(LABEL.find(([r])=>r.test(s))||[])[1]||0,skip=SKIP.test(s)&&w<3;let a=skip?[]:amounts(s).filter(x=>x.form||x.sign||w);if(w===3&&!a.length&&L[i+1]&&!SKIP.test(L[i+1]))a=amounts(L[i+1]);if(!a.length)return;const v=a[a.length-1].v;if(w>=2&&v>=10&&(w>best||w===best&&(w===3||v>sum))){best=w;sum=v}a.forEach(x=>add(x.v))});
 const sg=L.filter(s=>!SKIP.test(s)).flatMap(amounts).filter(x=>x.sign&&(x.form||x.v>=50)).map(x=>x.v);
 if(!best){if(sg.length){sum=Math.max(...sg);best=1.5}else if(all.length){sum=Math.max(...all);best=1}}
 let date='';for(const s of L){date=dm(s);if(date)break}if(date>today)date='';
 let who='';for(const s of L){const m=s.match(/(?:^|\s)(?:продавец|получатель|кому)\s*[:,]?[\s|]+(.{2,40})$/i)||s.match(/(?:^|\s|\W)(?:т[о0]{2}|too|тоо|ип|ао|жшс|700|100)\s*["«“'](.{2,40}?)(?:["»”']|$)/i)||s.match(/^(?:тоо|т00|ип)\s+(.{3,40})$/i);if(m&&!/\d{6}/.test(m[1])){who=m[1].replace(/^["«“']|["»”'.,:;]+$/g,'').trim();break}}
 return{sum,sure:best>=2&&sum>=10,strong:best===3&&sum>=10,date,who,all:[sum,...all.filter(v=>v!==sum).sort((a,b)=>b-a)].filter(Boolean).slice(0,5),cat:rcat(who+'\n'+text)}}
function rcat(t){const R=[['Бензин и авто',/азс|газпром|helios|гелиос|qazaq|sinooil|аи-?9[0-8]|бензин|автомой|парковк/i],['Квартира',/коммунал|жылу|электр|водоснаб|отоплен|(^|\s)(кск|оси|пик)(\s|$)|квартплат|астана.?эрк|водоканал|теплов/i],['Здоровье',/аптек|дәрі|фарм|клиник|стомат/i],['Связь и подписки',/билайн|актив|теле2|altel|казахтелеком|интернет/i],['Транспорт',/яндекс.?(go|такси)|такси|авиа|темір|жд билет/i],[/строй|хозтовар/i.test(t)?'Дом и ремонт':'Еда',/строй|хозтовар|маркет|магнум|magnum|small|галмарт|продукт|кафе|ресторан|пицц|бургер|кофе|хлеб|молок|мяс|говядин|супермаркет|дукен|дүкен|обед|суши|доставк|манди/i],['Одежда',/одежд|обувь|спортмастер|lc waikiki|zara/i],['Дом и ремонт',/стройм|леруа|мебел|12 месяц|крепеж|инструмент/i]];
 for(const[c,r]of R)if(r.test(t))return c;return''}
let ocrW=null,ocrT;const OCR=['tesseract.min.js','worker.min.js','tesseract-core-simd-lstm.wasm.js','rus.traineddata.gz','pdf.min.js','pdf.worker.min.js'].map(f=>'ocr/'+f),abs=p=>new URL(p,document.baseURI).href;
// Файлы распознавания скачиваются один раз и остаются в телефоне
async function ocrReady(load){if(!('caches'in self))return false;const c=await caches.open('ocr-1');let ok=true;for(const f of OCR)if(!await c.match(abs(f))){if(!load||navigator.onLine===false)return false;try{await c.add(abs(f))}catch{ok=false}}return ok}
async function ocrStart(){if(ocrW)return ocrW;if(!self.Tesseract)await new Promise((ok,no)=>{const s=document.createElement('script');s.src=OCR[0];s.onload=ok;s.onerror=()=>{s.remove();no(Error('load'))};document.head.append(s)});
 return ocrW=await new Promise((ok,no)=>Tesseract.createWorker('rus',1,{workerPath:abs(OCR[1]),corePath:abs(OCR[2]),langPath:abs('ocr'),workerBlobURL:false,cacheMethod:'none',errorHandler:e=>no(Error(String(e)))}).then(ok,no))}
const limit=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('timeout')),ms))]);
// Собирает строки по координатам слов: большой промежуток отмечает «|», чтобы число не склеилось с соседним текстом
function rows(data){const L=[];for(const b of data.blocks||[])for(const p of b.paragraphs)for(const l of p.lines){const W=l.words.filter(w=>w.text.trim());if(!W.length)continue;const hs=W.map(w=>w.bbox.y1-w.bbox.y0).sort((a,b)=>a-b),H=hs[hs.length>>1]||1;let t='';W.forEach((w,i)=>{if(i){const q=w.bbox.x0-W[i-1].bbox.x1;t+=q>H*2.5?' | ':' '}t+=w.text});L.push(t)}return L.length?L.join('\n'):data.text||''}
const scan=async(w,blob)=>rows((await w.recognize(blob,{},{text:true,blocks:true})).data);
// Квитанция PDF: картинка первой страницы для просмотра и текст, если он есть в файле
async function readPdf(file){const L=await import(abs(OCR[4]));L.GlobalWorkerOptions.workerSrc=abs(OCR[5]);const task=L.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,verbosity:0});
 try{const d=await limit(task.promise,30000);let text='';for(let n=1;n<=Math.min(d.numPages,60);n++){const pg=await d.getPage(n),R=[];for(const i of(await pg.getTextContent()).items){if(!i.str.trim())continue;const x=i.transform[4],y=i.transform[5],h=i.height||10,l=R.find(r=>Math.abs(r.y-y)<h*.5);l?l.w.push([x,i.str,i.width]):R.push({y,h,w:[[x,i.str,i.width]]})}
   text+=R.sort((a,b)=>b.y-a.y).map(r=>{let e=null,o='';for(const[x,s,w]of r.w.sort((a,b)=>a[0]-b[0])){if(e!==null)o+=x-e>r.h*2.5?' | ':x-e>r.h*.12?' ':'';o+=s;e=x+w}return o}).join('\n')+'\n'}
  const pg=await d.getPage(1),v0=pg.getViewport({scale:1}),v=pg.getViewport({scale:Math.min(3,1400/v0.width,3000/v0.height)}),c=document.createElement('canvas');c.width=Math.round(v.width);c.height=Math.round(v.height);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);await limit(pg.render({canvasContext:g,viewport:v}).promise,30000);
  const blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.88));if(!blob)throw Error('pdf');return{blob,text:text.replace(/[^А-Яа-яA-Za-z]/g,'').length>15&&/\d/.test(text)?text:''}}finally{task.destroy()}}
async function readReceipt(blob,today){try{return await limit(readRaw(blob,today),60000)}catch(e){ocrW?.terminate();ocrW=null;throw e}}
async function readRaw(blob,today){clearTimeout(ocrT);try{const w=await ocrStart();await w.setParameters({tessedit_pageseg_mode:'6'});let t=await scan(w,blob),r=receipt(t,today);
  if(!r.ops&&!r.strong){await w.setParameters({tessedit_pageseg_mode:'3'});const t2=await scan(w,blob),q=receipt(t2+'\n'+t,today);r=q}
  return r}finally{ocrT=setTimeout(()=>{ocrW?.terminate();ocrW=null},60000)}}
if(typeof module!=='undefined')module.exports={receipt,amounts,rows};
