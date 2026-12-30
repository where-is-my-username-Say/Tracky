import {stageOf} from './hero/stage.js';import {themeSwap} from './motion/transitions.js';
// Theme colors supplied in Tracky opening animation (1).html.
const THEMES=[
 ['Pearl and emerald','اللؤلؤ والزمرد','#FAF9F6','#FFFFFF','#161B1A','#E8E5DE','#0C7C59','#C93A2D'],
 ['Muscat night','ليل مسقط','#111A18','#1B2724','#F3F1EC','#32423D','#4FD1A5','#C93A2D'],
 ['Coral warmth','دفء المرجان','#FFF6F2','#FFFFFF','#241816','#F0DDD6','#A8352A','#0C7C59'],
 ['Harbour blue','أزرق المرفأ','#F4F7FA','#FFFFFF','#132033','#DCE3EC','#1D5C96','#B8470F'],
 ['Desert sand','رمال الصحراء','#F6EFE2','#FFFBF3','#2A2218','#E5D9C3','#7A5A1E','#0C7C59'],
 // Two-tone and accented variants from the user's reference images.
 // Additional metadata holds contrast-tuned action text and exact palette swatches.
 ['Raspberry blush','توت وردي','#FFD0DF','#FFF4F8','#351322','#EAC0D0','#BC164D','#BC164D',{swatches:['#BC164D','#FFD0DF']}],
 ['Raspberry sunshine','توت وعباد الشمس','#FFD0DF','#FFF4F8','#351322','#EAC0D0','#BC164D','#FFE164',{actionInk:'#351322',swatches:['#BC164D','#FFD0DF','#FFE164']}],
 ['Electric violet','بنفسجي كهربائي','#18181C','#24242C','#F5F1FF','#3F354A','#B59AFF','#723BFA',{dark:true,accent:'#723BFA',swatches:['#18181C','#723BFA']}],
 ['Violet and lime','بنفسجي وليموني','#18181C','#24242C','#F5F1FF','#3F354A','#B9F500','#B9F500',{dark:true,accent:'#723BFA',actionInk:'#18181C',swatches:['#18181C','#723BFA','#B9F500']}],
 ['Obsidian ice','سبج وجليد','#111217','#20232B','#DFE5EB','#3A3E47','#DFE5EB','#DFE5EB',{dark:true,actionInk:'#111217',swatches:['#111217','#DFE5EB']}],
 ['Obsidian racing','سبج وأحمر السباق','#111217','#20232B','#DFE5EB','#3A3E47','#FF8794','#EF233C',{dark:true,accent:'#EF233C',actionInk:'#08090A',swatches:['#111217','#DFE5EB','#EF233C']}],
 // Six-step tonal palettes supplied by the team; IDs 11-15 follow the originals so saved choices stay valid.
 ['Amethyst night','ليل الجمشت','#0D0B14','#1E1829','#F4F2FA','#352E46','#B8AFCC','#B8AFCC',{dark:true,glow:'#8A74C0',accent:'#6B5F84',actionInk:'#0D0B14',swatches:['#0D0B14', '#1E1829', '#352E46', '#6B5F84', '#B8AFCC', '#F4F2FA']}],
 ['Midnight navy','كحلي منتصف الليل','#111522','#1E263B','#DCE3EF','#303D59','#98A9C4','#98A9C4',{dark:true,glow:'#5B86DC',accent:'#536684',actionInk:'#111522',swatches:['#111522', '#1E263B', '#303D59', '#536684', '#98A9C4', '#DCE3EF']}],
 ['Forest oasis','واحة الغابة','#17251F','#344B3A','#F1EBDD','#65745A','#D6C99A','#D6C99A',{dark:true,glow:'#7FC08A',accent:'#A6A078',actionInk:'#17251F',swatches:['#17251F', '#344B3A', '#65745A', '#A6A078', '#D6C99A', '#F1EBDD']}],
 ['Mocha rose','موكا وردي','#211B1A','#382A28','#E8D8CE','#60433D','#C1A094','#C1A094',{dark:true,glow:'#D08F78',accent:'#916B60',actionInk:'#211B1A',swatches:['#211B1A', '#382A28', '#60433D', '#916B60', '#C1A094', '#E8D8CE']}],
 ['Burgundy bloom','زهر العنابي','#1D1015','#421B29','#F1DDE0','#702B40','#D28B96','#D28B96',{dark:true,glow:'#E0567F',accent:'#A64C61',actionInk:'#1D1015',swatches:['#1D1015', '#421B29', '#702B40', '#A64C61', '#D28B96', '#F1DDE0']}]
];
const root=document.documentElement;
let selected=0,confirmed=false;
try{const n=localStorage.getItem('ct-theme'); if(n!==null&&THEMES[Number(n)]){selected=Number(n);confirmed=true}}catch{}
const isDarkTheme=i=>i===1||THEMES[i][8]?.dark===true;
const write=()=>{try{localStorage.setItem('ct-theme',String(selected));localStorage.setItem(isDarkTheme(selected)?'ct-theme-dark':'ct-theme-light',String(selected));return localStorage.getItem('ct-theme')===String(selected)}catch{return false}};
const vars=['--ct-base','--ct-card','--ct-ink','--ct-line','--ct-brand','--ct-act'];
/** State changes at once; the visible change is one snapshot crossfade (motion/transitions.js) instead of hundreds of colour transitions. */
function apply(i,animate=false){
 if(!THEMES[i])return;
 selected=i;
 const paint=()=>{const j=selected,T=THEMES[j],meta=T[8]||{},dark=isDarkTheme(j),st=stageOf(j);
  root.dataset.ctTheme=String(j);root.dataset.ctDark=String(dark);root.style.colorScheme=dark?'dark':'light';
  vars.forEach((key,k)=>root.style.setProperty(key,T[k+2]));
  root.style.setProperty('--ct-act-ink',meta.actionInk||'#FFFFFF');root.dataset.ctGlow=meta.glow?'on':'off';root.style.setProperty('--ct-glow',meta.glow||'transparent');root.style.setProperty('--ct-accent',meta.accent||T[6]);
  root.style.setProperty('--stage',st[0]);root.style.setProperty('--stage-hi',st[1]);root.style.setProperty('--sculpt-a',st[2][0]);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content',st[0]);
  try{window.CoreTrackNative?.theme(j,st[0],dark)}catch{}
  dispatchEvent(new CustomEvent('ct-theme',{detail:{id:j,dark}}))};
 animate?themeSwap(paint):paint();
}
apply(selected);
export function bindThemes(){
 window.addEventListener('coretrack-launch-complete',()=>{if(!confirmed)dispatchEvent(new Event('ct-first-run'))},{once:true});
}

