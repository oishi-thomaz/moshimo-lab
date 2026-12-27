// 見守りカメラ 第4話「よるのママ」— 映像（2Dイラスト）・効果音・BGM
import { W, H, inv, clamp, lerp } from '../../engine/core.js';
import { runEpisode } from '../../engine/player.js';
import { heads, irLook, notice, logCard, voiceMemo, badge, MM, cover as coverBase, endCard } from './common.js';
import { pan, BK, A, AP, T, Hn, Sk, R, feed, livFeed, gkFeed, sofa, kidRoom, camShelf, livingM, diningM, breakRoom, corridorM, bedroomM, blanket, parkM, genkanYoru, figure, backView, sleepHead, P } from './kit2d.js';
import { SERIES, EPISODE, CAST, LINES } from './ep04.script.js';

export function cover(g, lt = 9) {
  coverBase(g, lt, { no: 4, title: 'よるのママ', back: g2 => genkanYoru(g2, { open: 0.15 }), face: g2 => { notice(g2, 9, { body: '玄関　動きを検知しました', time: '1:40', y: 1300 }); } });
}
const amp = (S, lt, ids) => ids.some(id => lt >= S.L(id) && lt <= S.Le(id)) ? 0.6 + 0.4 * Math.abs(Math.sin(lt * 11)) : 0;
const after = (S, lt, id) => lt - S.L(id);

