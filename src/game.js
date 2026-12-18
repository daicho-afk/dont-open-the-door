/* ================= GAME v2 ================= */
const $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;const x=a[i];a[i]=a[j];a[j]=x}return a}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
const IS_TOUCH=('ontouchstart' in window)||navigator.maxTouchPoints>0;
const G={phase:'boot',ui:null,mode:0,paused:false,time:0,run:null,n:null,enc:null,timers:[],dl:[],P:{x:-.3,z:1,yaw:PI/2,pitch:0,bob:0,step:0,vx:0,vz:0,h:1.6},flash:false,crouch:false,runT:false,noise:0,hide:null,hunt:null,hold:null,peep:{x:0,y:0,focus:false},titleK:6,tut:null,breathBtn:false,fps:{t:0,n:0,acc:0}};
const K={},J={x:0,y:0};const SAY={q:[],cur:null};
/* Platform adapter: replace these hooks when publishing to a portal SDK (e.g. Playgama Bridge). */
const Platform={ready(){},gameplayStart(){},gameplayStop(){}};

function after(sec,fn){G.timers.push({t:G.time+sec,fn})}
function show(id,on){const e=$(id);if(e)e.classList.toggle('hide',!on)}
function toast(s,dur){const e=$('toast');e.textContent=s;e.style.opacity=1;clearTimeout(toast.h);toast.h=setTimeout(()=>{e.style.opacity=0},(dur||4.5)*1000)}
function sub(s,dur){$('sub2').textContent=s;clearTimeout(sub.h);sub.h=setTimeout(()=>{$('sub2').textContent=''},(dur||4)*1000)}
function black(on,fast){const b=$('black');b.style.transitionDuration=fast?'0.05s':'1.2s';b.style.opacity=on?1:0}
function card(a,b,dur){$('cardT').textContent=a;$('cardP').textContent=b||'';const c=$('card');c.style.opacity=1;clearTimeout(card.h);card.h=setTimeout(()=>{c.style.opacity=0},(dur||3)*1000)}
function modal(html,btns){const s=$('sheet');s.innerHTML=html+'<div class="row" id="mrow"></div>';const row=$('mrow');
  (btns||[]).forEach(b=>{if(!b)return;const el=document.createElement('button');el.textContent=b[0];if(b[2])el.className=b[2];el.onclick=()=>{SND.ui();b[1]()};row.appendChild(el)});
  show('modal',1);if(G.phase==='night'&&!G.paused&&G.ui!=='cut')G.ui='modal';exitLock()}
