/* Reinicio 14 días — cascarón público. Datos privados en content-hub-data/reinicio.json. */
{
const START='2026-12-06';
const ITEMS=[
 ['Cero refresco con azúcar','Agua, café o refresco sin azúcar'],
 ['Bodega: solo lo de la lista','Un gusto planificado a la semana, el sábado'],
 ['Comí solo dentro de la ventana',''],
 ['Proteína en cada comida','Huevos, caraotas, sardina, atún o pollo'],
 ['Caminé 30 minutos','Seguidos o en tres de 10'],
 ['Cara mañana y noche','Lavar e hidratar; de día, protector solar']];
const PEND=[
 ['derm','Dermatólogo','Revisión de la piel de la cara'],
 ['sangre','Examen de sangre','Glicemia en ayunas, HbA1c y perfil lipídico'],
 ['corte','Corte y barba pareja','Lados bajos, rizos arriba; afeitado o barba corta pareja'],
 ['kit','Kit de cara','Limpiador suave, hidratante y protector FPS 50']];
const SHOP=[
 ['Base de la semana'],
 ['huevos','Huevos','1 cartón de 30',5.2,6],
 ['harina','Harina de maíz','1 kg',0.9,1.1],
 ['caraotas','Caraotas negras','1 kg',3.1,3.1],
 ['sardina','Sardinas en lata','3 latas',2.5,2.5],
 ['arroz','Arroz','1 kg',0.9,1],
 ['repollo','Repollo y zanahoria','1 de cada',0.7,0.7],
 ['tomate','Tomate, cebolla y ají','1 kg en total',3.6,3.6],
 ['cambur','Cambur o mandarina','7 unidades',1.6,1.6],
 ['mani','Maní tostado sin sal','200 g',1.5,2.3],
 ['condim','Limón, ajo, onoto, comino','lo que falte',1.2,1.2],
 ['Si alcanza'],
 ['pollo','Muslo de pollo','2 kg',9.3,9.3],
 ['atun','Atún en lata','2 latas',3.5,4.1],
 ['pasta','Pasta','500 g',0.8,0.8],
 ['zero','Refresco sin azúcar','1 botella 2 L',1.5,1.5],
 ['Una sola vez'],
 ['solar','Protector solar FPS 50','1 frasco',6.3,9.5],
 ['limp','Limpiador facial suave','1',3.2,5.6],
 ['hidr','Crema hidratante ligera','1',6.9,7.7]];
const BASE=new Set(['huevos','harina','caraotas','sardina','arroz','repollo','tomate','cambur','mani','condim']);
const ONCE=new Set(['solar','limp','hidr']);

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
const getDay=k=>S.dias[k]||{c:[false,false,false,false,false,false],peso:null,nota:''};

function save(){lsSave();if(!token){syncDot("","Guardado en este dispositivo");return}syncDot("busy","Guardando…");clearTimeout(saveTimer);saveTimer=setTimeout(push,800)}

function renderDays(){
  $('days').innerHTML=Array.from({length:14},(_,i)=>{
    const d=getDay(dayKey(i)),f=d.c.filter(Boolean).length/6;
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
  $('score').textContent=n+' de 6';
  $('scoret').textContent=n>=5?'Día cumplido':'Meta: 5 de 6 cada día';
  const ws=Object.keys(S.dias).sort().map(x=>S.dias[x].peso).filter(v=>v>0);
  $('pdelta').textContent=ws.length>1?((ws[ws.length-1]-ws[0])<=0?'Llevas ':'Subiste ')+Math.abs(ws[ws.length-1]-ws[0]).toFixed(1)+' kg desde el primer registro':'Pésate una vez por semana, mismo día';
  $('pend').innerHTML=PEND.map(p=>`<li><label><input type="checkbox" data-p="${p[0]}" id="p-${p[0]}"${S.cfg.p&&S.cfg.p[p[0]]?' checked':''}><span><b>${p[1]}</b><span>${p[2]}</span></span></label></li>`).join('');
  $('win').value=String(w);
  const done=Array.from({length:Math.min(idx+1,14)},(_,i)=>getDay(dayKey(i)).c.filter(Boolean).length>=5).filter(Boolean).length;
  $('sub').textContent=idx<0?'Empieza mañana, domingo 6. Esta noche no compres nada en la bodega.':idx>13?'Terminaste los 14 días: '+done+' cumplidos. Toca subir de nivel.':'Día '+(idx+1)+' de 14 · '+done+' días cumplidos. Marca cada noche antes de dormir.';
}
function setDay(fn){const k=dayKey(sel),d=JSON.parse(JSON.stringify(getDay(k)));fn(d);d.u=Date.now();S.dias[k]=d;save('dias/'+k,d);renderDays();renderDay()}

$('days').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;sel=+b.dataset.i;renderDays();renderDay()});
$('chk').addEventListener('change',e=>{const i=+e.target.dataset.c;setDay(d=>{d.c[i]=e.target.checked})});
$('peso').addEventListener('change',e=>{const v=parseFloat(e.target.value);setDay(d=>{d.peso=v>0?v:null})});
$('nota').addEventListener('input',e=>{const k=dayKey(sel),d=JSON.parse(JSON.stringify(getDay(k)));d.nota=e.target.value.slice(0,2000);d.u=Date.now();S.dias[k]=d;save('dias/'+k,d)});
$('pend').addEventListener('change',e=>{S.cfg=Object.assign({},S.cfg,{p:Object.assign({},S.cfg.p,{[e.target.dataset.p]:e.target.checked}),u:Date.now()});save('config/main',S.cfg)});
$('win').addEventListener('change',e=>{S.cfg=Object.assign({},S.cfg,{win:+e.target.value,u:Date.now()});save('config/main',S.cfg);renderDay();renderMeals();draw()});

function renderMeals(){
  const w=+S.cfg.win,t=h=>{const H=Math.floor(h),M=Math.round((h-H)*60);return (H>12?H-12:H)+':'+String(M).padStart(2,'0')+(H>=12?' pm':' am')};
  const M=[
   [w+.5,'Comida 1','2 arepas asadas (no fritas) con perico de 3 huevos, tomate y cebolla.','≈ 600 kcal · 30 g proteína'],
   [w+4,'Merienda','1 cambur o 2 mandarinas y un puñito de maní (30 g).','≈ 275 kcal · 8 g proteína'],
   [w+7.5,'Comida 2, cierra la ventana','1 taza de arroz o pasta, 1 taza de caraotas, 2 muslos sin piel o 1 lata de sardinas, ensalada de repollo y zanahoria con limón.','≈ 750 a 950 kcal · 45 a 70 g proteína']];
  $('meals').innerHTML=M.map(m=>`<div class="meal"><time>${t(m[0])}</time><div><b>${m[1]}</b><p>${m[2]}</p><div class="k">${m[3]}</div></div></div>`).join('');
}

function renderShop(){
  let bl=0,bh=0,al=0,ah=0,real=0,ol=0,oh=0;
  $('tbl').tBodies[0].innerHTML=SHOP.map(r=>{
    if(r.length===1)return `<tr class="grp"><td colspan="5">${r[0]}</td></tr>`;
    const[id,n,qt,lo,hi]=r,p=S.shop.p[id],got=!!S.shop.d[id];
    if(BASE.has(id)){bl+=lo;bh+=hi}else if(ONCE.has(id)){ol+=lo;oh+=hi}else{al+=lo;ah+=hi}
    if(p>0)real+=p;
    return `<tr class="${got?'got':''}"><td class="r"><input type="checkbox" data-g="${id}" aria-label="Comprado: ${esc(n)}"${got?' checked':''}></td><td><b>${esc(n)}</b></td><td class="q">${esc(qt)}</td><td class="n e">${money(lo)}–${money(hi)}</td><td class="n pi"><input type="number" step="0.1" min="0" inputmode="decimal" data-pr="${id}" aria-label="Precio real de ${esc(n)}" value="${p>0?p:''}"></td></tr>`}).join('');
  $('tot').innerHTML=`<div>Base de la semana<b>${money(bl)}–${money(bh)}</b></div><div>Con lo de “si alcanza”<b>${money(bl+al)}–${money(bh+ah)}</b></div><div>Una sola vez (cara)<b>${money(ol)}–${money(oh)}</b></div><div>Real anotado<b>${money(real)}</b></div>`;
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
