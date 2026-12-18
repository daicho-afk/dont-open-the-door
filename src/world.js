/* ================= WORLD v2 (three.js r128, procedural assets) ================= */
let renderer,scene,cam,peepCam,cctvCam,rt,postScene,postCam,postMat,flash,amb,hemi,bolt;
const COL=[],INTER=[],RL=[],FIX=[],W={vis:[],rms:[],dyn:1},M={};
const TH=.12,HH=2.5,PI=Math.PI;
function cv(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c}
function ctex(w,h,fn,raw){const c=w.getContext?w:cv(w,h,fn),t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(!raw)t.encoding=THREE.sRGBEncoding;t.anisotropy=4;t.src=c;return t}
/* normal map from luminance (dark = recessed) */
function nrm(c,s){const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data,o=document.createElement('canvas');o.width=w;o.height=h;const og=o.getContext('2d'),im=og.createImageData(w,h),od=im.data;
  const L=(x,y)=>{x=(x+w)%w;y=(y+h)%h;const i=(y*w+x)*4;return (d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const nx=-(L(x+1,y)-L(x-1,y))*s,ny=(L(x,y+1)-L(x,y-1))*s,l=Math.sqrt(nx*nx+ny*ny+1),i=(y*w+x)*4;od[i]=(nx/l*.5+.5)*255;od[i+1]=(ny/l*.5+.5)*255;od[i+2]=(1/l*.5+.5)*255;od[i+3]=255}
  og.putImageData(im,0,0);const t=new THREE.CanvasTexture(o);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
function speck(g,w,h,n,a){for(let i=0;i<n;i++){g.fillStyle='rgba('+(Math.random()<.5?'0,0,0,':'255,255,255,')+(Math.random()*a)+')';g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2)}}
function rg(g,x,y,r,c0,c1){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,c0);gr.addColorStop(1,c1||'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
function sm(color,o){return new THREE.MeshStandardMaterial(Object.assign({color:color,roughness:.85,metalness:0},o||{}))}
function smN(color,tx,ns,o){return sm(color,Object.assign({map:tx,normalMap:tx.nm,normalScale:new THREE.Vector2(ns,ns)},o||{}))}
function tex(w,h,fn,ns){const c=cv(w,h,fn),t=ctex(c);t.nm=nrm(c,ns||2);return t}
function col(x1,z1,x2,z2,wall){const c={x1:Math.min(x1,x2),z1:Math.min(z1,z2),x2:Math.max(x1,x2),z2:Math.max(z1,z2),on:true,wall:!!wall};COL.push(c);return c}
function bx(w,h,d,m,x,y,z,o){o=o||{};const g=new THREE.BoxGeometry(w,h,d);
  if(o.uv){const s=o.uv,u=g.attributes.uv,dm=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const f=dm[i>>2];u.setXY(i,u.getX(i)*f[0]/s,u.getY(i)*f[1]/s)}}
  const me=new THREE.Mesh(g,m);me.position.set(x,y,z);me.castShadow=!!o.cs;me.receiveShadow=true;(o.p||scene).add(me);if(o.col)col(x-w/2,z-d/2,x+w/2,z+d/2,o.wall);return me}
function cy(rt_,rb,h,m,x,y,z,o){o=o||{};const me=new THREE.Mesh(new THREE.CylinderGeometry(rt_,rb,h,o.seg||14,1,!!o.open),m);me.position.set(x,y,z);me.castShadow=!!o.cs;me.receiveShadow=true;(o.p||scene).add(me);return me}
function sp(r,m,x,y,z,o){o=o||{};const me=new THREE.Mesh(new THREE.SphereGeometry(r,o.seg||14,o.seg2||10),m);me.position.set(x,y,z);me.castShadow=!!o.cs;(o.p||scene).add(me);return me}
function fl(x1,z1,x2,z2,m,y,s,down){const w=x2-x1,d=z2-z1,g=new THREE.PlaneGeometry(w,d),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*w/s,u.getY(i)*d/s);
  const me=new THREE.Mesh(g,m);me.rotation.x=down?PI/2:-PI/2;me.position.set((x1+x2)/2,y,(z1+z2)/2);me.receiveShadow=true;scene.add(me);return me}
function wx(z,x1,x2,y1,y2,m){return bx(x2-x1,y2-y1,TH,m||M.wall,(x1+x2)/2,(y1+y2)/2,z,{uv:1.3,col:y1<1.5,wall:1,cs:true})}
function wz(x,z1,z2,y1,y2,m){return bx(TH,y2-y1,z2-z1,m||M.wall,x,(y1+y2)/2,(z1+z2)/2,{uv:1.3,col:y1<1.5,wall:1,cs:true})}
function inter(id,x,y,z,r,on){const it={id,x,y,z,r:r||1.7,on};INTER.push(it);return it}
/* segment vs (inflated) box, used for line of sight, navigation and sound occlusion */
function segBox(x1,z1,x2,z2,b,R){const bx1=b.x1-R,bx2=b.x2+R,bz1=b.z1-R,bz2=b.z2+R,dx=x2-x1,dz=z2-z1;let t0=0,t1=1;
  const ax=[[-dx,x1-bx1],[dx,bx2-x1],[-dz,z1-bz1],[dz,bz2-z1]];for(const a of ax){const p=a[0],q=a[1];if(Math.abs(p)<1e-9){if(q<0)return false}else{const r=q/p;if(p<0){if(r>t1)return false;if(r>t0)t0=r}else{if(r<t0)return false;if(r<t1)t1=r}}}return t0<=t1}
function losClear(x1,z1,x2,z2,R,wallsOnly){for(const b of COL){if(!b.on||(wallsOnly&&!b.wall))continue;if(segBox(x1,z1,x2,z2,b,R||0))return false}return true}
function wallsBetween(x1,z1,x2,z2){let n=0;for(const b of COL){if(b.on&&b.wall&&segBox(x1,z1,x2,z2,b,0)){n++;if(n>2)break}}return n}

function makeMats(){
  const wall=tex(512,512,(g,w,h)=>{g.fillStyle='#a8a189';g.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=32){g.fillStyle='rgba(80,72,50,.09)';g.fillRect(x,0,14,h);g.fillStyle='rgba(255,250,225,.05)';g.fillRect(x+15,0,2,h)}
    g.strokeStyle='rgba(66,58,40,.2)';g.lineWidth=2.5;for(let yy=0;yy<h;yy+=128)for(let xx=-64;xx<w+64;xx+=128){const ox=xx+((yy/128)%2)*64+32,oy=yy+64;
      g.beginPath();g.moveTo(ox,oy-44);g.bezierCurveTo(ox+34,oy-20,ox+34,oy+20,ox,oy+44);g.bezierCurveTo(ox-34,oy+20,ox-34,oy-20,ox,oy-44);g.stroke();g.beginPath();g.ellipse(ox,oy,9,18,0,0,7);g.stroke();
      g.beginPath();g.moveTo(ox-22,oy);g.quadraticCurveTo(ox,oy-8,ox+22,oy);g.stroke()}
    for(let i=0;i<9;i++)rg(g,Math.random()*w,Math.random()*h,30+Math.random()*80,'rgba(70,52,22,.18)');
    for(let i=0;i<14;i++){const x=Math.random()*w,l=40+Math.random()*200,gr=g.createLinearGradient(0,0,0,l);gr.addColorStop(0,'rgba(60,44,20,.22)');gr.addColorStop(1,'rgba(60,44,20,0)');g.fillStyle=gr;g.fillRect(x,0,2+Math.random()*3,l)}
    speck(g,w,h,4000,.07)},1.6);
  const wood=tex(512,512,(g,w,h)=>{for(let r=0;r<8;r++){const off=(r*137)%256;for(let x=-off;x<w;x+=256){const v=Math.random()*26|0;g.fillStyle='rgb('+(80+v)+','+(54+v*.7|0)+','+(33+v*.4|0)+')';g.fillRect(x,r*64,256,64);
      g.strokeStyle='rgba(30,18,8,.32)';g.lineWidth=1;for(let k=0;k<11;k++){const y=r*64+3+Math.random()*58;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+80,y+Math.random()*6-3,x+170,y+Math.random()*6-3,x+256,y);g.stroke()}
      if(Math.random()<.5){rg(g,x+40+Math.random()*170,r*64+32,8,'rgba(30,16,6,.6)')}
      g.fillStyle='rgba(0,0,0,.6)';g.fillRect(x,r*64,2,64)}g.fillStyle='rgba(0,0,0,.6)';g.fillRect(0,r*64,w,2)}
    for(let i=0;i<6;i++)rg(g,Math.random()*w,Math.random()*h,60,'rgba(255,240,220,.05)');speck(g,w,h,1600,.05)},2.2);
  const tile=tex(256,256,(g,w,h)=>{g.fillStyle='#8f989a';g.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=Math.random()*12|0;g.fillStyle='rgb('+(138+v)+','+(146+v)+','+(148+v)+')';g.fillRect(i*64+3,j*64+3,58,58)}
    g.fillStyle='#4e5556';for(let i=0;i<=4;i++){g.fillRect(0,i*64-2,w,4);g.fillRect(i*64-2,0,4,h)}speck(g,w,h,900,.08)},3);
  const wtile=tex(256,256,(g,w,h)=>{g.fillStyle='#bcc2bf';g.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const v=Math.random()*10|0;g.fillStyle='rgb('+(182+v)+','+(190+v)+','+(186+v)+')';g.fillRect(i*32+2,j*32+2,28,28)}
    g.fillStyle='#69716e';for(let i=0;i<=8;i++){g.fillRect(0,i*32-1,w,2);g.fillRect(i*32-1,0,2,h)}for(let i=0;i<8;i++){const gr=g.createLinearGradient(0,0,0,90);gr.addColorStop(0,'rgba(60,70,40,.18)');gr.addColorStop(1,'rgba(60,70,40,0)');g.fillStyle=gr;g.fillRect(Math.random()*w,Math.random()*h,3,90)}speck(g,w,h,600,.05)},2.5);
  const vinyl=tex(256,256,(g,w,h)=>{g.fillStyle='#827b6c';g.fillRect(0,0,w,h);g.fillStyle='#766f61';for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)g.fillRect(i*64,j*64,64,64);g.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<=4;i++){g.fillRect(0,i*64,w,1);g.fillRect(i*64,0,1,h)}speck(g,w,h,1400,.07)},1.2);
  const conc=tex(256,256,(g,w,h)=>{g.fillStyle='#6d6d6a';g.fillRect(0,0,w,h);for(let i=0;i<30;i++)rg(g,Math.random()*w,Math.random()*h,10+Math.random()*30,'rgba(0,0,0,.08)');speck(g,w,h,5000,.12);g.strokeStyle='rgba(0,0,0,.35)';g.beginPath();g.moveTo(40,0);g.lineTo(100,140);g.lineTo(80,256);g.stroke()},3);
  const ceil=tex(256,256,(g,w,h)=>{g.fillStyle='#8f8b81';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){g.fillStyle='rgba('+(Math.random()<.5?'0,0,0':'255,255,255')+','+Math.random()*.12+')';g.beginPath();g.arc(Math.random()*w,Math.random()*h,.6+Math.random()*1.4,0,7);g.fill()}
    for(let i=0;i<3;i++){const x=Math.random()*w,y=Math.random()*h;rg(g,x,y,30+Math.random()*40,'rgba(90,64,28,.22)');g.strokeStyle='rgba(90,64,28,.25)';g.beginPath();g.arc(x,y,24+Math.random()*30,0,7);g.stroke()}},2.5);
  const fab=tex(128,128,(g,w,h)=>{g.fillStyle='#888';g.fillRect(0,0,w,h);for(let i=0;i<128;i+=2){g.fillStyle='rgba(0,0,0,.14)';g.fillRect(i,0,1,h);g.fillStyle='rgba(0,0,0,.10)';g.fillRect(0,i,w,1)}speck(g,w,h,700,.12)},3);
  const rug=tex(256,256,(g,w,h)=>{g.fillStyle='#4a1c1c';g.fillRect(0,0,w,h);g.strokeStyle='#7a5a3a';g.lineWidth=6;g.strokeRect(16,16,224,224);g.strokeStyle='#2a0e0e';g.lineWidth=4;g.strokeRect(36,36,184,184);
    g.fillStyle='#6a4a30';for(let i=0;i<7;i++)for(let j=0;j<7;j++){g.save();g.translate(56+i*24,56+j*24);g.rotate(PI/4);g.fillRect(-4,-4,8,8);g.restore()}for(let i=0;i<256;i+=2){g.fillStyle='rgba(0,0,0,.12)';g.fillRect(i,0,1,h)}speck(g,w,h,2000,.14)},2);
  const door=tex(256,512,(g,w,h)=>{g.fillStyle='#3d2a1c';g.fillRect(0,0,w,h);g.strokeStyle='rgba(15,8,4,.5)';for(let i=0;i<90;i++){const x=Math.random()*w;g.beginPath();g.moveTo(x,0);g.lineTo(x+Math.random()*8-4,h);g.stroke()}
    const pan=(x,y,pw,ph)=>{g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x,y,pw,ph);g.fillStyle='#3a2819';g.fillRect(x+6,y+6,pw-12,ph-12);g.strokeStyle='rgba(150,110,70,.25)';g.lineWidth=2;g.strokeRect(x+3,y+3,pw-6,ph-6)};
    pan(32,36,192,192);pan(32,264,192,212);speck(g,w,h,800,.06)},2.5);
  door.wrapS=door.wrapT=THREE.ClampToEdgeWrapping;door.nm.wrapS=door.nm.wrapT=THREE.ClampToEdgeWrapping;
  M.wall=smN(0xffffff,wall,.35,{roughness:.93});M.wood=smN(0xffffff,wood,.5,{roughness:.5});M.wood2=smN(0xb9a088,wood,.5,{roughness:.55});
  M.tile=smN(0xffffff,tile,.6,{roughness:.3});M.wtile=smN(0xffffff,wtile,.6,{roughness:.25});M.vinyl=smN(0xffffff,vinyl,.3,{roughness:.5});M.conc=smN(0xffffff,conc,.8,{roughness:1});
  M.ceil=smN(0xffffff,ceil,.6,{roughness:1});M.door=smN(0xffffff,door,.6,{roughness:.6});M.white=sm(0xc9c7bf,{roughness:.45});M.black=sm(0x0c0c0d,{roughness:.55});
  M.metal=sm(0x8a8a88,{roughness:.35,metalness:.85});M.brass=sm(0x9a7a3a,{roughness:.3,metalness:.9});M.dark=sm(0x1d1a18,{roughness:.8});
  M.fab=fab;M.sofa=smN(0x3f4a46,fab,.6,{roughness:1});M.bed=smN(0x6a6258,fab,.6,{roughness:1});M.blanket=smN(0x3a2c38,fab,.8,{roughness:1});M.curtain=smN(0x4a3d35,fab,.6,{roughness:1,side:THREE.DoubleSide});
  M.furn=smN(0x8a6a50,wood,.4,{roughness:.55});M.furn2=smN(0x5a4030,wood,.4,{roughness:.55});M.rug=smN(0xffffff,rug,.8,{roughness:1});M.frame=sm(0x24201c,{roughness:.6});
  const env=new THREE.CubeTexture([0,1,2,3,4,5].map(i=>cv(32,32,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#1a1c22');gr.addColorStop(1,'#050506');g.fillStyle=gr;g.fillRect(0,0,w,h);if(i===5||i===4){g.fillStyle='rgba(255,200,140,.5)';g.fillRect(10,8,10,8)}})));env.needsUpdate=true;W.env=env;
  M.glass=new THREE.MeshStandardMaterial({color:0x8fa0a8,roughness:.04,metalness:.9,envMap:env,envMapIntensity:1.6,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide});
  M.mirror=new THREE.MeshStandardMaterial({color:0x9aa4a6,roughness:.06,metalness:1,envMap:env,envMapIntensity:2.2});
  W.aoT=ctex(64,64,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<10;i++){g.fillStyle='rgba(0,0,0,'+(.06+i*.012)+')';const k=i*3;g.beginPath();if(g.roundRect)g.roundRect(k,k,w-2*k,h-2*k,16-i);else g.rect(k,k,w-2*k,h-2*k);g.fill()}},true);
  W.aoM=new THREE.MeshBasicMaterial({color:0x000000,alphaMap:W.aoT,transparent:true,opacity:.75,depthWrite:false});
}
function ao(x,z,w,d,ry){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),W.aoM);m.rotation.set(-PI/2,0,ry||0);m.position.set(x,.004,z);m.renderOrder=1;scene.add(m);return m}
function lamp(x,y,z,color,inten,dist,fixR){inten*=1.4;const l=new THREE.PointLight(color,inten,dist,1.5);l.position.set(x,y-.15,z);scene.add(l);RL.push({l,base:inten});
  const m=new THREE.MeshStandardMaterial({color:0x777770,emissive:color,emissiveIntensity:1});FIX.push(m);
  const sh=cy((fixR||.2)*.6,(fixR||.2),.12,m,x,HH-.08,z,{seg:20});cy((fixR||.2)+.02,(fixR||.2)+.02,.02,M.white,x,HH-.005,z);return l}
