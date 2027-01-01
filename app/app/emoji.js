/** One picture for one thing, the same on every page. Always beside its name, never instead of it, so screen readers skip it. */
import {F} from './foods.js';
/* keys are the icon names the pages already use */
export const EM={meal:'🍽️',plate:'⚖️',clock:'🕰️',water:'💧',cup:'🥤',act:'🏃',walk:'🚶',steps:'👣',sleep:'😴',mood:'🙂',breath:'🌬️',pulse:'❤️',heart:'❤️',med:'💊',read:'📊',bell:'🔔',goal:'🎯',id:'🪪',week:'📅',duo:'👥',band:'⌚',note:'📝',habit:'🌱',time:'⏳',spark:'✨',body:'🤸',cam:'📷',jar:'🫙',flag:'🎯',book:'📚',pass:'🩺',cal:'🗓️',moon:'🌙',lock:'🔒',star:'⭐',plan:'🗓️',grid:'🎨',hill:'⛰️',fast:'⚡',cook:'🍳',balance:'🥗',pen:'✏️'};
/** Drawn inside an svg, so it takes the size and the place of the line icon it replaces. */
export const emo=e=>`<svg class="em" viewBox="0 0 24 24" aria-hidden="true"><text x="12" y="12" dy=".36em" text-anchor="middle">${e}</text></svg>`;
export const KIND={vegetables:'🥦',fruit:'🍎',grains:'🍞',whole_grain:'🌾',white_grain:'🍚',protein:'🫘',pulses_nuts:'🫘',fish:'🐟',meat:'🍗',egg_dairy:'🥚',dairy:'🥛',sweet:'🍬',fried:'🍟'};
export const LESSON={heartL:'❤️',digestL:'🍽️',diabetes:'🩸',brainL:'🧠',lungsL:'🫁',kidneyL:'💧',sleepL:'😴',moveL:'🏃',nutritionEducation:'🍬',habits:'🌱'};
const TYPES=['🍚','🫓','🍲','🍖','🐟','🫘','🥣','🥣','🍝','🥪','🍳','🥗','🍎','🥛','🍮','🍟','🥐','🍪','🥣','🫙','☕','🥤'];
/* the first match wins, so the special ones come first */
const WORDS=[[/pizza/,'🍕'],[/burger/,'🍔'],[/shawarma|wrap|burrito/,'🌯'],[/taco/,'🌮'],[/sushi/,'🍣'],[/dumpling|momo|samosa|sambusa/,'🥟'],[/popcorn/,'🍿'],[/ice cream|kulfi/,'🍨'],[/cake/,'🍰'],[/doughnut|donut/,'🍩'],[/chocolate/,'🍫'],[/shrimp|prawn/,'🦐'],[/biryani|curry/,'🍛'],[/chicken|turkey|duck/,'🍗'],[/^(boiled |fried |poached )?eggs?\b/,'🥚'],[/^bananas?\b/,'🍌'],[/^(orange|mandarin)s?\b(?!.*juice)/,'🍊'],[/^watermelon/,'🍉'],[/^grapes?\b/,'🍇'],[/^mango/,'🥭'],[/\bdates\b/,'🌴'],[/almond|cashew|pistachio|walnut|peanut|nuts\b/,'🥜'],[/cheese/,'🧀'],[/honey/,'🍯'],[/^tea|\btea\b/,'🫖'],[/juice/,'🧃']];
/** The picture of a food in the list; the plate for a dish somebody typed. */
export const dish=i=>{const f=F[i];if(!f)return EM.meal;const n=f[0].toLowerCase();return WORDS.find(w=>w[0].test(n))?.[1]||TYPES[f[2]]||EM.meal};
