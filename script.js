/* Reinicio 14 días — cascarón público. Datos privados en content-hub-data/reinicio.json. */
{
const START='2026-12-06';
const ITEMS=[
 ['Cero refresco con azúcar','Agua, café o refresco sin azúcar'],
 ['Bodega: solo lo de la lista','Un gusto planificado a la semana, el sábado'],
 ['Comí solo dentro de la ventana',''],
 ['Proteína en cada comida','Huevos, caraotas, sardina, atún o pollo'],
 ['Caminé 30 minutos','Seguidos o en tres de 10'],
 ['Cara mañana y noche','Lavar e hidratar; de día, protector solar'],
 ['Noche limpia','Celular fuera del cuarto al dormir']];
const META=6;
const PEND=[
 ['derm','Dermatólogo','Revisión de la piel de la cara'],
 ['sangre','Examen de sangre','Glicemia en ayunas, HbA1c y perfil lipídico'],
 ['corte','Corte y barba pareja','Lados bajos, rizos arriba; afeitado o barba corta pareja'],
 ['kit','Kit de cara','Limpiador suave, hidratante y protector FPS 50']];

const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const parse=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const WD=['dom','lun','mar','mié','jue','vie','sáb'];
const MO=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const money=v=>'$'+(Math.round(v*10)/10).toLocaleString('es-VE',{minimumFractionDigits:0,maximumFractionDigits:1});

const S={cfg:{win:12,p:{}},dias:{},shop:{p:{},d:{}}};
try{const s=JSON.parse(localStorage.getItem('reinicio.cache')||localStorage.getItem('reinicio14')||'null');if(s){S.cfg=s.cfg||S.cfg;S.dias=s.dias||{};S.shop=s.shop||S.shop}}catch(e){}
const lsSave=()=>{try{localStorage.setItem('reinicio.cache',JSON.stringify(S))}catch(e){}};

const startD=parse(START);
const today=new Date();today.setHours(0,0,0,0);
let idx=Math.round((today-startD)/864e5);
let sel=Math.min(13,Math.max(0,idx));
const dayKey=i=>key(addD(startD,i));
const getDay=k=>{const d=S.dias[k]||{c:[],peso:null,nota:''};const c=ITEMS.map((_,i)=>!!d.c[i]);return Object.assign({},d,{c})};

function save(){lsSave();if(!token){syncDot("","Guardado en este dispositivo");return}syncDot("busy","Guardando…");clearTimeout(saveTimer);saveTimer=setTimeout(push,800)}

function renderDays(){
  $('days').innerHTML=Array.from({length:14},(_,i)=>{
    const d=getDay(dayKey(i)),f=d.c.filter(Boolean).length/ITEMS.length;
    const dt=addD(startD,i);
    return `<button class="d${i===sel?' sel':''}${i>idx?' fut':''}" data-i="${i}" type="button" aria-label="Día ${i+1}, ${dt.getDate()} de ${MO[dt.getMonth()]}"><span class="ring" style="--f:${f}"><span>${i+1}</span></span><small>${WD[dt.getDay()]}</small></button>`}).join('');
}
function renderDay(){
  const k=dayKey(sel),d=getDay(k),dt=parse(k),w=+S.cfg.win;
  $('dtitle').textContent='Día '+(sel+1)+' de 14';
  $('ddate').textContent=WD[dt.getDay()]+' '+dt.getDate()+' de '+MO[dt.getMonth()]+(sel===idx?' · hoy':sel>idx?' · todavía no llega':'');
  $('chk').innerHTML=ITEMS.map((it,i)=>`<li><label><input type="checkbox" id="c${i}" data-c="${i}"${d.c[i]?' checked':''}><span><b>${it[0]}</b><span>${i===2?`De ${w}:00 a ${w+8}:00`:it[1]}</span></span></label></li>`).join('');
  $('peso').value=d.peso??'';$('nota').value=d.nota||'';
  const n=d.c.filter(Boolean).length;
  $('score').textContent=n+' de '+ITEMS.length;
  $('scoret').textContent=n>=META?'Día cumplido':'Meta: '+META+' de '+ITEMS.length+' cada día';
  const ws=Object.keys(S.dias).sort().map(x=>S.dias[x].peso).filter(v=>v>0);
  $('pdelta').textContent=ws.length>1?((ws[ws.length-1]-ws[0])<=0?'Llevas ':'Subiste ')+Math.abs(ws[ws.length-1]-ws[0]).toFixed(1)+' kg desde el primer registro':'Pésate una vez por semana, mismo día';
  $('pend').innerHTML=PEND.map(p=>`<li><label><input type="checkbox" data-p="${p[0]}" id="p-${p[0]}"${S.cfg.p&&S.cfg.p[p[0]]?' checked':''}><span><b>${p[1]}</b><span>${p[2]}</span></span></label></li>`).join('');
  $('win').value=String(w);
  const done=Array.from({length:Math.min(idx+1,14)},(_,i)=>getDay(dayKey(i)).c.filter(Boolean).length>=META).filter(Boolean).length;
  $('sub').textContent=idx<0?'Empieza mañana, domingo 6. Esta noche no compres nada en la bodega.':idx>13?'Terminaste los 14 días: '+done+' cumplidos. Toca subir de nivel.':'Día '+(idx+1)+' de 14 · '+done+' días cumplidos. Marca cada noche antes de dormir.';
}
function setDay(fn){const k=dayKey(sel),d=JSON.parse(JSON.stringify(getDay(k)));fn(d);d.u=Date.now();S.dias[k]=d;save('dias/'+k,d);renderDays();renderDay()}

$('days').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;sel=+b.dataset.i;renderDays();renderDay()});
$('chk').addEventListener('change',e=>{const i=+e.target.dataset.c;setDay(d=>{d.c[i]=e.target.checked})});
$('peso').addEventListener('change',e=>{const v=parseFloat(e.target.value);setDay(d=>{d.peso=v>0?v:null})});
$('nota').addEventListener('input',e=>{const k=dayKey(sel),d=JSON.parse(JSON.stringify(getDay(k)));d.nota=e.target.value.slice(0,2000);d.u=Date.now();S.dias[k]=d;save('dias/'+k,d)});
$('pend').addEventListener('change',e=>{S.cfg=Object.assign({},S.cfg,{p:Object.assign({},S.cfg.p,{[e.target.dataset.p]:e.target.checked}),u:Date.now()});save('config/main',S.cfg)});
$('win').addEventListener('change',e=>{S.cfg=Object.assign({},S.cfg,{win:+e.target.value,u:Date.now()});save('config/main',S.cfg);renderDay();renderMeals();draw()});

