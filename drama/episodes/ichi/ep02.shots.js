// 位置情報 第2話「午前2時」— 映像・効果音・BGM
// 手がかり（最終話までに回収）：給食袋（去年の 2年1組）／パパに見つかる／1時半〜5時／チャイムを押せずに帰る10分／夫はパスワードを知らない
import { W, H, clamp, lerp, inv, ease, easeOut, noise1, rr, fillRR, circ, ell, line, poly, vgrad, glow, rgba, cam, text, tag } from '../../engine/core.js';
import { mood } from '../../engine/noir.js';
import { living, nightSky } from '../../engine/noirsets.js';
import { callScreen } from '../../engine/sns.js';
import { I, HOME, T14, ROUTE, along, mapApp, deviceList, historyList, lockI, kid, kidFig, home, intercomI, hallKid } from '../../engine/ichisets.js';
import { runEpisode } from '../../engine/player.js';
import { P, bg, slow, heads, subBand, phone, map, ayaS, sotaS, talking, cover as coverBase, endCard } from './common.js';
import { SERIES, EPISODE, CAST, LINES } from './ep02.script.js';

// 2台目の点（赤）
const D2 = { x: HOME.x, y: HOME.y, name: 'ソウタ', col: I.dot };
const AT_HOME = { title: 'ソウタ', sub: '自宅の前', time: '2:11', col: I.dot, note: '止まっています' };
const livingBack = g => { living(g, { dim: 0.2 }); vgrad(g, -300, -300, W + 600, H + 600, [[0, 'rgba(10,8,8,.35)'], [1, 'rgba(10,8,8,.6)']]); };
const nightBack = g => { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#0e1220'], [1, '#05060a']]); glow(g, 900, 300, 700, 'rgba(160,190,255,1)', 0.12); };
const NIGHT = { back: nightBack, bgA: '#0e1220', bgB: '#05060a' };
const SNIGHT = { bgA: '#141826', bgB: '#07080c' };

// インターホンの中：夜の玄関の男の子（up＝顔を上げる、run＝走って逃げる 0..1）
const doorKid = (up = 0, z = 1, run = 0) => (g, w, h) => {
  g.save(); g.translate(w / 2, h * 0.98); g.scale(z, z); g.translate(-w / 2, -h * 0.98);
  const x = lerp(w / 2, w + 260, easeOut(run)), bob = run > 0 ? Math.abs(Math.sin(run * 22)) * -10 : 0;
  kidFig(g, P.haruto, { x, y: h * 0.98 + bob, s: 0.95, cap: true, bag: false, eyes: up > 0.5 ? 'wide' : 'normal', down: 1 - up, look: run > 0 ? 1 : 0 });
  g.restore();
};

// 夜の玄関のドア。レバーのノブに給食袋（z＝寄り、name＝名札の見え方）
function doorBag(g, lt, { z = 1, cx = 560, cy = 980, name = 1, swing = 1 } = {}) {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#14161c'], [1, '#07080b']]);
  g.save(); cam(g, { x: cx, y: cy, z });
  // ドア
  fillRR(g, 170, 120, 740, 1500, 10, '#3a2c22'); fillRR(g, 200, 150, 680, 1440, 6, '#46352a');
  for (let i = 0; i < 6; i++) line(g, 220, 260 + i * 220, 860, 260 + i * 220, 3, 'rgba(0,0,0,.18)');
  // 玄関の明かり（上から）
  g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 540, 60, 900, 'rgba(255,225,170,1)', 0.22); g.restore();
  // レバーのノブ
  fillRR(g, 660, 840, 70, 150, 14, '#b9b3a6'); fillRR(g, 560, 880, 170, 40, 20, '#d8d2c4'); circ(g, 695, 900, 18, '#8a857a');
  // ひも
  const sw = swing * Math.sin(lt * 2.2) * 0.04;
  g.save(); g.translate(600, 900); g.rotate(sw);
  line(g, 0, 0, -50, 120, 6, '#e8e2d2'); line(g, 0, 0, 50, 120, 6, '#e8e2d2');
  // 袋（チェックの布）
  const bx = -150, by = 110, bw = 300, bh = 330;
  g.save(); rr(g, bx, by, bw, bh, 26); g.clip();
  g.fillStyle = '#7fb0d8'; g.fillRect(bx, by, bw, bh);
  g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 8; i++) { g.fillRect(bx + i * 40, by, 16, bh); g.fillRect(bx, by + i * 44, bw, 16); }
  g.fillStyle = 'rgba(30,60,100,.25)'; g.fillRect(bx, by + bh * 0.55, bw, bh * 0.45);
  g.restore();
  fillRR(g, bx - 6, by - 8, bw + 12, 34, 14, '#6a98c0');
  // 名札
  if (name > 0) {
    g.save(); g.globalAlpha = name; fillRR(g, -110, by + 120, 220, 150, 10, '#fbfaf6'); g.lineWidth = 3; g.strokeStyle = '#c9c4b4'; rr(g, -110, by + 120, 220, 150, 10); g.stroke();
    text(g, '2年1組', 0, by + 156, { size: 26, color: '#5a606c', weight: 700 });
    text(g, 'とだ はると', 0, by + 218, { size: 38, color: '#14161c', weight: 900 });
    g.restore();
  }
  g.restore();
  g.restore();
}

