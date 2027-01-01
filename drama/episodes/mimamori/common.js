// 見守りカメラ の共通部品（クレイ風3Dの上に重ねる2D）：表紙（第◯話を大きく）・エンドカード・見出しチップ・アプリ みまもりん（架空）の画面・赤外線の画面の飾り
import { W, H, clamp, lerp, inv, ease, easeOut, back, noise1, rr, fillRR, circ, ell, line, vgrad, glow, rgba, seriesColor, text, poly, FONT, SERIF, cam } from '../../engine/core.js';
import { close, toneRect, figure } from '../../engine/noir.js';
import { phoneFrame } from '../../engine/sns.js';

// この作品の差し色（オレンジ）。警告は赤のまま
const AC = seriesColor('mimamori');
export const MM = { app: AC, bg: '#f7f3ee', text: '#1d1b22', sub: '#7d7884', red: '#ff4b4b', line: '#e6e0d8' };

// 人物（2Dイラスト）
export const P = {
  akari: { hair: 'bob2', hairC: '#3e2a20', top: '#d8a848', top2: '#c4943a', bottom: '#4a4e5a', shoes: '#e8e4dc', tall: 0.95, female: true },
  akariP: { hair: 'bob2', hairC: '#3e2a20', top: '#9ab0c8', top2: '#869cb4', bottom: '#869cb4', shoes: '#e8e4dc', tall: 0.95, female: true }, // 寝間着
  takumi: { hair: 'parted', hairC: '#1a1818', top: '#2e3a56', top2: '#26304a', bottom: '#30323a', shoes: '#2a2420', tall: 1.03 },
  hinata: { hair: 'bob', hairC: '#4a2e20', top: '#f6b4c2', top2: '#e8a0b0', bottom: '#f6b4c2', shoes: '#f6dcd0', tall: 0.62, cheek: 0.5 },
  sakura: { hair: 'long2', hairC: '#241c1a', top: '#ecebe6', top2: '#d6d4ce', bottom: '#5a5a68', shoes: '#ddd', tall: 0.93, female: true, hood: true },
  ryo: { hair: 'messy', hairC: '#141212', top: '#3a3c42', top2: '#2e3036', bottom: '#1e1e22', shoes: '#1a1a1a', tall: 1.04, stubble: true },
};
export const talking = (lt, S, ids) => { for (const id of ids) { const a = S.L(id), b = S.Le(id); if (lt >= a && lt <= b) return 0.3 + 0.7 * Math.abs(Math.sin((lt - a) * 13)); } return 0; };
// 肩から下を画面の下まで続ける
const torso = (g, who, y, s) => { const r = 66 * s, y0 = y + r * 3.19; g.fillStyle = who.top; g.fillRect(540 - r * 2.1, y0, r * 4.2, H); toneRect(g, 540 - r * 2.1, y0, r * 2.1, H, 'rgba(0,0,0,.45)', 10, 2.6); };
// 顔のアップ（who＝P のキー）。back＝背景、z0/z1＝寄り、ids＝口を動かす行
export const faceS = (g, lt, D0, S, who, ids = [], o = {}) => {
  const tk = ids.length ? talking(lt, S, ids) : 0;
  bg(g, o.bgA || '#2a2a30', o.bgB || '#121216');
  if (o.back) { g.save(); if (o.blurBack) g.filter = 'blur(6px)'; o.back(g); g.restore(); g.fillStyle = 'rgba(10,10,16,.18)'; g.fillRect(0, 0, W, H); }
  if (o.night) { g.fillStyle = `rgba(6,8,18,${o.night})`; g.fillRect(0, 0, W, H); }
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.05) }); torso(g, P[who], 720, 3.6); close(g, P[who], { y: 720, s: 3.6, eyes: 'normal', brow: 0, mouth: 'line', talk: tk * 0.6, lightFrom: o.lightFrom || 'left', ...o }); g.restore();
  if (o.glow) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 540, 1240, 520, 'rgba(170,200,255,1)', 0.28 * o.glow); g.restore(); }
};
// スマホの画面（字幕より上に収める）
export const phone = (g, lt, D0, draw, o = {}) => { bg(g, o.bgA || '#14121a', o.bgB || '#0a0a0e'); g.save(); cam(g, { x: o.x ?? 540, y: o.y ?? 960, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.04) }); phoneFrame(g, 140, 80, 800, 1000, draw, { rot: o.rot || 0 }); g.restore(); };
export { figure };