function closeModal(){show('modal',0);if(G.ui==='modal')G.ui=null}
function sanity(d){const r=G.run;if(r)r.sanity=clamp(r.sanity+d,0,100)}
function ach(id){if(META.ach[id])return;META.ach[id]=1;saveMeta();const a=ACH.find(x=>x.id===id);if(a)toast('★ '+tx(a.n),5)}
function saveRun(){ls('dotd_save',G.run)}
function exitLock(){try{if(document.pointerLockElement)document.exitPointerLock()}catch(e){}}
function lockPtr(){if(G.phase==='night'&&!G.ui&&!G.paused&&!IS_TOUCH){try{const p=$('c').requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(e){}}}
function nm(o){return tx(o)}

/* ---------------- generation ---------------- */
function genFace(g){return{skin:pick([0xe2b99a,0xd3a27e,0xc48f6a,0xa9744f,0xf0cdb4,0x8a5a3c]),hair:pick([0x15110e,0x2a1d14,0x4a3020,0x6e5a40,0x0a0a0c,0x7a2a1a]),hs:g==='f'?pick([1,3,1,0]):g==='c'?pick([0,1]):pick([0,0,0,2]),eye:pick([0x3a2a1a,0x2f4a5c,0x3c5a3a,0x1c1c1c]),w:rnd(.93,1.07),brow:rnd(-.12,.18),stub:g==='m'&&Math.random()<.4}}
function genFacts(){const f={};['shelter','pet','nick','room','gday','pass','friend'].forEach(k=>{f[k]=pick(FACTS[k])});f.shelter2=pick(FACTS.shelter.filter(x=>x!==f.shelter));
  f.faces={friend:genFace('f'),family:genFace('f'),neighbor:genFace('m'),elder:genFace('f')};f.self=genFace(Math.random()<.5?'m':'f');return f}
function metKey(V){return V.role+'|'+(V.name&&V.name[0])}
function genVisitor(role,isMimic,day,special){const r=G.run,V={role:special==='rescue'?'rescue':role,rk:special==='unknown7'?'unknown7':undefined,special,isMimic,tells:new Set()};const R=RT(V);
  V.g=R.g==='x'?(Math.random()<.5?'m':'f'):R.g;V.name=R.name?R.name:(role==='friend'?r.facts.friend:pick(NAMES[V.g]));
  V.face=role==='double'?Object.assign({},r.facts.self):r.facts.faces[role]?Object.assign({},r.facts.faces[role]):genFace(V.g);
  V.r=Math.random()<.5?0:1;V.height=rnd(.95,1.06)*(V.g==='f'?.96:1);V.pitch=V.g==='c'?rnd(260,320):V.g==='f'?rnd(185,235):rnd(92,135);if(role==='unknown')V.pitch=70;V.pv=Math.random()*3|0;V.pv2=rnd(.9,1.12);
  const acq=!!R.acq,knowOK=!(day>=4&&acq)&&!(day>=6&&!acq),T=V.tells,d=r.diff,A=r.adapt,cb=G.camBrokenTonight;
  if(special==='unknown7'){['noBlink','pupils','neck','smile','stare'].forEach(k=>T.add(k));V.phone=null;return V}
  if(role==='double'){['noBlink','stare','still'].forEach(k=>T.add(k));V.phone='none';V.wet=true;return V}
  if(isMimic){let c=['noBlink','pupils','smile','lipsync','neck','shadow','contra','repeat'];
    if(day>=2){c.push('echo');if(R.out)c.push('dry')}if(day>=3)c.push('stare','still');if(day>=4){if(!cb)c.push('camExtra');c.push('ktm')}
    if(!r.facts.faces[role])c.push('sameFace');if(knowOK&&special!=='rescue')c.push(Math.random()<.65?'knowWrong':'knowEvasive');if(day!==3&&!cb)c.push('noCam');
    if(R.id)c.push(pick(['idName','idPhoto','idExpired']));if(R.call)c.push('phoneElse');if(r.met[metKey(V)])c.push('pastWrong');
    const ban={id:['idName','idPhoto','idExpired'],q:['knowWrong','knowEvasive'],cam:['noCam'],focus:['noBlink'],phone:['phoneElse']};A.forEach(a=>{c=c.filter(x=>ban[a].indexOf(x)<0)});
    c=shuffle(c);if(day===2)c.sort((a,b)=>(/contra|repeat|know|echo/.test(b)?1:0)-(/contra|repeat|know|echo/.test(a)?1:0));
    const target=[6,4,3][d]+(day===1?2:0);let w=0;for(const k of c){if(w>=target&&T.size>=2)break;T.add(k);w+=TELLS[k]}
    if(special==='rescue')T.add('knowWrong');
    V.phone=T.has('phoneElse')?'else':(A.indexOf('phone')>=0&&R.call?'spoof':(day>=6&&Math.random()<.35?'ok':'none'));
  }else{V.phone=(R.call&&Math.random()<[.08,.18,.28][d])?'none':'ok';if(day>=6&&Math.random()<.2)V.phone='none';
    const c=shuffle(['smile','neck','repeat'].concat(knowOK&&special!=='rescue'&&role!=='child'?['knowEvasive']:[],R.id?['idExpired']:[]));const x=Math.random();
    let n=d===0?(x<.3?1:0):d===1?(x<.4?0:x<.8?1:2):(x<.5?1:2);if(V.phone==='none')n=Math.max(0,n-1);if(day===1)n=Math.min(n,1);for(let i=0;i<n;i++)T.add(c[i]);
    if(role==='child')T.add('knowEvasive');V.nervous=T.size>0||R.frantic||R.persona==='anxious'||R.persona==='pleading'}
  V.wet=!!R.out&&!T.has('dry');return V}
function genNight(day){const r=G.run,str=['police','delivery','doctor','injured','crying','gov','manager','neighbor','firefighter','journalist'],acq=['friend','family','elder'];let groups=[];const one=a=>a.map(x=>[x]);
  if(day===1)groups=one(shuffle(['delivery','police','neighbor','doctor','crying']).slice(0,3));
  else if(day===2)groups=one(shuffle(str.concat(['friend','elder'])).slice(0,3));
  else if(day===3)groups=one(shuffle(str.concat(['friend','unknown','child'])).slice(0,4));
  else if(day===4)groups=one(shuffle(['friend','family'].concat(shuffle(['neighbor','manager','police','delivery','injured','elder','firefighter']).slice(0,2))));
  else if(day===5){const pr=pick([['injured','doctor'],['police','gov'],['crying','neighbor'],['child','elder']]);const rest=shuffle(str.concat(acq).filter(x=>pr.indexOf(x)<0)).slice(0,3);groups=one(rest);groups.splice(1+(Math.random()*2|0),0,pr)}
  else if(day===6)groups=one(shuffle(['gov'].concat(shuffle(str.filter(x=>x!=='gov').concat(acq,['unknown','child'])).slice(0,3))));
  else if(day===7)groups=one(shuffle(str.concat(acq)).slice(0,2));
  else{const n=Math.min(5,3+((day-8)/2|0));const all=shuffle(str.concat(acq,['unknown','child']));groups=one(all.slice(0,n));if(Math.random()<.5)groups.splice(1,1,pick([['injured','doctor'],['police','gov'],['crying','neighbor']]))}
  if(day>=4&&day<=6&&!r.dblDone&&Math.random()<.5){r.dblDone=true;groups.splice(1+(Math.random()*(groups.length-1)|0),0,['double'])}
  const p=Math.min(.62,[.4,.45,.5,.5,.5,.55,.5][Math.min(day,7)-1]+(r.diff===2?.05:0)+(day>8?(day-8)*.02:0));
  let flags=groups.map(g=>g[0]==='double'?1:g.length>1?(Math.random()<.6?1+(Math.random()*2|0):0):(Math.random()<p?1:0));
  const singles=groups.map((g,i)=>g.length===1&&g[0]!=='double'?i:-1).filter(i=>i>=0);
  if(singles.length>=2){if(singles.every(i=>flags[i]))flags[pick(singles)]=0;if(singles.every(i=>!flags[i]))flags[pick(singles)]=1}
  const encs=groups.map((g,i)=>({vis:g.map((role,k)=>genVisitor(role,g.length>1?flags[i]===k+1:!!flags[i],day)),pair:g.length>1}));
  if(day===7&&!r.endless){encs.push({vis:[genVisitor('unknown',false,7,'unknown7')]});encs.push({vis:[genVisitor('gov',Math.random()<.5,7,'rescue')]})}
  let at=day===1?42:24;encs.forEach(e=>{e.at=at;at+=(e.pair?92:78)+rnd(-5,8)});return encs}

/* ---------------- title / menus ---------------- */
function buildTitle(){G.phase='title';G.ui=null;G.mode=0;G.paused=false;G.enc=null;G.hunt=null;G.hide=null;postMat.uniforms.hide.value=0;clearVis();clearRms();ttsStop();
  ['hud','door','camui','idcard','ending','modal','tut'].forEach(x=>show(x,0));show('title',1);
  document.querySelector('#title .tag').textContent=t('tagline');const m=$('menu');m.innerHTML='';const has=!!ls('dotd_save');
  [['newGame',()=>diffSheet(false),false],['continue',contGame,!has],['endless',()=>diffSheet(true),!META.endless],['achievements',achSheet,false],['settings',()=>setSheet(false),false]].forEach(b=>{
    const el=document.createElement('button');el.textContent=t(b[0]);if(b[2])el.disabled=true;el.onclick=()=>{auInit();SND.ui();b[1]()};m.appendChild(el)});
  document.querySelectorAll('#langSw button').forEach(b=>{b.classList.toggle('on',+b.dataset.l===LI);b.onclick=()=>{auInit();LI=+b.dataset.l;META.lang=LI;saveMeta();SND.ui();buildTitle()}});
  W.door.rotation.y=0;W.fig.visible=false;W.ghost.visible=false;black(false)}
function diffSheet(endless){modal('<h2>'+t(endless?'endless':'newGame')+'</h2><p>'+t(endless?'endlessDesc':'diffDesc')+'</p><p>'+t('diffE')+'<br>'+t('diffN')+'<br>'+t('diffH')+'</p>',
  [[t('easy'),()=>startRun(0,endless)],[t('normal'),()=>startRun(1,endless)],[t('hard'),()=>startRun(2,endless)],[t('back'),closeModal]])}
function achSheet(){let h='<h2>'+t('achievements')+'</h2><div class="ach">';ACH.forEach(a=>{h+='<div class="'+(META.ach[a.id]?'got':'')+'">'+(META.ach[a.id]?'★ ':'☆ ')+esc(tx(a.n))+'<small>'+esc(tx(a.d))+'</small></div>'});
  h+='</div><h2 style="margin-top:18px">'+t('endings')+'</h2><div class="ach">';Object.keys(ENDS).forEach(k=>{const e=ENDS[k];if(!e.end)return;const got=META.ends[k];h+='<div class="'+(got?'got':'')+'">'+(got?esc(tx(e.t)):(e.hidden?'? ? ?':esc(tx(e.t))))+'<small>'+(got?t('seen'):t('unseen'))+'</small></div>'});
  h+='</div><p style="margin-top:12px">'+t('bestEndless')+': '+(META.best||0)+'</p>';modal(h,[[t('back'),closeModal]])}
function setSheet(inGame){const seg=(k,opts)=>'<div class="seg">'+opts.map(o=>'<button data-k="'+k+'" data-v="'+o[0]+'" class="'+(String(META[k])===String(o[0])?'on':'')+'">'+o[1]+'</button>').join('')+'</div>';
  const OO=[['true',t('on')],['false',t('off')]];
  modal('<h2>'+t('settings')+'</h2><label>'+t('language')+seg('lang',[[0,'English'],[1,'日本語']])+'</label><label>'+t('quality')+seg('q',[['auto',t('qAuto')],['low',t('qLow')],['med',t('qMed')],['high',t('qHigh')]])+'</label>'+
    '<label>'+t('volume')+'<input type="range" id="sVol" min="0" max="1" step="0.05" value="'+META.vol+'"></label><label>'+t('sens')+'<input type="range" id="sSen" min="0.3" max="2.5" step="0.1" value="'+META.sens+'"></label>'+
    '<label>'+t('tts')+seg('tts',OO)+'</label><label>'+t('invert')+seg('inv',OO)+'</label><label>'+t('bob')+seg('bob',OO)+'</label><label>'+t('tutorial')+seg('tut',OO)+'</label><p>'+t('ttsNote')+'</p><p>'+t('ctrlHelp')+'</p>',
    [[t('back'),()=>{if(inGame)pauseSheet();else{closeModal();buildTitle()}}]]);
  $('sheet').querySelectorAll('.seg button').forEach(b=>{b.onclick=()=>{const k=b.dataset.k;let v=b.dataset.v;if(k==='lang'){v=+v;LI=v}if(v==='true')v=true;if(v==='false')v=false;META[k]=v;saveMeta();if(k==='q')applyQuality();if(k==='tts'&&!v)ttsStop();SND.ui();setSheet(inGame)}});
  $('sVol').oninput=e=>{META.vol=+e.target.value;saveMeta();if(AU.master)AU.master.gain.value=META.vol};$('sSen').oninput=e=>{META.sens=+e.target.value;saveMeta()}}
function pause(){if(G.phase!=='night'||G.paused||G.ui==='cut')return;G.paused=true;exitLock();ttsStop();pauseSheet();Platform.gameplayStop()}
function pauseSheet(){modal('<h2>'+t('paused')+'</h2><p>'+t('pauseNote')+'</p>',[[t('resume'),resume],[t('settings'),()=>setSheet(true)],[t('toTitle'),()=>{G.paused=false;closeModal();stopLoops();buildTitle()}]])}
function resume(){G.paused=false;show('modal',0);if(G.ui==='modal')G.ui=null;Platform.gameplayStart()}
function contGame(){const s=ls('dotd_save');if(!s)return;G.run=migrate(s);startNight()}
function migrate(r){r.room=r.room||[];r.notes=r.notes||[];r.habits=r.habits||{n:0,id:0,q:0,phone:0,cam:0,focus:0};r.adapt=r.adapt||[];r.met=r.met||{};r.nid=r.nid||0;r.rmid=r.rmid||0;if(!r.facts.self)r.facts.self=genFace('m');if(!r.facts.faces.elder)r.facts.faces.elder=genFace('f');return r}
function startRun(diff,endless){closeModal();G.run=migrate({diff,endless:!!endless,day:endless?8:1,food:[5,4,3][diff],power:100,sanity:100,batt:100,intel:0,saved:0,turned:0,mimRef:0,hungry:0,facts:genFacts(),lastFace:null,mirror:0,nights:0});startNight()}

/* ---------------- night ---------------- */
function clearVis(){while(W.vis.length)W.vis.pop().dispose()}
function clearRms(){while(W.rms.length)W.rms.pop().dispose();for(let i=INTER.length-1;i>=0;i--)if(INTER[i].id.indexOf('rm:')===0)INTER.splice(i,1)}
function stopLoops(){['tv','rain','rumble','drone','water','wind','hum'].forEach(k=>auSet(AU[k],0));stopRing();ttsStop()}
const CHAIRPOS=[[.35,2.9,2.5],[.72,-.72,-2.3],[-.4,3.55,.5]];
function moveChair(i){const c=CHAIRPOS[i];W.chair.position.set(c[0],0,c[1]);W.chair.rotation.y=c[2];W.chairI=i;Object.assign(W.chairCol,{x1:c[0]-.26,x2:c[0]+.26,z1:c[1]-.26,z2:c[1]+.26})}
function lightsOn(){const n=G.n;return n.lights&&G.run.power>0&&n.t>=n.blackout}
function startNight(){const r=G.run;clearVis();clearRms();G.enc=null;G.hunt=null;G.hide=null;G.hold=null;G.timers=[];SAY.q=[];SAY.cur=null;G.dl=[];G.phase='night';G.ui='cut';G.mode=0;G.paused=false;ttsStop();
  ['title','ending','modal','door','camui','idcard','prompt','mark'].forEach(x=>show(x,0));show('hud',1);['joy','bLight','bRun','bCrouch','bNote','bUse'].forEach(x=>show(x,IS_TOUCH));show('bBreath',0);show('breath',0);
  G.camBrokenTonight=r.day===3||(r.day>8&&Math.random()<.3);const encs=genNight(r.day);
  G.n={t:0,len:encs[encs.length-1].at+110,encs,idx:0,recs:[],locked:true,lights:true,tv:false,tvSelf:false,blackout:0,camNoise:0,camBroken:G.camBrokenTonight,
    doorOpen:0,doorTarget:0,knob:0,fig:0,figLook:0,ringing:false,ring:null,ringEnd:0,done:false,slide:false,heartT:0,breathT:5,thunderT:rnd(6,20),boltA:0,lastResolve:-20,hud:0,tvDraw:0,audT:0,
    scriptedBO:r.day===3,mistakes:0,phantom:0,flick:0,rescueRefused:null,hints:{},barricade:false,tap:false,feet:0,feetX:[],mirTxt:0,ghost:0,hallT:0,clockRev:0,restT:-99,occT:0};
  const n=G.n;
  // missing-persons bulletin: reliable until the broadcasts start contradicting themselves (night 6)
  if(r.day>=3&&r.day<=6&&!r.endless){const all=[].concat(...encs.map(e=>e.vis)).filter(v=>!v.special&&v.role!=='double');const mim=all.filter(v=>v.isMimic),hum=all.filter(v=>!v.isMimic);
    let b=null;if(r.day<6&&mim.length&&Math.random()<.6)b=pick(mim);else if(r.day===6&&all.length)b=Math.random()<.5&&hum.length?pick(hum):(mim.length?pick(mim):null);if(b){n.bulletin=b;b.bulletin=true}}
  Object.assign(G.P,{x:-.3,z:1,yaw:PI/2,pitch:0,vx:0,vz:0});G.flash=false;G.crouch=false;G.runT=false;W.door.rotation.y=0;W.door.position.x=-.45;W.fig.visible=false;W.ghost.visible=false;W.pic.rotation.x=0;W.drawPic(false);moveChair(0);
  W.mirTxt.visible=false;W.stream.visible=false;W.camFigOn=false;W.drawCal(Math.min(r.day,7));setBarricade(false,true);
  Object.values(W.doors).forEach(d=>{d.open=d.tgt=1;d.locked=false;d.broken=false;d.colC.on=false;d.colO.on=true});
  rmSpawnAll();dirReset();
  postMat.uniforms.flashA.value=0;postMat.uniforms.hide.value=0;black(true,true);const dn=r.endless?t('endlessNight')+' '+(r.day-7):t('night')+' '+r.day;card(dn,r.endless?t('endlessNote'):tx(DAYNOTE[r.day-1]),4.2);
  after(1.6,()=>{black(false);if(G.ui==='cut')G.ui=null});saveRun();Platform.gameplayStart();
  G.tut=(r.day===1&&!r.endless&&META.tut)?{step:0,look:0,move:0}:null;tutShow();
  if(r.day===1){after(4,()=>{n.tv=true;SND.eas();if(!G.tut)toast(t('hintTV'),8)})}else after(6,()=>toast(t('hintNews'),5))}
function setBarricade(on,instant){const n=G.n;n.barricade=on;const p=on?{x:0,z:-3.73,r:PI/2}:{x:.9,z:-3.5,r:0};W.cabTo=p;if(instant){W.cab.position.set(p.x,0,p.z);W.cab.rotation.y=p.r}
  Object.assign(W.cabCol,on?{x1:-.46,x2:.46,z1:-3.91,z2:-3.55}:{x1:.73,x2:1.07,z1:-3.95,z2:-3.05});W.cabIt.x=p.x;W.cabIt.z=p.z;W.cabAO.position.set(p.x,.004,p.z);W.cabAO.rotation.z=on?PI/2:0}

/* ---------------- movement ---------------- */
function collide(){const P=G.P,R=.26;for(let k=0;k<2;k++)for(const b of COL){if(!b.on)continue;const cx=clamp(P.x,b.x1,b.x2),cz=clamp(P.z,b.z1,b.z2),dx=P.x-cx,dz=P.z-cz,d2=dx*dx+dz*dz;
  if(d2<R*R){if(d2>1e-8){const d=Math.sqrt(d2);P.x=cx+dx/d*R;P.z=cz+dz/d*R}else{const l=P.x-b.x1,rr=b.x2-P.x,u=P.z-b.z1,dn=b.z2-P.z,m=Math.min(l,rr,u,dn);if(m===l)P.x=b.x1-R;else if(m===rr)P.x=b.x2+R;else if(m===u)P.z=b.z1-R;else P.z=b.z2+R}}}}
function floorMat(x,z){if(x>1.1&&z<-1.2)return'vinyl';if((x<-1.1&&z<-1.2)||(Math.abs(x)<1.1&&z<-3.05))return'tile';return'wood'}
function movePlayer(dt){const P=G.P;G.noise=0;
  if(G.hide){const hs=W.HIDES[G.hide.spot];cam.position.set(hs.cx,hs.cy,hs.cz);cam.rotation.set(P.pitch,P.yaw,0);return}
  let mx=0,mz=0;if(!G.ui&&G.mode===0){mx=J.x;mz=-J.y;if(K.KeyW||K.ArrowUp)mz+=1;if(K.KeyS||K.ArrowDown)mz-=1;if(K.KeyD||K.ArrowRight)mx+=1;if(K.KeyA||K.ArrowLeft)mx-=1}
  const l=Math.hypot(mx,mz);if(l>1){mx/=l;mz/=l}const running=(K.ShiftLeft||K.ShiftRight||G.runT)&&!G.crouch&&l>.3,sp=G.crouch?1.0:running?3.1:2.0;
  const s=Math.sin(P.yaw),c=Math.cos(P.yaw),tx_=(-s*mz+c*mx)*sp,tz=(-c*mz-s*mx)*sp,acc=l>.05?10:12;P.vx+=(tx_-P.vx)*Math.min(1,dt*acc);P.vz+=(tz-P.vz)*Math.min(1,dt*acc);
  const dx=P.vx*dt,dz=P.vz*dt;P.x+=dx;P.z+=dz;collide();const mv=Math.hypot(dx,dz),spd=mv/dt;
  if(spd>.2){G.noise=running?5.5:G.crouch?.7:2.2;P.step+=mv;P.bob+=mv*(running?2.6:3.2);if(P.step>(running?.8:.66)){P.step=0;SND.myStep(floorMat(P.x,P.z),G.crouch?.4:running?1.4:1)}if(G.tut){G.tut.move+=mv;tutCheck()}}
  P.h+=((G.crouch?1.05:1.6)-P.h)*Math.min(1,dt*8);const bob=META.bob?Math.sin(P.bob*2)*.022*Math.min(1,spd/2):0;
  cam.position.set(P.x,P.h+bob,P.z);cam.rotation.set(P.pitch,P.yaw,META.bob?Math.sin(P.bob)*.004*Math.min(1,spd/2):0)}
function look(dx,dy){const s=.0024*META.sens,iy=META.inv?-1:1;
  if(G.mode===1){G.peep.x=clamp(G.peep.x-dx*s*.6,-.45,.45);G.peep.y=clamp(G.peep.y-dy*s*.6*iy,-.35,.3);return}
  if(G.ui&&G.phase!=='title')return;const P=G.P;
  if(G.hide){const hs=W.HIDES[G.hide.spot];P.yaw=clamp(P.yaw-dx*s,hs.yaw-.55,hs.yaw+.55);P.pitch=clamp(P.pitch-dy*s*iy,-.3,.3);return}
  P.yaw-=dx*s;P.pitch=clamp(P.pitch-dy*s*iy,-1.35,1.35);if(G.tut){G.tut.look+=Math.abs(dx)+Math.abs(dy);tutCheck()}
  if(W.fl){W.flSwX=clamp((W.flSwX||0)+dx*.0006,-.06,.06);W.flSwY=clamp((W.flSwY||0)+dy*.0006,-.05,.05)}}

/* ---------------- interaction ---------------- */
function target(){if(G.ui||G.mode!==0)return null;if(G.hide)return{id:'unhide'};const P=G.P,cp=Math.cos(P.pitch),fx=-Math.sin(P.yaw)*cp,fy=Math.sin(P.pitch),fz=-Math.cos(P.yaw)*cp;let best=null,bd=.84;
  for(const it of INTER){if(it.on&&!it.on())continue;const dx=it.x-P.x,dy=it.y-P.h,dz=it.z-P.z,d=Math.hypot(dx,dy,dz);if(d>it.r)continue;const dot=(dx*fx+dy*fy+dz*fz)/d;if(dot>bd){bd=dot;best=it}}return best}
function rmById(id){return G.run.room.find(m=>m.id===id)}
function label(it){const n=G.n;switch(it.id){case'door':return t('i_door');case'phone':return t(n.ringing?'i_answer':'i_phone');case'cctv':return t('i_cctv');case'switch':return t(n.lights?'i_swOff':'i_swOn');
  case'tv':return t(n.tv&&n.tvSelf?'i_tvOff':'i_tv');case'fridge':return t('i_fridge');case'bed':return t(n.done?'i_sleep':'i_bed');case'diary':return t('i_diary');case'mirror':return t('i_mirror');case'slide':return t(n.slide?'i_slideC':'i_slideO');
  case'cabinet':return t(n.barricade?'i_cabU':'i_cabB');case'wardrobe':return t('i_wardrobe');case'tub':return t('i_tub');case'under':return t('i_under');case'unhide':return t('i_unhide');case'sofa':return t('i_sofa');case'tap':return t('i_tap');
  case'bathDoor':{const d=W.doors.bath;if(d.broken)return t('i_broken');if(d.open<.5)return t(d.locked?'i_bathU':'i_bathO')+(G.P.x<-1.1&&!d.locked?' · '+t('i_bathL').toLowerCase():'');return t('i_bathC')}
  case'bedDoor':{const d=W.doors.bed;return t(d.open<.5?'i_bedO':'i_bedC')}}
  if(it.id.indexOf('rm:')===0){const m=rmById(+it.id.slice(3));return m?fmt(t('i_talk'),{name:tx(m.name)}):''}return''}
function isHold(it){return it&&it.id==='cabinet'}
function interactDown(){if(G.phase!=='night'||G.paused)return;auInit();const it=target();if(!it)return;
  if(isHold(it)){if(G.hunt&&G.n.barricade===false&&false)return;const ff=G.run.room.some(m=>!m.mimic&&m.role==='firefighter'&&m.trust>=40);G.hold={id:it.id,t:0,need:ff?.6:2.5};SND.drag(it.x,it.z);return}interact(it)}
function interactUp(){G.hold=null}
function holdUpd(dt){const h=G.hold;if(!h)return;const it=target();if(!it||it.id!==h.id){G.hold=null;return}h.t+=dt;if(h.t>=h.need){G.hold=null;if(h.id==='cabinet'){setBarricade(!G.n.barricade);SND.drag(W.cabTo.x,W.cabTo.z)}}}
function interact(it){const n=G.n,r=G.run;if(G.phase!=='night')return;
  if(it.id==='unhide'){hideExit();return}
  if(G.hunt&&['door','cctv','phone','tv','diary','fridge','bed','sofa','mirror'].indexOf(it.id)>=0&&it.id!=='phone'){toast(t('noNow'),2);return}
  if(it.id.indexOf('rm:')===0){const m=rmById(+it.id.slice(3));if(m&&!G.hunt)rmTalk(m);return}
  switch(it.id){
    case'door':if(G.hunt){toast(t('noNow'),2);return}openDoorUI();break;case'phone':if(G.hunt){toast(t('noNow'),2);return}usePhone();break;case'cctv':openCam();break;
    case'switch':n.lights=!n.lights;SND.sw();if(r.power<=0)toast(t('noPower'));break;
    case'tv':if(n.tv&&n.tvSelf){n.tv=false;n.tvSelf=false;SND.sw()}else showNews();break;
    case'fridge':modal('<h2>'+t('fridge')+'</h2><p>'+t('fridgeTxt',{n:r.food})+'</p>',[[t('close'),closeModal]]);break;
    case'bed':if(n.done)endNight();else toast(t('noSleep'));break;
    case'diary':openNotebook('facts');break;
    case'mirror':r.mirror++;modal('<h2>'+t('mirror')+'</h2><p>'+(W.mirTxt.visible?t('mirrorText')+'</p><p>':'')+t(r.sanity>60?'mirror1':r.sanity>30?'mirror2':'mirror3')+'</p>',[[t('close'),closeModal]]);if(r.sanity<=60)sanity(-2);break;
    case'slide':n.slide=!n.slide;SND.slide();break;
    case'wardrobe':case'tub':case'under':hideEnter(it.id);break;
    case'sofa':if(G.enc&&G.enc.state==='wait'){toast(t('noNow'),2);break}if(n.t-n.restT<60){toast(t('noNow'),2);break}n.restT=n.t;black(true);after(1.6,()=>{sanity(9);n.t+=20;black(false);toast(t('rested'),4)});break;
    case'tap':n.tap=false;W.stream.visible=false;SND.sw();break;
    case'bathDoor':case'bedDoor':useIDoor(it.id==='bathDoor'?'bath':'bed');break}}
function useIDoor(k){const d=W.doors[k],P=G.P;if(d.broken){toast(t('i_broken'),2);return}
  if(d.open>.5){const near=Math.hypot(P.x-d.ix,P.z-d.iz)<.42;if(near){toast(t('noNow'),2);return}d.tgt=0;SND.idoor(d.ix,d.iz,true);return}
  const inside=k==='bath'&&P.x<-1.1;if(d.locked){if(inside){d.locked=false;SND.lock(d.ix,1.2,d.iz)}else{SND.knob(d.ix,1,d.iz);return}}
  if(k==='bath'&&inside&&!d.lockAsk){d.lockAsk=true;d.locked=true;SND.lock(d.ix,1.2,d.iz);return}d.lockAsk=false;d.tgt=1;SND.idoor(d.ix,d.iz,false)}
function updIDoors(dt){for(const k in W.doors){const d=W.doors[k];d.open+=clamp(d.tgt-d.open,-dt*2.4,dt*2.4);d.g.rotation.y=d.rc+(d.ro-d.rc)*d.open;d.colC.on=d.open<.35&&!d.broken;d.colO.on=d.open>.65;if(d.thumb)d.thumb.rotation.z=d.locked?PI/2:0}}
function hideEnter(spot){if(G.hide)return;const H=G.hunt,hs=W.HIDES[spot];G.hide={spot,breath:1,hold:false,near:0,close:0,gasp:0,gasped:false};
  if(H&&H.t-H.seenT<.8&&Math.hypot(hs.ax-H.x,hs.az-H.z)<8)H.knows=spot;
  G.P.yaw=hs.yaw;G.P.pitch=0;postMat.uniforms.hide.value=hs.slit;SND.idoor(hs.ax,hs.az,true);G.flash=false;show('prompt',0);show('bBreath',IS_TOUCH&&!!G.hunt);show('breath',!!G.hunt);show('joy',0)}
function hideExit(){if(!G.hide)return;const hs=W.HIDES[G.hide.spot];G.P.x=hs.ax;G.P.z=hs.az;G.P.yaw=hs.yaw+PI;G.hide=null;postMat.uniforms.hide.value=0;SND.idoor(hs.ax,hs.az,false);show('bBreath',0);show('breath',0);show('joy',IS_TOUCH)}
function hideUpd(dt){const h=G.hide;if(!h)return;const hold=(K.Space||G.breathBtn)&&h.gasp<=0;h.hold=hold;
  if(G.hunt){if(hold){h.breath-=dt/9;if(h.breath<=0){h.breath=.25;h.gasp=1.4;h.gasped=true;SND.gasp()}}else h.breath=Math.min(1,h.breath+dt/7);if(h.gasp>0)h.gasp-=dt;
    $('breathBar').style.width=(h.breath*100)+'%';$('breath').classList.toggle('on',hold)}}
function showNews(){const n=G.n,r=G.run;n.tv=true;n.tvSelf=false;tutEv('tv');const lines=(r.endless?NEWS[7]:NEWS[r.day-1]).slice();
  const v={shelter:tx(r.facts.shelter),shelter2:tx(r.facts.shelter2)};let h='<h2>'+t('tvTitle')+'</h2><div class="news">'+lines.map(l=>'<p>'+esc(fmt(tx(l),v))+'</p>').join('');
  if(r.adapt.length)h+='<p>'+esc(tx(ADAPT_NEWS)+r.adapt.map(a=>tx(ADAPT[a].n)).join(' '))+'</p>';
  if(n.bulletin){const b=n.bulletin;h+='<p class="bul">'+esc(fmt(tx(BULLETIN),{name:tx(b.name),role:tx(RT(b).n)}))+'</p>';n.bulletinSeen=true}
  modal(h+'</div>',[[t('tvOffBtn'),()=>{n.tv=false;SND.sw();closeModal()}],[t('close'),closeModal]])}

/* ---------------- notebook ---------------- */
function noteFor(V){const r=G.run;if(V.nid)return r.notes.find(x=>x.id===V.nid);const e={id:++r.nid,day:r.day,nm:tx(V.name),role:tx(RT(V).n),lines:[],marks:{},act:null,truth:null,id_:null,shaken:false};V.nid=e.id;r.notes.push(e);if(r.notes.length>80)r.notes.shift();return e}
function noteLine(V,s){const e=noteFor(V);if(e.lines.length<24)e.lines.push(s)}
function scoreOf(e){let s=0;for(const k in e.marks)if(e.marks[k])s+=TELLS[k]||0;return s}
function openNotebook(tab){if(G.hunt){toast(t('noNow'),2);return}tutEv('nb');const r=G.run;tab=tab||(G.enc?'tonight':'tonight');
  const tabs=[['tonight','nbTonight'],['all','nbAll'],['rules','nbRules'],['facts','nbFacts'],['adapt','nbAdapt']];
  let h='<h2>'+t('nbTitle')+'</h2><div class="tabs">'+tabs.map(x=>'<button data-tab="'+x[0]+'" class="'+(x[0]===tab?'on':'')+'">'+t(x[1])+'</button>').join('')+'</div><div class="nb">';
  const entry=e=>{let s='<div class="ent"><b>'+esc(e.nm)+'</b> <small>'+esc(e.role)+' · '+fmt(t('nbNight'),{n:e.day})+'</small>';
    if(e.truth!==null)s+=' <small class="'+(e.truth?'ok':'bad')+'">'+t(e.truth?'nbTruthH':'nbTruthM')+'</small>';
    s+='<div class="ln">'+e.lines.map(l=>'<div>'+esc(l)+'</div>').join('')+'</div>';
    if(e.id_)s+='<canvas class="idp" data-nid="'+e.id+'" width="42" height="52"></canvas>';
    const mk=Object.keys(e.marks).filter(k=>e.marks[k]);s+='<div class="mk">'+(mk.length?t('nbMarks')+' '+mk.map(k=>tx(TELLN[k])+' ('+TELLS[k]+')').join(' · '):t('nbNoMarks'))+'</div>';
    s+='<div class="sc">'+fmt(t('nbScore'),{n:scoreOf(e)})+' <button data-mark="'+e.id+'">'+t('nbAdd')+'</button></div></div>';return s};
  if(tab==='tonight'||tab==='all'){const L=r.notes.filter(e=>tab==='all'||e.day===r.day).slice().reverse();h+=L.length?L.map(entry).join(''):'<p>'+t('nbEmpty')+'</p>';h+='<p class="guide">'+t('nbGuide')+'</p>'}
  if(tab==='rules')h+=RULES.map(l=>'<p>'+esc(tx(l))+'</p>').join('');
  if(tab==='facts'){const f=r.facts;h+=DIARY.map(l=>'<p>'+esc(fmt(tx(l),{friend:tx(f.friend),pet:tx(f.pet),nick:tx(f.nick),room:tx(f.room),gday:tx(f.gday)}))+'</p>').join('');
    h+='<h3>'+t('rIntel')+' ('+r.intel+')</h3>';h+=r.intel?TIPS.slice(0,r.intel).map(l=>'<p>· '+esc(fmt(tx(l),{pass:tx(f.pass)}))+'</p>').join(''):'<p>'+t('noIntel')+'</p>'}
  if(tab==='adapt')h+=r.adapt.length?r.adapt.map(a=>'<p>· '+esc(tx(ADAPT[a].n))+'</p>').join(''):'<p>'+t('nbNoAdapt')+'</p>';
  modal(h+'</div>',[[t('close'),closeModal]]);
  $('sheet').querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{SND.ui();openNotebook(b.dataset.tab)});
  $('sheet').querySelectorAll('[data-mark]').forEach(b=>b.onclick=()=>{SND.ui();const e=r.notes.find(x=>x.id===+b.dataset.mark);markSheet(e,()=>openNotebook(tab))});
  $('sheet').querySelectorAll('canvas.idp').forEach(c=>{const e=r.notes.find(x=>x.id===+c.dataset.nid);if(e&&e.id_)drawPortrait(c,e.id_)})}
