/** Widgets that answer each other. A tap sends a small wave through the page. When something is logged, a drop flies to every widget that changed and the others lean towards it. */
import {tide,swell,fly,tether,shown} from '../motion/index.js';
const W='.hj,.hq>button,.tk-dc,.tk-ed,.tk-rmd,.hg button,.ln-n,.cx-ring,.home-feature,.home-compact,.lesson-feature,.tile,.versus-panel,.cx-flip,.cx-loop,.cx-topics,.cx-board,.cx-chapters,.tl-btn,.settings-list,.st-find,.tl-list,.home-text-link,.home-primary',IN='.cx-body>*>*';
const top=()=>[...document.querySelectorAll('dialog[open]:not(.is-closing,#welcome)')].at(-1),page=()=>document.querySelector('#main .screen:not(.leaving)');
/** The widgets of what is on top: the page, or the open sheet. A widget inside another one is part of it. */
export const widgets=()=>{const d=top(),r=d||page();return r?[...r.querySelectorAll(d?IN:W)].filter(n=>d||!n.parentElement.closest(W)):[]};
/** Which widgets show something else than before. When nearly all changed (a new language, a new day) nothing was logged. */
export const changed=(was,now)=>{const l=now.filter(([n,t])=>was.has(n)&&was.get(n)!==t).map(x=>x[0]);return l.length>6?[]:l};
let press={x:innerWidth/2,y:innerHeight*.8},home=press,was=new Map(),told=0,q=0;
const look=()=>widgets().map(n=>[n,n.textContent]),keep=()=>{if(!top())was=new Map(look())};
function answer(){if(top()){const n=widgets();return n.length>1&&tide(press,n,{pull:12})}
 const now=look(),l=changed(was,now).filter(n=>shown(n.getBoundingClientRect()));was=new Map(now);if(!l.length)return;const all=now.map(x=>x[0]);let first=true;
 l.forEach((n,i)=>setTimeout(()=>fly(home,n,()=>{swell(n);if(first){first=false;const r=n.getBoundingClientRect();tide({x:r.left+r.width/2,y:r.top+r.height/2},all.filter(x=>!l.includes(x)),{pull:20})}}),i*70))}
/* the page draws its new numbers in the next frame */
const soon=ms=>{told=performance.now();clearTimeout(q);q=setTimeout(()=>requestAnimationFrame(()=>requestAnimationFrame(answer)),ms)};
export const lean=tether(el=>widgets().filter(n=>n!==el&&!n.contains(el)&&!el.contains(n)));
export function startAlive(){
 addEventListener('pointerdown',e=>{press={x:e.clientX,y:e.clientY};if(!top()){home=press;keep()}},{capture:true,passive:true});
 addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const r=document.activeElement?.getBoundingClientRect();if(r?.width){press={x:r.left+r.width/2,y:r.top+r.height/2};if(!top()){home=press;keep()}}},{capture:true,passive:true});
 addEventListener('ct-data',e=>{if(!/view|sync|account|wipe/.test(e.detail))soon(0)});
 addEventListener('ct-sheet-closed',()=>{if(!top())soon(30)});
 addEventListener('click',e=>{const n=e.target.closest?.(top()?IN:W);if(!n)return;const t=performance.now();/* a log answers with its own, bigger wave */setTimeout(()=>{if(told<t&&n.isConnected)tide(press,widgets().filter(x=>x!==n),{pull:-12})},0)},{capture:true,passive:true})}
