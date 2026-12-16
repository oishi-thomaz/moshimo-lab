// 「母子手帳」の場面：架空の母子手帳アプリ「すくすく手帳」（実在のアプリのロゴ・色に似せない）の記録の画面、
//   昔の写真（畳の部屋・お風呂・公園・ごはん。白いふち・右下にオレンジの日付）、共有メンバー、記録の詳しい画面、朝6時の寝室、保育園の帰り道の写真
import { W, H, clamp, lerp, inv, ease, easeOut, rng, rr, fillRR, circ, ell, poly, line, vgrad, glow, rgba, mix, text, FONT, SERIF } from './core.js';
import { toneRect } from './noir.js';
import { kid, kidFig } from './ichisets.js';

export const BS = {
  app: '#35d07f', app2: '#22a862', soft: '#e6f7ec', orange: '#ff8a2a', ui: '#ffffff', bg: '#f2f5f1', text: '#17181c', sub: '#70747e',
  red: '#ff4b55', line: '#e6e9e4', night: '#0b1220',
};
// 3歳の子（こはる・33年前のナオ）。顔は同じ。服と ほくろ だけが違う
export const KIDS = {
  koharu: { hair: 'bob', hairC: '#2a1c16', top: '#f4c6d2', top2: '#e8aabb', bottom: '#4a5a7a', shoes: '#eee', tall: 0.6, cheek: 0.4, collar: '#fff' },
  nao3: { hair: 'bob', hairC: '#2a1c16', top: '#c8323a', top2: '#a82830', bottom: '#4a4a5a', shoes: '#eee', tall: 0.6, cheek: 0.4 },
};

// ---------- アプリのアイコン（緑の角丸に白い双葉） ----------
export function appIcon(g, x, y, r) {
  fillRR(g, x - r, y - r, r * 2, r * 2, r * 0.45, BS.app);
  line(g, x, y + r * 0.55, x, y - r * 0.05, r * 0.13, '#fff');
  ell(g, x - r * 0.32, y - r * 0.2, r * 0.36, r * 0.2, '#fff', -0.5); ell(g, x + r * 0.32, y - r * 0.28, r * 0.38, r * 0.21, '#fff', 0.5);
}

// ---------- 3歳の子の顔（ほくろ付き） ----------
export function kidFace(g, P, { x = 540, y = 760, s = 3.2, mole = false, ...o } = {}) {
  kid(g, P, { x, y, s, ...o });
  if (mole) { const r = 66 * s; circ(g, x - r * 0.7, y + r * 0.62, Math.max(1.5, r * 0.06), '#3a2420'); }
}

