'use strict';
(()=>{
const $=i=>document.getElementById(i),R=Math.random,PI=Math.PI,hyp=Math.hypot,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),sgn=Math.sign;
/* ---------- мир ---------- */
const ICE=[[-13,-8,-2.5,2.5],[10,27,-3,3]],DRIFT=[[-20,5],[-14,-6],[-3,6],[5,-7],[14,7],[21,-7]],LAMP=[[-18,-4],[-18,4],[-5,-5],[-5,5],[8,-6],[8,6],[22,-6.5],[22,6.5]];
const ZONE=[{x:3,z:0,r:6,on:0},{x:18,z:0,r:5,on:0}],GEN={x:0,z:-3.5},BX=[-66,69],BZ=[-42,42];
const EPS=[
 ['Мастерская','I · Отбей атаку у мастерской',-27.5],
 ['Депо','II · Толкай ком к баррикаде. Подойди сзади и иди вперёд',-23],
 ['Шахтный двор','III · Удерживай E у рычага шахтного подъёмника',-5],
 ['Угольный трон','IV · Разбей ледяную клетку заряженным снежком',157]
];
/* ---------- сложность ---------- */
const DIFFS={
 easy:{n:'ЛЁГКО',hp:8,dm:1,inv:1.8,stock:5,regen:2.2,walls:4,wallHp:9,cnt:.67,mhp:1,ms:2.4,cd:1.9,wu:.95,as:9,spread:.16,lead:0,crank:2.4,bt:1.6,slamT:1.5,slamR:4},
 normal:{n:'СРЕДНЕ',hp:5,dm:1,inv:1.2,stock:3,regen:1.3,walls:3,wallHp:6,cnt:1,mhp:2,ms:3.6,cd:1,wu:.75,as:13,spread:0,lead:0,crank:3.6,bt:1,slamT:1,slamR:5},
 hard:{n:'СЛОЖНО',hp:6,dm:2,inv:1,stock:2,regen:.8,walls:2,wallHp:4.5,cnt:1.6,mhp:2,ms:4.4,cd:.8,wu:.65,as:15,spread:0,lead:.6,crank:4.2,bt:.75,slamT:.8,slamR:5.5}
};
let DF=DIFFS.easy,diffKey='easy';
const onIce=(x,z)=>ICE.some(r=>x>r[0]&&x<r[1]&&z>r[2]&&z<r[3]),inLight=(x,z)=>ZONE.some(q=>q.on&&hyp(x-q.x,z-q.z)<q.r),inDrift=(x,z)=>DRIFT.some(q=>hyp(x-q[0],z-q[1])<1.8);
/* ---------- three ---------- */
const rd=new THREE.WebGLRenderer({canvas:$('c'),antialias:!matchMedia('(pointer:coarse)').matches});rd.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.1,120);sc.background=new THREE.Color(0x1b1740);sc.fog=new THREE.Fog(0x1b1740,24,70);
sc.add(new THREE.HemisphereLight(0x9fb0ff,0x3a2a50,1.05));const dl=new THREE.DirectionalLight(0xcfd8ff,.7);dl.position.set(-8,20,10);sc.add(dl);
const L=(c,o)=>new THREE.MeshLambertMaterial({color:c,...o}),B=(c,o)=>new THREE.MeshBasicMaterial({color:c,...o});
const M={snow:L(0xeef3ff),ice:L(0x8fdcff,{emissive:0x123a5a}),iceT:L(0x9fe4ff,{transparent:true,opacity:.7,emissive:0x0a2a4a}),red:L(0xc8283a),wood:L(0xd9a066),wood2:L(0x7a4a1c),dark:L(0x1a1a24),gold:L(0xffd34d,{emissive:0x664400}),white:L(0xffffff),gray:L(0x8e92a8),pink:L(0xe8a0b0),brick:L(0x8a3a2c),steel:L(0x4a5266),fir:L(0x1c5a3c),core:L(0x2a5fa0),
 glow:B(0xffe070),drop:B(0x6ec6ff),pb:B(0xffffff),pe:B(0xff9a40),dark2:L(0x2a2f55),win:B(0x2a2f55),lamp:B(0x4a4a60),bulb:B(0x333344),ground:L(0xb5c4e6),line:B(0xff5040,{transparent:true,opacity:.6}),mark:B(0x8a9ac0,{transparent:true,opacity:.5})};
M.ice=new THREE.MeshPhongMaterial({color:0x83c8df,specular:0xe3f8ff,shininess:80});M.wall=L(0x9ac7e7);M.pb=L(0xd5f5ff,{emissive:0x274663});M.scarf=[L(0xe03c4c),L(0x39c06a),L(0xf0c030)];
const GE={b:new THREE.BoxGeometry(1,1,1),s:new THREE.SphereGeometry(1,10,8),c:new THREE.CylinderGeometry(1,1,1,10),k:new THREE.ConeGeometry(1,1,10),i:new THREE.IcosahedronGeometry(1,1),w:new THREE.BoxGeometry(1,1,1).translate(0,.5,0)};
const mk=(g,m,x,y,z,sx,sy,sz,par)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy==null?sx:sy,sz==null?sx:sz);if(par)par.add(o);return o};
const piv=(par,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);par.add(g);return g};
function nutM(){const g=new THREE.Group();g.legs=[];g.arms=[];
 for(const x of [-.18,.18]){
  const leg=piv(g,x,.74,0);g.legs.push(leg);mk(GE.b,M.white,0,-.19,0,.22,.38,.28,leg);
  leg.knee=piv(leg,0,-.36,0);mk(GE.b,M.white,0,-.15,0,.21,.31,.26,leg.knee);
  mk(GE.b,M.dark,0,-.32,.07,.29,.17,.44,leg.knee);
 }
 mk(GE.b,M.red,0,1.15,0,.85,.9,.5,g);mk(GE.b,M.gold,0,.85,.26,.86,.12,.02,g);mk(GE.s,M.wood,0,1.85,0,.38,.4,.36,g);
 g.jaw=mk(GE.b,M.wood2,0,1.58,.2,.4,.14,.3,g);mk(GE.s,M.dark,-.13,1.95,.3,.05,.05,.05,g);mk(GE.s,M.dark,.13,1.95,.3,.05,.05,.05,g);
 mk(GE.c,M.dark,0,2.4,0,.3,.6,.3,g);mk(GE.b,M.gold,0,2.35,.3,.14,.2,.02,g);for(const x of [-.52,.52]){
 const arm=piv(g,x,1.52,0);g.arms.push(arm);mk(GE.b,M.gold,0,-.05,0,.27,.13,.29,arm);
 mk(GE.b,M.red,0,-.35,0,.23,.63,.26,arm);mk(GE.s,M.wood,0,-.72,.035,.14,.15,.15,arm)}
 g.arm=g.arms[1];return g}
function mouseM(sk){const g=new THREE.Group(),c=M.gray;mk(GE.s,c,0,.45,0,.4,.38,.55,g);mk(GE.s,c,0,.6,.5,.26,.24,.3,g);
 mk(GE.s,M.pink,-.2,.95,.45,.15,.15,.04,g);mk(GE.s,M.pink,.2,.95,.45,.15,.15,.04,g);mk(GE.s,M.dark,-.09,.68,.72,.04,.04,.04,g);mk(GE.s,M.dark,.09,.68,.72,.04,.04,.04,g);
 mk(GE.b,M.scarf[sk%3],0,.62,.28,.5,.1,.14,g);mk(GE.b,M.pink,0,.3,-.7,.05,.05,.5,g);g.arm=piv(g,.3,.7,.2);
 const bow=new THREE.QuadraticBezierCurve3(new THREE.Vector3(0,-.5,.28),new THREE.Vector3(0,0,.95),new THREE.Vector3(0,.5,.28));
 const limb=new THREE.Mesh(new THREE.TubeGeometry(bow,8,.055,5,false),M.wood2);g.arm.add(limb);
 mk(GE.b,M.white,0,0,.28,.02,1,.02,g.arm);mk(GE.b,c,0,0,.25,.1,.1,.5,g.arm);return g}
function rollM(){const g=new THREE.Group();const rider=mouseM(1);rider.position.set(0,1.83,0);g.add(rider);mk(GE.b,M.red,0,1.87,0,.87,.23,.85,g);g.shell=mk(GE.i,M.iceT,0,1.1,0,1.2,1.2,1.2,g);mk(GE.s,M.core,0,1.1,0,.75,.75,.75,g);
 mk(GE.s,M.white,-.3,1.3,.7,.12,.12,.08,g);mk(GE.s,M.white,.3,1.3,.7,.12,.12,.08,g);mk(GE.s,M.dark,-.3,1.3,.78,.05,.05,.04,g);mk(GE.s,M.dark,.3,1.3,.78,.05,.05,.04,g);return g}