export const bg = (g, a = '#0c0e14', b = '#14171e') => vgrad(g, -300, -300, W + 600, H + 600, [[0, a], [1, b]]);
export const slow = (lt, D0, a = 1, b = 1.08) => lerp(a, b, ease(clamp(lt / Math.max(D0, 0.1))));
export function chip(g, s, a) {
  if (a <= 0) return; g.save(); g.globalAlpha = a; g.font = `800 40px ${FONT}`; const w = g.measureText(s).width + 70;
  fillRR(g, 540 - w / 2, 210, w, 80, 40, 'rgba(10,12,18,.88)'); g.lineWidth = 3; g.strokeStyle = rgba(AC, 0.9); rr(g, 540 - w / 2, 210, w, 80, 40); g.stroke();
  text(g, s, 540, 252, { size: 40, color: '#f1f3f8' }); g.restore();
}
export const heads = list => (g, t, { at }) => { for (const [id, s, d] of list) { const t0 = at(id); chip(g, s, Math.min(inv(t0, t0 + 0.3, t), 1 - inv(t0 + d, t0 + d + 0.4, t))); } };
// 字幕の下地（字幕が明るい絵と重なるとき）
export const subBand = (g, a = 1) => { if (a <= 0) return; g.save(); g.globalAlpha = a; vgrad(g, 0, 1140, W, 330, [[0, 'rgba(8,9,14,0)'], [0.2, 'rgba(8,9,14,.82)'], [0.75, 'rgba(8,9,14,.82)'], [1, 'rgba(8,9,14,0)']]); g.restore(); };

// みまもりん のアイコン（オレンジの角丸に白いカメラの頭）
export function camIcon(g, x, y, r) {
  fillRR(g, x - r, y - r, r * 2, r * 2, r * 0.45, AC);
  circ(g, x, y - r * 0.05, r * 0.58, '#fff'); circ(g, x, y - r * 0.05, r * 0.3, '#1a1a1e'); circ(g, x - r * 0.1, y - r * 0.15, r * 0.08, 'rgba(255,255,255,.8)');
  fillRR(g, x - r * 0.35, y + r * 0.55, r * 0.7, r * 0.16, r * 0.08, '#fff');
}

// 3Dの画面を赤外線カメラの映像にする（白黒・少し緑・ノイズ・周辺を暗く）。live=右上の LIVE・時刻・部屋の名前
export function irLook(g, t, { clock = '01:40', room = 'ひなたのへや', live = true, rec = true, a = 1 } = {}) {
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const id = g.getImageData(0, 0, W, H), d = id.data;
  let s = Math.floor(t * 24) * 9973 + 1;
  for (let i = 0; i < d.length; i += 4) {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    const n = ((s >> 16) & 255) / 255 - 0.5;
    let v = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
    v = Math.min(255, Math.max(0, (v - 20) * 1.35 + 26 + n * 26));
    d[i] = v * 0.9; d[i + 1] = v; d[i + 2] = v * 0.88;
  }
  g.putImageData(id, 0, 0);
  const vg = g.createRadialGradient(540, 860, 300, 540, 900, 1150); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.75)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 6) { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, y, W, 2); }
  g.globalAlpha = a;
  g.font = `800 40px ${FONT}`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#e9f3e6';
  if (rec && (Math.floor(t * 1.6) % 2 === 0)) circ(g, 92, 150, 14, '#ff3b30');
  g.fillStyle = '#e9f3e6'; // circ が塗りの色を赤に変えるので戻す（字が赤く点滅していた）
  g.fillText(live ? 'LIVE' : 'REC', 120, 151);
  g.textAlign = 'right'; g.fillText(clock, 990, 151);
  g.textAlign = 'left'; g.font = `800 34px ${FONT}`; g.fillText(room, 80, 1020);
  g.strokeStyle = 'rgba(233,243,230,.55)'; g.lineWidth = 4;
  for (const [x, y, sx, sy] of [[60, 90, 1, 1], [1020, 90, -1, 1], [60, 1060, 1, -1], [1020, 1060, -1, -1]]) { g.beginPath(); g.moveTo(x, y + sy * 60); g.lineTo(x, y); g.lineTo(x + sx * 60, y); g.stroke(); }
  g.restore();
}

// アプリの通知（画面の上から降りてくる）
export function notice(g, lt, { title = 'みまもりん', body, time = '1:40', y = 230 } = {}) {
  const k = easeOut(inv(0, 0.35, lt)), yy = lerp(y - 160, y, k);
  g.save(); g.globalAlpha = k; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 40; fillRR(g, 90, yy, 900, 190, 40, 'rgba(250,247,243,.96)'); g.restore();
  g.save(); g.globalAlpha = k; camIcon(g, 170, yy + 95, 44);
  text(g, title, 240, yy + 62, { size: 34, color: MM.sub, align: 'left', weight: 800 }); text(g, time, 940, yy + 62, { size: 30, color: MM.sub, align: 'right', weight: 500 });
  text(g, body, 240, yy + 124, { size: 44, color: MM.text, align: 'left', weight: 800 }); g.restore();
}

