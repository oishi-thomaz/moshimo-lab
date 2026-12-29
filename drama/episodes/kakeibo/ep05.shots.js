// 家計簿 最終話「家計簿」— 映像・効果音・BGM
// 絵だけの回収：使っていない布団と新品の札（1）／青いスリッパ（4の押し入れ）／お弁当の紫の包み（3）／同じ形で座る ハナ と 8歳のユウジ（4）
import { clamp, lerp, inv, ease, easeOut, rr, fillRR, circ, line, cam, text, tag, glow } from '../../engine/core.js';
import { mood, figure, head } from '../../engine/noir.js';
import { KB, dayView, livingK, genkanAsa, room2, futons, bowls, door2, keyCase, hiyori, hiyoriNight, genkanBoy, parkHill, rentByHus, sitMan, room2Night, envelope2, budget2, movingDay, bentoGive, slippers3, oldBox } from '../../engine/kakeibosets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, heads, subBand, phone, sachiS, kidS, tokiS, suitS, talking, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep05.script.js';

const nr = { back: g => room2(g, { dim: 0.6, futon: 0, night: 1 }), bgA: '#4a463e', bgB: '#22211a' };
const dr = { back: g => room2(g, { dim: 0.08, futon: 0 }) };
const pk = { back: g => parkHill(g, { man: 0, sun: 0.6 }) };
const hm = { back: g => genkanAsa(g, { clock: 0 }) };
const card = (g, lt, a1, a2, t0 = 0.2) => { const a = inv(t0, t0 + 0.3, lt); g.save(); g.globalAlpha = a; fillRR(g, 230, 180, 620, 130, 20, 'rgba(10,12,18,.88)'); text(g, a1, 540, 230, { size: 48, color: '#fff' }); text(g, a2, 540, 282, { size: 30, color: '#e4d6fa' }); g.restore(); };
const lab = (g, lt, s, y = 230, o = {}) => tag(g, s, 540, y, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.3, 0.6, lt), ...o });
const pan = (g, lt, D0, a, b, draw) => { const k = ease(clamp(lt / Math.max(D0, 0.1))); g.save(); cam(g, { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), z: lerp(a[2], b[2], k) }); draw(g); g.restore(); };
// 涙。x,y＝目の下
const tears = (g, k, sd = [1]) => { if (k <= 0) return; for (const s of sd) { const x = 540 + s * 92, y = 768; line(g, x, y, x + s * 6, y + 120 * k, 8, 'rgba(190,225,255,.55)'); circ(g, x + s * 6, y + 126 * k, 13, 'rgba(200,230,255,.95)'); } };
// コートのユウジの顔
const yuC = (g, lt, D0, S, ids = [], o = {}) => suitS(g, lt, D0, S, ids, { who: 'yuujiC', lapel: '#3a3731', brow: -0.6, ...nr, ...o });
const sit = (g, t, o = {}) => sitMan(g, 540, 1120, 1.0, P.yuujiC, head, { t, ...o });
const hanaSit = (g, t, o = {}) => genkanBoy(g, { t, P: P.hana, head, girl: 1, sepia: 0, back: g2 => genkanAsa(g2, { clock: 0 }), ...o });
const boySit = (g, t, o = {}) => genkanBoy(g, { t, P: P.yuujiK, head, bag: 0, ...o });
const COAT = '#4a463f';
const FEB = [{ s: '給料', n: 104000, who: 'ユウジ', c: KB.hus }, { s: '家賃', n: -68000, who: 'みんな', c: KB.app }, { s: 'お弁当', n: -380, who: 'サチ', c: KB.me }];

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 5, title: '家計簿',
    back: g2 => room2Night(g2),
    face: g2 => {
      fillRR(g2, 130, 1260, 820, 84, 42, 'rgba(0,0,0,.7)'); text(g2, '消えた夫が、隠していたこと', 540, 1304, { size: 46, color: '#fff' });
      g2.save(); g2.beginPath(); g2.rect(0, 1370, 1080, 550); g2.clip(); g2.translate(540, 1690); g2.scale(0.8, 0.8); g2.translate(-600, -680); keyCase(g2, { hiK: 1 }); g2.restore();
    },
  });
}

