// 見守りカメラ 第2話「ゲスト」— 映像（2Dイラスト）・効果音・BGM
import { W, H, inv, clamp, lerp, fillRR, circ, ell, line, glow, vgrad } from '../../engine/core.js';
import { runEpisode } from '../../engine/player.js';
import { heads, irLook, notice, logCard, voiceMemo, badge, MM, cover as coverBase, endCard } from './common.js';
import { pan, BK, A, AP, T, Hn, Sk, R, feed, livFeed, gkFeed, sofa, kidRoom, camShelf, livingM, diningM, breakRoom, corridorM, bedroomM, blanket, parkM, genkanYoru, figure, backView, sleepHead, P } from './kit2d.js';
import { SERIES, EPISODE, CAST, LINES } from './ep02.script.js';

export function cover(g, lt = 9) {
  coverBase(g, lt, { no: 2, title: 'ゲスト', back: g2 => camShelf(g2, { t: 3 }), face: g2 => logCard(g2, 9, { title: 'カメラを見られる人', rows: [['ゲスト', 'さくら　招待を消しました', MM.red]], hi: 0, y: 1290, h: 300 }) });
}
const amp = (S, lt, ids) => ids.some(id => lt >= S.L(id) && lt <= S.Le(id)) ? 0.6 + 0.4 * Math.abs(Math.sin(lt * 11)) : 0;
const on = (S, lt, id) => lt >= S.L(id) - 0.05 && lt < S.Le(id) + 0.25;

// 棚の写真立ての中：迎えた日のひなた（おくるみの赤ちゃん）
const babyPhoto = g => {
  fillRR(g, 878, 568, 44, 60, 2, '#efe2cc'); ell(g, 900, 612, 17, 15, '#f3b9b4'); ell(g, 900, 594, 13.5, 13, '#f7d3b8');
  ell(g, 900, 583.5, 6, 2.6, '#5a3a28'); circ(g, 892.5, 598, 2.6, 'rgba(240,140,130,.5)'); circ(g, 907.5, 598, 2.6, 'rgba(240,140,130,.5)');
  for (const x of [894.5, 905.5]) { g.beginPath(); g.arc(x, 593.5, 2.3, 0.15 * Math.PI, 0.85 * Math.PI); g.lineWidth = 0.8; g.strokeStyle = '#4a3028'; g.stroke(); }
  g.beginPath(); g.arc(900, 599.5, 2, 0.15 * Math.PI, 0.85 * Math.PI); g.lineWidth = 0.7; g.strokeStyle = '#a85048'; g.stroke();
};
// 赤ちゃんの手が、大人の指を握る（寄り）
const babyHand = (g, t) => {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#f1e2d2'], [1, '#c9a893']]); glow(g, 800, 380, 760, 'rgba(255,240,214,1)', 0.18);
  ell(g, 200, 1500, 900, 520, '#eeb9b4', -0.12); ell(g, 140, 1570, 860, 500, '#e4a8a4', -0.12);
  const q = 1 + Math.sin(t * 2.2) * 0.012; // 握る力
  line(g, 1300, 640, 470, 800, 104, '#e2b795'); line(g, 520, 778, 474, 787, 58, '#f2d2bc'); // 大人の人さし指と爪
  line(g, 120, 1230, 470, 930, 190, '#f7d3b8'); line(g, 90, 1260, 300, 1078, 226, '#fbf4ea'); // 腕と袖
  ell(g, 555, 875, 150 * q, 122 * q, '#f7d3b8', -0.5);
  for (let i = 0; i < 4; i++) { const x = 520 + i * 66, y = 742 - i * 13; line(g, x + 22, y + 118, x, y, 62 * q, '#e8b99c'); line(g, x + 18, y + 116, x - 3, y + 2, 54 * q, '#f9dac2'); }
  line(g, 470, 900, 560, 872, 62, '#e8b99c'); line(g, 468, 897, 556, 870, 54, '#f9dac2'); // 親指
};

