// 「家族カレンダー」の場面：架空の家族カレンダーアプリ「いえごよみ」（実在のアプリのロゴ・色に似せない）の月の画面・予定の詳しい画面・
//   予定の一覧・ログイン中の端末、夜のリビング、動物園の入口（大きな時計）
import { W, H, clamp, lerp, inv, ease, easeOut, rng, rr, fillRR, circ, ell, poly, line, vgrad, glow, rgba, mix, text, FONT, SERIF } from './core.js';
import { toneRect } from './noir.js';

export const CL = {
  app: '#4aa8ff', app2: '#2a86e0', soft: '#e7f2fd', bg: '#f3f5f8', text: '#17181c', sub: '#70747e', red: '#ff4b55', line: '#e3e6eb',
  mama: '#ff8fb1', papa: '#3fbf9f', fam: '#4aa8ff', ren: '#f2b33d', night: '#0b1220',
};
// 子ども（レン・5歳）。アオイ（12）は大人の close を小さめに使う
export const KIDS = {
  ren: { hair: 'messy', hairC: '#2a1c16', top: '#f2b33d', top2: '#d89a28', bottom: '#3a4a6a', shoes: '#eee', tall: 0.62, cheek: 0.35 },
};

// ---------- アプリのアイコン（青い角丸に白いカレンダー。上に家の屋根） ----------
export function appIcon(g, x, y, r) {
  fillRR(g, x - r, y - r, r * 2, r * 2, r * 0.45, CL.app);
  fillRR(g, x - r * 0.55, y - r * 0.32, r * 1.1, r * 0.9, r * 0.12, '#fff');
  poly(g, [[x - r * 0.68, y - r * 0.3], [x, y - r * 0.78], [x + r * 0.68, y - r * 0.3]], '#fff');
  for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) fillRR(g, x - r * 0.4 + i * r * 0.3, y - r * 0.08 + k * r * 0.3, r * 0.2, r * 0.18, r * 0.04, i === 2 && k === 1 ? CL.red : rgba(CL.app, 0.55));
}
// アプリの上の帯
function header(p, w, title, { back = true, sub = null } = {}) {
  fillRR(p, 0, 0, w, 140, 0, CL.app);
  if (back) text(p, '‹', 36, 72, { size: 64, color: '#fff', weight: 500 });
  text(p, title, w / 2, sub ? 56 : 72, { size: 36, color: '#fff', weight: 900 });
  if (sub) text(p, sub, w / 2, 104, { size: 24, color: 'rgba(255,255,255,.85)', weight: 700 });
}
const ringP = (p, x, y, rx, ry, k, lw = 6) => { if (k <= 0) return; p.save(); p.globalAlpha = clamp(k); p.lineWidth = lw; p.strokeStyle = CL.red; p.beginPath(); p.ellipse(x, y, rx, ry, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(k * 1.2)); p.stroke(); p.restore(); };

