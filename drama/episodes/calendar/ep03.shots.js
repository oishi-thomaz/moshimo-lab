// 家族カレンダー 第3話「温泉」— 映像・効果音・BGM
// 手がかり（最終話までに回収）：封筒 チカさんへ／毎年の赤いコート／宿の予約 大人2人・子ども2人／消した予定
import { W, H, clamp, lerp, inv, ease, easeOut, fillRR, circ, line, poly, vgrad, glow, rgba, cam, text, tag } from '../../engine/core.js';
import { mood, figure, close } from '../../engine/noir.js';
import { bedroom } from '../../engine/classsets.js';
import { aptOutside } from '../../engine/boshisets.js';
import { kid } from '../../engine/ichisets.js';
import { CL, monthView, eventDetail, kitchenNight, balconyNight, boxRoom, nameEnvelope, boxLabel, innBooking, deleteAsk } from '../../engine/calsets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, chikaS, faceS, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep03.script.js';

const night = { bgA: '#101826', bgB: '#04060a' };
const bedBack = g => bedroom(g, { glowA: 1 });
const balBack = g => balconyNight(g, {});
const kitBack = g => kitchenNight(g, {});
const kit = { bgA: '#1c1a1e', bgB: '#08080a' };
const roomBack = g => boxRoom(g, { table: 0 });
const roomDim = d => g => boxRoom(g, { table: 0, dim: d });
const room = { bgA: '#d8d0c4', bgB: '#8a6a4a' };
// 開いたドアの奥（エリカの部屋の玄関）
const doorBack = g => {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#c8c0ae'], [1, '#8a8272']]);
  fillRR(g, 190, 60, 700, 1500, 6, '#5a4a3c'); vgrad(g, 220, 90, 640, 1500, [[0, '#e8dcc4'], [1, '#a88c68']]);
  for (let k = 0; k < 4; k++) { fillRR(g, 240, 880 - k * 170, 150, 166, 4, '#c49a6a'); fillRR(g, 700, 880 - k * 170, 150, 166, 4, '#b98e5e'); }
  poly(g, [[890, 60], [1090, 0], [1090, 1700], [890, 1560]], '#6a7a72'); circ(g, 930, 860, 16, '#d8c890');
  fillRR(g, 40, 420, 120, 60, 6, '#f4f0e6'); text(g, '森下', 100, 452, { size: 36, color: '#333', weight: 800 });
};
const door = { bgA: '#c8c0ae', bgB: '#8a8272' };

// 12月の予定（ママ＝ピンク・パパ＝緑・家族＝青）
const M = CL.mama, PA = CL.papa, F = CL.fam;
const EV = {
  5: [{ s: '発表会', c: M }], 8: [{ s: '出張', c: PA }], 9: [{ s: '制服の採寸', c: PA }], 11: [{ s: '歯医者', c: M }],
  16: [{ s: '三者面談', c: PA }], 19: [{ s: 'どうぶつえん', c: PA }], 22: [{ s: 'ピアノ発表会', c: PA }], 24: [{ s: 'クリスマス', c: F }],
  30: [{ s: '家族で温泉', c: F }, { s: 'ママがいなく…', c: PA }],
};
const EV3 = { ...EV, 30: [{ s: '家族で温泉', c: F }, { s: 'ママがいなく…', c: PA }, { s: 'わたしも、い…', c: PA }] };
const MAMA = { date: '12月30日（水）', when: '終日', title: 'ママがいなくなる日', author: 'パパ', created: '12月17日 午前2:14', c: PA, red: true };
const SPA = { date: '12月30日（水）', when: '終日', title: '家族で温泉', author: 'ママ', created: '11月3日 午後8:40', c: F };
const AOI = { date: '12月30日（水）', when: '終日', title: 'アオイ、パパの家へ', author: 'パパ', created: '12月21日 午前2:14', c: PA, red: true };
const ME = { date: '12月30日（水）', when: '終日', title: 'わたしも、\nいなくなる', author: 'パパ', created: '12月22日 午前2:14', c: PA, red: true, memo: ' ' };
const D30 = { x: 540, y: 781 };

const nphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { ...night, ...o });
const month = (lt, o = {}) => (p, w, h) => monthView(p, w, h, { t: lt + 9, events: EV, today: 21, ...o });
const card = (g, lt, a1, a2, t0 = 0.2) => { const a = inv(t0, t0 + 0.3, lt); g.save(); g.globalAlpha = a; fillRR(g, 230, 180, 620, 130, 20, 'rgba(10,12,18,.88)'); text(g, a1, 540, 230, { size: 48, color: '#fff' }); text(g, a2, 540, 282, { size: 30, color: '#cfe2f8' }); g.restore(); };
const label = (g, lt, s, o = {}) => tag(g, s, 540, 230, { size: 44, bg: '#0b0d12', color: '#fff', alpha: inv(o.t0 ?? 0.3, (o.t0 ?? 0.3) + 0.3, lt), ...o });
const RED = { bg: CL.red };

// 夜のベランダの夫（電話を耳に当てる）
const dadCall = (g, lt, D0, S, ids, o = {}) => {
  faceS(g, lt, D0, S, 'daisuke', ids, { back: balBack, ...night, eyes: 'narrow', brow: -0.4, look: 0.5, mouth: 'line', lightFrom: 'left', ...o });
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.05) });
  // 耳に当てたスマホと手
  g.save(); g.translate(318, 748); g.rotate(0.14);
  fillRR(g, -40, -156, 72, 300, 18, '#8a94a8'); fillRR(g, -34, -150, 60, 288, 14, '#1a1e28'); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 40, -20, 200, 'rgba(110,160,255,1)', 0.12); g.restore();
  for (let i = 0; i < 4; i++) fillRR(g, -58, -40 + i * 42, 84, 36, 18, '#e8d3c0'); g.restore();
  poly(g, [[250, 880], [360, 880], [330, 1300], [120, 1300]], P.daisuke.top2);
  g.restore();
};
// 赤いコートのアオイの写真（年ごと）。a＝年れい
const RC = { top: '#c8323a', top2: '#a8262e' };
const coatPhoto = (g, x, y, w, h, a, rot = 0, al = 1) => {
  if (al <= 0) return; g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(rot);
  g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 26; g.shadowOffsetY = 8; fillRR(g, -w / 2, -h / 2, w, h, 6, '#fdfbf4'); g.shadowColor = 'transparent'; g.shadowOffsetY = 0;
  g.save(); g.beginPath(); g.rect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 84); g.clip();
  vgrad(g, -w / 2, -h / 2, w, h, [[0, a % 2 ? '#b8d0e4' : '#d8dce4'], [1, a % 3 ? '#e8ecee' : '#d8c8a8']]);
  for (let i = 0; i < 5; i++) circ(g, -w / 2 + i * w / 4, h * 0.1, w * 0.13, a % 2 ? '#a8bca0' : '#c0b8a8');
  const s = w / 66 * lerp(0.17, 0.215, (a - 3) / 9), Q = { ...P.aoi, ...RC, cheek: a < 9 ? 0.3 : 0 };
  const o = { x: 0, y: -h * 0.04 + (12 - a) * h * 0.008, s, eyes: 'normal', mouth: 'smile', brow: 0.2, lightFrom: 'left' };
  if (a < 9) kid(g, Q, o); else close(g, Q, o);
  g.restore();
  text(g, `${a}歳の冬`, 0, h / 2 - 34, { size: w * 0.115, color: '#4a4650', weight: 800 });
  g.restore();
};
const deskBg = g => { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#8a6444'], [1, '#4e3522']]); for (let i = 0; i < 9; i++) line(g, -300, 60 + i * 230, W + 300, 90 + i * 230, 5, 'rgba(50,28,12,.22)'); };
// 10枚の写真が並ぶ（3〜12歳）
const tenPhotos = (g, lt, D0) => {
  deskBg(g); g.save(); cam(g, { x: 540, y: 800, z: slow(lt, D0, 1.0, 1.05) });
  const pos = [[175, 250], [420, 230], [665, 255], [905, 235], [175, 570], [420, 550], [665, 575], [905, 555], [375, 900], [705, 895]];
  pos.forEach(([x, y], i) => { const k = inv(0.1 + i * 0.14, 0.35 + i * 0.14, lt); const big = i > 7; coatPhoto(g, x, y - (1 - easeOut(k)) * 60, big ? 250 : 228, big ? 330 : 304, 3 + i, ((i * 37) % 7 - 3) * 0.018, k); });
  g.restore();
};
// 部屋の2人（テーブルをはさむ）
const room2 = (g, lt, D0, { env = 1, z0 = 1.0, z1 = 1.07, y = 860 } = {}) => {
  g.save(); cam(g, { x: 540, y, z: slow(lt, D0, z0, z1) }); boxRoom(g, { table: 0 });
  figure(g, P.chika, { x: 390, y: 1250, s: 1.15, turn: 0.4, lightFrom: 'right' }); figure(g, P.erika, { x: 700, y: 1250, s: 1.15, turn: -0.4, lightFrom: 'left' });
  fillRR(g, 200, 1090, 680, 44, 10, '#7a5638'); vgrad(g, 220, 1134, 640, 300, [[0, '#4e3522'], [1, '#2e2016']]);
  if (env) poly(g, [[470, 1062], [630, 1062], [656, 1092], [444, 1092]], '#fbf8ee');
  g.restore();
};
const kit2 = (g, lt, D0) => { g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, 1.0, 1.08) }); kitchenNight(g, { t: lt }); figure(g, P.daisuke, { x: 300, y: 1120, s: 1.15, turn: 0.5, lightFrom: 'right' }); figure(g, P.chika, { x: 780, y: 1120, s: 1.1, turn: -0.5, lightFrom: 'left' }); fillRR(g, -60, 1000, W + 120, 70, 8, '#5a4636'); g.restore(); };

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 3, title: '温泉',
    back: g2 => { boxRoom(g2, { dim: 0.5 }); },
    face: g2 => {
      fillRR(g2, 140, 1260, 800, 84, 42, 'rgba(0,0,0,.7)'); circ(g2, 190, 1302, 16, CL.app); text(g2, 'あの子の母親は、私を待っていた', 220, 1304, { size: 38, color: '#fff', align: 'left', weight: 800 });
      g2.save(); g2.shadowColor = 'rgba(0,0,0,.6)'; g2.shadowBlur = 30; fillRR(g2, 150, 1380, 780, 300, 28, '#fff'); g2.restore();
      fillRR(g2, 150, 1380, 22, 300, 11, CL.fam);
      text(g2, '12月30日（水）終日', 210, 1435, { size: 32, color: CL.sub, align: 'left', weight: 800 });
      text(g2, '家族で温泉', 210, 1520, { size: 72, color: CL.text, align: 'left', weight: 900 });
      text(g2, 'ママがいなくなる日', 210, 1615, { size: 50, color: CL.red, align: 'left', weight: 900 });
    },
  });
}

