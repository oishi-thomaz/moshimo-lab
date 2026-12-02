// 位置情報 第3話「転出」— 映像・効果音・BGM
// 手がかり（最終話までに回収）：ママが出ていった／共有中のメンバー（M）／ソウタくんに、よろしく／タグの箱のメモ
import { W, H, clamp, lerp, inv, ease, easeOut, noise1, rr, fillRR, circ, ell, line, poly, vgrad, glow, rgba, cam, text, tag } from '../../engine/core.js';
import { mood, figure, close } from '../../engine/noir.js';
import { living, nightSky } from '../../engine/noirsets.js';
import { callScreen } from '../../engine/sns.js';
import { I, HOME, T14, ROUTE, along, appIcon, mapApp, historyList, kid, home, intercomI, hallKid } from '../../engine/ichisets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, map, ayaS, sotaS, talking, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep03.script.js';

// 戸田ミノル（42）：黒いコート、分け目のある髪
const MINORU = { hair: 'parted', hairC: '#1a1816', top: '#24262c', top2: '#1c1e24', bottom: '#1a1c22', shoes: '#111', tall: 1.05 };
// 1台目（青）と2台目（赤）
const D1 = { x: HOME.x, y: HOME.y - 6, name: 'ソウタ', col: I.me, ph: 0.5 };
const D2 = { x: HOME.x, y: HOME.y, name: 'ソウタ', col: I.dot };
const AT_HOME = { title: 'ソウタ（2台目）', sub: '自宅の前', time: '2:08', col: I.dot, note: '止まっています' };
const livingBack = g => { living(g, { dim: 0.2 }); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(10,8,8,.35)'], [1, 'rgba(10,8,8,.6)']]); };
const dayBack = g => { living(g, {}); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(255,240,220,.06)'], [1, 'rgba(10,8,8,.35)']]); };
const nightBack = g => { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#0e1220'], [1, '#05060a']]); glow(g, 900, 300, 700, 'rgba(160,190,255,1)', 0.12); };
const NIGHT = { back: nightBack, bgA: '#0e1220', bgB: '#05060a' };
// インターホンの光（アヤの顔の横から）
const monBack = g => { nightBack(g); glow(g, 120, 760, 620, 'rgba(150,200,190,1)', 0.22); };
const MON = { back: monBack, bgA: '#0e1220', bgB: '#05060a', lightFrom: 'left' };

// インターホンの中：夜の玄関の男（z＝寄り、tagUp＝タグを持ち上げる 0..1、face＝顔の寄り 0..1）
const manVid = ({ z = 1, tagUp = 0, face = 0, talk = 0, smile = 0, t = 0 } = {}) => (g, w, h) => {
  if (face > 0) {
    // 顔の寄り：カメラのすぐ前に立っている
    g.save(); close(g, MINORU, { x: w / 2 + 10, y: h * 0.5, s: 1.5, eyes: 'narrow', brow: 0.15, mouth: smile > 0.5 ? 'smile' : 'line', talk, look: 0, lightFrom: 'right' }); g.restore();
    vgrad(g, 0, 0, w, h, [[0, 'rgba(0,0,0,.05)'], [0.55, 'rgba(0,0,0,.18)'], [1, 'rgba(0,0,0,.5)']]);
    return;
  }
  g.save(); g.translate(w / 2, h * 0.3); g.scale(z, z); g.translate(-w / 2, -h * 0.3);
  const up = ease(clamp(tagUp));
  const f = figure(g, MINORU, { x: w / 2, y: h + 330, s: 1.0, eyes: 'narrow', brow: 0.15, mouth: smile > 0.5 ? 'smile' : 'line', talk, lightFrom: 'right', arms: [6, 0, lerp(6, 150, up), lerp(0, 25, up)] });
  if (up > 0.05) {
    // 手の白いタグ（緑のランプ）
    const [hx, hy] = f.hr, b = 0.5 + 0.5 * Math.sin(t * 6);
    fillRR(g, hx - 30, hy - 72, 60, 60, 16, '#f3f2ee'); g.lineWidth = 3; g.strokeStyle = '#c9c7c0'; rr(g, hx - 30, hy - 72, 60, 60, 16); g.stroke();
    appIcon(g, hx, hy - 46, 13, '#c9c7c0'); circ(g, hx + 17, hy - 25, 5, '#4dff9a'); glow(g, hx + 17, hy - 25, 34, 'rgba(80,255,150,1)', 0.6 * b);
  }
  g.restore();
  // 顔に玄関の上の明かりが当たらない（下半分の暗さ）
  vgrad(g, 0, 0, w, h, [[0, 'rgba(0,0,0,0)'], [0.6, 'rgba(0,0,0,.15)'], [1, 'rgba(0,0,0,.55)']]);
};
const ic = (g, lt, o = {}) => intercomI(g, { t: lt, ring: o.ring || 0, clock: o.clock || '02:08', video: manVid({ t: lt, ...o }), light: 0.6 });

// ハルトの顔のアップ（黄色い帽子）
const haruS = (g, lt, D0, S, ids = [], o = {}) => {
  const tk = ids.length ? talking(lt, S, ids) : 0;
  bg(g, o.bgA || '#15171c', o.bgB || '#07080a');
  if (o.back) o.back(g);
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.06) });
  kid(g, P.haruto, { y: 720, s: 3.3, cap: o.cap ?? true, eyes: 'normal', mouth: 'line', talk: tk * 0.6, lightFrom: 'left', ...o });
  g.restore();
};
// ソウタの布団で眠る2人（朝の青い光）
function sleepKids(g, lt, D0) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#2a3242'], [1, '#141822']]);
  g.save(); cam(g, { x: 540, y: 900, z: slow(lt, D0, 1.0, 1.06) });
  // カーテンのすき間の朝の光
  g.save(); g.globalCompositeOperation = 'lighter'; poly(g, [[760, -100], [860, -100], [640, 1700], [420, 1700]], 'rgba(200,220,255,.08)'); g.restore();
  // 畳と布団
  vgrad(g, -300, 300, W + 600, 1500, [[0, '#6a6a4e'], [1, '#4a4a36']]);
  fillRR(g, 90, 420, 900, 1060, 40, '#e9e6df');
  // 枕
  fillRR(g, 150, 470, 330, 170, 60, '#cfd8e4'); fillRR(g, 600, 470, 330, 170, 60, '#cfd8e4');
  const lie = (Pp, x, y, rot) => { g.save(); g.translate(x, y); g.rotate(rot); kid(g, Pp, { x: 0, y: 0, s: 1.25, cap: false, eyes: 'closed', mouth: 'line', lightFrom: 'left' }); g.restore(); };
  lie(P.sota, 315, 560, -0.12); lie(P.haruto, 765, 560, 0.1);
  // 掛け布団
  fillRR(g, 100, 720, 880, 760, 50, '#6f8fb8'); for (let i = 0; i < 5; i++) line(g, 130, 820 + i * 140, 950, 820 + i * 140, 4, 'rgba(255,255,255,.25)');
  // 枕もとの黄色い帽子
  g.save(); g.translate(930, 640); g.rotate(0.3); g.beginPath(); g.ellipse(0, 0, 62, 46, 0, Math.PI, 0); g.closePath(); g.fillStyle = I.cap; g.fill(); ell(g, 0, 2, 76, 12, '#d9ab10'); g.restore();
  g.restore();
}
// 戻ってきた封筒（宛所に尋ねあたりません）
function envelopeBack(g, lt, { z = 1, stamp = 1 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#3a3430'], [1, '#1a1614']]);
  g.save(); cam(g, { x: 540, y: 860, z });
  g.save(); g.translate(540, 720); g.rotate(-0.04);
  ell(g, 10, 380, 420, 40, 'rgba(0,0,0,.35)');
  fillRR(g, -380, -330, 760, 690, 8, '#f3efe4'); g.lineWidth = 3; g.strokeStyle = '#d8d1c0'; rr(g, -380, -330, 760, 690, 8); g.stroke();
  // 郵便番号の枠
  for (let i = 0; i < 7; i++) { g.lineWidth = 3; g.strokeStyle = '#c8302e'; g.strokeRect(-120 + i * 58 - (i > 2 ? -10 : 0), -300, 46, 60); }
  text(g, '大阪府しおかぜ市', -300, -170, { size: 38, color: '#1a1a1e', align: 'left', weight: 700, font: '"Noto Serif CJK JP", serif' });
  text(g, 'しおかぜ町7丁目82番', -300, -110, { size: 38, color: '#1a1a1e', align: 'left', weight: 700, font: '"Noto Serif CJK JP", serif' });
  text(g, '戸田ハルト 様 保護者様', 0, 10, { size: 50, color: '#1a1a1e', weight: 900, font: '"Noto Serif CJK JP", serif' });
  text(g, 'みどり市立 みどり小学校', 180, 280, { size: 28, color: '#4a4a52', weight: 700, font: '"Noto Serif CJK JP", serif' });
  // 赤い判（あて所に尋ねあたりません）
  const s = easeOut(clamp(stamp));
  if (s > 0) {
    g.save(); g.translate(-60, 150); g.rotate(-0.12); g.scale(lerp(1.4, 1, s), lerp(1.4, 1, s)); g.globalAlpha = s * 0.9;
    g.lineWidth = 8; g.strokeStyle = '#d0242a'; rr(g, -250, -62, 500, 124, 10); g.stroke();
    text(g, 'あて所に 尋ねあたりません', 0, 2, { size: 44, color: '#d0242a', weight: 900 });
    g.restore();
  }
  g.restore(); g.restore();
}
// 住所の検索（見つかりません）
function searchScreen(p, w, h, { t = 0, k = 1 } = {}) {
  vgrad(p, 0, 0, w, h, [[0, '#e6e4de'], [1, '#d6d4ce']]);
  // ぼかした地図
  p.save(); p.globalAlpha = 0.35; for (let i = 0; i < 8; i++) { line(p, 0, 260 + i * 120, w, 220 + i * 130, 26, '#fff'); line(p, 80 + i * 110, 160, 40 + i * 120, h, 22, '#fff'); } p.restore();
  fillRR(p, 0, 0, w, 150, 0, '#fff'); text(p, '地図', w / 2, 92, { size: 40, color: '#1a1d24', weight: 900 });
  fillRR(p, 40, 180, w - 80, 100, 50, '#fff'); p.lineWidth = 3; p.strokeStyle = '#c9c9c4'; rr(p, 40, 180, w - 80, 100, 50); p.stroke();
  const q = '大阪府しおかぜ市しおかぜ町7丁目82番', n = Math.floor(q.length * clamp(k * 1.4));
  text(p, q.slice(0, n), 90, 230, { size: 30, color: '#14161c', align: 'left', weight: 700 });
  const a = easeOut(inv(0.75, 0.95, k));
  if (a > 0) {
    p.save(); p.globalAlpha = a; fillRR(p, 60, 420, w - 120, 300, 30, '#fff');
    circ(p, w / 2, 520, 46, rgba(I.dot, 0.15)); text(p, '!', w / 2, 522, { size: 60, color: I.dot, weight: 900 });
    text(p, 'この住所は', w / 2, 610, { size: 40, color: '#14161c', weight: 900 });
    text(p, '見つかりませんでした', w / 2, 665, { size: 40, color: I.dot, weight: 900 });
    p.restore();
  }
}
// ログインの記録（hi＝光らせる行）
function loginList(p, w, h, { t = 9, hi = -1, k = 1 } = {}) {
  vgrad(p, 0, 0, w, h, [[0, '#f4f5f7'], [1, '#eceef2']]);
  fillRR(p, 0, 0, w, 150, 0, '#fff'); text(p, '‹', 40, 92, { size: 64, color: I.app, weight: 500 }); text(p, 'ログインの記録', w / 2, 92, { size: 40, color: '#1a1d24', weight: 900 });
  const rows = [
    { name: 'このスマホ', sub: '12月5日 7:40', place: '自宅', col: I.app },
    { name: '新しいスマホ', sub: '12月5日 1:52', place: 'みどり町3丁目 付近', col: I.dot },
    { name: 'このスマホ', sub: '12月4日 23:10', place: '自宅', col: I.app },
    { name: 'このスマホ', sub: '12月4日 8:02', place: '自宅', col: I.app },
  ];
  rows.forEach((r, i) => {
    const a = clamp(k * 4 - i); if (a <= 0) return;
    const y = 200 + i * 200; p.save(); p.globalAlpha = a;
    if (i === hi) { p.save(); p.globalAlpha = a * (0.45 + 0.25 * Math.sin(t * 5)); fillRR(p, 24, y - 12, w - 48, 194, 30, I.dot); p.restore(); }
    fillRR(p, 40, y, w - 80, 170, 26, '#fff');
    fillRR(p, 76, y + 40, 60, 92, 12, '#2a2d36'); fillRR(p, 82, y + 48, 48, 72, 8, i === 1 ? '#ffb8b0' : '#a8d8cc');
    text(p, r.name, 170, y + 56, { size: 40, color: i === 1 ? I.dot : '#14161c', align: 'left', weight: 900 });
    text(p, r.sub, 170, y + 112, { size: 30, color: '#5a606c', align: 'left', weight: 700 });
    text(p, r.place, w - 70, y + 112, { size: 28, color: i === 1 ? I.dot : '#8a909c', align: 'right', weight: 800 });
    p.restore();
  });
  fillRR(p, 40, 1010, w - 80, 100, 28, '#fff'); text(p, 'ログイン中の端末　2台', w / 2, 1060, { size: 32, color: I.dot, weight: 900 });
}
// パスワードの変更（typed＝入った文字数、banner＝通知が降りる 0..1）
function pwScreen(p, w, h, { t = 0, typed = 0, banner = 0 } = {}) {
  vgrad(p, 0, 0, w, h, [[0, '#f4f5f7'], [1, '#eceef2']]);
  fillRR(p, 0, 0, w, 150, 0, '#fff'); text(p, '‹', 40, 92, { size: 64, color: I.app, weight: 500 }); text(p, 'パスワードの変更', w / 2, 92, { size: 40, color: '#1a1d24', weight: 900 });
  text(p, '今のパスワード', 60, 420, { size: 30, color: '#6a707c', align: 'left', weight: 800 });
  fillRR(p, 40, 450, w - 80, 110, 24, '#fff'); for (let i = 0; i < 8; i++) circ(p, 100 + i * 50, 505, 12, '#14161c');
  text(p, '新しいパスワード', 60, 640, { size: 30, color: '#6a707c', align: 'left', weight: 800 });
  fillRR(p, 40, 670, w - 80, 110, 24, '#fff'); const n = Math.floor(clamp(typed) * 10); for (let i = 0; i < n; i++) circ(p, 100 + i * 50, 725, 12, '#14161c');
  if (n < 10 && Math.sin(t * 8) > 0) line(p, 100 + n * 50 - 10, 695, 100 + n * 50 - 10, 755, 4, I.app);
  fillRR(p, 40, 860, w - 80, 110, 55, I.app); text(p, '変更する', w / 2, 915, { size: 36, color: '#fff', weight: 900 });
  const a = easeOut(clamp(banner));
  if (a > 0) {
    p.save(); p.globalAlpha = a; p.translate(0, (1 - a) * -80);
    fillRR(p, 24, 170, w - 48, 200, 34, 'rgba(250,250,252,.98)'); p.lineWidth = 4; p.strokeStyle = rgba(I.dot, 0.8); rr(p, 24, 170, w - 48, 200, 34); p.stroke();
    appIcon(p, 84, 228, 26);
    text(p, 'あしあと', 124, 228, { size: 26, color: '#6a707c', align: 'left', weight: 700 });
    text(p, '今', w - 56, 228, { size: 26, color: '#8a909c', align: 'right', weight: 700 });
    text(p, '共有中のメンバーが', 60, 284, { size: 36, color: '#14161c', align: 'left', weight: 900 });
    text(p, 'ソウタ（1台目）を見ています', 60, 334, { size: 36, color: I.dot, align: 'left', weight: 900 });
    p.restore();
  }
}
// 戸田の家（雨戸・草）夜
const todaHouse = (g, lt, D0, { z0 = 1, z1 = 1.08, y = 1000 } = {}) => {
  nightSky(g);
  g.save(); cam(g, { x: 540, y, z: slow(lt, D0, z0, z1) });
  home(g, { base: 1230, name: '戸田', shut: 1, weeds: 1, lit1: 0, lit2: 0 });
  g.restore();
};
// 雨戸の中のハルト（すき間の光の筋）
function haruInside(g, lt, D0, o = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#15171c'], [1, '#07080a']]);
  g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, o.z0 ?? 1.0, o.z1 ?? 1.06) });
  kid(g, P.haruto, { y: 720, s: 3.3, cap: true, eyes: o.eyes || 'normal', mouth: 'line', look: o.look ?? 0.3, lightFrom: 'left', brow: 0.3 });
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const [y, a] of [[430, 0.16], [600, 0.12], [770, 0.1]]) { const gr = g.createLinearGradient(0, y, W, y); gr.addColorStop(0, 'rgba(255,235,200,0)'); gr.addColorStop(0.3, `rgba(255,235,200,${a})`); gr.addColorStop(1, 'rgba(255,235,200,0)'); g.fillStyle = gr; g.fillRect(0, y, W, 22); }
  g.restore();
  vgrad(g, 0, 0, W, H, [[0, 'rgba(0,0,0,.25)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.6)']]);
}
// 電話の画面
const call = (g, lt, D0, o) => phone(g, lt, D0, (p, w, h) => callScreen(p, w, h, { t: lt, ...o }), { y: 900 });
const card = (g, a, t1, t2, y = 190) => { if (a <= 0) return; g.save(); g.globalAlpha = a; fillRR(g, 210, y, 660, 130, 20, 'rgba(10,12,18,.88)'); text(g, t1, 540, y + 50, { size: 48, color: '#fff' }); text(g, t2, 540, y + 102, { size: 30, color: '#c9c2b0' }); g.restore(); };

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 3, title: '転出',
    back: g2 => { g2.save(); g2.translate(0, 120); intercomI(g2, { t: 3, ring: 0, clock: '02:08', video: manVid({ z: 1.25, tagUp: 1, t: 3 }), light: 0.6 }); g2.restore(); },
    face: g2 => { fillRR(g2, 170, 1290, 740, 84, 42, 'rgba(0,0,0,.62)'); circ(g2, 220, 1332, 16, I.dot); text(g2, '2:08　玄関　タグを持った男', 250, 1334, { size: 38, color: '#fff', align: 'left', weight: 800 }); },
  });
}

