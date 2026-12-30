// 見守りカメラ 第1話「子守唄」— 映像（2Dイラスト）・効果音・BGM
// 手がかり（最終話までに回収）：私が作った歌／4年前の4月9日／夫が驚かない／カメラは、消さないで／よるのママ・ないしょ／412回／リビングの棚のもう1台のカメラ
import { W, H, clamp, lerp, inv, ease, fillRR, text, cam, vgrad, line, glow } from '../../engine/core.js';
import { runEpisode } from '../../engine/player.js';
import { kidRoom, camShelf, livingM, diningM, breakRoom } from '../../engine/mimamorisets.js';
import { P, figure, faceS, backView, sleepHead, heads, subBand, irLook, notice, logCard, voiceMemo, MM, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep01.script.js';

const pan = (g, lt, D0, a, b, draw) => { const k = ease(clamp(lt / Math.max(D0, 0.1))); g.save(); cam(g, { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), z: lerp(a[2], b[2], k) }); draw(g); g.restore(); };
const liv = { back: g => livingM(g, { lamp: 0.3 }), night: 0.25, glow: 1, lightFrom: 'right' };
const kid = { back: g => kidRoom(g, { bed: 'sit', star: 1 }), night: 0.2 };
const din = { back: g => diningM(g), lightFrom: 'right' };
const work = { back: g => breakRoom(g), lightFrom: 'left' };
const A = (o = {}, ids = []) => (g, lt, D, S) => faceS(g, lt, D, S, 'akari', ids, { ...liv, eyes: 'wide', brow: 0.3, ...o });
const T = (o = {}, ids = []) => (g, lt, D, S) => faceS(g, lt, D, S, 'takumi', ids, { ...work, eyes: 'narrow', brow: 0.2, ...o });
const Hn = (o = {}, ids = []) => (g, lt, D, S) => faceS(g, lt, D, S, 'hinata', ids, { ...din, mouth: 'smile', ...o });
// ベッドの上に座っているひなた（腰から下は布団の中。立って見えないように、布団を体の前に重ねる）
const kidSit = (g, lt) => { g.save(); g.beginPath(); g.rect(-300, -300, W + 600, 1330); g.clip(); figure(g, P.hinata, { x: 400, y: 1212, s: 1.15, arms: [12, -6, 12, -6], turn: -0.5, look: -0.6, lookY: -0.8, mouth: 'smile', shadow: false, t: lt }); g.restore();
  g.beginPath(); g.moveTo(230, 1040); g.quadraticCurveTo(400, 965, 540, 1030); g.lineTo(540, 1180); g.lineTo(230, 1180); g.closePath(); g.fillStyle = '#6a5a30'; g.fill(); };
// 赤外線の画面：ベッドの横に座る女（後ろ姿）と、寝ているひなた
const feed = (o = {}) => (g, lt, D) => { pan(g, lt, D, [540, 900, o.z0 || 1.0], [o.x1 || 520, 900, o.z1 || 1.12], g2 => kidRoom(g2, { t: lt, bed: o.bed || 'sleep', cam: 0, star: 0.4,
  drawBed: g3 => { if ((o.bed || 'sleep') === 'sleep') sleepHead(g3, 190, 850, 1); },
  draw: g3 => { if (o.woman !== false) backView(g3, 420, 1180, 1.1, 'sakura', { lean: -0.12 + Math.sin(lt * 1.6) * 0.04, arm: 0.6 }); if (o.bed === 'sit') kidSit(g3, lt); } })); irLook(g, lt + (o.off || 0), { clock: o.clock || '01:40', live: o.live !== false }); };
// アカリがソファでスマホを見る（広め）
const sofa = (z0, z1, x = 540) => (g, lt, D) => pan(g, lt, D, [x, 900, z0], [x, 900, z1], g2 => livingM(g2, { lamp: 0.5, draw: g3 => figure(g3, P.akari, { x: 600, y: 1180, s: 1.0, arms: [40, 70, 40, 70], phone: true, lookY: 1, t: lt }) }));

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 1, title: '子守唄',
    back: g2 => { kidRoom(g2, { bed: 'sleep', cam: 0, star: 0.4, drawBed: g3 => sleepHead(g3, 190, 850, 1), draw: g3 => backView(g3, 420, 1180, 1.1, 'sakura', { lean: -0.12, arm: 0.6 }) }); irLook(g2, 3.3, { clock: '01:40' }); },
    face: g2 => notice(g2, 9, { body: 'ひなたのへや　声を検知しました', time: '1:40', y: 1300 }),
  });
}

const now = (S, lt, ids) => ids.find(id => lt >= S.L(id) - 0.05 && lt < S.Le(id) + 0.25);
const talkAmp = (S, lt, id) => (lt >= S.L(id) && lt <= S.Le(id)) ? 0.6 + 0.4 * Math.abs(Math.sin((lt - S.L(id)) * 11)) : 0;

