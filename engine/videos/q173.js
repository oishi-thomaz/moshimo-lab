import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #173 マッドマックス 怒りのデス・ロード（映画・アメリカ・2015年製作・120分。Prime Video・U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/matsudomatsukusu-nu-rinodesurodo（サブスクリプション：Netflix・Amazon Prime Video・Hulu・U-NEXT ほか。
//   FOD はレンタルだけ）で2026/12/01確認。Filmarks 4.0・レビュー173,283件 filmarks.com/movies/56770）
// 確かめた事実（2026/12/01）：
//   ・公式サイト wwws.warnerbros.co.jp/madmaxfuryroad ：石油も、そして水も尽きかけた世界。主人公は、愛する家族を奪われ、本能だけで生きながらえている元・警官。
//     資源を独占し、恐怖と暴力で民衆を支配するジョーの軍団に捕われた主人公は、反逆を企てるジョーの右腕の女性、配下の全身白塗りの男と共に、
//     奴隷として捕われた美女たちを引き連れ、自由への逃走を開始する。凄まじい追跡、炸裂するバトル。（サイトに Mad Cars の紹介あり）
//   ・映画.com eiga.com/movie/78097 ：2015年製作／120分／R15+／アメリカ。シリーズ第4作で、85年以来30年ぶりの新作。砂漠を支配する凶悪な軍団に捕らえられる。
//     女戦士らが現れ、反乱を計画する彼らと力をあわせ、自由への逃走を開始する。第88回アカデミー賞で編集・美術・衣装デザイン・音響編集・録音・メイクアップ＆
//     ヘアスタイリングの合計6部門で受賞
// 構成（ヒント6段）：1 砂ぼこりの荒野、男が追われている・軍団に捕まってしまう → 2 主人公は、家族を奪われた元警官・本能だけで、生きのびてきた
//   → 3 石油も水も、尽きかけた世界・資源をにぎる支配者が、恐怖で人々を従える → 4 支配者の右腕の女戦士が、反逆をくわだてる・捕らわれた女性たちを連れて、自由への逃走
//   → 5 2015年の、アメリカ映画・30年ぶりのシリーズ新作、アカデミー賞6部門 → 6 決め手：仲間になるのは、全身白塗りの男・砂漠を爆走する、改造車の大追跡
// 結末・逃走の行き先は言わない。登場人物の名前は出さない。俳優の顔・ポスター・ロゴ・支配者のマスクや車の有名なデザイン（火を噴くギター・巨大なタンクローリーの形）は使わない。
// 有名な場面の構図（砂嵐に突っ込む・ポールで飛び移る）はなぞらない。人は汎用の3D
const S = quizStage({ bg: '#d89a5a', floor: '#c88a50', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(17310);

const MAX = { skin: '#d8a880', hair: '#3a2a1a', shirt: '#3a3028', pants: '#2a2420' };
const WAR = { skin: '#e8b090', hair: '#1a1410', shirt: '#4a4038', pants: '#3a3028', bald: true };
const WHITE = { skin: '#eeeae4', hair: '#eeeae4', shirt: '#eeeae4', pants: '#2a2420', bald: true };
const CREW = { skin: '#26221e', hair: '#1a1410', shirt: '#2a2622', pants: '#1e1a16', bald: true };
const FUR = { skin: '#e0b090', hair: '#2a2018', shirt: '#4a3a2e', pants: '#2e2620' };
const WOMEN = [{ skin: '#f1d0b0', hair: '#c8a060', shirt: '#e8e4da', pants: '#e8e4da', long: true, skirt: true }, { skin: '#d8a070', hair: '#1a1410', shirt: '#e8e4da', pants: '#e8e4da', long: true, skirt: true }, { skin: '#f4d3b5', hair: '#8a5a2a', shirt: '#e8e4da', pants: '#e8e4da', long: true, skirt: true }];
const PEOPLE = [{ skin: '#c8956a', hair: '#3a2a1a', shirt: '#8a7a60', pants: '#5a4a38' }, { skin: '#d8a880', hair: '#5a4030', shirt: '#7a6a50', pants: '#4a3a2a', long: true, skirt: true }, { skin: '#b88060', hair: '#1a1410', shirt: '#9a8a70', pants: '#5a4a38' }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function dune(x, z, r, h, c = '#d8a060') { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(c)); m.scale.y = h / r; m.position.set(x, 0, z); qs.add(m); return m; }
function car(col = '#6a5a4a', spikes = true) { const g = new THREE.Group(); const b = box(1.6, 0.5, 3.0, mat(col)); b.position.y = 0.55; g.add(b); const cab = box(1.2, 0.45, 1.0, mat('#3a3430')); cab.position.set(0, 1.0, -0.4); g.add(cab);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 12), mat('#1a1a1a')); w.rotation.z = Math.PI / 2; w.position.set(sx * 0.85, 0.38, sz * 1.0); g.add(w); }
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 8), mat('#8a8a8a')); pipe.position.set(0.55, 1.2, 1.1); g.add(pipe);
  if (spikes) for (let i = 0; i < 4; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.35, 6), mat('#9a9a9a')); sp.rotation.x = Math.PI / 2; sp.position.set(-0.6 + i * 0.4, 0.6, 1.65); g.add(sp); }
  qs.add(g); return g; }