/* ---------- декорации ---------- */
const lamps=[],wins=[],toys=[],bulbs=[],treeLights=[],beams=[];let gate,door,tree,snowP,snowA;
const winterSkyline=new THREE.Group();sc.add(winterSkyline);
const houses=[], architecture=[], roomMeshes=[];
const timber=L(0x543e40), cream=L(0xf7dcb0), planks=L(0xae7956), glass=B(0xffcc77);
const roofBlue=L(0x344d65),pine=L(0x25515a),redBrick=L(0x9b5547),rug=L(0x914344);
function signTexture(label){
 const c=document.createElement('canvas');c.width=512;c.height=96;
 const g=c.getContext('2d');g.fillStyle='#193746';g.fillRect(0,0,512,96);
 g.strokeStyle='#e0b875';g.lineWidth=4;g.strokeRect(6,6,500,84);
 g.fillStyle='#fff0cf';g.font='bold 40px sans-serif';g.textAlign='center';g.fillText(label,256,62,475);
 return B(0xffffff,{map:new THREE.CanvasTexture(c)});
}
function cabin(name,x,z,width,depth,angle,facade,kind){
 const group=piv(sc,x,0,z);group.rotation.y=angle;
 const sn=Math.sin(angle),cs=Math.cos(angle),w=width/2,d=depth/2,h=3.65,gap=3.35;
 const house={name,x,z,hx:Math.abs(cs)*w+Math.abs(sn)*d,hz:Math.abs(sn)*w+Math.abs(cs)*d,group,roof:new THREE.Group(),sides:[],trims:[]};houses.push(house);
 group.add(house.roof);
 const box=(material,a,y,b,sx,sy,sz,parent=group)=>mk(GE.b,material,a,y,b,sx,sy,sz,parent);
 function solid(m,a,b,sx,sz,axisWall=false,height=h,cy=h/2){
  const mesh=box(m,a,cy,b,sx,height,sz);
  const wx=x+cs*a+sn*b,wz=z-sn*a+cs*b,ex=(Math.abs(cs)*sx+Math.abs(sn)*sz)/2,ez=(Math.abs(sn)*sx+Math.abs(cs)*sz)/2;
  architecture.push({x:wx,z:wz,ex,ez,height:cy+height/2,mesh});roomMeshes.push(mesh);
  if(axisWall)house.sides.push(mesh);
  return mesh;
 }
 const side=(width-gap)/2;
 if(kind==='post'||kind==='depot'){
  for(const k of [-1,1])solid(facade,k*(gap+side)/2,-d,side,.28,true);
  house.trims.push(box(cream,0,3.12,-d,gap,.36,.4));
 }else solid(facade,0,-d,width,.28,true);
 solid(facade,-w,0,.28,depth,true);solid(facade,w,0,.28,depth,true);
 for(const k of [-1,1])solid(facade,k*(gap+side)/2,d,side,.28,true);
 const lintel=box(facade,0,3.18,d,gap,.94,.28);house.trims.push(lintel);
 box(planks,0,.026,0,width,.055,depth);
 for(let i=-w+.55;i<w;i+=.7)box(timber,i,.057,0,.016,.008,depth);
 box(rug,0,.066,d*.18,2.15,.024,depth*.51);
 for(const k of [-1,1]){
  house.trims.push(box(cream,k*(gap/2+.08),1.38,d+.15,.16,2.76,.28));
  const a=k*(gap+side)/2;
  for(const face of [-1,1]){
   const b=d+face*.16;
   house.trims.push(box(timber,a,1.85,b,1.48,1.3,.09),box(glass,a,1.85,b+face*.07,1.26,1.08,.06),
    box(cream,a,1.85,b+face*.11,.08,1.12,.04),box(cream,a,1.85,b+face*.11,1.32,.08,.04));
   if(k===1)wins.push(house.trims[house.trims.length-3]);
  }
  const roof=box(roofBlue,k*(w+.36)/2,h+.53,0,w+.55,.18,depth+.85,house.roof);
  roof.rotation.z=-k*Math.atan(1.08/w);
  const snow=box(M.snow,roof.position.x,h+.66,0,w+.58,.16,depth+.88,house.roof);snow.rotation.copy(roof.rotation);
 }
 const plaque=box(signTexture(name),0,3.05,d+.22,3.4,.65,.10);house.trims.push(plaque);
 box(redBrick,w*.54,h+1,-d*.53,.62,1.75,.65,house.roof);
 box(M.snow,w*.54,h+1.89,-d*.53,.79,.1,.8,house.roof);
 const triangle=new THREE.Shape();
 triangle.moveTo(-w,0);triangle.lineTo(w,0);triangle.lineTo(0,1.1);triangle.closePath();
 const gableMesh=new THREE.ExtrudeGeometry(triangle,{depth:.15,bevelEnabled:false});
 for(const end of [-1,1])mk(gableMesh,facade,0,h,end*d-.075,1,1,1,house.roof);
 const shelf=solid(timber,-w+.85,-d+.55,1.35,.8,false,1.12,.56);
 for(let i=0;i<3;i++)box([M.red,M.gold,pine][i],shelf.position.x-.36+i*.35,1.36,-d+.55,.26,.47,.30);
 solid(planks,w-1.2,-d+1,1.85,1.18,false,1,.5);
 const tx=w-1.2,tz=-d+1;
 if(kind==='depot'){
  for(const k of [-1,1]){
   solid(timber,k*(w-1.15),.4,1.1,3.3,false,.5,.25);
   house.trims.push(box(cream,k*(w-.65),.78,.4,.1,.65,3.3));
  }
  box(roofBlue,0,3.03,d+1.4,4.8,.22,3.1,house.roof);
  mk(GE.s,glass,0,4.22,d+.22,.68,.68,.1,house.roof);
  box(timber,0,4.43,d+.34,.06,.41,.04,house.roof);
  box(timber,.12,4.23,d+.34,.28,.06,.04,house.roof);
  box(pine,tx,1.27,tz,.95,.31,.39);box(redBrick,tx-.3,1.57,tz,.29,.33,.37);
  for(const dx of [-.31,.3])mk(GE.s,M.dark,tx+dx,1.15,tz+.19,.11,.11,.07,group);
 }else if(kind==='clock'){
  box(timber,tx,1.61,tz,.79,1.23,.3);
  mk(GE.s,cream,tx,1.8,tz+.17,.32,.32,.05,group);
  box(timber,tx,1.9,tz+.225,.033,.2,.027);box(timber,tx+.075,1.8,tz+.225,.17,.035,.027);
  mk(GE.s,M.gold,tx,1.29,tz+.16,.09,.13,.04,group);
 }else if(kind==='lamp'){
  mk(GE.c,M.steel,tx,1.1,tz,.19,.15,.19,group);
  mk(GE.s,M.glow,tx,1.39,tz,.21,.31,.21,group);mk(GE.k,timber,tx,1.74,tz,.36,.24,.36,group);
 }else if(kind==='bakery'){
  for(const side of [-.4,0,.4])mk(GE.s,cream,tx+side,1.17,tz,.18,.2,.3,group);
 }else if(kind==='library'){
  for(let i=0;i<6;i++)box([pine,M.red,M.gold][i%3],tx-.55+i*.21,1.32,tz,.16,.62,.35);
 }else if(kind==='music'){
  for(let i=0;i<8;i++)box(i%3?cream:timber,tx-.6+i*.17,1.12,tz,.14,.1,.5);
 }else if(kind==='post'){
  for(let i=0;i<3;i++){
   box([cream,planks,M.wood][i],tx-.45+i*.42,1.16,tz,.39,.28,.35);
   box(redBrick,tx-.45+i*.42,1.31,tz,.055,.025,.35);
  }
 }else{
  const toy=nutM();toy.scale.setScalar(.44);toy.position.set(tx,1,tz);group.add(toy);
 }
 for(let i=0;i<9;i++)mk(GE.s,[M.glow,M.red,glass][i%3],-w+.45+i*(width-.9)/8,3.52-.18*Math.sin(i*PI/8),d+.2,.085,.11,.085,house.roof);
 if(['lamp','clock','music','library','bakery'].includes(kind)){
  const floors=kind==='clock'?8:4;
  for(const part of [...house.roof.children])part.position.y+=floors*2.4;
  for(let floor=0;floor<floors;floor++){
   const y=h+floor*2.4;
   box(facade,0,y+1.2,0,width,2.4,depth,house.roof);
   for(const side of [-1,1]){
    box(cream,0,y+.12,side*d,width,.16,.18,house.roof);
    for(let i=-1;i<=1;i++){
     const a=i*width*.31;
     box((floor+i+3)%3?glass:M.win,a,y+1.18,side*(d+.08),1.22,1.13,.1,house.roof);
     box(timber,a,y+1.18,side*(d+.15),.07,1.15,.07,house.roof);
     if(i===0)box(roofBlue,a,y+.63,side*(d+.33),2.05,.62,.75,house.roof);
    }
   }
  }
 }
 return house;
}
function insideHouse(x,z){return houses.find(h=>Math.abs(x-h.x)<h.hx&&Math.abs(z-h.z)<h.hz)}
// Draw repeating architecture in shared batches. Original meshes retain collision geometry.
const cityBatches=[];
function batchArchitecture(){
 sc.updateMatrixWorld(true);
 const groups=new Map(),animated=new Set(wins);
 for(const h of houses)h.group.traverse(part=>{
  if(!part.isMesh||animated.has(part))return;
  const key=part.geometry.uuid+part.material.uuid;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(part);
 });
 for(const parts of groups.values()){
  if(parts.length<3)continue;
  const inst=new THREE.InstancedMesh(parts[0].geometry,parts[0].material,parts.length);
  inst.frustumCulled=false;sc.add(inst);
  parts.forEach(part=>part.layers.set(1));cityBatches.push({inst,parts});
 }
 updateBatches();
}
function updateBatches(){
 for(const {inst,parts} of cityBatches){
  let n=0;
  for(const part of parts){
   let ancestor=part;
   while(ancestor&&ancestor.visible)ancestor=ancestor.parent;
   if(!ancestor)inst.setMatrixAt(n++,part.matrixWorld);
  }
  inst.count=n;inst.instanceMatrix.needsUpdate=true;
 }
}
function districtDraw(){
 let changed=false;
 const current=insideHouse(P.x,P.z);if(current&&st==='play')award('visit:'+current.name);
 for(const h of houses){
  const overhead=view===2||!!cut;
  const cover=overhead&&Math.abs(P.x-h.x)<h.hx+.7&&P.z<h.z+h.hz+1&&P.z>h.z-h.hz-5;
  if(h.roof.visible===cover)changed=true;
  h.roof.visible=!cover;
  for(const mesh of h.sides)mesh.visible=!cover;
  for(const mesh of h.trims)mesh.visible=!cover;
 }
 if(changed)updateBatches();
 snowP.visible=!current&&ep!==3;
 const label=current?current.name:(P.z>12?'Фонарная улица':P.z<-11?'Северный квартал':'');
 if($('street').textContent!==label)$('street').textContent=label;
}
function houseHit(x,z,r,y){
 return architecture.some(o=>Math.abs(x-o.x)<o.ex+r&&Math.abs(z-o.z)<o.ez+r&&y-r<o.height);
}
function snowTexture(){
 const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 g.fillStyle='#e1eaf3';g.fillRect(0,0,128,128);
 for(let i=0;i<1700;i++){g.fillStyle=i%3?'#d5e1ec':'#f1f6fa';g.fillRect(R()*128,R()*128,1+R()*3,1)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(21,12);return t;
}

const ambientShadows=new THREE.Group();sc.add(ambientShadows);
const shadeCanvas=document.createElement('canvas');shadeCanvas.width=shadeCanvas.height=64;
const brush=shadeCanvas.getContext('2d'),gradient=brush.createRadialGradient(32,32,2,32,32,31);
gradient.addColorStop(0,'rgba(34,55,89,.46)');gradient.addColorStop(1,'rgba(34,55,89,0)');
brush.fillStyle=gradient;brush.fillRect(0,0,64,64);
const shade=B(0xffffff,{map:new THREE.CanvasTexture(shadeCanvas),transparent:true,depthWrite:false});
const plane=new THREE.PlaneGeometry(1,1);
function shadow(x,z,w,d){const m=mk(plane,shade,x,.075,z,w,d,1,ambientShadows);m.rotation.x=-PI/2;return m}
const bootShadow=shadow(0,0,1.6,1.25);
function buildWorld(){
 M.ground.map=snowTexture();
 mk(GE.b,M.ground,0,-.3,0,155,.6,92,sc);
 for(const r of ICE)mk(GE.b,M.ice,(r[0]+r[1])/2,.02,(r[2]+r[3])/2,r[1]-r[0],.06,r[3]-r[2],sc);
 for(const d of DRIFT){mk(GE.s,M.white,d[0],0,d[1],1.8,.55,1.8,sc);for(let i=0;i<3;i++)mk(GE.s,M.white,d[0]+Math.cos(i*2.1)*1.1,0,d[1]+Math.sin(i*2.1)*1.1,.6,.35,.6,sc)}
 // The five buildings share walkable thresholds and solid wall segments.
 cabin('Мастерская',-35,0,11,10,PI/2,redBrick,'toys');
 cabin('Депо · Қарағанды',0,-14,11,8,0,redBrick,'depot');
 cabin('Дом фонарщика',-21,18,9,8,PI,L(0x466e7d),'lamp');
 cabin('Почта',-21,7,10,8,0,redBrick,'post');
 cabin('Дом часовщика',35,-17,9,8,0,L(0x637a68),'clock');
 for(const s of[-1,1]){const l=mk(GE.b,M.steel,6+s*.7,5,-13,.3,10,.3,sc);l.rotation.z=-s*.14}
 mk(GE.c,M.steel,6,10,-13,1,.3,1,sc).rotation.x=PI/2;for(let i=0;i<3;i++){const b=mk(GE.s,M.bulb,5.4+i*.6,10.8,-13,.18,.18,.18,sc);bulbs.push(b)}
 cabin('Булочная',-49,23,10,9,PI,planks,'bakery');
 cabin('Читальня',-48,-20,10,8,0,pine,'library');
 cabin('Дом музыки',48,18,10,9,PI,L(0x65527e),'music');
 cabin('Часовая артель',48,-23,10,9,0,redBrick,'clock');
 const road=L(0xa9c4d7),curb=L(0xd0e1ec);
 function street(x,z,w,d){
  mk(GE.b,road,x,.003,z,w,.007,d,sc);
  for(const k of [-1,1])mk(GE.b,curb,x+(w<d?k*w/2:0),.009,z+(w>=d?k*d/2:0),w<d?.16:w,.008,w<d?d:.16,sc);
 }
 street(-24,12,62,3);street(-34,-8,44,4);street(-54,2,4,23);street(-12,2,3,22);
 street(-22,0,3,7);street(15,-22,58,4);street(0,-7,3,6);street(30,10,59,4);street(42,-4,4,32);
 for(const [sx,sz] of [[-43,12],[29,-22]]){
  for(const side of [-1,1])mk(GE.b,M.steel,sx+side*1.75,1.35,sz,.12,2.7,.12,sc);
  mk(GE.b,roofBlue,sx,2.72,sz,4.1,.2,1.8,sc);mk(GE.b,M.snow,sx,2.87,sz,4.15,.12,1.85,sc);
  mk(GE.b,planks,sx,.55,sz,2.7,.2,.65,sc);
 }
 for(const [sx,sz] of [[-30,12],[-4,-8],[24,8]]){
  for(const k of [-1,1])mk(GE.b,timber,sx,2.85,sz+k*5,.13,5.7,.13,sc);
  for(let j=-5;j<=5;j++)mk(GE.s,[glass,M.red,M.glow][(j+5)%3],sx,5+.026*j*j,sz+j,.12,.16,.12,sc);
 }
 for(const h of houses)shadow(h.x,h.z,2*h.hx+3,2*h.hz+3);
 // фонари
 LAMP.forEach(p=>{const g=piv(sc,p[0],0,p[1]);mk(GE.c,M.steel,0,1.8,0,.1,3.6,.1,g);const h=piv(g,0,3.6,0);const hm=mk(GE.s,M.lamp,.4,0,0,.35,.35,.35,h);mk(GE.b,M.steel,.2,.1,0,.4,.06,.06,h);lamps.push({x:p[0],z:p[1],g:h,m:hm,sw:0,v:0})});
 // ёлка
 tree=piv(sc,26,0,-9);tree.scale.setScalar(1.55);mk(GE.c,M.wood2,0,.5,0,.2,1,.2,tree);for(let k=0;k<3;k++)mk(GE.k,M.fir,0,1.6+k*1.1,0,1.6-k*.4,1.6,1.6-k*.4,tree);
 for(let i=0;i<9;i++){const a=i*2.3,b=mk(GE.s,M.bulb,Math.cos(a)*(1.3-i*.12),1+i*.4,Math.sin(a)*(1.3-i*.12)+.2,.1,.1,.1,tree);treeLights.push(b)}
 const star=new THREE.Shape();
 for(let i=0;i<10;i++){const a=PI/2+i*PI/5,r=i%2?.23:.52;
  if(!i)star.moveTo(Math.cos(a)*r,Math.sin(a)*r);else star.lineTo(Math.cos(a)*r,Math.sin(a)*r);
 }
 star.closePath();const top=mk(new THREE.ExtrudeGeometry(star,{depth:.13,bevelEnabled:false}),M.gold,0,4.85,0,1,1,1,tree);treeLights.push(top);
 // ворота
 gate=piv(sc,-8,0,0);
 for(let z=-10;z<=10;z+=2){mk(GE.w,M.wood2,0,0,z,.5,2.9,.35,gate);mk(GE.b,M.snow,0,2.94,z,.57,.11,.42,gate)}
 for(const h of [.7,1.8])mk(GE.b,M.wood2,0,h,0,.22,.3,20,gate);
 // Lit attic windows and snowy roofs outline the route beyond the arena.
 // Fences continue on both sides of the original workshop gate.
 for(const side of [-1,1]){
  for(let i=11;i<43;i+=2)mk(GE.w,M.wood2,-8,0,side*i,.4,2.55,.29,sc);
  for(const y of [.65,1.68])mk(GE.b,M.wood2,-8,y,side*26,.2,.22,32,sc);
 }
 for(let j=0;j<18;j++){const x=51+(j%3)*2,z=-23+j*2.8;
  mk(GE.k,M.fir,x,1.8,z,1,3.6,1,winterSkyline);mk(GE.k,M.snow,x,2.9,z,.74,2.1,.74,winterSkyline)}
 
 // прожекторы
 ZONE.forEach((q,i)=>{const bm=B(0xfff0a0,{transparent:true,opacity:.16,depthWrite:false});const g=new THREE.Group();mk(GE.k,bm,q.x,5,q.z,q.r,10,q.r,g);mk(GE.c,B(0xfff0a0,{transparent:true,opacity:.22,depthWrite:false}),q.x,.05,q.z,q.r,.05,q.r,g);g.visible=false;sc.add(g);beams.push(g)});
 // метель
 snowA=new Float32Array(240*3);for(let i=0;i<240;i++){snowA[i*3]=(R()-.5)*50;snowA[i*3+1]=R()*14;snowA[i*3+2]=(R()-.5)*34}
 const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(snowA,3));snowP=new THREE.Points(ge,new THREE.PointsMaterial({size:.16,color:0xffffff,transparent:true,opacity:.85}));snowP.frustumCulled=false;sc.add(snowP)}
