import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #255 ワイルド・スピード ICE BREAK（映画・アメリカ・2017年・136分。Netflix・U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/wairudosupido-ice-break（定額：Amazon Prime Video・Hulu・Netflix・U-NEXT）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/62358/vod（Prime Video・U-NEXT・TELASA・Hulu・Netflix ほか 見放題）で2026/12/18確認。
//   Filmarks 4.0・レビュー96,415件 filmarks.com/movies/62358（136分））
// 確かめた事実（2026/12/18）：
//   ・ja.wikipedia.org ワイルド・スピード ICE BREAK：2017年公開のアメリカ合衆国のカーアクション映画。「ワイルド・スピード」シリーズ第8作目（原題 The Fate of the Furious）。
//     ドミニクはサイファーと名乗る女性から部下になるよう申し込まれる。ドミニクはホブスを攻撃して電磁パルス砲を持ち去り、サイファーのもとへ逃走する。
//     サイファーはサイバーテロリスト。部下に命じて車列の半径3㎞以内の車をクラッキングさせる。かつての宿敵デッカードを加えた「ファミリー」はドミニクの追跡を任される。
//     ロシアの海軍基地の潜水艦、氷の上を走るアイス・チャージャー
//   ・Filmarks の作品ページのあらすじ：固い絆で結ばれた“ファミリー”は束の間の日常を味わっていた。しかし、誰よりもファミリーを大切にしてきたドミニクのまさかの裏切りによって、
//     ホブスは投獄され、ファミリーは崩壊の危機に直面する
// 構成（ヒント6段）：1 仲間を何より大切にしてきた男が・突然、仲間を裏切る → 2 主人公は、車の腕なら誰にも負けない男・そばには、妻と固い絆の仲間たち
//   → 3 大都会の車が、勝手に走り出す・敵は、顔を見せない天才ハッカーの女 → 4 裏切った男を、仲間たちが追いかける・家族と呼び合ってきた、仲間たちが
//   → 5 2017年の、アメリカ映画・人気カーアクションシリーズの、8作目 → 6 決め手：舞台は、凍りついた北の海・氷の上を、潜水艦と車が走る
// 裏切りの理由（人質）・結末・敵の最後は言わない。人物・街・国の名前は字幕・札・小物に出さない（画面・看板は文字なし）。
//   俳優の顔・ポスター・ロゴ・有名な場面の構図（立体駐車場から車が降る場面・潜水艦の正面からの追跡）は使わない。人と車は汎用の3D
const S = quizStage({ bg: '#2a2e44', floor: '#3a3a44', fogNear: 40, fogFar: 160 });
const qs = S.scene;
const R = rng(25510);

const DOM = { skin: '#c89a78', hair: '#c89a78', shirt: '#2a2a2e', pants: '#3a3e4a', bald: true };
const WIFE = { skin: '#d8a888', hair: '#3a2418', shirt: '#f0ece4', pants: '#3a3a4a', long: true };
const CREW = (i) => ({ skin: ['#8a5a3a', '#e8c0a0', '#6a4428', '#f0d0b8'][i % 4], hair: '#1a1410', shirt: ['#3a6ab8', '#c8a040', '#8a3a3a', '#4a8a5a'][i % 4], pants: '#2a2a34', long: i === 3 });
const HACK = { skin: '#f0d8c0', hair: '#e8d8a0', shirt: '#1a1a20', pants: '#1a1a20', long: true };
const BIG = { skin: '#8a5a3a', hair: '#8a5a3a', shirt: '#5a6470', pants: '#3a3a40', bald: true };
const LEAN = { skin: '#f0c8a8', hair: '#3a2a1a', shirt: '#1a1a24', pants: '#2a2a34' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
// 汎用の車（前が +z）。empty: 運転席に誰もいない（ハッキングされた車）
function car(col, low = false) { const g = new THREE.Group(); const h = low ? 0.42 : 0.62;
  const b = box(1.9, h, 4.2, mat(col)); b.position.y = 0.3 + h / 2; g.add(b);
  if (low) { const cb = box(1.4, 0.36, 1.6, gl('#1a2030')); cb.position.set(0, 0.9, -0.4); g.add(cb); }
  else { const tp = box(1.6, 0.5, 2.0, mat(col)); tp.position.set(0, 0.86, -0.3); g.add(tp); const ws = box(1.5, 0.4, 0.04, gl('#1a2030')); ws.position.set(0, 0.88, 0.72); g.add(ws); }
  for (const s of [-1, 1]) for (const z of [-1.35, 1.35]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 14), mat('#141414')); wh.rotation.z = Math.PI / 2; wh.position.set(s * 0.95, 0.36, z); g.add(wh); }
  for (const s of [-1, 1]) { const hl = box(0.36, 0.14, 0.04, gl('#fff4c8')); hl.position.set(s * 0.62, 0.55, 2.11); g.add(hl); const tl = box(0.36, 0.12, 0.04, gl('#ff3030')); tl.position.set(s * 0.62, 0.58, -2.11); g.add(tl); }
  qs.add(g); return g; }
