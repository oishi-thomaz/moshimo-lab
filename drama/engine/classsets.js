// 「クラスLINE」の場面：架空のトークアプリ（実在のアプリのロゴ・色に似せない）のグループのトーク画面、メンバーの一覧、
//   別グループの画面写真（背景はひなの描いたひまわり）、遠足の写真、アイコン、夜の寝室
import { W, H, clamp, lerp, inv, ease, easeOut, rng, rr, fillRR, circ, ell, poly, line, vgrad, glow, rgba, mix, text, FONT, SERIF } from './core.js';
import { gate } from './furimasets.js';
import { cardboard } from './okihaisets.js';

export const KL = {
  sun: '#ffd23f', sun2: '#f5b82e', green: '#2fb85a', me: '#a6e39a', bg: '#d9e1ea', bg2: '#cfd8e2', ui: '#ffffff', text: '#17181c', sub: '#70747e',
  read: '#6e7480', sys: 'rgba(40,46,58,.38)', red: '#ff4b55', night: '#0b0f1c',
};

// ---------- アイコン（丸）。who＝'miho'（運動会のひなとミホ）|'reika'|'natsumi'|'yuki'|'hina'|文字1つ ----------
const AVC = ['#e8a87c', '#8ab8d8', '#b8d89a', '#d8a8c8', '#c8b88a', '#9ac8c0', '#d89a9a', '#a8a8d8'];
export function avatar(g, who, x, y, r) {
  g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip();
  if (who === 'miho' || who === 'hina') {
    vgrad(g, x - r, y - r, r * 2, r * 2, [[0, '#9fd0f0'], [1, '#d8f0ff']]); // 運動会の空
    vgrad(g, x - r, y + r * 0.45, r * 2, r, [[0, '#c9a874'], [1, '#b8925c']]); // 校庭
    // ミホ（左・お団子）
    circ(g, x - r * 0.3, y - r * 0.62, r * 0.2, '#2e2018'); ell(g, x - r * 0.3, y - r * 0.18, r * 0.36, r * 0.4, '#f1cfb2'); poly(g, [[x - r * 0.68, y - r * 0.24], [x - r * 0.3, y - r * 0.6], [x + r * 0.08, y - r * 0.24], [x - r * 0.3, y - r * 0.4]], '#2e2018');
    ell(g, x - r * 0.3, y + r * 0.62, r * 0.55, r * 0.42, '#c8d4cc');
    // ひな（右・黄色い帽子）
    ell(g, x + r * 0.36, y + r * 0.1, r * 0.3, r * 0.32, '#f4d4b8'); g.beginPath(); g.ellipse(x + r * 0.36, y - r * 0.06, r * 0.34, r * 0.26, 0, Math.PI, 0); g.fillStyle = KL.sun; g.fill();
    ell(g, x + r * 0.36, y + r * 0.72, r * 0.42, r * 0.36, '#ffe08a');
    for (const [ex, ey] of [[x - r * 0.42, y - r * 0.14], [x - r * 0.18, y - r * 0.14], [x + r * 0.27, y + r * 0.12], [x + r * 0.45, y + r * 0.12]]) circ(g, ex, ey, r * 0.035, '#2a2020');
  } else if (who === 'reika') {
    vgrad(g, x - r, y - r, r * 2, r * 2, [[0, '#f6d2dc'], [1, '#e8a8bc']]);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ell(g, x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3, r * 0.26, r * 0.16, '#fff3f6', a); }
    circ(g, x, y, r * 0.16, '#f2c14e');
  } else if (who === 'natsumi') {
    circ(g, x, y, r, '#cfe3c4'); ell(g, x, y + r * 0.15, r * 0.55, r * 0.5, '#b98a5a'); ell(g, x - r * 0.45, y - r * 0.15, r * 0.18, r * 0.32, '#8a5a32', -0.3); ell(g, x + r * 0.45, y - r * 0.15, r * 0.18, r * 0.32, '#8a5a32', 0.3);
    circ(g, x - r * 0.18, y + r * 0.05, r * 0.06, '#1a1210'); circ(g, x + r * 0.18, y + r * 0.05, r * 0.06, '#1a1210'); ell(g, x, y + r * 0.3, r * 0.12, r * 0.08, '#1a1210');
  } else if (who === 'yuki') {
    // ユキ：夕方の空と紙飛行機
    vgrad(g, x - r, y - r, r * 2, r * 2, [[0, '#9cc4e8'], [1, '#f4c8a8']]);
    poly(g, [[x - r * 0.55, y + r * 0.1], [x + r * 0.55, y - r * 0.35], [x - r * 0.05, y + r * 0.25]], '#fff');
    poly(g, [[x - r * 0.05, y + r * 0.25], [x + r * 0.55, y - r * 0.35], [x + r * 0.05, y + r * 0.5]], '#dfe6ee');
  } else if (who === 'kids') {
    // ひなとソラ（最終話：もう1人の私のアイコンが変わる）
    vgrad(g, x - r, y - r, r * 2, r * 2, [[0, '#bfe0f4'], [1, '#d8ecd0']]);
    for (const [dx, hc, pony] of [[-0.36, '#241a16', 1], [0.36, '#2a1c16', 0]]) {
      const cx = x + dx * r;
      ell(g, cx, y + r * 0.78, r * 0.36, r * 0.34, KL.sun); ell(g, cx, y + r * 0.12, r * 0.3, r * 0.32, '#f4d4b8');
      g.beginPath(); g.ellipse(cx, y - r * 0.02, r * 0.32, r * 0.24, 0, Math.PI, 0); g.fillStyle = hc; g.fill();
      if (pony) circ(g, cx + r * 0.28, y - r * 0.12, r * 0.1, hc);
      circ(g, cx - r * 0.1, y + r * 0.12, r * 0.035, '#2a2020'); circ(g, cx + r * 0.1, y + r * 0.12, r * 0.035, '#2a2020');
      g.beginPath(); g.arc(cx, y + r * 0.2, r * 0.09, 0.2, Math.PI - 0.2); g.lineWidth = Math.max(1, r * 0.03); g.strokeStyle = '#2a2020'; g.stroke();
    }
  } else {
    const k = [...String(who)].reduce((a, c) => a + c.charCodeAt(0), 0);
    circ(g, x, y, r, AVC[k % AVC.length]); text(g, String(who).slice(0, 1), x, y + 2, { size: r * 0.95, color: '#fff', weight: 800 });
  }
  g.restore();
}

