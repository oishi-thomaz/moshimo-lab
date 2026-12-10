// フリマ 最終話「フリマ」— 映像・効果音・BGM
// 回収：2ページ目の中身（マキは黙ると言った）／14点は送ったときの袋のまま（3）／リナの赤ちゃんのころの服（n_closet）／次の作品へ：3時30分の男の子のネームバンド
import { W, H, clamp, lerp, inv, ease, easeOut, fillRR, circ, ell, line, poly, vgrad, glow, rgba, rng, cam, text, tag, rr, FONT } from '../../engine/core.js';
import { mood } from '../../engine/noir.js';
import { hand } from '../../engine/okihaisets.js';
import { kid } from '../../engine/ichisets.js';
import { FM, lockF, itemPage, band, table, thumb, uricaIcon } from '../../engine/furimasets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, yuiS, meiS, faceS, talking, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep05.script.js';

const nightBack = g => { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#121626'], [1, '#05060a']]); glow(g, 860, 300, 700, 'rgba(160,190,255,1)', 0.1); };
const darkBack = g => { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#1a1620'], [1, '#06060a']]); glow(g, 300, 500, 600, 'rgba(255,120,130,1)', 0.08); };
const nameCard = (g, lt, a1, a2) => { const a = inv(0.2, 0.5, lt); g.save(); g.globalAlpha = a; fillRR(g, 250, 190, 580, 130, 20, 'rgba(10,12,18,.88)'); text(g, a1, 540, 240, { size: 48, color: '#fff' }); text(g, a2, 540, 292, { size: 30, color: '#c9c2b0' }); g.restore(); };
const label = (g, lt, s, a0 = 0.15) => tag(g, s, 540, 230, { size: 40, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(a0, a0 + 0.3, lt) });

// ---------- 冬の朝の海（浜。上に閉院した産院の白い建物） ----------
function beach(g, { t = 0, dim = 0, hosp = 1 } = {}) {
  vgrad(g, -300, -300, W + 600, 1100, [[0, '#9ab4cc'], [0.7, '#d8e2e8'], [1, '#eee8dc']]);
  glow(g, 820, 420, 700, 'rgba(255,245,220,1)', 0.45);
  // 岬の上の、閉院したさくら産院
  if (hosp) { poly(g, [[-300, 760], [80, 620], [380, 640], [520, 760]], '#7e8c84'); fillRR(g, 90, 470, 240, 170, 4, '#eef0ec'); for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) fillRR(g, 112 + i * 72, 500 + k * 64, 44, 40, 2, '#9aa6b2'); fillRR(g, 90, 456, 240, 20, 3, '#c9ccc8'); }
  // 海
  vgrad(g, -300, 740, W + 600, 380, [[0, '#7c9ab4'], [1, '#a9bccb']]);
  for (let i = 0; i < 7; i++) { const yy = 770 + i * 44; g.save(); g.globalAlpha = 0.35; g.lineWidth = 3; g.strokeStyle = '#eef4f8'; g.beginPath(); for (let x = -300; x <= W + 300; x += 30) g.lineTo(x, yy + Math.sin(x * 0.02 + t * 1.2 + i) * 4); g.stroke(); g.restore(); }
  // 波打ちぎわと砂
  vgrad(g, -300, 1100, W + 600, 900, [[0, '#d9cbb0'], [1, '#bba888']]);
  g.save(); g.globalAlpha = 0.7; g.lineWidth = 10; g.strokeStyle = '#f6f2ea'; g.beginPath(); for (let x = -300; x <= W + 300; x += 24) g.lineTo(x, 1112 + Math.sin(x * 0.012 + t * 1.6) * 10); g.stroke(); g.restore();
  const R = rng(17); for (let i = 0; i < 60; i++) ell(g, R() * W, 1180 + R() * 700, 3 + R() * 4, 2, 'rgba(90,70,40,.18)');
  if (dim) { g.save(); g.globalAlpha = dim; g.fillStyle = '#05060a'; g.fillRect(-300, -300, W + 600, H + 600); g.restore(); }
}
const beachBack = g => beach(g, {});
// うしろ姿の子ども（ep04 の海の写真と同じ形）
function kidBack(p, x, y, s, Pk, tied) {
  p.save(); p.translate(x, y); p.scale(s, s);
  ell(p, 0, 4, 60, 10, 'rgba(0,0,0,.25)');
  for (const sd of [-1, 1]) fillRR(p, sd * 20 - 14, -140, 28, 140, 10, Pk.bottom);
  fillRR(p, -58, -290, 116, 170, 34, Pk.top);
  circ(p, 0, -340, 52, Pk.hairC);
  if (tied) { circ(p, -46, -360, 20, Pk.hairC); circ(p, 46, -360, 20, Pk.hairC); circ(p, -38, -352, 7, '#f4a3bd'); circ(p, 38, -352, 7, '#f4a3bd'); }
  else fillRR(p, -56, -350, 112, 60, 22, Pk.hairC);
  p.restore();
}
// 浜の引きの絵：手をつないだ2人（うしろ姿）。walk＝少し前へ歩く
function beachKids(g, lt, D0, { z0 = 1.0, z1 = 1.06, walk = 0, sun = 0 } = {}) {
  bg(g, '#9ab4cc', '#bba888');
  g.save(); cam(g, { x: 540, y: 900, z: slow(lt, D0, z0, z1) }); beach(g, { t: lt });
  const dy = -walk * 40 * ease(clamp(lt / Math.max(D0, 0.1))), gy = 1190 + dy, s = 1.3 - walk * 0.1 * ease(clamp(lt / Math.max(D0, 0.1)));
  kidBack(g, 470, gy, s, P.mei, true); kidBack(g, 610, gy, s, P.rina, false);
  line(g, 470 + 64 * s, gy - 160 * s, 610 - 64 * s, gy - 160 * s, 22 * s, '#e9c7a8');
  if (sun) glow(g, 820, 420, 800, 'rgba(255,230,190,1)', 0.25 * sun);
  g.restore();
}
// 前編の写真（ユイちゃん専用の出品の写真）：夜明けの海と、閉院した産院
const seaImg = (p, w, h) => { p.save(); p.scale(w / W, h / 1100); p.translate(0, -200); beach(p, { t: 0, dim: 0.12 }); p.restore(); };
const makiItem = (o = {}) => (p, w, h) => itemPage(p, w, h, { sold: 0, price: '0', title: 'ユイちゃん専用', seller: 'maki_n', img: seaImg, desc: 'さくら産院の\nすぐ下の海にいます。', ...o });

// ---------- 破られた2ページ目（右がちぎれ跡、たたみじわ）。k 0..1 で最後の行が出る ----------
function note2(g, w, h, { k = 1 } = {}) {
  vgrad(g, 0, 0, w, h, [[0, '#e9dfc8'], [1, '#d8cbb0']]);
  const s = w / 470;
  for (let i = 0; i < 8; i++) line(g, 20 * s, (44 + i * 40) * s, w - 20 * s, (44 + i * 40) * s, 2, 'rgba(70,90,140,.28)');
  line(g, 70 * s, 0, 70 * s, h, 2, 'rgba(200,80,80,.35)');
  // 右のちぎれ跡
  g.save(); g.fillStyle = 'rgba(20,16,12,.9)'; g.beginPath(); g.moveTo(w, 0); for (let i = 0; i <= 14; i++) g.lineTo(w - (i % 2 ? 18 : 6) * s, (h * i) / 14); g.lineTo(w, h); g.closePath(); g.fill(); g.restore();
  // たたみじわ（4つ折り）
  line(g, 0, h / 2, w, h / 2, 3, 'rgba(120,100,70,.28)'); line(g, w / 2, 0, w / 2, h, 3, 'rgba(120,100,70,.22)');
  hand(g, '4月12日　朝', 90 * s, 50 * s, { size: 24 * s, color: '#2a2a40', seed: 61, style: 'b' });
  hand(g, '2時50分の母親は、', 90 * s, 110 * s, { size: 29 * s, color: '#2a2a40', seed: 62, style: 'b' });
  hand(g, '黙っている、と言った。', 90 * s, 168 * s, { size: 28 * s, color: '#2a2a40', seed: 63, style: 'b' });
  hand(g, 'この子が、私を忘れても、', 90 * s, 226 * s, { size: 27 * s, color: '#2a2a40', seed: 64, style: 'b' });
  if (k > 0) hand(g, '幸せならいい、と。', 84 * s, 290 * s, { size: 30 * s, color: '#7a1a1a', seed: 65, style: 'b', alpha: k });
  g.save(); g.globalAlpha = 0.14; ell(g, w * 0.3, h * 0.8, 60 * s, 40 * s, '#7a5a30'); g.restore();
}
// 2ページ目を画面いっぱいに（浜で、マキの手の上）。hiRow＝行を赤く囲む
function noteBig(g, lt, D0, { k = 1, x = 540, y = 760, z0 = 1.0, z1 = 1.06, hiRow = -1 } = {}) {
  bg(g, '#c9bca0', '#8a7a5e'); g.save(); g.globalAlpha = 0.5; beach(g, { t: lt }); g.restore();
  g.save(); cam(g, { x, y, z: slow(lt, D0, z0, z1) });
  g.save(); g.translate(540, 700); g.rotate(0.025); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 40; fillRR(g, -450, -320, 900, 640, 8, '#e9dfc8'); g.shadowColor = 'transparent';
  g.save(); rr(g, -450, -320, 900, 640, 8); g.clip(); g.translate(-450, -320); note2(g, 900, 640, { k });
  if (hiRow >= 0) { const ry = [168, 226, 290][hiRow] * (900 / 470); g.lineWidth = 6; g.strokeStyle = FM.red; g.beginPath(); g.ellipse(hiRow === 2 ? 330 : 420, ry, hiRow === 2 ? 250 : 380, 44, 0, 0, 7 * clamp(inv(0.2, 0.8, lt))); g.stroke(); }
  g.restore(); g.restore(); g.restore();
}

// ---------- 浜のスーツケース（真上から）。open 0..1、hi 0..1＝袋の口のシール（ウリカ）を赤く囲む ----------
const CASE = [['bib', '#f4a3bd'], ['dress', '#e98aa8'], ['boots', '#f08aa0'], ['hat', '#f3d28a'], ['shirt', '#a8c8e8'], ['pants', '#8a9ab8'], ['coat', '#c98a7a'],
  ['bag', '#e8b84a'], ['dress', '#b8a2e0'], ['boots', '#7ab8a0'], ['shirt', '#f4a3bd'], ['hat', '#a8c8e8'], ['coat', '#8a9ab8'], ['dress', '#e98aa8']];
function suitcase(g, { t = 0, open = 1, hi = 0, n = 14 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#d9cbb0'], [1, '#b8a482']]);
  const R = rng(23); for (let i = 0; i < 90; i++) ell(g, R() * W, R() * H, 3 + R() * 4, 2, 'rgba(90,70,40,.18)');
  g.save(); g.translate(540, 820);
  // 本体
  g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 40; g.shadowOffsetY = 16; fillRR(g, -440, -380, 880, 760, 30, '#5a6a7e'); g.restore();
  fillRR(g, -410, -350, 820, 700, 20, '#3e4a5a');
  // 中の袋（4×4、14こ）
  for (let i = 0; i < Math.min(n, 14); i++) {
    const c = i % 4, r = Math.floor(i / 4), x = -300 + c * 200, y = -250 + r * 168, [kind, col] = CASE[i];
    fillRR(g, x - 88, y - 70, 176, 140, 14, col); fillRR(g, x - 88, y - 70, 176, 24, 10, 'rgba(255,255,255,.18)');
    g.save(); g.translate(x, y + 10); g.scale(0.5, 0.5); thumb(g, 0, 0, 1, kind, col); g.restore();
    g.save(); g.globalAlpha = 0.55; g.lineWidth = 4; g.strokeStyle = 'rgba(235,245,255,.8)'; rr(g, x - 96, y - 80, 192, 160, 16); g.stroke(); g.restore();
    fillRR(g, x - 32, y - 88, 64, 26, 6, '#f6f0e2'); uricaIcon(g, x - 16, y - 75, 9);
    if (hi > 0) { g.save(); g.globalAlpha = clamp(hi); g.lineWidth = 5; g.strokeStyle = FM.red; g.beginPath(); g.ellipse(x, y - 75, 56, 26, 0, 0, 7 * clamp(hi)); g.stroke(); g.restore(); }
  }
  // ふた（上に開く）
  const k = ease(clamp(open));
  if (k < 1) { g.save(); g.scale(1, 1 - k); fillRR(g, -440, -380, 880, 760, 30, '#6a7a90'); line(g, -400, 0, 400, 0, 8, '#4a586a'); g.restore(); }
  fillRR(g, -90, -420 - 380 * k * 0, 180, 40, 16, '#2a323e'); // 持ち手
  g.restore();
}

// ---------- ユイの 購入した商品（出品者 n_closet）。hi 0..1＝出品者を赤く囲む ----------
const BOUGHT = [
  ['新生児 肌着 10枚 女の子', '1,200', '2026.11.6', 'shirt', '#f4d6e0'], ['ベビー服 50-60cm セット', '1,500', '2026.11.6', 'dress', '#f4a3bd'],
  ['おくるみ 花柄', '800', '2026.11.6', 'futon', '#f3d28a'], ['スタイ 5枚', '500', '2026.11.6', 'bib', '#a8c8e8'], ['くつした 6足', '400', '2026.11.6', 'boots', '#e98aa8'],
];
function bought(p, w, h, { t = 9, hi = 0 } = {}) {
  p.fillStyle = '#fff'; p.fillRect(0, 0, w, h);
  const rh = 150;
  BOUGHT.forEach(([title, price, date, kind, col], i) => {
    const y = 290 + i * rh, a = clamp((t - i * 0.08) / 0.25); if (a <= 0) return;
    p.save(); p.globalAlpha = a;
    thumb(p, 90, y + rh / 2 - 6, 1.05, kind, col);
    text(p, title, 170, y + 34, { size: 30, color: FM.uiText, align: 'left', weight: 800 });
    text(p, `¥${price}`, 170, y + 80, { size: 30, color: FM.uiText, align: 'left', weight: 900 });
    text(p, date, w - 30, y + 80, { size: 24, color: FM.uiSub, align: 'right', weight: 700 });
    text(p, '出品者', 170, y + 120, { size: 24, color: FM.uiSub, align: 'left', weight: 700 });
    text(p, 'n_closet', 260, y + 120, { size: 28, color: hi ? FM.red : FM.uiText, align: 'left', weight: 900 });
    if (hi > 0) { p.save(); p.globalAlpha *= clamp(hi); p.lineWidth = 4; p.strokeStyle = FM.red; p.beginPath(); p.ellipse(318, y + 120, 84, 24, 0, 0, 7 * clamp(hi)); p.stroke(); p.restore(); }
    line(p, 30, y + rh - 2, w - 30, y + rh - 2, 2, '#eee');
    p.restore();
  });
  fillRR(p, 0, 0, w, 270, 0, '#fff'); line(p, 0, 270, w, 270, 2, '#e6e6ea');
  text(p, '‹', 40, 82, { size: 64, color: '#333', weight: 500 }); text(p, '購入した商品', w / 2, 82, { size: 40, color: FM.uiText, weight: 900 });
  uricaIcon(p, w - 70, 82, 30);
  text(p, '2人目のために　5件', w / 2, 200, { size: 30, color: FM.uiSub, weight: 900 });
}

// ---------- 男の子のネームバンド（青いベルト） ----------
const BOY = { name: '■■■■ ベビー', sex: '男', date: '2020.4.12', time: '3:30', weight: '3120', print: false, foot: true, seed: 9 };
function boyBand(g, x, y, s, o = {}) { const pk = FM.pink; FM.pink = '#8ab8e8'; try { band(g, x, y, s, { ...BOY, ...o }); } finally { FM.pink = pk; } }
const boyImg = (p, w, h) => { vgrad(p, 0, 0, w, h, [[0, '#ece7df'], [1, '#d9d2c6']]); boyBand(p, w / 2, h / 2, w / 1000, { rot: -0.05 }); };
const kanaItem = (o = {}) => (p, w, h) => itemPage(p, w, h, { sold: 0, price: '3,800', title: 'ネームバンド 男の子 さくら産院', seller: 'kana_s', img: boyImg, ...o });
// 取り違えられた2本（後編の頭）
const B1 = { weight: '3240', print: false, foot: true, seed: 3 };
const B2 = { weight: '2980', print: true, foot: false };
function twoBands(g, lt, D0, { z0 = 1, z1 = 1.05 } = {}) {
  table(g, { dim: 0.25 }); g.save(); cam(g, { x: 540, y: 760, z: slow(lt, D0, z0, z1) });
  band(g, 540, 520, 0.95, { ...B1, rot: -0.04 }); band(g, 540, 900, 0.95, { ...B2, rot: 0.03 }); g.restore();
}

// リナの顔（浜。右にだけえくぼ）
function rinaS(g, lt, D0, S, ids = [], { z0 = 1.0, z1 = 1.05 } = {}) {
  const tk = ids.length ? talking(lt, S, ids) : 0;
  bg(g, '#9ab4cc', '#bba888'); beach(g, { t: lt });
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, z0, z1) });
  const x = 540, y = 700, r = 66 * 3.4;
  kid(g, P.rina, { x, y, s: 3.4, eyes: 'narrow', mouth: 'smile', talk: tk * 0.6, lightFrom: 'right', look: 0.15 });
  g.save(); g.lineWidth = 7; g.strokeStyle = 'rgba(150,70,70,.6)'; g.beginPath(); g.arc(x - r * 0.5, y + r * 0.48, r * 0.07, 0.3, 2.6); g.stroke(); g.restore();
  g.restore();
}
// 貝がらを持つ手（メイ）
const shell = (g, lt) => { const a = easeOut(inv(0.2, 0.6, lt)); if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(820, lerp(1260, 1060, a)); g.rotate(-0.2); ell(g, 0, 40, 70, 50, '#e9c7a8'); g.beginPath(); g.moveTo(-60, 0); g.quadraticCurveTo(0, -90, 60, 0); g.closePath(); g.fillStyle = '#fbe3d6'; g.fill(); for (let i = -2; i <= 2; i++) line(g, i * 22, -6, i * 8, -60, 3, 'rgba(200,120,110,.6)'); g.restore(); };

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 5, title: 'フリマ',
    back: g2 => { beach(g2, { t: 0, hosp: 0 }); const gy = 1620, s = 1.1; kidBack(g2, 470, gy, s, P.mei, true); kidBack(g2, 610, gy, s, P.rina, false); line(g2, 470 + 64 * s, gy - 160 * s, 610 - 64 * s, gy - 160 * s, 22 * s, '#e9c7a8'); },
    face: g2 => { fillRR(g2, 140, 1290, 800, 84, 42, 'rgba(0,0,0,.62)'); circ(g2, 190, 1332, 16, FM.red); text(g2, '2人の娘と、最後の一日', 220, 1334, { size: 38, color: '#fff', align: 'left', weight: 800 }); },
  });
}

