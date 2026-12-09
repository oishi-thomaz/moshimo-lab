// 「フリマ」の場面：フリマアプリ「ウリカ」（架空。ロゴも実在のアプリに似せない）の画面、中古のベビーカー、
//   病院のネームバンド（2本並べる）、へその緒の桐箱、母子手帳の出生の記録、助産師のノート、ロック画面の通知、幼稚園の門
import { W, H, clamp, lerp, inv, ease, easeOut, rng, rr, fillRR, circ, ell, poly, line, vgrad, glow, rgba, mix, text, FONT, SERIF } from './core.js';
import { toneRect } from './noir.js';
import { hand } from './okihaisets.js';

export const FM = {
  red: '#e8383f', red2: '#ff6b6b', app: '#e8383f', pink: '#f4a3bd', pink2: '#e98aa8', paper: '#fbfaf6', ink: '#1b2a4a',
  wood: '#d9c29a', wood2: '#c4a878', cream: '#f3ead8', line: '#2fb85a', ui: '#f5f5f7', uiText: '#17181c', uiSub: '#70747e',
};

// ---------- アプリのアイコン（赤い角丸に白い値札） ----------
export function uricaIcon(g, x, y, r, c = FM.app) {
  fillRR(g, x - r, y - r, r * 2, r * 2, r * 0.45, c);
  g.save(); g.translate(x, y); g.rotate(-0.5);
  poly(g, [[-r * 0.55, -r * 0.32], [r * 0.25, -r * 0.32], [r * 0.6, 0], [r * 0.25, r * 0.32], [-r * 0.55, r * 0.32]], '#fff');
  circ(g, r * 0.22, 0, r * 0.1, c); g.restore();
}
export function talkIcon(g, x, y, r) {
  fillRR(g, x - r, y - r, r * 2, r * 2, r * 0.45, FM.line);
  ell(g, x, y - r * 0.05, r * 0.66, r * 0.5, '#fff'); poly(g, [[x - r * 0.25, y + r * 0.3], [x - r * 0.4, y + r * 0.62], [x + r * 0.05, y + r * 0.38]], '#fff');
}

// ---------- ロック画面の通知（app＝'urica'|'talk'） ----------
export function lockF(g, { t = 0, date = '12月5日 土曜日', clock = '14:20', notifs = [], dim = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, mix('#2a2430', '#07080c', dim)], [0.6, '#100f16'], [1, '#06070a']]);
  text(g, date, 540, 200, { size: 42, color: 'rgba(255,255,255,.85)', weight: 500 });
  text(g, clock, 540, 330, { size: 190, color: '#f4f6fa', weight: 500 });
  let y = 500;
  for (const n of notifs) {
    const a = easeOut(clamp((t - (n.t || 0)) / 0.3)); if (a <= 0) continue;
    g.save(); g.globalAlpha = a; g.translate(0, (1 - a) * -40);
    fillRR(g, 60, y, 960, 220, 44, 'rgba(236,240,250,.17)');
    if (n.app === 'talk') talkIcon(g, 140, y + 70, 34); else uricaIcon(g, 140, y + 70, 34);
    text(g, n.app === 'talk' ? 'トーク' : 'ウリカ', 196, y + 70, { size: 30, color: 'rgba(255,255,255,.7)', align: 'left', weight: 600 });
    text(g, n.time || '今', 980, y + 70, { size: 30, color: 'rgba(255,255,255,.6)', align: 'right', weight: 500 });
    text(g, n.title || '', 100, y + 134, { size: 44, color: '#fff', align: 'left', weight: 900 });
    if (n.body) text(g, n.body, 100, y + 186, { size: 36, color: 'rgba(255,255,255,.88)', align: 'left', weight: 600 });
    g.restore(); y += 246;
  }
  if (notifs.length) glow(g, 540, 640, 700, 'rgba(255,150,160,1)', 0.08);
}

// ---------- ベビーカー（横から。x,y＝床の中心、s＝大きさ）。pocket＝背もたれの後ろのポケットから白いバンドがのぞく ----------
export function stroller(g, x, y, s = 1, { pocket = 1, col = '#5d6f86', col2 = '#4a5a6e', fold = 0 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  ell(g, 0, 8, 330, 34, 'rgba(0,0,0,.3)');
  // 車輪
  for (const wx of [-230, -150, 170, 250]) { circ(g, wx, -48, 48, '#22252c'); circ(g, wx, -48, 30, '#3a3e48'); circ(g, wx, -48, 9, '#b8bcc6'); }
  // フレーム
  g.lineCap = 'round';
  line(g, -190, -60, 40, -330, 16, '#c9ccd4'); line(g, 210, -60, -20, -330, 16, '#b2b6c0');
  line(g, -40, -340, -210, -700, 16, '#c9ccd4'); fillRR(g, -270, -740, 120, 34, 16, '#30333b'); // 持ち手
  // シート（座面と背もたれ）
  g.beginPath(); g.moveTo(-170, -560); g.quadraticCurveTo(-120, -300, 10, -300); g.lineTo(200, -310); g.quadraticCurveTo(230, -360, 200, -400); g.lineTo(20, -400); g.quadraticCurveTo(-60, -420, -90, -600); g.closePath(); g.fillStyle = col; g.fill();
  toneRect(g, -200, -620, 440, 340, 'rgba(0,0,0,.12)', 8, 1.6);
  // ほろ
  g.beginPath(); g.moveTo(-200, -560); g.quadraticCurveTo(-180, -800, 60, -760); g.quadraticCurveTo(40, -640, -60, -600); g.closePath(); g.fillStyle = col2; g.fill();
  for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(-200 + i * 40, -560 - i * 4); g.quadraticCurveTo(-170 + i * 40, -780 + i * 18, 60 - i * 30, -760 + i * 40); g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.18)'; g.stroke(); }
  // 背もたれの後ろのポケット
  fillRR(g, -210, -520, 110, 150, 14, col2); line(g, -205, -500, -105, -500, 4, 'rgba(255,255,255,.25)');
  if (pocket > 0) { g.save(); g.globalAlpha = pocket; g.translate(-160, -510); g.rotate(-0.35); fillRR(g, -12, -70, 24, 80, 8, FM.pink); fillRR(g, -10, -70, 20, 40, 4, FM.paper); g.restore(); glow(g, -160, -540, 90, 'rgba(255,190,210,1)', 0.25 * pocket); }
  g.restore();
}