// ---------- トークアプリのアイコン（架空：黄色い角丸に、白い吹き出しが2つ） ----------
export function talkApp(g, x, y, r) {
  fillRR(g, x - r, y - r, r * 2, r * 2, r * 0.45, KL.sun);
  ell(g, x - r * 0.12, y - r * 0.12, r * 0.52, r * 0.4, '#fff'); poly(g, [[x - r * 0.38, y + r * 0.15], [x - r * 0.5, y + r * 0.45], [x - r * 0.12, y + r * 0.22]], '#fff');
  ell(g, x + r * 0.3, y + r * 0.26, r * 0.36, r * 0.27, 'rgba(255,255,255,.75)');
}

// ---------- ひなの描いたひまわり（クレヨン。トークの背景） ----------
export function sunflower(p, w, h, { a = 1 } = {}) {
  p.save(); p.globalAlpha *= a;
  vgrad(p, 0, 0, w, h, [[0, '#fff6d8'], [1, '#ffeeb8']]);
  const R = rng(11); p.lineCap = 'round';
  // 空の水色のぐるぐる
  for (let i = 0; i < 26; i++) { p.strokeStyle = 'rgba(120,190,240,.35)'; p.lineWidth = 10; p.beginPath(); const y0 = 40 + R() * h * 0.35; p.moveTo(R() * w, y0); p.lineTo(R() * w, y0 + (R() - 0.5) * 40); p.stroke(); }
  // 地面の緑
  for (let i = 0; i < 40; i++) { p.strokeStyle = 'rgba(90,180,90,.4)'; p.lineWidth = 12; p.beginPath(); const x0 = R() * w; p.moveTo(x0, h); p.lineTo(x0 + (R() - 0.5) * 30, h - 60 - R() * 60); p.stroke(); }
  // ひまわり3本
  for (const [cx, cy, s] of [[w * 0.22, h * 0.52, 1.0], [w * 0.62, h * 0.4, 1.25], [w * 0.86, h * 0.62, 0.85]]) {
    p.strokeStyle = '#4aa84a'; p.lineWidth = 14 * s; p.beginPath(); p.moveTo(cx, cy); p.quadraticCurveTo(cx + 20, (cy + h) / 2, cx - 10, h); p.stroke();
    ell(p, cx + 40 * s, cy + 160 * s, 46 * s, 20 * s, '#4aa84a', -0.5);
    for (let k = 0; k < 12; k++) { const an = k * Math.PI / 6 + R() * 0.2; ell(p, cx + Math.cos(an) * 74 * s, cy + Math.sin(an) * 74 * s, 42 * s, 20 * s, k % 2 ? '#ffc21a' : '#ffd84a', an); }
    circ(p, cx, cy, 52 * s, '#8a5a2a');
    p.fillStyle = 'rgba(40,20,10,.5)'; for (let k = 0; k < 20; k++) { p.beginPath(); p.arc(cx + (R() - 0.5) * 70 * s, cy + (R() - 0.5) * 70 * s, 4 * s, 0, 7); p.fill(); }
  }
  // 名前（ひらがな）
  p.save(); p.translate(w * 0.12, h * 0.16); p.rotate(-0.08); text(p, 'さえき ひな', 0, 0, { size: 44, color: 'rgba(230,80,90,.75)', align: 'left', weight: 800 }); p.restore();
  p.restore();
}

