import {isReduced} from './reduced.js';import {intensity} from './tokens.js';
/** Compositor springs. The curve is solved once, handed to the GPU as linear(), and never touches the main thread again.
    Retargeting solves position and velocity from the closed form, so an interrupted move keeps its speed without reading layout. */
const cache=new Map();
export function springCurve(v0=0,{f=2.6,z=.82}={}){z=Math.min(.98,z+(intensity().damping-30)/80);const key=[v0.toFixed(1),f,z].join();if(cache.has(key))return cache.get(key);const w=2*Math.PI*f,d=w*Math.sqrt(1-z*z),x=t=>1-Math.exp(-z*w*t)*(Math.cos(d*t)+(z*w-v0)/d*Math.sin(d*t)),T=Math.min(.9,6.2/(z*w)),n=28,p=[];for(let i=0;i<=n;i++)p.push(i===n?1:+x(T*i/n).toFixed(4));const r={easing:`linear(${p.join()})`,duration:T*1000,x,v:t=>(x(t+.002)-x(t-.002))/.004};if(cache.size>60)cache.clear();cache.set(key,r);return r}
/** Animate one element along `frame(value)`; to() may be called at any time. */
export class Glide{constructor(el,frame,value=0,opts){this.el=el;this.frame=frame;this.from=this.target=value;this.opts=opts;this.a=null;this.kick=0;el.style.transform=frame(value)}
 now(){if(!this.a||this.a.playState!=='running')return[this.target,this.kick];const t=(this.a.currentTime||0)/1000,D=this.target-this.from;return[this.from+D*this.c.x(t),D*this.c.v(t)]}
 to(v){if(v===this.target&&this.a?.playState==='running')return;const [p,vel]=this.now();this.kick=0;this.a?.cancel();this.from=p;this.target=v;const D=v-p;this.el.style.transform=this.frame(v);if(isReduced()||Math.abs(D)<.01){this.a=null;return}this.c=springCurve(Math.max(-30,Math.min(30,vel/D)),this.opts);this.a=this.el.animate([{transform:this.frame(p)},{transform:this.frame(v)}],{duration:this.c.duration,easing:this.c.easing})}
 /** With a speed, the next to() goes on from it: a thrown drop has no seam. */
 jump(v,speed=0){this.a?.cancel();this.a=null;this.kick=speed;this.from=this.target=v;this.el.style.transform=this.frame(v)}}
