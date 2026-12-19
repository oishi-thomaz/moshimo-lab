// 母子手帳 最終話「母子手帳」— 映像・効果音・BGM
// 回収：ページの裏（第3話の手紙）・毛布と病院の跡の駐車場（第4話）・耳の下のほくろ（第1・3話）・10まで数える（第1話）・朝6時の記録（第1〜3話）
import { W, H, clamp, lerp, inv, ease, easeOut, fillRR, rr, circ, ell, line, poly, vgrad, glow, rgba, rng, cam, text, tag, SERIF, FONT } from '../../engine/core.js';
import { mood, figure, close } from '../../engine/noir.js';
import { BS, KIDS, kidFace, oldPhoto, recordFeed, lockB, morningRoom, tatamiNow, snow } from '../../engine/boshisets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, naoS, yoshieS, faceS, talking, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep05.script.js';

const night = { bgA: '#101826', bgB: '#04060a' };
const snowN = { bgA: '#0c1424', bgB: '#04060a' };
// 33年前の母（29）：髪が黒い
const YY = { ...P.yoshie, hairC: '#2a1c14', top: '#6a5a6a', top2: '#5a4a5a' };
const BLK = '#c86a6a', BLK2 = '#d87a78';
const bundle = (g, x, y, rx, ry, rot = -0.15) => {
  g.save(); g.translate(x, y); g.rotate(rot);
  ell(g, 0, 0, rx, ry, BLK);
  poly(g, [[-rx * 0.9, -ry * 0.3], [-rx * 0.1, -ry * 1.05], [rx * 0.35, -ry * 0.7], [-rx * 0.2, ry * 0.1]], BLK2);
  for (const [a, b] of [[-0.5, 0.2], [0.1, 0.5], [0.45, 0.1]]) { g.beginPath(); g.moveTo(rx * a, -ry * 0.6); g.quadraticCurveTo(rx * (a + 0.15), 0, rx * b, ry * 0.75); g.lineWidth = Math.max(3, rx * 0.03); g.strokeStyle = 'rgba(120,40,44,.55)'; g.stroke(); }
  g.restore();
};

// 夜の雪の道（街灯がひとつ）
const snowStreet = (g, t = 0, o = {}) => {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#0c1424'], [0.55, '#141c2c'], [1, '#06080e']]);
  for (let i = 0; i < 5; i++) { const x = -80 + i * 250, h = 260 + (i % 2) * 120; fillRR(g, x, 980 - h, 220, h, 4, '#0a0e18'); if (i % 2 === 0) fillRR(g, x + 70, 980 - h + 70, 60, 50, 3, 'rgba(255,210,140,.35)'); }
  vgrad(g, -300, 960, W + 600, 1260, [[0, '#9aa6ba'], [0.3, '#5a6478'], [1, '#1a1e28']]);
  const lx = o.lampX ?? 820;
  line(g, lx, 1000, lx, 330, 14, '#2a2e36'); line(g, lx, 330, lx - 80, 310, 10, '#2a2e36'); circ(g, lx - 86, 318, 16, '#fff6dc');
  glow(g, lx - 86, 330, 420, 'rgba(255,240,200,1)', 0.3);
  g.save(); g.globalAlpha = 0.25; poly(g, [[lx - 100, 330], [lx - 360, 1040], [lx + 200, 1040], [lx - 72, 330]], 'rgba(255,240,210,.5)'); g.restore();
  snow(g, t, { n: 110, a: 0.85, seed: o.seed || 11 });
};
// 夜の病院の跡の駐車場（雪。白い線と P の看板）
const lotBack = (g, t = 0) => {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#0a1220'], [0.5, '#121a28'], [1, '#05070c']]);
  vgrad(g, -300, 900, W + 600, 1300, [[0, '#a8b2c4'], [0.4, '#6a7488'], [1, '#1a1e28']]);
  for (let i = 0; i < 6; i++) { const x0 = 100 + i * 180; line(g, x0, 980, x0 - 140 + i * 30, 1400, 8, 'rgba(255,255,255,.55)'); }
  for (let x = -40; x < W + 40; x += 60) line(g, x, 900, x, 760, 4, '#3a4250');
  line(g, -40, 770, W + 40, 770, 5, '#3a4250'); line(g, -40, 860, W + 40, 860, 5, '#3a4250');
  line(g, 250, 900, 250, 520, 12, '#2a2e36'); fillRR(g, 150, 360, 200, 200, 16, '#2a5ac8'); text(g, 'P', 250, 462, { size: 150, color: '#fff', weight: 900 });
  fillRR(g, 130, 580, 240, 60, 6, '#e8e8e0'); text(g, '月極駐車場', 250, 611, { size: 34, color: '#2a2a30', weight: 800 });
  line(g, 840, 900, 840, 300, 14, '#2a2e36'); circ(g, 840, 290, 20, '#fff6dc'); glow(g, 840, 300, 460, 'rgba(255,240,200,1)', 0.32);
  snow(g, t, { n: 120, a: 0.85, seed: 5 });
};
// 駐車場の街灯の下の母（毛布を抱く）。k＝光の輪 0..1
const lotMom = (g, lt, D0, { z0 = 1.0, z1 = 1.08, x = 540, y = 820, ring = 0, nao = 0 } = {}) => {
  bg(g, '#0a1220', '#05070c'); g.save(); cam(g, { x, y, z: slow(lt, D0, z0, z1) }); lotBack(g, lt);
  glow(g, 760, 900, 380, 'rgba(255,236,190,1)', 0.25);
  const f = figure(g, { ...P.yoshie }, { x: 760, y: 1120, s: 0.95, look: -0.4, lookY: 1, lightFrom: 'right', arms: [12, -120, 12, -120] });
  // 胸に抱いた赤い毛布
  bundle(g, 760, f.headY + 190, 95, 62);
  if (nao > 0) figure(g, { ...P.nao }, { x: lerp(-100, 300, ease(nao)), y: 1180, s: 1.0, walk: lt * 1.6, look: 0.6, lightFrom: 'right', arms: [10, 15, 10, 15] });
  if (ring > 0) { g.save(); g.globalAlpha = clamp(ring); g.lineWidth = 9; g.strokeStyle = BS.red; g.beginPath(); g.ellipse(760, f.headY + 200, 190, 130, 0, 0, Math.PI * 2 * clamp(ring * 1.2)); g.stroke(); g.restore(); }
  g.restore(); snow(g, lt + 4, { n: 60, a: 0.9, seed: 17 });
};

