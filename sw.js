// Хранит программу в телефоне. Записей пользователя здесь нет: они в IndexedDB.
const V='uchet-21',FILES=['./','index.html','lang.js','lock.js','logic.js','talk.js','art.js','scan.js','store.js','cal.html','cal.js','app.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('uchet-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 if(new URL(e.request.url).pathname.includes('/ocr/'))return e.respondWith(caches.open('ocr-1').then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)));
 e.respondWith(caches.open(V).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||(e.request.mode==='navigate'&&await c.match('index.html'))||fetch(e.request)))});