function chair(x,z,ry,c){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);bx(.42,.04,.42,M.furn,0,.45,0,{p:g,cs:1});bx(.42,.5,.04,M.furn,0,.72,-.19,{p:g,cs:1});bx(.36,.04,.02,M.furn2,0,.86,-.19,{p:g});
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(s=>bx(.04,.45,.04,M.furn2,s[0]*.18,.225,s[1]*.18,{p:g}));if(c)col(x-.23,z-.23,x+.23,z+.23);return g}
function curtain(x,z,w,h,y,m){const g=new THREE.PlaneGeometry(w,h,26,1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*38)*.035+Math.sin(p.getX(i)*11)*.02);g.computeVertexNormals();
  const me=new THREE.Mesh(g,m||M.curtain);me.position.set(x,y,z);me.castShadow=true;me.receiveShadow=true;scene.add(me);return me}
function silhouette(c){const fm=sm(c||0x121212,{roughness:1}),g=new THREE.Group();const ft=new THREE.Mesh(new THREE.CylinderGeometry(.2,.15,1.0,10),fm);ft.position.y=1.0;ft.scale.z=.6;g.add(ft);
  const fle=new THREE.Mesh(new THREE.CylinderGeometry(.13,.1,.6,8),fm);fle.position.y=.3;g.add(fle);const fh=new THREE.Mesh(new THREE.SphereGeometry(.11,10,8),fm);fh.position.y=1.68;fh.scale.y=1.2;g.add(fh);
  [-1,1].forEach(s=>{const a=new THREE.Mesh(new THREE.CylinderGeometry(.045,.035,.75,6),fm);a.position.set(s*.23,1.12,0);a.rotation.z=s*.08;g.add(a);const e=new THREE.Mesh(new THREE.SphereGeometry(.011,6,5),new THREE.MeshBasicMaterial({color:0xcfc8b8,fog:false}));e.position.set(s*.035,1.7,.1);g.add(e)});
  g.visible=false;scene.add(g);return g}
function idoor(x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);bx(.8,2.02,.04,M.door,.4,1.01,0,{p:g,cs:1});sp(.03,M.brass,.7,1,.05,{p:g});sp(.03,M.brass,.7,1,-.05,{p:g});return g}

