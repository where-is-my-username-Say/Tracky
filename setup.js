import {STAGE} from './app/hero/stage.js';
/** What the team can change: the showcase and the themes. Order: the built-in values, then setup.json (for every visitor), then what was changed on this device in ?team. */
export const EXPO=/^tracky-expo[.-]|^(www\.)?coretrack\.win$/.test(location.hostname)||/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
export const NAMES=['Pearl and emerald','Muscat night','Coral warmth','Harbour blue','Desert sand','Raspberry blush','Raspberry sunshine','Electric violet','Violet and lime','Obsidian ice','Obsidian racing','Amethyst night','Midnight navy','Forest oasis','Mocha rose','Burgundy bloom'];
export const IDS=['hello','band','scan','ring','cook','learn','quests','get'];
export const DEF={on:true,after:15,each:7,phone:true,qr:'m',go:'site',corner:true,scenes:IDS.map(id=>({id,on:true,t:'',l:''})),site:0,mode:'scene',list:[0,3,7,2,13],mine:[]};
const KEY='tx-setup',ok=x=>x&&typeof x==='object'&&!Array.isArray(x),col=c=>/^#[0-9a-f]{6}$/i.test(c),num=(v,a,b,d)=>Number.isFinite(+v)?Math.min(b,Math.max(a,+v)):d,str=(s,n)=>String(s??'').slice(0,n);
/** Nothing from a link or a file is used before it has been checked. */
export function clean(x){x=ok(x)?x:{};const d=structuredClone(DEF),mine=(Array.isArray(x.mine)?x.mine:[]).filter(m=>ok(m)&&/^c[a-z0-9]{1,12}$/.test(m.id)&&[m.st,m.hi,...(m.pal||[])].every(col)&&m.pal?.length===3).slice(0,24).map(m=>({id:m.id,n:str(m.n,24)||'My theme',st:m.st,hi:m.hi,pal:[...m.pal]})),has=i=>Number.isInteger(i)?i>=0&&i<STAGE.length:mine.some(m=>m.id===i);
 const sc=(Array.isArray(x.scenes)?x.scenes:[]).filter(s=>ok(s)&&IDS.includes(s.id)).map(s=>({id:s.id,on:s.on!==false,t:str(s.t,60),l:str(s.l,220)})),seen=new Set(),scenes=[...sc.filter(s=>!seen.has(s.id)&&seen.add(s.id)),...d.scenes.filter(s=>!sc.some(q=>q.id===s.id))];
 const list=(Array.isArray(x.list)?x.list:d.list).filter(has);return{on:x.on!==false,after:num(x.after,5,600,d.after),each:num(x.each,4,60,d.each),phone:x.phone!==false,corner:x.corner!==false,qr:['m','l','xl'].includes(x.qr)?x.qr:d.qr,go:['site','app','android'].includes(x.go)?x.go:d.go,scenes,site:has(x.site)?x.site:0,mode:['scene','loop','one'].includes(x.mode)?x.mode:d.mode,list:list.length?list:[0],mine}}
const local=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch{return null}};let own=local(),C=clean(own),shared={};const L=new Set();
export const get=()=>C,mineHere=()=>!!own,onChange=f=>{L.add(f)};const tell=()=>L.forEach(f=>f(C));
export function set(p){own={...C,...p};C=clean(own);try{localStorage.setItem(KEY,JSON.stringify(C))}catch{}tell()}
export function reset(){own=null;try{localStorage.removeItem(KEY)}catch{}C=clean(shared);tell()}
export const load=fetch('setup.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).then(x=>{shared=ok(x)?x:{};if(!own){C=clean(shared);tell()}}).catch(()=>{});
const enc=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,''),dec=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0)));
export const link=()=>`${location.origin}${location.pathname}?team#setup=${enc(JSON.stringify(C))}`;export function fromLink(){const m=location.hash.match(/^#setup=([\w-]{2,20000})$/);if(!m)return null;try{return clean(JSON.parse(dec(m[1])))}catch{return null}}
/* ── Colours ── */
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),hex=a=>'#'+a.map(v=>Math.round(Math.min(255,Math.max(0,v))).toString(16).padStart(2,'0')).join(''),lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4,lum=c=>{const [r,g,b]=rgb(c).map(lin);return .2126*r+.7152*g+.0722*b};export const contrast=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05)},mix=(a,b,k)=>hex(rgb(a).map((v,i)=>v+(rgb(b)[i]-v)*k));
/** Any colours the team picks stay readable: the background gets darker and the accent lighter until text is clear. */
export function safe(st,hi){let a=st,b=hi;for(let i=0;i<24&&contrast('#ffffff',a)<11;i++)a=mix(a,'#000000',.12);for(let i=0;i<24&&contrast(b,a)<6.5;i++)b=mix(b,'#ffffff',.12);return[a,b]}
export const themeOf=id=>{if(Number.isInteger(id)&&STAGE[id]){const [st,hi,pal]=STAGE[id];return{id,n:NAMES[id],st,hi,pal,pic:`app/art/scene-${id}.webp`}}const m=C.mine.find(x=>x.id===id);if(!m)return themeOf(0);const [st,hi]=safe(m.st,m.hi);return{...m,st,hi,pic:null}};
export function paint(n,t){const s=n.style,p=(k,v)=>s.setProperty(k,v);p('--st',t.st);p('--hi',t.hi);p('--deep',mix(t.st,'#000000',.42));p('--mut',mix(t.st,'#ffffff',.78));p('--c2',mix(t.st,t.hi,.14));p('--glow',mix(t.st,t.hi,.3));p('--l1',t.pal[0]);p('--l2',t.pal[1]);p('--l3',t.pal[2]);p('--ct-card',mix(t.st,t.hi,.14));p('--ct-base',t.st);p('--ct-brand',t.hi);p('--ct-muted',mix(t.st,'#ffffff',.78))}
export const look=t=>({stage:t.st,hi:t.hi,pal:t.pal,page:t.st});