const DUST = []; for (let i = 0; i < 40; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.3 + R() * 0.3, 6, 4), gl('#e0b880', 0.5)); d.visible = false; qs.add(d); DUST.push(d); }
function dust(n0, x, z, t, spread = 2) { for (let i = 0; i < 10; i++) { const d = DUST[n0 + i]; d.visible = true; const a = (t * 0.8 + i * 0.1) % 1; d.position.set(x + (R() - 0.5) * 0.1 + Math.sin(i * 2.3) * spread * a, 0.3 + a * 1.2, z + a * 3 + Math.cos(i) * 0.4); d.scale.setScalar(0.6 + a * 1.4); d.material.opacity = 0.5 * (1 - a); } }

// ---------- 1段目. 砂ぼこりの荒野（x=20）。走って逃げる男、うしろからトゲのついた車 → 黒い男たちに囲まれる ----------
const AX = 20;
{ const fl = box(40, 0.04, 40, mat('#d09658')); fl.position.set(AX, 0.02, -10); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ color: '#f0b070', fog: false })); sky.position.set(AX, 16, -60); qs.add(sky); }
for (let i = 0; i < 6; i++) dune(AX - 18 + i * 7, -26 - (i % 2) * 5, 6 + R() * 3, 2 + R() * 1.5);
const MAX1 = person(MAX, AX, -4, 0);
const CARS1 = [car('#6a5a4a'), car('#5a4a3a')];
const CREW1 = [0, 1, 2, 3].map(i => person(CREW, AX, -4, 0));
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tChase = tag('砂ぼこりの荒野、男が追われている', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tChase);
const tCaught = tag('軍団に、捕まってしまう', { size: 52, w: 760, bg: '#e24050', sx: 1.8 }); qs.add(tCaught);

// ---------- 2段目. 夜の荒野（x=60）。こわれた車のそばで火を見つめる男。砂に落ちた警官の帽子、家族の写真 ----------
const BX = 60;
{ const fl = box(30, 0.04, 30, mat('#6a5040')); fl.position.set(BX, 0.02, -8); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(50, 40), new THREE.MeshBasicMaterial({ color: '#1a2038', fog: false })); sky.position.set(BX, 16, -50); qs.add(sky);
  for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); s.position.set(BX - 24 + R() * 48, 10 + R() * 22, -49); qs.add(s); } }
const WRECK2 = car('#4a3e34', false); WRECK2.position.set(BX + 2.4, 0, -6); WRECK2.rotation.set(0, 0.6, 0.1);
const FIRE2 = new THREE.Group(); { for (let i = 0; i < 5; i++) { const lg = box(0.08, 0.08, 0.7, mat('#4a3020')); lg.rotation.y = i * 0.6; lg.position.y = 0.05; FIRE2.add(lg); }
  const f1 = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.7, 8), gl('#ff9a3a')); f1.position.y = 0.4; FIRE2.add(f1); const f2 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 8), gl('#ffe070')); f2.position.y = 0.35; FIRE2.add(f2); FIRE2.userData.f = [f1, f2]; }
