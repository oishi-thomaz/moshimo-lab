// 母子手帳 第1話「体温」— 映像・効果音・BGM
// 手がかり（最終話までに回収）：記録はいつも6時ちょうど／耳の下のほくろ／白いふち・オレンジの日付／12月18日の夜／帰り道の写真／10まで数える
import { W, H, clamp, lerp, inv, ease, easeOut, fillRR, circ, line, vgrad, glow, rgba, cam, text, tag } from '../../engine/core.js';
import { mood, figure } from '../../engine/noir.js';
import { sleepKid } from '../../engine/furimasets.js';
import { kid } from '../../engine/ichisets.js';
import { BS, KIDS, kidFace, oldPhoto, nowPhoto, recordFeed, recordDetail, memberShare, photoGrid, lockB, morningRoom, kitchen } from '../../engine/boshisets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, naoS, faceS, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep01.script.js';

const DATE = '12月15日 火曜日';
const dawn = { bgA: '#101826', bgB: '#04060a' };
const roomBack = g => morningRoom(g, { dawn: 0.35, glowA: 1 });
const kitBack = g => kitchen(g, { dawn: 0.5 });
const kit = { bgA: '#3a3a40', bgB: '#1a1a1e' };

// 写真（33年前。右下にオレンジの日付）
const ph = (scene, day, o = {}) => (p, w, h) => oldPhoto(p, w, h, { scene, stamp: `'93 12 ${day}`, ...o });
// 今のこはるの写真（ママ・パパが撮ったもの）
const kh = scene => (p, w, h) => oldPhoto(p, w, h, { scene, P: KIDS.koharu, mole: false, border: false, old: 0, stamp: null });
const OLD = [
  { date: '12月10日（木）', temp: '36.6', text: '公園で、すべり台を3回。', img: ph('park', 10) },
  { date: '12月11日（金）', temp: '36.7', text: 'にんじんを、ぜんぶ食べた。', img: ph('meal', 11) },
  { date: '12月12日（土）', temp: '36.8', text: 'お風呂で、はじめて10まで数えた。', img: ph('bath', 12) },
  { date: '12月13日（日）', temp: '36.5', text: 'おひるねのあと、ごきげん。', img: ph('tatami', 13, { mouth: 'line' }) },
  { date: '12月14日（月）', temp: '36.7', text: 'おにぎりを、ひとりで食べた。', img: ph('meal', 14) },
];
const TODAY = { date: '12月15日（火）', temp: '36.8', text: '今朝は、ごきげん。', img: ph('tatami', 15), author: 'ばあば' };
const MINE = [
  { date: '12月9日（水）', time: '19:12', temp: '36.9', text: '保育園で、どんぐり拾い。', img: kh('park'), author: 'ママ' },
  { date: '12月8日（火）', time: '20:30', temp: '37.0', text: 'お風呂、いやいや。', img: kh('bath'), author: 'パパ' },
];
const NEXT = { date: '12月16日（水）', temp: '36.8', text: '12月18日の夜、この子をひとりにしないで。', img: (p, w, h) => nowPhoto(p, w, h, { mom: P.nao, figureFn: figure }) };
const GRID = [{ scene: 'park' }, { scene: 'meal' }, { scene: 'bath' }, { scene: 'tatami', mouth: 'line' }, { scene: 'meal' }, { scene: 'tatami' }];

const nphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { ...dawn, ...o });
const feed = (lt, entries, o = {}) => (p, w, h) => recordFeed(p, w, h, { t: lt + 9, entries, ...o });
// 写真を大きく（字幕より上：90,260〜990,1020）
const PX = 90, PY = 260, PW = 900, PH = 760;
// 写真の上の点 (x,y) を画面の (540,640) に置いて寄る（字幕 y=1262 にかぶらない）
const camP = (g, lt, D0, c = {}) => cam(g, { x: c.x ?? 540, y: c.y ?? 640, z: slow(lt, D0, c.z0 ?? 1.0, c.z1 ?? 1.05), sy: -320 });
const photoBig = (g, lt, D0, draw, c = {}) => {
  bg(g, '#141210', '#060505');
  g.save(); camP(g, lt, D0, c);
  g.save(); g.translate(PX, PY); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; fillRR(g, 0, 0, PW, PH, 6, '#000'); g.shadowColor = 'transparent'; draw(g, PW, PH); g.restore();
  g.restore();
};
// 寝ているこはる
const koharuSleep = (g, lt, D0, o = {}) => { morningRoom(g, { dawn: 0.35, glowA: o.glowA ?? 0.6 }); g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.08) }); sleepKid(g, KIDS.koharu, kid, { x: 520, y: 700, s: 3.0, t: lt }); g.restore(); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(10,20,50,.3)'], [1, 'rgba(0,0,8,.5)']]); };
// こはるの顔
const koharuS = (g, lt, D0, S, ids = [], o = {}) => {
  let tk = 0; for (const id of ids) { const a = S.L(id), b = S.Le(id); if (lt >= a && lt <= b) tk = 0.3 + 0.7 * Math.abs(Math.sin((lt - a) * 13)); }
  bg(g, o.bgA || '#6a8a98', o.bgB || '#2a3a44'); if (o.back) o.back(g);
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.05) }); kidFace(g, KIDS.koharu, { x: 540, y: 700, s: 3.4, eyes: 'normal', mouth: 'smile', talk: tk * 0.6, lightFrom: 'left', ...o }); g.restore();
};
// 名前の札
const card = (g, lt, a1, a2, t0 = 0.2) => { const a = inv(t0, t0 + 0.3, lt); g.save(); g.globalAlpha = a; fillRR(g, 230, 180, 620, 130, 20, 'rgba(10,12,18,.88)'); text(g, a1, 540, 230, { size: 48, color: '#fff' }); text(g, a2, 540, 282, { size: 30, color: '#cfe8d8' }); g.restore(); };
const ringAt = (g, x, y, rx, ry, k, w = 8) => { if (k <= 0) return; g.save(); g.globalAlpha = clamp(k); g.lineWidth = w; g.strokeStyle = BS.red; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2 * clamp(k * 1.2)); g.stroke(); g.restore(); };
const lockToday = (t, extra = {}) => ({ t, date: DATE, clock: '6:00', dim: 0.4, notifs: [{ t: 0, title: 'こはるの記録', body: '体温 36.8℃\n今朝は、ごきげん。', time: '6:00', img: ph('tatami', 15) }], ...extra });

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 1, title: '体温',
    back: g2 => { morningRoom(g2, { dawn: 0.5, glowA: 1.4 }); },
    face: g2 => {
      fillRR(g2, 140, 1260, 800, 84, 42, 'rgba(0,0,0,.7)'); circ(g2, 190, 1302, 16, BS.app); text(g2, '私が書いていない、娘の記録', 220, 1304, { size: 38, color: '#fff', align: 'left', weight: 800 });
      g2.save(); g2.shadowColor = 'rgba(0,0,0,.6)'; g2.shadowBlur = 30; fillRR(g2, 150, 1380, 780, 300, 28, '#fff'); g2.restore();
      text(g2, '6:00', 200, 1430, { size: 30, color: BS.sub, align: 'left', weight: 800 }); text(g2, '体温 36.8℃', 200, 1480, { size: 46, color: BS.text, align: 'left', weight: 900 }); text(g2, '今朝は、ごきげん。', 200, 1545, { size: 38, color: BS.text, align: 'left', weight: 700 });
      g2.save(); g2.translate(600, 1400); oldPhoto(g2, 300, 250, { scene: 'tatami', stamp: "'93 12 15" }); g2.restore();
    },
  });
}

