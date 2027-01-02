// 見守りカメラ（mimamori）の場面：子ども部屋・棚の見守りカメラ・夜のリビング・朝のダイニング・夜勤の休憩所・外廊下・寝室・玄関・夜の公園
// 人物は noir.js の figure（全身）と close（顔の寄り）で、common.js から重ねる。draw(g) を渡すと家具の前・手前の物の後ろに人物を描ける
import { W, H, clamp, lerp, inv, ease, rng, rr, fillRR, circ, ell, poly, line, vgrad, glow, mix, text, FONT } from './core.js';
import { toneRect } from './noir.js';

const AC = '#ff8a3d';

// 白い見守りカメラ（丸い頭・黒いレンズ・赤く光る4つの点）。s=大きさ、led=点の明るさ 0〜1、look=レンズの向き（-1〜1）
export function camDevice(g, x, y, s = 1, { led = 1, look = 0, t = 0 } = {}) {
  fillRR(g, x - 46 * s, y + 70 * s, 92 * s, 22 * s, 10 * s, '#e8e6e0');
  fillRR(g, x - 12 * s, y + 40 * s, 24 * s, 34 * s, 6 * s, '#dcdad4');
  circ(g, x, y, 62 * s, '#f2f0ea'); circ(g, x + 6 * s, y + 6 * s, 62 * s, 'rgba(0,0,0,.08)'); circ(g, x - 4 * s, y - 4 * s, 58 * s, '#f6f4ee');
  const lx = x + look * 14 * s;
  circ(g, lx, y, 32 * s, '#18181c'); circ(g, lx, y, 22 * s, '#0a0a0e'); circ(g, lx - 8 * s, y - 9 * s, 7 * s, 'rgba(255,255,255,.55)');
  for (const [dx, dy] of [[-44, 0], [44, 0], [0, -44], [0, 44]]) {
    const on = led * (0.75 + 0.25 * Math.sin(t * 3));
    circ(g, lx + dx * s, y + dy * s, 6 * s, on > 0.05 ? `rgba(255,40,30,${0.4 + 0.6 * on})` : '#6a3a3a');
    if (on > 0.05) glow(g, lx + dx * s, y + dy * s, 26 * s, 'rgba(255,40,30,1)', 0.5 * on);
  }
  for (let i = 0; i < 4; i++) line(g, x - 14 * s + i * 9 * s, y + 46 * s, x - 14 * s + i * 9 * s, y + 52 * s, 3 * s, '#9a9890');
}

// うさぎのぬいぐるみ
export function rabbit(g, x, y, s = 1) {
  ell(g, x, y, 34 * s, 40 * s, '#f2ebe0'); circ(g, x, y - 46 * s, 28 * s, '#f6efe4');
  ell(g, x - 12 * s, y - 86 * s, 8 * s, 26 * s, '#f6efe4'); ell(g, x + 12 * s, y - 86 * s, 8 * s, 26 * s, '#f6efe4');
  ell(g, x - 12 * s, y - 86 * s, 4 * s, 18 * s, '#f0c8c8'); ell(g, x + 12 * s, y - 86 * s, 4 * s, 18 * s, '#f0c8c8');
  circ(g, x - 9 * s, y - 50 * s, 3.5 * s, '#222'); circ(g, x + 9 * s, y - 50 * s, 3.5 * s, '#222');
}

