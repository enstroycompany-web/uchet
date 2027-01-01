// Хранилище в телефоне (IndexedDB). Повторяет вызовы, которыми пользуется app.js. В интернет ничего не отправляет.
{
const open=new Promise((ok,no)=>{const r=indexedDB.open('moy-uchet',1);r.onupgradeneeded=()=>{r.result.createObjectStore('docs');r.result.createObjectStore('photos',{keyPath:'id'})};r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();ok(r.result)};r.onerror=()=>no(r.error)});
const run=async(s,mode,f)=>{const d=await open;return new Promise((ok,no)=>{const t=d.transaction(s,mode),q=f(t.objectStore(s));t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>{const n=t.error?.name;no({code:n==='QuotaExceededError'?'quota_exceeded':'unavailable',message:String(t.error)})}})};
const mem=new Map,subs=new Set;
const load=(async()=>{const d=await open;await new Promise((ok,no)=>{const t=d.transaction('docs'),c=t.objectStore('docs').openCursor();c.onsuccess=()=>{const x=c.result;if(x){mem.set(x.key,x.value);x.continue()}};t.oncomplete=ok;t.onerror=()=>no(t.error)});navigator.storage?.persist?.().catch(()=>{})})();
const copy=v=>JSON.parse(JSON.stringify(v));
const fire=paths=>{for(const s of subs)if(paths.some(s.hit))s.go()};
const write=async(p,v)=>{await load;await run('docs','readwrite',s=>v===undefined?s.delete(p):s.put(v,p));v===undefined?mem.delete(p):mem.set(p,v);fire([p])};
const shot=p=>({id:p.split('/').pop(),exists:mem.has(p),data:()=>mem.has(p)?copy(mem.get(p)):undefined,metadata:{fromCache:false,hasPendingWrites:false}});
const sub=(hit,snap,next,err)=>{const s={hit,go:()=>next(snap())};load.then(()=>{subs.add(s);s.go()},e=>err?.({code:'unavailable',message:String(e)}));return()=>subs.delete(s)};
const db={doc:p=>({set:v=>write(p,copy(v)),update:async v=>{await load;if(!mem.has(p))throw{code:'invalid_argument'};return write(p,{...mem.get(p),...copy(v)})},delete:()=>write(p,undefined),onSnapshot:(n,e)=>sub(x=>x===p,()=>shot(p),n,e)}),
 collection:c=>({onSnapshot:(n,e)=>{const inside=x=>x.startsWith(c+'/')&&!x.slice(c.length+1).includes('/');return sub(inside,()=>({docs:[...mem.keys()].filter(inside).sort().map(shot),metadata:{fromCache:false,hasPendingWrites:false}}),n,e)}})};
// Файл отдаём через «Поделиться», иначе обычной загрузкой.
const save=async({filename,data})=>{const f=new File([data],filename,{type:data.type});if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')throw e}}
 const u=URL.createObjectURL(f),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)};
window.claude={use:async n=>n==='db'?db:n==='downloads'?{save}:null};
const okPath=p=>/^(months\/\d{4}-\d\d\/tx|debts|tasks|buys|prefs|save|pays)\/[A-Za-z0-9_-]{1,60}$/.test(p);
window.store={save,ready:load,size:()=>mem.size,
 dump:()=>({app:'moy-uchet',v:1,at:new Date().toISOString(),docs:Object.fromEntries([...mem].map(([k,v])=>[k,copy(v)]))}),
 async restore(j){if(j?.app!=='moy-uchet'||!j.docs||typeof j.docs!=='object')throw Error('format');await load;const L=Object.entries(j.docs).filter(([p,v])=>okPath(p)&&v&&typeof v==='object'&&!Array.isArray(v));if(!L.length)throw Error('empty');
  await run('docs','readwrite',s=>{for(const[p,v]of L)s.put(copy(v),p)});for(const[p,v]of L)mem.set(p,copy(v));fire(L.map(x=>x[0]));return L.length},
 wipe:async()=>{await load;await run('photos','readwrite',s=>s.clear());await run('docs','readwrite',s=>s.clear());mem.clear()},
 photos:()=>run('photos','readonly',s=>s.getAll()),addPhoto:x=>run('photos','readwrite',s=>s.put(x)),delPhoto:id=>run('photos','readwrite',s=>s.delete(id))};
}
