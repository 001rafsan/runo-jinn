// RUNO Jinn (জ্বিনের ধাঁধা): a mind-reading jinn has secretly picked one villager. Pure rules: no screen, no network.
// Each player holds three question cards. On your turn: ask the jinn one of them (only you hear the yes or no), swap your
// whole hand for new cards, or name the villager. A right guess wins (the round is played out, so others who also get it
// that round share the win); a wrong guess puts you out. If everyone else is out, the last player wins.
export function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const QS = [
  { k: 'woman', text: 'মহিলা?', short: 'মহিলা' }, { k: 'old', text: 'বয়স্ক?', short: 'বয়স্ক' }, { k: 'glasses', text: 'চশমা পরা?', short: 'চশমা' },
  { k: 'hat', text: 'টুপি পরা?', short: 'টুপি' }, { k: 'mustache', text: 'গোঁফ আছে?', short: 'গোঁফ' }, { k: 'smile', text: 'হাসিমুখ?', short: 'হাসি' },
  { k: 'shirt', v: 0, text: 'লাল জামা?', short: 'লাল' }, { k: 'shirt', v: 1, text: 'নীল জামা?', short: 'নীল' }, { k: 'shirt', v: 2, text: 'সবুজ জামা?', short: 'সবুজ' }, { k: 'shirt', v: 3, text: 'হলুদ জামা?', short: 'হলুদ' },
];
const MEN = ['রহিম', 'করিম', 'জামাল', 'বিমল', 'হারু', 'নিতাই', 'সেলিম', 'গোপাল', 'মনির', 'পলাশ', 'রতন', 'বাবুল', 'শফিক', 'অমল'];
const WOMEN = ['রুবি', 'শাপলা', 'মিনু', 'পারুল', 'জোছনা', 'লতা', 'রেহানা', 'কাকলি', 'বেলি', 'সুমি', 'টুনি', 'মালতী', 'হেনা', 'দোলা'];
// the 24 villagers, the same in every game (so the pictures never change): every one has a different set of answers
export const PEOPLE = (() => { const r = seeded(2024), out = [], seen = new Set(); let m = 0, w = 0;
  while (out.length < 24) { const woman = out.length % 2 === 1, p = { woman, old: r() < .4, glasses: r() < .4, hat: r() < .4, mustache: !woman && r() < .6, smile: r() < .5, shirt: Math.floor(r() * 4), skin: Math.floor(r() * 3) };
    const key = QS.map(q => ans(p, q)).join(''); if (seen.has(key)) continue; seen.add(key); p.name = woman ? WOMEN[w++] : MEN[m++]; out.push(p); }
  return out; })();
export function ans(p, q) { return q.k === 'shirt' ? p.shirt === q.v : !!p[q.k]; }
export const RULES = { classic: { C: 24, hand: 3 }, quick: { C: 16, hand: 3 } };

