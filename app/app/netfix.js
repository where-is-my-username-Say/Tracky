/** Some phones keep a new app offline until the person allows Wi-Fi and mobile data for it. Tracky notices that by itself and opens the right page with one tap. Only inside the Android app. */
import {viaPhone} from './cloud.js';import {L,btn} from './ui.js';import {wrap,p,sheet,say} from './kit.js';import {haptic} from '../motion/index.js';
const N=()=>window.CoreTrackNative,here=()=>!!(N()?.http&&N().openNet);let up=null,told={};
/** null when the internet works, otherwise what is in the way: app, dns, none, vpn, pdns or name. */
export async function netState(){if(!here())return null;const a=await viaPhone('https://www.googleapis.com/oauth2/v3/certs',{},'');return a.status?null:a.net||'dns'}
/* The name of an address cannot be found: on phones with a switch for each app this is what a blocked app sees. */
const blocked=k=>k==='app'||k==='dns';
/** Shows the way to the switch. kind is what netState() or a failed call said. Closes by itself when the internet works. */
export function netHelp(kind){if(!here()||up||!(blocked(kind)||kind==='none'))return false;const app=blocked(kind),open=k=>()=>{haptic();N().openNet(k)};
 up=sheet('net',app?L('Turn on internet for Tracky','شغّل الإنترنت لأثر'):L('Turn on the internet','شغّل الإنترنت'),wrap(p(app?L('Your phone keeps Tracky offline. Tap the button, switch on Wi-Fi and mobile data, then come back.','هاتفك يمنع أثر من الإنترنت. اضغط الزر وشغّل Wi-Fi وبيانات الجوال ثم عد إلى هنا.'):L('Wi-Fi and mobile data are off. Tap the button and switch one on.','شبكة Wi-Fi وبيانات الجوال متوقفتان. اضغط الزر وشغّل إحداهما.')),btn(L('Open the switch','افتح المفتاح'),'main',open(app?'app':'none')),app?btn(L('Wi-Fi settings','إعدادات Wi-Fi'),'quiet',open('none')):null));
 const s=up,back=async()=>{if(document.hidden||up!==s)return;for(let i=0;i<4&&up===s;i++){if(!await netState()){if(up===s){s.close();say(L('The internet works','الإنترنت يعمل'));dispatchEvent(new Event('online'))}return}await new Promise(r=>setTimeout(r,1500))}};
 document.addEventListener('visibilitychange',back);s.dialog.addEventListener('close',()=>{document.removeEventListener('visibilitychange',back);up=null});return true}
/** At the start: only when Tracky itself is blocked. A phone that is simply offline is left alone, because Tracky works offline. */
export async function startNet(){if(!here())return;const k=await netState();if(blocked(k)&&!told[k]){told[k]=1;netHelp(k)}}
/** For a failed sign-in or code: the error codes of account.js and cloud.js. */
export const netFor=c=>netHelp({offline:'none','net-app':'app','net-dns':'dns'}[c]);