const SHOTS = [
  // ── 冒頭：1フレーム目から、夜のベランダで電話する夫の顔
  { at: 'cold', off: -0.3, finish: { vignette: 0.55 }, draw(g, lt, D0, S) { dadCall(g, lt, 1, S, [], { z0: 1.05, z1: 1.05 }); } },
  { at: 'k1', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { dadCall(g, lt, D0, S, [], { z0: 1.05, z1: 1.14, mouth: Math.sin(lt * 9) > 0.2 ? 'open' : 'line' }); label(g, lt, '夜中の2時・ベランダ'); } },
  { at: 'k2', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { dadCall(g, lt, D0, S, ['k2'], { z0: 1.16, z1: 1.26, eyes: lt > D0 * 0.5 ? 'narrow' : 'normal', look: lt > D0 * 0.5 ? -0.5 : 0.5 }); } },
  { at: 'k3', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: bedBack, ...night, eyes: 'wide', brow: -0.6, look: 0.4, mouth: 'open', lightFrom: 'right', z0: 1.05, z1: 1.18 }); label(g, lt, '夫の娘の、母親', { ...RED, t0: D0 * 0.4 }); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. エリカのアパート
  { at: 'a1', finish: { vignette: 0.5 }, draw(g, lt, D0) { deskBg(g); g.save(); cam(g, { x: 540, y: 760, z: slow(lt, D0, 1.0, 1.08) }); coatPhoto(g, 540, 690, 560, 720, 12, -0.03); g.restore(); label(g, lt, '夫の娘　アオイ（12）', { bg: '#b02a32', t0: D0 * 0.5 }); } },
  { at: 'a2', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => eventDetail(p, w, h, { e: MAMA, authorK: 0, t: lt }), { y: lerp(960, 860, ease(clamp(lt / D0))), z0: 1.0, z1: 1.16 }); } },
  { at: 'a3', finish: { vignette: 0.45 }, draw(g, lt, D0) { g.save(); cam(g, { x: lerp(540, 470, ease(clamp(lt / D0))), y: 900, z: slow(lt, D0, 1.0, 1.2) }); aptOutside(g, { t: lt, dusk: 0.05 }); figure(g, P.chika, { x: 420, y: 1420, s: 0.95, turn: 0.2, lightFrom: 'right' }); g.restore(); label(g, lt, '次の日', { t0: 0.2 }); } },
  { at: 'a4', finish: { vignette: 0.45 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'erika', ['a4'], { back: doorBack, ...door, eyes: 'normal', brow: 0, look: 0, mouth: 'line', lightFrom: 'left', z0: 1.0, z1: 1.08 }); } },
  { at: 'a5', draw(g, lt, D0, S) { if (lt < D0 * 0.45) { faceS(g, lt, D0, S, 'erika', [], { back: doorBack, ...door, eyes: 'normal', brow: 0.1, look: 0, mouth: 'line', lightFrom: 'left', z0: 1.08, z1: 1.12 }); card(g, lt, '森下エリカ（38）', 'アオイの母親', 0.1); } else chikaS(g, lt, D0, S, [], { back: g2 => { vgrad(g2, -300, -300, W + 600, H + 600, [[0, '#b8cce0'], [1, '#8a94a0']]); }, bgA: '#b8cce0', bgB: '#8a94a0', eyes: 'wide', brow: -0.6, look: 0, mouth: 'open', z0: 1.05, z1: 1.15 }); } },
  { at: 'a6', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'erika', ['a6'], { back: doorBack, ...door, eyes: 'normal', brow: 0.2, look: 0, mouth: 'smile', lightFrom: 'left', z0: 1.1, z1: 1.18 }); } },
  { at: 'a7', finish: { vignette: 0.45 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: lerp(960, 760, ease(clamp(lt / D0))), z: slow(lt, D0, 1.0, 1.08) }); boxRoom(g, { env: 1 }); g.restore(); } },
  { at: 'a8', finish: { vignette: 0.55 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 760, z: slow(lt, D0, 0.95, 1.2) }); nameEnvelope(g, {}); g.restore(); } },
  { at: 'a9', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: roomDim(0.35), ...room, eyes: 'wide', brow: -0.7, look: 0.3, mouth: 'open', lightFrom: 'right', z0: 1.1, z1: 1.28 }); mood(g, { dark: 0.3 * ease(clamp(lt / D0)) }); } },

  // ── 中編の頭：待っていた母親と封筒（人の顔から）
  { at: 'b0', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { if (lt < D0 * 0.5) faceS(g, lt, D0, S, 'erika', [], { back: roomBack, ...room, eyes: 'normal', brow: 0, look: 0, mouth: 'line', lightFrom: 'left', z0: 1.05, z1: 1.12 }); else { g.save(); cam(g, { x: 540, y: 760, z: slow(lt, D0, 1.0, 1.12) }); nameEnvelope(g, {}); g.restore(); } label(g, lt, '夫の娘の、母親', RED); } },

  // ── 2. 封筒と段ボール
  { at: 'b1', finish: { vignette: 0.45 }, draw(g, lt, D0) { tenPhotos(g, lt, D0); } },
  { at: 'b2', finish: { vignette: 0.5 }, draw(g, lt, D0) { deskBg(g); g.save(); cam(g, { x: 540, y: 800, z: slow(lt, D0, 1.0, 1.06) }); const k = ease(inv(0.6, D0 * 0.7, lt)); coatPhoto(g, 300, 700, 440, 590, 3, -0.05); coatPhoto(g, 780, 700, 440, 590, 12, 0.04, k); g.restore(); label(g, lt, '毎年、同じ赤いコート', { bg: '#b02a32' }); } },
  { at: 'b3', draw(g, lt, D0, S) { chikaS(g, lt, D0, S, ['b3'], { back: roomBack, ...room, eyes: 'normal', brow: -0.5, look: 0.4, mouth: 'line', lightFrom: 'right' }); } },
  { at: 'b4', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'erika', ['b4'], { back: roomBack, ...room, eyes: 'normal', brow: -0.2, look: -0.2, mouth: 'line', lightFrom: 'left' }); } },
  { at: 'b5', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'erika', ['b5'], { back: roomDim(0.2), ...room, eyes: 'narrow', brow: -0.4, lookY: lt > D0 * 0.5 ? 0.5 : 0, mouth: 'line', lightFrom: 'left', z0: 1.08, z1: 1.22 }); label(g, lt, '12月30日　入院'); } },
  { at: 'b6', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, month(lt, { hi: 30, hiK: inv(0.3, 0.8, lt) }), { bgA: '#4a4038', bgB: '#1a1612', x: 540, y: lerp(900, D30.y, ease(clamp(lt / D0))), z0: 1.1, z1: 1.55 }); subBand(g, 0.6); } },
  { at: 'b7', draw(g, lt, D0, S) { chikaS(g, lt, D0, S, ['b7'], { back: roomBack, ...room, eyes: 'normal', brow: -0.6, look: 0.4, mouth: 'line', lightFrom: 'right', z0: 1.03, z1: 1.1 }); } },
  { at: 'b8', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'erika', ['b8'], { back: roomBack, ...room, eyes: 'wide', brow: -0.2, look: 0, mouth: 'line', lightFrom: 'left', z0: 1.1, z1: 1.2 }); } },
  { at: 'b9', finish: { vignette: 0.5 }, draw(g, lt, D0) { room2(g, lt, D0, { z0: 1.02, z1: 1.12 }); } },
  { at: 'b10', finish: { vignette: 0.65 }, draw(g, lt, D0) { if (lt < D0 * 0.42) { g.save(); cam(g, { x: 250, y: 620, z: slow(lt, D0 * 0.42, 1.25, 1.5) }); boxRoom(g, { table: 0 }); g.restore(); } else { g.save(); cam(g, { x: 540, y: lerp(860, 780, ease(inv(D0 * 0.42, D0, lt))), z: lerp(1.0, 1.14, ease(inv(D0 * 0.42, D0, lt))) }); boxLabel(g, { hiK: inv(D0 * 0.6, D0 * 0.75, lt), t: lt }); g.restore(); } } },

  // ── 後編の頭：黙って決めていた夫（人の顔から）
  { at: 'c0', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'daisuke', [], { back: kitBack, ...kit, eyes: 'narrow', brow: -0.5, look: 0.5, mouth: 'line', lightFrom: 'left', z0: 1.05, z1: 1.14 }); label(g, lt, 'その夜'); } },

  // ── 3. 4人分の予約
  { at: 'c1', draw(g, lt, D0, S) { if (lt < D0 * 0.4) kit2(g, lt, D0 * 0.4); else chikaS(g, lt, D0, S, ['c1'], { back: kitBack, ...kit, eyes: 'narrow', brow: -0.5, look: -0.4, mouth: 'line', lightFrom: 'right', z0: 1.02, z1: 1.1 }); } },
  { at: 'c2', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'daisuke', ['c2'], { back: kitBack, ...kit, eyes: 'narrow', brow: -0.5, lookY: 0.6, mouth: 'line', lightFrom: 'left', z0: 1.05, z1: 1.12 }); } },
  { at: 'c3', finish: { vignette: 0.55 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => eventDetail(p, w, h, { e: SPA, t: lt }), { y: lerp(960, 860, ease(clamp(lt / D0))), z0: 1.0, z1: 1.16 }); } },
  { at: 'c4', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'daisuke', ['c4'], { back: kitBack, ...kit, eyes: 'normal', brow: -0.7, look: 0, mouth: 'line', lightFrom: 'left', z0: 1.08, z1: 1.18 }); } },
  { at: 'c5', finish: { vignette: 0.55 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => innBooking(p, w, h, { hiK: inv(D0 * 0.5, D0 * 0.65, lt), t: lt }), { y: lerp(960, 900, ease(clamp(lt / D0))), z0: 1.0, z1: 1.14 }); subBand(g, 0.5); } },
  { at: 'c6', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: kitBack, ...kit, eyes: 'wide', brow: -0.6, look: -0.2, lookY: 0.4, mouth: 'open', lightFrom: 'right', phoneLight: true, z0: 1.1, z1: 1.24 }); label(g, lt, '4人分', { ...RED, size: 52 }); } },
  { at: 'c7', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, ['c7'], { back: kitBack, ...kit, eyes: 'narrow', brow: -0.7, look: 0.6, lookY: 0.4, mouth: 'frown', lightFrom: 'right', z0: 1.05, z1: 1.14 }); } },
  { at: 'c8', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => eventDetail(p, w, h, { e: AOI, t: lt }), { y: lerp(960, 880, ease(clamp(lt / D0))), z0: 1.0, z1: 1.14 }); } },
  { at: 'c9', finish: { vignette: 0.65 }, draw(g, lt, D0) { const gone = inv(D0 * 0.82, D0 * 0.86, lt); nphone(g, lt, D0, (p, w, h) => { if (gone > 0) monthView(p, w, h, { t: 9, events: EV, today: 21 }); else { eventDetail(p, w, h, { e: AOI, t: lt }); deleteAsk(p, w, h, { k: inv(0.4, 0.7, lt), press: lt > D0 * 0.76 ? 1 : 0, title: 'アオイ、パパの家へ' }); } }, { y: lerp(960, 850, ease(clamp(lt / D0))), z0: 1.0, z1: 1.2 }); subBand(g, 0.5); } },

  // ── 4. 引き：夜中の2時14分
  { at: 'look', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { chikaS(g, lt, 0.5, S, [], { back: bedBack, ...night, eyes: 'closed', brow: -0.2, look: 0, mouth: 'line', z0: 1.1, z1: 1.1 }); mood(g, { dark: 0.3 }); } },
  { at: 'd1', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: bedBack, ...night, eyes: lt < 0.6 ? 'closed' : 'wide', brow: -0.5, look: 0.1, phoneLight: lt > 0.6, z0: 1.1, z1: 1.18 }); label(g, lt, '午前2:14', { size: 48, color: '#9cc8ff', t0: 0.2 }); } },
  { at: 'd2', finish: { vignette: 0.65 }, draw(g, lt, D0) { nphone(g, lt, D0, month(lt, { events: EV3, today: 22, hi: 30, hiK: inv(0.3, 0.8, lt), newDay: 30 }), { x: 540, y: lerp(960, D30.y, ease(clamp(lt / D0))), z0: 1.0, z1: 1.5 }); subBand(g, 0.6); } },
  { at: 'd3', finish: { vignette: 0.7 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => eventDetail(p, w, h, { e: ME, timeK: inv(D0 * 0.6, D0 * 0.8, lt), t: lt }), { y: lerp(960, 820, ease(clamp(lt / D0))), z0: 1.0, z1: 1.24 }); } },
  { at: 'd4', finish: { vignette: 0.8 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: bedBack, ...night, eyes: 'wide', brow: -0.8, look: 0, mouth: 'open', phoneLight: true, z0: 1.12, z1: 1.32 }); mood(g, { dark: inv(D0 * 0.7, D0, lt) * 0.7 }); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'hit', vol: 0.5 },
  { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'k2:end', off: -0.4, type: 'stab', vol: 0.55 },
  { at: 'k3', type: 'subdrop', vol: 0.6 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a2', type: 'tap3', vol: 0.35 },
  { at: 'a3', type: 'clock', vol: 0.3 },
  { at: 'a4', off: 0.1, type: 'stab', vol: 0.5 },
  { at: 'a5', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'a7', type: 'riser', vol: 0.35 },
  { at: 'a8:end', off: -0.5, type: 'hit', vol: 0.65 },
  { at: 'a9', type: 'subdrop', vol: 0.7 },
  { at: 'b0', type: 'hit', vol: 0.5 },
  { at: 'b1', type: 'tap3', vol: 0.35 },
  { at: 'b5:end', off: -0.4, type: 'hit', vol: 0.5 },
  { at: 'b6', type: 'heartbeat', dur: 3, vol: 0.4 },
  { at: 'b8', type: 'stab', vol: 0.55 },
  { at: 'b9', type: 'riser', vol: 0.4 },
  { at: 'b10:end', off: -0.6, type: 'subdrop', vol: 0.7 },
  { at: 'c0', type: 'hit', vol: 0.5 },
  { at: 'c1', type: 'clock', vol: 0.3 },
  { at: 'c2:end', off: -0.4, type: 'stab', vol: 0.5 },
  { at: 'c5', type: 'riser', vol: 0.4 },
  { at: 'c5:end', off: -0.4, type: 'hit', vol: 0.65 },
  { at: 'c6', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'c9:end', off: -0.3, type: 'subdrop', vol: 0.65 },
  { at: 'look', type: 'clock', vol: 0.4 },
  { at: 'd1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'd2', type: 'notif', vol: 0.55 },
  { at: 'd3', type: 'riser', vol: 0.45 },
  { at: 'd3:end', off: -0.6, type: 'hit', vol: 0.7 },
  { at: 'd4', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'd4:end', off: 0.3, type: 'subdrop', vol: 0.7 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'uneasy' },
  { at: 'a4', mood: 'suspense' },
  { at: 'a9:end', mood: 'silence' },
  { at: 'b0', mood: 'tension' },
  { at: 'b1', mood: 'uneasy' },
  { at: 'b8', mood: 'suspense' },
  { at: 'b10:end', mood: 'silence' },
  { at: 'c0', mood: 'tension' },
  { at: 'c1', mood: 'uneasy' },
  { at: 'c5', mood: 'suspense' },
  { at: 'look', mood: 'silence' },
  { at: 'd1', mood: 'thriller' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
