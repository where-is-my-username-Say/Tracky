import {ms,EASE} from './tokens.js';import {isReduced} from './reduced.js';
/** SharedElementTransitions: FLIP for lists and layout changes. The Rust dialog FLIP in src/motion.rs stays the owner of feature sheets. */
const running=new WeakMap();
const play=(n,k,o)=>{running.get(n)?.cancel();const a=n.animate(k,o);running.set(n,a);a.onfinish=a.oncancel=()=>{if(running.get(n)===a)running.delete(n)};return a};
/** Measure → mutate → play. A second call mid-flight starts from the visible position. */
export function flip(nodes,mutate,{duration='card',fade=true}={}){
 const list=()=>typeof nodes==='function'?[...nodes()]:[...nodes];const before=new Map(list().map(n=>[n,n.getBoundingClientRect()]));
 for(const n of before.keys())running.get(n)?.cancel();mutate();if(isReduced())return;
 for(const n of list()){const a=before.get(n),b=n.getBoundingClientRect();if(!b.width)continue;
  if(!a||!a.width){if(fade)play(n,[{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],{duration:ms('morph'),easing:EASE.out});continue}
  const dx=a.left-b.left,dy=a.top-b.top;if(Math.abs(dx)<.5&&Math.abs(dy)<.5)continue;
  play(n,[{transform:`translate3d(${dx}px,${dy}px,0)`},{transform:'none'}],{duration:ms(duration),easing:EASE.out})}}
/** Reverse-able reveal: calling close() while opening reverses from the current frame. */
export function reveal(el,frames,{duration='card',easing=EASE.out}={}){let a=null,open=false;
 return{get open(){return open},set(v,after){if(v===open&&a)return;open=v;if(isReduced()){a?.cancel();a=null;after?.();return}
  if(!a){a=el.animate(frames,{duration:ms(duration),easing,fill:'both'});if(!v){a.currentTime=ms(duration)}}a.playbackRate=v?1:-1.5;a.onfinish=()=>{if(open===v){after?.();if(open){a?.cancel();a=null}}};a.play()},cancel(){a?.cancel();a=null}}}
