// 位置情報 第4話「共有」— 映像・効果音・BGM
// 手がかり（最終話までに回収）：共有中のメンバー M（ミサキ）／ここから雨戸が見える横断歩道／車の中の1台目の点
import { W, H, clamp, lerp, inv, ease, easeOut, noise1, rr, fillRR, circ, ell, line, poly, vgrad, glow, rgba, cam, text, tag } from '../../engine/core.js';
import { mood, figure, close } from '../../engine/noir.js';
import { living, nightSky } from '../../engine/noirsets.js';
import { callScreen } from '../../engine/sns.js';
import { I, HOME, SCHOOL, appIcon, mapApp, kid, kidFig, home } from '../../engine/ichisets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, map, ayaS, sotaS, talking, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep04.script.js';

// 戸田ミサキ（36）：後ろで結んだ髪、見守りボランティアの黄緑のベスト
const MISAKI = { hair: 'long2', hairC: '#5a3a2a', top: '#c9d84a', top2: '#b4c23e', bottom: '#3a3e4a', shoes: '#ddd', tall: 0.93, female: true };
// ミサキの夜（ベストなし）
const MISAKI_N = { ...MISAKI, top: '#4a4650', top2: '#3e3a44' };
// 1台目（青）
const D1 = { x: HOME.x, y: HOME.y - 6, name: 'ソウタ', col: I.me, ph: 0.5 };
// 下校の道からはずれて大通りを東へ
const CAR = [[760, 640], [760, 700], [1320, 700]];
const alongP = (pts, k) => { const seg = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; } let r = clamp(k) * L; for (let i = 0; i < seg.length; i++) { if (r <= seg[i]) { const f = r / seg[i]; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; } r -= seg[i]; } return pts[pts.length - 1]; };
const livingBack = g => { living(g, { dim: 0.2 }); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(10,8,8,.35)'], [1, 'rgba(10,8,8,.6)']]); };
const dayBack = g => { living(g, {}); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(255,240,220,.06)'], [1, 'rgba(10,8,8,.35)']]); };
const eveBack = g => { living(g, { dim: 0.1 }); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(255,150,80,.16)'], [1, 'rgba(20,10,8,.55)']]); };
const EVE = { back: eveBack, bgA: '#3a2a22', bgB: '#1a1210' };
const morningSky = g => { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#9cc4e4'], [0.55, '#d8e6ee'], [1, '#e8dcc4']]); glow(g, 880, 240, 640, 'rgba(255,248,225,1)', 0.45); };
const MORN = { back: g => { morningSky(g); vgrad(g, -300, 1100, W + 600, 1200, [[0, 'rgba(90,90,96,.0)'], [1, 'rgba(60,60,66,.55)']]); }, bgA: '#9cc4e4', bgB: '#c8c8c0', lightFrom: 'right' };

// 黄色い旗（手の位置 hx,hy から上へ）
function flag(g, hx, hy, s = 1, wave = 0) {
  line(g, hx, hy + 20 * s, hx, hy - 260 * s, 8 * s, '#e8e4dc');
  g.save(); g.translate(hx, hy - 250 * s); g.rotate(wave * 0.06);
  poly(g, [[0, 0], [210 * s, 10 * s], [214 * s, 140 * s], [0, 150 * s]], I.cap);
  g.lineWidth = 3 * s; g.strokeStyle = '#c9a00c'; g.strokeRect(0, 0, 212 * s, 148 * s);
  text(g, '横断中', 106 * s, 76 * s, { size: 46 * s, color: '#2a2200', weight: 900 });
  g.restore();
}
// 朝の横断歩道（woman＝旗の女の人の位置と大きさ、kids＝渡る子）
function crossing(g, lt, D0, { z0 = 1, z1 = 1.06, cx = 540, cy = 1000, kids = 1, fs = 1.15, fx = 760, look = -0.4, wave = 0 } = {}) {
  morningSky(g);
  g.save(); cam(g, { x: cx, y: cy, z: slow(lt, D0, z0, z1) });
  // 奥の家並み（いちばん奥に雨戸の閉まった家）
  for (let i = 0; i < 5; i++) { const x = -60 + i * 260, hh = 260 + (i % 2) * 60; fillRR(g, x, 900 - hh, 220, hh, 6, ['#d9d2c4', '#cfc8ba', '#e2dccf', '#c9c0b0', '#d4cdbf'][i]); poly(g, [[x - 14, 900 - hh], [x + 110, 900 - hh - 70], [x + 234, 900 - hh]], ['#6a5a50', '#5a5048', '#7a6a5a', '#5a4a40', '#6a6058'][i]); for (let k = 0; k < 2; k++) fillRR(g, x + 30 + k * 100, 900 - hh + 60, 60, 60, 4, i === 1 ? '#4a4e58' : '#a9c2d4'); }
  // 歩道と車道
  vgrad(g, -300, 900, W + 600, 120, [[0, '#b9b2a6'], [1, '#a9a296']]);
  vgrad(g, -300, 1020, W + 600, 900, [[0, '#5a5a60'], [1, '#3e3e44']]);
  for (let i = 0; i < 7; i++) { const y = 1060 + i * 120; fillRR(g, 260 - i * 18, y, 560 + i * 36, 64, 4, 'rgba(240,240,236,.92)'); }
  line(g, -300, 1030, W + 300, 1030, 6, '#e8e4dc');
  // 子どもたち
  if (kids) {
    kidFig(g, P.sota, { x: 470, y: 1480, s: 1.05, cap: true, bag: true, look: 0.6 });
    kidFig(g, { ...P.sota, top: '#c95a5a', top2: '#b04a4a', hair: 'tied' }, { x: 300, y: 1440, s: 0.95, cap: true, bag: true, look: 0.3 });
  }
  // 旗の女の人
  const f = figure(g, MISAKI, { x: fx, y: 1560, s: fs, eyes: 'normal', mouth: 'line', look, lightFrom: 'right', arms: [8, 0, 150, 20] });
  flag(g, f.hr[0], f.hr[1], fs * 0.9, Math.sin(lt * 2.5) * wave);
  g.restore();
}
// ミサキの顔のアップ（朝の横断歩道）
const misakiS = (g, lt, D0, S, ids = [], o = {}) => {
  const tk = ids.length ? talking(lt, S, ids) : 0;
  morningSky(g); vgrad(g, -300, 1000, W + 600, 1100, [[0, '#7a7a80'], [1, '#4a4a50']]);
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.06) });
  close(g, MISAKI, { y: 720, s: 3.5, eyes: 'normal', brow: 0.2, mouth: 'line', talk: tk * 0.6, lightFrom: 'right', ...o });
  // 肩に旗の棒
  line(g, 880, 2000, 980, 300, 18, '#e8e4dc'); g.save(); g.translate(980, 300); g.rotate(0.12); poly(g, [[0, 0], [-260, 30], [-250, 200], [0, 180]], I.cap); g.restore();
  g.restore();
};
// ミサキの夜（暗い部屋でスマホの地図を見ている）
const misakiNight = (g, lt, D0, o = {}) => {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#0c0e16'], [1, '#05060a']]);
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.08) });
  close(g, MISAKI_N, { y: 720, s: 3.5, eyes: o.eyes || 'normal', brow: 0.4, mouth: 'line', look: 0, lookY: 0.6, lightFrom: 'left', phoneLight: true });
  g.restore();
  // 手もとのスマホ（赤い点）
  fillRR(g, 330, 1500, 420, 320, 40, '#0b0c10'); fillRR(g, 348, 1518, 384, 300, 30, '#1b2130'); circ(g, 540, 1640, 22, I.dot); glow(g, 540, 1640, 120, 'rgba(255,80,60,1)', 0.4 + 0.2 * Math.sin(lt * 5));
};

