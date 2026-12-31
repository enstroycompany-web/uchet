// Рисунки категорий: [цвет, фигуры в поле 48x48]. w — белый, y — жёлтый, d — тёмный оттенок.
const w='fill="#fff"',y='fill="#ffd84a"',d='fill="#00000038"';
const ART={
'Еда':['#f2683c',`<path ${d} d="M8 27h32v2a13 13 0 0 1-13 13h-6A13 13 0 0 1 8 29z"/><path ${w} d="M8 24h32a16 14 0 0 1-32 0z"/><circle ${y} cx="18" cy="18" r="6"/><path fill="#7ad08a" d="M23 23c0-9 6-13 13-13 0 8-5 13-13 13z"/>`],
'Квартира':['#2f7de1',`<path ${w} d="M11 22h26v18H11z"/><path ${y} d="M6 24 24 8l18 16z"/><path ${d} d="M21 29h7v11h-7z"/><path fill="#9cc8ff" d="M13.500 27h5v5h-5zM30 27h5v5h-5z"/>`],
'Бензин и авто':['#d3304b',`<path ${w} d="M13 23l4-9h14l4 9z"/><path fill="#9cc8ff" d="M17 22l2.500-6H23v6zM25 16h4l2.500 6H25z"/><path ${w} d="M7 23h34v11H7z"/><circle fill="#1d2233" cx="15" cy="35" r="5"/><circle fill="#1d2233" cx="33" cy="35" r="5"/><path ${y} d="M37 25h4v4h-4z"/>`],
'Транспорт':['#e0a100',`<rect ${w} x="10" y="9" width="28" height="27" rx="5"/><path fill="#4b86d8" d="M13 14h22v10H13z"/><path ${d} d="M13 36h5v5h-5zM30 36h5v5h-5z"/><circle fill="#d3304b" cx="16" cy="30" r="2"/><circle fill="#d3304b" cx="32" cy="30" r="2"/>`],
'Дом и ремонт':['#8a5a3c',`<path ${w} d="M8 10h25v10H8z"/><path ${y} d="M33 13h6v12H25v4h-3v-7h14v-6h-3z"/><path ${w} d="M20 29h7v12h-7z"/>`],
'Связь и подписки':['#6a4fd0',`<rect ${w} x="14" y="6" width="20" height="36" rx="4"/><path fill="#bdb0f5" d="M17 11h14v23H17z"/><path ${y} d="M21 17l8 5.500-8 5.500z"/><circle ${d} cx="24" cy="38" r="1.600"/>`],
'Здоровье':['#13a08a',`<path ${w} d="M24 41C8 30 7 22 8 17c2-8 12-9 16-2 4-7 14-6 16 2 1 5 0 13-16 24z"/><path fill="#d3304b" d="M22 17h5v6h6v5h-6v6h-5v-6h-6v-5h6z"/>`],
'Одежда':['#d14b93',`<path ${w} d="M17 8 6 15l4 9 4-2v18h20V22l4 2 4-9-11-7c-2 5-12 5-14 0z"/><path ${y} d="M14 29h20v4H14z"/>`],
'Семья и дети':['#ef8a1d',`<circle ${w} cx="13" cy="14" r="5"/><circle ${w} cx="35" cy="14" r="5"/><circle ${w} cx="24" cy="25" r="15"/><circle fill="#1d2233" cx="18.500" cy="22" r="2"/><circle fill="#1d2233" cx="29.500" cy="22" r="2"/><ellipse ${y} cx="24" cy="30" rx="6" ry="4.500"/>`],
'Развлечения':['#b0368f',`<path ${w} d="M12 18h24l-3 23H15z"/><path fill="#d3304b" d="M17 18h4l.6 23h-3zM27 18h4l-1.600 23h-3z"/><circle ${y} cx="16" cy="15" r="5"/><circle ${y} cx="24" cy="12" r="6"/><circle ${y} cx="32" cy="15" r="5"/>`],
'Лишние расходы':['#a3283f',`<path ${w} d="M12 17h24l-2.500 24h-19z"/><path ${w} d="M9 11h30v4H9zM19 7h10v4H19z"/><path fill="#a3283f" d="M18 21h2.500v15H18zM27.500 21H30v15h-2.500z"/><circle ${y} cx="24" cy="28" r="5.500"/>`],
'Земля и недвижимость':['#4f8a34',`<path fill="#cdebb8" d="M5 30 24 20l19 10-19 11z"/><path ${d} d="M5 30l19 11v3L5 33zM43 30 24 41v3l19-11z"/><path ${w} d="M22 9h3v21h-3z"/><path ${y} d="M25 9h13l-4 5 4 5H25z"/>`],
'Покупка машины':['#1f5fbf',`<path ${w} d="M12 25l4-9h16l4 9z"/><path ${w} d="M6 25h36v10H6z"/><path fill="#9cc8ff" d="M16.500 24l2.500-6h4v6zM25 18h4l2.500 6H25z"/><circle fill="#1d2233" cx="15" cy="36" r="4.500"/><circle fill="#1d2233" cx="33" cy="36" r="4.500"/><circle ${y} cx="38" cy="12" r="6"/><path fill="#1d2233" d="M35.500 9.500h5V11h-5zM37.200 12h1.600v4h-1.600z"/>`],
'debt':['#c25a12',`<circle ${w} cx="17" cy="16" r="7"/><path ${w} d="M5 40q0-15 12-15t12 15z"/><circle ${y} cx="34" cy="28" r="10"/><path fill="#8a5a00" d="M29.500 23.500h9v1.700h-9zM29.500 26.300h9V28h-3.600v6h-1.800v-6h-3.600z"/>`],
'Рассрочка и кредиты':['#4a5470',`<rect ${w} x="6" y="12" width="36" height="25" rx="4"/><path fill="#1d2233" d="M6 18h36v5H6z"/><path ${y} d="M10 28h9v5h-9z"/>`],
'Бизнес':['#0f6f9c',`<path ${d} d="M17 9h14v7H17z"/><rect ${w} x="6" y="15" width="36" height="25" rx="4"/><path ${y} d="M20 25h8v6h-8z"/><path ${d} d="M6 26h14v2H6zM28 26h14v2H28z"/>`],
'save':['#138a7a',`<ellipse ${w} cx="24" cy="27" rx="15" ry="12"/><path ${w} d="M14 33h6v9h-6zM29 33h6v9h-6zM37 23h6v8h-6zM31 12l6 0-1 8-6-3z"/><path fill="#1d2233" d="M18 18h11v2.600H18z"/><circle fill="#1d2233" cx="33" cy="24" r="1.800"/><circle ${y} cx="23" cy="9" r="5"/>`],
'Прочие расходы':['#7a829c',`<path ${w} d="M10 17h28l3 25H7z"/><path fill="none" stroke="#fff" stroke-width="3" d="M17 19v-4a7 7 0 0 1 14 0v4"/><circle ${y} cx="24" cy="30" r="5"/>`],
'Аренда компрессора':['#e08a00',`<path ${w} d="M7 17q0-5 5-5h20q8 0 9 9v11H7z"/><path ${d} d="M12 18h4v9h-4zM19 18h4v9h-4zM26 18h4v9h-4z"/><circle fill="#1d2233" cx="18" cy="34" r="6"/><circle ${w} cx="18" cy="34" r="2.500"/><path fill="none" stroke="#1d2233" stroke-width="3" d="M41 31h5"/>`],
'ГСМ и дизель':['#3b4460',`<path ${y} d="M12 13h16l8 8v20H12z"/><path ${w} d="M15 7h10v6H15z"/><path fill="#1d2233" d="M24 21c5 6 6 8 6 11a6 6 0 0 1-12 0c0-3 1-5 6-11z"/>`],
'Ремонт компрессора':['#5b6f8f',`<path ${w} d="M33 7a10 10 0 0 0-11 14L8 35a4 4 0 0 0 6 6l14-14A10 10 0 0 0 41 15l-6 5-6-2-1-6z"/><circle ${y} cx="11.500" cy="37.500" r="2"/>`],
'Прочее по компрессору':['#9a6a2f',`<path ${w} d="M7 18l17-8 17 8v18l-17 8-17-8z"/><path ${d} d="M24 26l17-8v18l-17 8z"/><path ${y} d="M14 14.700 31 22.500v6l4-2v-6L18 12.800z"/>`],
'Бензин для компрессора':['#d3304b',`<rect ${w} x="10" y="8" width="19" height="33" rx="3"/><path fill="#1d2233" d="M14 12h11v9H14z"/><path fill="none" stroke="#fff" stroke-width="3" d="M29 24h4v11a3 3 0 0 0 6 0V18l-5-5"/><path ${y} d="M14 26h11v5H14z"/>`],
'Газ для компрессора':['#1f8fb8',`<rect ${w} x="14" y="14" width="20" height="28" rx="8"/><path ${d} d="M20 8h8v6h-8z"/><path fill="#f2683c" d="M24 19c5 6 6 8 6 11a6 6 0 0 1-12 0c0-3 1-5 6-11z"/><path ${y} d="M24 27c2 3 3 3.500 3 5a3 3 0 0 1-6 0c0-1.500 1-2 3-5z"/>`],
'meet':['#6a4fd0',`<rect ${w} x="8" y="11" width="32" height="30" rx="4"/><path ${y} d="M8 15a4 4 0 0 1 4-4h24a4 4 0 0 1 4 4v5H8z"/><path fill="#1d2233" d="M15 7h4v8h-4zM29 7h4v8h-4z"/><circle fill="#6a4fd0" cx="19" cy="27" r="3.500"/><circle fill="#6a4fd0" cx="29" cy="27" r="3.500"/><path fill="#6a4fd0" d="M13 37q0-6 6-6 4 0 5 3 1-3 5-3 6 0 6 6z"/>`],
'todo':['#d3304b',`<path ${w} d="M24 8c8 0 12 6 12 13 0 8 4 9 4 13H8c0-4 4-5 4-13 0-7 4-13 12-13z"/><circle ${y} cx="24" cy="38" r="4"/><circle ${w} cx="24" cy="8" r="3"/>`],
'Зарплата':['#138a55',`<rect ${w} x="5" y="13" width="38" height="23" rx="3"/><circle fill="#138a55" cx="24" cy="24.500" r="7"/><path ${w} d="M20 20.500h8v1.600h-8zM20 23h8v1.600h-3.200v4.400h-1.600v-4.400H20z"/>`],
'Продажи и заказы':['#1f9d6b',`<path ${w} d="M8 15h32v26H8z"/><path ${y} d="M8 15l5-7h22l5 7z"/><path ${d} d="M21 15h6v10h-6z"/>`],
'Возвраты':['#2b9aa8',`<circle ${w} cx="24" cy="24" r="16"/><path fill="#2b9aa8" d="M22 14v5c9 0 11 5 11 12-2-4-5-5-11-5v5l-9-8.500z"/>`],
'Другой доход':['#4f9a2f',`<circle ${y} cx="24" cy="24" r="16"/><path ${w} d="M22 15h4v7h7v4h-7v7h-4v-7h-7v-4h7z"/>`]};
const color=c=>(ART[c]||ART['Прочие расходы'])[0];
const glyph=c=>COMP.includes(c)&&BIZ.name!=='Компрессор'?ART[c===RENT?'Продажи и заказы':c.startsWith('Ремонт')?c:'Бизнес'][1]:(ART[c]||ART['Прочие расходы'])[1];
const pic=(c,s=42)=>`<svg class="pic" width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="${color(c)}"/>${glyph(c)}</svg>`;
const SCENE=`<svg viewBox="0 0 720 300" role="img" aria-label="Город у гор: дом, машина, заправка и магазин" preserveAspectRatio="xMidYMax slice">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1240e0"/><stop offset="1" stop-color="#8fb4ff"/></linearGradient></defs>
<path fill="url(#sky)" d="M0 0h720v300H0z"/><circle cx="560" cy="72" r="34" fill="#ffd84a"/>
<g fill="#fff" opacity=".85"><path d="M90 74a18 18 0 0 1 34-8 16 16 0 0 1 28 10 12 12 0 0 1-2 22H92a13 13 0 0 1-2-24z"/><path d="M400 46a14 14 0 0 1 27-6 12 12 0 0 1 21 8 9 9 0 0 1-1 17h-46a10 10 0 0 1-1-19z"/></g>
<path fill="#6f97f2" d="M0 210 110 110l60 50 100-104 96 96 72-60 110 90 80-54 92 82v60H0z"/>
<path fill="#fff" d="m270 56 40 40-18 10-20-12-22 14-20-10zM438 92l28 23-14 8-14-8-14 9-14-9zM110 110l24 20-14 8-12-6-14 7-10-5z"/>
<path fill="#3a63d8" d="M0 232q120-40 250-14t230-6 240 4v84H0z"/>
<g><path fill="#fff" d="M70 158h120v100H70z"/><path fill="#dfe7ff" d="M150 158h40v100h-40z"/><path fill="#f2683c" d="M54 164 130 98l76 66z"/><path fill="#c94a22" d="M130 98l76 66h-46z"/><path fill="#8a5a3c" d="M112 204h34v54h-34z"/><path fill="#ffd84a" d="M82 176h22v22H82zM156 176h22v22h-22z"/></g>
<g><path fill="#fff" d="M500 170h170v88H500z"/><path fill="#d3304b" d="M490 146h190v32H490z"/><path fill="#fff" d="M514 146h24v32h-24zM562 146h24v32h-24zM610 146h24v32h-24z"/><path fill="#9cc8ff" d="M516 194h60v40h-60z"/><path fill="#13a08a" d="M600 194h46v64h-46z"/><circle cx="532" cy="222" r="9" fill="#f2683c"/><circle cx="550" cy="222" r="9" fill="#ffd84a"/></g>
<g><rect x="400" y="172" width="44" height="86" rx="6" fill="#ffd84a"/><path fill="#1d2233" d="M408 182h28v20h-28z"/><path fill="none" stroke="#1d2233" stroke-width="5" d="M444 196h12v40a7 7 0 0 0 14 0v-34"/></g>
<path fill="#26304f" d="M0 256h720v44H0z"/><path stroke="#fff" stroke-width="4" stroke-dasharray="34 26" d="M0 280h720"/>
<g><path fill="#f2683c" d="M236 236q2-14 18-15l18-22q4-5 11-5h42q7 0 11 5l17 22 16 3q9 2 9 12v18H236z"/><path fill="#cfe2ff" d="M264 221l14-17q2-3 6-3h16v20zM308 201h15q4 0 6 3l13 17h-34z"/><path fill="#ffd84a" d="M368 230h10v9h-10z"/><circle cx="268" cy="256" r="16" fill="#141828"/><circle cx="268" cy="256" r="7" fill="#dfe7ff"/><circle cx="346" cy="256" r="16" fill="#141828"/><circle cx="346" cy="256" r="7" fill="#dfe7ff"/></g></svg>`;
const SCENE2=`<svg viewBox="0 0 720 300" role="img" aria-label="Дизельный компрессор на стройплощадке" preserveAspectRatio="xMidYMax slice">
<defs><linearGradient id="sk2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1240e0"/><stop offset="1" stop-color="#ffd9a0"/></linearGradient></defs>
<path fill="url(#sk2)" d="M0 0h720v300H0z"/><circle cx="150" cy="90" r="32" fill="#ffd84a"/>
<g fill="#4a6fd6"><path d="M40 130h110v130H40zM570 100h120v160H570z"/></g><g fill="#a9c1ff"><path d="M56 146h20v20H56zM88 146h20v20H88zM56 182h20v20H56zM88 182h20v20H88zM588 118h22v22h-22zM626 118h22v22h-22zM588 156h22v22h-22zM626 156h22v22h-22z"/></g>
<path fill="none" stroke="#1d2f7a" stroke-width="7" d="M520 260V56M430 68h190M520 40l-80 28M520 40l90 28"/><path fill="none" stroke="#1d2f7a" stroke-width="3" d="M452 70v52"/><path fill="#f2683c" d="M438 122h28v18h-28z"/>
<path fill="#c98f4c" d="M0 252h720v48H0z"/><path fill="#a8743a" d="M0 276h720v24H0z"/>
<g><path fill="#ffb800" d="M222 158q2-28 30-28h150q52 0 62 62v36H222z"/><path fill="#e09a00" d="M222 204h242v24H222z"/><g fill="#26304f"><path d="M248 150h12v40h-12zM270 150h12v40h-12zM292 150h12v40h-12zM314 150h12v40h-12z"/><path d="M286 108h14v24h-14z"/></g><rect x="352" y="148" width="66" height="42" rx="6" fill="#fff"/><circle cx="370" cy="169" r="11" fill="#d3304b"/><circle cx="399" cy="169" r="11" fill="#13a08a"/><path stroke="#26304f" stroke-width="9" d="M464 222h60M516 222v34"/><circle cx="330" cy="238" r="30" fill="#141828"/><circle cx="330" cy="238" r="13" fill="#dfe7ff"/></g>
<path fill="none" stroke="#d3304b" stroke-width="8" stroke-linecap="round" d="M224 214q-46 0-46 26t-48 22h-58"/>
<g><path fill="#138a55" d="M556 206h52v56h-52z"/><path fill="#0d6b41" d="M556 222h52v5h-52zM556 242h52v5h-52z"/></g></svg>`;
