// 見守りカメラ 第3話「もう1人」— 映像（2Dイラスト）・効果音・BGM
import { W, H, inv, clamp, lerp, fillRR, circ, ell, line, glow, vgrad, poly, text } from '../../engine/core.js';
import { runEpisode } from '../../engine/player.js';
import { head } from '../../engine/noir.js';
import { heads, irLook, notice, logCard, badge, camIcon, MM, cover as coverBase, endCard } from './common.js';
import { pan, BK, A, AP, T, Hn, Sk, R, feed, livFeed, gkFeed, sofa, kidRoom, camShelf, livingM, diningM, breakRoom, corridorM, bedroomM, blanket, parkM, genkanYoru, figure, backView, sleepHead, P } from './kit2d.js';
import { SERIES, EPISODE, CAST, LINES } from './ep03.script.js';

export function cover(g, lt = 9) {
  coverBase(g, lt, { no: 3, title: 'もう1人', back: g2 => corridorM(g2, { night: 0.15, plate: '102', pot: 0, cam: 0, wall: '#d8cdb8', doorC: '#5a6a78', door: 0.8, draw: g3 => figure(g3, P.sakura, { x: 510, y: 1400, s: 1.0, t: 0 }) }), face: g2 => { logCard(g2, 9, { title: 'ゲスト　さくら', rows: [['カメラ', 'リビング　玄関', MM.red]], hi: 0, y: 1290, h: 300 }); } });
}
const after = (S, lt, id) => lt - S.L(id);