// 破られたページ（表：1993年の字）
const TORN = ['12月18日　40.2度', '夜中、ナオの体が、かたくなった。', '目が、上を向いた。', '呼んでも、返事をしない。', '電話がない。雪。', '毛布でくるんで、走った。', '駅の向こうの、つつじ台病院まで、', '2キロ。'];
// 裏：今の母の字（青いボールペン・少しふるえる）
const BACK = ['ナオへ', 'こはるちゃんが、', 'この夜みたいに、なったら。', 'ひとりで、走らないで。', 'すぐ、呼んで。', 'そばにいて、', '時計を見て。', '　　　　　　　　　　母'];
const paperShape = (g, w, h, flip) => {
  g.beginPath();
  if (!flip) { g.moveTo(26, 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(26, h); for (let yy = h; yy >= 0; yy -= 22) g.lineTo(((yy / 22) % 2 ? 0 : 22) + Math.sin(yy) * 5, yy); }
  else { g.moveTo(0, 0); g.lineTo(w - 26, 0); for (let yy = 0; yy <= h; yy += 22) g.lineTo(w - (((yy / 22) % 2 ? 0 : 22) + Math.sin(yy) * 5), yy); g.lineTo(0, h); }
  g.closePath();
};
const tornPage = (g, { x = 120, y = 240, w = 840, h = 860, show = 99, hi = null, hiK = 0, t = 0, back = false, ink = 1, through = 0 } = {}) => {
  g.save(); g.translate(x, y);
  g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; paperShape(g, w, h, back); g.fillStyle = '#f2ead6'; g.fill(); g.shadowColor = 'transparent';
  g.save(); paperShape(g, w, h, back); g.clip(); g.globalCompositeOperation = 'multiply'; vgrad(g, 0, 0, w, h, [[0, 'rgba(235,215,170,.7)'], [1, 'rgba(195,160,110,.7)']]); g.restore();
  line(g, w / 2, 0, w / 2, h, 3, 'rgba(120,95,60,.35)'); line(g, 10, h / 2, w - 10, h / 2, 3, 'rgba(120,95,60,.35)');
  line(g, w / 2 + 3, 0, w / 2 + 3, h, 2, 'rgba(255,255,255,.4)'); line(g, 10, h / 2 + 3, w - 10, h / 2 + 3, 2, 'rgba(255,255,255,.4)');
  for (let ly = 120; ly < h - 20; ly += 92) line(g, 40, ly + 30, w - 40, ly + 30, 2, 'rgba(100,130,170,.35)');
  if (hi && hiK > 0) { g.save(); g.globalAlpha = clamp(hiK) * (0.5 + 0.25 * Math.sin(t * 6)); fillRR(g, 30, 60 + hi[0] * 92 + (hi[0] ? 10 : 0), w - 60, (hi[1] - hi[0] + 1) * 92, 10, 'rgba(255,75,85,.28)'); g.restore(); }
  if (!back) TORN.forEach((s, i) => { const a = clamp(show - i); if (a > 0) text(g, s, 64, 106 + i * 92 + (i ? 10 : 0), { size: i ? 44 : 46, color: i ? '#22223a' : '#5a3a2a', align: 'left', weight: i ? 500 : 800, font: SERIF, alpha: a }); });
  else {
    // 表の字が裏から透ける（左右が逆）
    if (through > 0) { g.save(); g.translate(w, 0); g.scale(-1, 1); TORN.forEach((s, i) => text(g, s, 64, 106 + i * 92 + (i ? 10 : 0), { size: i ? 44 : 46, color: '#5a5060', align: 'left', weight: 500, font: SERIF, alpha: 0.16 * through })); g.restore(); }
    BACK.forEach((s, i) => {
      const a = clamp(show - i) * ink; if (a <= 0) return;
      g.save(); g.translate(70 + Math.sin(i * 2.3) * 6, 106 + i * 92 + (i ? 10 : 0)); g.rotate(Math.sin(i * 1.7) * 0.018);
      text(g, s, 0, 0, { size: i ? 46 : 54, color: '#1e3a8a', align: 'left', weight: i ? 500 : 800, font: SERIF, alpha: a }); g.restore();
    });
  }
  g.restore();
};
const tornShot = (g, lt, D0, o = {}, c = {}) => { bg(g, '#1e1a16', '#080605'); snow(g, lt, { n: 30, a: 0.35, seed: 31 }); g.save(); cam(g, { x: c.x ?? 540, y: c.y ?? 670, z: slow(lt, D0, c.z0 ?? 1.0, c.z1 ?? 1.05), sy: -300 }); tornPage(g, { t: lt, ...o }); g.restore(); };

const ringAt = (g, x, y, rx, ry, k, w = 8) => { if (k <= 0) return; g.save(); g.globalAlpha = clamp(k); g.lineWidth = w; g.strokeStyle = BS.red; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2 * clamp(k * 1.2)); g.stroke(); g.restore(); };
const card = (g, lt, a1, a2, t0 = 0.2) => { const a = inv(t0, t0 + 0.3, lt); g.save(); g.globalAlpha = a; fillRR(g, 230, 180, 620, 130, 20, 'rgba(10,12,18,.88)'); text(g, a1, 540, 230, { size: 48, color: '#fff' }); text(g, a2, 540, 282, { size: 30, color: '#cfe8d8' }); g.restore(); };

