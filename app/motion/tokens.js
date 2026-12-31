/** MotionTokens: single source of durations (ms), easing and springs. Mirrors the custom properties in motion.css. */
export const DURATION={press:70,release:180,toggle:240,tab:290,morph:250,card:400,modal:340,theme:550,success:550};
export const EASE={out:'cubic-bezier(.22,.8,.26,1)',inOut:'cubic-bezier(.45,0,.2,1)',back:'cubic-bezier(.3,1.35,.5,1)'};
export const SPRING={stiffness:380,damping:30,mass:.85};
/** Animation intensity changes travel and bounce, never whether feedback happens. */
const LEVEL={calm:{time:.85,travel:.5,damping:38},standard:{time:1,travel:1,damping:30},lively:{time:1.08,travel:1.25,damping:22}};
let level='standard';
export const setIntensity=n=>{level=LEVEL[n]?n:'standard';document.documentElement.dataset.ctMotion=level};
export const intensity=()=>LEVEL[level];
export const ms=k=>(DURATION[k]??k)*LEVEL[level].time;
export const spring=()=>({...SPRING,damping:LEVEL[level].damping});
