/** Plain counting for the tray, the points and the charts. No page imports here, so the tests can run it. */
import {has} from './foodlist.js';
/** Whole percentages for the sizes given. They always add up to 100. */
export function shares(w){const t=w.reduce((a,b)=>a+b,0),x=w.map(v=>v/t*100),o=x.map(Math.floor);let left=100-o.reduce((a,b)=>a+b,0);for(const i of [...x.keys()].sort((a,b)=>(x[b]-o[b])-(x[a]-o[a])||a-b)){if(left--<=0)break;o[i]++}return o}
const GOOD=['vegetables','fruit','pulses_nuts','whole_grain'],per=(n,each,top)=>Math.min(top,Math.floor(n)*each);
/** [action, points] for one day. Only actions count: never the amount eaten, weight or fasting. Every action has a top, so more is not always better. */
export const dayPoints=x=>[['meal',per((x.meals||[]).length,5,15)],['good',per((x.meals||[]).filter(m=>m.i!=null&&GOOD.some(k=>has(m.i,k))).length,3,9)],['water',per(x.water||0,2,16)],['act',per((x.act||0)/10,2,12)],['steps',per((x.steps||0)/1000,1,10)],['sleep',x.sleep?5:0],['mood',x.mood?3:0],['habit',per(x.habits||0,2,8)]];
export const RULES={meal:[5,15],good:[3,9],water:[2,16],act:[2,12],steps:[1,10],sleep:[5,5],mood:[3,3],habit:[2,8]};
const day=(d,n)=>{const x=new Date(d+'T12:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const KEY={day:d=>d,week:d=>day(d,-((new Date(d+'T12:00Z').getUTCDay()+1)%7)),month:d=>d.slice(0,7),year:d=>d.slice(0,4)};
/** Four boards. Each counts from its own reset day, so clearing one leaves the others alone. */
export const boards=(points,resets,today)=>Object.fromEntries(Object.entries(KEY).map(([k,key])=>{const sum={};for(const [d,n] of Object.entries(points))if(n&&!(d<resets[k]))sum[key(d)]=(sum[key(d)]||0)+n;const [at,best]=Object.entries(sum).reduce((m,x)=>x[1]>m[1]?x:m,['',0]);return[k,{now:sum[key(today)]||0,best,at}]}));
/** Reminder times between two hours. When there are more than the daily limit, they are spread out. */
export function spread(from,to,every,max=24){const l=[];for(let m=from;m<=to&&l.length<24;m+=Math.max(30,every))l.push(m);if(l.length<=max)return l;return max<2?l.slice(0,1):Array.from({length:max},(_,i)=>l[Math.round(i*(l.length-1)/(max-1))])}
/** What to store for one day from the phone's health app. own: the other entries of that day.
 * Steps: the highest count, but a number the person typed wins. Sleep: only when the night is not in the diary yet. Exercise and water: only what is not in the diary yet, because the health app usually has the same walk or glass too. Energy: only the health app knows it. */
export const fromHealth=(kind,total,own)=>kind==='steps'?(own.some(r=>r.s==='self')||own.some(r=>+r.v>=total)?0:total):kind==='sleep'?(own.length?0:total):Math.max(0,total-own.reduce((a,r)=>a+(+r.v||0),0));
/** What the health app should get: water and timed walks since the day the person switched it on. sent: {id: [kind, edit time]} from the last time. Entries that came from the health app never go back. What was sent and is no longer in the diary leaves the health app, also when the switch is off by then. */
export const outgoing=(records,sent,on,since,now)=>{const put=[],stay=new Set();
 for(const r of records){const kind=r.s==='hc'||r.t==null?'':r.k==='drink'&&r.x?.c==='water'?'water-out':r.k==='act'&&r.s==='timer'&&r.x?.c==='walk'?'walk-out':'';if(!kind)continue;stay.add(r.id);if(!on.includes(kind)||r.d<since[kind]||sent[r.id]?.[1]===r.e)continue;
  /* never into the day before, or that day would count it too */const day=new Date(r.d+'T00:00').getTime(),to=Math.max(day+1e3,Math.min(now,day+r.t*6e4));put.push({id:r.id,v:r.e,kind,from:Math.max(day,to-(kind==='walk-out'?r.v:1)*6e4),to,...(kind==='water-out'?{ml:Math.round(r.v)}:{})})}
 return{put,del:Object.entries(sent).filter(([id])=>!stay.has(id)).map(([id,[kind]])=>({id,kind}))}};
export const partOfDay=t=>t<240||t>=1320?'late':t<660?'am':t<1020?'noon':'eve';