/* ---------- menú y compras: la lista sale del menú ----------
   Precios reales: Rio Market (USD) y Mi Todo Hogar (Bs a 935,48), 06/12/2026.
   g: gramos; und: unidades. pack = presentación que se compra; kg = precio por kg a granel (step = redondeo en g). */
const FOODS={
 pollo:{n:'Muslo de pollo',g:'p',u:'g',kg:4.66,step:100,st:'Rio Market · a granel'},
 huevos:{n:'Huevos',g:'p',u:'und',pack:30,pl:'cartón de 30',pp:5.15,st:'Rio Market'},
 atun:{n:'Atún en aceite',g:'p',u:'lata',pack:1,pl:'lata de 160 g',pp:1.75,st:'Rio Market · Tunnis'},
 sardina:{n:'Sardinas en tomate',g:'p',u:'lata',pack:1,pl:'lata de 170 g',pp:0.84,st:'Rio Market · Doña Tita'},
 caraotas:{n:'Caraotas negras',g:'c',u:'g',pack:1000,pl:'1 kg',pp:3.08,st:'Rio Market · Vicone'},
 harina:{n:'Harina de maíz',g:'c',u:'g',pack:1000,pl:'1 kg',pp:0.89,st:'Rio Market · Ideal'},
 arroz:{n:'Arroz',g:'c',u:'g',pack:1000,pl:'1 kg',pp:0.85,st:'Mi Todo Hogar · Doña Alicia'},
 pasta:{n:'Pasta',g:'c',u:'g',pack:1000,pl:'1 kg',pp:1.55,st:'Mi Todo Hogar · Mary'},
 cambur:{n:'Cambur',g:'v',u:'g',kg:1.59,step:100,st:'Rio Market · a granel'},
 repollo:{n:'Repollo',g:'v',u:'g',kg:0.86,step:100,st:'Rio Market · 1 repollo pequeño'},
 zanahoria:{n:'Zanahoria',g:'v',u:'g',kg:2.59,step:50,st:'Rio Market · a granel'},
 tomate:{n:'Tomate',g:'v',u:'g',kg:4.78,step:50,st:'Rio Market · perita'},
 cebolla:{n:'Cebolla',g:'v',u:'g',kg:2.79,step:50,st:'Rio Market · a granel'},
 aji:{n:'Ají dulce',g:'v',u:'g',kg:1.69,step:50,st:'Rio Market · a granel'},
 limon:{n:'Limón',g:'v',u:'g',kg:2.74,step:50,st:'Rio Market · a granel'},
 mani:{n:'Maní sin sal',g:'v',u:'g',pack:200,pl:'200 g',pp:2.30,st:'Rio Market'},
 ajo:{n:'Ajo',g:'s',u:'g',kg:11.56,step:50,st:'Rio Market · 1 cabeza grande'},
 onoto:{n:'Onoto molido',g:'s',u:'g',pack:25,pl:'sobre de 25 g',pp:0.79,st:'Mi Todo Hogar · Nella'},
 comino:{n:'Comino molido',g:'s',u:'g',kg:16.7,step:10,st:'Rio Market · a granel'},
 solar:{n:'Protector solar facial FPS 50',g:'o',u:'und',pack:1,pl:'50 g',pp:6.29,st:'Mi Todo Hogar · Dernier'},
 limp:{n:'Limpiador facial suave',g:'o',u:'und',pack:1,pl:'barra 90 g',pp:3.15,st:'Rio Market · Zoah'},
 hidr:{n:'Crema hidratante facial',g:'o',u:'und',pack:1,pl:'120 g',pp:7.70,st:'Mi Todo Hogar · Dernier'}};