/** Light and dark keep the persisted theme IDs: each side returns to the last theme used there. Automatic follows the phone. */
const MODE='ct-theme-mode',sys=matchMedia('(prefers-color-scheme: dark)'),N=()=>window.CoreTrackNative,phoneDark=()=>N()?.systemDark?N().systemDark():sys.matches;
const isAuto=()=>{try{return localStorage.getItem(MODE)==='auto'}catch{return false}},setAuto=v=>{try{v?localStorage.setItem(MODE,'auto'):localStorage.removeItem(MODE);return isAuto()===v}catch{return false}};
function side(dark){if(isDarkTheme(selected)===dark)return true;write();let next=dark?1:0;try{const n=Number(localStorage.getItem(dark?'ct-theme-dark':'ct-theme-light')??NaN);if(THEMES[n]&&isDarkTheme(n)===dark)next=n}catch{}confirmed=true;apply(next,true);return write()}
const follow=()=>{if(isAuto()&&!document.hidden)side(phoneDark())};sys.addEventListener('change',follow);document.addEventListener('visibilitychange',follow);follow();
window.CoreTrackThemes={list:THEMES,get current(){return selected},get mode(){return isAuto()?'auto':isDarkTheme(selected)?'dark':'light'},apply,keep(){confirmed=true;return write()},
 /* the Android app before 2.1 cannot tell whether the phone is dark */canAuto:()=>!N()||!!N().systemDark,
 /** A dark theme picked by hand on a light phone ends the automatic mode; otherwise the choice would jump back. */
 choose(i){if(isAuto()&&isDarkTheme(i)!==phoneDark())setAuto(false);apply(i,true)},
 setMode(mode){const a=setAuto(mode==='auto');return side(mode==='auto'?phoneDark():mode==='dark')&&a}};