// サイレンの赤と青の光（画面全体）
const siren = (g, lt, k = 1) => { if (k <= 0) return; const ph = Math.sin(lt * 9); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, ph > 0 ? 200 : 880, 300, 900, ph > 0 ? 'rgba(255,40,60,1)' : 'rgba(40,90,255,1)', 0.28 * k); g.restore(); };

// ビデオ通話の画面
const morningRoomSmall = (p, w, h) => { fillRR(p, w * 0.6, 60, w * 0.3, h * 0.4, 6, '#1a2234'); fillRR(p, -20, h * 0.78, w + 40, h * 0.3, 20, '#232a3e'); };
const callBar = (p, w, h, clock = '') => { fillRR(p, 0, 0, w, 90, 0, 'rgba(0,0,0,.45)'); text(p, 'リョウ　ビデオ通話中' + (clock ? '　' + clock : ''), w / 2, 50, { size: 30, color: '#fff', weight: 800 }); fillRR(p, w - 220, 120, 180, 250, 16, '#2a2a30'); };
const videoRyo = (S, lt, ids, o = {}) => (p, w, h) => {
  vgrad(p, 0, 0, w, h, [[0, '#1a2030'], [1, '#080a10']]); morningRoomSmall(p, w, h);
  close(p, P.ryo, { x: w / 2, y: h * 0.42, s: 2.6, eyes: 'wide', brow: -0.6, mouth: 'open', look: 0.1, talk: talking(lt, S, ids) * 0.6, lightFrom: 'left' });
  if (o.siren) { const ph = Math.sin(lt * 9); p.save(); p.globalCompositeOperation = 'lighter'; glow(p, ph > 0 ? w * 0.2 : w * 0.8, h * 0.3, w, ph > 0 ? 'rgba(255,40,60,1)' : 'rgba(40,90,255,1)', 0.3 * o.siren); p.restore(); }
  callBar(p, w, h, o.clock);
};
const videoKoharu = (lt, { up = 0, wake = 0, siren: sk = 0, S = null, ids = [] } = {}) => (p, w, h) => {
  vgrad(p, 0, 0, w, h, [[0, '#141c2a'], [1, '#06080c']]); morningRoomSmall(p, w, h);
  p.save(); p.translate(Math.sin(lt * 11) * 3 * (1 - wake), Math.cos(lt * 9) * 3 * (1 - wake));
  kidFace(p, KIDS.koharu, { x: w / 2, y: h * 0.42, s: 2.4, eyes: wake > 0.5 ? 'normal' : 'wide', lookY: -1.8 * up * (1 - wake), look: 0, mouth: wake > 0.5 ? 'open' : 'line', talk: S ? talking(lt, S, ids) * 0.6 : 0, lightFrom: 'left', cheek: true });
  for (const sd of [-1, 1]) ell(p, w / 2 + sd * 66 * 2.4 * 0.55, h * 0.42 + 66 * 2.4 * 0.42, 66 * 2.4 * 0.22, 66 * 2.4 * 0.14, 'rgba(255,60,60,.4)');
  p.restore();
  if (sk > 0) { const ph = Math.sin(lt * 9); p.save(); p.globalCompositeOperation = 'lighter'; glow(p, ph > 0 ? w * 0.2 : w * 0.8, h * 0.3, w, ph > 0 ? 'rgba(255,40,60,1)' : 'rgba(40,90,255,1)', 0.3 * sk); p.restore(); }
  callBar(p, w, h);
};
const nphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { ...night, ...o });