// パスワードの変更が済んだ画面（ログイン中の端末 1台）
function pwDone(p, w, h, { t = 0, k = 1 } = {}) {
  vgrad(p, 0, 0, w, h, [[0, '#f4f5f7'], [1, '#eceef2']]);
  fillRR(p, 0, 0, w, 150, 0, '#fff'); text(p, '‹', 40, 92, { size: 64, color: I.app, weight: 500 }); text(p, 'ログイン中の端末', w / 2, 92, { size: 40, color: '#1a1d24', weight: 900 });
  const a = easeOut(clamp(k * 2));
  p.save(); p.globalAlpha = a; fillRR(p, 40, 190, w - 80, 120, 30, rgba(I.app, 0.14)); circ(p, 100, 250, 26, I.app); line(p, 88, 250, 97, 260, 6, '#fff'); line(p, 97, 260, 113, 240, 6, '#fff');
  text(p, 'パスワードを変更しました', 150, 252, { size: 34, color: I.app2, align: 'left', weight: 900 }); p.restore();
  fillRR(p, 40, 350, w - 80, 170, 26, '#fff'); fillRR(p, 76, 390, 60, 92, 12, '#2a2d36'); fillRR(p, 82, 398, 48, 72, 8, '#a8d8cc');
  text(p, 'このスマホ', 170, 406, { size: 40, color: '#14161c', align: 'left', weight: 900 }); text(p, '12月5日 12:36', 170, 462, { size: 30, color: '#5a606c', align: 'left', weight: 700 }); text(p, '自宅', w - 70, 462, { size: 28, color: '#8a909c', align: 'right', weight: 800 });
  // 追い出した端末（線で消す）
  const b = clamp(k * 2 - 0.6);
  p.save(); p.globalAlpha = 0.5 * b; fillRR(p, 40, 550, w - 80, 170, 26, '#fff'); fillRR(p, 76, 590, 60, 92, 12, '#2a2d36'); fillRR(p, 82, 598, 48, 72, 8, '#ffb8b0');
  text(p, '新しいスマホ', 170, 606, { size: 40, color: '#14161c', align: 'left', weight: 900 }); text(p, 'ログアウトしました', 170, 662, { size: 30, color: '#5a606c', align: 'left', weight: 700 }); p.restore();
  if (b > 0) line(p, 60, 635, lerp(60, w - 60, easeOut(b)), 635, 6, I.dot);
  fillRR(p, 40, 1010, w - 80, 100, 28, '#fff'); text(p, 'ログイン中の端末　1台', w / 2, 1060, { size: 32, color: I.app, weight: 900 });
}
// 共有中のメンバー（hi＝光らせる行、kM＝Mの行が出る割合）
function shareList(p, w, h, { t = 9, hi = -1, kM = 1, since = 1 } = {}) {
  vgrad(p, 0, 0, w, h, [[0, '#f4f5f7'], [1, '#eceef2']]);
  fillRR(p, 0, 0, w, 150, 0, '#fff'); text(p, '‹', 40, 92, { size: 64, color: I.app, weight: 500 }); text(p, '共有中のメンバー', w / 2, 92, { size: 40, color: '#1a1d24', weight: 900 });
  text(p, 'ソウタ の位置を見ている人', 50, 220, { size: 30, color: '#6a707c', align: 'left', weight: 800 });
  const rows = [
    { ch: 'ア', name: '宮下アヤ', sub: 'このアカウント', note: '', col: I.app },
    { ch: 'ケ', name: '宮下ケンジ', sub: '共有 2025年4月6日から', note: '', col: '#5a6a88' },
    { ch: 'M', name: 'M', sub: '共有 2026年8月3日から', note: '今 見ています', col: I.dot },
  ];
  rows.forEach((r, i) => {
    const a = i === 2 ? kM : 1; if (a <= 0) return;
    const y = 270 + i * 210; p.save(); p.globalAlpha = a;
    if (i === hi) { p.save(); p.globalAlpha = a * (0.45 + 0.25 * Math.sin(t * 5)); fillRR(p, 24, y - 12, w - 48, 204, 30, I.dot); p.restore(); }
    fillRR(p, 40, y, w - 80, 180, 26, '#fff');
    circ(p, 120, y + 90, 48, r.col); text(p, r.ch, 120, y + 92, { size: 44, color: '#fff', weight: 900 });
    text(p, r.name, 200, y + 66, { size: 44, color: i === 2 ? I.dot : '#14161c', align: 'left', weight: 900 });
    if (i < 2 || since) text(p, r.sub, 200, y + 124, { size: 29, color: i === 2 ? I.dot : '#5a606c', align: 'left', weight: 800 });
    if (r.note) { const b = 0.6 + 0.4 * Math.sin(t * 5); circ(p, w - 250, y + 66, 10, rgba(I.dot, b)); text(p, r.note, w - 70, y + 66, { size: 28, color: I.dot, align: 'right', weight: 900 }); }
    p.restore();
  });
  fillRR(p, 40, 1010, w - 80, 100, 28, '#fff'); text(p, 'メンバーを削除するには 共有した人の許可が必要です', w / 2, 1060, { size: 24, color: '#8a909c', weight: 800 });
}
// 地図（昼）：1台目の上に「Mが見ています」のバナー
const watched = (g, lt, D0, o = {}, po = {}) => map(g, lt, D0, { view: { x: HOME.x, y: HOME.y - 80, z: o.z ?? 2.1 }, dots: [D1], sheet: { title: 'ソウタ（1台目）', sub: '自宅', time: o.time || '12:36', col: I.me, ch: 'ソ', note: '共有中のメンバー M が見ています' }, banner: o.banner ? { title: '共有中のメンバー M が', body: 'ソウタ（1台目）を見ています', time: '今' } : null, bannerT: o.bannerT ?? 0.2, ...o.mo }, po);
// 電話の画面
const call = (g, lt, D0, o) => phone(g, lt, D0, (p, w, h) => callScreen(p, w, h, { t: lt, ...o }), { y: 900 });
const card = (g, a, t1, t2, y = 190) => { if (a <= 0) return; g.save(); g.globalAlpha = a; fillRR(g, 210, y, 660, 130, 20, 'rgba(10,12,18,.88)'); text(g, t1, 540, y + 50, { size: 48, color: '#fff' }); text(g, t2, 540, y + 102, { size: 30, color: '#c9c2b0' }); g.restore(); };
// ハルトの顔のアップ（黄色い帽子なし・昼の部屋）
const haruS = (g, lt, D0, S, ids = [], o = {}) => {
  const tk = ids.length ? talking(lt, S, ids) : 0;
  bg(g, o.bgA || '#3a3230', o.bgB || '#1a1614');
  if (o.back) o.back(g);
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.06) });
  kid(g, P.haruto, { y: 720, s: 3.3, cap: false, eyes: 'normal', mouth: 'line', talk: tk * 0.6, lightFrom: 'left', ...o });
  g.restore();
};
// 下校の地図（k＝どこまで動いたか）
const carMap = (g, lt, D0, k, o = {}) => { const [x, y] = alongP(CAR, k); map(g, lt, D0, { view: { x: lerp(780, 980, k), y: lerp(660, 700, k), z: o.z ?? 1.7 }, dots: [{ ...D1, x, y }], trail: CAR, trailK: k, homeA: 1, sheet: { title: 'ソウタ（1台目）', sub: k > 0.25 ? '移動中　時速40km' : '下校中', time: '15:40', col: I.me, note: k > 0.25 ? '通学路から はずれています' : '' } }, { y: o.y ?? 900, z0: o.z0 ?? 1.0, z1: o.z1 ?? 1.04 }); };

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 4, title: '共有',
    back: g2 => { g2.save(); g2.translate(0, 140); phone(g2, 3, 6, (p, w, h) => shareList(p, w, h, { t: 3.3, hi: 2 }), { y: 900, z0: 1.1, z1: 1.1 }); g2.restore(); },
    face: g2 => { fillRR(g2, 160, 1290, 760, 84, 42, 'rgba(0,0,0,.62)'); circ(g2, 210, 1332, 16, I.dot); text(g2, '共有中のメンバー　M　今 見ています', 240, 1334, { size: 36, color: '#fff', align: 'left', weight: 800 }); },
  });
}

