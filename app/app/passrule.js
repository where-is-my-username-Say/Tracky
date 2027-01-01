/** The sums of Tracky Pass. No page imports here, so the tests can run it.
 * State: {u: open until (ms), c: codes used, log: {day: band quests done}, sp: weeks bought with points}. Without a code nothing is open, also not for people who once got five days as earlier users. */
const DAY=864e5;export const QUESTS=[['steps',3000],['steps',6000],['dist',3000],['act',20],['sleep',7]],/** For people without a watch: the phone counts the steps, the rest is the diary. */NOWATCH=[['steps',3000],['steps',6000],['water',6],['meals',3],['mood',1]],WEEK=100;
/** How many of the five are done. now: {steps, dist, act, sleep} as the band reported them, without anything typed. */
export const done=(now,list=QUESTS)=>list.map(([k,n])=>(now[k]||0)>=n);
/** This person has used a code at least once. */
export const joined=x=>!!x?.c?.length;
export const active=(x,t)=>joined(x)&&x.u>t;
export const left=(x,t)=>Math.max(0,Math.ceil(((x?.u||0)-t)/DAY));
/** One point for each quest and five more for all of them: ten a day at most. */
export const points=x=>Object.values(x?.log||{}).reduce((a,n)=>a+n+(n>=QUESTS.length?5:0),0)-(x?.sp||0)*WEEK;
const longer=(x,t,days)=>Math.max(x?.u||0,t)+days*DAY;
/** A day only grows. Finishing it adds two days, once. */
export function count(x,day,n,t){const was=x?.log?.[day]||0;if(n<=was)return x;return{...x,log:{...x?.log,[day]:n},...(n>=QUESTS.length?{u:longer(x,t,2)}:{})}}
export const buyWeek=(x,t)=>points(x)<WEEK?x:{...x,sp:(x.sp||0)+1,u:longer(x,t,7)};
/** at: when the server first saw this code with this person. The same code never counts twice. */
export const redeem=(x,code,days,at,t)=>(x?.c||[]).includes(code)?x:{...x,c:[...(x?.c||[]),code],u:t-at<6e5?longer(x,t,days):Math.max(x?.u||0,at+days*DAY)};
/** What the server knows about an account, [{days, at, id}], as a pass. It comes back on a new phone, also without the Drive backup. */
export const fromServer=l=>{const a=[...(l||[])].filter(r=>r.days>0&&r.at>0).sort((p,q)=>p.at-q.at);return a.length?{u:a.reduce((u,r)=>Math.max(u,r.at)+r.days*DAY,0),c:a.map(r=>'@'+r.id)}:null};
/** The pass of the diary and the one from the server together: the longer time, all codes, and the points of the diary. */
export const both=(x,y)=>!y?x:{...x,u:Math.max(x?.u||0,y.u),c:[...new Set([...(x?.c||[]),...y.c])]};
/** A code as people type it. */
export const tidy=s=>{const c=String(s).toUpperCase().replace(/[^A-Z0-9]/g,'');return c.length===8?c.slice(0,4)+'-'+c.slice(4):''};

/** The same while typing: capitals, and the dash after four. */
export const typing=s=>{const c=String(s).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);return c.length>4?c.slice(0,4)+'-'+c.slice(4):c};