// ---------- 遠足の写真：公園のベンチで、ひとりでお弁当を食べる男の子（ソラ）。withHina＝隣にひな（第3話） ----------
export function soraPhoto(p, w, h, { withHina = 0, egg = 0, date = '2026.11.20' } = {}) {
  vgrad(p, 0, 0, w, h, [[0, '#bfe0f4'], [0.55, '#e8f2e0'], [1, '#9cc47a']]);
  // 奥の木と、遠くの子どもたちの群れ（右上）
  for (const [x, y, r] of [[w * 0.1, h * 0.36, 90], [w * 0.3, h * 0.3, 110], [w * 0.9, h * 0.34, 100]]) circ(p, x, y, r, '#7fb064');
  for (let i = 0; i < 9; i++) { const x = w * 0.62 + i * 26, y = h * 0.5 + (i % 3) * 8; circ(p, x, y - 22, 10, '#f1cfb2'); fillRR(p, x - 9, y - 14, 18, 26, 6, KL.sun); }
  // ベンチ
  fillRR(p, w * 0.12, h * 0.68, w * 0.62, 22, 6, '#a87850'); fillRR(p, w * 0.12, h * 0.6, w * 0.62, 18, 6, '#b88a60');
  fillRR(p, w * 0.16, h * 0.7, 14, h * 0.14, 4, '#6a4a30'); fillRR(p, w * 0.68, h * 0.7, 14, h * 0.14, 4, '#6a4a30');
  // ソラ（背中を丸めて、ひとり）
  const sx = w * 0.3, sy = h * 0.58;
  fillRR(p, sx - 34, sy - 10, 68, 70, 20, KL.sun); circ(p, sx, sy - 34, 30, '#f1cfb2');
  p.beginPath(); p.ellipse(sx, sy - 44, 32, 24, 0, Math.PI, 0); p.fillStyle = '#2a1c16'; p.fill();
  line(p, sx - 8, sy - 30, sx - 2, sy - 30, 3, '#2a2020'); line(p, sx + 6, sy - 30, sx + 12, sy - 30, 3, '#2a2020');
  fillRR(p, sx - 26, sy + 48, 52, 30, 6, '#5a8ad0'); fillRR(p, sx - 22, sy + 44, 44, 10, 4, '#fff'); // お弁当
  if (egg > 0) { p.save(); p.globalAlpha = egg; fillRR(p, sx - 14, sy + 40, 28, 16, 5, '#ffd84a'); line(p, sx - 8, sy + 44, sx - 8, sy + 54, 2, '#e8b020'); line(p, sx + 2, sy + 44, sx + 2, sy + 54, 2, '#e8b020'); p.restore(); } // ひなの卵焼き（第3話）
  if (withHina > 0) {
    p.save(); p.globalAlpha = withHina; const hx = w * 0.48;
    fillRR(p, hx - 32, sy - 8, 64, 68, 20, KL.sun); circ(p, hx, sy - 32, 28, '#f4d4b8');
    p.beginPath(); p.ellipse(hx, sy - 42, 30, 22, 0, Math.PI, 0); p.fillStyle = '#241a16'; p.fill(); circ(p, hx + 26, sy - 48, 10, '#241a16');
    p.beginPath(); p.arc(hx, sy - 26, 10, 0.2, Math.PI - 0.2); p.lineWidth = 3; p.strokeStyle = '#2a2020'; p.stroke();
    fillRR(p, hx - 24, sy + 48, 48, 28, 6, '#f08aa0'); p.restore();
  }
  // 写真の白いふち（スマホの写真なのでなし）・日付
  text(p, date, w - 20, h - 26, { size: 24, color: 'rgba(255,255,255,.9)', align: 'right', weight: 700 });
}

// ---------- 笑 のスタンプ（四角いシール） ----------
export function waraStamp(g, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(-0.06);
  fillRR(g, -70, -70, 140, 140, 30, '#fff'); fillRR(g, -62, -62, 124, 124, 24, '#ffe47a');
  text(g, '笑', 0, 4, { size: 92, color: '#e0482a', weight: 900 });
  for (const [dx, dy] of [[-48, -44], [46, -40], [44, 46]]) { line(g, dx - 8, dy, dx + 8, dy, 5, '#e0482a'); }
  g.restore();
}

