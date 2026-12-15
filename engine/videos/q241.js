import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #241 劇場版 呪術廻戦 0（アニメ映画・日本・2021年12月24日公開・105分。FOD・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/gekijouban-jujutsu-kaisen-0（定額：Disney Plus・FOD・Hulu・Netflix・U-NEXT ほか）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/96267/vod（U-NEXT・DMM TV・FOD・ABEMA・Hulu・Netflix ほか 見放題）で2026/12/15確認。
//   Filmarks 4.0・レビュー161,646件 filmarks.com/movies/96267（上映日 2021年12月24日・105分））
// 確かめた事実（2026/12/15）：
//   ・ja.wikipedia.org 劇場版 呪術廻戦 0：2021年12月24日公開、105分。監督 朴性厚、制作 MAPPA。興行収入138.0億円。
//     原作は芥見下々『呪術廻戦 0 東京都立呪術高等専門学校』（本編の前日譚）
//   ・公式サイト jujutsukaisen-movie.jp の STORY：幼い頃、幼なじみの少女が交通事故で目の前で亡くなり、少女は怨霊となって主人公を呪い続ける。
//     最強の呪術師に呪術高専へ迎え入れられ、同級生（禪院真希・狗巻棘・パンダ）と出会い、呪いを解くことを決意。
//     高専を追放された呪詛師が現れ、12月24日に百鬼夜行を行うと宣言し、新宿と京都に千の呪いを放つ
// 構成（ヒント6段）：1 少年の後ろに、大きな黒い影・影は、片時も少年から離れない → 2 主人公は、高校生の男の子・幼い頃、大切な人を事故で亡くした
//   → 3 山奥の、ふしぎな学校に入学・学ぶのは、怪物をはらう術 → 4 同級生には、しゃべるパンダもいる・敵は、12月24日に大事件を起こすと宣言
//   → 5 2021年公開、日本のアニメ映画・興行収入138億円、大ヒット漫画の前の物語 → 6 決め手：取り憑いているのは、幼なじみの怨霊・目隠しをした、最強の先生
// 解呪の結末・敵との決着・人物の正体は言わない。人物・学校・術の名前は字幕・札・小物に出さない（看板・扉・服は文字なし）。
//   アニメの絵・キャラクターの見た目（髪型・服・顔の模様・刀袋や鈴）・ロゴ・ポスター・有名な場面の構図は使わない。人と怪物と建物は汎用の3D
const S = quizStage({ bg: '#121420', floor: '#22242e', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(24110);

const BOY = { skin: '#f0c8a8', hair: '#1a1410', shirt: '#e8e8ec', pants: '#e8e8ec' };
const UNI = (i) => ({ skin: ['#f0c8a8', '#e8c0a0', '#f4d3b5'][i % 3], hair: ['#2a2018', '#4a3426', '#1a1410'][i % 3], shirt: '#1e2230', pants: '#1e2230', long: i === 0 });
const TEACH = { skin: '#f0c8a8', hair: '#3a3a44', shirt: '#2a2e3a', pants: '#2a2e3a' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
// 汎用の黒い影の怪物（大きな頭と長い腕。作品の怨霊の姿ではない）
function shade(s = 1) { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: '#0c0c14', roughness: 0.9, emissive: '#10061a' });
  const body = new THREE.Mesh(new THREE.SphereGeometry(1.2, 14, 10), m); body.scale.set(1, 1.3, 0.8); body.position.y = 2.6; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.8, 14, 10), m); head.position.y = 4.4; g.add(head);
  for (const k of [-1, 1]) { const eye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), gl('#ff3050')); eye.position.set(k * 0.3, 4.5, 0.7); g.add(eye);
    const arm = box(0.3, 2.8, 0.3, m); arm.position.set(k * 1.4, 2.2, 0.2); arm.rotation.z = k * 0.3; arm.name = 'arm' + k; g.add(arm); }
  const wisp = []; for (let i = 0; i < 10; i++) { const w = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), gl('#2a1040', 0.5)); w.userData.p = i / 10; g.add(w); wisp.push(w); } g.userData.wisp = wisp;
  g.scale.setScalar(s); qs.add(g); return g; }