function markSheet(e,back){const r=G.run;let h='<h2>'+t('markTitle')+' — '+esc(e.nm)+'</h2>';if(r.sanity<40)h+='<p class="bad">'+t('nbShaken')+'</p>';
  [[3,'str'],[2,'med'],[1,'weak']].forEach(g=>{h+='<h3>'+t(g[1])+'</h3><div class="chk">';Object.keys(TELLS).filter(k=>TELLS[k]===g[0]).forEach(k=>{h+='<label><input type="checkbox" data-k="'+k+'"'+(e.marks[k]?' checked':'')+'> '+esc(tx(TELLN[k]))+'</label>'});h+='</div>'});
  h+='<p id="mscore">'+fmt(t('nbScore'),{n:scoreOf(e)})+'</p><p class="guide">'+t('nbGuide')+'</p>';
  const inDoor=G.ui==='door';const host=inDoor?$('mark'):null;
  const done=()=>{if(Object.keys(e.marks).some(k=>e.marks[k])){if(!e.counted){e.counted=1;META.noted=(META.noted||0)+1;saveMeta();if(META.noted>=15)ach('noted')}tutEv('mark')}if(inDoor){show('mark',0)}else back()};
  if(inDoor){host.innerHTML='<div class="sheet">'+h+'<div class="row"><button id="mdone">'+t('markDone')+'</button></div></div>';show('mark',1);$('mdone').onclick=()=>{SND.ui();done()}}
  else modal(h,[[t('markDone'),done]]);
  (host||$('sheet')).querySelectorAll('input[data-k]').forEach(c=>c.onchange=()=>{e.marks[c.dataset.k]=c.checked;if(r.sanity<40)e.shaken=true;$('mscore').textContent=fmt(t('nbScore'),{n:scoreOf(e)})})}

