/* ================= NAVIGATION + INTRUDER AI ================= */
const NAV={N:{},E:[]};
(function(){
  const nodes=[['HD',0,-3.1],['H',0,-2.3],['K0',1.55,-2.0],['K1',1.75,-1.58],['K2',3.0,-1.58],['K3',3.5,-1.6],
    ['B0',-1.6,-2.15],['B1',-2.5,-2.05],['B2',-3.4,-2.25],['BT',-3.42,-2.9],
    ['L0',0,-.55],['L1',-.75,1.2],['L2',-1.0,3.3],['L3',-3.55,3.0],['L6',-3.7,1.6],['L7',-3.7,.15],['L4',-3.3,-.35],['L5',.4,1.03],
    ['R0',1.65,1.03],['R3',2.4,1.3],['R1',2.6,.1],['RW',3.4,-.2],['R2',2.6,2.2],['RB',2.72,2.35]];
  const edges=[['HD','H'],['H','K0'],['K0','K1'],['K1','K2'],['K2','K3'],['H','B0','bath'],['B0','B1'],['B1','B2'],['B2','BT'],['B1','BT'],['H','L0'],['L0','L1'],['L0','L4'],['L1','L2'],['L2','L3'],['L3','L6'],['L6','L7'],['L7','L4'],['L1','L5'],['L0','L5'],['L5','R0','bed'],['R0','R3'],['R3','R1'],['R1','RW'],['R3','R2'],['R2','RB']];
  nodes.forEach(n=>{NAV.N[n[0]]={id:n[0],x:n[1],z:n[2],adj:[]}});
  edges.forEach(e=>{NAV.E.push(e);NAV.N[e[0]].adj.push({to:e[1],door:e[2]});NAV.N[e[1]].adj.push({to:e[0],door:e[2]})})})();
const HIDE_NODE={wardrobe:'RW',tub:'BT',under:'RB'};
function navNearest(x,z){let best=null,bd=1e9;for(const k in NAV.N){const n=NAV.N[k],d=Math.hypot(n.x-x,n.z-z);if(d<bd&&losClear(x,z,n.x,n.z,0,true)){bd=d;best=n}}
  if(!best)for(const k in NAV.N){const n=NAV.N[k],d=Math.hypot(n.x-x,n.z-z);if(d<bd){bd=d;best=n}}return best}
function navPath(a,b){const dist={},prev={},Q=new Set(Object.keys(NAV.N));for(const k of Q)dist[k]=1e9;dist[a.id]=0;
  while(Q.size){let u=null;for(const k of Q)if(u===null||dist[k]<dist[u])u=k;Q.delete(u);if(u===b.id||dist[u]>=1e9)break;const nu=NAV.N[u];
    for(const e of nu.adj){if(!Q.has(e.to))continue;const nv=NAV.N[e.to],D=e.door&&W.doors[e.door],w=Math.hypot(nv.x-nu.x,nv.z-nu.z)+(D&&D.open<.5?(D.locked?6:1.5):0);if(dist[u]+w<dist[e.to]){dist[e.to]=dist[u]+w;prev[e.to]={n:u,door:e.door}}}}
  const path=[];let c=b.id,g=0;while(c&&c!==a.id&&g++<60){path.unshift({id:c,door:prev[c]&&prev[c].door});c=prev[c]&&prev[c].n}return path}
function collideE(e,R){for(let k=0;k<2;k++)for(const b of COL){if(!b.on)continue;const cx=clamp(e.x,b.x1,b.x2),cz=clamp(e.z,b.z1,b.z2),dx=e.x-cx,dz=e.z-cz,d2=dx*dx+dz*dz;
  if(d2<R*R){if(d2>1e-8){const d=Math.sqrt(d2);e.x=cx+dx/d*R;e.z=cz+dz/d*R}else{const l=e.x-b.x1,rr=b.x2-e.x,u=e.z-b.z1,dn=b.z2-e.z,m=Math.min(l,rr,u,dn);if(m===l)e.x=b.x1-R;else if(m===rr)e.x=b.x2+R;else if(m===u)e.z=b.z1-R;else e.z=b.z2+R}}}}
/* ---- the hunt ---- */
function huntStart(o,x,z,cause){const n=G.n,r=G.run;if(G.hunt)return;
  closeDoorUI();closeCam();show('modal',0);show('rmui',0);G.ui=null;G.mode=0;G.paused=false;stopRing();ttsStop();
  const humans=r.room.filter(m=>!m.mimic&&m.trust>=50).length,ff=r.room.some(m=>!m.mimic&&m.role==='firefighter'&&m.trust>=40);
  let dur=[55,70,85][r.diff];if(humans>=2)dur-=20;if(ff)dur-=15;dur=Math.max(35,dur);
  G.hunt={o,x,z,yaw:Math.atan2(G.P.x-x,G.P.z-z),state:'emerge',t:0,dur,path:[],last:{x:G.P.x,z:G.P.z},lastT:0,seenT:-99,stepT:.4,clickT:1.5,repT:0,cause,knows:null,inspT:0,spot:null,doorT:0,fight:humans>=2||ff,saw:0};
  o.hidden=false;o.inside=true;o.walk=0;o.look=null;if(W.vis.indexOf(o)<0&&W.rms.indexOf(o)<0)W.vis.push(o);
  o.g.position.set(x,0,z);o.g.rotation.y=G.hunt.yaw;if(o.pose==='sit')o.setPose('stand');
  W.rms.forEach(m=>{if(m!==o)m.hidden=true});
  n.blackout=n.t+9999;n.tv=false;n.tap=false;SND.power();SND.sting();
  if(AU.ctx){G.hunt.snd=auPos(x,1.3,z,{occ:0});SND.growl(G.hunt.snd,1.2)}
  postMat.uniforms.flashA.value=.12;setTimeout(()=>{postMat.uniforms.flashA.value=0},400);
  toast(t('huntStart'),6);if(!META.hintHide){META.hintHide=1;saveMeta();after(3,()=>toast(t('hintHide'),10))}
  if(G.hide){show('breath',1);show('bBreath',IS_TOUCH)}dirHunt()}