// 33年前の母（29）の顔（雪の夜。毛布の子を抱く）
const youngSnow = (g, lt, D0, o = {}) => {
  bg(g, '#0c1424', '#04060a'); snowStreet(g, lt, { lampX: 900 });
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.08), ...(o.shake ? { sx: Math.sin(lt * 9) * 8, sy: Math.abs(Math.sin(lt * 4.5)) * -14 } : {}) });
  close(g, YY, { y: 600, s: 3.0, eyes: o.eyes || 'wide', brow: -0.7, mouth: o.mouth || 'open', look: -0.3, lookY: o.lookY || 0, lightFrom: 'right' });
  const bx = 600, by = 960;
  ell(g, bx, by, 300, 150, BLK, -0.15); ell(g, bx - 20, by - 10, 260, 120, BLK2, -0.15);
  for (let i = 0; i < 5; i++) line(g, bx - 220 + i * 100, by - 90, bx - 180 + i * 100, by + 90, 6, 'rgba(255,255,255,.25)');
  kidFace(g, KIDS.nao3, { x: bx - 170, y: by - 50, s: 1.2, eyes: o.kidEyes || 'closed', mouth: o.kidMouth || 'line', talk: o.kidTalk || 0, lightFrom: 'right' });
  ell(g, bx - 170, by + 40, 130, 60, BLK2);
  g.restore();
  snow(g, lt + 2, { n: 70, a: 0.9, seed: 3 });
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(240,180,110,.33)'; g.fillRect(0, 0, W, H); g.restore();
};
// 今の母（62）：駐車場の雪の中
const yoshieLot = (g, lt, D0, S, ids = [], o = {}) => {
  yoshieS(g, lt, D0, S, ids, { back: g2 => lotBack(g2, lt), bgA: '#0c1424', bgB: '#04060a', eyes: 'wide', brow: -0.4, mouth: 'line', look: 0.4, lookY: 0.3, lightFrom: 'right', z0: 1.0, z1: 1.08, ...o });
  // 胸の毛布
  if (o.blanket !== false) bundle(g, 600, 1360, 330, 150, -0.1);
  snow(g, lt + 5, { n: 70, a: 0.9, seed: 13 });
};
// 毛布のアップ。open＝開く 0..1、name＝刺しゅう 0..1、ring＝赤い丸
const blanketShot = (g, lt, D0, { open = 0, name = 0, ring = 0, z0 = 1.0, z1 = 1.08, x = 540, y = 760 } = {}) => {
  bg(g, '#0c1424', '#04060a'); lotBack(g, lt); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, W, H);
  g.save(); cam(g, { x, y, z: slow(lt, D0, z0, z1) });
  // 腕（母の茶色いセーター）
  for (const sd of [-1, 1]) { line(g, 540 + sd * 520, 1300, 540 + sd * 300, 980, 150, P.yoshie.top2); circ(g, 540 + sd * 290, 960, 62, '#e8c4a4'); }
  // 毛布（赤い、小さな、毛玉のある）
  g.save(); g.translate(540, 760);
  ell(g, 0, 0, 400, 300, BLK);
  const R = rng(8); for (let i = 0; i < 80; i++) circ(g, (R() - 0.5) * 700, (R() - 0.5) * 480, 4 + R() * 4, 'rgba(255,200,200,.18)');
  for (const [a, b] of [[-0.8, -0.5], [-0.3, 0.1], [0.4, 0.75]]) { g.beginPath(); g.moveTo(400 * a, -290); g.quadraticCurveTo(400 * (a + 0.2), 0, 400 * b, 290); g.lineWidth = 12; g.strokeStyle = 'rgba(120,40,44,.4)'; g.stroke(); }
  // ふちのかがり縫い
  g.save(); g.setLineDash([18, 14]); g.lineWidth = 6; g.strokeStyle = 'rgba(255,230,220,.5)'; g.beginPath(); g.ellipse(0, 0, 370, 272, 0, 0, Math.PI * 2); g.stroke(); g.restore();
  // 中：開くと空っぽ（くぼみの影）
  const k = ease(clamp(open));
  ell(g, 0, -20, 300, 200 - 120 * k, BLK2);
  if (k > 0) { g.save(); g.globalAlpha = k; ell(g, 0, -10, 240, 160, '#6a2a2e'); ell(g, 0, 10, 200, 120, '#4a1a1e'); g.restore(); }
  else { ell(g, 0, -20, 250, 150, BLK); }
  // すみの刺しゅう
  if (name > 0) {
    g.save(); g.globalAlpha = clamp(name); g.translate(250, 170); g.rotate(-0.25); fillRR(g, -80, -46, 160, 92, 14, '#f4ead8');
    text(g, 'なお', 0, 2, { size: 64, color: '#2a5ab8', weight: 900, font: SERIF }); g.restore();
    if (ring > 0) { g.save(); g.globalAlpha = clamp(ring); g.lineWidth = 10; g.strokeStyle = BS.red; g.beginPath(); g.ellipse(250, 170, 150, 100, -0.25, 0, Math.PI * 2 * clamp(ring * 1.2)); g.stroke(); g.restore(); }
  }
  g.restore();
  g.restore(); snow(g, lt + 9, { n: 50, a: 0.85, seed: 23 });
};
// 3歳の私の耳の下のほくろに触れる母の指（ナオのアップに重ねる）
const touchMole = (g, k, z) => {
  if (k <= 0) return; const r = 66 * 3.6, mx = 540 + (540 - r * 0.62 - 540) * z, my = 960 + (720 + r * 0.7 - 820) * z;
  const e = ease(clamp(k)), hx = lerp(-150, mx, e), hy = lerp(1500, my, e);
  g.save(); g.translate(hx, hy); g.rotate(-0.8);
  // 指先が (0,0)。手の甲と袖は左下へ
  fillRR(g, -46, -12, 60, 24, 12, '#dcb494'); fillRR(g, -150, -40, 120, 80, 34, '#dcb494'); fillRR(g, -560, -52, 430, 104, 40, P.yoshie.top2);
  g.restore();
};
// 朝6時の記録
const LASTREC = [{ date: '12月19日（土）', time: '6:00', temp: '36.8', text: '今朝は、ごきげん。お母さんへ', author: 'ママ', img: (p, w, h) => oldPhoto(p, w, h, { scene: 'tatami', P: KIDS.koharu, mole: false, border: false, stamp: null, old: 0.15 }) }];
const PREV = [{ date: '12月18日（金）', time: '0:31', temp: '40.2', text: '雪。電話がない。ナオを抱いて、走る。', author: 'ばあば' }];
const feed = (lt, o = {}) => (p, w, h) => recordFeed(p, w, h, { t: lt + 9, entries: [...LASTREC, ...PREV], showAuthor: true, ...o });

