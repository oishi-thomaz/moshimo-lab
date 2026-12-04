// 位置情報 最終話「位置情報」— 映像・効果音・BGM
// 回収：車の中の点（子どもたちが入れたタグ）／共有はおたがい（Mの居場所）／玄関の前の10分（ママに見つけてもらうため）
// 次の作品も見たくなる終わり：登録している機器 3台、3台目の名前は アヤ
import { W, H, clamp, lerp, inv, ease, easeOut, noise1, rr, fillRR, circ, ell, line, poly, vgrad, glow, rgba, cam, text, tag } from '../../engine/core.js';
import { mood, figure, close } from '../../engine/noir.js';
import { living, nightSky } from '../../engine/noirsets.js';
import { callScreen } from '../../engine/sns.js';
import { I, HOME, appIcon, mapApp, kid, kidFig, home, historyList, lockI } from '../../engine/ichisets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, map, ayaS, sotaS, talking, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep05.script.js';

// 戸田ミサキ（36）：私服（ベストなし）
const MISAKI = { hair: 'long2', hairC: '#5a3a2a', top: '#4a4650', top2: '#3e3a44', bottom: '#3a3e4a', shoes: '#ddd', tall: 0.93, female: true };
const MINORU = { hair: 'parted', hairC: '#1a1816', top: '#24262c', top2: '#1c1e24', bottom: '#1a1c22', shoes: '#111', tall: 1.05 };
// となり町のミサキの部屋（地図の座標）
const APT = { x: 1060, y: 1600 };
// 車の道：大通りを東へ → 川を渡って南へ → となり町の通りを西へ、部屋の前
const CAR = [[980, 700], [1240, 700], [1240, 1600], [APT.x + 40, 1600]];
// ミサキが部屋を出て、西へ逃げる道
const RUN = [[APT.x, APT.y], [720, 1600]];
const alongP = (pts, k) => { const seg = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; } let r = clamp(k) * L; for (let i = 0; i < seg.length; i++) { if (r <= seg[i]) { const f = r / seg[i]; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; } r -= seg[i]; } return pts[pts.length - 1]; };
// 地図に足す道（川を渡る橋・となり町の通り・ミサキの部屋）
const extra = (p, { night }) => {
  const rd = night ? '#3a4256' : '#ffffff';
  // となり町の街区
  for (const [x0, y0, x1, y1] of [[500, 1440, 1210, 1570], [500, 1630, 1210, 1800], [1270, 1440, 1600, 1570], [1270, 1630, 1600, 1800]]) fillRR(p, x0, y0, x1 - x0, y1 - y0, 10, night ? '#262d3e' : '#fbfaf7');
  line(p, 1240, 700, 1240, 1900, 36, rd); line(p, 300, 1600, 1700, 1600, 36, rd);
  // 橋
  fillRR(p, 1212, 1200, 56, 200, 4, night ? '#4a5266' : '#d8d6d0'); line(p, 1240, 1200, 1240, 1400, 30, rd);
  // ミサキの部屋（アパート）
  fillRR(p, APT.x - 70, APT.y + 50, 140, 90, 8, night ? '#3a3a50' : '#e6dcc8'); p.lineWidth = 3; p.strokeStyle = night ? '#5a6078' : '#b8a888'; rr(p, APT.x - 70, APT.y + 50, 140, 90, 8); p.stroke();
  text(p, 'となり町', 1400, 1500, { size: 30, color: night ? 'rgba(210,220,240,.55)' : 'rgba(90,96,110,.75)', weight: 800 });
};
const BLUE = (x, y, o = {}) => ({ x, y, name: o.name ?? '車の中', col: I.me, ch: 'ソ', ph: 0.5, ...o });
const RED = (x, y, o = {}) => ({ x, y, name: o.name ?? 'M', col: I.dot, ch: 'M', ph: 0.1, ...o });
// 車の点の地図（k＝どこまで動いたか、mk＝ミサキが逃げた割合、mA＝ミサキの点）
const carMap = (g, lt, D0, k, o = {}) => {
  const [x, y] = alongP(CAR, k), dots = [BLUE(x, y)];
  if (o.mA) { const [mx, my] = alongP(RUN, o.mk || 0); dots.push(RED(mx, my, { a: o.mA })); }
  const v = o.view || { x: lerp(1080, 1180, k), y: lerp(760, 1500, ease(k)), z: o.z ?? 1.5 };
  map(g, lt, D0, { view: v, dots, trail: CAR, trailK: k, extra, sheet: 'sheet' in o ? o.sheet : { title: 'ソウタ（1台目）', sub: o.stop ? `停車中　${o.time || '16:52'}` : '移動中　時速40km', time: o.time || '16:21', col: I.me, note: o.note ?? '通学路から はずれています' }, banner: o.banner || null, bannerT: o.bannerT ?? 0.2 }, { y: o.y ?? 900, z0: o.z0 ?? 1.0, z1: o.z1 ?? 1.04 });
};
const speed = (g, a) => { if (a <= 0) return; g.save(); g.globalAlpha = a; fillRR(g, 220, 150, 640, 170, 30, 'rgba(10,12,18,.9)'); g.lineWidth = 4; g.strokeStyle = rgba(I.dot, 0.9); rr(g, 220, 150, 640, 170, 30); g.stroke(); text(g, '時速 40km', 540, 236, { size: 96, color: I.dot, weight: 900 }); g.restore(); };
const dayBack = g => { living(g, {}); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(255,240,220,.06)'], [1, 'rgba(10,8,8,.35)']]); };
const eveBack = g => { living(g, { dim: 0.1 }); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(255,150,80,.16)'], [1, 'rgba(20,10,8,.55)']]); };
const EVE = { back: eveBack, bgA: '#3a2a22', bgB: '#1a1210' };
const dawnSky = g => { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#3a4a6e'], [0.5, '#9a8aa0'], [0.8, '#e8b890'], [1, '#f0c89a']]); glow(g, 760, 1080, 700, 'rgba(255,210,160,1)', 0.35); };
const DAWN = { back: g => { dawnSky(g); vgrad(g, -300, 1100, W + 600, 1200, [[0, 'rgba(60,56,70,0)'], [1, 'rgba(40,36,48,.6)']]); }, bgA: '#3a4a6e', bgB: '#e8b890', lightFrom: 'right' };
// 夕方の玄関（ドアが開いて、外の光の中にソウタ。後ろにハルト）
function entrance(g, lt, D0, { k = 1, haru = 1 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#2a2420'], [1, '#14110f']]);
  g.save(); cam(g, { x: 540, y: 1000, z: slow(lt, D0, 1.0, 1.06) });
  vgrad(g, -300, 1350, W + 600, 700, [[0, '#4a4038'], [1, '#2a2420']]);
  fillRR(g, 250, 330, 580, 1030, 6, '#1a1612');
  const dw = 580 * ease(clamp(k));
  g.save(); rr(g, 250, 330, dw, 1030, 0); g.clip();
  vgrad(g, 250, 330, 580, 1030, [[0, '#f2c89a'], [1, '#c98a5a']]); glow(g, 540, 700, 600, 'rgba(255,210,150,1)', 0.5);
  if (haru) kidFig(g, P.haruto, { x: 650, y: 1340, s: 1.0, cap: true, look: -0.3, down: 0.3 });
  kidFig(g, P.sota, { x: 470, y: 1370, s: 1.12, cap: true, bag: true, look: 0.1, mouth: 'smile' });
  g.restore();
  fillRR(g, 250 + dw, 330, 580 - dw, 1030, 0, '#5a4636'); if (dw < 560) circ(g, 250 + dw + 40, 860, 14, '#c9b07a');
  g.restore();
}
// ハルトの顔のアップ（cap＝黄色い帽子）
const haruS = (g, lt, D0, S, ids = [], o = {}) => {
  const tk = ids.length ? talking(lt, S, ids) : 0;
  bg(g, o.bgA || '#3a3230', o.bgB || '#1a1614');
  if (o.back) o.back(g);
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.06) });
  kid(g, P.haruto, { y: 720, s: 3.3, cap: !!o.cap, eyes: 'normal', mouth: 'line', talk: tk * 0.6, lightFrom: 'left', ...o });
  g.restore();
};
// ミサキの顔のアップ（room＝電話の部屋、dawn＝夜明けの玄関）
const misakiS = (g, lt, D0, S, ids = [], o = {}) => {
  const tk = ids.length ? talking(lt, S, ids) : 0;
  if (o.dawn) { DAWN.back(g); } else { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#2a2a34'], [1, '#121218']]); fillRR(g, 760, 160, 240, 360, 6, 'rgba(255,230,190,.18)'); }
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.06) });
  close(g, MISAKI, { y: 720, s: 3.5, eyes: 'normal', brow: 0.3, mouth: 'line', talk: tk * 0.6, lightFrom: o.dawn ? 'right' : 'left', ...o });
  if (o.ph) { fillRR(g, 760, 520, 120, 230, 22, '#0b0c10'); fillRR(g, 770, 530, 100, 210, 16, '#1b2130'); }
  g.restore();
};
// 車の後ろの座席の下に、ソウタのタグ（光っている）
function carTag(g, lt, D0) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#121418'], [1, '#07080a']]);
  g.save(); cam(g, { x: 600, y: 1180, z: slow(lt, D0, 1.15, 1.3) });
  // 窓の外を流れる光
  for (let i = 0; i < 6; i++) { const x = ((lt * 900 + i * 260) % 1500) - 200; fillRR(g, x, 260, 120, 18, 9, 'rgba(255,220,170,.35)'); }
  fillRR(g, 60, 180, 960, 420, 40, 'rgba(40,48,60,.5)');
  // 座席
  fillRR(g, 40, 560, 1000, 520, 60, '#4a4e5a'); fillRR(g, 80, 600, 440, 440, 40, '#5a5f6c'); fillRR(g, 560, 600, 440, 440, 40, '#5a5f6c');
  fillRR(g, 0, 1080, 1080, 420, 0, '#2a2c34'); glow(g, 640, 1180, 420, 'rgba(160,200,255,1)', 0.18);
  // 座席の下のすき間にタグ
  const tx = 640, ty = 1180;
  fillRR(g, tx - 70, ty - 70, 140, 140, 36, '#f3f2ee'); g.lineWidth = 5; g.strokeStyle = '#c9c7c0'; rr(g, tx - 70, ty - 70, 140, 140, 36); g.stroke(); appIcon(g, tx, ty - 8, 32, '#c9c7c0');
  const b = 0.5 + 0.5 * Math.sin(lt * 6); circ(g, tx + 40, ty + 40, 11, `rgba(80,255,150,${0.5 + 0.5 * b})`); glow(g, tx + 40, ty + 40, 90, 'rgba(80,255,150,1)', 0.5 * b);
  g.restore();
}
// 登録している機器（3台）。hi＝光らせる行、k3＝3台目が出る割合
function device3(p, w, h, { t = 9, hi = -1, k3 = 1 } = {}) {
  vgrad(p, 0, 0, w, h, [[0, '#f4f5f7'], [1, '#eceef2']]);
  fillRR(p, 0, 0, w, 150, 0, '#fff'); text(p, '‹', 40, 92, { size: 64, color: I.app, weight: 500 }); text(p, '設定', w / 2, 92, { size: 40, color: '#1a1d24', weight: 900 });
  text(p, '登録している機器', 50, 210, { size: 34, color: '#6a707c', align: 'left', weight: 800 });
  p.save(); p.globalAlpha = clamp(k3 * 2); text(p, '3台', w - 50, 210, { size: 56, color: I.dot, align: 'right', weight: 900 }); p.restore();
  const rows = [
    { name: 'ソウタ', sub: 'ランドセルのタグ　・　自宅', date: '登録 2025年4月6日', col: I.app },
    { name: 'ソウタ', sub: 'タグ　・　みどり町3丁目', date: '登録 2026年8月2日', col: I.app },
    { name: 'アヤ', sub: 'タグ　・　自宅', date: '登録 2026年12月12日', col: I.dot },
  ];
  rows.forEach((r, i) => {
    const a = i === 2 ? clamp(k3) : 1; if (a <= 0) return;
    const y = 250 + i * 240; p.save(); p.globalAlpha = a;
    if (i === hi) { p.save(); p.globalAlpha = a * (0.45 + 0.25 * Math.sin(t * 5)); fillRR(p, 24, y - 12, w - 48, 234, 32, I.dot); p.restore(); }
    fillRR(p, 40, y, w - 80, 210, 28, '#fff');
    fillRR(p, 70, y + 45, 120, 120, 30, '#f2f2f0'); fillRR(p, 92, y + 67, 76, 76, 20, '#fafafa'); p.lineWidth = 4; p.strokeStyle = '#c9c9c4'; rr(p, 92, y + 67, 76, 76, 20); p.stroke(); circ(p, 130, y + 105, 9, r.col);
    text(p, r.name, 224, y + 62, { size: 46, color: i === 2 ? I.dot : '#14161c', align: 'left', weight: 900 });
    text(p, r.sub, 224, y + 118, { size: 28, color: '#5a606c', align: 'left', weight: 700 });
    text(p, r.date, 224, y + 166, { size: 26, color: i === 2 ? I.dot : '#8a909c', align: 'left', weight: 800 });
    p.restore();
  });
}
const call = (g, lt, D0, o) => phone(g, lt, D0, (p, w, h) => callScreen(p, w, h, { t: lt, ...o }), { y: 900 });
const card = (g, a, t1, t2, y = 190) => { if (a <= 0) return; g.save(); g.globalAlpha = a; fillRR(g, 210, y, 660, 130, 20, 'rgba(10,12,18,.88)'); text(g, t1, 540, y + 50, { size: 48, color: '#fff' }); text(g, t2, 540, y + 102, { size: 30, color: '#c9c2b0' }); g.restore(); };
// 夜明けの家の前（ハルトが玄関の前に立つ。mk＝ミサキが近づく割合）
function dawnHome(g, lt, D0, { mk = 0, sota = 0, z0 = 1.0, z1 = 1.06, bow = 0 } = {}) {
  dawnSky(g);
  g.save(); cam(g, { x: 540, y: 1220, z: slow(lt, D0, z0, z1) });
  vgrad(g, -600, 1225, W + 1200, 1400, [[0, '#6a6070'], [1, '#3a3442']]);
  home(g, { base: 1230, name: '宮下', lit1: 0.5 });
  if (sota) kidFig(g, P.sota, { x: 380, y: 1520, s: 0.95, cap: false, look: 0.4 });
  kidFig(g, P.haruto, { x: 560, y: 1540, s: 1.0, cap: true, look: mk > 0 ? 0.6 : 0, down: 0.2 });
  if (mk > 0) figure(g, MISAKI, { x: lerp(1250, 790, ease(clamp(mk))), y: 1580, s: 0.95, eyes: 'normal', mouth: 'line', look: -0.5, lightFrom: 'right', walk: mk < 1 ? lt * 1.6 : null, arms: [6, 0, 6, 0] });
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 900, 900, 700, 'rgba(255,190,140,1)', 0.12); g.restore();
}

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 5, title: '位置情報',
    back: g2 => { g2.save(); g2.translate(0, 140); carMap(g2, 3, 6, 0.35, { z0: 1.1, z1: 1.1, sheet: null }); g2.restore(); },
    face: g2 => { fillRR(g2, 210, 1290, 660, 84, 42, 'rgba(0,0,0,.62)'); circ(g2, 260, 1332, 16, I.me); text(g2, '息子の点　時速40km', 290, 1334, { size: 38, color: '#fff', align: 'left', weight: 800 }); },
  });
}