function buildApartment(){
  // ---- floors / ceiling
  fl(-1.1,-3.05,1.1,-1.2,M.wood,0,1.6);fl(-1.1,-4,1.1,-3.05,M.tile,0,.6);bx(2.2,.035,.06,M.furn2,0,.017,-3.05);
  fl(-4.6,-1.2,1.1,4,M.wood,0,1.6);fl(1.1,-1.2,4.6,4,M.wood2,0,1.6);fl(1.1,-4,4.6,-1.2,M.vinyl,0,.8);fl(-4.6,-4,-1.1,-1.2,M.tile,0,.6);fl(-4.6,4,4.6,5.4,M.conc,-.02,1.5);
  fl(-4.6,-4,4.6,4,M.ceil,HH,2,true);
  // ---- walls
  wx(-4,-4.6,-.5,0,HH);wx(-4,.5,4.6,0,HH);wx(-4,-.5,.5,2.1,HH);
  wx(4,-4.6,-3.4,0,HH);wx(4,-.8,2,0,HH);wx(4,2,3.8,0,.9);wx(4,2,3.8,2.1,HH);wx(4,3.8,4.6,0,HH);wx(4,-3.4,-.8,2.1,HH);
  wz(-4.6,-4,4,0,HH);wz(4.6,-4,4,0,HH);
  wx(-1.2,-4.6,-.9,0,HH);wx(-1.2,-.9,.9,2.15,HH);wx(-1.2,.9,4.6,0,HH);
  wz(-1.1,-4,-2.6,0,HH);wz(-1.1,-2.6,-1.8,2.05,HH);wz(-1.1,-1.8,-1.2,0,HH);
  wz(1.1,-4,-2.8,0,HH);wz(1.1,-2.8,-1.7,2.1,HH);wz(1.1,-1.7,-1.2,0,HH);
  wz(1.1,-1.2,.5,0,HH);wz(1.1,.5,1.4,2.05,HH);wz(1.1,1.4,4,0,HH);
  // trims: baseboards, crown moulding, outlets
  [[-4.54,-1.2,-4.54,4],[1.04,-1.14,1.04,.5],[1.04,1.4,1.04,4],[4.54,-1.14,4.54,4]].forEach(b=>{bx(.02,.09,Math.abs(b[3]-b[1]),M.furn2,b[0],.045,(b[1]+b[3])/2);bx(.04,.05,Math.abs(b[3]-b[1]),M.white,b[0],HH-.025,(b[1]+b[3])/2)});
  bx(3.5,.09,.02,M.furn2,-2.85,.045,-1.13);bx(5.7,.05,.04,M.white,-1.75,HH-.025,3.93);bx(3.5,.05,.04,M.white,2.85,HH-.025,3.93);
  [[-4.53,.3,2.6,PI/2],[1.03,.3,2.0,-PI/2],[-1.03,.3,-1.6,PI/2],[3.0,1.05,-3.93,0],[4.53,.3,.6,-PI/2]].forEach(o=>{const m=bx(.07,.11,.012,M.white,o[0],o[1],o[2]);m.rotation.y=o[3]});
  // ---- front door
  const dp=new THREE.Group();dp.position.set(-.45,0,-4);scene.add(dp);W.door=dp;
  bx(.9,2.06,.05,M.door,.45,1.03,0,{p:dp,cs:1});
  W.knobIn=new THREE.Group();W.knobIn.position.set(.8,1.0,.03);dp.add(W.knobIn);cy(.026,.026,.07,M.brass,0,0,.035,{p:W.knobIn}).rotation.x=PI/2;bx(.13,.024,.022,M.brass,-.05,0,.075,{p:W.knobIn});
  const ko=cy(.028,.028,.07,M.brass,.8,1.0,-.06,{p:dp});ko.rotation.x=PI/2;sp(.036,M.brass,.8,1.0,-.1,{p:dp});
  bx(.07,.11,.02,M.brass,.8,1.22,.035,{p:dp});W.thumb=bx(.016,.055,.02,M.brass,.8,1.22,.055,{p:dp});
  cy(.014,.014,.062,M.brass,.45,1.5,0,{p:dp}).rotation.x=PI/2;cy(.008,.008,.064,M.black,.45,1.5,0,{p:dp}).rotation.x=PI/2;
  bx(.26,.04,.012,M.brass,.45,.75,.03,{p:dp});bx(.26,.04,.012,M.brass,.45,.75,-.03,{p:dp});
  // door chain
  bx(.12,.03,.03,M.metal,.74,1.62,.04,{p:dp});for(let i=0;i<6;i++)sp(.007,M.metal,.66-i*.03,1.62-Math.sin(i/5*PI)*.05,.05,{p:dp,seg:5,seg2:4});
  bx(.06,2.12,.16,M.furn2,-.48,1.06,-4);bx(.06,2.12,.16,M.furn2,.48,1.06,-4);bx(1.02,.06,.16,M.furn2,0,2.11,-4);
  W.doorCol=col(-.5,-4.06,.5,-3.94,true);inter('door',0,1.25,-3.94,1.7);
  // light under the door (broken by feet in the corridor)
  W.gapC=cv(64,4,g=>{g.fillStyle='#fff';g.fillRect(0,0,64,4)});W.gapT=new THREE.CanvasTexture(W.gapC);
  const gp=new THREE.Mesh(new THREE.PlaneGeometry(.86,.07),new THREE.MeshBasicMaterial({color:0xcfe6da,map:W.gapT,transparent:true,opacity:.55,depthWrite:false}));gp.rotation.x=-PI/2;gp.position.set(0,.006,-3.92);scene.add(gp);W.gapM=gp.material;
  // ---- hall
  const cab=new THREE.Group();cab.position.set(.9,0,-3.5);scene.add(cab);W.cab=cab;
  bx(.34,.95,.9,M.furn,0,.475,0,{p:cab,cs:1});bx(.36,.03,.92,M.furn2,0,.965,0,{p:cab});bx(.01,.8,.02,M.furn2,-.175,.47,0,{p:cab});[-.2,.2].forEach(z=>sp(.015,M.brass,-.18,.7,z,{p:cab,seg:6,seg2:5}));
  cy(.05,.04,.02,M.white,0,.99,-.25,{p:cab});bx(.12,.08,.06,sm(0x3a3028),0,1.02,.2,{p:cab});
  W.cabCol=col(.73,-3.95,1.07,-3.05);W.cabAO=ao(.9,-3.5,.5,1.05);
  W.cabIt=inter('cabinet',.9,.9,-3.5,1.6);
  // wall phone
  bx(.02,.24,.12,M.white,1.04,1.32,-3.2);const ph=new THREE.Group();ph.position.set(1.02,1.32,-3.2);scene.add(ph);bx(.045,.2,.05,M.black,-.01,0,0,{p:ph});bx(.04,.07,.06,M.black,-.012,.1,0,{p:ph});bx(.04,.07,.06,M.black,-.012,-.1,0,{p:ph});W.phone=ph;inter('phone',1.0,1.3,-3.2,1.6);
  for(let i=0;i<6;i++){const c=cy(.006,.006,.08,M.black,1.0,1.12-i*.03,-3.2+Math.sin(i)*.01);c.rotation.z=PI/2}
  // CCTV monitor
  bx(.03,.3,.4,M.white,-1.025,1.45,-3.35);
  W.monTex=ctex(64,48,(g,w,h)=>{g.fillStyle='#0c1410';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=2){g.fillStyle='rgba(120,160,130,.12)';g.fillRect(0,y,w,1)}g.fillStyle='#5d7a66';g.fillRect(22,12,20,30);g.fillStyle='#0c1410';g.fillRect(25,15,14,24)});
  W.monMat=new THREE.MeshStandardMaterial({color:0x111111,emissive:0xffffff,emissiveMap:W.monTex,emissiveIntensity:.7});
  const mon=new THREE.Mesh(new THREE.PlaneGeometry(.3,.2),W.monMat);mon.position.set(-1.008,1.48,-3.35);mon.rotation.y=PI/2;scene.add(mon);
  bx(.012,.02,.02,sm(0x227722,{emissive:0x22aa22}),-1.008,1.34,-3.22);inter('cctv',-1.02,1.45,-3.35,1.5);
  bx(.02,.12,.08,M.white,-1.03,1.2,-2.85);W.sw=bx(.012,.04,.025,M.metal,-1.018,1.2,-2.85);inter('switch',-1.03,1.2,-2.85,1.3);
  bx(.7,.012,.45,smN(0x33302a,M.fab,.8,{roughness:1}),0,.007,-3.5);
  cy(.11,.09,.5,M.dark,-.85,.25,-3.8,{cs:1});[0,1].forEach(i=>{const u=cy(.012,.012,.85,i?M.black:sm(0x2a3a5a),-.85+i*.04,.55,-3.8+i*.03);u.rotation.z=.08-i*.2});
  [[-.3,-3.8,M.black],[-.18,-3.8,M.black],[.2,-3.82,sm(0x6a5a48)],[.32,-3.82,sm(0x6a5a48)]].forEach(s=>bx(.09,.07,.26,s[2],s[0],.035,s[1]));
  // coat hooks + coat
  bx(.02,.04,.5,M.furn2,-1.035,1.62,-3.85);[-4,-3.7].forEach(z=>cy(.008,.008,.06,M.brass,-1.0,1.62,z+.05).rotation.z=PI/2);
  const coat=bx(.08,.8,.36,smN(0x2a2c30,M.fab,1,{roughness:1}),-.99,1.22,-3.95);coat.rotation.z=.04;bx(.06,.5,.3,smN(0x5a4a38,M.fab,1,{roughness:1}),-.99,1.38,-3.66);
  lamp(0,HH,-2.5,0xffdfb0,.75,5.5,.14);
  // ---- living
  bx(.42,.45,1.6,M.furn2,-4.3,.225,1.2,{cs:1,col:1});bx(.06,.72,1.24,M.black,-4.32,.98,1.2,{cs:1});bx(.2,.03,.4,M.black,-4.3,.47,1.2);ao(-4.3,1.2,.6,1.8);
  W.tvC=cv(128,72,g=>{g.fillStyle='#000';g.fillRect(0,0,128,72)});W.tvG=W.tvC.getContext('2d');W.tvTex=new THREE.CanvasTexture(W.tvC);W.tvTex.encoding=THREE.sRGBEncoding;
  W.tvMat=new THREE.MeshStandardMaterial({color:0x050505,roughness:.15,emissive:0xffffff,emissiveMap:W.tvTex,emissiveIntensity:0});
  const tv=new THREE.Mesh(new THREE.PlaneGeometry(1.16,.66),W.tvMat);tv.position.set(-4.287,.98,1.2);tv.rotation.y=PI/2;scene.add(tv);
  W.tvL=new THREE.PointLight(0x8fa8d8,0,4.5,1.5);W.tvL.position.set(-3.9,1,1.2);scene.add(W.tvL);inter('tv',-4.28,.98,1.2,2.4);
  bx(.9,.4,2.0,M.sofa,-1.9,.2,1.2,{cs:1});bx(.24,.52,2.0,M.sofa,-1.52,.66,1.2,{cs:1});bx(.9,.6,.22,M.sofa,-1.9,.3,.1,{cs:1});bx(.9,.6,.22,M.sofa,-1.9,.3,2.3,{cs:1});
  const cush=smN(0x4a5651,M.fab,.8,{roughness:1});[.72,1.68].forEach(z=>{const c=bx(.62,.14,.84,cush,-2.0,.47,z);c.scale.y=1});bx(.3,.36,.6,cush,-1.62,.78,.72).rotation.z=.12;bx(.3,.36,.6,cush,-1.62,.78,1.68).rotation.z=.12;
  bx(.36,.34,.12,smN(0x6a3030,M.fab,1,{roughness:1}),-1.75,.72,2.0).rotation.y=.4;col(-2.36,-.02,-1.4,2.42);ao(-1.9,1.2,1.2,2.5);inter('sofa',-1.9,.6,1.2,1.5);
  bx(.6,.04,1.1,M.furn,-3.0,.38,1.2,{cs:1,col:1});[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(s=>bx(.04,.36,.04,M.furn2,-3+s[0]*.26,.18,1.2+s[1]*.5));
  cy(.04,.035,.09,M.white,-2.95,.445,.95);bx(.05,.02,.17,M.black,-3.05,.41,1.35);bx(.21,.012,.29,sm(0x7a2a2a),-2.95,.406,1.6).rotation.y=.3;
  bx(2.3,.012,2.8,M.rug,-2.9,.007,1.2);
  bx(1.3,1.9,.03,M.furn2,-3.4,.95,-1.11);bx(.03,1.9,.3,M.furn,-4.05,.95,-.98);bx(.03,1.9,.3,M.furn,-2.75,.95,-.98);col(-4.07,-1.14,-2.73,-.82);ao(-3.4,-.98,1.5,.5);
  for(let s=0;s<5;s++){bx(1.3,.03,.3,M.furn,-3.4,.05+s*.46,-.98,{cs:1});if(s<4){let x=-4.0;while(x<-2.9){const w=.03+Math.random()*.04,h=.26+Math.random()*.14;if(Math.random()<.85){const b=bx(w,h,.2,sm([0x5a2020,0x24344a,0x3a4a30,0x6a5a3a,0x1e1e22,0x7a7468][Math.random()*6|0],{roughness:.7}),x+w/2,.07+s*.46+h/2,-1.0);if(Math.random()<.15)b.rotation.z=.15}x+=w+.004}}}
  W.flamp=new THREE.Group();W.flamp.position.set(.6,0,3.5);scene.add(W.flamp);cy(.13,.15,.03,M.black,0,.015,0,{p:W.flamp});cy(.012,.012,1.5,M.black,0,.76,0,{p:W.flamp});
  W.shadeM=new THREE.MeshStandardMaterial({color:0x9a8a70,emissive:0xffc890,emissiveIntensity:.6,side:THREE.DoubleSide});FIX.push(W.shadeM);cy(.12,.2,.28,W.shadeM,0,1.55,0,{p:W.flamp,seg:16,open:1});
  const fll=new THREE.PointLight(0xffc890,.35,4,1.6);fll.position.set(.6,1.45,3.5);scene.add(fll);RL.push({l:fll,base:.35});W.extraL=[fll];
  cy(.16,.12,.3,sm(0x5a3a2a),-4.2,.15,3.5,{cs:1});col(-4.4,3.3,-4,3.7);for(let i=0;i<11;i++){const lf=sp(.12,sm(0x1f3a22,{roughness:.6}),-4.2+Math.sin(i*2.4)*.16,.55+i*.065,3.5+Math.cos(i*2.4)*.16,{seg:8,seg2:6});lf.scale.set(.45,1.6,.9);lf.rotation.set(Math.sin(i)*.5,i*2.4,Math.cos(i)*.5)}
  const ck=cy(.15,.15,.03,M.white,-1.9,1.95,-1.12);ck.rotation.x=PI/2;cy(.16,.16,.02,M.black,-1.9,1.95,-1.13).rotation.x=PI/2;
  W.ckH=new THREE.Group();W.ckH.position.set(-1.9,1.95,-1.1);scene.add(W.ckH);bx(.012,.08,.004,M.black,0,.04,0,{p:W.ckH});
  W.ckM=new THREE.Group();W.ckM.position.set(-1.9,1.95,-1.097);scene.add(W.ckM);bx(.008,.12,.004,M.black,0,.06,0,{p:W.ckM});
  W.pic=new THREE.Group();W.pic.position.set(1.03,1.55,-.35);scene.add(W.pic);bx(.03,.5,.4,M.frame,0,0,0,{p:W.pic});
  W.picC=cv(64,80,g=>{});W.picT=ctex(W.picC);W.drawPic=function(wrong){const g=W.picC.getContext('2d');g.fillStyle='#2a2620';g.fillRect(0,0,64,80);g.fillStyle='#57483a';g.beginPath();g.ellipse(32,34,12,15,0,0,7);g.fill();g.fillStyle='#1a1816';g.fillRect(14,52,36,28);
    if(wrong){g.fillStyle='#000';g.beginPath();g.ellipse(27,32,3,4,0,0,7);g.ellipse(37,32,3,4,0,0,7);g.fill();g.fillRect(24,40,16,4)}else{g.fillStyle='rgba(0,0,0,.5)';g.fillRect(24,30,16,4)}W.picT.needsUpdate=true};W.drawPic(false);
  const pm=new THREE.Mesh(new THREE.PlaneGeometry(.32,.42),sm(0xffffff,{map:W.picT}));pm.position.x=-.017;pm.rotation.y=-PI/2;W.pic.add(pm);
  W.chair=chair(.35,2.9,2.5);W.chairCol=col(.1,2.65,.6,3.15);
  W.livL=lamp(-1.8,HH,1.4,0xffd8a0,1.0,9,.22);
  // sliding glass door + curtains
  bx(.06,2.1,.1,M.dark,-3.4,1.05,4);bx(.06,2.1,.1,M.dark,-.8,1.05,4);bx(2.66,.06,.1,M.dark,-2.1,2.1,4);bx(2.66,.04,.1,M.dark,-2.1,.02,4);
  W.dropT=ctex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<300;i++){const x=Math.random()*w,y=Math.random()*h,r=.6+Math.random()*2.4;g.fillStyle='rgba(200,215,230,'+(.15+Math.random()*.4)+')';g.beginPath();g.ellipse(x,y,r,r*1.4,0,0,7);g.fill();
    if(Math.random()<.25){g.strokeStyle='rgba(200,215,230,.16)';g.lineWidth=1+Math.random();g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.random()*4-2,y+20+Math.random()*60);g.stroke()}}});
  W.dropM=new THREE.MeshBasicMaterial({map:W.dropT,transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide});
  const gl=(x,z)=>{const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const p=new THREE.Mesh(new THREE.PlaneGeometry(1.24,2.0),M.glass);p.position.y=1.05;g.add(p);
    const d=new THREE.Mesh(new THREE.PlaneGeometry(1.24,2.0),W.dropM);d.position.set(0,1.05,.004);g.add(d);
    bx(.04,2.04,.04,M.dark,-.63,1.05,0,{p:g});bx(.04,2.04,.04,M.dark,.63,1.05,0,{p:g});bx(1.3,.04,.04,M.dark,0,2.05,0,{p:g});bx(1.3,.04,.04,M.dark,0,.05,0,{p:g});return g};
  gl(-1.45,4.02);W.slide=gl(-2.75,3.98);W.slideCol=col(-3.4,3.94,-2.1,4.06);col(-2.1,3.94,-.8,4.06);inter('slide',-2.75,1.1,4,1.6);
  cy(.012,.012,3.2,M.metal,-2.1,2.22,3.88).rotation.z=PI/2;curtain(-3.62,3.86,.55,2.15,1.12);curtain(-.62,3.86,.5,2.15,1.12);
  // ---- kitchen
  bx(2.7,.88,.6,M.white,3.2,.44,-3.66,{cs:1,col:1});bx(2.74,.04,.64,M.dark,3.2,.9,-3.66);bx(.5,.02,.38,M.metal,2.5,.925,-3.66);bx(.44,.1,.32,M.black,2.5,.88,-3.66);ao(3.2,-3.66,2.9,.8);
  cy(.012,.012,.22,M.metal,2.5,1.03,-3.88);cy(.01,.01,.14,M.metal,2.5,1.13,-3.82).rotation.x=PI/2;
  bx(.6,.02,.5,M.black,3.8,.93,-3.66);[[3.66,-3.66],[3.94,-3.66]].forEach(b=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.07,.012,6,16),M.metal);r.rotation.x=PI/2;r.position.set(b[0],.95,b[1]);scene.add(r)});
  sp(.09,M.metal,3.94,1.03,-3.66);cy(.02,.03,.06,M.black,3.94,1.13,-3.66);cy(.05,.045,.12,sm(0x8a2020,{roughness:.4}),2.1,.98,-3.7);cy(.035,.035,.1,M.white,2.25,.97,-3.6);
  bx(2.7,.6,.34,M.white,3.2,1.95,-3.78,{cs:1});[2.3,3.2,4.1].forEach(x=>{bx(.01,.56,.01,M.dark,x-.45,1.95,-3.605);bx(.02,.1,.02,M.metal,x-.38,1.78,-3.6)});
  const bs=new THREE.Mesh(new THREE.PlaneGeometry(2.7,.72),M.wtile);bs.position.set(3.2,1.28,-3.935);scene.add(bs);
  [1.4,2.2,3.0,3.8].forEach(x=>bx(.01,.84,.01,M.dark,x+.25,.44,-3.355));
  bx(.7,1.75,.68,M.white,4.2,.875,-1.62,{cs:1,col:1});bx(.02,.5,.03,M.metal,3.86,1.2,-1.33);bx(.7,.012,.69,M.dark,4.2,1.1,-1.62);ao(4.2,-1.62,.85,.85);
  bx(.1,.13,.004,sm(0xd8d0a0),3.846,1.45,-1.6).rotation.y=PI/2;inter('fridge',3.85,1.2,-1.62,1.6);
  bx(.8,.04,.8,M.furn,2.8,.73,-2.3,{cs:1});[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(s=>bx(.05,.71,.05,M.furn2,2.8+s[0]*.34,.355,-2.3+s[1]*.34));col(2.4,-2.7,3.2,-1.9);ao(2.8,-2.3,1.1,1.1);
  W.kChair=chair(2.15,-2.3,PI/2,1);chair(3.45,-2.3,-PI/2,1);cy(.04,.035,.09,M.white,2.65,.795,-2.2);bx(.2,.01,.28,M.white,2.95,.755,-2.4);
  cy(.004,.004,.6,M.black,2.8,2.2,-2.3);
  // calendar (days crossed off)
  W.calC=cv(96,120,g=>{});W.calT=ctex(W.calC);const calm=new THREE.Mesh(new THREE.PlaneGeometry(.32,.4),sm(0xffffff,{map:W.calT,roughness:.9}));calm.position.set(2.0,1.6,-1.265);calm.rotation.y=PI;scene.add(calm);
  W.drawCal=function(day){const g=W.calC.getContext('2d');g.fillStyle='#e4ddcc';g.fillRect(0,0,96,120);g.fillStyle='#7a2020';g.fillRect(0,0,96,22);g.fillStyle='#f2eadb';g.font='bold 12px sans-serif';g.fillText('OCT 2027',20,15);
    g.font='9px sans-serif';for(let i=0;i<31;i++){const x=6+(i%7)*13,y=36+(i/7|0)*16;g.fillStyle='#333';g.fillText(String(i+1),x,y);if(i>=13&&i<13+day-1){g.strokeStyle='#8f1d1d';g.lineWidth=1.6;g.beginPath();g.moveTo(x-2,y-8);g.lineTo(x+9,y+2);g.moveTo(x+9,y-8);g.lineTo(x-2,y+2);g.stroke()}
      if(i===13+day-1){g.strokeStyle='#8f1d1d';g.beginPath();g.arc(x+3.5,y-3,7,0,7);g.stroke()}}W.calT.needsUpdate=true};W.drawCal(1);
  lamp(2.8,HH,-2.4,0xe6ecff,.7,6,.16);
  // ---- bedroom
  bx(1.4,.3,2.1,M.furn2,3.8,.15,2.4,{cs:1,col:1});bx(1.36,.2,2.06,M.white,3.8,.4,2.4);bx(.62,.12,.4,M.white,3.8,.56,3.2);bx(1.42,.1,1.35,M.blanket,3.8,.52,1.92,{cs:1});bx(1.4,.95,.07,M.furn2,3.8,.48,3.48,{cs:1});ao(3.8,2.4,1.6,2.3);
  inter('bed',3.45,.6,2.6,1.8);
  bx(.45,.5,.4,M.furn,2.8,.25,3.65,{cs:1,col:1});cy(.06,.08,.03,M.black,2.8,.515,3.65);cy(.01,.01,.22,M.black,2.8,.63,3.65);const ns=new THREE.MeshStandardMaterial({color:0x9a8a70,emissive:0xffb070,emissiveIntensity:.5});FIX.push(ns);cy(.07,.11,.16,ns,2.8,.8,3.65,{open:1});
  bx(1.7,2.05,.56,M.furn,3.6,1.025,-.84,{cs:1,col:1});bx(.012,1.95,.01,M.dark,3.6,1.03,-.555);[3.52,3.68].forEach(x=>sp(.018,M.brass,x,1.05,-.545));ao(3.6,-.84,1.9,.75);
  bx(.56,.04,1.15,M.furn,1.46,.74,2.7,{cs:1});[[1.22,2.18],[1.7,2.18],[1.22,3.22],[1.7,3.22]].forEach(p=>bx(.04,.72,.04,M.furn2,p[0],.36,p[1]));col(1.16,2.12,1.76,3.28);
  bx(.2,.03,.28,sm(0x4a1a1a,{roughness:.7}),1.42,.775,2.45).rotation.y=.2;bx(.19,.006,.27,M.white,1.42,.792,2.45).rotation.y=.2;inter('diary',1.42,.8,2.45,1.5);
  bx(.3,.015,.22,M.dark,1.42,.768,2.95);bx(.015,.2,.3,M.dark,1.3,.87,2.95).rotation.z=.2;const dl=cy(.07,.09,.03,M.black,1.5,.775,3.15);
  chair(2.02,2.7,-PI/2);col(1.8,2.48,2.25,2.92);
  bx(1.9,.06,.1,M.dark,2.9,.9,4);bx(1.9,.06,.1,M.dark,2.9,2.1,4);bx(.05,1.2,.08,M.dark,2.9,1.5,4);
  const bw=new THREE.Mesh(new THREE.PlaneGeometry(1.8,1.2),M.glass);bw.position.set(2.9,1.5,4);scene.add(bw);const bd=new THREE.Mesh(new THREE.PlaneGeometry(1.8,1.2),W.dropM);bd.position.set(2.9,1.5,4.005);scene.add(bd);
  cy(.012,.012,2.3,M.metal,2.9,2.25,3.88).rotation.z=PI/2;curtain(2.05,3.86,.5,1.5,1.45);curtain(3.78,3.86,.45,1.5,1.45);
  bx(1.2,.01,.8,smN(0x35383f,M.fab,.8,{roughness:1}),2.5,.006,1.6);
  lamp(2.8,HH,1.3,0xffcf99,.7,7.5,.2);
  // ---- interior doors (functional)
  W.doors={};
  const mkd=(k,x,z,rc,ro,colC,colO,lockable,ix,iz)=>{const g=idoor(x,z);const d={k,g,x,z,rc,ro,open:1,tgt:1,locked:false,broken:false,colC,colO,lockable,ix,iz,bang:0};colC.on=false;g.rotation.y=ro;W.doors[k]=d;
    if(lockable){d.thumb=bx(.016,.05,.02,M.brass,.7,1.2,.05,{p:g})}inter(k+'Door',ix,1.1,iz,1.5);return d};
  mkd('bath',-1.16,-2.6,4.712,2.95,col(-1.17,-2.6,-1.05,-1.8,true),col(-1.96,-2.78,-1.16,-2.58),true,-1.1,-2.2);
  mkd('bed',1.16,.5,-1.571,-.1,col(1.05,.5,1.17,1.4,true),col(1.16,.45,1.97,.66),false,1.1,.95);
  // ---- bathroom
  [[-2.85,1.25,-3.935,0,3.5],[-2.85,1.25,-1.265,PI,3.5]].forEach(p=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(p[4],HH),M.wtile);const u=m.geometry.attributes.uv;u.setXY(0,0,5);u.setXY(1,7,5);u.setXY(2,0,0);u.setXY(3,7,0);m.position.set(p[0],p[1],p[2]);m.rotation.y=p[3];m.receiveShadow=true;scene.add(m)});
  [[-4.535,-2.6,PI/2,2.8],[-1.165,-3.3,-PI/2,1.4]].forEach(p=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(p[3],HH),M.wtile);const u=m.geometry.attributes.uv;u.setXY(0,0,5);u.setXY(1,p[3]*2,5);u.setXY(2,0,0);u.setXY(3,p[3]*2,0);m.position.set(p[0],1.25,p[1]);m.rotation.y=p[2];m.receiveShadow=true;scene.add(m)});
  bx(.8,.56,1.7,M.white,-4.14,.28,-2.9,{cs:1,col:1});bx(.64,.02,1.52,sm(0x10181a,{roughness:.05,metalness:.6}),-4.14,.5,-2.9);cy(.012,.012,.18,M.metal,-4.14,.66,-3.7);
  cy(.01,.01,1.7,M.metal,-3.72,2.2,-2.9).rotation.x=PI/2;
  const shc=sm(0xd8d6cc,{roughness:.6,side:THREE.DoubleSide,transparent:true,opacity:.9});const c1=curtain(-3.72,-3.36,.8,1.6,1.4,shc);c1.rotation.y=PI/2;const c2=curtain(-3.72,-2.45,.8,1.6,1.4,shc);c2.rotation.y=PI/2;
  inter('tub',-3.74,.8,-2.9,1.5);
  cy(.17,.14,.38,M.white,-2.2,.19,-3.55,{cs:1});const bowl=sp(.21,M.white,-2.2,.4,-3.5);bowl.scale.set(1,.28,1.25);bx(.42,.36,.18,M.white,-2.2,.62,-3.84,{cs:1});bx(.44,.03,.2,M.white,-2.2,.81,-3.84);col(-2.42,-3.94,-1.98,-3.25);
  bx(.62,.14,.44,M.white,-3.0,.85,-1.5,{cs:1});cy(.07,.09,.78,M.white,-3.0,.39,-1.42);bx(.4,.02,.26,sm(0x9aa0a0,{roughness:.2}),-3.0,.915,-1.52);cy(.012,.012,.14,M.metal,-3.0,.98,-1.33);col(-3.32,-1.74,-2.68,-1.26);
  W.stream=cy(.005,.005,.12,new THREE.MeshStandardMaterial({color:0xb8c8d0,roughness:.05,metalness:.2,transparent:true,opacity:.6}),-3.0,.98,-1.42);W.stream.visible=false;
  inter('tap',-3.0,1.0,-1.45,1.4,()=>G.n&&G.n.tap);
  const mir=new THREE.Mesh(new THREE.PlaneGeometry(.6,.8),M.mirror);mir.position.set(-3.0,1.6,-1.277);mir.rotation.y=PI;scene.add(mir);bx(.66,.86,.01,M.metal,-3.0,1.6,-1.269);inter('mirror',-3.0,1.55,-1.3,1.6);
  W.mirC=cv(128,160,g=>{});W.mirT=ctex(W.mirC);W.mirTxt=new THREE.Mesh(new THREE.PlaneGeometry(.58,.78),new THREE.MeshBasicMaterial({map:W.mirT,transparent:true,depthWrite:false}));W.mirTxt.position.set(-3.0,1.6,-1.283);W.mirTxt.rotation.y=PI;W.mirTxt.visible=false;scene.add(W.mirTxt);
  W.drawMir=function(){const g=W.mirC.getContext('2d');g.clearRect(0,0,128,160);g.fillStyle='rgba(220,225,228,.35)';g.fillRect(0,0,128,160);g.globalCompositeOperation='destination-out';g.strokeStyle='rgba(0,0,0,.9)';g.lineWidth=5;g.lineCap='round';
    g.font=LI?'bold 30px sans-serif':'bold 26px sans-serif';g.fillStyle='rgba(0,0,0,.95)';if(LI){g.fillText('いれて',18,70)}else{g.fillText('LET',38,62);g.fillText('ME IN',20,98)}
    for(let i=0;i<9;i++){const x=10+Math.random()*108;g.fillRect(x,70+Math.random()*30,3,30+Math.random()*40)}g.globalCompositeOperation='source-over';W.mirT.needsUpdate=true};
  cy(.008,.008,.6,M.metal,-1.75,1.2,-1.3).rotation.z=PI/2;bx(.5,.5,.03,smN(0x6a7480,M.fab,1,{roughness:1}),-1.75,.96,-1.3);bx(.6,.012,.4,smN(0x55606a,M.fab,1,{roughness:1}),-3.4,.007,-2.6);
  lamp(-2.9,HH,-2.6,0xe4eeff,.7,5.5,.14);
  // ---- hiding spots
  W.HIDES={wardrobe:{cx:3.6,cy:1.45,cz:-.9,yaw:PI,slit:1,ax:3.4,az:-.2},tub:{cx:-4.12,cy:.95,cz:-2.9,yaw:-PI/2,slit:1,ax:-3.42,az:-2.9},under:{cx:3.78,cy:.16,cz:2.4,yaw:PI/2,slit:2,ax:2.72,az:2.35}};
  inter('wardrobe',3.6,1.1,-.56,1.5);inter('under',3.1,.4,2.0,1.7);
  // ---- balcony
  bx(9.2,.05,.05,M.metal,0,1.1,5.35);for(let i=0;i<24;i++)bx(.025,1.1,.025,M.metal,-4.5+i*.39,.55,5.35);bx(9.2,.12,.12,M.conc,0,.06,5.35);col(-4.7,5.25,4.7,5.5);col(-4.7,4,-4.55,5.4);col(4.55,4,4.7,5.4);
  bx(.12,1.2,1.4,M.conc,-4.6,.6,4.7,{uv:1.5});bx(.12,1.2,1.4,M.conc,4.6,.6,4.7,{uv:1.5});bx(9.4,.14,1.5,M.conc,0,2.67,4.75,{uv:1.5});
  bx(.8,.56,.32,M.white,.9,.3,4.3,{cs:1,col:1});const gr=new THREE.Mesh(new THREE.TorusGeometry(.2,.012,6,18),M.dark);gr.position.set(.9,.3,4.47);scene.add(gr);
  cy(.012,.012,3,M.metal,3,1.9,4.9).rotation.z=PI/2;[2.3,3.4].forEach((x,i)=>{const c=new THREE.Mesh(new THREE.PlaneGeometry(.5,.7),smN(i?0x70757a:0x8a7f70,M.fab,1,{side:THREE.DoubleSide,roughness:1}));c.position.set(x,1.54,4.9);scene.add(c);W['cloth'+i]=c});
  // city + rain
  const city=ctex(512,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#05060a');gr.addColorStop(1,'#0c0e14');g.fillStyle=gr;g.fillRect(0,0,w,h);
    for(let i=0;i<34;i++){const x=Math.random()*w,bw=18+Math.random()*40,bh=50+Math.random()*150;g.fillStyle='rgb('+(8+Math.random()*8|0)+','+(9+Math.random()*8|0)+','+(13+Math.random()*8|0)+')';g.fillRect(x,h-bh,bw,bh);
      for(let k=0;k<bh/7;k++)for(let j=0;j<bw/6;j++)if(Math.random()<.035){g.fillStyle=Math.random()<.8?'rgba(255,200,120,.75)':'rgba(170,200,255,.7)';g.fillRect(x+2+j*6,h-bh+3+k*7,3,3)}}});
  city.wrapS=city.wrapT=THREE.ClampToEdgeWrapping;const cp=new THREE.Mesh(new THREE.PlaneGeometry(90,36),new THREE.MeshBasicMaterial({map:city,fog:false}));cp.position.set(0,2,24);cp.rotation.y=PI;scene.add(cp);
  W.rainT=ctex(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='rgba(190,205,225,.5)';g.lineWidth=1;for(let i=0;i<150;i++){const x=Math.random()*w,y=Math.random()*h,l=14+Math.random()*26;g.globalAlpha=.25+Math.random()*.6;g.beginPath();g.moveTo(x,y);g.lineTo(x-1.5,y+l);g.stroke()}});
  W.rainT.repeat.set(5,2.5);[5.75,7.2,9.5].forEach((z,i)=>{const r=new THREE.Mesh(new THREE.PlaneGeometry(22,9),new THREE.MeshBasicMaterial({map:W.rainT,transparent:true,opacity:.5-i*.12,depthWrite:false,fog:false}));r.position.set(i*1.3-1,3.5,z);r.rotation.y=PI;scene.add(r)});
  // figures: window, ghost (hallucination), hidden figure for the camera
  W.fig=silhouette(0x141414);W.ghost=silhouette(0x070707);W.camFig=silhouette(0x0a0a0a);W.camFig.position.set(-1.15,0,-4.22);W.camFig.scale.set(1,.58,1);W.camFig.rotation.y=.3;
  // ---- corridor
  fl(-7,-6.2,7,-4.06,M.vinyl,0,.8);fl(-7,-6.2,7,-4.06,M.ceil,HH,2,true);
  const cw=smN(0x8a9088,M.wall.map,.3,{roughness:1});cw.normalMap=M.wall.normalMap;bx(14,HH,.1,cw,0,HH/2,-6.25,{uv:1.3});bx(.1,HH,2.2,cw,-7,HH/2,-5.1);bx(.1,HH,2.2,cw,7,HH/2,-5.1);
  bx(14,.09,.02,M.furn2,0,.045,-6.19);bx(.9,2.05,.04,M.door,-2.2,1.03,-6.19);bx(1.0,2.12,.03,M.furn2,-2.2,1.06,-6.195);sp(.035,M.brass,-1.85,1,-6.15);bx(.9,2.05,.04,M.door,3.6,1.03,-6.19);
  const num=(txt,x,z,ry)=>{const t=ctex(64,24,(g,w,h)=>{g.fillStyle='#c8b890';g.fillRect(0,0,w,h);g.fillStyle='#2a2418';g.font='bold 16px sans-serif';g.fillText(txt,14,18)});const m=new THREE.Mesh(new THREE.PlaneGeometry(.16,.06),sm(0xffffff,{map:t,metalness:.5,roughness:.4}));m.position.set(x,1.7,z);m.rotation.y=ry;scene.add(m)};
  num('303',-2.2,-6.165,0);num('305',3.6,-6.165,0);num('301',0,-4.07,PI);
  bx(.3,.4,.14,sm(0x8a1a1a),2.2,1.1,-6.15);const ex=new THREE.MeshStandardMaterial({color:0x0a2a14,emissive:0x1faa55,emissiveIntensity:.9});bx(.36,.14,.04,ex,-6.2,2.2,-6.15);
  W.corFix=new THREE.MeshStandardMaterial({color:0x8a8a84,emissive:0xd8f0e2,emissiveIntensity:1});bx(1.2,.04,.12,W.corFix,-1.5,HH-.03,-5.1);bx(1.26,.05,.18,M.white,-1.5,HH-.01,-5.1);
  W.corL=new THREE.PointLight(0xcfe6da,1.1,8,1.5);W.corL.position.set(-1.5,2.3,-5.1);scene.add(W.corL);
  const cl2=new THREE.PointLight(0x9fc0b0,.25,6,1.5);cl2.position.set(4.5,2.2,-5.1);scene.add(cl2);W.extraL.push(cl2);
  // ---- dust motes
  const N=260,pos=new Float32Array(N*3);for(let i=0;i<N;i++){pos[i*3]=rnd(-4.4,4.4);pos[i*3+1]=rnd(.2,2.4);pos[i*3+2]=rnd(-3.8,3.8)}
  const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const dt=ctex(32,32,(g,w,h)=>{g.clearRect(0,0,w,h);rg(g,16,16,15,'rgba(255,255,255,1)')},true);
  W.dust=new THREE.Points(dg,new THREE.PointsMaterial({size:.022,map:dt,color:0xd8cfc0,transparent:true,opacity:.28,depthWrite:false,blending:THREE.AdditiveBlending}));W.dust.frustumCulled=false;scene.add(W.dust);
  // ---- flashlight in hand + beam
  const fg=new THREE.Group();fg.position.set(.2,-.22,-.36);cam.add(fg);W.fl=fg;const fm=sm(0x26282b,{roughness:.4,metalness:.7});
  const b1=cy(.016,.016,.15,fm,0,0,.02,{p:fg,seg:12});b1.rotation.x=PI/2;const b2=cy(.026,.018,.05,fm,0,0,-.07,{p:fg,seg:14});b2.rotation.x=PI/2;
  W.lensM=new THREE.MeshBasicMaterial({color:0x222222});const ln=new THREE.Mesh(new THREE.CircleGeometry(.022,14),W.lensM);ln.position.z=-.096;ln.rotation.y=PI;ln.rotation.y=0;fg.add(ln);
  for(let i=0;i<5;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.0165,.002,4,12),fm);r.position.z=.02+i*.018;fg.add(r)}
  const cone=new THREE.Mesh(new THREE.ConeGeometry(1.1,5,24,1,true),new THREE.MeshBasicMaterial({color:0xfff0d0,transparent:true,opacity:.028,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false}));
  cone.rotation.x=PI/2;cone.position.set(.2,-.2,-2.85);cam.add(cone);W.cone=cone;
}

