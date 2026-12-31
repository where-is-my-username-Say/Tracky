/** ReducedMotionController: one answer for OS setting, in-app switch and Lite visuals. */
const q=matchMedia('(prefers-reduced-motion: reduce)');const subs=new Set();
export const isReduced=()=>q.matches||document.body.classList.contains('reduced')||document.body.classList.contains('lite');
let last=isReduced();const check=()=>{const n=isReduced();if(n!==last){last=n;subs.forEach(f=>f(n))}};
q.addEventListener('change',check);new MutationObserver(check).observe(document.body,{attributes:true,attributeFilter:['class']});
export const onReducedChange=f=>(subs.add(f),()=>subs.delete(f));
