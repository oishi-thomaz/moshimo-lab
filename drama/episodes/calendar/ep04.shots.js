// 家族カレンダー 第4話「12月30日」— 映像・効果音・BGM
// 手がかり（最終話で回収）：玄関にかかったままの赤いコート（a4・絵だけ）／宿のロビーの赤いコートの背中（白い帽子とマフラー）
import { W, H, clamp, lerp, inv, ease, easeOut, fillRR, circ, line, poly, vgrad, glow, rgba, cam, text, tag } from '../../engine/core.js';
import { mood, figure } from '../../engine/noir.js';
import { bedroom } from '../../engine/classsets.js';
import { kitchen } from '../../engine/boshisets.js';
import { kidFig } from '../../engine/ichisets.js';
import { CL, monthView, eventDetail, eventList, deviceList, zooGate, crowd, boxRoom, boxLabel, deleteAsk, genkan, carDay, eventAdd, innFront, innLobby, redBack } from '../../engine/calsets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, chikaS, faceS, aoiS, renS, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep04.script.js';

const night = { bgA: '#101826', bgB: '#04060a' };
const day = { bgA: '#4a4038', bgB: '#1a1612' };
const morBack = g => kitchen(g, { dawn: 0.55 });
const mor = { bgA: '#3a3a40', bgB: '#1a1a1e' };
const roomBack = g => boxRoom(g, { table: 0 });
const roomDim = d => g => boxRoom(g, { table: 0, dim: d });
const room = { bgA: '#d8d0c4', bgB: '#8a6a4a' };
const lobBack = g => innLobby(g, {});
const lobDim = d => g => innLobby(g, { dim: d });
const lob = { bgA: '#6a4c36', bgB: '#3c2a1e' };
const car = { bgA: '#2a2c32', bgB: '#101114' };

// 12月の予定（ママ＝ピンク・パパ＝緑・家族＝青）
const M = CL.mama, PA = CL.papa, F = CL.fam;
const EV = {
  5: [{ s: '発表会', c: M }], 8: [{ s: '出張', c: PA }], 9: [{ s: '制服の採寸', c: PA }], 11: [{ s: '歯医者', c: M }],
  16: [{ s: '三者面談', c: PA }], 19: [{ s: 'どうぶつえん', c: PA }], 22: [{ s: 'ピアノ発表会', c: PA }], 24: [{ s: 'クリスマス', c: F }],
  30: [{ s: '家族で温泉', c: F }, { s: 'わたしも、い…', c: PA }],
};
const EVP = { ...EV, 30: [{ s: '家族で温泉', c: F }, { s: 'アオイ、うちへ', c: M }, { s: 'チカさんと、…', c: PA }] };
const ME = { date: '12月30日（水）', when: '終日', title: 'わたしも、\nいなくなる', author: 'パパ', created: '12月22日 午前2:14', c: PA, red: true, memo: ' ' };
const AOI = { date: '12月30日（水）', when: '終日', title: 'アオイ、パパの家へ', author: 'パパ', created: '12月21日 午前2:14', c: PA, red: true };
const MEN = { date: '12月16日（水）', when: '15:30〜', title: '三者面談', author: 'パパ', created: '12月3日 午前1:57', c: PA, memo: 'パパに、来てほしい' };
const PIA = { date: '12月22日（火）', when: '18:00〜', title: 'ピアノの発表会', author: 'パパ', created: '12月6日 午前2:22', c: PA, memo: 'パパに、聞いてほしい' };
const UNI = { date: '12月9日（水）', when: '16:00〜', title: '中学の制服の採寸', author: 'パパ', created: '12月1日 午前2:05', c: PA, memo: 'パパに、最初に見せたい' };
const UCHI = { date: '12月30日（水）', when: '終日', title: 'アオイ、うちへ', author: 'ママ', created: '12月30日 午前10:52', c: M };
const ONSEN = { date: '12月30日（水）', when: '終日', title: 'チカさんと、\n温泉', author: 'パパ', created: '12月30日 午前10:54', c: PA };
const LIST = [
  { date: '11月28日（土）', s: 'パパと、映画', at: '午前2:31' },
  { date: '12月9日（水）', s: '中学の制服の採寸', at: '午前2:05' },
  { date: '12月16日（水）', s: '三者面談', at: '午前1:57' },
  { date: '12月19日（土）', s: 'パパと、どうぶつえん', at: '午前2:09' },
  { date: '12月22日（火）', s: 'ピアノの発表会', at: '午前2:22' },
];
const D30 = { x: 540, y: 781 };

const dphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { ...day, ...o });
const month = (lt, o = {}) => (p, w, h) => monthView(p, w, h, { t: lt + 9, events: EV, today: 30, ...o });
const label = (g, lt, s, o = {}) => tag(g, s, 540, 230, { size: 44, bg: '#0b0d12', color: '#fff', alpha: inv(o.t0 ?? 0.3, (o.t0 ?? 0.3) + 0.3, lt), ...o });
const RED = { bg: CL.red };
const memoShot = e => ({ finish: { vignette: 0.55 }, draw(g, lt, D0) { dphone(g, lt, D0, (p, w, h) => eventDetail(p, w, h, { e: { ...e, memo: 'メモ　' + e.memo }, t: lt }), { y: 900, z0: 1.0, z1: 1.08 }); } });

// 電話を耳に当てる人（チカ・エリカ）
const onPhone = (g, lt, D0, S, who, ids, o = {}) => {
  (who === 'chika' ? chikaS(g, lt, D0, S, ids, o) : faceS(g, lt, D0, S, who, ids, o));
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.05) });
  poly(g, [[240, 880], [350, 880], [320, 1300], [110, 1300]], P[who].top2);
  g.translate(308, 752); g.rotate(0.14);
  fillRR(g, -40, -156, 72, 300, 18, '#8a94a8'); fillRR(g, -34, -150, 60, 288, 14, '#1a1e28');
  for (let i = 0; i < 4; i++) fillRR(g, -58, -40 + i * 42, 84, 36, 18, '#e8d3c0');
  g.restore();
};
// エリカの部屋の3人（段ボールの前）
const room3 = (g, lt, D0, { z0 = 1.0, z1 = 1.08 } = {}) => {
  g.save(); cam(g, { x: 540, y: 880, z: slow(lt, D0, z0, z1) }); boxRoom(g, { table: 0 });
  figure(g, P.daisuke, { x: 330, y: 1260, s: 1.15, turn: 0.4, lightFrom: 'right' }); figure(g, P.chika, { x: 540, y: 1270, s: 1.12, turn: 0.2, lightFrom: 'right' }); figure(g, P.erika, { x: 760, y: 1260, s: 1.12, turn: -0.5, lightFrom: 'left' });
  g.restore();
};
// ロビー：ソファの赤いコートの背中
const lobbyBack = (g, lt, D0, { z0 = 1.0, z1 = 1.1, turn = 0, s = 1, dim = 0, y = 860 } = {}) => {
  g.save(); cam(g, { x: 540, y, z: slow(lt, D0, z0, z1) }); innLobby(g, { t: lt, dim }); redBack(g, { x: 540, y: 960, s, turn }); g.restore();
};
// アオイがひとりで待つ（冬の空の下。動物園の時計の前）
const waiting = (g, lt, D0) => {
  g.save(); cam(g, { x: 600, y: 900, z: slow(lt, D0, 1.0, 1.2) }); zooGate(g, { t: lt, clock: 5, dim: 0.55 }); crowd(g, lt, { n: 6, a: 0.3 });
  figure(g, P.aoi, { x: 600, y: 1200, s: 1.3, turn: 0, lightFrom: 'left' }); g.restore();
};

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 4, title: '12月30日',
    back: g2 => { innLobby(g2, { dim: 0.45 }); },
    face: g2 => {
      fillRR(g2, 140, 1260, 800, 84, 42, 'rgba(0,0,0,.7)'); circ(g2, 190, 1302, 16, CL.app); text(g2, '赤いコートの女の子が、消えた', 220, 1304, { size: 40, color: '#fff', align: 'left', weight: 800 });
      g2.save(); g2.shadowColor = 'rgba(0,0,0,.6)'; g2.shadowBlur = 30; fillRR(g2, 150, 1380, 780, 270, 28, '#fff'); g2.restore();
      fillRR(g2, 150, 1380, 22, 270, 11, CL.papa);
      text(g2, '12月30日（水）終日', 210, 1440, { size: 34, color: CL.sub, align: 'left', weight: 800 });
      text(g2, 'わたしも、いなくなる', 210, 1550, { size: 68, color: CL.red, align: 'left', weight: 900 });
    },
  });
}

