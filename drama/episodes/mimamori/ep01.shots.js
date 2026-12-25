// 見守りカメラ 第1話「子守唄」— 映像（クレイ風3D＋2Dの重ね）・効果音・BGM
// d3: true のショットは drama3d/episodes/mimamori/ep01.py の同じ at のショットを Blender で描いたコマを下に敷く。draw は上に重ねる2D（アプリの画面・赤外線の飾り・表紙）
// 手がかり（最終話までに回収）：私が作った歌／4年前の4月9日／夫が驚かない／カメラは、消さないで／よるのママ・ないしょ／412回／リビングの棚のもう1台のカメラ
import { W, H, clamp, lerp, inv, ease, fillRR, text } from '../../engine/core.js';
import { runEpisode } from '../../engine/player.js';
import { heads, subBand, irLook, notice, logCard, voiceMemo, MM, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep01.script.js';

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 1, title: '子守唄',
    back: g2 => irLook(g2, 3.3, { clock: '01:40' }),
    face: g2 => notice(g2, 9, { body: 'ひなたのへや　声を検知しました', time: '1:40', y: 1300 }),
  });
}

const now = (S, lt, ids) => ids.find(id => lt >= S.L(id) - 0.05 && lt < S.Le(id) + 0.25);
const talkAmp = (S, lt, id) => (lt >= S.L(id) && lt <= S.Le(id)) ? 0.6 + 0.4 * Math.abs(Math.sin((lt - S.L(id)) * 11)) : 0;