// ---------- 1段目. 夕方の住宅街の路地（x=20）。白い服の少年がうつむいて歩く。背後に、大きな黒い影がふくらむ ----------
const AX = 20;
{ const road = box(6, 0.04, 60, mat('#3a3a42')); road.position.set(AX, 0.02, -20); qs.add(road);
  for (const s of [-1, 1]) { const wall = box(0.4, 1.8, 60, mat('#8a8478')); wall.position.set(AX + s * 3.2, 0.9, -20); qs.add(wall);
    for (let i = 0; i < 7; i++) { const h = box(5, 5 + R() * 2, 6, mat(['#c8b8a0', '#a8b0b8', '#b8a890'][i % 3])); h.position.set(AX + s * 6.6, 2.8, 2 - i * 8); qs.add(h); const r = new THREE.Mesh(new THREE.ConeGeometry(4.4, 1.6, 4), mat('#4a3a3a')); r.rotation.y = Math.PI / 4; r.position.set(AX + s * 6.6, 6.4, 2 - i * 8); qs.add(r); } }
  for (let i = 0; i < 4; i++) { const p = box(0.15, 6, 0.15, mat('#5a5a60')); p.position.set(AX + 2.8, 3, -4 - i * 10); qs.add(p); } }
const BOY1 = person(BOY, AX, -4, 0);
const SHADE1 = shade(0.9);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tShade = tag('少年の後ろに、大きな黒い影', { size: 44, w: 920, bg: '#14161c', sx: 2.0 }); qs.add(tShade);
const tNever = tag('影は、片時も少年から離れない', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tNever);

// ---------- 2段目. 夜の部屋（x=100）。窓辺に座る少年と、机の上の2つの小さな指輪の箱（空） → 雨の交差点、倒れた自転車と止まった車（遠景・人は描かない） ----------
const BX = 100;
room(BX, 8, 6, '#3a3a48', '#4a4038', -6);
const WIN2 = box(2.4, 1.8, 0.05, gl('#1a2440')); WIN2.position.set(BX + 1.2, 2.4, -5.86); qs.add(WIN2);
const BOY2 = person(BOY, BX + 1.0, -4.6, Math.PI); BOY2.userData.legs.forEach(l => l.rotation.x = -1.5); BOY2.position.y = -0.4; BOY2.userData.head.rotation.x = 0.4;
{ const seat = box(1.2, 0.5, 0.8, mat('#5a4a3a')); seat.position.set(BX + 1.0, 0.25, -4.6); qs.add(seat); }
const MOON2 = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), gl('#f0f0e0')); MOON2.position.set(BX + 1.6, 2.8, -5.84); qs.add(MOON2);
const CROSSX = BX + 30;
{ const g = box(30, 0.04, 30, mat('#2a2c34')); g.position.set(CROSSX, 0.02, -8); qs.add(g); for (let i = 0; i < 6; i++) { const z = box(0.6, 0.02, 3, gl('#c8c8d0')); z.position.set(CROSSX - 3 + i * 1.2, 0.05, -6); qs.add(z); }
  const sig = box(0.3, 0.9, 0.3, mat('#2a2a30')); sig.position.set(CROSSX + 4, 3.6, -3); qs.add(sig); const pole = box(0.12, 3.4, 0.12, mat('#4a4a50')); pole.position.set(CROSSX + 4, 1.7, -3); qs.add(pole); }