buildWorld();
// The mine occupies a separate playable area beyond the surface district.
const mine=piv(sc,0,0,0), coal=L(0x252832), seam=L(0x475060);
const lava=B(0xff6329), hot=B(0xffc14b), velvet=L(0x913d64);
const mineBox=(m,x,y,z,w,h,d)=>mk(GE.b,m,x,y,z,w,h,d,mine);
mineBox(coal,161,-.4,0,12,.8,24);mineBox(coal,180,-.4,0,20,.8,24);
mineBox(lava,168.5,-1.3,0,3.3,.18,24);
for(let k=-11;k<=11;k+=2)mineBox(hot,168.4+.4*Math.sin(k),-1.19,k,1.9,.08,.18);
for(let x=166.6;x<170.5;x+=.48)mineBox(timber,x,-.02,0,.43,.18,4.4);
for(const z of [-12,12]){
 mineBox(coal,172,3,z,37,6,.8);
 for(let i=0;i<25;i++)mk(GE.i,i%3?coal:seam,155+i*1.4,1.1+Math.sin(i)*.7,z*.96,1.4,.9,.75,mine);
}
for(const x of [155,190])mineBox(coal,x,3,0,.7,6,24);
for(const x of [157,163,173,183]){
 for(const z of [-9,9])mineBox(timber,x,3,z,.5,6,.5);
 mineBox(timber,x,6,0,.6,.45,18.6);mk(GE.s,glass,x,5.55,0,.27,.4,.27,mine);
}
for(const [x,z] of [[174,-8],[179,8],[185,-8]])mk(GE.s,M.snow,x,.06,z,2.1,.62,1.7,mine);
const prison={x:181,z:-5}, throne={x:185,z:3};
const cage=piv(mine,prison.x,0,prison.z);
for(let k=-1.5;k<=1.5;k+=.75)for(const side of [-1,1]){
 mk(GE.b,M.iceT,k,1.52,side*1.5,.17,3,.17,cage);
 mk(GE.b,M.iceT,side*1.5,1.52,k,.17,3,.17,cage);
}
mk(GE.b,M.iceT,0,3.1,0,3.4,.28,3.4,cage);
const crackMark=mk(GE.b,M.glow,-1.57,1.55,0,.12,1.4,.12,cage);crackMark.rotation.x=.35;
function princessModel(){
 const g=new THREE.Group();mk(GE.k,L(0x609cb3),0,.78,0,.64,1.56,.64,g);
 mk(GE.s,M.wood,0,1.75,0,.34,.4,.32,g);mk(GE.c,M.gold,0,2.12,0,.27,.19,.27,g);
 for(const k of [-1,1])mk(GE.b,cream,k*.39,1.13,0,.18,.57,.2,g);
 return g;
}
const princess=princessModel();mine.add(princess);princess.position.set(prison.x,0,prison.z);
const sled=piv(sc,-21,0,0);mk(GE.b,redBrick,0,.4,0,2,.3,1.1,sled);
for(const z of [-.53,.53])mk(GE.b,M.steel,0,.17,z,2.6,.13,.13,sled);
const passenger=princessModel();sled.add(passenger);passenger.position.y=.43;
for(const z of [-.65,.65]){const escort=mouseM(0);escort.position.set(1.8,0,z);escort.rotation.y=PI/2;sled.add(escort)}
mineBox(velvet,throne.x,.86,throne.z,3,1.65,3);mineBox(coal,throne.x+1.25,2.5,throne.z,.65,5,3.6);
for(const z of [-1.5,1.5])mineBox(M.gold,throne.x,1.7,throne.z+z,3.4,.32,.28);
const lift=piv(sc,5,0,-7);
mk(GE.b,M.steel,0,.08,0,3.7,.15,3.7,lift);
for(const x of [-1.7,1.7])for(const z of [-1.7,1.7])mk(GE.b,M.steel,x,2,z,.15,4,.15,lift);
mk(GE.b,signTexture('Шахта · Көтергіш'),0,3.8,1.8,3.5,.68,.12,lift);
const ram=mk(GE.i,M.snow,-19,.8,0,.8,.8,.8,sc);
const butterflies=[];
for(let i=0;i<24;i++){
 const g=piv(sc,0,0,0),wings=[];
 for(const k of [-1,1]){let wing=piv(g,0,0,0);mk(GE.s,[glass,velvet,M.gold][i%3],k*.18,0,0,.22,.055,.17,wing);wings.push(wing)}
 butterflies.push({g,wings});g.visible=false;
}
const glowLight=new THREE.PointLight(0xff8c3a,1.5,24);glowLight.position.set(168.5,1.6,0);mine.add(glowLight);
// A luminous silhouette marks the captive; amber light reveals the throne beyond it.
const iceGlow=new THREE.PointLight(0x82deff,1.8,13);
iceGlow.position.set(prison.x-1,3,prison.z);mine.add(iceGlow);
const crownLight=new THREE.PointLight(0xffbd78,2.1,17);
crownLight.position.set(throne.x-3,5,throne.z+1);mine.add(crownLight);
const haloCanvas=document.createElement('canvas');haloCanvas.width=haloCanvas.height=64;
const hc2=haloCanvas.getContext('2d'),grad=hc2.createRadialGradient(32,32,0,32,32,32);
grad.addColorStop(0,'rgba(255,234,175,0.93)');grad.addColorStop(.23,'rgba(255,188,92,.35)');grad.addColorStop(1,'rgba(255,170,62,0)');
hc2.fillStyle=grad;hc2.fillRect(0,0,64,64);
const haloMat=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(haloCanvas),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
for(const z of [-3,3]){const torch=piv(mine,throne.x+.75,0,throne.z+z);
 mk(GE.c,M.gold,0,1.4,0,.15,2.8,.15,torch);
 mk(GE.i,hot,0,3.05,0,.32,.75,.32,torch);
 const halo=new THREE.Sprite(haloMat);halo.position.y=3.2;halo.scale.setScalar(2.9);torch.add(halo);}
const ribbons=new THREE.Group();mine.add(ribbons);
const rayMat=B(0xffdb8a,{transparent:true,opacity:.54,depthWrite:false,blending:THREE.AdditiveBlending});
const rayMesh=mk(GE.c,rayMat,0,0,0,.075,1,.075,ribbons);
const rayStart=new THREE.Vector3(),rayEnd=new THREE.Vector3(),rayAxis=new THREE.Vector3(0,1,0);
function updateThroneLight(t){
 ribbons.visible=freed&&!!E.boss&&mine.visible;
 if(!ribbons.visible)return;
 rayStart.copy(princess.position);rayStart.y=1.6;rayEnd.set(throne.x,3,throne.z).sub(rayStart);
 rayMesh.position.copy(rayStart).addScaledVector(rayEnd,.5);rayMesh.scale.y=rayEnd.length();
 rayMesh.quaternion.setFromUnitVectors(rayAxis,rayEnd.normalize());rayMat.opacity=.48+.12*Math.sin(t*7);
}
const snowMeshes=[];let roofSnowGone=false;sc.traverse(o=>{if(o.isMesh&&[M.snow,M.white,M.ice].includes(o.material)&&o.parent===sc&&o!==ram)snowMeshes.push(o)});
function daylight(v){
 M.ground.color.setRGB(.71-.45*v,.77+.04*v,.9-.59*v);
 M.snow.color.setRGB(.93-.66*v,.95-.32*v,1-.64*v);
 for(const o of snowMeshes)o.visible=v<.88;
 if(roofSnowGone!==(v>.82)){roofSnowGone=v>.82;
  for(const h of houses)h.roof.traverse(o=>{if(o.material===M.snow)o.visible=!roofSnowGone});
  updateBatches();
 }
 sc.background.set(ep===3&&!v?0x271d27:0x1b1740).lerp(new THREE.Color(0x98dcfa),v);sc.fog.color.copy(sc.background);
 butterflies.forEach(({g,wings},i)=>{g.visible=v>.05;if(!g.visible)return;
  const t=performance.now()*.001,iA=i*2.4;g.position.set(P.x+Math.cos(iA+t*.43)*(2+i%5),1+v*2+Math.sin(t+i)*.7,P.z+Math.sin(iA+t*.43)*(2+i%5));
  wings.forEach((w,k)=>w.rotation.z=(k?1:-1)*Math.sin(t*13+i)*.9);
 });
}
function kingModel(){
 const g=new THREE.Group();g.crowns=[];g.heads=[];mk(GE.b,M.red,0,1.7,-.85,2.6,3,.14,g);mk(GE.b,M.pink,0,.3,-1.7,.14,.14,1.6,g);mk(GE.s,velvet,0,1.65,0,1.35,1.4,1.1,g);
 for(const k of [-1,0,1]){
  const h=piv(g,k*.83,3.1+(k===0?.42:0),0);mk(GE.s,M.gray,0,0,0,.54,.52,.5,h);
  mk(GE.s,M.gray,0,-.1,.41,.31,.25,.37,h);mk(GE.s,M.pink,0,-.06,.75,.1,.1,.08,h);
  for(const e of [-1,1]){mk(GE.s,M.pink,e*.41,.34,-.04,.22,.23,.09,h);mk(GE.s,M.dark,e*.19,.08,.44,.065,.075,.055,h)}
  const cr=piv(h,0,0,0);mk(GE.c,M.gold,0,.51,0,.31,.19,.31,cr);for(const e of [-1,0,1])mk(GE.k,M.gold,e*.17,.67,0,.095,.24,.095,cr);g.crowns.push(cr);g.heads.push(h);
 }
 g.shell=mk(GE.i,M.iceT,0,1.85,0,1.62,1.62,1.34,g);return g;
}

batchArchitecture();
/* ---------- частицы и следы ---------- */
const PT=[],MK=[];let pi=0,mi=0;
for(let i=0;i<110;i++){const o=mk(GE.b,M.snow,0,-9,0,.12,.12,.12,sc);o.visible=false;PT.push({o,vx:0,vy:0,vz:0,l:0})}
for(let i=0;i<50;i++){const o=mk(GE.b,M.mark,0,.05,0,1,.02,1,sc);o.visible=false;MK.push(o)}
function burst(x,y,z,col,n,sp=3){for(let i=0;i<n;i++){const p=PT[pi=(pi+1)%PT.length];p.o.material=col;p.o.position.set(x,y,z);p.vx=(R()-.5)*sp;p.vy=R()*sp;p.vz=(R()-.5)*sp;p.l=.7;p.o.visible=true}}
// Retain a bounded history of paired heel and sole impressions.
const trackLimit=680,stamp=new THREE.Object3D();
const soles=new THREE.InstancedMesh(GE.s,L(0x8fa5bb),trackLimit),heels=new THREE.InstancedMesh(GE.b,L(0x8098b0),trackLimit);
for(const batch of [soles,heels]){batch.count=0;batch.frustumCulled=false;batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);sc.add(batch)}
let footCount=0;
function footprint(x,z,a,side){
 const i=footCount++%trackLimit;
 const px=x+Math.cos(a)*side*.16,pz=z-Math.sin(a)*side*.16;
 function set(batch,offset,length){
  stamp.position.set(px+Math.sin(a)*offset,.012,pz+Math.cos(a)*offset);
  stamp.rotation.set(0,a,0);stamp.scale.set(.13,.014,length);stamp.updateMatrix();
  batch.setMatrixAt(i,stamp.matrix);batch.count=Math.min(trackLimit,footCount);batch.instanceMatrix.needsUpdate=true;
 }
 set(soles,.08,.16);set(heels,-.12,.115);
}

