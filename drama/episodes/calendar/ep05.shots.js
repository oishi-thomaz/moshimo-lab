// 家族カレンダー 最終話「家族カレンダー」— 映像・効果音・BGM
// 手がかりの回収：ロビーの赤いコートと白い帽子・マフラー（第4話）→ エリカの顔／4月の月の画面に4つ目の色（アオイ＝赤）
import { W, H, clamp, lerp, inv, ease, easeOut, fillRR, rr, circ, line, poly, vgrad, rgba, cam, text, tag } from '../../engine/core.js';
import { mood, figure } from '../../engine/noir.js';
import { bedroom } from '../../engine/classsets.js';
import { kitchen } from '../../engine/boshisets.js';
import { kidFig } from '../../engine/ichisets.js';
import { CL, monthView, eventDetail, innLobby, redBack, livingNight, footbath, footbathFront, springRoad, knitCap, scarf } from '../../engine/calsets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, chikaS, faceS, aoiS, renS, talking, cover as coverBase, endCard } from './common.js';
import { close } from '../../engine/noir.js';
import { SERIES, EPISODE, CAST, LINES } from './ep05.script.js';

const night = { bgA: '#101826', bgB: '#04060a' };
const lobBack = g => innLobby(g, {});
const lobDim = d => g => innLobby(g, { dim: d });
const lob = { bgA: '#6a4c36', bgB: '#3c2a1e' };
const bathBack = g => footbath(g, {});
const out = { bgA: '#b4c6d6', bgB: '#c8d0d6' };
// コートを着ていないアオイ（灰青のセーター）・制服のアオイ・コートを着たエリカ・春のエリカ
P.aoiK = { ...P.aoi, top: '#8c9ab4', top2: '#74829c' };
P.aoiU = { ...P.aoi, top: '#26345a', top2: '#1e2a4a', bottom: '#26345a' };
P.erikaC = { ...P.erika, top: '#c8323a', top2: '#a8262e' };
P.erikaS = { ...P.erika, top: '#e6dcc8', top2: '#d2c6ae' };

const collar = (g, y, r, c) => { for (const sd of [-1, 1]) poly(g, [[540 + sd * r * 0.42, y + r * 1.02], [540 + sd * r * 1.1, y + r * 1.35], [540 + sd * r * 0.2, y + r * 1.8]], c); };
// 赤いコート・白い帽子とマフラーのエリカのアップ
const erikaC = (g, lt, D0, S, ids = [], o = {}) => {
  const tk = ids.length ? talking(lt, S, ids) : 0; (o.back || lobBack)(g);
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.05) });
  close(g, P.erikaC, { y: 740, s: 3.4, eyes: 'normal', brow: -0.3, mouth: 'line', talk: tk * 0.6, lightFrom: 'left', ...o });
  knitCap(g, 540, 740, 66 * 3.4); scarf(g, 540, 740, 66 * 3.4); g.restore();
};
// コートのないアオイ／制服のアオイ（who）
const aoiK = (g, lt, D0, S, ids = [], o = {}) => {
  const tk = ids.length ? talking(lt, S, ids) : 0, who = o.who || 'aoiK'; (o.back || bathBack)(g);
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.05) }); const r = 66 * 3.2;
  close(g, P[who], { y: 740, s: 3.2, eyes: 'normal', brow: -0.4, mouth: 'line', talk: tk * 0.6, lightFrom: 'left', ...o });
  if (who === 'aoiU') { collar(g, 740, r, '#f4f4f0'); poly(g, [[540, 740 + r * 1.5], [470, 740 + r * 1.75], [470, 740 + r * 1.35]], '#c8323a'); poly(g, [[540, 740 + r * 1.5], [610, 740 + r * 1.75], [610, 740 + r * 1.35]], '#c8323a'); circ(g, 540, 740 + r * 1.52, 16, '#a8262e'); }
  if (who === 'aoi') { poly(g, [[540 - r * 0.4, 740 + r * 1.08], [540 + r * 0.4, 740 + r * 1.08], [540 + r * 0.62, 740 + r * 3.2], [540 - r * 0.62, 740 + r * 3.2]], P.aoiK.top); collar(g, 740, r, '#8e1c24'); } // 肩にかけた赤いコート（前はあいたまま）
  if (o.tear) tear(g, 540 + r * 0.4, 740 + r * 0.24, o.tear);
  g.restore();
};
const tear = (g, x, y, k) => { circ(g, x, y + 110 * k, 13, 'rgba(190,225,255,.95)'); line(g, x, y - 8, x, y + 100 * k, 6, 'rgba(190,225,255,.5)'); };

