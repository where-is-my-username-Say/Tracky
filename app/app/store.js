/** Tracky data. Guests live in sessionStorage (gone when the app closes); a signed-in person has a copy on the device and in their own Google Drive app folder or on the Tracky server. */
export const GLASS=250;const DAYK=['water','act','sleep','steps','dist','burn','mood','energy','meals','breath','naps','sugar','ml','drinks'];const G='ct-guest',ACC='ct-account',CHO='ct-entry';const read=(s,k)=>{try{return JSON.parse(s.getItem(k)||'null')}catch{return null}};const write=(s,k,v)=>{try{s.setItem(k,JSON.stringify(v));return true}catch{return false}};
const blank=()=>({v:2,log:{},items:{},cfg:{},goal:null,meds:[],reads:[],idc:null,rival:null,days:{},team:null,scores:[],lessons:{},u:0});
let account=read(localStorage,ACC);const key=()=>account?'ct-data-'+account.id:G,box=()=>account?localStorage:sessionStorage;
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
/** Broken text in storage is put aside, never overwritten in silence. */
const load=()=>{const s=box(),k=key(),raw=s.getItem(k),d=read(s,k);if(raw&&!d){try{s.setItem(k+'-broken',raw)}catch{}}return d};
const clean=d=>{d={...blank(),...obj(d)};for(const k of['log','items','cfg','days','lessons'])d[k]=obj(d[k]);for(const k of['meds','reads','scores'])if(!Array.isArray(d[k]))d[k]=[];return upgrade(d)};let D=clean(load());let ok=true;
/* ── Records: one line for everything the person logs ──
   id → {k kind, v value, u unit, d local date, t minute of that day or null, at time written, z minutes from UTC, s source, x details, e last edit, del}
   Sources: self (typed), sensor (this phone), timer (this app), watch (Tracky watch code), import (a file), old (version 1 totals).
   Items (recipes, routines, journal tags…) follow the same rule: every one has an id and an edit time, so two phones can be joined line by line. */
function upgrade(d){if(d.v>=2&&d._o)return d;/* totals from version 1 become records with fixed ids: converting twice, or on two phones, gives the same lines */
 for(const [day,x] of Object.entries(d.days)){if(!x||x.c)continue;const e=x.u||1,mk=(n,k,v,o={})=>{const id=`o-${day}-${n}`;if(!d.log[id])d.log[id]={k,v,d:day,t:null,at:e,s:'old',e,...o}};
  if(x.water)mk('w','drink',x.water*GLASS,{x:{c:'water'}});if(x.act)mk('a','act',x.act);if(x.sleep)mk('s','sleep',Math.round(x.sleep*60));if(x.steps)mk('st','steps',x.steps,{s:'sensor'});if(x.mood)mk('m','mood',x.mood);if(x.energy)mk('e','energy',x.energy);if(x.breath)mk('b','breath',x.breath);
  (Array.isArray(x.meals)?x.meals:[]).forEach((m,i)=>mk('f'+i,'meal',null,{t:m.t??null,x:m.n?{n:m.n,k:m.k,w:m.w}:{i:m.i,g:m.g,w:m.w}}));x.c=1}
 d.v=2;Object.defineProperty(d,'_o',{value:1,configurable:true,enumerable:false});total(d);return d}
