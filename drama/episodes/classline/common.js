// クラスLINE の共通部品：人物・表紙（第◯話を大きく）・エンドカード・見出しチップ・よく使う画面
import { W, H, clamp, lerp, inv, ease, easeOut, back, noise1, rr, fillRR, circ, vgrad, glow, rgba, seriesColor, text, poly, FONT, SERIF, cam } from '../../engine/core.js';
import { C, close } from '../../engine/noir.js';
import { phoneFrame } from '../../engine/sns.js';
import { kid } from '../../engine/ichisets.js';
import { KL, talkApp } from '../../engine/classsets.js';

// この作品の差し色（ひまわり組の黄色）。通知や警告は赤のまま
const AC = seriesColor('classline');

export const P = {
  miho: { hair: 'bun2', hairC: '#2e2018', top: '#b8c8c0', top2: '#a4b4ac', bottom: '#4a4a52', shoes: '#ddd', tall: 0.95, female: true },
  hina: { hair: 'pony', hairC: '#241a16', top: '#ffd84a', top2: '#f0c430', bottom: '#3a4060', shoes: '#eee', tall: 0.62, cheek: 0.35, collar: '#fff' },
  reika: { hair: 'long2', hairC: '#5a3624', top: '#2c2a34', top2: '#24222c', bottom: '#2a2a30', shoes: '#ccc', tall: 0.97, female: true },
  yuki: { hair: 'pony2', hairC: '#161212', top: '#8e949c', top2: '#7a8088', bottom: '#33363e', shoes: '#ccc', tall: 0.93, female: true },
  sora: { hair: 'messy', hairC: '#2a1c16', top: '#ffd84a', top2: '#f0c430', bottom: '#3a4a60', shoes: '#eee', tall: 0.62, cheek: 0.25, collar: '#fff' },
  tatsuya: { hair: 'parted', hairC: '#221a16', top: '#5a6a7a', top2: '#4a5a6a', bottom: '#3a3a44', shoes: '#2a2018', tall: 1.0 },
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
// ミホの顔のアップ
export const mihoS = (g, lt, D0, S, ids = [], o = {}) => {
  const tk = ids.length ? talking(lt, S, ids) : 0;
  bg(g, o.bgA || '#3a302a', o.bgB || '#17120f');
  if (o.back) o.back(g);
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.05) }); close(g, P.miho, { y: 720, s: 3.6, eyes: 'normal', brow: -0.2, mouth: 'line', talk: tk * 0.6, lightFrom: 'left', ...o }); g.restore();
};
// ひなの顔のアップ
export const hinaS = (g, lt, D0, S, ids = [], o = {}) => {
  const tk = ids.length ? talking(lt, S, ids) : 0;
  bg(g, o.bgA || '#4a3a34', o.bgB || '#1e1614');
  if (o.back) o.back(g);
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.05) }); kid(g, P.hina, { y: 700, s: 3.4, eyes: 'normal', mouth: 'smile', talk: tk * 0.6, lightFrom: 'right', ...o }); g.restore();
};
// ほかの大人の顔のアップ（レイカ・ユキ）
export const faceS = (g, lt, D0, S, who, ids = [], o = {}) => {
  const tk = ids.length ? talking(lt, S, ids) : 0;
  bg(g, o.bgA || '#2a2a30', o.bgB || '#121216');
  if (o.back) o.back(g);
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.05) }); close(g, P[who], { y: 720, s: 3.6, eyes: 'normal', brow: 0, mouth: 'line', talk: tk * 0.6, lightFrom: 'right', ...o }); g.restore();
};

