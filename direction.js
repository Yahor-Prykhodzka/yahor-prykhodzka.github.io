'use strict';
// Direction is separate from the dialogue so the first edition's bookmarks still work.
const places={
 cover:['После звонка','Сколько раз ни рисую реку, гимназия получается на другом берегу.'],
 school:['Гимназия','Обещал Димке распутать галстук. До звонка пять секунд.'],
 room:['Кабинет 17','Шесть клеток. Я нас пересчитал дважды. Без Лёхи нас только пятеро.'],
 river:['Уборть','У красного шарфа распущен край. Алина всё время прячет нитку в кулаке.'],
 under:['Под водой','Я наклонился, и он тоже. Хотя должен был откинуться назад.'],
 wood:['Старая гать','Между досками видно звёзды. А наверху пока светло.'],
 flood:['За стеклом','На дне теперь наш кабинет. Не хватает только одной парты. Моей.'],
 stop:['Остановка','Укроп обошёлся дороже цветов. Хорошо, что я взял денег на два билета.'],
 bus:['До конечной','Положу оба билета в коробку. Вообще-то я всегда так делаю.']
};
const asset=name=>'assets/'+name+'.webp';
function backdrop({id,i}){
 const s=story[id];
 if(id==='reflection'&&(i===1||i===2))return 'under';
 if(s.bg==='room'&&s.mood==='dark')return 'flood';
 if(id==='love'&&i>=6)return i>=11?'bus':'stop';
 if(id==='truth'&&i>=3)return i===3?'school':'room';
 return s.bg;
}
function direct(entry,portraits){
 const {id}=entry;
 const bg=backdrop(entry);
 const mood=story[id].mood;
 const tense=['dark','night'].includes(mood)||id==='reflection';
 // Maintain stage positions while alternating speakers.
 if(portraits==='be')portraits='eb';
 let actors=Array.from(portraits,c=>
  tense&&['e','b'].includes(c)?c+'2':c);
 if(bg==='bus'||bg==='under')actors=[];
 return {bg,actors,mood,score:
  bg==='bus'?'homeward':bg==='stop'?'stop':
  id==='bad'?'lost':id==='truth'?'clear':
  bg==='under'||id==='reflection'?'depths':mood||bg};
}
