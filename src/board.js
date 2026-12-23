// The Jinn table: the villagers' portraits standing in rows (each one falls flat once your own answers rule it out),
// and the jinn rising out of a golden lamp behind them, with a speech bubble for every question and answer.
import { THREE, PI, V, INK, ink, lights, slab, clock, boardRoot, sign, inkText, rr, canvas } from './kit3d.js';
import { toTexture } from './cards.js';
import { L } from './scene.js';
import { PEOPLE, QS } from './engine.js';

export const COL = ['#e5233a', '#1f78e0', '#1a9c48', '#f2b705'];
export const SHIRT = ['#e5233a', '#1f78e0', '#1a9c48', '#f2b705'];
const SKIN = ['#f3cfa6', '#d9a37a', '#a8714a'], BG = ['#fde2c4', '#d8ecff', '#e2f6d5', '#fff1b8', '#f3dcff', '#ffd9dc'];
const FONT = '"Anek Bangla","Hind Siliguri",sans-serif';
// one villager's portrait, drawn from their answers
export function portrait(g, w, h, p, i) {
  g.fillStyle = BG[i % BG.length]; g.fillRect(0, 0, w, h);
  const cx = w / 2, hy = h * .4, r = w * .2, hair = p.old ? '#d9d9d9' : p.woman ? '#4a2a16' : '#1d1d1d';
  if (p.woman) { g.fillStyle = hair; g.beginPath(); g.ellipse(cx, hy + r * .5, r * 1.25, r * 1.55, 0, 0, PI * 2); g.fill(); }
  g.fillStyle = SHIRT[p.shirt]; g.beginPath(); g.moveTo(cx - w * .4, h * .86); g.quadraticCurveTo(cx - w * .36, h * .62, cx, h * .62); g.quadraticCurveTo(cx + w * .36, h * .62, cx + w * .4, h * .86); g.closePath(); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  g.fillStyle = SKIN[p.skin]; g.fillRect(cx - r * .32, hy + r * .7, r * .64, r * .6); g.beginPath(); g.arc(cx, hy, r, 0, PI * 2); g.fill(); g.stroke();
  if (!p.hat) { g.fillStyle = hair; g.beginPath(); g.arc(cx, hy - r * .1, r * 1.02, PI * 1.08, PI * 1.92); g.closePath(); g.fill(); if (p.woman) { g.beginPath(); g.arc(cx, hy - r * 1.15, r * .38, 0, PI * 2); g.fill(); g.stroke(); } }
  else { g.fillStyle = '#6b3fa0'; g.beginPath(); g.arc(cx, hy - r * .35, r * .95, PI, 0); g.closePath(); g.fill(); g.stroke(); g.fillRect(cx - r * 1.3, hy - r * .42, r * 2.6, r * .22); g.strokeRect(cx - r * 1.3, hy - r * .42, r * 2.6, r * .22); }
  if (p.old) { g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; for (const dy of [-.05, .08]) { g.beginPath(); g.moveTo(cx - r * .35, hy - r * .3 + dy * r); g.lineTo(cx + r * .35, hy - r * .3 + dy * r); g.stroke(); } }
  g.fillStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * r * .38, hy + r * .05, r * .09, 0, PI * 2); g.fill(); }
  if (p.glasses) { g.strokeStyle = INK; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * r * .38, hy + r * .05, r * .26, 0, PI * 2); g.stroke(); } g.beginPath(); g.moveTo(cx - r * .12, hy + r * .05); g.lineTo(cx + r * .12, hy + r * .05); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, hy + r * .15); g.lineTo(cx - r * .08, hy + r * .38); g.lineTo(cx + r * .04, hy + r * .4); g.stroke();
  if (p.mustache) { g.fillStyle = p.old ? '#cfcfcf' : '#1d1d1d'; g.beginPath(); g.ellipse(cx - r * .2, hy + r * .52, r * .24, r * .09, -.25, 0, PI * 2); g.ellipse(cx + r * .2, hy + r * .52, r * .24, r * .09, .25, 0, PI * 2); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); if (p.smile) g.arc(cx, hy + r * .45, r * .32, PI * .15, PI * .85); else { g.moveTo(cx - r * .22, hy + r * .7); g.lineTo(cx + r * .22, hy + r * .7); } g.stroke();
  g.fillStyle = '#fff'; g.fillRect(0, h * .84, w, h * .16); g.fillStyle = INK; g.font = `700 ${Math.round(h * .1)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.name, cx, h * .92);
  g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(4, 4, w - 8, h - 8);
}
export function createBoard({ scene, camera }) {
  lights(scene);
  const root = boardRoot(scene, .3), C = clock();
  const paint = (g, w, h) => { g.fillStyle = '#3b2266'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,230,140,${.05 + (i % 5) * .03})`; g.beginPath(); g.arc((i * 151) % w, (i * 83) % h, 2 + i % 4, 0, PI * 2); g.fill(); } inkText(g, 'JINN', w * .08, h * .08, 44, '#ffe14a'); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, w - 10, h - 10); };
  slab(root, 5.6, 3.6, paint, { edge: '#20123a' });
  const grid = new THREE.Group(); root.add(grid);
  const TW = .52, TH = .64, UP = -1.1, DOWN = PI / 2 - .04; let tiles = [], cols = 6, built = -1;
  function build(G) {
    grid.clear(); tiles = []; built = G.C; cols = G.C > 16 ? 6 : 4; const rows = Math.ceil(G.C / cols);
    for (let c = 0; c < G.C; c++) {
      const [k, g] = canvas(192, 240); portrait(g, 192, 240, PEOPLE[c], c); const tex = toTexture(k);
      const t = new THREE.Group(), face = new THREE.Mesh(new THREE.PlaneGeometry(TW, TH), new THREE.MeshBasicMaterial({ map: tex })), back = new THREE.Mesh(new THREE.BoxGeometry(TW * 1.06, TH * 1.06, .03), new THREE.MeshLambertMaterial({ color: '#2a1850' }));
      face.position.set(0, TH / 2, .017); back.position.set(0, TH / 2, 0); t.add(back, face);
      const x = (c % cols - (cols - 1) / 2) * (TW + .12), z = (Math.floor(c / cols) - (rows - 1) / 2) * .66 + .3; t.position.set(x, .14, z); t.rotation.x = UP; t.userData = { c, down: false };
      grid.add(t); tiles.push(t);
    }
  }
  // the jinn: a golden lamp, a curl of smoke and a blue figure with a turban (our own look)
  const jinn = new THREE.Group(); root.add(jinn); jinn.position.set(0, .14, -1.45);
  { const gold = new THREE.MeshLambertMaterial({ color: '#f2b705' }), lamp = new THREE.Mesh(new THREE.SphereGeometry(.2, 18, 12), gold); lamp.scale.set(1.5, .6, 1); lamp.position.y = .12; const lo = new THREE.Mesh(lamp.geometry, ink); lo.scale.setScalar(1.08); lamp.add(lo); jinn.add(lamp);
    const spout = new THREE.Mesh(new THREE.ConeGeometry(.05, .3, 10).rotateZ(-PI / 2.4), gold); spout.position.set(.38, .18, 0); jinn.add(spout);
    const blue = new THREE.MeshLambertMaterial({ color: '#3fa7ff' }), body = new THREE.Group(); body.position.set(-.05, .3, 0); jinn.add(body); jinn.userData.body = body;
    for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.08 + k * .035, 12, 10), blue); s.position.set(Math.sin(k * 1.4) * .06, k * .14, 0); body.add(s); }
    const torso = new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 12), blue); torso.scale.set(1, 1.1, .8); torso.position.y = .7; const to = new THREE.Mesh(torso.geometry, ink); to.scale.setScalar(1.06); torso.add(to); body.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(.16, 16, 12), blue); head.position.y = 1.02; const ho = new THREE.Mesh(head.geometry, ink); ho.scale.setScalar(1.08); head.add(ho); body.add(head);
    const turban = new THREE.Mesh(new THREE.TorusGeometry(.13, .06, 8, 18).rotateX(PI / 2), new THREE.MeshLambertMaterial({ color: '#fff' })); turban.position.y = 1.13; body.add(turban);
    const top = new THREE.Mesh(new THREE.SphereGeometry(.12, 12, 10), new THREE.MeshLambertMaterial({ color: '#fff' })); top.position.y = 1.18; body.add(top);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.04), new THREE.MeshLambertMaterial({ color: '#e5233a' })); gem.position.set(0, 1.16, .17); body.add(gem);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 8), new THREE.MeshBasicMaterial({ color: '#fff' })); e.position.set(s * .06, 1.05, .14); const pu = new THREE.Mesh(new THREE.SphereGeometry(.017, 6, 6), new THREE.MeshBasicMaterial({ color: '#111' })); pu.position.z = .025; e.add(pu); body.add(e);
      const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.05, .28, 4, 8), blue); arm.position.set(s * .26, .72, .06); arm.rotation.z = s * -.9; arm.rotation.x = -.5; body.add(arm); }
    const beard = new THREE.Mesh(new THREE.ConeGeometry(.06, .16, 8).rotateX(PI), new THREE.MeshLambertMaterial({ color: '#1d1d3a' })); beard.position.set(0, .88, .12); body.add(beard); }
  const bubble = sign(() => {}, { w: 1.5, h: .42, px: 420 }); root.add(bubble); bubble.position.set(1.05, 1.2, -1.3); bubble.visible = false;
  function say(text, color = '#fff', sub = '') { bubble.visible = !!text; if (!text) return; bubble.userData.redraw((g, w, h) => { g.fillStyle = color; rr(g, 6, 6, w - 12, h - 30, 26); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(w * .14, h - 26); g.lineTo(w * .08, h - 4); g.lineTo(w * .24, h - 26); g.fill(); g.font = `700 ${sub ? 52 : 62}px ${FONT}`; g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, sub ? h * .3 : h * .42); if (sub) { g.font = `600 36px ${FONT}`; g.fillText(sub, w / 2, h * .62); } }); }
  let state = null, me = 0;
  function place(G, animate) {
    if (built !== G.C) build(G);
    const alive = new Set(G.over ? [G.secret] : G.cands(me)); const flips = [];
    tiles.forEach(t => { const down = !alive.has(t.userData.c); if (down !== t.userData.down) { t.userData.down = down; flips.push(t); } });
    if (!animate) flips.forEach(t => { t.rotation.x = t.userData.down ? DOWN : UP; });
    return flips;
  }
  return {
    root,
    async sync(G, viewer, { instant = false, res } = {}) {
      me = viewer; const p = state?.turn ?? G.turn;
      if (!instant && res && state) {
        if (res.t === 'ask') { const q = QS[res.q]; say(q.text, '#fff');
          await C.tween(.5, e => { jinn.userData.body.position.y = .3 + Math.sin(e * PI) * .12; });
          if (p === me) say(res.yes ? 'হ্যাঁ!' : 'না!', res.yes ? '#9dff8a' : '#ff9a8a', q.text); else say('চুপিচুপি…', '#e6dcff', q.text);
        } else if (res.t === 'guess') { say(PEOPLE[res.c].name + '?', '#fff'); await C.wait(.5); say(res.right ? 'ঠিক ধরেছ!' : 'ভুল!', res.right ? '#9dff8a' : '#ff9a8a', PEOPLE[res.c].name); }
        else if (res.t === 'swap') say('নতুন প্রশ্ন নাও', '#fff');
        state = G; const flips = place(G, true);
        if (flips.length) { const from = flips.map(t => t.rotation.x); await C.tween(.5, e => flips.forEach((t, j) => { t.rotation.x = from[j] + ((t.userData.down ? DOWN : UP) - from[j]) * e; })); }
      }
      state = G; place(G, false);
      if (G.over) { const w = PEOPLE[G.secret]; say(`জ্বিনের মনে ছিল: ${w.name}`, '#ffe14a'); }
    },
    hilite(G, viewer) { me = viewer; state = G; place(G, false); },
    pointer(type) { return type === 'move' ? '' : false; },
    screen(i) { const o = tiles[i] || jinn; const w = o.getWorldPosition(V(0, 0, 0)).project(camera); return [(w.x + 1) / 2 * innerWidth, (1 - w.y) / 2 * innerHeight]; },
    update(dt, T) {
      root.scale.setScalar(L.tall ? .92 : 1); root.position.z = L.tall ? -.3 : .3;
      C.update(dt); jinn.userData.body.rotation.y = Math.sin(T * 1.3) * .25; jinn.userData.body.position.x = -.05 + Math.sin(T * 2) * .02;
      const inv = root.quaternion.clone().invert(); bubble.quaternion.copy(inv).multiply(camera.quaternion);
    },
    clear() {},
  };
}
