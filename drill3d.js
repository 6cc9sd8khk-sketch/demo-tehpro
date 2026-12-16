/* ТЕХПРО · 3D-шуруповёрт (модель Drill 01, Poly Haven, CC0) */
import * as THREE from 'three';
import {GLTFLoader} from './js/three/loaders/GLTFLoader.js';
import {RoomEnvironment} from './js/three/environments/RoomEnvironment.js';

const host=document.getElementById('xrs');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let W=0,H=0,ok=true;
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){ok=false}
if(!ok||!renderer.getContext()){host.classList.add('no3d');throw new Error('no webgl')}
const small=matchMedia('(max-width:900px)').matches;
renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.25:1.5));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
host.prepend(renderer.domElement);renderer.domElement.className='x3c';

const scene=new THREE.Scene();
const pm=new THREE.PMREMGenerator(renderer);
scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.75;
const cam=new THREE.PerspectiveCamera(30,1,.05,50);cam.position.set(0,0,4);
const key=new THREE.DirectionalLight(0xfff1dc,2.4);key.position.set(-3,4,5);scene.add(key);
const rim=new THREE.DirectionalLight(0xffffff,3.2);rim.position.set(4,2,-4);scene.add(rim);
const rimY=new THREE.DirectionalLight(0xffd20a,1.6);rimY.position.set(-4,-1,-3);scene.add(rimY);

/* корень модели: вращение вокруг фокуса */
const root=new THREE.Group(),model=new THREE.Group();root.add(model);scene.add(root);
const P={};/* части */
const S=10;/* масштаб: метры → единицы сцены */

/* состояния камеры: ry/rx — поворот модели, f — точка фокуса (в модели), d — дистанция, b — аккумулятор */
const V=[
 {ry:-.55,rx:.12,f:[-.35,.95,0],d:4.6,b:0},  /* целиком */
 {ry:.55,rx:.08,f:[-.3,1.05,0],d:3.9,b:0},   /* 01 корпус */
 {ry:-.45,rx:.1,f:[-.95,1.57,0],d:2.1,b:0},/* 02 патрон */
 {ry:-.35,rx:.55,f:[-.63,1.62,0],d:1.55,b:0},/* 03 муфта */
 {ry:-.25,rx:.08,f:[-1.18,1.56,0],d:1.15,b:0},/* 04 бита */
 {ry:.25,rx:.95,f:[-.13,1.76,0],d:1.45,b:0}, /* 05 переключатель */
 {ry:.35,rx:.02,f:[-.32,1.17,0],d:1.7,b:0},  /* 06 курок */
 {ry:.6,rx:-.1,f:[-.05,.55,0],d:3.9,b:1},   /* 07 аккумулятор */
 {ry:-.55+Math.PI*2,rx:.12,f:[-.35,.95,0],d:4.6,b:0}];/* снова целиком */
/* точки-якоря подписей (в модели) */
const A=[[.1,1.55,.24],[-1.12,1.6,.05],[-.63,1.76,0],[-1.27,1.56,-.03],[-.12,1.83,0],[-.3,1.2,.1],[.5,.42,.05]];

let prog=0,cur=null,drag=0,dragT=0,mx=0,my=0,smx=0,smy=0,spin=0,spinV=0,clutchA=0,ready=false;
const tmp=new THREE.Vector3(),lerp=(a,b,t)=>a+(b-a)*t,sm=t=>t*t*(3-2*t);

function state(p){/* p 0..1 → интерполированное состояние с паузами на каждой детали */
  const s=p*(V.length-1),i=Math.min(V.length-2,Math.floor(s)),fr=s-i,t=sm(Math.min(1,Math.max(0,(fr-.22)/.56)));
  const a=V[i],b=V[i+1];return {ry:lerp(a.ry,b.ry,t),rx:lerp(a.rx,b.rx,t),f:a.f.map((v,k)=>lerp(v,b.f[k],t)),d:lerp(a.d,b.d,t),b:lerp(a.b,b.b,t),i:Math.round(s)-1,hold:1-Math.abs(fr-(fr<.5?0:1))*4}}