/* ---------------- encounter ---------------- */
function spawnEnc(e){const n=G.n,r=G.run;G.enc=e;e.state='arrive';e.t=0;e.cur=0;e.max=e.budget=[6,5,4][r.diff]+(e.vis.length>1?2:0);e.pat=125;e.knockT=rnd(15,21);G.dl=[];SAY.q=[];SAY.cur=null;e.ask=false;
  e.vis.forEach(V=>{V.checks=new Set();if(V.tells.has('sameFace')){if(r.lastFace)V.face=Object.assign({},r.lastFace);else{V.tells.delete('sameFace');V.tells.add('pupils')}}});
  e.o=e.vis.map((V,i)=>{const o=makeVisitor(V);o.place(e.vis.length>1?(i?.42:-.42):0,-4.82-(i?.1:0),0);o.hidden=true;o.look={x:0,y:1.5,z:-4.1};W.vis.push(o);return o});
  SND.steps(pick([-7,7]),-5,0,-4.9,7,.52);
  after(3.9,()=>{if(G.enc!==e)return;e.o.forEach(o=>{o.hidden=false});e.state='wait';W.camFigOn=e.vis.some(V=>V.tells.has('camExtra'));knockSound(e);toast(t('someone'),4);tutEv('arrive');if(r.day===1&&!n.hints.door&&!G.tut){n.hints.door=1;after(4.5,()=>toast(t('hintDoor'),7))}if(G.ui==='door')renderDoor()})}
function knockSound(e){const R=RT(e.vis[0]);SND.chime(-1,1.45,-3.4);if(!R.ring)setTimeout(()=>{if(G.enc===e&&e.state==='wait'&&!G.paused)SND.knock(0,1.3,-4.05,R.frantic?6:3,R.frantic?.2:.36,R.frantic?1.3:1)},1700)}
function removeEnc(e){e.o.forEach(o=>{const i=W.vis.indexOf(o);if(i>=0){W.vis.splice(i,1);o.dispose()}});e.o=[];const n=G.n,r=G.run;if(G.enc===e)G.enc=null;n.lastResolve=n.t;W.camFigOn=false;r.lastFace=Object.assign({},e.vis[e.vis.length-1].face);show('idcard',0);show('mark',0);
  e.vis.forEach(V=>{if(!V.special){r.habits.n++;V.checks.forEach(c=>{r.habits[c]=(r.habits[c]||0)+1})}});
  const V=e.vis[0];if(r.day>=2&&!e.isReturn&&e.vis.length===1&&!V.special&&V.role!=='double'&&Math.random()<.14){const c={role:V.role,isMimic:true,tells:new Set(['sameFace','noBlink','contra']),g:V.g,name:V.name,face:Object.assign({},V.face),r:V.r,height:V.height,pitch:V.pitch,pv:1,pv2:V.pv2,phone:'none',ret:true,wet:V.wet};
    n.encs.splice(n.idx,0,{vis:[c],at:n.t+9,isReturn:true});n.len+=55;n.lastResolve=n.t-3}
  if(G.ui==='door')renderDoor()}
function dlog(c,who,s){G.dl.push({c,who,s});if(G.dl.length>30)G.dl.shift();drawLog()}
function drawLog(){const el=$('dlog');el.innerHTML=G.dl.slice(-6).map(e=>'<div class="'+e.c+'">'+(e.who?'<i>'+esc(e.who)+'</i>':'')+esc(e.s)+'</div>').join('');el.scrollTop=el.scrollHeight}
function say(V,s){SAY.q.push({V,s});noteLine(V,(V.greeted?tx(V.name):'???')+': '+s)}
function updSay(dt){if(!SAY.cur){if(!SAY.q.length)return;const it=SAY.q.shift(),V=it.V,ent={c:'v',who:V.greeted?tx(V.name):'???',s:''};G.dl.push(ent);
    const P=PERSONA[RT(V).persona]||PERSONA.calm,dur=it.s.length/(LI?11:16)/P.rate,cur={it,ent,i:0,hold:.45,dur,el:0,tts:false};SAY.cur=cur;
    cur.tts=ttsSay(it.s,V,()=>{V.speaking=true},()=>{V.speaking=false;cur.ttsDone=true});
    if(!cur.tts){V.speaking=true;SND.mumble(Math.min(8,dur),V.pitch,0,1.5,-4.6,{rate:P.rate,echo:V.tells.has('echo'),open:G.n.doorOpen>.2})}
    else if(V.tells.has('echo')){const w=it.s.replace(/[.。…!?！？、,]+$/,'').split(/\s+/);const tail=LI?it.s.slice(-5):w.slice(-2).join(' ');setTimeout(()=>{ttsSay(tail,Object.assign({},V,{pv2:(V.pv2||1)*.98}),null,null)},120);SND.mumble(1.2,V.pitch,0,1.5,-4.6,{rate:P.rate,echo:true})}
    if(G.ui==='door')renderDoor()}
  const c=SAY.cur;c.el+=dt;const k=Math.min(1,c.el/Math.max(.6,c.dur));c.i=Math.floor(c.it.s.length*k);c.ent.s=c.it.s.slice(0,c.i)+(c.i>=c.it.s.length&&c.it.V.tells.has('echo')?'  …'+(LI?c.it.s.slice(-4):c.it.s.split(/\s+/).slice(-2).join(' ')):'');if(G.ui==='door')drawLog();
  if(c.i>=c.it.s.length&&(!c.tts||c.ttsDone||c.el>c.dur*2.2+2)){if(!c.tts)c.it.V.speaking=false;c.hold-=dt;if(c.hold<0){c.it.V.speaking=false;SAY.cur=null;if(!SAY.q.length&&G.ui==='door')renderDoor()}}}
function sayBusy(){return !!(SAY.cur||SAY.q.length)}
function openDoorUI(){const n=G.n,e=G.enc;G.ui='door';G.mode=1;G.peep.x=G.peep.y=0;G.peep.focus=false;exitLock();show('door',1);show('prompt',0);show('mark',0);META.peeps=(META.peeps||0)+1;if(META.peeps>=40)ach('peeper');saveMeta();
  if(!e||e.state==='arrive'){if(n.feet>n.t)dlog('sys','',t('peepFeet'));else if(n.phantom>n.t){n.phantom=0;dlog('sys','',t('peepNobody'));sanity(-3)}else dlog('sys','',t('peepEmpty'))}
  else if(e.state==='linger')dlog('sys','',t('peepLinger'));
  else if(!e.seen){e.seen=true;tutEv('peep');dlog('sys','',t(e.vis.length>1?'peepTwo':'peepSee'));if(G.run.day===1&&!n.hints.peep){n.hints.peep=1;dlog('sys','',t('hintPeep'))}
    const w=rmWatcher();if(w)after(2.2,()=>{if(G.enc===e&&e.state==='wait')rmOpinion(w,e)})}
  renderDoor()}
function closeDoorUI(){if(G.ui==='door')G.ui=null;G.mode=0;show('door',0);show('idcard',0);show('mark',0)}
function renderDoor(){const e=G.enc,n=G.n,r=G.run;let h='';const busy=sayBusy();const B=(id,lab,dis,cls)=>{h+='<button data-a="'+id+'"'+(dis?' disabled':'')+(cls?' class="'+cls+'"':'')+'>'+lab+'</button>'};
  if(e&&e.state==='wait'){const V=e.vis[e.cur],R=RT(V);$('dname').textContent=(V.greeted?tx(V.name)+' — '+tx(R.n):t('unknownVisitor'))+(e.vis.length>1?'  ['+(e.cur+1)+'/'+e.vis.length+']':'');
    $('dbud').innerHTML=(n.barricade?'<b>'+t('barricaded')+'</b> · ':'')+t('patience')+' <b>'+'●'.repeat(Math.max(0,e.budget))+'</b>'+'○'.repeat(Math.max(0,e.max-e.budget));
    if(e.ask){const met=r.met[metKey(V)];
      B('who',V.greeted?t('aAgain')+' ·1':t('aWho'),busy||(V.greeted&&(e.budget<1||V.again)));B('id',t('aID')+' ·1',busy||!V.greeted||e.budget<1||V.idDone);B('q',t('aQ')+' ·1',busy||!V.greeted||e.budget<1||V.qDone);
      B('tonight',t('aTonight')+' ·1',busy||!V.greeted||e.budget<1||V.tnDone);if(met&&met.day<r.day)B('past',t('aPast')+' ·1',busy||!V.greeted||e.budget<1||V.pastDone);B('askback',t('aAskBack'))}
    else{B('ask',t('aAsk'),busy);B('focus',t(G.peep.focus?'aUnfocus':'aFocus'));B('mark',t('aMark'));if(e.vis.length>1)B('sw',t('aSwitch'),busy);
      if(!n.barricade)B('open',t('aOpen'),busy,'red');B('refuse',t('aRefuse'),busy);B('lock',t(n.locked?'aUnlock':'aLock'));B('back',t('aBack'))}}
  else{$('dname').textContent=t('corridor');$('dbud').innerHTML=n.barricade?'<b>'+t('barricaded')+'</b>':'';B('focus',t(G.peep.focus?'aUnfocus':'aFocus'));B('lock',t(n.locked?'aUnlock':'aLock'));B('back',t('aBack'))}
  $('dacts').innerHTML=h}
function spend(e,c){e.budget-=c;if(e.budget<=0&&!e.warned){e.warned=true;after(.1,()=>{if(G.enc===e&&e.state==='wait')say(e.vis[e.cur],tx(pick(BUDGET0)))})}}
function doorAct(a){const e=G.enc,n=G.n,r=G.run;auInit();SND.ui();show('idcard',0);
  if(a==='back'){closeDoorUI();return}
  if(a==='focus'){G.peep.focus=!G.peep.focus;if(G.peep.focus){tutEv('focus');if(e&&e.state==='wait')e.vis.forEach(V=>V.checks.add('focus'))}renderDoor();return}
  if(a==='lock'){n.locked=!n.locked;SND.lock();renderDoor();return}
  if(!e||e.state!=='wait')return;const V=e.vis[e.cur],R=RT(V),f=r.facts;
  if(a==='mark'){markSheet(noteFor(V));return}
  if(a==='ask'){e.ask=true;renderDoor();return}if(a==='askback'){e.ask=false;renderDoor();return}
  if(sayBusy())return;
  if(a==='sw'){e.cur=(e.cur+1)%e.vis.length;renderDoor();return}
  if((a==='who'&&V.greeted&&(V.again||e.budget<1))||(a==='id'&&(!V.greeted||V.idDone||(R.id&&e.budget<1)))||(a==='q'&&(!V.greeted||V.qDone||e.budget<1))||((a==='tonight'||a==='past')&&(!V.greeted||e.budget<1))||(a==='tonight'&&V.tnDone)||(a==='past'&&(V.pastDone||!r.met[metKey(V)]||r.met[metKey(V)].day>=r.day)))return;
  const emo=V.isMimic?null:PERSONA[R.persona];
  if(a==='who'){if(!V.greeted){V.greeted=true;tutEv('who');dlog('me','',t('qWho'));noteFor(V);say(V,fmt(tx(V.ret?RET_GREET:R.greet),{name:tx(V.name)}));say(V,tx(R.reasons[V.r]));if(V.wet&&Math.random()<.6)say(V,tx(WET_LINE));
      if(!V.special&&V.role!=='double'){r.metNew=r.metNew||{};r.metNew[metKey(V)]={r:V.r,day:r.day,human:!V.isMimic}}
      if(V.bulletin&&n.bulletinSeen)noteLine(V,'TV: '+fmt(tx(BULLETIN),{name:tx(V.name),role:tx(R.n)}))}
    else{V.again=true;spend(e,1);dlog('me','',t('qAgain'));if(V.tells.has('contra'))say(V,tx(R.reasons[1-V.r]));else if(V.tells.has('repeat')){say(V,fmt(tx(R.greet),{name:tx(V.name)}));say(V,tx(R.reasons[V.r]))}else say(V,fmt(tx(pick(AGAIN)),{short:tx(R.short[V.r])}))}}
  else if(a==='id'){V.idDone=true;V.checks.add('id');dlog('me','',t('qID'));if(!R.id){say(V,tx(NOID));noteLine(V,t('nb_noid'))}else{spend(e,1);if(!V.isMimic&&REACT[R.persona])say(V,tx(REACT[R.persona].id));showID(V)}}
  else if(a==='q'){V.qDone=true;V.checks.add('q');spend(e,1);const Q=QA[R.q],key=R.q==='tv'?'shelter':R.q;dlog('me','',tx(Q.q));
    if(V.special==='unknown7')say(V,tx(U7_Q));
    else if(V.tells.has('knowEvasive'))say(V,tx(pick(EVASIVE)));
    else{let ans=f[key];if(V.tells.has('knowWrong'))ans=pick(FACTS[key].filter(x=>x[0]!==f[key][0]));else if(key==='shelter'&&r.day>=6&&Math.random()<.5)ans=f.shelter2;say(V,fmt(tx(V.tells.has('knowWrong')?Q.bad:Q.ok),{a:tx(ans)}))}}
  else if(a==='tonight'){V.tnDone=true;spend(e,1);dlog('me','',t('qTonight'));if(V.isMimic&&V.tells.has('ktm'))say(V,tx(pick(KTM)));else if(V.isMimic)say(V,tx(pick(MIM_TONIGHT)));else say(V,tx(pick(R.tonight)))}
  else if(a==='past'){V.pastDone=true;spend(e,1);dlog('me','',t('qPast'));const met=r.met[metKey(V)];
    if(!V.isMimic)say(V,met.human?fmt(tx(PAST_OK),{short:tx(R.short[met.r])}):tx(PAST_NOTME));else say(V,fmt(tx(PAST_OK),{short:tx(R.short[V.tells.has('pastWrong')?1-met.r:met.r])}))}
  else if(a==='open')admit();else if(a==='refuse')refuse(false);
  renderDoor()}
