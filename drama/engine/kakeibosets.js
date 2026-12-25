// 「家計簿」の場面：架空の家計簿アプリ「こつこつ帳」（実在のアプリのロゴ・色に似せない）の1日の画面・1件の詳しい画面・家賃だけの一覧、
//   夜の居間、ひより荘（平屋の長屋・1〜4号室）、管理会社の窓口、契約書、キーケース、2号室のドアと部屋・布団・茶わん・スリッパ、内側から見た玄関
import { W, H, clamp, lerp, inv, ease, rng, rr, fillRR, circ, ell, poly, line, vgrad, glow, mix, text, FONT, SERIF } from './core.js';
import { toneRect } from './noir.js';
import { hand } from './okihaisets.js';

export const KB = {
  app: '#b884ff', app2: '#8a56d8', soft: '#f3ecfd', bg: '#f5f3f8', text: '#1a171f', sub: '#746e80', red: '#ff4b55', line: '#e6e1ec',
  plus: '#2f9e6e', me: '#ff8fb1', hus: '#4a90d9', enji: '#7a2a3a',
};

// ---------- アプリのアイコン（紫の角丸に白い帳面。表に小さな ¥） ----------
export function appIcon(g, x, y, r) {
  fillRR(g, x - r, y - r, r * 2, r * 2, r * 0.45, KB.app);
  fillRR(g, x - r * 0.5, y - r * 0.62, r * 1.08, r * 1.24, r * 0.12, '#fff'); fillRR(g, x - r * 0.5, y - r * 0.62, r * 0.2, r * 1.24, r * 0.08, KB.app2);
  text(g, '¥', x + r * 0.14, y + r * 0.03, { size: r * 0.8, color: KB.app2, weight: 900 });
}
function header(p, w, title, sub = null, back = true) {
  fillRR(p, 0, 0, w, 146, 0, KB.app2);
  if (back) text(p, '‹', 36, 72, { size: 64, color: '#fff', weight: 500 });
  text(p, title, w / 2, sub ? 78 : 80, { size: 34, color: '#fff', weight: 900 });
  if (sub) text(p, sub, w / 2, 117, { size: 22, color: 'rgba(255,255,255,.85)', weight: 700 });
}
const box = (p, x, y, w, h, r, k, t) => { if (k <= 0) return; p.save(); p.globalAlpha = clamp(k) * (0.72 + 0.25 * Math.sin(t * 6)); fillRR(p, x, y, w, h, r, 'rgba(255,75,85,.13)'); p.lineWidth = 6; p.strokeStyle = KB.red; rr(p, x, y, w, h, r); p.stroke(); p.restore(); };
const yen = n => (n > 0 ? '+' : '−') + Math.abs(n).toLocaleString('ja-JP') + '円';

