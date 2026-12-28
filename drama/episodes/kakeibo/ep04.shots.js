// 家計簿 第4話「義母の家計簿」— 映像・効果音・BGM
// 手がかり（絵だけ）：押し入れの奥の、青い小さなスリッパ（第5話の3人目のスリッパ）／8歳のユウジの足もとの、同じ青／明かりのついた2号室
import { clamp, lerp, inv, ease, fillRR, cam, text, tag } from '../../engine/core.js';
import { mood, figure, head } from '../../engine/noir.js';
import { KB, dayView, livingK, genkanAsa, winterRoad, dinnerCold, room2, tokiRoom, closetIn, oldCover, paperLedger, OLD25, LAST_PAGE, NOW25, genkanBoy, town4, clockAt, bldgFloor, twoHands, newYear, rentByHus, hiyoriNight } from '../../engine/kakeibosets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, heads, subBand, phone, sachiS, kidS, tokiS, talking, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep04.script.js';

const rm = { back: g => tokiRoom(g, { table: 0 }) };
const rmO = { back: g => tokiRoom(g, { table: 0, open: 1 }) };
const rmD = { back: g => tokiRoom(g, { table: 0, open: 1, dim: 0.45 }) };
const nightL = { back: g => { livingK(g, { lamp: 0.45 }); g.fillStyle = 'rgba(8,8,20,.35)'; g.fillRect(-300, -300, 1680, 2520); } };
const liv = { back: g => livingK(g, { day: 1 }) };
const t4 = { back: g => town4(g) };
const card = (g, lt, a1, a2, t0 = 0.2) => { const a = inv(t0, t0 + 0.3, lt); g.save(); g.globalAlpha = a; fillRR(g, 230, 180, 620, 130, 20, 'rgba(10,12,18,.88)'); text(g, a1, 540, 230, { size: 48, color: '#fff' }); text(g, a2, 540, 282, { size: 30, color: '#e4d6fa' }); g.restore(); };
const lab = (g, lt, s, y = 230, o = {}) => tag(g, s, 540, y, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.3, 0.6, lt), ...o });
const pan = (g, lt, D0, a, b, draw) => { const k = ease(clamp(lt / Math.max(D0, 0.1))); g.save(); cam(g, { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), z: lerp(a[2], b[2], k) }); draw(g); g.restore(); };
const boy = (g, t, o = {}) => genkanBoy(g, { t, P: P.yuujiK, head, ...o });

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 4, title: '義母の家計簿',
    back: g2 => { tokiRoom(g2, { open: 1 }); },
    face: g2 => {
      fillRR(g2, 110, 1260, 860, 84, 42, 'rgba(0,0,0,.7)'); text(g2, '義母が、私から隠したもの', 540, 1304, { size: 46, color: '#fff' });
      g2.save(); g2.beginPath(); g2.rect(0, 1370, 1080, 550); g2.clip(); g2.translate(540, 1690); g2.scale(0.92, 0.92); g2.translate(-540, -500); paperLedger(g2, { title: '30年前の、25日', rows: OLD25, hi: 1, hiK: 1, t: 0 }); g2.restore();
    },
  });
}

