import {ms,EASE} from './tokens.js';import {isReduced} from './reduced.js';import {pulse} from './interaction.js';import {haptic} from './haptics.js';
/** FeedbackStates: control state machine, toasts and twelve confirmation marks. */
const S=(a,b='')=>`<svg viewBox="0 0 48 48" aria-hidden="true"><circle class="ring" pathLength="1" cx="24" cy="24" r="21"/><g class="a">${a}</g><g class="b">${b}</g></svg>`,P=(d,c='')=>`<path pathLength="1" class="${c}" d="${d}"/>`,CK=P('M16 25l6 6 11-13','draw');
export const MARKS={paid:['Paid',S(P('M13 17h22v15H13zM13 22h22'),P('M27 28h4','draw'))],sent:['Sent',S(P('M12 23 36 12 27 36 22 27zM22 27 36 12'))],saved:['Saved',S(P('M16 12h16v24l-8-6-8 6z'),P('M20 20l3 3 5-6','draw'))],
 booked:['Booked',S(P('M13 15h22v20H13zM13 21h22M19 12v5M29 12v5'),P('M19 28l3 3 6-6','draw'))],uploaded:['Uploaded',S(P('M24 31V15M17 22l7-7 7 7'),P('M14 34h20','draw'))],copied:['Copied',S(P('M19 13h15v17H19z'),P('M29 30v5H14V18h5','draw'))],
 unlocked:['Unlocked',S(P('M15 22h18v13H15z'),P('M19 22v-4a5 5 0 0 1 9.6-2','draw'))],delivered:['Delivered',S(P('M24 12l11 6v12l-11 6-11-6V18zM13 18l11 6 11-6M24 24v12'))],signed:['Signed',S(P('M13 35h22'),P('M14 29c4-12 8-14 8-9s-5 9-2 9 4-6 6-6 0 5 3 5 3-3 5-3','draw'))],
 added:['Added',S(P('M24 15v18'),P('M15 24h18','draw'))],synced:['Synced',S(P('M33 20a10 10 0 0 0-18-1M15 14v5h5M15 28a10 10 0 0 0 18 1M33 34v-5h-5'))],finished:['Finished',S(P('M17 36V13M17 14h15l-4 5 4 5H17'),CK.replace('M16 25l6 6 11-13','M23 33l3 3 7-7'))]};
export const mark=k=>{const e=document.createElement('span');e.className='cx-mark cx-mark-'+k;e.innerHTML=MARKS[k][1];return e};
/** idle → pressed → processing → success | error | cancelled → idle. Success is shown only after work() resolves. */
const jobs=new WeakMap();
export async function runAction(btn,work,{success='saved',texts={},reset=1500,onError}={}){
 if(jobs.has(btn)){jobs.get(btn).abort();return'cancelled'}
 const ac=new AbortController();jobs.set(btn,ac);const set=s=>{btn.dataset.state=s;btn.setAttribute('aria-busy',s==='processing');const l=btn.querySelector('[data-label]');if(l){btn._idle??=l.textContent;l.textContent=texts[s]||btn._idle}if(['success','error','cancelled'].includes(s)&&texts[s])announce(texts[s])};
 clearTimeout(btn._t);btn.querySelector('.cx-mark')?.remove();set('processing');let out;
 try{const r=work(ac.signal);await(ac.signal.aborted?0:Promise.race([r,new Promise((_,j)=>ac.signal.addEventListener('abort',()=>j(new DOMException('','AbortError')),{once:true}))]));out='success';btn.append(mark(success));haptic('confirm')}
 catch(e){out=e.name==='AbortError'?'cancelled':'error';if(out==='error'){haptic('reject');if(!isReduced())pulse(btn,'cx-shake');onError?.(e)}}
 jobs.delete(btn);set(out);btn._t=setTimeout(()=>{btn.querySelector('.cx-mark')?.remove();btn.classList.remove('cx-shake');set('idle')},reset);return out}
let live;export function announce(t){if(!live){live=document.createElement('div');live.className='cx-sr';live.setAttribute('role','status');live.setAttribute('aria-live','polite')}const h=document.querySelector('dialog[open]:last-of-type')||document.body;if(live.parentNode!==h)h.append(live);live.textContent='';requestAnimationFrame(()=>live.textContent=t)}
/** One toast at a time: a new message replaces the current one. `action` makes a change reversible. */
let box,timer,leaving;
export function hideToast(){clearTimeout(timer);const b=box;if(!b)return;box=null;const end=()=>b.remove();if(isReduced())return end();leaving=b.animate([{},{opacity:0,transform:'translate3d(0,14px,0) scale(.97)'}],{duration:ms('release'),easing:EASE.inOut,fill:'forwards'});leaving.onfinish=end}
export function toast(text,{kind='saved',action,onAction,time=action?6000:2400}={}){hideToast();const b=box=document.createElement('div');b.className='cx-toast'+(kind==='error'?' is-error':'');
 if(MARKS[kind])b.append(mark(kind));else{const i=document.createElement('span');i.className='cx-toast-x';i.textContent='!';b.append(i)}
 const s=document.createElement('span');s.textContent=text;b.append(s);if(action){const a=document.createElement('button');a.textContent=action;a.onclick=()=>{hideToast();onAction()};b.append(a)}
 (document.querySelector('dialog[open]:last-of-type')||document.body).append(b);announce(text);if(!isReduced())b.animate([{opacity:0,transform:'translate3d(0,22px,0) scale(.94)'},{opacity:1,transform:'none'}],{duration:ms('modal'),easing:EASE.back});timer=setTimeout(hideToast,time);return b}
