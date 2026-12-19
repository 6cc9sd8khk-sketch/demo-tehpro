/* ТЕХПРО — теневая доска: висит — значит, есть. Пустой контур — на этом складе закончилось. */
(()=>{
'use strict';
/* инструменты для доски: примитивы в своих координатах; g графит, k резина, m металл, y жёлтый */
const COL={g:'#33383d',k:'#1c1f22',m:'#9aa2a8',y:'#ffd20a',d:'#1f2a30',l:'#c9ced1',s:'#5d656b'};
const teeth=(cx,cy,r1,r2,n)=>{let d='';for(let i=0;i<n*2;i++){const a=i*Math.PI/n,r=i%2?r1:r2;d+=(i?'L':'M')+(cx+r*Math.cos(a)).toFixed(1)+' '+(cy+r*Math.sin(a)).toFixed(1);}return d+'Z'};
const TOOLS={
 'DRL-18':{w:340,h:300,s:[
  ['r',{x:262,y:79,width:64,height:9,rx:2},'m'],
  ['r',{x:228,y:56,width:46,height:54,rx:8},'s'],
  ['r',{x:236,y:62,width:14,height:42,rx:3},'m'],
  ['p',{d:'M30 70a42 42 0 0 1 42-42h150a12 12 0 0 1 12 12v84a12 12 0 0 1-12 12H72a42 42 0 0 1-42-42z'},'g'],
  ['p',{d:'M60 48h120a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8H60z'},'y'],
  ['p',{d:'M104 132h70l-14 112H86z'},'k'],
  ['r',{x:172,y:140,width:16,height:36,rx:7},'y'],
  ['r',{x:52,y:238,width:170,height:52,rx:10},'g'],
  ['r',{x:52,y:238,width:170,height:13,rx:4},'y'],
  ['c',{cx:72,cy:270,r:5},'s'],['c',{cx:90,cy:270,r:5},'s'],['c',{cx:108,cy:270,r:5},'s']]},
 'CRC-190':{w:390,h:300,s:[
  ['p',{d:teeth(180,180,112,124,28)},'m'],
  ['c',{cx:180,cy:180,r:96},'l'],
  ['c',{cx:180,cy:180,r:16},'s'],
  ['p',{d:'M44 172A136 136 0 0 1 316 172L300 172A120 120 0 0 0 60 172Z'},'g'],
  ['r',{x:20,y:166,width:340,height:16,rx:3},'s'],
  ['r',{x:180,y:70,width:150,height:76,rx:26},'g'],
  ['r',{x:204,y:80,width:96,height:22,rx:9},'y'],
  ['p',{d:'M120 70c0-44 40-58 92-58h72c30 0 46 18 46 40v14h-34v-6c0-10-6-16-16-16h-70c-34 0-54 10-56 26z'},'k']]},
 'DSC-125':{w:430,h:170,s:[
  ['c',{cx:352,cy:96,r:70},'s'],
  ['c',{cx:352,cy:96,r:64},'m'],
  ['c',{cx:352,cy:96,r:20},'s'],
  ['p',{d:'M296 50A70 70 0 0 1 418 70L404 76A56 56 0 0 0 306 62Z'},'k'],
  ['r',{x:0,y:62,width:300,height:68,rx:34},'g'],
  ['r',{x:40,y:62,width:120,height:68,rx:4},'y'],
  ['r',{x:270,y:52,width:84,height:88,rx:14},'s'],
  ['r',{x:296,y:0,width:20,height:58,rx:8},'k']]},
 'LSR-30':{w:170,h:190,s:[
  ['p',{d:'M40 40V22a14 14 0 0 1 14-14h62a14 14 0 0 1 14 14v18h-16V26H56v14z'},'k'],
  ['r',{x:10,y:40,width:150,height:122,rx:20},'y'],
  ['r',{x:30,y:58,width:110,height:64,rx:8},'d'],
  ['c',{cx:85,cy:90,r:7},'#3ddc6e'],
  ['r',{x:24,y:160,width:122,height:22,rx:6},'g'],
  ['c',{cx:56,cy:140,r:7},'g'],['c',{cx:114,cy:140,r:7},'g']]},
 'DST-60':{w:96,h:176,s:[
  ['r',{x:4,y:4,width:88,height:168,rx:18},'g'],
  ['r',{x:4,y:100,width:88,height:72,rx:18},'y'],
  ['r',{x:16,y:18,width:64,height:46,rx:5},'#c3d1b9'],
  ['c',{cx:48,cy:84,r:9},'k'],['c',{cx:28,cy:124,r:7},'k'],['c',{cx:68,cy:124,r:7},'k']]},
 'BIT-SET':{w:240,h:130,s:[
  ['r',{x:6,y:20,width:228,height:104,rx:14},'g'],
  ['r',{x:6,y:20,width:228,height:16,rx:6},'y'],
  ...[...Array(11)].map((_,i)=>['r',{x:22+i*19,y:50,width:11,height:56,rx:3},'m']),
  ['r',{x:96,y:6,width:48,height:20,rx:6},'k']]},
 'DSK-125':{w:200,h:170,s:[
  ['c',{cx:80,cy:80,r:72},'s'],['c',{cx:80,cy:80,r:40},'y'],['c',{cx:80,cy:80,r:12},'#1d2125'],
  ['c',{cx:120,cy:94,r:72},'s'],['c',{cx:120,cy:94,r:40},'y'],['c',{cx:120,cy:94,r:12},'#1d2125']]}
};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rub=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₽';
const plur=(n,f)=>{const a=Math.abs(n)%100,b=a%10;return f[a>10&&a<20?2:b>1&&b<5?1:b===1?0:2]};
const sht=n=>`${n} шт`;
const WH=['Москва','Петербург','Казань'],WHin=['в Москве','в Петербурге','в Казани'],WHfrom=['из Москвы','из Петербурга','из Казани'];
const ADDR=['Москва, Каширское ш., 120','Санкт-Петербург, Софийская ул., 64','Казань, ул. Тэцевская, 9'];

/* ---------- товары: остатки по складам [Москва, Петербург, Казань] ---------- */
const CAT=[['all','Все'],['drill','Дрели и шуруповёрты'],['grind','Шлифмашины'],['saw','Пилы'],['meas','Измерения'],['cons','Расходники']];
const P=[['DRL-18','Шуруповёрт аккумуляторный 18V, 2 АКБ','drill',18900,96,[12,7,0]],['DRL-12','Дрель-шуруповёрт 12V, компактная','drill',9900,88,[34,15,6]],
 ['HMR-26','Перфоратор SDS-plus 800 Вт','drill',16400,84,[8,3,2]],['IMP-18','Гайковёрт ударный 18V','drill',21500,61,[5,0,1]],
 ['DSC-125','УШМ 125 мм, 1100 Вт','grind',8900,99,[41,18,9]],['DSC-230','УШМ 230 мм, 2200 Вт','grind',14900,57,[6,2,0]],['ORB-150','Эксцентриковая шлифмашина 150 мм','grind',11200,49,[9,4,3]],
 ['CRC-190','Циркулярная пила 190 мм','saw',17900,72,[2,3,1]],['JIG-80','Лобзик маятниковый 750 Вт','saw',8400,66,[15,6,4]],['MTR-254','Торцовочная пила 254 мм','saw',42900,40,[2,1,0]],
 ['LSR-30','Лазерный уровень 30 м, зелёный луч','meas',13900,81,[11,5,0]],['DST-60','Лазерный дальномер 60 м','meas',5900,75,[23,9,5]],
 ['BIT-SET','Набор бит, 32 шт.','cons',1490,93,[148,60,22]],['DSK-125','Диск отрезной 125 мм, упаковка 10 шт.','cons',1190,90,[320,140,75]],
 ['DRB-SDS','Набор буров SDS 5–12 мм','cons',2390,70,[44,20,8]],['SND-150','Круги шлифовальные 150 мм, упаковка 50','cons',1690,58,[96,30,0]]]
 .map(([sku,n,c,p,pop,st],i)=>({i,sku,n,c,p,pop,st}));
const BY=Object.fromEntries(P.map(p=>[p.sku,p]));
const MODE={r:[1,'с НДС'],o:[.92,'опт от 5 позиций'],b:[.85,'B2B, без НДС']};
let mode='r';
const price=p=>Math.round(p.p*MODE[mode][0]/10)*10;
const tot=p=>p.st.reduce((a,b)=>a+b,0);

/* ---------- доска ---------- */
// [артикул, x, y, масштаб, подпись x, подпись y]
const LAY={d:{vb:[1400,600],t:[['DRL-18',60,288,.9,213,566],['DSK-125',425,372,.9,512,536],['CRC-190',700,40,1,880,352],['BIT-SET',700,424,1,820,560],
  ['DSC-125',985,400,.9,1178,556],['LSR-30',1100,46,.95,1182,240],['DST-60',1272,52,.9,1315,272]]},
  m:{vb:[600,900],t:[['DRL-18',26,232,.8,162,478],['CRC-190',300,222,.72,442,438],['DSC-125',36,540,.78,204,676],['DSK-125',410,516,.8,488,660],
  ['LSR-30',60,720,.65,116,866],['DST-60',206,726,.6,236,840],['BIT-SET',332,724,.8,428,838]]}};
const isM=()=>matchMedia('(max-width: 860px)').matches;
const bsv=$('#bsv'),lbls=$('#lbls');let lay='',city=0;
const shapes=(k,sh)=>TOOLS[k].s.map(([t,a,c])=>{const tag=t==='r'?'rect':t==='c'?'circle':'path';const at=Object.entries(a).map(([n,v])=>`${n}="${v}"`).join(' ');return sh?`<${tag} ${at}/>`:`<${tag} ${at} fill="${COL[c]||c}"/>`}).join('');
function drawBoard(){
  const L=LAY[isM()?'m':'d'],[W,H]=L.vb;lay=isM()?'m':'d';
  bsv.setAttribute('viewBox',`0 0 ${W} ${H}`);
  bsv.setAttribute('role','group');bsv.setAttribute('aria-label','Теневая доска склада: инструмент висит — значит, есть');
  bsv.innerHTML=`<defs><pattern id="holes" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="3.6" fill="#0b0d0f"/><circle cx="12" cy="12.6" r="3" fill="#050607"/></pattern>
    <filter id="ds" x="-10%" y="-10%" width="130%" height="140%"><feDropShadow dx="3" dy="9" stdDeviation="6" flood-color="#000" flood-opacity=".32"/></filter></defs>
    <rect width="${W}" height="${H}" fill="url(#holes)"/>`+
   L.t.map(([k,x,y,s])=>{const T=TOOLS[k],p=BY[k];
    const pegs=[.36,.64].map(f=>`<rect x="${(T.w*f-6).toFixed(0)}" y="-16" width="12" height="26" rx="5" fill="#8f979c"/>`).join('');
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="sh" fill="#e6e6df" stroke="#e6e6df" stroke-width="12" stroke-linejoin="round">${shapes(k,1)}</g>${pegs}
     <g class="tl-a" data-k="${k}" tabindex="0" role="link" aria-label=""><g class="tl" filter="url(#ds)">${shapes(k)}</g><rect width="${T.w}" height="${T.h}" fill="transparent"/></g></g>`}).join('');
  lbls.innerHTML=L.t.map(([k,,,,lx,ly])=>`<div class="lbl" data-k="${k}" style="left:${(lx/W*100).toFixed(2)}%;top:${(ly/H*100).toFixed(2)}%"></div>`).join('');
  L.t.forEach(([k])=>paintTool(k,false));
}
const emboss=s=>[...s].map(ch=>ch===' '?' ':`<i style="transform:translateY(${((Math.random()-.5)*1.4).toFixed(2)}px)">${esc(ch)}</i>`).join('');
const other=p=>{let best=-1;p.st.forEach((v,w)=>{if(w!==city&&v>0&&(best<0||v>p.st[best]))best=w;});return best};
function paintTool(k,anim){
  const p=BY[k],v=p.st[city],g=$(`.tl-a[data-k="${k}"]`,bsv),lb=$(`.lbl[data-k="${k}"]`,lbls);if(!g||!lb)return;
  $('.tl',g).classList.toggle('off',v<=0);
  const o=other(p);
  lb.innerHTML=`<span class="tape${v>0?'':' red'}${anim&&!RM?' prt':''}">${emboss(k)}<b>${emboss(v>0?v+' шт':'нет')}</b></span>`;
  g.setAttribute('aria-label',`${p.n}: ${v>0?sht(v)+' '+WHin[city]:'нет '+WHin[city]+(o>=0?', есть '+WHin[o]:'')}. Показать в каталоге`);
}
bsv.addEventListener('click',e=>{const g=e.target.closest('.tl-a');if(g)showCard(g.dataset.k);});
bsv.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const g=e.target.closest('.tl-a');if(g){e.preventDefault();showCard(g.dataset.k);}}});
function showCard(k){
  fc='all';fw=-1;fin=false;$('#whs').value='-1';$('#ins').checked=false;drawChips();draw();
  const el=$('#p-'+k);if(!el)return;el.scrollIntoView({behavior:RM?'auto':'smooth',block:'center'});
  el.classList.add('hl');setTimeout(()=>el.classList.remove('hl'),1800);setTimeout(()=>$('.add',el)?.focus({preventScroll:true}),RM?0:600);
}
const whEl=$('#wh');
function drawWh(){whEl.innerHTML=WH.map((w,i)=>`<button type="button" role="tab" aria-selected="${i===city}" data-w="${i}">${w}<small>${sht(P.reduce((s,p)=>s+p.st[i],0).toLocaleString('ru-RU'))}</small></button>`).join('');}
whEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;city=+b.dataset.w;drawWh();LAY[lay].t.forEach(([k])=>paintTool(k,true));feed(`Доска показывает склад ${WHin[city]}. Пустые контуры — то, что на этом складе закончилось.`);});

/* ---------- живые остатки ---------- */
const feedEl=$('#feed');function feed(h){feedEl.innerHTML=h;}
const syncEl=$('#sync'),syncT=$('#syncT');let lastSync=Date.now();
setInterval(()=>{const s=Math.round((Date.now()-lastSync)/1000);syncT.textContent=s<3?'1С: синхронизировано только что':`1С: обновлено ${s} ${plur(s,['секунду','секунды','секунд'])} назад`;},1000);
function ping(){lastSync=Date.now();syncT.textContent='1С: синхронизировано только что';syncEl.classList.remove('ping');void syncEl.offsetWidth;syncEl.classList.add('ping');}
const logEl=$('#log');let ordN=409;
const hms=d=>d.toTimeString().slice(0,8);
function log(dir,t,old){const li=document.createElement('li');if(!old&&!RM)li.className='new';li.innerHTML=`<time>${hms(old||new Date())}</time><span class="dir">${dir}</span><span>${t}</span>`;logEl.prepend(li);while(logEl.children.length>12)logEl.lastChild.remove();}
(()=>{const n=Date.now();log('1С → САЙТ','Остатки и цены: 1 284 позиции, 3 склада',new Date(n-290e3));log('CRM → 1С','Сделка «ООО Стройбаза»: счёт № 418 оплачен',new Date(n-200e3));
  log('САЙТ → 1С','Заказ клиента ЗК-0409 создан, резерв: DRL-18 × 2 (Москва)',new Date(n-95e3));log('1С → САЙТ','Остатки обновлены: 37 позиций изменилось',new Date(n-20e3));})();
function setStock(p,w,v,why){
  const old=p.st[w];v=Math.max(0,v);p.st[w]=v;
  if(w===city&&$(`.tl-a[data-k="${p.sku}"]`,bsv))paintTool(p.sku,true);
  const cell=$(`#p-${p.sku} .stk [data-w="${w}"] b`);if(cell){cell.textContent=v?sht(v):'нет';cell.classList.toggle('z',!v);if(!RM){cell.classList.remove('ch');void cell.offsetWidth;cell.classList.add('ch');}}
  const ab=$(`#p-${p.sku} .add`);if(ab){ab.disabled=!tot(p)&&!CART.has(p.i);}
  drawWh();ping();
  if(why==='buy'){const no='ЗК-0'+(++ordN);log('САЙТ → 1С',`Заказ клиента ${no}: ${p.sku} × ${old-v}, резерв (${WH[w]})`);log('1С → САЙТ',`Остаток ${p.sku}, ${WH[w]}: ${v?sht(v):'0 — закончилось'}`);
    if(w===city)feed(v?`Только что купили <b>${p.sku}</b> ${WHin[w]} — осталось ${sht(v)}.`:`Закончился <b>${p.sku}</b> ${WHin[w]}. Контур пустой — привезём ${other(p)>=0?WHfrom[other(p)]:'от поставщика'} за день.`);}
  if(why==='in'){log('1С → САЙТ',`Поступление ${p.sku} +${v-old}, ${WH[w]}`);if(w===city)feed(`Пришла поставка: <b>${p.sku}</b> +${v-old} ${WHin[w]}. Повесили обратно.`);}
}
const SCRIPT=[[4,'DSK-125',-10],[9,'CRC-190',-1],[15,'CRC-190',-1],[22,'DRL-18',-1],[31,'CRC-190',6]];
let tick=0;
function liveStep(){
  if(document.hidden)return;
  tick++;
  const sc=SCRIPT.filter(s=>s[0]===tick);
  sc.forEach(([,k,d])=>{const p=BY[k];setStock(p,0,p.st[0]+d,d>0?'in':'buy');});
  if(tick>34&&tick%7===0){
    if(Math.random()<.8){const w=Math.random()<.6?city:Math.floor(Math.random()*3),L=P.filter(p=>p.st[w]>0),tw=L.reduce((s,p)=>s+p.pop,0);let r=Math.random()*tw,p=L[0];for(const q of L){r-=q.pop;if(r<=0){p=q;break;}}
      setStock(p,w,p.st[w]-(p.c==='cons'?1+Math.floor(Math.random()*5):1),'buy');}
    else{const w=Math.floor(Math.random()*3),L=P.filter(p=>p.st[w]<4);if(L.length){const p=L[Math.floor(Math.random()*L.length)];setStock(p,w,p.st[w]+4+Math.floor(Math.random()*8),'in');}}
  }
}
setInterval(liveStep,1000);

/* ---------- каталог ---------- */
let fc='all',fw=-1,fin=false,so='pop';
function drawChips(){$('#chips').innerHTML=CAT.map(([k,n])=>`<button type="button" data-c="${k}" aria-pressed="${k===fc}">${n}<sup>${k==='all'?P.length:P.filter(p=>p.c===k).length}</sup></button>`).join('');}
const sv=p=>fw<0?tot(p):p.st[fw];
const stkH=p=>`<div class="stk">${p.st.map((v,w)=>`<div data-w="${w}">${WH[w]}<b class="${v?'':'z'}">${v?sht(v):'нет'}</b></div>`).join('')}</div>`;
const card=p=>{const inC=CART.has(p.i),t=tot(p);return `<article class="it" id="p-${p.sku}"><div class="im"><img src="img/tools/${p.sku.toLowerCase()}.webp" alt="${esc(p.n)}" width="600" height="450" loading="lazy" decoding="async"></div>
  <span class="tape">${emboss(p.sku)}</span><h3>${esc(p.n)}</h3>${stkH(p)}
  <div class="bt"><p class="p">${rub(price(p))}<small>${MODE[mode][1]}</small></p><button type="button" class="add${inC?' on':''}" data-i="${p.i}"${!t&&!inC?' disabled':''}>${inC?'В корзине ✓':t?'В корзину':'Нет на складах'}</button></div></article>`};
function draw(){
  let L=P.filter(p=>(fc==='all'||p.c===fc)&&(!fin||sv(p)>0));
  L.sort((a,b)=>so==='lo'?a.p-b.p:so==='hi'?b.p-a.p:so==='st'?sv(b)-sv(a):b.pop-a.pop);
  $('#grid').innerHTML=L.length?L.map(card).join(''):'<p class="empty">На этом складе в этой категории сейчас пусто. Выберите «Все склады» — привезём за день.</p>';
}
$('#chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;fc=b.dataset.c;drawChips();draw();});
$('#ins').addEventListener('change',e=>{fin=e.target.checked;draw();});
$('#whs').addEventListener('change',e=>{fw=+e.target.value;draw();});
$('#so').addEventListener('change',e=>{so=e.target.value;draw();});
$('#grid').addEventListener('click',e=>{const b=e.target.closest('.add');if(!b)return;const p=P[+b.dataset.i];
  if(CART.has(p.i)){openCart();return;}addCart(p.i,1);b.classList.add('on');b.textContent='В корзине ✓';});

/* ---------- корзина ---------- */
const CART=new Map(),cartb=$('#cartb'),cn=$('#cn'),dr=$('#dr'),ov=$('#ov'),drL=$('#drL'),drF=$('#drF'),drOk=$('#drOk'),drW=$('#drW');
function addCart(i,q){CART.set(i,(CART.get(i)||0)+q);renderCart();cartb.classList.remove('bump');void cartb.offsetWidth;cartb.classList.add('bump');
  toast(`${P[i].sku} в корзине. ${P[i].st[+drW.value]>=CART.get(i)?'Готово к выдаче '+WHin[+drW.value]+' через 30 минут.':'Часть привезём за день.'}`);}
let tt;function toast(t){let el=$('.toast');if(!el){el=document.createElement('div');el.className='toast';el.setAttribute('role','status');document.body.append(el);}el.textContent=t;clearTimeout(tt);tt=setTimeout(()=>el.remove(),2600);}
function renderCart(){
  const w=+drW.value,L=[...CART.entries()],n=L.reduce((s,[,q])=>s+q,0);
  cn.textContent=n;cartb.classList.toggle('has',n>0);cartb.setAttribute('aria-label',`Корзина: ${n} ${plur(n,['позиция','позиции','позиций'])}`);
  drL.innerHTML=L.length?L.map(([i,q])=>{const p=P[i],have=p.st[w];
    const st=have>=q?`<small class="ok">${WH[w]}: ${sht(have)}, выдадим через 30 минут</small>`:have>0?`<small class="w">${WH[w]}: ${have} из ${q}, остальное привезём за день</small>`:`<small class="w">${WH[w]}: нет, привезём за день</small>`;
    return `<div class="ci"><img src="img/tools/${p.sku.toLowerCase()}.webp" alt=""><div><b>${esc(p.n)}</b><span class="vh">артикул </span><small>${p.sku}</small>${st}<div class="qty"><button type="button" data-q="${i}" data-d="-1" aria-label="Меньше: ${esc(p.n)}">−</button><span>${q}</span><button type="button" data-q="${i}" data-d="1" aria-label="Больше: ${esc(p.n)}">+</button></div></div><div><div class="pr">${rub(price(p)*q)}</div><button type="button" class="rm" data-r="${i}">Убрать</button></div></div>`}).join('')
    :'<p class="dr-e">Корзина пустая. Добавьте инструмент из каталога или вставьте список артикулов.</p>';
  $('#drT').textContent=rub(L.reduce((s,[i,q])=>s+price(P[i])*q,0));$('#drM').textContent=MODE[mode][1];
  drF.hidden=!L.length;dr.classList.toggle('is-b',mode==='b');
}
drL.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.r!=null)CART.delete(+b.dataset.r);else if(b.dataset.q!=null){const i=+b.dataset.q,q=CART.get(i)+(+b.dataset.d);if(q<1)CART.delete(i);else CART.set(i,q);}
  renderCart();draw();($('button',drL)||$('#drX')).focus();});
drW.addEventListener('change',renderCart);
let opener=null;
function openCart(){opener=document.activeElement;drOk.hidden=true;renderCart();dr.hidden=false;ov.hidden=false;document.documentElement.classList.add('dr-on');$('#drX').focus();}
function closeCart(){dr.hidden=true;ov.hidden=true;document.documentElement.classList.remove('dr-on');opener?.focus?.();}
cartb.addEventListener('click',openCart);$('#drX').addEventListener('click',closeCart);ov.addEventListener('click',closeCart);$('#okX').addEventListener('click',closeCart);
document.addEventListener('keydown',e=>{if(dr.hidden)return;if(e.key==='Escape'){closeCart();return;}
  if(e.key==='Tab'){const f=$$('button,input,select,a[href]',dr).filter(x=>!x.closest('[hidden]')&&!x.disabled&&x.offsetParent!==null);if(!f.length)return;const a=f[0],z=f[f.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}});
drF.addEventListener('submit',e=>{
  e.preventDefault();const n=drF.elements.n,p=drF.elements.p,c=drF.elements.c,er=$('#fE'),dg=p.value.replace(/\D/g,''),inn=(c.value.match(/\d{10,12}/)||[''])[0];
  n.classList.toggle('bad',!n.value.trim());p.classList.toggle('bad',dg.length<10);c.classList.toggle('bad',mode==='b'&&!inn);
  if(!n.value.trim()){er.textContent='Напишите имя — так кладовщик найдёт ваш заказ.';n.focus();return;}
  if(dg.length<10){er.textContent='Проверьте телефон: пришлём СМС, когда заказ соберут.';p.focus();return;}
  if(mode==='b'&&!inn){er.textContent='Для B2B нужен ИНН: 10 или 12 цифр — выставим счёт на компанию.';c.focus();return;}
  er.textContent='';
  const w=+drW.value,no='ЗК-0'+(++ordN);let part=false;
  CART.forEach((q,i)=>{const pr=P[i],have=pr.st[w];if(have<q)part=true;if(have>0){pr.st[w]=Math.max(0,have-q);}});
  log('САЙТ → 1С',`Заказ клиента ${no} создан: ${CART.size} ${plur(CART.size,['позиция','позиции','позиций'])}, резерв (${WH[w]})`);
  if(mode==='b')log('1С → CRM',`Счёт по ${no} отправлен: ${esc(c.value.trim())}`);
  ping();
  $('#okH').textContent=`Заказ ${no} в резерве`;
  $('#okT').textContent=`Склад: ${ADDR[w]}. Соберём за 30 минут и пришлём СМС. ${part?'Чего не хватило — привезём с другого склада за день. ':''}${mode==='b'?'Счёт на компанию придёт на почту в течение 15 минут. ':''}Резерв держим 24 часа.`;
  CART.clear();drF.reset();drF.hidden=true;drL.innerHTML='';drOk.hidden=false;drOk.focus();
  cn.textContent='0';cartb.classList.remove('has');draw();drawWh();if(city===w)LAY[lay].t.forEach(([k])=>paintTool(k,true));
});

/* ---------- режим цен ---------- */
$('#mode').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;mode=b.dataset.m;$$('#mode button').forEach(x=>x.setAttribute('aria-checked',String(x===b)));draw();renderCart();if(qoLast)qoRun();
  toast(mode==='r'?'Розничные цены с НДС':mode==='o'?'Оптовые цены: −8 % от 5 позиций':'B2B: −15 %, без НДС, счёт на компанию');});

/* ---------- заказ по артикулам ---------- */
let qoLast=null;
function qoRun(){
  const w=+$('#qoW').value,rows=$('#qoT').value.split(/\n/).map(s=>s.trim()).filter(Boolean).map(s=>{const m=s.match(/^([A-Za-zА-Яа-я0-9-]+)[\s;,\t]+(\d+)/)||s.match(/^([A-Za-zА-Яа-я0-9-]+)$/);return m?{sku:m[1].toUpperCase(),q:+(m[2]||1)}:{sku:s,q:0,bad:1};});
  qoLast=rows;let sum=0,found=0;
  const tr=rows.map(r=>{const p=BY[r.sku];
    if(!p||r.bad)return `<tr><td><span class="tape red">${emboss(r.sku.slice(0,14))}</span><span class="s no">Не нашли такой артикул — проверьте или напишите менеджеру</span></td><td>${r.q||'—'}</td><td>—</td></tr>`;
    found++;const have=p.st[w],line=price(p)*r.q;sum+=line;const o=other({st:p.st.map((v,k)=>k===w?0:v)});
    const s=have>=r.q?`<span class="s ok">${WH[w]}: ${sht(have)} — хватает</span>`:have>0?`<span class="s w">${WH[w]}: ${have} из ${r.q}, остальное ${o>=0?WHfrom[o]:'от поставщика'} за день</span>`:`<span class="s w">${WH[w]}: нет, привезём ${o>=0?WHfrom[o]:'от поставщика'} за день</span>`;
    return `<tr><td><span class="tape">${emboss(p.sku)}</span> ${esc(p.n)}${s}</td><td>${r.q}</td><td>${rub(line)}</td></tr>`;}).join('');
  $('#qoOut').innerHTML=`<table class="qo-t"><thead><tr><th>Позиция</th><th>Кол-во</th><th>Сумма</th></tr></thead><tbody>${tr}</tbody></table>
    <div class="qo-sum"><span>Нашли ${found} из ${rows.length}. Итого ${MODE[mode][1]}: <b>${rub(sum)}</b></span>${found?'<button type="button" class="btn" id="qoAdd">Добавить найденное в корзину</button>':''}</div>`;
}
$('#qoF').addEventListener('submit',e=>{e.preventDefault();qoRun();});
$('#qoOut').addEventListener('click',e=>{if(!e.target.closest('#qoAdd'))return;drW.value=$('#qoW').value;qoLast.forEach(r=>{const p=BY[r.sku];if(p&&r.q)CART.set(p.i,(CART.get(p.i)||0)+r.q);});renderCart();draw();openCart();});

/* ---------- старт ---------- */
drawBoard();drawWh();drawChips();draw();renderCart();
feed('Доска показывает склад в Москве. Нажмите на инструмент — покажем его в каталоге.');
$$('.h1 .tape,.srv-l .tape,.dr-ok .tape').forEach(t=>{t.innerHTML=emboss(t.textContent);});
let mq=isM();addEventListener('resize',()=>{if(isM()!==mq){mq=isM();drawBoard();}});
})();
