// 見守りカメラ 第4話「よるのママ」— 映像（2Dイラスト）・効果音・BGM
import { W, H, inv, clamp, lerp, fillRR, circ, ell, line, glow, vgrad, poly, text } from '../../engine/core.js';
import { runEpisode } from '../../engine/player.js';
import { head } from '../../engine/noir.js';
import { camDevice, rabbit } from '../../engine/mimamorisets.js';
import { heads, irLook, notice, logCard, voiceMemo, cover as coverBase, endCard } from './common.js';
import { pan, A, AP, T, Hn, Sk, R, kidRoom, camShelf, livingM, corridorM, bedroomM, blanket, parkM, genkanYoru, figure, sleepHead, P } from './kit2d.js';
import { SERIES, EPISODE, CAST, LINES } from './ep04.script.js';

export function cover(g, lt = 9) {
  coverBase(g, lt, { no: 4, title: 'よるのママ', back: g2 => genkanYoru(g2, { open: 0.15 }), face: g2 => { notice(g2, 9, { body: '玄関　動きを検知しました', time: '1:40', y: 1300 }); } });
}
const SKIN = '#e8c8b0';
const LV = clock => ({ back: g => livingM(g, { lamp: 0.3, clock }) });
// 耳に当てたスマホ（第3話と同じ）
const phoneEar = (g, who) => { const Q = P[who]; line(g, 210, 1330, 285, 960, 120, Q.top2); g.save(); g.translate(312, 800); g.rotate(-0.12); fillRR(g, -42, -130, 76, 250, 18, '#101116'); fillRR(g, -42, -130, 10, 250, 5, '#3a3c46'); g.restore(); ell(g, 300, 890, 56, 66, '#eccfb4', 0.1); for (let i = 0; i < 4; i++) line(g, 292, 800 + i * 38, 342, 790 + i * 38, 30, i % 2 ? '#eccfb4' : '#e6c6aa'); };
// 子守唄の音符（x,y から上へ流れる）
const notes = (g, lt, x, y, { n = 4, dx = 60, a = 1, s = 1 } = {}) => {
  for (let i = 0; i < n; i++) { const k = (lt * 0.35 + i / n) % 1, nx = x + dx * (i % 2 ? 1 : -1) * (0.4 + k) + Math.sin(lt * 2 + i * 2) * 14, ny = y - k * 300 * s; g.save(); g.globalAlpha = a * Math.sin(k * Math.PI); text(g, i % 2 ? '♪' : '♫', nx, ny, { size: 74 * s, color: '#ffb27a', weight: 800 }); g.restore(); }
};
// 夜の玄関前に来た警察官（懐中電灯で植木鉢を照らす）
const COP = { hair: 'police', hairC: '#1a1a1a', top: '#24345a', top2: '#1c2a4a', bottom: '#18223c', shoes: '#101014', tall: 1.03 };
const police = (g, t) => {
  corridorM(g, { night: 0.9, t, draw: g2 => {
    figure(g2, COP, { x: 610, y: 1270, s: 0.95, arms: [8, 4, 8, 4], turn: 0.5, t });
    const f = figure(g2, COP, { x: 420, y: 1285, s: 0.95, arms: [38, 20, 8, 4], turn: -0.8, t }), [hx, hy] = f.hl;
    g2.save(); g2.globalCompositeOperation = 'lighter'; poly(g2, [[hx - 20, hy - 6], [hx - 10, hy + 16], [190, 1250], [60, 1130]], 'rgba(255,244,200,.2)'); glow(g2, 150, 1180, 130, 'rgba(255,244,200,1)', 0.4); g2.restore();
    line(g2, hx + 8, hy - 4, hx - 26, hy + 8, 16, '#15161a');
  } });
  const k = 0.5 + 0.5 * Math.sin(t * 7); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 1040, 1300, 640, 'rgba(255,50,50,1)', 0.3 * k); g.restore();
};
// ソファに座るアカリ（スマホを握っている）
const sitAkari = (g, t) => {
  const Q = P.akari, x = 600, hip = 1090, s = 1.05;
  g.save(); g.beginPath(); g.rect(0, 0, W, hip + 16); g.clip(); const f = figure(g, Q, { x, y: hip + 250 * s * Q.tall, s, arms: [22, -84, 22, -84], t, shadow: false, lightFrom: 'left' }); g.restore();
  for (const d of [-1, 1]) { line(g, x + d * 30, hip + 6, x + d * 46, hip + 46, 62, Q.bottom); line(g, x + d * 48, hip + 50, x + d * 50, 1390, 44, Q.bottom, 'butt'); ell(g, x + d * 52, 1396, 34, 15, Q.shoes); }
  const py = (f.hl[1] + f.hr[1]) / 2 - 26; fillRR(g, x - 17, py - 36, 34, 64, 7, '#0e0f14'); glow(g, x, py - 14, 150, 'rgba(170,200,255,1)', 0.3);
};
// 抜けたプラグ（コードは x0,y0 から）
const plug = (g, x0, y0, x, y, s = 1) => { g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0, y0 + 90 * s, x + 110 * s, y + 60 * s, x + 34 * s, y); g.lineWidth = 9 * s; g.strokeStyle = '#d8d6d0'; g.stroke(); fillRR(g, x - 26 * s, y - 24 * s, 62 * s, 48 * s, 10 * s, '#f0eee8'); for (const d of [-11, 11]) fillRR(g, x - 54 * s, y + d * s - 4 * s, 30 * s, 8 * s, 2, '#b8bcc4'); };
// 3台のカメラが、順番に消える
const threeCams = (g, lt, D) => {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#1c2236'], [1, '#090b14']]);
  [['ひなたのへや', 300], ['リビング', 590], ['玄関', 880]].forEach(([n, y], i) => {
    const off = lt > 0.35 + i * 0.6; fillRR(g, 130, y + 92, 820, 20, 6, '#4a3a2c');
    camDevice(g, 290, y, 1.05, { led: off ? 0 : 1, look: 0.2, t: lt }); text(g, n, 430, y - 20, { size: 50, color: off ? '#7d8394' : '#f1f3f8', align: 'left', weight: 800 });
    if (off) plug(g, 340, y + 70, 800, y + 40, 1); else { line(g, 340, y + 70, 860, y + 60, 9, '#d8d6d0'); fillRR(g, 850, y + 20, 74, 84, 10, '#e6e2da'); }
  });
};
// カメラの中の電池（胴の中が透けて見える）
const batteryCam = (g, lt) => {
  camShelf(g, { t: lt, led: 1 }); plug(g, 690, 1010, 850, 985, 1.2);
  const k = clamp((lt - 0.5) / 0.5), p = 0.75 + 0.25 * Math.sin(lt * 7); g.save(); g.globalAlpha = k;
  line(g, 700, 740, 800, 660, 7, '#ffd451'); fillRR(g, 770, 480, 220, 220, 36, 'rgba(12,14,22,.94)'); g.lineWidth = 7; g.strokeStyle = '#ffd451'; g.strokeRect(0, 0, 0, 0); g.beginPath(); g.roundRect(770, 480, 220, 220, 36); g.stroke();
  fillRR(g, 815, 545, 120, 84, 12, '#e8eaf0'); fillRR(g, 937, 570, 14, 34, 4, '#e8eaf0'); fillRR(g, 825, 555, 100 * p, 64, 7, '#5fd36a'); glow(g, 878, 588, 170, 'rgba(95,211,106,1)', 0.35 * p); g.restore();
};
// 起き上がっている人（腰から下は布団の中）
const sitUp = (g, who, x, o = {}) => { g.save(); g.beginPath(); g.rect(-200, 0, 1500, 1000); g.clip(); figure(g, P[who], { x, y: 1250, s: 1.0, shadow: false, ...o }); g.restore(); };
// 寝室。mid=真ん中に何がいるか（1＝ひなた）・up=起きている人
const bedScene = (g, t, { mid = 1, bunny = 1, akari = 'sleep', takumi = 'sleep', lookIn = 0 } = {}) => bedroomM(g, { t, draw: g2 => {
  if (akari === 'sleep') sleepHead(g2, 190, 830, 1.1, 'akariP'); else if (akari) sitUp(g2, 'akariP', 190, { arms: [8, 4, 30, 14], turn: 0.7, look: 0.7, eyes: 'wide', brow: 0.6, t });
  if (mid) sleepHead(g2, 470, 840, 0.9); else ell(g2, 470, 826, 52, 17, 'rgba(20,24,40,.35)');
  if (bunny) rabbit(g2, 590, 872, 0.72);
  if (takumi === 'sleep') sleepHead(g2, 750, 830, 1.1, 'takumi'); else if (takumi) sitUp(g2, 'takumi', 760, { arms: lookIn ? [30, 14, 8, 4] : [10, 4, 10, 4], turn: -0.6, look: -0.6, eyes: lookIn ? 'wide' : 'normal', brow: lookIn ? 0.6 : 0.2, t });
  blanket(g2, { y: 930, empty: mid ? [] : [1] });
} });
// 玄関のカメラの画面（人物に寄る。人が字幕より上に出るように）
const gk = (o, draw) => (g, lt, D) => { pan(g, lt, D, o.a || [500, 1010, 1.3], o.b || [470, 1010, 1.4], g2 => corridorM(g2, { night: 1, cam: 0, t: lt, door: o.door ? o.door(lt, D) : 0.7, draw: draw ? g3 => draw(g3, lt, D) : null })); irLook(g, lt + (o.off || 0), { clock: o.clock || '01:40', room: '玄関', live: false }); };
// うさぎを抱いたひなた（裸足・前向き。4歳に見えるよう頭を大きく、手足を短く）
const hinaR = (g, x, y, { t = 0, walk = null, turn = 0, s = 0.92 } = {}) => {
  const Q = P.hinata, sw = walk == null ? 0 : Math.sin(walk * Math.PI * 2); ell(g, x, y + 4, 92 * s, 13 * s, 'rgba(0,0,0,.4)'); g.save(); g.translate(x, y - Math.abs(sw) * 5); g.scale(s, s);
  for (const d of [-1, 1]) { const ly = -Math.max(0, d * sw) * 18, lx = d * 32 + sw * d * 14; line(g, d * 32, -150, lx, -14 + ly, 44, Q.bottom, 'butt'); ell(g, lx + turn * 8, -8 + ly, 27, 13, SKIN); }
  line(g, -62, -300, -92 - sw * 10, -176, 34, Q.top2); circ(g, -94 - sw * 10, -166, 19, SKIN);
  g.beginPath(); g.moveTo(-84, -128); g.quadraticCurveTo(-92, -270, -58, -330); g.lineTo(58, -330); g.quadraticCurveTo(92, -270, 84, -128); g.closePath(); g.fillStyle = Q.top; g.fill();
  for (let i = 0; i < 3; i++) circ(g, 0, -285 + i * 52, 6, 'rgba(120,60,70,.55)');
  head(g, Q, turn * 8, -410, 82, { eyes: 'normal', mouth: 'smile', turn, look: turn, t, lightFrom: 'left' });
  rabbit(g, 52, -196, 0.72); line(g, 64, -300, 96, -222, 34, Q.top2); line(g, 96, -222, 40, -188, 32, Q.top2); circ(g, 32, -184, 18, SKIN); g.restore();
};
// 後ろ姿で立つ・歩く人（足まで）。y=足元、hold=つないだ手の先（自分の座標からの差）
const backWalk = (g, who, x, y, s, { t = 0, up = null, hold = null, toe = 0, bare = 0 } = {}) => {
  const Q = P[who], sw = t ? Math.sin(t * 5) : 0; ell(g, x, y + 4, 105 * s, 14 * s, 'rgba(0,0,0,.4)'); g.save(); g.translate(x, y - toe); g.scale(s, s);
  for (const d of [-1, 1]) { const ly = -Math.max(0, d * sw) * 20; line(g, d * 34, -190, d * 36, -14 + ly, 46, Q.bottom, 'butt'); ell(g, d * 36, -8 + ly, 27, toe ? 20 : 13, bare ? SKIN : Q.shoes); }
  for (const [d, e] of [[-1, up && up[0] < 0 ? up : hold && hold[0] < 0 ? hold : null], [1, up && up[0] > 0 ? up : hold && hold[0] > 0 ? hold : null]]) { const ex = e ? e[0] : d * 104, ey = e ? e[1] : -215; line(g, d * 72, -400, ex, ey, 36, Q.top2); circ(g, ex, ey, 20, SKIN); }
  g.beginPath(); g.moveTo(-92, -165); g.quadraticCurveTo(-104, -360, -66, -436); g.lineTo(66, -436); g.quadraticCurveTo(104, -360, 92, -165); g.closePath(); g.fillStyle = Q.top; g.fill();
  if (Q.hood) ell(g, 0, -405, 62, 40, Q.top2);
  const long = Q.hair === 'long2'; circ(g, 0, -500, 74, Q.hairC); fillRR(g, -74, -510, 148, long ? 205 : 88, 40, Q.hairC); g.restore();
};
// 家の中の玄関：ひなたが背伸びをして鍵を開ける
const unlock = (g, lt, D) => { const k = clamp(lt / 1.3), op = clamp((lt - D * 0.72) / 1.0) * 0.16; genkanYoru(g, { t: lt, open: op });
  circ(g, 724, 800, 26, '#8a8468'); g.save(); g.translate(724, 800); g.rotate(lerp(0, 1.57, clamp((lt - 1.5) / 0.4))); fillRR(g, -7, -24, 14, 48, 5, '#f0e2a8'); g.restore();
  backWalk(g, 'hinata', 610, 1235, 0.78, { toe: 26 * k, up: [lerp(104, 138, k), lerp(-230, -520, k)], bare: 1 }); rabbit(g, 520, 1085, 0.6); };
