// 見守りカメラ 第5話「見守りカメラ」— 映像（クレイ風3D＋2Dの重ね）・効果音・BGM。3Dは drama3d/episodes/mimamori/ep05.py
import { W, H, inv } from '../../engine/core.js';
import { runEpisode } from '../../engine/player.js';
import { heads, irLook, notice, logCard, voiceMemo, badge, MM, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep05.script.js';

export function cover(g, lt = 9) {
  coverBase(g, lt, { no: 5, title: '見守りカメラ', back: () => {}, face: g2 => { logCard(g2, 9, { title: '家族のカレンダー', rows: [['4月9日', 'さくらさんが、歌いに来る日', MM.app]], hi: -1, y: 1290, h: 300 }); } });
}
const amp = (S, lt, ids) => ids.some(id => lt >= S.L(id) && lt <= S.Le(id)) ? 0.6 + 0.4 * Math.abs(Math.sin(lt * 11)) : 0;
const after = (S, lt, id) => lt - S.L(id);

const SHOTS = [
  { at: 'cold', off: -0.3, d3: true, finish: { vignette: 0.5 } },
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
  { at: 'b3b', d3: true, finish: { vignette: 0.5 } },
  { at: 'b4', d3: true, finish: { vignette: 0.5 } },
  { at: 'b7', d3: true, finish: { vignette: 0.5 } },
  { at: 'b8', d3: true, finish: { vignette: 0.5 } },
  { at: 'b9', d3: true, finish: { vignette: 0.5 } },
  { at: 'b10', d3: true, finish: { vignette: 0.5 } },
  { at: 'c0', d3: true, finish: { vignette: 0.5 } },
  { at: 'c1', d3: true, finish: { vignette: 0.5 } },
  { at: 'c2', d3: true, finish: { vignette: 0.5 } },
  { at: 'c3', d3: true, finish: { vignette: 0.5 }, draw(g, lt, D, S) { const t = after(S, lt, 'c4'); if (t > -0.05) logCard(g, t + 0.05, { title: '家族のカレンダー', rows: [['4月9日', 'さくらさんが、歌いに来る日', MM.app]], hi: 0, hiK: inv(0.6, 1.0, t), h: 320 }); } },
  { at: 'c5', d3: true, finish: { vignette: 0.5 } },
  { at: 'c6', d3: true, finish: { vignette: 0.5 } },
  { at: 'c6b', d3: true, finish: { vignette: 0.5 } },
  { at: 'c7', d3: true, finish: { vignette: 0.5 } },
  { at: 'c8', d3: true, finish: { vignette: 0.5 } },
  { at: 'c9', d3: true, finish: { vignette: 0.5 } },
  { at: 'c10', d3: true, finish: { vignette: 0.5 } },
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
