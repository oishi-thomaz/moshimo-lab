// 家族カレンダー 第2話「パパ」— 映像・効果音・BGM
// 手がかり（最終話までに回収）：夜中の2時14分／家族で温泉（12月30日）／赤いコート／ママがいなくなる日の ママ はアオイのママ
import { W, H, clamp, lerp, inv, ease, easeOut, fillRR, circ, line, poly, vgrad, glow, rgba, cam, text, tag } from '../../engine/core.js';
import { mood, figure } from '../../engine/noir.js';
import { bedroom } from '../../engine/classsets.js';
import { CL, monthView, eventDetail, deviceList, zooGate, crowd, parkDay, kitchenNight } from '../../engine/calsets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, chikaS, faceS, aoiS, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep02.script.js';

const night = { bgA: '#101826', bgB: '#04060a' };
const bedBack = g => bedroom(g, { glowA: 1 });
const zooBack = g => zooGate(g, { clock: 10 });
const zooDim = d => g => zooGate(g, { clock: 10, dim: d });
const zoo = { bgA: '#9cc8ec', bgB: '#dfeef6' };
const kitBack = g => kitchenNight(g, {});
const kit = { bgA: '#1c1a1e', bgB: '#08080a' };
const parkBack = g => parkDay(g, {});
const park = { bgA: '#b8cce0', bgB: '#e8eef2' };

// 12月の予定（ママ＝ピンク・パパ＝緑・家族＝青）
const M = CL.mama, PA = CL.papa, F = CL.fam;
const EV = {
  5: [{ s: '発表会', c: M }], 8: [{ s: '出張', c: PA }], 9: [{ s: '制服の採寸', c: PA }], 11: [{ s: '歯医者', c: M }],
  16: [{ s: '三者面談', c: PA }], 19: [{ s: 'どうぶつえん', c: PA }], 22: [{ s: 'ピアノ発表会', c: PA }], 24: [{ s: 'クリスマス', c: F }],
  30: [{ s: '家族で温泉', c: F }, { s: 'ママがいなく…', c: PA }],
};
const EV2 = { ...EV, 30: [{ s: '家族で温泉', c: F }, { s: 'ママがいなく…', c: PA }, { s: 'アオイ、パパ…', c: PA }] };
const SEL30 = [{ s: '家族で温泉', sub: '終日・入れた人 ママ', c: F }, { s: 'ママがいなくなる日', sub: '終日・入れた人 パパ', c: PA, red: true }];
const AOI = { date: '12月30日（水）', when: '終日', title: 'アオイ、パパの家へ', author: 'パパ', created: '12月21日 午前2:14', c: PA, red: true };

const nphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { ...night, ...o });
const month = (lt, o = {}) => (p, w, h) => monthView(p, w, h, { t: lt + 9, events: EV, ...o });
// 名前の札
const card = (g, lt, a1, a2, t0 = 0.2) => { const a = inv(t0, t0 + 0.3, lt); g.save(); g.globalAlpha = a; fillRR(g, 230, 180, 620, 130, 20, 'rgba(10,12,18,.88)'); text(g, a1, 540, 230, { size: 48, color: '#fff' }); text(g, a2, 540, 282, { size: 30, color: '#cfe2f8' }); g.restore(); };
const D30 = { x: 540, y: 781 };
// 赤いコートの女の子の手の中の、夫の古いスマホ（ひびの入った銀色）
const oldPhoneHand = (g, lt, D0) => {
  bg(g, '#8aa8c0', '#3a4654'); zooGate(g, { clock: 10, dim: 0.5 });
  g.save(); cam(g, { x: 540, y: 960, z: slow(lt, D0, 0.92, 1.0) });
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
// 動物園の入口：夫・アオイ・（手前の）チカの背中
const gate3 = (g, lt, { dad = 1, dadX = 360, aoi = 1, back = 1 } = {}) => {
  zooGate(g, { t: lt, clock: 10 }); crowd(g, lt, { n: 5, a: 0.35 });
  if (dad) figure(g, P.daisuke, { x: dadX, y: 1180, s: 1.3, turn: 0.4, lightFrom: 'left', alpha: clamp(dad) });
  if (aoi) figure(g, P.aoi, { x: 640, y: 1180, s: 1.3, turn: -0.3, lightFrom: 'left' });
  if (back) { g.save(); g.globalAlpha = 0.92; circ(g, 900, 1380, 150, '#3a2418'); fillRR(g, 700, 1480, 420, 500, 120, P.chika.top); g.restore(); }
};
// 公園のベンチの2人（左にチカ・右にアオイ）
const bench2 = (g, lt, { dim = 0, z0 = 1.0, z1 = 1.06, x = 540 } = {}) => {
  g.save(); cam(g, { x, y: 900, z: slow(lt, 3, z0, z1) }); parkDay(g, { t: lt, dim });
  figure(g, P.chika, { x: 400, y: 1240, s: 1.2, turn: 0.35, lightFrom: 'right' });
  figure(g, P.aoi, { x: 690, y: 1250, s: 1.0, turn: -0.2, lightFrom: 'right' });
  fillRR(g, 120, 1176, 840, 26, 6, '#7a5a3e');
  g.restore();
};
// 夫のいないベッドの右側（めくれた掛け布団・へこんだまくら）
const emptyBed = (g, lt, D0) => {
  g.save(); cam(g, { x: 600, y: 1000, z: slow(lt, D0, 1.0, 1.12) }); bedroom(g, { glowA: 0.6, dim: 0.3 });
  fillRR(g, 560, 880, 380, 150, 60, '#3a4460'); poly(g, [[640, 900], [880, 900], [860, 960], [660, 950]], 'rgba(0,0,0,.25)');
  poly(g, [[520, 1040], [1140, 1040], [1140, 1300], [760, 1180]], '#2e3854');
  g.restore();
};

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 2, title: 'パパ',
    back: g2 => { zooGate(g2, { clock: 10, dim: 0.55 }); },
    face: g2 => {
      fillRR(g2, 140, 1260, 800, 84, 42, 'rgba(0,0,0,.7)'); circ(g2, 190, 1302, 16, CL.app); text(g2, '夫を パパ と呼ぶ、赤いコートの女の子', 220, 1304, { size: 36, color: '#fff', align: 'left', weight: 800 });
      g2.save(); g2.shadowColor = 'rgba(0,0,0,.6)'; g2.shadowBlur = 30; fillRR(g2, 150, 1380, 780, 300, 28, '#fff'); g2.restore();
      fillRR(g2, 150, 1380, 22, 300, 11, CL.papa);
      text(g2, '12月30日（水）終日', 210, 1435, { size: 32, color: CL.sub, align: 'left', weight: 800 });
      text(g2, 'ママがいなくなる日', 210, 1520, { size: 64, color: CL.red, align: 'left', weight: 900 });
      text(g2, '入れた人　パパ・午前2:14', 210, 1610, { size: 34, color: CL.text, align: 'left', weight: 800 });
    },
  });
}