/** Rebuilds the totals of some days (or all) from the records. The rest of the app reads these totals. */
function total(d,only){const by={};for(const [id,r] of Object.entries(d.log)){if(r.del||only&&!only.has(r.d))continue;(by[r.d]||=[]).push([id,r])}
 for(const day of only||new Set([...Object.keys(d.days),...Object.keys(by)])){const o={...d.days[day]};for(const k of DAYK)delete o[k];const all=d.cfg.onlyWater?.v;
  for(const [id,r] of (by[day]||[]).sort((a,b)=>(a[1].t??-1)-(b[1].t??-1)||a[1].at-b[1].at)){const v=+r.v||0;if(r.k==='drink'){o.ml=(o.ml||0)+v;(o.drinks||=[]).push(id);if(!all||r.x?.c==='water')o.water=(o.water||0)+v/GLASS;if(r.x?.sg)o.sugar=(o.sugar||0)+r.x.sg}else if(r.k==='act')o.act=(o.act||0)+v;else if(r.k==='sleep')o.sleep=(o.sleep||0)+v/60;else if(r.k==='nap')o.naps=(o.naps||0)+v;else if(r.k==='steps')o.steps=Math.max(o.steps||0,v);else if(r.k==='dist')o.dist=v;else if(r.k==='burn')o.burn=v;else if(r.k==='mood'||r.k==='energy')o[r.k]=v;else if(r.k==='breath')o.breath=(o.breath||0)+v;else if(r.k==='meal')(o.meals||=[]).push({...r.x,t:r.t??720,id})}
  if(o.water)o.water=+o.water.toFixed(2);if(o.sleep)o.sleep=+o.sleep.toFixed(2);o.c=1;if(Object.keys(o).some(k=>k!=='c'&&k!=='u'))d.days[day]=o;else delete d.days[day]}}
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
export const minute=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
/** Kinds of data a person can switch off. Nothing new of that kind is kept while it is off. */
export const TYPES={food:['meal'],drink:['drink'],move:['act','steps','dist','burn'],sleep:['sleep','nap'],mood:['mood','energy','breath'],habit:['habit'],note:['note'],sick:['symptom'],read:['reads'],med:['meds']};
const typeOf=k=>Object.keys(TYPES).find(t=>TYPES[t].includes(k)),blocked=k=>{const t=typeOf(k);if(!t||!(cfg('off',[])).includes(t))return false;dispatchEvent(new CustomEvent('ct-off',{detail:t}));return true};
/** Removes every record of one kind, on this phone and, at the next backup, in the person's Drive. */
export function clearType(t){const days=new Set();for(const [id,r] of Object.entries(D.log))if(!r.del&&TYPES[t].includes(r.k)){D.log[id]={k:r.k,d:r.d,at:r.at,e:Date.now(),del:1};days.add(r.d)}total(D,days);save('day')}
/** Writes one record. A second identical tap within a second is the same tap. */
export function rec(k,v,{d=date(),t=minute(),s='self',x,id,u}={}){if(blocked(k))return null;const now=Date.now();if(!id){for(const [i,r] of Object.entries(D.log))if(!r.del&&r.k===k&&r.v===v&&r.d===d&&now-r.at<350&&JSON.stringify(r.x)===JSON.stringify(x))return i;id=nid()}D.log[id]={k,v,...(u?{u}:{}),d,t,at:now,z:-new Date().getTimezoneOffset(),s,...(x?{x}:{}),e:now};total(D,new Set([d]));save('day');return id}
export function edit(id,p){const r=D.log[id];if(!r)return;const old=r.d;D.log[id]={...r,...p,e:Date.now()};if(!('del' in p))delete D.log[id].del;total(D,new Set([old,D.log[id].d]));save('day')}
/** A removed record stays as an empty mark, so a second phone removes it too. */
export function drop(id){const r=D.log[id];if(!r)return null;const old={...r};D.log[id]={k:r.k,d:r.d,at:r.at,e:Date.now(),del:1};total(D,new Set([r.d]));save('day');return()=>edit(id,old)}
export const get=id=>D.log[id];
export function records({k,d,from,to}={}){const ks=k&&new Set([].concat(k)),o=[];for(const [id,r] of Object.entries(D.log)){if(r.del||ks&&!ks.has(r.k)||d&&r.d!==d||from&&r.d<from||to&&r.d>to)continue;o.push({id,...r})}return o.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.t??-1)-(b.t??-1)||a.at-b.at)}
export const items=c=>Object.entries(D.items).filter(([,x])=>x.c===c&&!x.del).map(([id,x])=>({id,...x})).sort((a,b)=>(a.at||0)-(b.at||0)),item=id=>D.items[id]&&!D.items[id].del?{id,...D.items[id]}:null;
export function keep(c,x,id=x.id){id=id||nid();const {id:_,...r}=x;D.items[id]={at:Date.now(),...D.items[id],...r,c,e:Date.now()};delete D.items[id].del;save('items');return id}
export function toss(id){const old=D.items[id];if(!old)return()=>{};D.items[id]={c:old.c,e:Date.now(),del:1};save('items');return()=>{D.items[id]={...old,e:Date.now()};save('items')}}
export const cfg=(k,def)=>D.cfg[k]?D.cfg[k].v:def;export function setCfg(k,v){D.cfg[k]={v,e:Date.now()};if(k==='onlyWater')total(D);return save('cfg')}
/** First day with any record. */
export const firstDay=()=>Object.keys(D.days).sort()[0]||date();
export const TSP=4;export const date=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const emit=k=>dispatchEvent(new CustomEvent('ct-data',{detail:k}));
const save=k=>{D.u=Date.now();ok=write(box(),key(),D);emit(k);return ok};
export const data=()=>D,day=(d=date())=>D.days[d]||{},isGuest=()=>!account,who=()=>account,saveOk=()=>ok;
/** Only for marks that are not records, such as ticked medicine. */
export function put(patch,d=date()){D.days[d]={...D.days[d],...patch,u:Date.now()};return save('day')}
export function set(k,v){if(['reads','meds'].includes(k)&&v?.length>(D[k]?.length||0)&&blocked(k))return false;D[k]=v;return save(k)}
export function score(s){D.scores=[...D.scores,{...s,id:Date.now().toString(36)+Math.random().toString(36).slice(2,5)}].sort((a,b)=>b.p-a.p).slice(0,20);return save('scores')}
export const last7=()=>Array.from({length:7},(_,i)=>{const d=date(i-6);return{d,...(D.days[d]||{})}});
/** Short codes carry numbers between two devices. No server is involved. */
const A='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';const b32=n=>{let s='';do{s=A[n%32]+s;n=Math.floor(n/32)}while(n);return s},un=s=>[...s].reduce((n,c)=>{const i=A.indexOf(c);if(i<0)throw 0;return n*32+i},0);
export const pack=(...n)=>{const p=n.map(x=>b32(x));const c=[...p.join('')].reduce((s,x)=>(s*7+A.indexOf(x))%31,3);return p.join('-')+'-'+A[c]};
export function unpack(code,len){try{const p=code.trim().toUpperCase().replace(/[\s_–—]+/g,'-').split('-').filter(Boolean),c=p.pop();if(p.length!==len||p.some(x=>x.length>7))return null;const v=p.map(un);return[...p.join('')].reduce((s,x)=>(s*7+A.indexOf(x))%31,3)===A.indexOf(c)?v:null}catch{return null}}
/* Accounts */
const newer=(a,b)=>!a?b:!b?a:(a.u||0)>=(b.u||0)?a:b;
export function merge(a,b){a=clean(a);b=clean(b);const o=(a.u||0)>=(b.u||0)?a:b,n=o===a?b:a,days={};for(const d of new Set([...Object.keys(a.days),...Object.keys(b.days)]))days[d]=newer(a.days[d],b.days[d]);const join=k=>{const o={...a[k]};for(const [i,x] of Object.entries(b[k]))if(!o[i]||(x.e||0)>(o[i].e||0))o[i]=x;return o};const seen=new Set();
 const one=k=>o[k]&&(!Array.isArray(o[k])||o[k].length)?o[k]:n[k],by=(k,id)=>[...new Map([...(n[k]||[]),...(o[k]||[])].map(x=>[x[id],x])).values()];const out={...n,...o,v:2,log:join('log'),items:join('items'),cfg:join('cfg'),goal:one('goal'),meds:one('meds'),reads:by('reads','t').sort((x,y)=>x.t-y.t).slice(-400),idc:one('idc'),rival:one('rival'),team:one('team'),lessons:{...n.lessons,...o.lessons},days,scores:[...a.scores,...b.scores].filter(s=>!seen.has(s.id)&&seen.add(s.id)).sort((x,y)=>y.p-x.p).slice(0,20),u:Math.max(a.u||0,b.u||0)};Object.defineProperty(out,'_o',{value:1,configurable:true,enumerable:false});total(out);return out}
