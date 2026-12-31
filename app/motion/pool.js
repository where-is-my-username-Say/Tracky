/** AnimationPool: one shared frame loop that stops when idle, plus reusable particle nodes. */
const active=new Set();let raf=0,last=0;
function loop(now){const dt=Math.min(.032,(now-last)/1000||.016);last=now;for(const f of [...active])if(f(dt,now)===false)active.delete(f);raf=active.size?requestAnimationFrame(loop):0}
export function tick(f){active.add(f);if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}return()=>active.delete(f)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else if(active.size&&!raf){last=performance.now();raf=requestAnimationFrame(loop)}});
const free=[];const MAX=48;let made=0,layer;
export const poolStats=()=>({activeLoops:active.size,running:!!raf,nodes:made,free:free.length});
function take(){if(free.length)return free.pop();if(made>=MAX)return null;made++;const n=document.createElement('i');n.className='cx-particle';n.setAttribute('aria-hidden','true');return n}
/** Emit pooled particles from a viewport point. Extra requests are dropped, never queued. */
export function burst(x,y,{count=14,colors=['var(--ct-brand)','var(--ct-act)','var(--ct-gold)'],spread=80,gravity=260,svg='',up=.55,host}={}){
 const box=host||document.querySelector('dialog[open]:last-of-type')||document.body;
 if(!layer)(layer=document.createElement('div')).className='cx-layer';if(layer.parentNode!==box)box.append(layer);
 const ps=[];for(let i=0;i<count;i++){const n=take();if(!n)break;const a=-Math.PI*up+(Math.random()-.5)*Math.PI*1.5,v=spread*(1.4+Math.random()*1.8);
  n.style.color=colors[i%colors.length];n.innerHTML=svg;n.classList.toggle('cx-shape',!!svg);layer.append(n);ps.push({n,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:Math.random()*360,vr:(Math.random()-.5)*700,s:.6+Math.random()*.7})}
 const life=.8;let t=0;return tick(dt=>{t+=dt;for(const p of ps){p.vy+=gravity*dt;p.vx*=.985;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;p.n.style.transform=`translate3d(${p.x}px,${p.y}px,0) rotate(${p.r}deg) scale(${p.s})`;p.n.style.opacity=t<life*.55?1:Math.max(0,(life-t)/(life*.45))}
  if(t>=life){for(const p of ps){p.n.remove();free.push(p.n)}return false}})}
