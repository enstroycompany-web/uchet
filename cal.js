// Открывается в Safari: там iPhone умеет добавить событие в календарь. Данные приходят после # и на сервер не уходят.
{
const el=i=>document.getElementById(i);let t=null;try{t=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(location.hash.slice(1).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))))}catch{}
const kk=t?.l==='kk',p=t&&plan(t);
if(!p||!p.text||!p.due){el('h').textContent='Событие не найдено';el('a').hidden=el('b').hidden=true;el('a').style.display=el('b').style.display='none'}
else{document.documentElement.lang=kk?'kk':'ru';const id=/^[\w-]{1,60}$/.test(t.id)?t.id:'x'+p.at,x=ics({...p,id}),[y,m,d]=p.due.split('-');
el('h').textContent=kk?'Күнтізбеге қосу':'Добавить в календарь';el('t').textContent=p.text;el('w').textContent=`${d}.${m}.${y}${p.time?', '+p.time:''}`;
el('a').textContent=kk?'Қосу':'Добавить';el('a').href=URL.createObjectURL(new Blob([x],{type:'text/calendar'}));
el('b').textContent=kk?'Ашылмады ма? Басқа тәсіл':'Не открылось? Другой способ';el('b').href='data:text/calendar;charset=utf-8,'+encodeURIComponent(x);
el('n').textContent=kk?'Оқиға шыққанда жоғарғы жақтағы «Добавить» түймесін басыңыз. Содан кейін бағдарламаға оралыңыз.':'Когда появится событие, нажмите «Добавить» вверху. Потом вернитесь в программу.'}
}
