// What RUNO Jinn shows: your question cards, your notebook of yes/no answers, who is still possible, and guess buttons
import { QS, PEOPLE } from './engine.js';
import { COL } from './board.js';
const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]), CN = ['লাল', 'নীল', 'সবুজ', 'হলুদ'];
export const QC = ['p', 'o', 'p', 'o', 'p', 'o', 'r', 'b', 'g', 'y'];
const card = (q, key) => q < 0 ? { id: key, c: 'x', v: 'back' } : { id: key, c: QC[q], v: q };
export default {
  tapRolls: false,
  badge: (G, p) => G.out[p] ? '×' : G.solved[p] ? '✓' : bn(G.notes[p].length),
  made: (G, p) => G.solved[p],
  color: (G, p) => COL[p],
  status(G, p, me, on) { if (G.out[p]) return 'ভুল অনুমান, বাদ'; if (G.solved[p]) return 'ধরে ফেলেছে!'; if (on && !G.over) return 'ভাবছে'; return `${bn(G.notes[p].length)}টা প্রশ্ন`; },
  score(G, name, me) {
    const cs = G.cands(me);
    let h = `<b>রাউন্ড ${bn(G.round)}</b> · তুমি (${CN[me]}): ${bn(G.notes[me].length)}টা প্রশ্ন · সন্দেহে ${bn(cs.length)} জন`;
    if (G.out[me] && !G.over) h += '<br>ভুল অনুমান: তুমি বাদ, বাকিদের দেখো';
    else if (G.solved[me] && !G.over) h += '<br>তুমি ঠিক ধরেছ! রাউন্ড শেষ হলেই ফল';
    else if (!G.over && G.turn === me) h += cs.length <= 4 ? '<br>সন্দেহ ছোট হয়ে এসেছে: অনুমান করবে, না আরেকটা প্রশ্ন?' : '<br>নিচের একটা প্রশ্ন-কার্ড ছুঁয়ে জ্বিনকে জিজ্ঞেস করো';
    return h;
  },
  info(G, me) {
    if (G.over) return `<h4>জ্বিনের মনে ছিল</h4><b>${PEOPLE[G.secret].name}</b>`;
    const rows = G.notes[me].map(n => `${QS[n.q].text} <b>${n.yes ? 'হ্যাঁ' : 'না'}</b>`), cs = G.cands(me);
    return `<h4>নোটবই</h4>${rows.length ? rows.join('<br>') : 'এখনো কিছু জিজ্ঞেস করোনি'}${cs.length <= 6 ? '<br><small>সন্দেহে: ' + cs.map(c => PEOPLE[c].name).join(', ') + '</small>' : ''}`;
  },
  cards(G, me) { return { hands: G.hands.map((h, q) => h.map((x, k) => card(q === me ? x : -1, `h${q}-${k}-${q === me ? x : 'x'}`))) }; },
  cardAct(G, me, i) { return !G.over && G.turn === me && G.live(me) && G.hands[me][i] != null ? { t: 'ask', k: i } : null; },
  buttons(G, me) {
    if (G.over || G.turn !== me || !G.live(me)) return [];
    const cs = G.cands(me), b = [];
    if (cs.length <= 4) for (const c of cs) b.push({ html: `অনুমান<small>${PEOPLE[c].name}</small>`, a: { t: 'guess', c }, cls: 'red' });
    b.push({ label: 'কার্ড বদলাও', a: { t: 'swap' }, cls: 'alt' });
    return b;
  },
  botWait: () => 800,
  why: () => 'এখন তোমার পালা নয়',
  async show(ctx, p, a, res) {
    const { sfx, me } = ctx; if (!res) return;
    if (res.t === 'ask') { sfx.card(); if (p === me) ctx.say(p, `${QS[res.q].text} ${res.yes ? 'হ্যাঁ!' : 'না!'}`, res.yes ? 'joy' : ''); else ctx.toast(`${ctx.name(p)} জ্বিনকে জিজ্ঞেস করল: ${QS[res.q].text}`); }
    else if (res.t === 'swap') { sfx.shuffle(); ctx.say(p, 'নতুন প্রশ্ন চাই', ''); }
    else if (res.t === 'guess') { if (res.right) { sfx.special(); ctx.burst('ঠিক!', COL[p]); ctx.say(p, `${PEOPLE[res.c].name}!`, 'joy'); } else { sfx.lose(); ctx.say(p, `${PEOPLE[res.c].name}? ভুল!`, 'cry'); ctx.act(p, 'cry', 1.5); } }
    await ctx.sleep(150);
  },
  end(G) { const rows = [...Array(G.n).keys()].sort((a, b) => (G.winners.includes(b) - G.winners.includes(a)) || (G.out[a] - G.out[b])).map(p => [p, G.winners.includes(p) ? 'জয়ী' : G.out[p] ? 'ভুল অনুমান' : 'ধরতে পারেনি', `${bn(G.notes[p].length)}টা প্রশ্ন`]); return { rows, goal: `জ্বিনের মনের মানুষ: ${PEOPLE[G.secret].name}` }; },
};