// 作品タイトル「クラスLINE」（前に黄色いトークの吹き出し）
export function seriesTitle(g, x, y, size, alpha = 1, gl = 0) {
  g.save(); g.globalAlpha = alpha; g.font = `900 ${size}px "Noto Sans CJK JP", sans-serif`; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const s = 'クラスLINE', w = g.measureText(s).width, tg = size * 0.55, x0 = x - (w + tg * 1.6) / 2 + tg * 1.6;
  // 吹き出し
  g.save(); g.translate(x0 - tg * 0.95, y); g.rotate(-0.12);
  g.beginPath(); g.ellipse(0, -tg * 0.05, tg * 0.72, tg * 0.56, 0, 0, 7); g.fillStyle = AC; g.fill();
  poly(g, [[-tg * 0.35, tg * 0.35], [-tg * 0.55, tg * 0.78], [-tg * 0.02, tg * 0.45]], AC);
  for (let i = -1; i <= 1; i++) circ(g, i * tg * 0.26, -tg * 0.05, tg * 0.08, '#05060a');
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x0 - tg * 0.95, y, tg * 2.4, 'rgba(255,210,63,1)', 0.4 * alpha); g.restore();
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
  glow(g, 540, 820, 760, 'rgba(255,210,63,1)', 0.12 * k);
  g.save(); g.globalAlpha = k; drawFace(g); g.restore();
  vgrad(g, 0, 1250, W, 200, [[0, 'rgba(4,5,8,.6)'], [1, 'rgba(4,5,8,0)']]);
  seriesTitle(g, 540, 560, 150, k, gl);
  const b = easeOut(inv(0.15, 0.5, lt)), sc = lerp(1.3, 1, back(b)), label = no === 5 ? '最終話' : `第${no}話`;
  g.save(); g.translate(540, 840); g.scale(sc, sc); g.globalAlpha = b;
  g.font = `900 ${no === 5 ? 270 : 300}px "Noto Sans CJK JP", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = 30; g.strokeStyle = '#05060a'; g.strokeText(label, 0, 0); g.fillStyle = seriesColor('classline'); g.fillText(label, 0, 0); g.restore();
  const c = easeOut(inv(0.35, 0.7, lt));
  g.save(); g.globalAlpha = c; g.font = `800 82px ${FONT}`; const tw = Math.max(640, g.measureText(title).width + 120);
  fillRR(g, 540 - tw / 2, 1030, tw, 116, 14, '#f6f4f2'); text(g, title, 540, 1090, { size: 82, color: '#0a0a0e', weight: 800 });
  const pl = no === 5 ? '第5話 ／ 全5話' : '全5話'; g.font = `800 32px ${FONT}`; const pw = g.measureText(pl).width + 70;
  fillRR(g, 540 - pw / 2, 1166, pw, 52, 26, AC); text(g, pl, 540, 1193, { size: 32, color: '#14120a', weight: 800, spacing: 4 }); g.restore();
}

// エンドカード（次回予告）
export function endCard(g, lt, { SERIES, EPISODE }) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#06070a'], [1, '#0e1016']]);
  const a = easeOut(inv(0.1, 0.5, lt));
  if (!EPISODE.next) {
    seriesTitle(g, 540, 560, 100, a);
    const b = easeOut(inv(0.6, 1.1, lt));
    poly(g, [[300, 660], [780, 640], [782, 650], [302, 672]], rgba(AC, b));
    text(g, '完', 540, 820, { size: 180, color: '#f4f6f8', weight: 900, alpha: b, font: SERIF });
    const c = easeOut(inv(1.5, 2.0, lt));
    g.save(); g.globalAlpha = c; g.font = `800 38px ${FONT}`; const w = g.measureText(EPISODE.ask).width + 90; fillRR(g, 540 - w / 2, 990, w, 90, 45, AC); text(g, EPISODE.ask, 540, 1036, { size: 38, color: '#14120a' }); g.restore();
    const d = easeOut(inv(2.2, 2.6, lt));
    text(g, SERIES.account, 540, 1210, { size: 56, color: '#f4f6f8', alpha: d, spacing: 8 });
    text(g, '全5話　ご覧いただきありがとうございました', 540, 1280, { size: 30, color: '#8a8f9c', alpha: d, weight: 500 });
    return;
  }
  seriesTitle(g, 540, 470, 72, a * 0.85);
  text(g, `第${EPISODE.no}話「${EPISODE.title}」終`, 540, 570, { size: 42, color: '#c9ccd6', alpha: a });
  const b = easeOut(inv(0.6, 1.1, lt));
  poly(g, [[300, 650], [780, 630], [782, 640], [302, 662]], rgba(AC, b));
  const nx = EPISODE.no + 1;
  text(g, nx === 5 ? '次回　最終話' : '次回', 540, 730, { size: 40, color: AC, alpha: b });
  text(g, `第${nx}話　${EPISODE.next}`, 540, 840, { size: EPISODE.next.length > 5 ? 80 : 92, color: '#f4f6f8', weight: 900, alpha: b, spacing: 4 });
  const c = easeOut(inv(1.5, 2.0, lt));
  g.save(); g.globalAlpha = c; g.font = `800 38px ${FONT}`; const w = g.measureText(EPISODE.ask).width + 90; fillRR(g, 540 - w / 2, 960, w, 90, 45, AC); text(g, EPISODE.ask, 540, 1006, { size: 38, color: '#14120a' }); g.restore();
  const d = easeOut(inv(2.2, 2.6, lt));
  text(g, SERIES.account, 540, 1210, { size: 56, color: '#f4f6f8', alpha: d, spacing: 8 });
  text(g, 'フォローして続きを待ってて', 540, 1280, { size: 30, color: '#8a8f9c', alpha: d, weight: 500 });
}