const SHOTS = [
  // ── 冒頭：1フレーム目から、夫の顔
  { at: 'cold', off: -0.3, finish: { vignette: 0.6 }, draw(g, lt, D0, S) { yuC(g, lt, 1, S, [], { eyes: 'wide', look: 0, z0: 1.1, z1: 1.1 }); } },
  { at: 'k1', finish: { vignette: 0.62 }, draw(g, lt, D0, S) { const k = D0 * 0.5; if (lt < k) { yuC(g, lt, k, S, [], { eyes: 'wide', look: 0, z0: 1.1, z1: 1.22 }); lab(g, 9, '消えた夫', 230, { bg: KB.red }); } else pan(g, lt - k, D0 - k, [540, 900, 1.3], [540, 900, 1.05], g2 => room2Night(g2, { t: lt, draw: g3 => sit(g3, lt, { eyes: 'wide' }) })); } },
  { at: 'k2', finish: { vignette: 0.68 }, draw(g, lt, D0, S) { sachiS(g, lt, D0, S, ['k2'], { ...nr, eyes: 'wide', brow: -0.8, look: 0, z0: 1.14, z1: 1.26 }); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. 2号室
  { at: 'a1', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { const k = D0 * 0.42; if (lt < k) { sachiS(g, lt, k, S, [], { back: g2 => { livingK(g2, { lamp: 0.4 }); g2.fillStyle = 'rgba(8,8,20,.35)'; g2.fillRect(-300, -300, 1680, 2520); }, eyes: 'wide', brow: -0.6, look: -0.2, phoneLight: 1, z0: 1.02, z1: 1.08 }); card(g, lt, '高瀬サチ（35）', '夫は、年末に、いなくなった', 0.1); } else phone(g, lt - k, D0 - k, (p, w, h) => rentByHus(p, w, h, { t: lt, amtK: 0, whoK: inv(0.4, 0.7, lt - k) }), { z0: 1.0, z1: 1.06 }); } },
  { at: 'a2', finish: { vignette: 0.65 }, draw(g, lt, D0) { const k = D0 * 0.55; if (lt < k) pan(g, lt, k, [540, 900, 1.05], [470, 890, 1.35], g2 => hiyoriNight(g2, { t: lt, lit: 1 })); else { pan(g, lt - k, D0 - k, [660, 860, 1.25], [720, 880, 1.5], g2 => door2(g2, { t: lt, key: inv(0, 0.5, lt - k), turn: ease(inv(0.6, 1.1, lt - k)) })); g.fillStyle = 'rgba(8,10,26,.35)'; g.fillRect(0, 0, 1080, 1920); subBand(g, 0.8); } } },
  { at: 'a3', finish: { vignette: 0.6 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 920, 1.0], [540, 860, 1.22], g2 => room2Night(g2, { t: lt, draw: g3 => sit(g3, lt, { look: lt < D0 * 0.5 ? -0.6 : 0, lookY: lt < D0 * 0.5 ? 1 : 0 }) })); } },
  { at: 'a4', finish: { vignette: 0.6 }, draw(g, lt, D0) { const k = D0 * 0.5; if (lt < k) pan(g, lt, k, [540, 900, 1.0], [540, 860, 1.1], g2 => futons(g2, { night: 1 })); else pan(g, lt - k, D0 - k, [540, 860, 1.0], [560, 800, 1.1], g2 => bowls(g2)); g.fillStyle = 'rgba(10,12,30,.42)'; g.fillRect(0, 0, 1080, 1920); subBand(g, 0.7); } },
  { at: 'a5', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { sachiS(g, lt, D0, S, ['a5'], { ...nr, brow: -0.7, look: 0.3, z0: 1.04, z1: 1.12 }); } },
  { at: 'a6', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { const k = S.Le('a6') * 0.55; if (lt < k) { yuC(g, lt, k, S, ['a6'], { look: -0.7, lookY: 0.6, z0: 1.06, z1: 1.12 }); card(g, lt, '高瀬ユウジ（38）', 'サチの夫', 0.05); } else yuC(g, lt - k, D0 - k, S, [], { look: 0, talk: talking(lt, S, ['a6']) * 0.6, z0: 1.18, z1: 1.26 }); } },
  { at: 'a7', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { sachiS(g, lt, D0, S, ['a7'], { ...nr, eyes: 'wide', brow: -0.7, look: 0, z0: 1.12, z1: 1.22 }); } },
  { at: 'a8', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { yuC(g, lt, D0, S, ['a8'], { look: 0, z0: 1.1, z1: 1.26 }); } },
  { at: 'a9', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { const k = D0 * 0.4; if (lt < k) yuC(g, lt, k, S, ['a9'], { look: -0.5, lookY: 0.7, z0: 1.05, z1: 1.1 }); else { pan(g, lt - k, D0 - k, [440, 800, 1.1], [480, 800, 1.0], g2 => envelope2(g2, { t: lt })); subBand(g, 0.75); } } },
  { at: 'a10', finish: { vignette: 0.55 }, draw(g, lt, D0) { pan(g, lt, D0, [560, 800, 1.0], [640, 760, 1.12], g2 => envelope2(g2, { t: lt, n: inv(0, D0 * 0.5, lt) * 2 })); subBand(g, 0.75); } },
  { at: 'a11', finish: { vignette: 0.6 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 900, 1.0], [680, 860, 1.22], g2 => keyCase(g2, { t: lt, hiK: inv(D0 * 0.45, D0 * 0.6, lt) })); subBand(g, 0.75); } },
  { at: 'a12', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { const e = S.Le('a12'); if (lt < e) yuC(g, lt, e, S, ['a12'], { look: lt < e * 0.5 ? -0.4 : 0, z0: 1.14, z1: 1.34 }); else sachiS(g, lt - e, D0 - e, S, [], { ...nr, eyes: 'wide', brow: -0.9, look: 0, mouth: 'open', z0: 1.22, z1: 1.3 }); } },

  // ── 中編の頭（人の顔から）
  { at: 'b0', finish: { vignette: 0.62 }, draw(g, lt, D0, S) { const k = D0 * 0.4; if (lt < k) { yuC(g, lt, k, S, [], { look: 0, z0: 1.12, z1: 1.2 }); lab(g, 9, '夫', 230, { bg: KB.red }); } else { pan(g, lt - k, D0 - k, [660, 860, 1.12], [700, 850, 1.28], g2 => keyCase(g2, { t: lt, hiK: 1 })); subBand(g, 0.75); } } },
  { at: 'b1', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { sachiS(g, lt, D0, S, ['b1'], { ...nr, brow: -0.9, look: 0, z0: 1.1, z1: 1.2 }); } },
  { at: 'b2', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { const k = D0 * 0.55; if (lt < k) pan(g, lt, k, [540, 880, 1.15], [540, 860, 1.3], g2 => room2Night(g2, { t: lt, draw: g3 => sit(g3, lt, { lookY: 1, look: -0.3, talk: talking(lt, S, ['b2']) * 0.6 }) })); else yuC(g, lt - k, D0 - k, S, [], { look: 0, lookY: 0.8, eyes: 'narrow', brow: -0.9, talk: talking(lt, S, ['b2']) * 0.6, z0: 1.14, z1: 1.22 }); } },
  { at: 'b3', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { const k = S.Le('b3') * 0.55; if (lt < k) yuC(g, lt, k, S, ['b3'], { look: 0.3, mouth: 'smile', z0: 1.08, z1: 1.14 }); else pan(g, lt - k, D0 - k, [440, 940, 1.2], [560, 920, 1.05], g2 => room2(g2, { t: lt, dim: 0.35, night: 1 })); } },
  { at: 'b4', finish: { vignette: 0.55 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => budget2(p, w, h, { t: lt, shown: 0 }), { z0: 1.0, z1: 1.04 }); } },
  { at: 'b5', finish: { vignette: 0.55 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => budget2(p, w, h, { t: lt, shown: inv(0, D0 * 0.5, lt) * 4, hiK: inv(D0 * 0.62, D0 * 0.7, lt) }), { z0: 1.02, z1: 1.08 }); } },
  { at: 'b6', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { const k = D0 * 0.45; if (lt < k) phone(g, lt, k, (p, w, h) => budget2(p, w, h, { t: lt, hiK: 1 }), { y: 960, z0: 1.05, z1: 1.09 }); else sachiS(g, lt - k, D0 - k, S, [], { ...nr, eyes: 'wide', brow: -0.9, look: 0, z0: 1.14, z1: 1.22 }); } },
  { at: 'b7', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { g.save(); sachiS(g, lt, D0, S, ['b7'], { ...nr, brow: 0.5, look: 0, z0: 1.12, z1: 1.12 }); cam(g, { x: 540, y: 820, z: 1.12 }); tears(g, inv(D0 * 0.45, D0 * 0.9, lt)); g.restore(); } },
  { at: 'b8', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { yuC(g, lt, D0, S, ['b8'], { look: lt < D0 * 0.35 ? 0 : -0.8, lookY: 0.5, eyes: 'narrow', brow: -0.9, z0: 1.14, z1: 1.04 }); } },
  { at: 'b9', finish: { vignette: 0.45 }, draw(g, lt, D0) { pan(g, lt, D0, [540, 900, 1.0], [500, 890, 1.08], g2 => movingDay(g2, { t: lt })); lab(g, lt, '1月31日', 170); subBand(g, 0.6); } },
  { at: 'b10', finish: { vignette: 0.5 }, draw(g, lt, D0, S) { const k = D0 * 0.55; if (lt < k) { pan(g, lt, k, [400, 880, 1.15], [340, 870, 1.3], g2 => movingDay(g2, { t: lt })); subBand(g, 0.6); } else sachiS(g, lt - k, D0 - k, S, [], { ...hm, eyes: 'wide', brow: -0.7, look: 0.7, z0: 1.05, z1: 1.14 }); } },
  { at: 'b11', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { pan(g, lt, D0, [540, 880, 1.05], [540, 830, 1.42], g2 => hanaSit(g2, lt, { talk: talking(lt, S, ['b11']) * 0.6 })); } },
  { at: 'b12', finish: { vignette: 0.72 }, draw(g, lt, D0, S) { const e = S.Le('b12'), k = e * 0.62; if (lt < k) { pan(g, lt, k, [540, 830, 1.42], [540, 830, 1.42], g2 => boySit(g2, lt)); lab(g, 9, '30年前', 170); } else { pan(g, lt - k, D0 - k, [540, 830, 1.42], [540, 800, 1.6], g2 => hanaSit(g2, lt)); mood(g, { dark: 0.6 * inv(e + 0.2, D0, lt) }); } } },

  // ── 後編の頭（人の顔から）
  { at: 'c0', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { const k = D0 * 0.45; if (lt < k) { kidS(g, lt, k, S, [], { ...hm, brow: -0.7, mouth: 'line', look: 0, z0: 1.05, z1: 1.14 }); lab(g, 9, '高瀬ハナ（6）', 230); } else pan(g, lt - k, D0 - k, [540, 860, 1.35], [540, 900, 1.08], g2 => hanaSit(g2, lt)); } },
  { at: 'c1', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { const k = D0 * 0.5; if (lt < k) { tokiS(g, lt, k, S, ['c1'], { ...hm, look: -0.6, brow: -0.2, eyes: 'normal', z0: 1.04, z1: 1.1 }); card(g, lt, '高瀬トキコ（67）', '夫の母親', 0.05); } else pan(g, lt - k, D0 - k, [540, 860, 1.1], [540, 840, 1.25], g2 => boySit(g2, lt, { bag: 1 })); } },
  { at: 'c2', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { tokiS(g, lt, D0, S, ['c2'], { ...hm, look: 0, brow: 0.5, eyes: 'normal', z0: 1.12, z1: 1.3 }); } },
  { at: 'c3', finish: { vignette: 0.45 }, draw(g, lt, D0) { pan(g, lt, D0, [420, 920, 1.2], [560, 860, 1.05], g2 => parkHill(g2, { t: lt, sun: 0.7, coat: COAT, hi: inv(D0 * 0.6, D0 * 0.72, lt) })); } },
  { at: 'c4', finish: { vignette: 0.4 }, draw(g, lt, D0, S) { const k = S.Le('c4') * 0.42; if (lt < k) kidS(g, lt, k, S, ['c4'], { ...pk, eyes: 'wide', brow: 0.2, mouth: 'smile', z0: 1.08, z1: 1.14 }); else pan(g, lt - k, D0 - k, [600, 960, 1.0], [520, 960, 1.14], g2 => parkHill(g2, { t: lt, sun: 0.7, coat: COAT, draw: g3 => { const e = ease(inv(k, D0, lt)); figure(g3, P.sachi, { x: lerp(980, 830, e), y: 1200, s: 1.05, walk: lt * 2, mouth: 'smile', brow: -0.4, look: -0.6 }); figure(g3, P.hana, { x: lerp(840, 600, e), y: 1190, s: 1.15, walk: lt * 3, arms: [60, 30, 60, 30], mouth: 'smile', look: -0.6 }); } })); } },
  { at: 'c5', finish: { vignette: 0.4 }, draw(g, lt, D0, S) { const k = S.Le('c5') * 0.45; if (lt < k) { pan(g, lt, k, [540, 860, 1.0], [540, 780, 1.12], g2 => bentoGive(g2, { t: lt, k: inv(k * 0.4, k, lt) })); subBand(g, 0.6); } else { g.save(); sachiS(g, lt - k, D0 - k, S, [], { ...pk, eyes: 'normal', brow: -0.7, look: 0, mouth: 'smile', talk: talking(lt, S, ['c5']) * 0.6, z0: 1.08, z1: 1.08 }); cam(g, { x: 540, y: 820, z: 1.08 }); tears(g, inv(k + 0.3, D0, lt)); g.restore(); } } },
  { at: 'c6', finish: { vignette: 0.5 }, draw(g, lt, D0, S) { g.save(); suitS(g, lt, D0, S, ['c6'], { ...pk, who: 'yuujiC', lapel: '#3a3731', eyes: 'normal', brow: -1, look: 0, mouth: 'frown', z0: 1.12, z1: 1.12 }); cam(g, { x: 540, y: 820, z: 1.12 }); tears(g, inv(0.1, D0 * 0.8, lt), [-1, 1]); g.restore(); } },
  { at: 'c7', finish: { vignette: 0.45 }, draw(g, lt, D0) { const k = D0 * 0.4; if (lt < k) pan(g, lt, k, [540, 860, 1.0], [420, 880, 1.18], g2 => hiyori(g2, { t: lt })); else { pan(g, lt - k, D0 - k, [540, 920, 1.05], [540, 860, 1.2], g2 => oldBox(g2, { t: lt, open: inv(k + 0.6, D0 - 0.4, lt) })); subBand(g, 0.55); } } },
  { at: 'c8', finish: { vignette: 0.45 }, draw(g, lt, D0) { const k = D0 * 0.5; if (lt < k) pan(g, lt, k, [540, 860, 1.0], [560, 840, 1.04], g2 => slippers3(g2, { t: lt, k: inv(0.1, 0.8, lt) })); else pan(g, lt - k, D0 - k, [540, 860, 1.0], [540, 760, 1.12], g2 => slippers3(g2, { only: true, hiK: inv(k + 0.2, k + 0.5, lt) })); subBand(g, 0.75); } },
  { at: 'c9', finish: { vignette: 0.45 }, draw(g, lt, D0, S) { g.save(); suitS(g, lt, D0, S, ['c9'], { ...dr, who: 'yuujiC', lapel: '#3a3731', eyes: 'narrow', brow: -0.9, look: 0, lookY: 0.6, mouth: 'smile', z0: 1.1, z1: 1.1 }); cam(g, { x: 540, y: 820, z: 1.1 }); tears(g, inv(0.2, D0, lt), [-1, 1]); g.restore(); } },
  { at: 'c10', finish: { vignette: 0.45 }, draw(g, lt, D0, S) { const e = S.Le('c10'); g.save(); tokiS(g, lt, D0, S, ['c10'], { ...dr, look: lt < e * 0.4 ? -0.6 : 0, brow: -0.6, eyes: 'normal', mouth: 'smile', z0: 1.12, z1: 1.12 }); cam(g, { x: 540, y: 820, z: 1.12 }); tears(g, inv(e * 0.5, D0, lt)); g.restore(); } },

  // ── 4. 2月25日
  { at: 'd1', finish: { vignette: 0.45 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => dayView(p, w, h, { t: lt, date: '2月25日（木）', rows: [{ ...FEB[0], t: 0.3 }] }), { bgA: '#3a3430', bgB: '#17130f', z0: 1.0, z1: 1.06 }); } },
  { at: 'd2', finish: { vignette: 0.4 }, draw(g, lt, D0, S) { const k = D0 * 0.45; if (lt < k) phone(g, lt, k, (p, w, h) => dayView(p, w, h, { t: 9, date: '2月25日（木）', rows: [FEB[0]] }), { bgA: '#3a3430', bgB: '#17130f', x: 560, y: 960, z0: 1.05, z1: 1.09 }); else suitS(g, lt - k, D0 - k, S, [], { ...dr, brow: -0.4, look: 0, mouth: 'smile', z0: 1.12, z1: 1.18 }); } },
  { at: 'd3', finish: { vignette: 0.45 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => dayView(p, w, h, { t: lt, date: '2月25日（木）', rows: [FEB[0], { ...FEB[1], t: 0.1 }], hi: 1, hiK: inv(D0 * 0.5, D0 * 0.6, lt) }), { bgA: '#3a3430', bgB: '#17130f', y: lerp(960, 860, ease(clamp(lt / D0))), z0: 1.02, z1: 1.12 }); } },
  { at: 'd4', finish: { vignette: 0.35 }, draw(g, lt, D0, S) { const e = S.Le('d4'), k = e * 0.42; if (lt < k) sachiS(g, lt, k, S, [], { ...dr, brow: 0.1, look: -0.2, lookY: 0.4, mouth: 'smile', z0: 1.02, z1: 1.08 }); else {
    pan(g, lt - k, D0 - k, [540, 860, 1.22], [540, 900, 1.02], g2 => { room2(g2, { t: lt, dim: 0, futon: 0 }); const o = { mouth: 'smile', eyes: 'normal', brow: 0.1, lightFrom: 'left' };
      figure(g2, P.sachi, { x: 320, y: 1150, s: 1.25, look: 0.4, arms: [8, 6, 12, 10], ...o }); figure(g2, P.yuuji, { x: 760, y: 1150, s: 1.25, look: -0.4, arms: [12, 10, 8, 6], ...o }); figure(g2, P.hana, { x: 540, y: 1170, s: 1.3, arms: [38, 16, 38, 16], ...o }); });
    mood(g, { dark: 0.85 * inv(e + 0.7, D0, lt) }); } } },
  { at: 'end', noSubs: true, draw(g, lt) {
    endCard(g, lt, { SERIES, EPISODE });
    const a = easeOut(inv(1.6, 2.0, lt)); if (a <= 0) return;
    g.save(); g.globalAlpha = a; fillRR(g, 190, 1390, 700, 150, 24, 'rgba(255,255,255,.06)'); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.25)'; rr(g, 190, 1390, 700, 150, 24); g.stroke(); g.restore();
    text(g, '次の作品', 540, 1432, { size: 30, color: '#8a8f9c', alpha: a, weight: 700 });
    text(g, '見守りカメラ', 540, 1498, { size: 58, color: '#f4f6f8', alpha: a, weight: 900, spacing: 4 });
  } },
];