// ---------- 月の画面（2026年12月。1日は火曜）。events＝{日: [{s, c}]}。hi＝赤く囲む日、sel＝下に出す日の予定 ----------
export function monthView(p, w, h, { t = 9, events = {}, hi = -1, hiK = 0, sel = null, selRows = [], newDay = -1, newK = 1, today: td = 17 } = {}) {
  p.fillStyle = '#fff'; p.fillRect(0, 0, w, h);
  header(p, w, 'いえごよみ', { back: false, sub: '松井家' });
  text(p, '2026年 12月', 40, 196, { size: 40, color: CL.text, align: 'left', weight: 900 });
  // メンバーの色
  [['ママ', CL.mama], ['パパ', CL.papa], ['家族', CL.fam]].forEach(([s, c], i) => { circ(p, w - 300 + i * 100, 196, 11, c); text(p, s, w - 284 + i * 100, 197, { size: 22, color: CL.sub, align: 'left', weight: 800 }); });
  const cw = w / 7, top = 250, chh = 90;
  '日月火水木金土'.split('').forEach((d, i) => text(p, d, cw * i + cw / 2, top, { size: 24, color: i === 0 ? CL.red : i === 6 ? CL.app2 : CL.sub, weight: 800 }));
  line(p, 0, top + 24, w, top + 24, 2, CL.line);
  for (let i = 0; i < 35; i++) {
    const day = i - 1, col = i % 7, row = Math.floor(i / 7); // 12月1日＝火（i=2）
    const x = col * cw, y = top + 30 + row * chh;
    if (row > 0) line(p, 0, y, w, y, 1.5, CL.line);
    if (day < 1 || day > 31) { text(p, String(day < 1 ? 29 + i : day - 31), x + 18, y + 22, { size: 22, color: '#c8ccd3', align: 'left', weight: 700 }); continue; }
    const today = day === td;
    if (today) circ(p, x + 30, y + 22, 18, CL.app);
    text(p, String(day), x + 30, y + 23, { size: 22, color: today ? '#fff' : col === 0 ? CL.red : CL.text, weight: 800 });
    const ev = events[day] || [];
    ev.forEach((e, k) => {
      const a = e.t != null ? clamp((t - e.t) / 0.3) : 1; if (a <= 0) return;
      p.save(); p.globalAlpha = a; const ey = y + 38 + k * 26;
      fillRR(p, x + 4, ey, cw - 8, 22, 6, e.c || CL.fam);
      p.save(); p.beginPath(); p.rect(x + 6, ey, cw - 12, 22); p.clip(); text(p, e.s, x + 8, ey + 12, { size: 16, color: '#fff', align: 'left', weight: 800 }); p.restore();
      p.restore();
    });
    if (day === newDay && newK > 0) { p.save(); p.globalAlpha = clamp(newK) * (0.5 + 0.4 * Math.sin(t * 7)); fillRR(p, x + 2, y + 2, cw - 4, chh - 4, 10, 'rgba(255,75,85,.16)'); p.restore(); }
    if (day === hi) ringP(p, x + cw / 2, y + chh / 2, cw * 0.62, chh * 0.56, hiK, 6);
  }
  // 下：選んだ日の予定
  if (sel) {
    const y0 = top + 30 + 5 * chh + 12; fillRR(p, 0, y0, w, h - y0, 0, CL.bg);
    text(p, sel, 36, y0 + 28, { size: 26, color: CL.sub, align: 'left', weight: 800 });
    selRows.forEach((r, k) => {
      const a = r.t != null ? clamp((t - r.t) / 0.3) : 1; if (a <= 0) return;
      p.save(); p.globalAlpha = a; const yy = y0 + 52 + k * 88;
      fillRR(p, 24, yy, w - 48, 80, 18, '#fff'); fillRR(p, 24, yy, 14, 80, 7, r.c || CL.fam);
      text(p, r.s, 60, yy + 30, { size: 32, color: r.red ? CL.red : CL.text, align: 'left', weight: 900 });
      text(p, r.sub || '', 60, yy + 64, { size: 22, color: CL.sub, align: 'left', weight: 700 });
      p.restore();
    });
  }
}

// ---------- 予定の詳しい画面（下に 入れた人・入れた時間） ----------
export function eventDetail(p, w, h, { e = {}, authorK = 0, timeK = 0, t = 9 } = {}) {
  p.fillStyle = CL.bg; p.fillRect(0, 0, w, h);
  header(p, w, '予定');
  fillRR(p, 24, 170, w - 48, 360, 24, '#fff');
  fillRR(p, 24, 170, 16, 360, 8, e.c || CL.papa);
  text(p, e.date || '12月30日（水）', 64, 222, { size: 30, color: CL.sub, align: 'left', weight: 800 });
  text(p, e.when || '終日', w - 60, 222, { size: 28, color: CL.sub, align: 'right', weight: 800 });
  const lines = String(e.title || '').split('\n');
  lines.forEach((s, k) => text(p, s, 64, 300 + k * 72, { size: lines.length > 1 ? 54 : 58, color: e.red ? CL.red : CL.text, align: 'left', weight: 900 }));
  text(p, e.memo || 'メモなし', 64, 480, { size: 26, color: '#a0a4ad', align: 'left', weight: 700 });
  // 入れた人・入れた時間
  const row = (y, label, val, k, vc) => {
    fillRR(p, 24, y, w - 48, 110, 22, '#fff');
    if (k > 0) { p.save(); p.globalAlpha = clamp(k) * (0.6 + 0.25 * Math.sin(t * 6)); fillRR(p, 24, y, w - 48, 110, 22, 'rgba(255,75,85,.14)'); p.lineWidth = 4; p.strokeStyle = CL.red; rr(p, 24, y, w - 48, 110, 22); p.stroke(); p.restore(); }
    text(p, label, 56, y + 56, { size: 30, color: CL.sub, align: 'left', weight: 800 });
    text(p, val, w - 56, y + 56, { size: 38, color: k > 0 ? CL.red : vc || CL.text, align: 'right', weight: 900 });
  };
  row(560, '入れた人', e.author || 'パパ', authorK);
  if (e.author !== 'ママ') { circ(p, w - 56 - 36 * (e.author || 'パパ').length - 46, 615, 26, CL.papa); text(p, 'パ', w - 56 - 36 * (e.author || 'パパ').length - 46, 617, { size: 26, color: '#fff', weight: 900 }); }
  row(690, '入れた時間', e.created || '12月17日 午前2:14', timeK);
}

