// 母子手帳 第4話「12月18日」— 映像・効果音・BGM
// 回収：12月18日の夜（第1話の記録）・破られたページ（第2・3話）・雪（第2話）。置く：毛布・もうない病院の跡の駐車場（最終話）
import { W, H, clamp, lerp, inv, ease, easeOut, fillRR, rr, circ, ell, line, poly, vgrad, glow, rgba, rng, cam, text, tag, SERIF, FONT } from '../../engine/core.js';
import { mood, figure, close } from '../../engine/noir.js';
import { BS, KIDS, kidFace, oldPhoto, recordFeed, lockB, morningRoom, aptOutside, tatamiNow, diaryPage, snow } from '../../engine/boshisets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, naoS, faceS, yoshieS, talking, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep04.script.js';

const night = { bgA: '#101826', bgB: '#04060a' };
const bedBack = g => morningRoom(g, { dawn: 0.02, glowA: 0 });
const room = { bgA: '#5a4a36', bgB: '#201810' };
// 33年前の母（29）：髪が黒い
const YY = { ...P.yoshie, hairC: '#2a1c14', top: '#6a5a6a', top2: '#5a4a5a' };

// 夜の雪の道（街灯がひとつ）
const snowStreet = (g, t = 0, o = {}) => {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#0c1424'], [0.55, '#141c2c'], [1, '#06080e']]);
  // 家並み
  for (let i = 0; i < 5; i++) { const x = -80 + i * 250, h = 260 + (i % 2) * 120; fillRR(g, x, 980 - h, 220, h, 4, '#0a0e18'); if (i % 2 === 0) fillRR(g, x + 70, 980 - h + 70, 60, 50, 3, 'rgba(255,210,140,.35)'); }
  // 雪の積もった地面
  vgrad(g, -300, 960, W + 600, 1260, [[0, '#9aa6ba'], [0.3, '#5a6478'], [1, '#1a1e28']]);
  // 街灯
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
  // フェンス
  for (let x = -40; x < W + 40; x += 60) line(g, x, 900, x, 760, 4, '#3a4250');
  line(g, -40, 770, W + 40, 770, 5, '#3a4250'); line(g, -40, 860, W + 40, 860, 5, '#3a4250');
  // 看板
  line(g, 250, 900, 250, 520, 12, '#2a2e36'); fillRR(g, 150, 360, 200, 200, 16, '#2a5ac8'); text(g, 'P', 250, 462, { size: 150, color: '#fff', weight: 900 });
  fillRR(g, 130, 580, 240, 60, 6, '#e8e8e0'); text(g, '月極駐車場', 250, 611, { size: 34, color: '#2a2a30', weight: 800 });
  // 街灯
  line(g, 840, 900, 840, 300, 14, '#2a2e36'); circ(g, 840, 290, 20, '#fff6dc'); glow(g, 840, 300, 460, 'rgba(255,240,200,1)', 0.32);
  snow(g, t, { n: 120, a: 0.85, seed: 5 });
};
// 夜の母のアパート（雪）
const aptNight = (g, t, o = {}) => {
  aptOutside(g, { t, dusk: 0, hiDoor: o.hiDoor ?? -1, hiK: o.hiK || 0 });
  g.fillStyle = 'rgba(6,10,24,.62)'; g.fillRect(-300, -300, W + 600, H + 600);
  // 203 の窓の明かり（ドアの小窓）
  glow(g, 110 + 2 * 240 + 65, 560, 220, 'rgba(255,220,150,1)', 0.5);
  vgrad(g, -300, 1300, W + 600, 700, [[0, 'rgba(170,180,200,.6)'], [1, 'rgba(40,44,56,.9)']]);
  snow(g, t, { n: 110, a: 0.85, seed: 9 });
};