// 4月（1日は木曜・日曜はじまり）
const M = CL.mama, PA = CL.papa, F = CL.fam, A = CL.aoi;
const EV4 = { 6: [{ s: '保育園', c: M }], 7: [{ s: '入学式', c: A }], 9: [{ s: '仕事', c: PA }], 16: [{ s: '三者面談', c: PA }], 17: [{ s: 'ピアノ', c: A }], 24: [{ s: 'どうぶつえん', c: F }] };
const april = (lt, o = {}) => (p, w, h) => monthView(p, w, h, { t: lt + 9, ym: '2027年 4月', first: 4, days: 30, prev: 31, today: 1, extra: [['アオイ', A]], events: EV4, ...o });
const EVD = [{ s: 'お弁当の日', c: M }];
const EV = { 3: [{ s: '上ばき洗う', c: M }], 5: [{ s: '発表会', c: M }], 8: [{ s: '出張', c: PA }], 10: EVD, 11: [{ s: '歯医者', c: M }], 15: [{ s: '上ばき洗う', c: M }], 17: EVD, 24: [{ s: 'クリスマス', c: F }], 30: [{ s: '家族で温泉', c: F }] };
const MAMA = { date: '12月30日（水）', when: '終日', title: 'ママが\nいなくなる日', author: 'パパ', created: '12月17日 午前2:14', c: PA, red: true, memo: ' ' };
const KAERU = { date: '4月4日（日）', when: '終日', title: 'ママが、\n帰ってくる日', author: 'アオイ', created: '3月28日 午前2:14', c: A, memo: ' ' };
const D30 = { x: 540, y: 781 };
const nphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { ...night, ...o });
const month = (lt, o = {}) => (p, w, h) => monthView(p, w, h, { t: lt + 9, events: EV, today: 17, ...o });
const label = (g, lt, s, o = {}) => tag(g, s, 540, 230, { size: 44, bg: '#0b0d12', color: '#fff', alpha: inv(o.t0 ?? 0.3, (o.t0 ?? 0.3) + 0.3, lt), ...o });