function mark(x,z,w,a){const o=MK[mi=(mi+1)%MK.length];o.position.set(x,.06,z);o.scale.set(w,.02,.5);o.rotation.y=a;o.visible=true}
/* ---------- звук ---------- */
const bkey=k=>k==='normal'?'wsb':'wsb_'+k;let ac,mg,muted=false,best=0;try{best=+localStorage.getItem(bkey('easy'))||0;muted=localStorage.getItem('wsm')=='1'}catch(e){}
const mf=m=>440*Math.pow(2,(m-69)/12);
function tone(f,d,ty,v,t0,f2,pan){if(!ac||muted)return;const t=ac.currentTime+(t0||0),o=ac.createOscillator(),n=ac.createGain();o.type=ty||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);n.gain.setValueAtTime(v||.2,t);n.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(n);if(pan!=null&&ac.createStereoPanner){const sp=ac.createStereoPanner();sp.pan.value=cl(pan,-1,1);n.connect(sp);sp.connect(mg)}else n.connect(mg);o.start(t);o.stop(t+d+.05)}
function warn(x,z){if(!ac||muted)return;const a=Math.atan2(x-P.x,z-P.z)-yaw,pn=view===2?0:-Math.sin(a);tone(880,.12,'square',.1,0,1200,pn);tone(880,.12,'square',.1,.15,1200,pn)}
function nz(d,v,fq){if(!ac||muted)return;const b=ac.createBuffer(1,ac.sampleRate*d|0,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=R()*2-1;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),n=ac.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=fq;n.gain.setValueAtTime(v,ac.currentTime);n.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);s.connect(f);f.connect(n);n.connect(mg);s.start()}
const SF={throw:()=>nz(.12,.15,2500),thud:()=>{nz(.15,.3,700);tone(120,.1,'sine',.2,0,60)},hit:()=>{tone(700,.12,'square',.15,0,300);nz(.1,.2,3000)},wall:()=>{nz(.25,.25,1500);tone(260,.2,'triangle',.25,0,120)},brk:()=>{nz(.5,.5,900);tone(110,.3,'square',.15,0,50)},dash:()=>nz(.3,.2,1800),crank:()=>tone(180+R()*40,.08,'sawtooth',.06),hurt:()=>tone(300,.35,'sawtooth',.3,0,80),tink:()=>tone(1800,.1,'triangle',.12),no:()=>tone(150,.15,'square',.12),roar:()=>{tone(90,.7,'sawtooth',.25,0,50);nz(.5,.2,500)},on:()=>{tone(200,.6,'triangle',.25,0,800);nz(.6,.15,3000)},win:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,.7,'triangle',.25,i*.15))};
const sfx=n=>{if(ac)SF[n]()};
const MEL=[0,4,7,9,7,4,0,-1,2,5,9,12,9,5,2,-1,0,4,7,12,11,9,7,4,5,4,2,4,0,-1,-1,-1];let wind,windG;
function audio(){if(ac){ac.resume();return}try{ac=new(window.AudioContext||window.webkitAudioContext)();mg=ac.createGain();mg.gain.value=muted?0:vol;mg.connect(ac.destination);
 const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=R()*2-1;wind=ac.createBufferSource();wind.buffer=b;wind.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=500;f.Q.value=.6;windG=ac.createGain();windG.gain.value=.06;wind.connect(f);f.connect(windG);windG.connect(mg);wind.start();
 let i=0,nt=ac.currentTime+.3;setInterval(()=>{while(nt<ac.currentTime+.6){const m=MEL[i%32],d=nt-ac.currentTime,fest=st=='win';
  if(m>=0&&(fest||i%2==0||combat()))tone(mf(72+m),1.2,'sine',fest?.2:.12,d),tone(mf(72+m)*2.76,.4,'sine',.03,d);
  if(i%8==0)tone(mf(48+[0,5,7,5][(i/8|0)%4]),1.8,'sine',.1,d);
  if(!fest&&combat()&&i%2==0){tone(90,.2,'sine',.25,d,45);if(i%4==2)nz(.05,.06,6000)}nt+=.4;i++}},120)}catch(e){ac=null}}
/* ---------- состояние ---------- */
let st='menu',P,WL=[],PJ=[],BL=[],E={mice:[],rolls:[],boss:null},orb=null,ep=0,stage=0,time=0,hits=0,kills=0,shake=0,cut=null,fails=0,genP=0,genOn=0,gateOpen=0,orbHits=0,orbT=0,toastT=0,shown={},K={},eDown=0,jx=0,jz=0,touch=matchMedia('(pointer:coarse)').matches,chg=-1,mx=0,my=0,aim={x:0,z:0},acc=0,cx=0,cz=0,last=0,lit=0,doorA=0,ho=0;
const combat=()=>st=='play'&&(E.mice.length||E.rolls.length||E.boss);
const nutP=nutM();sc.add(nutP);
const clr=a=>{a.forEach(o=>sc.remove(o.m));a.length=0};
function hint(t,k){
 if(touch){
  const id=({aim:'bT',wallh:'bW',roll:'bD',genh:'bE',orbd:'bE'})[k];
  if(id){const b=$(id);b.animate?.([{outline:'3px solid #ffd562'},{outline:'3px solid transparent'}],{duration:650,iterations:4})}
  t=t.replace(/Короткий клик/g,'Кнопка «Бросок»').replace(/Пробел/g,'«Рывок»').replace(/\bQ\b/g,'«Стена»').replace(/\bE\b/g,'«Действие»').replace(/WASD/g,'джойстик').replace(/ЛКМ/g,'«Бросок»')
 }if(k){if(shown[k])return;shown[k]=1}$('toast').textContent=t;$('toast').classList.add('on');toastT=3.2}
function setObj(t){t=(ep===3?'Уровень 2 · ':'Уровень 1 · ')+t.replace(/^[IVX]+ · /,'');$('obj').textContent=touch?t.replace(/\bE\b/g,'«Действие»'):t}
let quickMode='',sens=1,vol=.7,shotsN=0,wallsN=0,pw=0,dying=null,dlift=null,fxA=0,fxC='#000';try{sens=+localStorage.getItem('wss')||1;vol=+localStorage.getItem('wsv')||.7}catch(e){}

let cellOpen=false,stormTime=0,freed=false,rolling=false,descent=0,summer=0;
const badges={yard:'Двор освобождён',road:'Баррикада разбита',light:'Подъёмник вызван',rescue:'Принцесса освобождена',king:'Три короны пали',tree:'В город пришло лето'};
let earned=new Set();
try{earned=new Set(JSON.parse(localStorage.getItem('ws-three-crowns-journal')||'[]'))}catch{}
function award(id){
 if(quickMode||earned.has(id))return;earned.add(id);
 try{localStorage.setItem('ws-three-crowns-journal',JSON.stringify([...earned]))}catch{}
}
function openJournal(){
 const items=Object.entries(badges).concat(houses.map(h=>['visit:'+h.name,h.name]));
 $('entries').replaceChildren(...items.map(([id,title])=>{
  const line=document.createElement('li');line.textContent=(earned.has(id)?'✓  ':'○  ')+title;return line;
 }));
 $('journal').showModal();
}
document.querySelectorAll('[data-journal]').forEach(b=>b.onclick=openJournal);
$('closeJournal').onclick=()=>$('journal').close();
function reset(n){dying=null;if(!dlift||dlift.d){}fxA=dlift&&!dlift.d?fxA:0;slamRing.visible=false;cellOpen=false;stormTime=0;footCount=soles.count=heels.count=0;for(const mark of MK)mark.visible=false;opening=0;stride=stepFront=stepSide=0;clearControls();E.rolls.forEach(r=>sc.remove(r.m.ln));clr(WL);clr(PJ);clr(BL);clr(E.mice);clr(E.rolls);if(E.boss){sc.remove(E.boss.m);E.boss=null}if(orb){sc.remove(orb.m);orb=null}
 ep=n;stage=0;cut=null;genP=0;genOn=0;gateOpen=n>=2;ZONE.forEach(q=>q.on=0);lit=n>=2;
 freed=false;rolling=false;descent=summer=0;daylight(0);opening=0;shown={};
 const underground=n===3;mine.visible=underground;prisonReset();
 BX.splice(0,2,...(underground?[155.5,189.5]:[-66,69]));BZ.splice(0,2,...(underground?[-11.5,11.5]:[-42,42]));
 P={x:EPS[n][2],z:0,vx:0,vz:0,hp:DF.hp,inv:1.2,dc:0,dt:0,fx:1,fz:0,stock:DF.stock,thr:0,cr:0,tn:0};
 cx=P.x;cz=P.z;yaw=PI/2;pitch=-.06;gate.position.y=gateOpen?4:0;ram.visible=n===1;ram.position.set(-20,.85,0);ram.scale.setScalar(.85);
 sled.visible=n===0;setObj(EPS[n][1]);$('lose').classList.add('hid');
 if(n===1)squad([[-13,-4],[-12,4]]);
 if(n===2)squad([[4,5],[8,-5],[-2,-8]]);
 if(underground){spawnBoss();squad([[174,3],[180,-8],[182,7]])}
}
function prisonReset(){mine.add(princess);cage.visible=true;princess.position.set(prison.x,0,prison.z)}

/* ---------- вступление: похищение ---------- */
const fxE=$('fx');let intro=null,introDone=false;const introKing=kingModel();introKing.scale.setScalar(1.25);introKing.rotation.y=PI/2;introKing.visible=false;sc.add(introKing);
const skipB=$('skipI'),icam=new THREE.Vector3(),itgt=new THREE.Vector3();
function startIntro(){intro={t:0};introDone=false;sled.visible=true;sled.position.set(-21,0,0);introKing.visible=true;introKing.position.set(-18.6,0,-1.6);P.x=-29.6;P.z=0;cx=P.x;cz=P.z;P.fx=1;P.fz=0;skipB.classList.remove('hid');hint('Принцесса: «Помогите! Щелкунчик!»','i1')}
function endIntro(){if(!intro)return;intro=null;introDone=true;introKing.visible=false;sled.visible=false;skipB.classList.add('hid');P.x=EPS[0][2];P.z=0;cx=P.x;cz=P.z;P.fx=1;P.fz=0;yaw=PI/2;pitch=-.06;stepFront=stepSide=0;opening=0;hint('Король убегает к шахте! За ним — WASD, мышь — обзор','chase');lockMouse()}
function introStep(dt){const t=intro.t+=dt;
 if(t<3.2){P.x=Math.min(-27.5,P.x+3.4*dt);stepFront=1;stride+=dt*9}else{stepFront=0}
 if(t>2.6&&t<2.7)hint('Король хватает принцессу и бежит к шахте!','i2');
 const run=Math.max(0,t-3.2);sled.position.x=-21+run*run*1.4+run*2;introKing.position.set(sled.position.x+2.4,Math.abs(Math.sin(t*8))*.12,-1.6+(t>3.2?1.6:0));introKing.rotation.y=PI/2;
 if(t>4.2&&t<4.3)hint('Щелкунчик: «Я спасу тебя!»','i3');
 if(t>=7)endIntro()}
function introCam(){const t=intro.t,a=cl((t-5.8)/1.5,0,1),e=a*a*(3-2*a);
 const k=cl(t/3.2,0,1);icam.set(-25.5+k*1.5+Math.max(0,t-3.2)*2.2,2.1+k*.4,5-k*1.2);
 itgt.set(sled.position.x+1,1.5,0);
 const eye=new THREE.Vector3(EPS[0][2],1.85,0),fw=new THREE.Vector3(EPS[0][2]+6,1.7,0);
 icam.lerp(eye,e);itgt.lerp(fw,e);cam.position.copy(icam);cam.lookAt(itgt);cam.updateMatrixWorld()}
skipB.onclick=e=>{e.stopPropagation();endIntro()};
function setDiff(k){DF=DIFFS[k];diffKey=k;try{best=+localStorage.getItem(bkey(k))||0}catch(e){best=0}document.querySelectorAll('.df').forEach(b=>{const on=b.dataset.d===k;b.classList.toggle('on',on);b.setAttribute('aria-checked',on)});$('play').textContent='Играть · '+DF.n;$('lsd').textContent='Сложность: '+DF.n}
function startRun(){setDiff('easy');newGame();quickMode='run';lockMouse()}
function newGame(){quickMode='';view=0;edgeX=edgeY=0;resize();lockWanted=true;yaw=PI/2;pitch=-.07;time=0;hits=0;kills=0;shotsN=0;wallsN=0;pw=0;reset(0);st='play';['menu','win','pause','lose'].forEach(i=>$(i).classList.add('hid'));startIntro()}
/* ---------- враги ---------- */
function spawnMouse(x,z){const m=mouseM(E.mice.length);m.position.set(x,0,z);sc.add(m);E.mice.push({m,x,z,vx:0,vz:0,hp:DF.mhp,cd:(1.4+R())*DF.cd,w:0,sd:R()<.5?1:-1,sdT:2,fl:0,kx:0,kz:0});burst(x,.5,z,M.snow,10)}
function spawnRoller(x,z,armor){const m=rollM();m.position.set(x,0,z);sc.add(m);const ln=new THREE.Mesh(GE.w,M.line);ln.visible=false;sc.add(ln);m.ln=ln;E.rolls.push({m,x,z,vx:0,vz:0,hp:3,armor:armor==null?1:armor,s:'seek',t:0,dx:1,dz:0,stun:0,fl:0,sp:0});burst(x,1,z,M.snow,12)}
function spawnBoss(){const m=kingModel();m.position.set(throne.x,1,throne.z);sc.add(m);E.boss={m,x:throne.x,z:throne.z,t:4*DF.bt,hp:3,atk:-1,slam:0,down:0}}
function kill(m){E.mice.splice(E.mice.indexOf(m),1);sc.remove(m.m);burst(m.x,.6,m.z,M.snow,14);kills++;sfx('hit')}
function hurtP(d,fx,fz){if(P.inv>0||cut||dying||st!='play')return;P.hp-=Math.max(1,Math.round(d*DF.dm));P.inv=DF.inv;hits++;shake=.5;sfx('hurt');const l=hyp(P.x-fx,P.z-fz)||1;P.vx+=(P.x-fx)/l*8;P.vz+=(P.z-fz)/l*8;burst(P.x,1.2,P.z,M.snow,8);if(genP>0&&genP<1)genP*=.7;
 if(P.hp<=0){dying={t:0};clearControls();freeMouse()}}