// ---------- 予定の一覧（入れた人と時間つき）。rows＝[{date, s, who, at, c, t}]。hi＝光らせる行 ----------
export function eventList(p, w, h, { t = 9, rows = [], hi = -1, hiK = 1, scroll = 0, title = 'パパが入れた予定', sub = null } = {}) {
  p.fillStyle = CL.bg; p.fillRect(0, 0, w, h);
  let y = 170 - scroll;
  rows.forEach((r, i) => {
    const a = r.t != null ? clamp((t - r.t) / 0.25) : 1; if (a <= 0) { y += 140; return; }
    p.save(); p.globalAlpha = a; p.translate(0, (1 - a) * 20);
    if (i === hi && hiK > 0) { p.save(); p.globalAlpha *= clamp(hiK) * (0.45 + 0.3 * Math.sin(t * 6)); fillRR(p, 12, y - 10, w - 24, 144, 26, CL.red); p.restore(); }
    fillRR(p, 24, y, w - 48, 124, 22, '#fff'); fillRR(p, 24, y, 14, 124, 7, r.c || CL.papa);
    text(p, r.date, 62, y + 36, { size: 26, color: CL.sub, align: 'left', weight: 800 });
    text(p, r.s, 62, y + 84, { size: 38, color: r.red ? CL.red : CL.text, align: 'left', weight: 900 });
    text(p, `${r.who || 'パパ'}・${r.at || '午前2:14'}`, w - 50, y + 36, { size: 24, color: (r.at || '').startsWith('午前') ? CL.red : CL.sub, align: 'right', weight: 800 });
    p.restore(); y += 140;
  });
  header(p, w, title, { sub });
}

// ---------- ログイン中の端末。hi＝光らせる行 ----------
export function deviceList(p, w, h, { t = 9, hi = -1, hiK = 0, last = '今日 午前2:14' } = {}) {
  p.fillStyle = CL.bg; p.fillRect(0, 0, w, h);
  header(p, w, 'ログイン中の端末');
  text(p, 'パパ（松井ダイスケ）のアカウント', 40, 200, { size: 28, color: CL.sub, align: 'left', weight: 800 });
  const rows = [['ダイスケのスマホ', '今日 午前7:02', false], ['古いスマホ', `最後の利用　${last}`, true]];
  rows.forEach(([nm, sub, old], i) => {
    const y = 240 + i * 170; const a = clamp((t - i * 0.25) / 0.3); if (a <= 0) return;
    p.save(); p.globalAlpha = a;
    fillRR(p, 24, y, w - 48, 150, 24, '#fff');
    if (i === hi && hiK > 0) { p.save(); p.globalAlpha *= clamp(hiK) * (0.6 + 0.25 * Math.sin(t * 6)); fillRR(p, 24, y, w - 48, 150, 24, 'rgba(255,75,85,.12)'); p.lineWidth = 5; p.strokeStyle = CL.red; rr(p, 24, y, w - 48, 150, 24); p.stroke(); p.restore(); }
    // スマホの絵
    fillRR(p, 60, y + 30, 54, 92, 10, old ? '#8a8e96' : '#2a2e36'); fillRR(p, 66, y + 38, 42, 72, 6, old ? '#c8ccd2' : '#6aa8e8');
    if (old) line(p, 70, y + 50, 100, y + 96, 3, 'rgba(60,60,60,.6)');
    text(p, nm, 140, y + 56, { size: 38, color: CL.text, align: 'left', weight: 900 });
    text(p, sub, 140, y + 106, { size: 28, color: old && i === hi && hiK > 0 ? CL.red : CL.sub, align: 'left', weight: 800 });
    p.restore();
  });
}