function towers(cx, z0, n, seed) { const r = rng(seed); for (let i = 0; i < n; i++) { const h = 8 + r() * 18, w = 3 + r() * 3; const b = box(w, h, 4, mat(['#3a3e50', '#444a5c', '#34384a'][i % 3])); b.position.set(cx - n * 2.6 + i * 5.2, h / 2, z0 - r() * 6); qs.add(b);
  for (let k = 0; k < 10; k++) { const wi = box(0.5, 0.6, 0.05, gl(r() > 0.4 ? '#ffd890' : '#2a2e3a')); wi.position.set(b.position.x - w / 2 + 0.5 + r() * (w - 1), 1 + r() * (h - 2), b.position.z + 2.03); qs.add(wi); } } }

// ---------- 1段目. 夕暮れの街の空き地（x=20）。仲間たちの輪から、坊主頭の男がひとり背を向け、黒い車へ ----------
const AX = 20;
towers(AX, -28, 9, 101);
{ const lot = box(40, 0.04, 24, mat('#4a4a52')); lot.position.set(AX, 0.02, -6); qs.add(lot); for (let i = 0; i < 6; i++) { const ln = box(0.12, 0.02, 3, gl('#d8d8d0')); ln.position.set(AX - 10 + i * 4, 0.05, -10); qs.add(ln); } }
const CARS1 = [['#d84a2a', -5.5], ['#3a6ab8', -2.6], ['#e8c040', 6.2]].map(([c, x]) => { const k = car(c); k.position.set(AX + x, 0, -8.5); return k; });
const BLACK1 = car('#101014', true); BLACK1.position.set(AX + 3.4, 0, -5.5); BLACK1.rotation.y = Math.PI / 2;
const CREW1 = [0, 1, 2, 3].map(i => person(CREW(i), AX - 3.2 + i * 1.1, -2.6 - (i % 2) * 0.5, 0.3));
const WIFE1 = person(WIFE, AX - 0.6, -2.0, 0.6);
const DOM1 = person(DOM, AX + 1.0, -2.8, 0);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tLove = tag('仲間を何より大切にしてきた男が', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tLove);
const tBetray = tag('突然、仲間を裏切る', { size: 48, w: 860, bg: '#e24050', sx: 1.9 }); qs.add(tBetray);