/** A file or backup is only used when it really looks like Tracky data. */
export const valid=d=>!!d&&typeof d==='object'&&!Array.isArray(d)&&!!d.days&&typeof d.days==='object'&&(d.log===undefined||typeof d.log==='object'&&Object.values(d.log).every(r=>r&&typeof r.k==='string'&&/^\d{4}-\d\d-\d\d$/.test(r.d)));
/** carry: the records of the account that is open now move into the new one. */
export function signedIn(a,carry){const old=carry&&account&&account.id!==a.id?key():null,guest=account&&!carry?null:D;account={id:a.id,name:a.name,email:a.email,...(a.via?{via:a.via}:{})};write(localStorage,ACC,account);D=merge(read(localStorage,key()),guest);if(write(localStorage,key(),D)&&old)localStorage.removeItem(old);sessionStorage.removeItem(G);sessionStorage.setItem(CHO,'account');save('account')}
/** Replaces everything with an older backup. Returns a way back. */
export function replace(d){const old=D;D=clean(d);save('restore');return()=>{D=old;save('sync')}}
export function named(name){if(!account||!name||account.name===name)return;account.name=name;write(localStorage,ACC,account);emit('sync')}
export function absorb(remote){const u=D.u;D=merge(D,remote);D.u=Math.max(u,remote?.u||0);write(box(),key(),D);emit('sync')}
/** keep: changes that never reached the backup stay on this phone for the next sign-in with the same account. */
export function signedOut(keepIt){if(account&&!keepIt)for(const x of['','-broken'])localStorage.removeItem(key()+x);localStorage.removeItem(ACC);account=null;D=blank();sessionStorage.removeItem(CHO);emit('account')}
export const guest=()=>{sessionStorage.setItem(CHO,'guest');emit('account')},chosen=()=>!!account||!!sessionStorage.getItem(CHO);
export const signature=()=>D.u||0;export function wipe(){const u=account?Date.now():0;D=blank();D.u=u;write(box(),key(),D);emit('wipe')}