const SHOTS = [
  // ── 冒頭：1フレーム目から昼の地図。息子の点の上に「M が見ています」
  { at: 'cold', off: -0.3, finish: { vignette: 0.5 }, draw(g, lt, D0) { watched(g, lt, D0, { banner: 1, bannerT: 0 }, { y: 900, z0: 1.1, z1: 1.1 }); } },
  { at: 'k1', finish: { vignette: 0.55 }, draw(g, lt, D0) { watched(g, lt, D0, { banner: 1, bannerT: -1, z: lerp(2.1, 2.5, ease(clamp(lt / D0))) }, { y: 900, z0: 1.1, z1: 1.15 }); } },
  { at: 'notif', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => shareList(p, w, h, { t: lt, hi: 2, kM: inv(0, 0.3, lt) }), { y: 700, z0: 1.2, z1: 1.25 }); } },
  { at: 'k2', finish: { vignette: 0.65 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => shareList(p, w, h, { t: lt, hi: 2 }), { x: 560, y: 980, z0: 1.4, z1: 1.55 }); subBand(g); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. パスワードを変えても
  { at: 'a1', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { ayaS(g, lt, D0, S, [], { back: livingBack, eyes: 'normal', brow: -0.4, phoneLight: true }); card(g, inv(0.2, 0.5, lt), '宮下アヤ（37）', '息子の見守りGPSに 2台目'); } },
  { at: 'a2', finish: { vignette: 0.65 }, draw(g, lt, D0) { nightSky(g); g.save(); cam(g, { x: 540, y: 1000, z: slow(lt, D0, 1.0, 1.08) }); home(g, { base: 1230, name: '宮下', lit1: 0.3 }); figure(g, { hair: 'parted', hairC: '#1a1816', top: '#24262c', top2: '#1c1e24', bottom: '#1a1c22', shoes: '#111', tall: 1.05 }, { x: 760, y: 1300, s: 0.95, eyes: 'narrow', mouth: 'line', lightFrom: 'right', arms: [6, 0, 6, 0] }); g.restore(); mood(g, { dark: 0.25 }); tag(g, 'ハルトくんの父親　戸田ミノル', 540, 200, { size: 38, bg: I.dot, color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'a3', finish: { vignette: 0.55 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => pwDone(p, w, h, { t: lt, k: inv(0, D0 * 0.8, lt) })); } },
  { at: 'a4', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => shareList(p, w, h, { t: lt, kM: inv(D0 * 0.3, D0 * 0.6, lt), since: 0 })); } },
  { at: 'a5', finish: { vignette: 0.65 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => shareList(p, w, h, { t: lt, hi: 2 }), { x: 560, y: 980, z0: 1.4, z1: 1.55 }); subBand(g); const a = inv(D0 * 0.5, D0 * 0.5 + 0.3, lt); tag(g, '2台目の登録　8月2日', 540, 130, { size: 36, bg: '#0b0d12', color: '#f4f6f8', alpha: a }); } },
  { at: 'a6', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { ayaS(g, lt, D0, S, [], { back: livingBack, eyes: 'wide', brow: -0.6, look: 0.3, phoneLight: true, z0: 1.05, z1: 1.18 }); } },

  // ── 2. 共有のリンク
  { at: 'eve', draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 1000, z: slow(lt, D0, 1.0, 1.03) }); eveBack(g); g.restore(); } },
  { at: 'b1', draw(g, lt, D0, S) { ayaS(g, lt, D0, S, ['b1'], { ...EVE, eyes: 'normal', brow: -0.3, look: 0.6 }); } },
  { at: 'b2', draw(g, lt, D0, S) { sotaS(g, lt, D0, S, ['b2'], { ...EVE, eyes: 'narrow', mouth: 'line', look: -0.4, brow: 0.5 }); } },
  { at: 'b3', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { haruS(g, lt, D0, S, ['b3'], { ...EVE, eyes: 'narrow', look: 0.3, brow: 0.6, z0: 1.05, z1: 1.15 }); } },
  { at: 'b4', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => { vgrad(p, 0, 0, w, h, [[0, '#fbf8f2'], [1, '#efe9de']]); text(p, 'ハルトくんのメモ', w / 2, 120, { size: 36, color: '#6a606c', weight: 800 }); text(p, 'ママ', w / 2, 360, { size: 80, color: '#2a2a33', weight: 900 }); text(p, '090-' + '●●●●-●●●●', w / 2, 500, { size: 64, color: '#2a2a33', weight: 900 }); line(p, 120, 560, w - 120, 560, 4, '#c9c2b0'); text(p, '（ソウタのノートのはしっこ）', w / 2, 640, { size: 30, color: '#8a8090', weight: 700 }); }, { y: 860 }); tag(g, '1年前に 家を出た母親', 540, 1150, { size: 36, bg: I.dot, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.4 + 0.3, lt) }); } },
  { at: 'b5', draw(g, lt, D0) { call(g, lt, D0, { name: '090-●●●●-●●●●', mode: 'calling', av: 4 }); } },
  { at: 'b6', finish: { vignette: 0.55 }, draw(g, lt, D0) { call(g, lt, D0, { name: 'M', sub: '通話中　0:03', mode: 'talk', av: 4 }); } },
  { at: 'b7', finish: { vignette: 0.6 }, draw(g, lt, D0) { nightSky(g); g.save(); cam(g, { x: 540, y: 1000, z: slow(lt, D0, 1.0, 1.08) }); home(g, { base: 1230, name: '戸田', shut: 1, weeds: 1 }); g.restore(); tag(g, '1年前　母親は ひとりで家を出た', 540, 200, { size: 36, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(0.1, 0.4, lt) }); } },
  { at: 'b9', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => { vgrad(p, 0, 0, w, h, [[0, '#f4f5f7'], [1, '#eceef2']]); fillRR(p, 0, 0, w, 150, 0, '#fff'); text(p, 'メッセージ', w / 2, 92, { size: 40, color: '#1a1d24', weight: 900 }); text(p, '8月3日', w / 2, 220, { size: 28, color: '#8a909c', weight: 700 }); fillRR(p, 40, 260, w - 200, 300, 30, '#fff'); appIcon(p, 100, 320, 30); text(p, 'あしあと', 150, 320, { size: 30, color: '#5a606c', align: 'left', weight: 800 }); text(p, 'ソウタ さんが', 80, 400, { size: 36, color: '#14161c', align: 'left', weight: 900 }); text(p, '位置の共有に招待しています', 80, 450, { size: 36, color: '#14161c', align: 'left', weight: 900 }); fillRR(p, 80, 485, 300, 56, 28, I.app); text(p, '地図をひらく', 230, 513, { size: 28, color: '#fff', weight: 900 }); }, { y: 760, z0: 1.15, z1: 1.22 }); } },
  { at: 'b10', finish: { vignette: 0.7 }, draw(g, lt, D0) { misakiNight(g, lt, D0); tag(g, '毎晩 2:00', 540, 200, { size: 40, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(0.1, 0.4, lt) }); } },
  { at: 'b11', finish: { vignette: 0.7 }, draw(g, lt, D0) { misakiNight(g, lt, D0, { z0: 1.08, z1: 1.2 }); card(g, inv(0.3, 0.6, lt), '戸田ミサキ（36）', 'ハルトの母親　共有中のメンバー M'); mood(g, { dark: inv(D0 - 0.3, D0 + 0.3, lt) * 0.5 }); } },

  // ── 後編の頭：前編の最後（母親だった）の続き
  { at: 'c0', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => shareList(p, w, h, { t: lt, hi: 2 }), { y: 900, z0: 1.0, z1: 1.05 }); } },
  { at: 'c1', draw(g, lt, D0, S) { ayaS(g, lt, D0, S, ['c1'], { ...EVE, eyes: 'normal', brow: -0.4, look: -0.3 }); } },
  { at: 'c2', finish: { vignette: 0.6 }, draw(g, lt, D0) { call(g, lt, D0, { name: '戸田ミサキ', sub: '通話中　2:41', mode: 'talk', av: 4 }); const a = inv(D0 * 0.45, D0 * 0.45 + 0.3, lt); tag(g, '毎朝？', 540, 150, { size: 44, bg: I.dot, color: '#fff', alpha: a }); } },

  // ── 3. 横断歩道
  { at: 'monday', draw(g, lt, D0) { crossing(g, lt, D0, { z0: 1.0, z1: 1.03, kids: 0, fx: 1300 }); } },
  { at: 'c3', draw(g, lt, D0) { crossing(g, lt, D0, { z0: 1.0, z1: 1.05, fx: 1250 }); } },
  { at: 'c4', draw(g, lt, D0) { crossing(g, lt, D0, { z0: 1.0, z1: 1.1, cx: 560, fx: 690, wave: 1, look: -0.5 }); tag(g, '見守りボランティア', 540, 200, { size: 38, bg: '#f6efe2', color: '#2a2a33', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'c6', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { misakiS(g, lt, D0, S, ['c6'], { eyes: 'normal', look: -0.2, brow: 0.3 }); } },
  { at: 'c7', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { ayaS(g, lt, D0, S, [], { ...MORN, eyes: 'wide', brow: -0.6, look: 0.4, z0: 1.05, z1: 1.18 }); card(g, inv(0.4, 0.7, lt), '戸田ミサキ（36）', '毎朝の 横断歩道の人'); } },
  { at: 'c8', finish: { vignette: 0.6 }, draw(g, lt, D0) { morningSky(g); g.save(); cam(g, { x: 540, y: 1000, z: slow(lt, D0, 1.0, 1.1) }); vgrad(g, -600, 1225, W + 1200, 1400, [[0, '#7a7466'], [1, '#5a5448']]); home(g, { base: 1230, name: '戸田', shut: 1, weeds: 1 }); g.restore(); tag(g, '横断歩道から見える　3丁目14番', 540, 200, { size: 36, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(0.1, 0.4, lt) }); } },
  { at: 'c9', draw(g, lt, D0, S) { sotaS(g, lt, D0, S, ['c9'], { ...MORN, eyes: 'normal', mouth: 'smile', look: 0.4, brow: -0.2 }); } },
  { at: 'c10', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { misakiS(g, lt, D0, S, ['c10'], { eyes: 'normal', look: 0, brow: 0.6, z0: 1.05, z1: 1.15 }); } },

  // ── 4. 引き：下校の時間、ソウタの点が車の速さで動く
  { at: 'after', draw(g, lt, D0) { carMap(g, lt, D0, 0); } },
  { at: 'd1', draw(g, lt, D0) { carMap(g, lt, D0, 0.02 * clamp(lt / D0)); } },
  { at: 'd2', finish: { vignette: 0.6 }, draw(g, lt, D0) { carMap(g, lt, D0, lerp(0.02, 0.35, ease(clamp(lt / D0))), { z0: 1.0, z1: 1.08 }); } },
  { at: 'd3', finish: { vignette: 0.65 }, draw(g, lt, D0) { carMap(g, lt, D0, lerp(0.35, 0.6, clamp(lt / D0)), { z0: 1.1, z1: 1.15 }); const a = easeOut(inv(0, 0.25, lt)); g.save(); g.globalAlpha = a; fillRR(g, 220, 150, 640, 170, 30, 'rgba(10,12,18,.9)'); g.lineWidth = 4; g.strokeStyle = rgba(I.dot, 0.9); rr(g, 220, 150, 640, 170, 30); g.stroke(); text(g, '時速 40km', 540, 236, { size: 96, color: I.dot, weight: 900 }); g.restore(); } },
  { at: 'd4', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { ayaS(g, lt, D0, S, [], { back: dayBack, eyes: 'wide', brow: -0.6, look: 0.2, phoneLight: true, z0: 1.05, z1: 1.2 }); mood(g, { dark: inv(D0 - 0.2, D0 + 0.8, lt) }); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'notif', vol: 0.7 },
  { at: 'cold', type: 'hit', vol: 0.5 },
  { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'notif', type: 'notif', vol: 0.85 },
  { at: 'k2', off: 0.3, type: 'stab', vol: 0.55 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a3', type: 'tap3', vol: 0.3 },
  { at: 'a4', off: 0.8, type: 'stab', vol: 0.5 },
  { at: 'a5', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'a6', off: 0.3, type: 'subdrop', vol: 0.55 },
  { at: 'b3', type: 'stab', vol: 0.4 },
  { at: 'b5', type: 'dial', vol: 0.5 },
  { at: 'b6', type: 'pickup', vol: 0.5 },
  { at: 'b9', type: 'notif', vol: 0.5 },
  { at: 'b10', type: 'clock', vol: 0.35 },
  { at: 'b11', type: 'riser', vol: 0.4 },
  { at: 'b11:end', off: 0.1, type: 'hit', vol: 0.6 },
  { at: 'c0', type: 'glitch', vol: 0.3 },
  { at: 'c2:end', off: 0.05, type: 'stab', vol: 0.5 },
  { at: 'c4', type: 'steps', vol: 0.3 },
  { at: 'c6', off: 0.4, type: 'stab', vol: 0.55 },
  { at: 'c7', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'c8', type: 'wind', dur: 3, vol: 0.35 },
  { at: 'c10', type: 'riser', vol: 0.35 },
  { at: 'd1', type: 'tap3', vol: 0.3 },
  { at: 'd2', type: 'alert', vol: 0.5 },
  { at: 'd3', type: 'engine', vol: 0.45 },
  { at: 'd3', type: 'hit', vol: 0.6 },
  { at: 'd4', type: 'riser', vol: 0.5 },
  { at: 'd4:end', off: 0.3, type: 'hit', vol: 0.7 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'uneasy' },
  { at: 'a4', mood: 'suspense' },
  { at: 'eve', mood: 'silence' },
  { at: 'b1', mood: 'calm' },
  { at: 'b6', mood: 'uneasy' },
  { at: 'b10', mood: 'suspense' },
  { at: 'c0', mood: 'uneasy' },
  { at: 'monday', mood: 'calm' },
  { at: 'c6', mood: 'suspense' },
  { at: 'after', mood: 'silence' },
  { at: 'd1', mood: 'uneasy' },
  { at: 'd2', mood: 'thriller' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([['a3', '12月5日（土）昼', 2.2], ['b1', '12月5日（土）夕方', 2.2], ['c3', '12月7日（月）朝', 2.4], ['d1', '12月7日（月）午後', 2.2]]) });