// ---------- 2段目. 夜のガレージ（x=100）。車の下から出てくる男と、工具 → 庭のテーブルで乾杯する、妻と仲間たち ----------
const BX = 100;
room(BX, 12, 9, '#4a4448', '#3a3638', -5.5);
const CAR2 = car('#7a1a1a'); CAR2.position.set(BX - 1.4, 0, -2.6); CAR2.rotation.y = 0.5;
const DOM2 = person(DOM, BX + 1.4, -1.8, -0.5);
{ for (let i = 0; i < 6; i++) { const t = box(0.08, 0.6, 0.04, mat(['#c8c8c8', '#d8a040', '#c84040'][i % 3])); t.position.set(BX + 2.2 + i * 0.3, 2.4, -5.3); qs.add(t); } const bench = box(3, 0.9, 0.8, mat('#5a4a3a')); bench.position.set(BX + 3, 0.45, -4.9); qs.add(bench); }
const L2 = new THREE.PointLight('#ffd8a0', 3, 9); L2.position.set(BX, 3.6, -1.5); qs.add(L2);
const YX = BX + 30;
{ const g = box(30, 0.04, 20, mat('#4a6a3a')); g.position.set(YX, 0.02, -6); qs.add(g); const tb = box(4, 0.08, 1.4, mat('#a88a5a')); tb.position.set(YX, 0.9, -4); qs.add(tb);
  for (const s of [-1, 1]) { const lg = box(0.1, 0.9, 1.2, mat('#7a5a3a')); lg.position.set(YX + s * 1.8, 0.45, -4); qs.add(lg); }
  for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), gl(['#ffd870', '#ff9a60', '#ffffff'][i % 3])); b.position.set(YX - 5 + i * 0.9, 3.4 + Math.sin(i) * 0.2, -7); qs.add(b); } }
const TABLE2 = [DOM, WIFE, CREW(0), CREW(1), CREW(2), CREW(3)].map((o, i) => person(o, YX - 1.5 + (i % 3) * 1.5, i < 3 ? -5.2 : -2.8, i < 3 ? 0 : Math.PI));
const CUPS2 = TABLE2.map(() => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.16, 10), gl('#e8b040')); qs.add(c); return c; });
const tMan = tag('主人公は、車の腕なら誰にも負けない男', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tMan);
const tWife = tag('そばには、妻と固い絆の仲間たち', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tWife);

// ---------- 3段目. 夜の大都会（x=180）。運転席がからっぽの車が、いっせいに走り出す → 暗い部屋で画面に向かう、後ろ姿の女 ----------
const CX = 180;
towers(CX, -26, 10, 303);
{ const road = box(60, 0.04, 14, mat('#2a2a30')); road.position.set(CX, 0.03, -6); qs.add(road); for (let i = 0; i < 14; i++) { const ln = box(2, 0.02, 0.14, gl('#e8e8e0')); ln.position.set(CX - 26 + i * 4, 0.06, -6); qs.add(ln); } }
const GHOST3 = []; for (let i = 0; i < 8; i++) { const k = car(['#c8c8d0', '#3a5a8a', '#8a3a3a', '#e8e0c8', '#2a2a2e', '#5a8a5a'][i % 6]); k.userData.lane = i % 2 ? -8.6 : -3.6; k.userData.x0 = CX - 14 + i * 3.6; k.rotation.y = Math.PI / 2; GHOST3.push(k); }
const GLOW3 = GHOST3.map(() => { const s = tag('', { w: 90, h: 90, bg: 'rgba(60,220,255,.85)', sx: 0.3 }); qs.add(s); return s; });
const HKX = CX + 40;
room(HKX, 10, 8, '#14161e', '#1a1c24', -5);
const SCR3 = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const s = box(1.3, 0.8, 0.05, gl(['#2a8ac8', '#3ac8a0', '#c83a5a', '#2a6ab8'][(r + c) % 4])); s.position.set(HKX - 2.1 + c * 1.4, 1.6 + r * 0.9, -4.7); qs.add(s); SCR3.push(s); }
const HACK3 = person(HACK, HKX, -2.2, Math.PI);
const L3 = new THREE.PointLight('#60c8ff', 2.4, 8); L3.position.set(HKX, 2, -3.4); qs.add(L3);
const tAuto = tag('大都会の車が、勝手に走り出す', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tAuto);
const tHack = tag('敵は、顔を見せない天才ハッカーの女', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tHack);