// 子ども部屋（夜）。bed：'sleep'（ひなたが寝ている）・'sit'（起きている）・'empty'。draw=人物（ベッドの横など）。door=0〜1 開き具合（左手前のドア）
export function kidRoom(g, { t = 0, night = 1, bed = 'sleep', drawBed = null, draw = null, door = 0, cam = 1, led = 1, star = 1, day = 0, bunny = 1 } = {}) {
  const N = night * (1 - day);
  vgrad(g, -300, -300, W + 600, H + 600, [[0, mix('#cfe0e6', '#18223a', N)], [1, mix('#b9ccd4', '#0c1222', N)]]);
  // 壁の星のシール
  const R = rng(7);
  for (let i = 0; i < 14; i++) { const x = 60 + R() * 960, y = 120 + R() * 420; poly(g, [0, 1, 2, 3, 4].flatMap(k => [[x + Math.cos(k * 1.2566 - 1.57) * 16, y + Math.sin(k * 1.2566 - 1.57) * 16], [x + Math.cos(k * 1.2566 - 0.94) * 7, y + Math.sin(k * 1.2566 - 0.94) * 7]]), mix('#f4d46a', '#5a5a3a', N * 0.6)); }
  // 窓とカーテン（右）
  fillRR(g, 700, 200, 300, 380, 6, mix('#e8f2f8', '#0e1630', N)); if (N > 0.5) { circ(g, 900, 290, 30, 'rgba(230,236,255,.75)'); glow(g, 900, 290, 120, 'rgba(200,210,255,1)', 0.25); }
  line(g, 850, 200, 850, 580, 8, mix('#ffffff', '#3a4258', N)); fillRR(g, 838, 380, 24, 16, 4, '#b8bcc4');
  fillRR(g, 660, 180, 90, 440, 10, mix('#f2c6b6', '#5a3a40', N)); fillRR(g, 950, 180, 90, 440, 10, mix('#f2c6b6', '#5a3a40', N));
  // 床
  vgrad(g, -300, 960, W + 600, 1300, [[0, mix('#c8a882', '#2a2420', N)], [1, mix('#a88a66', '#16120e', N)]]);
  fillRR(g, 300, 1250, 700, 240, 30, mix('#efe4d2', '#3a3640', N));
  // 棚と見守りカメラ（左上）
  fillRR(g, -20, 470, 300, 24, 6, mix('#b8926a', '#4a3a2c', N)); if (cam) camDevice(g, 140, 400, 0.85, { led, look: 0.4, t });
  // 常夜灯（星）
  if (star) { glow(g, 620, 870, 260, 'rgba(255,170,90,1)', 0.55 * N + 0.1); fillRR(g, 560, 900, 120, 130, 10, mix('#c49a6a', '#5a4030', N)); poly(g, [0, 1, 2, 3, 4].flatMap(k => [[620 + Math.cos(k * 1.2566 - 1.57) * 42, 860 + Math.sin(k * 1.2566 - 1.57) * 42], [620 + Math.cos(k * 1.2566 - 0.94) * 18, 860 + Math.sin(k * 1.2566 - 0.94) * 18]]), '#ffc070'); }
  // ベッド（左手前から奥へ）
  fillRR(g, 40, 860, 520, 330, 26, mix('#ffffff', '#4a5068', N)); fillRR(g, 40, 760, 40, 430, 12, mix('#ffffff', '#4a5068', N));
  fillRR(g, 70, 860, 470, 120, 30, mix('#f6f2ea', '#5a6078', N));
  fillRR(g, 100, 820, 170, 80, 36, mix('#ffffff', '#6a7088', N));
  if (bunny) rabbit(g, 300, 880, 0.8);
  if (drawBed) drawBed(g);
  if (bed !== 'sit') { g.beginPath(); g.moveTo(80, 1010); g.quadraticCurveTo(300, bed === 'sleep' ? 900 : 960, 540, 960); g.lineTo(540, 1180); g.lineTo(80, 1180); g.closePath(); g.fillStyle = mix('#ffd478', '#6a5a30', N); g.fill(); toneRect(g, 80, 1060, 460, 120, 'rgba(0,0,0,.25)', 10, 2); }
  else { fillRR(g, 200, 1000, 340, 180, 40, mix('#ffd478', '#6a5a30', N)); }
  if (draw) draw(g);
  // ドア（左手前・開くと廊下の明かり）
  if (door > 0) { g.save(); g.globalAlpha = door; poly(g, [[-40, 300], [160, 380], [160, 1300], [-40, 1460]], 'rgba(255,214,160,.9)'); glow(g, 60, 900, 500, 'rgba(255,214,160,1)', 0.35 * door); g.restore(); }
}

