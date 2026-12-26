// 家計簿 第2話「給料日」— 映像・効果音・BGM
// 手がかり（絵だけ）：義母の荒れた手とばんそうこう（第4話）／夫の上着の紙の時刻 12:08／3月31日
import { clamp, lerp, inv, ease, fillRR, cam, text, tag } from '../../engine/core.js';
import { mood, figure } from '../../engine/noir.js';
import { callView } from '../../engine/okihaisets.js';
import { KB, livingK, tableTop, room2, genkan2, hiddenPaper, tabletBig, passbook, atmIn, jacketChair, atmSlip, bathDoor, officeBldg, closedDoor, genkanAsa, suitBack, winterRoad } from '../../engine/kakeibosets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, heads, subBand, phone, sachiS, faceS, suitS, kidS, tokiS, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep02.script.js';

const rm = { back: g => room2(g, { dim: 0.45, futon: 0 }), bgA: '#4a463e', bgB: '#22211a' };
const gk = { back: g => genkan2(g, { open: 1 }) };
const nightL = { back: g => { livingK(g, { lamp: 0.45 }); g.fillStyle = 'rgba(8,8,20,.35)'; g.fillRect(-300, -300, 1680, 2520); } };
const liv = { back: g => livingK(g) };
const livDay = { back: g => livingK(g, { day: 1 }), bgA: '#d8cfc4', bgB: '#94887c' };
const day = { back: g => officeBldg(g), bgA: '#a4b6c6', bgB: '#e0e2de' };
const hall = { back: g => closedDoor(g), bgA: '#8e9298', bgB: '#4c4e54' };
const asa = { back: g => genkanAsa(g, { clock: 0 }) };
const card = (g, lt, a1, a2, t0 = 0.2) => { const a = inv(t0, t0 + 0.3, lt); g.save(); g.globalAlpha = a; fillRR(g, 230, 180, 620, 130, 20, 'rgba(10,12,18,.88)'); text(g, a1, 540, 230, { size: 48, color: '#fff' }); text(g, a2, 540, 282, { size: 30, color: '#e4d6fa' }); g.restore(); };
const lab = (g, lt, s, y = 230, o = {}) => tag(g, s, 540, y, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.3, 0.6, lt), ...o });
const pan = (g, lt, D0, a, b, draw) => { const k = ease(clamp(lt / Math.max(D0, 0.1))); g.save(); cam(g, { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), z: lerp(a[2], b[2], k) }); draw(g); g.restore(); };

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 2, title: '給料日',
    back: g2 => { genkanAsa(g2, { open: 0.9, clock: 0 }); },
    face: g2 => {
      fillRR(g2, 140, 1260, 800, 84, 42, 'rgba(0,0,0,.7)'); text(g2, '夫の給料が、おかしい', 540, 1304, { size: 44, color: '#fff' });
      g2.save(); g2.shadowColor = 'rgba(0,0,0,.6)'; g2.shadowBlur = 30; fillRR(g2, 130, 1380, 820, 290, 28, '#fff'); g2.restore(); fillRR(g2, 130, 1380, 22, 290, 11, KB.plus);
      text(g2, '毎月25日', 190, 1432, { size: 32, color: KB.sub, align: 'left' });
      text(g2, '給料', 190, 1522, { size: 78, color: KB.text, align: 'left', weight: 900 }); text(g2, '+312,000円', 900, 1522, { size: 78, color: KB.plus, align: 'right', weight: 900 });
      text(g2, '入れた人　？', 190, 1618, { size: 42, color: KB.red, align: 'left', weight: 900 });
    },
  });
}