// 破られたページ（1枚・左がぎざぎざ・四つ折りの折り目）。lines の行を出す。hi＝光らせる行の範囲 [from, to]
const TORN = ['12月18日　40.2度', '夜中、ナオの体が、かたくなった。', '目が、上を向いた。', '呼んでも、返事をしない。', '電話がない。雪。', '毛布でくるんで、走った。', '駅の向こうの、つつじ台病院まで、', '2キロ。'];
const tornPage = (g, { x = 120, y = 240, w = 840, h = 860, show = 99, hi = null, hiK = 0, t = 0, unfold = 1 } = {}) => {
  g.save(); g.translate(x + w / 2, y + h / 2); g.scale(lerp(0.5, 1, unfold), lerp(0.5, 1, unfold)); g.translate(-w / 2, -h / 2);
  g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40;
  g.beginPath(); g.moveTo(26, 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(26, h);
  for (let yy = h; yy >= 0; yy -= 22) g.lineTo(((yy / 22) % 2 ? 0 : 22) + Math.sin(yy) * 5, yy);
  g.closePath(); g.fillStyle = '#f2ead6'; g.fill(); g.shadowColor = 'transparent';
  g.save(); g.clip(); g.globalCompositeOperation = 'multiply'; vgrad(g, 0, 0, w, h, [[0, 'rgba(235,215,170,.7)'], [1, 'rgba(195,160,110,.7)']]); g.restore();
  // 折り目
  line(g, w / 2, 0, w / 2, h, 3, 'rgba(120,95,60,.35)'); line(g, 10, h / 2, w, h / 2, 3, 'rgba(120,95,60,.35)');
  line(g, w / 2 + 3, 0, w / 2 + 3, h, 2, 'rgba(255,255,255,.4)'); line(g, 10, h / 2 + 3, w, h / 2 + 3, 2, 'rgba(255,255,255,.4)');
  for (let ly = 120; ly < h - 20; ly += 92) line(g, 50, ly + 30, w - 30, ly + 30, 2, 'rgba(100,130,170,.35)');
  if (hi && hiK > 0) { g.save(); g.globalAlpha = clamp(hiK) * (0.5 + 0.25 * Math.sin(t * 6)); fillRR(g, 40, 60 + hi[0] * 92 + (hi[0] ? 10 : 0), w - 70, (hi[1] - hi[0] + 1) * 92, 10, 'rgba(255,75,85,.28)'); g.restore(); }
  TORN.forEach((s, i) => { const a = clamp(show - i); if (a > 0) text(g, s, 64, 106 + i * 92 + (i ? 10 : 0), { size: i ? 44 : 46, color: i ? '#22223a' : '#5a3a2a', align: 'left', weight: i ? 500 : 800, font: SERIF, alpha: a }); });
  g.restore();
};
const tornShot = (g, lt, D0, o = {}, c = {}) => { bg(g, '#1e1a16', '#080605'); g.save(); cam(g, { x: c.x ?? 540, y: c.y ?? 670, z: slow(lt, D0, c.z0 ?? 1.0, c.z1 ?? 1.05), sy: -300 }); tornPage(g, { t: lt, ...o }); g.restore(); };

// コート（壁のフック）。pocket＝ポケットから紙が出る 0..1、hand＝手が紙を引く 0..1
const coatShot = (g, lt, D0, { ring = 0, paper = 0, hand = 0, z0 = 1.0, z1 = 1.06, x = 540, y = 820 } = {}) => {
  bg(g, '#3a3024', '#120e0a'); tatamiNow(g, { dark: 0.45, desk: false });
  g.save(); cam(g, { x, y, z: slow(lt, D0, z0, z1) });
  // 柱とフック
  fillRR(g, 470, 0, 140, 1500, 4, '#5a4028'); fillRR(g, 520, 250, 40, 40, 8, '#c8b070');
  // コート（茶色のロング）
  const cx = 540, top = 280;
  g.beginPath(); g.moveTo(cx - 40, top); g.quadraticCurveTo(cx - 260, top + 60, cx - 280, top + 260); g.lineTo(cx - 310, top + 1000); g.lineTo(cx + 310, top + 1000); g.lineTo(cx + 280, top + 260); g.quadraticCurveTo(cx + 260, top + 60, cx + 40, top); g.closePath();
  g.fillStyle = '#7a5a40'; g.fill();
  poly(g, [[cx - 40, top], [cx, top + 360], [cx + 40, top]], '#5a4030'); line(g, cx, top + 360, cx, top + 1000, 5, '#4a3424');
  for (let i = 0; i < 3; i++) circ(g, cx + 30, top + 440 + i * 170, 14, '#3a2a1e');
  // ポケット（右）
  const px = cx + 80, py = top + 700;
  if (paper > 0) { g.save(); g.translate(px + 100, py - 10 - paper * 70); g.rotate(-0.12); fillRR(g, -70, -60, 140, 110, 4, '#efe6d0'); line(g, -70, -5, 70, -5, 2, 'rgba(120,95,60,.5)'); g.restore(); }
  fillRR(g, px, py, 200, 26, 6, '#5a4030'); line(g, px, py + 2, px + 200, py + 2, 4, '#4a3424');
  if (hand > 0) { const hx = lerp(1200, px + 150, ease(hand)), hy = lerp(1300, py - 40 - paper * 70, ease(hand)); g.save(); g.translate(hx, hy); g.rotate(-0.7); fillRR(g, 0, -40, 520, 90, 40, '#c8beb0'); fillRR(g, -30, -50, 120, 110, 44, '#ecc8aa'); fillRR(g, -60, -40, 60, 34, 16, '#ecc8aa'); g.restore(); }
  g.restore();
  if (ring > 0) ringAt(g, 540, 640, 380, 520, ring, 9);
};

const ringAt = (g, x, y, rx, ry, k, w = 8) => { if (k <= 0) return; g.save(); g.globalAlpha = clamp(k); g.lineWidth = w; g.strokeStyle = BS.red; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2 * clamp(k * 1.2)); g.stroke(); g.restore(); };
const card = (g, lt, a1, a2, t0 = 0.2) => { const a = inv(t0, t0 + 0.3, lt); g.save(); g.globalAlpha = a; fillRR(g, 230, 180, 620, 130, 20, 'rgba(10,12,18,.88)'); text(g, a1, 540, 230, { size: 48, color: '#fff' }); text(g, a2, 540, 282, { size: 30, color: '#cfe8d8' }); g.restore(); };
const bigClock = (g, lt, D0, s, sub) => {
  bg(g, '#0a0e16', '#020305'); morningRoom(g, { t: lt, dawn: 0.0, glowA: 0 }); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, 0, W, H);
  const a = easeOut(inv(0.1, 0.5, lt));
  g.save(); g.shadowColor = 'rgba(255,75,85,.9)'; g.shadowBlur = 40; text(g, s, 540, 640, { size: 230, color: '#f4f6fa', weight: 500, alpha: a }); g.restore();
  tag(g, sub, 540, 860, { size: 44, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) });
};
// 体温計
const thermo = (g, lt, D0, v = '39.4') => {
  bg(g, '#141822', '#05070a'); morningRoom(g, { dawn: 0.0, glowA: 0 }); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, W, H);
  g.save(); cam(g, { x: 540, y: 700, z: slow(lt, D0, 1.0, 1.15) });
  g.save(); g.translate(540, 680); g.rotate(-0.12);
  g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; fillRR(g, -120, -400, 240, 820, 120, '#f2f4f6'); g.shadowColor = 'transparent';
  fillRR(g, -90, -300, 180, 330, 22, '#b8c8b8'); fillRR(g, -80, -290, 160, 310, 18, '#cad8c8');
  const blink = lt < 0.6 ? (Math.sin(lt * 30) > 0 ? 1 : 0.3) : 1;
  text(g, v, 0, -170, { size: 92, color: '#151a15', weight: 900, font: '"DejaVu Sans Mono", monospace', alpha: blink });
  text(g, '℃', 0, -70, { size: 50, color: '#151a15', weight: 900, alpha: blink });
  circ(g, 0, 140, 34, '#d8dce0'); fillRR(g, -26, 420, 52, 150, 26, '#c0c6cc');
  g.restore();
  ringAt(g, 520, 560, 190, 170, inv(D0 * 0.3, D0 * 0.5, lt), 9);
  g.restore();
};
// 熱のこはる（顔のアップ）。up＝目が上を向く 0..1
const hotKoharu = (g, lt, D0, S, ids = [], o = {}) => {
  bg(g, '#0e1420', '#04060a'); morningRoom(g, { dawn: 0.05, glowA: 0 });
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.05, o.z1 ?? 1.15) });
  const up = o.up || 0;
  kidFace(g, KIDS.koharu, { x: 540, y: 700, s: 3.4, eyes: up > 0 ? 'wide' : 'closed', lookY: -1.8 * up, mouth: up > 0 ? 'line' : 'open', talk: ids.length ? talking(lt, S, ids) * 0.6 : 0, lightFrom: 'left', sweat: lt * 2, cheek: true });
  for (const sd of [-1, 1]) ell(g, 540 + sd * 66 * 3.4 * 0.55, 700 + 66 * 3.4 * 0.42, 66 * 3.4 * 0.22, 66 * 3.4 * 0.14, 'rgba(255,60,60,.4)');
  g.restore(); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(10,20,50,.25)'], [1, 'rgba(0,0,8,.45)']]);
};
// 33年前の写真（雪の夜・毛布の子）
const snowPhoto = (p, w, h) => {
  p.save(); fillRR(p, 0, 0, w, h, 4, '#f6f2ea'); const m = Math.round(Math.min(w, h) * 0.045);
  p.beginPath(); p.rect(m, m, w - m * 2, h - m * 2); p.clip(); p.translate(m, m); const iw = w - m * 2, ih = h - m * 2;
  vgrad(p, 0, 0, iw, ih, [[0, '#1a2234'], [0.6, '#2a3246'], [1, '#8a92a4']]);
  glow(p, iw * 0.7, ih * 0.2, iw * 0.5, 'rgba(255,240,200,1)', 0.35);
  const R = rng(4); for (let i = 0; i < 60; i++) circ(p, R() * iw, R() * ih, Math.max(1, iw * (0.004 + R() * 0.006)), 'rgba(255,255,255,.85)');
  ell(p, iw * 0.45, ih * 0.75, iw * 0.2, ih * 0.14, '#c86a6a'); circ(p, iw * 0.45, ih * 0.66, iw * 0.07, '#e8c8b0');
  p.globalCompositeOperation = 'multiply'; p.fillStyle = 'rgba(240,176,112,.35)'; p.fillRect(0, 0, iw, ih); p.globalCompositeOperation = 'source-over';
  text(p, "'93 12 18", iw * 0.95, ih * 0.92, { size: Math.max(10, iw * 0.07), color: '#ff9a3a', align: 'right', weight: 800, font: '"DejaVu Sans Mono", monospace' });
  p.restore();
};
const FEED0 = [{ date: '12月18日（金）', time: '0:12', temp: '40.2', text: 'ナオ、目をあけない。', author: 'ばあば' }, { date: '12月17日（木）', temp: '37.6', text: 'ごはんを、残した。', author: 'ばあば', img: (p, w, h) => oldPhoto(p, w, h, { scene: 'tatami', stamp: "'93 12 17", mouth: 'line' }) }];
const FEED1 = [{ date: '12月18日（金）', time: '0:31', temp: '40.2', text: '雪。電話がない。ナオを抱いて、走る。', author: 'ばあば', img: snowPhoto, t: 0.3 }, ...FEED0.slice(0, 1)];
const feed = (lt, entries, o = {}) => (p, w, h) => recordFeed(p, w, h, { t: lt + (o.t0 ?? 9), entries, ...o });
const nphone = (g, lt, D0, draw, o = {}) => phone(g, lt, D0, draw, { ...night, ...o });
const DIARY_DEC = [
  { date: '12月14日', temp: '36.8', text: '雪。ナオ、はじめて\n雪だるまをさわる。' },
  { date: '12月15日', temp: '36.8', text: '今朝は、ごきげん。' },
  { date: '12月16日', temp: '37.0', text: 'すこし、せきが出る。' },
  { date: '12月17日', temp: '37.6', text: 'ごはんを、残した。\n夜、工場を休めない。' },
];