// ---------- 4段目. 夜の大通り（x=260）。逃げる黒い車を、仲間の車が追う → 腕を組んで並ぶ、大男とかつての敵 ----------
const DX = 260;
towers(DX, -30, 12, 404);
{ const road = box(120, 0.04, 16, mat('#2a2a30')); road.position.set(DX + 30, 0.03, -6); qs.add(road); for (let i = 0; i < 30; i++) { const ln = box(2, 0.02, 0.14, gl('#e8e8e0')); ln.position.set(DX - 26 + i * 4, 0.06, -6); qs.add(ln); } }
const RUN4 = car('#101014', true);
const CHASE4 = ['#d84a2a', '#3a6ab8', '#e8c040'].map(c => car(c));
const PAX = DX + 60;
{ const wall = box(14, 6, 0.4, mat('#3a3a44')); wall.position.set(PAX, 3, -6); qs.add(wall); }
const BIG4 = person(BIG, PAX - 0.7, -3.6, 0.15); BIG4.scale.setScalar(1.12);
const LEAN4 = person(LEAN, PAX + 0.7, -3.6, -0.15);
const CREW4 = [0, 1, 2].map(i => person(CREW(i), PAX - 2.4 + i * 2.4, -5.0, 0));
const tChase = tag('裏切った男を、仲間たちが追いかける', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tChase);
const tFam = tag('家族と呼び合ってきた、仲間たちが', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tFam);

// ---------- 5段目. 2017（x=340）。夜の高速道路を走る車の群れ → 8台の車が一列に並ぶ ----------
const EX = 340;
{ const road = box(80, 0.04, 14, mat('#2a2a30')); road.position.set(EX + 20, 0.03, -6); qs.add(road); for (let i = 0; i < 20; i++) { const ln = box(2, 0.02, 0.14, gl('#e8e8e0')); ln.position.set(EX - 18 + i * 4, 0.06, -6); qs.add(ln); }
  for (let i = 0; i < 10; i++) { const p = box(0.12, 4, 0.12, mat('#5a5a60')); p.position.set(EX - 18 + i * 8, 2, -13); qs.add(p); const l = box(0.6, 0.12, 0.3, gl('#ffe0a0')); l.position.set(EX - 18 + i * 8, 4, -12.8); qs.add(l); } }
const HW5 = ['#d84a2a', '#3a6ab8', '#e8c040', '#101014'].map((c, i) => { const k = car(c, i === 3); k.rotation.y = Math.PI / 2; return k; });
const N17 = tag('2017', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N17);
const LX = EX + 40;
const ROW5 = []; for (let i = 0; i < 8; i++) { const k = car(['#d84a2a', '#3a6ab8', '#e8c040', '#101014', '#c8c8d0', '#5a8a5a', '#8a3a8a', '#e8803a'][i], i % 3 === 0); k.position.set(LX - 11.2 + i * 3.2, 0, -6); ROW5.push(k); }
const N8 = tag('8', { size: 120, w: 200, h: 200, bg: '#e24050', sx: 0.7 }); qs.add(N8);
const t2017 = tag('2017年の、アメリカ映画', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2017);
const tSeries = tag('人気カーアクションシリーズの、8作目', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tSeries);