// ロビーの全景（チカ・ダイスケ・エリカ。ren＝1でレンもいる）
const lobby3 = (g, lt, D0, { ren = 1, z0 = 1.0, z1 = 1.08, dim = 0, x = 540, y = 880 } = {}) => {
  g.save(); cam(g, { x, y, z: slow(lt, D0, z0, z1) }); innLobby(g, { t: lt, dim });
  figure(g, P.daisuke, { x: 200, y: 1240, s: 1.08, turn: 0.4, lightFrom: 'right' });
  figure(g, P.chika, { x: 430, y: 1250, s: 1.08, turn: 0.4, lightFrom: 'right' });
  if (ren) kidFig(g, P.ren, { x: 560, y: 1255, s: 0.92, cap: false });
  figure(g, P.erikaC, { x: 800, y: 1250, s: 1.08, turn: -0.4, lightFrom: 'left' });
  { const s = 1.08 * 0.95, r = 44 * s, hy = 1250 - 480 * s - r * 1.15, hx = 800 - 2.4 * s; knitCap(g, hx, hy, r); scarf(g, hx, hy, r); }
  g.restore();
};
// 足湯：手をつないで座るレンとアオイ
const bath2 = (g, lt, D0, { z0 = 1.0, z1 = 1.1, x = 540, y = 860, smile = 0 } = {}) => {
  g.save(); cam(g, { x, y, z: slow(lt, D0, z0, z1) }); footbath(g, { t: lt });
  figure(g, P.aoiK, { x: 650, y: 1395, s: 1.3, shadow: false, turn: -0.4, lightFrom: 'left', arms: [24, 30, 6, 0], eyes: 'normal', mouth: 'line' });
  kidFig(g, P.ren, { x: 350, y: 1360, s: 1.12, cap: false, look: 0.6, mouth: 'smile' });
  // つないだ手
  line(g, 424, 1056, 440, 1090, 31, P.ren.top2); circ(g, 456, 1088, 20, '#e8d3c0'); circ(g, 444, 1094, 19, '#e9c7a8');
  footbathFront(g, { t: lt }); g.restore();
};
// 足湯の前に集まった家族（コートをかけたあと）
const bathAll = (g, lt, D0) => {
  g.save(); cam(g, { x: 540, y: 880, z: slow(lt, D0, 1.0, 1.08) }); footbath(g, { t: lt });
  figure(g, P.erika, { x: 770, y: 1380, s: 1.32, shadow: false, turn: -0.5, lightFrom: 'left', arms: [40, 20, 6, 0], eyes: 'narrow', mouth: 'smile' });
  const Q = { ...P.aoi };
  figure(g, Q, { x: 590, y: 1395, s: 1.3, shadow: false, turn: 0.3, lightFrom: 'left', eyes: 'narrow', mouth: 'line' });
  kidFig(g, P.ren, { x: 350, y: 1360, s: 1.12, cap: false, look: 0.6, mouth: 'smile' });
  footbathFront(g, { t: lt }); g.restore();
};
// 春：みんなで迎えに行く
const springAll = (g, lt, D0) => {
  g.save(); cam(g, { x: 540, y: 900, z: slow(lt, D0, 1.0, 1.1) }); springRoad(g, { t: lt });
  figure(g, P.daisuke, { x: 200, y: 1230, s: 1.02, turn: 0.4, lightFrom: 'left', mouth: 'smile' });
  figure(g, P.chika, { x: 365, y: 1235, s: 1.02, turn: 0.4, lightFrom: 'left', mouth: 'smile' });
  kidFig(g, P.ren, { x: 500, y: 1240, s: 0.88, cap: false, look: 0.5, mouth: 'smile' });
  figure(g, P.aoiK, { x: 640, y: 1238, s: 1.04, turn: 0.4, lightFrom: 'left', mouth: 'smile', arms: [14, 0, 26, 0] });
  figure(g, P.erikaS, { x: 830, y: 1235, s: 1.02, turn: -0.5, lightFrom: 'left', mouth: 'smile', arms: [30, 0, 6, 0] });
  g.restore();
};

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 5, title: '家族カレンダー',
    back: g2 => { innLobby(g2, { dim: 0.45 }); },
    face: g2 => {
      fillRR(g2, 140, 1260, 800, 84, 42, 'rgba(0,0,0,.7)'); circ(g2, 190, 1302, 16, CL.app); text(g2, '赤いコートの人は、誰？', 220, 1304, { size: 42, color: '#fff', align: 'left', weight: 800 });
      g2.save(); g2.shadowColor = 'rgba(0,0,0,.6)'; g2.shadowBlur = 30; fillRR(g2, 150, 1380, 780, 270, 28, '#fff'); g2.restore();
      fillRR(g2, 150, 1380, 22, 270, 11, CL.papa);
      text(g2, '12月30日（水）終日', 210, 1440, { size: 34, color: CL.sub, align: 'left', weight: 800 });
      text(g2, 'ママがいなくなる日', 210, 1550, { size: 74, color: CL.red, align: 'left', weight: 900 });
    },
  });
}