const MO = (g, lt, D0, S, ids = [], o = {}) => faceS(g, lt, D0, S, 'maki', ids, { back: beachBack, bgA: '#9ab4cc', bgB: '#bba888', lightFrom: 'right', ...o });
const YB = (g, lt, D0, S, ids = [], o = {}) => yuiS(g, lt, D0, S, ids, { back: beachBack, bgA: '#9ab4cc', bgB: '#bba888', lightFrom: 'left', ...o });

const SHOTS = [
  // ── 冒頭：1フレーム目から、ママ友の出品「ユイちゃん専用 ¥0」
  { at: 'cold', off: -0.3, finish: { vignette: 0.55 }, draw(g, lt) { phone(g, lt, 2, makiItem({ t: lt }), { z0: 1.0, z1: 1.0 }); } },
  { at: 'k1', finish: { vignette: 0.55 }, draw(g, lt, D0) { phone(g, lt, D0, makiItem({ t: lt, hiDesc: inv(D0 * 0.5, D0 * 0.8, lt) }), { z0: 1.0, z1: 1.1 }); } },
  { at: 'k2', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { MO(g, lt, D0, S, [], { mouth: 'smile', eyes: 'narrow', look: 0.3, z0: 1.0, z1: 1.08 }); label(g, lt, 'ママ友・西田マキ', 0.3); mood(g, { dark: 0.2 * ease(clamp(lt / D0)) }); } },
  { at: 'k3', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'maki', ['k3'], { back: darkBack, bgA: '#1a1620', bgB: '#06060a', mouth: 'line', eyes: 'narrow', brow: 0.3, look: -0.3, lightFrom: 'right', z0: 1.12, z1: 1.22 }); mood(g, { dark: 0.15 }); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. ユイちゃん専用
  { at: 'a1', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, [], { back: nightBack, bgA: '#121626', bgB: '#05060a', eyes: 'normal', brow: -0.4, look: 0.2, phoneLight: true }); nameCard(g, lt, '長谷川ユイ（38）', '6年前、娘を取り違えられた'); } },
  { at: 'a2', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'maki', [], { back: darkBack, bgA: '#1a1620', bgB: '#06060a', mouth: 'line', eyes: 'normal', look: 0.2, lightFrom: 'left' }); nameCard(g, lt, '西田マキ（33）', 'ママ友・maki_n'); } },
  { at: 'a3', finish: { vignette: 0.6 }, draw(g, lt) { lockF(g, { t: lt, date: '12月9日 水曜日', clock: '2:10', dim: 0.4, notifs: [{ t: 0.2, app: 'urica', title: 'maki_n', body: '新しい商品を出品しました', time: '2:10' }] }); } },
  { at: 'a4', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, makiItem({ t: lt }), { x: 540, y: 820, z0: 1.25, z1: 1.35 }); subBand(g, 0.6); } },
  { at: 'a5', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, makiItem({ t: lt, hiDesc: inv(0.1, 0.5, lt) }), { x: 540, y: 980, z0: 1.3, z1: 1.38 }); subBand(g, 0.85); } },

  // ── 2. 海
  { at: 'sea', finish: { vignette: 0.5 }, draw(g, lt) { beach(g, { t: lt }); } },
  { at: 'b1', finish: { vignette: 0.5 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, 1.0, 1.08) }); beach(g, { t: lt }); g.restore(); label(g, lt, '翌朝　さくら産院（2022年 閉院）', 0.2); } },
  { at: 'b2', finish: { vignette: 0.5 }, draw(g, lt, D0, S) { meiS(g, lt, D0, S, ['b2'], { back: beachBack, bgA: '#9ab4cc', bgB: '#bba888', eyes: 'narrow', mouth: 'smile', look: -0.1 }); shell(g, lt); } },
  { at: 'b3', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { YB(g, lt, D0, S, [], { eyes: 'narrow', brow: -0.5, look: 0.2, z0: 1.05, z1: 1.12 }); } },
  { at: 'b4', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { MO(g, lt, D0, S, ['b4'], { eyes: 'normal', brow: -0.3, look: -0.2 }); } },
  { at: 'b5', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { MO(g, lt, D0, S, ['b5'], { eyes: 'narrow', brow: -0.4, look: 0.3, z0: 1.05, z1: 1.1 }); } },
  { at: 'b6', finish: { vignette: 0.6 }, draw(g, lt, D0) { beachKids(g, lt, D0, { walk: 1, sun: 1 }); subBand(g, 0.5); } },

  // ── 3. 2ページ目
  { at: 'c2', finish: { vignette: 0.6 }, draw(g, lt, D0) { noteBig(g, lt, D0, { k: 0, z0: 1.0, z1: 1.06 }); subBand(g, 0.85); } },
  { at: 'c4', finish: { vignette: 0.6 }, draw(g, lt, D0) { noteBig(g, lt, D0, { k: 0, x: 540, y: 640, z0: 1.15, z1: 1.25, hiRow: 0 }); subBand(g, 0.9); } },
  { at: 'c5', finish: { vignette: 0.7 }, draw(g, lt, D0) { noteBig(g, lt, D0, { k: easeOut(inv(0.1, 0.7, lt)), x: 540, y: 860, z0: 1.35, z1: 1.5, hiRow: 2 }); subBand(g, 0.9); } },
  { at: 'c6', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { MO(g, lt, D0, S, [], { eyes: 'closed', brow: -0.5, look: 0, z0: 1.1, z1: 1.22 }); mood(g, { dark: 0.1 + 0.3 * inv(D0 - 0.4, D0 + 0.5, lt) }); } },

  // ── 後編の頭：取り違えられた2本のネームバンド
  { at: 'd0', finish: { vignette: 0.6 }, draw(g, lt, D0) { twoBands(g, lt, D0, { z0: 1.0, z1: 1.08 }); label(g, lt, '取り違えられた、2本のネームバンド'); subBand(g, 0.6); } },

  // ── 4. お下がり
  { at: 'd1', finish: { vignette: 0.55 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, 1.0, 1.05) }); suitcase(g, { t: lt, open: inv(0.2, D0, lt) }); g.restore(); subBand(g, 0.6); } },
  { at: 'd2', finish: { vignette: 0.55 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 760, z: slow(lt, D0, 1.05, 1.2) }); suitcase(g, { t: lt, open: 1, hi: inv(D0 * 0.5, D0 * 0.9, lt) }); g.restore(); label(g, lt, '14点　送ったときの袋のまま', 0.3); subBand(g, 0.8); } },
  { at: 'd3', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { MO(g, lt, D0, S, ['d3'], { eyes: 'normal', brow: -0.2, look: 0.2 }); } },
  { at: 'd4', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { MO(g, lt, D0, S, ['d4'], { eyes: 'narrow', mouth: 'smile', look: -0.2, z0: 1.05, z1: 1.1 }); } },
  { at: 'd5', finish: { vignette: 0.55 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => bought(p, w, h, { t: lt * 2 }), { bgA: '#9ab4cc', bgB: '#5a6a7a' }); } },
  { at: 'd6', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => bought(p, w, h, { t: 9, hi: inv(0.1, 0.7, lt) }), { x: 500, y: 760, z0: 1.25, z1: 1.35, bgA: '#9ab4cc', bgB: '#5a6a7a' }); subBand(g, 0.8); } },
  { at: 'd7', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { MO(g, lt, D0, S, ['d7'], { eyes: 'normal', brow: -0.3, look: 0, z0: 1.1, z1: 1.18 }); } },
  { at: 'd8', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { YB(g, lt, D0, S, [], { eyes: 'wide', brow: -0.6, look: 0, z0: 1.08, z1: 1.2 }); } },

  // ── 5. 2つの家族
  { at: 'e1', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { YB(g, lt, D0, S, ['e1'], { eyes: 'narrow', brow: -0.4, look: -0.2 }); } },
  { at: 'e2', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { YB(g, lt, D0, S, ['e2'], { eyes: 'normal', brow: -0.2, look: -0.2, z0: 1.06, z1: 1.12 }); } },
  { at: 'e3', finish: { vignette: 0.5 }, draw(g, lt, D0, S) { YB(g, lt, D0, S, ['e3'], { eyes: 'narrow', mouth: 'smile', brow: -0.3, look: -0.2, z0: 1.1, z1: 1.14 }); } },
  { at: 'e4', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { MO(g, lt, D0, S, ['e4'], { eyes: 'closed', mouth: 'smile', brow: -0.4, look: 0 }); } },
  { at: 'e5', finish: { vignette: 0.5 }, draw(g, lt, D0, S) { rinaS(g, lt, D0, S, ['e5']); } },
  { at: 'e6', finish: { vignette: 0.5 }, draw(g, lt, D0, S) { meiS(g, lt, D0, S, ['e6'], { back: beachBack, bgA: '#9ab4cc', bgB: '#bba888', eyes: 'narrow', mouth: 'smile', look: 0.15 }); mood(g, { dark: 0.5 * inv(D0 - 0.2, D0 + 0.6, lt) }); } },

  // ── 6. 引き
  { at: 'month', finish: { vignette: 0.6 }, draw(g, lt) { lockF(g, { t: lt, date: '1月9日 土曜日', clock: '21:14', dim: 0.4, notifs: [] }); } },
  { at: 'f1', finish: { vignette: 0.6 }, draw(g, lt) { lockF(g, { t: lt, date: '1月9日 土曜日', clock: '21:14', dim: 0.4, notifs: [{ t: 0.3, app: 'urica', title: 'ウリカ', body: 'kana_s さんが出品しました', time: '21:14' }] }); } },
  { at: 'f2', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, kanaItem({ t: lt }), { z0: 1.0, z1: 1.06 }); } },
  { at: 'f3', finish: { vignette: 0.65 }, draw(g, lt, D0) {
    table(g, { dim: 0.3 }); g.save(); cam(g, { x: lerp(540, 470, ease(clamp(lt / D0))), y: 820, z: slow(lt, D0, 1.2, 1.6) }); boyBand(g, 540, 820, 1.0, { rot: -0.03 });
    const k = inv(D0 * 0.55, D0 * 0.85, lt); if (k > 0) { g.save(); g.lineWidth = 7; g.strokeStyle = FM.red; g.beginPath(); g.ellipse(540 - 10, 824, 230, 40, -0.03, 0, 7 * clamp(k)); g.stroke(); g.restore(); }
    g.restore(); subBand(g, 0.8); } },
  { at: 'f5', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, [], { back: nightBack, bgA: '#121626', bgB: '#05060a', eyes: 'wide', brow: -0.6, look: lerp(0, -0.6, ease(inv(D0 * 0.4, D0, lt))), phoneLight: true, z0: 1.05, z1: 1.18 }); mood(g, { dark: inv(D0 + 0.2, D0 + 0.9, lt) }); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'hit', vol: 0.6 },
  { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'k2', type: 'stab', vol: 0.55 },
  { at: 'k3', type: 'subdrop', vol: 0.5 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a3', type: 'notif', vol: 0.7 },
  { at: 'a4', type: 'stamp', vol: 0.5 },
  { at: 'a5', type: 'heartbeat', dur: 3, vol: 0.4 },
  { at: 'sea', type: 'wind', dur: 4, vol: 0.35 },
  { at: 'b1', type: 'splash', vol: 0.2 },
  { at: 'b6', type: 'wind', dur: 5, vol: 0.3 },
  { at: 'c2', type: 'rustle', vol: 0.35 },
  { at: 'c4', type: 'heartbeat', dur: 3, vol: 0.4 },
  { at: 'c5', type: 'stab', vol: 0.5 },
  { at: 'c6', type: 'riser', vol: 0.45 },
  { at: 'c6:end', off: 0.2, type: 'impact', vol: 0.65 },
  { at: 'd0', type: 'hit', vol: 0.45 },
  { at: 'd1', type: 'unlock', vol: 0.5 },
  { at: 'd1', off: 0.4, type: 'boxopen', vol: 0.5 },
  { at: 'd2', type: 'rustle', vol: 0.3 },
  { at: 'd5', type: 'tap3', vol: 0.35 },
  { at: 'd6', type: 'stab', vol: 0.55 },
  { at: 'd7', type: 'heartbeat', dur: 3, vol: 0.4 },
  { at: 'd8', type: 'riser', vol: 0.4 },
  { at: 'e3', type: 'wind', dur: 4, vol: 0.25 },
  { at: 'e6:end', off: 0.2, type: 'chime', vol: 0.35 },
  { at: 'f1', off: 0.3, type: 'notif', vol: 0.8 },
  { at: 'f2', type: 'tap3', vol: 0.3 },
  { at: 'f3', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'f3:end', off: -0.4, type: 'stab', vol: 0.65 },
  { at: 'f5', type: 'riser', vol: 0.5 },
  { at: 'f5:end', off: 0.3, type: 'subdrop', vol: 0.7 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'uneasy' },
  { at: 'a4', mood: 'mystery' },
  { at: 'a5:end', mood: 'silence' },
  { at: 'b1', mood: 'calm' },
  { at: 'c2', mood: 'suspense' },
  { at: 'c6:end', mood: 'silence' },
  { at: 'd0', mood: 'mystery' },
  { at: 'd6', mood: 'suspense' },
  { at: 'e1', mood: 'calm' },
  { at: 'e6:end', mood: 'silence' },
  { at: 'f1', mood: 'dread' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