// ---------- 夜のリビング（スマホの充電・カウンター。時計 2:14） ----------
export function livingNight(g, { t = 0, clock = '2:14', glowA = 1, chargeK = 1 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#121a2a'], [1, '#05070c']]);
  // 窓（街灯の青）
  fillRR(g, 90, 160, 420, 560, 8, '#0f1828'); vgrad(g, 100, 170, 400, 540, [[0, 'rgba(120,150,210,.22)'], [1, 'rgba(60,80,120,.05)']]);
  line(g, 300, 160, 300, 720, 8, '#1c2436'); line(g, 90, 440, 510, 440, 8, '#1c2436');
  // 壁の時計（デジタル）
  fillRR(g, 640, 260, 320, 130, 16, '#0a0d14'); g.save(); g.shadowColor = 'rgba(120,180,255,.8)'; g.shadowBlur = 20; text(g, clock, 800, 328, { size: 84, color: '#9cc8ff', weight: 700, font: '"DejaVu Sans Mono", monospace' }); g.restore();
  // カウンター
  fillRR(g, -40, 960, W + 80, 60, 6, '#2a2a30'); vgrad(g, -40, 1020, W + 80, 960, [[0, '#1a1a20'], [1, '#08080c']]);
  // 充電中のスマホ
  if (chargeK > 0) {
    g.save(); g.globalAlpha = chargeK; fillRR(g, 560, 910, 150, 60, 10, '#0c0e14'); circ(g, 690, 940, 6, '#3fdc7a'); line(g, 710, 940, 900, 990, 5, '#e8e8ea'); g.restore();
  }
  if (glowA > 0) glow(g, 640, 940, 300, 'rgba(110,160,255,1)', 0.12 * glowA);
}

// ---------- 動物園の入口（昼。大きな時計の柱・アーチ・木） ----------
export function zooGate(g, { t = 0, dim = 0, clock = 10 } = {}) {
  vgrad(g, -300, -300, W + 600, 1300, [[0, mix('#9cc8ec', '#4a5a70', dim)], [1, mix('#dfeef6', '#6a7480', dim)]]);
  // 遠くの木
  for (let i = 0; i < 9; i++) { const x = i * 140 - 40, y = 820 + (i % 3) * 20; ell(g, x, y, 120, 110, mix(i % 2 ? '#6a9a5a' : '#5a8a4c', '#2a3a2a', dim)); }
  // アーチ
  const ac = mix('#e8dcc4', '#5a5448', dim);
  fillRR(g, 60, 520, 80, 520, 10, ac); fillRR(g, 940, 520, 80, 520, 10, ac);
  fillRR(g, 40, 440, 1000, 120, 20, mix('#3a7a5a', '#1a3020', dim));
  text(g, 'みどりが丘 動物公園', 540, 500, { size: 58, color: mix('#fff8e8', '#999', dim), weight: 900 });
  // 動物の飾り（ゾウ・キリンの影絵）
  ell(g, 200, 420, 70, 46, ac); circ(g, 140, 410, 34, ac); line(g, 112, 420, 100, 470, 14, ac);
  line(g, 880, 440, 900, 330, 18, ac); ell(g, 905, 320, 30, 18, ac); ell(g, 860, 430, 50, 34, ac);
  // 地面
  vgrad(g, -300, 1040, W + 600, 1200, [[0, mix('#d8ccb4', '#4a463e', dim)], [1, mix('#b8aa90', '#2a2824', dim)]]);
  for (let i = 0; i < 7; i++) line(g, -100 + i * 200, 1040, -400 + i * 300, H + 300, 3, 'rgba(120,100,70,.18)');
  // 大きな時計の柱（右手前。看板にかからない高さ）
  const cx = 915, cy = 760, cr = 92;
  fillRR(g, cx - 15, cy, 30, 1120 - cy, 6, mix('#4a4a50', '#222', dim));
  circ(g, cx, cy, cr, mix('#f4f0e6', '#666', dim)); g.lineWidth = 10; g.strokeStyle = mix('#3a3a40', '#222', dim); g.beginPath(); g.arc(cx, cy, cr, 0, Math.PI * 2); g.stroke();
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; line(g, cx + Math.sin(a) * cr * 0.8, cy - Math.cos(a) * cr * 0.8, cx + Math.sin(a) * cr * 0.9, cy - Math.cos(a) * cr * 0.9, 5, '#3a3a40'); }
  const ha = (clock % 12) / 12 * Math.PI * 2, ma = (clock % 1) * Math.PI * 2;
  line(g, cx, cy, cx + Math.sin(ha) * cr * 0.5, cy - Math.cos(ha) * cr * 0.5, 9, '#222'); line(g, cx, cy, cx + Math.sin(ma) * cr * 0.76, cy - Math.cos(ma) * cr * 0.76, 6, '#222');
  if (dim > 0) { g.fillStyle = `rgba(10,12,20,${dim * 0.35})`; g.fillRect(-300, -300, W + 600, H + 600); }
}