// ---------- ネームバンド（x,y＝中心、s＝大きさ、rot＝傾き）。print＝印刷の字 / 手書きの字。foot＝小さな足形のハンコ ----------
export function band(g, x, y, s = 1, { rot = 0, name = '長谷川ユイ ベビー', sex = '女', date = '2020.4.12', time = '2:10', weight = '3240', hosp = 'さくら産院', print = false, foot = true, hiW = 0, curl = 1, seed = 3 } = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  // ベルト（ゆるく丸まったピンクの帯）
  g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 24; g.shadowOffsetY = 10;
  g.beginPath(); g.moveTo(-430, 40); g.bezierCurveTo(-300, 70 * curl, -200, -10, 0, -10); g.bezierCurveTo(200, -10, 300, 70 * curl, 430, 40);
  g.lineWidth = 64; g.strokeStyle = FM.pink; g.lineCap = 'round'; g.stroke(); g.restore();
  g.beginPath(); g.moveTo(-430, 40); g.bezierCurveTo(-300, 70 * curl, -200, -10, 0, -10); g.bezierCurveTo(200, -10, 300, 70 * curl, 430, 40); g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.35)'; g.stroke();
  for (let i = 0; i < 5; i++) circ(g, 300 + i * 26, 22 + i * 4 * curl, 7, 'rgba(120,40,70,.45)'); // 調整の穴
  ell(g, -380, 34, 26, 22, '#f8d6e2'); circ(g, -380, 34, 9, 'rgba(120,40,70,.4)'); // ボタン
  // 名前の窓（白い紙）
  fillRR(g, -250, -90, 500, 170, 18, 'rgba(255,255,255,.55)');
  fillRR(g, -238, -80, 476, 150, 12, FM.paper);
  if (print) {
    text(g, name, -220, -46, { size: 40, color: '#14161c', align: 'left', weight: 900 });
    text(g, `${sex}  ${date}  ${time}`, -220, 2, { size: 30, color: '#2a2d36', align: 'left', weight: 700 });
    text(g, `${weight} g`, -220, 44, { size: 30, color: hiW ? FM.red : '#2a2d36', align: 'left', weight: 900 });
    text(g, hosp, 226, 44, { size: 24, color: '#6a6e78', align: 'right', weight: 700 });
  } else {
    hand(g, name, -224, -44, { size: 38, color: FM.ink, seed });
    hand(g, `${sex}  ${date}  ${time}`, -224, 4, { size: 30, color: FM.ink, seed: seed + 3 });
    hand(g, `${weight} g`, -224, 46, { size: 32, color: hiW ? FM.red : FM.ink, seed: seed + 5 });
    text(g, hosp, 226, 46, { size: 22, color: '#8a6a78', align: 'right', weight: 700 });
    if (foot) { g.save(); g.globalAlpha = 0.65; g.translate(170, -30); g.rotate(0.2); ell(g, 0, 0, 16, 28, '#b8324a'); for (let i = 0; i < 5; i++) circ(g, -12 + i * 6.5, -34 + Math.abs(i - 1) * 2, 4.2 - i * 0.4, '#b8324a'); g.restore(); }
  }
  if (hiW) { g.save(); g.globalAlpha = hiW; g.lineWidth = 7; g.strokeStyle = FM.red; g.beginPath(); g.ellipse(-150, 46, 110, 36, -0.04, 0, 7 * hiW); g.stroke(); g.restore(); }
  g.restore();
}

// ---------- 木のテーブルの上（真上から） ----------
export function table(g, { dim = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, mix('#8a6a4a', '#2a2018', dim)], [1, mix('#6e5236', '#1e160f', dim)]]);
  const R = rng(9); for (let i = 0; i < 40; i++) { const y = -300 + i * 62 + R() * 20; g.beginPath(); g.moveTo(-300, y); for (let x = -300; x < W + 300; x += 80) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 6); g.lineWidth = 2 + R() * 3; g.strokeStyle = 'rgba(40,24,10,.16)'; g.stroke(); }
}

