/** What was eaten, counted in the servings of the Omani Guide to Healthy Eating, and how much of it came from plants. No page imports here, so the tests can run it. */
import {F} from './foods.js';import {B} from './balance_data.js';
/** One day of 2,000 kcal in the guide (Guideline 4, Box 4.1). An example for an adult, not a goal for this person. */
export const NEED={vegetables:2.5,fruit:2,grains:6,protein:5.5,dairy:3},GROUPS=Object.keys(NEED);
/** WHO, Healthy diet: free sugars under 10% of 2,000 kcal. */
export const SUGAR=50;
/* grams of sugar in 100 ml of the drinks that are logged without a recipe: the usual soft drink and fruit juice */
const SWEET={soda:10.6,juice:10};
/** foods: [{i,g}], drinks: [{c,ml}], over a number of days → averages for one day. */
export function tally(foods,drinks=[],days=1){const s={plant:0,animal:0,whole:0,beans:0,sugar:0,...Object.fromEntries(GROUPS.map(k=>[k,0]))},n=Math.max(1,days);
 for(const {i,g} of foods){const b=B[i],f=F[i];if(!b||!(g>0))continue;const k=f[4]/f[3]*g,q=g/1e4;s.plant+=k*b[0]/100;s.animal+=k*(1-b[0]/100);GROUPS.forEach((x,j)=>s[x]+=b[j+1]*q);s.whole+=b[6]*q;s.beans+=b[7]*q;s.sugar+=b[8]*g/1e3}
 for(const {c,ml} of drinks){if(c==='milk')s.dairy+=ml/240;if(c==='juice')s.fruit+=ml/120;s.sugar+=(SWEET[c]||0)*ml/100}
 const o=Object.fromEntries(Object.entries(s).map(([k,v])=>[k,v/n])),all=o.plant+o.animal;return{...o,share:all>0?Math.round(100*o.plant/all):null}}
/** -1 room for more, 0 close to the guide, 1 above it. Recipes are estimates, so close is wide. */
export const level=(k,v)=>v<NEED[k]*.7?-1:v>NEED[k]*1.3?1:0;
/** What may be worth trying next, the most useful first, never more than three. */
export function tips(t){const l=[],miss=k=>1-t[k]/NEED[k];for(const k of ['vegetables','fruit'].filter(k=>level(k,t[k])<0).sort((a,b)=>miss(b)-miss(a)))l.push(k);if(t.beans<1)l.push('beans');if(t.sugar>SUGAR)l.unshift('sugar');if(t.grains>=1&&t.whole<t.grains/2)l.push('whole');if(level('dairy',t.dairy)<0)l.push('dairy');return l.length?l.slice(0,3):['keep']}
export const sideTip=s=>s==null?null:s<50?'swap':s<85?'mix':'plants';