function showID(V){const R=RT(V),T=V.tells;let nm_=V.name,face=V.face;if(T.has('idName'))nm_=pick(NAMES[V.g==='c'?'m':V.g].filter(x=>x[0]!==V.name[0]));if(T.has('idPhoto'))face=Object.assign(genFace(V.g),{skin:V.face.skin===0xf0cdb4?0xa9744f:0xf0cdb4,hair:V.face.hair===0x15110e?0x6e5a40:0x15110e});
  const valid=T.has('idExpired')?'06/2024':'11/2029';drawPortrait($('idpic'),face);$('idtxt').innerHTML='<b>'+esc(tx(R.org))+'</b>'+t('idName')+': '+esc(tx(nm_))+'<br>'+t('idRole')+': '+esc(tx(R.n))+'<br>No. '+(100000+((V.pitch*7919)|0)%899999)+'<br>'+t('idValid')+': '+valid;
  show('idcard',1);dlog('sys','',t('idShown'));const e=noteFor(V);e.id_=face;noteLine(V,fmt(t('nb_id'),{name:tx(nm_),role:tx(R.n),v:valid}))}
function usePhone(){const n=G.n,e=G.enc,r=G.run;
  if(n.ringing){stopRing();sanity(-6);modal('<h2>'+t('phone')+'</h2><p>'+t('ownVoice')+'</p>',[[t('hangUp'),closeModal]]);return}
  if(!e||e.state!=='wait'){modal('<h2>'+t('phone')+'</h2><p>'+t('phoneIdle')+'</p>',[[t('close'),closeModal]]);return}
  const btns=[];let h='<h2>'+t('phone')+'</h2><p>'+t('phoneAsk')+'</p>';
  e.vis.forEach(V=>{const R=RT(V);if(!V.greeted)h+='<p>'+t('phoneNoName')+'</p>';else if(!R.call)h+='<p>'+fmt(t('phoneNoOne'),{name:tx(V.name)})+'</p>';else if(V.called)h+='<p>'+fmt(t('phoneDone'),{name:tx(V.name)})+'</p>';
    else btns.push([fmt(tx(R.call),{room:tx(r.facts.room),name:tx(V.name)})+' ·2',()=>callFor(e,V),'red'])});
  if(e.budget<2&&btns.length){h+='<p>'+t('phoneNoTime')+'</p>';btns.length=0}
  btns.push([t('close'),closeModal]);modal(h,btns)}
function callFor(e,V){const R=RT(V),r=G.run;if(e.budget<2||G.enc!==e)return closeModal();V.called=true;V.checks.add('phone');spend(e,2);const v={name:tx(V.name),c:fmt(tx(R.call),{room:tx(r.facts.room),name:tx(V.name)})};
  let txt=fmt(t('dialing'),v)+' ';if(r.day>=6||V.phone==='spoof')txt+=t('lineClick')+' ';const res=V.phone==='ok'||V.phone==='spoof'?t('phoneOk'):V.phone==='else'?t(R.acq?'phoneElseAcq':'phoneElse'):t('phoneNone');txt+=fmt(res,v);
  noteLine(V,fmt(t('nb_phone'),{r:fmt(res,v)}));modal('<h2>'+t('phone')+'</h2><p>'+esc(txt)+'</p>',[[t('hangUp'),closeModal]])}
function stopRing(){const n=G.n;if(!n)return;n.ringing=false;if(n.ring&&AU.ctx){try{n.ring.gain.setValueAtTime(0,AU.ctx.currentTime)}catch(e){}}n.ring=null}
function openCam(){G.ui='cam';G.mode=2;exitLock();show('camui',1);show('prompt',0);$('camlbl').textContent=t(G.n.camBroken?'camBroken':'camLbl');$('camBack').textContent=t('aBack');
  const e=G.enc;if(e&&e.state==='wait')e.vis.forEach(V=>{V.checks.add('cam');if(V.camNoted)return;V.camNoted=1;const res=G.n.camBroken?t('camOut'):V.tells.has('noCam')?t('camNone'):t('camSeen');noteLine(V,fmt(t('nb_cam'),{r:res+(W.camFigOn&&!G.n.camBroken?' · '+t('camTwo'):'')}))})}
function closeCam(){if(G.ui==='cam')G.ui=null;G.mode=0;show('camui',0)}

/* ---------------- decisions ---------------- */
function admit(){const e=G.enc,n=G.n,r=G.run;if(!e||e.state!=='wait')return;const sp=e.vis[0].special,V0=e.vis[0];
  if(!sp&&V0.role!=='double'&&r.room.length+e.vis.length>3){dlog('sys','',t('noRoom'));return}
  tutEv('decide');closeDoorUI();G.ui='cut';e.state='admit';Object.assign(G.P,{x:0,z:-2.2,yaw:0,pitch:0,vx:0,vz:0});n.locked=false;SND.lock();
  after(.6,()=>{SND.creak();n.doorTarget=1});const bad=e.vis.find(v=>v.isMimic);
  e.vis.forEach(V=>{const nt=noteFor(V);nt.act='admit'});
  after(2.1,()=>{
    if(sp==='unknown7'){if(r.saved>=3){sub(tx(U7_OPEN),5);after(4.5,()=>{black(true);after(1.5,()=>ending('hidden'))})}else revealHunt(e,V0);return}
    if(V0.role==='double'){if(r.sanity<30){sub('“'+tx(DBL_OPEN)+'”',5);after(4.5,()=>{black(true);after(1.5,()=>ending('otheryou'))})}else revealHunt(e,V0);return}
    if(sp==='rescue'){if(bad){revealHunt(e,bad);return}sub('“'+tx(RT(V0).thanks)+'”',4.5);after(3.6,()=>black(true));after(5,()=>ending(evalEnding(true)));return}
    if(bad&&(r.day===1||e.vis.length>1||Math.random()<.45)){revealHunt(e,bad);return}
    sub('“'+tx(RT(V0).thanks)+'”',4.5);after(3.6,()=>black(true));
    after(5,()=>{let rw={food:0,batt:0,intel:0,sanity:0,power:0};e.vis.forEach(V=>{const R=RT(V);n.recs.push({role:V.role,rk:V.rk,name:V.name,mimic:V.isMimic,act:'admit',special:V.special});
        if(!V.isMimic){r.saved++;for(const k in R.reward)rw[k]+=R.reward[k]}else{rw.food+=1}rmAdd(V)});
      r.food+=rw.food;r.batt=Math.min(100,r.batt+rw.batt);r.intel+=rw.intel;sanity(rw.sanity);r.power=Math.min(100,r.power+rw.power);
      n.doorTarget=0;n.doorOpen=0;W.door.rotation.y=0;removeEnc(e);rmSpawnAll();G.ui=null;G.P.z=-2.3;black(false);ach('samaritan');if(r.room.length>=3)ach('fullHouse');
      const parts=[];if(rw.food)parts.push('+'+rw.food+' '+t('rFood'));if(rw.batt)parts.push('+'+rw.batt+' '+t('rBatt'));if(rw.power)parts.push('+'+rw.power+' '+t('rPower'));if(rw.intel)parts.push('+'+rw.intel+' '+t('rIntel'));if(rw.sanity)parts.push('+'+rw.sanity+' '+t('rMind'));
      toast(parts.join(' · ')+'  —  '+t('hintLock'),8);if(!META.hintRm){META.hintRm=1;saveMeta();after(8,()=>toast(t('hintRoommate'),9))}})})}
function revealHunt(e,V){const n=G.n,o=e.o.find(x=>x.V===V);n.blackout=n.t+999;SND.power();e.vis.forEach(v=>{n.recs.push({role:v.role,rk:v.rk,name:v.name,mimic:v.isMimic,act:'admit',special:v.special});const nt=noteFor(v);nt.truth=!v.isMimic});
  after(1.0,()=>{SND.sting();e.revV=V;e.revOn=true;sub('“'+tx(REVEAL)+'”',3);postMat.uniforms.flashA.value=.08});
  after(2.6,()=>{postMat.uniforms.flashA.value=0;e.o.forEach(x=>{if(x!==o){const i=W.vis.indexOf(x);if(i>=0){W.vis.splice(i,1);x.dispose()}}});e.o=[o];G.enc=null;n.lastResolve=n.t;W.camFigOn=false;o.shadow.visible=false;
    huntStart(o,0,-3.55,'admit')})}
function refuse(ignored){const e=G.enc,n=G.n,r=G.run;if(!e||e.state!=='wait')return;e.state='leaving';tutEv('decide');
  const full=r.room.length+e.vis.length>3;e.vis.forEach(V=>{n.recs.push({role:V.role,rk:V.rk,name:V.name,mimic:V.isMimic,act:ignored?'ignore':'refuse',special:V.special,nid:V.nid,full});const nt=V.nid&&r.notes.find(x=>x.id===V.nid);if(nt)nt.act=ignored?'ignore':'refuse';
    if(V.special==='rescue')n.rescueRefused=V.isMimic?'mimic':'human';else if(V.special||V.role==='double'){}else if(V.isMimic)r.mimRef++;else{if(!full){r.turned++;n.mistakes++}r.room.forEach(m=>{if(!m.mimic)m.trust=clamp(m.trust-(full?1:4),0,100)})}});
  const V=e.vis[e.cur];if(!ignored){dlog('me','',t('qRefuse'));say(V,tx(V.special==='unknown7'?U7_REF:(V.isMimic&&Math.random()<.5?pick(REF_M):pick(REF_H))));if(!V.isMimic){const o=e.o[e.cur];if(o)o.emo.sad=.8}}
  const linger=r.day>=2&&!V.special&&Math.random()<(V.isMimic?.4:.08);if(linger&&V.isMimic)n.lingerMimic=true;
  after(ignored?.4:4.2,()=>{if(G.enc!==e)return;if(linger){e.state='linger';e.lingerEnd=n.t+rnd(22,38);if(G.ui==='door'){dlog('sys','',t('peepLinger'));renderDoor()}}else leave(e)})}
function leave(e){SND.steps(0,-4.9,pick([-7,7]),-5,7,.5);const inUI=G.ui==='door';removeEnc(e);if(inUI)dlog('sys','',t('peepLeft'))}
function updEnc(dt){const e=G.enc,n=G.n,r=G.run;e.t+=dt;if(e.revOn)e.rev=Math.min(1,(e.rev||0)+dt/1.6);
  e.o.forEach(o=>{if(r.sanity<40&&!o.V.isMimic&&Math.random()<dt*.05&&!o.hall){o.hall=1;setTimeout(()=>{o.hall=0},2200)}o.upd(dt,o.V===e.revV?(e.rev||0):0)});
  if(e.state==='wait'){if(G.ui!=='door'&&G.ui!=='modal'&&G.mode!==2){e.pat-=dt;e.knockT-=dt;if(e.knockT<0){e.knockT=rnd(15,24);knockSound(e)}if(e.pat<0)refuse(true)}}
  else if(e.state==='linger'&&n.t>e.lingerEnd)leave(e)}

/* ---------------- roommates ---------------- */
const SPOTS=[{x:-1.8,z:1.6,ry:-PI/2,sit:1},{x:2.12,z:-2.3,ry:PI/2,sit:1},{x:3.3,z:1.8,ry:-PI/2,sit:1},{x:-1.8,z:.8,ry:-PI/2,sit:1}];
function rmAdd(V){const r=G.run,R=RT(V);const m={id:++r.rmid,role:V.role,rk:V.rk,name:V.name,g:V.g,face:V.face,height:V.height,pitch:V.pitch,pv:V.pv,pv2:V.pv2,mimic:!!V.isMimic,nervous:!!V.nervous,
  tells:[...V.tells].filter(k=>['noBlink','pupils','smile','neck','lipsync','stare','still','echo'].indexOf(k)>=0),trust:50+(V.role==='friend'||V.role==='family'?15:0)-(V.role==='child'?10:0),intelGiven:false,talked:0,watch:false,
  armedNight:V.isMimic?r.day+(r.day>=5?0:1):0,nid:V.nid};if(m.mimic)m.tells.push('noEat');r.room.push(m);return m}
