/** One line at the top of Movement, Sleep and Steps: the band fills this page in, or a button that connects it. */
import * as S from './store.js';import {L,el,btn} from './ui.js';import {possible,allowed,load,healthLink,linked} from './healthlink.js';import {svg} from './kit.js';
/** What the person said at the start: true, false, or null when nobody asked yet. A connected band is an answer too. */
export const hasWatch=()=>{const v=S.cfg('watch',null);return v==='y'||linked()?true:v==='n'?false:null};
/** Numbers that nobody typed: from the band, or from the phone's own sensor when there is no band. */
export const measured=r=>r.s==='hc'&&r.x?.hc===r.v||hasWatch()===false&&(r.s==='sensor'||r.s==='timer');
export const byBand=k=>possible()&&load().on.includes(k)&&(allowed()||[]).includes(k);
export const bandLine=k=>!possible()||hasWatch()===false?null:byBand(k)?el(`<p class="bd-l">${svg('band')}<span>${L('Your band fills this in by itself.','يملأ سوارك هذه الصفحة تلقائياً.')}</span></p>`):btn(L('Let my band fill this in','دع سواري يملأ هذه الصفحة'),'main',()=>healthLink());
/** With a band, typing is only the reserve. */export const typed=k=>byBand(k)?'quiet':possible()&&hasWatch()!==false?'':'main';