// 春の写真（こはると母。右下にオレンジの日付）
const springPhoto = (p, w, h) => {
  p.save(); fillRR(p, 0, 0, w, h, 4, '#f6f2ea'); const m = Math.round(Math.min(w, h) * 0.045);
  p.beginPath(); p.rect(m, m, w - m * 2, h - m * 2); p.clip(); p.translate(m, m); const iw = w - m * 2, ih = h - m * 2;
  vgrad(p, 0, 0, iw, ih * 0.62, [[0, '#d8c8a4'], [1, '#c8b48c']]); vgrad(p, 0, ih * 0.62, iw, ih * 0.38, [[0, '#b8b070'], [1, '#9a9050']]);
  // 窓の桜
  fillRR(p, iw * 0.62, ih * 0.05, iw * 0.34, ih * 0.4, 4, '#c8e0f0'); for (let i = 0; i < 14; i++) circ(p, iw * (0.65 + (i % 5) * 0.065), ih * (0.1 + Math.floor(i / 5) * 0.1), iw * 0.025, 'rgba(255,190,210,.9)');
  const s = ih / (66 * 5.2);
  close(p, P.yoshie, { x: iw * 0.33, y: ih * 0.42, s: s * 0.95, eyes: 'narrow', brow: 0.3, mouth: 'smile', lightFrom: 'left' });
  kidFace(p, KIDS.koharu, { x: iw * 0.66, y: ih * 0.55, s: s * 0.8, eyes: 'normal', mouth: 'smile', lightFrom: 'left', cheek: true });
  p.globalCompositeOperation = 'multiply'; p.fillStyle = 'rgba(240,190,130,.22)'; p.fillRect(0, 0, iw, ih); p.globalCompositeOperation = 'source-over';
  const fs = Math.max(9, iw * 0.06); p.shadowColor = 'rgba(255,120,30,.9)'; p.shadowBlur = fs * 0.4;
  text(p, "'27 04 05", iw * 0.95, ih * 0.93, { size: fs, color: '#ff9a3a', align: 'right', weight: 800, font: '"DejaVu Sans Mono", monospace' });
  p.restore();
};
// 春の母の部屋（明るい）。photo＝テレビの上の写真 0..1
const springRoom = (g, lt, D0, { photo = 1, z0 = 1.0, z1 = 1.06, x = 540, y = 960 } = {}) => {
  bg(g, '#d8c8a8', '#a08c68'); g.save(); cam(g, { x, y, z: slow(lt, D0, z0, z1) }); tatamiNow(g, { dark: 0, desk: true });
  glow(g, 880, 400, 800, 'rgba(255,230,200,1)', 0.25);
  if (photo > 0) { g.save(); g.globalAlpha = clamp(photo); g.translate(220, 500); g.rotate(-0.04); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 20; fillRR(g, -130, -100, 260, 200, 8, '#6a4a30'); g.shadowColor = 'transparent'; g.translate(-112, -82); springPhoto(g, 224, 164); g.restore(); }
  g.restore();
};

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 5, title: '母子手帳',
    back: g2 => { bg(g2, '#1e1a16', '#080605'); snow(g2, 3, { n: 60, a: 0.6 }); tornPage(g2, { x: 120, y: 220, w: 840, h: 860, back: true, through: 0.6 }); },
    face: g2 => {
      fillRR(g2, 140, 1260, 800, 84, 42, 'rgba(0,0,0,.7)'); circ(g2, 190, 1302, 16, BS.app); text(g2, '33年前の、12月18日の夜', 220, 1304, { size: 38, color: '#fff', align: 'left', weight: 800 });
      g2.save(); g2.shadowColor = 'rgba(0,0,0,.6)'; g2.shadowBlur = 30; fillRR(g2, 150, 1380, 780, 220, 28, '#f2ead6'); g2.restore();
      text(g2, 'ナオへ', 200, 1440, { size: 42, color: '#1e3a8a', align: 'left', weight: 800, font: SERIF });
      text(g2, 'ひとりで、走らないで。', 200, 1505, { size: 44, color: '#1e3a8a', align: 'left', weight: 600, font: SERIF });
      text(g2, '母', 870, 1560, { size: 40, color: '#1e3a8a', align: 'right', weight: 600, font: SERIF });
    },
  });
}