// 33年前の母（29）の顔（雪の夜。毛布の子を抱く）
const youngSnow = (g, lt, D0, o = {}) => {
  bg(g, '#0c1424', '#04060a'); snowStreet(g, lt, { lampX: 900 });
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.08), ...(o.shake ? { sx: Math.sin(lt * 9) * 8, sy: Math.abs(Math.sin(lt * 4.5)) * -14 } : {}) });
  close(g, YY, { y: 600, s: 3.0, eyes: o.eyes || 'wide', brow: -0.7, mouth: o.mouth || 'open', look: -0.3, lightFrom: 'right' });
  // 毛布にくるまれた子（下に抱く）
  const bx = 600, by = 960;
  ell(g, bx, by, 300, 150, '#c86a6a', -0.15); ell(g, bx - 20, by - 10, 260, 120, '#d87a78', -0.15);
  for (let i = 0; i < 5; i++) line(g, bx - 220 + i * 100, by - 90, bx - 180 + i * 100, by + 90, 6, 'rgba(255,255,255,.25)');
  kidFace(g, KIDS.nao3, { x: bx - 170, y: by - 50, s: 1.2, eyes: 'closed', mouth: 'line', lightFrom: 'right' });
  ell(g, bx - 170, by + 40, 130, 60, '#d87a78');
  g.restore();
  snow(g, lt + 2, { n: 70, a: 0.9, seed: 3 });
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(240,180,110,.33)'; g.fillRect(0, 0, W, H); g.restore();
};
// 今の母（62）：コートを着ないで、雪の中
const yoshieSnow = (g, lt, D0, S, o = {}) => {
  yoshieS(g, lt, D0, S, [], { back: g2 => snowStreet(g2, lt, { lampX: 860 }), bgA: '#0c1424', bgB: '#04060a', eyes: 'wide', brow: -0.4, mouth: 'line', look: 0.6, lookY: -0.2, lightFrom: 'right', z0: 1.0, z1: 1.08, ...o });
  snow(g, lt + 5, { n: 70, a: 0.9, seed: 13 });
};
// 3歳の私（33年前・目が上を向く）
const oldKidUp = (g, lt, D0) => {
  bg(g, '#141820', '#05060a'); tatamiNow(g, { dark: 0.8, desk: false });
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, 1.0, 1.1) });
  kidFace(g, KIDS.nao3, { x: 540, y: 720, s: 3.0, mole: true, eyes: 'wide', lookY: -1.7 * ease(inv(0.2, D0 * 0.6, lt)), mouth: 'line', lightFrom: 'right', cheek: true });
  for (const sd of [-1, 1]) ell(g, 540 + sd * 66 * 3 * 0.55, 720 + 66 * 3 * 0.42, 66 * 3 * 0.22, 66 * 3 * 0.14, 'rgba(255,60,60,.4)');
  g.beginPath(); g.moveTo(-200, 1150); g.quadraticCurveTo(540, 1010, 1300, 1170); g.lineTo(1300, 2000); g.lineTo(-200, 2000); g.closePath(); g.fillStyle = '#c86a6a'; g.fill();
  g.restore();
  vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(20,30,70,.35)'], [1, 'rgba(0,0,10,.55)']]);
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(240,190,130,.3)'; g.fillRect(0, 0, W, H); g.restore();
};
// 地図アプリ（見つからない）
const mapApp = (p, w, h, { t = 0, found = 0 } = {}) => {
  p.fillStyle = '#e8ebe4'; p.fillRect(0, 0, w, h);
  for (let i = -2; i < 12; i++) { line(p, i * 110, 160, i * 110 + 260, h, 26, '#fff'); line(p, 0, 200 + i * 130, w, 140 + i * 130, 20, '#fff'); }
  fillRR(p, 120, 420, 180, 140, 8, '#cfe0c8'); fillRR(p, 460, 640, 200, 160, 8, '#d8d4e8');
  line(p, -20, 560, w + 20, 520, 14, '#b8a8a0'); text(p, '駅', 380, 520, { size: 30, color: '#555', weight: 800 });
  fillRR(p, 24, 30, w - 48, 96, 48, '#fff'); p.save(); p.shadowColor = 'rgba(0,0,0,.2)'; p.shadowBlur = 20; p.restore();
  const q = 'つつじ台病院', n = Math.min(q.length, Math.floor(t * 8));
  text(p, q.slice(0, n) + (t < 1.2 && Math.sin(t * 12) > 0 ? '|' : ''), 70, 80, { size: 38, color: '#1a1a1a', align: 'left', weight: 700 });
  if (found > 0) {
    p.save(); p.globalAlpha = clamp(found); fillRR(p, 24, h - 330, w - 48, 280, 30, '#fff');
    text(p, '見つかりませんでした', w / 2, h - 230, { size: 44, color: BS.red, weight: 900 });
    text(p, '「つつじ台病院」に一致する場所はありません', w / 2, h - 160, { size: 26, color: '#666', weight: 700 }); p.restore();
  }
};
// ビデオ通話の画面
const callIn = (p, w, h, { t = 0 } = {}) => {
  vgrad(p, 0, 0, w, h, [[0, '#1a2a3a'], [1, '#0a0e14']]);
  circ(p, w / 2, 330, 130, '#3a4a5a'); text(p, 'リ', w / 2, 334, { size: 110, color: '#fff', weight: 900 });
  text(p, 'リョウ', w / 2, 540, { size: 64, color: '#fff', weight: 900 }); text(p, 'ビデオ通話', w / 2, 610, { size: 36, color: 'rgba(255,255,255,.75)', weight: 700 });
  const pulse = 1 + 0.08 * Math.sin(t * 8);
  circ(p, w * 0.28, h - 170, 66, '#e84a4a'); circ(p, w * 0.72, h - 170, 66 * pulse, '#35c06a');
  line(p, w * 0.72 - 24, h - 170 + 10, w * 0.72 + 24, h - 170 - 10, 12, '#fff');
};
const videoRyo = (S, lt) => (p, w, h) => {
  vgrad(p, 0, 0, w, h, [[0, '#1a2030'], [1, '#080a10']]); morningRoomSmall(p, w, h);
  close(p, P.ryo, { x: w / 2, y: h * 0.42, s: 2.6, eyes: 'wide', brow: -0.6, mouth: 'open', look: 0.1, talk: talking(lt, S, ['c9']) * 0.6, lightFrom: 'left' });
  callBar(p, w, h);
};
const videoKoharu = (lt, D0, up) => (p, w, h) => {
  vgrad(p, 0, 0, w, h, [[0, '#141c2a'], [1, '#06080c']]); morningRoomSmall(p, w, h);
  p.save(); p.translate(Math.sin(lt * 11) * 3, Math.cos(lt * 9) * 3);
  kidFace(p, KIDS.koharu, { x: w / 2, y: h * 0.42, s: 2.4, eyes: 'wide', lookY: -1.8 * up, mouth: 'line', lightFrom: 'left', cheek: true });
  for (const sd of [-1, 1]) ell(p, w / 2 + sd * 66 * 2.4 * 0.55, h * 0.42 + 66 * 2.4 * 0.42, 66 * 2.4 * 0.22, 66 * 2.4 * 0.14, 'rgba(255,60,60,.4)');
  p.restore();
  callBar(p, w, h);
};
const morningRoomSmall = (p, w, h) => { fillRR(p, w * 0.6, 60, w * 0.3, h * 0.4, 6, '#1a2234'); fillRR(p, -20, h * 0.78, w + 40, h * 0.3, 20, '#232a3e'); };
const callBar = (p, w, h) => { fillRR(p, 0, 0, w, 90, 0, 'rgba(0,0,0,.45)'); text(p, 'リョウ　ビデオ通話中', w / 2, 50, { size: 30, color: '#fff', weight: 800 }); fillRR(p, w - 220, 120, 180, 250, 16, '#2a2a30'); };

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 4, title: '12月18日',
    back: g2 => { bg(g2, '#1e1a16', '#080605'); snow(g2, 3, { n: 60, a: 0.6 }); tornPage(g2, { x: 120, y: 220, w: 840, h: 860 }); },
    face: g2 => {
      fillRR(g2, 140, 1260, 800, 84, 42, 'rgba(0,0,0,.7)'); circ(g2, 190, 1302, 16, BS.app); text(g2, '破られた、12月18日のページ', 220, 1304, { size: 38, color: '#fff', align: 'left', weight: 800 });
      g2.save(); g2.shadowColor = 'rgba(0,0,0,.6)'; g2.shadowBlur = 30; fillRR(g2, 150, 1380, 780, 220, 28, '#f2ead6'); g2.restore();
      text(g2, '12月18日　40.2度', 200, 1440, { size: 38, color: '#5a3a2a', align: 'left', weight: 800, font: SERIF });
      text(g2, '電話がない。雪。', 200, 1500, { size: 44, color: '#2a2a40', align: 'left', weight: 700, font: SERIF });
      text(g2, '毛布でくるんで、走った。', 200, 1560, { size: 44, color: '#2a2a40', align: 'left', weight: 700, font: SERIF });
    },
  });
}