// ---------- へその緒の桐箱（真上から。open 0..1 でふたがずれる） ----------
export function kiribako(g, x, y, s = 1, { open = 1, bandA = 1, name = '長谷川メイ' } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.save(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 30; g.shadowOffsetY = 14; fillRR(g, -300, -220, 600, 440, 10, FM.wood); g.restore();
  for (let i = 0; i < 9; i++) line(g, -296, -200 + i * 50, 296, -196 + i * 50, 2, 'rgba(120,90,50,.18)');
  fillRR(g, -270, -190, 540, 380, 6, '#f6f0e6'); // 中の綿
  for (let i = 0; i < 18; i++) { const R = rng(i + 2); ell(g, -250 + R() * 500, -170 + R() * 340, 40 + R() * 40, 20 + R() * 16, 'rgba(255,255,255,.6)'); }
  // へその緒の包み
  g.save(); g.translate(-150, -30); g.rotate(-0.1); fillRR(g, -70, -90, 140, 180, 8, '#fff'); line(g, -70, -20, 70, -20, 3, 'rgba(200,60,80,.6)'); text(g, 'へその緒', 0, 40, { size: 26, color: '#5a4a40', font: SERIF, weight: 700 }); g.restore();
  // 名前
  text(g, name, 160, -140, { size: 26, color: '#5a4a40', font: SERIF, weight: 700 });
  if (bandA > 0) { g.save(); g.globalAlpha = bandA; band(g, 90, 60, 0.4, { print: true, weight: '2980', rot: 0.05 }); g.restore(); }
  // ふた
  if (open < 1) { const k = ease(open); g.save(); g.translate(lerp(0, 520, k), lerp(0, -80, k)); g.rotate(lerp(0, 0.12, k)); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 30; fillRR(g, -310, -230, 620, 460, 10, FM.wood2); g.shadowColor = 'transparent'; for (let i = 0; i < 9; i++) line(g, -306, -210 + i * 50, 306, -206 + i * 50, 2, 'rgba(120,90,50,.2)'); text(g, '臍帯', 0, 0, { size: 90, color: '#5a4228', font: SERIF, weight: 900 }); g.restore(); }
  g.restore();
}

// ---------- 母子手帳の出生の記録（紙。hi＝体重の行を赤で囲む 0..1） ----------
export function techo(g, { t = 0, hi = 0, weight = '3240', time = '午前 2時10分', hosp = 'さくら産院' } = {}) {
  table(g, { dim: 0.2 });
  g.save(); g.translate(540, 760); g.rotate(-0.03);
  g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 40; g.shadowOffsetY = 18; fillRR(g, -420, -520, 840, 1040, 12, '#fffdf7'); g.shadowColor = 'transparent';
  fillRR(g, -420, -520, 840, 110, 12, '#f3c6d3'); text(g, '出産の状態', 0, -464, { size: 46, color: '#5a2a3a', weight: 900 });
  const rows = [['出産日時', `2020年4月12日 ${time}`], ['出産場所', hosp], ['性別', '女'], ['体重', `${weight} g`], ['身長', '49.5 cm'], ['母の氏名', '長谷川ユイ']];
  rows.forEach(([k, v], i) => {
    const y = -340 + i * 130; line(g, -380, y + 60, 380, y + 60, 2, 'rgba(90,60,60,.25)');
    text(g, k, -360, y, { size: 34, color: '#7a6a6a', align: 'left', weight: 700 });
    hand(g, v, -110, y, { size: k === '体重' ? 50 : 40, color: k === '体重' && hi ? FM.red : FM.ink, seed: 11 + i });
    if (k === '体重' && hi) { g.save(); g.globalAlpha = hi; g.lineWidth = 8; g.strokeStyle = FM.red; g.beginPath(); g.ellipse(30, y, 210, 58, -0.02, 0, 7 * hi); g.stroke(); g.restore(); }
  });
  g.restore();
}

// ---------- フリマの商品ページ（スマホの中 w×h） ----------
export function itemPage(p, w, h, { t = 0, sold = 1, price = '3,800', title = 'ベビーカー A型 両対面 美品', seller = 'kana_s', soldA = 1, img = null, desc = '', hiDesc = 0 } = {}) {
  p.fillStyle = '#fff'; p.fillRect(0, 0, w, h);
  // 写真（説明文を出すときは写真を短くして、説明を画面に収める）
  const ph = desc ? 440 : 560, o = desc ? -120 : 0;
  vgrad(p, 0, 0, w, ph, [[0, '#ece7df'], [1, '#d9d2c6']]);
  if (img) { p.save(); p.beginPath(); p.rect(0, 0, w, ph); p.clip(); img(p, w, ph); p.restore(); } else stroller(p, w / 2 + 30, 520, 0.62, { pocket: 0 });
  text(p, '‹', 40, 76, { size: 64, color: '#333', weight: 500 });
  if (sold) { p.save(); p.globalAlpha = soldA; poly(p, [[0, 0], [250, 0], [0, 250]], FM.red); p.translate(70, 70); p.rotate(-Math.PI / 4); text(p, 'SOLD', 0, 0, { size: 50, color: '#fff', weight: 900 }); p.restore(); }
  // 文字
  text(p, title, 40, 620 + o, { size: 40, color: FM.uiText, align: 'left', weight: 900 });
  text(p, `¥${price}`, 40, 700 + o, { size: 58, color: FM.uiText, align: 'left', weight: 900 });
  text(p, '送料込み', 40 + 34 * price.length + 70, 708 + o, { size: 26, color: FM.uiSub, align: 'left', weight: 700 });
  line(p, 30, 770 + o, w - 30, 770 + o, 2, '#eee');
  let y = 820 + o;
  if (desc) {
    const ls = String(desc).split('\n');
    text(p, '商品の説明', 40, y, { size: 28, color: FM.uiSub, align: 'left', weight: 700 });
    if (hiDesc > 0) { p.save(); p.globalAlpha = clamp(hiDesc) * (0.45 + 0.2 * Math.sin(t * 5)); fillRR(p, 24, y + 26, w - 48, ls.length * 52 + 26, 16, FM.red2); p.restore(); }
    ls.forEach((s2, i) => text(p, s2, 40, y + 66 + i * 52, { size: 34, color: FM.uiText, align: 'left', weight: 700 }));
    y += 66 + ls.length * 52 + 20; line(p, 30, y, w - 30, y, 2, '#eee'); y += 46;
  }
  text(p, '出品者', 40, y, { size: 28, color: FM.uiSub, align: 'left', weight: 700 });
  circ(p, 80, y + 80, 44, '#c9b8a8'); text(p, seller[0].toUpperCase(), 80, y + 82, { size: 40, color: '#fff' });
  text(p, seller, 146, y + 64, { size: 40, color: FM.uiText, align: 'left', weight: 900 });
  text(p, '★★★★★  12', 146, y + 112, { size: 28, color: '#f2a31b', align: 'left', weight: 700 });
}

// ---------- 取引メッセージ（白いアプリの画面。msgs＝[{t, text, me, img}]） ----------
export function tradeChat(p, w, h, { t = 9, msgs = [], title = '取引メッセージ', sub = 'ベビーカー A型 両対面 美品', scroll = 0, hi = -1 } = {}) {
  p.fillStyle = FM.ui; p.fillRect(0, 0, w, h);
  let y = 230 - scroll;
  msgs.forEach((m, i) => {
    const a = clamp((t - (m.t || 0)) / 0.25); if (a <= 0) return;
    p.save(); p.globalAlpha = a;
    if (m.img) { const iw = 470, ih = 330, x = m.me ? w - 40 - iw : 110; if (!m.me) { circ(p, 60, y + 36, 32, '#c9b8a8'); text(p, 'K', 60, y + 38, { size: 30, color: '#fff' }); } fillRR(p, x - 6, y - 6, iw + 12, ih + 12, 22, '#fff'); p.save(); rr(p, x, y, iw, ih, 18); p.clip(); p.translate(x, y); m.img(p, iw, ih); p.restore(); p.restore(); y += ih + 30; return; }
    p.font = `800 36px ${FONT}`;
    const lines = String(m.text).split('\n'), bw = Math.min(w - 170, Math.max(...lines.map(s => p.measureText(s).width)) + 56), bh = lines.length * 50 + 34;
    const x = m.me ? w - 30 - bw : 110;
    if (!m.me) { circ(p, 60, y + 36, 32, '#c9b8a8'); text(p, 'K', 60, y + 38, { size: 30, color: '#fff' }); }
    if (i === hi) { p.save(); p.globalAlpha = 0.35 + 0.25 * Math.sin(t * 5); fillRR(p, x - 10, y - 10, bw + 20, bh + 20, 34, FM.red2); p.restore(); }
    fillRR(p, x, y, bw, bh, 26, m.me ? FM.app : '#fff');
    lines.forEach((s, k) => text(p, s, x + 28, y + 41 + k * 50, { size: 36, color: m.me ? '#fff' : FM.uiText, align: 'left' }));
    if (m.time && (m.me || x + bw + 80 < w)) text(p, m.time, m.me ? x - 12 : x + bw + 12, y + bh - 14, { size: 22, color: '#9a9ea8', align: m.me ? 'right' : 'left', weight: 600 });
    p.restore(); y += bh + 22;
  });
  // ヘッダー
  fillRR(p, 0, 0, w, 190, 0, '#fff'); line(p, 0, 190, w, 190, 2, '#e6e6ea');
  text(p, '‹', 40, 82, { size: 64, color: '#333', weight: 500 }); text(p, title, w / 2, 82, { size: 40, color: FM.uiText, weight: 900 });
  fillRR(p, 30, 120, 60, 54, 8, '#ddd6cc'); stroller(p, 60, 168, 0.06, { pocket: 0 });
  text(p, sub, 108, 148, { size: 28, color: FM.uiSub, align: 'left', weight: 700 });
}

// ---------- 助産師の古いノート（紙の写真。k 0..1 で最後の行が出る） ----------
export function mitsukoNote(g, w, h, { k = 1 } = {}) {
  vgrad(g, 0, 0, w, h, [[0, '#e9dfc8'], [1, '#d8cbb0']]);
  for (let i = 0; i < 8; i++) line(g, 20, 50 + i * 44, w - 20, 50 + i * 44, 2, 'rgba(70,90,140,.28)');
  line(g, 70, 0, 70, h, 2, 'rgba(200,80,80,.35)');
  hand(g, '4月12日', 90, 64, { size: 28, color: '#2a2a40', seed: 21, style: 'b' });
  hand(g, '2時10分の子と、', 90, 132, { size: 32, color: '#2a2a40', seed: 22, style: 'b' });
  hand(g, '2時50分の子。', 90, 198, { size: 32, color: '#2a2a40', seed: 24, style: 'b' });
  if (k > 0) hand(g, '私が、取り違えました。', 84, 272, { size: 31, color: '#7a1a1a', seed: 23, style: 'b', alpha: k });
  g.save(); g.globalAlpha = 0.18; ell(g, w * 0.75, h * 0.7, 80, 50, '#7a5a30'); g.restore(); // しみ
}

// ---------- 幼稚園の門（朝。背景だけ） ----------
export function gate(g, { dim = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, mix('#cfe0ea', '#2a3038', dim)], [1, mix('#e8e2d6', '#1a1c20', dim)]]);
  vgrad(g, -300, 1100, W + 600, 900, [[0, mix('#c8b89c', '#2a241c', dim)], [1, mix('#b0a084', '#1a1610', dim)]]);
  // 門柱とフェンス
  for (const gx of [80, 1000]) { fillRR(g, gx - 50, 300, 100, 820, 6, mix('#e9e4da', '#3a3630', dim)); fillRR(g, gx - 60, 280, 120, 40, 6, mix('#d8d0c2', '#302c26', dim)); }
  for (let i = 0; i < 16; i++) line(g, 150 + i * 52, 700, 150 + i * 52, 1110, 8, mix('#f4f1ea', '#3a3a3a', dim));
  line(g, 130, 720, 950, 720, 10, mix('#f4f1ea', '#3a3a3a', dim)); line(g, 130, 1090, 950, 1090, 10, mix('#f4f1ea', '#3a3a3a', dim));
  fillRR(g, 30, 420, 100, 300, 6, mix('#f6f2ea', '#444444', dim)); [...'みなと幼稚園'].forEach((ch, i) => text(g, ch, 80, 455 + i * 46, { size: 38, color: mix('#3a3a3a', '#aaa', dim), weight: 800, font: SERIF }));
  // 木
  circ(g, 860, 360, 200, mix('#9fc08a', '#2a3a2a', dim)); circ(g, 720, 300, 150, mix('#b0cc98', '#2e3e2e', dim));
}