const SHOTS = [
  // ── 冒頭：1フレーム目から、赤いコートを着たエリカの顔
  { at: 'cold', off: -0.3, finish: { vignette: 0.5 }, draw(g, lt, D0, S) { erikaC(g, lt, 1, S, [], { eyes: 'normal', brow: -0.5, z0: 1.05, z1: 1.05 }); } },
  { at: 'k1', finish: { vignette: 0.5 }, draw(g, lt, D0, S) { if (lt < D0 * 0.45) { g.save(); cam(g, { x: 540, y: 840, z: slow(lt, D0 * 0.45, 1.25, 1.4) }); innLobby(g, { t: lt, dim: 0.2 }); redBack(g, { x: 540, y: 960, turn: ease(inv(D0 * 0.2, D0 * 0.44, lt)) }); g.restore(); } else erikaC(g, lt, D0, S, [], { eyes: 'normal', brow: -0.5, z0: 1.05, z1: 1.22 }); } },
  { at: 'k2', draw(g, lt, D0, S) { chikaS(g, lt, D0, S, ['k2'], { back: lobDim(0.2), ...lob, eyes: 'wide', brow: -0.7, look: 0.3, mouth: 'open', lightFrom: 'left', z0: 1.05, z1: 1.14 }); } },
  { at: 'k3', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { erikaC(g, lt, D0, S, ['k3'], { back: lobDim(0.3), eyes: 'narrow', brow: -0.5, z0: 1.1, z1: 1.26 }); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. ロビーのエリカ
  { at: 'a1', finish: { vignette: 0.45 }, draw(g, lt, D0, S) { aoiS(g, lt, D0, S, [], { back: g2 => kitchen(g2, { dawn: 0.6 }), eyes: 'normal', brow: 0, look: 0, mouth: 'line', z0: 1.0, z1: 1.08 }); label(g, lt, '森下アオイ（12）', { bg: '#b02a32' }); mood(g, { dark: 0.6 * inv(D0 * 0.7, D0, lt) }); } },
  { at: 'a2', finish: { vignette: 0.45 }, draw(g, lt, D0) { lobby3(g, lt, D0, { z0: 1.0, z1: 1.1 }); label(g, lt, 'アオイの母　森下エリカ', { bg: '#b02a32' }); } },
  { at: 'a3', draw(g, lt, D0, S) { erikaC(g, lt, D0, S, ['a3'], { eyes: 'narrow', brow: -0.7, lookY: 0.5, z0: 1.02, z1: 1.1 }); } },
  { at: 'a4', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'daisuke', ['a4'], { back: lobBack, ...lob, eyes: 'wide', brow: -0.6, look: 0.5, mouth: 'line', lightFrom: 'left', z0: 1.02, z1: 1.1 }); } },
  { at: 'a5', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { erikaC(g, lt, D0, S, ['a5'], { eyes: 'normal', brow: -0.7, lookY: 0.6, look: Math.sin(lt * 3) * 0.3, mouth: 'frown', z0: 1.08, z1: 1.16 }); } },
  { at: 'a6', finish: { vignette: 0.65 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => eventDetail(p, w, h, { e: MAMA, t: lt }), { y: lerp(960, 760, ease(clamp(lt / D0))), z0: 1.0, z1: 1.22 }); } },
  { at: 'a7', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { aoiS(g, lt, D0, S, [], { back: g2 => bedroom(g2, { glowA: 1 }), ...night, eyes: 'normal', brow: -0.3, lookY: 0.5, mouth: 'line', phoneLight: true, z0: 1.03, z1: 1.14 }); } },
  { at: 'a8', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { erikaC(g, lt, D0, S, ['a8'], { back: lobDim(0.35), eyes: 'normal', brow: -0.5, z0: 1.12, z1: 1.32 }); } },
  { at: 'a9', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'erika', [], { back: g2 => bedroom(g2, { glowA: 1 }), ...night, eyes: 'normal', brow: -0.5, lookY: 0.6, mouth: 'line', phoneLight: true, z0: 1.05, z1: 1.24 }); label(g, lt, '午前2:14', { size: 52, color: '#9cc8ff', t0: 0.1 }); mood(g, { dark: 0.4 * inv(D0 * 0.75, D0, lt) }); } },

  // ── 中編の頭：書いていた母親（人の顔から）
  { at: 'b0', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { if (lt < D0 * 0.5) faceS(g, lt, D0, S, 'erika', [], { back: g2 => bedroom(g2, { glowA: 1 }), ...night, eyes: 'normal', brow: -0.5, lookY: 0.6, mouth: 'line', phoneLight: true, z0: 1.08, z1: 1.16 }); else nphone(g, lt, D0, (p, w, h) => eventDetail(p, w, h, { e: MAMA, timeK: inv(D0 * 0.6, D0 * 0.72, lt), t: lt }), { y: 780, z0: 1.05, z1: 1.18 }); } },

  // ── 2. どうして書いたのか
  { at: 'b1', draw(g, lt, D0, S) { chikaS(g, lt, D0, S, ['b1'], { back: lobBack, ...lob, eyes: 'normal', brow: -0.6, look: 0.3, mouth: 'line', lightFrom: 'left', z0: 1.02, z1: 1.1 }); } },
  { at: 'b2', draw(g, lt, D0, S) { erikaC(g, lt, D0, S, ['b2'], { eyes: 'narrow', brow: -0.3, lookY: 0.4, z0: 1.02, z1: 1.12 }); } },
  { at: 'b3', finish: { vignette: 0.55 }, draw(g, lt, D0) { nphone(g, lt, D0, month(lt), { x: 540, y: lerp(820, 640, ease(clamp(lt / D0))), z0: 1.15, z1: 1.34 }); subBand(g, 0.55); } },
  { at: 'b4', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { erikaC(g, lt, D0, S, ['b4'], { eyes: 'normal', brow: -0.7, z0: 1.08, z1: 1.2 }); } },
  { at: 'b5', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { erikaC(g, lt, D0, S, ['b5'], { back: lobDim(0.4), eyes: 'closed', brow: -0.7, z0: 1.2, z1: 1.32 }); } },
  { at: 'b6', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, month(lt, { events: { ...EV, 30: [{ s: '家族で温泉', c: F }, { s: 'ママがいな…', c: PA, t: 9 + D0 * 0.35 }] }, hi: 30, hiK: inv(D0 * 0.5, D0 * 0.65, lt) }), { x: 540, y: lerp(900, D30.y, ease(clamp(lt / D0))), z0: 1.05, z1: 1.5 }); subBand(g, 0.6); } },
  { at: 'b7', draw(g, lt, D0, S) { chikaS(g, lt, D0, S, ['b7'], { back: lobBack, ...lob, eyes: 'wide', brow: -0.6, look: 0.3, mouth: 'line', lightFrom: 'left', z0: 1.05, z1: 1.12 }); } },
  { at: 'b8', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { erikaC(g, lt, D0, S, ['b8'], { eyes: 'narrow', brow: -0.8, lookY: 0.6, mouth: 'frown', z0: 1.08, z1: 1.18 }); } },
  { at: 'b9', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { aoiS(g, lt, D0, S, [], { back: g2 => bedroom(g2, { glowA: 1 }), ...night, eyes: 'narrow', brow: -0.7, lookY: 0.6, mouth: 'frown', phoneLight: true, z0: 1.08, z1: 1.24 }); } },
  { at: 'b10', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: lobDim(0.2), ...lob, eyes: 'normal', brow: -0.4, look: -0.8, lookY: inv(D0 * 0.4, D0 * 0.6, lt), mouth: 'line', lightFrom: 'left', z0: 1.08, z1: 1.16 }); } },
  { at: 'b11', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, ['b11'], { back: lobDim(0.35), ...lob, eyes: 'wide', brow: -0.8, look: -0.6, lookY: 0.6, mouth: 'open', lightFrom: 'left', z0: 1.2, z1: 1.28 }); } },
  { at: 'b12', finish: { vignette: 0.7 }, draw(g, lt, D0) { lobby3(g, lt, D0, { ren: 0, z0: 1.05, z1: 1.35, dim: 0.35, x: 520, y: 960 }); mood(g, { dark: 0.45 * inv(D0 * 0.7, D0, lt) }); } },

  // ── 後編の頭：いなくなった息子（人の顔から）
  { at: 'c0', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { if (lt < D0 * 0.5) chikaS(g, lt, D0, S, [], { back: lobDim(0.3), ...lob, eyes: 'wide', brow: -0.8, look: Math.sin(lt * 5) * 0.8, mouth: 'open', lightFrom: 'left', z0: 1.1, z1: 1.18 }); else { renS(g, lt, D0, S, [], { back: lobBack, ...lob, eyes: 'normal', mouth: 'line', z0: 1.0, z1: 1.1 }); mood(g, { dark: 0.75 * inv(D0 * 0.65, D0, lt) }); } } },

  // ── 3. 足湯
  { at: 'c1', draw(g, lt, D0, S) { renS(g, lt, D0, S, ['c1'], { back: bathBack, ...out, eyes: 'wide', brow: 0.2, look: 0, mouth: 'open', z0: 1.0, z1: 1.08 }); } },
  { at: 'c2', finish: { vignette: 0.4 }, draw(g, lt, D0) { bath2(g, lt, D0, { z0: 1.0, z1: 1.28, y: 950 }); } },
  { at: 'c3', draw(g, lt, D0, S) { renS(g, lt, D0, S, ['c3'], { back: bathBack, ...out, eyes: 'normal', brow: -0.5, look: 0.4, mouth: 'line', z0: 1.04, z1: 1.12 }); } },
  { at: 'c4', finish: { vignette: 0.5 }, draw(g, lt, D0, S) { aoiK(g, lt, D0, S, ['c4'], { eyes: 'narrow', brow: -0.8, lookY: 0.7, z0: 1.04, z1: 1.16 }); } },
  { at: 'c5', draw(g, lt, D0, S) { chikaS(g, lt, D0, S, ['c5'], { back: bathBack, ...out, eyes: 'normal', brow: -0.6, look: 0.2, lookY: 0.3, mouth: 'line', lightFrom: 'left', z0: 1.04, z1: 1.16 }); g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, 1.04, 1.16) }); const k = inv(D0 * 0.35, D0 * 0.95, lt); if (k > 0) tear(g, 636, 780, k); g.restore(); } },
  { at: 'c6', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'daisuke', ['c6'], { back: bathBack, ...out, eyes: 'normal', brow: -0.3, look: 0, mouth: 'line', lightFrom: 'left', z0: 1.03, z1: 1.12 }); } },
  { at: 'c7', finish: { vignette: 0.45 }, draw(g, lt, D0, S) { if (lt < D0 * 0.45) bathAll(g, lt, D0); else aoiK(g, lt, D0, S, [], { eyes: 'wide', brow: -0.5, look: 0.4, who: 'aoi', z0: 1.03, z1: 1.12 }); } },
  { at: 'c8', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { aoiK(g, lt, D0, S, ['c8'], { eyes: 'narrow', brow: -0.9, look: 0.3, mouth: 'frown', who: 'aoi', tear: Math.max(0.01, inv(0.2, D0 * 0.9, lt)), z0: 1.12, z1: 1.28 }); } },
  { at: 'c9', finish: { vignette: 0.45 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'erika', ['c9'], { back: bathBack, ...out, eyes: 'narrow', brow: -0.5, look: -0.2, lookY: 0.3, mouth: 'smile', lightFrom: 'left', z0: 1.05, z1: 1.15 }); } },

  // ── 4. 春
  { at: 'spring', noSubs: true, finish: { vignette: 0.3 }, draw(g, lt, D0) { g.save(); springRoad(g, { t: lt }); g.restore(); mood(g, { dark: 1 - inv(0, 0.35, lt) }); } },
  { at: 'd1', finish: { vignette: 0.3 }, draw(g, lt, D0, S) { if (lt < D0 * 0.62) { aoiK(g, lt, D0, S, [], { who: 'aoiU', back: g2 => springRoad(g2, { t: lt }), eyes: 'normal', brow: 0.2, mouth: 'smile', z0: 1.0, z1: 1.07 }); label(g, lt, '春'); } else faceS(g, lt, D0, S, 'daisuke', [], { back: g2 => springRoad(g2, { t: lt }), eyes: 'narrow', brow: -0.4, look: 0, mouth: 'smile', lightFrom: 'left', z0: 1.0, z1: 1.08 }); } },
  { at: 'd2', finish: { vignette: 0.6 }, draw(g, lt, D0) { g.save(); cam(g, { x: 640, y: 700, z: slow(lt, D0, 1.05, 1.25) }); livingNight(g, { t: lt }); g.restore(); } },
  { at: 'd4', finish: { vignette: 0.55 }, draw(g, lt, D0) { nphone(g, lt, D0, april(lt, { events: { ...EV4, 4: [{ s: 'ママが、帰…', c: A }] }, newDay: 4, hi: 4, hiK: inv(D0 * 0.2, D0 * 0.4, lt) }), { x: lerp(540, 455, ease(clamp(lt / D0))), y: lerp(900, 560, ease(clamp(lt / D0))), z0: 1.0, z1: 1.36 }); subBand(g, 0.6); } },
  { at: 'd5', finish: { vignette: 0.5 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => eventDetail(p, w, h, { e: KAERU, t: lt }), { y: lerp(900, 760, ease(clamp(lt / D0))), z0: 1.0, z1: 1.16 }); } },
  { at: 'd6', finish: { vignette: 0.35 }, draw(g, lt, D0) { const c = D0; nphone(g, lt, c, april(lt, { events: { ...EV4, 4: [{ s: 'ママが、帰…', c: A }, { s: 'みんなで、…', c: M, t: 9 + c * 0.45 }] }, sel: '4月4日（日）', selRows: [{ s: 'ママが、帰ってくる日', sub: '入れた人　アオイ', c: A }, { s: 'みんなで、お迎え', sub: '入れた人　ママ', c: M, t: 9 + c * 0.45 }] }), { x: 540, y: 960, z0: 1.0, z1: 1.06, bgA: '#3a3430', bgB: '#17130f' }); subBand(g, 0.5); } },
  { at: 'd7', finish: { vignette: 0.3 }, draw(g, lt, D0) { springAll(g, lt, D0); } },
  { at: 'end', noSubs: true, draw(g, lt) {
    endCard(g, lt, { SERIES, EPISODE });
    const a = easeOut(inv(1.6, 2.0, lt)); if (a <= 0) return;
    g.save(); g.globalAlpha = a; fillRR(g, 190, 1390, 700, 150, 24, 'rgba(255,255,255,.06)'); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.25)'; rr(g, 190, 1390, 700, 150, 24); g.stroke(); g.restore();
    text(g, '次の作品', 540, 1432, { size: 30, color: '#8a8f9c', alpha: a, weight: 700 });
    text(g, '家計簿', 540, 1498, { size: 58, color: '#f4f6f8', alpha: a, weight: 900, spacing: 4 });
  } },
];