// ---------- グループのトーク画面（スマホの中 w×h） ----------
// msgs＝[{t, who, name, text, me, sys, img, stamp, read, time}]。who＝アイコン。sys＝真ん中の灰色のお知らせ。hi＝光らせる吹き出しの番号
// bgKind＝'plain'|'sunflower'。status＝上の時計（画面写真のとき）
export function groupChat(p, w, h, { t = 9, title = 'ひまわり組 保護者', count = 15, msgs = [], scroll = 0, hi = -1, hiK = 1, bgKind = 'plain', status = null, inputText = '', caret = 0, bottomPad = 0 } = {}) {
  if (bgKind === 'sunflower') sunflower(p, w, h); else vgrad(p, 0, 0, w, h, [[0, KL.bg], [1, KL.bg2]]);
  const top = status ? 210 : 180, pos = [];
  let y = top + 24 - scroll;
  msgs.forEach((m, i) => {
    const a = clamp((t - (m.t || 0)) / 0.22); if (a <= 0) return;
    p.save(); p.globalAlpha = a; p.translate(0, (1 - a) * 18);
    if (m.sys) {
      p.font = `700 24px ${FONT}`; const sw = p.measureText(m.sys).width + 44;
      if (i === hi) { p.save(); p.globalAlpha *= hiK * (0.45 + 0.3 * Math.sin(t * 6)); fillRR(p, w / 2 - sw / 2 - 10, y - 8, sw + 20, 60, 30, KL.red); p.restore(); }
      fillRR(p, w / 2 - sw / 2, y, sw, 44, 22, KL.sys); text(p, m.sys, w / 2, y + 23, { size: 24, color: '#fff', weight: 700 });
      p.restore(); y += 66; return;
    }
    let bw, bh, x;
    if (m.stamp) { bw = 160; bh = 156; }
    else if (m.img) { bw = m.iw || 440; bh = m.ih || 300; }
    else { p.font = `700 34px ${FONT}`; const ls = String(m.text).split('\n'); bw = Math.min(w - 200, Math.max(...ls.map(s => p.measureText(s).width)) + 48); bh = ls.length * 46 + 30; }
    const nameH = m.me ? 0 : 34;
    x = m.me ? w - 26 - bw : 108;
    if (!m.me) { avatar(p, m.who || m.name, 58, y + 32, 32); text(p, m.name || '', 108, y + 12, { size: 24, color: bgKind === 'sunflower' ? '#5a4a2a' : '#4a5260', align: 'left', weight: 700 }); }
    const by = y + nameH; pos[i] = { x, y: by, w: bw, h: bh };
    if (i === hi) { p.save(); p.globalAlpha *= hiK * (0.4 + 0.3 * Math.sin(t * 6)); fillRR(p, x - 12, by - 12, bw + 24, bh + 24, 30, KL.red); p.restore(); }
    if (m.stamp) waraStamp(p, x + bw / 2, by + bh / 2, 1.0);
    else if (m.img) { fillRR(p, x - 4, by - 4, bw + 8, bh + 8, 20, '#fff'); p.save(); rr(p, x, by, bw, bh, 16); p.clip(); p.translate(x, by); m.img(p, bw, bh); p.restore(); }
    else {
      fillRR(p, x, by, bw, bh, 24, m.me ? KL.me : '#fff');
      String(m.text).split('\n').forEach((s, k) => text(p, s, x + 24, by + 38 + k * 46, { size: 34, color: KL.text, align: 'left', weight: 700 }));
    }
    const meta = m.me ? [m.read === true ? '既読' : m.read ? `既読 ${m.read}` : '', m.time || ''] : [m.time || ''];
    const mx = m.me ? x - 10 : x + bw + 10, al = m.me ? 'right' : 'left';
    meta.filter(Boolean).forEach((s, k, arr) => text(p, s, mx, by + bh - 12 - (arr.length - 1 - k) * 28, { size: 22, color: bgKind === 'sunflower' ? '#5a4a2a' : KL.read, align: al, weight: 700 }));
    p.restore(); y += nameH + bh + 26;
  });
  // 入力欄
  if (inputText || caret) {
    fillRR(p, 0, h - 120 - bottomPad, w, 120 + bottomPad, 0, '#f4f5f7'); fillRR(p, 30, h - 100 - bottomPad, w - 140, 76, 38, '#fff');
    text(p, inputText, 60, h - 62 - bottomPad, { size: 30, color: KL.text, align: 'left', weight: 700 });
    if (caret && Math.sin(t * 8) > 0) { p.font = `700 30px ${FONT}`; const cw = p.measureText(inputText).width; line(p, 64 + cw, h - 82 - bottomPad, 64 + cw, h - 42 - bottomPad, 3, KL.green); }
    circ(p, w - 64, h - 62 - bottomPad, 34, inputText ? KL.green : '#c8ccd2'); poly(p, [[w - 78, h - 78 - bottomPad], [w - 46, h - 62 - bottomPad], [w - 78, h - 46 - bottomPad]], '#fff');
  }
  // 上の時計（画面写真）
  if (status) {
    fillRR(p, 0, 0, w, 40, 0, 'rgba(255,255,255,.92)');
    text(p, status, 40, 21, { size: 24, color: '#111', align: 'left', weight: 800 });
    fillRR(p, w - 86, 10, 50, 22, 5, '#111'); fillRR(p, w - 83, 13, 20, 16, 3, KL.red); fillRR(p, w - 36, 16, 4, 10, 2, '#111');
  }
  // ヘッダー
  const hy = status ? 40 : 0;
  fillRR(p, 0, hy, w, 140, 0, '#fff'); line(p, 0, hy + 140, w, hy + 140, 2, '#e3e5ea');
  text(p, '‹', 36, hy + 72, { size: 64, color: '#333', weight: 500 });
  p.font = `900 34px ${FONT}`; const tt = count == null ? title : `${title}（${count}）`; const tw = p.measureText(tt).width;
  text(p, tt, w / 2, hy + 72, { size: tw > w - 220 ? 30 : 34, color: KL.text, weight: 900 });
  for (let k = 0; k < 3; k++) line(p, w - 74, hy + 52 + k * 18, w - 34, hy + 52 + k * 18, 4, '#333');
  return pos;
}