/* ---------------- visitors ---------------- */
const LOOK={
  police:{top:0x1a2238,bot:0x141a2a,hat:'cap',hatC:0x141a2a,badge:1,belt:1,btn:1},
  delivery:{top:0x2c5a52,bot:0x2a2a2e,hat:'cap',hatC:0x2c5a52,pose:'hold',box:1},
  neighbor:{top:0x8a7a5c,bot:0x3a3a40,hair:0x8a8a88,pose:'hold',pot:1,glasses:1},
  friend:{top:0x6a3040,bot:0x2a3040,hood:1},
  family:{top:0x5a5068,bot:0x33303a,long:1,hs:3,hair:0x77736e,shawl:1},
  crying:{top:0xb9b4a8,bot:0xb9b4a8,long:1,hs:1,hair:0x0c0a0a,bow:.3,pale:1},
  doctor:{top:0xd8d8d2,bot:0x2c3038,long:1,steth:1,bag:1,btn:1},
  injured:{top:0x55584c,bot:0x2c2c30,pose:'clutch',blood:1,bandage:1,lean:.1},
  manager:{top:0x4a4e52,bot:0x2e2e30,glasses:1,keys:1,hs:2},
  gov:{top:0x0e0e10,bot:0x0e0e10,tie:1,lanyard:1},
  rescue:{top:0x3a4032,bot:0x2c3026,hat:'cap',hatC:0x3a4032,belt:1,badge:1},
  firefighter:{top:0x5a4a26,bot:0x3a3020,hat:'helmet',hatC:0x8a1a10,stripes:1,belt:1},
  child:{top:0x6a7a9a,bot:0x2a3040,child:1,hood:1},
  elder:{top:0x6a5a6a,bot:0x3a3036,long:1,hs:3,hair:0xb8b4ae,glasses:1,shawl:1,bow:.12},
  journalist:{top:0x5a4a3a,bot:0x2a2a2e,long:1,lanyard:1,bag:1},
  double:{top:0x3a3e44,bot:0x2a2a30},
  unknown:{top:0x050505,bot:0x050505,long:1,hat:'brim',hatC:0x050505,tall:1.13,pale:1,hs:2}
};
LOOK.unknown7=LOOK.unknown;
function hx(n){return '#'+('000000'+n.toString(16)).slice(-6)}
function drawMouth(g,open,smile,grin,frown){g.clearRect(0,0,128,64);const cyy=28,hw=26+grin*30,cur=smile*12+grin*12-frown*9;g.lineCap='round';g.lineJoin='round';
  g.beginPath();g.moveTo(64-hw,cyy-cur*.6);g.quadraticCurveTo(64,cyy+cur-open*3,64+hw,cyy-cur*.6);g.quadraticCurveTo(64,cyy+cur+4+open*24+grin*12,64-hw,cyy-cur*.6);g.closePath();
  g.fillStyle=(open>.1||grin>.3)?'#160505':'#6a3430';g.fill();g.strokeStyle='#5a2a26';g.lineWidth=5;g.stroke();
  if(open<.1&&grin<.3){g.strokeStyle='rgba(40,10,10,.6)';g.lineWidth=2;g.beginPath();g.moveTo(64-hw+4,cyy-cur*.5);g.quadraticCurveTo(64,cyy+cur*.8+1,64+hw-4,cyy-cur*.5);g.stroke()}
  if(grin>.4){g.fillStyle='rgba(228,222,205,'+grin+')';const n=8,tw=hw*2/n;for(let i=0;i<n;i++)g.fillRect(64-hw+i*tw+1.5,cyy+cur*.15-1,tw-3,7)}}