const SHOTS = [
  // ── 冒頭：1フレーム目から、夜のアカリの顔（スマホの光）。通知が降りてくる
  { at: 'cold', off: -0.3, finish: { vignette: 0.55 }, draw(g, lt, D, S) { A({ eyes: 'normal', brow: 0.1, z0: 1.0, z1: 1.08 })(g, lt, D, S); const t = lt - S.L('k1') - 1.4; if (t > 0) notice(g, t, { body: 'ひなたのへや　声を検知しました' }); } },
  { at: 'k2', noFinish: true, draw: feed({ off: 1 }) },
  { at: 'k3', finish: { vignette: 0.6 }, draw: A({ z0: 1.08, z1: 1.16 }, ['k3']) },
  { at: 'title', noSubs: true, finish: { vignette: 0.5, grainA: 0.1 }, draw(g, lt) { cover(g, lt); } },

  // ── 1. 1時40分
  { at: 'a1', finish: { vignette: 0.45 }, draw: sofa(1.0, 1.08) },
  { at: 'a2', finish: { vignette: 0.45 }, draw(g, lt, D) { pan(g, lt, D, [540, 500, 1.2], [620, 520, 1.35], g2 => livingM(g2, { lamp: 0.5, clock: [1, 38] })); } },
  { at: 'a3', finish: { vignette: 0.5 }, draw: A({ eyes: 'narrow', brow: 0, z0: 1.0, z1: 1.05 }) },
  { at: 'a4', finish: { vignette: 0.55 }, draw(g, lt, D, S) { A({ eyes: 'normal', z0: 1.04, z1: 1.1 })(g, lt, D, S); notice(g, lt + 0.05, { body: 'ひなたのへや　声を検知しました' }); } },
  { at: 'a5', noFinish: true, draw: feed({ off: 3, z0: 1.0, z1: 1.18 }) },
  { at: 'a6', noFinish: true, draw: feed({ off: 9, z0: 1.25, z1: 1.4, x1: 470 }) },
  { at: 'a7', finish: { vignette: 0.6 }, draw: A({ eyes: 'wide', brow: 0.5, z0: 1.05, z1: 1.12 }) },
  { at: 'a8', finish: { vignette: 0.65 }, draw: A({ eyes: 'wide', brow: 0.6, z0: 1.2, z1: 1.35 }) },
  { at: 'a9', finish: { vignette: 0.6 }, draw(g, lt, D, S) { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#2a2632'], [1, '#0a090e']]); fillRR(g, 380, 260, 320, 900, 8, '#d8d2c6'); glow(g, 540, 300, 500, 'rgba(255,214,160,1)', 0.3); const k = clamp(lt / D); g.save(); cam(g, { x: 540, y: 900 + Math.sin(lt * 18) * 6, z: lerp(1.0, 1.5, k) }); figure(g, P.akari, { x: 540, y: 1500, s: 1.3, arms: [30, 40, 30, 40], walk: lt * 2.4, t: lt }); g.restore(); } },
  { at: 'a10', finish: { vignette: 0.5 }, draw(g, lt, D) { pan(g, lt, D, [540, 900, 1.0], [540, 900, 1.06], g2 => kidRoom(g2, { bed: 'empty', door: clamp(lt / 0.6), star: 1, draw: g3 => { if (lt > 0.3) { g3.save(); g3.globalAlpha = clamp((lt - 0.3) / 0.4); g3.filter = 'brightness(0.35)'; figure(g3, P.akari, { x: 70, y: 1300, s: 1.05, arms: [20, 10, 30, 60], t: lt }); g3.restore(); } } })); } },
  { at: 'a11', finish: { vignette: 0.5 }, draw(g, lt, D) { const k = ease(clamp(lt / D / 0.45)); g.save(); cam(g, { x: lerp(850, 300, k), y: lerp(400, 950, k), z: lerp(2.4, 1.3, k) }); kidRoom(g, { bed: 'sit', door: 1, star: 1, drawBed: null, draw: g2 => kidSit(g2, lt) }); g.restore(); } },
  { at: 'a12', finish: { vignette: 0.5 }, draw: Hn({ back: g => kidRoom(g, { bed: 'sit', door: 1 }), night: 0.25, eyes: 'normal', look: -0.7, lookY: -0.8, lightFrom: 'left' }, ['a12']) },
  { at: 'a13', finish: { vignette: 0.55 }, draw(g, lt, D) { pan(g, lt, D, [540, 820, 1.0], [540, 800, 1.12], g2 => camShelf(g2, { t: lt, look: 0.3 })); } },
  { at: 'a14', finish: { vignette: 0.6 }, draw(g, lt, D) { pan(g, lt, D, [540, 900, 1.3], [540, 950, 1.7], g2 => camShelf(g2, { t: lt })); } },

  // ── 2. ゲスト（中編の頭は人の顔）
  { at: 'b0', finish: { vignette: 0.5 }, draw: A({ ...kid, eyes: 'wide', brow: 0.4, look: -0.6, lookY: -0.6, glow: 0, z0: 1.0, z1: 1.06 }) },
  { at: 'b1', finish: { vignette: 0.5 }, draw: A({ ...kid, eyes: 'narrow', glow: 1, z0: 1.0, z1: 1.04 }) },
  { at: 'b2', finish: { vignette: 0.55 }, draw(g, lt, D, S) {
    A({ ...kid, eyes: 'normal', brow: 0.3, glow: 1, z0: 1.0, z1: 1.08 }, ['b3'])(g, lt, D, S);
    const id = now(S, lt, ['b2', 'b5', 'b7']);
    if (id === 'b2') logCard(g, lt - S.L('b2'), { rows: [['1:40', '声を検知しました'], ['1:38', '話した人　ゲスト さくら', MM.red], ['1:31', '動きを検知しました']], hi: 1, hiK: inv(0.8, 1.2, lt - S.L('b2')), h: 560 });
    if (id === 'b5') logCard(g, lt - S.L('b5'), { title: 'カメラを見られる人', rows: [['家族', 'アカリ（あなた）'], ['家族', 'タクミ'], ['ゲスト', 'さくら　招待した日 2022/4/9', MM.red]], hi: 2, hiK: inv(0.8, 1.2, lt - S.L('b5')), h: 560 });
    if (id === 'b7') logCard(g, lt - S.L('b7'), { title: 'ゲスト　さくら', rows: [['招待', '2022年4月9日'], ['招待した人', 'タクミ', MM.red]], hi: 1, hiK: inv(0.6, 1.0, lt - S.L('b7')), h: 440 });
  } },
  { at: 'b9', finish: { vignette: 0.5 }, draw: A({ ...kid, eyes: 'normal', brow: 0.4, glow: 0.4, z0: 1.0, z1: 1.05 }, ['b9']) },
  { at: 'b10', finish: { vignette: 0.5 }, draw: T({ z0: 1.0, z1: 1.05, look: 0.4 }, ['b10']) },
  { at: 'b11', finish: { vignette: 0.6 }, draw: A({ ...kid, eyes: 'wide', brow: 0.6, glow: 0.4, z0: 1.1, z1: 1.2 }) },
  { at: 'b12', finish: { vignette: 0.6 }, draw: T({ eyes: 'normal', brow: 0.4, z0: 1.12, z1: 1.22 }, ['b12']) },

  // ── 3. よるのママ（後編の頭は人の顔）
  { at: 'c0', finish: { vignette: 0.4 }, draw: A({ ...din, eyes: 'narrow', brow: 0.4, glow: 0, z0: 1.0, z1: 1.05 }) },
  { at: 'c1', finish: { vignette: 0.35 }, draw(g, lt, D) { pan(g, lt, D, [540, 960, 1.0], [540, 960, 1.06], g2 => diningM(g2, { draw: g3 => { figure(g3, P.akari, { x: 330, y: 1500, s: 1.05, arms: [20, 30, 20, 30], turn: 0.3, t: lt }); figure(g3, P.hinata, { x: 780, y: 1430, s: 1.15, arms: [30, 60, 30, 60], turn: -0.4, mouth: 'smile', t: lt }); } })); } },
  { at: 'c2', finish: { vignette: 0.35 }, draw: Hn({ eyes: 'normal', look: -0.5 }, ['c2']) },
  { at: 'c3', finish: { vignette: 0.4 }, draw: A({ ...din, eyes: 'normal', brow: 0.4, look: 0.6, glow: 0 }, ['c3']) },
  { at: 'c4', finish: { vignette: 0.35 }, draw: Hn({ eyes: 'normal', look: -0.5, z0: 1.04, z1: 1.1 }, ['c4']) },
  { at: 'c5', finish: { vignette: 0.45 }, draw: A({ ...din, eyes: 'wide', brow: 0.5, look: 0.4, glow: 0, z0: 1.05, z1: 1.14 }) },
  { at: 'c6', finish: { vignette: 0.4 }, draw: Hn({ eyes: 'narrow', look: -0.6, z0: 1.06, z1: 1.14 }, ['c6']) },
  { at: 'c7', finish: { vignette: 0.45 }, draw(g, lt, D, S) {
    A({ ...din, eyes: 'narrow', glow: 0.6 })(g, lt, D, S);
    const t = lt - S.L('c8'); if (t > -0.05) logCard(g, t + 0.05, { title: 'ゲスト　さくら', rows: [['話した回数', '412回', MM.red], ['はじめて', '2024年12月3日'], ['最後', '今日 1:52']], hi: 0, hiK: inv(0.7, 1.1, t), h: 560 });
  } },
  { at: 'c9', noFinish: true, draw: feed({ bed: 'sit', woman: false, off: 5, clock: '2024/12/03 00:52', live: false }) },
  { at: 'c10', finish: { vignette: 0.5 }, draw: A({ ...din, eyes: 'wide', brow: 0.4, glow: 0.6, z0: 1.05, z1: 1.12 }) },
  { at: 'c11', noFinish: true, draw(g, lt, D, S) { feed({ woman: false, off: 7, clock: '01:52', live: false })(g, lt, D); const t = lt - S.L('c11') + 0.6; if (t > 0) voiceMemo(g, t, { amp: talkAmp(S, lt, 'c11') }); } },
  { at: 'c12', finish: { vignette: 0.7 }, draw: A({ ...din, eyes: 'wide', brow: 0.6, glow: 0.6, z0: 1.15, z1: 1.35 }) },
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