const SIGL2 = new THREE.Mesh(new THREE.CircleGeometry(0.1, 12), gl('#ff3030')); SIGL2.position.set(CROSSX + 4, 3.85, -2.84); qs.add(SIGL2);
const BIKE2 = new THREE.Group(); { for (const z of [-0.5, 0.5]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 6, 20), mat('#d8d8dc')); w.position.z = z; w.rotation.y = Math.PI / 2; BIKE2.add(w); } const fr = box(0.04, 0.04, 1.0, mat('#c83030')); fr.position.y = 0.2; BIKE2.add(fr); }
BIKE2.rotation.z = Math.PI / 2; BIKE2.position.set(CROSSX - 0.6, 0.3, -6.2); qs.add(BIKE2);
const CAR2 = new THREE.Group(); { const b = box(1.9, 0.62, 4.2, mat('#4a4a52')); b.position.y = 0.52; CAR2.add(b); const c = box(1.6, 0.5, 1.9, mat('#4a4a52')); c.position.set(0, 1.05, -0.3); CAR2.add(c); for (const k of [-1, 1]) { const h = box(0.3, 0.12, 0.04, gl('#fff6d0')); h.position.set(k * 0.6, 0.6, 2.12); CAR2.add(h); } }
CAR2.position.set(CROSSX + 1.6, 0, -9.6); CAR2.rotation.y = 0.4; qs.add(CAR2);
const RAIN2 = []; for (let i = 0; i < 70; i++) { const d = box(0.015, 0.4, 0.015, gl('#a8b8d0', 0.6)); d.userData = { x: (R() - 0.5) * 12, z: -R() * 10, p: R() }; qs.add(d); RAIN2.push(d); }
const tBoy = tag('主人公は、高校生の男の子', { size: 44, w: 920, bg: '#14161c', sx: 2.0 }); qs.add(tBoy);
const tLost = tag('幼い頃、大切な人を事故で亡くした', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tLost);

// ---------- 3段目. 山奥の学校（x=180）。杉林の石段の上に、瓦屋根の古い建物が並ぶ → 夜の校庭、木の棒を構えて向き合う稽古、相手の後ろに小さな影の怪物 ----------
const CX = 180;
{ const g = box(60, 0.04, 60, mat('#3a4a32')); g.position.set(CX, 0.02, -16); qs.add(g);
  for (let i = 0; i < 10; i++) { const st = box(4, 0.3, 1.0, mat('#8a8a84')); st.position.set(CX, 0.15 + i * 0.3, 2 - i * 1.0); qs.add(st); }
  const plat = box(26, 3, 16, mat('#5a5a50')); plat.position.set(CX, 1.5, -16); qs.add(plat);
  [[-6, -14], [6, -15], [0, -20]].forEach(([x, z], i) => { const h = box(7, 3.2, 5, mat('#8a6a4a')); h.position.set(CX + x, 4.6, z); qs.add(h); const roof = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.4, 4), mat('#2a2e3a')); roof.rotation.y = Math.PI / 4; roof.scale.set(1.2, 1, 0.9); roof.position.set(CX + x, 7.4, z); qs.add(roof); });
  for (let i = 0; i < 30; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(1.2, 9 + R() * 4, 7), mat(['#1e3a24', '#24402a'][i % 2])); const s = i % 2 ? 1 : -1; t.position.set(CX + s * (4 + R() * 18), 5, 4 - (i / 2) * 2.4); qs.add(t); } }
const YARDX = CX + 34;
{ const g = box(20, 0.04, 16, mat('#6a5a48')); g.position.set(YARDX, 0.02, -6); qs.add(g); const wl = box(20, 3, 0.4, mat('#8a6a4a')); wl.position.set(YARDX, 1.5, -12); qs.add(wl); }
const SPAR3 = [person(BOY, YARDX - 1.0, -4, Math.PI / 2), person(UNI(0), YARDX + 1.0, -4, -Math.PI / 2)];
const STICK3 = SPAR3.map(p => { const s = box(0.05, 0.05, 1.3, mat('#8a6a3a')); s.position.set(0, 0.9, 0.5); s.rotation.x = -0.6; p.userData.arms[1].add(s); s.position.set(0, -0.6, 0.4); return s; });
const MINI3 = shade(0.25); MINI3.position.set(YARDX + 3.2, 0, -6);
const tSchool = tag('山奥の、ふしぎな学校に入学', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tSchool);
const tArt = tag('学ぶのは、怪物をはらう術', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tArt);