function col(o,rad){const r={};
 if(ep===3&&o.x>166.6-rad&&o.x<170.5+rad&&Math.abs(o.z)>2.05-rad){
  if(o.x<166.6||o.x>170.5)o.x=o.x<168?166.6-rad:170.5+rad;
  else o.z=Math.sign(o.z)*(2.05-rad);r.s=1;
 }
 if(o.x<BX[0]+rad){o.x=BX[0]+rad;r.b=1}if(o.x>BX[1]-rad){o.x=BX[1]-rad;r.b=1}if(o.z<BZ[0]+rad){o.z=BZ[0]+rad;r.b=1}if(o.z>BZ[1]-rad){o.z=BZ[1]-rad;r.b=1}
 const cs=lamps.map(l=>[l.x,l.z,.35,l]);cs.push([GEN.x,GEN.z,.8,null]);
 for(const c of cs){const dx=o.x-c[0],dz=o.z-c[1],d=hyp(dx,dz)||1e-4,n=rad+c[2];if(d<n){o.x=c[0]+dx/d*n;o.z=c[1]+dz/d*n;if(c[3])r.lamp=c[3]}}
 for(const q of architecture){
  if(Math.abs(o.x-q.x)>=q.ex+rad||Math.abs(o.z-q.z)>=q.ez+rad)continue;
  const nx=cl(o.x,q.x-q.ex,q.x+q.ex),nz=cl(o.z,q.z-q.ez,q.z+q.ez);
  const dx=o.x-nx,dz=o.z-nz,d=hyp(dx,dz);
  if(d>=rad)continue;
  if(d>.0001){o.x+=dx/d*(rad-d);o.z+=dz/d*(rad-d)}
  else if(q.ex-Math.abs(o.x-q.x)<q.ez-Math.abs(o.z-q.z))o.x=q.x+(sgn(o.x-q.x)||1)*(q.ex+rad);
  else o.z=q.z+(sgn(o.z-q.z)||1)*(q.ez+rad);
  r.s=1;
 }
 const bx=[[-8.4,-7.6,-43,-10],[-8.4,-7.6,10,43]];if(!gateOpen)bx.push([-8.4,-7.6,-10,10]);
 for(const q of bx){const qx=cl(o.x,q[0],q[1]),qz=cl(o.z,q[2],q[3]),dx=o.x-qx,dz=o.z-qz,d=hyp(dx,dz);if(d<rad){if(d>1e-4){o.x=qx+dx/d*rad;o.z=qz+dz/d*rad}else o.x=q[1]+rad;r.s=1}}
 for(const w of WL){const rx=o.x-w.x,rz=o.z-w.z,lx=rx*w.ux+rz*w.uz,ln=rx*w.nx+rz*w.nz,pl=w.hw+rad-Math.abs(lx),pn=w.hd+rad-Math.abs(ln);
  if(pl>0&&pn>0){if(pn<pl){const s=sgn(ln)||1;o.x+=w.nx*s*pn;o.z+=w.nz*s*pn}else{const s=sgn(lx)||1;o.x+=w.ux*s*pl;o.z+=w.uz*s*pl}r.w=w}}
 return r}
const inWall=(w,x,z,rad)=>{const rx=x-w.x,rz=z-w.z;return Math.abs(rx*w.ux+rz*w.uz)<w.hw+rad&&Math.abs(rx*w.nx+rz*w.nz)<w.hd+rad};
function enemyShot(x,z,tx,tz,aimed){if(aimed){const t=(hyp(tx-x,tz-z)||1)/DF.as;tx+=P.vx*t*DF.lead;tz+=P.vz*t*DF.lead;if(DF.spread){const a=(R()*2-1)*DF.spread,c=Math.cos(a),sn=Math.sin(a),ax=tx-x,az=tz-z;tx=x+ax*c-az*sn;tz=z+ax*sn+az*c}}const d=hyp(tx-x,tz-z)||1,m=mk(GE.k,M.pb,x,1.4,z,.13,1.1,.13,sc);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3((tx-x)/d,0,(tz-z)/d));PJ.push({x,z,vx:(tx-x)/d*DF.as,vz:(tz-z)/d*DF.as,own:0,l:26/DF.as,m})}
function wallDmg(w,d){
 if(!w.dent){w.dent=mk(GE.i,M.mark,0,.65,0,.21,.14,1.04,w.m)}w.hp-=d;w.hit=.2;burst(w.x,1,w.z,M.snow,5)}
function mice(dt){for(const m of E.mice){const dx=P.x-m.x,dz=P.z-m.z,d=hyp(dx,dz)||1;let tx=0,tz=0;m.sdT-=dt;if(m.sdT<=0){m.sdT=1.5+R()*1.5;m.sd*=-1}
  if(m.w<=0){if(d>11){tx=dx/d;tz=dz/d}else if(d<6){tx=-dx/d;tz=-dz/d}else{tx=-dz/d*m.sd;tz=dx/d*m.sd}}
  m.vx+=(tx*DF.ms-m.vx)*Math.min(1,8*dt);m.vz+=(tz*DF.ms-m.vz)*Math.min(1,8*dt);m.kx*=Math.max(0,1-6*dt);m.kz*=Math.max(0,1-6*dt);
  m.x+=(m.vx+m.kx)*dt;m.z+=(m.vz+m.kz)*dt;col(m,.45);m.cd-=dt;
  if(m.w>0){m.w-=dt;m.m.arm.rotation.x=-2.2;if(m.w<=0){enemyShot(m.x,m.z,P.x,P.z,1);m.m.arm.rotation.x=0}}else if(m.cd<=0&&d<17&&d>3){m.w=DF.wu;warn(m.x,m.z);if(view!==2&&d>1&&(dx*P.fx+dz*P.fz)/d>-.3)hint(((-dz*P.fx+dx*P.fz)>0?'Справа':'Слева')+' замахнулась мышь!','side'+Math.floor(time/6));m.cd=(2.4+R()*1.2)*DF.cd}
  m.duck=Math.max(0,(m.duck||0)-dt);m.m.position.set(m.x,-m.duck*.55,m.z);m.m.rotation.y=Math.atan2(dx,dz);m.fl=Math.max(0,m.fl-dt);m.m.scale.setScalar(1+m.fl*1.2)}}
function rollers(dt){for(const r of E.rolls){const dx=P.x-r.x,dz=P.z-r.z,d=hyp(dx,dz)||1,lt=inLight(r.x,r.z);
  if(lt){r.armor=Math.max(0,r.armor-.22*dt);if(R()<.2)burst(r.x,1.5,r.z,M.drop,1,1)}r.stun=Math.max(0,r.stun-dt);r.fl=Math.max(0,r.fl-dt);
  if(r.s=='seek'){if(r.stun<=0){if(d>9){r.vx=dx/d*2.5;r.vz=dz/d*2.5;r.x+=r.vx*dt;r.z+=r.vz*dt}r.t+=dt;if(d<15&&r.t>1.5){r.s='wind';r.t=1.1}}}
  else if(r.s=='wind'){r.t-=dt;r.dx=dx/d;r.dz=dz/d;r.m.position.y=-.1*Math.sin(r.t*30)*.3;mark(r.x+(R()-.5)*.5,r.z+(R()-.5)*.5,.3,0);
   const L2=14;r.m.ln.visible=true;r.m.ln.scale.set(1.2,.02,L2);r.m.ln.position.set(r.x+r.dx*L2/2,.07,r.z+r.dz*L2/2);r.m.ln.rotation.y=Math.atan2(r.dx,r.dz);
   if(r.t<=0){r.s='dash';r.sp=15;r.m.ln.visible=false;r.t=0;sfx('roar')}}
  else if(r.s=='dash'){const ice=onIce(r.x,r.z);r.sp=Math.max(0,r.sp-(ice?2:9)*dt);r.x+=r.dx*r.sp*dt;r.z+=r.dz*r.sp*dt;r.m.shell.rotation.x+=r.sp*dt*.5;r.t+=dt;if(r.t%.2<dt)mark(r.x,r.z,.9,Math.atan2(r.dx,r.dz)+PI/2);
   if(hyp(r.x-P.x,r.z-P.z)<1.4)hurtP(1,r.x,r.z);
   const c=col(r,1.1);if(c.w){c.w.hp=0;c.w.hit=.3;burst(c.w.x,1,c.w.z,M.snow,16);sfx('brk');r.sp=0;r.stun=1.6;r.s="seek";r.t=0}
   if(c.lamp){r.s='seek';r.stun=2.6;r.t=0;r.sp=0;const l=c.lamp;l.v=3.2;burst(l.x,3.4,l.z,M.snow,26,5);sfx('brk');shake=.4;hint('Катун врезался! Сейчас он уязвим','crash')}
   else if(c.b||c.s){r.s='seek';r.stun=2;r.t=0;r.sp=0;burst(r.x,1,r.z,M.snow,14,4);sfx('brk')}
   if(r.sp<1.5){r.s='seek';r.t=-.5}}
  col(r,1.1);r.m.position.set(r.x,0,r.z);if(r.s!='dash')r.m.rotation.y=Math.atan2(dx,dz);
  r.m.scale.y=r.s==="wind"?.85+.06*Math.sin(r.t*18):1;if(r.s==="wind")r.m.shell.rotation.x+=dt*5; r.m.shell.scale.setScalar((.35+.85*r.armor)*(1+r.fl));r.m.shell.material=r.armor<.4||r.stun>0?M.iceT:M.iceT}}

function pStep(dt){
 const oldX=P.x,oldZ=P.z;
 let [ix,iz]=travel();const l=hyp(ix,iz);if(l>1){ix/=l;iz/=l}
 P.inv=Math.max(0,P.inv-dt);P.dc=Math.max(0,P.dc-dt);P.dt=Math.max(0,P.dt-dt);P.thr=Math.max(0,P.thr-dt*4);
 const nearG=ep===2&&!genOn&&hyp(P.x-GEN.x,P.z-GEN.z)<3,crank=nearG&&eDown&&!cut;P.cr=crank;
 if(crank){ix=iz=0;genP+=dt/(quickMode==='run'?Math.min(DF.crank,2):DF.crank);if(R()<.3)sfx('crank');if(genP>=1){award('light');genOn=1;sfx('on');hint('Подъёмник здесь! Войди под вывеску у копра');setObj('III · Войди в подъёмник под копром')}}
 const ice=onIce(P.x,P.z),a=P.dt>0?0:ice?1.6:14,sp=7,k=1-Math.exp(-a*dt);
 P.vx+=(ix*sp-P.vx)*k;P.vz+=(iz*sp-P.vz)*k;P.x+=P.vx*dt;P.z+=P.vz*dt;col(P,.45);
 const dx=P.x-oldX,dz=P.z-oldZ,dist=hyp(dx,dz),blend=1-Math.exp(-14*dt);
 const previousStride=stride;stride+=dist*2.55;
 if(ep!==3&&!ice&&Math.floor(stride/PI)!==Math.floor(previousStride/PI)){
  nz(.042,.045,620);
  if(!insideHouse(P.x,P.z))footprint(P.x,P.z,Math.atan2(dx,dz),footCount%2?1:-1);
 }
 stepFront+=(cl((dx*P.fx+dz*P.fz)/(7*dt),-1,1)-stepFront)*blend;
 stepSide+=(cl((dx*P.fz-dz*P.fx)/(7*dt),-1,1)-stepSide)*blend;
 if(P.cr){crankAngle+=dt*8;crankHandle.rotation.z=crankAngle}

 if((inDrift(P.x,P.z)||ep===3&&P.x>172&&Math.abs(P.z)>5)&&P.stock<DF.stock)P.stock=Math.min(DF.stock,P.stock+DF.regen*dt);
 if(ice&&hyp(P.vx,P.vz)>4&&R()<.3)mark(P.x,P.z,.25,Math.atan2(P.vx,-P.vz));
 let fx=aim.x-P.x,fz=aim.z-P.z;if(view!==2){P.fx=Math.sin(yaw);P.fz=Math.cos(yaw);return}const fl=hyp(fx,fz);if(fl>.3){P.fx=fx/fl;P.fz=fz/fl}}
function aimDir(){return{x:P.fx,z:P.fz}}
function dash(){if(st!='play'||cut||P.dc>0||P.cr)return;let [ix,iz]=travel();let l=hyp(ix,iz);if(l<.2){ix=P.fx;iz=P.fz;l=1}
 P.vx=ix/l*15;P.vz=iz/l*15;P.dc=1.1;P.dt=.14;sfx('dash');burst(P.x,.3,P.z,M.snow,6,2);if(onIce(P.x,P.z))hint('На льду рывок превращается в скольжение','ice')}
function wall(){if(st!='play'||cut||P.cr)return;if(WL.length>=DF.walls){hint('Не больше '+DF.walls+' стен','w3');sfx('no');return}if(P.stock<1){hint('Мало плотного снега — найди сугроб','sn');sfx('no');return}
 const d=aimDir(),x=P.x+d.x*2.4,z=P.z+d.z*2.4,w={x,z,ux:-d.z,uz:d.x,nx:d.x,nz:d.z,hw:1.5,hd:.35,hp:DF.wallHp,mx:DF.wallHp,hit:0,age:0};
 let bad=x<BX[0]+1||x>BX[1]-1||z<BZ[0]+1||z>BZ[1]-1||(!gateOpen&&Math.abs(x+8)<2.5)||houseHit(x,z,1.48,1)||hyp(x-GEN.x,z-GEN.z)<3||lamps.some(l=>hyp(x-l.x,z-l.z)<2.2)||WL.some(o=>hyp(x-o.x,z-o.z)<2.4)||(orb&&hyp(x-orb.x,z-orb.z)<3);
 const hitC=(o,r)=>{const rx=o.x-x,rz=o.z-z;return Math.abs(rx*w.ux+rz*w.uz)<w.hw+r&&Math.abs(rx*w.nx+rz*w.nz)<w.hd+r};
 if(!bad)bad=hitC(P,.6)||E.mice.some(m=>hitC(m,.5))||E.rolls.some(r=>hitC(r,1.2))||(E.boss&&hyp(x-E.boss.x,z-E.boss.z)<3.2);
 if(bad){hint('Здесь стену не поставить','wb');sfx('no');return}
 P.stock-=1;const m=mk(GE.w,M.wall,x,0,z,3,1.6,.7,sc);m.rotation.y=Math.atan2(-w.uz,w.ux);m.scale.y=.05;w.m=m;WL.push(w);sfx('wall');burst(x,.3,z,M.snow,8);P.thr=.6}