function rmV(m){return{role:m.role,rk:m.rk,name:m.name,g:m.g,face:m.face,height:m.height,pitch:m.pitch,pv:m.pv,pv2:m.pv2,isMimic:m.mimic,nervous:m.nervous,tells:new Set(m.tells),wet:false}}
function rmSpawnAll(){const r=G.run;clearRms();const used=new Set();r.room.forEach((m,i)=>{const V=rmV(m),o=makeVisitor(V);const sp=SPOTS[i%SPOTS.length];o.place(sp.x,sp.z,sp.ry);if(sp.sit)o.setPose('sit');o.inside=true;o.rmId=m.id;m.o=null;W.rms.push(o);
  INTER.push({id:'rm:'+m.id,x:sp.x+(sp.ry<0?-.3:sp.ry>0?.3:0),y:1.05,z:sp.z,r:1.7,on:()=>!G.hunt})})}
function rmSyncInter(){rmSpawnAll()}
function rmWatcher(){return G.run.room.find(m=>m.watch)}
function rmOpinion(m,e){const V=e.vis[e.cur];let res;if(m.mimic){res=Math.random()<.8?(V.isMimic?'ok':'bad'):'unsure'}else{const p=.62+m.trust/250+(m.role==='police'?.2:0);
  if(Math.random()<p)res=V.isMimic?'bad':'ok';else res=Math.random()<.6?'unsure':(V.isMimic?'ok':'bad')}
  const s=fmt(tx(RM_W[res]),{name:tx(m.name)});dlog('sys','',s);noteLine(V,fmt(t('nb_watch'),{name:tx(m.name),r:s}))}
function rmTalk(m){const r=G.run,R=ROLES[m.rk||m.role];G.talkM=m;
  let h='<h2>'+esc(tx(m.name))+' <small>'+esc(tx(R.n))+'</small></h2><p>'+t('rmTrust')+': <span class="bar"><i style="width:'+m.trust+'%"></i></span></p><p><small>'+t('rmCan')+': '+esc(tx(R.ab))+'</small></p>';if(m.watch)h+='<p>'+fmt(t('rmWatching'),{name:tx(m.name)})+'</p>';
  const talked=m.talked===r.day;
  modal(h+'<div id="rmsay"></div>',[[t('rmHow'),()=>rmSay(m,'how'),talked?'dim':''],[t('rmKnow'),()=>rmSay(m,'know')],r.food>=1?[t('rmShare'),()=>rmSay(m,'share')]:null,[m.watch?t('rmUnwatch'):t('rmWatch'),()=>{const was=m.watch;r.room.forEach(x=>x.watch=false);m.watch=!was;rmTalk(m)}],[t('rmLeave'),()=>rmLeaveAsk(m),'red'],[t('close'),closeModal]]);
  const o=W.rms.find(x=>x.rmId===m.id);if(o)o.look={x:G.P.x,y:1.6,z:G.P.z}}
function rmSay(m,k){const r=G.run,el=$('rmsay');let s='';
  if(k==='how'){if(m.talked===r.day)s=t('rmTalked');else{m.talked=r.day;if(!m.mimic)m.trust=clamp(m.trust+4,0,100);sanity(3);const tier=m.trust>=70?'hi':m.trust>=40?'mid':m.trust>=20?'lo':'vlo';s='“'+tx(pick(RM_HOW[m.mimic?'mid':tier]))+'”'}}
  else if(k==='know'){if(m.mimic)s='“'+tx(pick(MIM_KNOW))+'”';else{const R=ROLES[m.role];const once=['crying','injured','gov','unknown','elder','journalist'].indexOf(m.role)>=0;
      const sus=r.room.find(x=>x.mimic&&x.id!==m.id);if(sus&&m.trust>=40&&Math.random()<.7)s='“'+fmt(tx(RM_SUSP),{name:tx(sus.name)})+'”';
      else if(once&&!m.intelGiven){m.intelGiven=true;r.intel++;s='“'+tx(pick(R.tonight))+'” (+1 '+t('rIntel')+')'}else s=t('rmKnowNone')}}
  else if(k==='share'){if(r.food<1){s=t('noNow')}else{r.food-=1;if(!m.mimic)m.trust=clamp(m.trust+20,0,100);s=t('rmThanks')}}
  if(el)el.innerHTML='<p class="news">'+esc(s)+'</p>'}
function rmLeaveAsk(m){modal('<h2>'+esc(tx(m.name))+'</h2><p>'+fmt(t('rmLeaveQ'),{name:esc(tx(m.name))})+'</p>',[[t('rmYes'),()=>rmExpel(m),'red'],[t('back'),()=>rmTalk(m)]])}
function rmExpel(m){const r=G.run,n=G.n;closeModal();if(!m||r.room.indexOf(m)<0)return;const o=W.rms.find(x=>x.rmId===m.id);const nt=m.nid&&r.notes.find(x=>x.id===m.nid);if(nt)nt.act='expel';
  if(!m.mimic){r.room.splice(r.room.indexOf(m),1);r.room.forEach(x=>{if(!x.mimic)x.trust=clamp(x.trust-15,0,100)});sanity(-8);r.turned++;n.recs.push({role:m.role,rk:m.rk,name:m.name,mimic:false,act:'expel'});toast(fmt(t('rmGoneH'),{name:tx(m.name)}),6);SND.steps(0,-4.4,pick([-7,7]),-5,8,.5);rmSpawnAll()}
  else{const backer=r.room.find(x=>!x.mimic&&x.trust>=50);if(backer){r.room.splice(r.room.indexOf(m),1);r.mimRef++;n.recs.push({role:m.role,rk:m.rk,name:m.name,mimic:true,act:'expel'});if(nt)nt.truth=false;toast(fmt(t('rmGoneM'),{name:tx(m.name)}),7);ach('unmasked');SND.creak();rmSpawnAll()}
    else{toast(fmt(t('rmGoneFight'),{name:tx(m.name)}),3);if(nt)nt.truth=false;after(1.6,()=>{if(o)huntStart(o,o.g.position.x,o.g.position.z,'infiltrator')})}}}
function rmUpd(dt){const P=G.P;W.rms.forEach(o=>{if(o.hidden)return;const d=Math.hypot(P.x-o.g.position.x,P.z-o.g.position.z);o.look=d<3.2||o.V.tells.has('stare')?{x:P.x,y:P.h,z:P.z}:null;o.upd(dt,0)})}

/* ---------------- events / ambience ---------------- */
function intruder(cause){const n=G.n,r=G.run;const V=genVisitor(pick(['police','delivery','neighbor','injured','friend']),true,r.day);V.wet=false;const o=makeVisitor(V);W.vis.push(o);o.place(0,-3.6,PI);n.doorTarget=1;SND.creak();
  if(cause==='betray'){const b=r.room.find(m=>m.id===n.betrayBy);if(b){r.room.splice(r.room.indexOf(b),1);rmSpawnAll()}}huntStart(o,0,-3.55,cause||'knob')}
function events(dt){const n=G.n,r=G.run;
  if(n.scriptedBO&&n.t>n.len*.36&&!G.hunt){n.scriptedBO=false;EV.blackout();n.blackout=n.t+50}
  if(n.knob>0){n.knob-=dt;W.knobIn.rotation.z=Math.sin(n.knob*2.2)*.75*Math.min(1,n.knob);if(n.knob<=0){W.knobIn.rotation.z=0;if(n.barricade){SND.bang(0,1.2,-4.05,.7)}else if(!n.locked&&G.ui!=='cut'&&!G.hunt)intruder('knob')}}
  if(n.betrayKnob&&n.t>n.betrayKnob){n.betrayKnob=0;n.knob=4;SND.knob(0,1,-3.95);if(!n.locked&&!n.barricade&&!G.hunt)after(4,()=>{if(!n.locked&&!n.barricade&&!G.hunt&&G.phase==='night')intruder('betray')})}
  if(W.fig.visible){n.fig-=dt;const P=G.P,dx=W.fig.position.x-P.x,dz=W.fig.position.z-P.z,d=Math.hypot(dx,dz),dot=(-Math.sin(P.yaw)*dx-Math.cos(P.yaw)*dz)/d;
    if(dot>.93&&G.mode===0&&P.z>-1.2){n.figLook+=dt;if(n.figLook>.9){W.fig.visible=false;SND.thump(P.x,1,6);sanity(-5)}}if(n.fig<=0)W.fig.visible=false}
  if(W.ghost.visible){const P=G.P,dx=W.ghost.position.x-P.x,dz=W.ghost.position.z-P.z,d=Math.hypot(dx,dz),dot=(-Math.sin(P.yaw)*dx-Math.cos(P.yaw)*dz)/d;
    if(dot>.9&&G.mode===0){n.ghostLook+=dt;if(n.ghostLook>.25){W.ghost.visible=false;sanity(-4);SND.whisper()}}if(n.t>n.ghost)W.ghost.visible=false}
  if(n.ringing&&n.t>n.ringEnd)stopRing();
  if(n.mirTxt&&n.t>n.mirTxt){n.mirTxt=0;W.mirTxt.visible=false}
  if(n.tap)sanity(-dt*.05)}
function drawTV(n){const g=W.tvG;if(n.tvSelf||G.run.endless){for(let i=0;i<260;i++){const v=Math.random()*200|0;g.fillStyle='rgb('+v+','+v+','+v+')';g.fillRect(Math.random()*128,Math.random()*72,6,2)}
    if(G.run.sanity<35&&Math.random()<.3){g.fillStyle='rgba(0,0,0,.7)';g.beginPath();g.ellipse(64,36,18,24,0,0,7);g.fill();g.fillStyle='#ddd';g.fillRect(56,30,4,3);g.fillRect(68,30,4,3)}}
  else{g.fillStyle='#140404';g.fillRect(0,0,128,72);g.fillStyle='#8a1414';g.fillRect(0,8,128,18);g.fillStyle='#eee6d6';g.font='bold 12px sans-serif';g.fillText('EMERGENCY',26,21);g.font='8px monospace';g.fillStyle='#c8c0b0';
    const s='STAY INDOORS  ·  DO NOT OPEN THE DOOR  ·  ',off=(n.t*22)%220;g.fillText(s+s,-off,48);g.fillStyle='rgba(255,255,255,.07)';for(let y=(n.t*30|0)%4;y<72;y+=4)g.fillRect(0,y,128,1)}W.tvTex.needsUpdate=true}