// ---------- 遠くの人ごみ（入口の前を行き交う影） ----------
export function crowd(g, t, { n = 10, y = 1120, a = 0.55, seed = 3 } = {}) {
  const R = rng(seed); g.save(); g.globalAlpha = a;
  for (let i = 0; i < n; i++) {
    const sp = (R() - 0.5) * 60, x = ((R() * 1300 + t * sp) % 1300 + 1300) % 1300 - 110, s = 0.55 + R() * 0.25, c = mix('#5a5a68', '#8a8070', R());
    fillRR(g, x - 30 * s, y - 230 * s, 60 * s, 150 * s, 24 * s, c); circ(g, x, y - 260 * s, 30 * s, c); fillRR(g, x - 22 * s, y - 90 * s, 44 * s, 90 * s, 10 * s, mix(c, '#222', 0.4));
  }
  g.restore();
}

// ---------- 第2話：冬の昼の公園（ベンチ・葉の落ちた木・すべり台）。アオイと会うのは外だけ ----------
export function parkDay(g, { t = 0, dim = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, 1400, [[0, mix('#b8cce0', '#4a5466', dim)], [1, mix('#e8eef2', '#707680', dim)]]);
  // 遠くの団地
  for (let i = 0; i < 4; i++) { const x = -60 + i * 300, h = 260 + (i % 2) * 80; fillRR(g, x, 860 - h, 240, h, 4, mix('#c8ccd2', '#555a62', dim)); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) fillRR(g, x + 22 + c * 55, 860 - h + 30 + r * 60, 30, 26, 3, mix('#9aa4b0', '#3a3e46', dim)); }
  // 葉の落ちた木
  const tc = mix('#5a4a3e', '#2a2420', dim);
  for (const [x, s] of [[150, 1], [930, 1.15], [600, 0.7]]) {
    line(g, x, 1060, x, 1060 - 520 * s, 22 * s, tc);
    for (let k = 0; k < 5; k++) { const y = 1060 - (240 + k * 60) * s, d = (k % 2 ? 1 : -1) * (90 + k * 14) * s; line(g, x, y, x + d, y - 120 * s, 9 * s, tc); line(g, x + d * 0.6, y - 70 * s, x + d * 0.9, y - 190 * s, 5 * s, tc); }
  }
  // すべり台（左奥）
  const sc = mix('#d2564a', '#4a2622', dim);
  line(g, 300, 1040, 300, 820, 10, mix('#8a8a92', '#333', dim)); line(g, 380, 1040, 380, 820, 10, mix('#8a8a92', '#333', dim)); fillRR(g, 290, 810, 100, 22, 6, sc);
  poly(g, [[390, 812], [520, 1030], [500, 1046], [372, 834]], sc);
  // 地面
  vgrad(g, -300, 1040, W + 600, 1200, [[0, mix('#c8b89a', '#4a443a', dim)], [1, mix('#a89878', '#24221e', dim)]]);
  // ベンチ（手前）
  const bc = mix('#7a5a3e', '#2e241a', dim);
  for (let k = 0; k < 3; k++) fillRR(g, 120, 1110 + k * 34, 840, 22, 6, bc);
  fillRR(g, 160, 1200, 20, 120, 4, '#2a2a2e'); fillRR(g, 900, 1200, 20, 120, 4, '#2a2a2e');
  if (dim > 0) { g.fillStyle = `rgba(10,12,20,${dim * 0.3})`; g.fillRect(-300, -300, W + 600, H + 600); }
}

