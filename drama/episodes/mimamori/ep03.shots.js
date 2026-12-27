// 見守りカメラ 第3話「もう1人」— 映像（2Dイラスト）・効果音・BGM
import { W, H, inv, clamp, lerp } from '../../engine/core.js';
import { runEpisode } from '../../engine/player.js';
import { heads, irLook, notice, logCard, voiceMemo, badge, MM, cover as coverBase, endCard } from './common.js';
import { pan, BK, A, AP, T, Hn, Sk, R, feed, livFeed, gkFeed, sofa, kidRoom, camShelf, livingM, diningM, breakRoom, corridorM, bedroomM, blanket, parkM, genkanYoru, figure, backView, sleepHead, P } from './kit2d.js';
import { SERIES, EPISODE, CAST, LINES } from './ep03.script.js';

export function cover(g, lt = 9) {
  coverBase(g, lt, { no: 3, title: 'もう1人', back: g2 => corridorM(g2, { night: 0.15, plate: '102', pot: 0, cam: 0, wall: '#d8cdb8', doorC: '#5a6a78', door: 0.8, draw: g3 => figure(g3, P.sakura, { x: 510, y: 1400, s: 1.0, t: 0 }) }), face: g2 => { logCard(g2, 9, { title: 'ゲスト　さくら', rows: [['見たカメラ', 'リビング　玄関', MM.red]], hi: 0, y: 1290, h: 300 }); } });
}
const amp = (S, lt, ids) => ids.some(id => lt >= S.L(id) && lt <= S.Le(id)) ? 0.6 + 0.4 * Math.abs(Math.sin(lt * 11)) : 0;
const after = (S, lt, id) => lt - S.L(id);

