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
export const partOfDay=t=>t<240||t>=1320?'late':t<660?'am':t<1020?'noon':'eve';
