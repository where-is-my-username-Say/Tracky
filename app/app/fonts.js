/** Fonts: one choice for each language, kept in prefs. The files are in fonts/ and come only when they are used; sw.js then keeps them for offline. */
import {FONTS,ZH,V} from './fontlist.js';import {lang,LANGS,L} from './lang.js';import {t} from './i18n.js';import * as prefs from './prefs.js';import {el,pick} from './ui.js';import {toast,haptic,isReduced} from '../motion/index.js';import {wrap,swap,note,sheet,oops} from './kit.js';
const SET={en:'latin',es:'latin',ar:'ar',ur:'ur',zh:'zh'},SAY={en:'Your day',es:'Tu día',ar:'يومك أجمل',ur:'آپ کا دن',zh:'你的一天'},TALL=/nastaliq|gulzar/,root=document.documentElement,made=new Map(),looks=new Set();
export const fontsOf=l=>FONTS[SET[l]],chosen=(l=lang())=>fontsOf(l).find(f=>f[0]===prefs.get('fonts')[l]);
const file=n=>`url(fonts/${n}.woff2?v=${V})`;
/** Regular and bold, and for Chinese in parts, so only the parts a page needs are loaded. */
function faces([id,,w,parts]){if(!made.has(id)){const l=[];for(const x of w==='47'?['4','7']:[w])for(let i=0;i<parts;i++)l.push(new FontFace('ct-'+id,file(`${id}-${x==='v'?x:x+'00'}-${i}`),{weight:x==='v'?'400 700':x+'00',display:'swap',...(parts>1?{unicodeRange:ZH[i]}:{})}));made.set(id,l)}return made.get(id)}
let turn=0;
/** Uses the font of the language on screen. False when it could not be loaded; the page then keeps the font it has. */
export async function useFont(){const f=chosen(),n=++turn;if(!f){delete root.dataset.ctFont;return true}const l=faces(f);try{await l[0].load()}catch{made.delete(f[0]);return false}if(n!==turn)return true;l.forEach(x=>document.fonts.add(x));root.style.setProperty('--ct-font',`"ct-${f[0]}"`);root.dataset.ctFont=TALL.test(f[0])?'tall':'on';return true}
export function startFonts(){useFont();let l=lang();new MutationObserver(()=>{if(lang()!==l){l=lang();useFont()}}).observe(root,{attributes:true,attributeFilter:['lang']});addEventListener('ct-prefs',e=>{if(e.detail==='*')useFont()})}
const own=()=>L('Tracky’s own font','خط أثر الأصلي');
export const fontName=()=>chosen()?.[1]||own();
/** The page with every font, written in itself. */
export function fontPage(){let l=lang();const box=wrap(),s=sheet('fonts',L('Font','الخط'),box),list=el('<div class="tl-list fn-list" role="radiogroup" translate="no"></div>');list.setAttribute('aria-label',L('Font','الخط'));
 const draw=()=>{const now=chosen(l)?.[0]||'';list.innerHTML=[['',own()],...fontsOf(l)].map(([id,name])=>`<button type="button" role="radio" data-f="${id}" aria-checked="${id===now}"><span><b lang="${l}" dir="auto" data-look${id?` style="font-family:'look-${id}'!important"`:''}>${SAY[l]}</b><small dir="auto">${name}</small></span><svg class="gm-t" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg></button>`).join('');
  for(const [id] of fontsOf(l))if(!looks.has(id)){looks.add(id);document.fonts.add(new FontFace('look-'+id,file(id+'-look'),{display:'swap'}))}};
 list.onclick=async e=>{const b=e.target.closest('[data-f]');if(!b)return;haptic();const old=prefs.get('fonts'),mark=()=>list.querySelectorAll('[data-f]').forEach(x=>x.setAttribute('aria-checked',x.dataset.f===(prefs.get('fonts')[l]||'')));const kept=prefs.set('fonts',{...old,[l]:b.dataset.f});mark();if(l===lang()&&!await useFont()){prefs.set('fonts',old);mark();return oops(L('This font needs the internet the first time.','يحتاج هذا الخط إلى الإنترنت في المرة الأولى.'))}toast(t(kept?'saved':'notSaved'),{kind:kept?'saved':'error'})};
 const flip=v=>{const d=LANGS.findIndex(x=>x[0]===v)>LANGS.findIndex(x=>x[0]===l)?1:-1;l=v;draw();if(!isReduced())list.animate([{opacity:0,transform:`translate3d(${d*(root.dir==='rtl'?-24:24)}px,0,0)`},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.23,1,.32,1)'})};
 swap(box,note(L('Each language keeps its own font.','لكل لغة خطها الخاص.')),pick({label:L('Language','اللغة'),value:l,items:LANGS.map(([v,n])=>[v,`<span translate="no">${n}</span>`]),on:flip}),list);draw();return s}