// トイレ（だれもいない）
const toilet = g => { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#c9c4b4'], [1, '#8a8678']]); for (let i = 0; i < 7; i++) line(g, -300, 200 + i * 130, W + 300, 200 + i * 130, 3, 'rgba(0,0,0,.08)'); glow(g, 540, 160, 620, 'rgba(255,240,205,1)', 0.5);
  vgrad(g, -300, 1120, W + 600, 1100, [[0, '#8a7a66'], [1, '#4a4034']]); fillRR(g, 390, 560, 300, 260, 24, '#f4f2ec'); fillRR(g, 376, 540, 328, 44, 14, '#fff'); poly(g, [[430, 900], [650, 900], [620, 1170], [460, 1170]], '#e6e4dc'); ell(g, 540, 890, 170, 62, '#f8f6f0'); ell(g, 540, 882, 120, 38, '#cfd6d8'); fillRR(g, 790, 700, 110, 90, 12, '#e8e4da'); circ(g, 845, 745, 40, '#fff'); circ(g, 845, 745, 12, '#b0a898'); };
// 団地の階段を裸足で駆け下りる
const stairs = (g, lt) => { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#2a2e3c'], [1, '#10121a']]); fillRR(g, 700, 200, 260, 300, 6, '#0c1224'); glow(g, 300, 160, 620, 'rgba(225,240,235,1)', 0.35); fillRR(g, 210, 130, 220, 26, 8, '#effaf4');
  for (let i = -3; i < 10; i++) { const x = -60 + i * 130, y = 700 + i * 72; fillRR(g, x, y, 134, 1500, 0, i % 2 ? '#4c505e' : '#525666'); fillRR(g, x, y, 134, 12, 0, '#8a8e9c'); }
  const r = (lt * 1.1) % 1.6, run = (Q, d, s) => { const x = 130 + (r + d) * 400, y = 704 + (x + 60) / 130 * 72; figure(g, { ...Q, shoes: SKIN }, { x, y, s, walk: lt * 2.6, arms: [40, 60, 30, 70], turn: 0.8, eyes: 'wide', brow: 0.6, shadow: false, t: lt }); };
  run(P.takumi, 0.78, 1.05); run(P.akariP, 0, 1.05);
  for (let i = -2; i < 9; i++) line(g, 10 + i * 130, 560 + i * 72, 10 + i * 130, 740 + i * 72, 8, '#9a9eac'); line(g, -300, 388, 1300, 1274, 20, '#b0b4c0'); };