const SHOTS = [
  // ── 冒頭：1フレーム目から、義母の顔
  { at: 'cold', off: -0.3, finish: { vignette: 0.6 }, draw(g, lt, D0, S) { tokiS(g, lt, 1, S, [], { ...rm, look: 0.7, z0: 1.1, z1: 1.1 }); } },
  { at: 'k1', finish: { vignette: 0.6 }, draw(g, lt, D0, S) {
    if (lt < D0 * 0.45) { tokiS(g, lt, D0, S, [], { ...rm, look: 0.7, z0: 1.1, z1: 1.24 }); lab(g, 9, '夫の母親', 230, { bg: KB.enji }); }
    else pan(g, lt - D0 * 0.45, D0 * 0.55, [540, 900, 1.0], [620, 720, 1.3], g2 => { tokiRoom(g2, { t: lt, open: 0.45 * (1 - inv(D0 * 0.5, D0 * 0.78, lt)), table: 0 }); figure(g2, P.tokiko, { x: 560, y: 1160, s: 1.12, arms: [40, 60, 10, 6], turn: 0.4, look: 0.7, eyes: 'narrow', brow: 0.3 }); });
  } },
  { at: 'k2', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { tokiS(g, lt, D0, S, ['k2'], { ...rm, look: 0, brow: 0.6, z0: 1.2, z1: 1.34 }); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. 義母の家
  { at: 'a1', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { sachiS(g, lt, D0, S, [], { back: g2 => genkanAsa(g2, { clock: 0 }), eyes: 'normal', brow: -0.7, look: 0.3 }); card(g, lt, '高瀬サチ（35）', '夫と、6歳の娘と、3人暮らし'); } },
  { at: 'a2', draw(g, lt, D0) { pan(g, lt, D0, [540, 960, 1.0], [540, 930, 1.12], g2 => { winterRoad(g2, { man: 0 }); figure(g2, P.sachi, { x: 470, y: 1190, s: 1.0, walk: lt * 2.2, eyes: 'wide', brow: -0.6, arms: [20, 20, 24, 10] }); figure(g2, P.hana, { x: 640, y: 1190, s: 1.05, walk: lt * 2.6, brow: -0.4 }); }); lab(g, lt, '次の朝'); } },
  { at: 'a3', draw(g, lt, D0, S) { sachiS(g, lt, D0, S, ['a3'], { ...rm, eyes: 'wide', brow: -0.7, look: 0.2, sweat: lt + 0.01, z0: 1.04, z1: 1.12 }); lab(g, lt, '義母の家', 230); } },
  { at: 'a4', draw(g, lt, D0, S) { const e = S.L('a4') + 0.7; tokiS(g, lt, D0, S, ['a4'], { ...rm, look: lt < e ? 0 : -0.7, brow: 0.3 }); card(g, lt, '高瀬トキコ（67）', '夫の母親', 0.05); } },
  { at: 'a5', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { const k = D0 * 0.42; if (lt < k) tokiS(g, lt, k, S, [], { ...rm, look: lt < k * 0.4 ? 0 : 1, brow: 0.1, eyes: 'normal', z0: 1.22, z1: 1.36 }); else pan(g, lt - k, D0 - k, [540, 900, 1.0], [620, 640, 1.3], g2 => tokiRoom(g2, { t: lt, table: 0, hi: inv(k + 0.3, k + 0.6, lt) })); } },
  { at: 'a6', finish: { vignette: 0.72 }, draw(g, lt, D0, S) { sachiS(g, lt, D0, S, [], { ...rm, eyes: 'wide', brow: -0.8, look: 0.8, mouth: 'open', z0: 1.12, z1: 1.26 }); } },
  { at: 'a7', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { tokiS(g, lt, D0, S, ['a7'], { ...rm, look: 0, brow: 0.7, z0: 1.12, z1: 1.32 }); } },
  { at: 'a8', finish: { vignette: 0.6 }, draw(g, lt, D0) { const k = D0 * 0.52; if (lt < k) pan(g, lt, k, [600, 760, 1.15], [560, 680, 1.3], g2 => tokiRoom(g2, { t: lt, table: 0, open: inv(0.05, 0.6, lt) })); else { pan(g, lt - k, D0 - k, [520, 900, 1.15], [600, 860, 1.0], g2 => closetIn(g2, { t: lt })); subBand(g, 0.7); } } },
  { at: 'a9', finish: { vignette: 0.6 }, draw(g, lt, D0) { pan(g, lt, D0, [560, 940, 1.02], [560, 860, 1.16], g2 => closetIn(g2, { t: lt })); subBand(g, 0.75); } },
  { at: 'a10', finish: { vignette: 0.6 }, draw(g, lt, D0) { const k = Math.min(0.8, D0 * 0.4); if (lt < k) closetIn(g, { t: lt, pull: inv(0, k, lt) }); else pan(g, lt - k, D0 - k, [540, 960, 1.0], [540, 930, 1.06], g2 => oldCover(g2, { t: lt })); subBand(g, 0.7); } },
  { at: 'a11', finish: { vignette: 0.55 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 900, 1.0], [540, 820, 1.1], g2 => paperLedger(g2, { t: lt, rows: OLD25, hi: 1, hiK: inv(D0 * 0.6, D0 * 0.7, lt) })); subBand(g, 0.75); } },
  { at: 'a12', finish: { vignette: 0.72 }, draw(g, lt, D0, S) { const k = S.Le('a12') * 0.86; if (lt < k) { pan(g, lt, k, [540, 840, 1.06], [560, 860, 1.12], g2 => paperLedger(g2, { t: lt, rows: OLD25, hi: 1, hiK: 1, memo: inv(k * 0.25, k * 0.7, lt) })); subBand(g, 0.75); } else { sachiS(g, lt - k, D0 - k, S, [], { ...rmO, eyes: 'wide', brow: -0.9, look: 0, mouth: 'open', z0: 1.18, z1: 1.3 }); mood(g, { dark: 0.4 * inv(S.Le('a12'), D0, lt) }); } } },

  // ── 中編の頭（人の顔から）
  { at: 'b0', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { if (lt < D0 * 0.5) tokiS(g, lt, D0, S, [], { ...rmO, look: 0, brow: 0.2, eyes: 'normal', z0: 1.12, z1: 1.22 }); else { pan(g, lt - D0 * 0.5, D0 * 0.5, [540, 850, 1.04], [550, 850, 1.1], g2 => paperLedger(g2, { t: lt, rows: OLD25, hi: 1, hiK: 1, memo: 1 })); subBand(g, 0.75); } } },

  // ── 2. 30年前の夜
  { at: 'b1', draw(g, lt, D0, S) { sachiS(g, lt, D0, S, ['b1'], { ...rmO, eyes: 'wide', brow: -0.7, look: 0.2, z0: 1.05, z1: 1.12 }); } },
  { at: 'b2', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { tokiS(g, lt, D0, S, ['b2'], { ...rmO, look: lt < S.Le('b2') * 0.45 ? -0.6 : 0, brow: 0.1, eyes: 'normal', z0: 1.06, z1: 1.2 }); } },
  { at: 'b3', finish: { vignette: 0.6 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 940, 1.1], [540, 900, 1.2], g2 => winterRoad(g2, { t: lt, k: clamp(lt / D0) * 0.8 })); g.fillStyle = 'rgba(120,80,30,.32)'; g.fillRect(0, 0, 1080, 1920); lab(g, 9, '30年前'); } },
  { at: 'b4', finish: { vignette: 0.6 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 900, 1.04], [540, 820, 1.18], g2 => { tokiRoom(g2, { t: lt, table: 0, dim: 0.6 }); figure(g2, { ...P.tokiko, hairC: '#2a2022', hair: 'bun2' }, { x: 430, y: 1150, s: 1.12, arms: [12, 8, 26, 14], look: 0.5, eyes: 'normal', brow: -0.3 }); figure(g2, P.yuujiK, { x: 660, y: 1150, s: 1.1, look: -0.5, lookY: -1, brow: -0.2 }); g2.fillStyle = 'rgba(120,80,30,.26)'; g2.fillRect(-300, -300, 1700, 2600); }); lab(g, lt, 'ユウジ、8歳'); } },
  { at: 'b5', finish: { vignette: 0.6 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 900, 1.0], [540, 800, 1.12], g2 => paperLedger(g2, { t: lt, title: '平成九年 三月', rows: LAST_PAGE, strikeRow: 2, strike: 1, hi: 2, hiK: inv(D0 * 0.62, D0 * 0.7, lt) })); subBand(g, 0.75); } },
  { at: 'b6', draw(g, lt, D0, S) { sachiS(g, lt, D0, S, ['b6'], { ...rmD, eyes: 'normal', brow: -0.8, look: 0.2, z0: 1.08, z1: 1.16 }); } },
  { at: 'b7', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { const k = D0 * 0.42; if (lt < k) tokiS(g, lt, k, S, ['b7'], { ...rmD, look: -0.5, brow: -0.3, eyes: 'normal', z0: 1.1, z1: 1.16 }); else pan(g, lt - k, D0 - k, [540, 860, 1.0], [540, 820, 1.12], g2 => boy(g2, lt)); } },
  { at: 'b8', finish: { vignette: 0.68 }, draw(g, lt, D0, S) { pan(g, lt, D0, [540, 860, 1.25], [540, 820, 1.5], g2 => boy(g2, lt, { talk: talking(lt, S, ['b8']) * 0.6 })); } },
  { at: 'b9', finish: { vignette: 0.72 }, draw(g, lt, D0, S) { tokiS(g, lt, D0, S, ['b9'], { ...rmD, look: 0, brow: -0.7, eyes: 'normal', mouth: 'frown', z0: 1.16, z1: 1.3 }); } },
  { at: 'b10', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { const k = S.Le('b10') * 0.36; if (lt < k) tokiS(g, lt, k, S, ['b10'], { ...rmD, look: 0, brow: -0.3, eyes: 'normal', z0: 1.1, z1: 1.14 }); else if (lt < S.Le('b10') * 0.8) { pan(g, lt - k, D0 - k, [440, 940, 1.2], [560, 920, 1.04], g2 => room2(g2, { t: lt, dim: 0.1 })); } else sachiS(g, lt - k, D0 - k, S, [], { ...rmD, eyes: 'wide', brow: -0.9, look: 0, mouth: 'line', z0: 1.1, z1: 1.16 }); } },
  { at: 'b11', finish: { vignette: 0.74 }, draw(g, lt, D0, S) { sachiS(g, lt, D0, S, [], { ...rmD, eyes: 'wide', brow: -0.6, look: lt < D0 * 0.5 ? 0.4 : 0, mouth: 'line', z0: 1.14, z1: 1.34 }); mood(g, { dark: 0.55 * inv(S.Le('b11') + 0.1, D0, lt) }); } },

  // ── 後編の頭（人の顔から）
  { at: 'c0', finish: { vignette: 0.62 }, draw(g, lt, D0, S) { const k = D0 * 0.4; if (lt < k) { tokiS(g, lt, k, S, [], { ...t4, look: 0.5, brow: 0.3, z0: 1.1, z1: 1.18 }); lab(g, 9, '朝 4:00'); } else { pan(g, lt - k, D0 - k, [560, 960, 1.0], [600, 930, 1.12], g2 => town4(g2, { t: lt, draw: g3 => figure(g3, P.tokiko, { x: lerp(380, 640, inv(k, D0, lt)), y: 1180, s: 1.12, walk: lt * 1.5, turn: 0.4, look: 0.6, eyes: 'narrow', brow: 0.2 }) })); } } },

  // ── 3. 朝4時の仕事
  { at: 'c1', draw(g, lt, D0, S) { sachiS(g, lt, D0, S, [], { ...rmO, eyes: 'normal', brow: -0.4, look: -0.3, z0: 1.05, z1: 1.13 }); } },
  { at: 'c2', finish: { vignette: 0.55 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 900, 1.0], [540, 840, 1.08], g2 => paperLedger(g2, { t: lt, aged: 0, title: '令和八年 十二月', rows: NOW25, hi: 1, hiK: inv(D0 * 0.35, D0 * 0.45, lt) })); subBand(g, 0.75); } },
  { at: 'c3', finish: { vignette: 0.62 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 840, 1.08], [640, 780, 1.22], g2 => paperLedger(g2, { t: lt, aged: 0, title: '令和八年 十二月', rows: NOW25, hi: 1, hi2: 2, hiK: 1 })); subBand(g, 0.75); } },
  { at: 'c4', finish: { vignette: 0.6 }, draw(g, lt, D0) { pan(g, lt, D0, [560, 980, 1.0], [480, 900, 1.2], g2 => bldgFloor(g2, { t: lt, draw: g3 => { const s = Math.sin(lt * 2.4), x = 430 + s * 18, hx = 640 + s * 60; g3.save(); g3.lineCap = 'round'; g3.lineWidth = 13; g3.strokeStyle = '#c8b088'; g3.beginPath(); g3.moveTo(x + 118, 770); g3.lineTo(hx, 1170); g3.stroke(); g3.restore(); figure(g3, P.tokiko, { x, y: 1170, s: 1.2, arms: [-34, -26, 22, 34], turn: 0.4, look: 0.6, lookY: 1, eyes: 'narrow', brow: -0.2 }); fillRR(g3, hx - 70, 1160, 140, 30, 12, '#e8e4da'); } })); clockAt(g, 900, 330, 84, 4, 20); } },
  { at: 'c5', draw(g, lt, D0, S) { sachiS(g, lt, D0, S, ['c5'], { ...rmO, eyes: 'normal', brow: -0.9, look: 0, z0: 1.1, z1: 1.2 }); } },
  { at: 'c6', draw(g, lt, D0, S) { tokiS(g, lt, D0, S, ['c6'], { ...rmO, look: lt < D0 * 0.4 ? 0.6 : 0, brow: 0.1, eyes: 'normal', z0: 1.06, z1: 1.14 }); } },
  { at: 'c7', draw(g, lt, D0, S) { const k = S.Le('c7') * 0.5; if (lt < k) kidS(g, lt, k, S, ['c7'], { ...rmO, eyes: 'normal', brow: -0.7, mouth: 'line', look: -0.2 }); else { pan(g, lt - k, D0 - k, [540, 940, 1.0], [520, 880, 1.1], g2 => twoHands(g2, { t: lt, k: inv(k, k + 0.7, lt) })); subBand(g, 0.5); } } },
  { at: 'c8', finish: { vignette: 0.5 }, draw(g, lt, D0, S) { tokiS(g, lt, D0, S, ['c8'], { ...rmO, look: 0, lookY: 1, brow: -0.6, eyes: 'normal', mouth: 'smile', z0: 1.08, z1: 1.18 }); } },

  // ── 4. 引き
  { at: 'd1', finish: { vignette: 0.55 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 900, 1.0], [560, 850, 1.14], g2 => newYear(g2, { t: lt })); lab(g, lt, '1月', 180); subBand(g, 0.65); } },
  { at: 'd2', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { const k = D0 * 0.42; if (lt < k) sachiS(g, lt, k, S, [], { ...nightL, eyes: 'wide', brow: -0.6, look: -0.2, phoneLight: 1, z0: 1.08, z1: 1.16 }); else phone(g, lt - k, D0 - k, (p, w, h) => dayView(p, w, h, { t: lt - k, date: '1月25日（月）', rows: [{ s: 'スーパー', n: -2140, who: 'サチ', c: KB.me }, { s: '家賃', n: -68000, who: 'ユウジ', c: KB.hus, t: 0.35 }], hi: 1, hiK: inv(0.6, 0.9, lt - k) }), { z0: 1.0, z1: 1.06 }); } },
  { at: 'd3', finish: { vignette: 0.7 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => rentByHus(p, w, h, { t: lt, amtK: inv(0.2, 0.4, lt) * (1 - inv(D0 * 0.45, D0 * 0.5, lt)), whoK: inv(D0 * 0.5, D0 * 0.6, lt) }), { z0: 1.02, z1: 1.1 }); } },
  { at: 'd4', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { const k = S.Le('d4') * 0.4; if (lt < k) sachiS(g, lt, k, S, [], { ...nightL, eyes: 'wide', brow: -0.9, look: 0, mouth: 'open', phoneLight: 1, z0: 1.18, z1: 1.28 }); else { pan(g, lt - k, D0 - k, [540, 940, 1.05], [470, 900, 1.6], g2 => hiyoriNight(g2, { t: lt, lit: inv(S.Le('d4') * 0.62, S.Le('d4') * 0.72, lt) })); mood(g, { dark: 0.8 * inv(S.Le('d4') + 0.6, D0, lt) }); } } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'hit', vol: 0.6 }, { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 }, { at: 'k1:end', off: -1.0, type: 'scrape', vol: 0.4 }, { at: 'k2', type: 'subdrop', vol: 0.6 }, { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a2', type: 'steps', vol: 0.45 }, { at: 'a5:end', off: -0.9, type: 'stab', vol: 0.55 }, { at: 'a6', type: 'heartbeat', dur: 3, vol: 0.5 }, { at: 'a7', type: 'subdrop', vol: 0.55 }, { at: 'a8', type: 'scrape', vol: 0.5 }, { at: 'a8', off: 0.6, type: 'hit', vol: 0.45 },
  { at: 'a10', type: 'rustle', vol: 0.5 }, { at: 'a11', type: 'rustle', vol: 0.45 }, { at: 'a11:end', off: -0.6, type: 'stab', vol: 0.65 }, { at: 'a12', type: 'riser', vol: 0.4 }, { at: 'a12:end', off: -0.2, type: 'impact', vol: 0.75 },
  { at: 'b0', type: 'hit', vol: 0.5 }, { at: 'b3', type: 'steps', vol: 0.35 }, { at: 'b5', type: 'rustle', vol: 0.45 }, { at: 'b5:end', off: -0.9, type: 'stab', vol: 0.55 }, { at: 'b7', type: 'clock', dur: 6, vol: 0.4 }, { at: 'b9:end', off: -0.6, type: 'hit', vol: 0.4 }, { at: 'b11', type: 'riser', vol: 0.35 }, { at: 'b11:end', off: -0.1, type: 'impact', vol: 0.7 },
  { at: 'c0', type: 'hit', vol: 0.5 }, { at: 'c0', off: 1.6, type: 'steps', vol: 0.45 }, { at: 'c0', type: 'wind', dur: 4, vol: 0.35 }, { at: 'c2', type: 'rustle', vol: 0.45 }, { at: 'c3:end', off: -0.6, type: 'stab', vol: 0.55 }, { at: 'c4', type: 'scrape', vol: 0.3 },
  { at: 'd1', type: 'clock', dur: 3, vol: 0.45 }, { at: 'd2:end', off: -0.8, type: 'ping', vol: 0.6 }, { at: 'd3', type: 'heartbeat', dur: 4, vol: 0.5 }, { at: 'd3:end', off: -0.5, type: 'stab', vol: 0.65 }, { at: 'd4', off: 1.4, type: 'wind', dur: 5, vol: 0.4 }, { at: 'd4:end', off: -0.3, type: 'impact', vol: 0.8 }, { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' }, { at: 'title', mood: 'silence' }, { at: 'a1', mood: 'uneasy' }, { at: 'a5', mood: 'suspense' }, { at: 'a12:end', mood: 'silence' },
  { at: 'b0', mood: 'tension' }, { at: 'b2', mood: 'uneasy' }, { at: 'b7', mood: 'calm' }, { at: 'b11', mood: 'suspense' }, { at: 'b11:end', mood: 'silence' },
  { at: 'c0', mood: 'suspense' }, { at: 'c4', mood: 'calm' }, { at: 'd1', mood: 'uneasy' }, { at: 'd2', mood: 'tension' }, { at: 'd4', mood: 'suspense' }, { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