// 棚の見守りカメラの寄り（背景は子ども部屋の壁）
export function camShelf(g, { t = 0, led = 1, z = 1, night = 1, day = 0, look = 0 } = {}) {
  const N = night * (1 - day);
  vgrad(g, -300, -300, W + 600, H + 600, [[0, mix('#cfe0e6', '#121a2e', N)], [1, mix('#b9ccd4', '#070a14', N)]]);
  const R = rng(3); for (let i = 0; i < 8; i++) { const x = R() * 1080, y = 150 + R() * 700; circ(g, x, y, 10, mix('#f4d46a', '#3a3a2a', N * 0.6)); }
  fillRR(g, -100, 1020, 1280, 60, 10, mix('#b8926a', '#3a2c20', N)); fillRR(g, -100, 1080, 1280, 40, 0, 'rgba(0,0,0,.35)');
  camDevice(g, 540, 820, 3.0 * z, { led, look, t });
}

// 夜のリビング（ソファと掛け時計）。draw=人物
export function livingM(g, { t = 0, lamp = 0.5, clock = [1, 40], draw = null, day = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, day ? [[0, '#e2d8cc'], [1, '#a89c8e']] : [[0, '#2a2836'], [1, '#0c0b12']]);
  fillRR(g, 70, 200, 320, 440, 6, day ? '#d4e6f2' : '#0e1424'); line(g, 230, 200, 230, 640, 6, '#3a3442');
  // 掛け時計
  const cx = 680, cy = 330; circ(g, cx, cy, 86, '#2a2420'); circ(g, cx, cy, 76, day ? '#f6f2ea' : '#c8c2b8');
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; circ(g, cx + Math.sin(a) * 62, cy - Math.cos(a) * 62, 4, '#2a2420'); }
  const [hh, mm] = clock, ah = ((hh % 12) + mm / 60) / 12 * Math.PI * 2, am = mm / 60 * Math.PI * 2;
  line(g, cx, cy, cx + Math.sin(ah) * 38, cy - Math.cos(ah) * 38, 9, '#1a1614'); line(g, cx, cy, cx + Math.sin(am) * 58, cy - Math.cos(am) * 58, 5, '#1a1614');
  // 棚と写真立てと、もう1台のカメラ（伏線・絵だけ）
  fillRR(g, 840, 520, 240, 420, 8, '#5a4636'); fillRR(g, 870, 560, 60, 76, 4, '#2a2420'); fillRR(g, 878, 568, 44, 60, 2, '#d8c8b0'); camDevice(g, 1000, 600, 0.45, { led: day ? 0 : 0.8, look: -0.6, t });
  // フロアランプ
  if (lamp > 0) glow(g, 120, 760, 380, 'rgba(255,200,140,1)', 0.45 * lamp); line(g, 120, 800, 120, 1240, 8, '#8a8070'); poly(g, [[60, 800], [180, 800], [150, 720], [90, 720]], mix('#5a4a3a', '#ffd8a8', lamp));
  // ソファ
  fillRR(g, 160, 880, 860, 200, 40, '#56645a'); fillRR(g, 120, 1000, 940, 200, 40, '#4a584e'); fillRR(g, 100, 940, 90, 260, 30, '#4a584e'); fillRR(g, 990, 940, 90, 260, 30, '#4a584e');
  fillRR(g, 230, 900, 170, 140, 30, '#d6aa5a');
  if (draw) draw(g);
  // ローテーブル
  fillRR(g, 200, 1300, 700, 40, 10, '#8a6a4a'); line(g, 250, 1340, 250, 1480, 14, '#6a5038'); line(g, 850, 1340, 850, 1480, 14, '#6a5038');
  if (!day) { g.fillStyle = 'rgba(8,8,20,.28)'; g.fillRect(-300, -300, W + 600, H + 600); }
}

