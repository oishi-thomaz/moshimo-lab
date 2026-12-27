// 見守りカメラ 第5話「見守りカメラ」— 映像（2Dイラスト）・効果音・BGM
import { W, H, inv, clamp, lerp } from '../../engine/core.js';
import { runEpisode } from '../../engine/player.js';
import { heads, irLook, notice, logCard, voiceMemo, badge, MM, cover as coverBase, endCard } from './common.js';
import { pan, BK, A, AP, T, Hn, Sk, R, feed, livFeed, gkFeed, sofa, kidRoom, camShelf, livingM, diningM, breakRoom, corridorM, bedroomM, blanket, parkM, genkanYoru, figure, backView, sleepHead, P } from './kit2d.js';
import { SERIES, EPISODE, CAST, LINES } from './ep05.script.js';

export function cover(g, lt = 9) {
  coverBase(g, lt, { no: 5, title: '見守りカメラ', back: g2 => parkM(g2, { draw: g3 => { figure(g3, P.sakura, { x: 640, y: 1250, s: 1.0, t: 0 }); figure(g3, P.hinata, { x: 480, y: 1250, s: 1.0, t: 0 }); } }), face: g2 => { logCard(g2, 9, { title: '家族のカレンダー', rows: [['4月9日', 'さくらさんが、歌いに来る日', MM.app]], hi: -1, y: 1290, h: 300 }); } });
}
const amp = (S, lt, ids) => ids.some(id => lt >= S.L(id) && lt <= S.Le(id)) ? 0.6 + 0.4 * Math.abs(Math.sin(lt * 11)) : 0;
const after = (S, lt, id) => lt - S.L(id);

