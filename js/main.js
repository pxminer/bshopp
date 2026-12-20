/* FOUR ACES BARBERSHOP — інтерактив: reveal, паралакс, До/Після, меню, запис. Без залежностей. */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const IMG=n=>'assets/img/'+n+'.jpg';

/* reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$$('.rv').forEach(el=>io.observe(el));

/* parallax */
const pe=$$('[data-p]');let tick=false;
addEventListener('scroll',()=>{if(RM||tick)return;tick=true;requestAnimationFrame(()=>{const y=scrollY;pe.forEach(e=>e.style.transform=`translate3d(0,${y*e.dataset.p}px,0)`);tick=false})},{passive:true});

/* compare */
const cases=[
{t:'Перетворення з бородою',a:'before-1',b:'after-1',la:'До',lb:'Після',n:'Стрижка й борода до візиту та після: охайний фейд і рівний контур бороди.'},
{t:'Фейд з двох ракурсів',a:'before-2',b:'after-2',la:'Укладка',lb:'Профіль',n:'Той самий образ: укладка зверху та плавний перехід фейду збоку.'},
{t:'Чиста крайова лінія',a:'before-3',b:'after-3',la:'Спереду',lb:'Ззаду',n:'Чітка лінія скронь і потилиці, видно з обох боків.'}];
const grid=$('.cmpgrid'),cmp=$('#cmp'),hd=$('#hd'),imA=$('#imA'),imB=$('#imB');let pos=50,ci=-1,tok=0,hint=false;
const KN=27; /* половина ручки + запас, px: ручка не виходить за контейнер */
const setPos=p=>{const w=cmp.clientWidth||1;pos=Math.max(0,Math.min(100,p));const x=pos/100*w,kx=Math.min(Math.max(x,KN),w-KN)-x;
cmp.style.setProperty('--pos',pos+'%');cmp.style.setProperty('--kx',kx+'px');hd.setAttribute('aria-valuenow',Math.round(pos))};
const mv=e=>{const r=cmp.getBoundingClientRect();setPos((e.clientX-r.left)/r.width*100)};
cmp.addEventListener('pointerdown',e=>{hint=false;cmp.setPointerCapture(e.pointerId);cmp.classList.add('drag');mv(e)});
cmp.addEventListener('pointermove',e=>{if(cmp.hasPointerCapture(e.pointerId))mv(e)});
['pointerup','pointercancel'].forEach(n=>cmp.addEventListener(n,()=>cmp.classList.remove('drag')));
hd.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')setPos(pos-5);if(e.key==='ArrowRight')setPos(pos+5)});
new ResizeObserver(()=>setPos(pos)).observe(cmp);
const tabs=$('#tabs');
cases.forEach((c,i)=>{const b=document.createElement('button');b.className='tab';b.setAttribute('role','tab');b.textContent=c.t;b.onclick=()=>show(i);tabs.append(b)});
const load=u=>{const i=new Image();i.src=u;return i.decode?i.decode().catch(()=>{}):new Promise(r=>{i.onload=i.onerror=r})};
/* Перемикання кейсу: спершу завантажуємо й декодуємо обидва фото, потім одним кроком міняємо шари, підписи й позицію (50%) */
async function show(i){if(i===ci)return;const first=ci<0;ci=i;hint=false;const c=cases[i],t=++tok;
$$('.tab').forEach((x,k)=>x.setAttribute('aria-selected',k===i));
if(!first)grid.classList.add('sw');
await Promise.all([load(IMG(c.a)),load(IMG(c.b))]);
if(t!==tok)return;
imA.src=IMG(c.a);imB.src=IMG(c.b);$('#tA').textContent=c.la;$('#tB').textContent=c.lb;$('#ct').textContent=c.t;$('#cnote').textContent=c.n;setPos(50);
requestAnimationFrame(()=>grid.classList.remove('sw'))}
cases.forEach(c=>[c.a,c.b].forEach(n=>{new Image().src=IMG(n)}));
show(0);
new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();if(RM)return;hint=true;const t0=performance.now();(function a(t){if(!hint)return;const k=(t-t0)/1800;if(k>=1){hint=false;return setPos(50)}setPos(50+Math.sin(k*Math.PI*2)*22);requestAnimationFrame(a)})(t0)}},{threshold:.6}).observe(cmp);

/* today */
const d=new Date(),h=d.getHours()+d.getMinutes()/60;
$('#today').textContent=h>=10&&h<19?'Зараз відчинено. Працюємо до 19:00.':'Зараз зачинено. Відчиняємося щодня о 10:00.';