// ---------- お下がりの小さな商品写真（kind＝bib|dress|boots|hat|shirt|pants|coat|bag） ----------
export function thumb(p, x, y, s, kind = 'dress', col = FM.pink) {
  p.save(); p.translate(x, y); p.scale(s, s);
  fillRR(p, -55, -55, 110, 110, 12, '#efe9e0');
  if (kind === 'bib') { circ(p, 0, 6, 36, col); circ(p, 0, -18, 16, '#efe9e0'); }
  else if (kind === 'dress') { poly(p, [[-14, -38], [14, -38], [20, -20], [38, 36], [-38, 36], [-20, -20]], col); line(p, -20, -20, 20, -20, 4, 'rgba(255,255,255,.6)'); }
  else if (kind === 'boots') { for (const bx of [-22, 14]) { fillRR(p, bx - 10, -34, 22, 52, 6, col); fillRR(p, bx - 10, 8, 34, 18, 7, col); } }
  else if (kind === 'hat') { ell(p, 0, 14, 44, 12, col); p.beginPath(); p.ellipse(0, 10, 28, 30, 0, Math.PI, 0); p.fillStyle = col; p.fill(); }
  else if (kind === 'shirt') { poly(p, [[-16, -34], [16, -34], [40, -18], [30, -4], [22, -10], [22, 36], [-22, 36], [-22, -10], [-30, -4], [-40, -18]], col); }
  else if (kind === 'pants') { poly(p, [[-26, -34], [26, -34], [30, 38], [6, 38], [0, -6], [-6, 38], [-30, 38]], col); }
  else if (kind === 'coat') { poly(p, [[-18, -36], [18, -36], [36, -14], [34, 38], [-34, 38], [-36, -14]], col); line(p, 0, -30, 0, 36, 3, 'rgba(0,0,0,.25)'); for (let i = 0; i < 3; i++) circ(p, 6, -16 + i * 18, 3, '#fff'); }
  else if (kind === 'bag') { fillRR(p, -32, -14, 64, 48, 10, col); p.beginPath(); p.arc(0, -14, 18, Math.PI, 0); p.lineWidth = 6; p.strokeStyle = col; p.stroke(); }
  // 部屋の物（第4話：マキの出品）
  else if (kind === 'fridge') { fillRR(p, -26, -42, 52, 84, 6, col); line(p, -26, -8, 26, -8, 3, 'rgba(0,0,0,.25)'); line(p, 18, -34, 18, -16, 4, '#8a8f9a'); line(p, 18, 0, 18, 22, 4, '#8a8f9a'); }
  else if (kind === 'washer') { fillRR(p, -34, -38, 68, 76, 8, col); line(p, -34, -22, 34, -22, 3, 'rgba(0,0,0,.2)'); circ(p, 0, 8, 22, '#8aa0b8'); circ(p, 0, 8, 15, '#c8d6e6'); }
  else if (kind === 'bike') { p.lineWidth = 5; p.strokeStyle = '#3a3e48'; for (const bx of [-24, 24]) { p.beginPath(); p.arc(bx, 18, 18, 0, 7); p.stroke(); } line(p, -24, 18, -2, -10, 6, col); line(p, -2, -10, 24, 18, 6, col); line(p, -2, -10, 18, -14, 6, col); line(p, -8, -22, 6, -22, 6, '#3a3e48'); line(p, 18, -14, 20, -28, 5, '#3a3e48'); }
  else if (kind === 'table') { fillRR(p, -42, -12, 84, 14, 4, col); fillRR(p, -36, 2, 8, 30, 2, col); fillRR(p, 28, 2, 8, 30, 2, col); }
  else if (kind === 'futon') { fillRR(p, -40, -14, 80, 44, 10, col); fillRR(p, -34, -30, 40, 20, 8, '#fff'); }
  else if (kind === 'shelf') { fillRR(p, -30, -42, 60, 84, 3, col); for (let i = 0; i < 3; i++) { fillRR(p, -24, -36 + i * 27, 48, 21, 2, '#efe9e0'); fillRR(p, -20, -32 + i * 27, 8, 17, 1, ['#c98a7a', '#8a9ab8', '#7ab8a0'][i]); } }
  else if (kind === 'tv') { fillRR(p, -42, -30, 84, 52, 4, col); fillRR(p, -37, -25, 74, 42, 2, '#4a5468'); fillRR(p, -10, 22, 20, 12, 2, col); }
  else if (kind === 'lamp') { poly(p, [[-20, -40], [20, -40], [28, -14], [-28, -14]], col); line(p, 0, -14, 0, 30, 5, '#8a8f9a'); ell(p, 0, 34, 20, 6, '#8a8f9a'); }
  p.restore();
}
// メイのお下がり（売れた記録）。2023年〜、買った人はすべて maki_n
export const OSAGARI = [
  ['スタイ 3枚セット 女の子', '500', '2023.4.18', 'bib', '#f4a3bd'], ['ワンピース 90cm 花柄', '800', '2023.6.2', 'dress', '#e98aa8'],
  ['長靴 15cm ピンク', '600', '2023.10.9', 'boots', '#f08aa0'], ['帽子 48cm', '400', '2023.12.1', 'hat', '#f3d28a'],
  ['Tシャツ 100cm 2枚', '600', '2024.3.20', 'shirt', '#a8c8e8'], ['ズボン 100cm', '500', '2024.5.11', 'pants', '#8a9ab8'],
  ['コート 100cm', '1,200', '2024.11.3', 'coat', '#c98a7a'], ['通園バッグ 名前なし', '900', '2025.3.28', 'bag', '#e8b84a'],
  ['ワンピース 110cm', '900', '2025.6.14', 'dress', '#b8a2e0'], ['長靴 17cm', '700', '2025.9.30', 'boots', '#7ab8a0'],
  ['Tシャツ 110cm', '400', '2025.10.4', 'shirt', '#f4a3bd'], ['帽子 52cm', '500', '2026.4.6', 'hat', '#a8c8e8'],
  ['コート 110cm', '1,500', '2026.10.21', 'coat', '#8a9ab8'], ['ワンピース 120cm', '1,000', '2026.11.8', 'dress', '#e98aa8'],
];
// 売れた記録（スマホの中 w×h）。hi＝買った人の名前を赤く囲む 0..1、count＝見出しの件数を光らせる 0..1、scroll＝下へずらす px
// head＝見出し（ほかの人の出品ページ）、行の6つ目＝購入者（なければ maki_n）、soldHi 0..1＝商品の写真に SOLD の札を上から順に押す
export function soldList(p, w, h, { t = 0, hi = 0, count = 0, scroll = 0, rows = OSAGARI, head = '出品した商品', soldHi = 0 } = {}) {
  p.fillStyle = '#fff'; p.fillRect(0, 0, w, h);
  const rh = 150;
  rows.forEach(([title, price, date, kind, col, buyer = 'maki_n'], i) => {
    const y = 290 + i * rh - scroll; if (y < 140 || y > h + 20) return;
    const a = clamp((t - i * 0.06) / 0.25); if (a <= 0) return;
    p.save(); p.globalAlpha = a;
    thumb(p, 90, y + rh / 2 - 6, 1.05, kind, col);
    p.save(); p.globalAlpha *= 0.9; poly(p, [[33, y + 13], [83, y + 13], [33, y + 63]], FM.red); p.restore();
    text(p, title, 170, y + 34, { size: 30, color: FM.uiText, align: 'left', weight: 800 });
    text(p, `¥${price}`, 170, y + 80, { size: 30, color: FM.uiText, align: 'left', weight: 900 });
    text(p, date, w - 30, y + 80, { size: 24, color: FM.uiSub, align: 'right', weight: 700 });
    text(p, '購入者', 170, y + 120, { size: 24, color: FM.uiSub, align: 'left', weight: 700 });
    text(p, buyer, 260, y + 120, { size: 28, color: hi ? mix(FM.uiText, FM.red, clamp(hi)) : FM.uiText, align: 'left', weight: 900 });
    if (hi > 0 && buyer === 'maki_n') { p.save(); p.globalAlpha *= clamp(hi); p.lineWidth = 4; p.strokeStyle = FM.red; p.beginPath(); p.ellipse(310, y + 120, 72, 24, 0, 0, 7 * clamp(hi)); p.stroke(); p.restore(); }
    const sk = clamp(soldHi * rows.length * 1.2 - i);
    if (sk > 0) { p.save(); p.translate(90, y + rh / 2 - 6); p.rotate(-0.25); const sc = 1 + (1 - easeOut(sk)) * 0.8; p.scale(sc, sc); p.globalAlpha *= sk; fillRR(p, -62, -24, 124, 48, 8, FM.red); text(p, 'SOLD', 0, 2, { size: 34, color: '#fff', weight: 900 }); p.restore(); }
    line(p, 30, y + rh - 2, w - 30, y + rh - 2, 2, '#eee');
    p.restore();
  });
  // ヘッダー
  fillRR(p, 0, 0, w, 270, 0, '#fff'); line(p, 0, 270, w, 270, 2, '#e6e6ea');
  text(p, '‹', 40, 82, { size: 64, color: '#333', weight: 500 }); text(p, head, w / 2, 82, { size: 40, color: FM.uiText, weight: 900 });
  uricaIcon(p, w - 70, 82, 30);
  const tabs = ['出品中', '取引中', '売却済み']; tabs.forEach((s, i) => { const x = w / 6 + i * w / 3; text(p, s, x, 160, { size: 30, color: i === 2 ? FM.red : FM.uiSub, weight: 900 }); if (i === 2) line(p, x - 80, 190, x + 80, 190, 6, FM.red); });
  if (count > 0) { p.save(); p.globalAlpha = 0.25 + 0.25 * Math.sin(t * 5); fillRR(p, w / 2 - 150, 206, 300, 54, 27, FM.red2); p.restore(); }
  text(p, `売却済み ${rows.length}件`, w / 2, 234, { size: 30, color: count > 0 ? FM.red : FM.uiSub, weight: 900 });
}
// 血液型（3人の丸。x＝A型の子に赤いバツ k 0..1）
export function bloodCard(g, { t = 0, k = 0, x = 0 } = {}) {
  const P3 = [['ユイ', 'O', 300, 520], ['タクヤ', 'O', 780, 520], ['メイ', 'A', 540, 900]];
  P3.forEach(([nm, bt, cx, cy], i) => {
    const a = easeOut(clamp((t - i * 0.35) / 0.35)); if (a <= 0) return;
    g.save(); g.globalAlpha = a;
    if (i === 2) { line(g, 300, 640, 500, 790, 8, 'rgba(255,255,255,.35)'); line(g, 780, 640, 580, 790, 8, 'rgba(255,255,255,.35)'); }
    circ(g, cx, cy, 130, i === 2 ? FM.pink : '#e9edf3'); circ(g, cx, cy, 116, i === 2 ? '#fff4f7' : '#ffffff');
    text(g, bt, cx, cy - 10, { size: 120, color: i === 2 ? FM.red : '#2a2d36', weight: 900 });
    text(g, '型', cx, cy + 74, { size: 34, color: '#6a6e78', weight: 800 });
    text(g, nm, cx, cy - 175, { size: 44, color: '#f4f6f8', weight: 900 });
    g.restore();
  });
  if (x > 0) { g.save(); g.globalAlpha = clamp(x); const s = 120 * easeOut(clamp(x)); g.lineCap = 'round'; line(g, 540 - s, 900 - s, 540 + s, 900 + s, 22, FM.red); line(g, 540 + s, 900 - s, 540 - s, 900 + s, 22, FM.red); g.restore(); }
  if (k > 0) { g.save(); g.globalAlpha = clamp(k); text(g, 'O型 ＋ O型 → O型だけ', 540, 1140, { size: 46, color: '#fff', weight: 900 }); g.restore(); }
}