// ---------- 1日の画面。rows＝[{s, n, who, c, t}]。hi＝赤く囲む行 ----------
export const DAY25 = [
  { s: '給料', n: 312000, who: 'ユウジ', c: KB.hus }, { s: '家賃', n: -68000, who: 'サチ', c: KB.me },
  { s: 'スーパー', n: -4280, who: 'サチ', c: KB.me }, { s: 'ケーキ', n: -3600, who: 'サチ', c: KB.me },
];
export function dayView(p, w, h, { t = 9, date = '12月25日（金）', rows = DAY25, hi = -1, hiK = 0 } = {}) {
  p.fillStyle = KB.bg; p.fillRect(0, 0, w, h);
  header(p, w, 'こつこつ帳', '高瀬家の家計簿', false);
  text(p, date, 40, 200, { size: 44, color: KB.text, align: 'left', weight: 900 });
  rows.forEach((r, i) => {
    const y = 250 + i * 168, a = r.t != null ? clamp((t - r.t) / 0.3) : 1; if (a <= 0) return;
    p.save(); p.globalAlpha = a; p.translate(0, (1 - a) * 24);
    fillRR(p, 24, y, w - 48, 150, 24, '#fff'); fillRR(p, 24, y, 16, 150, 8, r.n > 0 ? KB.plus : KB.app);
    const red = i === hi && hiK > 0.4;
    text(p, r.s, 70, y + 54, { size: 50, color: red ? KB.red : KB.text, align: 'left', weight: 900 });
    text(p, yen(r.n), w - 56, y + 54, { size: 50, color: red ? KB.red : r.n > 0 ? KB.plus : KB.text, align: 'right', weight: 900 });
    circ(p, 86, y + 112, 17, r.c); text(p, r.who[0], 86, y + 113, { size: 20, color: '#fff', weight: 900 });
    text(p, `入れた人　${r.who}`, 114, y + 113, { size: 28, color: KB.sub, align: 'left', weight: 800 });
    if (i === hi) box(p, 24, y, w - 48, 150, 24, hiK, t);
    p.restore();
  });
}
// ---------- 1件の詳しい画面。whoK＝入れた人、memoK＝メモを光らせる ----------
export function entryView(p, w, h, { t = 9, whoK = 0, memoK = 0, amtK = 0 } = {}) {
  p.fillStyle = KB.bg; p.fillRect(0, 0, w, h); header(p, w, '支出');
  fillRR(p, 24, 170, w - 48, 300, 26, '#fff');
  text(p, '12月25日（金）', 64, 226, { size: 32, color: KB.sub, align: 'left', weight: 800 });
  text(p, '家賃', 64, 310, { size: 70, color: KB.text, align: 'left', weight: 900 });
  text(p, '−68,000円', w - 60, 402, { size: 88, color: amtK > 0 ? KB.red : KB.text, align: 'right', weight: 900 });
  const row = (y, a, b, k) => { fillRR(p, 24, y, w - 48, 190, 24, '#fff'); text(p, a, 60, y + 48, { size: 30, color: KB.sub, align: 'left', weight: 800 }); text(p, b, 60, y + 124, { size: 58, color: k > 0.4 ? KB.red : KB.text, align: 'left', weight: 900 }); box(p, 24, y, w - 48, 190, 24, k, t); };
  row(494, '入れた人', 'サチ（自分）', whoK); row(708, 'メモ', 'ひより荘　2号室', memoK);
}
// ---------- 家賃 だけの一覧（4月〜12月の25日）。shown＝出た行の数 ----------
export function rentList(p, w, h, { t = 9, shown = 9 } = {}) {
  p.fillStyle = KB.bg; p.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) {
    const y = 160 + i * 84, a = clamp(shown - i); if (a <= 0) break;
    p.save(); p.globalAlpha = a; fillRR(p, 24, y, w - 48, 74, 16, '#fff'); fillRR(p, 24, y, 12, 74, 6, KB.app);
    text(p, `${i + 4}月25日`, 58, y + 38, { size: 32, color: KB.text, align: 'left', weight: 800 });
    text(p, '家賃', 260, y + 38, { size: 34, color: KB.red, align: 'left', weight: 900 });
    circ(p, 384, y + 37, 18, KB.me); text(p, 'サ', 384, y + 38, { size: 21, color: '#fff', weight: 900 });
    text(p, '−68,000円', w - 50, y + 38, { size: 34, color: KB.text, align: 'right', weight: 900 }); p.restore();
  }
  header(p, w, '「家賃」の検索', '2026年');
}

