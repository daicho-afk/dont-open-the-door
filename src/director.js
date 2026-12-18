/* ================= HORROR DIRECTOR =================
   Paces events in a cycle: RELIEF (guaranteed quiet) → BUILD (subtle sounds, then wrongness) → PEAK (one real scare
   or a scheduled threat) → RELIEF. Never fires during dialogue, never stacks scares, scales with night and difficulty. */
const DIR={};
function dirReset(){const r=G.run;Object.assign(DIR,{phase:'calm',tension:.08,nextAmb:rnd(18,28),nextUnc:rnd(70,100),lastPeak:-40,reliefUntil:r.day===1?75:35,nextMind:rnd(30,50),breakin:false,breakT:0,peaks:0})}
function dirRelief(sec){const n=G.n;DIR.phase='calm';DIR.reliefUntil=n.t+sec;DIR.reliefLen=sec;DIR.tension=Math.min(DIR.tension,.12);DIR.reliefCue=true;n.flick=0}
function dirHunt(){DIR.phase='hunt'}
function dirK(){const r=G.run;return [.75,1,1.2][r.diff]*(r.day===1?.6:1)*(1+Math.min(r.day,10)*.04)}
function dirBusy(){return sayBusy()||(G.enc&&G.enc.state==='wait'&&G.ui==='door')||G.ui==='cut'||G.ui==='modal'||G.ui==='rm'}
function dirUpd(dt){const n=G.n,r=G.run;if(G.hunt||G.ui==='cut'||n.done)return;const k=dirK();
  DIR.tension=Math.min(1,DIR.tension+dt*(.0042*k+(G.enc&&G.enc.state==='wait'?.0015:0)+(lightsOn()?0:.002)));
  if(DIR.breakin){dirBreakin(dt);return}
  if(n.t<DIR.reliefUntil){DIR.phase='calm';if(DIR.reliefCue&&n.t>DIR.reliefUntil-DIR.reliefLen+4){DIR.reliefCue=false;dirReliefCue()}return}
  DIR.phase=DIR.tension>.72?'peak':'build';const busy=dirBusy();
  if(n.t>DIR.nextAmb&&!busy){DIR.nextAmb=n.t+rnd(22,40)/k;EV[pick(dirAmbient())]();DIR.tension+=.04}
  if(DIR.tension>.42&&n.t>DIR.nextUnc&&!busy){DIR.nextUnc=n.t+rnd(45,75)/k;const u=dirUncanny();if(u.length){EV[pick(u)]();DIR.tension+=.08}}
  if(DIR.phase==='peak'&&n.t-DIR.lastPeak>100&&!busy){DIR.lastPeak=n.t;DIR.peaks++;dirPeak();DIR.tension=.15;const len=rnd(45,70);DIR.reliefLen=len;dirRelief(len)}
  if(r.sanity<70&&n.t>DIR.nextMind&&!busy){DIR.nextMind=n.t+rnd(28,50)*(r.sanity/70+.45);EV[pick(dirMind())]()}}
function dirAmbient(){const r=G.run,p=['steps','thump','ceiling','pipes','wind'];if(r.day>=2)p.push('scream','scratch');return p}
function dirUncanny(){const r=G.run,n=G.n,p=['furn','picture','tvOn','clock'];if(!n.tap)p.push('tap');if(r.day>=2)p.push('feet','mirror');if(r.sanity<65)p.push('closet');if(!G.enc)p.push('phantom');return p}
function dirMind(){const r=G.run,p=['whisper','ghost'];if(r.sanity<50)p.push('voiceCall','phantom','halluc');if(r.room.length)p.push('rmGlitch');return p}
function dirPeak(){const n=G.n,r=G.run;
  // scheduled threats first: a hidden mimic among roommates, a betrayal, a forced entry
  const inf=r.room.find(m=>m.mimic&&m.armedNight&&r.day>=m.armedNight);
  if(inf&&n.t>120){const o=W.rms.find(x=>x.rmId===inf.id);if(o){toast(fmt(t('huntWho'),{name:tx(inf.name)}),5);huntStart(o,o.g.position.x,o.g.position.z,'infiltrator');return}}
  const bt=r.room.find(m=>!m.mimic&&m.trust<25&&!m.betrayed);
  if(bt&&!n.betrayed&&r.day>=2){bt.betrayed=true;n.betrayed=true;n.locked=false;SND.lock();sub(t('doorUnlockedEv'),6);n.betrayKnob=n.t+rnd(35,50);n.betrayBy=bt.id;return}
  if(r.day>=4&&!n.breakinDone&&!G.enc&&r.lastBreakin!==r.day-1&&(n.lingerMimic||Math.random()<.25)){r.lastBreakin=r.day;n.breakinDone=true;DIR.breakin=true;DIR.breakT=0;toast(t('breakin'),5);return}
  const p=['window','blackout','knob','tvOn'];if(!G.enc){p.push('phantom');if(r.day>=2)p.push('phone')}EV[pick(p)]()}