// 朝のダイニング（テーブル・トースト・窓の光）。draw=人物（テーブルの奥）
export function diningM(g, { t = 0, draw = null, front = null } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#ece2d4'], [1, '#c4b6a4']]);
  fillRR(g, 620, 160, 400, 460, 8, '#f6fbff'); glow(g, 820, 400, 520, 'rgba(255,248,226,1)', 0.45); line(g, 820, 160, 820, 620, 8, '#d8d0c4'); line(g, 620, 390, 1020, 390, 8, '#d8d0c4');
  fillRR(g, 40, 420, 460, 300, 10, '#f2ede4'); fillRR(g, 40, 700, 460, 30, 4, '#8a7058'); circ(g, 140, 680, 34, '#d85a48');
  // 家族のカレンダー（壁）
  fillRR(g, 560, 680, 160, 200, 6, '#fff'); fillRR(g, 560, 680, 160, 40, 6, AC); for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) fillRR(g, 572 + c * 29, 730 + r * 36, 20, 24, 3, '#eee');
  if (draw) draw(g);
  fillRR(g, -60, 1180, 1200, 70, 16, '#a07a54'); fillRR(g, -60, 1250, 1200, 700, 0, '#8a6a4a');
  ell(g, 320, 1200, 110, 26, '#fbfbf8'); fillRR(g, 260, 1172, 120, 30, 10, '#d89a52'); ell(g, 760, 1200, 110, 26, '#fbfbf8'); fillRR(g, 700, 1172, 120, 30, 10, '#d89a52');
  fillRR(g, 500, 1140, 60, 70, 12, '#5a8ad0');
  if (front) front(g);
}

// 夜勤の休憩所（物流センター）：棚・段ボール・自販機・蛍光灯
export function breakRoom(g, { t = 0, draw = null } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#2a3034'], [1, '#101416']]);
  for (let k = 0; k < 3; k++) { const x = -80 + k * 420; line(g, x, 150, x, 1100, 14, '#2c5a8a'); line(g, x + 340, 150, x + 340, 1100, 14, '#2c5a8a'); for (const y of [420, 700, 980]) { line(g, x, y, x + 340, y, 12, '#d8823a'); const R = rng(k * 9 + y); for (let b = 0; b < 3; b++) { const w = 80 + R() * 30; fillRR(g, x + 20 + b * 105, y - w * 0.8, w, w * 0.8, 4, '#b48a5a'); } } }
  fillRR(g, 760, 520, 260, 600, 12, '#e8ecf0'); fillRR(g, 790, 560, 200, 300, 6, '#cfe4ff'); glow(g, 890, 700, 300, 'rgba(200,226,255,1)', 0.4);
  fillRR(g, 200, 140, 300, 18, 6, '#eaffef'); glow(g, 350, 150, 300, 'rgba(226,255,236,1)', 0.35);
  vgrad(g, -300, 1100, W + 600, 900, [[0, '#4a4e50'], [1, '#2a2c2e']]);
  if (draw) draw(g);
}

// マンションの外廊下（夜）。door=0〜1（うちのドアの開き）・pot=植木鉢・cam=玄関のカメラ。draw=人物
export function corridorM(g, { t = 0, night = 1, door = 0, pot = 1, cam = 1, plate = '305', draw = null, wall = '#cfc8ba', doorC = '#7a6050' } = {}) {
  const N = night;
  vgrad(g, -300, -300, W + 600, H + 600, [[0, mix('#e8e2d6', '#1a2032', N)], [1, mix('#c8c0b0', '#0c1020', N)]]);
  fillRR(g, -100, 100, 1280, 1100, 0, mix(wall, '#3a3a44', N * 0.7));
  fillRR(g, 300, 260, 420, 900, 8, '#2a2420');
  g.save(); g.beginPath(); g.rect(300, 260, 420, 900); g.clip(); fillRR(g, 300, 260, 420, 900, 0, '#0a0a10');
  g.translate(300, 0); g.scale(1 - door * 0.85, 1); fillRR(g, 0, 260, 420, 900, 0, mix(doorC, '#3a2e26', N * 0.5)); line(g, 360, 700, 400, 700, 14, '#c8c8c8'); g.restore();
  fillRR(g, 760, 360, 150, 60, 6, '#f4f2ec'); text(g, plate, 835, 392, { size: 34, color: '#333', weight: 800 });
  fillRR(g, 790, 520, 60, 90, 8, '#eee');
  if (cam) camDevice(g, 840, 200, 0.6, { led: N > 0.3 ? 1 : 0, look: -0.8, t });
  fillRR(g, 280, 160, 160, 40, 8, '#f4fff8'); glow(g, 360, 180, 420, 'rgba(230,250,240,1)', 0.35 + 0.2 * N);
  vgrad(g, -300, 1160, W + 600, 800, [[0, mix('#a8a49c', '#2a2c30', N)], [1, mix('#8a8680', '#16181c', N)]]);
  if (pot) { poly(g, [[110, 1080], [250, 1080], [230, 1220], [130, 1220]], '#b4643c'); for (let i = 0; i < 6; i++) ell(g, 180 + Math.cos(i) * 40, 1030 - (i % 3) * 30, 36, 60, mix('#5a9a5a', '#2a4a2a', N * 0.5)); }
  if (draw) draw(g);
  // 手すり（手前）
  fillRR(g, -100, 1500, 1280, 40, 6, mix('#8a8e94', '#3a3e44', N)); fillRR(g, -100, 1540, 1280, 500, 0, mix('#bab4a8', '#22242a', N));
}

