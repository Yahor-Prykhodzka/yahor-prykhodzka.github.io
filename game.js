'use strict';
const $=id=>document.getElementById(id);
const paths={
 album:'M5 3h16v18H5z M3 7h4M3 12h4M3 17h4M9 15l3-4 3 3 2-2 2 3M17 7h.1',
 eye:'M2 12Q12 -3 22 12Q12 27 2 12z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 pause:'M8 5v14M16 5v14',
 pen:'M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1z M15 5l4 4 M4 16l4 4 M14 20h7',
 save:'M5 4q0-2 2-2h10q2 0 2 2v18l-7-5-7 5z M9 7h6',
 people:'M15 20v-2a6 5 0 0 0-12 0v2 M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M16 4q6 3 0 7 M17 14q5 1 5 6',
 gear:'M10 2h4l.6 2.5 2 .9 2.4-1.1 2.2 3.2-1.7 2 .4 1.8 2.1 1v3.1l-2.7.5-1.1 1.6.4 2.4-3.1 1.6-1.7-1.8h-3.6l-1.7 1.8-3.1-1.6.4-2.4-1.1-1.6-2.7-.5v-3.1l2.1-1 .4-1.8-1.7-2L5 4.3l2.4 1.1 2-.9z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 pin:'M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 full:'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',
 shrink:'M9 3v6H3 M15 3v6h6 M21 15h-6v6 M9 21v-6H3',
 back:'M9 5l-7 7 7 7 M2 12h20',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 home:'M2 11l10-9 10 9 M5 9v12h5v-7h4v7h5V9',
 cross:'M5 5l14 14M5 19 19 5',
 on:'M3 9h4l5-5v16l-5-5H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
 off:'M3 9h4l5-5v16l-5-5H3z M16 9l6 6M16 15l6-6',
 play:'M6 3l14 9-14 9z'
};
function icon(key){return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[key]+'"/></svg>'}
document.querySelectorAll('[data-i]').forEach(el=>{
 el.setAttribute('aria-label',el.getAttribute('aria-label')||el.textContent);
 el.insertAdjacentHTML('afterbegin',icon(el.dataset.i));
});
for(let i=0;i<14;i++){
 const leaf=document.createElement('i');
 leaf.style.cssText='width:'+(7+i*.86)+'px;aspect-ratio:1.55;left:'+(i*8+1)+'%;animation-duration:'+(13+i%6*2)+'s;animation-delay:-'+i*3.13+'s';
 $('leaves').append(leaf);
}
for(let i=0;i<32;i++){
 const speck=document.createElement('i');
 speck.style.cssText='left:'+Math.random()*100+'%;top:'+(Math.random()*88+12)+'%;animation-delay:-'+Math.random()*12+'s;animation-duration:'+(9+Math.random()*11)+'s';
 $('air').append(speck);
}
const popup=$('popup'),content=$('body');
let trail=[],typing,hitTimer,toastTimer,finished=false;
const memory={};
let volatile=false;
function get(key,fallback=null){
 if(volatile&&key in memory)return structuredClone(memory[key]);
 try{return JSON.parse(localStorage.getItem('ubort.v1.'+key))??fallback}
 catch{return fallback}
}
function set(key,value){
 try{localStorage.setItem('ubort.v1.'+key,JSON.stringify(value))}
 catch{
  memory[key]=structuredClone(value);
  if(!volatile)alert('Хранилище недоступно. Записи сохранятся только до закрытия страницы.');
  volatile=true;
 }
}
const prefs=get('prefs',{volume:45,mute:false,speed:21,quiet:matchMedia('(prefers-reduced-motion: reduce)').matches});
const earned=get('ends',[]);
const found=new Set(['cover',...get('found',[])]);
let autoRead=false,autoTimer;
function schedule(){
 clearTimeout(autoTimer);
 if(!autoRead||typing||document.hidden||popup.open||$('play').hidden)return;
 if(finished||$('go').hidden)return toggleAuto(false);
 autoTimer=setTimeout(advance,Math.max(2400,1050+line().text.length*49));
}
function toggleAuto(value){
 autoRead=value;
 $('auto').setAttribute('aria-pressed',String(value));
 $('auto').innerHTML=icon(value?'pause':'play')+(value?'Пауза':'Авто');
 $('auto').setAttribute('aria-label',value?'Пауза':'Авточтение');
 schedule();
}
$('auto').onclick=()=>toggleAuto(!autoRead);
document.addEventListener('visibilitychange',schedule);
function toggleUI(value){
 if(value)toggleAuto(false);
 document.body.classList.toggle('viewing',value);
}
$('hide').onclick=()=>toggleUI(true);
const label=v=>people[v]?.[1]||({v:'Голос',n:'Павел Колос'})[v];
const last=()=>trail.at(-1);
const part=()=>story[last().id];
const line=()=>part().lines[last().i];
function choices(){
 const flags={};
 for(let entry of trail)if(entry.flag)flags[entry.flag]=true;
 const next=part().next;
 return typeof next==='function'?next(flags):next;
}
function toast(text){
 clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=text;
 toastTimer=setTimeout(()=>$('toast').hidden=true,2200);
}
function modal(title,html){
 toggleAuto(false);
 popup.className='grid';
 $('heading').textContent=title;content.innerHTML=html;content.scrollTop=0;
 if(!popup.open)popup.showModal();
 $('close').focus({preventScroll:true});
}
$('close').onclick=()=>popup.close();
popup.onclick=e=>{
 const b=popup.getBoundingClientRect();
 if(e.target===popup&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))popup.close();
};
function btn(title,fn,cls='redbtn',parent=content){
 const b=document.createElement('button');b.textContent=title;b.className=cls;b.onclick=fn;parent.append(b);return b;
}
function titleButton(id,svg,text){
 $(id).innerHTML=icon(svg);$(id).title=text;$(id).setAttribute('aria-label',text);
}
function updatePrefs(){
 document.body.classList.toggle('quiet',prefs.quiet);
 titleButton('sound',prefs.mute||!prefs.volume?'off':'on',prefs.mute||!prefs.volume?'Включить звук':'Выключить звук');
 audio.set(prefs.mute?0:prefs.volume/100,prefs.quiet,(prefs.music??75)/100);
}
updatePrefs();
$('sound').onclick=()=>{
 prefs.mute=prefs.volume?!prefs.mute:false;prefs.volume||=45;
 updatePrefs();set('prefs',prefs);audio.init();if(!prefs.mute)audio.cue('tap');
};
if(!document.fullscreenEnabled)$('full').hidden=true;
$('full').onclick=async()=>{
 try{await (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}
 catch{toast('Полный экран недоступен в этом браузере')}
};
document.onfullscreenchange=()=>document.fullscreenElement?titleButton('full','shrink','Выйти из полного экрана'):titleButton('full','full','Во весь экран');
function settings(){
 modal('Настройки','<label>Громкость <output id="vol"></output><input type="range" id="volume" min="0" max="100"></label><label>Скорость текста<input type="range" id="speed" min="0" max="50"></label><label>Без резких эффектов<input type="checkbox" id="quiet"></label><small>Убирает скримеры, сирену и анимацию. Все сцены и выборы останутся.</small><br><p>Пробел допечатывает фразу или листает вперёд. A включает авточтение до ближайшего выбора. H скрывает тетрадь. Нажмите на экран, чтобы вернуть её. Стрелка влево возвращает на шаг назад. Цифрами можно выбрать ответ. Esc открывает настройки или закрывает окно.</p>');
 $('volume').closest('label').insertAdjacentHTML('afterend','<label>Музыка <output id="musicVol"></output><input type="range" id="music" min="0" max="100"></label>');
 $('music').value=prefs.music??75;$('musicVol').textContent=$('music').value+'%';
 $('music').oninput=()=>{prefs.music=+$('music').value;$('musicVol').textContent=prefs.music+'%';updatePrefs();set('prefs',prefs)};
 $('volume').value=prefs.mute?0:prefs.volume;$('vol').textContent=$('volume').value+'%';
 $('speed').value=50-prefs.speed;$('quiet').checked=prefs.quiet;
 $('volume').oninput=()=>{prefs.mute=false;prefs.volume=+$('volume').value;$('vol').textContent=prefs.volume+'%';audio.init();updatePrefs();set('prefs',prefs)};
 $('volume').onchange=()=>audio.cue('tap');
 $('speed').oninput=()=>{prefs.speed=50-$('speed').value;set('prefs',prefs)};
 $('quiet').onchange=()=>{prefs.quiet=$('quiet').checked;updatePrefs();set('prefs',prefs)};
}
$('prefs').onclick=$('settings').onclick=settings;
$('info').onclick=()=>{
 modal('Уборть · После звонка','<p>Психологический хоррор, 16+. В игре есть темы утраты, травли и утопления, резкие звуки, искажения лиц и вспышки.</p><p>События, персонажи и предание о Перекличке вымышлены. Место действия — Лельчицы, Гомельская область, осень 2011 года.</p><h3>Открыто финалов — '+earned.length+' из 3</h3>'+Object.keys(endings).map(k=>'<div class="row">'+(earned.includes(k)?endings[k]:'???')+'</div>').join('')+'<br>');
 btn('Настройки',settings);
};
function cast(){
 modal('Персонажи','<div class="list"></div>');
 for(const [id,[name,short,desc,quote]] of Object.entries(people)){
  const b=btn('',()=>{
   modal(name,'<img class="bio" alt="" src="assets/'+id+'.webp"><p>'+desc+'</p><blockquote>«'+quote+'»</blockquote>');
   btn('← Все персонажи',cast,'minor');
  },'',content.firstChild);
  b.innerHTML='<img src="assets/'+id+'.webp" alt="">'+short;
 }
}
$('cast').onclick=cast;
function album(){
 const names=Object.keys(places);
 modal('Альбом Паши','<p>Открыто '+found.size+' из '+names.length+' иллюстраций. Новые снимки появятся здесь по ходу истории.</p><div class="photos"></div>');
 const grid=content.lastChild;
 names.forEach((key,i)=>{
  const [title,note]=places[key];
  const card=btn('',()=>{
   modal(title,'<button id="enlarge" aria-label="На весь экран"><img src="'+asset(key)+'" alt="'+title+'"></button><blockquote>'+note+'</blockquote>');
   popup.classList.add('gallery');
   $('enlarge').onclick=()=>popup.classList.toggle('zoom');
   btn('← В альбом',album,'minor');
  },'photo',grid);
  card.disabled=!found.has(key);
  card.innerHTML=card.disabled?'<span>№ '+(i+1)+'</span>Ещё не открыто':'<img alt="" src="'+asset(key)+'">'+title;
 });
}
$('album').onclick=album;
function confirmAction(title,text,yes,fn){
 modal(title,'<p>'+text+'</p>');btn(yes,fn);btn('Отмена',()=>popup.close(),'minor').style.marginLeft='18px';
}
function save(key){set(key,{date:Date.now(),trail:trail.slice()})}
function slots(){
 modal('Сохранения','<small>Игра запоминает каждую реплику в этом браузере. Для развилок есть три отдельные закладки.</small>');
 for(const key of ['auto','1','2','3']){
  const data=get(key),row=document.createElement('div'),desc=document.createElement('span');
  row.className='row';row.append(desc);content.append(row);
  desc.textContent=key==='auto'?'Автосохранение':'Закладка '+key;
  const sub=document.createElement('small');desc.append(sub);
  if(data){
   const {id,i}=data.trail.at(-1),s=story[id];
   sub.textContent=acts[s.act]+' · '+new Date(data.date).toLocaleString('ru-RU')+' · '+s.lines[i].text.slice(0,32)+'…';
   btn('Загрузить',()=>launch(data.trail),'',row);
  }else sub.textContent='Пусто';
  if(key!=='auto'&&!$('play').hidden){
   const write=()=>{save(key);slots()};
   btn('Записать',()=>data?confirmAction('Заменить запись?','Прежняя закладка '+key+' будет заменена текущей сценой.','Заменить',write):write(),'',row);
  }
 }
 if($('play').hidden&&get('auto'))btn('Новая игра',newGame,'minor').style.marginTop='18px';
}
$('saves').onclick=$('slot').onclick=slots;
$('log').onclick=()=>{
 modal('История','');
 for(const [index,{id,i,decision}] of trail.entries()){
  const scene=story[id],{voice,text}=scene.lines[i];
  const p=document.createElement('section');
  p.className='entry';
  p.innerHTML='<h3>'+label(voice)+'</h3>'+text;
  if(decision)btn('↶ '+decision,()=>confirmAction('Вернуться к выбору?','В автосохранении останется история до этой развилки. Ручные закладки сохранятся.','Вернуться',()=>rewind(index)),'minor',p);
  content.append(p);
 }
 content.scrollTop=content.scrollHeight;
};
function newGame(){
 modal('Перед началом','<p>В игре есть резкие звуки, вспышки, искажения лиц и сцены, связанные с утоплением. Персонажи и события вымышлены.</p><label>Без резких эффектов<input type="checkbox" id="safe"></label><br>'+(get('auto')?'<p>Новая игра заменит автосохранение. Ваши закладки останутся.</p>':''));
 $('safe').checked=prefs.quiet;
 btn('Начать',()=>{prefs.quiet=$('safe').checked;set('prefs',prefs);updatePrefs();launch([{id:'start',i:0}])});
}
$('start').onclick=newGame;
function home(){
 toggleAuto(false);toggleUI(false);$('hide').hidden=true;
 stopEffects();audio.scene('');popup.close();$('play').hidden=true;$('home').hidden=false;
 const data=get('auto');
 if(data){
  $('start').innerHTML=icon('play')+'Продолжить';$('start').setAttribute('aria-label','Продолжить');
  $('start').onclick=()=>launch(data.trail);
  if(!$('fresh')){
   const b=btn('',newGame,'strip',$('menu'));b.id='fresh';b.innerHTML=icon('pen')+'Новая игра';$('start').after(b);
  }
 }
}
$('exit').onclick=home;
function launch(state){
 audio.init();popup.close();trail=structuredClone(state);$('home').hidden=true;$('play').hidden=false;$('hide').hidden=false;
 for(const e of trail)found.add(backdrop(e));
 set('found',[...found]);render(false);
}
function stopEffects(){
 clearInterval(typing);typing=null;clearTimeout(hitTimer);$('shock').hidden=true;
}
function showText(){
 clearInterval(typing);typing=null;$('words').textContent=line().text;
 schedule();
}
const scraps={
 marks:'<img alt="Шесть клеток и красная волна" src="assets/marks.svg"><span>на месте. вместо.</span>',
 tomorrow:'<img alt="Рисунок Паши и Алины" src="assets/tomorrow.svg"><span>завтра, в четыре ♡</span>',
 register:'<div class="register"><div>18 октября 1986 г.</div><div>16. <del>Мудревская Алина</del></div><div><b>выбыла 18.10.86</b></div><div><b>утонула у старой гати</b></div></div>'
};
const glitches={
 hit1:['Лёха ↓','под партой вода'],
 hit2:['Ег̷о̷р̷','забрали × 3'],
 hit3:['Павел Мудревская','з д е с ь']
};
function render(cues=true){
 stopEffects();
 const s=part(),entry=last(),{voice,portraits,text,fx}=line(),end=entry.i===s.lines.length-1,opts=end?choices():null,select=Array.isArray(opts);
 finished=end&&opts===null;
 const {bg,actors:ids,mood,score}=direct(entry,portraits);
 const play=$('play'),stage=$('scene');
 if(!found.has(bg)){found.add(bg);set('found',[...found])}
 if(play.dataset.bg!==bg){
  const previous=$('previous');
  previous.getAnimations().forEach(a=>a.cancel());
  previous.style.backgroundImage=stage.style.backgroundImage;
  previous.style.filter=getComputedStyle(stage).filter;
  previous.style.backgroundPosition=getComputedStyle(stage).backgroundPosition;
  stage.style.backgroundImage='url("'+asset(bg)+'")';
  if(cues&&!prefs.quiet&&!glitches[fx])previous.animate([{opacity:1},{opacity:0}],{duration:570,easing:'ease-out'});
  play.dataset.bg=bg;
 }
 play.className=mood;
 $('chapter').textContent=acts[s.act]+'  ·  '+places[bg][0];
 $('name').textContent=label(voice);
 $('note').textContent=bg==='bus'?'два билета':entry.id==='love'&&entry.i<6?'завтра, в четыре':s.note;
 $('artifact').hidden=!scraps[fx];
 if(scraps[fx])$('artifact').innerHTML='<div class="grid">'+scraps[fx]+'</div>';
 if(glitches[fx]){
  $('play').dataset.hit=fx;
  [$('name').textContent,$('note').textContent]=glitches[fx];
 }else delete $('play').dataset.hit;
 const actors=$('actors');
 if(actors.dataset.ids!==ids.join()){
  actors.dataset.ids=ids.join();
  const previous=[...actors.children];
  for(let id of ids){
   let el=previous.find(img=>img.dataset.id===id);
   if(!el){
    el=document.createElement('span');el.className='portrait';el.dataset.id=id;
    const img=new Image();img.alt=label(id==='x'?'a':id[0]);img.src=asset(id);el.append(img);
    if(id[0]==='b'){
     const petals=Array.from({length:5},(_,i)=>'<path transform="rotate('+i*72+' 16 16)" d="M16 14 C9 3 21 -3 19 8 L17 14"/>');
     el.insertAdjacentHTML('beforeend','<svg aria-hidden="true" viewBox="0 0 32 32" class="flower">'+petals.join('')+'<circle cx="16" cy="16" r="2"/></svg>');
    }
   }
   actors.append(el);
  }
  previous.filter(el=>!ids.includes(el.dataset.id)).forEach(el=>el.remove());
 }
 actors.classList.toggle('inked',entry.id==='break'||s.act>1);
 actors.classList.toggle('missing',entry.id==='missing'||trail.some(e=>e.flag==='debt')&&s.act===4);
 for(const portrait of actors.children)portrait.classList.toggle('dim',portraits.includes(voice)&&ids.length>1&&portrait.firstChild.alt!==label(voice));
 $('go').hidden=select;$('go').textContent=finished?'Финал':'Далее';$('back').disabled=trail.length===1;
 $('options').replaceChildren();
 if(select)opts.forEach(([title,id,flag])=>btn(title,()=>{
  trail[trail.length-1]={...entry,decision:title};trail.push({id,i:0,flag});render();
 },'',$('options')));
 $('words').textContent='';$('line').dataset.text=text;
 if(prefs.speed&&cues&&!prefs.quiet&&!select){
  let i=0;
  typing=setInterval(()=>{i+=1;$('words').textContent=text.slice(0,i);if(i>=text.length)showText()},prefs.speed);
 }else showText();
 audio.scene(score);
 if(cues&&fx){
  audio.cue(fx);
  if(fx.startsWith('hit')&&!prefs.quiet){
   const face={hit1:'l',hit2:'e2',hit3:'p'}[fx];
   $('shock').innerHTML=[face,fx==='hit3'?'x':face].map(id=>'<img alt="" src="assets/'+id+'.webp">').join('');
   $('shock').hidden=false;
   hitTimer=setTimeout(()=>$('shock').hidden=true,590);
  }
 }
 if(finished&&!earned.includes(entry.id)){earned.push(entry.id);set('ends',earned)}
 save('auto');
}
function rewind(j){
 if(j<0)return;
 trail=trail.slice(0,j+1);delete last().decision;popup.close();render(false);
}
function finale(){
 const id=last().id;
 modal('«'+endings[id]+'»','<h3>'+({bad:'Плохой финал',truth:'Истинный финал',love:'Романтический финал'})[id]+'</h3><p>Открыто финалов — '+earned.length+' из 3.</p><p>'+({bad:'Что, если дать каждому ответить за себя?',truth:'У остановки могло быть завтра. Для этого нужны рисунок на двоих и немного терпения в классе.',love:'Однажды на полях журнала появилась остановка. Под ней — четыре буквы.'})[id]+'</p>');
 btn('К развилке',()=>rewind(trail.findLastIndex(e=>e.decision)));
 btn('В меню',home,'minor').style.marginLeft='18px';
}
function advance(){
 if(popup.open||$('play').hidden)return;
 if(document.body.classList.contains('viewing'))return toggleUI(false);
 if(typing)return showText();
 if(finished)return finale();
 const {id,i}=last();
 if(i+1<part().lines.length)trail.push({id,i:i+1});
 else{
  const next=choices();if(Array.isArray(next))return;
  trail.push({id:next,i:0});
 }
 render();
}
function back(){
 toggleAuto(false);
 if(trail.length<2)return;
 trail.pop();delete last().decision;render(false);
}
$('back').onclick=back;$('go').onclick=advance;
$('play').onclick=e=>{if(!e.target.closest('button,#actions,#options'))advance()};
document.addEventListener('keydown',e=>{
 if(popup.open||$('play').hidden||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
 if(document.body.classList.contains('viewing')){e.preventDefault();return toggleUI(false)}
 if(e.code==='KeyH')return toggleUI(true);
 if(e.code==='KeyA')return toggleAuto(!autoRead);
 if(e.key==='Escape')return settings();
 if(e.key==='ArrowLeft')return back();
 if(/^[123]$/.test(e.key))return $('options').children[+e.key-1]?.click();
 if(e.key==='Enter'&&document.activeElement.tagName==='BUTTON')return;
 if(['Enter',' ','ArrowRight'].includes(e.key)){e.preventDefault();advance()}
});
home();
for(const name of [...Object.keys(places),...Object.keys(people),'x','e2','b2'])new Image().src=asset(name);