function huntSees(H){if(G.hide)return false;const P=G.P,dx=P.x-H.x,dz=P.z-H.z,d=Math.hypot(dx,dz);
  let range=(G.flash?8.5:lightsOn()?6.5:3.4)*(G.crouch?.6:1);if(d<1.2)range=9;const fwd=(dx*Math.sin(H.yaw)+dz*Math.cos(H.yaw))/(d||1);
  return d<range&&(fwd>-.25||d<1.5)&&losClear(H.x,H.z,P.x,P.z,0,true)}
function huntGo(H,tx,tz,sp,dt){const dx=tx-H.x,dz=tz-H.z,d=Math.hypot(dx,dz);if(d<.05)return true;const s=Math.min(d,sp*dt);H.x+=dx/d*s;H.z+=dz/d*s;collideE(H,.24);
  const ty=Math.atan2(dx,dz);let dy=ty-H.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));H.yaw+=dy*Math.min(1,dt*8);H.moved=true;return d<.18}
function huntPathTo(H,x,z){H.path=navPath(navNearest(H.x,H.z),navNearest(x,z));H.goal={x,z}}
function huntFollow(H,sp,dt){if(!H.path.length)return true;const nx=H.path[0],N=NAV.N[nx.id],D=nx.door&&W.doors[nx.door];
  if(D&&D.open<.55&&!D.broken){H.state2='door';H.doorT+=dt;if(D.locked){if(H.doorT%0.8<dt){SND.bang(D.ix,1.2,D.iz,1);if(Math.random()<.4)toast(t('huntDoor'),2)}
      if(H.doorT>[11,8.5,7][G.run.diff]){D.broken=true;D.locked=false;D.tgt=1;D.open=1;SND.bang(D.ix,1.2,D.iz,1.6);SND.creak(D.ix,D.iz);toast(t('huntBreak'),3);H.doorT=0}}
    else{if(H.doorT>.9){D.tgt=1;SND.idoor(D.ix,D.iz,false);H.doorT=0}}H.moved=false;return false}
  H.doorT=0;H.state2=null;if(huntGo(H,N.x,N.z,sp,dt))H.path.shift();return !H.path.length}