function fire(charged){shotsN++;
 frameCamera(0);const target=castTarget().clone();
 const fx=view===2?P.fx:Math.sin(yaw),fz=view===2?P.fz:Math.cos(yaw);
 const muzzle=new THREE.Vector3(P.x-fz*.34+fx*.32,1.42,P.z+fx*.34+fz*.32);
 const distance=target.distanceTo(muzzle),dir=target.sub(muzzle).normalize(),flat=hyp(dir.x,dir.z)||1;P.thr=1;
 if(charged){BL.push({x:muzzle.x,y:muzzle.y,z:muzzle.z,vy:dir.y*16+3*Math.min(1.3,distance/16),air:true,dx:dir.x/flat,dz:dir.z/flat,sp:Math.max(.1,16*flat),r:.45,pc:0,dm:0,m:mk(GE.i,M.snow,muzzle.x,muzzle.y,muzzle.z,.45,.45,.45,sc),hit:[]});sfx('thud');hint('Ком растёт на снегу и почти не растёт на льду','ball')}
 else{const m=mk(GE.s,M.pb,muzzle.x,muzzle.y,muzzle.z,.22,.22,.22,sc);PJ.push({x:muzzle.x,y:muzzle.y,z:muzzle.z,vx:dir.x*22,vy:dir.y*22,vz:dir.z*22,own:1,l:2.2,m});sfx('throw')}
}
function release(){if(chg<0)return;const t=(performance.now()-chg)/1000;chg=-1;$('ch').style.display='none';if(st!='play'||cut||P.cr)return;
 if(t>.45){if(P.stock>=1){P.stock-=1;fire(1)}else{hint('Мало плотного снега — обычный бросок','sn');sfx('no');fire(0)}}else fire(0)}
function projs(dt){for(let i=PJ.length;i--;){const p=PJ[i];p.x+=p.vx*dt;p.z+=p.vz*dt;p.l-=dt;let dead=p.l<=0||p.x<BX[0]||p.x>BX[1]||p.z<BZ[0]||p.z>BZ[1];p.y=(p.y??1.4)+(p.vy||0)*dt;p.m.position.set(p.x,p.y,p.z);if(p.y<.08||houseHit(p.x,p.z,.18,p.y))dead=true;
  if(!dead)for(const w of WL)if(p.y<w.m.scale.y+.2&&inWall(w,p.x,p.z,.15)){wallDmg(w,1);sfx('wall');dead=1;break}
  if(!p.own&&ram.visible&&hyp(p.x-ram.position.x,p.z-ram.position.z)<ram.scale.x)dead=true;
  if(!dead&&!p.own&&hyp(p.x-P.x,p.z-P.z)<.6){hurtP(1,p.x,p.z);dead=1}
  if(p.own&&!gateOpen&&Math.abs(p.x+8)<.4&&p.y<3.2)dead=true;
  if(!dead&&p.own){for(const m of E.mice)if(hyp(p.x-m.x,p.z-m.z)<1.7)m.duck=.22;for(const m of E.mice)if(p.y<1.42&&hyp(p.x-m.x,p.z-m.z)<.7){m.hp--;m.fl=.2;m.kx=p.vx*.25;m.kz=p.vz*.25;burst(p.x,1,p.z,M.snow,6);sfx('hit');dead=1;if(m.hp<=0)kill(m);break}
   if(!dead)for(const r of E.rolls)if(p.y<2.6&&hyp(p.x-r.x,p.z-r.z)<1.3){dead=1;if(r.stun>0||r.armor<.4){r.hp--;r.fl=.15;sfx('hit');burst(p.x,1,p.z,M.iceT,8);if(r.hp<=0){E.rolls.splice(E.rolls.indexOf(r),1);sc.remove(r.m);sc.remove(r.m.ln);burst(r.x,1,r.z,M.iceT,24,5);kills++}}else{sfx('tink');hint('Броня крепка: подожди столкновения или света','armor')}break}
   if(!dead&&E.boss&&p.y<5.7&&hyp(p.x-E.boss.x,p.z-E.boss.z)<1.8){dead=true;hitKing()}}
  if(dead){sc.remove(p.m);PJ.splice(i,1)}}}
function balls(dt){for(let i=BL.length;i--;){const b=BL[i],ice=onIce(b.x,b.z);b.sp=Math.max(0,b.sp-(ice?.2:1.6)*dt);if(b.air){b.vy-=6*dt;b.y+=b.vy*dt;if(b.y<=b.r){b.air=false;b.sp=Math.min(10,b.sp);}}else b.r=Math.min(1.5,b.r+(ice?.03:.55)*dt);
 if(!b.air)b.y=b.r;b.x+=b.dx*b.sp*dt;b.z+=b.dz*b.sp*dt;b.m.position.set(b.x,b.y,b.z);b.m.scale.setScalar(b.r);b.m.rotation.x+=b.sp*dt/b.r;
  b.dm+=b.sp*dt;if(b.dm>.4){b.dm=0;mark(b.x,b.z,ice?.15:b.r*1.2,Math.atan2(b.dx,-b.dz))}
  let dead=houseHit(b.x,b.z,b.r,b.y)||b.sp<2.5||b.x<BX[0]||b.x>BX[1]||b.z<BZ[0]||b.z>BZ[1];
  if(!gateOpen&&Math.abs(b.x+8)<.4+b.r&&b.y-b.r<3.2)dead=true;
  if(!dead)for(const w of WL)if(b.y-b.r<=w.m.scale.y&&inWall(w,b.x,b.z,b.r*.6)){wallDmg(w,2);dead=1;sfx('wall');break}
  if(!dead)for(const m of E.mice.slice())if(b.y-b.r<1.45&&!b.hit.includes(m)&&hyp(b.x-m.x,b.z-m.z)<b.r+.45){b.hit.push(m);m.kx=b.dx*10;m.kz=b.dz*10;m.hp-=2;m.fl=.2;burst(m.x,1,m.z,M.snow,8);sfx('hit');if(m.hp<=0)kill(m);if(++b.pc>=2){dead=1;break}}
  if(!dead)for(const r of E.rolls.slice())if(b.y-b.r<2.65&&hyp(b.x-r.x,b.z-r.z)<b.r+1.1){dead=1;r.hp-=r.stun>0?3:2;r.fl=.2;sfx('hit');burst(r.x,1,r.z,M.iceT,10);if(r.hp<=0){E.rolls.splice(E.rolls.indexOf(r),1);sc.remove(r.m);sc.remove(r.m.ln);burst(r.x,1,r.z,M.iceT,24,5);kills++}break}
  if(!dead&&ep===3&&!cellOpen&&b.y-b.r<3.5&&hyp(b.x-prison.x,b.z-prison.z)<b.r+1.7){breakCage();dead=true}
  if(!dead&&E.boss&&b.y-b.r<5.7&&hyp(b.x-E.boss.x,b.z-E.boss.z)<b.r+1.8){hitKing();dead=true}
  if(dead){burst(b.x,.5,b.z,M.snow,10);sc.remove(b.m);BL.splice(i,1)}}}
function breakCage(){
 if(cellOpen)return;
 cellOpen=true;cage.visible=false;sfx('brk');burst(prison.x,2,prison.z,M.drop,40,5);
 setObj(touch?'Подойди к клетке и нажми «Действие»':'Подойди к клетке и нажми E');
}
function rescue(){
 freed=true;award('rescue');E.boss.m.shell.visible=false;sfx('on');
 burst(prison.x,1.5,prison.z,M.glow,28,3);setObj('IV · Броня растаяла. Последний бросок — твой!');
 hint('Принцесса растопила броню! Повернись к трону и брось снежок в короля.');
}
const slamRing=new THREE.Mesh(new THREE.RingGeometry(4.5,5,40),new THREE.MeshBasicMaterial({color:0xff5030,transparent:true,opacity:.75,side:THREE.DoubleSide}));slamRing.rotation.x=-PI/2;slamRing.visible=false;sc.add(slamRing);
const bbar=document.createElement('div');bbar.style.cssText='position:fixed;top:10px;left:50%;transform:translateX(-50%);width:40vw;max-width:420px;height:16px;border:2px solid #fff;border-radius:8px;background:#0008;z-index:15;display:none;overflow:hidden';const bfill=document.createElement('div');bfill.style.cssText='height:100%;width:100%;background:#7fd4ff';bbar.appendChild(bfill);document.body.appendChild(bbar);
function hitKing(){
 if(!freed){hint('Сосульки брони срастаются. Разбей клетку принцессы большим комом!','shield');sfx('tink');return}
 const g=E.boss;if(!g||g.down)return;g.hp--;burst(g.x,3,g.z,M.gold,25,5);shake=.6;sfx('hit');
 const c=g.m.crowns[g.hp];if(c){c.visible=false;burst(g.x,4,g.z,M.gold,12,4)}
 if(g.hp>0){hint('Корона слетела! Ещё попаданий: '+g.hp);return}
 g.down=1.8;g.m.shell.visible=false;clr(PJ);clr(E.mice);slamRing.visible=false;hint('Король падает на колени… проклятие рассеивается!');sfx('win')
}
function finishKing(){const g=E.boss;burst(g.x,2,g.z,M.gold,40,5);sc.remove(g.m);E.boss=null;kills++;award('king');clr(E.mice);cut={t:0,s:0};clearControls()}
function boss(dt){
 const g=E.boss;if(!g)return;const T=performance.now()/1000,H=g.m.heads;
 g.m.rotation.y=Math.atan2(P.x-g.x,P.z-g.z);
 H[0].rotation.y=Math.sin(T*1.2)*.5;H[1].rotation.y=Math.sin(T*.8+2)*.35;H[1].rotation.x=g.t<.9&&!g.down&&g.slam<=0?-.45:Math.sin(T*3)*.05;H[2].rotation.y=Math.sin(T*1.7+4)*.5;
 if(g.down>0){g.down-=dt;if(R()<.5)burst(g.x+(R()-.5)*2,1+R()*2.5,g.z+(R()-.5)*2,M.glow,2,2);g.m.position.y=Math.max(.4,g.m.position.y-dt*.5);g.m.scale.y=Math.max(.8,g.m.scale.y-dt*.12);if(g.down<=0)finishKing();return}
 g.t-=dt;
 if(g.slam>0){g.slam-=dt;slamRing.visible=true;slamRing.position.set(g.x,.12,g.z);slamRing.scale.setScalar((.4+.6*(1-Math.max(0,g.slam)/DF.slamT))*DF.slamR/5);
  if(g.slam<=0){slamRing.visible=false;burst(g.x,.3,g.z,M.snow,40,7);shake=.9;sfx('brk');if(hyp(P.x-g.x,P.z-g.z)<DF.slamR)hurtP(1,g.x,g.z)}}
 else if(g.t<0){g.atk=(g.atk+1)%3;g.t=(freed?2.6:3.4)*DF.bt;
  if(g.atk===0){enemyShot(g.x,g.z,P.x,P.z,1);warn(g.x,g.z)}
  else if(g.atk===1){g.slam=DF.slamT;warn(g.x,g.z)}
  else{const a=Math.atan2(P.x-g.x,P.z-g.z);for(const o of[-.35,0,.35])enemyShot(g.x,g.z,g.x+Math.sin(a+o)*10,g.z+Math.cos(a+o)*10);warn(g.x,g.z)}}
 if(freed){const dx=g.x-princess.position.x,dz=g.z-princess.position.z;
  if(hyp(dx,dz)>3){princess.position.x+=dx*dt;princess.position.z+=dz*dt}
 }
}
function squad(points){const n=Math.max(1,Math.floor(points.length*DF.cnt+.5));for(let i=0;i<n;i++){const p=points[i%points.length],k=Math.floor(i/points.length);spawnMouse(p[0]+(k?(k%2?2.4:-2.4):0),p[1]+(k?(i%2?2:-2):0))}}
function director(dt){
 opening+=dt;
 if(ep===0){
  if(introDone)sled.visible=false;else{sled.position.x=-21+Math.min(12,opening*3);sled.visible=opening<4}
  if(!stage){stage=1;squad([[-18,-3],[-14,2]]);hint('Лучники! ЛКМ — снежок, Q — укрытие.','aim')}
  else if(stage===1&&(opening>13||!E.mice.length)){if(quickMode==='run'){award('yard');reset(1);st='play';return}stage=2;stormTime=8;squad([[-20,-5],[-15,1],[-12,-4]]);hint('Подкрепление из бурана! Стена остановит стрелы.','wallh')}
  else if(stage===2&&!E.mice.length){award('yard');reset(1);st='play'}
 }else if(ep===1){
  const gap=ram.position.x-P.x;
  if(!rolling&&gap>-.15&&gap<2.35&&Math.abs(P.z-ram.position.z)<1.65&&P.vx>.2){
   ram.position.x+=Math.max(0,P.vx)*dt;ram.scale.setScalar(.85+.09*(ram.position.x+20));
   ram.position.y=ram.scale.x;ram.rotation.z-=dt*3;
   if(ram.position.x>=-13){rolling=true;hint('Лёд! Ком сам катится к воротам.')}
  }
  if(rolling){ram.position.x+=9*dt;ram.rotation.z-=dt*7;if(ram.position.x>=-8){
   burst(-8,1,0,M.wood2,45,7);sfx('brk');award('road');reset(2);st='play';
  }}
 }else if(ep===2){
  if(genP>.30&&!stage){stage=1;squad([[8,2],[4,-9]]);hint('Лучники заходят сбоку!')}
  if(genOn&&hyp(P.x-5,P.z+7)<2){descent+=dt;if(descent>=1.3&&!dlift){dlift={t:0};clearControls();sfx('on');hint('Лифт спускается в шахту…')} }
  else descent=0;
 }
}