const SHOTS = [
  { at: 'cold', off: -0.3, finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [660, 900, 1.3], [680, 880, 1.45], g2 => parkM(g2, { t: lt, draw: g3 => { backView(g3, 720, 1180, 0.85, 'sakura'); backView(g3, 600, 1180, 0.5, 'hinata'); } })))(g, lt, D, S); } },
  { at: 'k2', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('park', { eyes: 'wide', brow: 0.6, glow: 0, z0: 1.0, z1: 1.1 }, ['k2']))(g, lt, D, S); } },
  { at: 'k3', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('park', { eyes: 'wide', mouth: 'smile', brow: 0.4 }, ['k3']))(g, lt, D, S); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.5, grainA: 0.1 }, draw(g, lt) { cover(g, lt); } },
  { at: 'a1', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('park', { eyes: 'normal', brow: 0.4 }))(g, lt, D, S); } },
  { at: 'a2', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('park', { eyes: 'normal', brow: 0.5 }, ['a2']))(g, lt, D, S); } },
  { at: 'a3', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [560, 1000, 1.2], [560, 1000, 1.3], g2 => parkM(g2, { t: lt, draw: g3 => { figure(g3, P.sakura, { x: 640, y: 1250, s: 1.0, arms: [10, 10, 40, 10], t: lt }); figure(g3, P.hinata, { x: 480, y: 1250, s: 1.0, arms: [30, 10, 10, 10], mouth: 'smile', t: lt }); } })))(g, lt, D, S); } },
  { at: 'a4', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Hn('park', { eyes: 'narrow', mouth: 'smile' }, ['a4', 'a5b']))(g, lt, D, S); } },
  { at: 'a5', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [560, 1050, 1.5], [560, 1050, 1.65], g2 => parkM(g2, { t: lt, draw: g3 => { figure(g3, P.sakura, { x: 640, y: 1250, s: 1.0, arms: [10, 10, 40, 10], t: lt }); figure(g3, P.hinata, { x: 480, y: 1250, s: 1.0, arms: [30, 10, 10, 10], mouth: 'smile', t: lt }); } })))(g, lt, D, S); } },
  { at: 'a6', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [300, 900, 1.3], [260, 880, 1.5], g2 => parkM(g2, { t: lt, draw: g3 => { g3.save(); g3.filter = 'brightness(0.35)'; figure(g3, P.ryo, { x: 260, y: 1100, s: 0.9, t: lt }); g3.restore(); } })))(g, lt, D, S); } },
  { at: 'a7', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (R('park', { night: 0.4 }, ['a7']))(g, lt, D, S); } },
  { at: 'a8', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (R('park', { night: 0.4, eyes: 'normal' }, ['a8b']))(g, lt, D, S); } },
  { at: 'a9', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (T('park', { eyes: 'normal', brow: 0.5 }, ['a9']))(g, lt, D, S); } },
  { at: 'a10', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [540, 960, 1.0], [540, 960, 1.06], g2 => parkM(g2, { t: lt, police: 1, draw: g3 => { figure(g3, P.ryo, { x: 200, y: 1150, s: 0.9, t: lt }); figure(g3, P.sakura, { x: 640, y: 1250, s: 1.0, t: lt }); figure(g3, P.hinata, { x: 520, y: 1250, s: 1.0, t: lt }); figure(g3, P.takumi, { x: 860, y: 1400, s: 1.15, t: lt }); } })))(g, lt, D, S); } },
  { at: 'a11', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (R('parkP', { eyes: 'narrow', brow: 0.5, lookY: 1 }))(g, lt, D, S); } },
  { at: 'b0', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [300, 960, 1.2], [300, 960, 1.3], g2 => parkM(g2, { t: lt, police: 1, draw: g3 => figure(g3, P.ryo, { x: 260, y: 1150, s: 0.95, arms: [5, 0, 5, 0], t: lt }) })))(g, lt, D, S); } },
  { at: 'b1', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [270, 1000, 1.5], [270, 1000, 1.6], g2 => parkM(g2, { t: lt, draw: g3 => { figure(g3, P.sakura, { x: 200, y: 1150, s: 0.9, arms: [40, 60, 40, 60], t: lt }); figure(g3, P.hinata, { x: 330, y: 1130, s: 0.95, turn: -0.6, t: lt }); } })))(g, lt, D, S); } },
  { at: 'b2', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('park', { eyes: 'narrow', brow: 0.4 }, ['b2']))(g, lt, D, S); } },
  { at: 'b3', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('park', { eyes: 'narrow', brow: 0.3, glow: 0 }))(g, lt, D, S); } },
  { at: 'b3b', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Hn('park', { eyes: 'closed', mouth: 'line' }))(g, lt, D, S); } },
  { at: 'b4', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('park', { eyes: 'closed', brow: 0.2, z0: 1.0, z1: 1.12 }, ['b4', 'b5', 'b5b', 'b6']))(g, lt, D, S); } },
  { at: 'b7', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('park', { eyes: 'wide', brow: 0.5, glow: 0 }))(g, lt, D, S); } },
  { at: 'b8', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('park', { eyes: 'normal', brow: 0.5 }, ['b8']))(g, lt, D, S); } },
  { at: 'b9', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [900, 600, 2.6], [900, 600, 3.1], g2 => livingM(g2, { day: 1 })))(g, lt, D, S); } },
  { at: 'b10', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('park', { eyes: 'narrow', brow: 0.6, glow: 0, z0: 1.1, z1: 1.25 }))(g, lt, D, S); } },
  { at: 'c0', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('din', { eyes: 'normal', mouth: 'smile', glow: 0 }))(g, lt, D, S); } },
  { at: 'c1', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [300, 500, 1.6], [300, 500, 1.8], g2 => kidRoom(g2, { t: lt, day: 1, cam: 0, bed: 'empty' })))(g, lt, D, S); } },
  { at: 'c2', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [540, 960, 1.0], [540, 960, 1.06], g2 => corridorM(g2, { t: lt, night: 0, plate: '102', pot: 0, cam: 0, wall: '#d8cdb8', doorC: '#5a6a78', draw: g3 => { figure(g3, P.sakura, { x: lerp(-100, 520, clamp(lt / D)), y: 1450, s: 1.0, arms: [20, 30, 20, 30], turn: 0.6, t: lt, walk: lt * 1.6 }) } })))(g, lt, D, S); } },
  { at: 'c3', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('din', { eyes: 'normal', mouth: 'smile', glow: 0.4 }))(g, lt, D, S); const t = after(S, lt, 'c4'); if (t > -0.05) logCard(g, t + 0.05, { title: '家族のカレンダー', rows: [['4月9日', 'さくらさんが、歌いに来る日', MM.app]], hi: 0, hiK: inv(0.6, 1.0, t), h: 320 });  } },
  { at: 'c5', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Hn('din', { eyes: 'normal' }, ['c5']))(g, lt, D, S); } },
  { at: 'c6', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('din', { eyes: 'normal', mouth: 'smile', glow: 0 }, ['c6']))(g, lt, D, S); } },
  { at: 'c6b', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Hn('din', { eyes: 'normal', mouth: 'smile' }, ['c6b']))(g, lt, D, S); } },
  { at: 'c7', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [540, 960, 1.0], [540, 960, 1.06], g2 => corridorM(g2, { t: lt, night: 0, pot: 1, cam: 0, draw: g3 => { figure(g3, P.sakura, { x: 520, y: 1450, s: 1.0, arms: [10, 10, 40, 60], turn: 0, t: lt }) } })))(g, lt, D, S); } },
  { at: 'c8', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('corr', { night: 0, eyes: 'normal', mouth: 'smile', back: g => corridorM(g, { night: 0, cam: 0 }) }, ['c8']))(g, lt, D, S); } },
  { at: 'c9', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Hn('din', { eyes: 'closed', mouth: 'smile' }, ['c9']))(g, lt, D, S); } },
  { at: 'c10', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [540, 1000, 1.1], [540, 960, 1.0], g2 => diningM(g2, { t: lt, draw: g3 => { figure(g3, P.akari, { x: 220, y: 1500, s: 1.0, mouth: 'smile', t: lt }); figure(g3, P.hinata, { x: 540, y: 1420, s: 1.1, mouth: 'smile', t: lt }); figure(g3, P.sakura, { x: 860, y: 1500, s: 1.0, mouth: 'smile', t: lt }); } })))(g, lt, D, S); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'heartbeat', vol: 0.5, dur: 3 },
  { at: 'k2', type: 'steps', vol: 0.6 },
  { at: 'k3', type: 'stab', vol: 0.5 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a6', type: 'subdrop', vol: 0.6 },
  { at: 'a7', type: 'stab', vol: 0.7 },
  { at: 'a9', type: 'hit', vol: 0.6 },
  { at: 'a10', type: 'riser', vol: 0.5 },
  { at: 'a11:end', type: 'impact', vol: 0.8, off: -0.6 },
  { at: 'b0', type: 'hit', vol: 0.5 },
  { at: 'b7', type: 'stab', vol: 0.6 },
  { at: 'b10:end', type: 'impact', vol: 0.6, off: -0.4 },
  { at: 'c0', type: 'ping', vol: 0.4 },
  { at: 'c7', type: 'ping', vol: 0.5 },
  { at: 'end', type: 'ping', vol: 0.5, off: 0.6 },
];
const MUSIC = [{ at: 'cold', mood: 'thriller' }, { at: 'title', mood: 'silence' }, { at: 'a1', mood: 'suspense' }, { at: 'a6', mood: 'thriller' }, { at: 'a11:end', mood: 'silence' }, { at: 'b1', mood: 'uneasy' }, { at: 'b4', mood: 'silence' }, { at: 'b7', mood: 'ending' }, { at: 'c0', mood: 'ending' }, { at: 'end', mood: 'ending' }];
runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