function huntUpd(dt){const H=G.hunt,o=H.o,P=G.P,r=G.run;H.t+=dt;H.moved=false;
  if(H.state==='caught'){o.upd(dt,1);return}
  const sp=({chase:[2.0,2.3,2.5][r.diff],search:1.25,inspect:1.3,leave:1.5}[H.state]||0)*(H.state==='chase'?Math.min(1,.55+(H.t-3.2)*.15):1);
  if(H.state!=='leave'&&H.state!=='emerge'&&H.t>H.dur){H.state='leave';huntPathTo(H,0,-3.6);if(H.fight){const hm=r.room.find(m=>!m.mimic&&m.trust>=40);if(hm)toast(fmt(t('huntFight'),{name:tx(hm.name)}),5)}}
  const sees=huntSees(H);
  if(sees){H.last={x:P.x,z:P.z};H.lastT=H.t;H.seenT=H.t;if(H.state==='search'||H.state==='inspect'){H.state='chase';if(H.snd)SND.growl(H.snd,1);H.path=[]}}
  else if(!G.hide&&G.noise>0){const d=Math.hypot(P.x-H.x,P.z-H.z);if(d<G.noise){H.last={x:P.x,z:P.z};H.lastT=H.t;if(H.state==='search'){H.state='chase';H.path=[]}}}
  if(H.state==='emerge'){H.yaw=Math.atan2(P.x-H.x,P.z-H.z);if(H.t>3.2)H.state='chase'}
  else if(H.state==='chase'){
    if(sees&&losClear(H.x,H.z,P.x,P.z,.22,false)){H.path=[];huntGo(H,P.x,P.z,sp,dt)}
    else{H.repT-=dt;if(H.repT<0||!H.path.length){H.repT=.6;huntPathTo(H,H.last.x,H.last.z)}const done=huntFollow(H,sp,dt);
      if(done){huntGo(H,H.last.x,H.last.z,sp,dt);if(Math.hypot(H.last.x-H.x,H.last.z-H.z)<.3&&H.t-H.lastT>1.5){H.state='search';H.path=[]}}}}
  else if(H.state==='search'){
    if(H.knows){H.state='inspect';H.spot=H.knows;const N=NAV.N[HIDE_NODE[H.spot]];huntPathTo(H,N.x,N.z);H.inspT=0}
    else if(!H.path.length){let tgt=null;const near=Object.keys(HIDE_NODE).map(k=>({k,N:NAV.N[HIDE_NODE[k]]})).filter(h=>Math.hypot(h.N.x-H.x,h.N.z-H.z)<4.2&&h.k!==H.lastSpot&&!(H.spotT&&H.t-(H.spotT[h.k]||-99)<20));
      if(near.length&&Math.random()<.45){const h=near[Math.random()*near.length|0];H.state='inspect';H.spot=h.k;H.lastSpot=h.k;H.spotT=H.spotT||{};H.spotT[h.k]=H.t;huntPathTo(H,h.N.x,h.N.z);H.inspT=0}
      else{const ks=Object.keys(NAV.N);tgt=NAV.N[ks[Math.random()*ks.length|0]];if(H.t-H.lastT<12&&Math.random()<.6){const ln=navNearest(H.last.x,H.last.z),adj=ln.adj;tgt=NAV.N[adj[Math.random()*adj.length|0].to]}huntPathTo(H,tgt.x,tgt.z)}}
    else huntFollow(H,sp,dt)}
  else if(H.state==='inspect'){if(huntFollow(H,sp,dt)){H.inspT+=dt;const hs=W.HIDES[H.spot];H.yaw+=(Math.atan2(hs.cx-H.x,hs.cz-H.z)-H.yaw)*Math.min(1,dt*4);
      if(H.knows===H.spot&&G.hide&&G.hide.spot===H.spot&&H.inspT>1.4){huntCaught();return}
      if(H.inspT>[4,5,6][r.diff]){H.state='search';H.knows=null;H.path=[]}}}
  else if(H.state==='leave'){if(huntFollow(H,sp,dt)){huntGo(H,0,-3.75,sp,dt);if(Math.hypot(H.x,H.z+3.75)<.25){huntEnd();return}}}
  o.walk=H.moved?sp/1.3:0;o.g.position.set(H.x,0,H.z);o.g.rotation.y=H.yaw;o.upd(dt,1);
  if(H.snd){auMove(H.snd,H.x,1.3,H.z);H.stepT-=dt*(H.moved?sp:0);if(H.stepT<0){H.stepT=.75;SND.mstep(H.snd)}H.clickT-=dt;if(H.clickT<0){H.clickT=rnd(1.6,3.5);SND.click(H.snd);auReocc(H.snd,H.x,H.z)}}
  if(!G.hide&&H.state!=='emerge'&&H.state!=='leave'&&Math.hypot(P.x-H.x,P.z-H.z)<.72)huntCaught();
  // hide pressure
  if(G.hide){const hs=W.HIDES[G.hide.spot],d=Math.hypot(hs.ax-H.x,hs.az-H.z),hold=G.hide.hold&&G.hide.gasp<=0;
    if(d<1.45){if(!hold)G.hide.near+=dt}else G.hide.near=Math.max(0,G.hide.near-dt*1.5);
    if(G.hide.near>.9){huntCaught();return}
    if(d<1.2&&hold){G.hide.close+=dt;if(G.hide.close>2.5)ach('breath')}
    if(G.hide.gasped){G.hide.gasped=false;if(d<2.6){huntCaught();return}}}}
function huntCaught(){const H=G.hunt;if(!H||H.state==='caught')return;H.state='caught';const o=H.o,P=G.P;
  if(G.hide){G.hide=null;postMat.uniforms.hide.value=0}
  const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);o.g.position.set(P.x+fx*.62,1.6-1.9*o.g.scale.y,P.z+fz*.62);o.g.rotation.y=Math.atan2(-fx,-fz);o.walk=0;
  G.ui='cut';SND.sting();if(H.snd)SND.growl(H.snd,1.6);postMat.uniforms.flashA.value=.28;
  after(1.2,()=>{black(true,true);after(1.3,()=>{postMat.uniforms.flashA.value=0;ending(H.cause==='betray'?'betrayed':'impostor')})})}
function huntEnd(){const H=G.hunt,n=G.n,r=G.run,o=H.o;G.hunt=null;
  const i=W.vis.indexOf(o);if(i>=0){W.vis.splice(i,1);o.dispose()}const j=W.rms.indexOf(o);if(j>=0){W.rms.splice(j,1);o.dispose()}
  if(o.rmId){const k=r.room.findIndex(m=>m.id===o.rmId);if(k>=0)r.room.splice(k,1);rmSyncInter()}
  W.rms.forEach(m=>{m.hidden=false});n.blackout=n.t+1.5;n.doorTarget=0;SND.bang(0,1.2,-4.05,1.3);sanity(-8);r.room.forEach(m=>{if(!m.mimic)m.trust=clamp(m.trust-6,0,100)});
  toast(t('huntEnd'),6);ach('hider');dirRelief(75)}