const SHOTS = [
  // ── 冒頭：1フレーム目から夜の地図。赤い点が、うちの玄関の前で止まる
  { at: 'cold', off: -0.3, finish: { vignette: 0.55 }, draw(g, lt, D0) { const [x, y] = along(ROUTE, 0.9); map(g, lt, D0, { night: 1, view: { x: HOME.x, y: HOME.y - 80, z: 1.9 }, dots: [{ ...D2, x, y }], trail: ROUTE, trailK: 0.9, sheet: { ...AT_HOME, sub: '自宅に近づいています', note: '' } }, { y: 900, z0: 1.1, z1: 1.1 }); } },
  { at: 'k1', finish: { vignette: 0.55 }, draw(g, lt, D0) { const k = lerp(0.9, 1, ease(inv(0, D0 * 0.5, lt))), [x, y] = along(ROUTE, k), stop = k >= 0.999; map(g, lt, D0, { night: 1, view: { x: HOME.x, y: HOME.y - 60, z: lerp(1.9, 2.4, ease(clamp(lt / D0))) }, dots: [{ ...D2, x, y }], trail: ROUTE, trailK: k, sheet: stop ? AT_HOME : { ...AT_HOME, sub: '自宅に近づいています', note: '' } }, { y: 900, z0: 1.1, z1: 1.15 }); } },
  { at: 'bell', finish: { vignette: 0.65 }, draw(g, lt) { const sx = noise1(lt * 40, 3) * 6; g.save(); g.translate(sx, 0); ic(g, lt, { ring: 1 }); g.restore(); glow(g, 540, 600, 800, 'rgba(255,255,255,1)', 0.08 * Math.abs(Math.sin(lt * 7))); } },
  { at: 'k2', finish: { vignette: 0.65 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 560, z: slow(lt, D0, 1.3, 1.45) }); ic(g, lt, { z: 1.1 }); g.restore(); subBand(g); } },
  { at: 'k3', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { g.save(); cam(g, { x: 540, y: 560, z: slow(lt, D0, 1.45, 1.6) }); ic(g, lt, { face: 1, talk: talking(lt, S, ['k3']) * 0.6 }); g.restore(); subBand(g); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. 玄関の外の男
  { at: 'a1', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { ayaS(g, lt, D0, S, [], { ...MON, eyes: 'wide', brow: -0.4 }); card(g, inv(0.2, 0.5, lt), '宮下アヤ（37）', '息子の見守りGPSに 2台目'); } },
  { at: 'a2', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => historyList(p, w, h, { t: lt, rows: 5, count: 1 }), { x: 600, y: 520, z0: 1.2, z1: 1.3 }); subBand(g); } },
  { at: 'a3', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { haruS(g, lt, D0, S, [], { eyes: 'normal', look: 0.3, brow: 0.3 }); card(g, inv(0.2, 0.5, lt), '戸田ハルト（9）', '1年前に 大阪へ引っ越したはず'); } },
  { at: 'a4', finish: { vignette: 0.6 }, draw(g, lt, D0) { const k = lerp(0.1, 0.6, ease(clamp(lt / D0))), [x, y] = along(ROUTE, k); map(g, lt, D0, { night: 1, view: { x: lerp(360, 470, k), y: lerp(560, 760, k), z: 1.6 }, dots: [{ ...D2, x, y }], trail: ROUTE, trailK: k, hiT14: 1, sheet: { title: 'ソウタ（2台目）', sub: '移動中', time: '1:58', col: I.dot } }); } },
  { at: 'a5', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { g.save(); cam(g, { x: 540, y: 560, z: slow(lt, D0, 1.3, 1.4) }); ic(g, lt, { z: 1.15, talk: talking(lt, S, ['a5']) * 0.5 }); g.restore(); subBand(g); } },
  { at: 'a6', finish: { vignette: 0.65 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 560, z: slow(lt, D0, 1.3, 1.5) }); ic(g, lt, { z: 1.15, tagUp: inv(0.2, 1.2, lt) }); g.restore(); tag(g, '2台目のタグ', 540, 130, { size: 38, bg: I.dot, color: '#fff', alpha: inv(1.0, 1.4, lt) }); subBand(g); } },
  { at: 'a7', finish: { vignette: 0.75 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, 1.0, 1.1) }); hallKid(g, P.haruto, { t: lt, k: 1, o: { cap: true, eyes: 'wide', mouth: 'line', look: 0.4 } }); g.restore(); tag(g, '10分前　裏の窓から', 540, 200, { size: 38, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(0.1, 0.4, lt) }); } },
  { at: 'a8', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { haruS(g, lt, D0, S, ['a8'], { eyes: 'wide', look: -0.6, brow: 0.6, z0: 1.05, z1: 1.15 }); } },
  { at: 'a9', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { ayaS(g, lt, D0, S, ['a9'], { ...MON, eyes: 'normal', brow: -0.5, look: -0.6 }); } },
  { at: 'a10', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { g.save(); cam(g, { x: 540, y: 560, z: slow(lt, D0, 1.45, 1.65) }); ic(g, lt, { face: 1, smile: inv(D0 * 0.6, D0 * 0.7, lt), talk: talking(lt, S, ['a10']) * 0.5 }); g.restore(); subBand(g); } },
  { at: 'a11', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { ayaS(g, lt, D0, S, [], { ...MON, eyes: 'wide', brow: -0.6, look: 0, z0: 1.05, z1: 1.2 }); } },

  // ── 2. 転出
  { at: 'morning', draw(g, lt, D0) { sleepKids(g, lt, D0); } },
  { at: 'b1', draw(g, lt, D0) { sleepKids(g, lt, D0); } },
  { at: 'b2', draw(g, lt, D0) { call(g, lt, D0, { name: 'みどり小学校', mode: 'calling', av: 2 }); } },
  { at: 'b3', finish: { vignette: 0.55 }, draw(g, lt, D0) { envelopeBack(g, lt, { z: slow(lt, D0, 1.0, 1.06), stamp: inv(D0 * 0.55, D0 * 0.55 + 0.25, lt) }); } },
  { at: 'b4', finish: { vignette: 0.55 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => searchScreen(p, w, h, { t: lt, k: inv(0, D0 * 0.8, lt) }), { y: 900 }); } },
  { at: 'b5', finish: { vignette: 0.6 }, draw(g, lt, D0) { todaHouse(g, lt, D0); tag(g, 'みどり町3丁目14番', 540, 200, { size: 40, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(0.1, 0.4, lt) }); tag(g, '転出先の番地は ない', 540, 280, { size: 34, bg: I.dot, color: '#fff', alpha: inv(0.6, 0.9, lt) }); } },
  { at: 'b6', draw(g, lt, D0, S) { haruS(g, lt, D0, S, ['b6'], { back: dayBack, bgA: '#3a3230', bgB: '#1a1614', cap: false, eyes: 'narrow', look: -0.4, brow: 0.5 }); } },
  { at: 'b7', finish: { vignette: 0.7 }, draw(g, lt, D0) { haruInside(g, lt, D0, { eyes: 'normal', look: 0.5, z0: 1.0, z1: 1.12 }); mood(g, { dark: inv(D0 - 0.6, D0 + 0.2, lt) * 0.5 }); } },

  // ── 後編の頭：ゆうべ、うちの玄関に来た男
  { at: 'c0', finish: { vignette: 0.65 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 560, z: slow(lt, D0, 1.25, 1.4) }); ic(g, lt, { z: 1.1, tagUp: 1 }); g.restore(); tag(g, '息子を隠していた父親', 540, 130, { size: 38, bg: I.dot, color: '#fff', alpha: inv(0.2, 0.5, lt) }); subBand(g); } },

  // ── 3. パスワード
  { at: 'c2', draw(g, lt, D0, S) { ayaS(g, lt, D0, S, [], { back: livingBack, eyes: 'normal', brow: -0.4, look: -0.4 }); } },
  { at: 'c3', finish: { vignette: 0.55 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => loginList(p, w, h, { t: lt, k: inv(0, D0 * 0.8, lt) })); } },
  { at: 'c4', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => loginList(p, w, h, { t: lt, hi: 1 }), { x: 560, y: 560, z0: 1.25, z1: 1.38 }); subBand(g); } },
  { at: 'c5', draw(g, lt, D0, S) { ayaS(g, lt, D0, S, ['c5'], { back: livingBack, eyes: 'normal', brow: -0.3, look: 0.6 }); } },
  { at: 'c6', draw(g, lt, D0, S) { sotaS(g, lt, D0, S, ['c6'], { eyes: 'narrow', mouth: 'line', look: -0.4, brow: 0.5 }); } },
  { at: 'c7', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { haruS(g, lt, D0, S, ['c7'], { back: dayBack, bgA: '#3a3230', bgB: '#1a1614', cap: false, eyes: 'wide', look: 0.3, brow: 0.6, z0: 1.05, z1: 1.15 }); } },
  { at: 'c8', finish: { vignette: 0.6 }, draw(g, lt, D0) { map(g, lt, D0, { view: { x: lerp(470, HOME.x, ease(clamp(lt / D0))), y: lerp(700, HOME.y - 60, ease(clamp(lt / D0))), z: lerp(1.05, 1.8, ease(clamp(lt / D0))) }, dots: [D1], hiT14: 1, sheet: { title: 'ソウタ', sub: '自宅', time: '12:31', col: I.me, note: 'このアカウントに 2台のスマホがログイン中' } }); } },
  { at: 'c9', finish: { vignette: 0.65 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => historyList(p, w, h, { t: lt, rows: 6, count: inv(0.1, D0 * 0.6, lt), hi: 0 }), { x: 600, y: 600, z0: 1.15, z1: 1.28 }); subBand(g); } },

  // ── 4. 引き：パスワードを変えようとしたとき
  { at: 'noon', draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 1000, z: slow(lt, D0, 1.0, 1.03) }); living(g, {}); g.restore(); } },
  { at: 'd1', finish: { vignette: 0.55 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => pwScreen(p, w, h, { t: lt, typed: inv(0.2, D0, lt) * 0.7 })); } },
  { at: 'd2', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => pwScreen(p, w, h, { t: lt, typed: 0.7, banner: inv(0, 0.35, lt) }), { y: 700, z0: 1.15, z1: 1.25 }); subBand(g); } },
  { at: 'd3', finish: { vignette: 0.65 }, draw(g, lt, D0) { map(g, lt, D0, { view: { x: HOME.x, y: HOME.y - 80, z: lerp(1.6, 2.3, ease(clamp(lt / D0))) }, dots: [D1], sheet: { title: 'ソウタ（1台目）', sub: '自宅', time: '12:34', col: I.me, note: '共有中のメンバーが 見ています' } }, { y: 900 }); } },
  { at: 'd4', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { ayaS(g, lt, D0, S, [], { back: livingBack, eyes: 'wide', brow: -0.6, look: 0.2, phoneLight: true, z0: 1.05, z1: 1.2 }); mood(g, { dark: inv(D0 - 0.2, D0 + 0.8, lt) }); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'notif', vol: 0.7 },
  { at: 'cold', type: 'hit', vol: 0.5 },
  { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'bell', type: 'chime', vol: 0.9 },
  { at: 'k2', off: 0.3, type: 'stab', vol: 0.55 },
  { at: 'k3:end', off: 0.1, type: 'subdrop', vol: 0.55 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a2', type: 'tap3', vol: 0.3 },
  { at: 'a4', type: 'clock', vol: 0.35 },
  { at: 'a6', type: 'riser', vol: 0.4 },
  { at: 'a6:end', off: 0.05, type: 'hit', vol: 0.65 },
  { at: 'a7', type: 'creak', vol: 0.35 },
  { at: 'a8', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'a10', type: 'stab', vol: 0.45 },
  { at: 'a11', off: 0.3, type: 'subdrop', vol: 0.55 },
  { at: 'b2', type: 'dial', vol: 0.5 },
  { at: 'b3', off: 1.6, type: 'hit', vol: 0.6 },
  { at: 'b4', type: 'tap3', vol: 0.3 },
  { at: 'b4:end', off: 0.05, type: 'stab', vol: 0.55 },
  { at: 'b5', type: 'wind', dur: 4, vol: 0.4 },
  { at: 'b7', type: 'riser', vol: 0.4 },
  { at: 'b7:end', off: 0.1, type: 'stab', vol: 0.6 },
  { at: 'c0', type: 'glitch', vol: 0.3 },
  { at: 'c0', off: 0.5, type: 'hit', vol: 0.5 },
  { at: 'c3', type: 'tap3', vol: 0.3 },
  { at: 'c4', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'c7', type: 'stab', vol: 0.5 },
  { at: 'c8', type: 'subdrop', vol: 0.55 },
  { at: 'd1', type: 'tap3', vol: 0.3 },
  { at: 'd2', type: 'notif', vol: 0.85 },
  { at: 'd3', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'd4', type: 'riser', vol: 0.5 },
  { at: 'd4:end', off: 0.3, type: 'hit', vol: 0.7 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'uneasy' },
  { at: 'a5', mood: 'suspense' },
  { at: 'morning', mood: 'silence' },
  { at: 'b2', mood: 'uneasy' },
  { at: 'b5', mood: 'suspense' },
  { at: 'c0', mood: 'uneasy' },
  { at: 'c4', mood: 'suspense' },
  { at: 'noon', mood: 'silence' },
  { at: 'd1', mood: 'uneasy' },
  { at: 'd2', mood: 'thriller' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([['b1', '12月5日（土）朝', 2.4], ['d1', '12月5日（土）昼', 2.2]]) });
