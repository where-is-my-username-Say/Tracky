import {startLang} from './lang.js';import {startLiquid} from './liquid.js';import * as prefs from './prefs.js';import {startFonts} from './fonts.js';import {startAlive} from './alive.js';import * as screens from './screens.js';import {bandTab} from './band.js';import {installNav,installSheets,install,toast,haptic,poolStats} from '../motion/index.js';import {sheetBack} from './sheet.js';import {t} from './i18n.js';import * as S from './store.js';import {start as live} from './live.js';import {openSignIn,signinBack} from './signin.js';import {startHealth} from './health.js';import {installWelcome,welcomeBack} from './welcome.js';import './account.js';import {lockUp} from './privacy.js';import {openLink} from './links.js';
/** Phase 6–17 boot. Runs after the Rust UI and themes are ready, before the opening animation. */
prefs.apply();
const SNAP='ct-undo',KEYS=['ct-prefs','ct-theme','ct-theme-mode','g6-graphics','g6-lite','g6-motion'];
function reset(){const s={};for(const k of KEYS){const v=localStorage.getItem(k);if(v!==null)s[k]=v;localStorage.removeItem(k)}sessionStorage.setItem(SNAP,JSON.stringify(s));localStorage.setItem('ct-theme','0');location.reload()}
function undoReset(){const s=JSON.parse(sessionStorage.getItem(SNAP)||'{}');sessionStorage.removeItem(SNAP);for(const k of KEYS)localStorage.removeItem(k);for(const k in s)localStorage.setItem(k,s[k]);sessionStorage.setItem('ct-quiet','1');location.reload()}
const ART=['heart','activity','sleep','water','learn','nutrition','compete','profile','player-a','player-b'],held=[];
/** Status-bar inset and icon colour follow what is really under the bar. */
function chrome(){const r=document.documentElement;const ins=()=>{try{const v=JSON.parse(window.CoreTrackNative?.insets()||'null');if(v){r.style.setProperty('--ct-sat',v[0]+'px');r.style.setProperty('--ct-sab',v[1]+'px')}}catch{}};ins();window.ctInsets=ins;
 let stage=true;const set=()=>{r.dataset.ctStage=stage?'on':'off';try{window.CoreTrackNative?.barIcons(stage||r.dataset.ctDark==='true')}catch{}};addEventListener('ct-stage',e=>{if(e.detail!==stage){stage=e.detail;set()}});addEventListener('ct-theme',set);set();
 const hz=()=>{try{window.CoreTrackNative?.fastDisplay(document.body.dataset.graphics!=='eco'&&!document.body.classList.contains('lite'))}catch{}};new MutationObserver(hz).observe(document.body,{attributes:true,attributeFilter:['data-graphics']});hz()}
export async function boot(){await startLang();startFonts();startLiquid();startAlive();install();bandTab();installNav();installSheets();chrome();live();startHealth();installWelcome();screens.start();openLink();
 // Decode artwork ahead of time so cards never decode images in the middle of an animation.
 addEventListener('coretrack-launch-complete',()=>(window.requestIdleCallback||setTimeout)(()=>ART.forEach(n=>{const i=new Image();i.src=`art/${n}.webp`;i.decode?.().catch(()=>{});held.push(i)})),{once:true});addEventListener('ct-reset',()=>{if(S.isGuest())S.wipe();reset()});
 addEventListener('coretrack-launch-complete',()=>{if(!S.chosen())openSignIn()},{once:true});addEventListener('ct-data',e=>{if(e.detail==='account'&&!S.chosen())openSignIn()});
 const back=window.g6AndroidBack;window.g6AndroidBack=()=>{if(lockUp())return false;const bed=document.querySelector('.tk-bed[open] [data-a=no]');if(bed){bed.click();return true}const k=signinBack()??welcomeBack();return k??(sheetBack()||(back?.()??false))};
 addEventListener('coretrack-launch-complete',()=>{if(sessionStorage.getItem(SNAP))toast(t('resetDone'),{action:t('undo'),onAction:undoReset})},{once:true});
 document.addEventListener('click',e=>{if(e.target.closest('#nav button,[data-feature]'))haptic()},{passive:true});
 window.CoreTrackMotion={stats:poolStats}}