const GROUPS=[['p','Proteína'],['c','Granos y harinas'],['v','Frutas, verduras y maní'],['s','Condimentos'],['o','Una sola vez: cara']];
const MEALS={
 A:{n:'Arepas con perico',k:640,pr:26,ing:{harina:100,huevos:3,tomate:60,cebolla:40,aji:10},
    how:'2 arepas medianas (100 g de harina) asadas en budare, no fritas. Perico: sofríe tomate, cebolla y ají con 1 cucharadita de aceite y revuelve los 3 huevos.'},
 B:{n:'Arepas con sardinas guisadas',k:610,pr:33,ing:{harina:100,sardina:1,tomate:60,cebolla:40,aji:10},
    how:'2 arepas asadas. Sofríe tomate, cebolla y ají, agrega la lata de sardinas escurrida y desmenúzala 3 minutos.'},
 C:{n:'Arepas con caraotas y huevo',k:660,pr:29,ing:{harina:100,caraotas:70,huevos:1},
    how:'2 arepas asadas, 1 taza de caraotas del lote y 1 huevo revuelto o sancochado.'},
 M1:{n:'Cambur y maní',k:275,pr:8,ing:{cambur:170,mani:30},how:'1 cambur y un puñito de maní (30 g, unas 2 cucharadas).'},
 M2:{n:'Cambur y 2 huevos sancochados',k:250,pr:13,ing:{cambur:170,huevos:2},how:'Sancocha los huevos la noche anterior y guárdalos en la nevera.'},
 X:{n:'Arroz, caraotas, pollo y ensalada',k:850,pr:71,ing:{arroz:60,caraotas:70,pollo:500,repollo:120,zanahoria:50,limon:30,ajo:4,onoto:1.5,comino:1,cebolla:20},
    how:'1 taza de arroz, 1 taza de caraotas y 2 muslos sin piel del lote. Ensalada de repollo y zanahoria rallados con limón y sal. Cuenta 500 g de muslo crudo con hueso por porción.'},
 Y:{n:'Pasta con salsa de atún y ensalada',k:840,pr:66,ing:{pasta:100,atun:2,tomate:80,cebolla:40,ajo:3,repollo:120,zanahoria:50,limon:30},
    how:'100 g de pasta seca. Salsa: tomate, cebolla y ajo sofritos con 2 latas de atún escurrido. Sin queso encima. La misma ensalada de repollo.'}};
