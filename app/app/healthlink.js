/** The link with the health app of the phone: Health Connect, inside the Android app on Android 14 or newer. Tracky reads day totals and, if the person wants it, writes water and timed walks. One switch for each kind.
 * Nothing is counted twice: see fromHealth() in tally.js. What was read is stored with the source "hc". */
import * as S from './store.js';import {fromHealth,outgoing} from './tally.js';import {L,nf,btn} from './ui.js';import {wrap,add,p,note,sheet,later,say,oops,live,shift,toggle,q} from './kit.js';import {haptic} from '../motion/index.js';
const N=()=>window.CoreTrackNative,K={steps:'steps',move:'act',sleep:'sleep',burn:'burn',dist:'dist',water:'drink'},/* its switch in Privacy */OFF={sleep:'sleep',water:'drink'};
/** Kinds the phone allows, or null when this phone has no health link. */
export const allowed=()=>{const v=N()?.health?.();return v==null?null:v.split(',').filter(Boolean)};
export const possible=()=>allowed()!==null;
/* The switches are kept on this phone for each person, because the permission belongs to the phone and not to the account. A guest's end with the guest, like the records.
 * wrote: {entry: number} what this phone itself put into the diary, 0 when it took the entry out again. since and sent: what goes to the health app. */
const slot=()=>'ct-health-'+(S.who()?.id||'guest'),box=key=>key==='ct-health-guest'?sessionStorage:localStorage,NEW=()=>({on:[],wrote:{},since:{},sent:{}}),load=(key=slot())=>{try{return{...NEW(),...JSON.parse(box(key).getItem(key))}}catch{return NEW()}},save=(x,key=slot())=>{try{box(key).setItem(key,JSON.stringify(x))}catch{}};
export {load,save};export const linked=()=>possible()&&load().on.some(k=>allowed().includes(k));
/** An entry from a health app that nobody changed since. The number is kept twice in the entry itself, so this is also known on another phone. */
const untouched=r=>r.x?.hc!=null&&r.x.hc===r.v,ours=()=>S.records({k:Object.values(K)}).filter(untouched);
/** Puts the totals of one kind into the diary. days: {"2026-12-30": 5400}.
 * Two phones of one person have two health apps. An entry of the other phone may only grow, or give way to something typed: otherwise a phone that knows nothing of that day would delete it. */
export function take(kind,days){if(S.cfg('off',[]).includes(OFF[kind]||'move'))return 0;/* switched off in Privacy */const k=K[kind],t=S.date(),old=shift(t,-40),wrote=Object.fromEntries(Object.entries(load().wrote).filter(([id])=>id.slice(-10)>=old));let changed=0;
 for(let d=shift(t,-29);d<=t;d=shift(d,1)){const id=`${k}-hc-${d}`,cur=S.get(id);
  /* The person changed or removed this entry: it is theirs now. */if(cur&&!(cur.del?wrote[id]===0:untouched(cur)))continue;
  const own=S.records({k,d}).filter(r=>r.id!==id&&(kind!=='water'||r.x?.c==='water')),v=fromHealth(kind,Math.round(+days[d]||0),own),x={hc:v,...(kind==='water'?{c:'water'}:{})};
  if(cur&&!cur.del&&wrote[id]!==cur.v&&v<=cur.v&&fromHealth(kind,Infinity,own))continue;
  if(!v){if(cur&&!cur.del){S.drop(id);wrote[id]=0;changed++}continue}
  if(cur&&!cur.del&&cur.v===v)continue;
  if(cur)S.edit(id,{v,s:'hc',t:null,x});else S.rec(k,v,{d,s:'hc',id,t:null,x});wrote[id]=v;changed++}
 save({...load(),wrote});return changed}