const SFX = [
  { at: 'cold', type: 'hit', vol: 0.55 },
  { at: 'k1:end', off: -0.6, type: 'stab', vol: 0.6 },
  { at: 'k3', type: 'riser', vol: 0.4 },
  { at: 'k3:end', off: -0.4, type: 'subdrop', vol: 0.65 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a2', type: 'clock', vol: 0.3 },
  { at: 'a6', type: 'riser', vol: 0.4 },
  { at: 'a6:end', off: -0.6, type: 'hit', vol: 0.55 },
  { at: 'a8:end', off: -0.6, type: 'hit', vol: 0.7 },
  { at: 'a9', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'a9:end', off: -0.5, type: 'subdrop', vol: 0.7 },
  { at: 'b0', type: 'hit', vol: 0.5 },
  { at: 'b3', type: 'tap3', vol: 0.35 },
  { at: 'b6', type: 'ping', vol: 0.35 },
  { at: 'b9', type: 'subdrop', vol: 0.45 },
  { at: 'b10', type: 'clock', vol: 0.35 },
  { at: 'b11', type: 'stab', vol: 0.6 },
  { at: 'b12', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'b12:end', off: -0.6, type: 'subdrop', vol: 0.75 },
  { at: 'c0', type: 'hit', vol: 0.55 },
  { at: 'c0', type: 'heartbeat', dur: 2, vol: 0.4 },
  { at: 'c2', type: 'chime', vol: 0.35 },
  { at: 'c7', type: 'rustle', vol: 0.45 },
  { at: 'd2', type: 'clock', vol: 0.4 },
  { at: 'd4', type: 'notif', vol: 0.55 },
  { at: 'd5', off: 0.3, type: 'chime', vol: 0.4 },
  { at: 'd6', off: 0.9, type: 'tap3', vol: 0.35 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'uneasy' },
  { at: 'a6', mood: 'suspense' },
  { at: 'a9:end', mood: 'silence' },
  { at: 'b0', mood: 'tension' },
  { at: 'b2', mood: 'calm' },
  { at: 'b7', mood: 'uneasy' },
  { at: 'b10', mood: 'thriller' },
  { at: 'b12:end', mood: 'silence' },
  { at: 'c0', mood: 'thriller' },
  { at: 'c2', mood: 'calm' },
  { at: 'd2', mood: 'uneasy' },
  { at: 'd5', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
