/* ТЕХПРО v2 — «Видно до штуки» */
(()=>{
const {$,$$,reduce,fine}=Kit;Kit.hold=!reduce;
const nf=n=>Math.round(n).toLocaleString('ru-RU');
const rsd=n=>nf(n)+'\u00a0RSD';
const toast=t=>{const el=$('#toast');el.textContent=t;el.classList.add('op');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('op'),2200)};
const hm=()=>new Date().toTimeString().slice(0,8);

/* ── данные ── */
const WH=['Белград','Нови-Сад','Ниш'];
const CAT=[['all','Все'],['drill','Дрели и шуруповёрты'],['grind','Шлифмашины'],['saw','Пилы'],['meas','Измерения'],['cons','Расходники']];
const P=[['DRL-18','Шуруповёрт аккум. 18V, 2 АКБ','drill',18900,'PRO',96],['DRL-12','Дрель-шуруповёрт 12V компакт','drill',9900,'HOME',88],['HMR-26','Перфоратор SDS-plus 800 Вт','drill',16400,'PRO',84],['IMP-18','Гайковёрт ударный 18V','drill',21500,'PRO',61],
['DSC-125','УШМ 125 мм, 1100 Вт','grind',8900,'PRO',99],['DSC-230','УШМ 230 мм, 2200 Вт','grind',14900,'PRO',57],['ORB-150','Эксцентриковая шлифмашина','grind',11200,'HOME',49],
['CRC-190','Циркулярная пила 190 мм','saw',17900,'PRO',72],['JIG-80','Лобзик маятниковый 750 Вт','saw',8400,'HOME',66],['MTR-254','Торцовочная пила 254 мм','saw',42900,'PRO',40],
['LSR-30','Лазерный уровень 30 м, зелёный луч','meas',13900,'PRO',81],['DST-60','Дальномер 60 м','meas',5900,'HOME',75],
['BIT-SET','Набор бит 32 шт.','cons',1490,'PRO',93],['DSK-125','Диск отрезной 125 мм, уп. 10','cons',1190,'PRO',90],['DRB-SDS','Набор буров SDS 5–12 мм','cons',2390,'PRO',70],['SND-150','Круги шлифовальные, уп. 50','cons',1690,'HOME',58]]
 .map((r,i)=>{const s=(i*37)%23;return {i,sku:r[0],n:r[1],c:r[2],p:r[3],ln:r[4],pop:r[5],st:[Math.max(0,(s*3)%41-4)+(r[2]==='cons'?40:0),(s*5)%17+(r[2]==='cons'?18:0),(s*7)%9]}});
const MODE={r:[1,'с НДС','Розница'],o:[.92,'опт −8%','Опт −8%'],b:[.85,'B2B −15% · без НДС','B2B −15%']};
const S={m:'r',cat:'all',inS:false,wh:-1,so:'pop',vw:'g',cart:new Map(),wd:0,step:'cart'};
const price=p=>Math.round(p.p*MODE[S.m][0]/10)*10;
const tot=p=>p.st.reduce((a,b)=>a+b,0);

/* ── иллюстрации товаров (чертёжный стиль) ── */
const Y='#FFD20A',L='#EDEDE8';
function ill(p){const a=`fill="none" stroke="${L}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`,ay=`fill="none" stroke="${Y}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;let g='';
  const k=p.sku;
  if(p.c==='drill'){const lg=k==='HMR-26'?30:0;g=`<path ${a} d="M${40-lg} 44H122Q132 44 132 54V70Q132 80 122 80H92L88 112H62L66 80H${50-lg}Q${40-lg} 80 ${40-lg} 70Z"/><path ${ay} d="M132 52H150L158 56V68L150 72H132"/><path ${a} d="M158 62H${k==='IMP-18'?172:190}"/><rect ${ay} x="52" y="112" width="48" height="20" rx="3"/><path ${a} d="M${48-lg} 52V72M${54-lg} 52V72"/><path ${ay} d="M90 84q8 4 6 14"/>`}
  else if(p.c==='grind'){g=k==='ORB-150'?`<ellipse ${ay} cx="100" cy="106" rx="62" ry="12"/><path ${a} d="M58 100V80Q58 52 100 52Q142 52 142 80V100"/><path ${a} d="M80 52V40H120V52"/><path ${a} d="M76 76H124"/>`
    :`<rect ${a} x="30" y="54" width="96" height="30" rx="14"/><path ${a} d="M40 62V76M46 62V76M52 62V76"/><path ${a} d="M126 60H140V78H126"/><ellipse ${ay} cx="152" cy="${k==='DSC-230'?96:90}" rx="${k==='DSC-230'?40:30}" ry="7"/><path ${a} d="M140 78V90M128 82Q150 72 176 84"/><path ${a} d="M82 54V40H100"/>`}
  else if(p.c==='saw'){g=k==='JIG-80'?`<path ${a} d="M50 48H140Q150 48 150 60V76H50Z"/><path ${a} d="M70 48Q74 30 96 30H128Q138 30 138 40V48"/><path ${ay} d="M46 86H154"/><path ${ay} d="M110 86V118l4 -4l-4 -4l4 -4l-4 -4l4 -4"/>`
    :k==='MTR-254'?`<path ${ay} d="M40 118H160"/><circle ${a} cx="100" cy="74" r="38"/><circle ${ay} cx="100" cy="74" r="6"/><path ${a} d="M100 118V108M60 70Q60 28 110 30H150"/><path ${a} d="M150 24V40"/>`
    :`<circle ${ay} cx="100" cy="78" r="38" stroke-dasharray="5 3"/><path ${a} d="M48 96H152V108H48Z"/><path ${a} d="M62 96V60Q62 40 100 40Q138 40 138 60V96"/><path ${a} d="M96 40Q100 20 124 22H140"/><circle ${a} cx="100" cy="78" r="5"/>`}
  else if(p.c==='meas'){g=k==='LSR-30'?`<rect ${a} x="70" y="50" width="60" height="62" rx="8"/><circle ${a} cx="100" cy="81" r="12"/><path ${ay} d="M100 81H186M100 81H14M100 69V10"/><path ${a} d="M80 112L70 132M120 112L130 132M100 112V134"/>`
    :`<rect ${a} x="62" y="30" width="56" height="96" rx="10"/><rect ${a} x="72" y="42" width="36" height="24" rx="3"/><path ${a} d="M78 80h24M78 90h24M78 100h24"/><path ${ay} d="M118 50H190" stroke-dasharray="6 5"/><circle ${ay} cx="118" cy="50" r="3"/>`}
  else{g=k==='DSK-125'||k==='SND-150'?`<circle ${ay} cx="86" cy="78" r="44"/><circle ${a} cx="86" cy="78" r="10"/><circle ${a} cx="118" cy="78" r="44" opacity=".45"/><path ${a} d="M50 78H62"/>`
    :k==='DRB-SDS'?[0,1,2,3,4].map(j=>`<path ${j%2?a:ay} d="M${48+j*24} ${30+j*4}V120M${44+j*24} ${50+j*4}l8 6l-8 6l8 6l-8 6l8 6"/>`).join('')
    :[0,1,2,3,4,5,6,7].map(j=>`<path ${j%2?a:ay} d="M${36+j*17} 36V108l4 10l4 -10V36Z"/>`).join('')}
  return `<svg viewBox="0 0 200 150" aria-hidden="true">${g}</svg>`}

/* ── режим цен ── */
const mode=$('#mode'),mpill=$('.pill',mode);
function movePill(inst){const b=$('button.on',mode);const o={x:b.offsetLeft-4,width:b.offsetWidth};gsap.set(mpill,{left:4});inst||reduce?gsap.set(mpill,o):gsap.to(mpill,{...o,duration:.5,ease:'expo.out'})}
mode.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.classList.contains('on'))return;$$('button',mode).forEach(x=>x.classList.toggle('on',x===b));S.m=b.dataset.m;movePill();
  render(true);qoRun(true);drawer();toast('Цены: '+MODE[S.m][2])});
addEventListener('resize',()=>movePill(true));

/* ── каталог ── */
$('#cats').innerHTML=CAT.map(([k,n],i)=>`<button type="button" data-c="${k}"${i?'':' class="on"'}>${n}<sup>${k==='all'?P.length:P.filter(p=>p.c===k).length}</sup></button>`).join('');
const stkH=p=>{const mx=Math.max(40,...p.st);return `<div class="stk">${p.st.map((v,w)=>`<div data-w="${w}">${WH[w]}<b class="${v?'':'z'}">${v?v+' шт':'нет'}</b><i style="--v:${Math.min(100,v/mx*100)}%"></i></div>`).join('')}</div>`};
const card=p=>{const pr=price(p),t=tot(p);return `<article class="it" data-i="${p.i}"><div class="ill">${ill(p)}<span class="ln${p.ln==='HOME'?' h':''}">${p.ln}</span></div><span class="sk">${p.sku}</span><h3>${p.n}</h3>${stkH(p)}<div class="ib"><div class="pr"><b>${rsd(pr)}</b><small class="${S.m==='r'?'':'d'}">${MODE[S.m][1]}</small></div><button class="add" type="button" data-add="${p.i}" aria-label="В корзину"${t?'':' disabled'}>+</button></div></article>`};
function list(){let L=P.filter(p=>(S.cat==='all'||p.c===S.cat)&&(!S.inS||(S.wh<0?tot(p):p.st[S.wh])>0));
  const sv=p=>S.wh<0?tot(p):p.st[S.wh];
  if(S.so==='lo')L.sort((a,b)=>a.p-b.p);else if(S.so==='hi')L.sort((a,b)=>b.p-a.p);else if(S.so==='st')L.sort((a,b)=>sv(b)-sv(a));else L.sort((a,b)=>b.pop-a.pop);return L}
function render(anim){const g=$('#grid'),L=list();
  const put=()=>{g.classList.toggle('ls',S.vw==='l');g.innerHTML=L.length?L.map(card).join(''):'<div class="empty">Под такие фильтры ничего нет. Снимите «В наличии» или выберите другой склад.</div>';
    if(anim&&!reduce)gsap.from(g.children,{opacity:0,y:20,duration:.6,stagger:.025,ease:'expo.out',clearProps:'all'});ScrollTrigger.refresh()};
  if(anim&&!reduce&&g.children.length)gsap.to(g.children,{opacity:0,duration:.15,onComplete:put,overwrite:true});else put()}
$('#cats').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('#cats button').forEach(x=>x.classList.toggle('on',x===b));S.cat=b.dataset.c;render(true)});
$('#inS').addEventListener('change',e=>{S.inS=e.target.checked;render(true)});
$('#whS').addEventListener('change',e=>{S.wh=+e.target.value;render(true)});
$('#so').addEventListener('change',e=>{S.so=e.target.value;render(true)});
$('.vw').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('.vw button').forEach(x=>x.classList.toggle('on',x===b));S.vw=b.dataset.v;render(true)});
$('#grid').addEventListener('click',e=>{const a=e.target.closest('[data-add]');if(!a)return;add(+a.dataset.add,1,a);a.classList.add('ok');a.textContent='✓';setTimeout(()=>{a.classList.remove('ok');a.textContent='+'},1100)});

/* ── поиск ── */
const q=$('#q'),sr=$('#sr');let fi=-1;
function search(){const v=q.value.trim().toLowerCase();if(!v){sr.classList.remove('op');return}
  const L=P.filter(p=>(p.sku+' '+p.n).toLowerCase().includes(v)||(v.includes('болгар')&&p.c==='grind')).slice(0,7);fi=-1;
  const mk=s=>s.replace(new RegExp('('+v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<mark>$1</mark>');
  sr.innerHTML=L.length?L.map(p=>`<button type="button" data-i="${p.i}"><span class="mono">${mk(p.sku)}</span><span>${mk(p.n)}</span><span class="mono" style="color:${tot(p)?'var(--ok)':'var(--no)'}">${tot(p)?tot(p)+' шт':'нет'}</span></button>`).join(''):`<p>По запросу «${q.value}» ничего. Попробуйте артикул, например DSC-125.</p>`;sr.classList.add('op')}
q.addEventListener('input',search);q.addEventListener('focus',search);
q.addEventListener('keydown',e=>{const bs=$$('button',sr);if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();fi=(fi+(e.key==='ArrowDown'?1:-1)+bs.length)%bs.length;bs.forEach((b,i)=>b.classList.toggle('f',i===fi))}
  if(e.key==='Enter'&&bs.length)(bs[fi]||bs[0]).click();if(e.key==='Escape'){sr.classList.remove('op');q.blur()}});
document.addEventListener('click',e=>{if(!e.target.closest('.srch'))sr.classList.remove('op')});
sr.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i;sr.classList.remove('op');q.value='';
  S.cat='all';S.inS=false;S.wh=-1;$('#inS').checked=false;$('#whS').value='-1';$$('#cats button').forEach((x,k)=>x.classList.toggle('on',!k));render(false);
  const el=$(`.it[data-i="${i}"]`);Kit.scrollTo(el,{offset:-200});setTimeout(()=>{if(!reduce)gsap.fromTo(el,{boxShadow:'inset 0 0 0 3px #FFD20A'},{boxShadow:'inset 0 0 0 0px #FFD20A',duration:1.6,delay:.4})},900)});

/* ── корзина ── */
const ov=$('#ov'),dr=$('#dr');
function add(i,n=1,from){S.cart.set(i,(S.cart.get(i)||0)+n);upd();const c=$('#cartB');c.classList.remove('bump');void c.offsetWidth;c.classList.add('bump');
  if(from&&!reduce){const r=from.getBoundingClientRect(),t=c.getBoundingClientRect();const f=document.createElement('i');f.className='fly';f.style.left=r.left+r.width/2+'px';f.style.top=r.top+r.height/2+'px';document.body.append(f);
    gsap.to(f,{x:t.left+t.width/2-(r.left+r.width/2),duration:.7,ease:'power2.in'});gsap.to(f,{y:t.top+t.height/2-(r.top+r.height/2),duration:.7,ease:'back.in(2)'});gsap.to(f,{rotate:180,scale:.4,duration:.7,onComplete:()=>f.remove()})}
  toast(`${P[i].sku} · +${n} шт в корзине`)}
const cnt=()=>[...S.cart.values()].reduce((a,b)=>a+b,0);
function upd(){$('#cartN').textContent=cnt();drawer()}
function openDr(){if(S.step==='ok')S.step='cart';drawer();dr.classList.add('op');ov.classList.add('op');Kit.stop()}
function closeDr(){dr.classList.remove('op');ov.classList.remove('op');Kit.start()}
$('#cartB').addEventListener('click',openDr);ov.addEventListener('click',closeDr);addEventListener('keydown',e=>{if(e.key==='Escape')closeDr()});
const keep=()=>['fN','fP','fI'].forEach(k=>{const el=$('#'+k);if(el)S[k]=el.value});
function drawer(){if(!dr)return;const n=cnt();let sum=0,sum0=0;S.cart.forEach((k,i)=>{sum+=price(P[i])*k;sum0+=P[i].p*k});
  let h=`<div class="dr-h"><h3>${S.step==='ok'?'Готово':'Корзина'}</h3><button type="button" data-x aria-label="Закрыть">✕</button></div>`;
  if(S.step==='ok'){dr.innerHTML=h+`<div class="dr-ok"><p class="ey">Заказ принят</p><h3>${S.ok}</h3><div class="doc">${S.okDoc}</div><p style="color:var(--mut)">Менеджер подтвердит в течение 15 минут. Статус заказа придёт в Viber.</p><button class="btn" type="button" data-x>Продолжить покупки</button></div>`;return}
  h+=`<div class="dr-m"><span>Цены: <b>${MODE[S.m][2]}</b></span><span>${n} шт</span></div>`;
  if(!n){dr.innerHTML=h+`<div class="dr-e"><p style="font:800 34px 'Roboto Flex';text-transform:uppercase;color:var(--tx);font-variation-settings:'wdth' 55">Пусто</p><p style="margin:8px 0 22px">Добавьте инструмент из каталога или вставьте список артикулов.</p><button class="btn sm" type="button" data-go>Заказ по артикулам</button></div>`;return}
  h+=`<div class="dr-l">${[...S.cart].map(([i,k])=>{const p=P[i],have=p.st[S.wd];return `<div class="ci"><div class="ill">${ill(p)}</div><div><span class="sk">${p.sku}</span><b>${p.n}</b>${have>=k?`<small>${WH[S.wd]}: ${have} шт · готово к выдаче</small>`:`<small class="w">${WH[S.wd]}: ${have} шт · остальное привезём за 1 день</small>`}<div class="qty"><button type="button" data-q="${i}" data-d="-1" aria-label="Меньше">−</button><span>${k}</span><button type="button" data-q="${i}" data-d="1" aria-label="Больше">+</button></div></div><b>${rsd(price(p)*k)}</b></div>`}).join('')}</div>`;
  h+=`<div class="dr-f"><select id="wd" aria-label="Склад выдачи">${WH.map((w,k)=>`<option value="${k}"${S.wd===k?' selected':''}>Самовывоз — ${w}</option>`).join('')}</select>
   <input id="fN" placeholder="${S.m==='b'?'Компания':'Имя'}" value="${S.fN||''}"><input id="fP" placeholder="Телефон" inputmode="tel" value="${S.fP||''}">${S.m==='b'?`<input id="fI" placeholder="ПИБ компании (9 цифр)" inputmode="numeric" value="${S.fI||''}">`:''}
   ${sum0>sum?`<div class="sm"><span>Без скидки</span><span>${rsd(sum0)}</span></div><div class="sm"><span>Скидка · ${MODE[S.m][2]}</span><span style="color:var(--ok)">−${rsd(sum0-sum)}</span></div>`:''}
   <div class="sm t"><span>Итого</span><span>${rsd(sum)}</span></div><button class="btn" type="button" data-ok>${S.m==='b'?'Выставить счёт':'Оформить заказ'}</button></div>`;
  dr.innerHTML=h}
dr.addEventListener('click',e=>{const t=e.target;
  if(t.closest('[data-x]')){closeDr();return}
  if(t.closest('[data-go]')){closeDr();Kit.scrollTo($('#qo'),{offset:-80});return}
  const b=t.closest('[data-q]');if(b){keep();const i=+b.dataset.q,v=(S.cart.get(i)||0)+ +b.dataset.d;v>0?S.cart.set(i,v):S.cart.delete(i);upd();return}
  if(t.closest('[data-ok]')){keep();let bad=0;[['fN',v=>v.trim().length>1],['fP',v=>v.replace(/\D/g,'').length>=8],['fI',v=>/^\d{9}$/.test(v.trim())]].forEach(([k,ok])=>{const el=$('#'+k);if(el){const x=!ok(el.value);el.classList.toggle('err',x);bad+=x}});
    if(bad){toast('Проверьте поля, отмеченные красным');return}
    const no='ЗК-'+String(400+Math.floor(Math.random()*600)).padStart(4,'0'),pos=S.cart.size,sh=cnt();let sum=0;S.cart.forEach((k,i)=>{sum+=price(P[i])*k;P[i].st[S.wd]=Math.max(0,P[i].st[S.wd]-k)});
    S.ok='№ '+no;S.okDoc=`${hm()} <b>сайт → 1С</b><br>Документ «${S.m==='b'?'Счёт на оплату':'Заказ клиента'}» <b>${no}</b> <em>создан</em><br>Резерв: ${pos} поз. · ${sh} шт · склад ${WH[S.wd]}<br>Сумма: ${rsd(sum)} · цены «${MODE[S.m][2]}»<br>${hm()} <b>CRM</b> → менеджер назначен <em>✓</em>`;
    logPush(`<b>сайт → 1С</b> Заказ клиента ${no} · резерв ${pos} поз. <em>✓</em>`,1);
    S.cart.clear();S.step='ok';upd();render(false)}});
dr.addEventListener('change',e=>{if(e.target.id==='wd'){keep();S.wd=+e.target.value;drawer()}});

/* ── заказ по артикулам ── */
let qoRes=null;
function qoRun(silent){if(silent&&!qoRes)return;const lines=$('#qoT').value.split('\n').map(s=>s.trim()).filter(Boolean);let sum=0,ok=0;
  qoRes=lines.map(l=>{const m=l.toUpperCase().match(/^([A-ZА-Я]{2,4}-[A-Z0-9]{2,4})[\s;,\t]+(\d+)/);if(!m)return {bad:'Не понял строку',l};const p=P.find(x=>x.sku===m[1]);const k=+m[2];
    if(!p)return {bad:'Нет такого артикула',sku:m[1],k};const t=tot(p);ok++;sum+=price(p)*k;return {p,k,t}});
  $('#qoR').innerHTML=(qoRes.length?qoRes.map(r=>r.p?`<div class="r"><span class="${r.t>=r.k?'ok':'no'}">${r.t>=r.k?'✓':'!'}</span><span class="y">${r.p.sku}</span><span class="n">${r.p.n}${r.t<r.k?` <small class="no">· есть ${r.t} шт</small>`:''}</span><span>×${r.k}</span><span>${rsd(price(r.p)*r.k)}</span></div>`:`<div class="r"><span class="no">✕</span><span class="no">${r.sku||'—'}</span><span class="n" style="color:var(--mut)">${r.bad}</span><span>${r.k?'×'+r.k:''}</span><span></span></div>`).join(''):'<p class="qr-e">Список пуст.</p>')+
   (ok?`<div class="qr-t"><span><span class="mono" style="color:var(--mut)">${ok} из ${qoRes.length} позиций · ${MODE[S.m][2]}</span><br><b>${rsd(sum)}</b></span><button class="btn" type="button" id="qoA">Добавить ${ok} поз. в корзину</button></div>`:'');
  if(!silent&&!reduce)gsap.from("#qoR .r",{x:30,opacity:0,duration:.5,stagger:.06,ease:'expo.out'})}
$('#qoB').addEventListener('click',()=>qoRun());
$('#qoR').addEventListener('click',e=>{if(e.target.id!=='qoA')return;qoRes.forEach(r=>{if(r.p)S.cart.set(r.p.i,(S.cart.get(r.p.i)||0)+r.k)});upd();toast('Позиции из списка добавлены в корзину');openDr()});

/* ── разбор шуруповёрта ── */
const PARTS=[
 {id:'sh',n:'Корпус',m:'PA6-GF30 · запчасть HSG-18',d:'Стеклонаполненный полиамид и прорезиненная рукоять. Переживает падение с лесов.',dx:0,dy:-200,st:14,pt:[690,-30],lb:[800,-64]},
 {id:'mo',n:'Бесщёточный мотор',m:'BL-18 · 60 Нм',d:'Нет щёток — нечему стираться. На 30% дольше работает от одного аккумулятора.',dx:-160,dy:0,st:6,pt:[260,175],lb:[300,96]},
 {id:'gb',n:'Редуктор',m:'2 скорости · металл',d:'Планетарный редуктор с металлическими шестернями: 0–500 и 0–1900 об/мин.',dx:-40,dy:0,st:9,pt:[500,262],lb:[420,338]},
 {id:'cl',n:'Муфта',m:'21 положение',d:'Не даст сорвать шлиц и провернуть саморез в гипсокартоне.',dx:60,dy:0,st:22,pt:[770,170],lb:[720,104]},
 {id:'ch',n:'Патрон',m:'13 мм · металл',d:'Быстрозажимной, с фиксацией. Держит сверло без ключа.',dx:130,dy:0,st:11,pt:[920,248],lb:[880,334]},
 {id:'bt',n:'Бита',m:'PH2 · S2',d:'Сталь S2, закалка по всей длине. В наборе BIT-SET — 32 штуки.',dx:200,dy:0,st:310,pt:[1130,212],lb:[1010,150]},
 {id:'ba',n:'Аккумулятор',m:'18V · 4,0 Ач · BAT-18',d:'Подходит ко всем 18V-инструментам линейки. Зарядка за 45 минут.',dx:0,dy:120,st:37,pt:[600,620],lb:[660,646]}];
$('#xrs').innerHTML=`<svg viewBox="80 -110 1140 800" aria-label="Шуруповёрт DRL-18 в разобранном виде">
 <defs><pattern id="cu" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#B8733A"/><rect width="4" height="8" fill="#D08A48"/></pattern></defs>
 <g class="pt" id="p-ba"><rect x="380" y="470" width="220" height="92" rx="8" fill="#1B1E22" stroke="#3A3F46" stroke-width="2"/><rect x="380" y="486" width="220" height="12" fill="${Y}"/><text x="400" y="538" style="fill:#EDEDE8;font-size:20px">18V · 4,0 Ач</text>${[0,1,2,3].map(j=>`<rect x="${520+j*16}" y="524" width="10" height="16" fill="#3DDC84"/>`).join('')}</g>
 <g class="pt" id="p-mo"><rect x="360" y="178" width="120" height="84" rx="6" fill="url(#cu)"/><rect x="352" y="186" width="14" height="68" rx="4" fill="#8C939C"/><rect x="474" y="186" width="14" height="68" rx="4" fill="#8C939C"/><path d="M488 220H500" stroke="#C9CED6" stroke-width="8"/></g>
 <g class="pt" id="p-gb"><rect x="500" y="184" width="110" height="72" rx="6" fill="#5B626B"/>${[0,1,2,3,4].map(j=>`<path d="M${516+j*20} 184V256" stroke="#3F454D" stroke-width="5"/>`).join('')}<circle cx="555" cy="220" r="18" fill="none" stroke="#C9CED6" stroke-width="3" stroke-dasharray="5 4"/></g>
 <g class="pt" id="p-sh"><path class="sol" d="M360 150H690Q712 150 712 172V268Q712 290 690 290H560L548 470H420L432 290H360Q320 290 320 250V190Q320 150 360 150Z" fill="${Y}"/><path class="sol" d="M442 300H546L536 462H432Z" fill="#24282E"/><path class="sol" d="M548 306Q574 312 570 350L554 352Z" fill="#24282E"/>${[0,1,2,3].map(j=>`<path class="sol" d="M${336+j*10} 196V244" stroke="#0F1114" stroke-width="4" stroke-linecap="round"/>`).join('')}<path d="M360 150H690Q712 150 712 172V268Q712 290 690 290H560L548 470H420L432 290H360Q320 290 320 250V190Q320 150 360 150Z" fill="none" stroke="${Y}" stroke-width="2" stroke-dasharray="7 6"/></g>
 <g class="pt" id="p-cl"><rect x="712" y="170" width="44" height="100" rx="8" fill="#2A2E34" stroke="#3A3F46" stroke-width="2"/>${[0,1,2,3,4,5,6].map(j=>`<path d="M716 ${182+j*13}H${j%3?726:734}" stroke="${Y}" stroke-width="2.5"/>`).join('')}</g>
 <g class="pt" id="p-ch"><path d="M756 186L840 196L866 206V234L840 244L756 254Z" fill="#16181B" stroke="#3A3F46" stroke-width="2"/>${[0,1,2,3,4,5].map(j=>`<path d="M${770+j*12} ${190+j*1.2}V${250-j*1.2}" stroke="#3A3F46" stroke-width="3"/>`).join('')}</g>
 <g class="pt" id="p-bt"><path d="M866 212H970L986 220L970 228H866Z" fill="#C9CED6"/><path d="M900 212V228M930 212V228" stroke="#8C939C" stroke-width="2"/></g>
 <g id="lbs">${PARTS.map((p,i)=>{const [x,y]=p.pt,[lx,ly]=p.lb,r=lx>=x;return `<g class="lb" id="l-${p.id}" opacity="0"><path d="M${x} ${y}L${lx} ${ly}H${lx+(r?170:-170)}" fill="none" stroke="${Y}" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="5" fill="${Y}"/><text x="${lx+(r?6:-6)}" y="${ly-10}" text-anchor="${r?'start':'end'}">0${i+1} ${p.n}</text><text class="s" x="${lx+(r?6:-6)}" y="${ly+26}" text-anchor="${r?'start':'end'}">${p.st} шт · склад</text></g>`}).join('')}</g>
</svg>`;
$('#xrn').innerHTML=PARTS.map(()=>'<i></i>').join('');
let xi=-2;
function xrSet(i){if(i===xi)return;xi=i;const c=$('#xrc');
  if(i<0)c.innerHTML='<span class="mono">Шуруповёрт 18V · DRL-18</span><b>Сначала целиком</b><p>Листайте — разберём самый продаваемый шуруповёрт до винтика. Каждая деталь есть на складе как запчасть.</p>';
  else if(i>=PARTS.length)c.innerHTML='<span class="mono">Сервис ТЕХПРО</span><b>Всё это — на складе</b><p>Ремонт за 48 часов, а на время ремонта B2B-клиенты получают подменный инструмент.</p><div class="st">● 7 из 7 запчастей в наличии</div>';
  else{const p=PARTS[i];c.innerHTML=`<span class="mono">${p.m}</span><b>${p.n}</b><p>${p.d}</p><div class="st">● Запчасть в наличии: ${p.st} шт</div>`}
  $('#xrk').textContent=String(Math.min(PARTS.length,Math.max(1,i+1))).padStart(2,'0');
  $$('#xrn i').forEach((el,k)=>el.classList.toggle('on',k<=i));
  PARTS.forEach((p,k)=>$('#p-'+p.id).classList.toggle('hl',k===i));
  if(!reduce)gsap.fromTo(c.children,{y:16,opacity:0},{y:0,opacity:1,duration:.5,stagger:.05,ease:'expo.out',overwrite:true})}
xrSet(-1);

/* ── схема интеграции и журнал ── */
$('#syd').innerHTML=`<svg viewBox="0 0 600 440" preserveAspectRatio="xMidYMid meet">
 <path id="e0" d="M150 282C150 230 200 168 300 168" fill="none" stroke="#2B3036" stroke-width="2" stroke-dasharray="4 6"/>
 <path id="e1" d="M300 168C400 168 450 230 450 282" fill="none" stroke="#2B3036" stroke-width="2" stroke-dasharray="4 6"/>
 <path id="e2" d="M262 340H338" fill="none" stroke="#2B3036" stroke-width="2" stroke-dasharray="4 6"/>
 ${[['1С',150,330,'остатки · цены · документы'],['Сайт',300,120,'каталог · корзина · кабинет'],['CRM',450,330,'клиенты · статусы · Viber']].map(([n,x,y,s],k)=>`<g transform="translate(${x} ${y})"><rect x="-112" y="-48" width="224" height="96" fill="#171A1E" stroke="${k===1?Y:'#2B3036'}" stroke-width="2"/><text class="nm" text-anchor="middle" y="4">${n}</text><text text-anchor="middle" y="30">${s}</text></g>`).join('')}
 <g id="pk"></g></svg>`;
const EP=[0,1,2].map(k=>$('#e'+k));
const PK=[];
function packet(edge,rev,col){if(reduce)return;const len=EP[edge].getTotalLength();const r=document.createElementNS('http://www.w3.org/2000/svg','rect');r.setAttribute('width',14);r.setAttribute('height',14);r.setAttribute('x',-7);r.setAttribute('y',-7);r.setAttribute('fill',col||Y);$('#pk').append(r);
  const o={t:0};gsap.to(o,{t:1,duration:1.4,ease:'power1.inOut',onUpdate:()=>{const pt=EP[edge].getPointAtLength((rev?1-o.t:o.t)*len);r.setAttribute('transform',`translate(${pt.x} ${pt.y}) rotate(45)`)},onComplete:()=>r.remove()})}
const log=$('#log');let logN=0;
function logPush(html,kind){const d=document.createElement('div');d.innerHTML=`${hm()} ${html}`;log.append(d);logN++;$('#logN').textContent=logN+' событий';
  while(log.children.length>32)log.children[1].remove();
  if(!reduce)gsap.from(d,{opacity:0,x:-14,duration:.4});
  if(kind===0)packet(0,true);else if(kind===1)packet(0,false,'#3DDC84');else if(kind===2)packet(1,false,'#3DDC84');else if(kind===3)packet(2,true)}
let syncT=0;
setInterval(()=>{syncT++;$('#syncA').textContent=syncT<3?'только что':syncT+' сек назад'},1000);
const ORD=['ЗК-0409','ЗК-0410','ЗК-0411','ЗК-0412'];let oi=0;
function tick(init){const r=Math.random();
  if(r<.6){const p=P[Math.floor(Math.random()*P.length)],w=Math.floor(Math.random()*3),was=p.st[w];
    const d=was===0||Math.random()<.18?8+Math.floor(Math.random()*14):-(1+Math.floor(Math.random()*Math.min(3,was)));p.st[w]=Math.max(0,was+d);
    logPush(`<b>1С → сайт</b> остатки ${p.sku} · ${WH[w]} ${was} → <em>${p.st[w]}</em>${d>0?' (поступление)':''}`,0);if(!init){liveStock(p,w);heroWh()}syncT=0}
  else if(r<.8){const o=ORD[oi++%ORD.length];logPush(`<b>CRM</b> статус ${o}: «${['Собран','Отгружен','Выдан'][oi%3]}» · Viber клиенту <em>✓</em>`,3)}
  else if(r<.9)logPush(`<b>1С → сайт</b> цены: тип «${['Розница','Опт','B2B'][Math.floor(Math.random()*3)]}» · ${P.length} позиций <em>OK</em>`,0);
  else logPush(`<b>сайт → CRM</b> новый клиент · ${['ООО «Градња»','ИП Јовановић','Монтаж-НС'][Math.floor(Math.random()*3)]} <em>✓</em>`,2)}
function liveStock(p,w){const el=$(`.it[data-i="${p.i}"] .stk [data-w="${w}"]`);if(!el)return;const v=p.st[w],b=el.querySelector('b');b.textContent=v?v+' шт':'нет';b.classList.toggle('z',!v);
  el.querySelector('i').style.setProperty('--v',Math.min(100,v/Math.max(40,...p.st)*100)+'%');el.classList.add('hot');setTimeout(()=>el.classList.remove('hot'),1400);
  const a=$(`.it[data-i="${p.i}"] .add`);if(a)a.disabled=!tot(p)}
const whB=$$('#wh b');const whV=[0,0,0];
function heroWh(inst){const t=[0,1,2].map(w=>P.reduce((a,p)=>a+p.st[w],0)*7+[1840,620,310][w]);
  t.forEach((v,w)=>{if(whV[w]===v)return;const o={v:whV[w]};whV[w]=v;if(inst||reduce){whB[w].textContent=nf(v);return}
    whB[w].classList.add('hot');gsap.to(o,{v,duration:inst===0?2:.8,ease:'power2.out',onUpdate:()=>whB[w].textContent=nf(o.v),onComplete:()=>whB[w].classList.remove('hot')})})}

render(false);qoRun();requestAnimationFrame(()=>movePill(true));document.fonts.ready.then(()=>movePill(true));
for(let k=0;k<12;k++)tick(1);render(false);

/* ── движение ── */
const pl=$('.pl');
if(reduce){pl.classList.add('off');heroWh(true);PARTS.forEach(p=>{gsap.set('#p-'+p.id,{x:p.dx,y:p.dy})});$$('#p-sh .sol').forEach(s=>s.style.opacity=.1);$$('.lb').forEach(l=>l.setAttribute('opacity',1));xrSet(PARTS.length);return}
setInterval(tick,2600);

Kit.stop();
const PL=[['Подключение к 1С:Предприятие','OK'],['Склад Белград · Земун','2 418 шт'],['Склад Нови-Сад','1 106 шт'],['Склад Ниш','734 шт'],['Цены: розница / опт / B2B','OK']];
$('#pll').innerHTML=PL.map(([a,b])=>`<div><span>${a}</span><span>${b}</span></div>`).join('');
const h1L=$$('.hero h1 .ln');
gsap.set(h1L,{yPercent:110,fontVariationSettings:"'wdth' 151"});gsap.set('.h-ph',{clipPath:'inset(100% 0% 0% 0%)'});gsap.set(['.h-sd > *','.tag','.wh'],{opacity:0,y:30});
gsap.timeline({onComplete:()=>{pl.classList.add('off');Kit.start();Kit.release();intro()}})
 .to('#pll div',{opacity:1,duration:.12,stagger:.22})
 .to('.pl-bar i',{width:'100%',duration:1.3,ease:'power2.inOut'},0)
 .fromTo(pl,{clipPath:'inset(0% 0% 0% 0%)'},{clipPath:'inset(0% 0% 100% 0%)',duration:.9,ease:'expo.inOut'},'+=.15');
function intro(){gsap.timeline()
  .to(h1L,{yPercent:0,duration:1.1,stagger:.08,ease:'expo.out'},0)
  .to(h1L,{fontVariationSettings:"'wdth' 38",duration:1.5,stagger:.08,ease:'expo.inOut'},.15)
  .to('.h-sd > *',{opacity:1,y:0,duration:1,stagger:.08,ease:'expo.out'},.5)
  .to('.h-ph',{clipPath:'inset(0% 0% 0% 0%)',duration:1.4,ease:'expo.inOut'},.35)
  .fromTo('#hImg',{scale:1.3},{scale:1,duration:2,ease:'expo.out'},.5)
  .to(['.tag','.wh'],{opacity:1,y:0,duration:1,stagger:.12,ease:'expo.out',onStart:()=>heroWh(0)},1.2)}

Kit.ready(()=>{
  ScrollTrigger.create({start:0,end:'max',onUpdate:s=>{const h=s.direction>0&&s.scroll()>500;$('#hd').classList.toggle('hid',h);document.body.classList.toggle('hdh',h)}});
  gsap.to('#hImg',{yPercent:12,ease:'none',scrollTrigger:{trigger:'.h-ph',start:'top bottom',end:'bottom top',scrub:true}});

  /* разбор */
  const tl=gsap.timeline({scrollTrigger:{trigger:'#xr',pin:true,start:'top top',end:()=>'+='+innerHeight*4.2,scrub:.7,invalidateOnRefresh:true,
    onUpdate:()=>{const t=tl.time();let i=-1;PARTS.forEach((p,k)=>{if(t>=tl.labels['l'+k]-.05)i=k});if(t>=tl.labels.end-.05)i=PARTS.length;xrSet(i)}}});
  tl.to({},{duration:.5}).addLabel('ex');
  PARTS.forEach((p,k)=>tl.to('#p-'+p.id,{x:p.dx,y:p.dy,duration:1.3,ease:'power3.inOut'},'ex+='+k*.06));
  tl.to('#p-sh .sol',{opacity:.08,duration:.8},'ex+=.3');
  PARTS.forEach((p,k)=>{tl.addLabel('l'+k,'+=.15');const l=$('#l-'+p.id),ln=l.querySelector('path'),L2=ln.getTotalLength();gsap.set(ln,{strokeDasharray:L2,strokeDashoffset:L2});
    tl.to(l,{attr:{opacity:1},duration:.15},'l'+k).to(ln,{strokeDashoffset:0,duration:.5,ease:'power2.out'},'l'+k).to({},{duration:.4})});
  tl.addLabel('end','+=.1').to({},{duration:.8});

  gsap.fromTo('.ft-big',{fontVariationSettings:"'wdth' 151"},{fontVariationSettings:"'wdth' 38",ease:'none',scrollTrigger:{trigger:'.ft-big',start:'top bottom',end:'bottom 85%',scrub:.5}});
  gsap.from('.sy-d,.log',{y:60,opacity:0,duration:1.1,stagger:.1,ease:'expo.out',scrollTrigger:{trigger:'.sy-g',start:'top 85%'}});
  ScrollTrigger.sort();ScrollTrigger.refresh();
});
})();
