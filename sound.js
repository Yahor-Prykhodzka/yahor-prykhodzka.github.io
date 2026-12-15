const songs=['Поля в клетку','Понедельник','Майский свет','По уважительной причине','Свои','Обратная дорога','Озеро Мох','За поворотом','Пустая парта','Выдержка','Вторая сторона','Не проявилось','Снимок на память']
const scores=['02476421','04795420','42027497','04749729','24057420','74209742','97454202','02794245','01514310','04261432','07429472','43102410','47974252']
let ctx,track=-1,beat=0,bus,metronome
function audio(){if(!ctx){ctx=new AudioContext();metronome=setInterval(tick,90)}if(ctx.state==='suspended')ctx.resume()}
function tone(freq,duration,amp,type='sine',delay=0,out=ctx.destination){const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;o.type=type;o.frequency.value=freq;o.connect(g).connect(out);g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(Math.max(.00002,amp),t+.035);g.gain.exponentialRampToValueAtTime(.00001,t+duration);o.start(t);o.stop(t+duration+.01)}
function fx(kind){if(!ctx||!cfg.fx)return;let a=cfg.fx*.001
if(kind==='bell'||kind==='warp'){for(let i=0;i<8;i++)tone((kind==='warp'?700-i*54:930)+i%2*330,.68,a,'triangle',i*.11)}
else if(kind==='star')[523,659,784,1047].forEach((f,i)=>tone(f,.7,a,'sine',i*.09))
else if(kind==='bird') [1750,2130,1860].forEach((f,i)=>tone(f,.13,a*.32,'sine',i*.12))
else if(kind==='step')for(let i=0;i<4;i++)tone(110-i%2*20,.15,a,'triangle',.36*i)
else tone(490,.08,a*.45)}
let next=0
function music(n){if(!ctx||track===n)return;if(bus)bus.gain.setTargetAtTime(0,ctx.currentTime,.25);track=n;beat=0;bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);bus.gain.setTargetAtTime(cfg.music/100,ctx.currentTime,.4);next=ctx.currentTime}
function tick(){if(track<0||document.hidden||ctx.currentTime<next)return
let n=track,i=beat++,slow=[1,5,6,7,8,10,11,12].includes(n),minor=[1,8,9,11].includes(n),root=174.61*2**([2,0,4,5,7,2,0,5,-2,0,4,-3,2][n]/12),step=[0,2,minor?3:4,5,7,minor?8:9,minor?10:11],hz=k=>root*2**(Math.floor(k/7)+step[k%7]/12),ch=(minor?[0,5,3,4]:[0,4,5,3])[(i>>3)%4],len=slow?.455:n===3?.24:.34;next=ctx.currentTime+len
if(!(i%8)){tone(hz(ch)/2,len*10,.14,'sine',0,bus);tone(hz(ch+2),len*7,.04,'triangle',0,bus)}
tone(hz(ch+[0,4,2,4,0,2,4,2][i%8]),len*3,.066,'sine',0,bus)
if(i%8!==7&&i%16<14){let f=hz(+scores[n][i%8]+(i%32>=16?2:0))*2;tone(f,len*3,.071,'sine',0,bus);tone(f*2,len,.012,'triangle',0,bus)}
if(i%32===12&&[0,2,6].includes(n))fx('bird')}
document.addEventListener('visibilitychange',()=>{if(ctx)document.hidden?ctx.suspend():ctx.resume()})