FIRE2.position.set(BX, 0, -4); qs.add(FIRE2);
{ const cl = box(2, 30, 90, mat('#1a1820')); cl.position.set(BX - 14, 15, -30); qs.add(cl); }
const FL2 = new THREE.PointLight('#ff9a4a', 3, 9); FL2.position.set(BX, 1.0, -4); qs.add(FL2);
const MAX2 = person(MAX, BX - 1.2, -4.2, 1.3); MAX2.userData.legs.forEach(l => l.rotation.x = -1.5); MAX2.position.y = -0.55; MAX2.userData.arms.forEach(a => a.rotation.x = -0.9);
const CAP2 = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.14, 16), mat('#22263a')); CAP2.add(c); const v = box(0.3, 0.02, 0.16, mat('#14161c')); v.position.set(0, -0.06, 0.2); CAP2.add(v); const b = box(0.1, 0.08, 0.02, mat('#c8a040')); b.position.set(0, 0.02, 0.21); CAP2.add(b); }
CAP2.position.set(BX - 0.4, 0.1, -3.0); CAP2.rotation.set(0.2, 0.5, 0.1); qs.add(CAP2);
const PHOTO2 = new THREE.Group(); { const f = box(0.5, 0.36, 0.02, mat('#c8b090')); PHOTO2.add(f); const hs = [[-0.12, 0.04, 0.07, '#5a4030'], [0.02, 0.06, 0.07, '#8a5a2a'], [0.14, 0.0, 0.05, '#6a4a30']]; hs.forEach(([x, y, r, c]) => { const h = new THREE.Mesh(new THREE.CircleGeometry(r, 12), mat(c)); h.position.set(x, y, 0.015); PHOTO2.add(h); }); }
qs.add(PHOTO2);
const tCop = tag('主人公は、家族を奪われた元警官', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tCop);
const tLive = tag('本能だけで、生きのびてきた', { size: 48, w: 820, bg: '#e24050', sx: 1.85 }); qs.add(tLive);

// ---------- 3段目. 岩山のとりで（x=110）。高い岩のてっぺんから流れ落ちる水、下で手を伸ばす人々 → 岩の上に立つ白い服の支配者 ----------
const CX = 110;
{ const fl = box(30, 0.04, 30, mat('#c08850')); fl.position.set(CX, 0.02, -8); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(50, 40), new THREE.MeshBasicMaterial({ color: '#f0b878', fog: false })); sky.position.set(CX, 16, -55); qs.add(sky); }
const ROCK3 = new THREE.Group(); { const r1 = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.2, 12, 9), mat('#8a6a4a')); r1.position.y = 6; ROCK3.add(r1); const r2 = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3.0, 9, 8), mat('#7a5c40')); r2.position.set(-6, 4.5, -2); ROCK3.add(r2);
  const r3 = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.0, 10, 8), mat('#7e6044')); r3.position.set(6, 5, -2); ROCK3.add(r3); const ledge = box(3.0, 0.3, 1.6, mat('#6a5038')); ledge.position.set(0, 9.0, 3.4); ROCK3.add(ledge);
  for (let i = 0; i < 4; i++) { const g = box(0.12, 6, 0.12, mat('#5a5a5a')); g.position.set(-2.6 + i * 0.4, 9, 3.2); g.rotation.z = 0.1; ROCK3.add(g); } }
