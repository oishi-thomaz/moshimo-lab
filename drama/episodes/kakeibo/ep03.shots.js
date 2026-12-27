// 家計簿 第3話「この家」— 映像・効果音・BGM
// 手がかり（絵だけ）：夫が渡したのは、自分の 家 の鍵（第4・5話）／洗ったお弁当箱と紫の包み（第5話）
import { clamp, lerp, inv, ease, fillRR, cam, text, tag } from '../../engine/core.js';
import { mood, figure } from '../../engine/noir.js';
import { KB, dayView, livingK, room2, genkanAsa, suitBack, winterRoad, parkHill, bentoLap, keyHand, gardenDay, gardenIn, curtainPeek, homeFront, soldSalary, dinnerCold, bentoEntry, doorstepBento, genkanYoru } from '../../engine/kakeibosets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, heads, subBand, phone, sachiS, faceS, suitS, kidS, tokiS, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep03.script.js';

const park = { back: g => parkHill(g, { man: 0, sun: 1 }) };
const parkAm = { back: g => parkHill(g, { man: 0, sun: 0.2 }) };
const gd = { back: g => gardenDay(g) };
const nightL = { back: g => { livingK(g, { lamp: 0.45 }); g.fillStyle = 'rgba(8,8,20,.35)'; g.fillRect(-300, -300, 1680, 2520); } };
const dark = { back: g => { livingK(g, { lamp: 0, day: 1 }); g.fillStyle = 'rgba(16,12,30,.6)'; g.fillRect(-300, -300, 1680, 2520); curtainPeek(g, { open: 1.1 }); } };
const card = (g, lt, a1, a2, t0 = 0.2) => { const a = inv(t0, t0 + 0.3, lt); g.save(); g.globalAlpha = a; fillRR(g, 230, 180, 620, 130, 20, 'rgba(10,12,18,.88)'); text(g, a1, 540, 230, { size: 48, color: '#fff' }); text(g, a2, 540, 282, { size: 30, color: '#e4d6fa' }); g.restore(); };
const lab = (g, lt, s, y = 230, o = {}) => tag(g, s, 540, y, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.3, 0.6, lt), ...o });
const pan = (g, lt, D0, a, b, draw) => { const k = ease(clamp(lt / Math.max(D0, 0.1))); g.save(); cam(g, { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), z: lerp(a[2], b[2], k) }); draw(g); g.restore(); };
const onna = (g, lt, D0, S, ids, o = {}) => faceS(g, lt, D0, S, 'onna', ids, { ...gd, mouth: 'smile', brow: -0.1, ...o });
const otoko = (g, lt, D0, S, ids, o = {}) => faceS(g, lt, D0, S, 'otoko', ids, { ...gd, mouth: 'smile', brow: -0.1, ...o });
// 庭の2人（全身）。point＝男の人が2階をさす
const pair = (t, { point = 0, near = 0 } = {}) => g => {
  figure(g, P.onna, { x: near ? 410 : 330, y: 1190, s: 1.0, arms: [26, 34, 10, 6], turn: 0.4, mouth: 'smile', look: 0.6, t });
  figure(g, P.otoko, { x: near ? 700 : 800, y: 1200, s: 1.0, arms: point ? [150, 10, 8, 4] : [34, 30, 10, 6], turn: -0.4, mouth: 'smile', look: -0.6, lookY: point ? -1 : 0, t });
};

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 3, title: 'この家',
    back: g2 => { gardenDay(g2, { t: 0 }); },
    face: g2 => {
      fillRR(g2, 110, 1260, 860, 84, 42, 'rgba(0,0,0,.7)'); text(g2, '知らない夫婦に、うちの鍵', 540, 1304, { size: 46, color: '#fff' });
      g2.save(); g2.beginPath(); g2.rect(0, 1360, 1080, 560); g2.clip(); g2.translate(-540 * 0.5, 180); g2.scale(1.5, 1.5); g2.translate(-20, 0); g2.save(); g2.translate(0, 180); pair(0, { near: 1 })(g2); g2.restore(); g2.restore();
    },
  });
}