// ---------- 4段目. 教室（x=260）。机に座る3人の同級生の後ろの席に、大きなパンダ → 夜のビル街、空を埋める無数の小さな影と、12/24 の札 ----------
const DX = 260;
room(DX, 12, 9, '#c8b8a0', '#8a6a4a', -6);
{ const bb = box(5, 2, 0.05, mat('#2a4a3a')); bb.position.set(DX, 2.6, -5.86); qs.add(bb); }
const DESK4 = []; for (let i = 0; i < 4; i++) { const d = box(1.0, 0.7, 0.6, mat('#a8885a')); d.position.set(DX - 2.4 + i * 1.6, 0.35, -2.6); qs.add(d); DESK4.push(d); }
const MATES4 = [0, 1, 2].map(i => { const p = person(UNI(i === 2 ? 2 : i), DX - 2.4 + i * 1.6, -1.9, Math.PI); return p; });
const PANDA4 = new THREE.Group(); { const w = mat('#f0f0f0'), k = mat('#14141a'); const body = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 12), w); body.scale.set(1, 1.1, 0.9); body.position.y = 1.0; PANDA4.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), w); head.position.y = 2.1; PANDA4.add(head);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), k); ear.position.set(s * 0.36, 2.52, 0); PANDA4.add(ear); const patch = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), k); patch.scale.set(1, 1.3, 0.5); patch.position.set(s * 0.18, 2.15, 0.42); PANDA4.add(patch);
    const arm = box(0.3, 0.8, 0.3, k); arm.position.set(s * 0.75, 1.2, 0.1); arm.name = 'pa' + s; PANDA4.add(arm); const leg = box(0.34, 0.5, 0.34, k); leg.position.set(s * 0.35, 0.25, 0); PANDA4.add(leg); }
  const nose = box(0.1, 0.07, 0.05, k); nose.position.set(0, 2.0, 0.5); PANDA4.add(nose); const band = box(1.4, 0.22, 1.2, k); band.position.y = 1.4; PANDA4.add(band); }
PANDA4.position.set(DX + 2.4, 0, -1.9); PANDA4.rotation.y = 0; qs.add(PANDA4);
const NIGHTX = DX + 36;
{ const g = box(60, 0.04, 60, mat('#14161e')); g.position.set(NIGHTX, 0.02, -20); qs.add(g); for (let i = 0; i < 18; i++) { const h = 8 + R() * 18; const b = box(5, h, 5, mat(['#1e2230', '#262a3a'][i % 2])); b.position.set(NIGHTX - 24 + (i % 9) * 6, h / 2, i < 9 ? -16 : -26); qs.add(b);
    for (let k = 0; k < 6; k++) { const wn = box(0.6, 0.4, 0.04, gl('#ffd890')); wn.position.set(b.position.x - 1.5 + (k % 3) * 1.5, 2 + Math.floor(k / 3) * 3 + R() * 3, b.position.z + 2.52); qs.add(wn); } } }
const SWARM4 = []; for (let i = 0; i < 60; i++) { const s = shade(0.12 + R() * 0.1); s.userData.o = { x: (R() - 0.5) * 30, y: 8 + R() * 14, z: -8 - R() * 16, p: R() }; SWARM4.push(s); }
const N24 = tag('12月24日', { size: 90, w: 460, h: 160, bg: '#e6b450', color: '#14161c', sx: 1.45 }); qs.add(N24);
const tPanda = tag('同級生には、しゃべるパンダもいる', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tPanda);
const tEve = tag('敵は、12月24日に大事件を起こすと宣言', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tEve);