// ---------- 6段目. 決め手（x=420）。凍りついた北の海。白い氷原を走る車の群れと、氷を割って出てくる潜水艦の塔 ----------
const FX = 560;
{ const ice = box(100, 0.06, 80, mat('#dce8f0')); ice.position.set(FX, 0.04, -20); qs.add(ice);
  for (let i = 0; i < 18; i++) { const c = box(2 + R() * 4, 0.02, 0.08, gl('#a8c0d0')); c.position.set(FX - 30 + R() * 60, 0.08, -4 - R() * 30); c.rotation.y = R() * 3; qs.add(c); }
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(6 + R() * 4, 8 + R() * 6, 5), mat('#c8d4e0')); m.position.set(FX - 40 + i * 16, 4, -70); qs.add(m); } }
const SUB6 = new THREE.Group(); { const hull = new THREE.Mesh(new THREE.CapsuleGeometry(1.6, 16, 6, 12), mat('#2a2e34')); hull.rotation.x = Math.PI / 2; hull.position.y = 0.4; SUB6.add(hull);
  const tw = box(1.4, 3.2, 4.2, mat('#2a2e34')); tw.position.set(0, 2.6, 1); SUB6.add(tw); const pl = box(5, 0.2, 1, mat('#2a2e34')); pl.position.set(0, 3.2, 1.4); SUB6.add(pl);
  for (let i = 0; i < 10; i++) { const ch = box(0.8 + R() * 1.2, 0.4, 0.8 + R(), mat('#e8f0f6')); ch.position.set((R() - 0.5) * 5, 0.3, (R() - 0.5) * 18); ch.rotation.set(R() * 0.6, R() * 3, R() * 0.6); SUB6.add(ch); } }
SUB6.position.set(FX + 6, -2.4, -22); qs.add(SUB6);
const ICE6 = ['#d84a2a', '#e8c040', '#3a6ab8', '#101014'].map((c, i) => car(c, i === 3));
const SNOW6 = []; for (let i = 0; i < 80; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.04, 5, 4), gl('#ffffff', 0.85)); s.userData.s = [R(), R(), R()]; qs.add(s); SNOW6.push(s); }
const tNorth = tag('舞台は、凍りついた北の海', { size: 44, w: 920, bg: '#14161c', sx: 2.0 }); qs.add(tNorth);
const tSub = tag('氷の上を、潜水艦と車が走る', { size: 42, w: 960, bg: '#3a8ac8', sx: 2.05 }); qs.add(tSub);

// ---------- shots ----------
const ALL = [tLove, tBetray, tMan, tWife, tAuto, tHack, tChase, tFam, t2017, tSeries, tNorth, tSub, Q1, N17, N8, ...GLOW3];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SNOW6.forEach(s => s.visible = false); }
function snow(t) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); SNOW6.forEach(s => { const [a, b, c] = s.userData.s; s.visible = true; s.position.copy(cam.position).addScaledVector(_f, 2 + c * 8); s.position.x += (a - 0.5) * 8 + ((t * 1.5 + a * 3) % 3); s.position.y = cam.position.y - 3 + ((b * 7 - t * 1.6) % 7 + 7) % 7; }); }