// ---------- メンバーの一覧（スマホの中 w×h）。rows＝[[名前, アイコン, 役]]、hi＝光らせる行の番号の配列、k＝光り 0..1 ----------
export const MEMBERS = [
  ['桐島レイカ', 'reika', '管理人'], ['森川ナツミ', 'natsumi'], ['佐伯ミホ', 'miho', 'あなた'], ['佐伯ミホ', 'miho'],
  ['青木サエ', '青'], ['石井マユ', '石'], ['上田カオリ', '上'], ['大西リカ', '大'], ['川口ユミ', '川'], ['久保アヤカ', '久'],
  ['坂本エリ', '坂'], ['田中ミキ', '田'], ['中村ノゾミ', '中'], ['藤井サキ', '藤'], ['松本チカ', '松'],
];
export function memberList(p, w, h, { t = 9, rows = MEMBERS, hi = [], k = 0, scroll = 0, count = 15, countK = 0 } = {}) {
  p.fillStyle = '#fff'; p.fillRect(0, 0, w, h);
  const rh = 104;
  rows.forEach(([nm, av, role], i) => {
    const y = 250 + i * rh - scroll; if (y < 200 || y > h + 10) return;
    const a = clamp((t - i * 0.04) / 0.2); if (a <= 0) return;
    p.save(); p.globalAlpha = a;
    if (hi.includes(i) && k > 0) { p.save(); p.globalAlpha *= clamp(k) * (0.55 + 0.25 * Math.sin(t * 6)); fillRR(p, 14, y + 6, w - 28, rh - 12, 20, 'rgba(255,75,85,.22)'); p.lineWidth = 4; p.strokeStyle = KL.red; rr(p, 14, y + 6, w - 28, rh - 12, 20); p.stroke(); p.restore(); }
    avatar(p, av, 76, y + rh / 2, 38);
    text(p, nm, 136, y + rh / 2, { size: 34, color: KL.text, align: 'left', weight: 800 });
    if (role) { p.font = `800 22px ${FONT}`; const rw = p.measureText(role).width + 26; fillRR(p, w - 40 - rw, y + rh / 2 - 18, rw, 36, 18, role === '管理人' ? KL.sun : '#e8eaee'); text(p, role, w - 40 - rw / 2, y + rh / 2 + 1, { size: 22, color: '#333', weight: 800 }); }
    line(p, 136, y + rh - 1, w - 20, y + rh - 1, 2, '#f0f1f4');
    p.restore();
  });
  fillRR(p, 0, 0, w, 236, 0, '#fff'); line(p, 0, 236, w, 236, 2, '#e3e5ea');
  text(p, '‹', 36, 72, { size: 64, color: '#333', weight: 500 }); text(p, 'メンバー', w / 2, 72, { size: 36, color: KL.text, weight: 900 });
  if (countK > 0) { p.save(); p.globalAlpha = clamp(countK) * (0.45 + 0.3 * Math.sin(t * 6)); fillRR(p, w / 2 - 210, 140, 420, 66, 33, 'rgba(255,75,85,.35)'); p.restore(); }
  text(p, `ひまわり組 保護者　${count}人`, w / 2, 173, { size: 32, color: countK > 0 ? KL.red : KL.sub, weight: 900 });
}

// ---------- 別グループの画面写真（ミホのスマホで写したもの）。hiHead・hiStamp・hiBg 0..1＝赤く囲む ----------
export function secretShot(p, w, h, { t = 9, hiHead = 0, hiStamp = 0, hiBg = 0, hiPhoto = 0 } = {}) {
  const M = [
    { t: 0, who: 'reika', name: '桐島レイカ', img: (q, iw, ih) => soraPhoto(q, iw, ih), iw: 380, ih: 240, time: '12:41' },
    { t: 0, who: 'reika', name: '桐島レイカ', text: 'ソラくん、今日もひとり笑', time: '12:41' },
    { t: 0, who: '上', name: '上田カオリ', text: 'ママに似たんだね笑', time: '12:44' },
    { t: 0, me: true, stamp: true, read: 12, time: '21:03' },
  ];
  const pos = groupChat(p, w, h, { t: 9, title: 'ひまわり組（ユキさん抜き）', count: 13, msgs: M, bgKind: 'sunflower', status: '19:40', scroll: 0 });
  const ring = (cx, cy, rx, ry, k) => { if (k <= 0) return; p.save(); p.globalAlpha = clamp(k); p.lineWidth = 8; p.strokeStyle = KL.red; p.beginPath(); p.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2 * clamp(k * 1.2)); p.stroke(); p.restore(); };
  ring(w / 2, 112, w * 0.47, 52, hiHead);
  const c = q => [q.x + q.w / 2, q.y + q.h / 2];
  if (pos[3]) ring(...c(pos[3]), 130, 130, hiStamp);
  ring(w * 0.5, h * 0.55, w * 0.62, h * 0.5, hiBg);
  if (pos[0]) ring(...c(pos[0]), 250, 180, hiPhoto);
}

