import {ms} from './tokens.js';import {tick} from './pool.js';import {isReduced} from './reduced.js';
/** IconMorphing: resamples two single-stroke or solid paths to matching points. Unrelated multi-part icons crossfade in CSS instead. */
const NS='http://www.w3.org/2000/svg',cache=new Map();
function sample(d,n=56){if(cache.has(d))return cache.get(d);const p=document.createElementNS(NS,'path');p.setAttribute('d',d);const L=p.getTotalLength(),o=[];for(let i=0;i<n;i++){const q=p.getPointAtLength(L*i/(n-1));o.push(q.x,q.y)}cache.set(d,o);return o}
const state=new WeakMap();
export function morph(path,to){const s=state.get(path);s?.stop?.();const from=s?.now||sample(path.getAttribute('d')),end=sample(to);if(isReduced()){path.setAttribute('d',to);state.delete(path);return}
 const close=/z\s*$/i.test(to)?'Z':'',cur={now:from};state.set(path,cur);let t=0;const T=ms('morph')/1000;
 cur.stop=tick(dt=>{t=Math.min(1,t+dt/T);const e=1-Math.pow(1-t,3);if(t>=1){path.setAttribute('d',to);state.delete(path);return false}
  cur.now=from.map((v,i)=>v+(end[i]-v)*e);let d='M';for(let i=0;i<cur.now.length;i+=2)d+=(i?'L':'')+cur.now[i].toFixed(2)+' '+cur.now[i+1].toFixed(2);path.setAttribute('d',d+close)})}