ROCK3.position.set(CX, 0, -12); qs.add(ROCK3);
const WATER3 = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 8.6, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#7ac8f0', transparent: true, opacity: 0.8 })); WATER3.position.set(CX + 0.6, 4.4, -8.4); qs.add(WATER3);
const POOL3 = new THREE.Mesh(new THREE.CircleGeometry(1.2, 20), gl('#7ac8f0')); POOL3.rotation.x = -Math.PI / 2; POOL3.position.set(CX + 0.6, 0.05, -8.2); qs.add(POOL3);
const CROWD3 = []; for (let i = 0; i < 12; i++) { const p = person(PEOPLE[i % 3], CX - 3 + (i % 6) * 1.2 + R() * 0.3, -5.6 + Math.floor(i / 6) * 1.2, Math.PI); CROWD3.push(p); }
const BOSS3 = person({ skin: '#eae6e0', hair: '#eae6e0', shirt: '#eae6e0', pants: '#8a8070', bald: true, scale: 1.4 }, CX, -8.6, 0, 9.15);
const tDry = tag('石油も水も、尽きかけた世界', { size: 48, w: 820, bg: '#14161c', sx: 1.85 }); qs.add(tDry);
const tRule = tag('資源をにぎる支配者が、恐怖で人々を従える', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tRule);

// ---------- 4段目. 荒野を行く大きなトラック（x=160）。片腕が機械の女戦士がハンドルをにぎり、白い服の女性たちが乗り込む ----------
const DX = 160;
{ const fl = box(30, 0.04, 30, mat('#cc9254')); fl.position.set(DX, 0.02, -8); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(50, 40), new THREE.MeshBasicMaterial({ color: '#f0b070', fog: false })); sky.position.set(DX, 16, -55); qs.add(sky); }
for (let i = 0; i < 5; i++) dune(DX - 14 + i * 7, -24 - (i % 2) * 4, 6 + R() * 2, 2 + R());
const TRUCK4 = new THREE.Group(); { const cab = box(2.2, 1.8, 2.0, mat('#3a3a40')); cab.position.set(0, 1.5, 2.6); TRUCK4.add(cab); const ws = box(1.8, 0.6, 0.04, gl('#9ab8c8')); ws.position.set(0, 2.0, 3.62); TRUCK4.add(ws);
  const bed = box(2.4, 0.4, 6.0, mat('#4a4038')); bed.position.set(0, 0.8, -1.6); TRUCK4.add(bed); const tank = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.4, 4.4), mat('#8a7a5a')); tank.position.set(0, 1.7, -1.8); TRUCK4.add(tank);
  for (const sx of [-1, 1]) for (const sz of [-3.6, -2.2, -0.8, 2.6]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 14), mat('#1a1a1a')); w.rotation.z = Math.PI / 2; w.position.set(sx * 1.25, 0.55, sz); TRUCK4.add(w); }
  const hatch = box(0.9, 0.08, 0.9, mat('#5a5040')); hatch.position.set(0, 2.44, -1.4); TRUCK4.add(hatch); }
TRUCK4.position.set(DX, 0, -4); qs.add(TRUCK4);
const FUR4 = person(FUR, DX - 1.6, -1.4, 0.6);
{ const arm = FUR4.userData.arms[0]; arm.children[0].material = mat('#7a7a80'); arm.children[1].material = mat('#5a5a60'); }
const WOMEN4 = WOMEN.map((o, i) => person(o, DX - 2.0 - i * 0.7, -3.4 - i * 0.6, Math.PI / 2));
const tRebel = tag('支配者の右腕の女戦士が、反逆をくわだてる', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tRebel);
const tRun = tag('捕らわれた女性たちを連れて、自由への逃走', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tRun);

