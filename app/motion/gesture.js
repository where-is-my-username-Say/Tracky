/** A finger that rested this long (ms) before lifting has no speed left. */
export const REST=80;
/** GestureController: pointer-captured drags with velocity, and press-and-hold. Pointer cancel always releases. */
/** slop: pixels to move before the drag begins. Until then the finger belongs to whatever is under it. */
export function drag(el,{axis='both',start,move,end,filter,slop=0}={}){
 el.style.touchAction=axis==='x'?'pan-y':axis==='y'?'pan-x':'none';let id=null,s,l,v,on=false;
 el.addEventListener('pointerdown',e=>{if(id!==null&&on||e.button||(filter&&!filter(e)))return;on=!slop;id=e.pointerId;s=l={x:e.clientX,y:e.clientY,t:e.timeStamp};v={x:0,y:0};if(slop)return;if(start?.(e)===false){id=null;return}try{el.setPointerCapture(id)}catch{}});
 el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;if(!on){const a=Math.abs(e.clientX-s.x),b=Math.abs(e.clientY-s.y);if(Math.max(a,b)<slop)return;if(axis==='x'&&b>a||axis==='y'&&a>b||start?.(e)===false){id=null;return}on=true;s=l={x:e.clientX,y:e.clientY,t:e.timeStamp};try{el.setPointerCapture(id)}catch{}}const dt=Math.max(1,e.timeStamp-l.t)/1000;v={x:v.x*.6+(e.clientX-l.x)/dt*.4,y:v.y*.6+(e.clientY-l.y)/dt*.4};l={x:e.clientX,y:e.clientY,t:e.timeStamp};move?.({dx:l.x-s.x,dy:l.y-s.y,vx:v.x,vy:v.y,x:l.x,y:l.y},e)});
 const fin=c=>e=>{if(e.pointerId!==id)return;id=null;if(!on)return;on=false;if(e.timeStamp-l.t>REST)v={x:0,y:0};end?.({dx:l.x-s.x,dy:l.y-s.y,vx:v.x,vy:v.y,x:l.x,y:l.y,cancelled:c},e)};
 el.addEventListener('pointerup',fin(false));el.addEventListener('pointercancel',fin(true));el.addEventListener('lostpointercapture',fin(true));return el}
/** Hold to act. Enter/Space holds work too, so it is never pointer-only. progress(0..1) drives the visual. */
export function hold(el,{time=900,progress,complete}){let a=null,raf=0;
 const run=()=>{const p=a?Math.min(1,(performance.now()-a)/time):0;progress(p);if(p>=1){a=null;complete();return}if(a)raf=requestAnimationFrame(run)};
 const go=()=>{if(a)return;a=performance.now();raf=requestAnimationFrame(run)},stop=()=>{if(!a)return;a=null;cancelAnimationFrame(raf);progress(0)};
 el.addEventListener('pointerdown',go);for(const t of['pointerup','pointerleave','pointercancel','blur'])el.addEventListener(t,stop);el.addEventListener('contextmenu',e=>e.preventDefault());
 el.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();go()}});el.addEventListener('keyup',stop)}