const N1 = ['いち', 'に', 'さん', 'し', 'ご'];
const SHOTS = [
  // ── 冒頭：1フレーム目から、雪の中でスマホの光に照らされたナオの顔
  { at: 'cold', off: -0.3, finish: { vignette: 0.6 }, draw(g, lt, D0, S) { naoS(g, 0, 1, S, [], { back: g2 => snowStreet(g2, 0, { lampX: 200 }), ...snowN, eyes: 'wide', brow: -0.9, mouth: 'open', look: 0.2, lookY: 0.6, phoneLight: true, z0: 1.12, z1: 1.12 }); snow(g, 3, { n: 50, a: 0.9 }); } },
  { at: 'k1', finish: { vignette: 0.7 }, draw(g, lt, D0) { nphone(g, lt, D0, videoKoharu(lt, { up: 1 }), { z0: 1.05, z1: 1.15, y: 760 }); tag(g, '雪の夜　3歳の娘', 540, 200, { size: 40, bg: BS.red, color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'k2', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { nphone(g, lt, D0, videoRyo(S, lt, ['k2'])); } },
  { at: 'turn', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: g2 => snowStreet(g2, lt, { lampX: 200 }), ...snowN, eyes: 'wide', brow: -0.7, look: 0, lookY: 1, phoneLight: true, z0: 1.12, z1: 1.16 }); snow(g, lt + 3, { n: 50, a: 0.9 }); } },
  { at: 'k3', finish: { vignette: 0.6 }, draw(g, lt, D0) { tornShot(g, lt, D0, { show: 8 }, { z0: 1.0, z1: 1.05 }); tag(g, '母が破った、33年前のページ', 540, 170, { size: 40, bg: BS.red, color: '#fff', alpha: inv(0.2, 0.5, lt) }); subBand(g, 0.5); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. ページの裏
  { at: 'a1', draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: g2 => snowStreet(g2, lt, { lampX: 200 }), ...snowN, eyes: 'normal', brow: -0.5, mouth: 'line', look: 0.3, lookY: 0.5, phoneLight: true }); snow(g, lt + 3, { n: 50, a: 0.9 }); card(g, lt, '早川ナオ（36）', '3歳の娘の母親'); } },
  { at: 'a2', finish: { vignette: 0.7 }, draw(g, lt, D0) { youngSnow(g, lt, D0, { shake: true, z0: 1.0, z1: 1.1 }); tag(g, '1993年12月18日　夜', 540, 200, { size: 42, bg: BS.red, color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'a3', finish: { vignette: 0.65 }, draw(g, lt, D0) { tornShot(g, lt, D0, { back: true, through: 1, ink: 0.35 * inv(D0 * 0.3, D0 * 0.7, lt), show: 8 }, { z0: 1.0, z1: 1.06 }); tag(g, 'ページの裏', 540, 170, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); subBand(g, 0.5); } },
  { at: 'a4', finish: { vignette: 0.65 }, draw(g, lt, D0) { tornShot(g, lt, D0, { back: true, through: 0.6, ink: 1, show: 1, hi: [0, 0], hiK: inv(D0 * 0.3, D0 * 0.5, lt) }, { x: 420, y: 420, z0: 1.3, z1: 1.4 }); tag(g, '青いボールペン　今の母の字', 540, 200, { size: 40, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) }); subBand(g, 0.5); } },
  { at: 'a5', finish: { vignette: 0.6 }, draw(g, lt, D0) { tornShot(g, lt, D0, { back: true, through: 0.5, show: 1 + lt * 1.6, hi: [1, 2], hiK: inv(D0 * 0.3, D0 * 0.5, lt) }, { x: 540, y: 560, z0: 1.15, z1: 1.2 }); subBand(g, 0.55); } },
  { at: 'a6', finish: { vignette: 0.6 }, draw(g, lt, D0) { tornShot(g, lt, D0, { back: true, through: 0.5, show: 3 + lt * 1.6, hi: [3, 4], hiK: inv(D0 * 0.2, D0 * 0.4, lt) }, { x: 540, y: 740, z0: 1.15, z1: 1.2 }); subBand(g, 0.55); } },
  { at: 'a7', finish: { vignette: 0.6 }, draw(g, lt, D0) { tornShot(g, lt, D0, { back: true, through: 0.5, show: 5 + lt * 2, hi: [5, 6], hiK: inv(D0 * 0.2, D0 * 0.4, lt) }, { x: 540, y: 880, z0: 1.15, z1: 1.2 }); subBand(g, 0.55); } },
  { at: 'a8', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, ['a8'], { back: g2 => snowStreet(g2, lt, { lampX: 200 }), ...snowN, eyes: 'wide', brow: -0.9, mouth: 'open', look: 0.2, phoneLight: true, z0: 1.12, z1: 1.22 }); snow(g, lt + 3, { n: 50, a: 0.9 }); } },
  { at: 'a9', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { nphone(g, lt, D0, videoRyo(S, lt, ['a9'], { clock: '0:52' })); tag(g, '0:52　119番', 540, 1110, { size: 38, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.3, D0 * 0.5, lt) }); } },
  { at: 'a10', finish: { vignette: 0.65 }, draw(g, lt, D0) { nphone(g, lt, D0, videoKoharu(lt, { up: 1 - ease(inv(D0 * 0.3, D0, lt)), siren: inv(0, D0 * 0.6, lt) }), { y: 760 }); siren(g, lt, inv(D0 * 0.2, D0 * 0.8, lt) * 0.6); } },
  { at: 'a11', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { nphone(g, lt, D0, videoKoharu(lt, { wake: 1, siren: 1, S, ids: ['a11'] }), { y: 760, z0: 1.15, z1: 1.25 }); siren(g, lt, 0.5); } },
  { at: 'a12', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: g2 => snowStreet(g2, lt, { lampX: 200 }), ...snowN, eyes: 'narrow', brow: 0.4, mouth: 'frown', look: 0, lookY: 0.7, phoneLight: true, z0: 1.1, z1: 1.22 }); snow(g, lt + 3, { n: 50, a: 0.9 }); mood(g, { dark: 0.25 * ease(inv(D0 * 0.6, D0 + 0.6, lt)) }); } },

  // ── 中編の頭：こはるは助かった。でも、母がいない
  { at: 'b0', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: g2 => snowStreet(g2, lt, { lampX: 760 }), ...snowN, eyes: 'wide', brow: -0.6, mouth: 'line', look: -0.6, z0: 1.0, z1: 1.08 }); snow(g, lt + 3, { n: 50, a: 0.9 }); tag(g, '母は、まだ見つからない', 540, 200, { size: 40, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) }); } },

  // ── 2. 病院の跡の駐車場
  { at: 'b1', finish: { vignette: 0.6 }, draw(g, lt, D0) {
    bg(g, '#0c1424', '#04060a'); g.save(); cam(g, { x: 540, y: 900, z: slow(lt, D0, 1.0, 1.08) }); snowStreet(g, lt, { lampX: 760 });
    figure(g, { ...P.nao }, { x: lerp(200, 640, clamp(lt / D0)), y: 1120, s: 0.95, walk: lt * 2.2, look: 0.6, lightFrom: 'right', arms: [30, 40, 30, 40] });
    g.restore(); snow(g, lt + 7, { n: 60, a: 0.9, seed: 21 });
    tag(g, '駅の向こう　2キロ', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) });
  } },
  { at: 'b2', finish: { vignette: 0.6 }, draw(g, lt, D0) { bg(g, '#0a1220', '#05070c'); g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, 1.0, 1.08) }); lotBack(g, lt); g.restore(); tag(g, '10年前まで、つつじ台病院', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'b3', finish: { vignette: 0.6 }, draw(g, lt, D0) { lotMom(g, lt, D0, { ring: 0, z0: 1.0, z1: 1.1 }); tag(g, '母', 540, 200, { size: 44, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.3, D0 * 0.5, lt) }); } },
  { at: 'b4', finish: { vignette: 0.65 }, draw(g, lt, D0) { lotMom(g, lt, D0, { ring: inv(D0 * 0.4, D0 * 0.7, lt), x: 720, y: 700, z0: 1.5, z1: 1.6 }); tag(g, 'コートを着ないで', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'b5', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { yoshieLot(g, lt, D0, S, ['b5'], { eyes: 'wide', brow: -0.7, mouth: 'open', look: -0.6, lookY: 0 }); } },
  { at: 'b6', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { yoshieLot(g, lt, D0, S, ['b6'], { eyes: 'wide', brow: -0.9, mouth: 'open', look: -0.5, lookY: 0.2, z0: 1.08, z1: 1.16 }); } },
  { at: 'b7', finish: { vignette: 0.7 }, draw(g, lt, D0) { youngSnow(g, lt, D0, { shake: true, z0: 1.05, z1: 1.15 }); tag(g, '母の中では　1993年12月18日', 540, 200, { size: 40, bg: BS.red, color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'b8', finish: { vignette: 0.65 }, draw(g, lt, D0) { blanketShot(g, lt, D0, { open: 0, z0: 1.0, z1: 1.1 }); } },
  { at: 'b9', finish: { vignette: 0.7 }, draw(g, lt, D0) { blanketShot(g, lt, D0, { open: inv(0, D0 * 0.5, lt), z0: 1.1, z1: 1.2 }); tag(g, '空っぽ', 540, 200, { size: 44, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.5, D0 * 0.7, lt) }); } },
  { at: 'b10', finish: { vignette: 0.65 }, draw(g, lt, D0) { blanketShot(g, lt, D0, { open: 1, name: inv(D0 * 0.3, D0 * 0.6, lt), ring: inv(D0 * 0.55, D0 * 0.85, lt), x: 720, y: 880, z0: 1.4, z1: 1.55 }); } },
  { at: 'b11', finish: { vignette: 0.78 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: g2 => lotBack(g2, lt), ...snowN, eyes: 'narrow', brow: 0.4, mouth: 'frown', look: 0.4, lookY: 0.6, mole: true, z0: 1.1, z1: 1.25 }); snow(g, lt + 3, { n: 50, a: 0.9 }); mood(g, { dark: 0.25 * ease(clamp(lt / D0)) }); } },

  // ── 後編の頭：母は33年間、この毛布を捨てなかった
  { at: 'c0', finish: { vignette: 0.65 }, draw(g, lt, D0) { blanketShot(g, lt, D0, { open: 1, name: 1, x: 640, y: 840, z0: 1.2, z1: 1.3 }); tag(g, '33年前の、私の毛布', 540, 200, { size: 40, bg: BS.red, color: '#fff', alpha: inv(0.1, 0.4, lt) }); } },

  // ── 3. 10まで
  { at: 'c1', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, ['c1'], { back: g2 => lotBack(g2, lt), ...snowN, eyes: 'narrow', brow: 0.3, mouth: 'line', look: 0.5, z0: 1.05, z1: 1.12 }); snow(g, lt + 3, { n: 50, a: 0.9 }); } },
  { at: 'c2', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { yoshieLot(g, lt, D0, S, ['c2'], { eyes: 'normal', brow: 0.2, mouth: 'line', look: 0, lookY: 1.2 }); } },
  { at: 'c3', finish: { vignette: 0.7 }, draw(g, lt, D0) { youngSnow(g, lt, D0, { shake: true, z0: 1.05, z1: 1.15, kidEyes: 'narrow', kidMouth: 'open' }); tag(g, '1993年　3歳の私', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'c4', finish: { vignette: 0.6 }, draw(g, lt, D0, S) {
    naoS(g, lt, D0, S, ['c4'], { back: g2 => lotBack(g2, lt), ...snowN, eyes: 'narrow', brow: 0.4, mouth: 'line', look: 0.6, lookY: 0.4, z0: 1.05, z1: 1.1 }); snow(g, lt + 3, { n: 50, a: 0.9 });
    const a = S.L('c4'), b = S.Le('c4'); N1.forEach((s, i) => { const t0 = a + (b - a) * i / 5; text(g, String(i + 1), 220 + i * 160, 250, { size: 110, color: '#ffe9b0', weight: 900, alpha: inv(t0, t0 + 0.2, lt), font: SERIF }); });
  } },
  { at: 'c5', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: g2 => lotBack(g2, lt), ...snowN, eyes: 'closed', brow: 0.4, mouth: 'line', look: 0, mole: true, moleK: inv(D0 * 0.65, D0 * 0.9, lt), z0: 1.15, z1: 1.2 }); touchMole(g, inv(0.1, D0 * 0.6, lt), slow(lt, D0, 1.15, 1.2)); snow(g, lt + 3, { n: 40, a: 0.8 }); } },
  { at: 'c6', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { yoshieLot(g, lt, D0, S, ['c6'], { eyes: 'wide', brow: 0.4, mouth: 'open', look: -0.3, lookY: 0, z0: 1.1, z1: 1.2 }); glow(g, 540, 700, 600, 'rgba(255,220,170,1)', 0.12 * inv(0, D0, lt)); } },
  { at: 'c7', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, ['c7'], { back: g2 => lotBack(g2, lt), ...snowN, eyes: 'narrow', brow: 0.5, mouth: 'smile', look: 0.5, z0: 1.1, z1: 1.2 }); snow(g, lt + 3, { n: 50, a: 0.9 }); glow(g, 540, 700, 700, 'rgba(255,220,170,1)', 0.12); } },

  // ── 4. 最後の記録
  { at: 'dawn', finish: { vignette: 0.55 }, draw(g, lt, D0) { bg(g, '#141c2c', '#080b12'); morningRoom(g, { t: lt, dawn: 0.6, glowA: 0.6 }); } },
  { at: 'c8', finish: { vignette: 0.55 }, draw(g, lt, D0) { lockB(g, { t: lt, date: '12月19日 土曜日', clock: '6:00', notifs: [{ t: 0.2, title: 'ママ が記録しました', body: '体温 36.8℃\n今朝は、ごきげん。お母さんへ', time: '今' }] }); subBand(g, 0.4); } },
  { at: 'c9', finish: { vignette: 0.5 }, draw(g, lt, D0) { phone(g, lt, D0, feed(lt, { hi: 0, hiK: inv(D0 * 0.4, D0 * 0.6, lt) })); } },
  { at: 'c10', finish: { vignette: 0.55 }, draw(g, lt, D0) { phone(g, lt, D0, feed(lt, { hiAuthor: inv(D0 * 0.3, D0 * 0.5, lt) }), { z0: 1.05, z1: 1.12, y: 1020 }); tag(g, '記録した人：ママ（私）', 540, 1110, { size: 38, bg: BS.app2, color: '#fff', alpha: inv(D0 * 0.45, D0 * 0.65, lt) }); } },

  // ── 5. 春
  { at: 'spring', finish: { vignette: 0.4 }, draw(g, lt, D0) { springRoom(g, lt, D0, { photo: 0 }); } },
  { at: 'c11', finish: { vignette: 0.45 }, draw(g, lt, D0) { springRoom(g, lt, D0, { photo: inv(0.2, 0.6, lt), z0: 1.0, z1: 1.35, x: lerp(540, 300, ease(clamp(lt / D0))), y: lerp(960, 640, ease(clamp(lt / D0))) }); tag(g, '春', 540, 200, { size: 44, bg: BS.app2, color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'c12', finish: { vignette: 0.5 }, draw(g, lt, D0) {
    bg(g, '#3a3024', '#120e0a'); g.save(); cam(g, { x: 540, y: 700, z: slow(lt, D0, 1.0, 1.06) });
    g.save(); g.translate(540, 680); g.rotate(-0.03); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 40; fillRR(g, -450, -330, 900, 660, 10, '#6a4a30'); g.shadowColor = 'transparent'; g.translate(-420, -300); springPhoto(g, 840, 600); g.restore();
    ringAt(g, 870, 940, 170, 60, inv(D0 * 0.55, D0 * 0.8, lt), 8);
    g.restore();
  } },
  { at: 'c13', finish: { vignette: 0.45 }, draw(g, lt, D0, S) {
    bg(g, '#d8c8a8', '#a08c68'); tatamiNow(g, { dark: 0.05, desk: false }); glow(g, 880, 400, 800, 'rgba(255,230,200,1)', 0.25);
    g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, 1.0, 1.08) }); kidFace(g, KIDS.koharu, { x: 540, y: 720, s: 3.2, eyes: 'normal', mouth: 'smile', talk: talking(lt, S, ['c13']) * 0.7, lightFrom: 'left', cheek: true }); g.restore();
  } },
  { at: 'end', noSubs: true, draw(g, lt) {
    endCard(g, lt, { SERIES, EPISODE });
    const a = easeOut(inv(2.8, 3.3, lt)); if (a <= 0) return;
    g.save(); g.globalAlpha = a; fillRR(g, 190, 1390, 700, 150, 24, 'rgba(255,255,255,.06)'); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.25)'; rr(g, 190, 1390, 700, 150, 24); g.stroke(); g.restore();
    text(g, '次の作品', 540, 1432, { size: 30, color: '#8a8f9c', alpha: a, weight: 700 });
    text(g, '家族カレンダー', 540, 1498, { size: 58, color: '#f4f6f8', alpha: a, weight: 900, spacing: 4 });
  } },
];