function drawPortrait(c,f){const g=c.getContext('2d'),w=c.width,h=c.height;g.fillStyle='#8a9098';g.fillRect(0,0,w,h);g.fillStyle='#2a2c30';g.beginPath();g.ellipse(w/2,h+8,w*.48,h*.3,0,0,7);g.fill();
  g.fillStyle=hx(f.skin);g.fillRect(w/2-7,h*.56,14,16);g.beginPath();g.ellipse(w/2,h*.42,w*.24*f.w,h*.25,0,0,7);g.fill();
  g.fillStyle=hx(f.hair);if(f.hs!==2){g.beginPath();g.ellipse(w/2,h*.3,w*.26*f.w,h*.17,0,PI,0);g.fill();g.fillRect(w/2-w*.26*f.w,h*.29,w*.07,h*(f.hs===1?.4:.12));g.fillRect(w/2+w*.19*f.w,h*.29,w*.07,h*(f.hs===1?.4:.12))}
  [-1,1].forEach(s=>{g.fillStyle='#eee';g.beginPath();g.ellipse(w/2+s*w*.1,h*.41,5,3,0,0,7);g.fill();g.fillStyle=hx(f.eye);g.beginPath();g.arc(w/2+s*w*.1,h*.41,2.4,0,7);g.fill();g.fillStyle=hx(f.hair);g.fillRect(w/2+s*w*.1-6,h*.36,12,2)});
  g.strokeStyle='#5a2c28';g.lineWidth=2;g.beginPath();g.moveTo(w/2-7,h*.54);g.lineTo(w/2+7,h*.54);g.stroke()}