// 雨戸のすき間（下の左の窓）。eyes＝中の目、capA＝黄色い帽子のふち
function shutterGap(g, { cx = 540, base = 1230, s = 1, eyes = 1, capA = 1, t = 0 } = {}) {
  g.save(); g.translate(cx, base); g.scale(s, s);
  const x0 = -300, x1 = -80, y = -190, h = 30;
  fillRR(g, x0, y, x1 - x0, h, 3, '#05060a');
  g.save(); rr(g, x0, y, x1 - x0, h, 3); g.clip();
  if (capA > 0) { g.globalAlpha = capA; fillRR(g, -230, y - 6, 120, 14, 6, I.cap); g.globalAlpha = 1; }
  if (eyes > 0) {
    const blink = (t % 3.1) > 2.95 ? 0.2 : 1;
    for (const ex of [-185, -145]) { ell(g, ex, y + 20, 11, 7 * blink, rgba('#f0ece4', eyes)); circ(g, ex + 2, y + 20, 4.5 * blink, rgba('#14100c', eyes)); }
  }
  g.restore();
  g.restore();
}
const summerSky = g => { vgrad(g, -300, -300, W + 600, H + 600, [[0, '#8cc2ea'], [0.6, '#cfe6f2'], [1, '#e8d8b8']]); glow(g, 860, 220, 600, 'rgba(255,250,220,1)', 0.5); };
// 戸田の家（雨戸・草）
const todaHouse = (g, lt, D0, { night = 1, z0 = 1, z1 = 1.08, gap = 0, y = 1000, eyes = 1 } = {}) => {
  if (night) nightSky(g); else summerSky(g);
  g.save(); cam(g, { x: 540, y, z: slow(lt, D0, z0, z1) });
  if (!night) vgrad(g, -600, 1225, W + 1200, 1400, [[0, '#7a7466'], [1, '#5a5448']]);
  home(g, { base: 1230, name: '戸田', shut: 1, weeds: 1, lit1: 0, lit2: 0 });
  if (gap) shutterGap(g, { eyes: eyes * gap, capA: gap, t: lt });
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

export function cover(g, lt = 9) {
  coverBase(g, lt, {
    no: 2, title: '午前2時',
    back: g2 => { g2.save(); g2.translate(-60, 0); mapApp(g2, 1200, 1920, { t: 3, night: 1, view: { x: 560, y: 820, z: 1.25 }, dots: [D2], trail: ROUTE, trailK: 1 }); g2.restore(); },
    face: g2 => { fillRR(g2, 140, 1290, 800, 84, 42, 'rgba(0,0,0,.62)'); circ(g2, 190, 1332, 16, I.dot); text(g2, '2:11　ソウタ　自宅の前', 220, 1334, { size: 38, color: '#fff', align: 'left', weight: 800 }); },
  });
}

const SHOTS = [
  // ── 冒頭：1フレーム目から夜の地図。赤い点が、うちの玄関の前で止まっている
  { at: 'cold', off: -0.3, finish: { vignette: 0.55 }, draw(g, lt, D0) { map(g, lt, D0, { night: 1, view: { x: HOME.x, y: HOME.y - 60, z: 1.9 }, dots: [D2], trail: ROUTE, trailK: 1, sheet: AT_HOME }, { y: 900, z0: 1.1, z1: 1.1 }); } },
  { at: 'k1', finish: { vignette: 0.55 }, draw(g, lt, D0) { map(g, lt, D0, { night: 1, view: { x: HOME.x, y: HOME.y - 60, z: lerp(1.9, 2.4, ease(clamp(lt / D0))) }, dots: [D2], trail: ROUTE, trailK: 1, sheet: AT_HOME }, { y: 900, z0: 1.1, z1: 1.15 }); } },
  { at: 'bell', finish: { vignette: 0.65 }, draw(g, lt) { const sx = noise1(lt * 40, 3) * 6; g.save(); g.translate(sx, 0); intercomI(g, { t: lt, ring: 1, clock: '02:11', video: doorKid(0) }); g.restore(); glow(g, 540, 600, 800, 'rgba(255,255,255,1)', 0.08 * Math.abs(Math.sin(lt * 7))); } },
  { at: 'k2', finish: { vignette: 0.65 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 430, z: slow(lt, D0, 1.45, 1.6) }); intercomI(g, { t: lt, ring: 0, clock: '02:11', video: doorKid(inv(0, 0.6, lt), 1.35) }); g.restore(); subBand(g); } },
  { at: 'k3', finish: { vignette: 0.75 }, draw(g, lt, D0, S) { g.save(); cam(g, { x: 540, y: 820, z: slow(lt, D0, 1.0, 1.1) }); hallKid(g, P.sota, { t: lt, k: 1, o: { eyes: 'wide', mouth: talking(lt, S, ['k3']) > 0.4 ? 'open' : 'line', look: 0.3 } }); g.restore(); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.55, grainA: 0.1 }, draw(g, lt) { bg(g, '#030405', '#08090c'); cover(g, lt); } },

  // ── 1. 給食袋
  { at: 'a1', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { ayaS(g, lt, D0, S, [], { ...NIGHT, eyes: 'normal', brow: -0.3, phoneLight: true }); const a = inv(0.2, 0.5, lt); g.save(); g.globalAlpha = a; fillRR(g, 230, 190, 620, 130, 20, 'rgba(10,12,18,.88)'); text(g, '宮下アヤ（37）', 540, 240, { size: 48, color: '#fff' }); text(g, '息子の見守りGPSに 2台目', 540, 292, { size: 30, color: '#c9c2b0' }); g.restore(); } },
  { at: 'a2', finish: { vignette: 0.6 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => historyList(p, w, h, { t: lt, rows: 5, count: inv(0.1, D0 * 0.7, lt) }), { x: 600, y: 520, z0: 1.2, z1: 1.32 }); subBand(g); } },
  { at: 'a3', finish: { vignette: 0.6 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 520, z: slow(lt, D0, 1.2, 1.3) }); intercomI(g, { t: lt, ring: 0, clock: '02:12', video: doorKid(1, 1.1, inv(D0 * 0.35, D0 * 0.85, lt)) }); g.restore(); subBand(g, 0.7); } },
  { at: 'a4', finish: { vignette: 0.6 }, draw(g, lt, D0) { doorBag(g, lt, { z: slow(lt, D0, 1.0, 1.1), cy: 1180, name: 0.9 }); } },
  { at: 'a5', finish: { vignette: 0.65 }, draw(g, lt, D0) { doorBag(g, lt, { z: slow(lt, D0, 2.2, 2.6), cx: 600, cy: 1200, name: 1, swing: 0.3 }); subBand(g, 0.6); } },
  { at: 'a6', finish: { vignette: 0.6 }, draw(g, lt, D0) { todaHouse(g, lt, D0, { night: 1 }); tag(g, 'みどり町3丁目14番', 540, 200, { size: 40, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(0.1, 0.4, lt) }); tag(g, '1年前に 大阪へ', 540, 280, { size: 34, bg: I.dot, color: '#fff', alpha: inv(0.6, 0.9, lt) }); } },
  { at: 'a7', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { ayaS(g, lt, D0, S, ['a7'], { ...NIGHT, eyes: 'normal', brow: -0.4, look: 0.6 }); } },
  { at: 'a8', finish: { vignette: 0.65 }, draw(g, lt, D0, S) { sotaS(g, lt, D0, S, ['a8'], { ...SNIGHT, eyes: 'narrow', mouth: 'frown', look: -0.6, brow: 0.5 }); } },

  // ── 2. 登録したのは
  { at: 'morning', draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 1000, z: slow(lt, D0, 1.0, 1.03) }); living(g, {}); g.restore(); } },
  { at: 'b1', draw(g, lt, D0) { call(g, lt, D0, { name: 'みどり小学校', mode: 'calling', av: 2 }); } },
  { at: 'b2', finish: { vignette: 0.55 }, draw(g, lt, D0) { call(g, lt, D0, { name: 'みどり小学校', sub: '通話中　0:24', mode: 'talk', av: 2 }); const a = inv(D0 * 0.4, D0 * 0.4 + 0.3, lt); g.save(); g.globalAlpha = a; fillRR(g, 210, 200, 660, 110, 55, 'rgba(10,12,18,.9)'); g.lineWidth = 3; g.strokeStyle = rgba(I.dot, 0.9); rr(g, 210, 200, 660, 110, 55); g.stroke(); text(g, '戸田ハルト　転出　1年前', 540, 256, { size: 40, color: '#fff' }); g.restore(); } },
  { at: 'b3', finish: { vignette: 0.55 }, draw(g, lt, D0) { phone(g, lt, D0, (p, w, h) => deviceList(p, w, h, { t: lt, hi: 1 }), { x: 540, y: 800, z0: 1.3, z1: 1.4 }); subBand(g, 0.8); } },
  { at: 'b4', finish: { vignette: 0.55 }, draw(g, lt, D0) { call(g, lt, D0, { name: 'ケンジ', sub: '名古屋　通話中', mode: 'talk', av: 1 }); } },
  { at: 'b5', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { ayaS(g, lt, D0, S, [], { back: livingBack, eyes: 'wide', brow: -0.5, look: -0.5, z0: 1.05, z1: 1.12 }); } },
  { at: 'b6', draw(g, lt, D0, S) { ayaS(g, lt, D0, S, ['b6'], { back: livingBack, eyes: 'normal', brow: -0.3, look: 0.6 }); } },
  { at: 'b7', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { sotaS(g, lt, D0, S, ['b7'], { eyes: 'narrow', mouth: 'line', look: -0.3, brow: 0.5, z0: 1.05, z1: 1.15 }); } },
  { at: 'b8', draw(g, lt, D0, S) { sotaS(g, lt, D0, S, ['b8'], { eyes: 'narrow', mouth: 'line', look: -0.5, brow: 0.4 }); } },
  { at: 'b9', finish: { vignette: 0.6 }, draw(g, lt, D0, S) { sotaS(g, lt, D0, S, ['b9'], { eyes: 'normal', mouth: 'line', look: 0, brow: -0.2, z0: 1.08, z1: 1.18 }); } },

  // ── 後編の頭：雨戸を閉めた家。すき間に、子どもの目
  { at: 'c0', finish: { vignette: 0.6 }, draw(g, lt, D0) { todaHouse(g, lt, D0, { night: 1, gap: inv(0.4, 1.0, lt), z0: 1.0, z1: 1.12, y: 980 }); tag(g, '1年前に引っ越したはずの家', 540, 200, { size: 38, bg: '#0b0d12', color: '#f4f6f8', alpha: inv(0.1, 0.4, lt) }); } },

  // ── 3. 雨戸の中
  { at: 'c1', draw(g, lt, D0) { todaHouse(g, lt, D0, { night: 0, gap: inv(D0 * 0.5, D0 * 0.8, lt), z0: 1.0, z1: 1.12 }); tag(g, '夏休み', 540, 200, { size: 40, bg: '#f6efe2', color: '#2a2a33', alpha: inv(0.1, 0.4, lt) }); } },
  { at: 'c2', draw(g, lt, D0) { summerSky(g); g.save(); cam(g, { x: 350, y: 1045, z: slow(lt, D0, 2.4, 2.6) }); vgrad(g, -600, 1225, W + 1200, 1400, [[0, '#7a7466'], [1, '#5a5448']]); home(g, { base: 1230, name: '戸田', shut: 1, weeds: 1 }); shutterGap(g, { t: lt }); g.restore(); subBand(g, 0.8); } },
  { at: 'c3', finish: { vignette: 0.65 }, draw(g, lt, D0) { haruInside(g, lt, D0, { eyes: 'normal', look: 0.4 }); } },
  { at: 'c4', finish: { vignette: 0.65 }, draw(g, lt, D0) { todaHouse(g, lt, D0, { night: 1, z0: 1.0, z1: 1.1 }); } },
  { at: 'c5', draw(g, lt, D0, S) { sotaS(g, lt, D0, S, ['c5'], { eyes: 'normal', mouth: 'line', look: 0.4, brow: -0.2 }); } },
  { at: 'c6', finish: { vignette: 0.6 }, draw(g, lt, D0) { todaHouse(g, lt, D0, { night: 1, z0: 1.0, z1: 1.04 }); const a = inv(D0 * 0.35, D0 * 0.35 + 0.3, lt); g.save(); g.globalAlpha = a; fillRR(g, 240, 180, 600, 140, 24, 'rgba(10,12,18,.9)'); text(g, '1:30 〜 5:00', 540, 250, { size: 76, color: '#fff', weight: 900 }); g.restore(); tag(g, 'パパがいない', 540, 370, { size: 34, bg: I.dot, color: '#fff', alpha: a }); } },
  { at: 'c7', finish: { vignette: 0.65 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 520, z: slow(lt, D0, 1.15, 1.25) }); intercomI(g, { t: lt, ring: 0, clock: '02:03', video: doorKid(0, 1.1), light: 0.6 }); g.restore(); subBand(g, 0.7); } },
  { at: 'c8', finish: { vignette: 0.65 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 430, z: slow(lt, D0, 1.35, 1.6) }); intercomI(g, { t: lt, ring: 1, clock: '02:11', video: doorKid(inv(D0 * 0.4, D0 * 0.7, lt), 1.3) }); g.restore(); subBand(g); } },

  // ── 4. 引き：次の夜 午前1時58分
  { at: 'night', finish: { vignette: 0.7 }, draw(g, lt) { lockI(g, { t: lt, date: '12月5日 土曜日', clock: '1:58', dim: 0.4, notifs: [] }); } },
  { at: 'd1', finish: { vignette: 0.65 }, draw(g, lt, D0) { g.save(); cam(g, { x: 540, y: 700, z: slow(lt, D0, 1.0, 1.05) }); lockI(g, { t: lt, date: '12月5日 土曜日', clock: '1:58', dim: 0.4, notifs: [{ t: 0.5, title: 'ソウタ が 移動を始めました', body: 'みどり町3丁目14番から', time: '1:58' }] }); g.restore(); } },
  { at: 'd2', finish: { vignette: 0.6 }, draw(g, lt, D0) { const k = 0.1 * ease(clamp(lt / D0)), [x, y] = along(ROUTE, k); map(g, lt, D0, { night: 1, view: { x: 360, y: 560, z: 1.8 }, dots: [{ ...D2, x, y }], trail: ROUTE, trailK: k, hiT14: 1, sheet: { title: 'ソウタ（2台目）', sub: '移動中', time: '1:58', col: I.dot } }); } },
  { at: 'd3', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { sotaS(g, lt, D0, S, ['d3'], { ...SNIGHT, eyes: 'wide', mouth: 'line', look: 0.5, brow: 0.5 }); } },
  { at: 'd4', finish: { vignette: 0.7 }, draw(g, lt, D0, S) { ayaS(g, lt, D0, S, [], { ...NIGHT, eyes: 'wide', brow: -0.6, look: -0.3, phoneLight: true, z0: 1.05, z1: 1.18 }); } },
  { at: 'd5', finish: { vignette: 0.7 }, draw(g, lt, D0) { const k = lerp(0.1, 0.9, ease(clamp(lt / D0))), [x, y] = along(ROUTE, k); map(g, lt, D0, { night: 1, view: { x: lerp(380, 600, k), y: lerp(580, 900, k), z: 1.6 }, dots: [{ ...D2, x, y }], trail: ROUTE, trailK: k, sheet: { title: 'ソウタ（2台目）', sub: '自宅に近づいています', time: '2:08', col: I.dot } }); mood(g, { dark: inv(D0 + 0.2, D0 + 0.9, lt) }); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'notif', vol: 0.7 },
  { at: 'cold', type: 'hit', vol: 0.5 },
  { at: 'k1', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'bell', type: 'chime', vol: 0.9 },
  { at: 'k3', type: 'stab', vol: 0.6 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a2', type: 'tap3', vol: 0.3 },
  { at: 'a3', type: 'unlock', vol: 0.6 },
  { at: 'a3', off: 1.4, type: 'steps', vol: 0.5 },
  { at: 'a4', type: 'creak', vol: 0.35 },
  { at: 'a5', off: 0.6, type: 'hit', vol: 0.6 },
  { at: 'a6', type: 'wind', dur: 4, vol: 0.4 },
  { at: 'a8', off: 0.4, type: 'subdrop', vol: 0.5 },
  { at: 'b1', type: 'dial', vol: 0.5 },
  { at: 'b2', type: 'stab', vol: 0.45 },
  { at: 'b3', type: 'tap3', vol: 0.3 },
  { at: 'b4', type: 'pickup', vol: 0.5 },
  { at: 'b5:end', off: 0.1, type: 'subdrop', vol: 0.5 },
  { at: 'b7', type: 'hit', vol: 0.6 },
  { at: 'b9', type: 'riser', vol: 0.4 },
  { at: 'b9:end', off: 0.1, type: 'stab', vol: 0.6 },
  { at: 'c0', type: 'glitch', vol: 0.3 },
  { at: 'c0', off: 0.5, type: 'hit', vol: 0.5 },
  { at: 'c1', type: 'roomtone', dur: 4, vol: 0.3 },
  { at: 'c3', type: 'heartbeat', dur: 3, vol: 0.45 },
  { at: 'c4', type: 'wind', dur: 4, vol: 0.4 },
  { at: 'c6', off: 1.0, type: 'clock', vol: 0.35 },
  { at: 'c8', type: 'chime', vol: 0.6 },
  { at: 'night', type: 'clock', vol: 0.4 },
  { at: 'd1', off: 0.5, type: 'notif', vol: 0.8 },
  { at: 'd2', type: 'heartbeat', dur: 3, vol: 0.5 },
  { at: 'd3', type: 'stab', vol: 0.55 },
  { at: 'd4', type: 'subdrop', vol: 0.55 },
  { at: 'd5', type: 'riser', vol: 0.5 },
  { at: 'd5', off: 1.0, type: 'steps', vol: 0.4 },
  { at: 'd5:end', off: 0.3, type: 'hit', vol: 0.7 },
  { at: 'end', off: 0.6, type: 'ping', vol: 0.5 },
];
const MUSIC = [
  { at: 'cold', mood: 'tension' },
  { at: 'title', mood: 'silence' },
  { at: 'a1', mood: 'uneasy' },
  { at: 'a3', mood: 'suspense' },
  { at: 'a7', mood: 'uneasy' },
  { at: 'morning', mood: 'silence' },
  { at: 'b1', mood: 'uneasy' },
  { at: 'b6', mood: 'suspense' },
  { at: 'c0', mood: 'uneasy' },
  { at: 'c3', mood: 'suspense' },
  { at: 'c5', mood: 'uneasy' },
  { at: 'night', mood: 'silence' },
  { at: 'd2', mood: 'tension' },
  { at: 'd5', mood: 'thriller' },
  { at: 'end', mood: 'ending' },
];

runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([['b1', '12月4日（金）朝', 2.4]]) });