const SHOTS = [
  { at: 'cold', off: -0.3, finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('apart', { eyes: 'normal', glow: 0, z0: 1.0, z1: 1.06 }))(g, lt, D, S); } },
  { at: 'k2', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('apart', { eyes: 'normal', brow: 0.4 }, ['k2']))(g, lt, D, S); } },
  { at: 'k3', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('apart', { glow: 0, z0: 1.08, z1: 1.16 }, ['k3']))(g, lt, D, S); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.5, grainA: 0.1 }, draw(g, lt) { cover(g, lt); } },
  { at: 'a1', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [540, 960, 1.0], [540, 960, 1.06], g2 => corridorM(g2, { t: lt, night: 0.15, plate: '102', pot: 0, cam: 0, wall: '#d8cdb8', doorC: '#5a6a78', draw: g3 => { figure(g3, P.akari, { x: lerp(-100, 520, clamp(lt / D)), y: 1450, s: 1.0, arms: [20, 30, 20, 30], turn: 0.6, t: lt, walk: lt * 1.6 }) } })))(g, lt, D, S); } },
  { at: 'a2', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [540, 960, 1.0], [540, 960, 1.06], g2 => corridorM(g2, { t: lt, night: 0.15, plate: '102', pot: 0, cam: 0, wall: '#d8cdb8', doorC: '#5a6a78', door: clamp(lt / 0.8), draw: g3 => { figure(g3, P.sakura, { x: 510, y: 1400, s: 1.0, arms: [10, 10, 10, 10], turn: 0, t: lt }) } })))(g, lt, D, S); } },
  { at: 'a3', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('apart', { eyes: 'wide' }, ['a3']))(g, lt, D, S); } },
  { at: 'a4', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('apart', { eyes: 'normal', glow: 0 }))(g, lt, D, S); } },
  { at: 'a4b', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('apart', { eyes: 'narrow', look: 0.5 }))(g, lt, D, S); } },
  { at: 'a5', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('apart', { eyes: 'closed', brow: 0.6 }, ['a5']))(g, lt, D, S); } },
  { at: 'a6', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('apart', { eyes: 'normal', brow: 0.4, glow: 0 }, ['a6']))(g, lt, D, S); } },
  { at: 'a7', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('apart', { eyes: 'wide', brow: 0.3 }, ['a7']))(g, lt, D, S); } },
  { at: 'a8', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('apart', { eyes: 'narrow', look: -0.4 }, ['a8']))(g, lt, D, S); } },
  { at: 'a9', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('apart', { eyes: 'narrow', glow: 0 }))(g, lt, D, S); } },
  { at: 'a10', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('apart', { eyes: 'wide', brow: 0.6, z0: 1.1, z1: 1.22 }, ['a10']))(g, lt, D, S); } },
  { at: 'b0', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('liv', { eyes: 'narrow', brow: 0.4 }))(g, lt, D, S); } },
  { at: 'b1', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (sofa(1.0, 1.06))(g, lt, D, S); } },
  { at: 'b2', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('liv', { eyes: 'normal', brow: 0.3 }))(g, lt, D, S); if (lt < S.L('b3') - 0.05) logCard(g, lt + 0.05, { title: 'ゲスト　さくら', rows: [['見たカメラ', 'ひなたのへや'], ['見たカメラ', 'リビング', MM.red], ['見たカメラ', '玄関', MM.red]], hi: 1, hiK: inv(0.8, 1.2, lt), h: 560 }); const t = after(S, lt, 'b4'); if (t > -0.05) logCard(g, t + 0.05, { title: 'ゲスト　さくら', rows: [['はじめて見た日', '2026年6月4日', MM.red], ['見た回数', '月曜と木曜の夜']], hi: 0, hiK: inv(0.6, 1.0, t), h: 440 });  } },
  { at: 'b3b', noFinish: true, draw(g, lt, D, S) { (livFeed({ off: 2, clock: '23:48' }))(g, lt, D, S);  badge(g, lt - 0.5);  } },
  { at: 'b5', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('liv', { eyes: 'wide', brow: 0.5 }))(g, lt, D, S); } },
  { at: 'b6', noFinish: true, draw(g, lt, D, S) { (gkFeed({ night: 0.2, off: 4, clock: '2026/06/04 19:12', live: false, draw: (g3, lt) => figure(g3, P.akari, { x: 230, y: 1300, s: 1.0, arms: [60, 40, 20, 20], turn: -0.6, t: lt }) }))(g, lt, D, S);   } },
  { at: 'b8', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('liv', { eyes: 'wide', brow: 0.6, z0: 1.1, z1: 1.22 }, ['b8']))(g, lt, D, S); } },
  { at: 'b9', noFinish: true, draw(g, lt, D, S) { (livFeed({ off: 6, clock: '01:22', z0: 1.1, z1: 1.3 }))(g, lt, D, S);  badge(g, lt - 0.3);  } },
  { at: 'c0', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('liv', { eyes: 'narrow', brow: 0.5 }))(g, lt, D, S); } },
  { at: 'c1', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (sofa(1.0, 1.05))(g, lt, D, S); } },
  { at: 'c2', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('liv', { eyes: 'normal', brow: 0.5, glow: 0.3 }, ['c2']))(g, lt, D, S); } },
  { at: 'c3', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('apart', { eyes: 'narrow', brow: 0.5, night: 0.35 }, ['c3', 'c4']))(g, lt, D, S); } },
  { at: 'c5', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('liv', { eyes: 'wide', brow: 0.5, glow: 0.3 }))(g, lt, D, S); } },
  { at: 'c5b', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('apart', { eyes: 'narrow', brow: 0.6, night: 0.35 }, ['c5b', 'c6']))(g, lt, D, S); } },
  { at: 'c7', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('apart', { eyes: 'wide', brow: 0.5, night: 0.35 }, ['c7']))(g, lt, D, S); } },
  { at: 'c8', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [680, 330, 2.0], [680, 330, 2.4], g2 => livingM(g2, { lamp: 0.3, clock: [1, 38] })))(g, lt, D, S); } },
  { at: 'c9', noFinish: true, draw(g, lt, D, S) { (gkFeed({ off: 1 }))(g, lt, D, S);  notice(g, lt - 0.2, { title: 'みまもりん', body: '玄関　動きを検知しました', time: '1:40' });  } },
  { at: 'c10', noFinish: true, draw(g, lt, D, S) { (gkFeed({ off: 3, z0: 1.1, z1: 1.3, draw: (g3, lt, D) => figure(g3, P.ryo, { x: 260, y: 1350, s: 1.05, arms: [60, 40, 30, 30], turn: -0.6, t: lt }) }))(g, lt, D, S);   } },
  { at: 'c11', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('liv', { eyes: 'wide', brow: 0.7, z0: 1.2, z1: 1.4 }))(g, lt, D, S); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'hit', vol: 0.5 },
  { at: 'k2', type: 'stab', vol: 0.5 },
  { at: 'k3', type: 'heartbeat', vol: 0.45, dur: 3 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a1', type: 'steps', vol: 0.4 },
  { at: 'a2', type: 'creak', vol: 0.5 },
  { at: 'a5:end', type: 'stab', vol: 0.5 },
  { at: 'a7', type: 'stab', vol: 0.6 },
  { at: 'a10:end', type: 'impact', vol: 0.7, off: -0.6 },
  { at: 'b0', type: 'hit', vol: 0.5 },
  { at: 'b2', type: 'tap3', vol: 0.3 },
  { at: 'b3', type: 'stab', vol: 0.6 },
  { at: 'b4:end', type: 'subdrop', vol: 0.6, off: -0.5 },
  { at: 'b7', type: 'heartbeat', vol: 0.5, dur: 3 },
  { at: 'b9:end', type: 'impact', vol: 0.8, off: -0.4 },
  { at: 'c0', type: 'hit', vol: 0.5 },
  { at: 'c1', type: 'ping', vol: 0.3 },
  { at: 'c4', type: 'subdrop', vol: 0.7 },
  { at: 'c7', type: 'stab', vol: 0.6 },
  { at: 'c9', type: 'ping', vol: 0.6 },
  { at: 'c10', type: 'riser', vol: 0.45 },
  { at: 'c11:end', type: 'impact', vol: 0.85 },
  { at: 'end', type: 'ping', vol: 0.5, off: 0.6 },
];
const MUSIC = [{ at: 'cold', mood: 'tension' }, { at: 'title', mood: 'silence' }, { at: 'a1', mood: 'uneasy' }, { at: 'a6', mood: 'suspense' }, { at: 'a10:end', mood: 'silence' }, { at: 'b0', mood: 'uneasy' }, { at: 'b3', mood: 'suspense' }, { at: 'b9:end', mood: 'silence' }, { at: 'c0', mood: 'uneasy' }, { at: 'c4', mood: 'suspense' }, { at: 'c9', mood: 'thriller' }, { at: 'end', mood: 'ending' }];
runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