const SFX = [
  { at: 'cold', type: 'hit', vol: 0.6 },
  { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'turn', type: 'subdrop', vol: 0.5 },
  { at: 'k3', type: 'rustle', vol: 0.5 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a3', type: 'rustle', vol: 0.45 },
  { at: 'a4', off: 0.3, type: 'stab', vol: 0.5 },
  { at: 'a6', type: 'heartbeat', dur: 3, vol: 0.4 },
  { at: 'a8', type: 'riser', vol: 0.4 },
  { at: 'a9', off: 0.4, type: 'clock', vol: 0.4 },
  { at: 'a10', type: 'siren', vol: 0.55 },
  { at: 'a12', type: 'subdrop', vol: 0.5 },
  { at: 'a12:end', off: -0.6, type: 'stab', vol: 0.6 },
  { at: 'b0', type: 'hit', vol: 0.5 },
  { at: 'b1', type: 'steps', vol: 0.4 },
  { at: 'b3', off: 0.3, type: 'stab', vol: 0.55 },
  { at: 'b5', type: 'heartbeat', dur: 4, vol: 0.45 },
  { at: 'b8', type: 'rustle', vol: 0.45 },
  { at: 'b9', type: 'riser', vol: 0.45 },
  { at: 'b9:end', off: -0.4, type: 'hit', vol: 0.6 },
  { at: 'b11', type: 'subdrop', vol: 0.6 },
  { at: 'b11:end', off: -0.6, type: 'stab', vol: 0.7 },
  { at: 'c0', type: 'hit', vol: 0.45 },
  { at: 'c6', type: 'chime', vol: 0.35 },
  { at: 'dawn', type: 'roomtone', vol: 0.3 },
  { at: 'c8', type: 'notif', vol: 0.5 },
  { at: 'c10', off: 0.4, type: 'ding', vol: 0.45 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'suspense' },
  { at: 'a10', mood: 'uneasy' },
  { at: 'a12:end', mood: 'silence' },
  { at: 'b0', mood: 'uneasy' },
  { at: 'b5', mood: 'suspense' },
  { at: 'b11:end', mood: 'silence' },
  { at: 'c0', mood: 'mystery' },
  { at: 'c4', mood: 'ending' },
  { at: 'dawn', mood: 'calm' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