// 赤ちゃんの写真（44×60 の大きさで、左上が 0,0）
const babyPic = g => {
  fillRR(g, 0, 0, 44, 60, 1, '#efe2cc'); ell(g, 22, 44, 17, 15, '#f3b9b4'); ell(g, 22, 26, 13.5, 13, '#f7d3b8'); ell(g, 22, 15.5, 6, 2.6, '#5a3a28');
  for (const x of [14.5, 29.5]) circ(g, x, 30, 2.6, 'rgba(240,140,130,.5)');
  for (const x of [16.5, 27.5]) { g.beginPath(); g.arc(x, 25.5, 2.3, 0.15 * Math.PI, 0.85 * Math.PI); g.lineWidth = 0.8; g.strokeStyle = '#4a3028'; g.stroke(); }
  g.beginPath(); g.arc(22, 31.5, 2, 0.15 * Math.PI, 0.85 * Math.PI); g.lineWidth = 0.7; g.strokeStyle = '#a85048'; g.stroke();
};
// さくらの部屋（小さなアパート）：棚の上に赤ちゃんの写真
const sakuraRoom = (g, { night = 0 } = {}) => {
  vgrad(g, -300, -300, W + 600, H + 600, night ? [[0, '#3c3a46'], [1, '#1c1a22']] : [[0, '#d8cdbc'], [1, '#a8998a']]);
  fillRR(g, 640, 150, 360, 500, 6, night ? '#141a2c' : '#eef4f6'); fillRR(g, 610, 130, 110, 560, 10, night ? '#5c5668' : '#c8bcd0'); fillRR(g, 920, 130, 110, 560, 10, night ? '#5c5668' : '#c8bcd0');
  fillRR(g, 40, 840, 560, 34, 6, night ? '#5a4636' : '#9a7858'); fillRR(g, 60, 874, 520, 420, 4, night ? '#48382c' : '#86684c');
  for (const y of [1010, 1150]) line(g, 60, y, 580, y, 6, 'rgba(0,0,0,.25)');
  fillRR(g, 204, 604, 192, 240, 8, '#5a4030'); g.save(); g.translate(220, 620); g.scale(3.64, 3.47); babyPic(g); g.restore();
  fillRR(g, 460, 760, 60, 80, 8, '#dfe6ea'); for (let i = 0; i < 3; i++) { line(g, 490, 760, 462 + i * 28, 690 - (i % 2) * 20, 5, '#5a8a5a'); circ(g, 462 + i * 28, 680 - (i % 2) * 20, 15, '#f2d6e0'); }
  vgrad(g, -300, 1290, W + 600, 900, night ? [[0, '#2c2420'], [1, '#14100e']] : [[0, '#b0906c'], [1, '#8a6c4e']]);
};
// 散らかった暗い部屋の机に置かれた、古いスマホ（みまもりん が入ったまま）
const oldPhone = (g, t) => {
  vgrad(g, -300, -300, W + 600, H + 600, [[0, '#1c1a20'], [1, '#0c0a0e']]); fillRR(g, -100, 240, 1280, 1500, 0, '#3a2c22'); for (let i = 0; i < 7; i++) line(g, -100, 330 + i * 190, 1200, 320 + i * 190, 3, 'rgba(0,0,0,.28)');
  ell(g, 150, 420, 120, 120, '#25262a'); ell(g, 150, 420, 92, 92, '#17181b'); for (const [x, y, a] of [[120, 400, 0.4], [170, 440, -0.5], [150, 380, 1.1]]) line(g, x, y, x + Math.cos(a) * 46, y + Math.sin(a) * 46, 13, '#d8d2c6');
  fillRR(g, 850, 260, 130, 250, 16, '#5c6a72'); ell(g, 915, 262, 65, 18, '#8a98a0');
  g.save(); g.translate(540, 690); g.rotate(-0.1); glow(g, 0, 0, 620, 'rgba(190,210,255,1)', 0.3 + 0.03 * Math.sin(t * 3));
  fillRR(g, -210, -400, 420, 800, 50, '#08080b'); fillRR(g, -188, -372, 376, 744, 34, '#26304a');
  text(g, '23:48', 0, -260, { size: 92, color: '#f4f6fa', weight: 800 });
  line(g, 188, -300, 90, -190, 3, 'rgba(255,255,255,.5)'); line(g, 90, -190, 130, -120, 3, 'rgba(255,255,255,.4)'); line(g, 90, -190, 30, -170, 2, 'rgba(255,255,255,.35)');
  for (let i = 0; i < 4; i++) fillRR(g, -140 + (i % 2) * 170, 190 + Math.floor(i / 2) * 90, 110, 66, 18, 'rgba(255,255,255,.1)');
  camIcon(g, 0, -20, 92 + Math.sin(t * 4) * 3); text(g, 'みまもりん', 0, 116, { size: 42, color: '#fff', weight: 800 }); g.restore();
};
// ソファに座ってスマホを見る／電話するアカリ
const sitAkari = (g, { call = 0, t = 0 } = {}) => {
  const Q = P.akari, x = 600, hip = 1090, s = 1.05, yy = hip + 250 * s * Q.tall;
  g.save(); g.beginPath(); g.rect(0, 0, W, hip + 16); g.clip(); const f = figure(g, Q, { x, y: yy, s, arms: call ? [14, 0, 32, 176] : [22, -84, 22, -84], t, shadow: false, lightFrom: 'left' }); g.restore();
  for (const d of [-1, 1]) { line(g, x + d * 30, hip + 6, x + d * 46, hip + 46, 62, Q.bottom); line(g, x + d * 48, hip + 50, x + d * 50, 1390, 44, Q.bottom, 'butt'); ell(g, x + d * 52, 1396, 34, 15, Q.shoes); }
  const [px, py] = call ? f.hr : [x, (f.hl[1] + f.hr[1]) / 2 - 10];
  g.save(); g.translate(px, py - 16); g.rotate(call ? -0.2 : 0); fillRR(g, -17, -36, 34, 64, 7, '#0e0f14'); g.restore(); glow(g, px, py - 30, 150, 'rgba(170,200,255,1)', call ? 0.15 : 0.4);
};
const sofaSit = (clock, o = {}) => (g, lt, D) => pan(g, lt, D, [560, 930, 1.12], [570, 930, 1.22], g2 => livingM(g2, { lamp: 0.5, clock, draw: g3 => sitAkari(g3, { ...o, t: lt }) }));
// リビングのカメラの画面：ソファで眠るアカリ
const sleepFeed = (clock, hm, o = {}) => (g, lt, D) => {
  pan(g, lt, D, [540, 900, o.z0 || 1.0], [560, 940, o.z1 || 1.12], g2 => livingM(g2, { lamp: 0, clock: hm, draw: g3 => {
    const br = Math.sin(lt * 1.5) * 4; g3.save(); g3.translate(330, 950); g3.rotate(-0.75); sleepHead(g3, 0, 0, 0.95, 'akari'); g3.restore();
    g3.beginPath(); g3.moveTo(385, 1010); g3.quadraticCurveTo(450, 905 - br, 600, 925 - br); g3.quadraticCurveTo(800, 930, 960, 975); g3.lineTo(985, 1060); g3.lineTo(400, 1070); g3.closePath(); g3.fillStyle = '#b8a890'; g3.fill();
    line(g3, 400, 1010, 455, 985, 30, P.akari.top2); circ(g3, 395, 1014, 17, '#e8c8b0');
  } })); irLook(g, lt + (o.off || 0), { clock, room: 'リビング' });
};
// 植木鉢の前にしゃがむ（左向き）。key=1 で手に鍵
const crouch = (g, Q, { x = 440, y = 1236, t = 0, key = 0, reach = 1 } = {}) => {
  ell(g, x - 10, y + 4, 120, 14, 'rgba(0,0,0,.4)');
  line(g, x + 40, y - 96, x - 62, y - 128, 50, Q.bottom); line(g, x - 62, y - 128, x - 20, y - 12, 42, Q.bottom); ell(g, x - 34, y - 8, 38, 14, Q.shoes);
  g.beginPath(); g.moveTo(x + 84, y - 80); g.quadraticCurveTo(x + 74, y - 260, x + 10, y - 334); g.quadraticCurveTo(x - 50, y - 352, x - 74, y - 296); g.quadraticCurveTo(x - 50, y - 180, x - 10, y - 76); g.closePath(); g.fillStyle = Q.top; g.fill();
  line(g, x + 44, y - 92, x - 48, y - 116, 48, Q.bottom);
  head(g, Q, x - 62, y - 392, 45, { turn: -0.9, eyes: 'narrow', look: -0.6, t });
  const hx = lerp(x - 140, x - 196, reach), hy = lerp(y - 130, y - 30, reach);
  line(g, x - 26, y - 288, x - 96, y - 176, 36, Q.top2); line(g, x - 96, y - 176, hx, hy, 32, Q.top2); circ(g, hx, hy, 18, '#e8c8b0');
  if (key) { line(g, hx - 8, hy + 6, hx - 44, hy + 14, 7, '#ffe9a8'); circ(g, hx - 2, hy + 4, 10, '#ffe9a8'); }
};
// 玄関のカメラの画面（植木鉢に寄る）
const potFeed = (who, o = {}) => (g, lt, D) => { pan(g, lt, D, [430, 1000, 1.08], [400, 1040, 1.24], g2 => corridorM(g2, { night: o.night ?? 1, cam: 0, draw: g3 => o.draw(g3, lt, D) })); irLook(g, lt + (o.off || 0), { clock: o.clock || '01:40', room: '玄関', live: o.live !== false }); };
// 耳に当てたスマホ（顔の寄りに重ねる）
const phoneEar = (g, who) => { const Q = P[who]; line(g, 210, 1330, 285, 960, 120, Q.top2); g.save(); g.translate(312, 800); g.rotate(-0.12); fillRR(g, -42, -130, 76, 250, 18, '#101116'); fillRR(g, -42, -130, 10, 250, 5, '#3a3c46'); g.restore(); ell(g, 300, 890, 56, 66, '#eccfb4', 0.1); for (let i = 0; i < 4; i++) line(g, 292, 800 + i * 38, 342, 790 + i * 38, 30, i % 2 ? '#eccfb4' : '#e6c6aa'); };
const LV = clock => ({ back: g => livingM(g, { lamp: 0.3, clock }) });
const SR = { back: g => sakuraRoom(g, { night: 1 }), night: 0.1, lightFrom: 'right' };
const call = (fn, who) => (g, lt, D, S) => { fn(g, lt, D, S); phoneEar(g, who); };

