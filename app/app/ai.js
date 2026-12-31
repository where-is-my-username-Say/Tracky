/** The two things an AI may do in Tracky: name the food in a photo and look at a recipe. Both go through the Tracky server, only when the person taps, and only after a separate yes.
 * The key of the AI is on the server. Calories never come from the AI: the app takes them from its own food data. */
import * as S from './store.js';import * as A from './account.js';import * as T from './cloud.js';import {L,lang,btn} from './ui.js';import {wrap,p,note,sheet} from './kit.js';import {haptic} from '../motion/index.js';
let info=null;/* {company, consent} */
/** Asks the server once which AI it has. null: no server, no Tracky account, or no AI. */
export const load=async()=>{if(!T.on()||!A.tracky())return null;if(!info)try{info=(await T.call('GET','/v1/ways',null,false)).ai||null}catch{}return info};
export const agreed=()=>!!info&&S.cfg('ai')===info.consent;
/** Why there is no AI here, for the pages that offer it. */
export const missing=()=>T.on()&&!A.tracky()?L('This needs a Tracky account, because the AI works on our server.','يحتاج هذا إلى حساب أثر لأن الذكاء الاصطناعي يعمل على خادمنا.'):'';
/** Shows what is sent and to whom. Answers true only after the person taps yes. */
export const permit=()=>new Promise((yes,fail)=>{let ok=false;const c=info.company,go=btn(L('Yes, I agree','نعم، أوافق'),'main',async()=>{go.disabled=true;try{await T.call('POST','/v1/account/consents',{what:'ai',version:info.consent});S.setCfg('ai',info.consent);ok=true;haptic('confirm');s.close()}catch(e){ok=null;info=null;s.close();fail(e)}}),
 s=sheet('aiyes',L('May an AI see this?','هل يُسمح للذكاء الاصطناعي برؤية هذا؟'),wrap(p(L(`The photo or the recipe goes through the Tracky server to ${c}, an AI company.`,`تمر الصورة أو الوصفة عبر خادم أثر إلى شركة الذكاء الاصطناعي ${c}.`)),`<ul class="tk-ul ai-ul"><li>${L('Only when you tap the button for it','فقط عندما تضغط على الزر الخاص بذلك')}</li><li>${L('For a dish we do not know, only its name is sent, and the AI looks for it on a few recipe websites','للطبق الذي لا نعرفه يُرسل اسمه فقط، ويبحث عنه الذكاء الاصطناعي في مواقع وصفات قليلة')}</li><li>${L('Never your name, your e-mail or your other records','لا يُرسل اسمك ولا بريدك ولا سجلاتك الأخرى أبداً')}</li><li>${L(`Our server does not keep the photo. ${c} may keep it for a while to look for misuse`,`لا يحتفظ خادمنا بالصورة. قد تحتفظ بها ${c} لفترة للكشف عن إساءة الاستخدام`)}</li><li>${L('Please keep people out of the picture','يُرجى ألا يظهر أشخاص في الصورة')}</li></ul>`,go,btn(L('No, thank you','لا، شكراً'),'',()=>s.close()),note(L('Tracky works without it. You can change your answer in Privacy.','يعمل أثر بدونه، ويمكنك تغيير إجابتك في الخصوصية.'))));
 addEventListener('ct-sheet-closed',function f(e){if(e.detail!=='tl-aiyes')return;removeEventListener('ct-sheet-closed',f);if(ok!==null)yes(ok)})});
/** One question to the AI. null when the person says no. */
export async function ask(path,body){if(!await load())throw T.err('no-ai','',true);if(!agreed()&&!await permit())return null;try{return await T.call('POST',path,{...body,language:lang()},undefined,45000)}catch(e){if(e.code==='consent'){S.setCfg('ai','');info=null}throw e}}
/** The answer on the server counts. Another phone may have changed it. */
export const check=async()=>{if(!await load())return null;const a=await T.call('GET','/v1/account'),v=a.consents.some(c=>c.what==='ai'&&c.version===info.consent)?info.consent:'';if(S.cfg('ai','')!==v)S.setCfg('ai',v);return info};
export const stop=async()=>{await T.call('DELETE','/v1/account/consents/ai');S.setCfg('ai','')};
export const base64=b=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(f.result.slice(f.result.indexOf(',')+1));f.onerror=()=>j(new Error('picture'));f.readAsDataURL(b)});