// ---------- 夜の居間（ダイニングのテーブルに、タッパーとタブレット。伏線：せりふでは言わない） ----------
export function livingK(g, { t = 0, lamp = 1, table = 1 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#4a4048'], [1, '#1c181e']]);
  fillRR(g, 60, 170, 330, 470, 6, '#141a2a'); fillRR(g, 40, 150, 90, 520, 8, '#7a6a80'); fillRR(g, 320, 150, 90, 520, 8, '#7a6a80');
  // 棚と、娘の絵
  fillRR(g, 720, 470, 330, 22, 4, '#6a5040'); fillRR(g, 760, 380, 60, 90, 6, '#8a9ab0'); fillRR(g, 840, 350, 40, 120, 6, '#b08a70'); fillRR(g, 900, 400, 100, 70, 6, '#c8b090');
  fillRR(g, 770, 180, 200, 150, 4, '#f4efe4'); circ(g, 920, 220, 20, '#f0a040'); ell(g, 840, 270, 26, 34, '#ff8fb1'); circ(g, 840, 226, 18, '#f3d3b8'); ell(g, 895, 285, 18, 26, '#6ab0e0');
  if (lamp > 0) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 540, 120, 800, 'rgba(255,205,150,1)', 0.2 * lamp); g.restore(); }
  if (table) {
    fillRR(g, -60, 1010, W + 120, 46, 8, '#9a7450'); vgrad(g, -60, 1056, W + 120, 900, [[0, '#4a3626'], [1, '#17110c']]);
  }
}
// テーブルの上の寄り：義母の煮物のタッパーと、居間のタブレット
export function tableTop(g, { t = 0 } = {}) {
  livingK(g, { table: 0 });
  vgrad(g, -300, 760, W + 600, 1500, [[0, '#a87f58'], [1, '#4a3322']]); line(g, -300, 762, W + 300, 762, 6, '#c69a70');
  // タブレット（スタンド・家計簿のアイコン）
  poly(g, [[700, 960], [840, 960], [800, 800], [740, 800]], '#3a3a42');
  g.save(); g.translate(740, 720); g.rotate(0.04); fillRR(g, -230, -170, 460, 320, 24, '#101218'); fillRR(g, -212, -152, 424, 284, 12, '#2c2440'); appIcon(g, 0, -30, 58); text(g, 'こつこつ帳', 0, 66, { size: 32, color: '#e8defa' }); g.restore();
  glow(g, 740, 720, 360, 'rgba(184,132,255,1)', 0.12);
  // タッパー（えんじの風呂敷の上）
  poly(g, [[90, 1010], [300, 900], [560, 1000], [340, 1130]], KB.enji);
  fillRR(g, 170, 880, 320, 130, 22, '#dfe6e4'); fillRR(g, 184, 906, 292, 94, 16, '#8a5a34'); for (const [x, y, c] of [[230, 940, '#c98a4a'], [290, 960, '#b86a3a'], [350, 936, '#6a8a4a'], [410, 960, '#d8a060'], [440, 936, '#a8623a']]) ell(g, x, y, 30, 20, c);
  fillRR(g, 156, 862, 348, 36, 14, '#5f9a90');
}

// ---------- ひより荘（平屋の古い長屋。1〜4号室。冬の昼）。hi＝2号室を光らせる ----------
export function hiyori(g, { t = 0, hiK = 0, dim = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, 1500, [[0, mix('#b4c6d6', '#4a5260', dim)], [1, mix('#e6e6e0', '#6a6a6c', dim)]]);
  const tc = '#6a5c50'; line(g, 930, 800, 930, 260, 20, tc); for (let k = 0; k < 6; k++) { const y = 560 - k * 52, d = (k % 2 ? 1 : -1) * (120 - k * 8); line(g, 930, y, 930 + d, y - 90, 8, tc); }
  // 屋根・壁
  poly(g, [[-60, 640], [40, 500], [1040, 500], [1140, 640]], '#5a4c4c'); for (let x = -40; x < 1120; x += 44) line(g, x, 636, lerp(x, 540, 0.1), 504, 4, 'rgba(0,0,0,.2)');
  fillRR(g, -20, 640, 1120, 520, 0, '#d8cbb2'); toneRect(g, -20, 640, 1120, 520, 'rgba(90,70,50,.14)', 10, 2);
  fillRR(g, 330, 540, 420, 70, 6, '#efe8d8'); text(g, 'ひより荘', 540, 577, { size: 50, color: '#4a3a30', weight: 900, font: SERIF });
  for (let i = 0; i < 4; i++) {
    const x = 20 + i * 268;
    fillRR(g, x, 730, 130, 430, 4, '#5a4636'); fillRR(g, x + 10, 740, 110, 420, 3, '#8a6c50'); circ(g, x + 106, 960, 8, '#e0cc90');
    fillRR(g, x + 38, 764, 54, 50, 6, '#f6f1e4'); text(g, String(i + 1), x + 65, 791, { size: 36, color: '#333', weight: 900 });
    fillRR(g, x + 148, 780, 92, 150, 3, '#8fa0ac'); line(g, x + 194, 780, x + 194, 930, 5, '#e8e2d4');
    if (i !== 1) { fillRR(g, x + 152, 1080, 60, 70, 8, '#a8644a'); for (let k = 0; k < 3; k++) circ(g, x + 162 + k * 20, 1066, 17, k % 2 ? '#7a9a5a' : '#94b06a'); }
    if (i === 1 && hiK > 0) { g.save(); g.globalAlpha = clamp(hiK) * (0.8 + 0.2 * Math.sin(t * 6)); g.lineWidth = 10; g.strokeStyle = KB.red; rr(g, x - 12, 718, 154, 446, 10); g.stroke(); g.restore(); }
  }
  vgrad(g, -300, 1160, W + 600, 1200, [[0, '#a49c8c'], [1, '#4a463e']]);
  if (dim > 0) { g.fillStyle = `rgba(10,12,20,${dim * 0.35})`; g.fillRect(-300, -300, W + 600, H + 600); }
}