const SHOTS = [
  { at: 'cold', off: -0.3, finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('apart', { eyes: 'normal', glow: 0, z0: 1.0, z1: 1.06 }))(g, lt, D, S); } },
  { at: 'k2', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('apart', { eyes: 'normal', brow: 0.4 }, ['k2']))(g, lt, D, S); } },
  { at: 'k3', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('apart', { glow: 0, z0: 1.08, z1: 1.16 }, ['k3']))(g, lt, D, S); } },
  { at: 'title', noSubs: true, finish: { vignette: 0.5, grainA: 0.1 }, draw(g, lt) { cover(g, lt); } },
  { at: 'a1', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [540, 960, 1.0], [540, 960, 1.06], g2 => corridorM(g2, { t: lt, night: 0.15, plate: '102', pot: 0, cam: 0, wall: '#d8cdb8', doorC: '#5a6a78', draw: g3 => { figure(g3, P.akari, { x: lerp(-100, 520, clamp(lt / D)), y: 1450, s: 1.0, arms: [10, 6, 10, 6], turn: 0.6, t: lt, walk: lt * 1.6 }) } })))(g, lt, D, S); } },
  { at: 'a2', finish: { vignette: 0.5 }, draw(g, lt, D, S) { ((g, lt, D) => pan(g, lt, D, [540, 960, 1.0], [540, 960, 1.06], g2 => corridorM(g2, { t: lt, night: 0.15, plate: '102', pot: 0, cam: 0, wall: '#d8cdb8', doorC: '#5a6a78', door: clamp(lt / 0.8), draw: g3 => { figure(g3, P.sakura, { x: 510, y: 1400, s: 1.0, arms: [8, 2, 8, 2], turn: 0, t: lt }) } })))(g, lt, D, S); } },
  { at: 'a3', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('apart', { eyes: 'wide' }, ['a3']))(g, lt, D, S); } },
  { at: 'a4', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('apart', { eyes: 'normal', glow: 0 }))(g, lt, D, S); } },
  { at: 'a4b', finish: { vignette: 0.5 }, draw(g, lt, D, S) { pan(g, lt, D, [420, 860, 1.15], [320, 800, 1.9], g2 => sakuraRoom(g2)); } },
  { at: 'a5', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('apart', { eyes: 'closed', brow: 0.6 }, ['a5']))(g, lt, D, S); } },
  { at: 'a6', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('apart', { eyes: 'normal', brow: 0.4, glow: 0 }, ['a6']))(g, lt, D, S); } },
  { at: 'a7', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('apart', { eyes: 'wide', brow: 0.3 }, ['a7']))(g, lt, D, S); } },
  { at: 'a8', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('apart', { eyes: 'narrow', look: -0.4 }, ['a8']))(g, lt, D, S); } },
  { at: 'a9', finish: { vignette: 0.5 }, draw(g, lt, D, S) { pan(g, lt, D, [540, 960, 1.0], [540, 900, 1.1], g2 => oldPhone(g2, lt)); } },
  { at: 'a10', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (Sk('apart', { eyes: 'wide', brow: 0.6, z0: 1.1, z1: 1.22 }, ['a10']))(g, lt, D, S); } },
  { at: 'b0', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('liv', { eyes: 'narrow', brow: 0.4, ...LV([21, 10]) }))(g, lt, D, S); } },
  { at: 'b1', finish: { vignette: 0.5 }, draw(g, lt, D, S) { sofaSit([21, 10])(g, lt, D, S); } },
  { at: 'b2', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('liv', { eyes: 'normal', brow: 0.3, ...LV([21, 10]) }))(g, lt, D, S); logCard(g, lt + 0.05, { title: 'ゲスト　さくら　見たカメラ', rows: [['カメラ1', 'ひなたのへや'], ['カメラ2', 'リビング', MM.red], ['カメラ3', '玄関', MM.red]], hi: lt < D * 0.3 ? -1 : lt < S.Le('b2') - 1.0 ? 1 : 2, h: 530, y: 120 }); } },
  { at: 'b3b', noFinish: true, draw(g, lt, D, S) { sleepFeed('23:48', [23, 48], { off: 2 })(g, lt, D, S); badge(g, lt - 0.5, undefined, 440); } },
  { at: 'b4', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('liv', { eyes: 'wide', brow: 0.4, ...LV([21, 25]) }))(g, lt, D, S); logCard(g, lt + 0.05, { title: 'ゲスト　さくら', rows: [['最初', '2026年6月4日', MM.red], ['最後', 'きのう 23:52']], hi: 0, hiK: inv(0.6, 1.0, lt), h: 420, y: 140 }); } },
  { at: 'b5', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('liv', { eyes: 'wide', brow: 0.5, ...LV([21, 25]) }))(g, lt, D, S); logCard(g, lt + 0.05, { title: '見ていた時間', rows: [['月曜', '3時間12分', MM.red], ['火曜', '2分'], ['木曜', '3時間40分', MM.red]], h: 530, y: 120 }); } },
  { at: 'b5b', noFinish: true, draw(g, lt, D, S) { (feed({ off: 1, clock: '22:15' }))(g, lt, D, S); badge(g, lt - 0.3); } },
  { at: 'b6', noFinish: true, draw(g, lt, D, S) { potFeed('akari', { night: 0.2, off: 4, clock: '2026/06/04 19:12', live: false, draw: (g3, t) => { const k = S.L('b7') - 0.1; if (t < k) figure(g3, P.akari, { x: 430, y: 1240, s: 1.0, arms: [8, 4, 8, 4], turn: -0.6, t }); else crouch(g3, P.akari, { t, key: 1, reach: inv(k + 0.5, k + 1.6, t) }); } })(g, lt, D, S); } },
  { at: 'b8', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('liv', { eyes: 'wide', brow: 0.6, z0: 1.1, z1: 1.22, ...LV([21, 40]) }, ['b8']))(g, lt, D, S); } },
  { at: 'b8b', finish: { vignette: 0.5 }, draw(g, lt, D, S) { pan(g, lt, D, [230, 1130, 2.0], [205, 1175, 2.6], g2 => corridorM(g2, { t: lt, night: 0.85, cam: 0, draw: g3 => { line(g3, 222, 1222, 262, 1228, 6, '#e8c870'); circ(g3, 268, 1229, 9, '#e8c870'); } })); } },
  { at: 'b9', noFinish: true, draw(g, lt, D, S) { sleepFeed('01:22', [1, 22], { off: 6, z0: 1.1, z1: 1.3 })(g, lt, D, S); badge(g, lt - 0.3, undefined, 440); } },
  { at: 'c0', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('liv', { eyes: 'narrow', brow: 0.5, ...LV([1, 32]) }))(g, lt, D, S); } },
  { at: 'c1', finish: { vignette: 0.5 }, draw(g, lt, D, S) { sofaSit([1, 33], { call: 1 })(g, lt, D, S); } },
  { at: 'c2', finish: { vignette: 0.5 }, draw(g, lt, D, S) { call(A('liv', { eyes: 'normal', brow: 0.5, glow: 0.3, ...LV([1, 33]) }, ['c2']), 'akari')(g, lt, D, S); } },
  { at: 'c3', finish: { vignette: 0.5 }, draw(g, lt, D, S) { call(Sk('apart', { eyes: 'narrow', brow: 0.5, ...SR }, ['c3', 'c4']), 'sakura')(g, lt, D, S); } },
  { at: 'c5', finish: { vignette: 0.5 }, draw(g, lt, D, S) { call(A('liv', { eyes: 'wide', brow: 0.5, glow: 0.3, ...LV([1, 35]) }), 'akari')(g, lt, D, S); } },
  { at: 'c5b', finish: { vignette: 0.5 }, draw(g, lt, D, S) { call(Sk('apart', { eyes: 'narrow', brow: 0.6, ...SR }, ['c5b', 'c6']), 'sakura')(g, lt, D, S); } },
  { at: 'c7', finish: { vignette: 0.5 }, draw(g, lt, D, S) { call(Sk('apart', { eyes: 'wide', brow: 0.5, ...SR, z0: 1.05, z1: 1.12 }, ['c7']), 'sakura')(g, lt, D, S); } },
  { at: 'c8', finish: { vignette: 0.5 }, draw(g, lt, D, S) { pan(g, lt, D, [680, 330, 2.0], [680, 330, 2.4], g2 => livingM(g2, { lamp: 0.3, clock: [1, 38] })); } },
  { at: 'c8b', finish: { vignette: 0.5 }, draw(g, lt, D, S) { pan(g, lt, D, [240, 860, 1.9], [230, 860, 2.2], g2 => kidRoom(g2, { t: lt, bed: 'sleep', cam: 0, drawBed: g3 => sleepHead(g3, 190, 850, 1) })); } },
  { at: 'c9', noFinish: true, draw(g, lt, D, S) { (gkFeed({ off: 1 }))(g, lt, D, S);  notice(g, lt - 0.2, { title: 'みまもりん', body: '玄関　動きを検知しました', time: '1:40' });  } },
  { at: 'c10', noFinish: true, draw(g, lt, D, S) { potFeed('ryo', { off: 3, draw: (g3, t, D2) => { const k = D2 * 0.5; if (t < k) figure(g3, P.ryo, { x: 470, y: 1240, s: 1.0, arms: [8, 4, 8, 4], turn: -0.6, t }); else crouch(g3, P.ryo, { t, reach: inv(k + 0.3, k + 1.4, t) }); } })(g, lt, D, S); } },
  { at: 'c11', finish: { vignette: 0.5 }, draw(g, lt, D, S) { (A('liv', { eyes: 'wide', brow: 0.7, z0: 1.2, z1: 1.4 }))(g, lt, D, S); } },
  { at: 'end', noSubs: true, draw(g, lt) { endCard(g, lt, { SERIES, EPISODE }); } },
];