const SHOTS = [
  // ── 冒頭：1フレーム目から地図。息子の点が車の速さで走る
  { at: 'cold', off: -0.3, finish: { vignette: 0.5 }, draw(g, lt, D0) { carMap(g, lt, D0, 0.02, { z0: 1.1, z1: 1.1 }); speed(g, 1); } },
  { at: 'k1', finish: { vignette: 0.55 }, draw(g, lt, D0) { carMap(g, lt, D0, lerp(0.02, 0.12, clamp(lt / D0)), { z0: 1.1, z1: 1.16 }); speed(g, 1 - inv(D0 - 0.6, D0, lt) * 0.3); } },
  { at: 'door', finish: { vignette: 0.55 }, draw(g, lt, D0) { entrance(g, lt, D0, { k: inv(0, 0.6, lt), haru: 0 }); } },
  { at: 'k2', finish: { vignette: 0.55 }, draw(g, lt, D0) { entrance(g, lt, D0, { k: 1, haru: 0 }); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. 車の中の点
  { at: 'a1', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { ayaS(g, lt, D0, S, [], { back: eveBack, eyes: 'wide', brow: -0.4, phoneLight: true }); card(g, inv(0.2, 0.5, lt), '宮下アヤ（37）', '息子の見守りGPSに 2台目'); } },
  { at: 'a2', finish: { vignette: 0.55 }, draw(g, lt, D0) { entrance(g, lt, D0, { k: 1, haru: 1 }); const a = inv(0.1, 0.4, lt); tag(g, '息子の点は 車の中', 540, 170, { size: 38, bg: I.me, color: '#fff', alpha: a }); tag(g, 'ソウタは 玄関に', 540, 250, { size: 38, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(D0 * 0.45, D0 * 0.45 + 0.3, lt) }); } },
  { at: 'a3', draw(g, lt, D0, S) { ayaS(g, lt, D0, S, ['a3'], { ...EVE, eyes: 'wide', brow: -0.5, look: 0.5 }); } },
  { at: 'a4', draw(g, lt, D0, S) { sotaS(g, lt, D0, S, ['a4'], { ...EVE, eyes: 'narrow', mouth: 'line', look: -0.4, brow: 0.5 }); } },
  { at: 'a5', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { haruS(g, lt, D0, S, ['a5'], { ...EVE, cap: true, eyes: 'narrow', look: 0.3, brow: 0.6, z0: 1.05, z1: 1.15 }); } },
  { at: 'a6', finish: { vignette: 0.65 }, draw(g, lt, D0) { carTag(g, lt, D0); tag(g, 'ソウタのタグ（1台目）', 540, 200, { size: 40, bg: I.me, color: '#fff', alpha: inv(0.3, 0.6, lt) }); } },

  // ── 2. 車が向かう先
  { at: 'b1', finish: { vignette: 0.55 }, draw(g, lt, D0) { carMap(g, lt, D0, lerp(0.2, 0.5, ease(clamp(lt / D0)))); } },
  { at: 'dial', draw(g, lt, D0) { call(g, lt, D0, { name: '戸田ミサキ', mode: 'calling', av: 4 }); } },
  { at: 'b2', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { misakiS(g, lt, D0, S, ['b2'], { ph: 1, eyes: 'wide', look: 0.4, brow: 0.6 }); card(g, inv(0.2, 0.5, lt), '戸田ミサキ（36）', 'ハルトの母親　共有中のメンバー M'); } },
  { at: 'b2b', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { misakiS(g, lt, D0, S, ['b2b'], { ph: 1, eyes: 'normal', look: 0.2, brow: 0.7, z0: 1.05, z1: 1.12 }); } },
  { at: 'b3', finish: { vignette: 0.6 }, draw(g, lt, D0) { map(g, lt, D0, { view: { x: APT.x, y: APT.y - 60, z: 2.0 }, dots: [RED(APT.x, APT.y)], homeA: 0, extra, sheet: { title: 'M', sub: 'となり町　・　部屋', time: '16:24', col: I.dot, ch: 'M', note: '共有中：おたがいの位置が見えます' } }, { y: 900 }); } },
  { at: 'b4', finish: { vignette: 0.65 }, draw(g, lt, D0) { nightSky(g); g.save(); cam(g, { x: 540, y: 1000, z: slow(lt, D0, 1.0, 1.08) }); home(g, { base: 1230, name: '戸田', shut: 1, weeds: 1 }); figure(g, MINORU, { x: 760, y: 1300, s: 0.95, eyes: 'narrow', mouth: 'line', lightFrom: 'right', arms: [6, 0, 6, 0] }); g.restore(); mood(g, { dark: 0.25 }); tag(g, 'パスワードを変える 12月5日まで', 540, 200, { size: 36, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(0.1, 0.4, lt) }); } },
  { at: 'b5', finish: { vignette: 0.65 }, draw(g, lt, D0) { carMap(g, lt, D0, lerp(0.55, 0.78, clamp(lt / D0)), { mA: 1, view: { x: 1150, y: 1450, z: 1.6 }, z0: 1.0, z1: 1.1 }); tag(g, 'ハルトの母親の部屋', 540, 170, { size: 40, bg: I.dot, color: '#fff', alpha: inv(D0 * 0.5, D0 * 0.5 + 0.3, lt) }); mood(g, { dark: inv(D0 - 0.3, D0 + 0.3, lt) * 0.4 }); } },

  // ── 後編の頭：前編の最後（母親の部屋）の続き。この話の事件そのもの
  { at: 'c0', finish: { vignette: 0.6 }, draw(g, lt, D0) { carMap(g, lt, D0, lerp(0.78, 0.82, clamp(lt / D0)), { mA: 1, view: { x: 1150, y: 1450, z: 1.6 } }); tag(g, '息子のタグを乗せた車', 540, 170, { size: 38, bg: I.me, color: '#fff', alpha: inv(0, 0.3, lt) }); } },
  { at: 'c1', draw(g, lt, D0, S) { ayaS(g, lt, D0, S, ['c1'], { ...EVE, eyes: 'normal', brow: -0.6, look: -0.3 }); } },
  { at: 'c2', finish: { vignette: 0.55 }, draw(g, lt, D0) { carMap(g, lt, D0, lerp(0.82, 0.86, clamp(lt / D0)), { mA: 1, view: { x: 1150, y: 1480, z: 1.5 } }); } },
  { at: 'c3', finish: { vignette: 0.6 }, draw(g, lt, D0) { const k = clamp(lt / D0); carMap(g, lt, D0, lerp(0.86, 0.95, k), { mA: 1, mk: lerp(0, 0.45, ease(k)), view: { x: 1050, y: 1520, z: 1.6 }, z0: 1.0, z1: 1.08 }); } },
  { at: 'c4', finish: { vignette: 0.6 }, draw(g, lt, D0) { const k = clamp(lt / D0); carMap(g, lt, D0, lerp(0.95, 1, ease(clamp(k * 3))), { mA: 1, mk: lerp(0.45, 0.8, k), stop: k > 0.3, time: '16:52', note: '', view: { x: 1000, y: 1540, z: 1.6 } }); tag(g, '空っぽの部屋の前', 540, 170, { size: 40, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(D0 * 0.5, D0 * 0.5 + 0.3, lt) }); } },
  { at: 'c5', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { ayaS(g, lt, D0, S, [], { ...EVE, eyes: 'normal', brow: -0.3, look: 0.2, phoneLight: true }); tag(g, '停車中の位置を 警察へ', 540, 200, { size: 38, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(0.2, 0.5, lt) }); } },

  // ── 3. 夜明けの玄関
  { at: 'dawn', draw(g, lt, D0) { dawnHome(g, lt, D0, {}); } },
  { at: 'd1', finish: { vignette: 0.5 }, draw(g, lt, D0) { dawnHome(g, lt, D0, { mk: inv(D0 * 0.3, D0, lt) * 0.6 }); tag(g, '毎晩 2:00　玄関の前で10分', 540, 340, { size: 36, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'd2', draw(g, lt, D0, S) { haruS(g, lt, D0, S, ['d2'], { ...DAWN, cap: true, eyes: 'normal', look: 0.5, brow: 0.4 }); } },
  { at: 'd3', finish: { vignette: 0.5 }, draw(g, lt, D0, S) { misakiS(g, lt, D0, S, ['d3'], { dawn: 1, eyes: 'normal', look: -0.4, lookY: 0.4, brow: 0.5 }); } },
  { at: 'd4', draw(g, lt, D0, S) { sotaS(g, lt, D0, S, ['d4'], { ...DAWN, eyes: 'normal', mouth: 'line', look: 0.5, brow: 0.2 }); } },
  { at: 'd5', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { haruS(g, lt, D0, S, ['d5'], { ...DAWN, cap: true, eyes: 'narrow', look: 0.2, brow: 0.6, z0: 1.05, z1: 1.14 }); } },
  { at: 'd6', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => historyList(p, w, h, { t: lt, rows: 6, hi: 0, count: 1 }), { z0: 1.0, z1: 1.05 }); } },
  { at: 'd7', finish: { vignette: 0.5 }, draw(g, lt, D0) { dawnHome(g, lt, D0, { mk: 1, sota: 1, z0: 1.04, z1: 1.1, bow: 1 }); } },

  // ── 4. 終わり：数日後、3台目
  { at: 'later', draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 1000, z: slow(lt, D0, 1.0, 1.03) }); dayBack(g); g.restore(); } },
  { at: 'e1', finish: { vignette: 0.55 }, draw(g, lt) { lockI(g, { t: lt, date: '12月12日 土曜日', clock: '23:47', notifs: [] }); } },
  { at: 'notif', finish: { vignette: 0.6 }, draw(g, lt) { lockI(g, { t: lt, date: '12月12日 土曜日', clock: '23:47', notifs: [{ t: 0.05, title: '新しい機器が登録されました', body: '登録している機器　3台', time: '今' }] }); } },
  { at: 'e2', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => device3(p, w, h, { t: lt, k3: inv(0.2, 0.8, lt) })); } },
  { at: 'e3', finish: { vignette: 0.65 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => device3(p, w, h, { t: lt, hi: 2 }), { x: 560, y: 1080, z0: 1.3, z1: 1.45 }); subBand(g); } },
  { at: 'e4', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { ayaS(g, lt, D0, S, [], { bgA: '#0e1018', bgB: '#05060a', eyes: 'wide', brow: -0.6, look: 0.2, phoneLight: true, z0: 1.05, z1: 1.2 }); mood(g, { dark: inv(D0 - 0.2, D0 + 0.8, lt) }); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'engine', vol: 0.45 },
  { at: 'cold', type: 'hit', vol: 0.5 },
  { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'door', type: 'steps', vol: 0.4 },
  { at: 'k2:end', off: 0.1, type: 'stab', vol: 0.55 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a2', off: 0.4, type: 'stab', vol: 0.45 },
  { at: 'a4:end', off: 0.05, type: 'stab', vol: 0.5 },
  { at: 'a6', type: 'engine', vol: 0.35 },
  { at: 'a6:end', off: 0.05, type: 'hit', vol: 0.6 },
  { at: 'b1', type: 'tap3', vol: 0.3 },
  { at: 'dial', type: 'dial', vol: 0.5 },
  { at: 'b2', type: 'pickup', vol: 0.5 },
  { at: 'b3', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'b4', off: 0.3, type: 'subdrop', vol: 0.55 },
  { at: 'b5', type: 'riser', vol: 0.4 },
  { at: 'b5:end', off: 0.1, type: 'hit', vol: 0.6 },
  { at: 'c0', type: 'glitch', vol: 0.3 },
  { at: 'c3', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'c4', off: 0.6, type: 'stab', vol: 0.55 },
  { at: 'dawn', type: 'wind', dur: 3, vol: 0.3 },
  { at: 'd1', off: 1.5, type: 'steps', vol: 0.3 },
  { at: 'd6', type: 'riser', vol: 0.3 },
  { at: 'notif', type: 'notif', vol: 0.85 },
  { at: 'e2', off: 0.5, type: 'stab', vol: 0.55 },
  { at: 'e3', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'e4', type: 'riser', vol: 0.5 },
  { at: 'e4:end', off: 0.3, type: 'hit', vol: 0.7 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'thriller' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'uneasy' },
  { at: 'a6', mood: 'suspense' },
  { at: 'dial', mood: 'thriller' },
  { at: 'c0', mood: 'thriller' },
  { at: 'c5', mood: 'uneasy' },
  { at: 'dawn', mood: 'calm' },
  { at: 'later', mood: 'silence' },
  { at: 'notif', mood: 'suspense' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([['door', '12月7日（月）午後4時', 2.4], ['dawn', '12月8日（火）夜明け', 2.4]]) });
