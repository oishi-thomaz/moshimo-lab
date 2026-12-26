// 見守りカメラ 第4話「よるのママ」— 映像（クレイ風3D＋2Dの重ね）・効果音・BGM。3Dは drama3d/episodes/mimamori/ep04.py
import { W, H, inv } from '../../engine/core.js';
import { runEpisode } from '../../engine/player.js';
import { heads, irLook, notice, logCard, voiceMemo, badge, MM, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep04.script.js';

export function cover(g, lt = 9) {
  coverBase(g, lt, { no: 4, title: 'よるのママ', back: () => {}, face: g2 => { notice(g2, 9, { body: '玄関　動きを検知しました', time: '1:40', y: 1300 }); } });
}
const amp = (S, lt, ids) => ids.some(id => lt >= S.L(id) && lt <= S.Le(id)) ? 0.6 + 0.4 * Math.abs(Math.sin(lt * 11)) : 0;
const after = (S, lt, id) => lt - S.L(id);

const SHOTS = [
  { at: 'cold', off: -0.3, d3: true, noFinish: true, draw(g, lt, D, S) { irLook(g, lt + 1, { clock: '01:42', room: '玄関' }); } },
  { at: 'k2', d3: true, finish: { vignette: 0.5 } },
  { at: 'k3', d3: true, finish: { vignette: 0.5 } },
  { at: 'title', d3: 'still', noSubs: true, finish: { vignette: 0.5, grainA: 0.1 }, draw(g, lt) { cover(g, lt); } },
  { at: 'a1', d3: true, finish: { vignette: 0.5 } },
  { at: 'a2', d3: true, finish: { vignette: 0.5 } },
  { at: 'a3', d3: true, finish: { vignette: 0.5 } },
  { at: 'a4', d3: true, finish: { vignette: 0.5 } },
  { at: 'a5', d3: true, finish: { vignette: 0.5 } },
  { at: 'a6', d3: true, finish: { vignette: 0.5 } },
  { at: 'a7', d3: true, finish: { vignette: 0.5 } },
  { at: 'a8', d3: true, finish: { vignette: 0.5 } },
  { at: 'a9', d3: true, finish: { vignette: 0.5 } },
  { at: 'a10', d3: true, finish: { vignette: 0.5 } },
  { at: 'a11', d3: true, finish: { vignette: 0.5 } },
  { at: 'b0', d3: true, finish: { vignette: 0.5 } },
  { at: 'b1', d3: true, finish: { vignette: 0.5 } },
  { at: 'b2', d3: true, finish: { vignette: 0.5 } },
  { at: 'b3', d3: true, finish: { vignette: 0.5 } },
  { at: 'b4', d3: true, finish: { vignette: 0.5 } },
  { at: 'b5', d3: true, finish: { vignette: 0.5 } },
  { at: 'b6', d3: true, finish: { vignette: 0.5 } },
  { at: 'b7', d3: true, finish: { vignette: 0.5 } },
  { at: 'b8', d3: true, finish: { vignette: 0.5 } },
  { at: 'c0', d3: true, finish: { vignette: 0.5 } },
  { at: 'c1', d3: true, finish: { vignette: 0.5 } },
  { at: 'c2', d3: true, noFinish: true, draw(g, lt, D, S) { irLook(g, lt + 2, { clock: '01:40', room: '玄関', live: false }); notice(g, lt - 0.1, { title: 'みまもりん', body: '玄関　動きを検知しました', time: '1:40' }); } },
  { at: 'c6', d3: true, finish: { vignette: 0.5 } },
  { at: 'c7', d3: true, finish: { vignette: 0.5 } },
  { at: 'c8', d3: true, finish: { vignette: 0.5 } },
  { at: 'c9', d3: true, finish: { vignette: 0.5 } },
  { at: 'c10', d3: true, finish: { vignette: 0.5 } },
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