/* подписи */
const ov=document.createElementNS('http://www.w3.org/2000/svg','svg');ov.setAttribute('class','x3o');host.appendChild(ov);
ov.innerHTML='<path fill="none" stroke="#FFD20A" stroke-width="1.5"/><circle r="5" fill="#FFD20A"/><circle r="12" fill="none" stroke="#FFD20A" stroke-width="1.2" opacity=".5"/>';
const [ln,dot,ring]=ov.children;const lb=document.createElement('div');lb.className='x3l';host.appendChild(lb);
let lbI=-9,bw=0;

function size(){const r=host.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);renderer.setSize(W,H,false);cam.aspect=W/H;
  cam.fov=W<H?42:30;cam.updateProjectionMatrix();ov.setAttribute('viewBox',`0 0 ${W} ${H}`)}
size();addEventListener('resize',size);

/* загрузка и разбиение на детали */
new GLTFLoader().load('m/drill.gltf',g=>{
  const src=g.scene.getObjectByProperty('type','Mesh'),geo=src.geometry,mat=src.material;
  mat.envMapIntensity=1;mat.roughness=1;
  const pos=geo.attributes.position,idx=geo.index.array,n=pos.count,par=new Int32Array(n).map((_,i)=>i);
  const f=x=>{while(par[x]!==x)x=par[x]=par[par[x]];return x};
  for(let i=0;i<idx.length;i+=3){const a=f(idx[i]);par[a]=f(idx[i+1]);const b=f(idx[i]);par[b]=f(idx[i+2])}
  const box={};for(let i=0;i<n;i++){const r=f(i),x=pos.getX(i),y=pos.getY(i);const b=box[r]||(box[r]=[1,1,-1,-1]);b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],y)}
  const cls=r=>{const [x0,y0,x1,y1]=box[r];
    if(x1<-.074)return 'ch';if(x0<-.075&&x1<-.045)return 'cl';if(y1<.062)return 'ba';
    if(y0>.168&&x0>-.036&&x1<.01)return 'sw';if(x0>-.048&&x1<-.015&&y0>.1&&y1<.131)return 'tr';return 'body'};
  const tris={};for(let i=0;i<idx.length;i+=3){const c=cls(f(idx[i]));(tris[c]=tris[c]||[]).push(idx[i],idx[i+1],idx[i+2])}
  for(const [k,t] of Object.entries(tris)){const gg=geo.clone();gg.setIndex(t);gg.scale(S,S,S);
    const m=k==='body'?mat:mat.clone();if(k!=='body'){m.emissive=new THREE.Color(0xffd20a);m.emissiveIntensity=0}
    const mesh=new THREE.Mesh(gg,m);const pv=new THREE.Group();pv.add(mesh);model.add(pv);P[k]={pv,mesh,m}}
  /* ось патрона: центр по Y/Z */
  const cb=new THREE.Box3(),gp=P.ch.mesh.geometry,v=new THREE.Vector3();for(const j of gp.index.array)cb.expandByPoint(v.fromBufferAttribute(gp.attributes.position,j));
  const c=cb.getCenter(new THREE.Vector3());
  for(const k of ['ch','cl']){P[k].mesh.position.set(0,-c.y,-c.z);P[k].pv.position.set(0,c.y,c.z)}
  /* текстуры и шейдеры — заранее и по частям в простое, чтобы первый кадр не подвисал */
  (async()=>{const idle=()=>new Promise(r=>(window.requestIdleCallback||setTimeout)(r,{timeout:300}));
    for(const t of [mat.map,mat.normalMap,mat.roughnessMap,mat.metalnessMap,mat.aoMap])if(t){await idle();renderer.initTexture(t)}
    await idle();try{await renderer.compileAsync(scene,cam)}catch(e){}
    ready=true;host.classList.add('on3d');size();frame()})();
},undefined,()=>host.classList.add('no3d'));