// ---------- 5段目. 映画館（x=340）。暗い客席とスクリーンの光、金色の 2021 → 積み上がる金貨と 138億円 の札 ----------
const EX = 340;
{ const fl = box(14, 0.04, 12, mat('#2a1e22')); fl.position.set(EX, 0.03, -2); qs.add(fl); const scr = box(8, 4, 0.1, gl('#e8d0b0')); scr.position.set(EX, 3, -7.8); scr.name = 'scr5'; qs.add(scr);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const st = box(0.7, 0.9, 0.6, mat('#8a2a2a')); st.position.set(EX - 3 + c * 1.0, 0.45 + r * 0.25, -2 + r * 1.1); qs.add(st); } }
const SCR5 = qs.getObjectByName('scr5');
const N21 = tag('2021', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N21);
const COINX = EX + 32;
{ const fl = box(12, 0.04, 10, mat('#1a1a22')); fl.position.set(COINX, 0.02, -3); qs.add(fl); }
const COINS5 = []; for (let i = 0; i < 48; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 20), new THREE.MeshStandardMaterial({ color: '#e6b450', metalness: 0.9, roughness: 0.25 })); const st = i % 6; c.position.set(COINX - 1.5 + st * 0.6, 0.06 + Math.floor(i / 6) * 0.09, -3 + (st % 2) * 0.2); qs.add(c); COINS5.push(c); }
const SP5 = new THREE.SpotLight('#fff0c8', 60, 12, 0.5, 0.4, 1.2); SP5.position.set(COINX, 5, -2); SP5.target.position.set(COINX, 0, -3); qs.add(SP5); qs.add(SP5.target);
const N138 = tag('138億円', { size: 90, w: 440, h: 160, bg: '#e24050', sx: 1.4 }); qs.add(N138);
const t2021 = tag('2021年公開、日本のアニメ映画', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(t2021);
const tHit = tag('興行収入138億円、大ヒット漫画の前の物語', { size: 32, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tHit);

// ---------- 6段目. 決め手（x=420）。少年の背後から、巨大な影がゆっくり腕を回す（守るように） → 白い布で目を覆った長身の男が、片手で巨大な影を止める ----------
const FX = 420;
{ const g = box(40, 0.04, 40, mat('#1a1a24')); g.position.set(FX, 0.02, -10); qs.add(g); }
const BOY6 = person(BOY, FX, -3, 0);
const SHADE6 = shade(1.3); SHADE6.position.set(FX, 0, -5);
const RING6 = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.66, 32), gl('#d8d8e0')); RING6.position.set(FX + 0.32, 1.0, -2.8); qs.add(RING6);
const TEACHX = FX + 36;
{ const g = box(40, 0.04, 40, mat('#20222c')); g.position.set(TEACHX, 0.02, -10); qs.add(g); }
const TEACH6 = person(TEACH, TEACHX + 1.2, -3, -Math.PI / 2); TEACH6.scale.setScalar(1.12);
const BAND6 = box(0.44, 0.14, 0.42, mat('#f4f4f8')); BAND6.position.set(0, 0.28, 0.01); TEACH6.userData.head.add(BAND6);
const SHADE6B = shade(1.1); SHADE6B.position.set(TEACHX - 2.4, 0, -3.4); SHADE6B.rotation.y = Math.PI / 2;
const STOP6 = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), gl('#8ad0ff', 0.45)); qs.add(STOP6);
const tCurse = tag('取り憑いているのは、幼なじみの怨霊', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tCurse);
const tTeach = tag('目隠しをした、最強の先生', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(tTeach);

// ---------- shots ----------
const ALL = [tShade, tNever, tBoy, tLost, tSchool, tArt, tPanda, tEve, t2021, tHit, tCurse, tTeach, Q1, N24, N21, N138];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }
function wisps(g, t) { g.userData.wisp.forEach(w => { const u = (t * 0.3 + w.userData.p) % 1; w.position.set(Math.sin(u * 12) * 1.2, 1 + u * 4, -0.4 + Math.cos(u * 9) * 0.4); w.material.opacity = 0.5 * (1 - u); }); }

