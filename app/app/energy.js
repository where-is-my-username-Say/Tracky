/** Calorie ranges. Of 45 foods with a published value, our recipe estimate is within 20% for 34, and within 30% for 6 of the 7 low-confidence ones. No page imports here, so the website and the tests use it too. */
import {F} from './foods.js';import {X} from './foodmeta.js';
const SPREAD=[.3,.2,.2],RECIPE=.2;/* SPREAD is by confidence: low, medium, high */
/** [lowest, highest], rounded outwards so the range is never narrower than the spread. */
export const span=(k,s=RECIPE)=>{const z=k<100?5:10,n=v=>Math.round(v*1e3)/1e3;return[Math.floor(n(k*(1-s)/z))*z,Math.ceil(n(k*(1+s)/z))*z]};
export const foodSpan=(i,g)=>span(F[i][4]/F[i][3]*g,SPREAD[X[i][1]]);
/** A logged meal. A number the person typed is kept exactly; a saved recipe (r) is still an estimate. */
export const spanOf=m=>m.r?span(m.k):m.n||m.k!=null?[m.k,m.k]:foodSpan(m.i,m.g);
/** A total with any estimate in it is rounded outwards to tens; typed numbers alone stay exact. */
export const addUp=l=>{const [a,b]=l.reduce((s,x)=>[s[0]+x[0],s[1]+x[1]],[0,0]);return a===b?[a,b]:[Math.floor(a/10)*10,Math.ceil(b/10)*10]};
/** The two marks keep low before high inside Arabic text. */
export const spanText=([a,b],nf)=>a===b?nf(a):`\u2066${nf(a)}–${nf(b)}\u2069`;
