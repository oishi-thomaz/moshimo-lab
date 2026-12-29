// 家計簿 の共通部品：人物・表紙（第◯話を大きく）・エンドカード・見出しチップ・よく使う画面
import { W, H, clamp, lerp, inv, ease, easeOut, back, noise1, rr, fillRR, circ, ell, line, vgrad, glow, rgba, seriesColor, text, poly, FONT, SERIF, cam } from '../../engine/core.js';
import { close, toneRect } from '../../engine/noir.js';
import { phoneFrame } from '../../engine/sns.js';
import { KB, appIcon } from '../../engine/kakeibosets.js';

// この作品の差し色（アプリの紫）。警告は赤のまま
const AC = seriesColor('kakeibo');

export const P = {
  sachi: { hair: 'bob2', hairC: '#4a2e22', top: '#e6dccb', top2: '#d2c6b2', bottom: '#4a5266', shoes: '#ddd', tall: 0.95, female: true },
  yuuji: { hair: 'parted', hairC: '#1c1a1c', top: '#5a6472', top2: '#4c5664', bottom: '#2a2e38', shoes: '#2a2018', tall: 1.02 },
  tokiko: { hair: 'bun2', hairC: '#9a9698', top: '#7a2a3a', top2: '#6a2232', bottom: '#2c2a30', shoes: '#2a2422', tall: 0.9, female: true },
  kanri: { hair: 'parted', hairC: '#5a5654', top: '#4a5a52', top2: '#3e4c46', bottom: '#2a2a2e', shoes: '#222', tall: 1, glasses: true },
  yuujiP: { hair: 'parted', hairC: '#1c1a1c', top: '#8a9ab4', top2: '#76869e', bottom: '#76869e', shoes: '#ddd', tall: 1.02 }, // お風呂あがり（寝間着）
  yuujiS: { hair: 'parted', hairC: '#1c1a1c', top: '#2c3448', top2: '#262e40', bottom: '#1e2434', shoes: '#15120f', tall: 1.02 }, // スーツ
  yuujiC: { hair: 'parted', hairC: '#1c1a1c', top: '#4a463f', top2: '#3c3933', bottom: '#2a2e38', shoes: '#15120f', tall: 1.02 }, // 最終話：コートのまま
  onna: { hair: 'long2', hairC: '#8a5630', top: '#7fa89a', top2: '#6c9486', bottom: '#5a6a8a', shoes: '#fff', tall: 0.94, female: true }, // この家を買った夫婦（女の人）
  otoko: { hair: 'messy', hairC: '#3a2a20', top: '#c2a878', top2: '#ae9468', bottom: '#3a4456', shoes: '#e8e8e8', tall: 1.02 }, // 同（男の人）
  yuujiK: { hair: 'messy', hairC: '#1c1a1c', top: '#4a7ab8', top2: '#3c6aa4', bottom: '#3a4054', shoes: '#4a7ab8', tall: 0.7 }, // 30年前・8歳のユウジ
  hana: { hair: 'bob', hairC: '#3a2418', top: '#ff9ab4', top2: '#e8849e', bottom: '#5a6a9a', shoes: '#fff', tall: 0.62, cheek: 0.35 },
};

export const talking = (lt, S, ids) => { for (const id of ids) { const a = S.L(id), b = S.Le(id); if (lt >= a && lt <= b) return 0.3 + 0.7 * Math.abs(Math.sin((lt - a) * 13)); } return 0; };
export const bg = (g, a = '#0c0e14', b = '#14171e') => vgrad(g, -300, -300, W + 600, H + 600, [[0, a], [1, b]]);
export const slow = (lt, D0, a = 1, b = 1.08) => lerp(a, b, ease(clamp(lt / Math.max(D0, 0.1))));
export function chip(g, s, a) {
  if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = `800 40px ${FONT}`; const w = g.measureText(s).width + 70;
  fillRR(g, 540 - w / 2, 210, w, 80, 40, 'rgba(10,12,18,.88)'); g.lineWidth = 3; g.strokeStyle = rgba(AC, 0.9); rr(g, 540 - w / 2, 210, w, 80, 40); g.stroke();
  text(g, s, 540, 252, { size: 40, color: '#f1f3f8' }); g.restore();
}
export const heads = list => (g, t, { at }) => { for (const [id, s, d] of list) { const t0 = at(id); chip(g, s, Math.min(inv(t0, t0 + 0.3, t), 1 - inv(t0 + d, t0 + d + 0.4, t))); } };
// 字幕の下地（寄りの画面で字幕が絵と重なるとき）
export const subBand = (g, a = 1) => { if (a <= 0) return; g.save(); g.globalAlpha = a; vgrad(g, 0, 1140, W, 330, [[0, 'rgba(8,9,14,0)'], [0.2, 'rgba(8,9,14,.9)'], [0.75, 'rgba(8,9,14,.9)'], [1, 'rgba(8,9,14,0)']]); g.restore(); };

