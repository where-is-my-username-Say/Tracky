/** The Tracky server. What it accepts and answers is written in docs/api.md. Without SERVER_URL the app works as before and never calls it. */
import {SERVER_URL} from './config.js';import * as S from './store.js';
/* The key is kept under the account it opens. A second tab that still shows another person can never use it. */
const slot=(id=S.who()?.id)=>'ct-key-'+id,N=()=>window.CoreTrackNative;
export const on=()=>!!SERVER_URL,key=()=>{try{return localStorage.getItem(slot())}catch{return null}},setKey=(k,id)=>{try{k?localStorage.setItem(slot(id),k):localStorage.removeItem(slot(id))}catch{}};
export const err=(code,why='',own=false)=>Object.assign(new Error(code),{code,why,own});
/** The Android page has no network of its own: the phone makes the call. */
const calls=new Map();let n=0;export const viaPhone=(url,o,token)=>new Promise(r=>{const id=++n;window.ctHttp??=(i,a)=>{calls.get(i)?.(a);calls.delete(i)};calls.set(id,r);N().http(id,o.method||'GET',url,o.headers?.['Content-Type']||'',o.body??null,token)});
/** One call. k is the key of the account; false for the calls that need none. */
export async function call(method,path,body,k=key(),ms=20000){if(k===null)throw err('expired','',true);const url=SERVER_URL+path,o={method,...(body?{body:JSON.stringify(body),headers:{'Content-Type':'application/json'}}:{})};let status,text;
 if(N()?.http){const a=await viaPhone(url,o,k||'');if(!a.status)throw err(a.net==='none'?'offline':'net',a.why,true);({status,text}=a)}
 else try{const r=await fetch(url,{...o,headers:{...o.headers,...(k?{Authorization:'Bearer '+k}:{})},signal:AbortSignal.timeout(ms)});status=r.status;text=await r.text()}catch(e){throw err(navigator.onLine===false?'offline':'net',e.message,true)}
 let d=null;try{d=JSON.parse(text)}catch{}if(status>=200&&status<300&&d)return d;if(d?.error==='expired'&&k===key())setKey(null);throw err(d?.error||'server',d?'':'HTTP '+status,true)}
/** "Windows · Chrome": enough to know the device in the list, nothing more. */
export const device=()=>{const u=navigator.userAgent||'',f=l=>l.find(([r])=>r.test(u))?.[1];return[f([[/Android/,'Android'],[/iPhone/,'iPhone'],[/iPad/,'iPad'],[/Windows/,'Windows'],[/Mac OS/,'Mac'],[/Linux/,'Linux']]),N()?'Tracky':f([[/Edg\//,'Edge'],[/Firefox\//,'Firefox'],[/Chrome\//,'Chrome'],[/Safari\//,'Safari']])].filter(Boolean).join(' · ')};