/* sculpted head: jaw taper, flattened face, eye sockets, cheekbones, brow ridge, chin */
function headGeo(){if(W.hg)return W.hg;const g=new THREE.SphereGeometry(1,40,30),p=g.attributes.position;
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if(y<0){const k=Math.pow(-y,1.3);x*=1-.26*k;if(z>0)z*=1-.06*k}
    if(z<0)z*=1.1;
    if(z>.62)z=.62+(z-.62)*.55;
    if(y<-.5&&z>.2)z+=.06*Math.min(1,(-y-.5)/.3);
    for(const s of[-1,1]){const d=Math.hypot(x-s*.386,(y-.14)*1.25,z-.74);if(d<.3){const k=1-d/.3;z-=.075*k*k}
      const c=Math.hypot(x-s*.52,y+.1,z-.62);if(c<.3){const k=1-c/.3;x+=s*.03*k;z+=.025*k}}
    if(y>.26&&y<.44&&z>.45&&Math.abs(x)<.6)z+=.03*(1-Math.abs(y-.35)/.09);
    if(Math.abs(x)<.14&&y<.15&&y>-.35&&z>.5)z+=.04*(1-Math.abs(x)/.14)*(1-Math.abs(y+.1)/.25);
    p.setXYZ(i,x,y,z)}
  g.computeVertexNormals();g.userData.keep=1;W.hg=g;const arr=p.array;
  W.surf=function(ux,uy){let best=0;for(let i=0;i<arr.length;i+=3){if(Math.abs(arr[i]-ux)<.07&&Math.abs(arr[i+1]-uy)<.07&&arr[i+2]>best)best=arr[i+2]}return best||.6};return g}
function faceTex(skinC,f,stub,age){return ctex(256,128,(g,w,h)=>{g.fillStyle=hx(skinC);g.fillRect(0,0,w,h);
  const P=(u,v,r,c,a)=>{g.globalAlpha=a;rg(g,u*w,v*h,r,c);g.globalAlpha=1};
  [.185,.315].forEach(u=>{P(u,.45,13,'rgba(70,35,35,1)',.45);P(u,.52,9,'rgba(80,40,70,1)',.35)});
  [.16,.34].forEach(u=>P(u,.6,15,'rgba(200,70,70,1)',.22));P(.25,.6,8,'rgba(170,60,55,1)',.2);P(.25,.34,26,'rgba(255,240,230,1)',.08);P(.25,.75,18,'rgba(160,60,60,1)',.1);
  if(stub){for(let i=0;i<900;i++){const u=.16+Math.random()*.18,v=.64+Math.random()*.2;if(Math.abs(u-.25)<.02&&v<.7)continue;g.fillStyle='rgba(30,22,18,'+(.12+Math.random()*.2)+')';g.fillRect(u*w,v*h,1,1)}}
  if(age){g.strokeStyle='rgba(60,30,25,.25)';g.lineWidth=1;[[.25,.3],[.25,.33]].forEach(l=>{g.beginPath();g.moveTo((l[0]-.06)*w,l[1]*h);g.quadraticCurveTo(l[0]*w,(l[1]-.02)*h,(l[0]+.06)*w,l[1]*h);g.stroke()});[.13,.37].forEach(u=>{g.beginPath();g.moveTo(u*w,.46*h);g.lineTo((u+(u<.25?-.02:.02))*w,.5*h);g.stroke()})}
  for(let i=0;i<1600;i++){g.fillStyle='rgba('+(Math.random()<.5?'60,30,25':'255,235,225')+','+Math.random()*.06+')';g.fillRect(Math.random()*w,Math.random()*h,1,1)}})}