// スマホの画面（字幕より上に収める）
export const phone = (g, lt, D0, draw, o = {}) => { bg(g, o.bgA || '#14121a', o.bgB || '#0a0a0e'); g.save(); cam(g, { x: o.x ?? 540, y: o.y ?? 960, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.04) }); phoneFrame(g, 140, 80, 800, 1000, draw, { rot: o.rot || 0 }); g.restore(); };
// 肩から下を画面の下まで続ける（close は胸で切れるため）
const torso = (g, who, y, s) => { const r = 66 * s, y0 = y + r * 3.19; g.fillStyle = who.top; g.fillRect(540 - r * 2.1, y0, r * 4.2, H); toneRect(g, 540 - r * 2.1, y0, r * 2.1, H, 'rgba(0,0,0,.45)', 10, 2.6); };
// サチの顔のアップ
export const sachiS = (g, lt, D0, S, ids = [], o = {}) => {
  const tk = ids.length ? talking(lt, S, ids) : 0;
  bg(g, o.bgA || '#3a302a', o.bgB || '#17120f');
  if (o.back) o.back(g);
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.05) }); torso(g, P.sachi, 720, 3.6); close(g, P.sachi, { y: 720, s: 3.6, eyes: 'normal', brow: -0.2, mouth: 'line', talk: tk * 0.6, lightFrom: 'left', ...o }); g.restore();
};
// ほかの大人の顔のアップ（ユウジ・義母・管理会社の人）
export const faceS = (g, lt, D0, S, who, ids = [], o = {}) => {
  const tk = ids.length ? talking(lt, S, ids) : 0;
  bg(g, o.bgA || '#2a2a30', o.bgB || '#121216');
  if (o.back) o.back(g);
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.05) }); torso(g, P[who], 720, 3.6); close(g, P[who], { y: 720, s: 3.6, eyes: 'normal', brow: 0, mouth: 'line', talk: tk * 0.6, lightFrom: 'right', ...o }); g.restore();
};

// スーツのユウジ：白いシャツとネクタイを重ねる
export const suitS = (g, lt, D0, S, ids = [], o = {}) => {
  const tk = ids.length ? talking(lt, S, ids) : 0, r = 66 * 3.6, y = 720, K = P[o.who || 'yuujiS'], lap = o.lapel || '#232a3c'; bg(g); if (o.back) o.back(g);
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.05) }); torso(g, K, y, 3.6); close(g, K, { y, s: 3.6, eyes: 'normal', brow: 0, mouth: 'line', talk: tk * 0.6, lightFrom: 'right', ...o });
  poly(g, [[540 - r * 0.5, y + r * 1.03], [540 + r * 0.5, y + r * 1.03], [540, y + r * 2.6]], '#f4f4f0'); poly(g, [[540 - r * 0.12, y + r * 1.16], [540 + r * 0.12, y + r * 1.16], [540 + r * 0.17, y + r * 2.1], [540, y + r * 2.5], [540 - r * 0.17, y + r * 2.1]], '#7a5aa8');
  for (const sd of [-1, 1]) poly(g, [[540 + sd * r * 0.5, y + r * 1.0], [540 + sd * r * 0.78, y + r * 1.12], [540 + sd * r * 0.5, y + r * 1.8], [540, y + r * 2.6]], lap);
  g.restore();
};