/* ---------- ввод ---------- */
const cv=$('c');
function look(dx,dy){yaw-=dx*.003*sens;pitch=cl(pitch-dy*.003*sens,-1.15,1.1)}
function pause(){
 if(st==='play'){st='pause';clearControls();freeMouse();$('pause').classList.remove('hid')}
 else if(st==='pause'){st='play';$('pause').classList.add('hid');last=performance.now();lockMouse()}
}
addEventListener('keydown',e=>{
 if(e.repeat||$('journal').open||$('settings').open)return;
 if(intro&&(e.code==='Enter'||e.code==='Space'||e.code==='KeyE')){e.preventDefault();endIntro();return}
 if(e.code==='Escape'){if(performance.now()-escapeTime>200)pause();escapeTime=performance.now();return}
 if(st!=='play')return;audio();K[e.code]=1;
 if((e.code==='ShiftLeft'||e.code==='ShiftRight')&&view!==2&&!touch){
  e.preventDefault();
  edgeX=edgeY=0;lockWanted=!lockWanted;
  drag=null;
  if(lockWanted)lockMouse();else freeMouse();
  return;
 }
 if(e.code==='KeyV'){selectView();return}
 if(e.code==='Space'){e.preventDefault();dash()}if(e.code==='KeyQ')wall();if(e.code==='KeyE'){eDown=1;useE()}
});
addEventListener('keyup',e=>{K[e.code]=0;if(e.code==='KeyE')eDown=0});
let edgeX=0,edgeY=0;
function lockFailed(){
 locking=false;
 if(lockWanted&&view!==2&&st==='play')hint('Подведи мышь к краю окна, чтобы продолжать поворот. Shift — свободный курсор.')
}
document.addEventListener('pointerlockerror',lockFailed);
document.addEventListener('pointerlockchange',()=>{
 locking=false;const locked=document.pointerLockElement===cv;
 if(locked&&(!lockWanted||view===2||st!=='play'))freeMouse();
 if(wasLocked&&!locked&&!ignoreUnlock&&view!==2&&st==='play'){pause();escapeTime=performance.now()}
 if(!locked)ignoreUnlock=false;wasLocked=locked
});
cv.oncontextmenu=e=>e.preventDefault();
document.addEventListener('pointermove',e=>{
 if(st!=='play')return;
 if(document.pointerLockElement===cv&&view!==2){look(e.movementX,e.movementY);return}
 if(e.pointerType==='mouse'){
  mx=e.clientX;my=e.clientY;
  if(lockWanted&&view!==2&&e.target===cv){
   const edge=28;
   edgeX=cl((mx-innerWidth+edge)/edge,0,1)-cl((edge-mx)/edge,0,1);
   edgeY=cl((my-innerHeight+edge)/edge,0,1)-cl((edge-my)/edge,0,1);
   look(e.movementX,e.movementY);return
  }else{edgeX=edgeY=0}
 }
 if(drag&&drag.id===e.pointerId&&view!==2){look(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY}
});
cv.addEventListener('pointerdown',e=>{
 if(st!=='play')return;audio();mx=e.clientX;my=e.clientY;
 if(e.pointerType==='mouse'&&lockWanted&&!document.pointerLockElement)lockMouse();
 if(view!==2&&!document.pointerLockElement&&(e.pointerType!=='mouse'||!lockWanted)){drag={id:e.pointerId,x:mx,y:my};cv.setPointerCapture(e.pointerId)}
 if(e.pointerType==='mouse'){if(e.button===2)wall();else if(e.button===0)chg=performance.now()}
});
addEventListener('pointerup',e=>{if(drag?.id===e.pointerId)drag=null;if(e.pointerType==='mouse'&&e.button===0)release()});
addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)drag=null;if(e.pointerType==='mouse')chg=-1});
function useE(){if(st==='play'&&ep===3&&cellOpen&&!freed&&hyp(P.x-prison.x,P.z-prison.z)<3.3)rescue()}
addEventListener('blur',()=>{if(st==='play')pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&st==='play')pause()});
$('view').onclick=$('pauseView').onclick=selectView;$('bob').onchange=e=>bob=e.target.checked;
$('pauseMobile').onclick=pause;$('resume').onclick=pause;$('play').onclick=()=>{audio();newGame();lockMouse()};
$('showRun').onclick=()=>{audio();startRun()};$('toMenu').onclick=$('toMenu2').onclick=()=>location.reload();
function openSet(){$('settings').showModal()}$('openSet').onclick=openSet;$('setClose').onclick=()=>$('settings').close();
$('volS').value=vol*100;$('sensS').value=sens*100;$('volS').oninput=e=>{vol=e.target.value/100;if(mg&&!muted)mg.gain.value=vol;try{localStorage.setItem('wsv',vol)}catch(x){}};$('sensS').oninput=e=>{sens=e.target.value/100;try{localStorage.setItem('wss',sens)}catch(x){}};$('lowS').onchange=e=>{$('low').checked=e.target.checked;quality(e.target.checked)};
document.querySelectorAll('.df').forEach(b=>b.onclick=()=>setDiff(b.dataset.d));setDiff('easy');
$('retry').onclick=()=>{audio();if(quickMode==='run'){startRun();return}reset(ep);st='play';lockMouse()};$('again').onclick=$('again2').onclick=()=>{audio();newGame();lockMouse()};

$('snd').onclick=()=>{audio();muted=!muted;if(mg)mg.gain.value=muted?0:vol;$('snd').textContent=muted?'🔇':'🔊';try{localStorage.setItem('wsm',muted?1:0)}catch(e){}};$('snd').textContent=muted?'🔇':'🔊';
let throwFinger=null;
if(touch){$('js').style.display='block';$('tb').style.display='flex';let jid=null;const js=$('js'),kn=$('kn');
 const jm=e=>{const r=js.getBoundingClientRect();let dx=(e.clientX-r.left-r.width/2)/(r.width*.38),dz=(e.clientY-r.top-r.height/2)/(r.height*.38);const l=hyp(dx,dz);if(l>1){dx/=l;dz/=l}jx=dx;jz=dz;kn.style.transform=`translate(${dx*35}px,${dz*35}px)`};
 js.addEventListener('pointerdown',e=>{audio();jid=e.pointerId;js.setPointerCapture(jid);jm(e)});js.addEventListener('pointermove',e=>{if(e.pointerId==jid)jm(e)});
 const ju=e=>{if(e.pointerId==jid){jid=null;jx=jz=0;kn.style.transform=''}};js.addEventListener('pointerup',ju);js.addEventListener('pointercancel',ju);
 $('bT').addEventListener('pointerdown',e=>{audio();e.preventDefault();if(throwFinger||st!=='play')return;throwFinger={id:e.pointerId,x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId);chg=performance.now()});
 $('bT').addEventListener('pointermove',e=>{
  if(!throwFinger||e.pointerId!==throwFinger.id)return;
  if(view!==2)look(e.clientX-throwFinger.x,e.clientY-throwFinger.y);
  throwFinger.x=e.clientX;throwFinger.y=e.clientY;
 });
 $('bT').addEventListener('pointerup',e=>{if(throwFinger?.id===e.pointerId){throwFinger=null;release()}});
 $('bT').addEventListener('pointercancel',()=>{throwFinger=null;chg=-1});
 $('bW').addEventListener('pointerdown',e=>{audio();e.preventDefault();wall()});$('bD').addEventListener('pointerdown',e=>{audio();e.preventDefault();dash()});
 $('bE').addEventListener('pointerdown',e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);eDown=1;useE()});$('bE').addEventListener('pointerup',()=>eDown=0);$('bE').addEventListener('pointercancel',()=>eDown=0)}
const rc=new THREE.Raycaster(),v2=new THREE.Vector2();
function updAim(){if(view!==2){aim.x=P.x+Math.sin(yaw)*12;aim.z=P.z+Math.cos(yaw)*12;return}if(touch){if(ep===3&&!cellOpen&&hyp(P.x-prison.x,P.z-prison.z)<12){aim.x=prison.x;aim.z=prison.z;return}let b=null,bd=22;for(const e of[...E.mice,...E.rolls,...(E.boss?[E.boss]:[])]){const d=hyp(e.x-P.x,e.z-P.z);if(d<bd){bd=d;b=e}}
  if(b){aim.x=b.x;aim.z=b.z}else if(hyp(jx,jz)>.2){aim.x=P.x+jx*5;aim.z=P.z+jz*5}else{aim.x=P.x+P.fx*5;aim.z=P.z+P.fz*5}return}
 v2.set(mx/innerWidth*2-1,-(my/innerHeight)*2+1);rc.setFromCamera(v2,cam);const o=rc.ray.origin,d=rc.ray.direction,t=-o.y/d.y;if(t>0){aim.x=o.x+d.x*t;aim.z=o.z+d.z*t}}
/* ---------- цикл ---------- */
const aimM=mk(GE.c,B(0xffd34d),0,.08,0,.28,.03,.28,sc),aimR=mk(GE.c,B(0xffffff,{transparent:true,opacity:.35}),0,.07,0,.6,.02,.6,sc);let hc={};
const setT=(id,t)=>{if(hc[id]!==t){hc[id]=t;$(id).textContent=t}};
function step(dt){
 if(intro){introStep(dt);return}
 if(dying){dying.t+=dt;stormTime=9;fxC='#27407f';fxA=Math.min(.5,dying.t*.25);projs(dt);if(dying.t>2.8){dying=null;fxA=0;st='lose';$('lose').classList.remove('hid')}return}
 if(dlift){dlift.t+=dt;fxC='#000';fxA=dlift.t<2.2?dlift.t/2.2:Math.max(0,1-(dlift.t-2.4));if(dlift.t>2.4&&!dlift.d){dlift.d=1;reset(3);hint('Угольный зал. Найди клетку слева от трона.')}if(dlift.t>3.4){dlift=null;fxA=0}return}
 if(WL.length>pw)wallsN+=WL.length-pw;pw=WL.length;
 if(cut){
  cut.t+=dt;
  if(cut.t>1.3&&!cut.s){cut.s=1;mine.visible=false;P.x=cx=3;P.z=cz=-5;princess.position.set(4,0,-5);sc.add(princess);clr(PJ);clr(BL);clr(WL);for(const m of MK)m.visible=false;soles.count=heels.count=0;}
  if(cut.s){summer=cl((cut.t-1.3)/4,0,1);daylight(summer)}
  if(cut.t>7)endGame();return
 }

 stormTime=Math.max(0,stormTime-dt);time+=dt;pStep(dt);mice(dt);rollers(dt);boss(dt);projs(dt);if(cut)return;balls(dt);if(cut)return;director(dt);
 for(let i=WL.length;i--;){const w=WL[i];w.age+=dt;w.hit=Math.max(0,w.hit-dt);if(inLight(w.x,w.z)||ep===3&&Math.abs(w.x-168.5)<2.6){w.hp-=.9*dt;if(R()<.15)burst(w.x+(R()-.5)*2,1.2,w.z,M.drop,1,1)}
  w.m.scale.y=1.6*Math.min(1,.05+w.age*4)*Math.max(.3,w.hp/w.mx);w.m.position.x=w.x+(w.hit>0?(R()-.5)*.1:0);if(w.hp<=0){burst(w.x,.8,w.z,M.snow,18,4);sfx('brk');sc.remove(w.m);WL.splice(i,1)}}
 for(const l of lamps){l.v+=-l.sw*30*dt;l.v*=1-1.2*dt;l.sw+=l.v*dt;l.g.rotation.z=l.sw*.4}
 for(const p of PT)if(p.l>0){p.l-=dt;p.vy-=9*dt;p.o.position.x+=p.vx*dt;p.o.position.y=Math.max(.05,p.o.position.y+p.vy*dt);p.o.position.z+=p.vz*dt;if(p.l<=0)p.o.visible=false}
 shake=Math.max(0,shake-dt*1.5);ho=Math.max(0,ho-dt)}
function endGame(){award('tree');st='win';clearControls();freeMouse();const s=Math.max(100,Math.round(5000-6*time-250*hits+100*kills));if(!quickMode&&s>best){best=s;try{localStorage.setItem(bkey(diffKey),best)}catch(e){}}
 const m=Math.floor(time/60),sec=Math.floor(time%60);$('ws').textContent=`Сложность: ${DF.n}${quickMode==='run'?' (показ)':''} · Очки: ${s} · Рекорд: ${best}`;$('wl').textContent=`Время ${m}:${String(sec).padStart(2,'0')} · побеждено врагов: ${kills} · снежков брошено: ${shotsN} · стен построено: ${wallsN} · попаданий по вам: ${hits}. Очки = 5000 − 6×секунды − 250×попадания + 100×враги (не меньше 100).`;$('win').classList.remove('hid')}
const inds=[];for(let i=0;i<5;i++){const e=document.createElement('div');e.className='ind';e.textContent='▲';document.body.appendChild(e);inds.push(e)}
function indicators(){let n=0;if(view<2&&st=='play'){const th=[];E.mice.forEach(m=>m.w>0&&th.push(m));E.rolls.forEach(r=>r.s=='wind'&&th.push(r));if(E.boss&&E.boss.s=='wind')th.push(E.boss);
  for(const t of th){const a=Math.atan2(t.x-P.x,t.z-P.z)-yaw,q=((a+PI)%(2*PI)+2*PI)%(2*PI)-PI;if(Math.abs(q)>.6&&n<inds.length){const R2=Math.min(innerWidth,innerHeight)*.36,e=inds[n++];e.style.display='block';e.style.left=(innerWidth/2-Math.sin(q)*R2)+'px';e.style.top=(innerHeight/2-Math.cos(q)*R2)+'px';e.style.transform=`rotate(${-q}rad)`}}}
 for(let i=n;i<inds.length;i++)inds[i].style.display='none'}