function makeVisitor(V,opt){opt=opt||{};
  const K=LOOK[V.role]||LOOK.unknown,f=V.face,g=new THREE.Group(),o={g,V,t:Math.random()*9,blinkT:1+Math.random()*3,blink:0,tw:0,twT:4+Math.random()*5,smT:5+Math.random()*5,sm:0,spT:0,spPrev:false,mT:0,lastM:'',sacT:1,sac:{x:0,y:0},gl:0,glT:3+Math.random()*4,look:null,pose:'stand',walk:0,wph:0,mats:[],emo:Object.assign({fear:0,anger:0,sad:0},(PERSONA[RT(V).persona]||{}).emo||{}),hall:0};
  if(V.isMimic){o.emo={fear:0,anger:0,sad:0}}
  const skinC=K.pale?0xd9cfc6:f.skin,skin=sm(skinC,{roughness:.55}),top=smN(K.top,M.fab,.7,{roughness:.88}),bot=smN(K.bot,M.fab,.7,{roughness:.9}),hair=sm(K.hair||f.hair,{roughness:.7}),dk=sm(0x121214,{roughness:.55});
  o.mats.push(top,bot,hair);
  const body=new THREE.Group();g.add(body);o.body=body;
  // legs: hip → knee → shoe
  o.legs=[-1,1].map(s=>{const hip=new THREE.Group();hip.position.set(s*.09,.9,0);body.add(hip);cy(.078,.062,.46,bot,0,-.23,0,{p:hip,cs:1,seg:10});
    const knee=new THREE.Group();knee.position.y=-.46;hip.add(knee);cy(.06,.046,.42,bot,0,-.21,0,{p:knee,cs:1,seg:10});bx(.1,.08,.27,dk,0,-.4,.05,{p:knee});return {hip,knee}});
  const pel=sp(.16,bot,0,.9,0,{p:body,seg:12,seg2:8});pel.scale.set(1.05,.5,.7);
  const pts=[[.001,.82],[.15,.84],[.166,.95],[.152,1.08],[.172,1.25],[.192,1.37],[.13,1.45],[.056,1.485],[.001,1.49]].map(p=>new THREE.Vector2(p[0],p[1]));
  const tm=smN(K.top,M.fab,.7,{roughness:.88,side:THREE.DoubleSide});o.mats.push(tm);const torso=new THREE.Mesh(new THREE.LatheGeometry(pts,18),tm);torso.scale.z=.62;torso.castShadow=true;body.add(torso);o.torso=torso;
  if(K.long){o.skirt=cy(.165,.235,.68,top,0,.6,0,{p:body,cs:1,seg:14});o.skirt.scale.z=.68}
  const collar=new THREE.Mesh(new THREE.TorusGeometry(.06,.018,6,16),top);collar.rotation.x=PI/2;collar.position.y=1.48;collar.scale.set(1,1.1,1);body.add(collar);
  if(K.belt)bx(.34,.04,.22,dk,0,.9,0,{p:body});
  if(K.btn)for(let i=0;i<4;i++)sp(.008,M.brass,0,1.0+i*.11,.107+(i>1?.006:0),{p:body,seg:6,seg2:4});
  if(K.badge)bx(.035,.045,.01,M.brass,.09,1.3,.118,{p:body});
  if(K.stripes){const rs=new THREE.MeshStandardMaterial({color:0xd8d84a,emissive:0x3a3a10,roughness:.4});[1.0,1.25].forEach(y=>{const st=cy(.17,.17,.035,rs,0,y,0,{p:body,seg:16,open:1});st.scale.z=.63})}
  if(K.tie){bx(.035,.3,.01,sm(0x6a1818),0,1.25,.12,{p:body});bx(.16,.2,.008,sm(0xc8c8c4),0,1.36,.112,{p:body})}
  if(K.lanyard){bx(.05,.07,.008,M.white,-.07,1.15,.125,{p:body})}
  if(K.steth){const st=new THREE.Mesh(new THREE.TorusGeometry(.075,.008,6,16,PI),dk);st.position.set(0,1.4,.07);st.rotation.set(-.3,0,PI);body.add(st);cy(.018,.018,.008,M.metal,.0,1.3,.13,{p:body}).rotation.x=PI/2}
  if(K.shawl){const shm=smN(0x7a6a5a,M.fab,1,{roughness:1});o.mats.push(shm);const sh=cy(.2,.24,.2,shm,0,1.36,0,{p:body,seg:12});sh.scale.z=.7}
  if(K.hood){const hd=sp(.11,top,0,1.5,-.07,{p:body});hd.scale.set(1.2,.7,.8)}
  if(K.blood){const bl=sm(0x3a0808,{roughness:.35});bx(.14,.2,.01,bl,.06,1.1,.108,{p:body}).rotation.z=.3;bx(.08,.1,.01,bl,-.05,1.28,.116,{p:body})}
  o.neck=cy(.045,.052,.12,skin,0,1.52,0,{p:body});
  // arms: shoulder → elbow → hand (palm, fingers, thumb)
  o.arms=[-1,1].map(s=>{const sh=new THREE.Group();sh.position.set(s*.205,1.41,0);sh.rotation.z=s*.06;body.add(sh);cy(.048,.04,.29,top,0,-.145,0,{p:sh,cs:1,seg:8});sp(.05,top,0,0,0,{p:sh,seg:8,seg2:6});
    const el=new THREE.Group();el.position.y=-.29;sh.add(el);cy(.04,.033,.26,top,0,-.13,0,{p:el,seg:8});
    const hd=new THREE.Group();hd.position.y=-.27;el.add(hd);bx(.026,.075,.068,skin,0,-.035,0,{p:hd});bx(.022,.055,.06,skin,0,-.095,.003,{p:hd});const th=bx(.018,.045,.018,skin,s*-.004,-.03,.04,{p:hd});th.rotation.x=.45;
    const A={sh,el,s,bx:0,ex:0};
    if(K.pose==='hold'){A.bx=-.35;A.ex=-1.1;sh.rotation.z=s*-.12}
    if(K.pose==='clutch'&&s>0){A.bx=-.25;A.ex=-1.35;sh.rotation.z=-.5}
    sh.rotation.x=A.bx;el.rotation.x=A.ex;return A});
  if(K.box)bx(.36,.24,.26,smN(0x8a6a42,M.fab,.4,{roughness:.9}),0,1.12,.3,{p:body,cs:1});
  if(K.pot){cy(.11,.1,.12,sm(0x2c2c30,{metalness:.5,roughness:.5}),0,1.1,.3,{p:body});cy(.115,.115,.015,sm(0x3a3a40,{metalness:.5}),0,1.17,.3,{p:body})}
  if(K.bag)bx(.24,.18,.1,dk,-.26,.72,.02,{p:body});
  if(K.keys){const kr=new THREE.Mesh(new THREE.TorusGeometry(.03,.004,5,12),M.metal);kr.position.set(.17,.86,.1);body.add(kr)}
  // head
  const head=new THREE.Group();head.position.set(0,1.56,0);body.add(head);o.head=head;if(K.child)head.scale.setScalar(1.28);
  const hs=K.hs!==undefined?K.hs:f.hs,HW=.088*f.w;
  const skull=new THREE.Mesh(headGeo(),new THREE.MeshStandardMaterial({map:faceTex(skinC,f,V.g==='m'&&f.stub,V.role==='elder'||V.role==='manager'),roughness:.52}));skull.scale.set(HW,.112,.098);skull.position.y=.12;skull.castShadow=true;head.add(skull);o.skull=skull;
  const SZ=(ux,uy)=>.098*W.surf(ux,uy);
  if(hs!==2){const cap=new THREE.Mesh(new THREE.SphereGeometry(1,20,12,0,PI*2,0,PI*.56),hair);cap.scale.set(HW*1.08,.118,.108);cap.position.set(0,.127,-.01);cap.rotation.x=-.3;head.add(cap)}
  if(hs===1){const bh=cy(.094,.102,.36,hair,0,.02,-.045,{p:head,seg:12});bh.scale.z=.55;[-1,1].forEach(s=>bx(.03,.3,.07,hair,s*HW*1.02,.04,.0,{p:head}));bx(HW*1.6,.03,.03,hair,0,.215,.07,{p:head}).rotation.x=-.5}
  if(hs===3)sp(.045,hair,0,.2,-.09,{p:head,seg:8});
  if(K.hat==='cap'){const hm=sm(K.hatC,{roughness:.8});o.mats.push(hm);cy(.094,.098,.065,hm,0,.215,-.005,{p:head,seg:16});bx(.15,.012,.1,hm,0,.19,.105,{p:head}).rotation.x=.12;if(K.badge)bx(.03,.03,.008,M.brass,0,.215,.096,{p:head})}
  if(K.hat==='brim'){const hm=sm(K.hatC,{roughness:.9});cy(.22,.22,.012,hm,0,.2,0,{p:head,seg:20,cs:1});cy(.1,.105,.11,hm,0,.25,0,{p:head,seg:16})}
  if(K.hat==='helmet'){const hm=sm(K.hatC,{roughness:.35,metalness:.2});const hl=new THREE.Mesh(new THREE.SphereGeometry(.125,16,10,0,PI*2,0,PI*.5),hm);hl.position.set(0,.16,-.01);hl.scale.set(1,.9,1.15);head.add(hl);const br=cy(.15,.17,.012,hm,0,.165,-.03,{p:head,seg:20});br.scale.z=1.25}
  if(K.bandage){const bd=new THREE.Mesh(new THREE.TorusGeometry(.09,.016,6,18),sm(0xc8c2b4,{roughness:1}));bd.rotation.x=PI/2+.2;bd.position.set(0,.185,0);head.add(bd);bx(.04,.03,.01,sm(0x5a1010),.05,.19,.082,{p:head})}
  [-1,1].forEach(s=>{const e=sp(.02,skin,s*HW*.98,.125,-.005,{p:head,seg:8,seg2:6});e.scale.set(.45,1,.7)});
  const nz_=SZ(0,-.12);const nb=bx(.016,.045,.02,sm(skinC,{roughness:.55}),0,.112,nz_-.002,{p:head});nb.rotation.x=-.22;sp(.0125,sm(skinC,{roughness:.55}),0,.093,nz_+.006,{p:head,seg:8,seg2:6});
  [-1,1].forEach(s=>{const n=sp(.008,sm(skinC,{roughness:.6}),s*.009,.091,nz_+.002,{p:head,seg:6,seg2:4});n.scale.set(1,.7,1)});
  const ez=SZ(.386,.14)-.002;
  o.eyes=[-1,1].map(s=>{const e=new THREE.Group();e.position.set(s*.386*HW,.136,ez);head.add(e);
    const w=sp(.0165,new THREE.MeshStandardMaterial({color:0xe6e2da,roughness:.18}),0,0,0,{p:e,seg:12,seg2:10});w.scale.set(1,.74,.5);
    const ig=new THREE.Group();e.add(ig);const im=new THREE.MeshStandardMaterial({color:f.eye,roughness:.25}),iris=new THREE.Mesh(new THREE.CircleGeometry(.0082,16),im);iris.position.z=.0079;ig.add(iris);
    const pm=new THREE.MeshBasicMaterial({color:0x000000}),pup=new THREE.Mesh(new THREE.CircleGeometry(.0042,12),pm);pup.position.z=.0084;ig.add(pup);
    const hl=new THREE.Mesh(new THREE.CircleGeometry(.0013,6),new THREE.MeshBasicMaterial({color:0xffffff}));hl.position.set(.002,.002,.0088);ig.add(hl);
    const lid=new THREE.Mesh(new THREE.CircleGeometry(.0185,12),skin);lid.position.z=.0096;lid.scale.y=.001;e.add(lid);
    const lash=bx(.03,.002,.004,dk,0,.0105,.006,{p:e});lash.rotation.z=s*-.15;
    const br=bx(.034,.0065,.009,hair,s*.386*HW,.165,ez+.004,{p:head});
    return {e,ig,iris,pup,lid,im,br,s,brY:.165}});
  if(K.glasses){[-1,1].forEach(s=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.021,.0025,5,16),dk);r.position.set(s*.386*HW,.136,ez+.013);head.add(r)});bx(.026,.003,.003,dk,0,.138,ez+.013,{p:head})}
  o.mC=cv(128,64,()=>{});o.mG=o.mC.getContext('2d');o.mTex=new THREE.CanvasTexture(o.mC);o.mTex.encoding=THREE.sRGBEncoding;
  const mg=new THREE.PlaneGeometry(.07,.035,8,1),mp=mg.attributes.position;for(let i=0;i<mp.count;i++){const x=mp.getX(i);mp.setZ(i,-x*x*6)}mg.computeVertexNormals();
  const mm=new THREE.Mesh(mg,new THREE.MeshStandardMaterial({map:o.mTex,transparent:true,alphaTest:.15,roughness:.5}));mm.position.set(0,.062,SZ(0,-.52)+.004);mm.rotation.x=.12;head.add(mm);
  // fake wall shadow on the corridor wall
  const sT=W.shT||(W.shT=ctex(64,128,(c,w,h)=>{c.clearRect(0,0,w,h);const gr=c.createRadialGradient(32,26,2,32,26,20);gr.addColorStop(0,'rgba(0,0,0,.9)');gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.fillRect(0,0,w,60);
    const g2=c.createLinearGradient(0,0,w,0);g2.addColorStop(0,'rgba(0,0,0,0)');g2.addColorStop(.35,'rgba(0,0,0,.85)');g2.addColorStop(.65,'rgba(0,0,0,.85)');g2.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g2;c.fillRect(0,40,w,88)}));
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(1.0,2.0),new THREE.MeshBasicMaterial({map:sT,transparent:true,opacity:.6,depthWrite:false}));o.shadow=sh;scene.add(sh);
  const ht=(V.height||1)*(K.tall||1)*(K.child?.6:1);g.scale.set(ht,ht,ht);if(K.lean)body.rotation.x=K.lean;o.bow=K.bow||0;
  // rain: darker, glossier clothes, drips and a small puddle
  if(V.wet){o.mats.forEach(m=>{m.color.multiplyScalar(.58);m.roughness=.38});skull.material.roughness=.3;
    const N=14,pp=new Float32Array(N*3);for(let i=0;i<N;i++){pp[i*3]=rnd(-.22,.22);pp[i*3+1]=rnd(0,1.3);pp[i*3+2]=rnd(-.1,.15)}const dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(pp,3));
    o.drips=new THREE.Points(dg,new THREE.PointsMaterial({size:.012,color:0xa8b4bc,transparent:true,opacity:.8,depthWrite:false}));g.add(o.drips);
    const pd=new THREE.Mesh(new THREE.CircleGeometry(.34,20),new THREE.MeshStandardMaterial({color:0x050506,roughness:.05,metalness:.4,transparent:true,opacity:.55,depthWrite:false}));pd.rotation.x=-PI/2;pd.position.y=.004;pd.scale.set(1,.7,1);g.add(pd)}
  o.place=function(x,z,ry){g.position.set(x,0,z);g.rotation.y=ry||0;g.userData.bx=x;g.userData.bz=z;sh.position.set(x+(V.tells.has('shadow')?-1.25:1.15),1.0,-6.19)};
  o.setPose=function(p){o.pose=p;const s=p==='sit';o.legs.forEach(L=>{L.hip.rotation.x=s?-PI/2:0;L.knee.rotation.x=s?PI/2:0});body.position.y=s?-.4:0;if(o.skirt)o.skirt.visible=!s;
    o.arms.forEach(A=>{A.sh.rotation.x=s?-.45:A.bx;A.el.rotation.x=s?-.85:A.ex})};
  o.upd=function(dt,reveal){reveal=reveal||0;o.t+=dt;const t=o.t,T=V.tells,nerv=V.nervous?1.8:1,still=T.has('still')&&reveal<.1,E=o.emo;
    if(!still){body.rotation.z=Math.sin(t*.7)*.012*nerv;torso.scale.y=1+Math.sin(t*1.6*nerv)*.01;torso.scale.x=1+Math.sin(t*1.6*nerv)*.007}else{body.rotation.z=0;torso.scale.y=torso.scale.x=1}
    // walking
    if(o.walk>0){o.wph+=dt*o.walk*5.2;const a=Math.sin(o.wph)*.5*Math.min(1,o.walk);o.legs[0].hip.rotation.x=a;o.legs[1].hip.rotation.x=-a;o.legs[0].knee.rotation.x=Math.max(0,Math.sin(o.wph-1.2))*.9;o.legs[1].knee.rotation.x=Math.max(0,-Math.sin(o.wph-1.2))*.9;
      if(reveal<.5)o.arms.forEach((A,i)=>{A.sh.rotation.x=A.bx+(i?a:-a)*.6});body.position.y=Math.abs(Math.cos(o.wph))*.025}
    else if(o.pose==='stand'&&o.wph){o.wph=0;o.legs.forEach(L=>{L.hip.rotation.x=0;L.knee.rotation.x=0});body.position.y=0}
    // blink (hallucinated tells are only ever weak ones)
    o.blinkT-=dt;if(o.blinkT<0&&!T.has('noBlink')&&reveal<.1){o.blink=.16;o.blinkT=(1.6+Math.random()*4)/nerv}
    if(o.blink>0)o.blink-=dt;const lidv=o.blink>0?Math.sin(o.blink/.16*PI):0;
    let rz=still?0:Math.sin(t*.43)*.03,ry=still?0:Math.sin(t*.31)*.07*nerv,rx=o.bow+(still?0:Math.sin(t*.52)*.02);
    // gaze: humans glance around, starers never do
    if(!T.has('stare')&&reveal<.1){o.sacT-=dt;if(o.sacT<0){o.sacT=.4+Math.random()*1.6;o.sac.x=(Math.random()-.5)*(V.nervous?1.6:1);o.sac.y=(Math.random()-.5)*.8}
      o.glT-=dt;if(o.glT<0){o.glT=4+Math.random()*6;o.gl=1.4;o.glS=Math.random()<.5?-1:1}if(o.gl>0){o.gl-=dt;ry+=o.glS*.55*Math.min(1,o.gl/.3,(1.4-o.gl)/.3)}}
    else{o.sac.x=o.sac.y=0}
    if(o.look&&reveal<.5){const lx=o.look.x-g.position.x,lz=o.look.z-g.position.z,yaw=Math.atan2(lx,lz)-g.rotation.y,a=Math.atan2(Math.sin(yaw),Math.cos(yaw));const ly=o.look.y-(g.position.y+1.68*g.scale.y);
      ry=ry*(T.has('stare')?0:.4)+clamp(a,-1.1,1.1);rx+=clamp(-Math.atan2(ly,Math.hypot(lx,lz)),-.4,.4)}
    if(T.has('neck')||o.hall>0){o.twT-=dt;if(o.twT<0){o.tw=1.6;o.twT=5+Math.random()*6;o.twS=Math.random()<.5?-1:1}if(o.tw>0){o.tw-=dt;const k=o.tw>.2?Math.min(1,(1.6-o.tw)/1.2):o.tw/.2;rz+=o.twS*.42*k}}
    let smile=V.isMimic?0:(V.nervous?-.2:.05)-E.sad*.2,grin=0,frown=E.anger*.5+E.sad*.6;
    if(T.has('smile')||o.hall>0){o.smT-=dt;if(o.smT<0){o.sm=3.4;o.smT=6+Math.random()*6}if(o.sm>0){o.sm-=dt;const k=Math.min(1,Math.min(o.sm,3.4-o.sm)/.9);smile=k;grin=k*.55;frown=0}}
    let spk=!!V.speaking;if(T.has('lipsync')){if(spk!==o.spPrev){o.spT=t;o.spPrev=spk;o.spOld=!spk}if(t-o.spT<1.1)spk=o.spOld}
    const open=spk?(.25+.75*Math.abs(Math.sin(t*13.5+Math.sin(t*5)*2))):0;
    if(reveal>0){rz+=reveal*.55;smile=Math.max(smile,reveal);grin=Math.max(grin,reveal);frown=0;rx-=reveal*.15}
    head.rotation.set(rx,ry,rz);
    head.position.y=1.56+reveal*.24;o.neck.scale.y=1+reveal*3;o.neck.position.y=1.52+reveal*.12;
    if(reveal>0){body.rotation.x=(K.lean||0)+reveal*.28;o.arms.forEach(A=>{A.sh.rotation.x=A.bx-reveal*1.15+(o.walk?Math.sin(o.wph*1.3+A.s)*.2:0);A.sh.scale.y=1+reveal*.45;A.el.rotation.x=-reveal*.2})}
    o.eyes.forEach((E2,i)=>{E2.lid.scale.y=Math.max(.001,lidv);E2.lid.position.y=.012*(1-lidv);
      let px=1,py=1,is=1;if(T.has('pupils')){if(V.pv===0){px=.28;py=2}else if(V.pv===1){px=py=1.9}else{px=py=i?2:.45}}
      if(reveal>0){is=1+reveal*1.6;px=py=1+reveal*4;E2.im.color.setHex(0x000000)}
      E2.pup.scale.set(px,py,1);E2.iris.scale.set(is,is,1);E2.ig.position.set(o.sac.x*.0035,o.sac.y*.002,0);
      const inner=(E.fear+E.sad)*.35-E.anger*.45;E2.br.rotation.z=-E2.s*(f.brow+inner*-1+(V.nervous?.2:0));E2.br.position.y=E2.brY+(E.fear+E.sad)*.004-E.anger*.003});
    o.mT-=dt;const key=((open*6|0)+'|'+(smile*8|0)+'|'+(grin*8|0)+'|'+(frown*6|0));if(o.mT<0&&key!==o.lastM){o.mT=.07;o.lastM=key;drawMouth(o.mG,open+reveal*.5,smile,grin,frown);o.mTex.needsUpdate=true}
    if(o.drips){const a=o.drips.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*(1.4+i%3*.4);if(y<0)y=1.1+Math.random()*.3;a.setY(i,y)}a.needsUpdate=true}
  };
  o.dispose=function(){scene.remove(g);scene.remove(sh);g.traverse(m=>{if(m.geometry&&!m.geometry.userData.keep)m.geometry.dispose();if(m.material&&m.material.map&&m.material.map!==M.fab&&m.material.map!==W.shT&&m.material!==M.fab)m.material.map.dispose()})};
  scene.add(g);o.upd(0,0);return o}

