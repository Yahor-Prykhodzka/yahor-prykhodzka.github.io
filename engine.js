const $=id=>document.getElementById(id),key='lelchitsy.vol1.3',pic=n=>'art/'+n+'.webp',el=(tag,par,txt='',cl='')=>{let e=document.createElement(tag);e.className=cl;e.textContent=txt;par.append(e);return e},btn=(par,txt,f,cl='row')=>{let b=el('button',par,txt,cl);b.onclick=f;return b}
let db={slots:{},seen:{},awards:[],gallery:[],ends:[],cfg:{speed:24,music:36,fx:32,motion:75,soft:true}}
try{Object.assign(db,JSON.parse(localStorage.getItem(key))||{})}catch{}
let cfg=db.cfg,G=null,sc,full='',auto=false,skip=false,timer,typing,toastTimer,ready=false,wasRead,mode='',prev=''
const box=$('modal'),inside=$('inside'),copy=x=>JSON.parse(JSON.stringify(x)),has=k=>!k||k[0]==='!'?!k||!G.flags[k.slice(1)]:k.split('+').every(x=>G.flags[x])
function persist(){try{localStorage.setItem(key,JSON.stringify(db))}catch{notice('Нет доступа к памяти. Экспортируй сохранения.')} $('resume').disabled=!db.slots[0]}
function notice(t){$('toast').textContent=t;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',2900)}
function award(t){if(t&&!db.awards.includes(t)){db.awards.push(t);notice('✦  '+t);fx('star');persist()}}
function save(i){if(!G)return;db.slots[i]=copy(G);persist();if(i)notice('Записано в слот '+i)}
function restore(i){if(!db.slots[i])return notice('В этом слоте пока пусто');audio();G=copy(db.slots[i]);play()}
function start(){audio();G={id:'office',i:0,log:[],flags:{},notes:[]};play()}
function stop(){clearTimeout(timer);clearInterval(typing);auto=skip=false;buttons()}
function play(){stop();prev='';document.body.classList.add('playing');$('home').hidden=true;$('play').hidden=false;box.close();mode='';render(false)}
function home(){stop();G=null;mode='';box.close();$('home').hidden=false;$('play').hidden=true;document.body.classList.remove('dark','playing','hide');$('actors').replaceChildren();$('back').style.backgroundImage='url('+pic('school')+')';music(0);atmosphere('school');persist()}
function note(k){if(!k||G.flags[k])return;G.flags[k]=true;if(notes[k])G.notes.push(notes[k]);award(prizes[k])}
function go(id,flag){box.close();mode='';note(flag);G.id=id;G.i=0;render()}
function readLine(){
 let raw=sc.lines[G.i].replace(/^\?\S+ /,''), j=raw.indexOf(':'), code=raw.slice(0,j);
 return j>0 && Object.hasOwn(cast,code)?[code,raw.slice(j+1)]:['',raw]
}
function render(add=true){
clearTimeout(timer);clearInterval(typing);sc=story[G.id]
while(sc.lines[G.i]?.startsWith('?')){const [cond]=sc.lines[G.i].slice(1).split(' ');if(has(cond))break;G.i++}
if(G.i>=sc.lines.length)return endScene()
let [id,txt]=readLine();
let person=cast[id.replace('2','')],who=person?person[0]:'Паша • про себя'
if(prev!==G.id){prev=G.id;let b=$('back');b.style.backgroundImage='url('+pic(sc.bg)+')';if(cfg.motion&&!cfg.soft)b.animate([{opacity:.55},{opacity:1}],{duration:420});music(sc.track);atmosphere(sc.bg);if(sc.fx)fx(sc.fx)
document.body.classList.toggle('dark',sc.track===8||G.id==='phrase');if(cgs[sc.bg]&&!db.gallery.includes(sc.bg))db.gallery.push(sc.bg);note(sc.mark)
$('clock').textContent=(G.id==='office'?'25 мая 2026':'Чт, 26 мая 2016')+'   ·   '+sc.time+'   /   '+places[sc.bg]}
let visible=sc.cast?sc.cast.split(' '):[],a=$('actors')
for(let im of [...a.children])if(!visible.includes(im.dataset.id))im.remove()
visible.forEach((v,i)=>{let im=[...a.children].find(x=>x.dataset.id===v);if(!im){im=el('img',a);im.dataset.id=v;im.src=pic(v);im.alt=cast[v[0]==='k'||v[0]==='l'?v[0]:v][0]}im.style.left=(visible.length===1?50:i?70:30)+'%';im.classList.toggle('dim',visible.includes(id)&&id!==v)})
let showPasha=id==='p' && sc.bg!=='office' && !sc.end && !cgs[sc.bg]
$('who').classList.toggle('pasha',showPasha)
$('line').scrollTop=0
let obj=items[sc.bg],f=$('find');f.hidden=!obj||has(obj[0]);if(!f.hidden){let [k,x,y,title,desc]=obj;f.textContent='✧';f.title=title;f.ariaLabel=title;f.style.left=x+'%';f.style.top=y+'%';f.onclick=()=>{note(k);f.hidden=true;save(0);openBox(title);el('p',inside,desc);btn(inside,'Записать в дневник',closePanel)}}
$('who').textContent=who;full=txt;ready=false;$('line').textContent='';let key='v2/'+G.id+'/'+G.i;wasRead=db.seen[key];if(add||!G.log.length)G.log.push([who,txt]);save(0)
if(skip&&!wasRead){skip=false;buttons()}
if(cfg.motion&&!cfg.soft&&['incident','blank','phrase','thursday'].includes(G.id)&&!G.i)world.animate([{transform:'translateX(0)'},{transform:'translateX(5px)'},{transform:'translateX(-4px)'},{transform:'translateX(0)'}],{duration:260});if(!cfg.speed||skip)finish();else{let pos=0;typing=setInterval(()=>{pos++;$('line').textContent=txt.slice(0,pos);if(pos>=txt.length)finish()},cfg.speed)}}
function finish(){clearInterval(typing);ready=true;$('line').textContent=full;db.seen['v2/'+G.id+'/'+G.i]=1;schedule()}
function schedule(){clearTimeout(timer);if(!box.open&&ready&&!document.body.classList.contains('hide')&&(auto||skip))timer=setTimeout(()=>advance(),skip?90:1050+full.length*53)}
function advance(manual=false){if(!G||box.open)return;if(document.body.classList.contains('hide'))return hide();if(manual&&(auto||skip)){auto=skip=false;buttons();clearTimeout(timer)}if(!ready)return finish();if(G.i===sc.lines.length-1)return endScene();G.i++;render()}
function endScene(){if(typeof sc.next==='string')return go(sc.next)
G.i=sc.lines.length-1;stop();ready=true
if(sc.end){if(!db.ends.includes(sc.end))db.ends.push(sc.end);award(sc.end);save(0);openBox('Конец главы • '+sc.end,'end');el('img',inside).src=pic(sc.bg);el('p',inside,'Эпилоги главы   '+db.ends.length+' / '+endings.length+'   ·   Улики и обещания сохранены.');btn(inside,'В дневник',()=>panel('Дневник'));btn(inside,'Главное меню',home);return}
openBox(sc.map?'Лельчицы • после уроков':'Как поступить?','pick')
if(sc.map){let map=el('div',inside,'','map');map.innerHTML='<svg viewBox="0 0 540 125" width="100%"><path fill="#92d2e7" d="M398 13Q529 -8 513 59T384 99Q335 65 398 13"/><path fill="none" stroke="#997cac" stroke-width="4" stroke-dasharray="7 5" d="M10 80L110 48 244 92 390 58M110 48L265 18 305 73"/><g fill="#4a3476" font-family="Georgia" font-style="italic" font-size="17"><text x="20" y="35">Гимназия</text><text x="200" y="115">Остановка</text><text x="400" y="64">Мох</text><text x="239" y="15">Турники</text></g></svg>'}
for(let [label,to,flag,cond] of sc.next)if(has(cond))btn(inside,label,()=>go(to,flag))}
function openBox(title,type='panel'){box.classList.remove('book','profile');clearTimeout(timer);mode=type;$('heading').textContent=title;inside.replaceChildren();if(!box.open)box.showModal();box.scrollTop=0;box.querySelector('.close').hidden=type==='end'}
function closePanel(){if(mode==='end')return;box.close();mode='';schedule()}
box.oncancel=e=>{e.preventDefault();closePanel()}
function hide(){document.body.classList.toggle('hide');schedule()}
function buttons(){if($('auto')){$('auto').classList.toggle('active',auto);$('skip').classList.toggle('active',skip)}}
function togg(a){if(a){auto=!auto;skip=false}else{if(!wasRead&&!skip)return notice('Пропуск доступен только для ранее прочитанных строк');skip=!skip;auto=false}buttons();if(skip)finish();schedule()}
const menus=['Загрузить игру','Галерея','Достижения','Персонажи','Музыка','Настройки','Авторы','На весь экран']
function screen(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>notice('Полный экран недоступен'))}
function links(par,arr){let g=el('div',par,'','grid');arr.forEach(t=>btn(g,t,()=>panel(t),''))}
function settings(){document.body.classList.toggle('still',!cfg.motion);$('air').style.opacity=cfg.motion/100;if(ambient)ambient.g.gain.setTargetAtTime(cfg.fx*.001,ctx.currentTime,.15);if(bus)bus.gain.setTargetAtTime(cfg.music/100,ctx.currentTime,.12);persist()}
function panel(t){audio();if(t==='На весь экран')return screen();if(t==='Главное меню')return home();openBox(t)
const para=s=>el('p',inside,s)
switch(t){
case 'Меню':links(inside,['Дневник','История','Сохранить','Загрузить игру','Настройки','Галерея','Достижения','Персонажи','На весь экран','Главное меню']);break
case 'История':for(let [n,s] of G.log){el('strong',inside,n);para(s)}box.scrollTop=box.scrollHeight;break
case 'Дневник':para($('clock').textContent);para('① Математика　② Физика　③ Английский　④ Литература　⑤ Обществоведение　⑥ Физкультура');para('✎  '+(G.notes.length?G.notes.join('　 •　 '):'Спросить Егора, какой сегодня год.'));if(has('reel'))para('ЧЕТВЕРГ. ЧЕТВЕРГ. Кто написал это моим почерком?');btn(inside,'Заметки о ребятах',()=>panel('Персонажи'));break
case 'Авторы':para('Лельчицы. Десять лет назад • Том I');para('Замысел, герои и фотоматериалы — Роман. Сценарий, код, оригинальная музыка и оформление — ChatGPT. Иллюстрации созданы с помощью генеративной модели.');para('Художественный вымысел. События и реплики не описывают реальные поступки людей.');para('Пробел — дальше, H — скрыть, S / L — быстрый слот, Esc — меню. Ищи блики ✧ в сценах.');break
case 'Настройки':for(let [k,n] of Object.entries({speed:'Задержка буквы, мс',music:'Музыка',fx:'Звуки',motion:'Эффекты',soft:'Мягкие переходы'})){let l=el('label',inside,n),i=el('input',l);i.type=k==='soft'?'checkbox':'range';if(k==='speed')i.max=65;i.value=cfg[k];i.checked=cfg[k];i.oninput=()=>{cfg[k]=k==='soft'?i.checked:+i.value;settings()}}break
case 'Музыка':songs.forEach((n,i)=>btn(inside,'▷　'+n,()=>music(i)));btn(inside,'Пауза',()=>music(-1));break
case 'Достижения':para(db.awards.length+' / '+(Object.keys(prizes).length+endings.length));[...Object.values(prizes),...endings].forEach(n=>para(db.awards.includes(n)?'✦ '+n:'◇  …'));break
case 'Персонажи':album();break
case 'Галерея':for(let [id,n] of Object.entries(cgs)){if(db.gallery.includes(id)){let i=el('img',inside);i.src=pic(id);i.onclick=()=>{openBox(n);el('img',inside).src=pic(id);box.style.width='min(1200px,95vw)';box.addEventListener('close',()=>box.style.width='',{once:true})};para(n)}else para('◇  Сцена ещё не открыта')}break
default:for(let i=t==='Сохранить'?1:0;i<=6;i++){let s=db.slots[i];btn(inside,(i===0?'Авто':i===1?'Быстрый':'Слот '+i)+'   ·   '+(s?story[s.id].time+' '+places[story[s.id].bg]+' / '+s.log.length:'Свободен'),()=>{if(t==='Сохранить'){save(i);closePanel()}else restore(i)}).disabled=!s&&t!=='Сохранить'}
btn(inside,'Экспорт всех записей',()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='lelchitsy.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)})
let l=el('label',inside,'Импорт вместо текущих записей'),file=el('input',l);file.type='file';file.accept='.json';file.onchange=async()=>{try{let d=JSON.parse(await file.files[0].text());if(!d.cfg||!d.seen||![d.gallery,d.awards,d.ends].every(Array.isArray)||Object.values(d.slots).some(s=>!story[s.id]?.lines?.[s.i]||!s.flags||!Array.isArray(s.log)||!Array.isArray(s.notes)))throw 0;db=d;cfg=d.cfg;settings();home()}catch{l.textContent='Файл не подходит'}}}}
menus.forEach(n=>btn($('menu'),n,()=>panel(n),''))
for(let [n,f,id] of [['Дневник',()=>panel('Дневник')],['История',()=>panel('История')],['Авто',()=>togg(true),'auto'],['Пропуск',()=>togg(false),'skip'],['Сохранить',()=>panel('Сохранить')],['Загрузить',()=>panel('Загрузить игру')],['Скрыть',hide],['⛶',screen]])btn($('bar'),n,f,'').id=id||''
document.addEventListener('keydown',e=>{if(box.open||!G||e.ctrlKey||e.altKey||e.metaKey)return;let f={Space:()=>advance(true),Enter:()=>advance(true),KeyH:hide,KeyS:()=>save(1),KeyL:()=>restore(1),Escape:()=>panel('Меню'),KeyA:()=>togg(true),KeyF:screen}[e.code];if(f){e.preventDefault();f()}})
for(let i=0;i<42;i++){let b=el('b',$('air'));b.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;animation-delay:-'+Math.random()*10+'s'}
document.addEventListener('pointerdown',()=>{audio();if(!G&&track<0)music(0)},{once:true})
settings();home()



function album(){
 openBox('Персонажи')
 box.classList.add('book')
 let grid=el('div',inside,'','roster')
 for(const [id,[name]] of Object.entries(cast)){
  const b=btn(grid,'',()=>profile(id),'card')
  let frame=el('div',b),im=el('img',frame)
  im.src=pic(id);im.alt='';el('span',b,name)
 }
}
function profile(id){
 const keys=Object.keys(cast),idx=keys.indexOf(id),[name,bio]=cast[id]
 openBox(name);box.classList.add('profile')
 let wrap=el('div',inside,'','bio'),im=el('img',wrap)
 im.src=pic(id);im.alt=name
 let text=el('div',wrap)
 el('small',text,'ЛЕЛЬЧИЦЫ　 /　 '+String(idx+1).padStart(2,'0')+' ИЗ 19')
 el('p',text,bio)
 let nav=el('div',text,'','pager')
 btn(nav,'←',()=>profile(keys[(idx+keys.length-1)%keys.length]),'').ariaLabel='Назад'
 btn(nav,'К списку',album,'primary')
 btn(nav,'→',()=>profile(keys[(idx+1)%keys.length]),'').ariaLabel='Вперёд'
}
document.documentElement.style.setProperty('--hero','url("'+pic('p')+'")')