// アプリの記録の画面（白いカード）。rows=[[時刻, 文, 色]] hi=強調する行
export function logCard(g, lt, { title = 'ひなたのへや　記録', rows = [], hi = -1, hiK = 1, y = 170, h = 860 } = {}) {
  const k = easeOut(inv(0, 0.3, lt));
  g.save(); g.globalAlpha = k; g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 50; fillRR(g, 90, y, 900, h, 44, MM.bg); g.restore();
  g.save(); g.globalAlpha = k;
  fillRR(g, 90, y, 900, 120, 44, AC); g.fillStyle = AC; g.fillRect(90, y + 70, 900, 50);
  camIcon(g, 170, y + 60, 34); text(g, title, 230, y + 62, { size: 40, color: '#fff', align: 'left', weight: 800 });
  rows.forEach((r, i) => {
    const yy = y + 190 + i * 120, on = i === hi;
    if (on) { g.save(); g.globalAlpha = k * hiK; fillRR(g, 110, yy - 50, 860, 104, 22, 'rgba(255,75,75,.12)'); g.lineWidth = 4; g.strokeStyle = rgba('#ff4b4b', 0.9 * hiK); rr(g, 110, yy - 50, 860, 104, 22); g.stroke(); g.restore(); }
    text(g, r[0], 140, yy, { size: 34, color: MM.sub, align: 'left', weight: 800 });
    text(g, r[1], 330, yy, { size: 42, color: r[2] || MM.text, align: 'left', weight: 800 });
    if (i < rows.length - 1) { g.fillStyle = MM.line; g.fillRect(130, yy + 58, 820, 3); }
  });
  g.restore();
}

// 見ている人のバッジ（赤外線の画面の上）
export function badge(g, lt, s = '見ている人　1', y = 240) {
  const k = easeOut(inv(0, 0.3, lt)); if (k <= 0) return;
  g.save(); g.globalAlpha = k; g.font = `900 46px ${FONT}`; const w = g.measureText(s).width + 120;
  fillRR(g, 540 - w / 2, y, w, 96, 48, 'rgba(255,59,48,.92)'); circ(g, 540 - w / 2 + 50, y + 48, 14, '#fff');
  text(g, s, 540 + 20, y + 50, { size: 46, color: '#fff', weight: 900 }); g.restore();
}

// 声のメッセージ（波形）
export function voiceMemo(g, lt, { who = 'ゲスト さくら', time = '1:52', amp = 0, y = 520 } = {}) {
  const k = easeOut(inv(0, 0.3, lt));
  g.save(); g.globalAlpha = k; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 40; fillRR(g, 110, y, 860, 300, 44, 'rgba(250,247,243,.97)'); g.restore();
  g.save(); g.globalAlpha = k;
  text(g, who, 170, y + 70, { size: 40, color: MM.text, align: 'left', weight: 800 }); text(g, time, 910, y + 70, { size: 32, color: MM.sub, align: 'right', weight: 500 });
  circ(g, 200, y + 190, 50, AC); poly(g, [[185, y + 165], [185, y + 215], [225, y + 190]], '#fff');
  for (let i = 0; i < 26; i++) { const h = 14 + Math.abs(noise1(i * 0.7 + lt * 6, 4)) * 90 * (0.3 + amp); fillRR(g, 290 + i * 24, y + 190 - h / 2, 12, h, 6, i / 26 < lt / 4 ? AC : '#d8d2ca'); }
  g.restore();
}

