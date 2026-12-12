// クラスLINE 第3話「遠足」— 映像・効果音・BGM
// 回収：ひなの寝言「ソラくん、いっしょにたべよ」＝遠足の日、ソラの隣にいたのはひな（卵焼き）／運動会のアイコン＝ユキさんが作ったもう1人の私のアカウント
import { W, H, clamp, lerp, inv, ease, easeOut, fillRR, circ, line, vgrad, glow, rgba, cam, text, tag } from '../../engine/core.js';
import { mood } from '../../engine/noir.js';
import { sleepKid } from '../../engine/furimasets.js';
import { kid } from '../../engine/ichisets.js';
import { KL, avatar, groupChat, soraPhoto, waraStamp, sunflower, bedroom, photoView, sharedAlbum, cellShot, cellSun, cellSora, cellKids, aptDoor, schedList } from '../../engine/classsets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, mihoS, faceS, cover as coverBase, endCard, talking } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep03.script.js';

const dark = { bgA: '#0c1020', bgB: '#03040a' };
const day = { bgA: '#2a2e36', bgB: '#14161c' };
// ユキさんのアパートの玄関（夕方。ドアが開いて中の明かり）
const doorBack = g => { aptDoor(g, { dusk: 0.6, open: 1 }); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(0,0,0,.05)'], [1, 'rgba(0,0,0,.45)']]); };
const warm = { bgA: '#3a3028', bgB: '#14100c' };
const hinaSleep = (g, lt, D0, o = {}) => { bedroom(g, { glowA: o.glowA ?? 0.6 }); g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.08) }); sleepKid(g, P.hina, kid, { x: 520, y: 700, s: 3.0, t: lt }); g.restore(); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(10,20,50,.35)'], [1, 'rgba(0,0,8,.55)']]); };
// ソラの顔のアップ（ユキさんの後ろから）
const soraS = (g, lt, D0, S, ids = [], o = {}) => {
  const tk = ids.length ? talking(lt, S, ids) : 0;
  doorBack(g);
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.06) }); kid(g, P.sora, { y: 720, s: 3.3, eyes: 'normal', mouth: 'smile', talk: tk * 0.6, lightFrom: 'left', look: 0.2, ...o }); g.restore();
};
const chat = (lt, msgs, o = {}) => (p, w, h) => groupChat(p, w, h, { t: lt + 9, msgs, ...o });
// 遠足の写真（レイカさんが貼った1枚＝ひとり／先生が送った3分後の1枚＝隣にひな・卵焼き）
const alone = (p, w, h) => soraPhoto(p, w, h, { date: '2026.11.20 12:41' });
const after = (k = 1, egg = 1) => (p, w, h) => soraPhoto(p, w, h, { withHina: k, egg, date: '2026.11.20 12:44' });
// 写真の中の場所（photoView の中身は 768×(968-150-130)=688、上に150）
const PH = { w: 768, h: 688, top: 150 };
const ringIn = (p, w, h, cx, cy, rx, ry, k) => { if (k <= 0) return; p.save(); p.globalAlpha = clamp(k); p.lineWidth = 7; p.strokeStyle = KL.red; p.beginPath(); p.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2 * clamp(k * 1.2)); p.stroke(); p.restore(); };
const afterRing = (hinaK, boxK) => (p, w, h) => { after()(p, w, h); ringIn(p, w, h, w * 0.48, h * 0.58 - 10, 70, 90, hinaK); ringIn(p, w, h, w * 0.3, h * 0.58 + 60, 60, 34, boxK); };
// ひまわり組（ユキさん抜き）でレイカさんが貼った写真
const SECRET = [
  { t: 0, who: 'reika', name: '桐島レイカ', img: alone, iw: 440, ih: 300, time: '12:41' },
  { t: 0.6, who: 'reika', name: '桐島レイカ', text: 'ソラくん、今日もひとり笑', time: '12:41' },
];
// クラスLINE（本物のミホが見ている画面：もう1人の私は左側）
const FAKE_L = [
  { t: 0, who: 'miho', name: '佐伯ミホ', text: '私、ずっと黙っていました。', time: '2:13' },
  { t: 0, who: 'miho', name: '佐伯ミホ', text: 'ユキさんが消された夜も、\n私は黙っていました。', time: '7:48' },
];
// ユキさんのスマホのクラスLINE（もう1人の私のメッセージが右側）
const FAKE_R = [
  { t: 0, who: 'reika', name: '桐島レイカ', text: '昨夜の件は、\n管理人の私が対応しました', time: '7:02' },
  { t: 0, me: true, text: '私、ずっと黙っていました。', time: '2:13', read: 14 },
  { t: 0, me: true, text: 'ユキさんが消された夜も、\n私は黙っていました。', time: '7:48', read: 13 },
];
// 共有アルバム「ひなとソラ」
const kidsC = k => (p, cw) => cellKids(p, cw, k);
const ALBUM = [cellShot, kidsC(0), cellSun, kidsC(1), cellSora, kidsC(2), cellSun, kidsC(0), cellSun];
// 笑 のスタンプの画面写真（レイカさんが切り取って貼ったもの）
const stampCrop = (p, w, h) => {
  sunflower(p, w, h);
  waraStamp(p, w * 0.72, h * 0.55, Math.min(w, h) / 320);
  text(p, '既読 12', w * 0.44, h * 0.7, { size: Math.min(w, h) * 0.075, color: '#5a4a2a', align: 'right', weight: 800 });
  text(p, '21:03', w * 0.44, h * 0.8, { size: Math.min(w, h) * 0.075, color: '#5a4a2a', align: 'right', weight: 800 });
};
const REIKA = [
  { t: 0, who: 'reika', name: '桐島レイカ', text: 'みなさん。\n本物のミホさんが押したのは、\nこれです', time: '21:30' },
];
const REIKA2 = [...REIKA, { t: 9.3, who: 'reika', name: '桐島レイカ', img: stampCrop, iw: 400, ih: 300, time: '21:30' }];
// 4月の保護者会のプリント（クラスLINEの招待のQR）
function print(g, { k = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#4a3a30'], [1, '#1a1410']]);
  g.save(); g.translate(540, 700); g.rotate(-0.04);
  g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 40; fillRR(g, -380, -480, 760, 1000, 6, '#fbf8f0'); g.shadowColor = 'transparent';
  text(g, 'ひかり幼稚園　年中 ひまわり組', 0, -400, { size: 34, color: '#333', weight: 800 });
  text(g, '保護者会のお知らせ', 0, -330, { size: 56, color: '#111', weight: 900 });
  text(g, '4月18日（土）', 0, -260, { size: 32, color: '#555', weight: 700 });
  for (let i = 0; i < 5; i++) line(g, -300, -180 + i * 50, 300 - (i % 2) * 120, -180 + i * 50, 6, '#d8d4ca');
  text(g, 'クラスのグループに参加してください', 0, 110, { size: 32, color: '#333', weight: 800 });
  // QR（架空の模様）
  const qx = -150, qy = 160, qs = 300, n = 21, c = qs / n; fillRR(g, qx - 10, qy - 10, qs + 20, qs + 20, 4, '#fff');
  let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const fin = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13); if (fin) continue; if (R() > 0.52) g.fillRect(qx + x * c, qy + y * c, c, c); }
  g.fillStyle = '#111';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const fin = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13); if (fin) continue; if (((x * 7 + y * 13) % 5) < 2) g.fillRect(qx + x * c, qy + y * c, c, c); }
  for (const [fx, fy] of [[0, 0], [14, 0], [0, 14]]) { fillRR(g, qx + fx * c, qy + fy * c, 7 * c, 7 * c, 2, '#111'); fillRR(g, qx + (fx + 1) * c, qy + (fy + 1) * c, 5 * c, 5 * c, 1, '#fff'); fillRR(g, qx + (fx + 2) * c, qy + (fy + 2) * c, 3 * c, 3 * c, 1, '#111'); }
  if (k > 0) { g.save(); g.globalAlpha = clamp(k); g.lineWidth = 9; g.strokeStyle = KL.red; g.beginPath(); g.ellipse(0, qy + qs / 2, 230, 220, 0, 0, Math.PI * 2 * clamp(k * 1.2)); g.stroke(); g.restore(); }
  g.restore();
}
// 名前の札
const card = (g, lt, a1, a2, t0 = 0.2) => { const a = inv(t0, t0 + 0.3, lt); g.save(); g.globalAlpha = a; fillRR(g, 200, 180, 680, 130, 20, 'rgba(10,12,18,.88)'); text(g, a1, 540, 230, { size: 48, color: '#fff' }); text(g, a2, 540, 282, { size: 30, color: '#d8d0b0' }); g.restore(); };

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 3, title: '遠足',
    back: g2 => { aptDoor(g2, { dusk: 0.7 }); },
    face: g2 => {
      fillRR(g2, 140, 1260, 800, 84, 42, 'rgba(0,0,0,.7)'); circ(g2, 190, 1302, 16, KL.sun); text(g2, 'この写真には、続きがある', 220, 1304, { size: 38, color: '#fff', align: 'left', weight: 800 });
      g2.save(); g2.shadowColor = 'rgba(0,0,0,.6)'; g2.shadowBlur = 30; fillRR(g2, 150, 1376, 780, 400, 18, '#fff'); g2.restore();
      g2.save(); g2.beginPath(); g2.rect(166, 1392, 748, 368); g2.clip(); g2.translate(166, 1392); soraPhoto(g2, 748, 368, { date: '2026.11.20' }); g2.restore();
      fillRR(g2, 760, 1420, 120, 120, 60, KL.red); text(g2, '？', 820, 1482, { size: 80, color: '#fff', weight: 900 });
    },
  });
}

const nphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { ...dark, ...o });
const dphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { ...day, ...o });
const wphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { ...warm, ...o });
const yukiTag = (g, lt) => tag(g, 'ユキさんのスマホ', 540, 130, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.1, 0.4, lt) });

const SHOTS = [
  // ── 冒頭：1フレーム目から、クラスLINEのトーク画面。私の名前のメッセージが左側（＝私じゃない）
  { at: 'cold', off: -0.3, finish: { vignette: 0.55 }, draw(g, lt) { nphone(g, 0, 1, chat(0, FAKE_L, { hi: 0, hiK: 1 }), { y: 700, z0: 1.15, z1: 1.15 }); } },
  { at: 'k1', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, chat(lt, FAKE_L, { hi: lt < D0 * 0.5 ? 0 : 1, hiK: 1 }), { y: 700, z0: 1.15, z1: 1.3 }); tag(g, '偽者', 540, 1090, { size: 52, bg: KL.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) }); } },
  { at: 'k2', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'yuki', ['k2'], { back: doorBack, ...warm, eyes: 'normal', brow: 0.1, mouth: 'line', look: 0, lightFrom: 'right', z0: 1.05, z1: 1.18 }); card(g, lt, '小野ユキ（32）', 'ソラくんのママ', 0.3); } },
  { at: 'turn', finish: { vignette: 0.55 }, draw(g, lt) { doorBack(g); g.save(); g.globalAlpha = 0.6; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.restore(); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. 遠足の写真
  { at: 'a1', finish: { vignette: 0.55 }, draw(g, lt, D0) { nphone(g, lt, D0, chat(lt, SECRET, { title: 'ひまわり組（ユキさん抜き）', count: 13, bgKind: 'sunflower', hi: 0, hiK: inv(D0 * 0.5, D0 * 0.7, lt) }), { y: 760, z0: 1.05, z1: 1.2 }); tag(g, '11月20日　遠足', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'a2', finish: { vignette: 0.55 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => photoView(p, w, h, { img: alone, date: '11月20日', time: '12:41' }), { x: lerp(540, 420, ease(clamp(lt / D0))), y: 700, z0: 1.1, z1: 1.45 }); subBand(g, 0.5); } },
  { at: 'a3', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, [], { back: doorBack, ...warm, eyes: 'narrow', brow: 0.4, mouth: 'frown', look: -0.4, lookY: 0.3, lightFrom: 'right', z0: 1.0, z1: 1.08 }); g.save(); g.globalAlpha = 0.12; g.fillStyle = '#c8a46a'; g.fillRect(0, 0, W, H); g.restore(); tag(g, '12月10日　夕方', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'a4', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, ['a4'], { back: doorBack, ...warm, eyes: 'narrow', brow: 0.5, mouth: 'frown', look: 0.3, lookY: 0.3, lightFrom: 'right', z0: 1.05, z1: 1.12 }); } },
  { at: 'a5', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'yuki', ['a5'], { back: doorBack, ...warm, eyes: 'normal', brow: 0.2, mouth: 'line', look: -0.2, lightFrom: 'right', z0: 1.0, z1: 1.1 }); } },
  { at: 'a6', finish: { vignette: 0.5 }, draw(g, lt, D0) { wphone(g, lt, D0, (p, w, h) => photoView(p, w, h, { img: after(inv(D0 * 0.35, D0 * 0.75, lt), 1), date: '11月20日', time: '12:44', hiTime: inv(D0 * 0.15, D0 * 0.35, lt), info: '先生から　3分後' }), { y: 900, z0: 1.0, z1: 1.08 }); subBand(g, 0.55); yukiTag(g, lt); } },
  { at: 'a7', finish: { vignette: 0.6 }, draw(g, lt, D0) { wphone(g, lt, D0, (p, w, h) => photoView(p, w, h, { img: afterRing(inv(D0 * 0.3, D0 * 0.6, lt), 0), date: '11月20日', time: '12:44', info: '先生から　3分後' }), { x: lerp(540, 600, ease(clamp(lt / D0))), y: lerp(900, 780, ease(clamp(lt / D0))), z0: 1.05, z1: 1.5 }); subBand(g, 0.6); } },
  { at: 'a8', finish: { vignette: 0.45 }, draw(g, lt, D0, S) { soraS(g, lt, D0, S, ['a8'], { mouth: 'smile', look: 0.3 }); card(g, lt, '小野ソラ（5）', 'ユキさんの息子・ひなのいちばんの友だち'); } },
  { at: 'a9', finish: { vignette: 0.6 }, draw(g, lt, D0) { wphone(g, lt, D0, (p, w, h) => photoView(p, w, h, { img: afterRing(1, inv(D0 * 0.3, D0 * 0.6, lt)), date: '11月20日', time: '12:44', info: '先生から　3分後' }), { x: lerp(540, 470, ease(clamp(lt / D0))), y: lerp(780, 820, ease(clamp(lt / D0))), z0: 1.3, z1: 1.8 }); subBand(g, 0.6); tag(g, 'ひなの卵焼き', 540, 200, { size: 40, bg: KL.sun, color: '#14120a', alpha: inv(D0 * 0.5, D0 * 0.7, lt) }); } },
  { at: 'a10', finish: { vignette: 0.75 }, draw(g, lt, D0) { hinaSleep(g, lt, D0, { glowA: 0.9, z0: 1.15, z1: 1.3 }); tag(g, 'あの夜の、ひなの寝言', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.1, 0.4, lt) }); } },
  { at: 'a11', finish: { vignette: 0.75 }, draw(g, lt, D0) { wphone(g, lt, D0, (p, w, h) => photoView(p, w, h, { img: afterRing(1, 1), date: '11月20日', time: '12:44', info: '先生から　3分後' }), { x: 600, y: lerp(820, 760, ease(clamp(lt / D0))), z0: 1.5, z1: 1.7 }); subBand(g, 0.7); mood(g, { dark: 0.3 * ease(clamp(lt / D0)) }); tag(g, 'ひな', 540, 1090, { size: 52, bg: KL.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) }); } },

  // ── 中編の頭：遠足の日、ソラくんの隣にはひな
  { at: 'b0', finish: { vignette: 0.6 }, draw(g, lt, D0) { wphone(g, lt, D0, (p, w, h) => photoView(p, w, h, { img: afterRing(inv(0.3, 0.7, lt), 0), date: '11月20日', time: '12:44', info: '先生から　3分後' }), { y: 860, z0: 1.05, z1: 1.15 }); subBand(g, 0.55); } },

  // ── 2. ユキさんのスマホ
  { at: 'b1', finish: { vignette: 0.5 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'yuki', ['b1'], { back: doorBack, ...warm, eyes: 'normal', brow: 0.3, mouth: 'smile', look: -0.3, lightFrom: 'right' }); } },
  { at: 'b2', finish: { vignette: 0.6 }, draw(g, lt, D0) { wphone(g, lt, D0, (p, w, h) => sharedAlbum(p, w, h, { t: lt + 9, cells: ALBUM, hi: 0, hiK: inv(D0 * 0.3, D0 * 0.5, lt) }), { y: lerp(960, 820, ease(clamp(lt / D0))), z0: 1.0, z1: 1.2 }); yukiTag(g, lt); } },
  { at: 'b3', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'yuki', ['b3'], { back: doorBack, ...warm, eyes: 'narrow', brow: 0.5, mouth: 'frown', look: 0.2, lightFrom: 'right', z0: 1.08, z1: 1.18 }); mood(g, { dark: 0.15 * ease(clamp(lt / D0)) }); } },
  { at: 'b4', finish: { vignette: 0.55 }, draw(g, lt, D0) { wphone(g, lt, D0, chat(lt, FAKE_R, { count: 15 }), { y: 960, z0: 1.0, z1: 1.06, rot: lerp(0.06, 0, ease(clamp(lt / 0.6))) }); yukiTag(g, lt); } },
  { at: 'b5', finish: { vignette: 0.6 }, draw(g, lt, D0) { wphone(g, lt, D0, chat(9, FAKE_R, { count: 15, hi: 1, hiK: inv(D0 * 0.45, D0 * 0.65, lt) }), { x: lerp(540, 680, ease(clamp(lt / D0))), y: lerp(960, 560, ease(clamp(lt / D0))), z0: 1.0, z1: 1.45 }); subBand(g, 0.6); } },
  { at: 'b6', finish: { vignette: 0.6 }, draw(g, lt, D0) { wphone(g, lt, D0, chat(9, FAKE_R, { count: 15, hi: 2, hiK: inv(0.2, 0.5, lt) }), { x: 680, y: lerp(560, 640, ease(clamp(lt / D0))), z0: 1.45, z1: 1.5 }); subBand(g, 0.6); tag(g, '右＝自分で送った', 540, 200, { size: 44, bg: KL.red, color: '#fff', alpha: inv(D0 * 0.3, D0 * 0.5, lt) }); } },
  { at: 'b7', finish: { vignette: 0.65 }, draw(g, lt, D0) {
    bg(g, '#2a221c', '#0e0b09'); g.save(); cam(g, { x: 540, y: 760, z: slow(lt, D0, 1.0, 1.08) });
    fillRR(g, 190, 260, 700, 700, 40, '#fff'); text(g, 'プロフィール', 540, 330, { size: 32, color: KL.sub, weight: 800 });
    avatar(g, 'miho', 540, 560, 170); text(g, '佐伯ミホ', 540, 800, { size: 64, color: KL.text, weight: 900 });
    tag(g, 'ユキさんのスマホのアカウント', 540, 885, { size: 34, bg: KL.red, color: '#fff', alpha: inv(D0 * 0.45, D0 * 0.6, lt) });
    g.restore(); } },
  { at: 'b8', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, ['b8'], { back: doorBack, ...warm, eyes: 'wide', brow: -0.6, mouth: 'open', look: 0.2, lightFrom: 'right', z0: 1.05, z1: 1.15 }); } },
  { at: 'b9', finish: { vignette: 0.55 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: lerp(800, 1000, ease(clamp(lt / D0))), z: slow(lt, D0, 1.0, 1.15) }); print(g, { k: inv(D0 * 0.4, D0 * 0.65, lt) }); g.restore(); subBand(g, 0.6); } },
  { at: 'b10', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'yuki', [], { back: doorBack, ...warm, eyes: 'normal', brow: 0, mouth: 'line', look: 0, lightFrom: 'right', z0: 1.1, z1: 1.3 }); mood(g, { dark: 0.3 * ease(clamp(lt / D0)) }); tag(g, 'もう1人の私', 540, 200, { size: 48, bg: KL.red, color: '#fff', alpha: inv(D0 * 0.5, D0 * 0.7, lt) }); } },

  // ── 後編の頭：もう1人の私は、ソラくんのママ
  { at: 'c0', finish: { vignette: 0.6 }, draw(g, lt, D0) { wphone(g, lt, D0, chat(9, FAKE_R, { count: 15, hi: 1, hiK: 1 }), { x: 640, y: 700, z0: 1.25, z1: 1.32 }); subBand(g, 0.6); yukiTag(g, lt); } },

  // ── 3. 予約
  { at: 'c1', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, ['c1'], { back: doorBack, ...warm, eyes: 'normal', brow: -0.4, mouth: 'line', look: 0.2, lightFrom: 'right' }); } },
  { at: 'c2', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'yuki', ['c2'], { back: doorBack, ...warm, eyes: 'normal', brow: 0.3, mouth: 'line', look: -0.2, lightFrom: 'right' }); } },
  { at: 'c3', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'yuki', ['c3'], { back: doorBack, ...warm, eyes: 'normal', brow: 0, mouth: 'line', look: 0, lightFrom: 'right', z0: 1.1, z1: 1.22 }); } },
  { at: 'c4', finish: { vignette: 0.55 }, draw(g, lt, D0) { wphone(g, lt, D0, (p, w, h) => schedList(p, w, h, { t: lt + 8.8 }), { y: 960, z0: 0.9, z1: 1.02, rot: lerp(-0.2, 0, easeOut(clamp(lt / 0.8))) }); yukiTag(g, lt); } },
  { at: 'c5', finish: { vignette: 0.6 }, draw(g, lt, D0) { wphone(g, lt, D0, (p, w, h) => schedList(p, w, h, { t: lt + 9, hi: inv(D0 * 0.4, D0 * 0.6, lt) }), { y: lerp(960, 760, ease(clamp(lt / D0))), z0: 1.02, z1: 1.2 }); subBand(g, 0.5); } },
  { at: 'c6', finish: { vignette: 0.6 }, draw(g, lt, D0) { wphone(g, lt, D0, (p, w, h) => schedList(p, w, h, { t: lt + 9, hi: 1 }), { x: 640, y: 560, z0: 1.5, z1: 1.6 }); subBand(g, 0.6); } },
  { at: 'c7', finish: { vignette: 0.7 }, draw(g, lt, D0) { wphone(g, lt, D0, (p, w, h) => schedList(p, w, h, { t: lt + 9, hi: 1 }), { x: 460, y: lerp(620, 660, ease(clamp(lt / D0))), z0: 1.55, z1: 1.7 }); subBand(g, 0.6); mood(g, { dark: 0.2 * ease(clamp(lt / D0)) }); } },
  { at: 'c8', finish: { vignette: 0.55 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: lerp(1300, 1500, ease(clamp(lt / D0))), z: slow(lt, D0, 1.1, 1.2) }); aptDoor(g, { dusk: 0.65, open: 1 }); g.restore(); tag(g, '引っ越しの段ボール', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'c9', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'yuki', ['c9'], { back: doorBack, ...warm, eyes: 'normal', brow: 0.1, mouth: 'line', look: 0, lightFrom: 'right', z0: 1.15, z1: 1.3 }); } },
  { at: 'c10', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { mihoS(g, lt, D0, S, [], { back: doorBack, ...warm, eyes: 'narrow', brow: 0.3, mouth: 'line', look: -0.3, phoneLight: true, z0: 1.05, z1: 1.15 }); mood(g, { dark: 0.2 * ease(clamp(lt / D0)) }); } },

  // ── 4. 引き
  { at: 'night', finish: { vignette: 0.65 }, draw(g, lt) { bedroom(g, { glowA: 0.6 }); } },
  { at: 'd1', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, chat(lt, REIKA, { hi: 0, hiK: inv(D0 * 0.4, D0 * 0.7, lt) }), { y: 760, z0: 1.0, z1: 1.1 }); tag(g, '12月10日　夜9時30分', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'd2', finish: { vignette: 0.6 }, draw(g, lt, D0) { nphone(g, lt, D0, chat(lt, [{ ...REIKA[0], t: -5 }, { ...REIKA2[1], t: 9 + D0 * 0.75 }], {}), { y: lerp(760, 820, ease(clamp(lt / D0))), z0: 1.1, z1: 1.2 }); subBand(g, 0.5); } },
  { at: 'd3', finish: { vignette: 0.7 }, draw(g, lt, D0) { nphone(g, lt, D0, chat(9, REIKA2, { hi: 1, hiK: inv(0.2, 0.5, lt) }), { x: 560, y: lerp(820, 760, ease(clamp(lt / D0))), z0: 1.35, z1: 1.55 }); subBand(g, 0.6); } },
  { at: 'd4', finish: { vignette: 0.75 }, draw(g, lt, D0) { nphone(g, lt, D0, chat(9, REIKA2, { hi: 1, hiK: 1 }), { x: 560, y: 760, z0: 1.55, z1: 1.65 }); const n = Math.min(14, 2 + Math.floor(lt / Math.max(D0 + 0.8, 0.1) * 13)); tag(g, `既読 ${n}`, 540, 1150, { size: 56, bg: KL.red, color: '#fff' }); mood(g, { dark: inv(D0 + 0.2, D0 + 0.9, lt) }); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'ping', vol: 0.8 },
  { at: 'cold', off: 0.1, type: 'hit', vol: 0.5 },
  { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'k1:end', off: -0.6, type: 'stab', vol: 0.5 },
  { at: 'k2', type: 'subdrop', vol: 0.4 },
  { at: 'turn', type: 'stab', vol: 0.6 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a1', type: 'notif', vol: 0.5 },
  { at: 'a2', type: 'tap3', vol: 0.3 },
  { at: 'a3', type: 'subdrop', vol: 0.45 },
  { at: 'a5:end', off: -0.6, type: 'hit', vol: 0.5 },
  { at: 'a6', type: 'notif', vol: 0.5 },
  { at: 'a7', type: 'riser', vol: 0.4 },
  { at: 'a7:end', off: -0.6, type: 'stab', vol: 0.6 },
  { at: 'a9', type: 'heartbeat', dur: 3, vol: 0.4 },
  { at: 'a11', type: 'subdrop', vol: 0.7 },
  { at: 'b0', type: 'hit', vol: 0.5 },
  { at: 'b2', type: 'notif', vol: 0.5 },
  { at: 'b4', type: 'tap3', vol: 0.35 },
  { at: 'b5', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'b5:end', off: -0.6, type: 'stab', vol: 0.6 },
  { at: 'b7', type: 'riser', vol: 0.4 },
  { at: 'b8', type: 'hit', vol: 0.5 },
  { at: 'b10', type: 'subdrop', vol: 0.75 },
  { at: 'c0', type: 'hit', vol: 0.5 },
  { at: 'c4', type: 'tap3', vol: 0.35 },
  { at: 'c5', type: 'clock', vol: 0.35 },
  { at: 'c6:end', off: -0.5, type: 'stab', vol: 0.5 },
  { at: 'c7', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'c7:end', off: -0.6, type: 'stab', vol: 0.6 },
  { at: 'c10', type: 'subdrop', vol: 0.5 },
  { at: 'night', type: 'clock', vol: 0.4 },
  { at: 'd1', type: 'notif', vol: 0.6 },
  { at: 'd2:end', off: -0.4, type: 'notif', vol: 0.6 },
  { at: 'd3', type: 'stab', vol: 0.7 },
  { at: 'd4', type: 'heartbeat', dur: 4, vol: 0.5 },
  { at: 'd4:end', off: 0.3, type: 'subdrop', vol: 0.7 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'uneasy' },
  { at: 'a6', mood: 'suspense' },
  { at: 'a11:end', mood: 'silence' },
  { at: 'b0', mood: 'uneasy' },
  { at: 'b4', mood: 'suspense' },
  { at: 'b10:end', mood: 'silence' },
  { at: 'c0', mood: 'tension' },
  { at: 'c4', mood: 'suspense' },
  { at: 'night', mood: 'thriller' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
