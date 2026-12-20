// 家族カレンダー 第1話「予定」— 映像・効果音・BGM
// 手がかり（最終話までに回収）：夜中の2時14分／家族で温泉（12月30日）／古いスマホ／赤いコート／ママがいなくなる日の ママ は誰か
import { W, H, clamp, lerp, inv, ease, easeOut, fillRR, circ, line, poly, vgrad, glow, rgba, cam, text, tag } from '../../engine/core.js';
import { mood, figure } from '../../engine/noir.js';
import { bedroom } from '../../engine/classsets.js';
import { kitchen } from '../../engine/boshisets.js';
import { CL, monthView, eventDetail, eventList, deviceList, livingNight, zooGate, crowd } from '../../engine/calsets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, chikaS, faceS, aoiS, renS, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep01.script.js';

const night = { bgA: '#101826', bgB: '#04060a' };
const bedBack = g => bedroom(g, { glowA: 1 });
const kitBack = g => kitchen(g, { dawn: 0.55 });
const kit = { bgA: '#3a3a40', bgB: '#1a1a1e' };
const zooBack = g => zooGate(g, { clock: 10 });
const zoo = { bgA: '#9cc8ec', bgB: '#dfeef6' };

// 12月の予定（ママ＝ピンク・パパ＝緑・家族＝青）。パパの色の予定のうち、夜中に入ったものがこの子の予定
const M = CL.mama, PA = CL.papa, F = CL.fam;
const EV = {
  5: [{ s: '発表会', c: M }], 8: [{ s: '出張', c: PA }], 9: [{ s: '制服の採寸', c: PA }], 11: [{ s: '歯医者', c: M }],
  16: [{ s: '三者面談', c: PA }], 19: [{ s: 'どうぶつえん', c: PA }], 22: [{ s: 'ピアノ発表会', c: PA }], 24: [{ s: 'クリスマス', c: F }],
  30: [{ s: '家族で温泉', c: F }, { s: 'ママがいなく…', c: PA }],
};
const EV0 = { ...EV, 30: [{ s: '家族で温泉', c: F }] };
const SEL30 = (t0 = 0) => [{ s: '家族で温泉', sub: '終日・入れた人 ママ', c: F }, { s: 'ママがいなくなる日', sub: '終日・入れた人 パパ', c: PA, red: true, t: t0 }];
const MAMA = { date: '12月30日（水）', when: '終日', title: 'ママがいなくなる日', author: 'パパ', created: '12月17日 午前2:14', c: PA, red: true };
const ZOO = { date: '12月19日（土）', when: '10:00〜', title: 'パパと、どうぶつえん', author: 'パパ', created: '12月14日 午前2:09', c: PA };
// パパのアカウントで夜中に入った予定（11月から）
const NIGHT = [
  { date: '11月21日（土）', s: 'ピアノのレッスン', at: '午前1:48' },
  { date: '11月28日（土）', s: 'パパと、映画', at: '午前2:31' },
  { date: '12月9日（水）', s: '中学の制服の採寸', at: '午前2:05' },
  { date: '12月16日（水）', s: '三者面談', at: '午前1:57' },
  { date: '12月22日（火）', s: 'ピアノの発表会', at: '午前2:22' },
  { date: '12月30日（水）', s: 'ママがいなくなる日', at: '午前2:14', red: true },
];

const nphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { ...night, ...o });
const month = (lt, o = {}) => (p, w, h) => monthView(p, w, h, { t: lt + 9, events: EV, ...o });
// 名前の札
const card = (g, lt, a1, a2, t0 = 0.2) => { const a = inv(t0, t0 + 0.3, lt); g.save(); g.globalAlpha = a; fillRR(g, 230, 180, 620, 130, 20, 'rgba(10,12,18,.88)'); text(g, a1, 540, 230, { size: 48, color: '#fff' }); text(g, a2, 540, 282, { size: 30, color: '#cfe2f8' }); g.restore(); };
// 月の画面の 30日 は、スマホの中の (cw*3.5, 250+30+4*90+45) → 画面では (140+16+384, 80+16+685)
const D30 = { x: 540 + 0, y: 781 }, D19 = { x: 156 + 768 / 7 * 6.5, y: 96 + 280 + 2 * 90 + 45 };
// 動物園：遠くの夫と、赤いコートの女の子
const pair = (g, lt, { aoi = 1, walk = null, dx = 0 } = {}) => {
  const w = walk ?? lt * 0.9;
  figure(g, P.daisuke, { x: 470 + dx, y: 1180, s: 1.25, walk: w, arms: aoi ? [6, 0, 26, 0] : [6, 0, 6, 0], turn: aoi ? 0.35 : 0, lightFrom: 'left' });
  if (aoi) figure(g, P.aoi, { x: 640 + dx, y: 1180, s: 1.25, walk: w + 0.5, arms: [26, 0, 6, 0], turn: -0.4, lightFrom: 'left', alpha: clamp(aoi) });
};
const ringAt = (g, x, y, rx, ry, k, w = 8) => { if (k <= 0) return; g.save(); g.globalAlpha = clamp(k); g.lineWidth = w; g.strokeStyle = CL.red; g.beginPath(); g.ellipse(x, y, rx, ry, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(k * 1.2)); g.stroke(); g.restore(); };
// 女の子の手の中の、夫の古いスマホ（ひびの入った銀色）
const oldPhoneHand = (g, lt, D0) => {
  bg(g, '#8aa8c0', '#3a4654'); zooGate(g, { clock: 10, dim: 0.5 });
  g.save(); cam(g, { x: 540, y: 960, z: slow(lt, D0, 0.92, 1.0) });
  // 赤いコートのそで
  poly(g, [[1080, 1200], [700, 1000], [640, 1120], [1000, 1400]], '#b02a32');
  circ(g, 640, 940, 70, '#e8d3c0');
  g.save(); g.translate(540, 760); g.rotate(-0.12);
  g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 40; fillRR(g, -190, -330, 380, 660, 44, '#9a9ea6'); g.shadowColor = 'transparent';
  fillRR(g, -170, -310, 340, 620, 30, '#0c0e14');
  g.save(); g.beginPath(); g.rect(-170, -310, 340, 620); g.clip(); g.translate(-170, -310); g.scale(340 / 768, 620 / 968); monthView(g, 768, 968, { t: 9, events: EV }); g.restore();
  line(g, -120, -250, 60, 40, 3, 'rgba(255,255,255,.55)'); line(g, 60, 40, 150, 120, 3, 'rgba(255,255,255,.45)');
  g.restore();
  circ(g, 700, 1000, 56, '#e8d3c0');
  g.restore();
};

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 1, title: '予定',
    back: g2 => { bedroom(g2, { glowA: 1.4 }); },
    face: g2 => {
      fillRR(g2, 140, 1260, 800, 84, 42, 'rgba(0,0,0,.7)'); circ(g2, 190, 1302, 16, CL.app); text(g2, '私が入れていない、家族の予定', 220, 1304, { size: 38, color: '#fff', align: 'left', weight: 800 });
      g2.save(); g2.shadowColor = 'rgba(0,0,0,.6)'; g2.shadowBlur = 30; fillRR(g2, 150, 1380, 780, 300, 28, '#fff'); g2.restore();
      fillRR(g2, 150, 1380, 22, 300, 11, CL.papa);
      text(g2, '12月30日（水）終日', 210, 1435, { size: 32, color: CL.sub, align: 'left', weight: 800 });
      text(g2, 'ママがいなくなる日', 210, 1520, { size: 64, color: CL.red, align: 'left', weight: 900 });
      text(g2, '入れた人　パパ・午前2:14', 210, 1610, { size: 34, color: CL.text, align: 'left', weight: 800 });
    },
  });
}