function shotAlley(t, quiz = 0) { // 1段目 0〜9：少年の後ろに、大きな黒い影。影は、片時も少年から離れない（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -6); S.hemi.intensity = 0.8; S.key.intensity = 0.9; qs.background.set('#d88a5a'); qs.fog.color.set('#d88a5a'); qs.fog.near = 20; qs.fog.far = 70;
  const k = quiz ? 6.0 : t;
  const z = -4 + k * 0.45; BOY1.position.set(AX, 0, z); BOY1.rotation.y = 0; poseWalk(BOY1, k * 4, 0.45); BOY1.userData.head.rotation.x = 0.35;
  const grow = 0.55 + ease(clamp(k / 4)) * 0.45; SHADE1.position.set(AX - 0.3, 0, z - 2.0); SHADE1.scale.setScalar(0.9 * grow); wisps(SHADE1, k);
  SHADE1.getObjectByName('arm-1').rotation.z = -0.3 - Math.sin(k * 1.5) * 0.15; SHADE1.getObjectByName('arm1').rotation.z = 0.3 + Math.sin(k * 1.5) * 0.15;
  const u = ease(clamp(k / 9)); look(AX + lerp(2.6, 2.2, u), lerp(1.6, 1.5, u), z + lerp(5.4, 4.6, u), AX - 0.2, lerp(2.6, 2.4, u), z - 1.6, 60);
  pin(Q1, 0.55, 3.4, 0.7); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0));
  pin(tShade, 1.05); pin(tNever, 1.05);
  if (!quiz) { tShade.userData.pop((t - 1.4) / 0.35); if (t > 4.4) tShade.visible = false; tNever.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotRoom(t) { // 2段目 9〜17：主人公は、高校生の男の子。幼い頃、大切な人を事故で亡くした
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -3); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.6, '#04060c');
    const u = ease(t / 4.3); look(BX + lerp(-0.6, -0.4, u), lerp(1.9, 1.8, u), lerp(-1.0, -1.8, u), BX + 1.0, 1.4, -5.2, 58); }
  else { const c = t - 4.3; S.aim(CROSSX, -6); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.75, '#06080e');
    RAIN2.forEach(d => { const u = (c * 1.2 + d.userData.p) % 1; d.position.set(CROSSX + d.userData.x, 6 - u * 6, -2 + d.userData.z * 0.8); });
    SIGL2.material.color.set(Math.sin(c * 3) > 0 ? '#ff3030' : '#5a1010');
    const v = ease(clamp(c / 3.7)); look(CROSSX + lerp(-3.6, -3.0, v), lerp(3.4, 3.2, v), lerp(2.0, 1.2, v), CROSSX, 0.6, -7, 56); }
  pin(tBoy, 1.05); pin(tLost, 1.05);
  tBoy.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBoy.visible = false; tLost.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSchool(t) { // 3段目 17〜25：山奥の、ふしぎな学校に入学。学ぶのは、怪物をはらう術
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -12); S.hemi.intensity = 1.0; S.key.intensity = 1.1; qs.background.set('#a8c0d0'); qs.fog.color.set('#a8c0d0'); qs.fog.near = 30; qs.fog.far = 110;
    const u = ease(t / 4.3); look(CX + lerp(0.4, 0.2, u), lerp(2.4, 4.0, u), lerp(10, 6, u), CX, 5, -16, 58); }
  else { const c = t - 4.3; S.aim(YARDX, -5); S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.6, '#06080e');
    SPAR3.forEach((p, i) => { p.userData.arms[1].rotation.x = -1.2 + Math.sin(c * 5 + i * 2) * 0.4; p.position.x = YARDX + (i ? 1.0 : -1.0) + Math.sin(c * 2 + i) * 0.15; });
    MINI3.position.set(YARDX + 3.0 + Math.sin(c) * 0.3, 0, -6); wisps(MINI3, c);
    const v = ease(clamp(c / 3.7)); look(YARDX + lerp(0.6, 0.4, v), lerp(2.0, 1.9, v), lerp(3.6, 2.8, v), YARDX + 0.6, 1.2, -4.6, 60); }
  pin(tSchool, 1.05); pin(tArt, 1.05);
  tSchool.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSchool.visible = false; tArt.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotClass(t) { // 4段目 25〜33：同級生には、しゃべるパンダもいる。敵は、12月24日に大事件を起こすと宣言
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.9;
    PANDA4.getObjectByName('pa1').rotation.x = t > 1.4 ? -2.4 + Math.sin(t * 6) * 0.3 : 0;
    MATES4.forEach((p, i) => p.userData.head.rotation.y = t > 2.0 ? -0.7 : 0);
    const u = ease(t / 4.3); look(DX + lerp(1.0, 1.4, u), lerp(2.2, 2.1, u), lerp(4.4, 3.6, u), DX + 0.8, 1.4, -2.0, 60); }
  else { const c = t - 4.3; S.aim(NIGHTX, -18); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.8, '#04040a');
    SWARM4.forEach(s => { const o = s.userData.o; const u = (c * 0.1 + o.p) % 1; s.position.set(NIGHTX + o.x + (u - 0.5) * 4, o.y - u * 2, o.z); });
    const v = ease(clamp(c / 3.7)); look(NIGHTX + lerp(0.4, 0.2, v), lerp(3.0, 3.4, v), lerp(6, 4.6, v), NIGHTX, 8, -14, 62);
    pin(N24, 0.1, 3.4); N24.userData.pop((c - 1.0) / 0.3); }
  pin(tPanda, 1.05); pin(tEve, 1.05);
  tPanda.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tPanda.visible = false; tEve.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFilm(t) { // 5段目 33〜42：2021年公開、日本のアニメ映画。興行収入138億円、大ヒット漫画の前の物語
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.9, '#04040a');
    SCR5.material.color.setHSL(0.06 + Math.sin(t) * 0.02, 0.5, 0.65 + Math.sin(t * 3) * 0.05);
    N21.position.set(EX, 3.0, -7.4); N21.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(0.4, 0.2, u), lerp(2.4, 2.3, u), lerp(2.6, 1.6, u), EX, 2.4, -7.6, 58); }
  else { const c = t - 4.3; S.aim(COINX, -3); S.hemi.intensity = 0.3; S.key.intensity = 0.2; S.darken(0.85, '#04040a');
    COINS5.forEach((cn, i) => cn.visible = i < 8 + c * 14);
    N138.position.set(COINX, 1.35, -3); N138.userData.pop((c - 1.2) / 0.3);
    const v = ease(clamp(c / 4.7)); look(COINX + lerp(0.4, 0.2, v), lerp(1.8, 1.7, v), lerp(1.8, 1.0, v), COINX, 0.7, -3, 56); }
  pin(t2021, 1.05); pin(tHit, 1.05);
  t2021.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2021.visible = false; tHit.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCurse(t) { // 6段目 42〜49（決め手）：取り憑いているのは、幼なじみの怨霊。目隠しをした、最強の先生
  base(); lift(0);
  const late = t > 3.3;
  if (!late) { S.aim(FX, -4); S.hemi.intensity = 0.4; S.key.intensity = 0.4; S.darken(0.8, '#05030a');
    const a = ease(clamp(t / 2.4)); SHADE6.getObjectByName('arm-1').rotation.z = -0.3 - a * 0.9; SHADE6.getObjectByName('arm1').rotation.z = 0.3 + a * 0.9; SHADE6.position.z = -5 + a * 0.8; wisps(SHADE6, t);
    BOY6.userData.arms[1].rotation.x = -0.6; RING6.visible = false;
    const u = ease(t / 3.3); look(FX + lerp(1.2, 0.8, u), lerp(1.8, 2.2, u), lerp(3.6, 3.0, u), FX, 2.6, -4, 62); }
  else { const c = t - 3.3; S.aim(TEACHX, -4); S.hemi.intensity = 0.6; S.key.intensity = 0.6; S.darken(0.7, '#05030a');
    TEACH6.userData.arms[0].rotation.x = -1.57; TEACH6.userData.arms[1].rotation.x = 0;
    STOP6.position.set(TEACHX + 0.3, 1.45, -2.9); STOP6.scale.set(0.12, 0.9 + Math.sin(c * 6) * 0.08, 0.9 + Math.sin(c * 6) * 0.08);
    SHADE6B.position.x = TEACHX - 2.4 - ease(clamp(c / 0.8)) * 0.3; wisps(SHADE6B, c);
    const v = ease(clamp(c / 3.6)); look(TEACHX + lerp(3.6, 3.2, v), lerp(2.2, 2.1, v), lerp(1.4, 0.8, v), TEACHX + 0.2, 1.8, -3.2, 58); }
  pin(tCurse, 1.05); pin(tTeach, 1.05);
  if (!late) tCurse.userData.pop((t - 0.3) / 0.35); else tTeach.userData.pop((t - 3.4) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（夕方の路地に戻る）
  shotAlley(6.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotAlley(t, 0) },
  { a: 9, b: 17, f: shotRoom },
  { a: 17, b: 25, f: shotSchool },
  { a: 25, b: 33, f: shotClass },
  { a: 33, b: 42, f: shotFilm },
  { a: 42, b: 49, f: shotCurse },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.4, 4.6, '少年の後ろに、<br>大きな黒い影。'],
  [4.6, 9.0, '影は、片時も<br>少年から離れない。'],
  [9.2, 13.2, '主人公は、<br>高校生の男の子。'],
  [13.2, 17.0, '幼い頃、大切な人を<br>事故で亡くした。'],
  [17.2, 21.0, '山奥の、<br>ふしぎな学校に入学。'],
  [21.0, 25.0, '学ぶのは、<br>怪物をはらう術。'],
  [25.2, 29.0, '同級生には、<br>しゃべるパンダもいる。'],
  [29.0, 33.0, '敵は、12月24日に<br>大事件を起こすと宣言。'],
  [33.2, 37.4, '2021年公開、<br>日本のアニメ映画。'],
  [37.4, 41.8, '興行収入138億円、<br>大ヒット漫画の前の物語。'],
  [42.2, 45.6, '取り憑いているのは、<br>幼なじみの怨霊。'],
  [45.6, 49.0, '目隠しをした、<br>最強の先生。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>劇場版 呪術廻戦 0。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q241', v2: true, answer: '劇場版 呪術廻戦 0',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'mystery', seed: 24110,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.4, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 26.6, 29.4, 30.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.1, 'drone', 0.45], [0.3, 'whoosh'], [2.4, 'poof', 0.4], [4.6, 'whoosh'], [9.0, 'whoosh'], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.4, 'whoosh'], [22.0, 'poof', 0.4], [25.0, 'whoosh'], [26.6, 'bubble'], [29.4, 'whoosh'], [30.4, 'meter', 0.4], [33.0, 'whoosh'], [37.6, 'whoosh'], [38.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.2, 'poof', 0.5], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '劇場版 呪術廻戦 0': 'げきじょうばん じゅじゅつかいせん ゼロ', '少年の後ろ': 'しょうねんのうしろ', '大きな黒い影': 'おおきなくろいかげ', '影は': 'かげは', '片時も': 'かたときも', '離れない': 'はなれない', '主人公': 'しゅじんこう', '高校生の男の子': 'こうこうせいのおとこのこ', '幼い頃': 'おさないころ', '大切な人': 'たいせつなひと', '事故で亡くした': 'じこでなくした', '山奥': 'やまおく', '学校に入学': 'がっこうににゅうがく', '学ぶ': 'まなぶ', '怪物をはらう術': 'かいぶつをはらうすべ', '同級生': 'どうきゅうせい', '12月24日': 'じゅうにがつにじゅうよっか', '大事件を起こす': 'だいじけんをおこす', '宣言': 'せんげん', '敵': 'てき', '2021年公開': 'にせんにじゅういちねんこうかい', '日本のアニメ映画': 'にほんのアニメえいが', '興行収入138億円': 'こうぎょうしゅうにゅう ひゃくさんじゅうはちおくえん', '大ヒット漫画': 'だいヒットまんが', '前の物語': 'まえのものがたり', '取り憑いている': 'とりついている', '幼なじみの怨霊': 'おさななじみのおんりょう', '目隠し': 'めかくし', '最強の先生': 'さいきょうのせんせい', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n少年の後ろに、大きな黒い影。影は、片時も少年から離れない。主人公は、高校生の男の子。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'FOD', 'Hulu', '日本のアニメ', 'アニメ映画'],
  },
});
applyQuizCards({ answer: '劇場版<br>呪術廻戦 0', info: 'FOD・Hulu｜アニメ映画・105分', answerSize: 120 });
