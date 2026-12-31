import {Spring} from './spring.js';import {isReduced} from './reduced.js';import {intensity,EASE} from './tokens.js';import {springCurve} from './glide.js';
/** Tide: neighbours answer each other like drops in one pool. Only translate and scale move, on the compositor, so many widgets can answer at once. */
const REACH=380,moving=new WeakMap();
const mid=r=>({x:r.left+r.width/2,y:r.top+r.height/2});
/** How far a widget at distance (dx,dy) from the source moves. Near ones move most. pull > 0 draws it in, pull < 0 pushes it away. */
export const sway=(dx,dy,pull)=>{const d=Math.hypot(dx,dy);if(!d)return[0,0,0];const k=pull*Math.exp(-d/REACH);return[-dx/d*k,-dy/d*k,d]};
/** Is any part of it on the screen? */
export const shown=r=>r.width&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;
/** One wave from a point through the widgets. It reaches the far ones later. */
export function tide(at,nodes,{pull=16,max=18}={}){if(isReduced()||document.body.classList.contains('lite'))return;const now=performance.now(),k=intensity().travel,c=springCurve(0,{f:2.1,z:.42});
 const l=[...nodes].map(n=>{const r=n.getBoundingClientRect(),m=mid(r);return{n,r,v:sway(m.x-at.x,m.y-at.y,pull*k)}}).filter(o=>shown(o.r)&&o.v[2]>1&&now-(moving.get(o.n)||0)>220).sort((a,b)=>a.v[2]-b.v[2]).slice(0,max);
 for(const {n,v:[x,y,d]} of l){if(Math.hypot(x,y)<.4)continue;moving.set(n,now);n.animate([{translate:'0px 0px',easing:EASE.out},{translate:`${x.toFixed(2)}px ${y.toFixed(2)}px`,offset:.2,easing:c.easing},{translate:'0px 0px'}],{duration:c.duration+240,delay:Math.min(260,d*.32),composite:'add'})}}
/** The widget that got something swells, and its new number rolls in. */
export function swell(n,delay=0){if(isReduced())return;const k=intensity().travel,c=springCurve(0,{f:2.3,z:.38});n.animate([{scale:'1 1',easing:EASE.out},{scale:`${1+.045*k} ${1+.02*k}`,offset:.18,easing:c.easing},{scale:'1 1'}],{duration:c.duration+200,delay});
 n.querySelectorAll('strong,h3,em,:scope>small').forEach((x,i)=>i<3&&x.animate([{opacity:.15,translate:'0 .5em'},{opacity:1,translate:'0 0'}],{duration:420,delay:delay+60,easing:EASE.out,fill:'backwards'}))}
/** A drop of liquid flies from the finger into a widget. done() runs when it lands. */
export function fly(from,to,done){const r=to.getBoundingClientRect(),m=mid(r);if(isReduced()||!shown(r))return done?.();const i=document.createElement('i'),dx=m.x-from.x,dy=m.y-from.y,a=Math.atan2(dy,dx),far=Math.hypot(dx,dy),up=Math.min(90,far*.3);i.className='cx-drop';i.ariaHidden='true';i.style.cssText=`left:${from.x}px;top:${from.y}px`;(document.querySelector('dialog[open]:last-of-type')||document.body).append(i);
 const at=(t,s)=>`translate3d(${(dx*t).toFixed(1)}px,${(dy*t-up*4*t*(1-t)).toFixed(1)}px,0) rotate(${a.toFixed(3)}rad) scale(${s})`;
 const go=i.animate([{transform:at(0,'.3,.3'),opacity:0},{transform:at(.12,'1.1,1'),opacity:1,offset:.14},{transform:at(.5,'1.6,.72'),offset:.52},{transform:at(1,'.9,.9'),opacity:1,offset:.94},{transform:at(1,'2.4,2.4'),opacity:0}],{duration:Math.min(620,340+far*.45),easing:'cubic-bezier(.45,.05,.35,1)'});go.onfinish=()=>{i.remove();done?.()};go.oncancel=()=>i.remove()}
/** While a widget is pulled, its neighbours lean after it and swing back when it is let go. */
export function tether(find){let el=null,near=[];const s={x:0,y:0},paint=()=>{const still=!s.x&&!s.y;for(const [n,w] of near)n.style.translate=still?'':`${(s.x*w).toFixed(2)}px ${(s.y*w).toFixed(2)}px`;if(still&&!el)near=[]},mk=k=>new Spring(0,v=>{s[k]=v;paint()},{stiffness:260,damping:15,mass:.85,precision:.05}),x=mk('x'),y=mk('y');
 return(n,dx,dy)=>{if(!n){el=null;x.to(0);y.to(0);return}if(n!==el){for(const [m] of near)m.style.translate='';el=n;const a=mid(n.getBoundingClientRect());near=[...find(n)].map(m=>{const r=m.getBoundingClientRect(),b=mid(r);return[m,.62*Math.exp(-Math.hypot(a.x-b.x,a.y-b.y)/210),r]}).filter(o=>shown(o[2])&&o[1]>.06).sort((p,q)=>q[1]-p[1]).slice(0,8)}x.to(dx);y.to(dy)}}
