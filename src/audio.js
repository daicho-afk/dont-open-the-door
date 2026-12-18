/* ================= AUDIO v2 (procedural Web Audio: HRTF, occlusion, room reverb) ================= */
const AU={ctx:null,hrtf:true};
function auInit(){
  if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume();return}
  try{
    const C=window.AudioContext||window.webkitAudioContext;const c=AU.ctx=new C();
    AU.master=c.createGain();AU.master.gain.value=META.vol;
    const comp=c.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=8;comp.ratio.value=4;
    AU.bus=c.createGain();AU.bus.connect(comp);comp.connect(AU.master);AU.master.connect(c.destination);
    const sr=c.sampleRate;
    AU.white=c.createBuffer(1,sr*2,sr);let d=AU.white.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    AU.brown=c.createBuffer(1,sr*4,sr);d=AU.brown.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=(l+0.02*(Math.random()*2-1))/1.02;d[i]=l*3.5}
    AU.pink=c.createBuffer(1,sr*2,sr);d=AU.pink.getChannelData(0);let b0=0,b1=0,b2=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b0=.997*b0+w*.029591;b1=.985*b1+w*.032534;b2=.95*b2+w*.048056;d[i]=(b0+b1+b2+w*.05)*1.6}
    // two impulse responses: room (short, damped) and hall/tile (long, bright)
    const mkIR=(len,decay,bright)=>{const ir=c.createBuffer(2,sr*len,sr);for(let ch=0;ch<2;ch++){const b=ir.getChannelData(ch);let lp=0;for(let i=0;i<b.length;i++){const n=Math.random()*2-1;lp=lp+(n-lp)*bright;b[i]=lp*Math.pow(1-i/b.length,decay)*(i<sr*.004?0:1)}}return ir};
    AU.rev=c.createConvolver();AU.rev.buffer=mkIR(1.3,3.6,.35);const rg=c.createGain();rg.gain.value=.55;AU.rev.connect(rg);rg.connect(AU.bus);
    AU.rev2=c.createConvolver();AU.rev2.buffer=mkIR(2.4,2.6,.7);const rg2=c.createGain();rg2.gain.value=.5;AU.rev2.connect(rg2);rg2.connect(AU.bus);
    // glottal wave for voices (harmonics falling ~1/n^1.5)
    const N=24,re=new Float32Array(N),im=new Float32Array(N);for(let k=1;k<N;k++){im[k]=1/Math.pow(k,1.5)}AU.glot=c.createPeriodicWave(re,im);
    const loop=(buf,chain,g0)=>{const s=c.createBufferSource();s.buffer=buf;s.loop=true;let n=s;chain.forEach(f=>{n.connect(f);n=f});const g=c.createGain();g.gain.value=g0;n.connect(g);s.start();return g};
    const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=400;AU.rainLP=c.createBiquadFilter();AU.rainLP.type='lowpass';AU.rainLP.frequency.value=1500;
    AU.rain=loop(AU.pink,[hp,AU.rainLP],0);AU.rain.connect(AU.bus);
    const rl=c.createBiquadFilter();rl.type='lowpass';rl.frequency.value=160;AU.rumble=loop(AU.brown,[rl],0);AU.rumble.connect(AU.bus);
    const wb=c.createBiquadFilter();wb.type='bandpass';wb.frequency.value=420;wb.Q.value=.8;AU.wind=loop(AU.pink,[wb],0);AU.wind.connect(AU.bus);
    const tb=c.createBiquadFilter();tb.type='bandpass';tb.frequency.value=3200;tb.Q.value=.6;AU.tv=loop(AU.white,[tb],0);AU.tvPan=auPos(-4.27,.95,1.2);AU.tv.connect(AU.tvPan);
    const wt=c.createBiquadFilter();wt.type='bandpass';wt.frequency.value=2400;wt.Q.value=.5;AU.water=loop(AU.white,[wt],0);AU.waterN=auPos(-3,.95,-1.45,{rv:2});AU.water.connect(AU.waterN);
    const hum=c.createOscillator();hum.frequency.value=100;const hg=c.createGain();hg.gain.value=0;hum.connect(hg);AU.humN=auPos(-1.5,2.4,-5.1,{dry:1});hg.connect(AU.humN);hum.start();AU.hum=hg;
    AU.drone=c.createGain();AU.drone.gain.value=0;AU.drone.connect(AU.bus);
    [46,49.3,92.5,61.7].forEach((f,i)=>{const o=c.createOscillator();o.type='sine';o.frequency.value=f;const g=c.createGain();g.gain.value=i<2?.5:.12;o.connect(g);g.connect(AU.drone);o.start()});
  }catch(e){AU.ctx=null}
}
/* how many walls (and closed doors) lie between the listener and a point → low-pass + attenuation */
function auOcc(x,z){if(typeof wallsBetween!=='function'||!G||!G.P)return 0;return wallsBetween(G.P.x,G.P.z,x,z)}
function auRoomRv(x,z){if(z<-4.02)return 2;if(x<-1.1&&z<-1.2)return 2;return 1}
function auPos(x,y,z,o){o=o||{};const c=AU.ctx,p=c.createPanner();p.panningModel=AU.hrtf?'HRTF':'equalpower';p.distanceModel='inverse';p.refDistance=1.1;p.rolloffFactor=1.15;
  if(p.positionX){p.positionX.value=x;p.positionY.value=y;p.positionZ.value=z}else p.setPosition(x,y,z);
  const n=o.occ!==undefined?o.occ:auOcc(x,z),f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=[20000,1900,850,480][Math.min(3,n)];const g=c.createGain();g.gain.value=[1,.72,.5,.36][Math.min(3,n)];
  f.connect(g);g.connect(p);p.connect(AU.bus);
  if(!o.dry){const rv=o.rv||auRoomRv(x,z),s=c.createGain();s.gain.value=(rv===2?.55:.3)+n*.08;g.connect(s);s.connect(rv===2?AU.rev2:AU.rev)}
  f.pan=p;f.occF=f;f.occG=g;return f}