const SFX = [
  { at: 'cold', type: 'hit', vol: 0.6 }, { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 }, { at: 'k1:end', off: -0.7, type: 'stab', vol: 0.6 }, { at: 'k2', type: 'subdrop', vol: 0.55 }, { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a1:end', off: -0.9, type: 'ping', vol: 0.5 }, { at: 'a2', type: 'wind', dur: 4, vol: 0.4 }, { at: 'a2:end', off: -0.4, type: 'hit', vol: 0.45 }, { at: 'a4:end', off: -0.6, type: 'subdrop', vol: 0.4 }, { at: 'a7', type: 'heartbeat', dur: 3, vol: 0.45 }, { at: 'a8:end', off: -0.6, type: 'stab', vol: 0.55 },
  { at: 'a9', off: 1.6, type: 'rustle', vol: 0.45 }, { at: 'a10', off: 0.4, type: 'ping', vol: 0.3 }, { at: 'a11', type: 'riser', vol: 0.35 }, { at: 'a12:end', off: -0.4, type: 'impact', vol: 0.75 },
  { at: 'b0', type: 'hit', vol: 0.5 }, { at: 'b4', type: 'ping', vol: 0.4 }, { at: 'b5:end', off: -0.7, type: 'stab', vol: 0.5 }, { at: 'b6', type: 'heartbeat', dur: 3, vol: 0.4 }, { at: 'b8', type: 'clock', dur: 4, vol: 0.35 }, { at: 'b9', type: 'scrape', vol: 0.35 }, { at: 'b11', type: 'clock', dur: 4, vol: 0.35 }, { at: 'b12', type: 'riser', vol: 0.3 }, { at: 'b12:end', off: -0.2, type: 'impact', vol: 0.65 },
  { at: 'c0', type: 'hit', vol: 0.45 }, { at: 'c2:end', off: -0.5, type: 'hit', vol: 0.4 }, { at: 'c3', type: 'wind', dur: 4, vol: 0.35 }, { at: 'c4', off: 0.8, type: 'steps', vol: 0.45 }, { at: 'c7', off: 2.2, type: 'rustle', vol: 0.45 }, { at: 'c8', off: 0.5, type: 'hit', vol: 0.3 },
  { at: 'd1', off: 0.3, type: 'ping', vol: 0.55 }, { at: 'd3', off: 0.1, type: 'ping', vol: 0.55 }, { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' }, { at: 'title', mood: 'silence' }, { at: 'a1', mood: 'uneasy' }, { at: 'a7', mood: 'suspense' }, { at: 'a12:end', mood: 'silence' },
  { at: 'b0', mood: 'tension' }, { at: 'b2', mood: 'uneasy' }, { at: 'b4', mood: 'suspense' }, { at: 'b7', mood: 'uneasy' }, { at: 'b11', mood: 'calm' }, { at: 'b12:end', mood: 'silence' },
  { at: 'c0', mood: 'uneasy' }, { at: 'c3', mood: 'calm' }, { at: 'd1', mood: 'calm' }, { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
