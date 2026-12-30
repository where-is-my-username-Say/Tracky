import {Spring} from './spring.js';import {isReduced} from './reduced.js';import {intensity} from './tokens.js';
/** InteractionController: one delegated listener set for opt-in effects (data-fx="ripple magnetic tilt spotlight jelly echo shine").
    Press compression for ordinary buttons already comes from src/motion.rs (.touch-down). */
const fine=matchMedia('(hover: hover) and (pointer: fine)');const has=(el,f)=>el?.dataset?.fx?.split(' ').includes(f);
const near=(e,f)=>e.target.closest?.(`[data-fx~="${f}"]`);const springs=new WeakMap();
const pair=(el,k,apply)=>{let m=springs.get(el);if(!m)springs.set(el,m={});return m[k]??=(()=>{const s={x:0,y:0};const f=a=>new Spring(0,v=>{s[a]=v;apply(s)});return{x:f('x'),y:f('y')}})()};
export function ripple(el,x,y){if(isReduced())return;const r=el.getBoundingClientRect(),n=document.createElement('i');n.className='cx-ripple';n.setAttribute('aria-hidden','true');
 const X=x-r.left,Y=y-r.top,d=2*Math.hypot(Math.max(X,r.width-X),Math.max(Y,r.height-Y));n.style.cssText=`left:${X}px;top:${Y}px;width:${d}px;height:${d}px`;el.append(n);n.addEventListener('animationend',()=>n.remove(),{once:true})}
/** Restart a one-shot CSS animation class. Repeated taps restart it; nothing queues. */
export function pulse(el,cls,sel=el){el.classList.remove(cls);void sel.offsetWidth;el.classList.add(cls)}
export function install(){
 addEventListener('pointerdown',e=>{const r=near(e,'ripple');if(r)ripple(r,e.clientX,e.clientY);for(const f of['jelly','echo','shine']){const n=near(e,f);if(n&&!isReduced())pulse(n,'cx-'+f)}
  const t=near(e,'tilt');if(t&&!fine.matches)tilt(t,e)},{passive:true});
 const end=e=>{const t=near(e,'tilt');if(t&&!fine.matches)rest(t)};addEventListener('pointerup',end,{passive:true});addEventListener('pointercancel',end,{passive:true});
 const tiltP=el=>pair(el,'tilt',s=>el.style.transform=s.x||s.y?`perspective(600px) rotateX(${s.x.toFixed(2)}deg) rotateY(${s.y.toFixed(2)}deg)`:'');
 function tilt(el,e){if(isReduced())return;const r=el.getBoundingClientRect(),p=tiltP(el);p.x.to(-((e.clientY-r.top)/r.height-.5)*10);p.y.to(((e.clientX-r.left)/r.width-.5)*10)}
 function rest(el){const p=tiltP(el);p.x.to(0);p.y.to(0)}
 if(!fine.matches)return;
 addEventListener('pointermove',e=>{const s=near(e,'spotlight');if(s){const r=s.getBoundingClientRect();s.style.setProperty('--mx',e.clientX-r.left+'px');s.style.setProperty('--my',e.clientY-r.top+'px')}
  const t=near(e,'tilt');if(t)tilt(t,e);const m=near(e,'magnetic');if(m&&!isReduced()){const r=m.getBoundingClientRect(),p=pair(m,'mag',v=>m.style.translate=`${v.x.toFixed(2)}px ${v.y.toFixed(2)}px`),c=6*Math.min(1,intensity().travel);p.x.to(((e.clientX-r.left)/r.width-.5)*2*c);p.y.to(((e.clientY-r.top)/r.height-.5)*2*c)}},{passive:true});
 addEventListener('pointerout',e=>{const t=near(e,'tilt');if(t&&!t.contains(e.relatedTarget))rest(t);const m=near(e,'magnetic');if(m&&!m.contains(e.relatedTarget)){const p=springs.get(m)?.mag;p?.x.to(0);p?.y.to(0)}},{passive:true});
}
