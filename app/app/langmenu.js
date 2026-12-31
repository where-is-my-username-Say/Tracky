/** The language switch in Settings. The website has its own button (site/lang.js). */
import {LANGS,lang,setLang} from './lang.js';import {el,L} from './ui.js';import {haptic,isReduced} from '../motion/index.js';
let busy=false;
/** The page fades for a moment, because the switch of the Rust core sits on another page. */
export async function change(to){if(busy||to===lang())return;busy=true;const m=document.querySelector('#main');const a=isReduced()?null:m?.animate([{opacity:1},{opacity:0}],{duration:140,fill:'forwards'});try{await a?.finished;await setLang(to)}finally{busy=false;a?.cancel();if(!isReduced())m?.animate([{opacity:0},{opacity:1}],{duration:260});}}
export function langSwitch(){const n=el(`<div class="lang-5" role="radiogroup" aria-label="${L('Language','اللغة')}" translate="no">${LANGS.map(([v,t])=>`<button type="button" role="radio" lang="${v}" data-l="${v}" aria-checked="${v===lang()}">${t}</button>`).join('')}</div>`);n.onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;haptic();change(b.dataset.l)};return n}