const SHOTS = [
  // ── 冒頭：1フレーム目から、夜中にスマホの光に照らされたナオの顔
  { at: 'cold', off: -0.3, finish: { vignette: 0.6 }, draw(g, lt, D0, S) { naoS(g, 0, 1, S, [], { back: bedBack, ...night, eyes: 'wide', brow: -0.6, look: 0.4, lookY: 0.6, phoneLight: true, z0: 1.1, z1: 1.1 }); } },
  { at: 'k1', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: bedBack, ...night, eyes: 'wide', brow: -0.6, look: 0.4, lookY: 0.6, phoneLight: true, z0: 1.1, z1: 1.2 }); tag(g, '夜中　娘の母子手帳アプリ', 540, 230, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.3, 0.6, lt) }); } },
  { at: 'k2', finish: { vignette: 0.55 }, draw(g, lt, D0) { lockB(g, { t: lt, date: '12月18日 金曜日', clock: '0:12', notifs: [{ t: 0.1, title: 'ばあば が記録しました', body: '体温 40.2℃\nナオ、目をあけない。', time: '今' }] }); ringAt(g, 330, 700, 300, 70, inv(D0 * 0.45, D0 * 0.7, lt), 7); subBand(g, 0.4); } },
  { at: 'turn', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: bedBack, ...night, eyes: 'wide', brow: -0.8, look: 0, phoneLight: true, z0: 1.15, z1: 1.2 }); } },
  { at: 'k3', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { yoshieS(g, lt, D0, S, [], { back: g2 => tatamiNow(g2, { dark: 0.7, desk: false }), bgA: '#1a1c24', bgB: '#06070a', eyes: 'narrow', brow: -0.2, mouth: 'line', look: 0.5, lookY: 0.7, z0: 1.0, z1: 1.08 }); card(g, lt, '母　白石ヨシエ（62）', '8年会っていない'); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. 夜中の記録
  { at: 'a1', draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: bedBack, ...night, eyes: 'normal', brow: -0.3, mouth: 'line', look: 0.3 }); card(g, lt, '早川ナオ（36）', '3歳の娘の母親'); } },
  { at: 'a2', finish: { vignette: 0.55 }, draw(g, lt, D0) { nphone(g, lt, D0, feed(lt, FEED0.slice(1), { showAuthor: true, hiAuthor: inv(D0 * 0.4, D0 * 0.6, lt) })); tag(g, '毎朝 6:00　記録した人：私の母', 540, 1110, { size: 34, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.5, D0 * 0.7, lt) }); } },
  { at: 'a3', finish: { vignette: 0.6 }, draw(g, lt, D0) { bg(g, '#1a1612', '#080605'); g.save(); cam(g, { x: 540, y: 640, z: slow(lt, D0, 1.0, 1.06), sy: -320 }); diaryPage(g, { x: 60, y: 260, w: 960, h: 760, entries: DIARY_DEC, hi: 3, hiK: inv(D0 * 0.4, D0 * 0.6, lt), t: lt }); g.restore(); tag(g, '33年前の、私の育児日記', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'a4', finish: { vignette: 0.65 }, draw(g, lt, D0) { bigClock(g, lt, D0, '0:12', '6:00 じゃない'); } },
  { at: 'a5', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { hotKoharu(g, lt, D0, S, ['a5']); } },
  { at: 'a6', finish: { vignette: 0.75 }, draw(g, lt, D0) { thermo(g, lt, D0, '39.4'); } },
  { at: 'a7', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'ryo', ['a7'], { back: bedBack, ...night, eyes: 'wide', brow: -0.5, mouth: 'line', look: -0.5, phoneLight: true, z0: 1.05, z1: 1.12 }); } },
  { at: 'a8', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'ryo', ['a8'], { back: bedBack, ...night, eyes: 'wide', brow: -0.8, mouth: 'open', look: 0.2, z0: 1.1, z1: 1.2 }); tag(g, '母の部屋　鍵が開いたまま', 540, 230, { size: 40, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) }); } },
  { at: 'a9', finish: { vignette: 0.55 }, draw(g, lt, D0) { nphone(g, lt, D0, feed(lt, FEED1, { t0: 0, showAuthor: true })); tag(g, '0:31　2回目の記録', 540, 1110, { size: 36, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.3, D0 * 0.5, lt) }); } },
  { at: 'a10', finish: { vignette: 0.7 }, draw(g, lt, D0) { youngSnow(g, lt, D0, { z0: 1.0, z1: 1.12, shake: true }); tag(g, '1993年12月18日　夜', 540, 200, { size: 42, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.3, D0 * 0.5, lt) }); mood(g, { dark: 0.2 * ease(inv(D0 * 0.6, D0 + 0.6, lt)) }); } },

  // ── 中編の頭：母は33年前の夜を、もう一度走っている
  { at: 'b0', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { yoshieSnow(g, lt, D0, S); tag(g, '今夜　62歳の母', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },

  // ── 2. コートのポケット
  { at: 'b1', finish: { vignette: 0.6 }, draw(g, lt, D0) { bg(g, '#0a0e18', '#04060a'); g.save(); cam(g, { x: 540, y: 900, z: slow(lt, D0, 1.0, 1.08) }); aptNight(g, lt, { hiDoor: 2, hiK: inv(D0 * 0.4, D0 * 0.6, lt) }); g.restore(); tag(g, '母のアパート　203', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'b2', finish: { vignette: 0.6 }, draw(g, lt, D0) { bg(g, '#3a3024', '#120e0a'); g.save(); cam(g, { x: 700, y: 1000, z: slow(lt, D0, 1.0, 1.12) }); tatamiNow(g, { dark: 0.2, desk: true, book: 1 }); g.restore(); tag(g, '誰もいない', 540, 200, { size: 42, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) }); } },
  { at: 'b3', finish: { vignette: 0.65 }, draw(g, lt, D0) { coatShot(g, lt, D0, { ring: inv(D0 * 0.4, D0 * 0.7, lt) }); tag(g, '母のコート', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'b4', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: g2 => tatamiNow(g2, { dark: 0.55, desk: false }), ...room, eyes: 'wide', brow: -0.7, mouth: 'open', look: -0.5, z0: 1.05, z1: 1.16 }); snow(g, lt, { n: 30, a: 0.35 }); } },
  { at: 'b5', finish: { vignette: 0.65 }, draw(g, lt, D0) { coatShot(g, lt, D0, { paper: ease(inv(D0 * 0.2, D0 * 0.8, lt)), hand: ease(inv(0, D0 * 0.5, lt)), x: 680, y: 1000, z0: 1.5, z1: 1.65 }); } },
  { at: 'b6', finish: { vignette: 0.65 }, draw(g, lt, D0) { tornShot(g, lt, D0, { unfold: easeOut(inv(0, 0.6, lt)), show: 1, hi: [0, 0], hiK: inv(D0 * 0.4, D0 * 0.6, lt) }, { z0: 1.0, z1: 1.05 }); tag(g, '破られた、12月18日のページ', 540, 170, { size: 40, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.4, D0 * 0.6, lt) }); } },
  { at: 'b7', finish: { vignette: 0.65 }, draw(g, lt, D0) { tornShot(g, lt, D0, { show: 1, hi: [0, 0], hiK: 1 }, { x: 420, y: 420, z0: 1.3, z1: 1.4 }); subBand(g, 0.5); tag(g, '1993年', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'b8', finish: { vignette: 0.8 }, draw(g, lt, D0) { oldKidUp(g, lt, D0); tag(g, '3歳の私', 540, 200, { size: 40, bg: BS.red, color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'b9', finish: { vignette: 0.7 }, draw(g, lt, D0) { tornShot(g, lt, D0, { show: 4, hi: [1, 3], hiK: inv(0.1, 0.4, lt) }, { x: 470, y: 560, z0: 1.25, z1: 1.35 }); subBand(g, 0.5); } },
  { at: 'b10', finish: { vignette: 0.7 }, draw(g, lt, D0) { youngSnow(g, lt, D0, { shake: true, z0: 1.05, z1: 1.15 }); tag(g, '1993年12月18日', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },
  { at: 'b11', finish: { vignette: 0.78 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, [], { back: g2 => tatamiNow(g2, { dark: 0.6, desk: false }), ...room, eyes: 'narrow', brow: -0.8, mouth: 'frown', look: 0.2, lookY: 0.6, mole: true, z0: 1.1, z1: 1.25 }); mood(g, { dark: 0.25 * ease(clamp(lt / D0)) }); } },

  // ── 後編の頭：母が破ったのは、私が死にかけた夜
  { at: 'c0', finish: { vignette: 0.65 }, draw(g, lt, D0) { tornShot(g, lt, D0, { show: 6, hi: [1, 5], hiK: inv(0.2, 0.5, lt) * 0.7 }, { z0: 1.0, z1: 1.06 }); tag(g, '母が破った、12月18日の夜', 540, 170, { size: 38, bg: BS.red, color: '#fff', alpha: inv(0.2, 0.5, lt) }); } },

  // ── 3. もうない病院
  { at: 'c1', finish: { vignette: 0.65 }, draw(g, lt, D0) { tornShot(g, lt, D0, { show: 8, hi: [6, 7], hiK: inv(D0 * 0.4, D0 * 0.6, lt) }, { x: 540, y: 820, z0: 1.15, z1: 1.25 }); subBand(g, 0.5); } },
  { at: 'c2', finish: { vignette: 0.65 }, draw(g, lt, D0) { tornShot(g, lt, D0, { show: 8, hi: [6, 7], hiK: 1 }, { x: 540, y: 880, z0: 1.2, z1: 1.28 }); subBand(g, 0.6); } },
  { at: 'c3', finish: { vignette: 0.65 }, draw(g, lt, D0) {
    bg(g, '#0c1424', '#04060a'); g.save(); cam(g, { x: 540, y: 900, z: slow(lt, D0, 1.0, 1.08) }); snowStreet(g, lt, { lampX: 760 });
    figure(g, { ...P.yoshie }, { x: lerp(420, 380, clamp(lt / D0)), y: 1080, s: 0.9, walk: lt * 1.2, look: -0.6, lightFrom: 'right', arms: [10, 15, 10, 15] });
    g.restore(); snow(g, lt + 7, { n: 60, a: 0.9, seed: 21 });
    tag(g, 'コートを着ないで', 540, 200, { size: 40, bg: '#0b0d12', color: '#fff', alpha: inv(0.2, 0.5, lt) });
  } },
  { at: 'c4', finish: { vignette: 0.55 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => mapApp(p, w, h, { t: lt, found: inv(D0 * 0.55, D0 * 0.75, lt) })); } },
  { at: 'c5', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, ['c5'], { back: g2 => snowStreet(g2, lt, { lampX: 200 }), bgA: '#0c1424', bgB: '#04060a', eyes: 'wide', brow: -0.5, look: 0.3, phoneLight: true, z0: 1.05, z1: 1.12 }); snow(g, lt + 3, { n: 50, a: 0.9 }); } },
  { at: 'c6', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'ryo', ['c6'], { back: bedBack, ...night, eyes: 'narrow', brow: 0.4, mouth: 'line', look: -0.4, phoneLight: true, z0: 1.05, z1: 1.12 }); } },
  { at: 'c7', finish: { vignette: 0.7 }, draw(g, lt, D0) {
    bg(g, '#0a1220', '#05070c'); g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, 1.0, 1.1) }); lotBack(g, lt); g.restore();
    tag(g, '10年前まで、つつじ台病院', 540, 200, { size: 40, bg: BS.red, color: '#fff', alpha: inv(D0 * 0.3, D0 * 0.5, lt) });
    mood(g, { dark: 0.2 * ease(inv(D0 * 0.6, D0 + 0.5, lt)) });
  } },

  // ── 4. 引き
  { at: 'hot', finish: { vignette: 0.7 }, draw(g, lt, D0) { nphone(g, lt, D0, (p, w, h) => callIn(p, w, h, { t: lt })); } },
  { at: 'c8', finish: { vignette: 0.7 }, draw(g, lt, D0) { nphone(g, lt + 0.4, D0 + 0.4, (p, w, h) => callIn(p, w, h, { t: lt + 0.4 })); } },
  { at: 'c9', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { nphone(g, lt, D0, videoRyo(S, lt)); } },
  { at: 'c10', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { naoS(g, lt, D0, S, ['c10'], { back: g2 => snowStreet(g2, lt, { lampX: 200 }), bgA: '#0c1424', bgB: '#04060a', eyes: 'wide', brow: -0.9, mouth: 'open', look: 0.2, phoneLight: true, z0: 1.12, z1: 1.25 }); snow(g, lt + 3, { n: 50, a: 0.9 }); } },
  { at: 'c11', finish: { vignette: 0.8 }, draw(g, lt, D0) {
    nphone(g, lt, D0, videoKoharu(lt, D0, ease(inv(0.2, D0 * 0.5, lt))), { z0: 1.05, z1: 1.25, y: 760 });
    mood(g, { dark: inv(D0 * 0.75, D0 + 0.9, lt) * 0.85 });
  } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'hit', vol: 0.6 },
  { at: 'k1', off: 0.3, type: 'notif', vol: 0.5 },
  { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'k2', type: 'tap3', vol: 0.3 },
  { at: 'turn', type: 'subdrop', vol: 0.5 },
  { at: 'k3', off: 0.3, type: 'stab', vol: 0.5 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a4', off: 0.2, type: 'clock', vol: 0.45 },
  { at: 'a5', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'a6', type: 'notif', vol: 0.4 },
  { at: 'a8', off: 0.4, type: 'stab', vol: 0.55 },
  { at: 'a9', type: 'notif', vol: 0.5 },
  { at: 'a10', type: 'riser', vol: 0.45 },
  { at: 'a10:end', off: -0.8, type: 'stab', vol: 0.7 },
  { at: 'b0', type: 'hit', vol: 0.5 },
  { at: 'b2', type: 'subdrop', vol: 0.45 },
  { at: 'b3', off: 0.4, type: 'stab', vol: 0.5 },
  { at: 'b5', type: 'tap3', vol: 0.35 },
  { at: 'b6', type: 'riser', vol: 0.4 },
  { at: 'b6:end', off: -0.5, type: 'hit', vol: 0.6 },
  { at: 'b8', type: 'heartbeat', dur: 4, vol: 0.5 },
  { at: 'b10', type: 'riser', vol: 0.4 },
  { at: 'b11', type: 'subdrop', vol: 0.6 },
  { at: 'b11:end', off: -0.6, type: 'stab', vol: 0.7 },
  { at: 'c0', type: 'hit', vol: 0.5 },
  { at: 'c2', type: 'heartbeat', dur: 3, vol: 0.4 },
  { at: 'c4', type: 'tap3', vol: 0.3 },
  { at: 'c6', type: 'riser', vol: 0.45 },
  { at: 'c7', type: 'stab', vol: 0.7 },
  { at: 'hot', type: 'ping', vol: 0.6 },
  { at: 'c8', type: 'ping', vol: 0.5 },
  { at: 'c9', type: 'heartbeat', dur: 4, vol: 0.5 },
  { at: 'c11', off: 0.3, type: 'hit', vol: 0.7 },
  { at: 'c11:end', off: 0.3, type: 'subdrop', vol: 0.7 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'uneasy' },
  { at: 'a7', mood: 'suspense' },
  { at: 'a10:end', mood: 'silence' },
  { at: 'b0', mood: 'uneasy' },
  { at: 'b6', mood: 'suspense' },
  { at: 'b11:end', mood: 'silence' },
  { at: 'c0', mood: 'uneasy' },
  { at: 'c4', mood: 'suspense' },
  { at: 'hot', mood: 'thriller' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