/* What the health app does not know yet. */
const next=()=>{const st=load(),al=allowed()||[],off=S.cfg('off',[]),o=outgoing(st.wipe?[]:S.records({k:['drink','act']}),st.sent,st.wipe?[]:st.on.filter(k=>al.includes(k)&&!off.includes(k==='water-out'?'drink':'move')),st.since,Date.now());return{put:o.put,del:o.del.filter(x=>al.includes(x.kind))}},due=()=>{const o=next();return o.put.length+o.del.length>0};
/* The last answer of the phone, so that something typed later is weighed against it at once. */
let seen={who:'',days:{}},soon=0,/* true from a sign-in until the backup has arrived: before that the diary looks empty */early=false;
const again=()=>{clearTimeout(soon);soon=setTimeout(()=>{if(early||!possible())return;if(linked()&&seen.who===slot())for(const k of load().on)if(seen.days[k])take(k,seen.days[k]);if(due())sync(true)},250)};
const waiting={};
const write=o=>new Promise(r=>{window.ctHealthWrote=r;setTimeout(()=>r(false),15000);N().healthWrite(JSON.stringify(o))});
async function push(){const key=slot(),o=next();if(!o.put.length&&!o.del.length)return true;if(!await write(o))return false;const x=load(key),sent={...x.sent};for(const p of o.put)sent[p.id]=[p.kind,p.v];for(const p of o.del)delete sent[p.id];const left=Object.keys(sent).length;save({...x,sent,...(left?{}:{wipe:undefined})},key);return true}
/** One answer of the phone: day totals, or the shape that Health.java describes. */export const read=kind=>new Promise(r=>{waiting[kind]=r;setTimeout(()=>r(null),15000);N().healthRead(kind)});
let busy=null;
/** Brings both sides up to date. Answers false when something did not work. */
export async function sync(force){while(busy)await busy;if(early||!possible()||!linked()&&!due()||!force&&Date.now()-(load().at||0)<6e5)return true;
 const run=async()=>{const who=slot();if(seen.who!==who)seen={who,days:{}};/* first out, then in: the totals must already hold what Tracky wrote */let ok=await push();
  for(const k of load().on){if(!K[k]||!allowed().includes(k))continue;/* its own old entries are still there, and would come in as new ones */if(next().del.some(x=>k===(x.kind==='water-out'?'water':'move')))continue;const d=await read(k);if(slot()!==who||early)return true;/* switched off or deleted meanwhile */if(!load().on.includes(k))continue;if(d){seen.days[k]=d;take(k,d)}else ok=false}if(ok&&slot()===who)save({...load(),at:Date.now()});return ok};
 busy=run();try{return await busy}finally{busy=null}}
export function start(){if(!possible())return;window.ctHealth=(k,d)=>waiting[k]?.(d);const go=()=>{if(document.visibilityState==='visible'&&S.chosen())sync()};addEventListener('visibilitychange',go);
 addEventListener('ct-sync',e=>{if(early&&e.detail==='done'){early=false;go()}});addEventListener('ct-data',e=>{if(e.detail==='wipe')leaving()();else if(e.detail==='account'){early=!!S.who();go()}else if(/day|restore|sync/.test(e.detail))again()});go()}