// ---------- 夜の寝室（ミホとひなのベッド。スマホの青い光） ----------
export function bedroom(g, { t = 0, glowA = 1, dim = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, mix('#151b2c', '#06080e', dim)], [1, mix('#0a0d16', '#030406', dim)]]);
  // 窓（カーテンのすき間の街灯）
  fillRR(g, 700, 160, 260, 520, 8, '#0f1626'); vgrad(g, 820, 160, 30, 520, [[0, 'rgba(150,170,220,.25)'], [1, 'rgba(150,170,220,.05)']]);
  fillRR(g, 680, 150, 140, 550, 10, '#1c2236'); fillRR(g, 850, 150, 130, 550, 10, '#1c2236');
  // ベッド
  fillRR(g, -60, 1080, W + 120, 900, 30, '#1e2538'); fillRR(g, -60, 1040, W + 120, 90, 30, '#262e46');
  if (glowA > 0) glow(g, 420, 1000, 620, 'rgba(120,160,255,1)', 0.14 * glowA);
}

// ---------- 第2話〜：ひかり幼稚園の門（furimasets の門に、この作品の名前の札） ----------
export function kGate(g, { dim = 0 } = {}) {
  gate(g, { dim });
  fillRR(g, 30, 420, 100, 300, 6, mix('#f6f2ea', '#444444', dim));
  [...'ひかり幼稚園'].forEach((ch, i) => text(g, ch, 80, 455 + i * 46, { size: 38, color: mix('#3a3a3a', '#aaa', dim), weight: 800, font: SERIF }));
  // 門のひまわりの飾り
  for (const [x, y] of [[300, 690], [780, 690]]) { for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; ell(g, x + Math.cos(a) * 30, y + Math.sin(a) * 30, 18, 9, mix(KL.sun, '#5a5030', dim), a); } circ(g, x, y, 20, mix('#8a5a2a', '#3a2a1a', dim)); }
}

// ---------- 写真アプリ：1枚の表示（上に日付と時刻）。img(p,w,h) で中身 ----------
export function photoView(p, w, h, { img, date = '12月8日', time = '19:40', hiTime = 0, info = '' } = {}) {
  p.fillStyle = '#000'; p.fillRect(0, 0, w, h);
  text(p, '‹', 40, 80, { size: 60, color: '#fff', weight: 500 });
  text(p, date, w / 2, 62, { size: 34, color: '#fff', weight: 800 }); text(p, time, w / 2, 106, { size: 28, color: 'rgba(255,255,255,.75)', weight: 700 });
  if (hiTime > 0) { p.save(); p.globalAlpha = clamp(hiTime); p.lineWidth = 6; p.strokeStyle = KL.red; p.beginPath(); p.ellipse(w / 2, 84, 150, 54, 0, 0, Math.PI * 2 * clamp(hiTime * 1.2)); p.stroke(); p.restore(); }
  const top = 150, ih = h - top - (info ? 130 : 60);
  p.save(); rr(p, 0, top, w, ih, 0); p.clip(); p.translate(0, top); img(p, w, ih); p.restore();
  if (info) { fillRR(p, 40, h - 110, w - 80, 76, 38, 'rgba(255,255,255,.14)'); text(p, info, w / 2, h - 72, { size: 28, color: '#fff', weight: 700 }); }
}