// 作品タイトル「見守りカメラ」（前にオレンジのカメラのアイコン）
export function seriesTitle(g, x, y, size, alpha = 1, gl = 0) {
  g.save(); g.globalAlpha = alpha; g.font = `900 ${size}px "Noto Sans CJK JP", sans-serif`; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const s = '見守りカメラ';
  { const w0 = g.measureText(s).width + size * 0.55 * 1.6; if (w0 > 940) { size = size * 940 / w0; g.font = `900 ${size}px "Noto Sans CJK JP", sans-serif`; } } // 6文字は横幅に収まるよう縮める
  const w = g.measureText(s).width, tg = size * 0.55, x0 = x - (w + tg * 1.6) / 2 + tg * 1.6;
  camIcon(g, x0 - tg * 0.95, y, tg * 0.62);
  g.save(); g.globalCompositeOperation = 'lighter'; glow(g, x0 - tg * 0.95, y, tg * 2.4, 'rgba(255,138,61,1)', 0.4 * alpha); g.restore();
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
  glow(g, 540, 820, 760, 'rgba(255,138,61,1)', 0.12 * k);
  g.save(); g.globalAlpha = k; drawFace(g); g.restore();
  vgrad(g, 0, 1250, W, 200, [[0, 'rgba(4,5,8,.6)'], [1, 'rgba(4,5,8,0)']]);
  seriesTitle(g, 540, 555, 176, k, gl);
  const b = easeOut(inv(0.15, 0.5, lt)), sc = lerp(1.3, 1, back(b)), label = no === 5 ? '最終話' : `第${no}話`;
  g.save(); g.translate(540, 840); g.scale(sc, sc); g.globalAlpha = b;
  g.font = `900 ${no === 5 ? 270 : 300}px "Noto Sans CJK JP", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = 30; g.strokeStyle = '#05060a'; g.strokeText(label, 0, 0); g.fillStyle = seriesColor('mimamori'); g.fillText(label, 0, 0); g.restore();
  const c = easeOut(inv(0.35, 0.7, lt));
  g.save(); g.globalAlpha = c; g.font = `800 82px ${FONT}`; const tw = Math.max(640, g.measureText(title).width + 120);
  fillRR(g, 540 - tw / 2, 1030, tw, 116, 14, '#f6f4f2'); text(g, title, 540, 1090, { size: 82, color: '#0a0a0e', weight: 800 });
  const pl = no === 5 ? '第5話 ／ 全5話' : '全5話'; g.font = `800 32px ${FONT}`; const pw = g.measureText(pl).width + 70;
  fillRR(g, 540 - pw / 2, 1166, pw, 52, 26, AC); text(g, pl, 540, 1193, { size: 32, color: '#2a1204', weight: 800, spacing: 4 }); g.restore();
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
    g.save(); g.globalAlpha = c; g.font = `800 38px ${FONT}`; const w = g.measureText(EPISODE.ask).width + 90; fillRR(g, 540 - w / 2, 990, w, 90, 45, AC); text(g, EPISODE.ask, 540, 1036, { size: 38, color: '#2a1204' }); g.restore();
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
  g.save(); g.globalAlpha = c; g.font = `800 38px ${FONT}`; const w = g.measureText(EPISODE.ask).width + 90; fillRR(g, 540 - w / 2, 960, w, 90, 45, AC); text(g, EPISODE.ask, 540, 1006, { size: 38, color: '#2a1204' }); g.restore();
  const d = easeOut(inv(2.2, 2.6, lt));
  text(g, SERIES.account, 540, 1210, { size: 56, color: '#f4f6f8', alpha: d, spacing: 8 });
  text(g, 'フォローして続きを待ってて', 540, 1280, { size: 30, color: '#8a8f9c', alpha: d, weight: 500 });
}

// 後ろ姿（長い髪・パーカー）：赤外線の画面のベッドの横に座る女など
export function backView(g, x, y, s, who, { lean = 0, arm = 0 } = {}) {
  const Pp = P[who]; g.save(); g.translate(x, y); g.rotate(lean); g.scale(s, s);
  if (arm) { line(g, 60, -250, 60 + arm * 120, -200 - arm * 40, 34, Pp.top2); circ(g, 60 + arm * 130, -200 - arm * 44, 20, '#e8c8b0'); }
  g.beginPath(); g.moveTo(-110, 0); g.quadraticCurveTo(-120, -230, -70, -300); g.lineTo(70, -300); g.quadraticCurveTo(120, -230, 110, 0); g.closePath(); g.fillStyle = Pp.top; g.fill();
  toneRect(g, 0, -300, 110, 300, 'rgba(0,0,0,.3)', 8, 2);
  circ(g, 0, -360, 74, Pp.hairC); fillRR(g, -74, -370, 148, Pp.hair === 'long2' ? 190 : 80, 40, Pp.hairC);
  g.restore();
}
// 寝ている子どもの頭（枕の上・目を閉じて）
export function sleepHead(g, x, y, s = 1, who = 'hinata') {
  const Pp = P[who]; circ(g, x, y, 62 * s, Pp.hairC); circ(g, x + 8 * s, y + 10 * s, 52 * s, '#f3dcc2');
  fillRR(g, x - 50 * s, y - 52 * s, 100 * s, 40 * s, 20 * s, Pp.hairC);
  for (const d of [-18, 22]) { g.beginPath(); g.arc(x + d * s + 8 * s, y + 6 * s, 9 * s, 0.2, Math.PI - 0.2); g.lineWidth = 3.5 * s; g.strokeStyle = '#3a2a24'; g.stroke(); }
  circ(g, x - 14 * s, y + 26 * s, 9 * s, 'rgba(240,150,150,.5)'); circ(g, x + 36 * s, y + 26 * s, 9 * s, 'rgba(240,150,150,.5)');
}
