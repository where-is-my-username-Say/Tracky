import {Spring} from './spring.js';import {isReduced} from './reduced.js';import {intensity,EASE} from './tokens.js';import {drag,REST} from './gesture.js';import {haptic} from './haptics.js';import {springCurve} from './glide.js';
/** Liquid: glass that swells, stretches and flows under the finger. Uses the springs of this folder; nothing here is a second animation system.
 * Damping is 1 (no bounce) unless a drag gave the drop its speed; then it is 0.8. */
const K=380,M=.85,damp=z=>2*z*Math.sqrt(K*M),CALM=damp(1),THROWN=damp(.8);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),rubber=(x,d)=>x*d*.55/(d+.55*Math.abs(x));
/** Most a drop may stretch. */
export const STRETCH=.12;
/** Stretch along (dx,dy) and get thinner across it, as a CSS matrix. A tensor instead of an angle, so turning round never jumps. */
export const shape=(sx,sy,x=0,y=0,g=0)=>`matrix(${(1+g+sx).toFixed(4)},${sy.toFixed(4)},${sy.toFixed(4)},${(1+g-sx).toFixed(4)},${x.toFixed(2)},${y.toFixed(2)})`;
export const tensor=(dx,dy,reach)=>{const d=Math.hypot(dx,dy);if(!d)return[0,0];const s=STRETCH*Math.min(1,d/reach);return[s*(dx*dx-dy*dy)/(d*d),s*2*dx*dy/(d*d)]};
/** Where a throw would come to rest. */
export const project=(v,p,k=.1)=>p+v*k;
const live=new WeakMap(),fine=matchMedia('(hover:hover) and (pointer:fine)'),HOVER=.6,WOBBLE=damp(.36);
const springs=(s,paint,o)=>Object.fromEntries(Object.keys(s).map(k=>[k,new Spring(0,v=>{s[k]=v;paint()},{stiffness:K,mass:M,damping:CALM,precision:k==='x'||k==='y'?.05:.0005,...o})]));
/** The body of one glass button. on(light, x, y) is told how strong the light is and where the finger is. */
function body(el,on){let b=live.get(el);if(b)return b;const s={x:0,y:0,sx:0,sy:0,g:0};b=springs(s,()=>{const still=!s.x&&!s.y&&!s.sx&&!s.sy&&!s.g;if(still)el.style.zIndex='';el.style.transform=still?'':shape(s.sx,s.sy,s.x,s.y,s.g)});b.l=new Spring(0,v=>on(el,Math.max(0,v)),{stiffness:K,mass:M,damping:CALM,precision:.004});live.set(el,b);return b}
/** An icon is a smaller drop inside its button. It uses translate and scale, so the transforms icons already have stay theirs. */
function drip(i){let b=live.get(i);if(b)return b;const s={x:0,y:0,q:0};b=springs(s,()=>{i.style.translate=s.x||s.y?`${s.x.toFixed(2)}px ${s.y.toFixed(2)}px`:'';i.style.scale=s.q?`${(1+s.q).toFixed(4)} ${(1-s.q).toFixed(4)}`:''},{damping:WOBBLE});live.set(i,b);return b}
/** Press, hold, pull and let go, for every element that matches; with a mouse the light and the icon already follow before the press.
 * bar: takes the light but stays in its place. icon: the part that leans to the finger. list: rows in the same list hand the light on to each other. pull: told how far the drop is pulled, and null when it is let go. */
