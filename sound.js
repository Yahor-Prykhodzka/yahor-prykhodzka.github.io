'use strict';
// A single browser audio graph. All cues, including whispered syllables, are synthesized locally.
const audio=(()=>{
 let ctx,gain,buffer,mode='',beat=0,timer,volume=.45,quiet=false,bus,score,music=.75;
 function init(){
  if(!window.AudioContext)return;
  if(!ctx){
   ctx=new AudioContext();
   gain=ctx.createGain();
   const limiter=ctx.createDynamicsCompressor();
   limiter.threshold.value=-16; limiter.ratio.value=8;
   gain.connect(limiter).connect(ctx.destination);
   buffer=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate);
   let data=buffer.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
   set(volume,quiet);
   channel();
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 }
 function channel(){
  if(bus){
   let old=bus;
   old.gain.setTargetAtTime(0,ctx.currentTime,.065);
   setTimeout(()=>old.disconnect(),400);
  }
  bus=ctx.createGain();bus.connect(gain);
  score=ctx.createGain();score.gain.value=music;score.connect(bus);
  const echo=ctx.createDelay(),send=ctx.createGain();
  echo.delayTime.value=.34;send.gain.value=.16;
  score.connect(echo).connect(send).connect(bus);
 }
 function set(v,q,m=music){
  volume=v;quiet=q;music=m;
  if(score)score.gain.setTargetAtTime(m,ctx.currentTime,.04);
  if(gain)gain.gain.setTargetAtTime(v,ctx.currentTime,.025);
 }
 function sound(freq,end,len,amp,delay=0,wave='sine',attack=.015,pan=0,q=1,dest=bus){
  if(!ctx||!volume)return;
  const time=ctx.currentTime+delay, env=ctx.createGain(),st=ctx.createStereoPanner();
  let src;
  if(wave==='noise'){
   src=ctx.createBufferSource();src.buffer=buffer;src.loop=true;
   const f=ctx.createBiquadFilter();f.type='bandpass';f.Q.value=q;
   f.frequency.setValueAtTime(freq,time);f.frequency.exponentialRampToValueAtTime(end,time+len);
   src.connect(f).connect(env);
  }else{
   src=ctx.createOscillator();src.type=wave;
   src.frequency.setValueAtTime(freq,time);src.frequency.exponentialRampToValueAtTime(end,time+len);
   src.connect(env);
  }
  st.pan.value=pan;env.connect(st).connect(dest);
  env.gain.setValueAtTime(.00001,time);
  env.gain.exponentialRampToValueAtTime(amp,time+attack);
  env.gain.exponentialRampToValueAtTime(.00001,time+len);
  src.start(time);src.stop(time+len+.01);
 }
 function water(){
  sound(1200,240,2.1,.23,0,'noise',.13,-.32);
  for(let i=0;i<16;i++){
   let f=240+Math.random()*700;
   sound(f,f*2.7,.095,.03+Math.random()*.049,Math.random()*.74,'sine',.009,Math.random()*1.5-.75);
  }
 }
 function whisper(){
  // Unvoiced consonants and vowels, panned calls and a distant delayed response.
  for(let i=0;i<2;i++){
   let pan=i?.78:-.75;
   [[.02,1200,3500,.08],[.08,820,1130,.39],[.37,3400,2100,.32],[.56,720,1300,.4],[1.1,3100,4400,.26],[1.22,480,2100,.5],[1.57,5900,3600,.49]]
   .forEach(([t,a,b,d])=>{
    for(let f of [a,b])sound(f,f*.91,d,.4/(1+i),t+i*.44,'noise',d*.23,pan,9);
   });
  }
 }
 function cue(type){
  if(!ctx||!type)return;
  if(type==='ring'&&!quiet){
   for(let j=0;j<2;j++)[698,880,1046,880].forEach((f,i)=>sound(f,f,.21,.069,j*.94+i*.145,'triangle',.015,.42));
  }
  if(type==='door'){
   sound(145,53,1.3,.22,.07,'triangle',.05);
   sound(1800,390,1,.21,0,'noise',.13);
  }
  if(type==='bus'){
   sound(300,830,2,.19,.05,'noise',.27,-.55);
   sound(74,108,3.8,.13,.6,'triangle',.8,.4);
  }
  if(type==='water')water();
  if(type==='whisper')whisper();
  if(type==='tap')for(let i of [0,.28,.54])for(let f of [700,1842,2700])sound(f,f,.19,.076,i,'sine',.002);
  if(type==='bell'||type==='siren'){
   for(let i=0;i<16;i++)for(let f of [744,1190,1810])sound(f,f*.99,.28,.049,i*.067,'sine',.004);
   if(type==='siren'&&!quiet)for(let f of [530,538])sound(f,980,3.8,.115,.45,'triangle',1.45);
  }
  if(type.startsWith('hit')&&!quiet){
   sound(149,29,1.4,.74,0,'sine',.003);
   sound(4100,88,.87,.64,0,'noise',.004);
   for(let f of [387,421,667])sound(f,type==='hit2'?90:1110,.72,.126,.03,'sawtooth',.012);
   if(type==='hit3')whisper();
  }
 }
 // Shared melodic motif. Each location changes its voicing, tempo and harmony.
 const themes={
  school:[565,[50,57,61,64,0,61,59,57,47,54,59,62,0,57,54,52]],
  room:[665,[57,61,64,0,69,0,66,64,54,57,62,0,61,0,57,0]],
  river:[890,[50,57,60,0,55,52,50,0,53,57,64,62,60,0,57,0]],
  clear:[975,[50,57,62,64,66,0,64,0,59,62,61,0,57,0,0,0]],
  stop:[780,[57,62,64,0,61,57,0,0]],
  homeward:[580,[50,57,62,66,64,62,69,0,54,59,62,66,64,61,57,0]]
 };
 function playKey(note,level,delay,pan){
  const f=440*2**((note-69)/12);
  for(const [ratio,amp,len] of [[1,1,3.7],[2.003,.24,1.34],[3.99,.062,.76]]){
   sound(f*ratio,f*ratio*.999,len,amp*level,delay,'sine',.009,pan,1,score);
  }
 }
 function loop(){
  if(!ctx||!mode)return;
  const [period,notes]=themes[mode]||[2150,null];
  if(notes){
   const note=notes[beat%notes.length];
   if(note){
    playKey(note,.117,0,.15);
    if(beat%4===0)playKey(note-12,.088,.033,-.31);
    if(beat%8===0&&mode==='homeward')playKey(note+7,.056,.12,.43);
   }
   if(mode==='river'&&beat%3===0)sound(770,310,4,.087,0,'noise',.8,.45);
   if(mode==='homeward'&&beat%4===0)sound(89,80,4,.074,0,'noise',.7,0,2);
  }else{
   for(let f of [55,55.8,82.4])sound(f,f*.97,4.7,.087,0,'sine',1.25,0,1,score);
   if(mode==='lost')playKey([62,61,56,50][beat%4],.12,.1,-.28);
   if(mode==='depths'||mode==='dark')sound(155,67,3,.18,.4,'noise',.32,.4,3);
   sound(270,780,4,.16,0,'noise',.85,Math.sin(beat)*.7);
   if(beat%5===3)whisper();
  }
  beat++;
  timer=setTimeout(loop,period);
 }
 function scene(next){
  if(!ctx||mode===next)return;
  clearTimeout(timer);mode=next;beat=0;channel();loop();
 }
 document.addEventListener('visibilitychange',()=>{
  if(ctx) (document.hidden?ctx.suspend():ctx.resume()).catch(()=>{});
 });
 return {init,set,cue,scene};
})();