// ---------- 写真アプリの一覧（最近の写真）。cells＝[(p,cw)=>描く]。hi＝光らせる番号 ----------
export function cameraRoll(p, w, h, { t = 9, cells = [], hi = -1, hiK = 1, title = '最近の項目', sub = '' } = {}) {
  p.fillStyle = '#fff'; p.fillRect(0, 0, w, h);
  text(p, title, 40, 90, { size: 48, color: '#111', align: 'left', weight: 900 });
  if (sub) text(p, sub, 40, 146, { size: 28, color: KL.sub, align: 'left', weight: 700 });
  const cols = 3, gap = 6, cw = (w - gap * (cols + 1)) / cols, y0 = 190;
  cells.forEach((draw, i) => {
    const x = gap + (i % cols) * (cw + gap), y = y0 + Math.floor(i / cols) * (cw + gap);
    p.save(); rr(p, x, y, cw, cw, 4); p.clip(); p.translate(x, y); draw(p, cw); p.restore();
    if (i === hi && hiK > 0) { p.save(); p.globalAlpha = clamp(hiK) * (0.6 + 0.4 * Math.sin(t * 6)); p.lineWidth = 9; p.strokeStyle = KL.red; rr(p, x + 3, y + 3, cw - 6, cw - 6, 6); p.stroke(); p.restore(); }
  });
}
// 一覧の中の絵（正方形 cw）
export const cellShot = (p, cw) => { p.save(); p.translate(cw * 0.18, 0); p.scale(cw * 0.64 / 768, cw / 968); secretShot(p, 768, 968, {}); p.restore(); p.fillStyle = 'rgba(0,0,0,.06)'; p.fillRect(0, 0, cw, cw); };
export const cellSun = (p, cw) => { p.save(); p.scale(cw / 400, cw / 400); sunflower(p, 400, 400); p.restore(); };
export const cellSora = (p, cw) => { p.save(); p.translate(-cw * 0.2, 0); p.scale(cw * 1.4 / 840, cw / 600); soraPhoto(p, 840, 600, {}); p.restore(); };
export const cellKids = (p, cw, k = 0) => {
  // ひなとソラ（2人で並んだ写真・色ちがい）
  vgrad(p, 0, 0, cw, cw, [[0, ['#bfe0f4', '#f8e0c8', '#d8ecd0'][k % 3]], [1, ['#e8f2e0', '#f0d0b0', '#b8d8a8'][k % 3]]]);
  for (const [dx, hc, cap] of [[-0.2, '#241a16', 1], [0.2, '#2a1c16', 0]]) {
    const x = cw * (0.5 + dx), y = cw * 0.5;
    fillRR(p, x - cw * 0.12, y + cw * 0.08, cw * 0.24, cw * 0.4, cw * 0.08, KL.sun); circ(p, x, y - cw * 0.02, cw * 0.11, '#f4d4b8');
    p.beginPath(); p.ellipse(x, y - cw * 0.06, cw * 0.12, cw * 0.09, 0, Math.PI, 0); p.fillStyle = hc; p.fill();
    p.beginPath(); p.arc(x, y + cw * 0.01, cw * 0.04, 0.2, Math.PI - 0.2); p.lineWidth = 2; p.strokeStyle = '#2a2020'; p.stroke();
    if (cap) circ(p, x + cw * 0.1, y - cw * 0.1, cw * 0.035, hc);
    circ(p, x - cw * 0.035, y - cw * 0.025, cw * 0.012, '#2a2020'); circ(p, x + cw * 0.035, y - cw * 0.025, cw * 0.012, '#2a2020');
  }
};

// ---------- 共有アルバム「ひなとソラ」（メンバーはミホとユキの2人）。hiMembers＝メンバーの行を光らせる ----------
export function sharedAlbum(p, w, h, { t = 9, cells = [], hi = -1, hiK = 1, hiMembers = 0, title = 'ひなとソラ' } = {}) {
  vgrad(p, 0, 0, w, h, [[0, '#fffaf0'], [1, '#fff3da']]);
  text(p, '‹', 36, 72, { size: 64, color: '#333', weight: 500 });
  text(p, '共有アルバム', 40, 150, { size: 28, color: KL.sub, align: 'left', weight: 700 });
  text(p, title, 40, 210, { size: 60, color: '#111', align: 'left', weight: 900 });
  // メンバー
  const my = 290;
  if (hiMembers > 0) { p.save(); p.globalAlpha = clamp(hiMembers) * (0.55 + 0.3 * Math.sin(t * 6)); fillRR(p, 20, my - 50, w - 40, 100, 50, 'rgba(255,75,85,.2)'); p.lineWidth = 5; p.strokeStyle = KL.red; rr(p, 20, my - 50, w - 40, 100, 50); p.stroke(); p.restore(); }
  avatar(p, 'miho', 80, my, 36); avatar(p, 'yuki', 150, my, 36);
  text(p, 'メンバー 2人：佐伯ミホ・小野ユキ', 206, my, { size: 28, color: '#333', align: 'left', weight: 800 });
  const cols = 3, gap = 6, cw = (w - gap * (cols + 1)) / cols, y0 = 370;
  cells.forEach((draw, i) => {
    const x = gap + (i % cols) * (cw + gap), y = y0 + Math.floor(i / cols) * (cw + gap); if (y > h) return;
    p.save(); rr(p, x, y, cw, cw, 4); p.clip(); p.translate(x, y); draw(p, cw); p.restore();
    if (i === hi && hiK > 0) { p.save(); p.globalAlpha = clamp(hiK) * (0.6 + 0.4 * Math.sin(t * 6)); p.lineWidth = 9; p.strokeStyle = KL.red; rr(p, x + 3, y + 3, cw - 6, cw - 6, 6); p.stroke(); p.restore(); }
  });
}

