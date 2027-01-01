/** The phone has animations switched off, often without the person knowing it (battery saver). Asks once; the switch stays in Settings, Accessibility. */
import {L,btn} from './ui.js';import {wrap,p,sheet} from './kit.js';
export const phoneOff=()=>!!window.ctAnim?.phoneOff,animOn=()=>!!window.ctAnim?.on,setAnim=v=>window.ctAnim.set(v);
export function askMotion(){if(!phoneOff()||window.ctAnim.asked())return;const s=sheet('anim',L('Turn on animations?','هل تشغّل الحركة؟'),wrap(p(L('Your phone has animations switched off. Tracky can still move.','الحركة متوقفة في هاتفك، لكن أثر يستطيع التحرك.')),btn(L('Turn them on','شغّلها'),'main',()=>setAnim(true)),btn(L('Keep them off','أبقها متوقفة'),'',()=>{try{localStorage.setItem('ct-anim','0')}catch{}s.close()})))}