// ---------- 管理会社の窓口（昼） ----------
export function officeK(g) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#d4d8d6'], [1, '#8a8e8c']]);
  for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) { const x = 60 + i * 340, y = 160 + k * 270; fillRR(g, x, y, 270, 230, 4, '#f8f8f4'); fillRR(g, x + 18, y + 18, 234, 110, 2, i % 2 ? '#c4d2de' : '#dccfb8'); line(g, x + 40, y + 160, x + 230, y + 160, 8, '#b8bcc0'); line(g, x + 40, y + 190, x + 170, y + 190, 8, '#ccd0d4'); }
  fillRR(g, -60, 1020, W + 120, 50, 6, '#e8e2d4'); vgrad(g, -60, 1070, W + 120, 900, [[0, '#8a7c68'], [1, '#3a342c']]);
}
// ---------- 契約書（名前は手書き）。hiInfo＝住所と生年月日、hiName＝名前を囲む ----------
export function contract(g, { t = 0, hiInfo = 0, hiName = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#8f8674'], [1, '#4a4438']]);
  g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 40; fillRR(g, 90, 130, 900, 1060, 4, '#fcfbf5'); g.restore();
  text(g, '賃貸借契約書', 540, 215, { size: 60, color: '#22222a', font: SERIF, weight: 700 }); line(g, 170, 270, 910, 270, 3, '#555');
  const row = (y, a, b, hw = false, s = 42) => { text(g, a, 150, y, { size: 30, color: '#666', align: 'left', font: SERIF }); hw ? hand(g, b, 350, y, { size: s, seed: 11, style: 'b', color: '#1c2c54' }) : text(g, b, 350, y, { size: s, color: '#22222a', align: 'left', font: SERIF, weight: 700 }); line(g, 140, y + 50, 940, y + 50, 2, '#c8c4b8'); };
  row(335, '物件', 'ひより荘　2号室'); row(440, '賃料', '月額　68,000円'); row(545, '開始', '2026年4月1日');
  row(660, '住所', 'あかね台 3丁目 12-5', true); row(765, '生年月日', '平成3年 6月 9日', true);
  text(g, '氏名', 150, 940, { size: 34, color: '#666', align: 'left', font: SERIF }); hand(g, '高瀬 サチ', 330, 935, { size: 104, seed: 5, style: 'b', color: '#1c2c54' });
  g.save(); g.globalAlpha = 0.8; g.lineWidth = 6; g.strokeStyle = '#c8323a'; g.beginPath(); g.arc(890, 935, 38, 0, 7); g.stroke(); text(g, '高瀬', 890, 937, { size: 28, color: '#c8323a', font: SERIF }); g.restore(); line(g, 140, 1020, 940, 1020, 2, '#c8c4b8');
  box(g, 130, 606, 820, 216, 14, hiInfo, t); box(g, 130, 852, 820, 164, 16, hiName, t);
}

// ---------- 鍵（1本）。x,y＝輪の中心 ----------
export function key1(g, x, y, s = 1, { c = '#c8ccd2', c2 = '#8a8e96', rot = 0, tagS = null, round = false } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  fillRR(g, -15, 50, 30, 220, 6, c); for (let k = 0; k < 4; k++) fillRR(g, 12, 130 + k * 32, 14 + (k % 2) * 10, 18, 3, c);
  line(g, -3, 60, -3, 250, 5, c2);
  if (round) circ(g, 0, 20, 62, c); else fillRR(g, -56, -40, 112, 116, 26, c);
  circ(g, 0, -8, 17, '#2a2026'); if (tagS) text(g, tagS, 0, 40, { size: 26, color: c2, weight: 900 });
  g.restore();
}
// ---------- キーケース（革・3本）。n＝見えている鍵の数、hiK＝3本目を光らせる ----------
export function keyCase(g, { t = 0, n = 3, hiK = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#cfc9be'], [1, '#6a645a']]);
  g.save(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 40; fillRR(g, 120, 220, 840, 470, 50, '#6a3e4a'); g.restore();
  g.save(); g.setLineDash([18, 12]); g.lineWidth = 4; g.strokeStyle = 'rgba(255,220,220,.35)'; rr(g, 146, 246, 788, 418, 36); g.stroke(); g.restore();
  fillRR(g, 220, 400, 640, 60, 14, '#c0a468'); vgrad(g, 220, 400, 640, 60, [[0, 'rgba(255,255,255,.35)'], [1, 'rgba(0,0,0,.2)']]);
  const K = [[310, { c: '#d0d4da', c2: '#8a8e96', tagS: '家' }], [540, { c: '#b8bcc4', c2: '#70747c', round: true, tagS: '自転車' }], [770, { c: '#d8b860', c2: '#94742a' }]];
  if (hiK > 0) glow(g, 770, 700, 420, 'rgba(255,215,120,1)', 0.45 * hiK);
  K.forEach(([x, o], i) => { const a = clamp(n - i); if (a <= 0) return; g.save(); g.globalAlpha = a; circ(g, x, 465, 20, '#8a7440'); key1(g, x, 530, 1.75, { ...o, rot: Math.sin(t * 1.6 + i) * 0.035 }); g.restore(); });
  if (hiK > 0) { g.save(); g.globalAlpha = clamp(hiK); g.lineWidth = 9; g.strokeStyle = KB.red; g.beginPath(); g.ellipse(770, 740, 125, 320, 0, 0, 7); g.stroke(); g.restore(); }
}
// ---------- 2号室のドア（外から寄り）。key 0..1＝差しこむ、turn 0..1＝回る。plate＝表札を囲む ----------
export function door2(g, { t = 0, key = 0, turn = 0, plate = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#d8cbb2'], [1, '#9a8c74']]);
  fillRR(g, 170, -200, 740, 2400, 6, '#4e3c2e'); fillRR(g, 200, -200, 680, 2400, 4, '#8a6c50');
  for (let i = 1; i < 5; i++) line(g, 200 + i * 136, -200, 200 + i * 136, 2100, 4, 'rgba(50,30,16,.3)');
  fillRR(g, 450, 200, 180, 170, 14, '#f6f1e4'); text(g, '2', 540, 290, { size: 130, color: '#2a2622', weight: 900 });
  fillRR(g, 390, 420, 300, 96, 6, '#5a4636'); fillRR(g, 402, 432, 276, 72, 4, '#e6e0d0');
  if (plate > 0) { g.save(); g.globalAlpha = clamp(plate); g.lineWidth = 8; g.strokeStyle = KB.red; rr(g, 376, 406, 328, 124, 14); g.stroke(); g.restore(); }
  // ノブと鍵穴
  fillRR(g, 700, 640, 130, 380, 24, '#b8a878'); circ(g, 765, 900, 58, '#d8c890'); circ(g, 765, 900, 40, '#c0ae74'); circ(g, 765, 740, 40, '#8a7c50'); g.save(); g.translate(765, 740); g.rotate(turn * Math.PI / 2); fillRR(g, -5, -24, 10, 48, 4, '#1c1810'); g.restore();
  if (key > 0) { g.save(); g.translate(765, 740); g.rotate(turn * Math.PI / 2 * 0.98); const d = (1 - ease(key)) * 260; // 正面から見た鍵の頭と、つまむ指
    g.translate(-d, d * 0.6); g.globalAlpha = clamp(key * 2); fillRR(g, -20, -74, 40, 148, 16, '#d8b860'); fillRR(g, -9, -64, 12, 128, 6, '#f0d890'); fillRR(g, -92, -34, 84, 62, 30, '#f0d6c2'); fillRR(g, 10, -30, 84, 62, 30, '#e8c9b2'); g.restore(); }
}

// ---------- 2号室の中（畳・新しいカーテン・たたんだ布団2組・小さな棚）。dim＝暗さ ----------
export function room2(g, { t = 0, dim = 0.2, futon = 1 } = {}) {
  vgrad(g, -300, -300, W + 600, 1400, [[0, mix('#e4dcc8', '#4a463e', dim)], [1, mix('#cfc4aa', '#35312a', dim)]]);
  fillRR(g, 330, 200, 420, 520, 6, mix('#f2f4f0', '#8a929c', dim)); line(g, 540, 200, 540, 720, 8, '#a89a84');
  const cc = mix('#d8c4ee', '#6a5c80', dim); fillRR(g, 270, 170, 150, 640, 10, cc); fillRR(g, 660, 170, 150, 640, 10, cc); for (let k = 0; k < 4; k++) { line(g, 300 + k * 32, 190, 296 + k * 32, 800, 4, 'rgba(60,40,90,.16)'); line(g, 690 + k * 32, 190, 694 + k * 32, 800, 4, 'rgba(60,40,90,.16)'); }
  line(g, 230, 170, 850, 170, 12, '#8a7a60'); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 540, 460, 640, 'rgba(255,248,230,1)', 0.2 * (1 - dim)); g.restore();
  vgrad(g, -300, 900, W + 600, 1400, [[0, mix('#b4b07c', '#4a4834', dim)], [1, mix('#7a7650', '#22211a', dim)]]);
  for (const x of [180, 540, 900]) line(g, lerp(540, x, 0.8), 900, lerp(540, x, 2), H + 300, 10, '#4e4a30'); line(g, -300, 902, W + 300, 902, 8, '#5a5038');
  if (futon) { foldFuton(g, 120, 1010, 1, '#c8b4e4', dim); foldFuton(g, 610, 1040, 0.78, '#ffc0d0', dim); }
}
function foldFuton(g, x, y, s, c, dim = 0) {
  g.save(); g.translate(x, y); g.scale(s, s); ell(g, 200, 88, 230, 20, 'rgba(0,0,0,.25)');
  for (let k = 0; k < 3; k++) fillRR(g, 0, 40 - k * 58, 400, 62, 26, mix(k === 2 ? c : k === 1 ? '#fbf8f2' : c, '#333038', dim * 0.7));
  fillRR(g, 90, -124, 220, 56, 26, mix('#ffffff', '#55525c', dim * 0.7)); g.restore();
}
// 布団2組の寄り（大人用・子ども用。まだ袋の折り目と札がついている）
export function futons(g, { k2 = 1 } = {}) {
  room2(g, { futon: 0, dim: 0.12 });
  g.save(); g.translate(60, 860); g.scale(1.22, 1.22); foldFuton(g, 0, 0, 1, '#c8b4e4'); g.restore(); priceTag(g, 450, 810, '新品', -0.1);
  if (k2 > 0) { g.save(); g.globalAlpha = clamp(k2); foldFuton(g, 620, 960, 0.84, '#ffc0d0'); priceTag(g, 900, 905, '新品', 0.12); g.restore(); }
}
function priceTag(g, x, y, s, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); line(g, 0, -40, 0, -84, 3, '#888'); fillRR(g, -64, -40, 128, 76, 10, '#fffdf4'); g.lineWidth = 3; g.strokeStyle = '#d0c8b4'; rr(g, -64, -40, 128, 76, 10); g.stroke(); circ(g, 0, -28, 6, '#999'); text(g, s, 0, 8, { size: 36, color: KB.red, weight: 900 }); g.restore(); }
// 茶わん2つと、はし2膳（値札つき）
export function bowls(g, { tagK = 1 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#d8ccb4'], [1, '#8a7c62']]); fillRR(g, -60, 860, W + 120, 60, 6, '#a88458'); vgrad(g, -60, 920, W + 120, 1200, [[0, '#7a5c3a'], [1, '#2a1e12']]);
  fillRR(g, -60, 330, W + 120, 34, 4, '#a88458'); for (let i = 0; i < 2; i++) { fillRR(g, 330 + i * 250, 210, 130, 120, 14, i ? '#ffd0dc' : '#e4dcf4'); g.lineWidth = 12; g.strokeStyle = i ? '#ffd0dc' : '#e4dcf4'; g.beginPath(); g.arc(466 + i * 250, 268, 30, -1.4, 1.4); g.stroke(); }
  const bowl = (x, y, r, c, c2) => { g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x - r * 0.85, y + r * 0.95, x - r * 0.3, y + r); g.lineTo(x + r * 0.3, y + r); g.quadraticCurveTo(x + r * 0.85, y + r * 0.95, x + r, y); g.closePath(); g.fillStyle = c; g.fill(); ell(g, x, y, r, r * 0.2, c2); fillRR(g, x - r * 0.34, y + r * 0.96, r * 0.68, r * 0.14, 6, c); line(g, x - r * 0.86, y + r * 0.42, x + r * 0.86, y + r * 0.42, 8, c2); };
  bowl(320, 660, 190, '#f4f0fa', '#b89ae0'); bowl(760, 716, 138, '#fff2f4', '#ff9ab4');
  line(g, 140, 884, 500, 878, 12, '#6a3a5a'); line(g, 140, 900, 500, 896, 12, '#6a3a5a'); line(g, 640, 886, 880, 882, 10, '#ff8fb1'); line(g, 640, 900, 880, 898, 10, '#ff8fb1');
  if (tagK > 0) { g.save(); g.globalAlpha = clamp(tagK); priceTag(g, 470, 790, '480円', -0.08); priceTag(g, 880, 810, '380円', 0.1); g.restore(); }
}
// スリッパ（上から）。big＝大人用、small＝子ども用（ハナ）。foot＝大人用に足を入れる
export function slippers(g, { small = 1, big = 0, hiK = 0, foot = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#b08a60'], [1, '#6a4c30']]); for (let i = 0; i < 8; i++) line(g, -300, 100 + i * 230, W + 300, 100 + i * 230, 5, 'rgba(60,36,16,.28)');
  const one = (x, y, s, c, c2, nm, ft) => { g.save(); g.translate(x, y); g.scale(s, s); ell(g, 8, 14, 98, 236, 'rgba(0,0,0,.25)'); ell(g, 0, 0, 94, 230, c2); if (ft > 0) { g.save(); g.translate(0, (1 - ft) * 420); fillRR(g, -58, 0, 116, 1400, 50, '#5a5a6a'); ell(g, 0, -40, 66, 170, '#5a5a6a'); g.restore(); }
    g.beginPath(); g.moveTo(-98, -10); g.bezierCurveTo(-112, -300, 112, -300, 98, -10); g.quadraticCurveTo(0, -60, -98, -10); g.closePath(); g.fillStyle = c; g.fill(); if (nm) hand(g, nm, 0, -122, { size: 74, align: 'center', color: '#2a1c3a', seed: 4 }); g.restore(); };
  if (big > 0) { g.save(); g.globalAlpha = clamp(big); one(250, 640, 1.35, '#b89ae0', '#e8ddf6', '', foot); one(510, 640, 1.35, '#b89ae0', '#e8ddf6', '', foot); g.restore(); }
  const sx = big > 0 ? 770 : 420, d = big > 0 ? 180 : 250, s = big > 0 ? 0.92 : 1.35; one(sx, big > 0 ? 780 : 660, s, '#ff9ab4', '#ffe2ea', 'ハ', 0); one(sx + d, big > 0 ? 780 : 660, s, '#ff9ab4', '#ffe2ea', 'ナ', 0);
  if (hiK > 0) { g.save(); g.globalAlpha = clamp(hiK); g.lineWidth = 10; g.strokeStyle = KB.red; g.beginPath(); g.ellipse(sx + d / 2, (big > 0 ? 780 : 660) - 165 * s, 230 * s * 1.05, 105 * s, 0, 0, 7); g.stroke(); g.restore(); }
}
// ---------- 2号室の玄関（内側から）。knob＝つまみが回る、open 0..1＝ドアが開く。draw＝開いた所に立つ人 ----------
export function genkan2(g, { t = 0, knob = 0, open = 0, draw = null } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#5a5246'], [1, '#262218']]);
  fillRR(g, 250, 180, 580, 1040, 6, '#3a2e24');
  if (open > 0) { g.save(); g.beginPath(); g.rect(274, 204, 532, 1016); g.clip(); vgrad(g, 274, 204, 532, 1016, [[0, '#e8ecee'], [1, '#c0b8a8']]); if (draw) draw(g); g.restore(); glow(g, 540, 700, 760, 'rgba(255,245,225,1)', 0.22 * open); }
  const dw = 532 * (1 - open * 0.86); fillRR(g, 274, 204, dw, 1016, 3, '#7a5e46'); for (let i = 1; i < 4; i++) line(g, 274 + dw * i / 4, 204, 274 + dw * i / 4, 1220, 4, 'rgba(40,24,12,.35)');
  if (open < 0.3) { fillRR(g, 700, 640, 76, 230, 14, '#b8a878'); circ(g, 738, 800, 34, '#d8c890'); g.save(); g.translate(738, 700); g.rotate(knob * Math.PI / 2); fillRR(g, -9, -34, 18, 68, 8, '#efe4bc'); g.restore(); if (knob > 0 && knob < 1.01) glow(g, 738, 700, 200, 'rgba(255,230,160,1)', 0.4); }
  fillRR(g, -100, 1220, W + 200, 40, 4, '#8a6a48'); vgrad(g, -100, 1260, W + 200, 900, [[0, '#4a3826'], [1, '#17110a']]);
}