export function liquid(find,{on=()=>{},bar=()=>false,icon=()=>null,list=()=>null,light:glow=()=>null,pull=()=>{}}={}){let el=null,b,ic=null,id,x0,y0,v,last,far,wide,hov=null,hic=null,from=null;
 const light=(n,e)=>{const r=n.getBoundingClientRect();n.style.setProperty('--mx',(e.clientX-r.left).toFixed(1)+'px');n.style.setProperty('--my',(e.clientY-r.top).toFixed(1)+'px');return r};
 const lean=(i,e,k)=>{if(!i)return;const r=i.parentElement.getBoundingClientRect(),d=drip(i),t=intensity().travel;d.x.to(clamp((e.clientX-r.left-r.width/2)/r.width*2,-1,1)*k*t);d.y.to(clamp((e.clientY-r.top-r.height/2)/r.height*2,-1,1)*k*t)};
 const rest=i=>{if(!i)return;const d=drip(i);d.x.to(0);d.y.to(0);d.q.to(0)};
 /* the light runs on from the row it was on */
 const flow=n=>{const l=list(n),r=n.getBoundingClientRect(),g=glow(n);if(g&&l&&from?.l===l&&from.n!==n&&performance.now()-from.t<500){const c=springCurve(0,{f:2.6,z:.8}),q=from.r;g.animate([{transform:`translate(${q.left-r.left}px,${q.top-r.top}px) scale(${q.width/r.width},${q.height/r.height})`},{transform:'none'}],{duration:c.duration,easing:c.easing});live.get(from.n)?.l.jump(0);body(n,on).l.jump(HOVER)}from={l,n,r,t:performance.now()}};
 const leave=()=>{if(!hov)return;if(hov!==el)body(hov,on).l.to(0);if(from)from.t=performance.now();rest(hic);hov=hic=null};
 if(fine.matches){addEventListener('pointerover',e=>{if(e.pointerType!=='mouse'||el)return;const n=isReduced()?null:find(e.target),i=n&&icon(e.target,n);if(n===hov){if(i!==hic){rest(hic);hic=i}return}leave();if(!n)return;hov=n;hic=i;light(n,e);flow(n);body(n,on).l.to(HOVER)},{passive:true});
  document.addEventListener('pointerleave',leave)}
 addEventListener('pointerdown',e=>{if(e.button||el)return;const n=find(e.target);if(!n||isReduced())return;el=n;id=e.pointerId;x0=e.clientX;y0=e.clientY;last=e;v={x:0,y:0};far=false;wide=bar(el);b=body(el,on);for(const k of['x','y','sx','sy','g'])b[k].opts.damping=CALM;light(el,e);if(n!==hov)flow(n);b.l.to(1);ic=icon(e.target,el);if(ic){lean(ic,e,3);drip(ic).q.to(.14*intensity().travel)}},{passive:true,capture:true});
 addEventListener('pointermove',e=>{if(!el&&hov&&!isReduced()){light(hov,e);lean(hic,e,2.5);return}if(!el||e.pointerId!==id)return;light(el,e);lean(ic,e,4);if(wide)return;const dt=Math.max(1,e.timeStamp-last.timeStamp)/1000,dx=e.clientX-x0,dy=e.clientY-y0,k=intensity().travel,q=k*Math.min(1,90/el.offsetWidth)/* a wide card keeps its shape */,[sx,sy]=tensor(dx,dy,110);v={x:v.x*.6+(e.clientX-last.clientX)/dt*.4,y:v.y*.6+(e.clientY-last.clientY)/dt*.4};last=e;if(!far&&Math.hypot(dx,dy)>8){far=true;/* above its neighbours while it is pulled */if(getComputedStyle(el).zIndex==='auto')el.style.zIndex=1}/* one to one with the finger, softer the further it goes */
  b.x.jump(rubber(dx,26)*k);b.y.jump(rubber(dy,26)*k);b.sx.jump(sx*q);b.sy.jump(sy*q);if(far)pull(el,rubber(dx,26)*k,rubber(dy,26)*k)},{passive:true,capture:true});
 const end=e=>{if(!el||e.pointerId!==id)return;const still=!isReduced(),c=far&&still?THROWN:CALM,k=.12;for(const n of['x','y','sx','sy'])b[n].opts.damping=c;b.x.to(0,{velocity:far?clamp(v.x*k,-400,400):0});b.y.to(0,{velocity:far?clamp(v.y*k,-400,400):0});b.sx.to(0);b.sy.to(0);if(far)pull(null);
  /* let go of a drop and it wobbles once or twice */if(still&&!wide&&e.type==='pointerup'){b.g.opts.damping=WOBBLE;b.g.to(0,{velocity:1.1*intensity().travel})}
  b.l.to(el===hov?HOVER:0);if(ic){const d=drip(ic);if(still)d.q.velocity-=3;rest(ic)}el=ic=null};
 for(const n of['pointerup','pointercancel'])addEventListener(n,end,{passive:true,capture:true})}