const SHOTS = [
  // ── 冒頭：1フレーム目から、朝6時のロック画面に こはるの記録と写真
  { at: 'cold', off: -0.3, finish: { vignette: 0.55 }, draw(g, lt) { g.save(); cam(g, { x: 540, y: 700, z: 1.1 }); lockB(g, lockToday(9)); g.restore(); } },
  { at: 'k1', finish: { vignette: 0.55 }, draw(g, lt, D0) { g.save(); cam(g, { x: lerp(540, 760, ease(clamp(lt / D0))), y: lerp(700, 660, ease(clamp(lt / D0))), z: slow(lt, D0, 1.1, 1.45) }); lockB(g, lockToday(9)); ringAt(g, 860, 695, 150, 110, inv(D0 * 0.45, D0 * 0.6, lt), 7); g.restore(); } },
  { at: 'turn', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: roomBack, ...dawn, eyes: 'wide', brow: -0.5, look: 0.2, phoneLight: true, z0: 1.08, z1: 1.12 }); } },
  { at: 'k2', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, feed(lt, [{ ...TODAY, t: 9.3 }], { hi: 0, hiK: inv(0.8, 1.2, lt) })); } },
  { at: 'k3', finish: { vignette: 0.65 }, draw(g, lt, D0) { photoBig(g, lt, D0, ph('tatami', 15), { z0: 1.0, z1: 1.12 }); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. 知らない部屋
  { at: 'a1', draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: roomBack, ...dawn, eyes: 'normal', brow: -0.1, mouth: 'line', phoneLight: true }); card(g, lt, '早川ナオ（36）', '娘のこはるは、3歳'); } },
  { at: 'a2', draw(g, lt, D0) { nphone(g, lt, D0, feed(lt, MINE, { showAuthor: true })); tag(g, '夫と2人で記録', 540, 1110, { size: 36, bg: BS.app, color: '#0a1a10', alpha: inv(0.4, 0.7, lt) }); } },
  { at: 'a3', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, feed(lt, [OLD[0], ...MINE], { hi: 0, hiK: inv(0.4, 0.8, lt) })); tag(g, '12月10日　朝6:00', 540, 1110, { size: 36, bg: '#0b0d12', color: '#fff', alpha: inv(0.3, 0.6, lt) }); } },
  { at: 'a4', finish: { vignette: 0.6 }, draw(g, lt, D0) { koharuSleep(g, lt, D0); tag(g, '朝6:00', 540, 230, { size: 44, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'a5', draw(g, lt, D0, S) { naoS(g, lt, D0, S, ['a5'], { back: kitBack, ...kit, eyes: 'normal', brow: -0.4, look: 0.5, lightFrom: 'right' }); } },
  { at: 'a6', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'ryo', ['a6'], { back: kitBack, ...kit, eyes: 'narrow', brow: 0.1, mouth: 'smile', look: -0.4 }); card(g, lt, '早川リョウ（38）', 'ナオの夫'); } },
  { at: 'a7', draw(g, lt, D0) { nphone(g, lt, D0, feed(lt, [TODAY, ...OLD.slice().reverse()].map(e => ({ ...e, img: null })), { scroll: lerp(0, 700, ease(inv(0.3, D0, lt))) })); tag(g, '毎朝 6:00 ちょうど', 540, 1110, { size: 36, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.3, D0 * 0.5, lt) }); } },
  { at: 'a9', finish: { vignette: 0.6 }, draw(g, lt, D0) { photoBig(g, lt, D0, ph('tatami', 15), { x: lerp(540, 360, ease(inv(0, D0 * 0.6, lt))), y: 640, z0: 1.0, z1: 1.35 }); g.save(); camP(g, lt, D0, { x: lerp(540, 360, ease(inv(0, D0 * 0.6, lt))), y: 640, z0: 1.0, z1: 1.35 }); ringAt(g, 260, 650, 150, 130, inv(D0 * 0.3, D0 * 0.5, lt)); ringAt(g, 540, 940, 380, 70, inv(D0 * 0.55, D0 * 0.75, lt)); g.restore(); } },
  { at: 'a10', finish: { vignette: 0.6 }, draw(g, lt, D0) { const c = { x: 590, y: lerp(640, 860, ease(inv(0, D0 * 0.5, lt))), z0: 1.2, z1: 1.6 }; photoBig(g, lt, D0, ph('tatami', 15), c); g.save(); camP(g, lt, D0, c); ringAt(g, 590, 860, 190, 120, inv(D0 * 0.4, D0 * 0.6, lt)); g.restore(); } },
  { at: 'a11', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: roomBack, ...dawn, eyes: 'wide', brow: -0.7, look: 0, phoneLight: true, z0: 1.1, z1: 1.25 }); mood(g, { dark: 0.25 * ease(clamp(lt / D0)) }); } },

  // ── 中編の頭：知らない部屋のこはる
  { at: 'b0', finish: { vignette: 0.6 }, draw(g, lt, D0) { photoBig(g, lt, D0, ph('tatami', 15), { z0: 1.05, z1: 1.12 }); tag(g, '毎朝 6:00', 540, 200, { size: 40, bg: BS.app, color: '#0a1a10', alpha: inv(0.2, 0.5, lt) }); } },

  // ── 2. 33年前
  { at: 'b1', finish: { vignette: 0.55 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => photoGrid(p, w, h, { t: lt, cells: GRID })); } },
  { at: 'b2', finish: { vignette: 0.6 }, draw(g, lt, D0) { photoBig(g, lt, D0, ph('bath', 12), { z0: 1.0, z1: 1.08 }); } },
  { at: 'b3', draw(g, lt, D0, S) { koharuS(g, lt, D0, S, ['b3'], { bgA: '#8cc0d0', bgB: '#4a7080' }); card(g, lt, '早川こはる（3）', '10まで数えるのが得意'); } },
  { at: 'b4', finish: { vignette: 0.55 }, draw(g, lt, D0) {
    bg(g, '#141210', '#060505'); g.save(); camP(g, lt, D0, {});
    g.save(); g.translate(60, 380); kh('bath')(g, 460, 400); g.restore(); g.save(); g.translate(560, 380); ph('bath', 12)(g, 460, 400); g.restore(); g.restore();
    tag(g, 'ママが撮った', 290, 330, { size: 34, bg: '#e8eaee', color: '#333', alpha: inv(0.2, 0.5, lt) }); tag(g, '6:00の記録', 790, 330, { size: 34, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) });
  } },
  { at: 'b5', finish: { vignette: 0.65 }, draw(g, lt, D0) { const c = { x: 462, y: 640 + 21 * ease(clamp(lt / D0)), z0: 1.4, z1: 2.0 }; photoBig(g, lt, D0, ph('bath', 12, { hiMole: inv(D0 * 0.45, D0 * 0.7, lt) }), c); subBand(g, 0.5); } },
  { at: 'b6', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { koharuS(g, lt, D0, S, [], { bgA: '#5a6a78', bgB: '#1e2630', mouth: 'line', z0: 1.4, z1: 1.55 }); g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, 1.4, 1.55) }); const r = 66 * 3.4; ringAt(g, 540 - r * 0.7, 700 + r * 0.62, r * 0.3, r * 0.26, inv(D0 * 0.2, D0 * 0.45, lt)); g.restore(); } },
  { at: 'b7', finish: { vignette: 0.6 }, draw(g, lt, D0) { photoBig(g, lt, D0, ph('bath', 12, { hiBorder: inv(D0 * 0.3, D0 * 0.5, lt) }), { z0: 1.25, z1: 0.92 }); } },
  { at: 'b8', finish: { vignette: 0.65 }, draw(g, lt, D0) { photoBig(g, lt, D0, ph('tatami', 15, { hiStamp: inv(D0 * 0.35, D0 * 0.55, lt) }), { x: lerp(540, 850, ease(inv(0, D0 * 0.5, lt))), y: lerp(640, 930, ease(inv(0, D0 * 0.5, lt))), z0: 1.0, z1: 2.2 }); } },
  { at: 'b9', finish: { vignette: 0.6 }, draw(g, lt, D0) {
    bg(g, '#120c08', '#040302'); const a = easeOut(inv(0.1, 0.5, lt));
    g.save(); g.shadowColor = 'rgba(255,130,40,.9)'; g.shadowBlur = 40; text(g, '1993.12.15', 540, 640, { size: 150, color: '#ff9a3a', weight: 800, alpha: a, font: '"DejaVu Sans Mono", monospace' }); g.restore();
    tag(g, '33年前', 540, 860, { size: 60, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.45, D0 * 0.6, lt) });
  } },
  { at: 'b10', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: roomBack, ...dawn, eyes: 'narrow', brow: 0.3, look: -0.6, mouth: 'frown', phoneLight: true, mole: true, moleK: inv(D0 * 0.35, D0 * 0.6, lt), z0: 1.2, z1: 1.35 }); } },
  { at: 'b11', finish: { vignette: 0.75 }, draw(g, lt, D0) {
    bg(g, '#141210', '#060505'); const k = ease(clamp(lt / D0));
    g.save(); camP(g, lt, D0, { z0: 1.0, z1: 1.08 });
    g.save(); g.translate(90, 260); ph('tatami', 15)(g, 900, 760); g.restore(); g.restore();
    mood(g, { dark: 0.3 * k });
  } },

  // ── 後編の頭：33年前の私
  { at: 'c0', finish: { vignette: 0.6 }, draw(g, lt, D0) { photoBig(g, lt, D0, ph('tatami', 15, { hiStamp: 1, hiMole: inv(0.3, 0.6, lt) }), { z0: 1.0, z1: 1.06 }); } },

  // ── 3. ばあば
  { at: 'detail', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => recordDetail(p, w, h, { e: { ...TODAY, dateLong: '12月15日（火）6:00' } })); } },
  { at: 'c2', finish: { vignette: 0.65 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => recordDetail(p, w, h, { e: { ...TODAY, dateLong: '12月15日（火）6:00' }, authorK: inv(0.2, 0.5, lt), t: lt }), { x: 540, y: lerp(960, 1000, ease(clamp(lt / D0))), z0: 1.0, z1: 1.25 }); subBand(g, 0.6); } },
  { at: 'c3', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => memberShare(p, w, h, { t: lt, hi: [2], k: inv(0.6, 0.9, lt), invK: inv(D0 * 0.5, D0 * 0.65, lt) })); } },
  { at: 'c4', draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: kitBack, ...kit, eyes: 'normal', brow: -0.3, look: 0.6, lightFrom: 'right' }); } },
  { at: 'c5', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => photoGrid(p, w, h, { t: 9, cells: GRID })); mood(g, { dark: 0.2 }); } },
  { at: 'c6', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: kitBack, ...kit, eyes: 'narrow', brow: 0.4, mouth: 'frown', look: -0.5, lightFrom: 'right', z0: 1.05, z1: 1.15 }); tag(g, '8年 会っていない母', 540, 230, { size: 42, bg: '#0b0d12', color: '#fff', alpha: inv(0.3, 0.6, lt) }); } },
  { at: 'c7', draw(g, lt, D0, S) { naoS(g, lt, D0, S, ['c7'], { back: kitBack, ...kit, eyes: 'wide', brow: -0.4, look: 0.6, lightFrom: 'right' }); } },
  { at: 'c8', draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'ryo', ['c8'], { back: kitBack, ...kit, eyes: 'narrow', brow: 0.5, mouth: 'frown', look: -0.7, z0: 1.05, z1: 1.12 }); } },
  { at: 'c9', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: kitBack, ...kit, eyes: 'wide', brow: -0.6, mouth: 'open', look: 0, lightFrom: 'right', z0: 1.05, z1: 1.18 }); mood(g, { dark: 0.15 * ease(clamp(lt / D0)) }); } },

  // ── 4. 引き
  { at: 'night', finish: { vignette: 0.75 }, draw(g, lt) { lockB(g, { t: 9, date: '12月16日 水曜日', clock: '5:59', dim: 0.6, notifs: [] }); } },
  { at: 'd1', finish: { vignette: 0.65 }, draw(g, lt, D0) { lockB(g, { t: lt, date: '12月16日 水曜日', clock: '6:00', dim: 0.6, notifs: [{ t: 0.3, title: 'こはるの記録', body: '12月18日の夜、\nこの子をひとりに…', time: '6:00', img: NEXT.img }] }); } },
  { at: 'd2', finish: { vignette: 0.7 }, draw(g, lt, D0) { nphone(g, lt, D0, feed(lt, [{ ...NEXT, t: 9 }, TODAY], { hi: 0, hiK: inv(0.5, 0.9, lt) }), { y: lerp(960, 820, ease(inv(0.3, D0, lt))), z0: 1.0, z1: 1.25 }); subBand(g, 0.6); } },
  { at: 'd3', finish: { vignette: 0.65 }, draw(g, lt, D0) { photoBig(g, lt, D0, NEXT.img, { z0: 1.0, z1: 1.1 }); tag(g, '12月15日　16:40', 540, 200, { size: 38, bg: '#0b0d12', color: '#fff', alpha: inv(0.3, 0.6, lt) }); } },
  { at: 'd4', finish: { vignette: 0.8 }, draw(g, lt, D0) { photoBig(g, lt, D0, NEXT.img, { x: lerp(540, 820, ease(inv(0, D0 * 0.7, lt))), y: 640, z0: 1.1, z1: 1.5 }); mood(g, { dark: 0.2 + inv(D0 * 0.6, D0 + 0.8, lt) * 0.7 }); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'ping', vol: 0.8 },
  { at: 'cold', off: 0.1, type: 'hit', vol: 0.5 },
  { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'turn', type: 'stab', vol: 0.6 },
  { at: 'k2', off: 0.3, type: 'notif', vol: 0.5 },
  { at: 'k3', type: 'subdrop', vol: 0.5 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a3', type: 'clock', vol: 0.35 },
  { at: 'a4', type: 'clock', vol: 0.3 },
  { at: 'a7', type: 'tap3', vol: 0.35 },
  { at: 'a7:end', off: -0.8, type: 'stab', vol: 0.5 },
  { at: 'a9', type: 'riser', vol: 0.4 },
  { at: 'a9:end', off: -0.9, type: 'hit', vol: 0.6 },
  { at: 'a10', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'a10:end', off: -0.8, type: 'stab', vol: 0.7 },
  { at: 'a11', type: 'subdrop', vol: 0.7 },
  { at: 'b0', type: 'hit', vol: 0.5 },
  { at: 'b1', type: 'tap3', vol: 0.35 },
  { at: 'b5', type: 'riser', vol: 0.4 },
  { at: 'b6', type: 'hit', vol: 0.6 },
  { at: 'b7', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'b8', type: 'riser', vol: 0.45 },
  { at: 'b8:end', off: -0.6, type: 'stab', vol: 0.7 },
  { at: 'b9', type: 'impact', vol: 0.6 },
  { at: 'b10', type: 'heartbeat', dur: 3, vol: 0.55 },
  { at: 'b11', type: 'subdrop', vol: 0.7 },
  { at: 'c0', type: 'hit', vol: 0.5 },
  { at: 'detail', type: 'tap3', vol: 0.35 },
  { at: 'c2', off: 0.2, type: 'stab', vol: 0.6 },
  { at: 'c3', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'c3:end', off: -0.7, type: 'hit', vol: 0.7 },
  { at: 'c6', type: 'subdrop', vol: 0.5 },
  { at: 'c8', type: 'riser', vol: 0.4 },
  { at: 'c9', type: 'stab', vol: 0.7 },
  { at: 'night', type: 'clock', vol: 0.4 },
  { at: 'd1', off: 0.3, type: 'ping', vol: 0.8 },
  { at: 'd2', type: 'heartbeat', dur: 4, vol: 0.5 },
  { at: 'd2:end', off: -0.6, type: 'stab', vol: 0.7 },
  { at: 'd3', type: 'riser', vol: 0.45 },
  { at: 'd4', off: 0.2, type: 'hit', vol: 0.7 },
  { at: 'd4:end', off: 0.3, type: 'subdrop', vol: 0.7 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'uneasy' },
  { at: 'a7', mood: 'suspense' },
  { at: 'a11:end', mood: 'silence' },
  { at: 'b0', mood: 'uneasy' },
  { at: 'b5', mood: 'suspense' },
  { at: 'b11:end', mood: 'silence' },
  { at: 'c0', mood: 'tension' },
  { at: 'c4', mood: 'uneasy' },
  { at: 'c9', mood: 'silence' },
  { at: 'd1', mood: 'tension' },
  { at: 'd2', mood: 'thriller' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