function dirBreakin(dt){const n=G.n,r=G.run;DIR.breakT+=dt;const T=DIR.breakT,lim=n.locked?22:6;
  if((T%1.3)<dt){if(n.barricade){SND.bang(0,1.2,-4.05,.9);if(Math.random()<.4)sub(t('breakinThump'),2)}else SND.bang(0,1.2,-4.05,1.2+T/lim)}
  W.door.position.x=-.45+(Math.random()-.5)*.006*(n.barricade?1:2);
  if(T>lim){DIR.breakin=false;W.door.position.x=-.45;
    if(n.barricade){toast(t('breakinStop'),5);ach('barricade');dirRelief(60)}
    else{const V=genVisitor(pick(['police','delivery','neighbor','injured']),true,r.day);V.wet=false;const o=makeVisitor(V);W.vis.push(o);o.place(0,-3.6,PI);n.doorTarget=1;n.locked=false;SND.creak();huntStart(o,0,-3.55,'breakin')}}}
function dirReliefCue(){const n=G.n,r=G.run;sanity(3);if(r.room.length){const m=pick(r.room);if(!m.mimic){sub('“'+tx(pick(RM_LINES))+'” — '+tx(m.name),5);return}}if(Math.random()<.5)sub(t('rlx1'),4)}
/* ---- event library ---- */
const EV={
  steps(){const a=pick([-7,7]);SND.steps(a,-5,-a,-5,10,.55)},
  thump(){SND.thump(pick([-5,5,0]),1.2,pick([-2,2,5]));sanity(-1)},
  ceiling(){SND.ceiling()},
  pipes(){SND.pipes()},
  wind(){auSet(AU.wind,.25,.8);setTimeout(()=>auSet(AU.wind,0,1.5),3500)},
  scream(){SND.scream();sanity(-2)},
  scratch(){SND.scratch(pick([-4.7,4.7]),rnd(-2,3));sanity(-1)},
  phantom(){const n=G.n;SND.chime(-1,1.45,-3.4);setTimeout(()=>SND.knock(0,1.3,-4.05,3,.4,.9),1600);n.phantom=n.t+28;toast(t('someone'),4)},
  tvOn(){const n=G.n;if(!n.tv&&G.run.power>0){n.tv=true;n.tvSelf=true;sanity(-2)}},
  knob(){const n=G.n;n.knob=5.2;SND.knob(0,1,-3.95)},
  window(){const n=G.n;W.fig.position.set(pick([-2.7,-1.5,2.9]),-.02,4.8);W.fig.rotation.y=PI;W.fig.visible=true;n.fig=32;n.figLook=0},
  furn(){const P=G.P,c=W.chair.position,dx=c.x-P.x,dz=c.z-P.z,d=Math.hypot(dx,dz),dot=(-Math.sin(P.yaw)*dx-Math.cos(P.yaw)*dz)/(d||1);if(d<2||dot>.5)return;
    const opts=[0,1,2].filter(i=>i!==W.chairI&&Math.hypot(CHAIRPOS[i][0]-P.x,CHAIRPOS[i][1]-P.z)>1.6);if(opts.length)moveChair(pick(opts))},
  picture(){W.pic.rotation.x=rnd(-.2,.2);W.drawPic(true);setTimeout(()=>W.drawPic(false),40000)},
  clock(){G.n.clockRev=G.n.t+30},
  tap(){const n=G.n;n.tap=true;W.stream.visible=true;toast(t('tapOn'),4)},
  feet(){const n=G.n;if(G.enc)return;n.feet=n.t+20;n.feetX=[rnd(-.2,.2)]},
  mirror(){const n=G.n;W.drawMir();W.mirTxt.visible=true;n.mirTxt=n.t+60},
  closet(){SND.knock(3.6,1.2,-.84,3,.55,.6);sanity(-2)},
  blackout(){const n=G.n;n.blackout=n.t+rnd(18,34);SND.power();sanity(-3);if(!n.hints.flash){n.hints.flash=1;toast(t('hintFlash'),6)}},
  phone(){const n=G.n;n.ringing=true;n.ring=SND.ring(6);n.ringEnd=n.t+15},
  voiceCall(){EV.phone()},
  whisper(){SND.whisper();sanity(-1)},
  ghost(){const n=G.n,P=G.P,spots=[[0,-1.25],[1.1,.95],[-1.1,-2.2],[1.1,-2.25],[-2.75,3.7]];const s=spots.filter(p=>Math.hypot(p[0]-P.x,p[1]-P.z)>2.5);if(!s.length)return;const p=pick(s);
    W.ghost.position.set(p[0],0,p[1]);W.ghost.rotation.y=Math.atan2(P.x-p[0],P.z-p[1]);W.ghost.visible=true;n.ghost=n.t+9;n.ghostLook=0},
  halluc(){G.n.hallT=G.n.t+12},
  rmGlitch(){if(!W.rms.length)return;const o=pick(W.rms);o.hall=1;setTimeout(()=>{o.hall=0},2500)}
};
