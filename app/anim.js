/* Many phones switch animations off by themselves, in battery saver or from a developer setting. Tracky follows the phone until the person decides otherwise here (ct-anim = 1). Then the rules for 'reduced motion' stop applying, in the style sheets and in the scripts. Loaded after the style sheets and before every other script. */
(function(){var q='(prefers-reduced-motion: reduce)',real=matchMedia(q).matches,on=false;try{on=localStorage.getItem('ct-anim')==='1'}catch(e){}
 window.ctAnim={phoneOff:real,on:on,set:function(v){try{localStorage.setItem('ct-anim',v?'1':'0')}catch(e){}location.reload()},asked:function(){try{return localStorage.getItem('ct-anim')!==null}catch(e){return true}}};if(!real||!on)return;
 var mm=window.matchMedia.bind(window);window.matchMedia=function(s){return /prefers-reduced-motion/.test(s)?mm(/no-preference/.test(s)?'all':'not all'):mm(s)};
 var walk=function(l){for(var i=0;i<l.length;i++){var r=l[i];if(r.media&&/prefers-reduced-motion/.test(r.media.mediaText)){var t=r.media.mediaText;r.media.mediaText=/no-preference/.test(t)?(t.replace(/\s*and\s*\(prefers-reduced-motion:\s*no-preference\)|\(prefers-reduced-motion:\s*no-preference\)\s*(and\s*)?/g,'').trim()||'all'):'not all'}if(r.cssRules)walk(r.cssRules)}};
 for(var i=0;i<document.styleSheets.length;i++)try{walk(document.styleSheets[i].cssRules)}catch(e){}
})();