const SHOTS = [
  // ── 冒頭：1フレーム目から、夜のアカリの顔（スマホの光）。通知が降りてくる
  { at: 'cold', off: -0.3, d3: true, finish: { vignette: 0.55 }, draw(g, lt, D, S) { const t = lt - S.L('k1') - 1.4; if (t > 0) notice(g, t, { body: 'ひなたのへや　声を検知しました' }); } },
  { at: 'k2', d3: true, noFinish: true, draw(g, lt) { irLook(g, lt + 1, { clock: '01:40' }); } },
  { at: 'k3', d3: true, finish: { vignette: 0.6 } },
  { at: 'title', d3: 'still', noSubs: true, finish: { vignette: 0.5, grainA: 0.1 }, draw(g, lt) { cover(g, lt); } },

  // ── 1. 1時40分
  { at: 'a1', d3: true, finish: { vignette: 0.45 } },
  { at: 'a2', d3: true, finish: { vignette: 0.45 } },
  { at: 'a3', d3: true, finish: { vignette: 0.5 } },
  { at: 'a4', d3: true, finish: { vignette: 0.55 }, draw(g, lt) { notice(g, lt + 0.05, { body: 'ひなたのへや　声を検知しました' }); } },
  { at: 'a5', d3: true, noFinish: true, draw(g, lt) { irLook(g, lt + 3, { clock: '01:40' }); } },
  { at: 'a6', d3: true, noFinish: true, draw(g, lt) { irLook(g, lt + 9, { clock: '01:40' }); } },
  { at: 'a7', d3: true, finish: { vignette: 0.6 } },
  { at: 'a8', d3: true, finish: { vignette: 0.65 } },
  { at: 'a9', d3: true, finish: { vignette: 0.6 } },
  { at: 'a10', d3: true, finish: { vignette: 0.5 } },
  { at: 'a11', d3: true, finish: { vignette: 0.5 } },
  { at: 'a12', d3: true, finish: { vignette: 0.5 } },
  { at: 'a13', d3: true, finish: { vignette: 0.55 } },
  { at: 'a14', d3: true, finish: { vignette: 0.6 } },

  // ── 2. ゲスト（中編の頭は人の顔）
  { at: 'b0', d3: true, finish: { vignette: 0.5 } },
  { at: 'b1', d3: true, finish: { vignette: 0.5 } },
  { at: 'b2', d3: true, finish: { vignette: 0.55 }, draw(g, lt, D, S) {
    const id = now(S, lt, ['b2', 'b5', 'b7']);
    if (id === 'b2') logCard(g, lt - S.L('b2'), { rows: [['1:40', '声を検知しました'], ['1:38', '話した人　ゲスト さくら', MM.red], ['1:31', '動きを検知しました']], hi: 1, hiK: inv(0.8, 1.2, lt - S.L('b2')), h: 560 });
    if (id === 'b5') logCard(g, lt - S.L('b5'), { title: 'カメラを見られる人', rows: [['家族', 'アカリ（あなた）'], ['家族', 'タクミ'], ['ゲスト', 'さくら　招待した日 2022/4/9', MM.red]], hi: 2, hiK: inv(0.8, 1.2, lt - S.L('b5')), h: 560 });
    if (id === 'b7') logCard(g, lt - S.L('b7'), { title: 'ゲスト　さくら', rows: [['招待', '2022年4月9日'], ['招待した人', 'タクミ', MM.red]], hi: 1, hiK: inv(0.6, 1.0, lt - S.L('b7')), h: 440 });
  } },
  { at: 'b9', d3: true, finish: { vignette: 0.5 } },
  { at: 'b10', d3: true, finish: { vignette: 0.5 } },
  { at: 'b11', d3: true, finish: { vignette: 0.6 } },
  { at: 'b12', d3: true, finish: { vignette: 0.6 } },

  // ── 3. よるのママ（後編の頭は人の顔）
  { at: 'c0', d3: true, finish: { vignette: 0.4 } },
  { at: 'c1', d3: true, finish: { vignette: 0.35 } },
  { at: 'c2', d3: true, finish: { vignette: 0.35 } },
  { at: 'c3', d3: true, finish: { vignette: 0.4 } },
  { at: 'c4', d3: true, finish: { vignette: 0.35 } },
  { at: 'c5', d3: true, finish: { vignette: 0.45 } },
  { at: 'c6', d3: true, finish: { vignette: 0.4 } },
  { at: 'c7', d3: true, finish: { vignette: 0.45 }, draw(g, lt, D, S) {
    const t = lt - S.L('c8'); if (t > -0.05) logCard(g, t + 0.05, { title: 'ゲスト　さくら', rows: [['話した回数', '412回', MM.red], ['はじめて', '2024年12月3日'], ['いちばん新しい', 'きのう 1:38']], hi: 0, hiK: inv(0.7, 1.1, t), h: 560 });
  } },
  { at: 'c9', d3: true, noFinish: true, draw(g, lt) { irLook(g, lt + 5, { clock: '2024/12/03 00:52', live: false }); } },
  { at: 'c10', d3: true, finish: { vignette: 0.5 } },
  { at: 'c11', d3: true, noFinish: true, draw(g, lt, D, S) { irLook(g, lt + 7, { clock: '01:52', live: false, a: 0.8 }); const t = lt - S.L('c11') + 0.6; if (t > 0) voiceMemo(g, t, { amp: talkAmp(S, lt, 'c11') }); } },
  { at: 'c12', d3: true, finish: { vignette: 0.7 } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'ping', vol: 0.7 }, { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 }, { at: 'k1', off: 1.4, type: 'ping', vol: 0.55 },
  { at: 'k2', type: 'subdrop', vol: 0.5 }, { at: 'k3', type: 'stab', vol: 0.55 }, { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a2', type: 'tap3', vol: 0.3 }, { at: 'a4', type: 'ping', vol: 0.6 }, { at: 'a5:end', off: -0.6, type: 'stab', vol: 0.6 },
  { at: 'a7', type: 'heartbeat', dur: 3, vol: 0.45 }, { at: 'a8', type: 'riser', vol: 0.4 },
  { at: 'a9', type: 'steps', vol: 0.55 }, { at: 'a10', off: 0.1, type: 'creak', vol: 0.6 }, { at: 'a10:end', off: -0.5, type: 'hit', vol: 0.6 },
  { at: 'a12:end', off: -0.2, type: 'stab', vol: 0.55 }, { at: 'a13', type: 'subdrop', vol: 0.6 }, { at: 'a14:end', off: -0.8, type: 'impact', vol: 0.7 },
  { at: 'b0', type: 'hit', vol: 0.5 }, { at: 'b2', type: 'tap3', vol: 0.35 }, { at: 'b2:end', off: -0.7, type: 'stab', vol: 0.6 },
  { at: 'b4', type: 'heartbeat', dur: 3, vol: 0.5 }, { at: 'b5:end', off: -0.8, type: 'stab', vol: 0.6 }, { at: 'b7:end', off: -0.6, type: 'hit', vol: 0.7 },
  { at: 'b9', type: 'ping', vol: 0.3 }, { at: 'b10', type: 'riser', vol: 0.4 }, { at: 'b11:end', off: -0.8, type: 'stab', vol: 0.7 }, { at: 'b12:end', off: -0.3, type: 'impact', vol: 0.8 },
  { at: 'c0', type: 'hit', vol: 0.5 }, { at: 'c4:end', off: -0.6, type: 'stab', vol: 0.6 }, { at: 'c6', type: 'heartbeat', dur: 4, vol: 0.5 },
  { at: 'c8:end', off: -0.6, type: 'subdrop', vol: 0.7 }, { at: 'c11', type: 'riser', vol: 0.45 }, { at: 'c11:end', type: 'impact', vol: 0.85 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' }, { at: 'title', mood: 'silence' }, { at: 'a1', mood: 'uneasy' }, { at: 'a7', mood: 'suspense' }, { at: 'a14:end', mood: 'silence' },
  { at: 'b0', mood: 'tension' }, { at: 'b1', mood: 'uneasy' }, { at: 'b4', mood: 'suspense' }, { at: 'b12:end', mood: 'silence' },
  { at: 'c0', mood: 'uneasy' }, { at: 'c5', mood: 'suspense' }, { at: 'c10', mood: 'thriller' }, { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