// ハナ（6）の顔のアップ：小さめで低い位置・ほっぺ・髪どめ（母親と見分けがつくように）
export const kidS = (g, lt, D0, S, ids = [], o = {}) => {
  const tk = ids.length ? talking(lt, S, ids) : 0, sc = 2.95, r = 66 * sc, y = 800; bg(g); if (o.back) o.back(g);
  g.save(); cam(g, { x: 540, y: 840, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.05) }); torso(g, P.hana, y, sc);
  for (const sd of [-1, 1]) { ell(g, 540 + sd * r * 1.16, y - r * 0.02, r * 0.3, r * 0.52, P.hana.hairC, -sd * 0.35); }
  close(g, P.hana, { y, s: sc, eyes: 'normal', brow: -0.2, mouth: 'smile', talk: tk * 0.7, lightFrom: 'right', ...o });
  for (const sd of [-1, 1]) { ell(g, 540 + sd * r * 0.56, y + r * 0.38, r * 0.17, r * 0.1, 'rgba(255,120,130,.42)'); circ(g, 540 + sd * r * 1.0, y - r * 0.42, r * 0.12, '#ffd451'); circ(g, 540 + sd * r * 1.0, y - r * 0.42, r * 0.05, '#ff8fb1'); }
  g.restore();
};

// 義母（67）の顔のアップ：目じりと口もとのしわ、着物のような えんじの羽織りのえり
export const tokiS = (g, lt, D0, S, ids = [], o = {}) => {
  const tk = ids.length ? talking(lt, S, ids) : 0; bg(g, o.bgA || '#3a322a', o.bgB || '#14100c'); if (o.back) o.back(g);
  const r = 66 * 3.5, y = 720; g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.05) });
  torso(g, P.tokiko, y, 3.5); close(g, P.tokiko, { y, s: 3.5, eyes: 'narrow', brow: 0.35, mouth: 'line', talk: tk * 0.6, lightFrom: 'left', ...o });
  for (const sd of [-1, 1]) {
    for (let k = 0; k < 2; k++) line(g, 540 + sd * r * 0.66, y + r * (0.14 + k * 0.07), 540 + sd * r * 0.8, y + r * (0.1 + k * 0.13), 4, 'rgba(110,70,60,.4)');
    g.beginPath(); g.moveTo(540 + sd * r * 0.3, y + r * 0.42); g.quadraticCurveTo(540 + sd * r * 0.42, y + r * 0.52, 540 + sd * r * 0.38, y + r * 0.68); g.lineWidth = 5; g.strokeStyle = 'rgba(110,70,60,.4)'; g.stroke();
    poly(g, [[540 + sd * r * 0.36, y + r * 1.02], [540 + sd * r * 0.62, y + r * 1.08], [540 + sd * r * 0.12, y + r * 2.3], [540, y + r * 1.9]], '#efe8dc');
  }
  g.restore();
};