/* ---------------- renderer / post ---------------- */
const POST_F=`
uniform sampler2D tD;uniform float time,mode,grain,vig,bloom,warp,noise,fade,aspect,flashA,hide,hall;uniform vec2 px,cen;varying vec2 vUv;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 S(vec2 u){return texture2D(tD,clamp(u,0.001,0.999)).rgb;}
void main(){vec2 uv=vUv;float mask=1.0;
 if(mode>0.5&&mode<1.5){vec2 c=uv-cen;if(aspect>=1.0)c.x*=aspect;else c.y/=aspect;float R=0.45;float r=length(c);mask=(1.0-smoothstep(R-0.035,R,r))*(1.0-0.55*smoothstep(R*0.45,R,r));
  float xr=min(r/R,1.0);float sr=0.5*xr*(0.55+0.45*xr*xr);vec2 d=r>0.0001?c/r:vec2(0.0);uv=vec2(0.5)+(aspect>=1.0?vec2(d.x*sr/aspect,d.y*sr):vec2(d.x*sr,d.y*sr*aspect));}
 if(mode>1.5){float ln=floor(uv.y*240.0);uv.x+=(h(vec2(ln,floor(time*24.0)))-0.5)*0.004*(1.0+noise*14.0);float bar=fract(uv.y*1.0-time*0.13);uv.x+=smoothstep(0.96,1.0,bar)*0.02;}
 uv+=vec2(sin(uv.y*22.0+time*1.7),cos(uv.x*18.0+time*1.3))*warp*0.006;
 vec2 ca=(uv-0.5)*(0.0025+warp*0.012);
 vec3 col=vec3(S(uv+ca).r,S(uv).g,S(uv-ca).b);
 if(hall>0.0){vec2 o=vec2(sin(time*0.7),cos(time*0.53))*0.014*hall;col=mix(col,S(uv+o),0.35*hall);}
 if(bloom>0.0){vec3 b=vec3(0.0);for(int i=0;i<8;i++){float a=float(i)*0.785;vec2 o=vec2(cos(a),sin(a));b+=max(S(uv+o*px*4.0)-0.62,0.0)+max(S(uv+o*px*10.0)-0.62,0.0)*0.6;}col+=b*bloom*0.16;}
 if(mode>1.5){float l=dot(col,vec3(0.3,0.59,0.11));col=vec3(l)*vec3(0.82,0.95,0.86)*1.25;col*=0.82+0.18*sin(vUv.y*900.0);col=mix(col,vec3(h(vUv*vec2(310.0,240.0)+time)),clamp(noise,0.0,1.0));}
 col*=vec3(1.03,0.98,0.94);col=mix(col,col*col*(3.0-2.0*col),0.35);
 col+=(h(vUv*vec2(1021.0,733.0)+fract(time)*61.0)-0.5)*grain;
 float v=length(vUv-0.5)*1.35;col*=1.0-smoothstep(0.35,1.05,v)*vig;
 if(hide>0.5){vec2 c=vUv-0.5;float d=hide<1.5?abs(c.x)*aspect:abs(c.y);float w=hide<1.5?0.045:0.03;mask*=0.04+0.96*(1.0-smoothstep(w,w+0.05,d));}
 col=mix(col,vec3(0.45,0.0,0.0),flashA);
 col*=mask*(1.0-fade);gl_FragColor=vec4(col,1.0);}`;
const QUAL={low:{pr:.75,sh:0,bloom:0,dust:0,cone:0},med:{pr:1,sh:512,bloom:.7,dust:1,cone:0},high:{pr:2,sh:1024,bloom:.9,dust:1,cone:1},auto:{pr:1.25,sh:512,bloom:.7,dust:1,cone:0}};
function initWorld(){
  const c=document.getElementById('c');
  renderer=new THREE.WebGLRenderer({canvas:c,antialias:false,powerPreference:'high-performance'});
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  scene=new THREE.Scene();scene.background=new THREE.Color(0x030406);scene.fog=new THREE.FogExp2(0x040507,.04);
  cam=new THREE.PerspectiveCamera(72,1,.05,80);cam.rotation.order='YXZ';scene.add(cam);
  peepCam=new THREE.PerspectiveCamera(100,1,.03,40);peepCam.rotation.order='YXZ';peepCam.position.set(0,1.5,-4.16);scene.add(peepCam);
  cctvCam=new THREE.PerspectiveCamera(72,1,.05,40);cctvCam.position.set(2.5,2.32,-4.25);cctvCam.lookAt(-.2,1.0,-5.0);scene.add(cctvCam);
  amb=new THREE.AmbientLight(0x2a2d38,.42);scene.add(amb);hemi=new THREE.HemisphereLight(0x3a4252,0x1c150f,.3);scene.add(hemi);
  bolt=new THREE.DirectionalLight(0xbfd0ff,0);bolt.position.set(-2,6,12);scene.add(bolt);
  flash=new THREE.SpotLight(0xfff0d8,0,15,.48,.55,1.3);flash.position.set(.2,-.2,-.4);cam.add(flash);const ft=new THREE.Object3D();ft.position.set(.04,-.06,-1.4);cam.add(ft);flash.target=ft;
  flash.shadow.mapSize.set(512,512);flash.shadow.camera.near=.2;flash.shadow.camera.far=14;flash.shadow.bias=-.002;
  makeMats();buildApartment();
  rt=new THREE.WebGLRenderTarget(4,4,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat});rt.texture.encoding=THREE.sRGBEncoding;
  postScene=new THREE.Scene();postCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  postMat=new THREE.ShaderMaterial({uniforms:{tD:{value:rt.texture},time:{value:0},mode:{value:0},grain:{value:.09},vig:{value:.8},bloom:{value:.7},warp:{value:0},noise:{value:0},fade:{value:0},aspect:{value:1},flashA:{value:0},hide:{value:0},hall:{value:0},px:{value:new THREE.Vector2(.001,.001)},cen:{value:new THREE.Vector2(.5,.5)}},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',fragmentShader:POST_F,depthTest:false,depthWrite:false});
  const pq=new THREE.Mesh(new THREE.PlaneGeometry(2,2),postMat);pq.frustumCulled=false;postScene.add(pq);
  applyQuality();window.addEventListener('resize',resize);resize();
}
function applyQuality(){const q=QUAL[META.q]||QUAL.auto;AU.hrtf=META.q!=='low';W.dyn=1;
  renderer.shadowMap.enabled=q.sh>0;flash.castShadow=q.sh>0;if(q.sh){flash.shadow.mapSize.set(q.sh,q.sh);if(flash.shadow.map){flash.shadow.map.dispose();flash.shadow.map=null}}
  W.livL.castShadow=META.q==='high';if(W.livL.castShadow){W.livL.shadow.mapSize.set(512,512);W.livL.shadow.bias=-.004}
  W.extraL.forEach(l=>{l.visible=META.q!=='low'});postMat.uniforms.bloom.value=q.bloom;W.dust.visible=!!q.dust;W.coneOn=!!q.cone;scene.traverse(o=>{if(o.material)o.material.needsUpdate=true});resize()}
function resize(){const q=QUAL[META.q]||QUAL.auto,w=window.innerWidth,h=window.innerHeight,p=Math.max(.45,Math.min(q.pr,window.devicePixelRatio||1)*W.dyn);
  renderer.setPixelRatio(1);renderer.setSize(w,h,false);rt.setSize(Math.round(w*p),Math.round(h*p));
  const a=w/h;[cam,peepCam,cctvCam].forEach(c=>{c.aspect=a;c.updateProjectionMatrix()});postMat.uniforms.aspect.value=a;postMat.uniforms.px.value.set(1/w,1/h);W.aspect=a}
function setLights(k,flick){for(const r of RL)r.l.intensity=r.base*k*(flick||1);for(const m of FIX)m.emissiveIntensity=k*(flick||1)}
function setGap(xs,on){const g=W.gapC.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,64,4);g.fillStyle='#000';xs.forEach(x=>{const px=(x+.43)/.86*64;[-6,6].forEach(o=>g.fillRect(px+o-3,0,6,4))});W.gapT.needsUpdate=true;W.gapM.opacity=on?.55:.12}
function renderFrame(mode,time){
  const u=postMat.uniforms;u.mode.value=mode;u.time.value=time;let c=cam;
  if(mode===1)c=peepCam;else if(mode===2)c=cctvCam;
  for(const v of W.vis){const s=!v.hidden&&!(mode===2&&v.V.tells.has('noCam'));v.g.visible=s;v.shadow.visible=s&&mode!==2&&!v.inside}
  for(const v of W.rms){v.g.visible=!v.hidden&&mode===0;v.shadow.visible=false}
  W.camFig.visible=mode===2&&!!W.camFigOn;W.fl.visible=mode===0&&!G.hide;W.cone.visible=W.fl.visible&&G.flash&&W.coneOn;
  renderer.setRenderTarget(rt);renderer.render(scene,c);renderer.setRenderTarget(null);renderer.render(postScene,postCam)}