/* мышь: лёгкий наклон и вращение перетаскиванием */
host.addEventListener('pointermove',e=>{const r=host.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5;
  if(e.buttons===1&&e.pointerType==='mouse'){drag+=e.movementX*.008}});
host.addEventListener('pointerleave',()=>{mx=my=0});

const PART={1:'ch',2:'cl',4:'sw',5:'tr',6:'ba'};
let last=performance.now(),vis=true,raf=0;
new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&ready&&!raf)frame()}).observe(host);
function frame(){raf=0;if(!vis)return;raf=requestAnimationFrame(frame);
  const now=performance.now();if(small&&now-last<30)return;const dt=Math.min(.05,(now-last)/1000);last=now;
  const st=state(prog);
  smx+=(mx-smx)*.06;smy+=(my-smy)*.06;drag*=Math.pow(.04,dt);
  root.rotation.set(st.rx+smy*.25,st.ry+smx*.5+drag,0,'YXZ');
  model.position.set(-st.f[0],-st.f[1],-st.f[2]);/* фокус — в центре вращения */
  cam.position.set(0,0,W<H?st.d*(st.d<3?1.3:.9):st.d);cam.lookAt(0,0,0);
  /* патрон крутится на «своей» детали и в финале */
  const want=(st.i===1||st.i===3)?18:st.i===7?9:0;spinV+=(want-spinV)*Math.min(1,dt*3);spin+=spinV*dt;
  if(P.ch)P.ch.pv.rotation.x=spin;
  const ca=st.i===2?-.62:0;clutchA+=(ca-clutchA)*Math.min(1,dt*4);if(P.cl)P.cl.pv.rotation.x=clutchA;
  if(P.ba){P.ba.pv.position.set(.08*st.b,-.24*st.b,0);P.ba.pv.rotation.z=-.1*st.b}
  if(P.tr)P.tr.pv.position.x=st.i===5?.035*(1+Math.sin(now/180))/2:0;
  const hp=PART[st.i],pul=.05+.05*Math.sin(now/260);
  for(const k of ['ch','cl','sw','tr','ba'])if(P[k])P[k].m.emissiveIntensity+=((k===hp?pul:0)-P[k].m.emissiveIntensity)*.15;
  renderer.render(scene,cam);
  /* подпись */
  const i=st.i;let op=i>=0&&i<A.length?Math.max(0,Math.min(1,st.hold*1.6)):0;
  if(op>0){tmp.set(...A[i]);if(i===6&&P.ba)tmp.add(P.ba.pv.position);tmp.applyMatrix4(model.matrixWorld).project(cam);const x=(tmp.x+1)/2*W,y=(1-tmp.y)/2*H;
    const right=x<W*.62,lx=right?Math.min(W-20,x+Math.min(200,W*.22)):Math.max(20,x-Math.min(200,W*.22)),ly=Math.max(70,y-Math.min(120,H*.14));
    ln.setAttribute('d',`M${x} ${y}L${lx} ${ly}`);dot.setAttribute('cx',x);dot.setAttribute('cy',y);ring.setAttribute('cx',x);ring.setAttribute('cy',y);ring.setAttribute('r',10+6*Math.sin(now/300));
    if(lbI!==i){lbI=i;lb.innerHTML=window.XRLB?window.XRLB(i):'';bw=lb.offsetWidth}
    let bx=right?lx+8:lx-8-bw;bx=Math.max(6,Math.min(W-bw-6,bx));lb.style.transform=`translate(${bx}px,${ly}px) translate(0,-50%)`;
    const L=ln.getTotalLength?ln.getTotalLength():0;ln.style.strokeDasharray=L;ln.style.strokeDashoffset=L*(1-Math.min(1,op*1.4))}
  ov.style.opacity=op;lb.style.opacity=op;
}
window.X3={set:p=>{prog=p;if(reduce&&ready&&!raf)frame()}};
if(window.X3p!==undefined)prog=window.X3p;