function ambience(dt){const n=G.n,r=G.run,P=G.P,lit=lightsOn();
  if(Math.random()<.003&&DIR.phase!=='calm')n.flick=.2;if(n.flick>0)n.flick-=dt;const fk=n.flick>0?(.4+Math.random()*.6):1;setLights(lit?1:0,fk);amb.intensity=(lit?.42:.16)+n.boltA*.9;hemi.intensity=lit?.3:.1;
  const bo=n.t<n.blackout;W.corL.intensity=(bo?.22:1.1)*(Math.sin(n.t*37)>.96?.5:1);W.corFix.emissiveIntensity=bo?.15:1;
  flash.intensity=(G.enc&&G.enc.revOn)?1.7*(.55+Math.random()*.45):G.flash?1.8*(r.batt<12?(.5+Math.random()*.5):1):0;W.lensM.color.setHex(G.flash?0xfff4dc:0x222222);
  if(W.fl){W.flSwX=(W.flSwX||0)*.88;W.flSwY=(W.flSwY||0)*.88;W.fl.position.set(.2-W.flSwX,-.22+W.flSwY+(META.bob?Math.sin(P.bob*2)*.006:0),-.36);W.fl.rotation.set(W.flSwY*.8,W.flSwX*.8,0)}
  n.thunderT-=dt;if(n.thunderT<0){n.thunderT=rnd(14,40);n.boltA=1;const v=rnd(.45,1);setTimeout(()=>SND.thunder(v),300+Math.random()*1400)}
  if(n.boltA>0){n.boltA=Math.max(0,n.boltA-dt*2.2);bolt.intensity=n.boltA*2.4*(Math.random()<.3?.2:1)}else bolt.intensity=0;
  W.tvMat.emissiveIntensity=n.tv?.95:0;W.tvL.intensity=n.tv?.5+Math.random()*.3:0;if(n.tv){n.tvDraw-=dt;if(n.tvDraw<0){n.tvDraw=.11;drawTV(n)}}
  W.rainT.offset.y+=dt*2.8;W.rainT.offset.x+=dt*.12;W.dropT.offset.y-=dt*.004;
  if(W.dust.visible){const a=W.dust.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)+Math.sin(n.t*.3+i)*dt*.02-dt*.006;if(y<.1)y=2.4;a.setY(i,y);a.setX(i,a.getX(i)+Math.cos(n.t*.2+i*1.7)*dt*.01)}a.needsUpdate=true}
  const h=22+8*Math.min(1,n.t/n.len);const cr=n.t<n.clockRev?-(n.clockRev-n.t)*.4:0;W.ckH.rotation.z=-(h%12)/12*PI*2;W.ckM.rotation.z=-((h%1)+cr)*PI*2;
  n.doorOpen+=clamp(n.doorTarget-n.doorOpen,-dt*.9,dt*.9);W.door.rotation.y=-1.35*n.doorOpen;W.thumb.rotation.z=n.locked?0:PI/2;
  if(W.cabTo){W.cab.position.x+=clamp(W.cabTo.x-W.cab.position.x,-dt*1.5,dt*1.5);W.cab.position.z+=clamp(W.cabTo.z-W.cab.position.z,-dt*1.5,dt*1.5);W.cab.rotation.y+=clamp(W.cabTo.r-W.cab.rotation.y,-dt*2.5,dt*2.5)}
  updIDoors(dt);
  const sx=n.slide?-1.52:-2.75;W.slide.position.x+=clamp(sx-W.slide.position.x,-dt*2,dt*2);W.slideCol.on=!n.slide;
  const e=G.enc,feet=e&&(e.state==='wait'||e.state==='linger')?e.o.map(o=>o.g.position.x):n.feet>n.t?n.feetX:[];setGap(feet,!bo);
  const tension=G.hunt?1:clamp((1-r.sanity/100)*.9+(e&&e.state==='wait'?.15:0)+(lit?0:.2)+DIR.tension*.2,0,1);
  if(tension>.3){n.heartT-=dt;if(n.heartT<0){n.heartT=G.hunt?(G.hide?.5:.6):1.15-.55*tension;SND.heart((.35+.6*tension)*(G.hide?1.4:1))}}
  if(r.sanity<40&&!G.hide){n.breathT-=dt;if(n.breathT<0){n.breathT=rnd(3.5,5);SND.breath()}}
  n.audT-=dt;if(n.audT<0&&AU.ctx){n.audT=.2;const out=P.z>4.05,prox=clamp(1-Math.hypot(P.x+2.1,P.z-4)/7,0,1),calm=DIR.phase==='calm'?.7:1;auSet(AU.rain,(out?.42:(.05+.1*prox+(n.slide?.12*prox:0)))*calm);AU.rainLP.frequency.setTargetAtTime(out?7500:(n.slide?2600:1100)+prox*600,AU.ctx.currentTime,.3);
    auSet(AU.rumble,out?.5:.22);auSet(AU.drone,G.hunt?.28:.05+tension*.13);auSet(AU.tv,n.tv?(n.tvSelf?.32:.07):0);auSet(AU.water,n.tap?.08:0);auSet(AU.hum,bo?0:.012);
    n.occT-=.2;if(n.occT<0){n.occT=.6;auReocc(AU.tvPan,-4.27,1.2);auReocc(AU.waterN,-3,-1.45);auReocc(AU.humN,-1.5,-5.1)}}
  auListen(G.hide?W.HIDES[G.hide.spot].cx:P.x,1.6,G.hide?W.HIDES[G.hide.spot].cz:P.z,-Math.sin(P.yaw),-Math.cos(P.yaw));
  if(lit)r.power-=dt*.062;if(n.tv)r.power-=dt*.03;if(G.mode===2)r.power-=dt*.08;if(r.power<0)r.power=0;
  if(G.flash){r.batt-=dt*1.0;if(r.batt<=0){r.batt=0;G.flash=false}}
  if(G.hunt)sanity(-.12*dt);else if(!lit)sanity(-(G.flash?.06:.25)*dt);
  const u=postMat.uniforms;u.warp.value=Math.pow(1-r.sanity/100,2)*.9;u.grain.value=lit?.085:.13;u.noise.value=G.mode===2?(n.camBroken?.93:(n.t<n.camNoise?.6+Math.random()*.3:.1)):0;u.hall.value=n.t<n.hallT?Math.min(1,(n.hallT-n.t)/3):0;
  u.cen.value.set(.5,G.mode===1?(W.aspect<1?.62:.56):.5);
  if(G.mode===1){let yaw=0,pit=0;if(G.peep.focus&&e&&e.o.length&&e.state!=='arrive'){const o=e.o[e.cur]||e.o[0],hx_=o.g.position.x,hy=1.64*o.g.scale.y,hz=o.g.position.z;yaw=Math.atan2(-(hx_),-(hz+4.16));pit=Math.atan2(hy-1.5,Math.hypot(hx_,hz+4.16))}
    const base=(G.peep.focus?30:100)*PI/180,fov=W.aspect<1?2*Math.atan(Math.tan(base/2)/W.aspect):base;peepCam.fov=Math.min(150,fov*180/PI);peepCam.updateProjectionMatrix();peepCam.rotation.set(pit+G.peep.y*(G.peep.focus?.3:1),yaw+G.peep.x*(G.peep.focus?.3:1),0)}
  if(r.sanity<=0&&G.ui!=='cut'&&!G.hunt)ending('never')}
function hud(dt){const n=G.n,r=G.run;n.hud-=dt;if(n.hud>0)return;n.hud=.15;const h=22+8*Math.min(.999,n.t/n.len),hh=Math.floor(h)%24,mm=Math.floor((h%1)*60);
  $('clock').textContent=(r.endless?t('endlessNight')+' '+(r.day-7):t('night')+' '+r.day)+'  ·  '+('0'+hh).slice(-2)+':'+('0'+mm).slice(-2);
  const c=(v,lim)=>v<=lim?' class="low"':'';$('res').innerHTML=t('rFood')+' <b'+c(r.food,0)+'>'+r.food+'</b><br>'+t('rPower')+' <b'+c(r.power,15)+'>'+Math.ceil(r.power)+'</b><br>'+t('rMind')+' <b'+c(r.sanity,30)+'>'+Math.ceil(r.sanity)+'</b><br>'+t('rBatt')+' <b'+c(r.batt,15)+'>'+Math.ceil(r.batt)+'</b>'+(n.locked?'':'<br><b class="low">'+t('unlocked')+'</b>')+(n.barricade?'<br><b>'+t('barricaded')+'</b>':'');
  const it=target(),p=$('prompt');if(it){let s=(IS_TOUCH?'':'[E] ')+label(it);if(isHold(it)){const k=G.hold?G.hold.t/G.hold.need:0;s+='  '+'■'.repeat(Math.round(k*8))+'□'.repeat(8-Math.round(k*8))}p.textContent=s;show('prompt',1)}else show('prompt',0);
  $('bLight').style.borderColor=G.flash?'#c23a34':'';$('bRun').style.borderColor=G.runT?'#c23a34':'';$('bCrouch').style.borderColor=G.crouch?'#c23a34':'';show('cross',!G.ui&&G.mode===0&&!G.hide);$('cross').classList.toggle('t',!!it)}

function updNight(dt){const n=G.n,r=G.run;n.t+=dt;movePlayer(dt);holdUpd(dt);hideUpd(dt);
  const tutHold=G.tut&&G.tut.step<5&&n.t<150;
  if(!G.enc&&!G.hunt&&n.idx<n.encs.length&&!tutHold){const e=n.encs[n.idx];if(n.t>=e.at&&n.t>=n.lastResolve+10&&G.ui!=='cut'&&!DIR.breakin){n.idx++;spawnEnc(e)}}
  if(tutHold&&n.idx===0)n.encs[0].at=Math.max(n.encs[0].at,n.t+8);
  if(G.enc)updEnc(dt);updSay(dt);rmUpd(dt);
  if(G.hunt){huntUpd(dt);if(G.phase!=='night')return}
  if(!G.enc&&!G.hunt&&n.idx>=n.encs.length&&!n.done&&n.t>n.lastResolve+7){n.done=true;n.doneT=n.t;toast(t('hintBed'),9);tutEv('done')}
  if(n.done&&n.t>n.doneT+150&&!G.ui&&!G.hunt)endNight();
  dirUpd(dt);events(dt);if(G.phase!=='night')return;ambience(dt);if(G.phase!=='night')return;hud(dt)}

/* ---------------- tutorial ---------------- */
const TUT_EV=['look','move','flash','tv','nb','arrive','peep','who','focus','mark','decide','done'];
function tutShow(){const tt=G.tut;show('tut',!!tt);if(!tt)return;$('tutH').textContent=t('tutTitle')+'  '+(Math.min(tt.step,11)+1)+'/12';$('tutT').textContent=t('tut'+Math.min(tt.step,11));$('tutS').textContent=t('tutSkip')}
function tutEv(ev){const tt=G.tut;if(!tt)return;if(TUT_EV[tt.step]===ev){tt.step++;SND.ui();if(tt.step>=12){G.tut=null;META.tut=false;saveMeta()}tutShow()}else if(ev==='decide'&&tt.step<10){tt.step=11;tutShow()}}
function tutCheck(){const tt=G.tut;if(!tt)return;if(tt.step===0&&tt.look>300)tutEv('look');if(tt.step===1&&tt.move>2)tutEv('move')}

/* ---------------- morning / endings ---------------- */
function endNight(){if(G.phase!=='night')return;G.phase='morning';G.ui='cut';exitLock();closeDoorUI();closeCam();if(G.hide)hideExit();G.ui='cut';stopLoops();black(true);setTimeout(showMorning,1400)}
function evalEnding(evac){const r=G.run,n=G.n;if(r.room.some(m=>m.mimic))return'stowaway';if(!evac&&n.rescueRefused==='human')return'gone';const hu=r.room.filter(m=>!m.mimic);
  if(hu.length>=3&&hu.every(m=>m.trust>=60))return'household';if(r.turned>r.saved)return'gone';if(r.saved>=4&&r.turned<=1&&r.intel>=3)return'true';return'survivor'}
function showMorning(){const n=G.n,r=G.run;clearVis();G.enc=null;show('hud',0);show('tut',0);ach('firstNight');
  const decided=n.recs.filter(x=>!x.special);if(n.mistakes===0&&decided.length&&decided.every(x=>x.act==='admit'?!x.mimic:x.mimic||x.act==='expel'&&x.mimic))ach('flawless');
  if(n.recs.some(x=>x.mimic&&x.act!=='admit'&&!x.special))ach('skeptic');
  r.met=Object.assign(r.met,r.metNew||{});r.metNew={};
  n.recs.forEach(x=>{if(x.act!=='admit'&&x.nid){const e=r.notes.find(q=>q.id===x.nid);if(e)e.truth=!x.mimic}});
  if(r.day===7&&!r.endless){ending(evalEnding(false));return}
  // adaptation: the mimics learn whichever check you lean on most
  let adaptMsg='';const cap=[1,2,3][r.diff];if(r.day>=2&&r.adapt.length<cap&&r.habits.n>=4){const cands=['id','q','cam','focus','phone'].filter(c=>r.adapt.indexOf(c)<0&&(r.habits[c]||0)>=4&&(r.habits[c]||0)/r.habits.n>=.6).sort((a,b)=>r.habits[b]-r.habits[a]);
    if(cands.length){r.adapt.push(cands[0]);adaptMsg=fmt(t('mAdapt'),{n:tx(ADAPT[cands[0]].n)});ach('adapted')}}
  let h='<h2>'+fmt(t('morning'),{n:r.endless?r.day-7:r.day})+'</h2>';
  n.recs.forEach(x=>{if(x.special==='unknown7')return;const R=ROLES[x.rk||x.role];h+='<div class="rep"><span>'+esc(tx(R.n))+' · '+esc(tx(x.name))+'<br><small style="color:#7c756d">'+t(x.act==='admit'?'rAdmit':x.act==='refuse'?'rRefuse':x.act==='expel'?'rExpel':'rIgnore')+'</small></span>'+
    (x.act==='admit'?'<span>—</span>':'<span class="'+(x.mimic?'ok':'bad')+'">'+t(x.mimic?'wasMimic':'wasHuman')+'</span>')+'</div>'});
  if(!n.recs.length)h+='<p>'+t('noVisitors')+'</p>';if(adaptMsg)h+='<p class="bad">'+esc(adaptMsg)+'</p>';
  const jr=r.room.find(m=>!m.mimic&&m.role==='journalist'&&m.trust>=30);if(jr&&!adaptMsg&&r.habits.n){const top=['id','q','cam','focus','phone'].filter(c=>r.adapt.indexOf(c)<0).sort((a,b)=>(r.habits[b]||0)-(r.habits[a]||0))[0];h+='<p>'+esc(tx(jr.name))+': “'+esc(tx(ADAPT[top].n))+'” ('+Math.round((r.habits[top]||0)/r.habits.n*100)+'%)</p>'}
  G.phase='morning';modal(h,[[t('mBreakfast'),breakfast]])}
function breakfast(){const r=G.run,hu=r.room;const share=hu.length*.5-(hu.some(m=>!m.mimic&&m.role==='neighbor'&&m.trust>=30)?.5:0),all=Math.max(1,1+share);
  if(!hu.length){finishMorning('self');return}
  const opts=[];if(r.food>=all)opts.push([fmt(t('mFeedAll'),{n:all}),()=>finishMorning('all')]);if(r.food>=1)opts.push([t('mFeedSelf'),()=>finishMorning('self')]);if(r.food>=share&&share>0)opts.push([fmt(t('mGive'),{n:share}),()=>finishMorning('give')]);opts.push([t('mNone'),()=>finishMorning('none')]);
  modal('<h2>'+t('mBreakfast')+'</h2><p>'+fmt(t('mBreakQ'),{f:r.food})+'</p>',opts)}