const SHOTS = [
  { at: 'cold', off: -0.3, finish: { vignette: 0.55 }, draw(g, lt, D, S) { (A('liv', { eyes: 'normal', z0: 1.0, z1: 1.08 }))(g, lt, D, S); } },
  { at: 'k2', finish: { vignette: 0.6 }, draw(g, lt, D, S) { (A('liv', { eyes: 'narrow', z0: 1.04, z1: 1.1 }))(g, lt, D, S); voiceMemo(g, lt + 0.3, { y: 380, time: '1:52', amp: amp(S, lt, ['k2']) });  } },
  { at: 'k3', finish: { vignette: 0.6 }, draw(g, lt, D, S) { (A('liv', { z0: 1.1, z1: 1.18 }, ['k3']))(g, lt, D, S); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.5, grainA: 0.1 }, draw(g, lt) { cover(g, lt); } },
  { at: 'a1', finish: { vignette: 0.35 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [540, 960, 1.0], [540, 960, 1.06], g2 => diningM(g2, { t: lt, draw: g3 => { figure(g3, P.akari, { x: 300, y: 1500, s: 1.05, arms: [20, 30, 20, 30], turn: 0, t: lt }); figure(g3, P.takumi, { x: 800, y: 1450, s: 1.0, arms: [10, 10, 30, 40], turn: -0.4, t: lt }) } })))(g, lt, D, S); } },
  { at: 'a2', finish: { vignette: 0.4 }, draw(g, lt, D, S) { (T('din', {}, ['a2']))(g, lt, D, S); } },
  { at: 'a3', finish: { vignette: 0.4 }, draw(g, lt, D, S) { (A('din', { look: -0.5, glow: 0 }, ['a3']))(g, lt, D, S); } },
  { at: 'a4', finish: { vignette: 0.4 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [540, 960, 1.0], [540, 960, 1.06], g2 => diningM(g2, { t: lt, draw: g3 => { figure(g3, P.takumi, { x: 700, y: 1450, s: 1.1, arms: [40, 70, 40, 70], turn: -0.2, t: lt, phone: true }); figure(g3, P.akari, { x: 280, y: 1500, s: 1.05, arms: [20, 30, 20, 30], turn: 0, t: lt }) } })))(g, lt, D, S); } },
  { at: 'a5', finish: { vignette: 0.4 }, draw(g, lt, D, S) { (T('din', { eyes: 'normal' }, ['a5']))(g, lt, D, S); } },
  { at: 'a6', finish: { vignette: 0.45 }, draw(g, lt, D, S) { (A('din', { eyes: 'normal', glow: 0.6 }))(g, lt, D, S); } },
  { at: 'a7', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('din', { eyes: 'narrow', glow: 0.6 }))(g, lt, D, S); voiceMemo(g, lt + 0.3, { y: 380, time: '1:52', amp: amp(S, lt, ['a7', 'a8']) });  } },
  { at: 'a9', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('din', { eyes: 'wide', glow: 0.6 }))(g, lt, D, S); const t = lt - S.L('a10'); if (t > -0.05) logCard(g, t + 0.05, { title: 'ゲスト　さくら', rows: [['1:53', '自分で、招待を消しました', MM.red], ['1:52', '声のメッセージ']], hi: 0, hiK: inv(0.6, 1.0, t), h: 440 });  } },
  { at: 'a11', finish: { vignette: 0.6 }, draw(g, lt, D, S) { (A('din', { eyes: 'wide', brow: 0.6, z0: 1.15, z1: 1.3, glow: 0.6 }))(g, lt, D, S); } },
  { at: 'b0', finish: { vignette: 0.45 }, draw(g, lt, D, S) { (A('din', { eyes: 'narrow', glow: 0 }))(g, lt, D, S); } },
  { at: 'b1', finish: { vignette: 0.45 }, draw(g, lt, D, S) { (A('din', { glow: 0 }, ['b1']))(g, lt, D, S); } },
  { at: 'b2', finish: { vignette: 0.45 }, draw(g, lt, D, S) { (T('din', { eyes: 'normal' }, ['b2']))(g, lt, D, S); } },
  { at: 'b3', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('din', { eyes: 'wide', brow: 0.5, glow: 0 }, ['b3b']))(g, lt, D, S); } },
  { at: 'b4', finish: { vignette: 0.55, grainA: 0.12 }, draw(g, lt, D, S) { pan(g, lt, D, [905, 612, 4.6], [902, 606, 5.6], g2 => livingM(g2, { day: 1, draw: babyPhoto })); } },
  { at: 'b4b', finish: { vignette: 0.5, grainA: 0.12 }, draw(g, lt, D) { pan(g, lt, D, [540, 960, 1.0], [540, 900, 1.12], g2 => babyHand(g2, lt)); } },
  { at: 'b5', finish: { vignette: 0.6 }, draw(g, lt, D, S) { (A('din', { eyes: 'narrow', brow: 0.6, z0: 1.15, z1: 1.3, glow: 0 }))(g, lt, D, S); } },
  { at: 'b6', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [240, 860, 2.1], [230, 860, 2.4], g2 => kidRoom(g2, { t: lt, bed: 'sleep', cam: 0, day: 0.5, drawBed: g3 => sleepHead(g3, 190, 850, 1) })))(g, lt, D, S); } },
  { at: 'b7', finish: { vignette: 0.45 }, draw(g, lt, D, S) { (T('din', { eyes: 'normal' }, ['b7']))(g, lt, D, S); } },
  { at: 'b8', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (T('din', { eyes: 'closed', brow: 0.5 }, ['b8', 'b8b']))(g, lt, D, S); } },
  { at: 'b9', finish: { vignette: 0.55 }, draw(g, lt, D, S) { (T('din', { eyes: 'narrow', brow: 0.6 }, ['b9']))(g, lt, D, S); } },
  { at: 'b9b', finish: { vignette: 0.55 }, draw(g, lt, D, S) { (A('din', { eyes: 'wide', brow: 0.6, glow: 0, z0: 1.05, z1: 1.12 }, ['b9b']))(g, lt, D, S); } },
  { at: 'c0', finish: { vignette: 0.45 }, draw(g, lt, D, S) { (A('din', { eyes: 'narrow', brow: 0.5, glow: 0 }))(g, lt, D, S); } },
  { at: 'c1', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('din', { eyes: 'closed', brow: 0.6, glow: 0 }))(g, lt, D, S); } },
  { at: 'c2', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [240, 860, 2.1], [230, 860, 2.4], g2 => kidRoom(g2, { t: lt, bed: 'sleep', cam: 0, day: 0.5, drawBed: g3 => sleepHead(g3, 190, 850, 1) })))(g, lt, D, S); } },
  { at: 'c3', finish: { vignette: 0.45 }, draw(g, lt, D, S) { (A('din', { eyes: 'normal', glow: 0 }, ['c3']))(g, lt, D, S); } },
  { at: 'c4', finish: { vignette: 0.45 }, draw(g, lt, D, S) { (T('din', { eyes: 'normal', mouth: 'smile' }, ['c4']))(g, lt, D, S); } },
  { at: 'c5', finish: { vignette: 0.45 }, draw(g, lt, D, S) { (A('din', { eyes: 'narrow', glow: 0.6 }))(g, lt, D, S); } },
  { at: 'c6', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('din', { eyes: 'normal', glow: 0.6 }, ['c7']))(g, lt, D, S);
    if (lt >= S.L('c6') - 0.05 && lt < S.L('c8') - 0.05) logCard(g, lt - S.L('c6') + 0.05, { title: 'カメラを見られる人', rows: [['家族', 'アカリ（あなた）'], ['家族', 'タクミ'], ['ゲスト', 'さくら', MM.red]], hi: 2, hiK: inv(1.0, 1.4, lt - S.L('c6')), h: 560 });
    if (on(S, lt, 'c8') || lt >= S.L('c8')) logCard(g, lt - S.L('c8') + 0.05, { title: 'ゲスト　さくら', rows: [['最後', 'きょう 7:12', MM.red], ['カメラ', 'リビング']], hi: 0, hiK: inv(0.6, 1.0, lt - S.L('c8')), h: 440 });
   } },
  { at: 'c9', finish: { vignette: 0.6 }, draw(g, lt, D, S) { (A('din', { eyes: 'wide', brow: 0.6, glow: 0.6, z0: 1.1, z1: 1.25 }))(g, lt, D, S); } },
  { at: 'c9b', finish: { vignette: 0.55 }, draw(g, lt, D, S) { (T('din', { eyes: 'wide', brow: 0.5, glow: 0.6 }, ['c9b']))(g, lt, D, S); } },
  { at: 'c10', noFinish: true, draw(g, lt, D, S) { (livFeed({ akari: false, off: 3 }))(g, lt, D, S);  badge(g, lt - 0.8, undefined, 440);  } },
  { at: 'c11', finish: { vignette: 0.65 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [1000, 610, 2.6], [1000, 610, 3.4], g2 => livingM(g2, { lamp: 0.1, t: lt, draw: babyPhoto })))(g, lt, D, S); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'hit', vol: 0.6 }, { at: 'k2', type: 'heartbeat', dur: 3, vol: 0.45 }, { at: 'k3', type: 'stab', vol: 0.55 }, { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a1', type: 'steps', vol: 0.4 }, { at: 'a4', type: 'tap3', vol: 0.3 }, { at: 'a7', type: 'riser', vol: 0.35 }, { at: 'a7:end', off: -0.5, type: 'stab', vol: 0.6 },
  { at: 'a10', type: 'ping', vol: 0.5 }, { at: 'a11:end', off: -0.6, type: 'impact', vol: 0.7 },
  { at: 'b0', type: 'hit', vol: 0.5 }, { at: 'b3', type: 'heartbeat', dur: 3, vol: 0.45 }, { at: 'b5', type: 'subdrop', vol: 0.65 }, { at: 'b7:end', off: -0.5, type: 'stab', vol: 0.6 }, { at: 'b9:end', off: -0.4, type: 'impact', vol: 0.8 },
  { at: 'c0', type: 'hit', vol: 0.5 }, { at: 'c5', type: 'tap3', vol: 0.3 }, { at: 'c6', type: 'ping', vol: 0.5 }, { at: 'c7', type: 'stab', vol: 0.6 }, { at: 'c8:end', off: -0.6, type: 'subdrop', vol: 0.7 },
  { at: 'c10', type: 'riser', vol: 0.45 }, { at: 'c11:end', type: 'impact', vol: 0.85 }, { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' }, { at: 'title', mood: 'silence' }, { at: 'a1', mood: 'uneasy' }, { at: 'a7', mood: 'suspense' }, { at: 'a11:end', mood: 'silence' },
  { at: 'b0', mood: 'uneasy' }, { at: 'b4', mood: 'suspense' }, { at: 'b9:end', mood: 'silence' },
  { at: 'c0', mood: 'uneasy' }, { at: 'c6', mood: 'suspense' }, { at: 'c10', mood: 'thriller' }, { at: 'end', mood: 'ending' },
];
runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