function shotBetray(t, quiz = 0) { // 1段目 0〜9：仲間を何より大切にしてきた男が、突然、仲間を裏切る（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.2 : t;
  S.aim(AX, -4); S.hemi.intensity = 0.9; S.key.intensity = 0.7; S.darken(0.15, '#3a2a40');
  // 男は仲間に背を向けて、黒い車のほうへ歩く
  const w = clamp((k - 0.3) / 3.6); DOM1.position.set(AX + 1.0 + ease(w) * 2.0, 0, -2.8 - ease(w) * 1.4); DOM1.rotation.y = Math.PI - 0.9; poseWalk(DOM1, k * 5, w < 1 ? 0.7 : 0);
  CREW1.forEach((p, i) => { p.rotation.y = 0.3 + (i - 1.5) * 0.15; p.userData.arms[1].rotation.x = i === 1 ? -0.9 * ease(clamp((k - 1.2) / 0.5)) : 0; });
  WIFE1.userData.arms[0].rotation.x = -1.1 * ease(clamp((k - 2.0) / 0.5)); WIFE1.rotation.y = 0.9;
  BLACK1.position.x = AX + 3.4 + (k > 5.2 ? ease(clamp((k - 5.2) / 3.4)) * 12 : 0);
  DOM1.visible = k < 5.0 || quiz;
  if (k < 4.6) { const u = ease(clamp(k / 4.6)); look(AX + lerp(-0.6, -0.2, u), lerp(1.9, 1.8, u), lerp(3.6, 2.8, u), AX + 1.6, 1.2, -4.0, 58); }
  else { const c = k - 4.6; const v = ease(clamp(c / 4.4)); look(AX + lerp(-1.0, -0.6, v), lerp(1.6, 1.5, v), lerp(0.6, 0.2, v), AX + 3.4, 1.1, -6.5, 60); }
  pin(Q1, 0.64, 3.4, -0.75); Q1.userData.pop(quiz ? 1 : (k > 2.6 && k < 4.6 ? (k - 2.6) / 0.3 : 0));
  pin(tLove, 1.05); pin(tBetray, 1.05);
  if (!quiz) { tLove.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tLove.visible = false; tBetray.userData.pop((t - 4.7) / 0.35); }
  return qs;
}
function shotDriver(t) { // 2段目 9〜17：主人公は、車の腕なら誰にも負けない男。そばには、妻と固い絆の仲間たち
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -3); S.hemi.intensity = 0.55; S.key.intensity = 0.4; S.darken(0.6, '#0a0808');
    DOM2.userData.arms[1].rotation.x = -0.4 - Math.sin(t * 3) * 0.2; DOM2.userData.head.rotation.y = 0.5;
    CAR2.rotation.y = 0.5;
    const u = ease(t / 4.3); look(BX + lerp(0.6, 0.4, u), lerp(1.8, 1.7, u), lerp(2.8, 2.0, u), BX + 0.4, 1.2, -2.4, 58); }
  else { const c = t - 4.3; S.aim(YX, -4); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.45, '#1a1020');
    TABLE2.forEach((p, i) => { const up = ease(clamp((c - 0.6 - i * 0.1) / 0.5)); p.userData.arms[1].rotation.x = -2.4 * up; p.updateMatrixWorld(); const a = p.userData.arms[1]; a.updateMatrixWorld(); CUPS2[i].position.copy(new THREE.Vector3(0, -0.7, 0).applyMatrix4(a.matrixWorld)); });
    const v = ease(clamp(c / 3.7)); look(YX + lerp(0.6, 0.3, v), lerp(3.9, 3.6, v), lerp(1.6, 0.8, v), YX, 1.2, -4.2, 60); }
  pin(tMan, 1.05); pin(tWife, 1.05);
  tMan.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tMan.visible = false; tWife.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHack(t) { // 3段目 17〜25：大都会の車が、勝手に走り出す。敵は、顔を見せない天才ハッカーの女
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -6); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.5, '#0a0c18');
    GHOST3.forEach((k, i) => { const go = ease(clamp((t - 0.6 - i * 0.18) / 1.2)); k.position.set(k.userData.x0 + go * (t - 0.6) * 3.4, 0, k.userData.lane); k.visible = true;
      const g = GLOW3[i]; g.position.set(k.position.x, 2.0, k.userData.lane); g.userData.pop((t - 0.5 - i * 0.18) / 0.3); });
    const u = ease(t / 4.3); look(CX + lerp(-2, 0, u), lerp(3.4, 3.0, u), lerp(6.0, 5.0, u), CX + 2, 0.8, -6, 60); }
  else { const c = t - 4.3; S.aim(HKX, -3); S.hemi.intensity = 0.3; S.key.intensity = 0.2; S.darken(0.85, '#04060c');
    SCR3.forEach((s, i) => s.material.color.setHSL(0.52 + ((i * 0.07 + c * 0.1) % 0.12), 0.7, 0.45 + Math.sin(c * 3 + i) * 0.08));
    HACK3.userData.arms.forEach((a, i) => a.rotation.x = -1.1 + Math.sin(c * 14 + i * 2) * 0.08);
    const v = ease(clamp(c / 3.7)); look(HKX + lerp(0.6, 0.3, v), lerp(2.3, 2.2, v), lerp(1.8, 0.6, v), HKX, 1.8, -4.6, 58); }
  pin(tAuto, 1.05); pin(tHack, 1.05);
  tAuto.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tAuto.visible = false; tHack.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotChase(t) { // 4段目 25〜33：裏切った男を、仲間たちが追いかける。家族と呼び合ってきた、仲間たちが
  base(); lift(0);
  if (t < 4.3) { S.aim(DX + t * 6, -6); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.5, '#0a0c18');
    const x = DX - 6 + t * 9; RUN4.position.set(x + 7, 0, -4.6); RUN4.rotation.y = Math.PI / 2;
    CHASE4.forEach((k, i) => { k.position.set(x - i * 4.6 + Math.sin(t * 2 + i) * 0.3, 0, -7.4 + (i % 2) * 2.4); k.rotation.y = Math.PI / 2 + Math.sin(t * 3 + i) * 0.05; });
    look(x - 6.5, 1.9, -0.6, x + 3, 0.8, -6, 60); }
  else { const c = t - 4.3; S.aim(PAX, -4); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.4, '#0a0c18');
    [BIG4, LEAN4].forEach(p => { p.userData.arms[0].rotation.set(-1.4, 0, 0.6); p.userData.arms[1].rotation.set(-1.4, 0, -0.6); });
    BIG4.userData.head.rotation.y = -0.4 * ease(clamp((c - 1.0) / 0.5)); LEAN4.userData.head.rotation.y = 0.4 * ease(clamp((c - 1.0) / 0.5));
    const v = ease(clamp(c / 3.7)); look(PAX + lerp(0.4, 0.2, v), lerp(1.9, 1.8, v), lerp(2.4, 1.0, v), PAX, 1.5, -4, 60); }
  pin(tChase, 1.05); pin(tFam, 1.05);
  tChase.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tChase.visible = false; tFam.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2017年の、アメリカ映画。人気カーアクションシリーズの、8作目
  base(); lift(0);
  if (t < 4.3) { S.aim(EX + 10, -6); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.6, '#08081a');
    HW5.forEach((k, i) => k.position.set(EX - 8 + t * 6 + i * 4.4 - (i % 2) * 1.2, 0, i % 2 ? -8.4 : -3.8));
    N17.position.set(EX + 6 + t * 1.2, 2.8, -6); N17.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + 2 + t * 3, lerp(3.2, 2.8, u), lerp(5.0, 4.2, u), EX + 8 + t * 3, 1.2, -6, 60); }
  else { const c = t - 4.3; S.aim(LX, -6); S.hemi.intensity = 0.9; S.key.intensity = 0.7; S.darken(0.45, '#1a1020');
    ROW5.forEach((k, i) => { k.visible = c > 0.2 + i * 0.12; });
    N8.position.set(LX, 3.4, -6); N8.userData.pop((c - 1.4) / 0.3);
    const v = ease(clamp(c / 4.7)); look(LX + lerp(-1, 0, v), lerp(4.4, 4.0, v), lerp(9.0, 8.0, v), LX, 1.2, -6, 62); }
  pin(t2017, 1.05); pin(tSeries, 1.05);
  t2017.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2017.visible = false; tSeries.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotIce(t) { // 6段目 42〜49（決め手）：舞台は、凍りついた北の海。氷の上を、潜水艦と車が走る
  base(); lift(0);
  S.aim(FX, -10); S.hemi.intensity = 1.1; S.key.intensity = 0.9; qs.background.set('#a8b8c8'); qs.fog.color.set('#a8b8c8');
  const x = FX - 10 + t * 5;
  ICE6.forEach((k, i) => { k.position.set(x - i * 3.6, 0, -6 - (i % 2) * 3); k.rotation.y = Math.PI / 2 + Math.sin(t * 2 + i) * 0.06; });
  SUB6.position.set(FX - 2 + t * 3.4, -2.4 + ease(clamp((t - 2.6) / 1.4)) * 2.0, -20); SUB6.rotation.y = Math.PI / 2;
  if (t < 3.4) { const u = ease(t / 3.4); look(x - 6, lerp(2.4, 2.2, u), lerp(2.0, 1.4, u), x, 0.9, -7, 60); }
  else { const c = t - 3.4; const v = ease(clamp(c / 3.6)); look(x - 10, lerp(4.4, 4.0, v), lerp(6.0, 5.0, v), x - 2, 1.4, -14, 62); }
  snow(t);
  pin(tNorth, 1.05); pin(tSub, 1.05);
  tNorth.userData.pop((t - 0.3) / 0.35); if (t > 3.4) tNorth.visible = false; tSub.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（夕暮れの空き地に戻る）
  shotBetray(3.2, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotBetray(t, 0) },
  { a: 9, b: 17, f: shotDriver },
  { a: 17, b: 25, f: shotHack },
  { a: 25, b: 33, f: shotChase },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotIce },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '仲間を何より<br>大切にしてきた男が、'],
  [4.6, 9.0, '突然、<br>仲間を裏切る。'],
  [9.2, 13.2, '主人公は、車の腕なら<br>誰にも負けない男。'],
  [13.2, 17.0, 'そばには、妻と<br>固い絆の仲間たち。'],
  [17.2, 21.0, '大都会の車が、<br>勝手に走り出す。'],
  [21.0, 25.0, '敵は、顔を見せない<br>天才ハッカーの女。'],
  [25.2, 29.0, '裏切った男を、<br>仲間たちが追いかける。'],
  [29.0, 33.0, '家族と呼び合ってきた、<br>仲間たちが。'],
  [33.2, 37.4, '2017年の、<br>アメリカ映画。'],
  [37.4, 41.8, '人気カーアクション<br>シリーズの、8作目。'],
  [42.2, 45.6, '舞台は、<br>凍りついた北の海。'],
  [45.6, 49.0, '氷の上を、<br>潜水艦と車が走る。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、ワイルド・スピード<br>ICE BREAK。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q255', v2: true, answer: 'ワイルド・スピード ICE BREAK',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 25510,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.3, 'whoosh'], [4.8, 'whoosh'], [6.0, 'meter', 0.3], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.2, 'bubble'], [17.0, 'whoosh'], [17.8, 'meter', 0.4], [21.4, 'whoosh'], [25.0, 'whoosh'], [26.0, 'meter', 0.5], [29.4, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.6, 'whoosh'], [39.0, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.4, 'poof', 0.6], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ワイルド・スピード': 'ワイルドスピード', 'ICE BREAK': 'アイスブレイク', '仲間を何より': 'なかまをなにより', '大切にしてきた男': 'たいせつにしてきたおとこ', '突然': 'とつぜん', '仲間を裏切る': 'なかまをうらぎる', '主人公': 'しゅじんこう', '車の腕なら': 'くるまのうでなら', '誰にも負けない男': 'だれにもまけないおとこ', '妻と': 'つまと', '固い絆の仲間たち': 'かたいきずなのなかまたち', '大都会の車': 'だいとかいのくるま', '勝手に走り出す': 'かってにはしりだす', '敵は': 'てきは', '顔を見せない': 'かおをみせない', '天才ハッカーの女': 'てんさいハッカーのおんな', '裏切った男': 'うらぎったおとこ', '仲間たちが追いかける': 'なかまたちがおいかける', '家族と呼び合ってきた': 'かぞくとよびあってきた', '仲間たち': 'なかまたち', '2017年': 'にせんじゅうななねん', 'アメリカ映画': 'アメリカえいが', '人気カーアクション': 'にんきカーアクション', 'シリーズの、8作目': 'シリーズの、はっさくめ', '舞台は': 'ぶたいは', '凍りついた北の海': 'こおりついたきたのうみ', '氷の上を': 'こおりのうえを', '潜水艦と車が走る': 'せんすいかんとくるまがはしる', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n仲間を何より大切にしてきた男が、突然、仲間を裏切る。主人公は、車の腕なら誰にも負けない男。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'U-NEXT', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'ワイルド・スピード<br>ICE BREAK', info: 'Netflix・U-NEXT｜映画・136分', answerSize: 100 });