// 公園：白いパーカーの後ろ姿と、手を引かれるひなた
const walkers = (lt, k = 0) => g => { const y = 1215 - k * 26, x = 690 - k * 20; const s = 0.82 - k * 0.04; const jx = x - 116 * s, jy = y - 235 * s; backWalk(g, 'sakura', x, y, s, { t: lt, hold: [-116, -235] }); const hs = 0.52 - k * 0.02, hx = x - 190 * s; backWalk(g, 'hinata', hx, y + 4, hs, { t: lt + 0.6, hold: [(jx - hx) / hs, (jy - y - 4) / hs], bare: 1 }); circ(g, jx, jy, 15, SKIN); };
const V = { vignette: 0.5 };
const shot = (at, draw, o = {}) => ({ at, finish: V, draw, ...o });

const SHOTS = [
  // 最初の1秒は人の顔：カメラをのぞきこむ男（赤外線）→ 鍵を持って歩いていく
  shot('cold', (g, lt, D, S) => {
    if (lt < 2.2) { R('corr', { night: 0, back: g2 => corridorM(g2, { night: 1, cam: 0 }), brow: -0.4, z0: 1.0, z1: 1.1 })(g, lt, 2.2, S); line(g, 900, 1330, 915, 1070, 96, P.ryo.top2); circ(g, 915, 1010, 64, '#eccfb4'); g.save(); g.translate(915, 950); g.rotate(-0.12);
      for (const [w, c] of [[16, '#14161a'], [0, '#fff6d4']]) { g.lineWidth = 17 + w; g.strokeStyle = c; g.beginPath(); g.arc(0, -160, 42, 0, 7); g.stroke(); line(g, 0, -116, 0, 6, 19 + w, c); line(g, 0, -44, 40, -44, 15 + w, c); line(g, 0, -8, 32, -8, 15 + w, c); }
      g.restore(); circ(g, 888, 988, 25, '#dcbc9e'); irLook(g, lt + 1, { clock: '01:42', room: '玄関' }); }
    else { const q = lt - 2.2, E = D - 2.2; pan(g, q, E, [540, 1000, 1.15], [500, 1000, 1.2], g2 => corridorM(g2, { night: 1, cam: 0, draw: g3 => figure(g3, P.ryo, { x: lerp(560, 190, clamp(q / E)), y: 1270, s: 1.05, arms: [14, 8, 14, 8], turn: -0.9, walk: q * 1.5, t: q }) })); irLook(g, lt + 1, { clock: '01:42', room: '玄関' }); }
  }, { off: -0.3, noFinish: true }),
  shot('k2', (g, lt, D, S) => { A('liv', { eyes: 'wide', brow: 0.6, glow: 0.4, ...LV([1, 42]) }, ['k2'])(g, lt, D, S); phoneEar(g, 'akari'); }),
  shot('k3', (g, lt, D) => pan(g, lt, D, [480, 980, 1.06], [420, 1000, 1.16], g2 => police(g2, lt))),
  shot('title', (g, lt) => cover(g, lt), { noSubs: true, finish: { vignette: 0.5, grainA: 0.1 } }),
  shot('a1', (g, lt, D) => pan(g, lt, D, [560, 930, 1.12], [570, 930, 1.22], g2 => livingM(g2, { lamp: 0.5, clock: [2, 20], draw: g3 => sitAkari(g3, lt) }))),
  shot('a2', (g, lt, D) => pan(g, lt, D, [540, 1010, 1.1], [540, 990, 1.2], g2 => { genkanYoru(g2, { open: 0 }); figure(g2, P.takumi, { x: 530, y: 1270, s: 1.2, arms: [9, 4, 9, 4], eyes: 'wide', brow: 0.4, t: lt }); })),
  shot('a3', T('liv', { eyes: 'normal', brow: 0.4, glow: 0, ...LV([2, 40]) }, ['a3'])),
  shot('a3b', A('liv', { eyes: 'normal', brow: 0.6, glow: 0, ...LV([2, 40]) }, ['a3b'])),
  shot('a4', (g, lt, D) => pan(g, lt, D, [540, 960, 1.0], [540, 940, 1.04], g2 => threeCams(g2, lt, D))),
  shot('a5', (g, lt, D) => pan(g, lt, D, [540, 940, 1.1], [540, 920, 1.3], g2 => { camShelf(g2, { t: lt, led: 0 }); plug(g2, 690, 1010, 850, 985, 1.2); })),
  shot('a5b', T('bed', { eyes: 'normal', brow: 0.3 }, ['a5b'])),
  shot('a6', (g, lt, D) => pan(g, lt, D, [470, 1000, 1.08], [470, 990, 1.16], g2 => bedScene(g2, lt, { takumi: 'up' }))),
  shot('a6b', (g, lt, D) => pan(g, lt, D, [430, 960, 1.3], [400, 950, 1.5], g2 => bedScene(g2, lt))),
  shot('a7', AP('bed', { eyes: 'wide', brow: 0.4, glow: 0 })),
  shot('a8', (g, lt, D) => pan(g, lt, D, [540, 960, 1.05], [540, 930, 1.25], g2 => { camShelf(g2, { t: lt, led: 1 }); notes(g2, lt, 540, 640, { dx: 190, n: 5 }); })),
  shot('a9', (g, lt, D) => pan(g, lt, D, [500, 960, 1.05], [330, 740, 1.5], g2 => { kidRoom(g2, { t: lt, bed: 'empty', star: 0.2, led: 1, bunny: 0 }); notes(g2, lt, 220, 360, { dx: 50, n: 3, s: 0.6 }); })),
  shot('a10', AP('bed', { eyes: 'wide', brow: 0.6, glow: 0, z0: 1.06, z1: 1.16 }, ['a10'])),
  shot('a11', (g, lt, D) => pan(g, lt, D, [560, 950, 1.0], [580, 930, 1.1], g2 => batteryCam(g2, lt))),
  shot('b0', AP('bed', { eyes: 'wide', brow: 0.5, glow: 0 })),
  shot('b1', AP('bed', { eyes: 'narrow', brow: 0.5, glow: 0, z0: 1.08, z1: 1.14 })),
  shot('b1b', Sk('apart', { eyes: 'closed', brow: 0.5 })),
  shot('b2', T('bed', { eyes: 'normal', brow: 0.5 }, ['b2', 'b2b'])),
  shot('b3', (g, lt, D, S) => { R('corr', { night: 0.35, glow: 1, brow: -0.3 })(g, lt, D, S); voiceMemo(g, lt, { who: '録音　さくらの声', time: '0:12', amp: 0.8, y: 120 }); }),
  shot('b3b', (g, lt, D) => pan(g, lt, D, [420, 860, 1.15], [300, 700, 1.5], g2 => { kidRoom(g2, { t: lt, bed: 'empty', star: 0.4, led: 1, bunny: 0 }); notes(g2, lt, 240, 380, { dx: 70, n: 4, s: 0.7 }); })),
  shot('b4', AP('bed', { eyes: 'normal', look: 0.8, turn: 0.4, glow: 0 }, [])),
  shot('b4b', (g, lt, D) => pan(g, lt, D, [470, 930, 1.9], [470, 925, 2.1], g2 => { bedScene(g2, lt, { mid: 0, bunny: 0, akari: 0, takumi: 0 }); const k = clamp(lt / 0.5); line(g2, 160, 1120, lerp(300, 440, k), lerp(1030, 960, k), 46, P.akariP.top2); ell(g2, lerp(315, 462, k), lerp(1022, 952, k), 30, 20, SKIN, -0.3); for (let i = 0; i < 4; i++) line(g2, lerp(325, 472, k), lerp(1012, 942, k) + i * 7, lerp(352, 500, k), lerp(1002, 932, k) + i * 8, 9, SKIN); })),
  shot('b5', (g, lt, D) => pan(g, lt, D, [470, 950, 1.08], [470, 940, 1.2], g2 => bedScene(g2, lt, { mid: 0, bunny: 0, akari: 'up', takumi: 'up', lookIn: 1 }))),
  shot('b5b', (g, lt, D) => pan(g, lt, D, [530, 940, 1.9], [540, 930, 2.1], g2 => { bedScene(g2, lt, { mid: 0, bunny: 0, akari: 0, takumi: 0 }); const a = 1 - inv(0.3, 1.0, lt); if (a > 0) { g2.save(); g2.globalAlpha = a; rabbit(g2, 590, 872, 0.72); g2.restore(); } })),
  shot('b6', AP('bed', { eyes: 'wide', brow: 0.7, glow: 0, z0: 1.1, z1: 1.2 }, ['b6'])),
  shot('b6b', T('entry', { eyes: 'wide', brow: 0.6, z0: 1.05, z1: 1.12 }, ['b6b'])),
  shot('b7', (g, lt, D) => { if (lt < D * 0.5) pan(g, lt, D * 0.5, [480, 960, 1.05], [460, 960, 1.15], g2 => kidRoom(g2, { t: lt, bed: 'empty', door: 1, star: 1, bunny: 0 })); else pan(g, lt - D * 0.5, D * 0.5, [540, 940, 1.0], [540, 930, 1.1], toilet); }),
  shot('b7b', AP('entry', { eyes: 'wide', brow: 0.7, glow: 0, z0: 1.12, z1: 1.2 }, ['b7b'])),
  shot('b8', (g, lt, D) => pan(g, lt, D, [560, 940, 1.05], [640, 900, 1.5], g2 => genkanYoru(g2, { t: lt, open: 0.17 }))),
  shot('b8b', (g, lt, D) => { pan(g, lt, D, [650, 900, 1.6], [650, 900, 1.7], g2 => genkanYoru(g2, { t: lt, open: 0.22 })); for (let i = 0; i < 9; i++) { const k = (lt * 0.8 + i * 0.137) % 1, x = lerp(760, -260, k), y = 330 + (i * 211) % 820; g.save(); g.globalAlpha = 0.5 * Math.sin(k * Math.PI); line(g, x, y, x + 210, y - 16, 5, '#dfeaff'); circ(g, x - 30, y + 44, 7, '#fff'); g.restore(); } }),
  shot('c0', AP('entry', { eyes: 'wide', brow: 0.6, glow: 0 })),
  shot('c1', (g, lt, D, S) => { AP('entry', { eyes: 'narrow', brow: 0.5, glow: 1 })(g, lt, D, S); logCard(g, lt + 0.05, { title: '玄関　録画', rows: [['1:40', '動きを検知', '#ff4b4b']], hi: 0, y: 110, h: 290 }); }),
  // 録画：ドアが開いて、ひなたが出てくる
  shot('c2', (g, lt, D, S) => { gk({ off: 2, a: [500, 960, 1.05], b: [500, 975, 1.15], door: t => clamp((t - 2.2) / 2.2) * 0.75 }, (g3, t) => { const k = inv(S.L('c3') - 0.7, S.L('c3') + 0.5, t); if (k > 0) { g3.save(); g3.globalAlpha = Math.min(1, k * 2.5); hinaR(g3, 600 - 60 * k, 1200, { walk: k < 1 ? t * 1.4 : undefined, turn: -0.3, t }); g3.restore(); } })(g, lt, D); if (lt < S.L('c3') - 0.5) notice(g, lt - 0.1, { title: 'みまもりん', body: '玄関　動きを検知しました', time: '1:40' }); }, { noFinish: true }),
  shot('c4', (g, lt, D) => pan(g, lt, D, [600, 1010, 1.25], [630, 980, 1.4], g2 => unlock(g2, lt, D))),
  shot('c4b', gk({ off: 7, a: [520, 975, 1.22], b: [520, 975, 1.28] }, (g3, t) => hinaR(g3, 530, 1190, { turn: -0.3, t })), { noFinish: true }),
  shot('c5', (g, lt, D, S) => { Hn('corr', { night: 0, back: g2 => corridorM(g2, { night: 1, cam: 0, door: 0.7 }), eyes: 'normal', mouth: 'smile', look: -0.5, turn: -0.3, z0: 1.0, z1: 1.06 }, ['c5'])(g, lt, D, S); irLook(g, lt + 9, { clock: '01:40', room: '玄関', live: false }); }, { noFinish: true }),
  shot('c6', gk({ off: 11, a: [480, 975, 1.1], b: [450, 975, 1.14] }, (g3, t) => { hinaR(g3, lerp(500, 290, clamp(t / 2.8)), 1205, { walk: t * 1.4, turn: -0.9, t }); notes(g3, t, 130, 860, { dx: 60, n: 4, s: 0.9 }); }), { noFinish: true }),
  shot('c7', T('entry', { eyes: 'wide', brow: 0.6 }, ['c7'])),
  shot('c7b', (g, lt, D) => pan(g, lt, D, [540, 1000, 1.05], [540, 1010, 1.1], g2 => stairs(g2, lt))),
  shot('c8', (g, lt, D) => pan(g, lt, D, [540, 960, 1.0], [560, 970, 1.06], g2 => parkM(g2, { t: lt }))),
  shot('c9', (g, lt, D) => pan(g, lt, D, [620, 1030, 1.05], [650, 1060, 1.3], g2 => parkM(g2, { t: lt, draw: walkers(lt, 0) }))),
  shot('c10', (g, lt, D) => pan(g, lt, D, [640, 1080, 1.45], [625, 1075, 1.8], g2 => parkM(g2, { t: lt, draw: walkers(lt + 3, clamp(lt / D)) }))),
  shot('end', (g, lt) => endCard(g, lt, { SERIES, EPISODE }), { noSubs: true, finish: undefined }),
];