// 作品タイトル「家計簿」（前に紫のアイコン）
export function seriesTitle(g, x, y, size, alpha = 1, gl = 0) {
  g.save(); g.globalAlpha = alpha; g.font = `900 ${size}px "Noto Sans CJK JP", sans-serif`; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const s = '家計簿', w = g.measureText(s).width, tg = size * 0.55, x0 = x - (w + tg * 1.6) / 2 + tg * 1.6;
  appIcon(g, x0 - tg * 0.95, y, tg * 0.62);
  g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x0 - tg * 0.95, y, tg * 2.4, 'rgba(184,132,255,1)', 0.4 * alpha); g.restore();
  g.textAlign = 'left'; g.lineWidth = size * 0.13; g.strokeStyle = '#05060a'; g.strokeText(s, x0, y);
  if (gl) { g.fillStyle = rgba(AC, 0.6); g.fillText(s, x0 - gl, y); }
  g.fillStyle = '#f6f4f2'; g.fillText(s, x0 + gl, y);
  g.restore();
}
// 表紙。back=背景、face=前の絵
export function cover(g, lt, { no, title, back: drawBack, face: drawFace }) {
  const k = easeOut(inv(0, 0.3, lt)), gl = lt < 0.35 ? noise1(lt * 60, 3) * 14 : 0;
  drawBack(g);
  vgrad(g, 0, 0, W, H, [[0, 'rgba(4,5,8,.92)'], [0.3, 'rgba(4,5,8,.5)'], [0.6, 'rgba(4,5,8,.35)'], [1, 'rgba(4,5,8,.93)']]);
  glow(g, 540, 820, 760, 'rgba(184,132,255,1)', 0.12 * k);
  g.save(); g.globalAlpha = k; drawFace(g); g.restore();
  vgrad(g, 0, 1250, W, 200, [[0, 'rgba(4,5,8,.6)'], [1, 'rgba(4,5,8,0)']]);
  seriesTitle(g, 540, 555, 176, k, gl);
  const b = easeOut(inv(0.15, 0.5, lt)), sc = lerp(1.3, 1, back(b)), label = no === 5 ? '最終話' : `第${no}話`;
  g.save(); g.translate(540, 840); g.scale(sc, sc); g.globalAlpha = b;
  g.font = `900 ${no === 5 ? 270 : 300}px "Noto Sans CJK JP", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = 30; g.strokeStyle = '#05060a'; g.strokeText(label, 0, 0); g.fillStyle = seriesColor('kakeibo'); g.fillText(label, 0, 0); g.restore();
  const c = easeOut(inv(0.35, 0.7, lt));
  g.save(); g.globalAlpha = c; g.font = `800 82px ${FONT}`; const tw = Math.max(640, g.measureText(title).width + 120);
  fillRR(g, 540 - tw / 2, 1030, tw, 116, 14, '#f6f4f2'); text(g, title, 540, 1090, { size: 82, color: '#0a0a0e', weight: 800 });
  const pl = no === 5 ? '第5話 ／ 全5話' : '全5話'; g.font = `800 32px ${FONT}`; const pw = g.measureText(pl).width + 70;
  fillRR(g, 540 - pw / 2, 1166, pw, 52, 26, AC); text(g, pl, 540, 1193, { size: 32, color: '#1a0a30', weight: 800, spacing: 4 }); g.restore();
}

// エンドカード（次回予告）
export function endCard(g, lt, { SERIES, EPISODE }) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#06070a'], [1, '#0e1016']]);
  const a = easeOut(inv(0.1, 0.5, lt));
  if (!EPISODE.next) {
    seriesTitle(g, 540, 560, 150, a);
    const b = easeOut(inv(0.6, 1.1, lt));
    poly(g, [[300, 660], [780, 640], [782, 650], [302, 672]], rgba(AC, b));
    text(g, '完', 540, 820, { size: 180, color: '#f4f6f8', weight: 900, alpha: b, font: SERIF });
    const c = easeOut(inv(1.5, 2.0, lt));
    g.save(); g.globalAlpha = c; g.font = `800 38px ${FONT}`; const w = g.measureText(EPISODE.ask).width + 90; fillRR(g, 540 - w / 2, 990, w, 90, 45, AC); text(g, EPISODE.ask, 540, 1036, { size: 38, color: '#1a0a30' }); g.restore();
    const d = easeOut(inv(2.2, 2.6, lt));
    text(g, SERIES.account, 540, 1210, { size: 56, color: '#f4f6f8', alpha: d, spacing: 8 });
    text(g, '全5話　ご覧いただきありがとうございました', 540, 1280, { size: 30, color: '#8a8f9c', alpha: d, weight: 500 });
    return;
  }
  seriesTitle(g, 540, 460, 96, a * 0.85);
  text(g, `第${EPISODE.no}話「${EPISODE.title}」終`, 540, 570, { size: 42, color: '#c9ccd6', alpha: a });
  const b = easeOut(inv(0.6, 1.1, lt));
  poly(g, [[300, 650], [780, 630], [782, 640], [302, 662]], rgba(AC, b));
  const nx = EPISODE.no + 1;
  text(g, nx === 5 ? '次回　最終話' : '次回', 540, 730, { size: 40, color: AC, alpha: b });
  text(g, `第${nx}話　${EPISODE.next}`, 540, 840, { size: EPISODE.next.length > 5 ? 80 : 92, color: '#f4f6f8', weight: 900, alpha: b, spacing: 4 });
  const c = easeOut(inv(1.5, 2.0, lt));
  g.save(); g.globalAlpha = c; g.font = `800 38px ${FONT}`; const w = g.measureText(EPISODE.ask).width + 90; fillRR(g, 540 - w / 2, 960, w, 90, 45, AC); text(g, EPISODE.ask, 540, 1006, { size: 38, color: '#1a0a30' }); g.restore();
  const d = easeOut(inv(2.2, 2.6, lt));
  text(g, SERIES.account, 540, 1210, { size: 56, color: '#f4f6f8', alpha: d, spacing: 8 });
  text(g, 'フォローして続きを待ってて', 540, 1280, { size: 30, color: '#8a8f9c', alpha: d, weight: 500 });
}