// ---------- 5段目. 夜の居間のテレビ（x=210）。光る画面の前に、金色のトロフィーが6つ ----------
const EX = 210;
{ const fl = box(8, 0.04, 7, mat('#3a3430')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(8, 3.6, 0.2, mat('#2e2a34')); wl.position.set(EX, 1.8, -5.2); qs.add(wl);
  for (const s of [-1, 1]) { const sw = box(0.2, 3.6, 7, mat('#2a2630')); sw.position.set(EX + s * 4, 1.8, -2); qs.add(sw); }
  const sofa = box(2.6, 0.5, 0.9, mat('#5a3a2a')); sofa.position.set(EX, 0.3, -0.4); qs.add(sofa); }
const TV5 = box(2.6, 1.5, 0.12, mat('#121214')); TV5.position.set(EX, 1.6, -4.9); qs.add(TV5);
const SCR5 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.32), new THREE.MeshBasicMaterial({ color: '#d88a4a' })); SCR5.position.set(EX, 1.6, -4.83); qs.add(SCR5);
const STAND5 = box(2.2, 0.6, 0.5, mat('#4a3a2e')); STAND5.position.set(EX, 0.3, -4.8); qs.add(STAND5);
const L5 = new THREE.PointLight('#ffb070', 3, 8); L5.position.set(EX, 1.6, -3.8); qs.add(L5);
function trophy() { const g = new THREE.Group(); const gold = gl('#e6b450'); const base = box(0.22, 0.08, 0.22, mat('#3a3a40')); g.add(base); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.2, 8), gold); st.position.y = 0.14; g.add(st);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.06, 0.2, 12), gold); cup.position.y = 0.34; g.add(cup); for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 6, 10), gold); h.position.set(s * 0.15, 0.36, 0); h.rotation.y = Math.PI / 2; g.add(h); } return g; }
const TROPH5 = []; for (let i = 0; i < 6; i++) { const tr = trophy(); tr.position.set(EX - 1.25 + i * 0.5, 2.3, -3.6); tr.scale.setScalar(1.4); qs.add(tr); TROPH5.push(tr); }
const N30 = tag('30', { size: 96, w: 200, h: 160, bg: '#e6b450', color: '#14161c', sx: 0.6 }); qs.add(N30);
const t2015 = tag('2015年の、アメリカ映画', { size: 52, w: 740, bg: '#e6b450', color: '#14161c', sx: 1.75 }); qs.add(t2015);
const tOscar = tag('30年ぶりのシリーズ新作、アカデミー賞6部門', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tOscar);

