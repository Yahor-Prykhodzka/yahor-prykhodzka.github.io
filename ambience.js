let noise,ambient
function atmosphere(bg){
 if(!ctx)return
 if(ambient){let old=ambient;old.g.gain.setTargetAtTime(0,ctx.currentTime,.25);old.s.stop(ctx.currentTime+1);ambient=null}
 if(!cfg.fx||track<0)return
 let band={lake:540,sun:420,office:980,stop:350,school:760,sport:680,bus:125,village:720,room:190,girl:530,last:460,lab:115}[bg]
 if(!band)return
 if(!noise){noise=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate);let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(.68+.19*Math.cos(i*2*Math.PI/a.length)+.13*Math.cos(i*6*Math.PI/a.length))}
 let s=ctx.createBufferSource(),g=ctx.createGain(),filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=band;s.buffer=noise;s.loop=true;g.gain.value=0;g.gain.setTargetAtTime(cfg.fx*.001,ctx.currentTime,.6);s.connect(filter).connect(g).connect(ctx.destination);s.start();ambient={s,g}
}