// ---------- 第2話：夜の台所のテーブル（つり下げの灯りだけ） ----------
export function kitchenNight(g, { t = 0, lamp = 1 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#1c1a1e'], [1, '#08080a']]);
  // 窓（夜）
  fillRR(g, 80, 180, 360, 300, 6, '#141c2a'); line(g, 260, 180, 260, 480, 6, '#0c0c10'); line(g, 80, 330, 440, 330, 6, '#0c0c10');
  for (let i = 0; i < 4; i++) fillRR(g, 600 + i * 110, 300, 90, 30, 6, '#3a342e');
  // つり下げの灯り
  line(g, 540, -300, 540, 120, 4, '#111'); poly(g, [[470, 170], [610, 170], [580, 110], [500, 110]], '#2a2620');
  g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 540, 200, 720, 'rgba(255,200,140,1)', 0.22 * lamp); g.restore();
  // テーブル
  fillRR(g, -60, 1000, W + 120, 70, 8, '#5a4636'); vgrad(g, -60, 1070, W + 120, 900, [[0, '#2a2018'], [1, '#0c0a08']]);
  // 湯のみ2つ（冷めている）
  fillRR(g, 250, 940, 70, 70, 12, '#c8c0b0'); fillRR(g, 760, 940, 70, 70, 12, '#c8c0b0');
}

