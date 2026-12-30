/** Region and country: which foods belong there and what people there have most of. No page imports here, so the tests can run it. */
import {F} from './foods.js';import {T} from './foodtags.js';import {BASE,GROUP,REGION,FAO,PLACE,USE} from './countries.js';
export const REGIONS=Object.keys(REGION);
/** Food groups that make sense as a filter. Oil, sugar, butter, tea, coffee and cocoa are in almost everything. */
const SHOW='RWMGPCBYNVTFADKHQJELIX';
/* Vegetables and fish carry few calories, so calories alone would hide how much of them a country eats. */
const LIFT={V:2.5,T:3,F:2,I:3,X:3,E:1.5};
export const livesIn=(i,c)=>{const s=PLACE[i][0];for(let k=0;k<s.length;k+=2)if(s.startsWith(c,k))return true;return false};
export const homes=i=>PLACE[i][0].match(/../g)||[];
export const madeWith=(i,a)=>PLACE[i][1].includes(a);
/** FAO figures for a country, or the plain average of the countries of a region. */
const memo=new Map();
export function supply({r,c}){const k=c||r;if(memo.has(k))return memo.get(k);const l=(c?[c]:r==='world'?Object.keys(FAO):REGION[r]).map(x=>FAO[x]).filter(Boolean);let o=null;if(l.length){const avg=n=>l.reduce((a,x)=>a+x[n],0)/l.length,kcal=avg(0);o={kcal:Math.round(kcal),year:Math.max(...l.map(x=>x[1])),n:l.length,share:Object.fromEntries([...GROUP].map((a,n)=>[a,avg(n+2)/kcal]))}}memo.set(k,o);return o}
/** The food groups a place has most of, biggest first: [[letter, share of all food energy]]. */
export const mostOf=(pl,n=10)=>{const s=supply(pl);return s?[...SHOW].map(a=>[a,s.share[a]]).filter(x=>x[1]>.004).sort((a,b)=>b[1]*(LIFT[b[0]]||1)-a[1]*(LIFT[a[0]]||1)).slice(0,n).sort((a,b)=>b[1]-a[1]):[]};
/** 0 ordinary eating here, 1 elsewhere in the region, 2 the rest of the world. */
export function near(i,{r,c}){const h=PLACE[i][0];if(r==='world'||!h)return 0;if(c?livesIn(i,c):homes(i).some(x=>REGION[r].includes(x)))return 0;if(c==='OM'&&i<BASE&&USE.OM[i]>=1.5)return 0;return c&&homes(i).some(x=>REGION[r].includes(x))?1:2}
/** How well a food fits daily life in a place. Dishes of the place count first, then foods made of what the place has most. Feast food comes later. */
export function fit(i,pl){const h=homes(i),at=pl.r==='world'?-1:pl.c?h.indexOf(pl.c):h.some(x=>REGION[pl.r].includes(x))?0:-1;let v=(at<0?0:.8-Math.min(at,4)*.1)+(!(T[i][1]&15)&&T[i][1]?-.35:0)+(F[i][2]===17?-.3:0);
 /* a food first known for this country goes before one it shares with many */const u=pl.c&&i<BASE&&USE[pl.c];if(u)return v*.6+Math.min(1,u[i]/12);
 const s=supply(pl);let k=0,w=0;[...PLACE[i][1]].slice(0,3).forEach((a,n)=>{const z=[1,.5,.25][n];w+=z;k+=z*('OSU'.includes(a)?.1:'tch'.includes(a)?.35:s?Math.min(1,s.share[a]*(LIFT[a]||1)/.12):.5)});
 return v+(w?k/w:0)+(pl.r==='world'?-i/F.length:0)}
/** Food numbers for a place: [ordinary here, elsewhere in the region, the rest of the world], each best first. */
export function group(list,pl,sorted=false){const g=[[],[],[]];for(const i of list)g[near(i,pl)].push(i);if(!sorted){const v=new Map(list.map(i=>[i,fit(i,pl)]));g.forEach(l=>l.sort((a,b)=>v.get(b)-v.get(a)))}return g}
export const hasPork=i=>PLACE[i][1].includes('Q');