// ---------- 昔の写真（w×h に描く）。scene＝'tatami'|'bath'|'park'|'meal'。stamp＝右下のオレンジの日付 ----------
// border＝白いふち（紙の写真を撮り直したもの）、mole＝耳の下のほくろ、hiMole・hiStamp・hiBorder 0..1＝赤く囲む、old＝色あせ 0..1
export function oldPhoto(p, w, h, { scene = 'tatami', stamp = "'93 12 15", P = KIDS.nao3, mole = true, border = true, old = 1, hiMole = 0, hiStamp = 0, hiBorder = 0, look = 0, mouth = 'smile', eyes = 'normal' } = {}) {
  p.save();
  const m = border ? Math.round(Math.min(w, h) * 0.045) : 0;
  if (border) fillRR(p, 0, 0, w, h, 4, '#f6f2ea');
  p.save(); p.beginPath(); p.rect(m, m, w - m * 2, h - m * 2); p.clip(); p.translate(m, m);
  const iw = w - m * 2, ih = h - m * 2;
  // 背景
  if (scene === 'tatami') {
    vgrad(p, 0, 0, iw, ih * 0.62, [[0, '#d8c8a4'], [1, '#c8b48c']]);
    for (let i = 1; i < 4; i++) line(p, iw * i / 4, 0, iw * i / 4, ih * 0.62, Math.max(1, iw * 0.004), 'rgba(120,90,50,.25)');
    vgrad(p, 0, ih * 0.62, iw, ih * 0.38, [[0, '#b8b070'], [1, '#9a9050']]);
    for (let i = 0; i < 6; i++) line(p, 0, ih * (0.62 + i * 0.07), iw, ih * (0.62 + i * 0.07), Math.max(1, iw * 0.003), 'rgba(80,70,30,.25)');
    line(p, iw * 0.5, ih * 0.62, iw * 0.5, ih, Math.max(2, iw * 0.012), '#3a3a28');
    // ブラウン管のテレビ（左）
    fillRR(p, iw * 0.02, ih * 0.36, iw * 0.3, ih * 0.27, iw * 0.02, '#6a5a48'); fillRR(p, iw * 0.04, ih * 0.38, iw * 0.2, ih * 0.2, iw * 0.03, '#2a3030');
    vgrad(p, iw * 0.05, ih * 0.39, iw * 0.18, ih * 0.18, [[0, 'rgba(160,190,200,.35)'], [1, 'rgba(40,60,70,.2)']]);
    for (let k = 0; k < 3; k++) circ(p, iw * 0.28, ih * (0.42 + k * 0.05), iw * 0.012, '#2a2420');
    line(p, iw * 0.12, ih * 0.36, iw * 0.06, ih * 0.24, Math.max(1, iw * 0.005), '#444'); line(p, iw * 0.2, ih * 0.36, iw * 0.27, ih * 0.25, Math.max(1, iw * 0.005), '#444');
    fillRR(p, 0, ih * 0.62, iw * 0.34, ih * 0.06, 2, '#5a4430');
    // カレンダー（右の壁）
    fillRR(p, iw * 0.74, ih * 0.06, iw * 0.2, ih * 0.26, 3, '#fbf8f0'); fillRR(p, iw * 0.74, ih * 0.06, iw * 0.2, ih * 0.06, 3, '#c8323a');
    text(p, '12', iw * 0.84, ih * 0.17, { size: Math.max(8, iw * 0.06), color: '#333', weight: 900 });
    for (let r2 = 0; r2 < 4; r2++) for (let c = 0; c < 5; c++) circ(p, iw * (0.77 + c * 0.035), ih * (0.22 + r2 * 0.025), Math.max(0.6, iw * 0.004), '#888');
  } else if (scene === 'bath') {
    p.fillStyle = '#8cc0d0'; p.fillRect(0, 0, iw, ih);
    for (let x = 0; x < iw; x += iw / 9) line(p, x, 0, x, ih * 0.7, Math.max(1, iw * 0.003), 'rgba(255,255,255,.4)');
    for (let y = 0; y < ih * 0.7; y += iw / 9) line(p, 0, y, iw, y, Math.max(1, iw * 0.003), 'rgba(255,255,255,.4)');
    fillRR(p, -iw * 0.05, ih * 0.7, iw * 1.1, ih * 0.4, iw * 0.04, '#e8eef0'); fillRR(p, -iw * 0.05, ih * 0.7, iw * 1.1, ih * 0.04, 4, '#cfd8dc');
    for (let i = 0; i < 6; i++) glow(p, iw * (0.15 + i * 0.15), ih * (0.2 + (i % 2) * 0.15), iw * 0.18, 'rgba(255,255,255,1)', 0.18);
  } else if (scene === 'park') {
    vgrad(p, 0, 0, iw, ih * 0.6, [[0, '#a8c8e0'], [1, '#d8e4e8']]);
    vgrad(p, 0, ih * 0.6, iw, ih * 0.4, [[0, '#c8b088'], [1, '#a89068']]);
    // すべり台
    line(p, iw * 0.72, ih * 0.62, iw * 0.95, ih * 0.3, Math.max(2, iw * 0.03), '#d84a3a'); line(p, iw * 0.95, ih * 0.3, iw * 0.95, ih * 0.62, Math.max(2, iw * 0.015), '#888');
    for (let i = 0; i < 4; i++) ell(p, iw * (0.05 + i * 0.12), ih * 0.55, iw * 0.08, ih * 0.06, '#6a8a5a');
  } else { // meal
    vgrad(p, 0, 0, iw, ih, [[0, '#d0bc98'], [1, '#b8a07a']]);
    ell(p, iw * 0.5, ih * 0.96, iw * 0.7, ih * 0.2, '#6a4a30');
    ell(p, iw * 0.3, ih * 0.88, iw * 0.08, ih * 0.04, '#f4f0e8'); ell(p, iw * 0.7, ih * 0.9, iw * 0.09, ih * 0.04, '#e8d8b8');
  }
  // 子ども
  const s = ih / (66 * 6.2), kx = iw * (scene === 'tatami' ? 0.56 : 0.5), ky = ih * 0.43;
  kidFace(p, P, { x: kx, y: ky, s, mole, eyes, mouth, look, lightFrom: 'left' });
  if (scene === 'bath') { for (const sd of [-1, 1]) circ(p, kx + sd * 66 * s * 0.6, ky - 66 * s * 0.9, 66 * s * 0.12, 'rgba(255,255,255,.5)'); fillRR(p, -iw * 0.05, ih * 0.78, iw * 1.1, ih * 0.3, iw * 0.04, 'rgba(160,210,230,.85)'); }
  if (scene === 'meal') { fillRR(p, kx - 66 * s * 0.25, ky + 66 * s * 1.6, 66 * s * 0.5, 66 * s * 0.12, 4, '#c08040'); }
  // 色あせ（オレンジがかったフィルム）
  if (old > 0) {
    p.save(); p.globalCompositeOperation = 'multiply'; p.fillStyle = rgba('#f0b070', 0.42 * old); p.fillRect(0, 0, iw, ih); p.restore();
    p.save(); p.globalCompositeOperation = 'screen'; p.fillStyle = rgba('#402818', 0.25 * old); p.fillRect(0, 0, iw, ih); p.restore();
    const gr = p.createRadialGradient(iw / 2, ih / 2, Math.min(iw, ih) * 0.3, iw / 2, ih / 2, Math.max(iw, ih) * 0.75); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(40,20,0,${0.4 * old})`); p.fillStyle = gr; p.fillRect(0, 0, iw, ih);
  }
  // 日付（オレンジの数字）
  if (stamp) { const fs = Math.max(9, iw * 0.06); p.save(); p.shadowColor = 'rgba(255,120,30,.9)'; p.shadowBlur = fs * 0.4; text(p, stamp, iw * 0.95, ih * 0.93, { size: fs, color: '#ff9a3a', align: 'right', weight: 800, font: '"DejaVu Sans Mono", monospace' }); p.restore(); }
  p.restore();
  // 赤い丸
  const ring = (cx, cy, rx, ry, k) => { if (k <= 0) return; p.save(); p.globalAlpha = clamp(k); p.lineWidth = Math.max(3, w * 0.012); p.strokeStyle = BS.red; p.beginPath(); p.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2 * clamp(k * 1.2)); p.stroke(); p.restore(); };
  const r = 66 * s;
  ring(m + kx - r * 0.7, m + ky + r * 0.62, r * 0.3, r * 0.26, hiMole);
  ring(m + iw * 0.8, m + ih * 0.93, iw * 0.2, ih * 0.06, hiStamp);
  if (hiBorder > 0) { p.save(); p.globalAlpha = clamp(hiBorder) * (0.6 + 0.3 * Math.sin(hiBorder * 20)); p.lineWidth = Math.max(4, w * 0.014); p.strokeStyle = BS.red; rr(p, 2, 2, w - 4, h - 4, 6); p.stroke(); p.restore(); }
  p.restore();
}

// ---------- 保育園の帰り道の写真（遠くから。電柱のかげ） ----------
export function nowPhoto(p, w, h, { P = KIDS.koharu, mom = null, figureFn = null } = {}) {
  vgrad(p, 0, 0, w, h * 0.55, [[0, '#f0b890'], [1, '#e8c8b0']]);
  // 家並み
  for (let i = 0; i < 5; i++) { fillRR(p, w * (i * 0.22 - 0.05), h * (0.2 + (i % 2) * 0.06), w * 0.2, h * 0.4, 4, mix('#8a8078', '#b0a090', i / 5)); poly(p, [[w * (i * 0.22 - 0.07), h * (0.2 + (i % 2) * 0.06)], [w * (i * 0.22 + 0.05), h * (0.1 + (i % 2) * 0.06)], [w * (i * 0.22 + 0.17), h * (0.2 + (i % 2) * 0.06)]], '#5a4a48'); }
  vgrad(p, 0, h * 0.55, w, h * 0.45, [[0, '#8a8a8e'], [1, '#6a6a70']]);
  line(p, 0, h * 0.75, w, h * 0.75, Math.max(2, w * 0.006), 'rgba(255,255,255,.6)');
  // 保育園のフェンス
  for (let x = 0; x < w * 0.6; x += w * 0.04) line(p, x, h * 0.4, x, h * 0.58, Math.max(1, w * 0.004), '#c8d0c0');
  line(p, 0, h * 0.42, w * 0.6, h * 0.42, Math.max(2, w * 0.006), '#c8d0c0');
  fillRR(p, w * 0.08, h * 0.3, w * 0.3, h * 0.07, 4, '#fff'); text(p, 'あおば保育園', w * 0.23, h * 0.335, { size: Math.max(8, w * 0.04), color: '#2a6a4a', weight: 800 });
  // こはる（と、手をつなぐ母の腕）
  const s = h / 1400;
  if (mom && figureFn) figureFn(p, mom, { x: w * 0.62, y: h * 0.86, s: s * 1.5, walk: 0.3 });
  kidFig(p, P, { x: w * 0.47, y: h * 0.88, s: s * 1.5, cap: false, look: 0.5 });
  // 手前の電柱（隠れて撮った）
  vgrad(p, w * 0.82, 0, w * 0.22, h, [[0, '#3a3a3e'], [1, '#2a2a2e']]); toneRect(p, w * 0.82, 0, w * 0.22, h, 'rgba(0,0,0,.3)', 8, 1.6);
  const gr = p.createRadialGradient(w * 0.45, h * 0.6, h * 0.2, w * 0.45, h * 0.6, h * 0.9); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.45)'); p.fillStyle = gr; p.fillRect(0, 0, w, h);
}

// ---------- アプリの記録の画面（スマホの中 w×h） ----------
// entries＝[{t, date, time, temp, text, img(p,w,h), author}]。hi＝光らせる記録の番号。author は showAuthor のときだけ出す
export function recordFeed(p, w, h, { t = 9, entries = [], hi = -1, hiK = 1, scroll = 0, title = 'こはる', age = '3歳0か月', showAuthor = false, hiAuthor = 0 } = {}) {
  p.fillStyle = BS.bg; p.fillRect(0, 0, w, h);
  let y = 300 - scroll; const pos = [];
  entries.forEach((e, i) => {
    const a = clamp((t - (e.t || 0)) / 0.25); if (a <= 0) return;
    p.save(); p.globalAlpha = a; p.translate(0, (1 - a) * 24);
    if (e.date) { text(p, e.date, 34, y + 26, { size: 28, color: BS.sub, align: 'left', weight: 800 }); y += 58; }
    const ph = e.img ? 330 : 0, ch = 150 + ph + (showAuthor ? 50 : 0);
    if (i === hi) { p.save(); p.globalAlpha *= hiK * (0.45 + 0.3 * Math.sin(t * 6)); fillRR(p, 14, y - 12, w - 28, ch + 24, 30, BS.red); p.restore(); }
    fillRR(p, 26, y, w - 52, ch, 24, '#fff');
    circ(p, 76, y + 56, 30, BS.soft); fillRR(p, 70, y + 32, 12, 34, 6, BS.app2); circ(p, 76, y + 70, 10, BS.app2);
    text(p, e.time || '6:00', 118, y + 38, { size: 26, color: BS.sub, align: 'left', weight: 800 });
    text(p, `体温 ${e.temp || '36.8'}℃`, 118, y + 76, { size: 36, color: BS.text, align: 'left', weight: 900 });
    text(p, e.text || '', 50, y + 124, { size: 32, color: BS.text, align: 'left', weight: 700 });
    if (e.img) { p.save(); rr(p, 50, y + 150, w - 100, 310, 16); p.clip(); p.translate(50, y + 150); e.img(p, w - 100, 310); p.restore(); }
    if (showAuthor) {
      const ay = y + ch - 30;
      if (hiAuthor > 0) { p.save(); p.globalAlpha *= clamp(hiAuthor); fillRR(p, 40, ay - 26, w - 80, 52, 26, 'rgba(255,75,85,.2)'); p.restore(); }
      text(p, `記録した人：${e.author || 'ママ'}`, 56, ay, { size: 26, color: e.author === 'ばあば' ? BS.red : BS.sub, align: 'left', weight: 800 });
    }
    pos[i] = { y, h: ch };
    p.restore(); y += ch + 26;
  });
  // ヘッダー
  fillRR(p, 0, 0, w, 270, 0, BS.app);
  text(p, '‹', 36, 70, { size: 64, color: '#fff', weight: 500 }); text(p, 'すくすく手帳', w / 2, 70, { size: 34, color: '#fff', weight: 900 });
  circ(p, 90, 180, 52, '#fff'); kidFace(p, KIDS.koharu, { x: 90, y: 178, s: 0.48, mouth: 'smile' });
  text(p, `${title}の記録`, 166, 164, { size: 40, color: '#fff', align: 'left', weight: 900 }); text(p, age, 166, 210, { size: 26, color: 'rgba(255,255,255,.85)', align: 'left', weight: 700 });
  return pos;
}

// ---------- 記録の詳しい画面（下に 記録した人） ----------
export function recordDetail(p, w, h, { e = {}, authorK = 0, t = 9 } = {}) {
  p.fillStyle = '#fff'; p.fillRect(0, 0, w, h);
  if (e.img) { p.save(); p.beginPath(); p.rect(0, 140, w, 520); p.clip(); p.translate(0, 140); e.img(p, w, 520); p.restore(); }
  text(p, e.dateLong || '12月15日（火）6:00', 40, 710, { size: 30, color: BS.sub, align: 'left', weight: 800 });
  text(p, `体温 ${e.temp || '36.8'}℃`, 40, 770, { size: 46, color: BS.text, align: 'left', weight: 900 });
  text(p, e.text || '', 40, 836, { size: 34, color: BS.text, align: 'left', weight: 700 });
  line(p, 30, 890, w - 30, 890, 2, BS.line);
  const k = clamp(authorK);
  if (k > 0) { p.save(); p.globalAlpha = k * (0.6 + 0.25 * Math.sin(t * 6)); fillRR(p, 20, 906, w - 40, 96, 22, 'rgba(255,75,85,.18)'); p.lineWidth = 4; p.strokeStyle = BS.red; rr(p, 20, 906, w - 40, 96, 22); p.stroke(); p.restore(); }
  text(p, '記録した人', 46, 954, { size: 30, color: BS.sub, align: 'left', weight: 800 });
  circ(p, w - 250, 954, 30, '#e8d8c0'); text(p, 'ば', w - 250, 956, { size: 30, color: '#7a5a3a', weight: 900 });
  text(p, 'ばあば', w - 200, 954, { size: 38, color: k > 0 ? BS.red : BS.text, align: 'left', weight: 900 });
  fillRR(p, 0, 0, w, 140, 0, BS.app); text(p, '‹', 36, 72, { size: 64, color: '#fff', weight: 500 }); text(p, '記録', w / 2, 72, { size: 36, color: '#fff', weight: 900 });
}

// ---------- 共有メンバー（hi＝光らせる行） ----------
export function memberShare(p, w, h, { t = 9, hi = [], k = 0, invK = 0 } = {}) {
  p.fillStyle = BS.bg; p.fillRect(0, 0, w, h);
  const rows = [['ママ', 'マ', 'あなた・管理者', '#f4c6d2'], ['パパ', 'パ', '', '#b8d0e8'], ['ばあば', 'ば', 'パパが招待　11月20日', '#e8d8c0']];
  text(p, '共有メンバー（3人）', 40, 210, { size: 32, color: BS.sub, align: 'left', weight: 900 });
  rows.forEach(([nm, ch, sub, col], i) => {
    const y = 250 + i * 150; const a = clamp((t - i * 0.12) / 0.25); if (a <= 0) return;
    p.save(); p.globalAlpha = a;
    fillRR(p, 26, y, w - 52, 130, 22, '#fff');
    if (hi.includes(i) && k > 0) { p.save(); p.globalAlpha *= clamp(k) * (0.6 + 0.25 * Math.sin(t * 6)); p.lineWidth = 5; p.strokeStyle = BS.red; rr(p, 26, y, w - 52, 130, 22); p.stroke(); fillRR(p, 26, y, w - 52, 130, 22, 'rgba(255,75,85,.12)'); p.restore(); }
    circ(p, 100, y + 65, 44, col); text(p, ch, 100, y + 67, { size: 40, color: '#4a3a3a', weight: 900 });
    text(p, nm, 170, y + (sub ? 48 : 65), { size: 40, color: BS.text, align: 'left', weight: 900 });
    if (sub) text(p, sub, 170, y + 96, { size: 26, color: i === 2 && invK > 0 ? BS.red : BS.sub, align: 'left', weight: 800 });
    p.restore();
  });
  fillRR(p, 0, 0, w, 140, 0, BS.app); text(p, '‹', 36, 72, { size: 64, color: '#fff', weight: 500 }); text(p, '家族の共有', w / 2, 72, { size: 36, color: '#fff', weight: 900 });
}

// ---------- 写真を並べる（cells＝[{scene, stamp}]。2列） ----------
export function photoGrid(p, w, h, { t = 9, cells = [], hi = -1, hiK = 1 } = {}) {
  p.fillStyle = '#111'; p.fillRect(0, 0, w, h);
  const cw = (w - 60) / 2, chh = cw * 0.78;
  cells.forEach((c, i) => {
    const a = clamp((t - i * 0.15) / 0.25); if (a <= 0) return;
    const x = 20 + (i % 2) * (cw + 20), y = 170 + Math.floor(i / 2) * (chh + 22);
    p.save(); p.globalAlpha = a; p.translate(x, y); oldPhoto(p, cw, chh, { border: false, stamp: null, ...c });
    if (i === hi) { p.globalAlpha = a * hiK; p.lineWidth = 6; p.strokeStyle = BS.red; p.strokeRect(0, 0, cw, chh); }
    p.restore();
  });
  fillRR(p, 0, 0, w, 140, 0, '#1a1a1e'); text(p, '写真　6枚', w / 2, 72, { size: 34, color: '#fff', weight: 900 });
}

// ---------- ロック画面（朝6時。通知に写真のサムネイル） ----------
export function lockB(g, { t = 0, date = '12月15日 火曜日', clock = '6:00', notifs = [], dim = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, mix('#1c2a3a', '#06080c', dim)], [0.6, '#0e141c'], [1, '#05070a']]);
  text(g, date, 540, 200, { size: 42, color: 'rgba(255,255,255,.85)', weight: 500 });
  text(g, clock, 540, 330, { size: 190, color: '#f4f6fa', weight: 500 });
  let y = 500;
  for (const n of notifs) {
    const a = easeOut(clamp((t - (n.t || 0)) / 0.3)); if (a <= 0) continue;
    const hh = n.img ? 300 : 220;
    g.save(); g.globalAlpha = a; g.translate(0, (1 - a) * -40);
    fillRR(g, 60, y, 960, hh, 44, 'rgba(236,240,250,.17)');
    appIcon(g, 140, y + 70, 34);
    text(g, 'すくすく手帳', 196, y + 70, { size: 30, color: 'rgba(255,255,255,.7)', align: 'left', weight: 600 });
    text(g, n.time || '今', 980, y + 70, { size: 30, color: 'rgba(255,255,255,.6)', align: 'right', weight: 500 });
    const tw = n.img ? 600 : 880;
    text(g, n.title || '', 100, y + 134, { size: 44, color: '#fff', align: 'left', weight: 900 });
    if (n.body) String(n.body).split('\n').forEach((s, k) => text(g, s, 100, y + 190 + k * 48, { size: 36, color: 'rgba(255,255,255,.88)', align: 'left', weight: 600 }));
    if (n.img) { g.save(); rr(g, 740, y + 110, 240, 170, 16); g.clip(); g.translate(740, y + 110); n.img(g, 240, 170); g.restore(); }
    g.restore(); y += hh + 26;
  }
  if (notifs.length) glow(g, 540, 640, 700, 'rgba(120,230,170,1)', 0.07);
}

// ---------- 朝6時の寝室（カーテンのすき間が白みはじめる） ----------
export function morningRoom(g, { t = 0, dawn = 0.3, glowA = 1 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, mix('#141c2c', '#2a3446', dawn)], [1, mix('#080b12', '#141a24', dawn)]]);
  fillRR(g, 700, 160, 260, 520, 8, mix('#0f1626', '#6a7a94', dawn));
  vgrad(g, 818, 160, 34, 520, [[0, `rgba(220,230,255,${0.2 + dawn * 0.5})`], [1, 'rgba(200,210,240,.08)']]);
  fillRR(g, 680, 150, 140, 550, 10, '#2a3048'); fillRR(g, 850, 150, 130, 550, 10, '#2a3048');
  fillRR(g, -60, 1080, W + 120, 900, 30, '#232a3e'); fillRR(g, -60, 1040, W + 120, 90, 30, '#2c3450');
  if (glowA > 0) glow(g, 420, 1000, 620, 'rgba(140,230,180,1)', 0.1 * glowA);
}

// ---------- 朝の台所（夫と話す場面の背景） ----------
export function kitchen(g, { dawn = 0.5 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, mix('#3a3a40', '#5a5650', dawn)], [1, '#1a1a1e']]);
  fillRR(g, 80, 180, 360, 300, 6, mix('#5a6a80', '#b8c4d0', dawn)); line(g, 260, 180, 260, 480, 6, '#2a2a30'); line(g, 80, 330, 440, 330, 6, '#2a2a30');
  fillRR(g, 0, 980, W, 60, 0, '#6a5a4a'); fillRR(g, 0, 1040, W, 900, 0, '#3a3430');
  for (let i = 0; i < 4; i++) fillRR(g, 600 + i * 110, 300, 90, 30, 6, '#8a7a6a');
}

// ---------- 第2話〜：母のアパート・今の畳の部屋・古い母子手帳・育児日記・手紙・雪 ----------
// 駅の裏の古い2階建てのアパート（午後。外の廊下に並ぶドア）。hiDoor＝光らせるドアの番号（0..3、2階）
export function aptOutside(g, { t = 0, dusk = 0.4, hiDoor = -1, hiK = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, mix('#9ab0c4', '#e0a070', dusk)], [0.55, mix('#c8c4b8', '#b88868', dusk)], [1, '#2a2a2e']]);
  // 建物
  fillRR(g, 40, 420, 1000, 900, 6, '#c8c0ae'); toneRect(g, 40, 420, 1000, 900, 'rgba(60,50,40,.18)', 10, 2);
  poly(g, [[10, 430], [1070, 430], [1040, 380], [40, 380]], '#5a4a44');
  for (const fy of [560, 960]) {
    fillRR(g, 40, fy + 220, 1000, 26, 2, '#7a7064');
    for (let x = 60; x < 1040; x += 34) line(g, x, fy + 130, x, fy + 220, 5, '#8a8274');
    line(g, 40, fy + 130, 1040, fy + 130, 8, '#8a8274');
    for (let i = 0; i < 4; i++) {
      const dx = 110 + i * 240;
      fillRR(g, dx, fy - 60, 130, 270, 4, '#6a6050'); fillRR(g, dx + 10, fy - 50, 110, 250, 3, '#8c8270');
      circ(g, dx + 100, fy + 80, 7, '#d8c890');
      fillRR(g, dx + 20, fy - 40, 90, 34, 3, '#e8e2d0'); text(g, `${fy < 700 ? 2 : 1}0${i + 1}`, dx + 65, fy - 22, { size: 24, color: '#333', weight: 800 });
      if (fy < 700 && i === hiDoor && hiK > 0) { g.save(); g.globalAlpha = clamp(hiK) * (0.6 + 0.3 * Math.sin(t * 6)); g.lineWidth = 8; g.strokeStyle = BS.red; rr(g, dx - 8, fy - 68, 146, 286, 8); g.stroke(); g.restore(); }
    }
  }
  // 外の階段
  for (let i = 0; i < 10; i++) fillRR(g, 960 - i * 30, 1180 - i * 40, 90, 14, 2, '#6a6258');
  vgrad(g, 0, 1320, W, 600, [[0, '#4a4844'], [1, '#1e1e20']]);
  vgrad(g, 0, 0, W, H, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(10,8,6,.35)']]);
}
// 今の母の部屋（33年前の写真と同じ畳の部屋。ブラウン管のテレビ・カレンダー・低い机）。全面に描く
export function tatamiNow(g, { dark = 0.3, desk = true, book = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, 1360, [[0, '#b8a888'], [1, '#a08c68']]);
  for (let i = 1; i < 5; i++) line(g, i * 216, -300, i * 216, 1060, 4, 'rgba(90,70,40,.25)');
  vgrad(g, -300, 1060, W + 600, 1200, [[0, '#a8a060'], [1, '#6a6638']]);
  for (let i = 0; i < 8; i++) line(g, -300, 1060 + i * 90, W + 300, 1060 + i * 90, 3, 'rgba(60,50,20,.3)');
  line(g, 540, 1060, 540, H + 300, 14, '#3a3a28');
  // ブラウン管のテレビ
  fillRR(g, 40, 640, 360, 300, 20, '#6a5a48'); fillRR(g, 62, 662, 250, 230, 30, '#232a2a');
  vgrad(g, 72, 672, 230, 210, [[0, 'rgba(160,190,200,.25)'], [1, 'rgba(40,60,70,.15)']]);
  for (let k = 0; k < 3; k++) circ(g, 360, 700 + k * 60, 12, '#2a2420');
  line(g, 150, 640, 90, 500, 5, '#444'); line(g, 250, 640, 330, 510, 5, '#444');
  fillRR(g, 0, 940, 440, 120, 4, '#5a4430');
  // カレンダー
  fillRR(g, 760, 160, 220, 300, 4, '#fbf8f0'); fillRR(g, 760, 160, 220, 70, 4, '#c8323a'); text(g, '12', 870, 300, { size: 80, color: '#333', weight: 900 });
  for (let r2 = 0; r2 < 4; r2++) for (let c = 0; c < 6; c++) circ(g, 790 + c * 32, 360 + r2 * 26, 4, '#888');
  // 低い机
  if (desk) {
    fillRR(g, 470, 1180, 560, 40, 6, '#6a4a30'); fillRR(g, 490, 1220, 30, 120, 4, '#4a3020'); fillRR(g, 980, 1220, 30, 120, 4, '#4a3020');
    if (book > 0) { g.save(); g.globalAlpha = clamp(book); fillRR(g, 560, 1130, 170, 56, 4, '#d8b0a0'); fillRR(g, 760, 1136, 210, 48, 4, '#e8e0c8'); g.restore(); }
  }
  // 窓からの西日
  glow(g, 900, 600, 700, 'rgba(255,190,120,1)', 0.18);
  if (dark > 0) { g.fillStyle = `rgba(20,14,8,${dark})`; g.fillRect(-300, -300, W + 600, H + 600); }
}
// 古い母子手帳（表紙）。w×h に描く
export function boshiBook(p, w, h, { name = '白石 ナオ', hiName = 0 } = {}) {
  p.save();
  p.shadowColor = 'rgba(0,0,0,.5)'; p.shadowBlur = w * 0.05; fillRR(p, 0, 0, w, h, w * 0.03, '#e2b4a6'); p.shadowColor = 'transparent';
  p.save(); p.globalCompositeOperation = 'multiply'; vgrad(p, 0, 0, w, h, [[0, 'rgba(240,200,150,.5)'], [1, 'rgba(160,110,80,.5)']]); p.restore();
  text(p, '母子健康手帳', w / 2, h * 0.2, { size: w * 0.11, color: '#5a2a2a', weight: 900, font: SERIF });
  // 親子の絵（丸）
  circ(p, w / 2, h * 0.47, w * 0.2, '#f4e8d8'); circ(p, w / 2 - w * 0.05, h * 0.44, w * 0.07, '#d89880'); circ(p, w / 2 + w * 0.07, h * 0.5, w * 0.045, '#e8b098');
  fillRR(p, w * 0.15, h * 0.7, w * 0.7, h * 0.12, 4, 'rgba(255,255,255,.75)');
  text(p, '子の氏名', w * 0.2, h * 0.73, { size: w * 0.045, color: '#7a5a5a', align: 'left', weight: 700 });
  text(p, name, w / 2, h * 0.78, { size: w * 0.08, color: '#2a2a3a', weight: 700, font: SERIF });
  if (hiName > 0) { p.save(); p.globalAlpha = clamp(hiName); p.lineWidth = Math.max(4, w * 0.015); p.strokeStyle = BS.red; p.beginPath(); p.ellipse(w / 2, h * 0.775, w * 0.36, h * 0.075, 0, 0, Math.PI * 2 * clamp(hiName * 1.2)); p.stroke(); p.restore(); }
  text(p, '平成2年', w / 2, h * 0.9, { size: w * 0.045, color: '#7a5a5a', weight: 700 });
  p.restore();
}
// 育児日記（大学ノートの見開き）。entries＝[{date, temp, text}]。torn＝右のページが破られている。hi＝光らせる行
export function diaryPage(g, { x = 60, y = 300, w = 960, h = 760, entries = [], torn = false, tornK = 1, hi = -1, hiK = 0, t = 0, left = null } = {}) {
  g.save(); g.translate(x, y);
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40; fillRR(g, 0, 0, w, h, 8, '#f2ead6'); g.shadowColor = 'transparent';
  g.save(); g.globalCompositeOperation = 'multiply'; vgrad(g, 0, 0, w, h, [[0, 'rgba(235,215,170,.6)'], [1, 'rgba(200,170,120,.6)']]); g.restore();
  const half = w / 2;
  line(g, half, 0, half, h, 4, 'rgba(120,100,70,.5)');
  for (let ly = 70; ly < h - 20; ly += 52) { line(g, 20, ly, half - 20, ly, 2, 'rgba(100,130,170,.35)'); if (!torn) line(g, half + 20, ly, w - 20, ly, 2, 'rgba(100,130,170,.35)'); }
  const hand = { color: '#2a2a40', weight: 500, font: SERIF, align: 'left' };
  const page = (ox, list) => list.forEach((e, i) => {
    const yy = 64 + i * 156;
    if (i === hi && hiK > 0) { g.save(); g.globalAlpha = clamp(hiK) * (0.5 + 0.25 * Math.sin(t * 6)); fillRR(g, ox + 10, yy - 14, half - 40, 148, 10, 'rgba(255,75,85,.25)'); g.restore(); }
    text(g, e.date, ox + 30, yy + 18, { ...hand, size: 30, color: '#5a3a2a', weight: 800 });
    text(g, `${e.temp}度`, ox + half - 60, yy + 18, { ...hand, size: 30, align: 'right' });
    String(e.text).split('\n').forEach((s, k) => text(g, s, ox + 30, yy + 70 + k * 46, { ...hand, size: 34 }));
  });
  page(0, left || entries.slice(0, 4));
  if (torn) {
    // 破られたページの切れ端（ぎざぎざ）
    g.save(); g.globalAlpha = clamp(tornK);
    g.fillStyle = '#1a1612'; g.fillRect(half + 4, -4, half + 8, h + 8);
    g.beginPath(); g.moveTo(half, 0); for (let yy = 0; yy <= h; yy += 22) g.lineTo(half + 22 + ((yy / 22) % 2 ? 16 : -6) + Math.sin(yy) * 6, yy); g.lineTo(half, h); g.closePath(); g.fillStyle = '#ece2cc'; g.fill();
    g.restore();
  } else page(half, entries.slice(4, 8));
  g.restore();
}
// 手紙（封筒の裏。差出人）
export function letterEnv(g, { x = 140, y = 380, w = 800, h = 520, from = '白石ヨシエ', addr = '市内　駅裏　コーポ松葉 203', hiFrom = 0, t = 0 } = {}) {
  g.save(); g.translate(x, y);
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 40; fillRR(g, 0, 0, w, h, 6, '#f4ecdc'); g.shadowColor = 'transparent';
  poly(g, [[0, 0], [w, 0], [w / 2, h * 0.42]], '#e8dec8'); line(g, 0, 0, w / 2, h * 0.42, 3, 'rgba(120,100,70,.4)'); line(g, w, 0, w / 2, h * 0.42, 3, 'rgba(120,100,70,.4)');
  text(g, addr, w * 0.5, h * 0.62, { size: 30, color: '#3a3a4a', weight: 500, font: SERIF });
  text(g, from, w * 0.5, h * 0.8, { size: 64, color: '#1a1a2a', weight: 700, font: SERIF, spacing: 6 });
  if (hiFrom > 0) { g.save(); g.globalAlpha = clamp(hiFrom); g.lineWidth = 8; g.strokeStyle = BS.red; g.beginPath(); g.ellipse(w * 0.5, h * 0.8, w * 0.3, h * 0.11, 0, 0, Math.PI * 2 * clamp(hiFrom * 1.2)); g.stroke(); g.restore(); }
  g.restore();
}
// 雪（画面全体に降る）
export function snow(g, t, { n = 90, a = 1, seed = 7 } = {}) {
  if (a <= 0) return; const R = rng(seed); g.save(); g.globalAlpha = a;
  for (let i = 0; i < n; i++) { const x0 = R() * W, sp = 60 + R() * 120, r = 3 + R() * 7, ph = R() * 10; const y = ((R() * H + t * sp) % (H + 40)) - 20, x = x0 + Math.sin(t * 0.8 + ph) * 30; circ(g, x, y, r, 'rgba(255,255,255,.8)'); }
  g.restore();
}
