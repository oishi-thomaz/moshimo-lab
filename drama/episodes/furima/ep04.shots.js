// フリマ 第4話「お迎え」— 映像・効果音・BGM
// 手がかり（最終話までに回収）：ノートの2ページ目はマキが持っている（中身は最終話）／お下がり14点もクローゼットから消えた（5：メイのサイズに直してある）
import { W, H, clamp, lerp, inv, ease, easeOut, fillRR, circ, ell, line, poly, vgrad, glow, rgba, rng, cam, text, tag, rr, FONT } from '../../engine/core.js';
import { mood, close } from '../../engine/noir.js';
import { hand, callView } from '../../engine/okihaisets.js';
import { callUI } from '../../engine/chichisets.js';
import { FM, lockF, tradeChat, soldList, gate } from '../../engine/furimasets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, yuiS, faceS, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep04.script.js';

const nightBack = g => { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#121626'], [1, '#05060a']]); glow(g, 860, 300, 700, 'rgba(160,190,255,1)', 0.1); };
const darkBack = g => { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#1a1620'], [1, '#06060a']]); glow(g, 300, 500, 600, 'rgba(255,120,130,1)', 0.08); };
// スーパーの裏の休憩室（蛍光灯・段ボール）
const backroom = g => {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#c9cfc8'], [1, '#8e958e']]);
  for (let i = 0; i < 3; i++) { fillRR(g, 40, 300 + i * 260, 360, 16, 2, '#6a6e72'); for (let k = 0; k < 3; k++) fillRR(g, 60 + k * 110, 300 + i * 260 - 120, 100, 120, 4, ['#c4a878', '#b89a6a', '#d0b488'][(i + k) % 3]); }
  fillRR(g, 700, 220, 300, 40, 8, '#f4f6f2'); glow(g, 850, 240, 500, 'rgba(240,255,240,1)', 0.25);
  vgrad(g, -300, 1250, W + 600, 700, [[0, '#7a8078'], [1, '#5a5e58']]);
};
const nameCard = (g, lt, a1, a2) => { const a = inv(0.2, 0.5, lt); g.save(); g.globalAlpha = a; fillRR(g, 250, 190, 580, 130, 20, 'rgba(10,12,18,.88)'); text(g, a1, 540, 240, { size: 48, color: '#fff' }); text(g, a2, 540, 292, { size: 30, color: '#c9c2b0' }); g.restore(); };
const label = (g, lt, s, a0 = 0.15) => tag(g, s, 540, 230, { size: 40, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(a0, a0 + 0.3, lt) });

// マキの出品（部屋の物。全部ゆうべ出品・けさ売れた）
const MAKI = [
  ['冷蔵庫 2ドア 2021年製', '8,000', '2026.12.8', 'fridge', '#dfe3e8', 'haru_m'], ['洗濯機 5kg', '6,500', '2026.12.8', 'washer', '#e8ecf0', 'sora_88'],
  ['子ども用自転車 16インチ', '3,000', '2026.12.8', 'bike', '#f3a640', 'k.tanaka'], ['ローテーブル 木製', '1,500', '2026.12.8', 'table', '#c4a878', 'mii_shop'],
  ['子ども用ふとん セット', '2,000', '2026.12.8', 'futon', '#a8c8e8', 'yu_ka3'], ['本棚 3段', '1,200', '2026.12.8', 'shelf', '#b08a62', 'nao_77'],
  ['テレビ 32型', '7,000', '2026.12.8', 'tv', '#2a2d36', 't_ogawa'], ['スタンドライト', '800', '2026.12.8', 'lamp', '#f3d28a', 'rin.rin'],
];
const makiList = (o = {}) => (p, w, h) => soldList(p, w, h, { t: 9, rows: MAKI, head: 'maki_n の出品', count: 1, ...o });

// 助産師のノートの3ページ目（左に、破られた2ページ目のちぎれ跡）。k 0..1 で最後の行が出る
function note3(g, w, h, { k = 1 } = {}) {
  vgrad(g, 0, 0, w, h, [[0, '#e9dfc8'], [1, '#d8cbb0']]);
  const s = w / 470;
  for (let i = 0; i < 8; i++) line(g, 20 * s, (44 + i * 40) * s, w - 20 * s, (44 + i * 40) * s, 2, 'rgba(70,90,140,.28)');
  line(g, 70 * s, 0, 70 * s, h, 2, 'rgba(200,80,80,.35)');
  // ちぎれ跡
  g.save(); g.fillStyle = '#efe6d2'; g.beginPath(); g.moveTo(0, 0); for (let i = 0; i <= 14; i++) g.lineTo((i % 2 ? 18 : 6) * s, (h * i) / 14); g.lineTo(0, h); g.closePath(); g.fill(); g.restore();
  hand(g, '4月12日　朝', 90 * s, 50 * s, { size: 24 * s, color: '#2a2a40', seed: 31, style: 'b' });
  hand(g, '2時50分の母親が、', 90 * s, 110 * s, { size: 29 * s, color: '#2a2a40', seed: 32, style: 'b' });
  hand(g, 'この子は私の子じゃない、', 90 * s, 168 * s, { size: 27 * s, color: '#2a2a40', seed: 33, style: 'b' });
  hand(g, 'と言った。', 90 * s, 226 * s, { size: 29 * s, color: '#2a2a40', seed: 34, style: 'b' });
  if (k > 0) hand(g, '私が、止めた。', 84 * s, 290 * s, { size: 30 * s, color: '#7a1a1a', seed: 35, style: 'b', alpha: k });
  g.save(); g.globalAlpha = 0.16; ell(g, w * 0.8, h * 0.25, 70 * s, 44 * s, '#7a5a30'); g.restore();
}
// ノートを画面いっぱいに（紙の写真）。hi＝行を赤い線で囲む
function noteBig(g, lt, D0, { k = 1, x = 540, y = 760, z0 = 1.0, z1 = 1.06, hiRow = -1 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#2a241c'], [1, '#0e0b08']]);
  g.save(); cam(g, { x, y, z: slow(lt, D0, z0, z1) });
  g.save(); g.translate(540, 700); g.rotate(-0.03); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; fillRR(g, -450, -320, 900, 640, 8, '#e9dfc8'); g.shadowColor = 'transparent';
  g.save(); rr(g, -450, -320, 900, 640, 8); g.clip(); g.translate(-450, -320); note3(g, 900, 640, { k });
  if (hiRow >= 0) { const ry = [110, 168, 290][hiRow] * (900 / 470); g.lineWidth = 6; g.strokeStyle = FM.red; g.beginPath(); g.ellipse(hiRow === 2 ? 330 : 420, ry, hiRow === 2 ? 240 : 360, 44, 0, 0, 7 * clamp(inv(0.2, 0.8, lt))); g.stroke(); }
  g.restore(); g.restore(); g.restore();
}

// LINE（トーク）の画面。msgs＝[{me, text, time, t, read}]
function talk(p, w, h, { t = 9, msgs = [], name = 'マキ', hi = -1, scroll = 0 } = {}) {
  p.fillStyle = '#8fa9c9'; p.fillRect(0, 0, w, h);
  let y = 230 - scroll;
  msgs.forEach((m, i) => {
    const a = clamp((t - (m.t || 0)) / 0.25); if (a <= 0) return;
    p.save(); p.globalAlpha = a;
    p.font = `800 36px ${FONT}`;
    const ls = String(m.text).split('\n'), bw = Math.min(w - 170, Math.max(...ls.map(s => p.measureText(s).width)) + 56), bh = ls.length * 50 + 34;
    const x = m.me ? w - 30 - bw : 110;
    if (!m.me) { circ(p, 60, y + 36, 32, '#b8a0b0'); text(p, 'マ', 60, y + 38, { size: 30, color: '#fff' }); }
    if (i === hi) { p.save(); p.globalAlpha = 0.35 + 0.25 * Math.sin(t * 5); fillRR(p, x - 10, y - 10, bw + 20, bh + 20, 34, FM.red2); p.restore(); }
    fillRR(p, x, y, bw, bh, 26, m.me ? '#86e07a' : '#fff');
    ls.forEach((s, k) => text(p, s, x + 28, y + 41 + k * 50, { size: 36, color: FM.uiText, align: 'left' }));
    if (m.time) { const tx = m.me ? x - 12 : x + bw + 12, al = m.me ? 'right' : 'left'; text(p, m.time, tx, y + bh - 14, { size: 22, color: '#f4f6fa', align: al, weight: 600 }); if (m.me && m.read) text(p, '既読', tx, y + bh - 44, { size: 22, color: '#f4f6fa', align: al, weight: 600 }); }
    p.restore(); y += bh + 22;
  });
  fillRR(p, 0, 0, w, 170, 0, '#26324a'); text(p, '‹', 40, 92, { size: 64, color: '#fff', weight: 500 }); text(p, name, w / 2, 92, { size: 42, color: '#fff', weight: 900 });
}

// 緊急時のお迎えカード（ユイの字）。hi 0..1＝3人目を赤く囲む
function pickupCard(g, lt, D0, { hi = 0, x = 540, y = 760, z0 = 1.0, z1 = 1.06 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#2a2622'], [1, '#100e0c']]);
  g.save(); cam(g, { x, y, z: slow(lt, D0, z0, z1) });
  g.save(); g.translate(540, 720); g.rotate(0.02); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; fillRR(g, -440, -440, 880, 880, 10, '#fbfaf6'); g.shadowColor = 'transparent';
  fillRR(g, -440, -440, 880, 120, 10, '#f4a3bd'); text(g, '緊急時 お迎え登録カード', 0, -380, { size: 46, color: '#3a2030', weight: 900 });
  text(g, 'みなと幼稚園　年長 ほし組', -400, -270, { size: 32, color: '#5a5a66', align: 'left', weight: 700 });
  text(g, '園児', -400, -200, { size: 30, color: '#8a8a96', align: 'left', weight: 700 }); hand(g, '長谷川 メイ', -260, -200, { size: 46, color: FM.ink, seed: 41 });
  line(g, -400, -150, 400, -150, 3, '#d8d4cc');
  text(g, 'お迎えに来る人', -400, -100, { size: 30, color: '#8a8a96', align: 'left', weight: 700 });
  const R = [['1', '長谷川 ユイ', '母'], ['2', '長谷川 タクヤ', '父'], ['3', '西田 マキ', '友人']];
  R.forEach(([n, nm, rel], i) => { const yy = -10 + i * 120; circ(g, -360, yy, 30, '#efe9e0'); text(g, n, -360, yy + 2, { size: 34, color: '#5a5a66', weight: 900 }); hand(g, nm, -290, yy, { size: 50, color: FM.ink, seed: 42 + i }); hand(g, rel, 250, yy, { size: 40, color: FM.ink, seed: 46 + i }); line(g, -300, yy + 46, 400, yy + 46, 2, '#e4e0d8'); });
  text(g, '記入日', -400, 380, { size: 28, color: '#8a8a96', align: 'left', weight: 700 }); hand(g, '2026年 4月8日', -280, 380, { size: 36, color: FM.ink, seed: 49 });
  text(g, '記入者', 80, 380, { size: 28, color: '#8a8a96', align: 'left', weight: 700 }); hand(g, '長谷川 ユイ', 190, 380, { size: 36, color: FM.ink, seed: 50 });
  if (hi > 0) { g.lineWidth = 7; g.strokeStyle = FM.red; g.beginPath(); g.ellipse(-80, 230, 360, 70, 0, 0, 7 * clamp(hi)); g.stroke(); }
  g.restore(); g.restore();
}

// 空っぽの部屋（マキのアパート。昼。家具の跡だけ残る）
function emptyRoom(g, { t = 0, door = 1 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#d8d2c6'], [1, '#b8b0a2']]);
  // 窓（カーテンもない）
  fillRR(g, 600, 260, 400, 560, 6, '#eef3f8'); glow(g, 800, 540, 700, 'rgba(255,255,240,1)', 0.35); line(g, 800, 260, 800, 820, 10, '#c8c4bc'); line(g, 600, 540, 1000, 540, 10, '#c8c4bc');
  fillRR(g, 590, 240, 420, 24, 4, '#a8a29a');
  // 壁に残った跡（テレビ・本棚）
  fillRR(g, 90, 520, 380, 300, 4, 'rgba(255,255,255,.35)'); fillRR(g, 90, 300, 160, 520, 4, 'rgba(255,255,255,.18)');
  // 床（フローリング）と家具の跡
  vgrad(g, -300, 1100, W + 600, 900, [[0, '#a8875e'], [1, '#7a5e3e']]);
  for (let i = 0; i < 8; i++) line(g, -300, 1140 + i * 110, W + 300, 1140 + i * 110, 2, 'rgba(0,0,0,.12)');
  fillRR(g, 260, 1360, 560, 220, 8, 'rgba(255,240,210,.14)'); // ラグの跡
  for (const [x, y] of [[300, 1380], [780, 1380], [300, 1560], [780, 1560]]) ell(g, x, y, 18, 8, 'rgba(0,0,0,.25)'); // テーブルの脚の跡
  glow(g, 700, 1300, 600, 'rgba(255,250,230,1)', 0.18);
  // 床にぽつんと、ウリカの発送の袋の切れ端
  g.save(); g.translate(560, 1680); g.rotate(0.2); fillRR(g, -70, -26, 140, 52, 6, '#f6f0e2'); g.restore();
}
// 空っぽのクローゼット（棚だけ）
function emptyCloset(g, { t = 0 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#9a948a'], [1, '#5a564e']]);
  fillRR(g, 90, 160, 900, 1560, 8, '#4a4448'); vgrad(g, 90, 160, 900, 1560, [[0, 'rgba(255,240,220,.18)'], [1, 'rgba(0,0,0,.3)']]);
  for (const y of [470, 820, 1170, 1520]) { fillRR(g, 100, y, 880, 26, 4, '#8a7258'); fillRR(g, 100, y + 26, 880, 10, 2, 'rgba(0,0,0,.35)'); }
  line(g, 110, 260, 970, 260, 10, '#9aa0aa');
  // ハンガーが2本だけ揺れている
  for (const [hx, ph] of [[360, 0], [470, 1.3]]) { const a = Math.sin(t * 2.2 + ph) * 0.08; g.save(); g.translate(hx, 262); g.rotate(a); g.lineWidth = 6; g.strokeStyle = '#d8d2c8'; g.beginPath(); g.arc(0, 18, 14, Math.PI, 0); g.stroke(); poly(g, [[0, 30], [-90, 100], [90, 100]], 'rgba(0,0,0,0)'); g.beginPath(); g.moveTo(0, 30); g.lineTo(-90, 100); g.lineTo(90, 100); g.closePath(); g.stroke(); g.restore(); }
  // 扉（開いたまま）
  for (const x0 of [-330, 990]) { fillRR(g, x0, 150, 420, 1580, 6, '#d8d2c8'); }
  vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(10,10,20,.05)'], [1, 'rgba(5,5,10,.35)']]);
}

// 夕方の海の写真：手をつないだ女の子2人のうしろ姿（左＝ピンクの服・結んだ髪、右＝黄色の服・ボブ）
function kidBack(p, x, y, s, Pk, tied) {
  p.save(); p.translate(x, y); p.scale(s, s);
  ell(p, 0, 4, 60, 10, 'rgba(0,0,0,.25)');
  for (const sd of [-1, 1]) fillRR(p, sd * 20 - 14, -140, 28, 140, 10, Pk.bottom);
  fillRR(p, -58, -290, 116, 170, 34, Pk.top);
  circ(p, 0, -340, 52, Pk.hairC); // 後ろ頭
  if (tied) { circ(p, -46, -360, 20, Pk.hairC); circ(p, 46, -360, 20, Pk.hairC); circ(p, -38, -352, 7, '#f4a3bd'); circ(p, 38, -352, 7, '#f4a3bd'); }
  else fillRR(p, -56, -350, 112, 60, 22, Pk.hairC);
  p.restore();
}
function seaPhoto(p, w, h, { t = 0 } = {}) {
  vgrad(p, 0, 0, w, h * 0.55, [[0, '#4a5a8a'], [0.55, '#e0907a'], [1, '#f6c98a']]);
  const sy = h * 0.55; glow(p, w * 0.62, sy - 10, w * 0.5, 'rgba(255,200,130,1)', 0.7); circ(p, w * 0.62, sy - 18, w * 0.07, '#ffe8b8');
  vgrad(p, 0, sy, w, h * 0.22, [[0, '#d88a6a'], [1, '#6a5a78']]);
  for (let i = 0; i < 6; i++) { const yy = sy + 14 + i * 18; line(p, w * 0.62 - 60 + i * 6, yy, w * 0.62 + 60 - i * 6, yy, 4, 'rgba(255,220,170,.7)'); }
  vgrad(p, 0, h * 0.77, w, h * 0.23, [[0, '#c9a478'], [1, '#8a6a4a']]);
  p.save(); p.globalAlpha = 0.5; p.lineWidth = 6; p.strokeStyle = '#fff4e6'; p.beginPath(); p.moveTo(0, h * 0.78); for (let x = 0; x <= w; x += 20) p.lineTo(x, h * 0.78 + Math.sin(x * 0.03 + t * 2) * 6); p.stroke(); p.restore();
  const s = h / 900, gy = h * 0.93;
  kidBack(p, w * 0.42, gy, s * 0.95, P.mei, true); kidBack(p, w * 0.58, gy, s * 0.95, P.rina, false);
  line(p, w * 0.42 + 64 * s, gy - 160 * s, w * 0.58 - 64 * s, gy - 160 * s, 22 * s, '#e9c7a8'); // つないだ手
  vgrad(p, 0, 0, w, h, [[0, 'rgba(0,0,0,0)'], [0.85, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.25)']]);
}
// 写真をスマホいっぱいに（トークに届いた写真）
const photoView = (p, w, h, { t = 0 } = {}) => {
  p.fillStyle = '#000'; p.fillRect(0, 0, w, h);
  const ph = w * 1.15, py = (h - ph) / 2; p.save(); p.translate(0, py); seaPhoto(p, w, ph, { t }); p.restore();
  fillRR(p, 0, 0, w, 130, 0, 'rgba(0,0,0,.6)'); text(p, 'マキ', w / 2, 70, { size: 38, color: '#fff', weight: 800 }); text(p, '‹', 40, 70, { size: 60, color: '#fff', weight: 500 });
  text(p, '16:48', w / 2, h - 50, { size: 30, color: 'rgba(255,255,255,.75)', weight: 700 });
};

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 4, title: 'お迎え',
    back: g2 => { gate(g2, { dim: 0.3 }); },
    face: g2 => { fillRR(g2, 140, 1290, 800, 84, 42, 'rgba(0,0,0,.62)'); circ(g2, 190, 1332, 16, FM.red); text(g2, '娘を迎えに来たのは、ママ友', 220, 1334, { size: 38, color: '#fff', align: 'left', weight: 800 }); },
  });
}

const KA11 = { text: '3ページ目です。', time: '23:58' };
const notePhoto = (q, iw, ih) => note3(q, iw, ih, { k: 1 });
const T1 = { me: true, text: 'ノートの2ページ目、\nマキちゃんが持ってるの？', time: '0:12', read: true };
const M1 = { text: 'うん。破ったのは、私。', time: '0:31' };
const M2 = { text: '6年間、ずっと持ってた。', time: '0:31' };
const T2 = { me: true, text: 'どうして黙ってたの', time: '0:33' };
const M3 = { text: 'ごめんね。\n一日だけ、2人とも、\n私の子でいさせて。', time: '16:48' };

const SHOTS = [
  // ── 冒頭：1フレーム目から、ママ友の出品（全部 SOLD）
  { at: 'cold', off: -0.3, finish: { vignette: 0.55 }, draw(g, lt) { phone(g, lt, 2, makiList({ soldHi: 1 }), { z0: 1.0, z1: 1.0 }); } },
  { at: 'k1', finish: { vignette: 0.55 }, draw(g, lt, D0) { phone(g, lt, D0, makiList({ soldHi: 1, scroll: lerp(0, 380, ease(inv(0.3, D0, lt))) }), { z0: 1.0, z1: 1.1 }); } },
  { at: 'k2', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'maki', [], { back: g2 => gate(g2, { dim: 0.25 }), mouth: 'smile', eyes: 'narrow', look: 0.3, lightFrom: 'left', z0: 1.0, z1: 1.08 }); label(g, lt, 'ママ友・西田マキ', 0.3); mood(g, { dark: 0.25 * ease(clamp(lt / D0)) }); } },
  { at: 'k3', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'maki', ['k3'], { back: darkBack, bgA: '#1a1620', bgB: '#06060a', mouth: 'line', eyes: 'narrow', brow: 0.3, look: -0.3, lightFrom: 'right', z0: 1.12, z1: 1.22 }); mood(g, { dark: 0.15 }); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. 2ページ目
  { at: 'a1', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, [], { back: nightBack, bgA: '#121626', bgB: '#05060a', eyes: 'normal', brow: -0.4, look: 0.2, phoneLight: true }); nameCard(g, lt, '長谷川ユイ（38）', '6年前、娘を取り違えられた'); } },
  { at: 'a2', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'maki', [], { back: g2 => gate(g2, { dim: 0.25 }), mouth: 'smile', eyes: 'narrow', look: 0.3, lightFrom: 'left' }); nameCard(g, lt, '西田マキ（33）', 'ママ友・maki_n'); } },
  { at: 'a3', finish: { vignette: 0.6 }, draw(g, lt) { lockF(g, { t: lt, date: '12月7日 月曜日', clock: '23:58', dim: 0.4, notifs: [{ t: 0, app: 'urica', title: 'kana_s', body: '母のノート、2ページ目が破られていました。', time: '23:52' }, { t: 0.5, app: 'urica', title: 'kana_s', body: '3ページ目です。', time: '23:58' }] }); } },
  { at: 'a4', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => tradeChat(p, w, h, { t: lt + 9, msgs: [{ ...KA11, t: 0 }, { img: notePhoto, t: 9.2 }], hi: 0 }), { bgA: '#0c0e18', bgB: '#05060a' }); } },
  { at: 'a5', finish: { vignette: 0.6 }, draw(g, lt, D0) { noteBig(g, lt, D0, { k: 0, x: 540, y: 700, z0: 1.15, z1: 1.25, hiRow: 1 }); subBand(g, 0.9); } },
  { at: 'a6', finish: { vignette: 0.7 }, draw(g, lt, D0) { noteBig(g, lt, D0, { k: easeOut(inv(0.1, 0.7, lt)), x: 540, y: 860, z0: 1.4, z1: 1.55, hiRow: 2 }); subBand(g, 0.9); mood(g, { dark: 0.1 }); } },
  { at: 'a7', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { faceS(g, lt, D0, S, 'maki', [], { back: darkBack, bgA: '#1a1620', bgB: '#06060a', mouth: 'line', eyes: 'normal', look: 0, lightFrom: 'right', z0: 1.05, z1: 1.15 }); mood(g, { dark: 0.2 }); } },
  { at: 'a8', finish: { vignette: 0.6 }, draw(g, lt, D0) { const k = inv(0.1, D0 * 0.85, lt); phone(g, lt, D0, (p, w, h) => talk(p, w, h, { t: 9, msgs: [] }), { bgA: '#0c0e18', bgB: '#05060a' }); g.save(); g.globalAlpha = easeOut(inv(0, 0.3, lt)); fillRR(g, 120, 900, 840, 200, 40, '#86e07a'); const s1 = 'ノートの2ページ目、', s2 = 'マキちゃんが持ってるの？'; const n = Math.floor((s1.length + s2.length) * k); text(g, s1.slice(0, n), 170, 965, { size: 40, color: '#17181c', align: 'left' }); text(g, s2.slice(0, Math.max(0, n - s1.length)), 170, 1035, { size: 40, color: '#17181c', align: 'left' }); g.restore(); } },
  { at: 'a9', finish: { vignette: 0.65 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => talk(p, w, h, { t: lt + 9, msgs: [{ ...T1, t: 0 }, { ...M1, t: 9.3 }], hi: 1 }), { bgA: '#0c0e18', bgB: '#05060a', z0: 1.0, z1: 1.06 }); } },
  { at: 'a10', finish: { vignette: 0.65 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => talk(p, w, h, { t: lt + 9, msgs: [{ ...T1, t: 0 }, { ...M1, t: 0 }, { ...M2, t: 9.1 }], hi: 2 }), { bgA: '#0c0e18', bgB: '#05060a', z0: 1.06, z1: 1.1 }); } },
  { at: 'a11', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, [], { back: nightBack, bgA: '#121626', bgB: '#05060a', eyes: 'wide', brow: -0.6, look: 0, phoneLight: true, z0: 1.1, z1: 1.25 }); mood(g, { dark: 0.15 + 0.25 * inv(D0 - 0.5, D0 + 0.4, lt) }); } },

  // ── 2. SOLD
  { at: 'morning', finish: { vignette: 0.5 }, draw(g, lt) { gate(g, { dim: 0.1 }); } },
  { at: 'b1', finish: { vignette: 0.55 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 900, z: slow(lt, D0, 1.0, 1.08) }); gate(g, { dim: 0.1 }); g.restore(); mood(g, { desat: 0.25 }); } },
  { at: 'b2', finish: { vignette: 0.55 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, [], { back: backroom, bgA: '#c9cfc8', bgB: '#8e958e', eyes: 'normal', brow: -0.3, look: 0.3, phoneLight: true, z0: 1.0, z1: 1.06 }); } },
  { at: 'b3', finish: { vignette: 0.55 }, draw(g, lt, D0) { phone(g, lt, D0, makiList({ t: lt * 2.2 }), { z0: 1.0, z1: 1.06 }); } },
  { at: 'b4', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, makiList({ soldHi: inv(0.05, D0, lt) }), { z0: 1.06, z1: 1.14 }); } },
  { at: 'b5', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, makiList({ soldHi: 1, scroll: lerp(0, 380, ease(inv(0, D0, lt))) }), { x: 540, y: 1000, z0: 1.3, z1: 1.4 }); label(g, lt, '出品：ゆうべ 23:40', 0.3); subBand(g, 0.8); } },
  { at: 'b6', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, [], { back: backroom, bgA: '#c9cfc8', bgB: '#8e958e', eyes: 'wide', brow: -0.6, look: -0.2, z0: 1.1, z1: 1.25 }); mood(g, { dark: 0.15 + 0.35 * inv(D0 - 0.3, D0 + 0.5, lt) }); } },

  // ── 後編の頭：全部 SOLD
  { at: 'c0', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, makiList({ soldHi: 1, scroll: lerp(0, 300, ease(inv(0.2, D0, lt))) }), { z0: 1.0, z1: 1.08 }); label(g, lt, 'ママ友の出品　全部 SOLD'); } },

  // ── 3. お迎え
  { at: 'c1', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => callUI(p, w, h, { t: lt, name: 'みなと幼稚園', mode: 'in', av: 'み', col: '#6a8a6a' }), { bgA: '#1a2234', bgB: '#0b0f1a' }); } },
  { at: 'c2', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => callView(p, w, h, { t: lt, name: 'みなと幼稚園', sub: '通話中', av: 'み', col: '#7ce0a0' }), { bgA: '#1a2234', bgB: '#0b0f1a', z0: 1.04, z1: 1.1 }); } },
  { at: 'c3', finish: { vignette: 0.6 }, draw(g, lt, D0) { gate(g, { dim: 0.05 }); g.save(); g.globalAlpha = easeOut(inv(0, 0.5, lt)); text(g, '14:05', 980, 200, { size: 40, color: '#2a2d36', align: 'right', weight: 800 }); g.restore(); label(g, lt, 'お迎え　西田さん', 0.3); } },
  { at: 'c4', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, ['c4'], { back: backroom, bgA: '#c9cfc8', bgB: '#8e958e', eyes: 'wide', brow: -0.7, look: 0.2, z0: 1.08, z1: 1.18 }); mood(g, { dark: 0.15 }); } },
  { at: 'c5', finish: { vignette: 0.6 }, draw(g, lt, D0) { pickupCard(g, lt, D0, { z0: 1.0, z1: 1.06 }); subBand(g, 0.7); } },
  { at: 'c6', finish: { vignette: 0.6 }, draw(g, lt, D0) { pickupCard(g, lt, D0, { x: 560, y: 900, z0: 1.3, z1: 1.38 }); subBand(g, 0.8); } },
  { at: 'c7', finish: { vignette: 0.7 }, draw(g, lt, D0) { pickupCard(g, lt, D0, { hi: inv(0.1, 0.8, lt), x: 560, y: 960, z0: 1.38, z1: 1.48 }); subBand(g, 0.9); } },

  // ── 4. 空っぽ
  { at: 'run', finish: { vignette: 0.6 }, draw(g, lt) { emptyRoom(g, { t: lt }); mood(g, { dark: 0.5 }); } },
  { at: 'd1', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, [], { back: g2 => gate(g2, { dim: 0.2 }), eyes: 'wide', brow: -0.6, look: 0.5, z0: 1.0, z1: 1.1 }); g.save(); g.globalAlpha = 0.25; for (let i = 0; i < 8; i++) { const R = rng(i + 3); line(g, 0, 300 + R() * 1200, 1080, 300 + R() * 1200, 3, '#fff'); } g.restore(); } },
  { at: 'd2', finish: { vignette: 0.6 }, draw(g, lt, D0) { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#3a3836'], [1, '#1a1816']]); g.save(); cam(g, { x: 540, y: 900, z: slow(lt, D0, 1.0, 1.08) }); const k = ease(inv(0.2, D0, lt)); fillRR(g, 240, 260, 600, 1360, 8, '#1a1612'); glow(g, 540, 900, 500 * k + 1, 'rgba(255,250,230,1)', 0.4 * k); g.save(); g.translate(240, 260); g.scale(1 - k * 0.75, 1); fillRR(g, 0, 0, 600, 1360, 4, '#6a6e78'); fillRR(g, 500, 680, 40, 120, 10, '#c8ccd4'); g.restore(); fillRR(g, 400, 160, 280, 70, 8, '#d8d2c6'); text(g, '205　西田', 540, 196, { size: 38, color: '#3a3836', weight: 800 }); g.restore(); } },
  { at: 'd3', finish: { vignette: 0.6 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 960, z: slow(lt, D0, 1.12, 1.0) }); emptyRoom(g, { t: lt }); g.restore(); subBand(g, 0.6); } },
  { at: 'd4', finish: { vignette: 0.6 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 900, z: slow(lt, D0, 1.0, 1.08) }); emptyCloset(g, { t: lt }); g.restore(); label(g, lt, 'ゆうべ 14点あったクローゼット', 0.4); subBand(g, 0.8); } },
  { at: 'd5', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, ['d5'], { back: g2 => emptyRoom(g2, { t: lt }), bgA: '#d8d2c6', bgB: '#b8b0a2', eyes: 'narrow', brow: -0.8, look: -0.2, z0: 1.08, z1: 1.18 }); mood(g, { dark: 0.2 }); } },
  { at: 'd6', finish: { vignette: 0.7 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => { vgrad(p, 0, 0, w, h, [[0, '#1a1e2a'], [1, '#0b0d14']]); circ(p, w / 2, 300, 112, '#b8a0b0'); text(p, 'マ', w / 2, 306, { size: 100, color: '#fff', weight: 900 }); text(p, 'マキ', w / 2, 500, { size: 64, color: '#fff' }); text(p, Math.floor(lt * 1.4) % 2 ? '呼び出し中…' : '応答なし', w / 2, 575, { size: 34, color: '#ff8a7a', weight: 700 }); circ(p, w / 2, h - 170, 66, '#ff3b4a'); }, { bgA: '#1a2234', bgB: '#0b0f1a' }); mood(g, { dark: 0.3 * inv(D0 - 0.4, D0 + 0.4, lt) }); } },

  // ── 5. 引き
  { at: 'line', finish: { vignette: 0.65 }, draw(g, lt) { lockF(g, { t: lt, date: '12月8日 火曜日', clock: '16:48', dim: 0.4, notifs: [{ t: 0.15, app: 'talk', title: 'マキ', body: '写真を送信しました', time: '16:48' }] }); } },
  { at: 'e1', finish: { vignette: 0.55 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => photoView(p, w, h, { t: lt }), { bgA: '#2a1e22', bgB: '#0a0608', z0: 1.0, z1: 1.05 }); } },
  { at: 'e2', finish: { vignette: 0.55 }, draw(g, lt, D0) { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#2a1e22'], [1, '#0a0608']]); g.save(); cam(g, { x: 540, y: 900, z: slow(lt, D0, 1.0, 1.08) }); g.save(); g.translate(40, 90); rr(g, 0, 0, 1000, 1040, 20); g.clip(); seaPhoto(g, 1000, 1040, { t: lt }); g.restore(); g.restore(); subBand(g, 0.8); } },
  { at: 'e3', finish: { vignette: 0.65 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => talk(p, w, h, { t: lt + 9, msgs: [{ ...T2, t: 0 }, { ...M3, t: 9.2 }], hi: 1, scroll: 0 }), { bgA: '#2a1e22', bgB: '#0a0608', z0: 1.0, z1: 1.08 }); } },
  { at: 'e4', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { yuiS(g, lt, D0, S, [], { back: g2 => { vgrad(g2, -300, -300, W + 600, H + 600, [[0, '#5a3a44'], [1, '#1a1014']]); glow(g2, 800, 400, 700, 'rgba(255,170,120,1)', 0.18); }, bgA: '#5a3a44', bgB: '#1a1014', eyes: 'wide', brow: -0.6, look: lerp(0, -0.8, ease(inv(D0 * 0.4, D0, lt))), phoneLight: true, z0: 1.05, z1: 1.15 }); mood(g, { dark: inv(D0 + 0.2, D0 + 0.9, lt) }); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'hit', vol: 0.6 },
  { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'k1', off: 0.4, type: 'stamp', vol: 0.4 },
  { at: 'k2', type: 'stab', vol: 0.55 },
  { at: 'k3', type: 'subdrop', vol: 0.5 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a3', type: 'notif', vol: 0.7 },
  { at: 'a4', off: 0.2, type: 'ping', vol: 0.5 },
  { at: 'a5', type: 'rustle', vol: 0.3 },
  { at: 'a5', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'a6', type: 'stab', vol: 0.6 },
  { at: 'a7', type: 'subdrop', vol: 0.5 },
  { at: 'a8', type: 'tap3', vol: 0.35 },
  { at: 'a9', type: 'notif', vol: 0.7 },
  { at: 'a9', off: 0.5, type: 'hit', vol: 0.55 },
  { at: 'a10', type: 'notif', vol: 0.5 },
  { at: 'a11', type: 'riser', vol: 0.45 },
  { at: 'a11:end', off: 0.1, type: 'subdrop', vol: 0.6 },
  { at: 'morning', type: 'chime', vol: 0.4 },
  { at: 'b2', type: 'tap3', vol: 0.3 },
  { at: 'b4', type: 'stamp', vol: 0.6 },
  { at: 'b4', off: 0.4, type: 'stamp', vol: 0.5 },
  { at: 'b4', off: 0.8, type: 'stamp', vol: 0.5 },
  { at: 'b5', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'b6', type: 'riser', vol: 0.5 },
  { at: 'b6:end', off: 0.2, type: 'impact', vol: 0.7 },
  { at: 'c0', type: 'hit', vol: 0.5 },
  { at: 'c1', type: 'vibrate', vol: 0.6 },
  { at: 'c1', off: 0.3, type: 'ringtone', vol: 0.45 },
  { at: 'c2', type: 'pickup', vol: 0.5 },
  { at: 'c2:end', off: -0.6, type: 'stab', vol: 0.65 },
  { at: 'c4', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'c5', type: 'rustle', vol: 0.3 },
  { at: 'c7', type: 'hit', vol: 0.6 },
  { at: 'run', type: 'steps', vol: 0.5 },
  { at: 'd2', type: 'creak', vol: 0.6 },
  { at: 'd3', type: 'subdrop', vol: 0.6 },
  { at: 'd4', type: 'creak', vol: 0.3 },
  { at: 'd5', type: 'dial', vol: 0.4 },
  { at: 'd6', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'line', type: 'notif', vol: 0.8 },
  { at: 'e2', type: 'riser', vol: 0.4 },
  { at: 'e3', off: 0.1, type: 'notif', vol: 0.6 },
  { at: 'e4', type: 'riser', vol: 0.5 },
  { at: 'e4:end', off: 0.3, type: 'subdrop', vol: 0.7 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'uneasy' },
  { at: 'a5', mood: 'suspense' },
  { at: 'a9', mood: 'thriller' },
  { at: 'a11:end', mood: 'silence' },
  { at: 'b1', mood: 'uneasy' },
  { at: 'b4', mood: 'suspense' },
  { at: 'b6:end', mood: 'silence' },
  { at: 'c0', mood: 'uneasy' },
  { at: 'c2', mood: 'tension' },
  { at: 'c7:end', mood: 'silence' },
  { at: 'run', mood: 'thriller' },
  { at: 'd6:end', mood: 'silence' },
  { at: 'e1', mood: 'calm' },
  { at: 'e3', mood: 'suspense' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([['a8', 'その夜　0:12', 2.2], ['b1', '次の朝', 2.2], ['b2', '14:00　パートの休憩', 2.4], ['d1', '14:20', 2.0]]) });