const WEEK=[['A','M2','X'],['B','M1','X'],['C','M1','Y'],['A','M1','X'],['B','M1','X'],['C','M1','Y'],['A','M1','X']]; // dom..sáb
const WDL=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
function need(){const n={};for(const d of WEEK)for(const m of d)for(const[f,q]of Object.entries(MEALS[m].ing))n[f]=(n[f]||0)+q;for(const f of['solar','limp','hidr'])n[f]=1;return n}
function buyOf(f,q){const F=FOODS[f];
  if(F.kg){const g=Math.ceil(q/F.step)*F.step;return{txt:(g>=1000?(g/1000).toLocaleString('es-VE')+' kg':g+' g'),cost:g/1000*F.kg,eat:q/1000*F.kg}}
  const n=Math.ceil(q/F.pack-1e-9);return{txt:n+' × '+F.pl,cost:n*F.pp,eat:q/F.pack*F.pp}}
const qtxt=(f,q)=>{const u=FOODS[f].u;if(u==='g')return q>=1000?(Math.round(q/100)/10).toLocaleString('es-VE')+' kg':Math.round(q)+' g';return q+' '+(u==='lata'?(q===1?'lata':'latas'):'und');};
let mday=null;
function renderMeals(){
  const w=+S.cfg.win,t=h=>{const H=Math.floor(h),M=Math.round((h-H)*60);return (H>12?H-12:H)+':'+String(M).padStart(2,'0')+(H>=12?' pm':' am')};
  if(mday===null)mday=parse(dayKey(sel)).getDay();
  $('mdays').innerHTML=WDL.map((d,i)=>`<button type="button" class="chip${i===mday?' on':''}" data-md="${i}">${d.slice(0,3)}</button>`).join('');
  const day=WEEK[mday],at=[w+.5,w+4,w+7.5],lab=['Comida 1','Merienda','Comida 2, cierra la ventana'];
  let k=0,p=0;
  $('meals').innerHTML=day.map((id,i)=>{const m=MEALS[id];k+=m.k;p+=m.pr;
    return `<div class="meal"><time>${t(at[i])}</time><div><b>${lab[i]}: ${m.n}</b><p>${m.how}</p><div class="k">≈ ${m.k} kcal · ${m.pr} g proteína</div></div></div>`}).join('');
  $('mtot').textContent=WDL[mday]+': ≈ '+k.toLocaleString('es-VE')+' kcal y '+p+' g de proteína.';
  $('week').innerHTML=WEEK.map((d,i)=>`<tr${i===mday?' class="sel"':''}><td>${WDL[i]}</td><td>${MEALS[d[0]].n}</td><td>${MEALS[d[1]].n}</td><td>${MEALS[d[2]].n}</td></tr>`).join('');
}
$('mdays').addEventListener('click',e=>{const b=e.target.closest('[data-md]');if(!b)return;mday=+b.dataset.md;renderMeals()});
function renderShop(){
  const N=need();let caja=0,falta=0,come=0,real=0;
  $('tbl').tBodies[0].innerHTML=GROUPS.map(([g,gl])=>{
    const rows=Object.keys(FOODS).filter(f=>FOODS[f].g===g&&N[f]);
    return `<tr class="grp"><td colspan="5">${gl}</td></tr>`+rows.map(f=>{
      const F=FOODS[f],b=buyOf(f,N[f]),pr=S.shop.p[f],got=!!S.shop.d[f];
      if(g!=='o'){caja+=b.cost;come+=b.eat;if(!got)falta+=b.cost}
      if(pr>0)real+=pr;
      const para=g==='o'?'':`<span class="mut">menú: ${qtxt(f,N[f])} · </span>`;
      return `<tr class="${got?'got':''}"><td class="r"><input type="checkbox" data-g="${f}" aria-label="Comprado: ${esc(F.n)}"${got?' checked':''}></td><td><b>${esc(F.n)}</b><div class="k">${esc(F.st)}</div></td><td class="q">${para}comprar ${esc(b.txt)}</td><td class="n e">${money(b.cost)}</td><td class="n pi"><input type="number" step="0.1" min="0" inputmode="decimal" data-pr="${f}" aria-label="Precio real de ${esc(F.n)}" value="${pr>0?pr:''}"></td></tr>`}).join('')}).join('');
  $('tot').innerHTML=`<div>Pagas en caja<b>${money(caja)}</b></div><div>Falta por comprar<b>${money(falta)}</b></div><div>Lo que comes en la semana<b>${money(come)}</b></div><div>Real anotado<b>${money(real)}</b></div>`;
}
$('tbl').addEventListener('change',e=>{
  const g=e.target.dataset.g,pr=e.target.dataset.pr;
  if(g){S.shop={p:S.shop.p,d:Object.assign({},S.shop.d,{[g]:e.target.checked}),u:Date.now()}}
  else if(pr){const v=parseFloat(e.target.value);S.shop={d:S.shop.d,p:Object.assign({},S.shop.p,{[pr]:v>0?v:0}),u:Date.now()}}
  else return;
  save('compras/semana',S.shop);renderShop();
});
$('clr').addEventListener('click',()=>{S.shop={p:S.shop.p,d:{},u:Date.now()};save('compras/semana',S.shop);renderShop()});