/* mobile menu and section transitions */
const bg=$('#bg'),mn=$('#menu'),mainEl=$('main');
function setMenu(o){bg.setAttribute('aria-expanded',o);mn.classList.toggle('open',o);mn.setAttribute('aria-hidden',!o);document.documentElement.style.overflow=o?'hidden':'';}
function closeMenu(){if(mn.classList.contains('open'))setMenu(false)}
bg.onclick=()=>setMenu(!mn.classList.contains('open'));
addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
addEventListener('resize',()=>{if(innerWidth>=860)closeMenu()});
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{closeMenu()}));

/* gallery lightbox */
const lb=$('#lb'),lbi=$('#lbi'),items=$$('.gi');let li=0;
function openLb(i){li=(i+items.length)%items.length;const b=items[li];lbi.src=b.dataset.src;lbi.alt=b.querySelector('img').alt;if(!lb.open)lb.showModal()}
items.forEach((b,i)=>b.addEventListener('click',()=>openLb(i)));
$('#lbp').onclick=()=>openLb(li-1);$('#lbn').onclick=()=>openLb(li+1);
lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')openLb(li-1);if(e.key==='ArrowRight')openLb(li+1)});
$('#lbx').onclick=()=>lb.close();
/* «Показати всі / Згорнути»: один обробник, стан береться з класу .collapsed */
const gal=$('#gal'),more=$('#more');
function setGal(open){gal.classList.toggle('collapsed',!open);more.setAttribute('aria-expanded',open);more.textContent=open?'Згорнути':`Показати всі роботи (${items.length})`}
more.addEventListener('click',()=>{
if(gal.classList.contains('collapsed')){setGal(true)}
else{setGal(false);$('.gal-head').scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})}});
setGal(false);
lb.addEventListener('click',e=>{if(e.target===lb)lb.close()});

/* booking */
const dlg=$('#dlg'),tm=$('#tm'),dt=$('#dt1');let dy=0;
dlg.addEventListener('close',()=>{if(Math.abs(scrollY-dy)>2)scrollTo({top:dy,behavior:'instant'})});
for(let m=600;m<=1110;m+=30){const o=document.createElement('option');o.textContent=Math.floor(m/60)+':'+String(m%60).padStart(2,'0');tm.append(o)}
const iso=x=>new Date(x.getTime()-x.getTimezoneOffset()*6e4).toISOString().slice(0,10);
dt.min=dt.value=iso(d);
$$('[data-book]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.svc)$('#svc').value=[...$('#svc').options].find(o=>o.text===b.dataset.svc)?.text||$('#svc').value;$('#fm').hidden=false;$('#ok').hidden=true;closeMenu();dy=scrollY;dlg.showModal()}));
$('#dx').onclick=()=>dlg.close();
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
/* Відправка заявки: підключіть тут fetch до бекенду або Telegram-бота (повертає true/false). */
async function sendRequest(data){return true}
$('#f').addEventListener('submit',async e=>{e.preventDefault();
const n=$('#nm').value.trim(),c=$('#ct1').value.trim();let bad=0;
$('#e3').textContent='';
$('#e1').textContent=n.length<2?(bad=1,'Вкажіть ім’я'):'';
const dig=c.replace(/\D/g,'');
$('#e2').textContent=!(dig.length>=9||/^@?[\w.]{4,}$/.test(c))?(bad=1,'Вкажіть телефон або @нік у месенджері'):'';
if(bad){($('#e1').textContent?$('#nm'):$('#ct1')).focus();return}
const sb=$('#sb');sb.disabled=true;sb.textContent='Надсилаємо…';
const [y,m,dd]=dt.value.split('-'),data={service:$('#svc').value,date:`${dd}.${m}.${y}`,time:tm.value,name:n,contact:c};
let ok=false;try{ok=await sendRequest(data)}catch(_){}
sb.disabled=false;sb.textContent='Надіслати заявку';
if(!ok){$('#e3').textContent='Не вдалося надіслати. Зателефонуйте: +380 66 750 54 63';return}
$('#s1').textContent=data.service;$('#s2').textContent=`${data.date}, ${data.time}`;$('#s3').textContent=`${n} · ${c}`;
$('#fm').hidden=true;$('#ok').hidden=false;$('#f').reset();dt.value=iso(new Date());
dlg.scrollTop=0;$('#ok').focus({preventScroll:true})});
$('#okc').onclick=()=>dlg.close();
[['#nm','#e1'],['#ct1','#e2']].forEach(([i,e])=>$(i).addEventListener('input',()=>{$(e).textContent='';$('#e3').textContent=''}));
/* на телефоні при відкритій клавіатурі поле лишається у видимій зоні */
$$('#f input,#f select').forEach(el=>el.addEventListener('focus',()=>setTimeout(()=>el.scrollIntoView({block:'center',behavior:'smooth'}),300)));
})();
