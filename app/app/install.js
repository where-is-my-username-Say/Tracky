import {L,ar,el} from './ui.js';import {openSheet} from './sheet.js';import {toast,haptic} from '../motion/index.js';
/** Adds Tracky to a phone or computer from the browser. The browser's own install window is used when it offers one; otherwise the steps are shown. */
const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Mac/.test(ua)&&navigator.maxTouchPoints>1),phone=ios||/Android/.test(ua);
const open=()=>!!window.CoreTrackNative||navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
let done=false;export const canInstall=()=>!open()&&!done;const can=canInstall;let passed=false;try{passed=sessionStorage.getItem('ct-in-site')==='1'}catch{}
/** On iPhone and iPad the browser copy is the fallback, so installing is offered before the login. */
export const installFirst=()=>ios&&!open()&&!passed;export const stayInSite=()=>{passed=true;try{sessionStorage.setItem('ct-in-site','1')}catch{}};export const inApp=/Instagram|FBAN|FBAV|Snapchat|TikTok|musical_ly|Line\//.test(ua);
const SVG='<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7.500 10.500 12 15l4.500-4.500M5 19.500h14"/></svg>';
const label=()=>phone?L('Install Tracky on this phone','ثبّت أثر على هذا الهاتف'):L('Install Tracky on this computer','ثبّت أثر على هذا الكمبيوتر');
function steps(){if(ios)return[L('Tap the Share button in Safari or Chrome.','اضغط زر المشاركة في Safari أو Chrome.'),L('Choose Add to Home Screen.','اختر «إضافة إلى الشاشة الرئيسية».'),L('Tap Add. Then open Tracky from your Home Screen.','اضغط «إضافة»، ثم افتح أثر من الشاشة الرئيسية.')];
 if(phone)return[L('Open the browser menu (three dots).','افتح قائمة المتصفح (النقاط الثلاث).'),L('Choose Add to Home screen or Install app.','اختر «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق».')];
 if(/Firefox/.test(ua))return[L('This browser cannot install web apps here. Open this page in Chrome or Edge.','قد لا يتيح هذا المتصفح تثبيت التطبيق. افتح هذه الصفحة في Chrome أو Edge.')];
 if(/Safari/.test(ua)&&!/Chrome|Edg/.test(ua))return[L('Open the File menu.','افتح قائمة «ملف».'),L('Choose Add to Dock.','اختر «إضافة إلى Dock».')];
 return[L('Click the install icon at the right end of the address bar.','اضغط أيقونة التثبيت في طرف شريط العنوان.'),L('Or open the browser menu and choose Install Tracky. In Chrome it can be under Cast, save and share.','أو افتح قائمة المتصفح واختر تثبيت أثر. في Chrome قد تجده ضمن «البث والحفظ والمشاركة».'),L('Click Install.','اضغط «تثبيت».')]}
export async function installApp(){haptic();const e=window.ctInstall;if(e){window.ctInstall=null;e.prompt();await e.userChoice.catch(()=>{});draw();return}
 openSheet({id:'tl-install',title:L('Install Tracky','تثبيت أثر'),body:el(`<div class="tl"><ol class="in-steps">${steps().map(s=>`<li>${s}</li>`).join('')}</ol><p class="tl-note">${L('It gets its own icon and opens without internet.','يظهر بأيقونة خاصة ويعمل دون إنترنت.')}</p></div>`)})}
/** Quiet button under the login. Shown only when one tap really leads somewhere. */
function draw(){for(const p of document.querySelectorAll('.si-panel')){const o=p.querySelector('.in-pill'),show=can()&&!ios&&window.ctInstall;if(!show){o?.remove();continue}if(o)continue;const b=el(`<button type="button" class="in-pill">${SVG}<span>${label()}</span></button>`);b.onclick=installApp;p.append(b);b.animate([{opacity:0},{opacity:1}],{duration:400,delay:p.closest('.si-gate')?1100:0,fill:'backwards'})}dispatchEvent(new Event('ct-relabel'))}
export const installPill=draw;
addEventListener('ct-install',draw);addEventListener('appinstalled',()=>{done=true;window.ctInstall=null;draw();toast(L('Tracky is installed','تم تثبيت أثر'))});