const s=$('clk');
function draw(){
  const W=s.clientWidth,H=s.clientHeight;if(!W)return;
  const c=W/2,R=W/2-6,r=R-30,w=+S.cfg.win;
  const now=new Date(),h=now.getHours()+now.getMinutes()/60;
  const P=(hh,rr)=>{const a=hh/24*2*Math.PI-Math.PI/2;return[c+rr*Math.cos(a),c+rr*Math.sin(a)]};
  const arc=(a,b,rr)=>{const[x1,y1]=P(a,rr),[x2,y2]=P(b,rr);return `M${x1} ${y1}A${rr} ${rr} 0 ${(b-a)>12?1:0} 1 ${x2} ${y2}`};
  const open=h>=w&&h<w+8;
  let left=open?w+8-h:(h<w?w-h:24-h+w);
  const lh=Math.floor(left),lm=Math.round((left-lh)*60);
  const ticks=Array.from({length:24},(_,i)=>{const[a,b]=P(i,r-14),[x,y]=P(i,r-(i%6?20:26));return `<line x1="${a}" y1="${b}" x2="${x}" y2="${y}" stroke="#cfe6e3" stroke-width="${i%6?1:2}" opacity="${i%6?.5:.9}"/>`}).join('');
  const lab=[0,6,12,18].map(i=>{const[x,y]=P(i,r-44);return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" fill="#cfe6e3" font-size="13" font-weight="600">${i===0?'12 am':i===12?'12 pm':i===6?'6 am':'6 pm'}</text>`}).join('');
  const[hx,hy]=P(h,r+8);
  s.innerHTML=`<circle cx="${c}" cy="${c}" r="${R-12}" fill="rgba(0,0,0,.14)"/>
  <path d="${arc(0,23.999,R-12)}" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="18"/>
  <path d="${arc(w,w+8,R-12)}" fill="none" stroke="#ff6b4a" stroke-width="18" stroke-linecap="round"/>
  ${ticks}${lab}
  <line x1="${c}" y1="${c}" x2="${hx}" y2="${hy}" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
  <circle cx="${c}" cy="${c}" r="5" fill="#fff"/>`;
  $('clk1').textContent=open?'Ventana abierta':'En ayuno';$('clk2').textContent=(open?'cierra':'abre')+' en '+lh+' h '+lm+' min';
}
const ro=new ResizeObserver(draw);ro.observe(s);setInterval(draw,60000);

function route(){const t=['hoy','comida','compras'].includes(location.hash.slice(1))?location.hash.slice(1):'hoy';for(const id of['hoy','comida','compras'])$('v-'+id).hidden=id!==t;document.querySelectorAll('.tabs a').forEach(a=>a.classList.toggle('on',a.dataset.t===t))}
addEventListener('hashchange',route);
document.querySelectorAll('.tabs a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();history.replaceState(null,'','#'+a.dataset.t);route()}));

renderDays();renderDay();renderMeals();renderShop();route();

function backup(){const b=new Blob([JSON.stringify(S,null,1)],{type:'application/json'});const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download='reinicio-respaldo-'+key(new Date())+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);$('st').textContent='Respaldo descargado'}
$('bk').addEventListener('click',backup);
$('rs').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{const v=JSON.parse(await f.text());if(!v||typeof v!=='object'||!v.dias)throw 0;S.cfg=Object.assign({win:12,p:{}},v.cfg);S.dias=v.dias;S.shop=Object.assign({p:{},d:{}},v.shop);save();renderDays();renderDay();renderMeals();renderShop();draw();$('st').textContent='Respaldo cargado'}catch(err){$('st').textContent='Ese archivo no es un respaldo válido'}e.target.value=''});