const SFX = [
  { at: 'cold', type: 'hit', vol: 0.5 },
  { at: 'k2', type: 'stab', vol: 0.5 },
  { at: 'k3', type: 'heartbeat', vol: 0.45, dur: 3 },
  { at: 'title', type: 'impact', vol: 0.9 },
  { at: 'a1', type: 'steps', vol: 0.4 },
  { at: 'a2', type: 'creak', vol: 0.5 },
  { at: 'a5:end', type: 'stab', vol: 0.5 },
  { at: 'a7', type: 'stab', vol: 0.6 },
  { at: 'a10:end', type: 'impact', vol: 0.7, off: -0.6 },
  { at: 'b0', type: 'hit', vol: 0.5 },
  { at: 'b2', type: 'tap3', vol: 0.3 },
  { at: 'b3', type: 'stab', vol: 0.6 },
  { at: 'b4:end', type: 'subdrop', vol: 0.6, off: -0.5 },
  { at: 'b7', type: 'heartbeat', vol: 0.5, dur: 3 },
  { at: 'b9:end', type: 'impact', vol: 0.8, off: -0.4 },
  { at: 'c0', type: 'hit', vol: 0.5 },
  { at: 'c1', type: 'ping', vol: 0.3 },
  { at: 'c4', type: 'subdrop', vol: 0.7 },
  { at: 'c7', type: 'stab', vol: 0.6 },
  { at: 'c9', type: 'ping', vol: 0.6 },
  { at: 'c10', type: 'riser', vol: 0.45 },
  { at: 'c11:end', type: 'impact', vol: 0.85 },
  { at: 'end', type: 'ping', vol: 0.5, off: 0.6 },
];
const MUSIC = [{ at: 'cold', mood: 'tension' }, { at: 'title', mood: 'silence' }, { at: 'a1', mood: 'uneasy' }, { at: 'a6', mood: 'suspense' }, { at: 'a10:end', mood: 'silence' }, { at: 'b0', mood: 'uneasy' }, { at: 'b3', mood: 'suspense' }, { at: 'b9:end', mood: 'silence' }, { at: 'c0', mood: 'uneasy' }, { at: 'c4', mood: 'suspense' }, { at: 'c9', mood: 'thriller' }, { at: 'end', mood: 'ending' }];
runEpisode({ SERIES, EPISODE, CAST, LINES, SHOTS, SFX, MUSIC, post: heads([]) });