// ---------- 第3話：夜のベランダ（手すり・向かいの建物の灯り） ----------
export function balconyNight(g, { t = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#0a1020'], [0.6, '#1a2338'], [1, '#0a0c14']]);
  const R = rng(5);
  for (let i = 0; i < 5; i++) {
    const x = -80 + i * 250, h = 420 + R() * 320; fillRR(g, x, 1080 - h, 210, h, 4, i % 2 ? '#121a2c' : '#0e1524');
    for (let r = 0; r < Math.floor(h / 70) - 1; r++) for (let c = 0; c < 4; c++) fillRR(g, x + 20 + c * 46, 1080 - h + 30 + r * 70, 28, 34, 3, R() < 0.16 ? '#e8c88a' : '#1c2740');
  }
  circ(g, 860, 190, 46, '#e8e6d8'); glow(g, 860, 190, 260, 'rgba(200,210,255,1)', 0.18);
  for (let x = -40; x < W + 80; x += 62) line(g, x, 1040, x, 1500, 12, '#3a4254');
  fillRR(g, -100, 1016, W + 200, 34, 8, '#4a5468'); vgrad(g, -300, 1480, W + 600, 700, [[0, '#1a1e28'], [1, '#08090d']]);
}

// ---------- 引っ越しの段ボール（マジックの字）。x,y＝左上 ----------
export function moveBox(g, x, y, w, h, { s = '', c = '#c49a6a' } = {}) {
  fillRR(g, x, y, w, h, 4, c); vgrad(g, x, y, w, h, [[0, 'rgba(255,255,255,.12)'], [1, 'rgba(60,30,10,.28)']]);
  fillRR(g, x + w * 0.42, y, w * 0.16, h * 0.34, 0, 'rgba(232,212,170,.75)'); line(g, x, y + 3, x + w, y + 3, 4, 'rgba(90,55,25,.5)');
  if (s) text(g, s, x + w / 2, y + h * 0.66, { size: Math.min(h * 0.24, w / (s.length + 1)), color: '#2a2018', weight: 900 });
}
// ---------- エリカの部屋（昼。段ボールが天井まで・低いテーブル）。env＝テーブルの封筒 ----------
export function boxRoom(g, { dim = 0, table = 1, env = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, 1400, [[0, mix('#d8d0c4', '#4a4640', dim)], [1, mix('#c0b4a2', '#35312c', dim)]]);
  // 窓（白いカーテン・冬の光）
  fillRR(g, 400, 180, 320, 520, 6, mix('#f4f6f4', '#7a808a', dim)); line(g, 560, 180, 560, 700, 8, mix('#c8c0b4', '#444', dim));
  poly(g, [[380, 160], [470, 160], [430, 740], [380, 740]], mix('#ece6da', '#5a564e', dim)); poly(g, [[650, 160], [740, 160], [740, 740], [690, 740]], mix('#ece6da', '#5a564e', dim));
  glow(g, 560, 440, 620, 'rgba(255,250,235,1)', 0.16 * (1 - dim));
  // 床
  vgrad(g, -300, 1060, W + 600, 1200, [[0, mix('#b08e68', '#3a2e22', dim)], [1, mix('#8a6a4a', '#1e1812', dim)]]);
  for (let i = 0; i < 6; i++) line(g, -300, 1100 + i * 110, W + 300, 1100 + i * 110, 3, 'rgba(70,45,25,.25)');
  // 段ボール（左右に積む）
  const cs = ['#c49a6a', '#b98e5e', '#cda676'];
  const L = ['アオイ 冬服', '本', 'アオイ 夏服', '学校', '台所'], Rr = ['アオイ くつ', 'ピアノ 楽譜', 'タオル', 'アオイ 本', '食器'];
  for (let k = 0; k < 5; k++) { moveBox(g, -30 + (k % 2) * 14, 860 - k * 196, 350, 192, { s: L[k], c: cs[k % 3] }); moveBox(g, 770 - (k % 2) * 16, 860 - k * 196, 350, 192, { s: Rr[k], c: cs[(k + 1) % 3] }); }
  if (dim > 0) { g.fillStyle = `rgba(10,10,14,${dim * 0.3})`; g.fillRect(-300, -300, W + 600, H + 600); }
  if (table) {
    fillRR(g, 200, 1090, 680, 44, 10, '#7a5638'); fillRR(g, 240, 1134, 34, 180, 4, '#4e3522'); fillRR(g, 806, 1134, 34, 180, 4, '#4e3522');
    if (env > 0) { g.save(); g.globalAlpha = clamp(env); poly(g, [[440, 1060], [660, 1060], [690, 1094], [410, 1094]], '#fbf8ee'); g.restore(); }
  }
}
// ---------- テーブルの上の封筒（表に名前） ----------
export function nameEnvelope(g, { name = 'チカさんへ', k = 1 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#8a6444'], [1, '#4e3522']]);
  for (let i = 0; i < 9; i++) line(g, -300, 60 + i * 230, W + 300, 90 + i * 230, 5, 'rgba(50,28,12,.22)');
  g.save(); g.translate(540, 700); g.rotate(-0.05); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 40; g.shadowOffsetY = 16;
  fillRR(g, -380, -250, 760, 500, 8, '#fbf8ee'); g.shadowColor = 'transparent';
  poly(g, [[-380, -250], [380, -250], [0, -40]], '#efe9da'); line(g, -380, -250, 0, -40, 3, 'rgba(120,100,70,.35)'); line(g, 380, -250, 0, -40, 3, 'rgba(120,100,70,.35)');
  text(g, name, 0, 90, { size: 104, color: '#24324e', weight: 700, font: SERIF, alpha: clamp(k) });
  g.restore();
}
// ---------- 荷物の送り状（引っ越しの段ボールに貼った紙）。hiK＝届け先を赤で囲む ----------
export function boxLabel(g, { hiK = 0, t = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#c49a6a'], [1, '#8a6238']]);
  fillRR(g, 450, -300, 180, 560, 0, 'rgba(232,212,170,.6)');
  text(g, 'アオイ　冬服', 540, 350, { size: 96, color: '#2a2018', weight: 900 });
  g.save(); g.translate(540, 770); g.rotate(0.025); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 24;
  fillRR(g, -410, -300, 820, 600, 8, '#fff'); g.shadowColor = 'transparent';
  fillRR(g, -410, -300, 820, 76, 8, CL.app2); text(g, 'お引っ越し便　12月30日着', 0, -260, { size: 38, color: '#fff', weight: 900 });
  text(g, '届け先', -370, -165, { size: 32, color: CL.sub, align: 'left' });
  text(g, 'みどりが丘 2丁目 8-3', -370, -95, { size: 48, color: CL.text, align: 'left', weight: 900 });
  text(g, '松井ダイスケ 様', -370, -10, { size: 66, color: CL.text, align: 'left', weight: 900 });
  line(g, -380, 70, 380, 70, 3, CL.line);
  text(g, '送り主', -370, 120, { size: 32, color: CL.sub, align: 'left' }); text(g, '森下エリカ', -370, 190, { size: 48, color: CL.text, align: 'left', weight: 800 });
  if (hiK > 0) { g.save(); g.globalAlpha = clamp(hiK) * (0.8 + 0.2 * Math.sin(t * 6)); g.lineWidth = 9; g.strokeStyle = CL.red; rr(g, -396, -204, 792, 256, 18); g.stroke(); g.restore(); }
  g.restore();
}
// ---------- 宿の予約の画面（架空の宿）。hiK＝人数を光らせる ----------
export function innBooking(p, w, h, { hiK = 0, t = 0 } = {}) {
  p.fillStyle = CL.bg; p.fillRect(0, 0, w, h);
  fillRR(p, 0, 0, w, 140, 0, '#8a4a3a'); text(p, '宿のご予約', w / 2, 72, { size: 38, color: '#fff', weight: 900 });
  // 宿の絵（山・湯けむり・赤いのれん）
  p.save(); p.beginPath(); p.rect(24, 164, w - 48, 270); p.clip(); vgrad(p, 24, 164, w - 48, 270, [[0, '#2a3450'], [1, '#6a6478']]);
  poly(p, [[24, 380], [230, 210], [420, 370], [600, 230], [w, 400], [w, 440], [24, 440]], '#1e2638');
  fillRR(p, 200, 300, w - 400, 140, 4, '#4a3426'); poly(p, [[170, 306], [w - 170, 306], [w - 230, 254], [230, 254]], '#241c1a');
  for (let i = 0; i < 6; i++) fillRR(p, 222 + i * 56, 330, 40, 50, 3, '#ffd28a'); fillRR(p, w / 2 - 60, 376, 120, 40, 2, '#b8323a');
  for (let i = 0; i < 3; i++) ell(p, 170 + i * 210, 250 - i * 14, 60, 20, 'rgba(255,255,255,.16)'); p.restore();
  text(p, '湯の宿 こもれび', 40, 480, { size: 46, color: CL.text, align: 'left', weight: 900 });
  const row = (y, a, b, hi) => {
    fillRR(p, 24, y, w - 48, 112, 20, '#fff');
    if (hi && hiK > 0) { p.save(); p.globalAlpha = clamp(hiK) * (0.7 + 0.25 * Math.sin(t * 6)); fillRR(p, 24, y, w - 48, 112, 20, 'rgba(255,75,85,.14)'); p.lineWidth = 6; p.strokeStyle = CL.red; rr(p, 24, y, w - 48, 112, 20); p.stroke(); p.restore(); }
    text(p, a, 56, y + 57, { size: 30, color: CL.sub, align: 'left' }); text(p, b, w - 56, y + 57, { size: 40, color: hi && hiK > 0 ? CL.red : CL.text, align: 'right', weight: 900 });
  };
  row(530, '宿泊日', '12月30日（水）'); row(656, '人数', '大人2人・子ども2人', true); row(782, '予約した日', '11月3日');
}
// ---------- 予定を消す確認（予定の画面の上に出す）。k＝確認、done＝消えた ----------
export function deleteAsk(p, w, h, { k = 0, press = 0, done = 0, title = '' } = {}) {
  if (k > 0 && done <= 0) {
    p.save(); p.globalAlpha = clamp(k); p.fillStyle = 'rgba(10,12,18,.55)'; p.fillRect(0, 0, w, h);
    fillRR(p, 70, 300, w - 140, 370, 30, '#fff'); text(p, 'この予定を消しますか？', w / 2, 372, { size: 40, color: CL.text, weight: 900 });
    text(p, title, w / 2, 442, { size: 32, color: CL.sub }); text(p, '共有している全員の画面から消えます', w / 2, 496, { size: 26, color: CL.sub, weight: 700 });
    fillRR(p, 100, 556, 270, 84, 20, '#e8ebf0'); text(p, 'やめる', 235, 599, { size: 34, color: CL.text });
    fillRR(p, w - 370, 556, 270, 84, 20, press > 0 ? '#c02a34' : CL.red); text(p, '消す', w - 235, 599, { size: 36, color: '#fff', weight: 900 }); p.restore();
  }
}