// ---------- ユキのアパート（1階・102。ドアの前に引っ越しの段ボール）。open 0..1＝ドアが開く（中の明かり） ----------
export function aptDoor(g, { t = 0, boxes = 1, open = 0, dusk = 0.4 } = {}) {
  const D = dusk;
  vgrad(g, -300, -300, W + 600, H + 600, [[0, mix('#d8dade', '#2a2e3a', D)], [1, mix('#c0c4ca', '#161a22', D)]]);
  fillRR(g, -300, 140, W + 600, 1400, 0, mix('#e6e2da', '#3a3c44', D));
  for (let y = 180; y < 1540; y += 60) line(g, -300, y, W + 300, y, 2, mix('rgba(0,0,0,.05)', 'rgba(0,0,0,.18)', D));
  fillRR(g, -300, 1540, W + 600, 500, 0, mix('#a8a49c', '#24262c', D));
  ell(g, 540, 200, 80, 20, mix('#f4f1ea', '#ffe6b0', D)); if (D > 0.2) glow(g, 540, 220, 640, 'rgba(255,225,170,1)', 0.3 * D);
  // ドア（102）
  const dx = 330, dy = 380, dw = 420, dh = 1160;
  fillRR(g, dx - 20, dy - 20, dw + 40, dh + 20, 6, mix('#8a8e96', '#30343c', D));
  if (open > 0) { vgrad(g, dx, dy, dw, dh, [[0, '#ffe9c4'], [1, '#d8b88c']]); glow(g, dx + dw / 2, dy + dh / 2, 700, 'rgba(255,220,160,1)', 0.35 * open); }
  g.save(); g.translate(dx + dw, 0); g.scale(1 - 0.72 * clamp(open), 1); g.translate(-(dx + dw), 0);
  fillRR(g, dx, dy, dw, dh, 4, mix('#6e7c8c', '#2a3442', D)); fillRR(g, dx + 30, dy + 30, dw - 60, dh - 60, 4, mix('#7a8898', '#323c4a', D));
  circ(g, dx + 60, dy + 600, 16, '#c9ccd2'); g.restore();
  fillRR(g, dx + dw + 50, dy + 60, 210, 70, 6, mix('#f4f1ea', '#c8c4bc', D)); text(g, '102　小野', dx + dw + 155, dy + 96, { size: 30, color: '#333', weight: 800 });
  // 段ボール（積んである）
  if (boxes > 0) {
    g.save(); g.globalAlpha *= clamp(boxes);
    cardboard(g, 140, 1660, 0.62, { label: false }); cardboard(g, 160, 1520, 0.55, { label: false, tilt: -0.03 }); cardboard(g, 900, 1690, 0.6, { label: false }); cardboard(g, 930, 1550, 0.5, { label: false, tilt: 0.04 });
    for (const [x, y, s] of [[140, 1660, 0.62], [160, 1520, 0.55], [900, 1690, 0.6], [930, 1550, 0.5]]) text(g, '割れもの', x, y - 80 * s, { size: 44 * s, color: 'rgba(150,40,40,.75)', weight: 900 });
    g.restore();
  }
}

// ---------- 第3話：予約したメッセージの一覧（ユキのスマホ・もう1人のミホのアカウント）。hi 0..1＝1通を光らせる、cancel 0..1＝取り消し線 ----------
export function schedList(p, w, h, { t = 9, hi = 0, rows = null } = {}) {
  vgrad(p, 0, 0, w, h, [[0, '#f6f7f9'], [1, '#eceef2']]);
  fillRR(p, 0, 0, w, 140, 0, '#fff'); line(p, 0, 140, w, 140, 2, '#e3e5ea');
  text(p, '‹', 36, 72, { size: 64, color: '#333', weight: 500 }); text(p, '予約したメッセージ', w / 2, 72, { size: 36, color: KL.text, weight: 900 });
  // 送る人（アカウント）
  avatar(p, 'miho', 80, 210, 38); text(p, '佐伯ミホ', 136, 196, { size: 32, color: KL.text, align: 'left', weight: 900 }); text(p, '送り先：ひまわり組 保護者', 136, 234, { size: 24, color: KL.sub, align: 'left', weight: 700 });
  const R = rows || [{ date: '12月19日（土）', time: '9:00', body: '本物の私が、\nここに書きます。' }];
  R.forEach((r, i) => {
    const y = 300 + i * 330, a = clamp((t - i * 0.1) / 0.25); if (a <= 0) return;
    p.save(); p.globalAlpha = a;
    if (hi > 0 && i === 0) { p.save(); p.globalAlpha *= clamp(hi) * (0.5 + 0.3 * Math.sin(t * 6)); fillRR(p, 18, y - 12, w - 36, 304, 30, 'rgba(255,75,85,.3)'); p.restore(); }
    fillRR(p, 30, y, w - 60, 280, 24, '#fff');
    fillRR(p, 60, y + 30, 300, 56, 28, KL.sun); text(p, '予約 ' + r.date, 210, y + 59, { size: 26, color: '#14120a', weight: 900 });
    text(p, r.time, w - 70, y + 60, { size: 54, color: KL.text, align: 'right', weight: 900 });
    String(r.body).split('\n').forEach((s2, k) => text(p, s2, 64, y + 140 + k * 50, { size: 38, color: KL.text, align: 'left', weight: 800 }));
    text(p, '送信待ち', w - 70, y + 248, { size: 24, color: KL.sub, align: 'right', weight: 700 });
    p.restore();
  });
}
