import {L} from './app/lang.js';import {stageOf} from './hero/stage.js';import {hero,turnable} from './hero/live.js';
/** Home hero. The poster is there first; the live scene fades in over the same frame. The canvas is made once and moved between Home renders. */
const root=document.documentElement;let H,host,stage,seen=false,overlay=false,scrolling=0,busy=0,started=false,ro,turned=false;const info={mode:'poster',why:'not started'};
const theme=()=>+root.dataset.ctTheme||0;const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'reduced motion is on in phone settings':document.body.classList.contains('reduced')?'reduced motion':document.body.classList.contains('lite')?'light mode':'';
const saver=()=>{try{return document.body.dataset.graphics==='eco'&&localStorage.getItem('g6-graphics')==='eco'}catch{return false}};const allowed=()=>!quiet()&&!saver();
const post=(m,t)=>H?.post(m,t);const look=()=>{const [s,h,p]=stageOf(theme());return{stage:s,hi:h,pal:p,page:s}};const tell=()=>dispatchEvent(new CustomEvent('ct-hero'));
const show=()=>{try{return JSON.parse(localStorage.getItem('ct-prefs')||'{}').exhibition}catch{return false}};
function sync(){const on=!!(H&&host&&seen&&started&&!overlay&&!document.hidden&&!scrolling&&!busy&&allowed());post({k:'run',on});info.on=on;return on}
function start(){if(H||!allowed()||!host)return;H=hero({look,ultra:document.body.dataset.graphics==='ultra',hold:!!window.CT_HERO_HOLD,onState:s=>{Object.assign(info,s);hint();tell()},onStats:d=>Object.assign(info,d)});H.mount=place;H.kick=sync;H.start()}
const place=()=>{const c=H?.canvas;if(!c||!stage)return;stage.querySelector('.hero-poster').after(c);if(stage.offsetWidth)post({k:'size',w:Math.round(stage.offsetWidth),h:Math.round(stage.offsetHeight),dpr:devicePixelRatio})};
function hint(){const o=host?.querySelector('.hero-hint');if(info.mode!=='live'||turned||!host){o?.remove();return}if(o)return;const n=document.createElement('span');n.className='hero-hint';n.setAttribute('aria-hidden','true');n.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4"/></svg>'+L('Drag to turn','اسحب للتدوير');host.append(n)}
const io=new IntersectionObserver(es=>{for(const e of es)if(e.target===stage){seen=e.isIntersecting;sync();dispatchEvent(new CustomEvent('ct-stage',{detail:seen&&e.boundingClientRect.bottom>40}))}},{threshold:[0,.04]});
const nio=new IntersectionObserver(es=>{const e=es.at(-1);root.dataset.ctNav=!e.isIntersecting&&e.boundingClientRect.top>60&&e.target.isConnected?'stage':'page'},{rootMargin:'0px 0px -88px 0px'});
const poster=()=>{const p=stage?.querySelector('.hero-poster');if(p){const u=`art/scene-${theme()}.webp`;if(p.getAttribute('src')!==u)p.src=u}};
function attach(){const h=document.querySelector('.cinematic-home');if(h!==host){if(stage)io.unobserve(stage);ro?.disconnect();host=h;stage=null;seen=false;
  if(h){stage=document.createElement('div');stage.className='hero-stage';stage.setAttribute('aria-hidden','true');stage.innerHTML='<div class="hero-par"><img class="hero-poster" alt="" decoding="sync"></div><i class="hero-near n1"></i><i class="hero-near n2"></i>';const end=document.createElement('i');end.className='hero-end';stage.append(end);const par=stage;h.prepend(stage);nio.disconnect();nio.observe(end);stage=par.querySelector('.hero-par');par._par=1;poster();place();io.observe(stage);ro=new ResizeObserver(place);ro.observe(stage);turnable(h,post,()=>{turned=true;h.querySelector('.hero-hint')?.remove()});hint();if(started&&!H)idle(start);else post({k:'wake',s:90})}else{nio.disconnect();root.dataset.ctNav='page';dispatchEvent(new CustomEvent('ct-stage',{detail:false}))}}
 if(H&&!allowed()){H.stop();H=null}else if(started&&host&&!H&&allowed())idle(start);if(!allowed()){Object.assign(info,{mode:'poster',why:quiet()||'Efficient quality is chosen'});hint();tell()}poster();sync()}
const idle=f=>(window.requestIdleCallback||(x=>setTimeout(x,200)))(f,{timeout:900});
addEventListener('ct-theme',()=>{poster();post({k:'look',look:look()})});
addEventListener('coretrack-launch-complete',()=>{started=true;attach();setTimeout(()=>idle(start),250)},{once:true});
/* The GPU belongs to whatever is moving: the scene holds its frame during scrolling and page or sheet motion. */
let st;addEventListener('scroll',()=>{if(!H)return;if(!scrolling){scrolling=1;sync()}clearTimeout(st);st=setTimeout(()=>{scrolling=0;sync()},160)},{passive:true});
let bt;window.CoreTrackHero={busy(ms){busy=1;sync();clearTimeout(bt);bt=setTimeout(()=>{busy=0;sync()},ms)},info:()=>({...info,seen}),send:post,ask:()=>post({k:'stats'}),still:()=>post({k:'still'})};
document.addEventListener('visibilitychange',()=>{sync();if(!document.hidden)post({k:'wake',s:90})});setInterval(()=>{if(info.on&&show())post({k:'wake',s:90,hot:0})},40000);
window.G6Ambient={attach,setOverlay(v){overlay=!!v;sync()},stats:()=>({mode:info.mode,paused:!info.on,drawCalls:info.drawCalls||0,triangles:info.triangles||0})};