// 寝室：大きなベッドに3人。heads=[x…]（寝ている頭の位置）・draw=起きた人など
export function bedroomM(g, { t = 0, draw = null, lamp = 0.5 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#1e2436'], [1, '#0a0c16']]);
  fillRR(g, 680, 220, 320, 380, 6, '#0e1630'); circ(g, 900, 300, 26, 'rgba(230,236,255,.7)');
  glow(g, 980, 900, 300, 'rgba(255,170,100,1)', 0.4 * lamp); fillRR(g, 920, 880, 120, 160, 10, '#4a3a2c'); circ(g, 980, 860, 30, '#ffb070');
  fillRR(g, 40, 640, 860, 140, 20, '#4a3e34');
  fillRR(g, 40, 760, 860, 600, 30, '#5a6078');
  for (const x of [190, 470, 750]) fillRR(g, x - 100, 780, 200, 80, 34, '#6a7088');
  if (draw) draw(g);
}
// 布団（寝ている人の上にかける）
export function blanket(g, { y = 900, empty = [] } = {}) {
  g.beginPath(); g.moveTo(40, y + 40); for (let i = 0; i <= 3; i++) { const x = 40 + i * 286; g.quadraticCurveTo(x + 143, empty.includes(i) ? y + 60 : y - 30, x + 286, y + 40); } g.lineTo(900, 1360); g.lineTo(40, 1360); g.closePath(); g.fillStyle = '#7a6a3a'; g.fill(); toneRect(g, 40, y + 120, 860, 300, 'rgba(0,0,0,.25)', 10, 2);
}

// 夜の団地の公園：街灯・ベンチ・すべり台・木。police=0〜1 赤と青の光
export function parkM(g, { t = 0, draw = null, police = 0, lamp = 1 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#0c1426'], [1, '#05080e']]);
  for (let i = 0; i < 5; i++) { const x = -80 + i * 260, h = 380 + (i % 2) * 120; fillRR(g, x, 760 - h, 220, h, 4, '#151b2a'); for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if ((r * 3 + c + i) % 3 === 0) fillRR(g, x + 30 + c * 60, 760 - h + 30 + r * 70, 30, 24, 3, '#d8b866'); }
  for (let i = 0; i < 4; i++) { circ(g, 120 + i * 300, 760, 140, '#16261c'); line(g, 120 + i * 300, 780, 120 + i * 300, 900, 22, '#1a1410'); }
  vgrad(g, -300, 880, W + 600, 1100, [[0, '#2a2620'], [1, '#14120e']]);
  glow(g, 760, 1150, 620, 'rgba(240,236,210,1)', 0.35 * lamp); line(g, 800, 1200, 800, 300, 14, '#5a5e66'); fillRR(g, 700, 280, 120, 26, 6, '#5a5e66'); glow(g, 740, 300, 200, 'rgba(250,246,220,1)', 0.8 * lamp);
  fillRR(g, 80, 1040, 380, 30, 8, '#8a6a4a'); fillRR(g, 80, 960, 380, 24, 8, '#8a6a4a'); line(g, 110, 1070, 110, 1150, 10, '#3a3a40'); line(g, 430, 1070, 430, 1150, 10, '#3a3a40');
  poly(g, [[900, 760], [960, 760], [1100, 1100], [1040, 1100]], '#c8a03a');
  if (draw) draw(g);
  if (police > 0) { const k = 0.5 + 0.5 * Math.sin(t * 9); glow(g, 100, 1400, 900, 'rgba(255,40,40,1)', 0.5 * police * k); glow(g, 980, 1400, 900, 'rgba(60,90,255,1)', 0.5 * police * (1 - k)); }
}