function auReocc(node,x,z){if(!AU.ctx||!node)return;const n=auOcc(x,z),t=AU.ctx.currentTime;node.frequency.setTargetAtTime([20000,1900,850,480][Math.min(3,n)],t,.15);node.occG.gain.setTargetAtTime([1,.72,.5,.36][Math.min(3,n)],t,.15)}
function auMove(node,x,y,z,t){const p=node.pan;if(p.positionX){if(t){p.positionX.linearRampToValueAtTime(x,t);p.positionZ.linearRampToValueAtTime(z,t);p.positionY.linearRampToValueAtTime(y,t)}else{p.positionX.value=x;p.positionY.value=y;p.positionZ.value=z}}else p.setPosition(x,y,z)}
function auListen(x,y,z,fx,fz){if(!AU.ctx)return;const l=AU.ctx.listener;
  if(l.positionX){l.positionX.value=x;l.positionY.value=y;l.positionZ.value=z;l.forwardX.value=fx;l.forwardY.value=0;l.forwardZ.value=fz;l.upX.value=0;l.upY.value=1;l.upZ.value=0}
  else{l.setPosition(x,y,z);l.setOrientation(fx,0,fz,0,1,0)}}
function auEnv(g,t,a,peak,dec){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(Math.max(.0002,peak),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dec)}
function nz(o){const c=AU.ctx;if(!c)return;const t=o.t||c.currentTime,s=c.createBufferSource();s.buffer=o.brown?AU.brown:o.pink?AU.pink:AU.white;s.loop=true;
  const f=c.createBiquadFilter();f.type=o.ft||'lowpass';f.frequency.setValueAtTime(o.f||800,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+(o.a||.005)+o.dur);f.Q.value=o.q||.7;
  const g=c.createGain();auEnv(g,t,o.a||.004,o.peak||.5,o.dur);s.connect(f);f.connect(g);g.connect(o.dest||AU.bus);
  s.start(t,Math.random()*1.5);s.stop(t+(o.a||.004)+o.dur+.1)}
function tone(o){const c=AU.ctx;if(!c)return;const t=o.t||c.currentTime,s=c.createOscillator();if(o.wave)s.setPeriodicWave(o.wave);else s.type=o.type||'sine';s.frequency.setValueAtTime(o.f,t);
  if(o.f2)s.frequency.exponentialRampToValueAtTime(o.f2,t+(o.a||.004)+o.dur);const g=c.createGain();auEnv(g,t,o.a||.004,o.peak||.3,o.dur);
  s.connect(g);g.connect(o.dest||AU.bus);s.start(t);s.stop(t+(o.a||.004)+o.dur+.1)}
