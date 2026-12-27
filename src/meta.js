// What the menu, the rules page and the question cards of RUNO Jinn say and look like
import { QS } from './engine.js';
const PI = Math.PI;
// the middle of a question card, drawn around (0, 0); extrude() calls it twice: ink shadow, then white
const icon = q => (g, shadow) => {
  const s = 90, k = QS[q].k; g.save(); g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round';
  const head = (y = 0, r = s * .5) => { g.beginPath(); g.arc(0, y, r, 0, PI * 2); g.fill(); g.stroke(); };
  if (k === 'woman') { g.beginPath(); g.ellipse(0, s * .15, s * .7, s * .85, 0, 0, PI * 2); g.fill(); g.stroke(); head(-s * .05, s * .5); g.beginPath(); g.arc(0, -s * .78, s * .26, 0, PI * 2); g.fill(); g.stroke(); }
  else if (k === 'old') { head(-s * .25, s * .5); g.beginPath(); g.moveTo(s * .55, -s * .1); g.lineTo(s * .55, s * 1); g.moveTo(s * .55, -s * .1); g.quadraticCurveTo(s * .55, -s * .4, s * .85, -s * .35); g.stroke(); if (!shadow) { g.lineWidth = 6; g.beginPath(); g.moveTo(-s * .25, -s * .45); g.lineTo(s * .15, -s * .45); g.moveTo(-s * .25, -s * .3); g.lineTo(s * .15, -s * .3); g.stroke(); } }
  else if (k === 'glasses') { for (const x of [-1, 1]) { g.beginPath(); g.arc(x * s * .5, 0, s * .38, 0, PI * 2); g.fill(); g.stroke(); } g.beginPath(); g.moveTo(-s * .12, 0); g.lineTo(s * .12, 0); g.stroke(); }
  else if (k === 'hat') { g.beginPath(); g.arc(0, s * .1, s * .65, PI, 0); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-s * 1, s * .05, s * 2, s * .3, s * .12); g.fill(); g.stroke(); }
  else if (k === 'mustache') { g.beginPath(); g.moveTo(0, -s * .1); g.bezierCurveTo(-s * .3, -s * .45, -s * .9, -s * .2, -s * 1, s * .1); g.bezierCurveTo(-s * .6, s * .05, -s * .3, s * .25, 0, s * .1); g.bezierCurveTo(s * .3, s * .25, s * .6, s * .05, s * 1, s * .1); g.bezierCurveTo(s * .9, -s * .2, s * .3, -s * .45, 0, -s * .1); g.fill(); g.stroke(); }
  else if (k === 'smile') { head(0, s * .85); if (!shadow) { g.fillStyle = '#17161a'; for (const x of [-1, 1]) { g.beginPath(); g.arc(x * s * .3, -s * .2, s * .1, 0, PI * 2); g.fill(); } g.beginPath(); g.arc(0, s * .05, s * .45, PI * .15, PI * .85); g.stroke(); } }
  else { g.beginPath(); g.moveTo(-s * .35, -s * .8); g.lineTo(-s * 1, -s * .45); g.lineTo(-s * .75, 0); g.lineTo(-s * .5, -s * .12); g.lineTo(-s * .5, s * .85); g.lineTo(s * .5, s * .85); g.lineTo(s * .5, -s * .12); g.lineTo(s * .75, 0); g.lineTo(s * 1, -s * .45); g.lineTo(s * .35, -s * .8); g.quadraticCurveTo(0, -s * .5, -s * .35, -s * .8); g.fill(); g.stroke(); }
  g.restore();
};
export default {
  // the menu's mood (vibe.js) and the game's own place (public/home)
  vibe: { name: 'jinn', motif: 'magic', start: 'প্রদীপ ঘষো', line: 'তিনটা ধাঁধা, একটা প্রদীপ, এক জ্বিন', vars: { hot: '#c07bff', ink: '#19002e', r: '26px', skew: '0deg', track: '.01em' }, keys: [['Enter', 'শুরু'], ['← →', 'কতজন'], ['Esc', 'মেনু']] },
  home: { bg: '#07070a', ember: '#d7a6ff', glow: [0.7, 0.3, 1], core: [1, 0.85, 0.6] },
  key: 'jinn', tag: 'JINN', top: 'ASK · THINK · GUESS', piece: 'প্রশ্ন',
  showcase: [['p', 0], ['o', 1], ['p', 2], ['o', 3], ['p', 4], ['o', 5], ['r', 6], ['b', 7], ['g', 8], ['x', 'back']],
  toss: [['p', 0], ['o', 3], ['r', 6], ['b', 7], ['p', 2], ['o', 5], ['g', 8], ['y', 9]],
  face(g, c, v, K) { const q = +v; K.card(c, icon(q), '?', QS[q]?.short || ''); },
  modes: { 2: 'দুজনের ধাঁধা', 3: 'তিনজনের ধাঁধা', 4: 'চারজনের ধাঁধা' },
  look: {
    classic: {
      2: { title: 'RIDDLE', chip: 'দুজনের জ্বিন-ধাঁধা', light: ['#7c3aed', '#1559c9'], extra: ['২৪ জন', 'চব্বিশজন গ্রামবাসী।'] },
      3: { title: 'LAMP', chip: 'তিনজনের জ্বিন-ধাঁধা', light: ['#d9a400', '#7c3aed'], extra: ['চুপিচুপি', 'উত্তর শুধু তুমিই শোনো।'] },
      4: { title: 'JINN', chip: 'চারজনের জ্বিন-ধাঁধা', light: ['#1a8f3c', '#7c3aed'], extra: ['অনুমান', 'ভুল করলে বাদ।'] },
    },
    quick: {
      2: { title: 'WISH', chip: 'দ্রুত · ১৬ জন', light: ['#0f86b8', '#7c3aed'], extra: ['১৬ জন', 'কম মানুষ, দ্রুত খেলা।'] },
      3: { title: 'SMOKE', chip: 'দ্রুত · তিনজন', light: ['#d11f2a', '#7c3aed'], extra: ['প্রশ্ন', 'তিনটা প্রশ্ন-কার্ড হাতে।'] },
      4: { title: 'MAGIC', chip: 'দ্রুত · চারজন', light: ['#7c3aed', '#d97706'], extra: ['দৌড়', 'কে আগে ধরবে?'] },
    },
  },
  variants: {
    classic: { name: 'ক্লাসিক', cards: '২৪ জন গ্রামবাসী, হাতে ৩টা প্রশ্ন।', last: ['জয়', 'জ্বিনের মনের মানুষ ধরো।'], word: 'RIDDLE' },
    quick: { name: 'দ্রুত', cards: '১৬ জন গ্রামবাসী, হাতে ৩টা প্রশ্ন।', last: ['জয়', 'জ্বিনের মনের মানুষ ধরো।'], word: 'WISH' },
  },
  rules: `<li>প্রদীপের জ্বিন গ্রামের একজন মানুষকে মনে মনে বেছে রেখেছে। টেবিলে সবার ছবি দাঁড়িয়ে আছে।</li>
<li>সবার হাতে তিনটা প্রশ্ন-কার্ড: মহিলা? বয়স্ক? চশমা? টুপি? গোঁফ? হাসিমুখ? কোন রঙের জামা?</li>
<li>পালায় একটা কাজ: একটা কার্ড দিয়ে <b>জ্বিনকে জিজ্ঞেস করো</b> (হ্যাঁ বা না শুধু তুমিই শোনো, অন্যরা শুধু প্রশ্নটা দেখে), <b>কার্ড বদলাও</b>, বা <b>অনুমান</b> করো।</li>
<li>তোমার উত্তরে যারা বাদ পড়ে, তাদের ছবি তোমার টেবিলে শুয়ে পড়ে।</li>
<li>ঠিক অনুমান করলে জয় (সেই রাউন্ডে আর কেউ ঠিক ধরলে জয় ভাগ হয়)। ভুল অনুমান করলে তুমি বাদ।</li>
<li class="rm">ক্লাসিক: ২৪ জন গ্রামবাসী।</li><li class="rc">দ্রুত: ১৬ জন গ্রামবাসী।</li>
<li>২, ৩ বা ৪ জন। বাকি সবাই বাদ পড়লে শেষজন জেতে।</li>`,
};
