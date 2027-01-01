// Пароль на вход: 4 цифры, по желанию. Закрывает экран, сами записи в телефоне не шифрует. Пароль хранится только как отпечаток и в копию не попадает.
{
const K='uchet-lock',el=i=>document.getElementById(i),get=()=>{try{return JSON.parse(localStorage.getItem(K))}catch{return null}},put=v=>{v?localStorage.setItem(K,JSON.stringify(v)):localStorage.removeItem(K)};
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''),hash=async(p,s)=>hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(s),iterations:150000},await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']),256));
const D=el('lk');let mode='',pin='',first='',busy=false,shut=false,timer,left=0;
const say=(t,m='')=>{el('lk-t').textContent=t;el('lk-m').textContent=m},err=t=>el('lk-e').textContent=t,dots=()=>{[...el('lk-d').children].forEach((x,i)=>x.classList.toggle('on',i<pin.length));el('lk-d').setAttribute('aria-label','Введено цифр: '+pin.length)};
const pane=n=>{for(const x of['pad','hint','lost'])el('lk-'+x).hidden=x!==n;el('lk-kw').hidden=n!=='pad'};
const TXT={open:['Введите пароль'],off:['Введите пароль','Чтобы выключить его.'],old:['Введите старый пароль'],set:['Придумайте пароль','4 цифры. Не берите 0000 или 1234.'],again:['Повторите пароль']};
function to(m){mode=m;pin='';dots();err('');pane('pad');say(...TXT[m]);el('lk-f').hidden=m!=='open';el('lk-x').hidden=m==='open';wait()}
function show(m){to(m);if(!D.open)D.showModal();D.focus()}
function lock(){if(!get()||shut)return;shut=true;document.documentElement.classList.add('locked');if(D.open)D.close();show('open')}
function free(){shut=false;document.documentElement.classList.remove('locked');D.close()}
// После пяти ошибок пауза: 30 секунд, потом дольше
function wait(){clearTimeout(timer);const s=Math.ceil(((get()?.until||0)-Date.now())/1000),on=s>0&&mode!=='set'&&mode!=='again';for(const b of el('lk-k').querySelectorAll('button'))b.disabled=on;if(on){err('Много ошибок. Подождите секунд: '+s);timer=setTimeout(wait,1000)}else if(el('lk-e').textContent.startsWith('Много')||el('lk-e').textContent.startsWith('Қате көп'))err('');return on}
async function check(p){const c=get();if(!c)return true;if(await hash(p,c.s)===c.h){put({...c,bad:0,until:0});return true}const bad=(c.bad||0)+1;put({...c,bad,until:bad>=5?Date.now()+Math.min(600,30*2**(bad-5))*1000:0});pin='';dots();el('lk-d').classList.remove('no');void el('lk-d').offsetWidth;el('lk-d').classList.add('no');if(!wait())err('Неверный пароль. Осталось попыток: '+(5-bad));return false}
async function done(){busy=true;const p=pin;try{
 if(mode==='open'){if(await check(p))free()}
 else if(mode==='off'){if(await check(p)){put(null);D.close();note()}}
 else if(mode==='old'){if(await check(p))to('set')}
 else if(mode==='set'){if(/^(\d)\1{3}$|^1234$/.test(p)){to('set');err('Слишком простой пароль. Придумайте другой.')}else{first=p;to('again')}}
 else if(mode==='again'){if(p!==first){to('set');err('Не совпало. Введите ещё раз.')}else{pane('hint');say('Почти готово');err('');el('lk-h').value='';el('lk-x').hidden=false}}
}catch{err('Не получилось. Попробуйте ещё раз.');pin='';dots()}busy=false}
function key(k){if(busy||mode===''||el('lk-pad').hidden||wait())return;if(k==='del')pin=pin.slice(0,-1);else if(/^\d$/.test(k)&&pin.length<4){pin+=k;if(pin.length===1)err('')}dots();if(pin.length===4)done()}
el('lk-k').onclick=e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(k)key(k)};D.onkeydown=e=>{if(!el('lk-pad').hidden&&!e.metaKey&&!e.ctrlKey){if(/^\d$/.test(e.key))key(e.key);else if(e.key==='Backspace'){e.preventDefault();key('del')}}};
el('lk-hint').onsubmit=async e=>{e.preventDefault();const h=el('lk-h').value.trim().slice(0,60);if(h.replace(/\D/g,'').includes(first))return err('Не пишите в подсказке сам пароль.');try{const s=hex(crypto.getRandomValues(new Uint8Array(16)));put({s,h:await hash(first,s),hint:h});first=pin='';D.close();note()}catch{err('Не получилось. Попробуйте ещё раз.')}};
el('lk-x').onclick=()=>{first=pin='';D.close()};
el('lk-f').onclick=()=>{pane('lost');say('Забыли пароль?');err('');const h=get()?.hint;el('lk-hs').hidden=!h;el('lk-ht').textContent=h||'';el('lk-w').value='';el('lk-wb').disabled=true};el('lk-b').onclick=()=>to('open');
const word=()=>LANG==='kk'?'ЖОЮ':'УДАЛИТЬ';el('lk-w').placeholder=word();el('lk-w').oninput=()=>el('lk-wb').disabled=el('lk-w').value.trim().toUpperCase()!==word();
el('lk-lost').onsubmit=async e=>{e.preventDefault();if(el('lk-w').value.trim().toUpperCase()!==word())return;try{await store.wipe();put(null);try{localStorage.removeItem('uchet-copy')}catch{}location.reload()}catch{err('Не получилось. Попробуйте ещё раз.')}};
D.oncancel=e=>{if(shut)e.preventDefault()};D.addEventListener('close',()=>{clearTimeout(timer);if(shut)setTimeout(()=>{if(shut&&!D.open)show('open')},0)});
function note(){const on=!!get();el('z-pass').innerHTML=`<span class="li" style="display:flex;align-items:center;gap:12px"><span class="g" style="margin:0"><span style="display:block">Пароль на вход</span><span class="mute">${on?'Включён. Спрашивает при каждом открытии.':'Выключен'}</span></span></span><span class="row" style="justify-content:flex-start;margin-top:8px">${on?'<button type="button" class="b" data-p="old">Сменить</button><button type="button" class="b bad" data-p="off">Выключить</button>':'<button type="button" class="b" data-p="set">Поставить пароль</button>'}</span>`}
el('z-pass').onclick=e=>{const p=e.target.closest('[data-p]')?.dataset.p;if(p)show(p)};note();
document.addEventListener('visibilitychange',()=>{if(document.hidden)left=Date.now();else if(left&&Date.now()-left>60000)lock()});
// После обновления или смены языка страница перезагружается сама, второй раз пароль не спрашиваем
window.passOnce=()=>{if(get()&&!shut)try{sessionStorage.setItem('uchet-pass',Date.now())}catch{}};window.isLocked=()=>shut;
let ok=0;try{ok=+sessionStorage.getItem('uchet-pass')||0;sessionStorage.removeItem('uchet-pass')}catch{}if(Date.now()-ok>15000)lock();
}