/* a struck wooden panel: thud body + modal resonances + contact click */
function woodHit(t,dest,v,big){nz({t,brown:1,f:big?180:260,dur:big?.2:.12,peak:2.2*v,dest});[[118,.9],[203,.45],[331,.25],[517,.12]].forEach(m=>tone({t,f:m[0]*(big?.8:1)*(.97+Math.random()*.06),dur:.09+.05/m[1]*.05,peak:m[1]*v*.8,dest}));nz({t,f:1100,ft:'bandpass',q:1.6,dur:.025,peak:.45*v,dest})}
const SND={
  knock(x,y,z,n,gap,hard){if(!AU.ctx)return;const p=auPos(x,y,z),t0=AU.ctx.currentTime+.02,h=hard||1;for(let i=0;i<n;i++){const t=t0+i*gap*(.88+Math.random()*.24);woodHit(t,p,h*(.8+Math.random()*.4))}},
  bang(x,y,z,v){if(!AU.ctx)return;const p=auPos(x,y,z),t=AU.ctx.currentTime;woodHit(t,p,1.6*(v||1),true);nz({t,brown:1,f:90,dur:.35,peak:2.5*(v||1),dest:p});nz({t:t+.02,f:3000,ft:'highpass',dur:.06,peak:.25,dest:p})},
  chime(x,y,z){if(!AU.ctx)return;const c=AU.ctx,p=auPos(x,y,z,{occ:Math.max(0,auOcc(x,z)-1)}),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3800;lp.connect(p);const dg=c.createGain();dg.gain.value=.5;lp.connect(dg);dg.connect(AU.bus);const t0=c.currentTime+.02;
    [[659.3,0],[523.3,.62]].forEach(n=>{[[1,1],[2.01,.35],[3.02,.2],[4.3,.07],[5.4,.04]].forEach(h=>tone({t:t0+n[1],f:n[0]*h[0],dur:1.5/h[0]+.3,peak:.5*h[1],a:.003,dest:lp}));nz({t:t0+n[1],f:2400,ft:'bandpass',q:2,dur:.02,peak:.12,dest:lp})})},
  steps(x1,z1,x2,z2,n,gap,heavy){if(!AU.ctx)return;const c=AU.ctx,p=auPos(x1,0,z1),t0=c.currentTime+.05;auMove(p,x2,0,z2,t0+n*gap);
    for(let i=0;i<n;i++){const t=t0+i*gap*(.93+Math.random()*.14);nz({t,brown:1,f:heavy?150:190,dur:.1,peak:heavy?2:1.5,dest:p});nz({t:t+.012,f:1600,ft:'bandpass',q:1,dur:.04,peak:.07,dest:p})}},
  myStep(mat,v){v=v||1;const s=mat==='tile'?[420,2600,.05]:mat==='vinyl'?[320,1800,.03]:[240,1300,.025];nz({brown:1,f:s[0],dur:.07,peak:(.2+Math.random()*.1)*v});nz({f:s[1],ft:'bandpass',dur:.03,peak:s[2]*v});if(mat==='wood'&&Math.random()<.12)nz({f:900,f2:1300,ft:'bandpass',q:9,a:.03,dur:.18,peak:.06*v})},
  thunder(v){if(!AU.ctx)return;const t=AU.ctx.currentTime;nz({t,brown:1,f:700,f2:70,a:.04,dur:4.2,peak:2.4*v,dest:AU.rev});nz({t:t+.25,brown:1,f:300,f2:50,a:.3,dur:5,peak:1.8*v});nz({t,f:2500,f2:300,a:.01,dur:.5,peak:.25*v})},
  knob(x,y,z){if(!AU.ctx)return;const p=auPos(x,y,z,{occ:0});let t=AU.ctx.currentTime+.05;for(let i=0;i<9;i++){nz({t,f:2700+Math.random()*600,ft:'bandpass',q:9,dur:.05,peak:.5,dest:p});nz({t,brown:1,f:500,dur:.04,peak:.5,dest:p});t+=.14+Math.random()*.45}},
  lock(x,y,z){if(!AU.ctx)return;const p=auPos(x===undefined?0:x,y||1.2,z===undefined?-3.95:z,{occ:0}),t=AU.ctx.currentTime;nz({t,f:2200,ft:'highpass',dur:.022,peak:.6,dest:p});nz({t:t+.04,f:4200,ft:'bandpass',q:4,dur:.015,peak:.3,dest:p});nz({t:t+.075,brown:1,f:420,dur:.07,peak:1.6,dest:p});tone({t:t+.075,f:170,f2:120,dur:.05,peak:.3,dest:p})},
  creak(x,z){if(!AU.ctx)return;const p=auPos(x===undefined?0:x,1.2,z===undefined?-3.9:z,{occ:0}),t=AU.ctx.currentTime;[1,1.5,2.02].forEach((m,i)=>nz({t:t+i*.03,f:520*m,f2:1150*m,ft:'bandpass',q:22,a:.15,dur:1.25,peak:.5/(i+1),dest:p}));nz({t:t+1.2,brown:1,f:200,dur:.2,peak:.8,dest:p})},
  idoor(x,z,close){if(!AU.ctx)return;const p=auPos(x,1.2,z,{occ:0}),t=AU.ctx.currentTime;nz({t,f:700,f2:1000,ft:'bandpass',q:14,a:.08,dur:.5,peak:.22,dest:p});if(close){woodHit(t+.45,p,.8);nz({t:t+.45,f:3000,ft:'bandpass',q:3,dur:.03,peak:.3,dest:p})}},
  slide(){if(!AU.ctx)return;nz({f:700,f2:1200,ft:'bandpass',q:1.5,a:.1,dur:.7,peak:.2,dest:auPos(-2.7,1,4)})},
  drag(x,z){if(!AU.ctx)return;const p=auPos(x,.4,z,{occ:0}),t=AU.ctx.currentTime;for(let i=0;i<7;i++)nz({t:t+i*.11+Math.random()*.04,brown:1,f:320,dur:.12,peak:1.2,dest:p});nz({t,f:260,f2:180,ft:'bandpass',q:3,a:.1,dur:.8,peak:.4,dest:p})},
  power(){tone({f:110,f2:28,dur:.9,peak:.7});nz({brown:1,f:220,dur:.35,peak:1.4})},
  sw(){nz({f:1800,ft:'bandpass',q:3,dur:.02,peak:.35});nz({brown:1,f:600,dur:.03,peak:.4})},
  ring(n){if(!AU.ctx)return null;const c=AU.ctx,p=auPos(1.0,1.3,-3.2),g=c.createGain();g.connect(p);const t0=c.currentTime+.05;
    for(let i=0;i<n;i++){const t=t0+i*2.6;for(let k=0;k<20;k++){const tt=t+k*.045;tone({t:tt,f:1260,dur:.04,peak:.11,dest:g});tone({t:tt,f:1570,dur:.04,peak:.08,dest:g});tone({t:tt,f:2900,dur:.03,peak:.03,dest:g})}}return g},
  scream(){if(!AU.ctx)return;const c=AU.ctx,p=auPos(-9+Math.random()*18,0,-12,{rv:2}),t=c.currentTime,o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();
    o.setPeriodicWave(AU.glot);o.frequency.setValueAtTime(620,t);o.frequency.linearRampToValueAtTime(940,t+.35);o.frequency.linearRampToValueAtTime(820,t+1.1);o.frequency.linearRampToValueAtTime(430,t+1.9);
    f.type='bandpass';f.frequency.value=1150;f.Q.value=2.5;auEnv(g,t,.12,.7,1.9);o.connect(f);f.connect(g);g.connect(p);o.start(t);o.stop(t+2.3);nz({t,f:1500,ft:'bandpass',q:1.2,a:.15,dur:1.6,peak:.25,dest:p})},
  thump(x,y,z){if(!AU.ctx)return;const p=auPos(x,y,z);woodHit(AU.ctx.currentTime,p,1.2,true)},
  ceiling(){if(!AU.ctx)return;const x=rnd(-3,3),z=rnd(-3,3),p=auPos(x,3.2,z,{occ:2}),t0=AU.ctx.currentTime;auMove(p,x+rnd(-3,3),3.2,z+rnd(-3,3),t0+3);for(let i=0;i<6;i++)nz({t:t0+i*.55,brown:1,f:110,dur:.14,peak:2.2,dest:p})},
  scratch(x,z){if(!AU.ctx)return;const p=auPos(x,1,z,{occ:1}),t=AU.ctx.currentTime;for(let i=0;i<5;i++)nz({t:t+i*.42+Math.random()*.1,f:2400,f2:900,ft:'bandpass',q:2,a:.05,dur:.3,peak:.35,dest:p})},
  pipes(){if(!AU.ctx)return;const p=auPos(-3,2.4,-2.5,{occ:1,rv:2}),t=AU.ctx.currentTime;[0,.35,.7,1.5,1.85].forEach(d=>{tone({t:t+d,f:410,f2:380,dur:.25,peak:.25,dest:p});nz({t:t+d,f:2000,ft:'bandpass',q:6,dur:.04,peak:.3,dest:p})})},
  sting(){if(!AU.ctx)return;const t=AU.ctx.currentTime;tone({t,f:52,f2:26,dur:3,peak:1.1});nz({t,brown:1,f:900,f2:60,a:.02,dur:3,peak:2.6});
    [233,247,311,466,494].forEach(f=>tone({t,f,dur:2.4,a:.25,peak:.07,wave:AU.glot,dest:AU.rev2}));nz({t,f:5000,f2:800,ft:'bandpass',q:1,a:.01,dur:1.2,peak:.5})},
  heart(v){if(!AU.ctx)return;const t=AU.ctx.currentTime;tone({t,f:62,f2:38,dur:.13,peak:v});tone({t:t+.17,f:55,f2:34,dur:.12,peak:v*.7})},
  breath(){if(!AU.ctx)return;nz({pink:1,f:850,ft:'bandpass',q:1.1,a:.55,dur:.7,peak:.09});nz({pink:1,t:AU.ctx.currentTime+1.5,f:600,ft:'bandpass',q:1.1,a:.6,dur:.9,peak:.08})},
  gasp(){if(!AU.ctx)return;nz({pink:1,f:1300,f2:700,ft:'bandpass',q:1.4,a:.03,dur:.5,peak:.5})},
  whisper(){if(!AU.ctx)return;const P=G.P,a=P.yaw+PI+rnd(-.6,.6),x=P.x-Math.sin(a)*-1.2,z=P.z-Math.cos(a)*-1.2,p=auPos(x,1.6,z,{occ:0,dry:1}),t=AU.ctx.currentTime;
    for(let i=0;i<14;i++)nz({t:t+i*.09+Math.random()*.03,pink:1,f:1800+Math.random()*2400,ft:'bandpass',q:4,a:.02,dur:.07,peak:.35,dest:p})},
  growl(node,v){if(!AU.ctx)return;const c=AU.ctx,t=c.currentTime,o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();o.setPeriodicWave(AU.glot);o.frequency.setValueAtTime(58,t);o.frequency.linearRampToValueAtTime(44,t+1.2);
    f.type='bandpass';f.frequency.value=380;f.Q.value=3;auEnv(g,t,.15,.9*(v||1),1.1);o.connect(f);f.connect(g);g.connect(node);o.start(t);o.stop(t+1.5);nz({t,pink:1,f:500,ft:'bandpass',q:2,a:.1,dur:1,peak:.5*(v||1),dest:node})},
  click(node){if(!AU.ctx)return;const t=AU.ctx.currentTime;for(let i=0;i<3+Math.random()*4;i++)nz({t:t+i*.07,f:2800+Math.random()*1500,ft:'bandpass',q:12,dur:.012,peak:.9,dest:node})},
  mstep(node){nz({brown:1,f:200,dur:.09,peak:2,dest:node});nz({f:2200,ft:'bandpass',q:3,dur:.02,peak:.15,dest:node})},
  eas(){if(!AU.ctx)return;const c=AU.ctx,t=c.currentTime,lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;lp.connect(AU.tvPan);
    for(let i=0;i<3;i++){tone({t:t+i*.9,f:853,dur:.6,a:.01,peak:.16,dest:lp});tone({t:t+i*.9,f:960,dur:.6,a:.01,peak:.16,dest:lp})}},
  /* formant murmur: glottal source → two formant filters per syllable; muffled by the door */
  mumble(dur,pitch,x,y,z,o){if(!AU.ctx)return;o=o||{};const c=AU.ctx,dst=auPos(x,y,z,{occ:o.open?0:1}),t0=c.currentTime+.03,n=Math.min(70,Math.floor(dur/.11));
    const VOW=[[730,1090],[270,2290],[530,1840],[300,870],[570,840],[440,1020],[660,1720]],rate=o.rate||1;
    const echo=o.echo?(()=>{const d=c.createDelay(1);d.delayTime.value=.17;const g=c.createGain();g.gain.value=.55;d.connect(g);g.connect(dst);return d})():null;
    for(let i=0;i<n;i++){if(Math.random()<.12)continue;const t=t0+i*.11/rate,v=VOW[Math.random()*VOW.length|0],f0=pitch*(.9+Math.random()*.22)*(i%7===6?.85:1),L=.08/rate+Math.random()*.03;
      const s=c.createOscillator();s.setPeriodicWave(AU.glot);s.frequency.setValueAtTime(f0,t);s.frequency.linearRampToValueAtTime(f0*.94,t+L);
      const g=c.createGain();auEnv(g,t,.015,.5,L);const f1=c.createBiquadFilter();f1.type='bandpass';f1.frequency.value=v[0];f1.Q.value=5;const f2=c.createBiquadFilter();f2.type='bandpass';f2.frequency.value=v[1];f2.Q.value=7;
      const m=c.createGain();m.gain.value=.55;s.connect(f1);s.connect(f2);f1.connect(g);f2.connect(m);m.connect(g);g.connect(dst);if(echo)g.connect(echo);s.start(t);s.stop(t+L+.05);
      if(Math.random()<.25)nz({t:t+L*.6,pink:1,f:5000,ft:'bandpass',q:2,dur:.04,peak:.08,dest:dst})}},
  ui(){tone({f:180,f2:140,dur:.05,peak:.12});nz({f:1200,ft:'bandpass',q:2,dur:.02,peak:.08})}
};
function auSet(node,v,tc){if(AU.ctx&&node)node.gain.setTargetAtTime(v,AU.ctx.currentTime,tc||.3)}
/* ---- optional spoken lines via the device speech engine ---- */
const TTS={ok:typeof window!=='undefined'&&'speechSynthesis' in window,voices:[]};
function ttsLoad(){if(!TTS.ok)return;try{TTS.voices=speechSynthesis.getVoices()||[]}catch(e){TTS.ok=false}}
if(TTS.ok){ttsLoad();try{speechSynthesis.onvoiceschanged=ttsLoad}catch(e){}}
function ttsVoice(g){const lang=LI?'ja':'en',vs=TTS.voices.filter(v=>v.lang&&v.lang.toLowerCase().indexOf(lang)===0);if(!vs.length)return null;
  const fem=vs.filter(v=>/female|woman|samantha|victoria|karen|kyoko|o-ren|haruka|ayumi|nanami|zira|susan|google.*(us|uk) english female/i.test(v.name)),male=vs.filter(v=>/male|man|daniel|alex|fred|otoya|ichiro|keita|david|mark|george/i.test(v.name)&&!/female/i.test(v.name));
  return (g==='m'?male[0]:g==='f'||g==='c'?fem[0]:null)||vs[0]}
function ttsSay(text,V,onstart,onend){if(!TTS.ok||!META.tts)return false;if(!TTS.voices.length)ttsLoad();const v=ttsVoice(V.g);if(!v)return false;
  try{const u=new SpeechSynthesisUtterance(text.replace(/[“”「」]/g,''));u.voice=v;u.lang=v.lang;const P=PERSONA[RT(V).persona]||PERSONA.calm;
    u.rate=Math.max(.6,Math.min(1.3,P.rate*(V.isMimic?.94:1)));u.pitch=Math.max(.3,Math.min(1.7,(V.g==='c'?1.5:V.g==='f'?1.1:.85)*(V.pv2||1)*(V.role==='unknown'||V.role==='unknown7'?.55:1)));u.volume=Math.min(1,META.vol*.85);
    u.onstart=onstart;u.onend=onend;u.onerror=onend;speechSynthesis.speak(u);return true}catch(e){return false}}
function ttsStop(){if(TTS.ok){try{speechSynthesis.cancel()}catch(e){}}}
