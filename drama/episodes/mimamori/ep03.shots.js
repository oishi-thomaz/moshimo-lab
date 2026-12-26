// 見守りカメラ 第3話「もう1人」— 映像（クレイ風3D＋2Dの重ね）・効果音・BGM。3Dは drama3d/episodes/mimamori/ep03.py
import { W, H, inv } from '../../engine/core.js';
import { runEpisode } from '../../engine/player.js';
import { heads, irLook, notice, logCard, voiceMemo, badge, MM, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep03.script.js';

export function cover(g, lt = 9) {
  coverBase(g, lt, { no: 3, title: 'もう1人', back: () => {}, face: g2 => { logCard(g2, 9, { title: 'ゲスト　さくら', rows: [['見たカメラ', 'リビング　玄関', MM.red]], hi: 0, y: 1290, h: 300 }); } });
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
  { at: 'a4b', d3: true, finish: { vignette: 0.5 } },
  { at: 'a5', d3: true, finish: { vignette: 0.5 } },
  { at: 'a6', d3: true, finish: { vignette: 0.5 } },
  { at: 'a7', d3: true, finish: { vignette: 0.5 } },
  { at: 'a8', d3: true, finish: { vignette: 0.5 } },
  { at: 'a9', d3: true, finish: { vignette: 0.5 } },
  { at: 'a10', d3: true, finish: { vignette: 0.5 } },
  { at: 'b0', d3: true, finish: { vignette: 0.5 } },
  { at: 'b1', d3: true, finish: { vignette: 0.5 } },
  { at: 'b2', d3: true, finish: { vignette: 0.5 }, draw(g, lt, D, S) { if (lt < S.L('b3') - 0.05) logCard(g, lt + 0.05, { title: 'ゲスト　さくら', rows: [['見たカメラ', 'ひなたのへや'], ['見たカメラ', 'リビング', MM.red], ['見たカメラ', '玄関', MM.red]], hi: 1, hiK: inv(0.8, 1.2, lt), h: 560 }); const t = after(S, lt, 'b4'); if (t > -0.05) logCard(g, t + 0.05, { title: 'ゲスト　さくら', rows: [['はじめて見た日', '2026年6月4日', MM.red], ['見た回数', '月曜と木曜の夜']], hi: 0, hiK: inv(0.6, 1.0, t), h: 440 }); } },
  { at: 'b3b', d3: true, noFinish: true, draw(g, lt, D, S) { irLook(g, lt + 2, { clock: '23:48', room: 'リビング' }); badge(g, lt - 0.5); } },
  { at: 'b5', d3: true, finish: { vignette: 0.5 } },
  { at: 'b6', d3: true, noFinish: true, draw(g, lt, D, S) { irLook(g, lt + 4, { clock: '2026/06/04 19:12', room: '玄関', live: false }); } },
  { at: 'b8', d3: true, finish: { vignette: 0.5 } },
  { at: 'b9', d3: true, noFinish: true, draw(g, lt, D, S) { irLook(g, lt + 6, { clock: '01:22', room: 'リビング' }); badge(g, lt - 0.3); } },
  { at: 'c0', d3: true, finish: { vignette: 0.5 } },
  { at: 'c1', d3: true, finish: { vignette: 0.5 } },
  { at: 'c2', d3: true, finish: { vignette: 0.5 } },
  { at: 'c3', d3: true, finish: { vignette: 0.5 } },
  { at: 'c5', d3: true, finish: { vignette: 0.5 } },
  { at: 'c5b', d3: true, finish: { vignette: 0.5 } },
  { at: 'c7', d3: true, finish: { vignette: 0.5 } },
  { at: 'c8', d3: true, finish: { vignette: 0.5 } },
  { at: 'c9', d3: true, noFinish: true, draw(g, lt, D, S) { irLook(g, lt + 1, { clock: '01:40', room: '玄関' }); notice(g, lt - 0.2, { title: 'みまもりん', body: '玄関　動きを検知しました', time: '1:40' }); } },
  { at: 'c10', d3: true, noFinish: true, draw(g, lt, D, S) { irLook(g, lt + 3, { clock: '01:40', room: '玄関' }); } },
  { at: 'c11', d3: true, finish: { vignette: 0.5 } },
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