// ---------- 6段目. 砂漠を走る車の列（x=260）。荷台に乗った全身白い男 → 砂煙をあげて追ってくる改造車の群れ ----------
const FX = 260;
{ const fl = box(60, 0.04, 40, mat('#d09658')); fl.position.set(FX, 0.02, -10); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(50, 40), new THREE.MeshBasicMaterial({ color: '#f0a860', fog: false })); sky.position.set(FX, 16, -60); qs.add(sky); }
for (let i = 0; i < 5; i++) dune(FX - 14 + i * 7, -28 - (i % 2) * 4, 6 + R() * 2, 2 + R());
const CAR6 = car('#7a6a50'); CAR6.position.set(FX, 0, -3);
const WHITE6 = person(WHITE, FX, -3.4, 0, 0.8);
const PACK6 = [0, 1, 2, 3, 4].map(i => car(['#5a4a3a', '#6a5040', '#4a4440', '#6a5a4a', '#5a4a3a'][i]));
const tWhite = tag('仲間になるのは、全身白塗りの男', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tWhite);
const tCars = tag('砂漠を爆走する、改造車の大追跡', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(tCars);

// ---------- shots ----------
const ALL = [tChase, tCaught, tCop, tLive, tDry, tRule, tRebel, tRun, t2015, tOscar, tWhite, tCars, Q1, N30];
function base() { S.reset(); ALL.forEach(x => x.visible = false); DUST.forEach(d => d.visible = false); }

function shotChase(t, quiz = 0) { // 1段目 0〜9：砂ぼこりの荒野、男が追われている。軍団に、捕まってしまう（0秒目がサムネ）
  base(); S.aim(AX, -4); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 1.0;
  const caught = !quiz && t > 4.6;
  if (!caught) { const k = quiz ? 2.0 : t; const mz = -7 + k * 0.7; MAX1.position.set(AX - 0.3 + Math.sin(k * 0.6) * 0.3, 0, mz); MAX1.rotation.y = 0; poseWalk(MAX1, k * 9, 1.3);
    CARS1.forEach((c, i) => { c.visible = true; c.position.set(AX - 1.6 + i * 3.2, 0, mz - 6.5 + k * 0.5 - i * 1.6); c.rotation.y = (i ? -0.15 : 0.15); c.position.y = Math.abs(Math.sin(k * 7 + i)) * 0.06; }); CREW1.forEach(p => p.visible = false);
    dust(0, CARS1[0].position.x, CARS1[0].position.z - 2.2, k); dust(10, CARS1[1].position.x, CARS1[1].position.z - 2.2, k + 0.3); }
  else { const k = ease(clamp((t - 4.6) / 1.4)); MAX1.position.set(AX, 0, -5.2); MAX1.rotation.y = 0.4; poseWalk(MAX1, 0, 0); MAX1.userData.arms.forEach(a => a.rotation.x = -2.8 * k);
    CARS1.forEach((c, i) => { c.position.set(AX - 3.0 + i * 5.0, 0, -9.0); c.rotation.y = (i ? -0.5 : 0.5); });
    CREW1.forEach((p, i) => { p.visible = true; const a = i * Math.PI / 2 + 0.4; const r = lerp(3.2, 1.3, k); p.position.set(AX + Math.cos(a) * r, 0, -5.2 + Math.sin(a) * r); p.rotation.y = Math.atan2(AX - p.position.x, -5.2 - p.position.z); if (k < 1) poseWalk(p, t * 6 + i, 0.6); }); }
  Q1.position.set(AX - 0.3, 2.5, -5.6); Q1.userData.pop(0);
  const u = ease(t / 9);
  if (!caught) { const mz = -7 + (quiz ? 2.0 : t) * 0.7; look(AX + 1.4, lerp(1.5, 1.7, u), mz + 4.2, AX - 0.2, 1.0, mz - 3.0, 60); }
  else { const v = ease(clamp((t - 4.6) / 4.4)); look(AX + lerp(3.6, 3.2, v), lerp(2.6, 2.4, v), lerp(-1.0, -1.4, v), AX, 0.9, -5.2, 60); }
  pin(tChase, 1.05); pin(tCaught, 1.05);
  if (!quiz) { tChase.userData.pop((t - 1.6) / 0.35); if (t > 5.2) tChase.visible = false; tCaught.userData.pop((t - 5.5) / 0.35); }
  return qs;
}
function shotNight(t) { // 2段目 9〜17：主人公は、家族を奪われた元警官。本能だけで、生きのびてきた
  base(); S.aim(BX, -4); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.85, '#0a0c18');
  FIRE2.userData.f.forEach((f, i) => { f.scale.y = 1 + Math.sin(t * 11 + i) * 0.25; }); FL2.intensity = 3 + Math.sin(t * 13) * 0.6;
  MAX2.updateMatrixWorld(); MAX2.userData.arms[1].localToWorld(PHOTO2.position.set(0, -0.66, 0.16)); PHOTO2.lookAt(cam.position);
  const ph = t < 4.3; PHOTO2.visible = ph;
  const u = ease(t / 8);
  if (ph) look(BX + lerp(0.5, 0.3, u), lerp(1.4, 1.3, u), lerp(-1.4, -1.8, u), BX - 0.9, 0.7, -4.3, 56);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(1.8, 1.4, v), lerp(1.7, 1.6, v), lerp(0.2, -0.4, v), BX - 0.4, 0.6, -4.2, 58); }
  pin(tCop, 1.05); pin(tLive, 1.05);
  tCop.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tCop.visible = false; tLive.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRock(t) { // 3段目 17〜25：石油も水も、尽きかけた世界。資源をにぎる支配者が、恐怖で人々を従える
  base(); S.aim(CX, -8); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.9;
  const fl = t < 3.0 || t > 4.3; WATER3.visible = fl; WATER3.scale.x = WATER3.scale.z = 0.9 + Math.sin(t * 9) * 0.1;
  CROWD3.forEach((p, i) => { p.userData.arms.forEach((a, j) => a.rotation.x = -2.4 - Math.max(0, Math.sin(t * 4 + i + j)) * 0.5); p.position.y = Math.abs(Math.sin(t * 3 + i)) * 0.04; });
  BOSS3.userData.arms.forEach((a, j) => a.rotation.z = (j ? 1 : -1) * (t > 4.3 ? 1.2 : 0.2));
  const u = ease(t / 8);
  if (t < 4.3) look(CX + lerp(-1.0, 0.0, u), lerp(1.6, 2.0, u), lerp(1.6, 0.6, u), CX + 0.4, 3.0, -8, 62);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(2.2, 1.6, v), lerp(3.6, 4.6, v), lerp(0.4, -0.4, v), CX, 9.6, -8.6, 60); }
  pin(tDry, 1.05); pin(tRule, 1.05);
  tDry.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tDry.visible = false; tRule.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTruck(t) { // 4段目 25〜33：支配者の右腕の女戦士が、反逆をくわだてる。捕らわれた女性たちを連れて、自由への逃走
  base(); S.aim(DX, -4); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.9;
  const go = t > 4.3;
  if (!go) { TRUCK4.position.z = -4; FUR4.position.set(DX - 1.6, 0, -1.4); FUR4.rotation.y = 0.6; FUR4.userData.head.rotation.y = Math.sin(t * 1.5) * 0.4; WOMEN4.forEach(w => w.visible = false); }
  else { const k = t - 4.3; TRUCK4.position.z = -4 + k * 1.2; TRUCK4.position.y = Math.abs(Math.sin(k * 8)) * 0.04;
    FUR4.position.set(DX - 0.5, 1.15, -1.4 + k * 1.2); FUR4.rotation.y = 0; WOMEN4.forEach((w, i) => { w.visible = true; w.position.set(DX - 0.5 + i * 0.5, 1.0, -3.8 + k * 1.2 - i * 0.2); w.rotation.y = 0; });
    dust(0, DX - 1.2, -8 + k * 1.2, t); dust(10, DX + 1.2, -8 + k * 1.2, t + 0.4); }
  const u = ease(t / 8);
  if (!go) look(DX + lerp(-4.4, -4.0, u), lerp(1.6, 1.7, u), lerp(1.4, 1.0, u), DX - 1.2, 1.4, -2.2, 58);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(DX + lerp(-6.0, -5.6, v), lerp(3.6, 3.8, v), lerp(4.0, 6.0, v), DX, 1.6, lerp(-1.6, 1.0, v), 58); }
  pin(tRebel, 1.05); pin(tRun, 1.05);
  tRebel.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tRebel.visible = false; tRun.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2015年の、アメリカ映画。30年ぶりのシリーズ新作、アカデミー賞6部門
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.85, '#020204');
  SCR5.material.color.setHSL(0.07, 0.6, 0.5 + Math.sin(t * 3.1) * 0.08); L5.intensity = 3 + Math.sin(t * 3.1) * 0.6;
  TROPH5.forEach((tr, i) => { tr.visible = t > 4.3; tr.scale.setScalar(1.4 * ease(clamp((t - 4.5 - i * 0.18) / 0.3))); tr.rotation.y = t * 0.8; });
  N30.position.set(EX, 2.3, -3.4); N30.userData.pop((t - 1.6) / 0.3); if (t > 4.3) N30.visible = false;
  const u = ease(t / 9);
  look(EX + lerp(-0.3, 0.3, u), lerp(1.9, 1.9, u), lerp(1.8, 0.8, u), EX, 2.0, -4.8, 62);
  pin(t2015, 1.05); pin(tOscar, 1.05);
  t2015.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2015.visible = false; tOscar.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotPack(t) { // 6段目 42〜49（決め手）：仲間になるのは、全身白塗りの男。砂漠を爆走する、改造車の大追跡
  base(); S.aim(FX, -4); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 1.0;
  const wh = t < 3.6; const k = t * 2.0;
  CAR6.position.set(FX, Math.abs(Math.sin(k * 4)) * 0.05, -3 + (wh ? 0 : (t - 3.6) * 1.0)); WHITE6.position.set(FX, 1.1 + CAR6.position.y, CAR6.position.z - 0.6); WHITE6.userData.arms.forEach((a, i) => a.rotation.x = -2.6 + Math.sin(t * 6 + i) * 0.3);
  PACK6.forEach((c, i) => { c.visible = !wh; c.position.set(FX - 5 + i * 2.5, Math.abs(Math.sin(k * 4 + i)) * 0.06, -12 + (t - 3.6) * 2.2 - (i % 2) * 2.4); });
  if (!wh) PACK6.forEach((c, i) => i < 4 && dust(i * 10, c.position.x, c.position.z + 1.4, t + i * 0.2, 1.4));
  const u = ease(t / 7);
  if (wh) look(FX + lerp(2.6, 2.2, u), lerp(1.9, 2.0, u), lerp(1.0, 0.4, u), FX, 2.1, -3.8, 58);
  else { const v = ease(clamp((t - 3.6) / 3.4)); look(FX + lerp(1.2, 0.8, v), lerp(3.0, 3.2, v), lerp(2.6, 3.4, v), FX - 0.6, 0.9, -8, 60); }
  pin(tWhite, 1.05); pin(tCars, 1.05);
  if (wh) tWhite.userData.pop((t - 0.3) / 0.35); else tCars.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（荒野に戻る）
  shotChase(2.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotChase(t, 0) },
  { a: 9, b: 17, f: shotNight },
  { a: 17, b: 25, f: shotRock },
  { a: 25, b: 33, f: shotTruck },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotPack },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, '砂ぼこりの荒野、<br>男が追われている。'],
  [5.6, 9.0, '軍団に、<br>捕まってしまう。'],
  [9.2, 13.2, '主人公は、<br>家族を奪われた元警官。'],
  [13.2, 17.0, '本能だけで、<br>生きのびてきた。'],
  [17.2, 21.0, '石油も水も、<br>尽きかけた世界。'],
  [21.0, 25.0, '資源をにぎる支配者が、<br>恐怖で人々を従える。'],
  [25.2, 29.0, '支配者の右腕の女戦士が、<br>反逆をくわだてる。'],
  [29.0, 33.0, '捕らわれた女性たちを連れて、<br>自由への逃走。'],
  [33.2, 37.4, '2015年の、<br>アメリカ映画。'],
  [37.4, 41.8, '30年ぶりのシリーズ新作。<br>アカデミー賞6部門。'],
  [42.2, 45.4, '仲間になるのは、<br>全身白塗りの男。'],
  [45.4, 49.0, '砂漠を爆走する、<br>改造車の大追跡。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、マッドマックス<br>怒りのデス・ロード。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q173', v2: true, answer: 'マッドマックス 怒りのデス・ロード',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 17310,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 0.8, 5.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.8, 'drone', 0.4], [5.6, 'whoosh'], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'drone', 0.4], [25.0, 'whoosh'], [29.2, 'whoosh'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'マッドマックス怒りのデス・ロード': 'マッドマックス、いかりのデスロード', '砂ぼこり': 'すなぼこり', '荒野': 'こうや', '追われている': 'おわれている', '軍団': 'ぐんだん', '捕まって': 'つかまって', '主人公': 'しゅじんこう', '家族': 'かぞく', '奪われた': 'うばわれた', '元警官': 'もとけいかん', '本能': 'ほんのう', '生きのびて': 'いきのびて', '石油': 'せきゆ', '水も': 'みずも', '尽きかけた': 'つきかけた', '世界': 'せかい', '資源': 'しげん', '支配者': 'しはいしゃ', '恐怖': 'きょうふ', '人々': 'ひとびと', '従える': 'したがえる', '右腕': 'みぎうで', '女戦士': 'おんなせんし', '反逆': 'はんぎゃく', '捕らわれた': 'とらわれた', '女性': 'じょせい', '連れて': 'つれて', '自由': 'じゆう', '逃走': 'とうそう', '2015年': 'にせんじゅうごねん', 'アメリカ映画': 'アメリカえいが', '30年ぶり': 'さんじゅうねんぶり', '新作': 'しんさく', '6部門': 'ろくぶもん', '仲間': 'なかま', '全身白塗り': 'ぜんしんしろぬり', '男': 'おとこ', '砂漠': 'さばく', '爆走': 'ばくそう', '改造車': 'かいぞうしゃ', '大追跡': 'だいついせき', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n砂ぼこりの荒野、男が追われている。軍団に、捕まってしまう。主人公は、家族を奪われた元警官。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', 'U-NEXT', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'マッドマックス<br>怒りのデス・ロード', info: 'Prime Video・U-NEXT｜映画・120分', answerSize: 100 });