function render(dt,ts){
 fxE.style.opacity=fxA;fxE.style.background=fxC;if(dying){nutP.rotation.x=-Math.min(PI/2,dying.t*1.6)}else nutP.rotation.x=0;
 {const b=E.boss&&ep===3&&st==='play';bbar.style.display=b?'block':'none';if(b){bfill.style.width=(freed?E.boss.hp/3*100:100)+'%';bfill.style.background=freed?'#ffd34d':'#7fd4ff'}}
 updateThroneLight(ts);indicators();bootShadow.position.set(P.x,.081,P.z);
 $('pauseMobile').hidden=!touch||st!=='play';frameCamera(dt);updAim();animateHero(dt,ts);syncViewUI();
 aimM.position.set(aim.x,.08,aim.z);aimM.visible=aimR.visible=st=='play'&&!cut&&view===2;aimR.position.set(aim.x,.07,aim.z);
 if(chg>=0){const t=Math.min(1,((performance.now()-chg)/1000-.15)/.3);const e=$('ch');if(t>0){e.style.display='block';e.style.left=(view!==2||touch?innerWidth*.5:mx)+'px';e.style.top=(view!==2||touch?innerHeight*.5:my)+'px';e.style.background=`conic-gradient(#ffd34d ${t*360}deg,#ffffff33 0)`;e.style.mask=e.style.webkitMask='radial-gradient(circle,transparent 15px,#000 16px)';aimR.scale.set(.6+t*.5,.02,.6+t*.5)}}else aimR.scale.set(.6,.02,.6);
 
 districtDraw();
 if(ep===3&&!cut){crackMark.material= Math.sin(ts*4)>.1?M.glow:M.white;princess.rotation.y=Math.atan2(P.x-princess.position.x,P.z-princess.position.z);if(st==='play'&&!freed&&Math.sin(ts*3)>.98&&P.tn<=time){tone(520,.09,'triangle',.09);P.tn=time+1.7}}
 if(ep===2)lift.position.y=genOn?-descent*1.3:3*(1-genP);
 if(st==='win')daylight(1);
 if(st=='play'&&ep==0&&doorA<1)doorA+=dt*.8;gate.position.y=gateOpen?Math.min(4,gate.position.y+dt*3):0;
 const lt=lit>0;wins.forEach(w=>w.material=lt?M.glow:M.win);bulbs.forEach((b,i)=>b.material=(ep>=2&&genOn||lit>0&&(cut&&cut.s==2||st=='win'))?[M.red,M.glow,M.fir][i%3]:M.bulb);lamps.forEach(l=>l.m.material=genOn||st=='win'?M.glow:M.lamp);
 const festive=st==='win'||!!(cut&&cut.s>=1);
 treeLights.forEach((b,i)=>b.material=festive?[M.red,M.glow,glass][i%3]:M.bulb);
 const objective=ep===1?ram.position:ep===2?(genOn?lift.position:GEN):ep===3?(freed?throne:prison):null;
 $('bearing').hidden=!objective||st!=='play'||!!cut;
 if(objective){const angle=Math.atan2(objective.x-P.x,objective.z-P.z)-(view===2?PI:yaw);$('bearing').style.transform='rotate('+(-angle)+'rad)'}
 beams.forEach((b,i)=>b.visible=!!ZONE[i].on);
 if(summer>0)snowP.visible=false;
 for(let i=0;i<snowP.geometry.drawRange.count;i++){snowA[i*3]-=dt*(stormTime>0?11:3);snowA[i*3+1]-=dt*2.2;if(snowA[i*3+1]<0||snowA[i*3]<-25){snowA[i*3]=25;snowA[i*3+1]=14;snowA[i*3+2]=(R()-.5)*34}}snowP.geometry.attributes.position.needsUpdate=true;snowP.position.set(cx,0,cz);
 setT('dfl',DF.n+(quickMode==='run'?' · показ для жюри':''));$('dfl').dataset.d=diffKey;setT('hp','♥'.repeat(Math.max(0,P.hp))+'♡'.repeat(Math.max(0,DF.hp-P.hp)));setT('sn','❄ '+'●'.repeat(Math.floor(P.stock))+'○'.repeat(Math.max(0,DF.stock-Math.floor(P.stock)))+(P.stock<1?'  (сугроб восстановит)':''));setT('dsh',P.dc>0?'Рывок: '+P.dc.toFixed(1)+' с':'Рывок: готов');
 let pr='',near=false;if(ep==2&&!genOn&&hyp(P.x-GEN.x,P.z-GEN.z)<3){pr=genP>0?`Держи E — ${Math.round(genP*100)}%`:'Держи E — вызвать подъёмник';near=true}else if(ep===3&&cellOpen&&!freed&&hyp(P.x-prison.x,P.z-prison.z)<3.3){near=true;pr='E — помочь принцессе'}
 if(touch){pr=pr.replace('Держи E','Держи «Действие»').replace('E — ','Действие · ')}
 setT('pr',pr);$('bE').classList.toggle('hid',!near);
 if(toastT>0&&(toastT-=dt)<=0)$('toast').classList.remove('on');
 if(windG)windG.gain.value=st=='win'?.015:stormTime>0?.12:.06;
 rd.render(sc,cam)}
// All views share the same game state and simulation.
const views=['От первого лица','Из-за плеча','Вид сверху'];
let view=0,yaw=PI/2,pitch=-.07,bob=true,stride=0,stepFront=0,stepSide=0,opening=0,crankAngle=0;
let lockWanted=true;
let drag=null,locking=false,wasLocked=false,ignoreUnlock=false,escapeTime=-1e5;
const forward=new THREE.Vector3(),focus=new THREE.Vector3(),ray3=new THREE.Raycaster();
ray3.layers.enable(1);
const solidWorld=sc.children.filter(o=>o.isMesh&&[M.brick,M.steel,M.wood2].includes(o.material));
const cameraFocus=new THREE.Vector3(),desired=new THREE.Vector3();
const hand=piv(cam,.32,-.29,-.54);
mk(GE.b,M.red,0,-.09,.09,.20,.38,.22,hand).rotation.x=-.8;
mk(GE.c,M.gold,0,-.01,-.035,.115,.07,.115,hand);
mk(GE.s,M.wood,0,.04,-.10,.12,.14,.13,hand);
const snowInHand=mk(GE.i,M.snow,0,.16,-.14,.16,.16,.16,hand);
sc.add(cam);
const crankHandle=piv(sc,GEN.x,1.18,GEN.z+.45);
mk(GE.b,M.steel,GEN.x,.55,GEN.z,1.1,1.1,.85,sc);
mk(GE.b,M.gold,.22,0,0,.44,.08,.09,crankHandle);
mk(GE.c,M.wood2,.44,0,.11,.08,.28,.08,crankHandle).rotation.x=PI/2;
function travel(){
 const x=Number(!!(K.KeyD||K.ArrowRight))-Number(!!(K.KeyA||K.ArrowLeft))+jx;
 const z=Number(!!(K.KeyS||K.ArrowDown))-Number(!!(K.KeyW||K.ArrowUp))+jz;
 return view===2?[x,z]:[-Math.cos(yaw)*x-Math.sin(yaw)*z,Math.sin(yaw)*x-Math.cos(yaw)*z];
}
function viewDirection(){
 return forward.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
}
function blockers(){return [...roomMeshes,...solidWorld,...(gateOpen?[]:[gate]),...WL.map(w=>w.m)]}
function frameCamera(dt){
 if(intro){introCam();return}
 if(st==='menu'){const a=performance.now()/9000;cam.position.set(-24+Math.cos(a)*13,4.2,Math.sin(a)*13);cam.lookAt(-24,2,0);introKing.visible=true;introKing.position.set(-9,0,-2);introKing.rotation.y=PI/2+Math.sin(a*3)*.2;cam.updateMatrixWorld();return}
 if(st==='play'&&!cut&&!touch&&view!==2&&lockWanted&&!document.pointerLockElement){
  yaw-=edgeX*2.65*dt;pitch=cl(pitch-edgeY*1.55*dt,-1.15,1.1);
 }
 const k=1-Math.exp(-10*dt);
 cx+=(P.x-cx)*k;cz+=(P.z-cz)*k;
 if(cut||view===2){
  cam.position.set(cx,cut?(cut.s?7:5):13,cz+(cut?(cut.s?12:6):9.5));cam.lookAt(cx,cut?1.2:0,cz-(cut?0:1));
 }else{
  const walk=bob?Math.abs(Math.sin(stride))*Math.min(.035,Math.hypot(stepFront,stepSide)*.035):0;
  cameraFocus.set(P.x,1.85+(view===0?walk:0),P.z);
  if(view===0)cam.position.copy(cameraFocus);
  else{
   desired.copy(cameraFocus).addScaledVector(viewDirection(),-4.4);
   desired.x-=Math.cos(yaw)*.65;desired.z+=Math.sin(yaw)*.65;desired.y+=.65;
   const offset=desired.sub(cameraFocus),len=offset.length();ray3.set(cameraFocus,offset.normalize());
   const hit=ray3.intersectObjects(blockers(),true)[0];
   cam.position.copy(cameraFocus).addScaledVector(offset,hit?Math.max(.08,Math.min(len,hit.distance-.22)):len);
  }
  cam.lookAt(focus.copy(cam.position).add(viewDirection()));
 }
 if(dying){cam.position.y=Math.max(.45,cam.position.y-dying.t*.55);cam.rotation.z=Math.min(.6,dying.t*.25)}
 if(dlift&&!dlift.d)cam.position.y-=dlift.t*dlift.t*.45;
 cam.updateMatrixWorld();
}
function animateHero(dt,ts){
 const wave=Math.sin(stride),ice=onIce(P.x,P.z),run=hyp(stepFront,stepSide);
 const wind=chg<0?0:cl((performance.now()-chg)/480,0,1);
 const follow=P.thr>0?Math.sin(P.thr*PI*.65):0;
 nutP.position.set(P.x,0,P.z);nutP.rotation.y=Math.atan2(P.fx,P.fz);
 nutP.rotation.z=ice?stepSide*.085:0;
 nutP.visible=(view!==0||!!cut||!!intro||!!dying||st==='menu')&&(P.inv<=0||Math.floor(ts*14)%2===0);
 for(let i=0;i<2;i++){
  const swing=(i?1:-1)*wave,leg=nutP.legs[i],arm=nutP.arms[i];
  leg.rotation.x=ice?-.19*run:swing*stepFront*.69;
  leg.rotation.z=ice?(i?1:-1)*.12*run:swing*stepSide*.40;
  leg.knee.rotation.x=ice?.38*run:Math.max(0,-swing*stepFront)*.40;
  arm.rotation.x=P.cr?-1.3+.55*Math.sin(crankAngle+i*PI):-leg.rotation.x*.78;
  if(i===1&&!P.cr)arm.rotation.x+=wind*1.2-follow*1.7;
 }
 hand.visible=view===0&&!cut;
 hand.position.set(.32+.03*stepSide*wave,-.32+.026*wave*run+.08*wind,-.57+.15*wind-.18*follow);
 hand.rotation.x=.15+wind*.65-follow*.85;
 if(P.cr){hand.position.y+=.12*Math.sin(crankAngle);hand.position.x+=.1*Math.cos(crankAngle)}
 snowInHand.visible=!P.cr&&P.thr<.78;snowInHand.scale.setScalar(.15+.12*wind);
}
function castTarget(){
 if(view===2){updAim();return focus.set(aim.x,1.0,aim.z)}
 ray3.set(cam.position,viewDirection());
 const targets=[...(ep===3&&!cellOpen?[cage]:[]),...blockers(),...E.mice.map(m=>m.m),...E.rolls.map(r=>r.m)];
 if(E.boss)targets.push(E.boss.m);
 const hit=ray3.intersectObjects(targets,true).find(h=>h.object.visible && h.object!==E.boss?.m.ln);
 const ground=forward.y<-.001?-cam.position.y/forward.y:Infinity;
 return focus.copy(cam.position).addScaledVector(forward,Math.min(55,ground,hit?hit.distance:Infinity));
}
function lockMouse(){
 if(!lockWanted||view===2||touch||locking||document.pointerLockElement||st!=='play')return;
 try{locking=true;const p=cv.requestPointerLock();if(p&&p.catch)p.catch(lockFailed)}catch{lockFailed()}
}
function freeMouse(){
 if(document.pointerLockElement===cv){ignoreUnlock=true;document.exitPointerLock()}
}
function selectView(){
 edgeX=edgeY=0;
 if(!['play','pause'].includes(st)||cut)return;
 if(view===2){yaw=Math.atan2(P.fx,P.fz);pitch=-.07}
 view=(view+1)%3;
 if(view===2){mx=innerWidth/2;my=innerHeight/2;freeMouse()}else lockMouse();
 resize();frameCamera(0);hint(views[view]);syncViewUI();$('pauseView').textContent='Камера: '+views[view];
}
function syncViewUI(){
 $('view').textContent='V · '+views[view];$('cross').hidden=view===2||st!=='play'||!!cut;
}
function clearControls(){
 edgeX=edgeY=0;throwFinger=null;
 K={};jx=jz=eDown=0;chg=-1;drag=null;P.cr=false;$('kn').style.transform='';$('ch').style.display='none';
}

function resize(){rd.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=view===2?(innerWidth/innerHeight<1?70:50):(innerWidth/innerHeight<1?83:view===0?74:64);cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();P={x:-27.5,z:0,vx:0,vz:0,hp:5,inv:0,dc:0,dt:0,fx:1,fz:0,stock:3,thr:0,cr:0,tn:0};reset(0);
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||0);last=now;
 if(st=='play'){acc+=dt;while(acc>=1/60){step(1/60);acc-=1/60}}
 render(dt,now/1000)}
function quality(low){
 rd.setPixelRatio(low?1:Math.min(devicePixelRatio||1,1.5));
 snowP.geometry.setDrawRange(0,low?90:240);
 ambientShadows.visible=!low;resize();
}
$('low').checked=touch;quality(touch);$('low').onchange=e=>quality(e.target.checked);
requestAnimationFrame(frame);
window.__ws={get P(){return P},get orb(){return orb},E,K,aim,get s(){return{st,ep,stage,genP,genOn,orb:!!orb,walls:WL.length,orbT,hits,kills}}};
})();