function finishMorning(mode){const n=G.n,r=G.run,lines=[];const cook=r.room.some(m=>!m.mimic&&m.role==='neighbor'&&m.trust>=30);let ate=false;
  if(mode==='all'||mode==='self'){if(r.food>=1){r.food-=1;ate=true}}
  r.room.forEach(m=>{const fed=mode==='all'||mode==='give';if(fed){const cost=.5-(cook?.5/Math.max(1,r.room.length):0);if(!m.mimic){r.food=Math.max(0,r.food-cost);m.trust=clamp(m.trust+4,0,100)}else lines.push(fmt(t('mAteNot'),{name:tx(m.name)}))}else{if(!m.mimic){m.trust=clamp(m.trust-18,0,100);lines.push(fmt(t('mUnfed'),{name:tx(m.name)}))}}});
  r.food=Math.round(r.food*2)/2;
  if(ate){r.hungry=0}else{r.hungry++;sanity(-20);lines.push(t('mHungry'))}
  // abilities of human roommates who still cooperate
  r.room.forEach(m=>{if(m.mimic||m.trust<30)return;const ro=m.role;if(ro==='doctor')sanity(12);if(ro==='friend'||ro==='family')sanity(8);if(ro==='child'&&m.trust>=50)sanity(4);if(ro==='manager'){r.power=Math.min(100,r.power+20);r.batt=Math.min(100,r.batt+10)}if(ro==='delivery')r.batt=Math.min(100,r.batt+15)});
  if(r.sanity<30)r.room.forEach(m=>{if(!m.mimic)m.trust=clamp(m.trust-2,0,100)});
  // betrayal: a roommate with no trust left walks out with food
  for(const m of r.room.slice()){if(!m.mimic&&m.trust<20){const take=Math.min(1.5,r.food);r.food-=take;r.room.splice(r.room.indexOf(m),1);lines.push(fmt(t('mLeft'),{name:tx(m.name),n:take}))}}
  if(r.room.some(m=>!m.mimic)&&(r.day===2||r.day===4||(r.endless&&r.day%3===0))){r.food+=2;lines.push(t('mDrop'))}
  if(r.hungry>=2){ending(r.saved===0?'trust':'starved');return}
  const tn=n.recs.filter(x=>!x.mimic&&x.act!=='admit'&&!x.special&&!x.full).length;sanity(-6*tn-2*n.recs.filter(x=>!x.mimic&&x.full).length);sanity(14);r.power=Math.min(100,r.power+8);
  if(r.sanity<=0){ending('never');return}
  const dayDone=r.day;r.day++;r.nights++;if(r.endless){META.best=Math.max(META.best||0,dayDone-7);saveMeta();if(dayDone-7>=5)ach('endless5')}saveRun();
  let h='<h2>'+t('mBreakfast')+'</h2>'+lines.map(l=>'<p>'+esc(l)+'</p>').join('')+'<p>'+fmt(t('mFood'),{n:r.food})+(tn?' '+fmt(t('mGuilt'),{n:tn}):'')+'</p>';
  r.room.forEach(m=>{h+='<div class="rep"><span>'+esc(tx(m.name))+'</span><span class="bar"><i style="width:'+m.trust+'%"></i></span></div>'});
  h+='<p>'+t('rFood')+' '+r.food+' · '+t('rPower')+' '+Math.ceil(r.power)+' · '+t('rMind')+' '+Math.ceil(r.sanity)+' · '+t('rBatt')+' '+Math.ceil(r.batt)+' · '+t('rIntel')+' '+r.intel+'</p>';
  modal(h,[[t('nextNight'),()=>{closeModal();startNight()}],[t('toTitle'),()=>{closeModal();buildTitle()}]])}
function ending(id){if(G.phase==='ending')return;const r=G.run,E=ENDS[id];G.phase='ending';G.ui='cut';G.hunt=null;if(G.hide){G.hide=null;postMat.uniforms.hide.value=0}exitLock();closeDoorUI();closeCam();G.ui='cut';show('modal',0);show('tut',0);stopLoops();black(true,true);show('hud',0);Platform.gameplayStop();
  if(E.end){META.ends[id]=1;ach('end_'+id);if(Object.keys(ENDS).filter(k=>ENDS[k].end).every(k=>META.ends[k]))ach('collector')}
  if(E.win){META.endless=true;ach('survivor');if(r.diff===2)ach('hardClear');ls('dotd_save',null)}
  if(r.endless)ls('dotd_save',null);
  saveMeta();const canRetry=!E.win&&!r.endless&&!!ls('dotd_save');
  setTimeout(()=>{let h='<div class="k">'+(E.end?t('endingK'):t('gameOver'))+'</div><h2>'+esc(tx(E.t))+'</h2>';tx(E.b).split('\n').forEach(p=>{h+='<p>'+esc(p)+'</p>'});
    h+='<p style="color:#7c756d;font-size:12px;margin-top:16px">'+fmt(t('stats'),{d:r.endless?r.day-7:r.day,s:r.saved,t:r.turned,m:r.mimRef})+(E.win?'<br>'+t('endlessUnlocked'):'')+'</p><div class="row" id="erow"></div>';
    $('endSheet').innerHTML=h;const row=$('erow');const add=(l,f)=>{const b=document.createElement('button');b.textContent=l;b.onclick=()=>{SND.ui();f()};row.appendChild(b)};
    if(canRetry)add(t('retry'),()=>{show('ending',0);contGame()});add(t('toTitle'),()=>{show('ending',0);buildTitle()});show('ending',1)},1900)}

/* ---------------- input ---------------- */
function bindInput(){const c=$('c');
  window.addEventListener('keydown',e=>{if(e.repeat&&e.code!=='Space')return;K[e.code]=true;if(G.phase!=='night')return;
    if(e.code==='Escape'){if($('mark')&&!$('mark').classList.contains('hide')){show('mark',0);return}if(G.ui==='door')closeDoorUI();else if(G.ui==='cam')closeCam();else if(G.paused)resume();else if(G.ui==='modal'&&!G.paused)closeModal();else if(!G.ui)pause();return}
    if(G.paused)return;if(e.code==='Space')e.preventDefault();
    if(e.code==='KeyE'||e.code==='Enter'){if(!G.ui)interactDown()}if(e.code==='KeyF')toggleFlash();if(e.code==='KeyP')pause();if(e.code==='KeyC'&&!G.ui)G.crouch=!G.crouch;
    if(e.code==='KeyN'){if(!G.ui)openNotebook();else if(G.ui==='modal')closeModal()}});
  window.addEventListener('keyup',e=>{K[e.code]=false;if(e.code==='KeyE')interactUp()});
  let drag=false;
  c.addEventListener('mousedown',()=>{auInit();if(G.phase!=='night'||G.paused)return;if(document.pointerLockElement===c){interactDown();return}drag=true;if(!G.ui)lockPtr()});
  window.addEventListener('mouseup',()=>{drag=false;if(G.hold)interactUp()});
  window.addEventListener('mousemove',e=>{if(G.phase!=='night'||G.paused)return;if(document.pointerLockElement===c||drag)look(e.movementX||0,e.movementY||0)});
  document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&G.phase==='night'&&!G.ui&&!G.paused&&G.lockedOnce)pause();G.lockedOnce=!!document.pointerLockElement});
  const tch={};let joyId=null;const joy=$('joy'),knob=joy.firstElementChild;
  c.addEventListener('touchstart',e=>{e.preventDefault();auInit();for(const tt of e.changedTouches){const jz=tt.clientX<window.innerWidth*.42&&tt.clientY>window.innerHeight*.4&&joyId===null&&G.mode===0&&!G.ui&&!G.hide;
    tch[tt.identifier]={x:tt.clientX,y:tt.clientY,sx:tt.clientX,sy:tt.clientY,joy:jz};if(jz)joyId=tt.identifier}},{passive:false});
  c.addEventListener('touchmove',e=>{e.preventDefault();for(const tt of e.changedTouches){const s=tch[tt.identifier];if(!s)continue;
    if(s.joy){const dx=clamp((tt.clientX-s.sx)/48,-1,1),dy=clamp((tt.clientY-s.sy)/48,-1,1);J.x=dx;J.y=dy;knob.style.transform='translate('+dx*30+'px,'+dy*30+'px)'}
    else look((tt.clientX-s.x)*1.6,(tt.clientY-s.y)*1.6);s.x=tt.clientX;s.y=tt.clientY}},{passive:false});
  const tend=e=>{for(const tt of e.changedTouches){const s=tch[tt.identifier];if(s&&s.joy){joyId=null;J.x=J.y=0;knob.style.transform=''}delete tch[tt.identifier]}};
  c.addEventListener('touchend',tend);c.addEventListener('touchcancel',tend);
  const hb=(el,down,up)=>{el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();down()});el.addEventListener('pointerup',e=>{e.preventDefault();if(up)up()});el.addEventListener('pointerleave',()=>{if(up)up()});el.addEventListener('pointercancel',()=>{if(up)up()})};
  hb($('prompt'),()=>{if(!G.paused)interactDown()},interactUp);hb($('bUse'),()=>{if(!G.paused&&!G.ui)interactDown()},interactUp);
  hb($('bBreath'),()=>{G.breathBtn=true},()=>{G.breathBtn=false});
  $('bLight').addEventListener('click',toggleFlash);$('bPause').addEventListener('click',pause);$('bRun').addEventListener('click',()=>{G.runT=!G.runT;if(G.runT)G.crouch=false});$('bCrouch').addEventListener('click',()=>{G.crouch=!G.crouch;if(G.crouch)G.runT=false});
  $('bNote').addEventListener('click',()=>{if(!G.ui&&G.phase==='night'&&!G.paused)openNotebook()});
  $('dacts').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled)doorAct(b.dataset.a)});
  $('dlog').addEventListener('click',()=>{if(SAY.cur){SAY.cur.el=SAY.cur.dur}});$('camBack').addEventListener('click',closeCam);
  $('tutS').addEventListener('click',()=>{G.tut=null;META.tut=false;saveMeta();tutShow()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G.phase==='night')pause();if(AU.ctx)AU.ctx.suspend()}else if(AU.ctx)AU.ctx.resume()});
  document.addEventListener('contextmenu',e=>e.preventDefault())}
function toggleFlash(){if(G.phase!=='night'||G.paused||G.hide)return;const r=G.run;if(!G.flash&&r.batt<=0){toast(t('noBatt'));return}G.flash=!G.flash;SND.sw();if(G.flash)tutEv('flash')}

/* ---------------- loop ---------------- */
let lastTs=0;
function autoQ(dt){if(META.q!=='auto')return;const f=G.fps;f.acc+=dt;f.n++;if(f.acc<2)return;const avg=f.acc/f.n;f.acc=0;f.n=0;
  if(avg>.026&&W.dyn>.55){W.dyn=Math.max(.55,W.dyn-.12);resize()}else if(avg<.015&&W.dyn<1){W.dyn=Math.min(1,W.dyn+.08);resize()}}
function frame(ts){requestAnimationFrame(frame);const dt=Math.max(0,Math.min(.05,(ts-lastTs)/1000||0));lastTs=Math.max(lastTs,ts);
  if(G.phase==='title'){G.time+=dt;cam.position.set(Math.sin(G.time*.2)*.06,1.48,-1.35);cam.rotation.set(-.03+Math.sin(G.time*.33)*.008,Math.sin(G.time*.15)*.03,0);
    setLights(0);RL[0].l.intensity=.42*(Math.sin(G.time*23)>.97?.3:1);FIX[0].emissiveIntensity=.6;amb.intensity=.2;hemi.intensity=.12;flash.intensity=0;bolt.intensity=0;W.corL.intensity=1;
    W.rainT.offset.y+=dt*2.8;G.titleK-=dt;if(G.titleK<0){G.titleK=rnd(7,17);SND.knock(0,1.3,-4.05,3,.38,.9)}setGap(Math.sin(G.time*.2)>.6?[.05]:[],true);
    if(AU.ctx){auSet(AU.rain,.06);auSet(AU.rumble,.2);auSet(AU.drone,.06);auListen(0,1.5,-1.35,0,-1)}
    postMat.uniforms.warp.value=0;postMat.uniforms.grain.value=.11;postMat.uniforms.cen.value.set(.5,.5);postMat.uniforms.hall.value=0;renderFrame(0,G.time);autoQ(dt);return}
  if(G.phase==='night'&&!G.paused){G.time+=dt;for(let i=G.timers.length-1;i>=0;i--){const tm=G.timers[i];if(G.time>=tm.t){G.timers.splice(i,1);tm.fn();if(G.phase!=='night')break}}
    if(G.phase==='night')updNight(dt)}
  else if((G.phase==='ending'||G.phase==='morning')&&G.timers.length){G.time+=dt;for(let i=G.timers.length-1;i>=0;i--){const tm=G.timers[i];if(G.time>=tm.t){G.timers.splice(i,1);tm.fn()}}}
  if(G.phase==='night'||G.paused){renderFrame(G.mode,G.time);autoQ(dt)}}
function boot(){LI=META.lang|0;try{initWorld()}catch(e){document.body.insertAdjacentHTML('beforeend','<div class="screen" style="z-index:99;background:#000"><div class="sheet"><h2>WebGL</h2><p>'+esc(t('noGL'))+'</p><p style="font-size:11px;color:#666">'+esc(e&&e.message||e)+'</p></div></div>');return}
  bindInput();document.addEventListener('pointerdown',auInit,{once:false});buildTitle();Platform.ready();requestAnimationFrame(frame)}
window.__G=G;
if(typeof THREE==='undefined'){document.body.insertAdjacentHTML('beforeend','<div class="screen" style="z-index:99;background:#000"><div class="sheet"><h2>ERROR</h2><p>three.js could not be loaded. Check your connection and reload.</p></div></div>')}else boot();