const SHOTS = [
  // ── 冒頭：1フレーム目から、義母の顔
  { at: 'cold', off: -0.3, finish: { vignette: 0.6 }, draw(g, lt, D0, S) { tokiS(g, lt, 1, S, [], { ...gk, look: 0, z0: 1.1, z1: 1.1 }); } },
  { at: 'k1', finish: { vignette: 0.6 }, draw(g, lt, D0, S) {
    if (lt < D0 * 0.42) { tokiS(g, lt, D0, S, [], { ...gk, look: 0, z0: 1.1, z1: 1.24 }); lab(g, 9, '夫の母親', 230, { bg: KB.enji }); }
    else pan(g, lt - D0 * 0.42, D0 * 0.58, [440, 900, 1.25], [560, 900, 1.05], g2 => room2(g2, { t: lt, dim: 0.3 }));
  } },
  { at: 'k2', finish: { vignette: 0.68 }, draw(g, lt, D0, S) { tokiS(g, lt, D0, S, ['k2'], { ...gk, look: 0, brow: 0.55, z0: 1.18, z1: 1.32 }); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. 2号室で、義母と
  { at: 'a1', draw(g, lt, D0, S) { sachiS(g, lt, D0, S, ['a1'], { ...rm, eyes: 'wide', brow: -0.5, look: 0.4 }); card(g, lt, '高瀬サチ（35）', 'ひより荘　2号室で'); } },
  { at: 'a2', draw(g, lt, D0, S) { tokiS(g, lt, D0, S, ['a2'], { ...rm, look: -0.3 }); lab(g, lt, '夫の母　高瀬トキコ（67）', 230, { bg: KB.enji, alpha: inv(0, 0.25, lt) }); } },
  { at: 'a3', draw(g, lt, D0, S) { sachiS(g, lt, D0, S, ['a3'], { ...rm, eyes: 'normal', brow: -0.6, look: 0.4, z0: 1.05, z1: 1.1 }); } },
  { at: 'a4', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { const k = S.Le('a4') * 0.45; if (lt < k) tokiS(g, lt, D0, S, ['a4'], { ...rm, look: -0.2, z0: 1.06, z1: 1.12 }); else { pan(g, lt - k, D0 - k, [540, 800, 1.0], [540, 850, 1.08], g2 => hiddenPaper(g2, { t: lt, sign: inv(k + 0.1, D0, lt) })); lab(g, 9, '3月の、ある日', 150); subBand(g, 0.7); } } },
  { at: 'a5', finish: { vignette: 0.6 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 740, 1.12], [540, 660, 1.18], g2 => hiddenPaper(g2, { t: lt, sign: 1, off: ease(inv(D0 * 0.55, D0 * 0.85, lt)) })); subBand(g, 0.8); } },
  { at: 'a6', draw(g, lt, D0, S) { sachiS(g, lt, D0, S, ['a6'], { ...rm, eyes: 'wide', brow: -0.6, look: 0.3, z0: 1.08, z1: 1.14 }); } },
  { at: 'a7', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { tokiS(g, lt, D0, S, ['a7'], { ...rm, look: 0, brow: 0.45, z0: 1.12, z1: 1.22 }); } },
  { at: 'a8', draw(g, lt, D0) { pan(g, lt, D0, [400, 900, 1.2], [520, 900, 1.05], g2 => tableTop(g2, { t: lt })); lab(g, lt, '毎月25日'); } },
  { at: 'a9', finish: { vignette: 0.65 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 900, 1.0], [560, 820, 1.1], g2 => tabletBig(g2, { t: lt, typed: inv(D0 * 0.08, D0 * 0.6, lt), press: inv(D0 * 0.62, D0 * 0.82, lt) })); subBand(g, 0.75); } },
  { at: 'a10', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { tokiS(g, lt, D0, S, ['a10'], { ...rm, look: 0, brow: 0.2, eyes: 'normal', z0: 1.08, z1: 1.16 }); } },
  { at: 'a11', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { sachiS(g, lt, D0, S, ['a11'], { ...rm, eyes: 'wide', brow: -0.8, look: 0.2, z0: 1.1, z1: 1.16 }); } },
  { at: 'a12', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { tokiS(g, lt, D0, S, ['a12'], { ...rm, look: 0, brow: 0.6, z0: 1.18, z1: 1.36 }); mood(g, { dark: 0.45 * inv(S.Le('a12'), D0, lt) }); } },

  // ── 中編の頭（人の顔から）
  { at: 'b0', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { if (lt < D0 * 0.45) sachiS(g, lt, D0, S, [], { ...nightL, eyes: 'wide', brow: -0.6, look: 0.2, z0: 1.08, z1: 1.16 }); else { tokiS(g, lt - D0 * 0.45, D0 * 0.55, S, [], { ...rm, look: 0, brow: 0.5, z0: 1.12, z1: 1.22 }); } } },

  // ── 2. 通帳と、上着
  { at: 'b1', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { if (lt < D0 * 0.6) { pan(g, lt, D0 * 0.6, [540, 860, 1.0], [540, 760, 1.12], g2 => bathDoor(g2, { t: lt })); lab(g, lt, 'その夜'); } else pan(g, lt - D0 * 0.6, D0 * 0.4, [540, 960, 1.0], [540, 900, 1.04], g2 => passbook(g2, { t: lt })); subBand(g, 0.7); } },
  { at: 'b2', finish: { vignette: 0.5 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 900, 1.0], [540, 880, 1.06], g2 => passbook(g2, { t: lt, hiAmt: inv(D0 * 0.25, D0 * 0.35, lt) })); subBand(g, 0.8); } },
  { at: 'b3', finish: { vignette: 0.55 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 880, 1.02], [540, 820, 1.08], g2 => passbook(g2, { t: lt, hiCo: inv(D0 * 0.3, D0 * 0.42, lt) })); subBand(g, 0.8); } },
  { at: 'b4', finish: { vignette: 0.65 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 860, 1.06], [545, 960, 1.09], g2 => passbook(g2, { t: lt, hiCash: inv(D0 * 0.35, D0 * 0.42, lt) })); subBand(g, 0.8); } },
  { at: 'b5', finish: { vignette: 0.6 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 900, 1.0], [540, 840, 1.08], g2 => atmIn(g2, { t: lt, k: inv(D0 * 0.2, D0 * 0.85, lt) })); subBand(g, 0.7); } },
  { at: 'b6', finish: { vignette: 0.65 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 900, 1.0], [680, 800, 1.35], g2 => jacketChair(g2, { t: lt, slip: inv(D0 * 0.5, D0 * 0.85, lt) })); subBand(g, 0.6); } },
  { at: 'b7', finish: { vignette: 0.6 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 860, 1.0], [540, 820, 1.08], g2 => atmSlip(g2, { t: lt, hiDate: lt < D0 * 0.4 ? inv(0.1, 0.3, lt) : 0, hi: inv(D0 * 0.45, D0 * 0.52, lt) })); subBand(g, 0.8); } },
  { at: 'b8', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { sachiS(g, lt, D0, S, [], { ...nightL, eyes: 'wide', brow: -0.8, look: 0, mouth: 'open', z0: 1.12, z1: 1.28 }); } },
  { at: 'b9', finish: { vignette: 0.75 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 820, 1.05], [540, 740, 1.2], g2 => bathDoor(g2, { t: lt, light: lt < 0.25 ? 1 : 0, steam: 0 })); } },
  { at: 'b10', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { const e = S.Le('b10'); if (lt < S.L('b10') + 0.55) sachiS(g, lt, 0.6, S, [], { ...nightL, eyes: 'wide', brow: -0.8, look: 0.9, mouth: 'open', z0: 1.2, z1: 1.24 }); else faceS(g, lt, D0, S, 'yuujiP', ['b10'], { ...nightL, eyes: 'normal', brow: 0.1, mouth: 'line', look: 0, z0: 1.06, z1: 1.26 }); mood(g, { dark: 0.6 * inv(e + 0.1, D0, lt) }); } },

  // ── 後編の頭（人の顔から）
  { at: 'c0', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { if (lt < D0 * 0.55) faceS(g, lt, D0, S, 'yuujiP', [], { ...nightL, eyes: 'normal', brow: 0.1, look: 0, z0: 1.08, z1: 1.18 }); else pan(g, lt - D0 * 0.55, D0 * 0.45, [540, 860, 1.04], [540, 840, 1.12], g2 => atmSlip(g2, { t: lt, hi: 1 })); subBand(g, lt < D0 * 0.55 ? 0 : 0.8); } },

  // ── 3. 会社
  { at: 'c1', draw(g, lt, D0, S) { sachiS(g, lt, D0, S, ['c1'], { ...nightL, eyes: 'normal', brow: -0.5, look: 0.5, mouth: 'smile', sweat: lt + 0.01 }); } },
  { at: 'c2', draw(g, lt, D0, S) { kidS(g, lt, D0, S, ['c2'], { ...liv, eyes: 'normal', brow: -0.05, mouth: 'smile', look: -0.4 }); card(g, lt, '高瀬ハナ（6）', 'サチとユウジの娘', 0.05); } },
  { at: 'c3', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { const e = S.Le('c3'); faceS(g, lt, D0, S, 'yuujiP', ['c3'], { ...liv, eyes: lt > e - 0.1 ? 'narrow' : 'normal', brow: lt > e - 0.1 ? -0.5 : -0.2, mouth: lt > e - 0.1 ? 'line' : 'smile', look: lt > e - 0.1 ? 0.7 : 0.3, z0: 1.03, z1: 1.14 }); } },
  { at: 'c4', draw(g, lt, D0, S) { if (lt < D0 * 0.5) sachiS(g, lt, D0, S, [], { ...livDay, eyes: 'normal', brow: -0.5, look: -0.2, z0: 1.04, z1: 1.1 }); else phone(g, lt - D0 * 0.5, D0 * 0.5, (p, w, h) => callView(p, w, h, { t: lt, name: 'ミナト商会', sub: '発信中', av: '社', col: KB.app }), { z0: 1.0, z1: 1.05 }); } },
  { at: 'c5', finish: { vignette: 0.68 }, draw(g, lt, D0, S) { if (lt < D0 * 0.5) phone(g, lt, D0, (p, w, h) => callView(p, w, h, { t: lt, name: 'ミナト商会', sub: '通話中', av: '社', col: KB.app }), { y: lerp(960, 900, lt / D0), z0: 1.05, z1: 1.14 }); else sachiS(g, lt - D0 * 0.5, D0 * 0.5, S, [], { ...livDay, eyes: 'wide', brow: -0.7, look: -0.1, mouth: 'open', z0: 1.1, z1: 1.24 }); } },
  { at: 'c6', finish: { vignette: 0.5 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 900, 1.0], [520, 660, 1.3], g2 => officeBldg(g2, { t: lt, hi: inv(D0 * 0.55, D0 * 0.68, lt) })); subBand(g, 0.6); } },
  { at: 'c7', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { const k = D0 * 0.86; pan(g, lt, k, [540, 860, 1.0], [540, 760, 1.2], g2 => closedDoor(g2, { t: lt, hi: inv(D0 * 0.45, D0 * 0.55, lt) })); subBand(g, 0.8); } },
  { at: 'c8', finish: { vignette: 0.72 }, draw(g, lt, D0, S) { sachiS(g, lt, D0, S, [], { ...hall, eyes: 'wide', brow: -0.8, look: 0.3, mouth: 'line', z0: 1.08, z1: 1.22 }); mood(g, { dark: 0.3 * inv(S.Le('c8'), D0, lt) }); } },

  // ── 4. 引き
  { at: 'd1', draw(g, lt, D0) { pan(g, lt, D0, [700, 740, 1.15], [860, 560, 1.7], g2 => genkanAsa(g2, { t: lt })); lab(g, lt, '朝 7:40'); } },
  { at: 'd2', draw(g, lt, D0, S) { suitS(g, lt, D0, S, ['d2'], { ...asa, eyes: 'normal', brow: -0.2, mouth: 'smile', look: -0.2 }); } },
  { at: 'd3', draw(g, lt, D0, S) { kidS(g, lt, D0, S, ['d3'], { ...asa, eyes: 'normal', brow: -0.05, mouth: 'smile', look: 0.2, z0: 1.04, z1: 1.1 }); } },
  { at: 'd4', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { if (lt < D0 * 0.6) pan(g, lt, D0 * 0.6, [540, 860, 1.0], [540, 820, 1.1], g2 => genkanAsa(g2, { t: lt, open: inv(0, 0.7, lt), clock: 1, draw: g3 => suitBack(g3, 600, lerp(1190, 1150, inv(0.4, D0 * 0.6, lt)), lerp(1.05, 0.9, inv(0.4, D0 * 0.6, lt)), { t: lt }) })); else sachiS(g, lt - D0 * 0.6, D0 * 0.4, S, [], { ...asa, eyes: 'wide', brow: -0.7, look: 0.2, mouth: 'line', z0: 1.12, z1: 1.2 }); } },
  { at: 'd5', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { pan(g, lt, D0, [540, 900, 1.0], [540, 900, 1.12], g2 => winterRoad(g2, { t: lt, k: clamp(lt / D0) })); mood(g, { dark: 0.15 + 0.75 * inv(S.Le('d5') + 0.3, D0, lt) }); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'hit', vol: 0.6 }, { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 }, { at: 'k1', off: 1.6, type: 'stab', vol: 0.5 },
  { at: 'k2', type: 'subdrop', vol: 0.6 }, { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a4:end', off: -1.2, type: 'rustle', vol: 0.5 }, { at: 'a5:end', off: -0.7, type: 'stab', vol: 0.6 }, { at: 'a7:end', off: -0.6, type: 'hit', vol: 0.6 },
  { at: 'a9', type: 'tap3', vol: 0.5 }, { at: 'a9', off: 1.0, type: 'tap3', vol: 0.5 }, { at: 'a9:end', off: -0.7, type: 'stab', vol: 0.7 },
  { at: 'a12', type: 'riser', vol: 0.45 }, { at: 'a12:end', off: -0.2, type: 'impact', vol: 0.7 },
  { at: 'b0', type: 'hit', vol: 0.5 }, { at: 'b1', type: 'faucet', dur: 3, vol: 0.25 }, { at: 'b2', type: 'rustle', vol: 0.4 }, { at: 'b4', type: 'heartbeat', dur: 3, vol: 0.5 }, { at: 'b4:end', off: -0.6, type: 'stab', vol: 0.7 },
  { at: 'b6:end', off: -0.7, type: 'rustle', vol: 0.6 }, { at: 'b7', type: 'riser', vol: 0.4 }, { at: 'b8:end', off: -0.6, type: 'hit', vol: 0.8 },
  { at: 'b9', type: 'drips', dur: 2, vol: 0.4 }, { at: 'b10', type: 'subdrop', vol: 0.7 }, { at: 'b10:end', type: 'impact', vol: 0.7 },
  { at: 'c0', type: 'hit', vol: 0.5 }, { at: 'c4:end', off: -0.7, type: 'dial', vol: 0.4 }, { at: 'c5:end', off: -0.8, type: 'stab', vol: 0.6 },
  { at: 'c6', type: 'steps', vol: 0.45 }, { at: 'c6:end', off: -0.6, type: 'hit', vol: 0.5 }, { at: 'c7', off: 0.2, type: 'rustle', vol: 0.4 }, { at: 'c7:end', off: -1.0, type: 'impact', vol: 0.8 }, { at: 'c8', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'd1', type: 'clock', dur: 2, vol: 0.5 }, { at: 'd4', type: 'creak', vol: 0.45 }, { at: 'd5', type: 'steps', vol: 0.4 }, { at: 'd5:end', type: 'impact', vol: 0.8 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' }, { at: 'title', mood: 'silence' }, { at: 'a1', mood: 'uneasy' }, { at: 'a7', mood: 'suspense' }, { at: 'a12:end', mood: 'silence' },
  { at: 'b0', mood: 'tension' }, { at: 'b1', mood: 'uneasy' }, { at: 'b4', mood: 'suspense' }, { at: 'b8:end', mood: 'silence' },
  { at: 'c0', mood: 'uneasy' }, { at: 'c4', mood: 'suspense' }, { at: 'c7:end', mood: 'silence' }, { at: 'd1', mood: 'calm' }, { at: 'd4', mood: 'thriller' }, { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
