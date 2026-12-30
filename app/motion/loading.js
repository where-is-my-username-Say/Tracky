import {morph} from './morph.js';
/** LoadingStates: sixteen loaders on theme tokens. mountLoader() pauses offscreen and frees itself on destroy().
    Only `liquid`, `odometer` and `button` accept a value, and only a measured one: there is no fake progress. */
const n=(k,h)=>Array.from({length:k},(_,x)=>h||`<i style="--n:${x}"></i>`).join('');
export const LOADERS={
 comet:['Comet Ring','<b class="cl-comet"></b>'],dots:['Elastic Dots',`<b class="cl-dots">${n(3)}</b>`],
 liquid:['Liquid Fill','<b class="cl-liquid"><i></i><em></em></b>',1],odometer:['Odometer',`<b class="cl-odo">${n(3,'<i><u>0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</u></i>')}<s>%</s></b>`,1],
 skeleton:['Skeleton Sweep','<b class="cl-skel"><i></i><i></i><i></i></b>'],halftone:['Halftone Blob',`<b class="cl-half">${n(25)}</b>`],
 orbit:['Tilted Orbit','<b class="cl-orbit"><i></i><i></i><u></u></b>'],bars:['Pulse Bars',`<b class="cl-bars">${n(5)}</b>`],
 check:['Check Morph','<svg class="cl-check" viewBox="0 0 48 48"><circle cx="24" cy="24" r="19"/><path d="M15 24 L21 24 L33 24"/></svg>'],
 button:['Button Morph','<b class="cl-btn"><i></i><span></span></b>',1],hourglass:['Hourglass Flip','<svg class="cl-hour" viewBox="0 0 48 48"><path d="M14 8h20v5c0 6-7 8-7 11s7 5 7 11v5H14v-5c0-6 7-8 7-11s-7-5-7-11z"/><path class="s1" d="M17 14h14c-1 5-6 6-7 9-1-3-6-4-7-9z"/><path class="s2" d="M17 38c0-5 5-6 7-8 2 2 7 3 7 8z"/></svg>'],
 infinity:['Infinity Trace','<svg class="cl-inf" viewBox="0 0 80 40"><path d="M40 20C32 8 24 6 18 6a14 14 0 0 0 0 28c6 0 14-2 22-14s16-14 22-14a14 14 0 0 1 0 28c-6 0-14-2-22-14z"/><path pathLength="100" d="M40 20C32 8 24 6 18 6a14 14 0 0 0 0 28c6 0 14-2 22-14s16-14 22-14a14 14 0 0 1 0 28c-6 0-14-2-22-14z"/></svg>'],
 cards:['Card Shuffle',`<b class="cl-cards">${n(3)}</b>`],grid:['Grid Ripple',`<b class="cl-grid">${n(9)}</b>`],
 thinking:['Thinking Text','<b class="cl-think"><span></span></b>'],newton:["Newton's Cradle",`<b class="cl-newton">${n(5)}</b>`]};
const io='IntersectionObserver'in window?new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('cx-paused',!e.isIntersecting))):null;
export function mountLoader(host,name,{label='Loading',value}={}){const def=LOADERS[name];if(!def)throw Error('Unknown loader '+name);
 host.classList.add('cx-loader');host.innerHTML=def[1];const measured=!!def[2]&&value!==undefined;
 host.setAttribute('role',measured?'progressbar':'status');host.setAttribute('aria-label',label);const t=host.querySelector('.cl-think span');if(t)t.textContent=label;
 const api={set(v){if(!def[2])return;v=Math.max(0,Math.min(1,v));host.style.setProperty('--p',v);host.setAttribute('aria-valuenow',Math.round(v*100));const d=String(Math.round(v*100)).padStart(3,'0');host.querySelectorAll('.cl-odo u').forEach((u,i)=>u.style.transform=`translateY(${-d[i]*10}%)`);const s=host.querySelector('.cl-btn span');if(s)s.textContent=Math.round(v*100)+'%'},
  done(){host.classList.add('cx-done');host.setAttribute('role','status');host.setAttribute('aria-label',label+' ✓');const p=host.querySelector('.cl-check path');if(p)morph(p,'M15 25 L21.5 31 L33 18')},
  destroy(){io?.unobserve(host);host.innerHTML='';host.classList.remove('cx-loader','cx-done','cx-paused')}};
 if(measured)api.set(value);io?.observe(host);return api}
/** Skeleton-to-content handoff. The skeleton copies the real box, so nothing shifts when content lands. */
export async function handoff(host,load){const r=host.getBoundingClientRect();host.style.minHeight=r.height+'px';host.classList.add('cx-skeleton');host.setAttribute('aria-busy','true');try{return await load()}finally{host.classList.remove('cx-skeleton');host.classList.add('cx-landed');host.removeAttribute('aria-busy');host.style.minHeight=''}}
