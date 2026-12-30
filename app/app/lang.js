/** The five languages. English and Arabic come with every text in the code; Urdu, Chinese and Spanish are word lists (tr-ur.js, tr-zh.js, tr-es.js) looked up by the English text.
 * The page made by the Rust core only knows English and Arabic, so in the other three it stays in English underneath and its text is swapped on screen. */
import {F} from './foods.js';
/** [code, own name, short sign]. */
export const LANGS=[['en','English','EN'],['ar','العربية','ع'],['ur','اردو','اُ'],['zh','中文','中'],['es','Español','ES']];
/** The name of the app in each language. Arabic Athar, "the trace left behind"; Urdu Humqadam, "walking in step"; Chinese Kangji, "trail of wellness". Spanish keeps Tracky. */
export const BRAND={en:'Tracky',ar:'أثر',ur:'ہم قدم',zh:'康迹',es:'Tracky'};
const KEY='ct-lang',LOCALE={en:'en-GB',ar:'ar-u-nu-latn',ur:'ur-u-nu-latn',zh:'zh-CN',es:'es-ES'},doc=document.documentElement;
/** The languages that are word lists. */const LISTS=['ur','zh','es'];
let own=null,W=null,N=null,shapes=null;const memo=new Map();
export const lang=()=>own||(doc.lang==='ar'?'ar':'en'),ar=()=>lang()==='ar',rtl=()=>lang()==='ar'||lang()==='ur',tag=()=>LOCALE[lang()];
/** English text in the chosen language. Numbers and names inside a text are kept: the word list holds {0}, {1} in their place. */
export function tr(s){if(!W||typeof s!=='string')return s;const k=s.trim();if(!k)return s;if(W[k])return s===k?W[k]:s.replace(k,()=>W[k]);if(memo.has(k))return memo.get(k);let o=s;
 if(!shapes)shapes=Object.keys(W).filter(x=>x.includes('{0}')).sort((a,b)=>b.replace(/\{\d\}/g,'').length-a.replace(/\{\d\}/g,'').length).map(x=>[new RegExp('^'+x.split(/\{\d\}/).map(y=>y.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('([\\s\\S]+?)')+'$'),W[x],[...x.matchAll(/\{(\d)\}/g)].map(m=>m[1])]);
 for(const [re,to,ids] of shapes){const m=re.exec(k);if(m){o=to.replace(/\{(\d)\}/g,(_,d)=>{const v=m[ids.indexOf(d)+1]??'';return W[v]||v});break}}if(memo.size>4000)memo.clear();memo.set(k,o);return o}
export const L=(e,a)=>own?tr(e):doc.lang==='ar'?a:e;
/** One of a [English, Arabic] pair. */
export const pair=x=>L(x[0],x[1]);
export const foodName=i=>own?N?.[i]||F[i][0]:doc.lang==='ar'&&F[i][1]||F[i][0];
export const foodWords=()=>N;
const set=()=>{const l=lang(),d=rtl()?'rtl':'ltr';if(doc.lang!==l)doc.lang=l;if(doc.dir!==d)doc.dir=d};
/* ── swapping the text of the Rust page ── */
const was=new WeakMap(),ATTR=['aria-label','placeholder','title','alt'],SKIP='script,style,textarea,[translate=no],[contenteditable]';let watch=null;
const word=n=>{const v=n.data;if(!/[A-Za-z]/.test(v)&&!was.has(n))return;const o=was.get(n);const src=o&&o[1]===v?o[0]:v;const to=own?tr(src):src;if(to!==v){was.set(n,[src,to]);n.data=to}};
const attrs=e=>{for(const a of ATTR){const v=e.getAttribute?.(a);if(!v)continue;const o=was.get(e)||{},src=o[a]&&o[a][1]===v?o[a][0]:v,to=own?tr(src):src;if(to!==v){o[a]=[src,to];was.set(e,o);e.setAttribute(a,to)}}};
function sweep(n){if(n.nodeType===3)return n.parentElement?.closest(SKIP)?undefined:word(n);if(n.nodeType!==1||n.closest(SKIP))return;attrs(n);const w=document.createTreeWalker(n,5);for(let x;x=w.nextNode();)x.nodeType===3?x.parentElement.closest(SKIP)||word(x):attrs(x)}
function follow(on){watch?.disconnect();watch=null;if(!on)return;watch=new MutationObserver(l=>{for(const m of l){if(m.type==='characterData')word(m.target);else if(m.type==='attributes')m.target===doc?set():attrs(m.target);else m.addedNodes.forEach(sweep)}});watch.observe(doc,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:[...ATTR,'lang','dir']})}
async function use(l){memo.clear();shapes=null;if(LISTS.includes(l)){const m=await import(`./tr-${l}.js`);W=m.W;N=m.N;own=l}else own=W=N=null;follow(!!own);set();sweep(document.head.querySelector('title'));sweep(document.body)}
/** At the start: the language chosen last time. */
export async function startLang(){const l=localStorage.getItem(KEY);if(LISTS.includes(l))try{/* the Rust page must be in English underneath */if(localStorage.getItem('g6-lang')==='ar'){localStorage.setItem('g6-lang','en');return location.reload()}await use(l)}catch{localStorage.removeItem(KEY)}}
/** Opens the page again in another language; for the sign-in screen and the download page, where nothing can be lost. */
export const openIn=l=>{try{localStorage.setItem(KEY,l);localStorage.setItem('g6-lang',l==='ar'?'ar':'en')}catch{return}location.reload()};
const wait=t=>new Promise(r=>setTimeout(r,t)),until=async(f,t=2500)=>{const e=performance.now()+t;while(!f()&&performance.now()<e)await wait(30);return f()};
/** Changes the language. The switch of the Rust core lives on Profile, so the way there and back is short and can be covered by the caller. */
export async function setLang(to){if(to===lang())return;const core=to==='ar'?'ar':'en',page=document.body.dataset.page||'home',y=scrollY,nav=n=>document.querySelector(`#nav [data-nav=${n}]`)?.click();
 const now=own?'en':doc.lang==='ar'?'ar':'en';localStorage.setItem(KEY,to);if(LISTS.includes(to)){if(now==='ar'){nav('profile');if(await until(()=>document.querySelector('#language'))){document.querySelector('#language').click();await until(()=>doc.lang==='en')}}await use(to)}
 else{if(own)await use('en');if(now!==core){nav('profile');if(await until(()=>document.querySelector('#language'))){document.querySelector('#language').click();await until(()=>doc.lang===core)}}}
 /* draw the page again, so every text and date is in the new language */nav(page==='profile'?'home':'profile');await wait(60);nav(page);await until(()=>document.body.dataset.page===page,800);scrollTo(0,y);dispatchEvent(new CustomEvent('ct-lang',{detail:to}));dispatchEvent(new Event('ct-relabel'))}