const SHOTS = [
  // ── 冒頭：1フレーム目から、電話を受けたチカの顔
  { at: 'cold', off: -0.3, finish: { vignette: 0.5 }, draw(g, lt, D0, S) { onPhone(g, lt, 1, S, 'chika', [], { back: morBack, ...mor, eyes: 'wide', brow: -0.6, look: 0.4, mouth: 'open', z0: 1.05, z1: 1.05 }); } },
  { at: 'k1', finish: { vignette: 0.5 }, draw(g, lt, D0, S) { if (lt < D0 * 0.52) { onPhone(g, lt, D0, S, 'chika', [], { back: morBack, ...mor, eyes: 'wide', brow: -0.6, look: 0.4, mouth: 'open', z0: 1.05, z1: 1.14 }); label(g, lt, '12月30日　朝7時'); } else { g.save(); g.globalAlpha = 1; aoiS(g, lt, D0, S, [], { back: g2 => zooGate(g2, { clock: 10, dim: 0.35 }), eyes: 'normal', brow: -0.2, look: 0, mouth: 'line', z0: 1.05, z1: 1.16 }); g.restore(); mood(g, { dark: 0.75 * inv(D0 * 0.72, D0, lt) }); } } },
  { at: 'k2', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { onPhone(g, lt, D0, S, 'erika', ['k2'], { back: roomDim(0.3), ...room, eyes: 'wide', brow: -0.7, look: -0.3, mouth: 'line', lightFrom: 'right', z0: 1.08, z1: 1.18 }); } },
  { at: 'k3', finish: { vignette: 0.65 }, draw(g, lt, D0) { dphone(g, lt, D0, (p, w, h) => eventDetail(p, w, h, { e: ME, timeK: inv(D0 * 0.15, D0 * 0.3, lt) * (1 - inv(D0 * 0.5, D0 * 0.6, lt)), t: lt }), { ...night, y: lerp(960, 820, ease(clamp(lt / D0))), z0: 1.0, z1: 1.24 }); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. アオイのいない部屋
  { at: 'a1', finish: { vignette: 0.45 }, draw(g, lt, D0, S) { aoiS(g, lt, D0, S, [], { back: g2 => zooGate(g2, { clock: 10 }), eyes: 'normal', brow: 0.1, look: 0, mouth: 'smile', z0: 1.0, z1: 1.08 }); label(g, lt, '森下アオイ（12）', { bg: '#b02a32' }); } },
  { at: 'a2', finish: { vignette: 0.55 }, draw(g, lt, D0) { dphone(g, lt, D0, month(lt, { hi: 30, hiK: inv(D0 * 0.4, D0 * 0.55, lt) }), { x: 540, y: lerp(920, D30.y, ease(clamp(lt / D0))), z0: 1.05, z1: 1.5 }); subBand(g, 0.6); } },
  { at: 'a3', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'daisuke', ['a3'], { back: g2 => carDay(g2, { t: lt }), ...car, eyes: 'normal', brow: -0.6, look: 0.5, mouth: 'line', lightFrom: 'left', z0: 1.0, z1: 1.07 }); } },
  { at: 'a4', finish: { vignette: 0.5 }, draw(g, lt, D0) { g.save(); cam(g, { x: lerp(500, 590, ease(clamp(lt / D0))), y: 800, z: slow(lt, D0, 1.12, 1.2) }); genkan(g, {}); g.restore(); label(g, lt, 'エリカの部屋'); } },
  { at: 'a5', finish: { vignette: 0.6 }, draw(g, lt, D0) { if (lt < D0 * 0.36) { g.save(); cam(g, { x: 260, y: 640, z: slow(lt, D0 * 0.36, 1.2, 1.4) }); boxRoom(g, { table: 0 }); g.restore(); } else { g.save(); cam(g, { x: 540, y: lerp(840, 780, ease(inv(D0 * 0.36, D0, lt))), z: lerp(1.0, 1.16, ease(inv(D0 * 0.36, D0, lt))) }); boxLabel(g, { black: 1, t: lt }); g.restore(); } } },
  { at: 'a6', draw(g, lt, D0, S) { if (lt < D0 * 0.35) room3(g, lt, D0); else faceS(g, lt, D0, S, 'erika', ['a6'], { back: roomBack, ...room, eyes: 'narrow', brow: -0.6, lookY: 0.5, look: -0.3, mouth: 'line', lightFrom: 'left', z0: 1.03, z1: 1.12 }); } },
  { at: 'a7', finish: { vignette: 0.65 }, draw(g, lt, D0) { dphone(g, lt, D0, (p, w, h) => { eventDetail(p, w, h, { e: AOI, t: lt }); deleteAsk(p, w, h, { k: 1, press: lt > D0 * 0.45 ? 1 : 0, title: 'アオイ、パパの家へ' }); }, { ...night, y: lerp(940, 850, ease(clamp(lt / D0))), z0: 1.0, z1: 1.18 }); subBand(g, 0.4); } },
  { at: 'a8', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'erika', ['a8'], { back: roomBack, ...room, eyes: 'normal', brow: -0.6, look: 0, mouth: 'line', lightFrom: 'left', z0: 1.06, z1: 1.2 }); } },
  { at: 'a9', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: roomDim(0.35), ...room, eyes: 'wide', brow: -0.8, look: 0, lookY: 0.2, mouth: 'open', lightFrom: 'right', z0: 1.08, z1: 1.3 }); mood(g, { dark: 0.35 * ease(clamp(lt / D0)) }); } },

  // ── 中編の頭：自分のせいで（人の顔から）
  { at: 'b0', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { if (lt < D0 * 0.5) chikaS(g, lt, D0, S, [], { back: roomDim(0.25), ...room, eyes: 'narrow', brow: -0.8, lookY: 0.5, mouth: 'frown', lightFrom: 'right', z0: 1.08, z1: 1.16 }); else { aoiS(g, lt, D0, S, [], { back: g2 => zooGate(g2, { clock: 10, dim: 0.45 }), eyes: 'normal', brow: -0.4, look: 0, mouth: 'line', z0: 1.03, z1: 1.14 }); mood(g, { dark: 0.6 * inv(D0 * 0.75, D0, lt) }); } label(g, lt, '12月30日　朝', { t0: 0.1 }); } },

  // ── 2. 夜中の予定のメモ
  { at: 'b1', draw(g, lt, D0, S) { chikaS(g, lt, D0, S, ['b1'], { back: roomBack, ...room, eyes: 'normal', brow: -0.7, look: -0.5, mouth: 'line', lightFrom: 'right' }); } },
  { at: 'b2', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'daisuke', ['b2'], { back: roomBack, ...room, eyes: 'narrow', brow: -0.7, lookY: 0.6, mouth: 'line', lightFrom: 'left', z0: 1.03, z1: 1.12 }); } },
  { at: 'b3', finish: { vignette: 0.55 }, draw(g, lt, D0) { dphone(g, lt, D0, (p, w, h) => eventList(p, w, h, { t: lt + 9, rows: LIST, title: '夜中に入った予定' }), { y: lerp(960, 900, ease(clamp(lt / D0))), z0: 1.0, z1: 1.1 }); subBand(g, 0.5); } },
  { at: 'b4', ...memoShot(MEN) },
  { at: 'b5', finish: { vignette: 0.6 }, draw(g, lt, D0) { dphone(g, lt, D0, (p, w, h) => eventDetail(p, w, h, { e: MEN, memoK: 1, t: lt }), { y: 760, z0: 1.12, z1: 1.24 }); } },
  { at: 'b6', ...memoShot(PIA) },
  { at: 'b7', finish: { vignette: 0.6 }, draw(g, lt, D0) { dphone(g, lt, D0, (p, w, h) => eventDetail(p, w, h, { e: PIA, memoK: 1, t: lt }), { y: 760, z0: 1.12, z1: 1.24 }); } },
  { at: 'b8', ...memoShot(UNI) },
  { at: 'b9', finish: { vignette: 0.6 }, draw(g, lt, D0) { dphone(g, lt, D0, (p, w, h) => eventDetail(p, w, h, { e: UNI, memoK: 1, t: lt }), { y: 760, z0: 1.12, z1: 1.24 }); } },
  { at: 'b10', draw(g, lt, D0, S) { chikaS(g, lt, D0, S, ['b10'], { back: roomBack, ...room, eyes: 'normal', brow: -0.5, look: -0.5, mouth: 'line', lightFrom: 'right', z0: 1.05, z1: 1.12 }); } },
  { at: 'b11', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'daisuke', ['b11'], { back: roomDim(0.2), ...room, eyes: 'wide', brow: -0.8, look: 0, lookY: 0.5, mouth: 'open', lightFrom: 'left', z0: 1.08, z1: 1.22 }); } },
  { at: 'b12', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { if (lt < D0 * 0.4) chikaS(g, lt, D0, S, [], { back: roomBack, ...room, eyes: 'wide', brow: -0.5, lookY: 0.5, mouth: 'line', lightFrom: 'right', phoneLight: true, z0: 1.05, z1: 1.14 }); else { aoiS(g, lt, D0, S, [], { back: g2 => bedroom(g2, { glowA: 1 }), ...night, eyes: 'normal', brow: -0.3, lookY: 0.5, mouth: 'line', phoneLight: true, z0: 1.03, z1: 1.14 }); label(g, lt, '夜中の2時', { color: '#9cc8ff', t0: D0 * 0.42 }); } } },
  { at: 'b13', finish: { vignette: 0.4 }, draw(g, lt, D0) { g.save(); cam(g, { x: 560, y: 900, z: slow(lt, D0, 1.05, 1.15) }); zooGate(g, { t: lt, clock: 10 }); crowd(g, lt, { n: 6, a: 0.35 }); figure(g, P.daisuke, { x: 470, y: 1180, s: 1.25, walk: lt * 0.9, arms: [6, 0, 26, 0], turn: 0.35, lightFrom: 'left' }); figure(g, P.aoi, { x: 640, y: 1180, s: 1.25, walk: lt * 0.9 + 0.5, arms: [26, 0, 6, 0], turn: -0.4, lightFrom: 'left' }); g.restore(); } },
  { at: 'b14', finish: { vignette: 0.75 }, draw(g, lt, D0) { waiting(g, lt, D0); mood(g, { dark: 0.15 + 0.35 * inv(D0 * 0.6, D0, lt) }); } },

  // ── 後編の頭：したいことリスト（人の顔から）
  { at: 'c0', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { if (lt < D0 * 0.42) { aoiS(g, lt, D0, S, [], { back: g2 => zooGate(g2, { clock: 10, dim: 0.35 }), eyes: 'normal', brow: -0.3, look: 0, mouth: 'line', z0: 1.05, z1: 1.14 }); } else { dphone(g, lt, D0, (p, w, h) => eventList(p, w, h, { t: 9, rows: LIST, title: '夜中に入った予定' }), { y: 900, z0: 1.0, z1: 1.1 }); subBand(g, 0.6); } } },

  // ── 3. カレンダーで話す
  { at: 'c1', finish: { vignette: 0.6 }, draw(g, lt, D0) { dphone(g, lt, D0, (p, w, h) => deviceList(p, w, h, { t: lt + 1, hi: 1, hiK: inv(D0 * 0.5, D0 * 0.62, lt), last: 'たった今' }), { y: lerp(900, 640, ease(clamp(lt / D0))), z0: 1.0, z1: 1.24 }); } },
  { at: 'c2', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: roomBack, ...room, eyes: 'wide', brow: -0.4, lookY: 0.4, mouth: 'line', lightFrom: 'right', phoneLight: true, z0: 1.05, z1: 1.16 }); } },
  { at: 'c3', finish: { vignette: 0.5 }, draw(g, lt, D0) { dphone(g, lt, D0, (p, w, h) => eventAdd(p, w, h, { typed: inv(0.2, D0 * 0.65, lt) * 7.2, press: inv(D0 * 0.78, D0 * 0.95, lt), t: lt }), { y: 880, z0: 1.0, z1: 1.1 }); } },
  { at: 'c4', finish: { vignette: 0.55 }, draw(g, lt, D0) { dphone(g, lt, D0, (p, w, h) => eventDetail(p, w, h, { e: UCHI, authorK: inv(D0 * 0.6, D0 * 0.72, lt), t: lt }), { y: lerp(900, 800, ease(clamp(lt / D0))), z0: 1.0, z1: 1.18 }); } },
  { at: 'c5', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { const on = lt > D0 * 0.72; chikaS(g, lt, D0, S, [], { back: roomDim(0.2), ...room, eyes: on ? 'wide' : 'closed', brow: on ? -0.3 : -0.6, lookY: 0.4, mouth: on ? 'open' : 'line', lightFrom: 'right', phoneLight: on, z0: 1.08, z1: 1.2 }); } },
  { at: 'c6', finish: { vignette: 0.6 }, draw(g, lt, D0) { dphone(g, lt, D0, month(lt, { events: EVP, newDay: 30, hi: 30, hiK: inv(0.3, 0.8, lt) }), { x: 540, y: lerp(960, D30.y, ease(clamp(lt / D0))), z0: 1.0, z1: 1.5 }); subBand(g, 0.6); } },
  { at: 'c7', finish: { vignette: 0.6 }, draw(g, lt, D0) { dphone(g, lt, D0, (p, w, h) => eventDetail(p, w, h, { e: ONSEN, t: lt }), { y: lerp(800, 700, ease(clamp(lt / D0))), z0: 1.05, z1: 1.28 }); } },
  { at: 'c8', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, [], { back: roomBack, ...room, eyes: 'normal', brow: -0.8, lookY: 0.4, mouth: 'frown', lightFrom: 'right', phoneLight: true, z0: 1.1, z1: 1.26 }); g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, 1.1, 1.26) }); const k = inv(D0 * 0.3, D0 * 0.95, lt); if (k > 0) { circ(g, 636, 780 + 110 * k, 13, 'rgba(190,225,255,.9)'); line(g, 636, 768, 636, 772 + 108 * k, 6, 'rgba(190,225,255,.45)'); } g.restore(); } },
  { at: 'c9', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'daisuke', ['c9'], { back: roomBack, ...room, eyes: 'wide', brow: -0.4, look: 0.3, mouth: 'line', lightFrom: 'left', z0: 1.05, z1: 1.14 }); } },

  // ── 4. 引き：宿のロビー
  { at: 'd1', finish: { vignette: 0.45 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 880, z: slow(lt, D0, 1.0, 1.14) }); innFront(g, { t: lt }); figure(g, P.daisuke, { x: 330, y: 1400, s: 1.0, walk: lt * 1.4, turn: 0.3, lightFrom: 'left' }); figure(g, P.chika, { x: 520, y: 1420, s: 1.0, walk: lt * 1.4 + 0.4, lightFrom: 'left' }); kidFig(g, P.ren, { x: 660, y: 1420, s: 0.8, cap: false }); g.restore(); label(g, lt, '午後2:14', { size: 48, color: '#9cc8ff', t0: 0.2 }); subBand(g, 0.5); } },
  { at: 'd2', draw(g, lt, D0, S) { renS(g, lt, D0, S, ['d2'], { back: lobBack, ...lob, eyes: 'wide', brow: 0.2, look: 0.4, mouth: 'open', z0: 1.0, z1: 1.08 }); } },
  { at: 'd3', finish: { vignette: 0.55 }, draw(g, lt, D0) { lobbyBack(g, lt, D0, { z0: 1.0, z1: 1.16 }); } },
  { at: 'd4', draw(g, lt, D0, S) { chikaS(g, lt, D0, S, ['d4'], { back: lobBack, ...lob, eyes: 'wide', brow: -0.5, look: 0, mouth: 'open', lightFrom: 'left', z0: 1.02, z1: 1.12 }); } },
  { at: 'd5', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { if (lt < D0 * 0.52) lobbyBack(g, lt, D0, { z0: 1.3, z1: 1.55, y: 840, turn: ease(inv(D0 * 0.15, D0 * 0.5, lt)), dim: 0.3 }); else chikaS(g, lt, D0, S, [], { back: lobDim(0.4), ...lob, eyes: 'wide', brow: -0.7, look: 0, mouth: 'line', lightFrom: 'left', z0: 1.05, z1: 1.18 }); } },
  { at: 'd6', finish: { vignette: 0.8 }, draw(g, lt, D0, S) { chikaS(g, lt, D0, S, ['d6'], { back: lobDim(0.55), ...lob, eyes: 'wide', brow: -0.8, look: 0, mouth: 'open', lightFrom: 'left', z0: 1.16, z1: 1.36 }); mood(g, { dark: inv(D0 * 0.65, D0, lt) * 0.75 }); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'hit', vol: 0.5 },
  { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'k2:end', off: -0.4, type: 'stab', vol: 0.55 },
  { at: 'k3', type: 'riser', vol: 0.4 },
  { at: 'k3:end', off: -0.5, type: 'subdrop', vol: 0.65 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a2', type: 'tap3', vol: 0.35 },
  { at: 'a4', type: 'creak', vol: 0.35 },
  { at: 'a5', type: 'riser', vol: 0.4 },
  { at: 'a5:end', off: -0.6, type: 'hit', vol: 0.7 },
  { at: 'a7', type: 'heartbeat', dur: 3, vol: 0.4 },
  { at: 'a8:end', off: -0.5, type: 'stab', vol: 0.5 },
  { at: 'a9:end', off: -0.5, type: 'subdrop', vol: 0.7 },
  { at: 'b0', type: 'hit', vol: 0.5 },
  { at: 'b3', type: 'tap3', vol: 0.35 },
  { at: 'b4', type: 'clock', vol: 0.25 },
  { at: 'b5', type: 'ping', vol: 0.35 },
  { at: 'b7', type: 'ping', vol: 0.35 },
  { at: 'b9', type: 'ping', vol: 0.35 },
  { at: 'b11:end', off: -0.4, type: 'hit', vol: 0.5 },
  { at: 'b12', type: 'riser', vol: 0.35 },
  { at: 'b14:end', off: -0.6, type: 'subdrop', vol: 0.65 },
  { at: 'c0', type: 'hit', vol: 0.5 },
  { at: 'c1:end', off: -0.6, type: 'stab', vol: 0.55 },
  { at: 'c3', type: 'tap3', vol: 0.4 },
  { at: 'c5', type: 'clock', vol: 0.4 },
  { at: 'c6', type: 'notif', vol: 0.55 },
  { at: 'c7:end', off: -0.5, type: 'hit', vol: 0.55 },
  { at: 'd1', type: 'carstop', vol: 0.4 },
  { at: 'd3', type: 'clock', vol: 0.35 },
  { at: 'd5', type: 'riser', vol: 0.5 },
  { at: 'd5:end', off: -0.7, type: 'hit', vol: 0.75 },
  { at: 'd6', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'd6:end', off: 0.3, type: 'subdrop', vol: 0.7 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'uneasy' },
  { at: 'a4', mood: 'suspense' },
  { at: 'a9:end', mood: 'silence' },
  { at: 'b0', mood: 'tension' },
  { at: 'b3', mood: 'uneasy' },
  { at: 'b12', mood: 'suspense' },
  { at: 'b14:end', mood: 'silence' },
  { at: 'c0', mood: 'tension' },
  { at: 'c2', mood: 'suspense' },
  { at: 'c7', mood: 'calm' },
  { at: 'd1', mood: 'thriller' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