const SHOTS = [
  // ── 冒頭：1フレーム目から、夜のチカの顔（スマホの光）
  { at: 'cold', off: -0.3, finish: { vignette: 0.6 }, draw(g, lt, D0, S) { chikaS(g, lt, 1, S, [], { back: bedBack, ...night, eyes: 'wide', brow: -0.5, look: 0.1, phoneLight: true, z0: 1.1, z1: 1.1 }); } },
  { at: 'k1', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: bedBack, ...night, eyes: 'wide', brow: -0.5, look: 0.1, phoneLight: true, z0: 1.1, z1: 1.2 }); } },
  { at: 'turn', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { renS(g, lt, D0, S, [], { back: bedBack, ...night, eyes: 'wide', brow: -0.4, lookY: -0.6, phoneLight: true, z0: 1.05, z1: 1.08 }); } },
  { at: 'k2', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { renS(g, lt, D0, S, ['k2'], { back: bedBack, ...night, eyes: 'normal', brow: -0.4, lookY: -0.6, mouth: 'frown', phoneLight: true, z0: 1.08, z1: 1.14 }); } },
  { at: 'k3', finish: { vignette: 0.65 }, draw(g, lt, D0) { nphone(g, lt, D0, month(lt, { hi: 30, hiK: inv(0.3, 0.8, lt), newDay: 30 }), { x: lerp(540, D30.x, ease(clamp(lt / D0))), y: lerp(960, D30.y, ease(clamp(lt / D0))), z0: 1.0, z1: 1.7 }); subBand(g, 0.6); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. 夜中の2時14分
  { at: 'a1', draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: kitBack, ...kit, eyes: 'normal', brow: -0.1, mouth: 'line', lightFrom: 'right' }); card(g, lt, '松井チカ（34）', '息子のレンは、5歳'); } },
  { at: 'a2', draw(g, lt, D0) { nphone(g, lt, D0, month(lt, { events: EV0 })); tag(g, '夫と2人で入れている', 540, 1110, { size: 36, bg: CL.app, color: '#06182a', alpha: inv(0.4, 0.7, lt) }); } },
  { at: 'a3', draw(g, lt, D0) { nphone(g, lt, D0, month(lt, { events: EV0, sel: '12月30日（水）', selRows: SEL30(99).slice(0, 1), hi: 30, hiK: inv(D0 * 0.5, D0 * 0.8, lt) }), { y: lerp(960, 1000, ease(clamp(lt / D0))), z0: 1.0, z1: 1.1 }); } },
  { at: 'a4', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, month(lt, { sel: '12月30日（水）', selRows: SEL30(9.4), hi: 30, hiK: 1, newDay: 30 }), { y: lerp(1000, 1100, ease(clamp(lt / D0))), z0: 1.1, z1: 1.3 }); subBand(g, 0.6); } },
  { at: 'a5', draw(g, lt, D0, S) { chikaS(g, lt, D0, S, ['a5'], { back: kitBack, ...kit, eyes: 'normal', brow: -0.4, look: 0.5, lightFrom: 'right' }); } },
  { at: 'a6', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'daisuke', ['a6'], { back: kitBack, ...kit, eyes: 'narrow', brow: 0.1, mouth: 'smile', look: -0.4 }); card(g, lt, '松井ダイスケ（38）', 'チカの夫'); } },
  { at: 'a7', draw(g, lt, D0, S) { renS(g, lt, D0, S, [], { back: kitBack, ...kit, eyes: 'normal', brow: -0.3, lookY: -0.5, look: 0.3, mouth: 'frown' }); card(g, lt, '松井レン（5）', 'ひらがなが読める'); } },
  { at: 'a8', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => eventDetail(p, w, h, { e: MAMA, authorK: inv(D0 * 0.3, D0 * 0.5, lt), t: lt }), { y: lerp(960, 900, ease(clamp(lt / D0))), z0: 1.0, z1: 1.12 }); } },
  { at: 'a9', finish: { vignette: 0.65 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => eventDetail(p, w, h, { e: MAMA, authorK: 0.35, timeK: inv(0.3, 0.7, lt), t: lt }), { y: lerp(900, 880, ease(clamp(lt / D0))), z0: 1.12, z1: 1.4 }); subBand(g, 0.6); } },
  { at: 'a10', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'daisuke', [], { back: bedBack, ...night, eyes: 'closed', brow: 0, mouth: 'line', lightFrom: 'left', z0: 1.0, z1: 1.08 }); mood(g, { dark: 0.2 }); tag(g, '午前2:14', 540, 230, { size: 44, bg: '#0b0d12', color: '#9cc8ff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'a11', finish: { vignette: 0.65 }, draw(g, lt, D0) { g.save(); cam(g, { x: lerp(560, 640, ease(clamp(lt / D0))), y: 760, z: slow(lt, D0, 1.0, 1.25) }); livingNight(g, { t: lt, clock: '2:14' }); g.restore(); tag(g, '夫のスマホ　朝まで充電', 540, 1110, { size: 36, bg: '#0b0d12', color: '#fff', alpha: inv(0.4, 0.7, lt) }); } },
  { at: 'a12', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: bedBack, ...night, eyes: 'wide', brow: -0.7, look: 0, phoneLight: true, z0: 1.1, z1: 1.25 }); mood(g, { dark: 0.25 * ease(clamp(lt / D0)) }); } },

  // ── 中編の頭：夜中の2時に誰かが書いた予定（人の顔から）
  { at: 'b0', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: bedBack, ...night, eyes: 'wide', brow: -0.5, look: 0.2, phoneLight: true, z0: 1.05, z1: 1.12 }); tag(g, '入れた人 パパ・午前2:14', 540, 230, { size: 40, bg: CL.red, color: '#fff', alpha: inv(0.3, 0.6, lt) }); } },

  // ── 2. もう1台
  { at: 'b1', finish: { vignette: 0.55 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => eventList(p, w, h, { t: lt + 9, rows: NIGHT, scroll: lerp(0, 120, ease(inv(0.3, D0, lt))) })); } },
  { at: 'b2', finish: { vignette: 0.6 }, draw(g, lt, D0) { const k = clamp(lt / D0); nphone(g, lt, D0, (p, w, h) => eventList(p, w, h, { t: lt + 9, rows: NIGHT, scroll: 120, hi: k < 0.33 ? 3 : k < 0.66 ? 4 : 2, hiK: 1 })); } },
  { at: 'b3', draw(g, lt, D0, S) { renS(g, lt, D0, S, [], { back: kitBack, ...kit, eyes: 'normal', mouth: 'smile', look: 0.2 }); tag(g, 'レン　5歳', 540, 230, { size: 44, bg: CL.ren, color: '#2a1a06', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'b4', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => eventList(p, w, h, { t: lt + 9, rows: NIGHT, scroll: 120, hi: 2, hiK: 1 }), { y: lerp(960, 700, ease(inv(0, D0 * 0.6, lt))), z0: 1.0, z1: 1.35 }); tag(g, '小学6年生？', 540, 230, { size: 40, bg: CL.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) }); } },
  { at: 'b5', finish: { vignette: 0.55 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => deviceList(p, w, h, { t: lt })); } },
  { at: 'b6', finish: { vignette: 0.65 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => deviceList(p, w, h, { t: 9, hi: 1, hiK: inv(0.2, 0.5, lt) }), { y: lerp(960, 560, ease(inv(0, D0 * 0.6, lt))), z0: 1.0, z1: 1.5 }); } },
  { at: 'b7', draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: kitBack, ...kit, eyes: 'narrow', brow: 0.3, look: 0.6, mouth: 'line', lightFrom: 'right' }); tag(g, '2年前「古いスマホは売った」', 540, 230, { size: 38, bg: '#0b0d12', color: '#fff', alpha: inv(0.3, 0.6, lt) }); } },
  { at: 'b8', draw(g, lt, D0, S) { chikaS(g, lt, D0, S, ['b8'], { back: kitBack, ...kit, eyes: 'normal', brow: -0.2, look: 0.6, lightFrom: 'right' }); } },
  { at: 'b9', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'daisuke', ['b9'], { back: kitBack, ...kit, eyes: 'normal', brow: 0.4, mouth: 'smile', look: -0.8, sweat: lt, z0: 1.05, z1: 1.12 }); } },
  { at: 'b10', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, month(lt, { hi: 19, hiK: inv(0.3, 0.8, lt) }), { x: lerp(540, D19.x, ease(clamp(lt / D0))), y: lerp(960, D19.y, ease(clamp(lt / D0))), z0: 1.0, z1: 1.6 }); } },
  { at: 'b11', finish: { vignette: 0.65 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => eventDetail(p, w, h, { e: ZOO, authorK: inv(0.6, 0.9, lt), t: lt }), { y: lerp(900, 640, ease(inv(0, D0, lt))), z0: 1.05, z1: 1.3 }); } },
  { at: 'b12', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: kitBack, ...kit, eyes: 'wide', brow: -0.7, look: 0, mouth: 'open', lightFrom: 'right', z0: 1.1, z1: 1.25 }); mood(g, { dark: 0.3 * ease(clamp(lt / D0)) }); } },

  // ── 後編の頭：夫をパパと呼ぶ子（人の顔から）
  { at: 'c0', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: bedBack, ...night, eyes: 'narrow', brow: 0.3, look: 0.2, phoneLight: true, z0: 1.05, z1: 1.1 }); tag(g, 'パパと、どうぶつえん', 540, 230, { size: 40, bg: CL.papa, color: '#06201a', alpha: inv(0.3, 0.6, lt) }); } },

  // ── 3. 動物園
  { at: 'c1', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'daisuke', ['c1'], { back: kitBack, ...kit, eyes: 'normal', brow: 0.2, mouth: 'smile', look: 0.3 }); } },
  { at: 'c2', finish: { vignette: 0.45 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 800, z: slow(lt, D0, 1.0, 1.06) }); zooGate(g, { t: lt, clock: 9.9 }); crowd(g, lt, {}); g.restore(); tag(g, '12月19日（土）', 540, 230, { size: 44, bg: '#0b0d12', color: '#fff', alpha: inv(0.3, 0.6, lt) }); } },
  { at: 'c3', finish: { vignette: 0.5 }, draw(g, lt, D0) { g.save(); cam(g, { x: lerp(540, 915, ease(clamp(lt / D0))), y: lerp(800, 760, ease(clamp(lt / D0))), z: slow(lt, D0, 1.0, 2.0) }); zooGate(g, { t: lt, clock: 10 }); crowd(g, lt, {}); g.restore(); } },
  { at: 'c4', finish: { vignette: 0.55 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, 1.0, 1.12) }); zooGate(g, { t: lt, clock: 10 }); crowd(g, lt, { n: 6, a: 0.4 }); pair(g, lt, { aoi: 0, walk: 0 }); ringAt(g, 470, 640, 120, 140, inv(D0 * 0.3, D0 * 0.6, lt)); g.restore(); } },
  { at: 'c5', finish: { vignette: 0.55 }, draw(g, lt, D0) { g.save(); cam(g, { x: lerp(540, 620, ease(clamp(lt / D0))), y: 800, z: slow(lt, D0, 1.12, 1.4) }); zooGate(g, { t: lt, clock: 10 }); pair(g, lt, { aoi: inv(0, 0.4, lt), walk: 0 }); ringAt(g, 640, 700, 100, 120, inv(D0 * 0.4, D0 * 0.7, lt)); g.restore(); } },
  { at: 'c6', draw(g, lt, D0, S) { aoiS(g, lt, D0, S, ['c6'], { back: zooBack, ...zoo, eyes: 'normal', brow: 0.2, mouth: 'smile', look: 0.6 }); } },
  { at: 'c7', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'daisuke', [], { back: zooBack, ...zoo, eyes: 'narrow', brow: 0.3, mouth: 'smile', look: -0.3, lightFrom: 'left', z0: 1.0, z1: 1.1 }); } },
  { at: 'c8', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: zooBack, ...zoo, eyes: 'wide', brow: -0.6, mouth: 'open', look: 0.3, z0: 1.05, z1: 1.2 }); mood(g, { dark: 0.25 * ease(clamp(lt / D0)) }); } },

  // ── 4. 引き
  { at: 'look', finish: { vignette: 0.6 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 820, z: 1.15 }); zooGate(g, { t: lt, clock: 10, dim: 0.2 }); figure(g, P.aoi, { x: 600, y: 1180, s: 1.3, turn: -0.2, lightFrom: 'left' }); figure(g, P.daisuke, { x: 200 - lt * 120, y: 1180, s: 1.25, walk: lt, turn: -0.6, lightFrom: 'left' }); g.restore(); } },
  { at: 'd1', finish: { vignette: 0.65 }, draw(g, lt, D0) { g.save(); cam(g, { x: 600, y: lerp(820, 600, ease(clamp(lt / D0))), z: slow(lt, D0, 1.15, 1.9) }); zooGate(g, { t: lt, clock: 10, dim: 0.25 }); figure(g, P.aoi, { x: 600, y: 1180, s: 1.3, turn: 0, lightFrom: 'left' }); g.restore(); } },
  { at: 'd2', finish: { vignette: 0.65 }, draw(g, lt, D0) { oldPhoneHand(g, lt, D0); tag(g, '夫の、古いスマホ', 540, 230, { size: 42, bg: CL.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) }); } },
  { at: 'd3', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { aoiS(g, lt, D0, S, ['d3'], { back: g2 => zooGate(g2, { clock: 10, dim: 0.35 }), ...zoo, eyes: 'normal', brow: -0.1, mouth: 'line', look: 0, z0: 1.05, z1: 1.15 }); } },
  { at: 'd4', finish: { vignette: 0.72 }, draw(g, lt, D0, S) { aoiS(g, lt, D0, S, ['d4'], { back: g2 => zooGate(g2, { clock: 10, dim: 0.45 }), ...zoo, eyes: 'normal', brow: 0.2, mouth: 'line', look: 0, z0: 1.15, z1: 1.28 }); } },
  { at: 'd5', finish: { vignette: 0.8 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: g2 => zooGate(g2, { clock: 10, dim: 0.5 }), ...zoo, eyes: 'wide', brow: -0.7, mouth: 'line', look: 0, z0: 1.1, z1: 1.35 }); mood(g, { dark: 0.2 + inv(D0 * 0.6, D0 + 0.8, lt) * 0.7 }); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'ping', vol: 0.7 },
  { at: 'cold', off: 0.1, type: 'hit', vol: 0.5 },
  { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'turn', type: 'stab', vol: 0.5 },
  { at: 'k3', type: 'subdrop', vol: 0.6 },
  { at: 'k3', off: 0.4, type: 'stab', vol: 0.6 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a2', type: 'tap3', vol: 0.35 },
  { at: 'a4', type: 'notif', vol: 0.5 },
  { at: 'a4:end', off: -0.6, type: 'stab', vol: 0.6 },
  { at: 'a8', type: 'riser', vol: 0.4 },
  { at: 'a8:end', off: -0.7, type: 'hit', vol: 0.6 },
  { at: 'a9', type: 'clock', vol: 0.4 },
  { at: 'a10', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'a11', type: 'clock', vol: 0.35 },
  { at: 'a12', type: 'subdrop', vol: 0.7 },
  { at: 'b0', type: 'hit', vol: 0.5 },
  { at: 'b1', type: 'tap3', vol: 0.35 },
  { at: 'b3:end', off: -0.6, type: 'stab', vol: 0.6 },
  { at: 'b5', type: 'tap3', vol: 0.35 },
  { at: 'b6', type: 'riser', vol: 0.45 },
  { at: 'b6:end', off: -0.6, type: 'stab', vol: 0.7 },
  { at: 'b9', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'b10', type: 'riser', vol: 0.4 },
  { at: 'b11', off: 0.3, type: 'hit', vol: 0.7 },
  { at: 'b12', type: 'subdrop', vol: 0.7 },
  { at: 'c0', type: 'hit', vol: 0.5 },
  { at: 'c3', type: 'clock', vol: 0.4 },
  { at: 'c4', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'c4:end', off: -0.6, type: 'stab', vol: 0.6 },
  { at: 'c5', type: 'riser', vol: 0.45 },
  { at: 'c8', type: 'subdrop', vol: 0.7 },
  { at: 'look', type: 'stab', vol: 0.5 },
  { at: 'd1', type: 'heartbeat', dur: 4, vol: 0.5 },
  { at: 'd2', off: 0.3, type: 'hit', vol: 0.6 },
  { at: 'd3', type: 'riser', vol: 0.45 },
  { at: 'd4:end', off: -0.4, type: 'stab', vol: 0.7 },
  { at: 'd5:end', off: 0.3, type: 'subdrop', vol: 0.7 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'uneasy' },
  { at: 'a8', mood: 'suspense' },
  { at: 'a12:end', mood: 'silence' },
  { at: 'b0', mood: 'uneasy' },
  { at: 'b5', mood: 'suspense' },
  { at: 'b12:end', mood: 'silence' },
  { at: 'c0', mood: 'tension' },
  { at: 'c2', mood: 'uneasy' },
  { at: 'c4', mood: 'suspense' },
  { at: 'c8', mood: 'silence' },
  { at: 'd1', mood: 'thriller' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