const SFX = [
  { at: 'cold', type: 'stab', vol: 0.55 },
  { at: 'k2', type: 'heartbeat', vol: 0.5, dur: 3 },
  { at: 'k3', type: 'subdrop', vol: 0.5 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a4', type: 'tap3', vol: 0.4 },
  { at: 'a7', type: 'heartbeat', vol: 0.45, dur: 3 },
  { at: 'a8', type: 'riser', vol: 0.4 },
  { at: 'a10', type: 'stab', vol: 0.65 },
  { at: 'a11:end', type: 'impact', vol: 0.7, off: -0.6 },
  { at: 'b0', type: 'hit', vol: 0.5 },
  { at: 'b2', type: 'stab', vol: 0.5 },
  { at: 'b5', type: 'subdrop', vol: 0.7 },
  { at: 'b6', type: 'stab', vol: 0.7 },
  { at: 'b7', type: 'steps', vol: 0.5 },
  { at: 'b8:end', type: 'impact', vol: 0.8, off: -0.4 },
  { at: 'c0', type: 'hit', vol: 0.5 },
  { at: 'c2', type: 'ping', vol: 0.5 },
  { at: 'c5', type: 'stab', vol: 0.55 },
  { at: 'c7', type: 'steps', vol: 0.6 },
  { at: 'c9', type: 'riser', vol: 0.45 },
  { at: 'c10:end', type: 'impact', vol: 0.85 },
  { at: 'end', type: 'ping', vol: 0.5, off: 0.6 },
];
const MUSIC = [{ at: 'cold', mood: 'thriller' }, { at: 'title', mood: 'silence' }, { at: 'a1', mood: 'uneasy' }, { at: 'a7', mood: 'suspense' }, { at: 'a11:end', mood: 'silence' }, { at: 'b0', mood: 'tension' }, { at: 'b4', mood: 'thriller' }, { at: 'b8:end', mood: 'silence' }, { at: 'c0', mood: 'uneasy' }, { at: 'c3', mood: 'suspense' }, { at: 'c7', mood: 'thriller' }, { at: 'end', mood: 'ending' }];
runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