const SHOTS = [
  { at: 'cold', off: -0.3, noFinish: true, draw(g, lt, D, S) { (gkFeed({ off: 1, clock: '01:42', draw: (g3, lt, D) => figure(g3, P.ryo, { x: lerp(300, -200, clamp(lt / D)), y: 1350, s: 1.05, arms: [20, 20, 20, 20], turn: -0.8, walk: lt * 1.5, t: lt }) }))(g, lt, D, S);   } },
  { at: 'k2', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (AP('liv', { eyes: 'wide', brow: 0.6, glow: 0.4 }, ['k2']))(g, lt, D, S); } },
  { at: 'k3', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [540, 960, 1.0], [540, 960, 1.05], g2 => corridorM(g2, { night: 1, t: lt })))(g, lt, D, S); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.5, grainA: 0.1 }, draw(g, lt) { cover(g, lt); } },
  { at: 'a1', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (sofa(1.0, 1.05, 'akariP'))(g, lt, D, S); } },
  { at: 'a2', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [540, 960, 1.0], [540, 960, 1.06], g2 => { genkanYoru(g2, { open: 0.3 }); figure(g2, P.takumi, { x: 540, y: 1450, s: 1.1, arms: [20, 20, 20, 20], t: lt }); }))(g, lt, D, S); } },
  { at: 'a3', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (T('entry', { eyes: 'normal', brow: 0.4 }, ['a3']))(g, lt, D, S); } },
  { at: 'a4', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [540, 850, 1.0], [540, 820, 1.2], g2 => camShelf(g2, { t: lt, led: lt < D * 0.45 ? 1 : 0 })))(g, lt, D, S); } },
  { at: 'a5', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [470, 900, 1.0], [470, 900, 1.08], g2 => bedroomM(g2, { t: lt, draw: g3 => { sleepHead(g3, 190, 830, 1.1, 'akariP'); sleepHead(g3, 470, 840, 0.9); sleepHead(g3, 750, 830, 1.1, 'takumi'); blanket(g3, { y: 900 }); } })))(g, lt, D, S); } },
  { at: 'a6', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [470, 900, 1.0], [470, 900, 1.08], g2 => bedroomM(g2, { t: lt, draw: g3 => { sleepHead(g3, 190, 830, 1.1, 'akariP'); sleepHead(g3, 470, 840, 0.9); sleepHead(g3, 750, 830, 1.1, 'takumi'); blanket(g3, { y: 900 }); } })))(g, lt, D, S); } },
  { at: 'a7', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (AP('bed', { eyes: 'wide', brow: 0.4, glow: 0 }))(g, lt, D, S); } },
  { at: 'a8', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [540, 850, 1.0], [540, 820, 1.25], g2 => camShelf(g2, { t: lt, led: 1 })))(g, lt, D, S); } },
  { at: 'a9', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [540, 960, 1.0], [400, 800, 1.3], g2 => kidRoom(g2, { t: lt, bed: 'empty', star: 0.2, led: 1 })))(g, lt, D, S); } },
  { at: 'a10', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (AP('bed', { eyes: 'wide', brow: 0.6, glow: 0 }, ['a10']))(g, lt, D, S); } },
  { at: 'a11', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [540, 850, 1.0], [540, 820, 1.25], g2 => camShelf(g2, { t: lt, led: 1 })))(g, lt, D, S); } },
  { at: 'b0', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (AP('bed', { eyes: 'wide', brow: 0.5, glow: 0 }))(g, lt, D, S); } },
  { at: 'b1', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (AP('bed', { eyes: 'narrow', brow: 0.5, glow: 0 }))(g, lt, D, S); } },
  { at: 'b2', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (T('bed', { eyes: 'normal', brow: 0.5 }, ['b2', 'b2b']))(g, lt, D, S); } },
  { at: 'b3', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [540, 850, 1.0], [540, 820, 1.25], g2 => camShelf(g2, { t: lt, led: 1 })))(g, lt, D, S); } },
  { at: 'b4', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (AP('bed', { eyes: 'normal', look: 0.8, glow: 0 }))(g, lt, D, S); } },
  { at: 'b5', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [470, 900, 1.05], [470, 900, 1.15], g2 => bedroomM(g2, { t: lt, draw: g3 => { figure(g3, P.akariP, { x: 190, y: 1250, s: 1.0, arms: [20, 30, 20, 30], turn: 0.5, t: lt }); figure(g3, P.takumi, { x: 750, y: 1250, s: 1.0, arms: [20, 30, 20, 30], turn: -0.5, t: lt }); blanket(g3, { y: 1050, empty: [1] }); } })))(g, lt, D, S); } },
  { at: 'b6', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (AP('bed', { eyes: 'wide', brow: 0.7, glow: 0, z0: 1.1, z1: 1.2 }, ['b6', 'b7b']))(g, lt, D, S); } },
  { at: 'b7', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [540, 960, 1.0], [540, 960, 1.06], g2 => kidRoom(g2, { t: lt, bed: 'empty', door: 1, star: 1 })))(g, lt, D, S); } },
  { at: 'b8', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [540, 900, 1.0], [540, 900, 1.12], g2 => genkanYoru(g2, { open: 0.15 })))(g, lt, D, S); } },
  { at: 'c0', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (AP('entry', { eyes: 'wide', brow: 0.6, glow: 0 }))(g, lt, D, S); } },
  { at: 'c1', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (AP('entry', { eyes: 'narrow', brow: 0.5, glow: 1 }))(g, lt, D, S); } },
  { at: 'c2', noFinish: true, draw(g, lt, D, S) { (gkFeed({ off: 2, live: false, door: (lt, D) => clamp(lt / 1.5) * 0.7, draw: (g3, lt, D) => figure(g3, P.hinata, { x: lerp(510, 300, clamp(lt / D)), y: 1300, s: 1.0, arms: [20, 10, 20, 10], turn: -0.5, walk: lt * 1.4, mouth: 'smile', t: lt }) }))(g, lt, D, S);  notice(g, lt - 0.1, { title: 'みまもりん', body: '玄関　動きを検知しました', time: '1:40' });  } },
  { at: 'c6', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [540, 960, 1.0], [540, 960, 1.08], g2 => corridorM(g2, { night: 1, door: 0.7, t: lt })))(g, lt, D, S); } },
  { at: 'c7', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (T('entry', { eyes: 'wide', brow: 0.6 }, ['c7']))(g, lt, D, S); } },
  { at: 'c8', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [540, 960, 1.0], [540, 960, 1.08], g2 => parkM(g2, { t: lt })))(g, lt, D, S); } },
  { at: 'c9', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [600, 960, 1.0], [640, 940, 1.15], g2 => parkM(g2, { t: lt, draw: g3 => { backView(g3, 720, 1180, 0.85, 'sakura'); backView(g3, 600, 1180, 0.5, 'hinata'); } })))(g, lt, D, S); } },
  { at: 'c10', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [660, 900, 1.25], [680, 880, 1.45], g2 => parkM(g2, { t: lt, draw: g3 => { backView(g3, 720, 1180, 0.85, 'sakura'); backView(g3, 600, 1180, 0.5, 'hinata'); } })))(g, lt, D, S); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'stab', vol: 0.55 },
  { at: 'k2', type: 'heartbeat', vol: 0.5, dur: 3 },
  { at: 'k3', type: 'subdrop', vol: 0.5 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a4', type: 'tap3', vol: 0.4 },
  { at: 'a7', type: 'heartbeat', vol: 0.45, dur: 3 },
  { at: 'a8', type: 'riser', vol: 0.4 },
  { at: 'a10', type: 'stab', vol: 0.65 },
  { at: 'a11:end', type: 'impact', vol: 0.7, off: -0.6 },
  { at: 'b0', type: 'hit', vol: 0.5 },
  { at: 'b2', type: 'stab', vol: 0.5 },
  { at: 'b5', type: 'subdrop', vol: 0.7 },
  { at: 'b6', type: 'stab', vol: 0.7 },
  { at: 'b7', type: 'steps', vol: 0.5 },
  { at: 'b8:end', type: 'impact', vol: 0.8, off: -0.4 },
  { at: 'c0', type: 'hit', vol: 0.5 },
  { at: 'c2', type: 'ping', vol: 0.5 },
  { at: 'c5', type: 'stab', vol: 0.55 },
  { at: 'c7', type: 'steps', vol: 0.6 },
  { at: 'c9', type: 'riser', vol: 0.45 },
  { at: 'c10:end', type: 'impact', vol: 0.85 },
  { at: 'end', type: 'ping', vol: 0.5, off: 0.6 },
];
const MUSIC = [{ at: 'cold', mood: 'thriller' }, { at: 'title', mood: 'silence' }, { at: 'a1', mood: 'uneasy' }, { at: 'a7', mood: 'suspense' }, { at: 'a11:end', mood: 'silence' }, { at: 'b0', mood: 'tension' }, { at: 'b4', mood: 'thriller' }, { at: 'b8:end', mood: 'silence' }, { at: 'c0', mood: 'uneasy' }, { at: 'c3', mood: 'suspense' }, { at: 'c7', mood: 'thriller' }, { at: 'end', mood: 'ending' }];
runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