/** Rows and tiles that arrive together pour in one after the other. */
export function pour(nodes,{y=22,step=32,delay=40,off=0}={}){if(isReduced())return;const k=intensity().travel,h=innerHeight;[...nodes].filter(n=>{const r=n.getBoundingClientRect();return r.height&&r.top-off<h&&r.bottom-off>0}).slice(0,16).forEach((n,i)=>n.animate([{opacity:0,transform:`translate3d(0,${y*k}px,0) scale(.965)`},{opacity:1,transform:'none'}],{duration:460,delay:delay+i*step,easing:EASE.out,fill:'backwards'}))}
/** An icon that comes into view swells out of its place, like a drop. */
export function bead(i,n=0){if(isReduced())return;const c=springCurve(0,{f:2.7,z:.5});i.animate([{scale:'.4 .4',opacity:0},{scale:'1 1',opacity:1}],{duration:c.duration,delay:n*26,easing:c.easing,fill:'backwards'})}
/** A row whose selected drop can be dragged, thrown to another item and caught again. at(i) is the place of item i on the glide; unit() turns pixels into its units. */
export function dropRow(host,{items,drop,glide,at,unit}){let from,near;const st=new Spring(0,v=>drop.style.scale=v?`${1+v} ${1-v*.6}`:'',{precision:.001}),centre=p=>items().reduce((m,_,i)=>Math.abs(at(i)-p)<Math.abs(at(m)-p)?i:m,0);
 drag(host,{axis:'x',slop:7,filter:()=>items().length>1&&!isReduced(),start(){from=glide.now()[0];near=centre(from)},
  move(g){const l=items().map((_,i)=>at(i)),a=Math.min(...l),z=Math.max(...l),p=from+g.dx*unit(),o=p<a?p-a:p>z?p-z:0,w=drop.offsetWidth*unit()||100;glide.jump(clamp(p,a,z)+rubber(o,w*.4));st.jump(Math.min(STRETCH,Math.abs(g.vx)/6000)*intensity().travel);host.dataset.hold='';const n=centre(p);if(n!==near){near=n;haptic()}},
  end(g){delete host.dataset.hold;st.to(0);const v=g.cancelled?0:g.vx*unit(),p=glide.now()[0],i=centre(g.cancelled?p:project(v,p)),b=items()[i];glide.jump(p,v);if(b.matches('.active,[aria-pressed=true],[aria-checked=true]'))glide.to(at(i));else b.click()}})}
/** A drop that travels gets longer on the way and short again when it arrives. Runs on the compositor. */
export function travel(drop,steps,upright=1){if(isReduced()||!steps)return;const k=Math.min(.34,.16*steps)*intensity().travel*upright,c=springCurve(0,{z:.9});drop.getAnimations().forEach(a=>a.id==='lq'&&a.cancel());drop.animate([{scale:'1 1'},{scale:`${1+k} ${1-k*.5}`,offset:.32},{scale:'1 1'}],{duration:c.duration,easing:EASE.inOut,id:'lq'})}
/** Switches: the knob follows the finger and may be thrown. A tap still works as before. */
export function switches(){let n,k,id,x,on,p,vx,t,moved,eat=false;const dir=()=>document.documentElement.dir==='rtl'?-1:1;
 addEventListener('click',e=>{if(eat&&e.isTrusted){eat=false;e.preventDefault();e.stopImmediatePropagation()}},true);
 addEventListener('pointerdown',e=>{eat=false;if(e.button||n||isReduced())return;const s=e.target.closest?.('[role=switch]'),b=s?.querySelector('.toggle,:scope>i');if(!b||e.clientX<b.getBoundingClientRect().left-14||e.clientX>b.getBoundingClientRect().right+14)return;n=s;k=b;id=e.pointerId;x=e.clientX;t=e.timeStamp;on=s.getAttribute('aria-checked')==='true'||s.getAttribute('aria-pressed')==='true';p=+on;vx=0;moved=false;k.style.touchAction='pan-y'},{capture:true,passive:true});
 addEventListener('pointermove',e=>{if(!n||e.pointerId!==id)return;const d=(e.clientX-x)*dir();if(!moved&&Math.abs(d)<5)return;if(!moved){moved=true;k.classList.add('lq-drag');try{n.setPointerCapture(id)}catch{}}const q=clamp(+on+d/(k.offsetWidth-28),-.08,1.08);vx=vx*.6+(q-p)/Math.max(1,e.timeStamp-t)*1000*.4;t=e.timeStamp;p=q;k.style.setProperty('--th',q.toFixed(3))},{capture:true,passive:true});
 const end=c=>e=>{if(!n||e.pointerId!==id)return;const s=n,b=k,want=c?on:p+(e.timeStamp-t>REST?0:vx*.1)>.5;n=k=null;if(!moved)return;eat=!c;b.classList.remove('lq-drag');b.style.removeProperty('--th');/* the browser's own click comes first and is dropped */setTimeout(()=>{eat=false;if(want!==on)s.click()},0)};
 addEventListener('pointerup',end(false),{capture:true,passive:true});addEventListener('pointercancel',end(true),{capture:true,passive:true})}