/* ---------- GitHub (mismo token que Gastos: 'hub.token', mismo origen) ---------- */
const API='https://api.github.com/repos/soymaikoldev/content-hub-data/contents/reinicio.json';
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
let token=ls.get('hub.token'),sha=null,saveTimer=null,saving=false,dirty=false;
const b64e=t=>{const b=new TextEncoder().encode(t);let r='';for(let i=0;i<b.length;i+=0x8000)r+=String.fromCharCode(...b.subarray(i,i+0x8000));return btoa(r)};
const b64d=t=>new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\n/g,'')),c=>c.charCodeAt(0)));
const hora=()=>new Date().toLocaleTimeString('es-VE',{hour:'2-digit',minute:'2-digit'});
function syncDot(kind,text){const el=$('syncnote');if(el)el.innerHTML='<span class="dot '+kind+'"></span>'+esc(text);$('conn').textContent=token?'Desconectar':'Conectar';$('st').textContent=''}
async function gh(method,body){
  const res=await fetch(API+(method==='GET'?'?t='+Date.now():''),{method,cache:'no-store',headers:Object.assign({Authorization:'Bearer '+token,Accept:'application/vnd.github+json'},body?{'Content-Type':'application/json'}:{}),body:body?JSON.stringify(body):undefined});
  if(res.status===401||res.status===403){askToken('El token no es válido o no tiene permiso sobre content-hub-data.');throw new Error('auth')}
  return res;
}
async function pull(){const res=await gh('GET');if(res.status===404){sha=null;return null}if(!res.ok)throw new Error('HTTP '+res.status);const j=await res.json();sha=j.sha;return JSON.parse(b64d(j.content))}
function adopt(m){S.cfg=Object.assign({win:12,p:{}},m.cfg);S.dias=m.dias||{};S.shop=Object.assign({p:{},d:{}},m.shop);lsSave();if(!(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName))){renderDays();renderDay();renderMeals();renderShop();draw()}}
async function push(){
  if(!token)return;
  if(saving){dirty=true;return}
  saving=true;dirty=false;syncDot('busy','Guardando…');
  try{
    for(let i=0;i<3;i++){
      const res=await gh('PUT',Object.assign({message:'reinicio: actualización',content:b64e(JSON.stringify({v:1,cfg:S.cfg,dias:S.dias,shop:S.shop},null,1))},sha?{sha}:{}));
      if(res.ok){sha=(await res.json()).content.sha;syncDot('ok','Sincronizado '+hora());break}
      if(res.status===409||res.status===422){const r=await pull();if(r)adopt(mergeData({cfg:S.cfg,dias:S.dias,shop:S.shop},r));continue}
      throw new Error('HTTP '+res.status);
    }
  }catch(e){if(e.message!=='auth')syncDot('err','Sin conexión; se sube al volver la red');dirty=true}
  saving=false;
  if(dirty&&navigator.onLine!==false){clearTimeout(saveTimer);saveTimer=setTimeout(push,4000)}
}
async function load(){
  if(!token){syncDot('','Guardado solo en este dispositivo');return}
  syncDot('busy','Conectando…');
  try{
    const r=await pull();
    if(r)adopt(mergeData({cfg:S.cfg,dias:S.dias,shop:S.shop},r));
    const changed=!r||JSON.stringify({cfg:S.cfg,dias:S.dias,shop:S.shop})!==JSON.stringify({cfg:r.cfg,dias:r.dias,shop:r.shop});
    if(changed)push();else syncDot('ok','Sincronizado '+hora());
  }catch(e){if(e.message!=='auth')syncDot('err','Sin conexión: usando la copia de este dispositivo')}
}
function askToken(msg){$('t-msg').textContent=msg||'';$('t-input').value='';if(!$('tok').open)$('tok').showModal()}
$('conn').addEventListener('click',()=>{if(token){ls.del('hub.token');token=null;sha=null;syncDot('','Desconectado. Tus días siguen en este dispositivo')}else askToken('')});
$('t-cancel').addEventListener('click',()=>$('tok').close());
$('tok-form').addEventListener('submit',()=>{const t=$('t-input').value.trim();if(!t)return;token=t;ls.set('hub.token',t);load()});
addEventListener('online',()=>{if(dirty)push()});
addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&token&&!saving)load()});
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
load();
}
