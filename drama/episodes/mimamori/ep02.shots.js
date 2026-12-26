// 見守りカメラ 第2話「ゲスト」— 映像（クレイ風3D＋2Dの重ね）・効果音・BGM。3Dは drama3d/episodes/mimamori/ep02.py
import { W, H, inv } from '../../engine/core.js';
import { runEpisode } from '../../engine/player.js';
import { heads, irLook, notice, logCard, voiceMemo, badge, MM, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep02.script.js';

export function cover(g, lt = 9) {
  coverBase(g, lt, { no: 2, title: 'ゲスト', back: () => {}, face: g2 => logCard(g2, 9, { title: 'カメラを見られる人', rows: [['ゲスト', 'さくら　招待を消しました', MM.red]], hi: 0, y: 1290, h: 300 }) });
}
const amp = (S, lt, ids) => ids.some(id => lt >= S.L(id) && lt <= S.Le(id)) ? 0.6 + 0.4 * Math.abs(Math.sin(lt * 11)) : 0;
const on = (S, lt, id) => lt >= S.L(id) - 0.05 && lt < S.Le(id) + 0.25;

const SHOTS = [
  { at: 'cold', off: -0.3, d3: true, finish: { vignette: 0.55 } },
  { at: 'k2', d3: true, finish: { vignette: 0.6 }, draw(g, lt, D, S) { voiceMemo(g, lt + 0.3, { time: '1:52', amp: amp(S, lt, ['k2']) }); } },
  { at: 'k3', d3: true, finish: { vignette: 0.6 } },
  { at: 'title', d3: 'still', noSubs: true, finish: { vignette: 0.5, grainA: 0.1 }, draw(g, lt) { cover(g, lt); } },
  { at: 'a1', d3: true, finish: { vignette: 0.35 } },
  { at: 'a2', d3: true, finish: { vignette: 0.4 } },
  { at: 'a3', d3: true, finish: { vignette: 0.4 } },
  { at: 'a4', d3: true, finish: { vignette: 0.4 } },
  { at: 'a5', d3: true, finish: { vignette: 0.4 } },
  { at: 'a6', d3: true, finish: { vignette: 0.45 } },
  { at: 'a7', d3: true, finish: { vignette: 0.5 }, draw(g, lt, D, S) { voiceMemo(g, lt + 0.3, { time: '1:52', amp: amp(S, lt, ['a7', 'a8']) }); } },
  { at: 'a9', d3: true, finish: { vignette: 0.5 }, draw(g, lt, D, S) { const t = lt - S.L('a10'); if (t > -0.05) logCard(g, t + 0.05, { title: 'ゲスト　さくら', rows: [['1:53', '自分で、招待を消しました', MM.red], ['1:52', '声のメッセージ']], hi: 0, hiK: inv(0.6, 1.0, t), h: 440 }); } },
  { at: 'a11', d3: true, finish: { vignette: 0.6 } },
  { at: 'b0', d3: true, finish: { vignette: 0.45 } },
  { at: 'b1', d3: true, finish: { vignette: 0.45 } },
  { at: 'b2', d3: true, finish: { vignette: 0.45 } },
  { at: 'b3', d3: true, finish: { vignette: 0.5 } },
  { at: 'b4', d3: true, finish: { vignette: 0.55, grainA: 0.12 } },
  { at: 'b5', d3: true, finish: { vignette: 0.6 } },
  { at: 'b6', d3: true, finish: { vignette: 0.5 } },
  { at: 'b7', d3: true, finish: { vignette: 0.45 } },
  { at: 'b8', d3: true, finish: { vignette: 0.5 } },
  { at: 'b9', d3: true, finish: { vignette: 0.55 } },
  { at: 'c0', d3: true, finish: { vignette: 0.45 } },
  { at: 'c1', d3: true, finish: { vignette: 0.5 } },
  { at: 'c2', d3: true, finish: { vignette: 0.5 } },
  { at: 'c3', d3: true, finish: { vignette: 0.45 } },
  { at: 'c4', d3: true, finish: { vignette: 0.45 } },
  { at: 'c5', d3: true, finish: { vignette: 0.45 } },
  { at: 'c6', d3: true, finish: { vignette: 0.5 }, draw(g, lt, D, S) {
    if (lt >= S.L('c6') - 0.05 && lt < S.L('c8') - 0.05) logCard(g, lt - S.L('c6') + 0.05, { title: 'カメラを見られる人', rows: [['家族', 'アカリ（あなた）'], ['家族', 'タクミ'], ['ゲスト', 'さくら', MM.red]], hi: 2, hiK: inv(1.0, 1.4, lt - S.L('c6')), h: 560 });
    if (on(S, lt, 'c8') || lt >= S.L('c8')) logCard(g, lt - S.L('c8') + 0.05, { title: 'ゲスト　さくら', rows: [['最後に見た日', 'きょう 7:12', MM.red], ['見たカメラ', 'リビング']], hi: 0, hiK: inv(0.6, 1.0, lt - S.L('c8')), h: 440 });
  } },
  { at: 'c9', d3: true, finish: { vignette: 0.6 } },
  { at: 'c10', d3: true, noFinish: true, draw(g, lt, D, S) { irLook(g, lt + 3, { clock: '01:40', room: 'リビング' }); badge(g, lt - 0.8); } },
  { at: 'c11', d3: true, finish: { vignette: 0.65 } },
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