// ---------- 名前の刺しゅう入りのスタイ（商品の写真 w×h。ユイが3年前に出品したもの） ----------
export function bibPhoto(p, w, h, { name = 'メイ' } = {}) {
  vgrad(p, 0, 0, w, h, [[0, '#f1ece4'], [1, '#ddd5c8']]);
  const cx = w / 2, cy = h * 0.55, r = Math.min(w, h) * 0.36;
  p.save(); p.shadowColor = 'rgba(0,0,0,.2)'; p.shadowBlur = 24; p.shadowOffsetY = 10; circ(p, cx, cy, r, '#fbe3ea'); p.restore();
  circ(p, cx, cy - r * 0.62, r * 0.36, '#f1ece4'); // 首まわり
  p.save(); p.beginPath(); p.arc(cx, cy, r * 0.92, 0, 7); p.setLineDash([10, 8]); p.lineWidth = 4; p.strokeStyle = FM.pink2; p.stroke(); p.restore();
  fillRR(p, cx + r * 0.62, cy - r * 0.78, r * 0.3, r * 0.22, 8, '#fff'); // スナップ
  text(p, name, cx, cy + r * 0.25, { size: r * 0.42, color: FM.red, weight: 900, font: SERIF });
  for (let i = 0; i < 3; i++) circ(p, cx - r * 0.3 + i * r * 0.3, cy + r * 0.62, r * 0.05, FM.pink2);
}