export class Game {
  constructor({ n = 2, rnd = Math.random, rules = 'classic' } = {}) {
    n = Math.max(2, Math.min(4, n | 0)); const R = RULES[rules] || RULES.classic;
    Object.assign(this, { n, rnd, rules, C: R.C, handSize: R.hand, round: 1, over: false, winner: -1, winners: [], gained: 0, prize: 0, phase: 'ask', last: null });
    this.secret = Math.floor(rnd() * this.C);
    this.deck = []; for (let c = 0; c < 3; c++) for (let q = 0; q < QS.length; q++) this.deck.push(q); this.shuffle(this.deck); this.discard = [];
    this.hands = [...Array(n)].map(() => []); for (let p = 0; p < n; p++) for (let k = 0; k < this.handSize; k++) this.hands[p].push(this.draw());
    this.notes = [...Array(n)].map(() => []); this.out = Array(n).fill(false); this.solved = Array(n).fill(false); this.wrong = Array(n).fill(-1);
    this.turn = Math.floor(rnd() * n); this.first = this.turn;
  }
  shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  draw() { if (!this.deck.length) { this.deck = this.shuffle(this.discard); this.discard = []; } return this.deck.pop(); }
  // villagers still possible for player p, from their own answers only
  cands(p) { const out = []; for (let c = 0; c < this.C; c++) if (this.notes[p].every(n => n.yes == null || ans(PEOPLE[c], QS[n.q]) === n.yes) && this.wrong[p] !== c) out.push(c); return out; }
  live(p) { return !this.out[p] && !this.solved[p]; }
  moves() {
    if (this.over) return []; const p = this.turn, out = [], seen = new Set();
    this.hands[p].forEach((q, k) => { if (!seen.has(q)) { seen.add(q); out.push({ t: 'ask', k }); } });
    out.push({ t: 'swap' }); for (const c of this.cands(p)) out.push({ t: 'guess', c }); return out;
  }
  act(p, a) {
    if (this.over || p !== this.turn || !a || !this.live(p)) return false; let res;
    if (a.t === 'ask') { const q = this.hands[p][a.k]; if (q == null) return false; const yes = ans(PEOPLE[this.secret], QS[q]);
      this.notes[p].push({ q, yes }); this.discard.push(q); this.hands[p].splice(a.k, 1); const drew = this.draw(); this.hands[p].push(drew); res = { t: 'ask', q, yes, k: a.k, drew }; }
    else if (a.t === 'swap') { this.discard.push(...this.hands[p]); this.hands[p] = []; for (let k = 0; k < this.handSize; k++) this.hands[p].push(this.draw()); res = { t: 'swap' }; }
    else if (a.t === 'guess') { const c = a.c | 0; if (c < 0 || c >= this.C) return false; res = { t: 'guess', c };
      if (c === this.secret) { this.solved[p] = true; res.right = true; } else { this.out[p] = true; this.wrong[p] = c; res.right = false; } }
    else return false;
    this.last = { p, ...res }; this.pass(res); return res;
  }
  pass(res) {
    const alive = () => [...Array(this.n).keys()].filter(q => this.live(q));
    if (!this.solved.some(Boolean) && alive().length === 1 && this.n > 1) { this.finish(alive(), 'last'); res.end = true; return; }
    let q = this.turn;
    for (let i = 0; i < this.n; i++) { q = (q + 1) % this.n; if (q === this.first) { this.round++; if (this.solved.some(Boolean)) { this.finish([...Array(this.n).keys()].filter(x => this.solved[x]), 'solved'); res.end = true; return; } }
      if (this.live(q)) { this.turn = q; return; } }
    // nobody left to play: those who solved it win
    this.finish([...Array(this.n).keys()].filter(x => this.solved[x]), 'solved'); res.end = true;
  }
  finish(w, why) { this.phase = 'over'; this.over = true; this.why = why; this.winners = w; this.winner = w[0] ?? 0; this.turn = this.winner; this.gained = why === 'solved' ? 50 + Math.max(0, 12 - this.round) * 3 : 20; this.prize = this.gained; }
  snapshot() { const { rnd, ...s } = this; return JSON.parse(JSON.stringify(s)); }
  static fromSnapshot(s, rnd = Math.random) { const g = Object.create(Game.prototype); Object.assign(g, JSON.parse(JSON.stringify(s)), { rnd }); return g; }
}
// what a player may see: the secret only at the end, their own cards and answers, others' questions without the answers
export function viewFor(g, me) {
  const s = g.snapshot(); if (!g.over) s.secret = -1; s.deck = s.deck.map(() => -1);
  s.hands = g.hands.map((h, q) => q === me || g.over ? h : h.map(() => -1));
  s.notes = g.notes.map((list, q) => q === me || g.over ? list : list.map(n => ({ q: n.q, yes: null }))); return s;
}
export const publicResult = (g, x, me, p) => x && x.t === 'ask' && me !== p ? { t: 'ask', q: x.q, k: x.k } : x;
export const adopt = s => Game.fromSnapshot(s);
export function legal(g, p) { return g.over || p !== g.turn ? [] : g.moves(); }
// bots: name the villager when only one is left (or gamble on two when a rival looks close), else ask the card that splits best
export function think(g, rnd = Math.random) {
  if (g.over) return null; const p = g.turn, cs = g.cands(p);
  if (cs.length === 1) return { t: 'guess', c: cs[0] };
  const rival = Math.max(0, ...g.notes.map((l, q) => q === p || !g.live(q) ? 0 : l.length));
  if (cs.length === 2 && rival >= Math.max(5, g.notes[p].length + 2) && rnd() < .4) return { t: 'guess', c: cs[Math.floor(rnd() * 2)] };
  let best = null, s = -1; g.hands[p].forEach((q, k) => { const y = cs.filter(c => ans(PEOPLE[c], QS[q])).length, v = Math.min(y, cs.length - y) + rnd() * .1; if (v > s) { s = v; best = { t: 'ask', k }; } });
  if (s < 1) return { t: 'swap' };
  return best;
}
export function applyMove(g, p, a) { if (!a || !['ask', 'swap', 'guess'].includes(a.t)) return false; return g.act(p, a); }
export function sanitize(m) { const t = String(m?.t || ''); if (t === 'ask') return { t, k: Math.max(0, Math.min(5, m.k | 0)) }; if (t === 'swap') return { t }; if (t === 'guess') return { t, c: Math.max(0, Math.min(23, m.c | 0)) }; return null; }
export function waitFor(g, a, res) { if (a.t === 'deal') return 1500; return a.t === 'guess' ? 2200 : 1300; }
export const GAME = { id: 'jinn', min: 2, max: 4, modes: [2, 3, 4], mode: 2 };
export const VARIANTS = ['classic', 'quick'];
export const create = ({ n, rnd, rules }) => new Game({ n, rnd, rules });