const SHOTS = [
  // ── 冒頭：1フレーム目から、夫の顔
  { at: 'cold', off: -0.3, finish: { vignette: 0.55 }, draw(g, lt, D0, S) { suitS(g, lt, 1, S, [], { ...park, look: 0.8, brow: -0.2, z0: 1.12, z1: 1.12 }); } },
  { at: 'k1', finish: { vignette: 0.6 }, draw(g, lt, D0, S) {
    if (lt < D0 * 0.4) suitS(g, lt, D0, S, [], { ...park, look: 0.8, brow: -0.2, z0: 1.12, z1: 1.26 });
    else { pan(g, lt - D0 * 0.4, D0 * 0.6, [560, 860, 1.0], [600, 830, 1.18], g2 => keyHand(g2, { t: lt, k: inv(D0 * 0.42, D0 * 0.8, lt) })); subBand(g, 0.7); }
  } },
  { at: 'k2', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { onna(g, lt, D0, S, ['k2'], { look: 0.7, z0: 1.08, z1: 1.2 }); lab(g, 9, 'うちの庭'); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. 坂の上の公園
  { at: 'a1', draw(g, lt, D0, S) { sachiS(g, lt, D0, S, [], { back: g2 => genkanAsa(g2, { clock: 0 }), eyes: 'normal', brow: -0.6, look: 0.2 }); card(g, lt, '高瀬サチ（35）', '夫と、6歳の娘と、3人暮らし'); } },
  { at: 'a2', draw(g, lt, D0) { pan(g, lt, D0, [540, 860, 1.0], [540, 830, 1.12], g2 => genkanAsa(g2, { t: lt, open: 1, draw: g3 => suitBack(g3, 600, lerp(1190, 1110, inv(0, D0, lt)), lerp(1.05, 0.72, inv(0, D0, lt)), { t: lt }) })); lab(g, lt, '朝 7:40'); } },
  { at: 'a3', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { if (lt < D0 * 0.45) sachiS(g, lt, D0, S, [], { back: g2 => { g2.save(); g2.translate(0, -160); winterRoad(g2, { t: 0, k: 1.4 }); g2.restore(); }, eyes: 'normal', brow: 0.4, look: 0.5, z0: 1.06, z1: 1.14 }); else pan(g, lt - D0 * 0.45, D0 * 0.55, [540, 940, 1.1], [540, 900, 1.22], g2 => winterRoad(g2, { t: lt, k: clamp(lt / D0) * 0.8 })); } },
  { at: 'a4', draw(g, lt, D0) { pan(g, lt, D0, [540, 960, 1.0], [480, 930, 1.12], g2 => parkHill(g2, { t: lt, sun: 0 })); lab(g, lt, '坂の上の公園'); } },
  { at: 'a5', finish: { vignette: 0.5 }, draw(g, lt, D0, S) { const k = D0 * 0.62; if (lt < k) { pan(g, lt, k, [330, 960, 1.35], [330, 940, 1.45], g2 => parkHill(g2, { t: lt, sun: inv(0, k, lt) })); lab(g, 9, lt < k * 0.35 ? '8:10' : lt < k * 0.7 ? '9:10' : '10:10', 200); } else suitS(g, lt - k, D0 - k, S, [], { ...park, eyes: 'normal', brow: -0.4, look: 0.3, z0: 1.05, z1: 1.14 }); } },
  { at: 'a6', finish: { vignette: 0.55 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 880, 1.0], [540, 820, 1.12], g2 => bentoLap(g2, { t: lt, eat: inv(D0 * 0.3, D0 * 0.95, lt) * 0.8 })); lab(g, lt, 'お昼', 180); subBand(g, 0.8); } },
  { at: 'a7', draw(g, lt, D0, S) { sachiS(g, lt, D0, S, [], { ...park, eyes: 'normal', brow: -0.6, look: -0.5, z0: 1.08, z1: 1.16 }); } },
  { at: 'a8', finish: { vignette: 0.65 }, draw(g, lt, D0) { pan(g, lt, D0, [470, 940, 1.05], [590, 860, 2.0], g2 => parkHill(g2, { t: lt, sun: 1, hi: inv(D0 * 0.5, D0 * 0.62, lt) })); subBand(g, 0.75); } },
  { at: 'a9', finish: { vignette: 0.55 }, draw(g, lt, D0) { const k = ease(clamp(lt / D0 / 0.8)); pan(g, lt, D0, [540, 960, 1.0], [520, 950, 1.14], g2 => parkHill(g2, { t: lt, sun: 1, draw: g3 => { figure(g3, P.onna, { x: lerp(1250, 720, k), y: 1200, s: 0.98, walk: lt * 1.3, turn: -0.5, look: -0.6, mouth: 'smile' }); figure(g3, P.otoko, { x: lerp(1400, 890, k), y: 1220, s: 0.98, walk: lt * 1.3 + 0.4, turn: -0.5, look: -0.6, mouth: 'smile' }); } })); } },
  { at: 'a10', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { suitS(g, lt, D0, S, ['a10'], { ...park, eyes: 'normal', brow: -0.1, look: 0.6, z0: 1.1, z1: 1.3 }); } },
  { at: 'a11', draw(g, lt, D0, S) { otoko(g, lt, D0, S, ['a11'], { ...park, look: -0.5 }); } },
  { at: 'a12', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { const k = S.Le('a12') * 0.8; if (lt < k) { pan(g, lt, k, [540, 860, 1.05], [600, 830, 1.28], g2 => keyHand(g2, { t: lt, k: inv(0.1, k * 0.7, lt) })); subBand(g, 0.7); } else { sachiS(g, lt - k, D0 - k, S, [], { ...park, eyes: 'wide', brow: -0.8, look: -0.3, mouth: 'open', z0: 1.18, z1: 1.3 }); mood(g, { dark: 0.4 * inv(S.Le('a12'), D0, lt) }); } } },

  // ── 中編の頭（人の顔から）
  { at: 'b0', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { if (lt < D0 * 0.5) sachiS(g, lt, D0, S, [], { ...park, eyes: 'wide', brow: -0.7, look: 0.2, z0: 1.1, z1: 1.2 }); else { pan(g, lt - D0 * 0.5, D0 * 0.5, [560, 940, 1.0], [560, 900, 1.12], g2 => homeFront(g2, { t: lt })); } } },

  // ── 2. 庭の2人
  { at: 'b1', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { sachiS(g, lt, D0, S, [], { ...dark, eyes: 'wide', brow: -0.7, look: 0.6, mouth: 'open', sweat: lt + 0.01, z0: 1.05, z1: 1.14 }); } },
  { at: 'b2', finish: { vignette: 0.6 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 940, 1.0], [540, 960, 1.06], g2 => gardenIn(g2, { t: lt, tape: inv(D0 * 0.15, D0 * 0.6, lt), draw: pair(lt, { near: 1 }) })); curtainPeek(g, { t: lt, open: inv(0, 0.5, lt) * 1.25 }); } },
  { at: 'b3', draw(g, lt, D0, S) { onna(g, lt, D0, S, ['b3'], { look: 0.5 }); } },
  { at: 'b4', draw(g, lt, D0, S) { const k = D0 * 0.42; if (lt < k) otoko(g, lt, D0, S, ['b4'], { look: 0.4, lookY: -1 }); else pan(g, lt - k, D0 - k, [560, 900, 1.0], [640, 760, 1.2], g2 => gardenDay(g2, { t: lt, tape: 1, draw: pair(lt, { point: 1 }) })); } },
  { at: 'b5', finish: { vignette: 0.7 }, draw(g, lt, D0) { pan(g, lt, D0, [700, 640, 1.5], [755, 560, 2.0], g2 => gardenDay(g2, { t: lt, room: inv(D0 * 0.3, D0 * 0.42, lt) })); subBand(g, 0.75); } },
  { at: 'b6', draw(g, lt, D0, S) { sachiS(g, lt, D0, S, ['b6'], { ...gd, eyes: 'wide', brow: 0.4, look: 0, z0: 1.04, z1: 1.14 }); } },
  { at: 'b7', draw(g, lt, D0, S) { onna(g, lt, D0, S, ['b7'], { eyes: 'wide', brow: -0.5, mouth: 'open', look: lt > D0 * 0.6 ? -0.6 : 0, z0: 1.05, z1: 1.14 }); } },
  { at: 'b8', finish: { vignette: 0.72 }, draw(g, lt, D0, S) { sachiS(g, lt, D0, S, [], { ...gd, eyes: 'wide', brow: -0.8, look: 0.1, mouth: 'line', z0: 1.14, z1: 1.28 }); mood(g, { dark: 0.12 }); } },
  { at: 'b9', draw(g, lt, D0, S) { sachiS(g, lt, D0, S, ['b9'], { ...gd, eyes: 'normal', brow: 0.5, look: 0, z0: 1.05, z1: 1.1 }); } },
  { at: 'b10', finish: { vignette: 0.55 }, draw(g, lt, D0) { pan(g, lt, D0, [560, 960, 1.05], [560, 930, 1.18], g2 => gardenDay(g2, { t: lt, draw: g3 => { figure(g3, P.onna, { x: 400, y: 1190, s: 1.08, turn: 0.6, look: 1, eyes: 'wide', brow: -0.4 }); figure(g3, P.otoko, { x: 690, y: 1200, s: 1.08, turn: -0.6, look: -1, eyes: 'wide', brow: -0.4 }); } })); } },
  { at: 'b11', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { onna(g, lt, D0, S, ['b11'], { eyes: 'normal', brow: -0.6, mouth: 'line', look: lt < D0 * 0.3 ? -0.5 : 0, z0: 1.08, z1: 1.32 }); mood(g, { dark: 0.55 * inv(S.Le('b11') + 0.1, D0, lt) }); } },

  // ── 後編の頭（人の顔から）
  { at: 'c0', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { const k = D0 * 0.42; if (lt < k) sachiS(g, lt, D0, S, [], { ...gd, eyes: 'wide', brow: -0.8, look: 0, mouth: 'open', z0: 1.12, z1: 1.22 }); else { pan(g, lt - k, D0 - k, [560, 930, 1.0], [880, 900, 1.5], g2 => homeFront(g2, { t: lt, fade: inv(D0 * 0.65, D0 * 0.9, lt) })); subBand(g, 0.6); } } },

  // ── 3. この家の家賃
  { at: 'c1', draw(g, lt, D0, S) { sachiS(g, lt, D0, S, ['c1'], { ...gd, eyes: 'wide', brow: -0.8, look: 0.2 }); } },
  { at: 'c2', draw(g, lt, D0, S) { otoko(g, lt, D0, S, ['c2'], { mouth: 'line', brow: -0.6, look: 0, z0: 1.04, z1: 1.12 }); } },
  { at: 'c3', draw(g, lt, D0, S) { otoko(g, lt, D0, S, ['c3'], { mouth: 'smile', brow: -0.5, look: 0, z0: 1.12, z1: 1.2 }); } },
  { at: 'c4', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { const k = D0 * 0.45; if (lt < k) sachiS(g, lt, D0, S, [], { ...gd, eyes: 'wide', brow: -0.8, look: -0.2, mouth: 'open', z0: 1.12, z1: 1.24 }); else { pan(g, lt - k, D0 - k, [540, 900, 1.05], [540, 860, 1.2], g2 => homeFront(g2, { t: lt, fade: 1 })); const a = inv(k + 0.15, k + 0.4, lt); g.save(); g.globalAlpha = a; fillRR(g, 130, 210, 820, 170, 26, '#fff'); fillRR(g, 130, 210, 18, 170, 9, KB.app); text(g, 'この家の', 190, 262, { size: 36, color: KB.sub, align: 'left' }); text(g, '家賃', 190, 326, { size: 66, color: KB.red, align: 'left', weight: 900 }); text(g, '毎月', 900, 300, { size: 70, color: KB.red, align: 'right', weight: 900 }); g.restore(); subBand(g, 0.6); } } },
  { at: 'c5', finish: { vignette: 0.6 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 900, 1.0], [540, 880, 1.05], g2 => soldSalary(g2, { t: lt, n: lerp(0, 9.5, inv(D0 * 0.3, D0 * 0.85, lt)) })); subBand(g, 0.85); } },
  { at: 'c6', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { onna(g, lt, D0, S, ['c6'], { eyes: 'normal', brow: -0.8, mouth: 'line', look: 0, z0: 1.06, z1: 1.2 }); if (lt > D0 * 0.5) lab(g, lt - D0 * 0.5, '1月31日まで', 220, { size: 56, bg: KB.red }); } },
  { at: 'c7', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { tokiS(g, lt, D0, S, ['c7'], { back: g2 => room2(g2, { dim: 0.6, futon: 0 }), bgA: '#4a463e', bgB: '#22211a', look: 0, brow: 0.6, z0: 1.18, z1: 1.36 }); lab(g, 9, 'あの日の、義母', 200, { bg: KB.enji }); mood(g, { dark: 0.12 }); } },

  // ── 4. 引き
  { at: 'c8', finish: { vignette: 0.6 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 900, 1.0], [555, 840, 1.12], g2 => dinnerCold(g2, { t: lt })); lab(g, lt, 'その夜', 180); subBand(g, 0.65); } },
  { at: 'c9', draw(g, lt, D0, S) { kidS(g, lt, D0, S, ['c9'], { ...nightL, eyes: 'normal', brow: -0.6, mouth: 'line', look: -0.2 }); } },
  { at: 'd1', finish: { vignette: 0.68 }, draw(g, lt, D0, S) { const k = D0 * 0.4; if (lt < k) sachiS(g, lt, D0, S, [], { ...nightL, eyes: 'wide', brow: -0.6, look: -0.2, phoneLight: 1, z0: 1.08, z1: 1.16 }); else phone(g, lt - k, D0 - k, (p, w, h) => dayView(p, w, h, { t: lt - k, date: '12月28日（月）', rows: [{ s: 'スーパー', n: -2980, who: 'サチ', c: KB.me }, { s: 'お弁当', n: 0, who: 'ユウジ', c: KB.hus, t: 0.35 }], hi: 1, hiK: inv(0.6, 0.9, lt - k) }), { z0: 1.0, z1: 1.06 }); } },
  { at: 'd2', finish: { vignette: 0.68 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => bentoEntry(p, w, h, { t: lt, memo: 0, whoK: inv(D0 * 0.5, D0 * 0.6, lt) }), { z0: 1.02, z1: 1.08 }); } },
  { at: 'd3', finish: { vignette: 0.72 }, draw(g, lt, D0, S) { const k = S.Le('d3') + 0.05; if (lt < k) phone(g, lt, D0, (p, w, h) => bentoEntry(p, w, h, { t: lt, memo: inv(0, 0.3, lt), memoK: inv(D0 * 0.45, D0 * 0.55, lt) }), { z0: 1.03, z1: 1.1 }); else sachiS(g, lt - k, D0 - k, S, [], { ...nightL, eyes: 'wide', brow: -0.9, look: 0, mouth: 'open', phoneLight: 1, z0: 1.18, z1: 1.24 }); } },
  { at: 'd4', finish: { vignette: 0.7 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 860, 1.0], [540, 800, 1.16], g2 => genkanYoru(g2, { t: lt, open: inv(0.1, 0.9, lt) })); } },
  { at: 'd5', finish: { vignette: 0.72 }, draw(g, lt, D0, S) { pan(g, lt, D0, [540, 900, 1.0], [540, 850, 1.22], g2 => doorstepBento(g2, { t: lt + 1 })); subBand(g, 0.7); mood(g, { dark: 0.8 * inv(S.Le('d5') + 0.4, D0, lt) }); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'hit', vol: 0.6 }, { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 }, { at: 'k1:end', off: -1.2, type: 'stab', vol: 0.5 }, { at: 'k2', type: 'subdrop', vol: 0.6 }, { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a2', type: 'creak', vol: 0.4 }, { at: 'a3:end', off: -1.4, type: 'steps', vol: 0.4 }, { at: 'a4', type: 'wind', dur: 4, vol: 0.3 }, { at: 'a5', type: 'clock', dur: 2.5, vol: 0.45 }, { at: 'a6', type: 'wind', dur: 4, vol: 0.25 },
  { at: 'a8', type: 'riser', vol: 0.4 }, { at: 'a8:end', off: -0.9, type: 'stab', vol: 0.7 }, { at: 'a9', type: 'steps', vol: 0.45 }, { at: 'a10', type: 'subdrop', vol: 0.55 }, { at: 'a12', type: 'heartbeat', dur: 3, vol: 0.5 }, { at: 'a12:end', off: -0.2, type: 'impact', vol: 0.7 },
  { at: 'b0', type: 'hit', vol: 0.5 }, { at: 'b1', type: 'steps', vol: 0.5 }, { at: 'b2', off: 0.1, type: 'rustle', vol: 0.45 }, { at: 'b2', off: 1.6, type: 'scrape', vol: 0.3 }, { at: 'b5:end', off: -0.9, type: 'stab', vol: 0.7 },
  { at: 'b7', type: 'hit', vol: 0.45 }, { at: 'b8', type: 'heartbeat', dur: 3, vol: 0.5 }, { at: 'b11', type: 'riser', vol: 0.4 }, { at: 'b11:end', off: -0.2, type: 'impact', vol: 0.8 },
  { at: 'c0', type: 'hit', vol: 0.5 }, { at: 'c2:end', off: -0.6, type: 'hit', vol: 0.55 }, { at: 'c4', type: 'heartbeat', dur: 3, vol: 0.5 }, { at: 'c4:end', off: -1.2, type: 'stab', vol: 0.7 }, { at: 'c5', type: 'riser', vol: 0.35 }, { at: 'c5:end', off: -0.5, type: 'hit', vol: 0.6 },
  { at: 'c6:end', off: -1.2, type: 'stab', vol: 0.5 }, { at: 'c7', type: 'subdrop', vol: 0.7 }, { at: 'c8', type: 'clock', dur: 3, vol: 0.5 }, { at: 'd1', type: 'ping', vol: 0.6 }, { at: 'd3:end', off: -0.7, type: 'stab', vol: 0.55 },
  { at: 'd4', type: 'creak', vol: 0.55 }, { at: 'd4', off: 0.6, type: 'wind', dur: 5, vol: 0.4 }, { at: 'd5:end', off: -0.4, type: 'impact', vol: 0.8 }, { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' }, { at: 'title', mood: 'silence' }, { at: 'a1', mood: 'uneasy' }, { at: 'a7', mood: 'suspense' }, { at: 'a12:end', mood: 'silence' },
  { at: 'b0', mood: 'tension' }, { at: 'b1', mood: 'thriller' }, { at: 'b6', mood: 'uneasy' }, { at: 'b11:end', mood: 'silence' },
  { at: 'c0', mood: 'uneasy' }, { at: 'c4', mood: 'suspense' }, { at: 'c7:end', mood: 'silence' }, { at: 'c8', mood: 'uneasy' }, { at: 'd1', mood: 'tension' }, { at: 'd4', mood: 'suspense' }, { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