const SHOTS = [
  // ── 冒頭：1フレーム目から、赤いコートの女の子の顔（動物園の入口）
  { at: 'cold', off: -0.3, finish: { vignette: 0.6 }, draw(g, lt, D0, S) { aoiS(g, lt, 1, S, [], { back: zooDim(0.3), ...zoo, eyes: 'normal', brow: -0.1, mouth: 'line', look: 0, z0: 1.1, z1: 1.1 }); } },
  { at: 'k1', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { aoiS(g, lt, D0, S, [], { back: zooDim(0.3), ...zoo, eyes: 'normal', brow: -0.1, mouth: 'line', look: 0, z0: 1.1, z1: 1.2 }); tag(g, '夫が手をつないでいた女の子', 540, 230, { size: 40, bg: CL.red, color: '#fff', alpha: inv(0.4, 0.7, lt) }); } },
  { at: 'k2', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { aoiS(g, lt, D0, S, ['k2'], { back: zooDim(0.4), ...zoo, eyes: 'normal', brow: 0, mouth: 'line', look: 0, z0: 1.2, z1: 1.3 }); } },
  { at: 'k3', finish: { vignette: 0.65 }, draw(g, lt, D0) { oldPhoneHand(g, lt, D0); tag(g, '夜中に予定を入れていたのは', 540, 230, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.3, 0.6, lt) }); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. 動物園の入口
  { at: 'a1', draw(g, lt, D0, S) { aoiS(g, lt, D0, S, ['a1'], { back: zooBack, ...zoo, eyes: 'normal', brow: 0, mouth: 'line', look: 0.1 }); card(g, lt, '森下アオイ（12）', '小学6年生'); } },
  { at: 'a2', finish: { vignette: 0.55 }, draw(g, lt, D0) { g.save(); cam(g, { x: 600, y: lerp(820, 760, ease(clamp(lt / D0))), z: slow(lt, D0, 1.1, 1.5) }); gate3(g, lt, { dad: 0, back: 0 }); g.restore(); tag(g, '夫の、古いスマホ', 540, 230, { size: 42, bg: CL.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) }); } },
  { at: 'a3', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'daisuke', ['a3'], { back: zooBack, ...zoo, eyes: lt > D0 * 0.6 ? 'wide' : 'normal', brow: lt > D0 * 0.6 ? -0.5 : 0.2, mouth: lt > D0 * 0.6 ? 'open' : 'smile', look: -0.2, lightFrom: 'left' }); } },
  { at: 'a4', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'daisuke', [], { back: zooDim(0.2), ...zoo, eyes: 'wide', brow: -0.6, mouth: 'line', look: 0.3, lightFrom: 'left', sweat: lt, z0: 1.05, z1: 1.18 }); } },
  { at: 'a5', draw(g, lt, D0, S) { chikaS(g, lt, D0, S, ['a5'], { back: zooBack, ...zoo, eyes: 'narrow', brow: -0.5, look: -0.3, mouth: 'line' }); card(g, lt, '松井チカ（34）', 'ダイスケの妻'); } },
  { at: 'a6', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { aoiS(g, lt, D0, S, ['a6'], { back: zooBack, ...zoo, eyes: 'narrow', brow: 0.1, lookY: -0.4, look: -0.5, mouth: 'line' }); } },
  { at: 'a7', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'daisuke', ['a7'], { back: zooDim(0.35), ...zoo, eyes: lt < D0 * 0.4 ? 'closed' : 'narrow', brow: -0.6, mouth: 'line', look: 0.4, lightFrom: 'left', z0: 1.1, z1: 1.25 }); mood(g, { dark: 0.2 * ease(clamp(lt / D0)) }); } },
  { at: 'a8', finish: { vignette: 0.65 }, draw(g, lt, D0) { g.save(); cam(g, { x: 520, y: 820, z: slow(lt, D0, 1.0, 1.1) }); gate3(g, lt, { dad: 1, dadX: 470, back: 1 }); g.restore(); tag(g, '12年間', 540, 230, { size: 48, bg: '#0b0d12', color: '#fff', alpha: inv(D0 * 0.5, D0 * 0.7, lt) }); } },
  { at: 'a9', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: zooDim(0.3), ...zoo, eyes: 'wide', brow: -0.7, look: 0, mouth: 'open', z0: 1.1, z1: 1.28 }); mood(g, { dark: 0.3 * ease(clamp(lt / D0)) }); tag(g, '土曜の休日出勤', 540, 230, { size: 42, bg: CL.papa, color: '#06201a', alpha: inv(0.3, 0.6, lt) }); } },

  // ── 中編の頭：夫の娘（人の顔から）
  { at: 'b0', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: kitBack, ...kit, eyes: 'wide', brow: -0.5, look: 0.3, mouth: 'line', lightFrom: 'right', z0: 1.05, z1: 1.12 }); tag(g, '夫の娘　12歳', 540, 230, { size: 42, bg: CL.red, color: '#fff', alpha: inv(0.3, 0.6, lt) }); } },

  // ── 2. その夜の台所
  { at: 'b1', finish: { vignette: 0.55 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, 1.0, 1.08) }); kitchenNight(g, { t: lt }); figure(g, P.daisuke, { x: 300, y: 1120, s: 1.15, turn: 0.5, lightFrom: 'right' }); figure(g, P.chika, { x: 780, y: 1120, s: 1.1, turn: -0.5, lightFrom: 'left' }); fillRR(g, -60, 1000, W + 120, 70, 8, '#5a4636'); g.restore(); tag(g, 'その夜', 540, 230, { size: 44, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'b2', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'daisuke', ['b2'], { back: kitBack, ...kit, eyes: 'narrow', brow: -0.4, lookY: 0.6, mouth: 'line', lightFrom: 'left' }); tag(g, '26歳', 540, 230, { size: 44, bg: '#0b0d12', color: '#fff', alpha: inv(0.3, 0.6, lt) }); } },
  { at: 'b3', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'daisuke', ['b3'], { back: kitBack, ...kit, eyes: 'narrow', brow: -0.5, lookY: 0.6, mouth: 'line', lightFrom: 'left', z0: 1.05, z1: 1.1 }); tag(g, '月に1度', 540, 230, { size: 44, bg: '#0b0d12', color: '#fff', alpha: inv(0.3, 0.6, lt) }); } },
  { at: 'b4', draw(g, lt, D0, S) { chikaS(g, lt, D0, S, ['b4'], { back: kitBack, ...kit, eyes: 'narrow', brow: -0.3, look: -0.5, mouth: 'line', lightFrom: 'right' }); } },
  { at: 'b5', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'daisuke', ['b5'], { back: kitBack, ...kit, eyes: 'normal', brow: -0.3, look: 0.8, mouth: 'line', lightFrom: 'left', sweat: lt }); } },
  { at: 'b6', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => deviceList(p, w, h, { t: 9, hi: 1, hiK: inv(0.2, 0.5, lt) }), { y: lerp(960, 600, ease(inv(0, D0 * 0.6, lt))), z0: 1.0, z1: 1.4 }); } },
  { at: 'b7', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'daisuke', ['b7'], { back: kitBack, ...kit, eyes: 'wide', brow: -0.6, look: 0, mouth: 'line', lightFrom: 'left', z0: 1.05, z1: 1.15 }); } },
  { at: 'b8', finish: { vignette: 0.4 }, draw(g, lt, D0) { bench2(g, lt, { z0: 1.0, z1: 1.08 }); tag(g, '次の日', 540, 230, { size: 44, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'b9', draw(g, lt, D0, S) { chikaS(g, lt, D0, S, ['b9'], { back: parkBack, ...park, eyes: 'normal', brow: -0.3, look: 0.5, mouth: 'line', lightFrom: 'right' }); } },
  { at: 'b10', draw(g, lt, D0, S) { aoiS(g, lt, D0, S, ['b10'], { back: parkBack, ...park, eyes: 'normal', brow: -0.1, look: 0, mouth: 'line', lightFrom: 'right' }); } },
  { at: 'b11', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, month(lt, { sel: '12月30日（水）', selRows: SEL30, hi: 30, hiK: inv(0.3, 0.8, lt) }), { bgA: '#b8cce0', bgB: '#6a7480', y: lerp(960, 1010, ease(clamp(lt / D0))), z0: 1.0, z1: 1.1 }); subBand(g, 0.6); } },
  { at: 'b12', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: parkBack, ...park, eyes: 'wide', brow: -0.7, look: 0.3, mouth: 'open', lightFrom: 'right', z0: 1.1, z1: 1.25 }); mood(g, { dark: 0.3 * ease(clamp(lt / D0)) }); } },

  // ── 後編の頭：わざと書かれた予定（人の顔から）
  { at: 'c0', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: g2 => parkDay(g2, { dim: 0.25 }), ...park, eyes: 'narrow', brow: -0.4, look: 0.3, mouth: 'line', lightFrom: 'right', z0: 1.05, z1: 1.1 }); tag(g, 'ママがいなくなる日', 540, 230, { size: 42, bg: CL.red, color: '#fff', alpha: inv(0.3, 0.6, lt) }); } },

  // ── 3. ママ
  { at: 'c1', draw(g, lt, D0, S) { chikaS(g, lt, D0, S, ['c1'], { back: parkBack, ...park, eyes: 'normal', brow: -0.5, look: 0.5, mouth: 'line', lightFrom: 'right' }); } },
  { at: 'c2', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => eventDetail(p, w, h, { e: { date: '12月30日（水）', when: '終日', title: 'ママがいなくなる日', author: 'パパ', created: '12月17日 午前2:14', c: PA, red: true }, authorK: 0.35, t: lt }), { bgA: '#b8cce0', bgB: '#6a7480', y: lerp(960, 900, ease(clamp(lt / D0))), z0: 1.0, z1: 1.12 }); } },
  { at: 'c3', draw(g, lt, D0, S) { aoiS(g, lt, D0, S, ['c3'], { back: parkBack, ...park, eyes: 'normal', brow: 0.1, look: -0.3 + Math.sin(lt * 9) * 0.3 * (1 - clamp(lt)), mouth: 'line', lightFrom: 'right', z0: 1.05, z1: 1.1 }); } },
  { at: 'c4', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { aoiS(g, lt, D0, S, ['c4'], { back: parkBack, ...park, eyes: 'normal', brow: -0.1, look: 0, mouth: 'line', lightFrom: 'right', z0: 1.1, z1: 1.2 }); } },
  { at: 'c5', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: parkBack, ...park, eyes: 'wide', brow: -0.6, look: 0.4, mouth: 'open', lightFrom: 'right', z0: 1.1, z1: 1.25 }); mood(g, { dark: 0.25 * ease(clamp(lt / D0)) }); tag(g, 'この子のママ', 540, 230, { size: 44, bg: CL.red, color: '#fff', alpha: inv(D0 * 0.5, D0 * 0.7, lt) }); } },
  { at: 'c6', finish: { vignette: 0.6 }, draw(g, lt, D0) { bg(g, '#b8cce0', '#6a7480'); g.save(); cam(g, { x: 690, y: lerp(940, 900, ease(clamp(lt / D0))), z: slow(lt, D0, 1.6, 1.9) }); parkDay(g, { t: lt, dim: 0.3 }); figure(g, P.aoi, { x: 690, y: 1250, s: 1.0, turn: -0.1, lightFrom: 'right', arms: [10, 0, 10, 0] }); g.restore(); mood(g, { dark: 0.15 }); tag(g, '赤いコート', 540, 230, { size: 42, bg: '#b02a32', color: '#fff', alpha: inv(0.3, 0.6, lt) }); } },
  { at: 'c7', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { aoiS(g, lt, D0, S, ['c7'], { back: g2 => parkDay(g2, { dim: 0.2 }), ...park, eyes: 'narrow', brow: -0.5, lookY: 0.5, mouth: 'frown', lightFrom: 'right', z0: 1.15, z1: 1.3 }); } },
  { at: 'c8', draw(g, lt, D0, S) { chikaS(g, lt, D0, S, ['c8'], { back: g2 => parkDay(g2, { dim: 0.2 }), ...park, eyes: 'normal', brow: -0.5, look: 0.5, mouth: 'line', lightFrom: 'right' }); } },
  { at: 'c9', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { aoiS(g, lt, D0, S, ['c9'], { back: g2 => parkDay(g2, { dim: 0.3 }), ...park, eyes: 'narrow', brow: -0.4, lookY: 0.8, mouth: 'line', lightFrom: 'right', z0: 1.2, z1: 1.28 }); mood(g, { dark: 0.2 * ease(clamp(lt / D0)) }); } },

  // ── 4. 引き：夜中の2時14分
  { at: 'look', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { chikaS(g, lt, 0.5, S, [], { back: bedBack, ...night, eyes: 'closed', brow: -0.2, look: 0, mouth: 'line', z0: 1.1, z1: 1.1 }); mood(g, { dark: 0.3 }); } },
  { at: 'd1', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: bedBack, ...night, eyes: lt < 0.6 ? 'closed' : 'wide', brow: -0.5, look: 0.1, phoneLight: lt > 0.6, z0: 1.1, z1: 1.18 }); tag(g, '午前2:14', 540, 230, { size: 48, bg: '#0b0d12', color: '#9cc8ff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'd2', finish: { vignette: 0.65 }, draw(g, lt, D0) { nphone(g, lt, D0, month(lt, { events: EV2, hi: 30, hiK: inv(0.3, 0.8, lt), newDay: 30 }), { x: lerp(540, D30.x, ease(clamp(lt / D0))), y: lerp(960, D30.y, ease(clamp(lt / D0))), z0: 1.0, z1: 1.5 }); subBand(g, 0.6); } },
  { at: 'd3', finish: { vignette: 0.7 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => eventDetail(p, w, h, { e: AOI, authorK: inv(D0 * 0.4, D0 * 0.7, lt), timeK: inv(D0 * 0.5, D0 * 0.8, lt), t: lt }), { y: lerp(960, 880, ease(clamp(lt / D0))), z0: 1.0, z1: 1.2 }); } },
  { at: 'd4', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: bedBack, ...night, eyes: 'wide', brow: -0.7, look: 0, mouth: 'open', phoneLight: true, z0: 1.1, z1: 1.25 }); } },
  { at: 'd5', finish: { vignette: 0.8 }, draw(g, lt, D0) { emptyBed(g, lt, D0); mood(g, { dark: 0.15 + inv(D0 * 0.6, D0 + 0.8, lt) * 0.7 }); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'ping', vol: 0.6 },
  { at: 'cold', off: 0.1, type: 'hit', vol: 0.5 },
  { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'k2:end', off: -0.3, type: 'stab', vol: 0.55 },
  { at: 'k3', type: 'subdrop', vol: 0.6 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a2', type: 'riser', vol: 0.35 },
  { at: 'a3', off: 1.4, type: 'stab', vol: 0.6 },
  { at: 'a4', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'a6:end', off: -0.4, type: 'hit', vol: 0.5 },
  { at: 'a7', type: 'riser', vol: 0.4 },
  { at: 'a7:end', off: -0.5, type: 'hit', vol: 0.7 },
  { at: 'a8', type: 'clock', vol: 0.35 },
  { at: 'a9', type: 'subdrop', vol: 0.7 },
  { at: 'b0', type: 'hit', vol: 0.5 },
  { at: 'b1', type: 'clock', vol: 0.3 },
  { at: 'b5:end', off: -0.5, type: 'stab', vol: 0.55 },
  { at: 'b6', type: 'tap3', vol: 0.35 },
  { at: 'b7', type: 'heartbeat', dur: 3, vol: 0.4 },
  { at: 'b10', type: 'riser', vol: 0.4 },
  { at: 'b10:end', off: -0.4, type: 'stab', vol: 0.6 },
  { at: 'b11', type: 'tap3', vol: 0.35 },
  { at: 'b12', type: 'subdrop', vol: 0.7 },
  { at: 'c0', type: 'hit', vol: 0.5 },
  { at: 'c2', type: 'heartbeat', dur: 3, vol: 0.4 },
  { at: 'c3', type: 'stab', vol: 0.6 },
  { at: 'c4', type: 'riser', vol: 0.4 },
  { at: 'c5', type: 'subdrop', vol: 0.7 },
  { at: 'c7:end', off: -0.4, type: 'stab', vol: 0.6 },
  { at: 'look', type: 'clock', vol: 0.4 },
  { at: 'd1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'd2', type: 'notif', vol: 0.55 },
  { at: 'd3', type: 'riser', vol: 0.45 },
  { at: 'd3:end', off: -0.5, type: 'hit', vol: 0.7 },
  { at: 'd4', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'd5:end', off: 0.3, type: 'subdrop', vol: 0.7 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'uneasy' },
  { at: 'a4', mood: 'suspense' },
  { at: 'a9:end', mood: 'silence' },
  { at: 'b0', mood: 'uneasy' },
  { at: 'b8', mood: 'suspense' },
  { at: 'b12:end', mood: 'silence' },
  { at: 'c0', mood: 'tension' },
  { at: 'c1', mood: 'uneasy' },
  { at: 'c5', mood: 'suspense' },
  { at: 'look', mood: 'silence' },
  { at: 'd1', mood: 'thriller' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
