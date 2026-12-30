// No per-scroll polling, DOM bounding rectangle queries or parallax transforms.
// Visibility work is observer-driven; Android uses native momentum throughout.
const selector='.section-top,.tile,.block,.settings,.home-feature,.home-compact-group,.home-text-link,.lesson-feature,.food-library,.versus-panel,.profile-summary,.nutrition-editorial';
const touch=matchMedia('(pointer: coarse)');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let observer;
window.G6Scroll={
 attach(){
  observer?.disconnect();
  const main=document.querySelector('#main');if(!main)return;
  // Local assets are decoded once at start (app/main.js); lazy loading made cards pop in while scrolling.
  for(const img of main.querySelectorAll('img:not(.hero-poster)'))img.decoding='async'
  if(touch.matches||reduced.matches||document.body.classList.contains('reduced')||document.body.classList.contains('lite')||!('IntersectionObserver'in window))return;
  observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('ct-entered');observer.unobserve(entry.target)}}},{rootMargin:'0px 0px 24px 0px',threshold:.06});
  for(const node of main.querySelectorAll(selector))observer.observe(node);
 }
};