const ask=kind=>new Promise(r=>{if(allowed().includes(kind))return r(true);window.ctHealthAsked=()=>r(allowed().includes(kind));N().healthAsk(kind)});
const FAIL=()=>oops(L('What Tracky wrote into the health app could not be deleted. Delete it in the settings of the health app.','تعذّر حذف ما كتبه أثر في تطبيق الصحة. احذفه من إعدادات تطبيق الصحة.'));
/** For deleting everything: call it before, and what it answers after. Deleted data must not come back by itself, and nothing of it stays in the health app. */
export const leaving=()=>{const key=slot(),del=possible()?Object.entries(load().sent).map(([id,[kind]])=>({id,kind})):[];return()=>{if(seen.who===key)seen={who:'',days:{}};try{box(key).removeItem(key)}catch{}if(del.length)write({put:[],del}).then(ok=>ok||FAIL())}};
/** For the pages of steps, sleep, movement and water: a way to the switches, until that kind is on. */
export const offer=kind=>possible()&&!(load().on.includes(kind)&&allowed().includes(kind))?btn(L('Take this from the health app','خذ هذا من تطبيق الصحة'),'quiet',()=>healthLink()):null;
/** Forgets the link. Android keeps its permission until the person takes it back there. */
async function unlink(wipe){const st=load();save({...st,on:[],at:0,...(wipe?{wipe:true}:{})});if(!wipe)return;const l=ours();l.forEach(r=>S.drop(r.id));save({...load(),wrote:{...st.wrote,...Object.fromEntries(l.map(r=>[r.id,0]))}});if(due()&&!await sync(true))FAIL()}
const KIND=()=>[['steps',L('Steps','الخطوات'),L('The total of each day','مجموع كل يوم'),'steps'],['dist',L('Distance','المسافة'),L('Kilometres walked and run','الكيلومترات مشياً وجرياً'),'walk'],['move',L('Exercise','التمارين'),L('Minutes of walks, runs and training','دقائق المشي والجري والتدريب'),'walk'],['sleep',L('Sleep','النوم'),L('Hours of each night','ساعات كل ليلة'),'sleep'],['burn',L('Energy used','الطاقة المستهلكة'),L('While moving, only as information','أثناء الحركة، للمعلومة فقط'),'act'],['elev',L('Climb','الصعود'),L('Metres climbed each day','أمتار الصعود كل يوم'),'act'],['speed',L('Speed','السرعة'),L('Only shown, not saved','يُعرض فقط ولا يُحفظ'),'walk'],['heart',L('Heart rate','نبض القلب'),L('Only shown, not saved','يُعرض فقط ولا يُحفظ'),'mood'],['oxygen',L('Blood oxygen','أكسجين الدم'),L('Only shown, not saved','يُعرض فقط ولا يُحفظ'),'breath'],['water',L('Water','الماء'),L('What other apps wrote down','ما سجّلته تطبيقات أخرى'),'water']],OUT=()=>[['water-out',L('Water you log','الماء الذي تسجّله'),L('So your other health apps see it too','لتراه تطبيقاتك الصحية الأخرى أيضاً'),'water'],['walk-out',L('Timed walks','المشي بالمؤقت'),L('From the walk timer of Tracky','من مؤقت المشي في أثر'),'walk']];
export function healthLink(){if(!possible())return sheet('hlink',L('Health app of the phone','تطبيق الصحة في الهاتف'),wrap(p(L('This works in the Tracky app on a phone with Android 14 or newer. A website cannot read the health app. The iPhone app comes later.','يعمل هذا في تطبيق أثر على هاتف بنظام أندرويد 14 أو أحدث. لا يستطيع الموقع قراءة تطبيق الصحة. تطبيق آيفون يأتي لاحقاً.')),btn(L('Write my steps myself','سأكتب خطواتي بنفسي'),'',()=>import('./health.js').then(h=>h.ALL.steps()))));
 const s=live('hlink',L('Health app of the phone','تطبيق الصحة في الهاتف'),box=>{const st=load(),al=allowed();box.replaceChildren();
  add(box,p(L('Tracky can read day totals from Health Connect. A watch or band is included when its own app writes there.','يستطيع أثر قراءة مجاميع اليوم من Health Connect. وتشمل الساعة أو السوار إذا كان تطبيقهما يكتب فيه.')),
   ...[KIND(),OUT()].flatMap((l,i)=>[i?q(L('Tracky may write there','يمكن لأثر أن يكتب فيه')):null,...l.map(([k,t,sub,ic])=>toggle(t,sub,st.on.includes(k)&&al.includes(k),async v=>{if(v&&!await ask(k)){oops(L('Android did not allow it. You can change that in the Android settings.','لم يسمح أندرويد بذلك. يمكنك تغييره من إعدادات أندرويد.'));return s.draw()}const x=load();save({...x,wipe:undefined,on:v?[...new Set([...x.on,k])]:x.on.filter(y=>y!==k),...(v&&!K[k]?{since:{...x.since,[k]:x.since[k]||S.date()}}:{})});if(v&&!await sync(true))oops(L('The health app did not answer. Try again later.','لم يُجب تطبيق الصحة. حاول لاحقاً.'));s.draw()},ic))]),
   linked()&&st.at?note(`${L('Last read','آخر قراءة')}: ${new Date(st.at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}`):null,
   linked()?btn(L('Read again now','اقرأ الآن مجدداً'),'',async()=>{haptic();const ok=await sync(true);ok?say(L('Up to date','محدّث')):oops(L('The health app did not answer. Try again later.','لم يُجب تطبيق الصحة. حاول لاحقاً.'));s.draw()}):null,
   ours().length||st.on.length?btn(L('Disconnect','افصل'),'quiet',()=>{const q=sheet('hoff',L('Disconnect the health app?','هل تريد فصل تطبيق الصحة؟'),wrap(p(L('What was already read can stay in your diary.','يمكن أن يبقى ما قُرئ سابقاً في سجلّك.')),Object.keys(st.sent).length?p(L('If you choose delete, the water and walks that Tracky wrote into the health app are deleted there too.','إذا اخترت الحذف، يُحذف أيضاً ما كتبه أثر من ماء ومشي في تطبيق الصحة.')):'',btn(L('Disconnect and keep it','افصل واحتفظ به'),'main',()=>end(false)),btn(L('Disconnect and delete it','افصل واحذفه'),'warn',()=>end(true)))),end=w=>{unlink(w);q.close();later(()=>s.draw())}}):null,
   btn(L('Open the Android settings for this','افتح إعدادات أندرويد لهذا'),'quiet',()=>N().healthSettings()),
   note(L('What you typed yourself always counts first, and nothing is counted twice. These numbers are never sent to an AI. They leave this phone only with your own backup.','ما كتبته بنفسك يُحسب أولاً دائماً، ولا يُحسب شيء مرتين. لا تُرسل هذه الأرقام إلى الذكاء الاصطناعي أبداً، ولا تغادر هاتفك إلا مع نسختك الاحتياطية.')))});return s}
