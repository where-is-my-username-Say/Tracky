import {setIntensity,setHaptics,isReduced} from '../motion/index.js';
/** Local presentation preferences. Existing keys (ct-theme, g6-graphics, g6-lite, g6-motion) stay owned by their Phase 1–5 modules. */
const KEY='ct-prefs',DEF={glass:'tinted',intensity:'standard',text:100,contrast:false,colour:false,haptics:true,exhibition:false,fonts:{}};
let p={...DEF};try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');/* before 2.1 the glass was only on or off */if(typeof s.glass==='boolean')s.glass=s.glass?'tinted':'solid';for(const k in DEF)if(s[k]!==null&&typeof s[k]===typeof DEF[k])p[k]=s[k]}catch{}
export const get=k=>p[k];export const snapshot=()=>({...p});
export function apply(){const r=document.documentElement;r.dataset.ctGlass={clear:'clear',solid:'off'}[p.glass]||'on';r.dataset.ctContrast=p.contrast?'high':'normal';r.dataset.ctCb=p.colour?'on':'off';r.style.setProperty('--ct-text',String(Math.min(130,Math.max(90,p.text))/100));r.dataset.ctExpo=p.exhibition?'on':'off';setIntensity(p.intensity);setHaptics(p.haptics);try{window.CoreTrackNative?.keepAwake(p.exhibition)}catch{}}
/** Returns true only when the value really was written. */
export function set(k,v){p[k]=v;apply();dispatchEvent(new CustomEvent('ct-prefs',{detail:k}));try{localStorage.setItem(KEY,JSON.stringify(p));return JSON.stringify(JSON.parse(localStorage.getItem(KEY))[k])===JSON.stringify(v)}catch{return false}}
export function restore(s){p={...DEF,...s};apply();try{localStorage.setItem(KEY,JSON.stringify(p))}catch{}dispatchEvent(new CustomEvent('ct-prefs',{detail:'*'}))}
export const defaults=()=>({...DEF});export const reduced=isReduced;