// ---------- クローゼット（マキの部屋・夜）。open 0..1 で扉が開く。袋に入ったままのたたんだ服。hi 0..1＝袋の口のシールを赤く囲む ----------
const CLOSET = [['dress', '#e98aa8'], ['boots', '#f08aa0'], ['bib', '#f4a3bd'], ['hat', '#f3d28a'], ['shirt', '#a8c8e8'], ['pants', '#8a9ab8'], ['coat', '#c98a7a'],
  ['bag', '#e8b84a'], ['dress', '#b8a2e0'], ['boots', '#7ab8a0'], ['shirt', '#f4a3bd'], ['hat', '#a8c8e8'], ['coat', '#8a9ab8'], ['dress', '#f4a3bd']];
export function closet(g, { t = 0, open = 1, hi = 0, light = 1, hand: hd = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#1c1a22'], [1, '#0a090d']]);
  // 中（奥の壁と棚）
  fillRR(g, 90, 160, 900, 1560, 8, '#2e2a30'); vgrad(g, 90, 160, 900, 1560, [[0, 'rgba(255,240,220,.10)'], [1, 'rgba(0,0,0,.35)']]);
  const sh = [470, 820, 1170, 1520];
  for (const y of sh) { fillRR(g, 100, y, 880, 26, 4, '#8a7258'); fillRR(g, 100, y + 26, 880, 10, 2, 'rgba(0,0,0,.35)'); }
  line(g, 110, 260, 970, 260, 10, '#9aa0aa'); // ハンガーパイプ
  // たたんだ服（透明の袋入り）を棚に並べる。上の段から4・4・3・3
  const per = [4, 4, 3, 3]; let k = 0;
  per.forEach((n, row) => {
    const y = sh[row] - 130, gap = 880 / n;
    for (let i = 0; i < n; i++) {
      const [kind, col] = CLOSET[k++], x = 100 + gap * (i + 0.5);
      fillRR(g, x - 100, y - 30, 200, 150, 14, col); fillRR(g, x - 100, y - 30, 200, 26, 10, 'rgba(255,255,255,.18)');
      line(g, x - 90, y + 40, x + 90, y + 40, 3, 'rgba(0,0,0,.12)');
      g.save(); g.translate(x, y + 48); g.scale(0.55, 0.55); thumb(g, 0, 0, 1, kind, col); g.restore();
      // 袋（光るふち）と口のシール（送ったときのまま）
      g.save(); g.globalAlpha = 0.55; g.lineWidth = 4; g.strokeStyle = 'rgba(235,245,255,.75)'; rr(g, x - 110, y - 42, 220, 174, 18); g.stroke(); g.restore();
      fillRR(g, x - 110, y - 46, 220, 20, 8, 'rgba(230,240,255,.35)');
      fillRR(g, x - 36, y - 52, 72, 30, 6, '#f6f0e2'); uricaIcon(g, x - 18, y - 37, 10);
      if (hi > 0) { g.save(); g.globalAlpha = clamp(hi); g.lineWidth = 6; g.strokeStyle = FM.red; g.beginPath(); g.ellipse(x, y - 37, 64, 30, 0, 0, 7 * clamp(hi)); g.stroke(); g.restore(); }
    }
  });
  if (light > 0) glow(g, 540, 300, 760, 'rgba(255,230,200,1)', 0.12 * light);
  // 手（ユイの手が袋に伸びる）
  if (hd > 0) { const hx = lerp(1180, 760, ease(clamp(hd))), hy = 1080; g.save(); g.translate(hx, hy); g.rotate(-0.15); fillRR(g, 0, -46, 420, 92, 40, '#d9cdb8'); ell(g, -10, 0, 70, 52, '#e9c7a8'); for (let i = 0; i < 4; i++) fillRR(g, -92, -40 + i * 22, 70, 18, 9, '#e9c7a8'); g.restore(); }
  // 扉（左右にスライド）
  const d = ease(clamp(open)), dw = 450;
  for (const sd of [-1, 1]) {
    const x0 = sd < 0 ? 90 - d * dw * 0.92 : 540 + d * dw * 0.92;
    g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 30; fillRR(g, x0, 150, dw, 1580, 6, '#d8d2c8'); g.restore();
    vgrad(g, x0, 150, dw, 1580, [[0, 'rgba(255,255,255,.05)'], [1, 'rgba(0,0,0,.45)']]);
    fillRR(g, x0 + (sd < 0 ? dw - 40 : 20), 860, 20, 160, 10, '#a69e92');
  }
  vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(10,10,20,.15)'], [1, 'rgba(5,5,10,.45)']]);
}

// ---------- 寝顔（ふとんに横になった子ども。左手をほっぺの下に）。sepia＝古い写真の色 ----------
export function sleepKid(g, P, kidFn, { x = 540, y = 760, s = 3.2, sepia = 0, t = 0 } = {}) {
  const r = 66 * s;
  // まくら・ふとん
  ell(g, x + r * 0.2, y + r * 0.3, r * 2.0, r * 0.95, sepia ? '#e6d6b8' : '#eef0f6');
  g.save(); g.translate(x, y); g.rotate(-0.42); g.translate(-x, -y);
  kidFn(g, P, { x, y, s, eyes: 'closed', mouth: 'line', lightFrom: 'left', look: 0, t });
  g.restore();
  // 左手（見る側から右）をほっぺの下に
  g.save(); g.translate(x + r * 0.55, y + r * 0.95); g.rotate(-0.5);
  ell(g, 0, 0, r * 0.42, r * 0.2, '#efcdb0'); for (let i = 0; i < 4; i++) ell(g, -r * 0.32 + i * r * 0.15, -r * 0.14, r * 0.08, r * 0.12, '#efcdb0');
  g.restore();
  // かけぶとん
  g.beginPath(); g.moveTo(x - r * 2.6, y + r * 1.25); g.quadraticCurveTo(x, y + r * 0.95, x + r * 2.6, y + r * 1.4); g.lineTo(x + r * 2.6, y + r * 4); g.lineTo(x - r * 2.6, y + r * 4); g.closePath();
  g.fillStyle = sepia ? '#c9a878' : '#f0b8c8'; g.fill(); toneRect(g, x - r * 2.6, y + r * 1.2, r * 5.2, r * 3, 'rgba(0,0,0,.1)', 9, 2);
  if (sepia) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(200,160,110,.55)'; g.fillRect(-300, -300, W + 600, H + 600); g.restore(); }
}
