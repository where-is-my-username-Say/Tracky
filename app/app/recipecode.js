/** Recipes as text codes, community ranking and the check of an AI review. No page imports here, so the tests can run it. */
import {F} from './foods.js';import {REGION} from './countries.js';
const HEAD='TRACKY1.',text=(v,n)=>String(v??'').replace(/[\u0000-\u0009\u000b-\u001f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,n),num=(v,a,b)=>v!=null&&v!==''&&Number.isFinite(+v)&&+v>=a&&+v<=b?+v:null;
export const goodPlace=p=>p&&REGION[p.r]&&(!p.c||REGION[p.r].includes(p.c))?{r:p.r,c:p.c||''}:null;
/** Only known fields with sane values come through, whoever wrote the code. Null when it is not a recipe. */
export function cleanRecipe(o){if(!o||typeof o!=='object')return null;const n=text(o.n,40),sv=num(o.sv,1,50),pl=goodPlace(o.pl);if(!n||!sv||!pl||!Array.isArray(o.in)||!o.in.length||o.in.length>40)return null;
 const l=[];for(const x of o.in){const g=num(x?.g,1,10000);if(g==null)return null;if(x.n!=null){const m=text(x.n,30),k=num(x.k,0,90000);if(!m||k==null)return null;l.push({n:m,g,k})}else{const i=num(x.i,0,F.length-1);if(i==null||!Number.isInteger(i))return null;l.push({i,g})}}
 return{n,sv,in:l,how:text(o.how,2000),pl}}
const b64=s=>{const b=new TextEncoder().encode(s);let o='';for(let i=0;i<b.length;i+=8192)o+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(o).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
export const toCode=r=>HEAD+b64(JSON.stringify(cleanRecipe(r)));
export function fromCode(t){const m=/TRACKY1\.([\w-]{8,60000})/.exec(String(t));if(!m)return null;try{return cleanRecipe(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)))))}catch{return null}}
/** Most used in the last 30 days first; a save counts as one use, and a tie goes to the newest. uses: {recipe id: times}. */
export const trending=(l,uses={})=>[...l].map(r=>({...r,pt:(uses[r.id]||0)+(r.fav?1:0)})).sort((a,b)=>b.pt-a.pt||(b.at||0)-(a.at||0));
export const VERDICTS=['very_healthy','healthy','not_bad','empty','not_healthy','bad','very_bad'];
/** What the server must answer: {verdict, times, per: 'week'|'month', why}. Anything else is refused. */
export function checkReview(o){const times=num(o?.times,0,31);return VERDICTS.includes(o?.verdict)&&times!=null&&Number.isInteger(times)&&['week','month'].includes(o.per)&&text(o.why,300)?{verdict:o.verdict,times,per:o.per,why:text(o.why,300)}:null}
