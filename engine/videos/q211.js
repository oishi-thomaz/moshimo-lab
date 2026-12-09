import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #211 アルマゲドン（映画・アメリカ・1998年・150分。Disney+・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/arumagedon（定額制：Disney Plus・Hulu）で2026/12/09確認。
//   Filmarks 3.9・レビュー127,206件 filmarks.com/movies/36395（上映日 1998年12月12日・アメリカ・150分））
// 確かめた事実（2026/12/09）：
//   ・Filmarks filmarks.com/movies/36395 ：マイケル・ベイ監督、ブルース・ウィリス主演。テキサス州に匹敵するほどの小惑星の接近に際し、
//     地球滅亡の危機を救うために立ち上がった14人の男たちの活躍を描く
//   ・ja.wikipedia.org アルマゲドン (映画)：1998年のアメリカ合衆国のSF映画。マイケル・ベイ製作・監督。流星雨がアメリカ東海岸などに降り注ぎ、ニューヨークなどの都市に壊滅的打撃。
//     テキサス州ほどの小惑星が地球に向かっており約18日後に直撃する。小惑星の深部まで穴を掘り、内部で核爆弾を炸裂させて軌道を変える計画。
//     「穴掘りのプロ」石油採掘のスペシャリストたちが召集される。リーダーは石油会社の社長。娘は部下と交際しており、父は結婚に反対している。
//     2機のスペースシャトルで小惑星へ向かう
// 構成（ヒント6段）：1 空から、光る石が降ってきた・街が、まるごと大きな被害に → 2 主人公は、石油を掘るベテランの親方・ある日突然、宇宙の研究機関に呼び出される
//   → 3 地球に向かう、巨大な岩のかたまり・ぶつかるまで、あと18日 → 4 親方は、娘と部下の恋に大反対・掘る仲間たちと、宇宙へ向かう
//   → 5 1998年の、アメリカの映画・監督は、マイケル・ベイ → 6 決め手：小惑星に穴を掘り、核爆弾を埋める・掘る男たちに、地球の運命が託された
// 結末・誰が残るか・作戦の成否は言わない。人物・機体・会社の名前、実在の都市名は出さない。俳優の顔・ポスター・ロゴ・
//   有名な場面の構図（宇宙服の男たちが横に並んで歩く場面など）はなぞらない。人と乗り物は汎用の3D
const S = quizStage({ bg: '#0c1020', floor: null, fogNear: 40, fogFar: 200 });
const qs = S.scene;
const R = rng(21110);

const BOSS = { skin: '#e8c4a4', hair: '#5a4a3a', shirt: '#8a6a4a', pants: '#3a4a5a', bald: true };
const KID = { skin: '#f4d3b5', hair: '#3a2a20', shirt: '#e8e0d0', pants: '#3a4a6a', long: true, skirt: true };
const BOY = { skin: '#f1c9a5', hair: '#6a4a2a', shirt: '#5a6a4a', pants: '#3a3e4a' };
const CROWD = [{ skin: '#f1c9a5', hair: '#2a2018', shirt: '#c84a3a', pants: '#2a2e3a' }, { skin: '#d9a57c', hair: '#1a1a22', shirt: '#3a7a5a', pants: '#3a3a44', long: true }, { skin: '#f4d3b5', hair: '#6a4a2a', shirt: '#d8c060', pants: '#2a2e3a' }, { skin: '#c89070', hair: '#1a1410', shirt: '#4a6aa0', pants: '#2a2e3a' }];
const SUIT = { skin: '#f1c9a5', hair: '#d0d0d0', shirt: '#e8743a', pants: '#e8743a' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
function helmet(p, c = '#f0c030') { const h = box(0.48, 0.16, 0.46, mat(c)); h.position.y = 0.52; p.userData.head.add(h); const b = box(0.52, 0.03, 0.52, mat(c)); b.position.y = 0.45; p.userData.head.add(b); return h; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function stars(x, n = 160) { for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.06 + R() * 0.06, 4, 3), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); s.position.set(x - 24 + R() * 48, -10 + R() * 40, -40 - R() * 20); qs.add(s); } }
function rock(r, c = '#7a746a') { const g = new THREE.IcosahedronGeometry(r, 2); const p = g.attributes.position; const sd = R() * 10; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r; const k = 0.86 + 0.12 * Math.sin(x * 5 + sd) * Math.cos(y * 4 - sd) + 0.08 * Math.sin(z * 7 + x * 3); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true })); }

// ---------- 1段目. 夜の街（x=20）。空から光る石が降り、ビルの角がくずれ、人が逃げる ----------
const AX = 20;
{ const fl = box(40, 0.04, 40, mat('#3a3a44')); fl.position.set(AX, 0.02, -8); qs.add(fl);
  for (let i = 0; i < 10; i++) { const h = 10 + R() * 16; const x = AX - 16 + i * 3.6, z = -16 - (i % 3) * 3; const b = box(3, h, 3, mat(['#4a4e5a', '#3e4250', '#56525a'][i % 3])); b.position.set(x, h / 2, z); qs.add(b);
    for (let y = 1.5; y < h - 1; y += 1.6) for (let k = 0; k < 3; k++) if (R() > 0.4) { const w = box(0.6, 0.6, 0.04, gl(R() > 0.3 ? '#e6c870' : '#8ab0e0')); w.position.set(x - 0.9 + k * 0.9, y, z + 1.52); qs.add(w); } }
  for (let i = 0; i < 6; i++) { const l = box(0.12, 0.03, 1.6, gl('#e8e0c0')); l.position.set(AX, 0.05, -2 - i * 3); qs.add(l); } }
const MET1 = []; for (let i = 0; i < 9; i++) { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), gl('#fff0c0')); g.add(c);
  const tr = new THREE.Mesh(new THREE.ConeGeometry(0.3, 4, 8), gl('#ff9a40', 0.55)); tr.position.y = 2.1; g.add(tr); g.rotation.z = -0.5; g.userData = { x: AX - 14 + R() * 26, z: -10 - R() * 12, t0: R() * 4.0 }; qs.add(g); MET1.push(g); }
const BOOM1 = []; for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), gl('#ffb050', 0.8)); qs.add(b); BOOM1.push(b); }
const CHUNK1 = []; for (let i = 0; i < 10; i++) { const c = box(0.6 + R() * 0.5, 0.5 + R() * 0.4, 0.6, mat('#5a5660')); c.userData.v = new THREE.Vector3((R() - 0.5) * 3, R() * 2, R() * 2); qs.add(c); CHUNK1.push(c); }
const RUN1 = []; for (let i = 0; i < 6; i++) { const p = person(CROWD[i % 4], AX - 3 + i * 1.2, -4 - (i % 2) * 1.5, 0); p.userData.x0 = p.position.x; RUN1.push(p); }
const FIRE1 = new THREE.PointLight('#ff9040', 0, 40); qs.add(FIRE1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tFall = tag('空から、光る石が降ってきた', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tFall);
const tCity = tag('街が、まるごと大きな被害に', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tCity);

// ---------- 2段目. 海の上の掘削台（x=80）。ヘルメットの親方 → ヘリコプターが迎えに来る ----------
const BX = 80;
{ const sea = box(80, 0.04, 80, mat('#2a5a7a')); sea.position.set(BX, -0.6, -20); qs.add(sea);
  const deck = box(12, 0.4, 10, mat('#6a6a70')); deck.position.set(BX, 0, -6); qs.add(deck);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const leg = box(0.6, 6, 0.6, mat('#c8a030')); leg.position.set(BX + a * 5, -3, -6 + b * 4); qs.add(leg); }
  const T = new THREE.Group(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; const p = box(0.16, 9, 0.16, mat('#d84a2a')); p.position.set(Math.cos(a) * 0.9, 4.5, Math.sin(a) * 0.9); p.rotation.set(Math.sin(a) * 0.1, 0, -Math.cos(a) * 0.1); T.add(p); }
  for (let y = 1; y < 9; y += 1.2) { const r = box(1.9 - y * 0.1, 0.08, 1.9 - y * 0.1, mat('#d84a2a')); r.position.y = y; T.add(r); } T.position.set(BX - 2.6, 0.2, -8); qs.add(T);
  const pipes = box(3, 0.4, 0.4, mat('#8a8a90')); pipes.position.set(BX + 2.6, 0.4, -8); qs.add(pipes); }
const BOSS2 = person(BOSS, BX + 0.6, -4.6, 0.3, 0.2); helmet(BOSS2);
const MEN2 = [person({ ...BOY }, BX - 1.6, -6.4, 0.6, 0.2), person(CROWD[3], BX + 2.6, -6.8, -0.6, 0.2)]; MEN2.forEach(p => helmet(p));
const HELI2 = new THREE.Group(); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.9, 14, 10), mat('#2a2e3a')); b.scale.set(1.6, 1, 1); HELI2.add(b);
  const tail = box(3, 0.24, 0.24, mat('#2a2e3a')); tail.position.x = 2.4; HELI2.add(tail); const rot = box(6, 0.04, 0.3, mat('#14161c')); rot.position.y = 1.0; HELI2.add(rot); HELI2.userData.rot = rot;
  const sk = box(2.2, 0.06, 0.1, mat('#14161c')); sk.position.set(0, -1.0, 0.5); HELI2.add(sk); const sk2 = sk.clone(); sk2.position.z = -0.5; HELI2.add(sk2); } qs.add(HELI2);
const tBoss = tag('主人公は、石油を掘るベテランの親方', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tBoss);
const tCall = tag('ある日突然、宇宙の研究機関に呼び出される', { size: 36, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tCall);

// ---------- 3段目. 宇宙（x=140）。青い地球へ向かう、巨大な岩のかたまり → 18 ----------
const CX = 160;
stars(CX);
const EARTH3 = new THREE.Mesh(new THREE.SphereGeometry(3, 32, 24), new THREE.MeshStandardMaterial({ color: '#3a7ad8', emissive: '#0a2a5a', roughness: 0.7 })); EARTH3.position.set(CX - 4, 0, -14); qs.add(EARTH3);
const LAND3 = []; for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.9 + R() * 0.6, 10, 8), mat('#4a9a4a')); const a = R() * 6, b = (R() - 0.5) * 2; l.position.set(Math.cos(a) * 2.5, b * 1.2, Math.sin(a) * 2.5); l.scale.set(1, 0.6, 0.3); l.lookAt(0, 0, 0); EARTH3.add(l); LAND3.push(l); }
const ROCK3 = rock(4.2); qs.add(ROCK3);
const SUN3 = new THREE.PointLight('#fff4e0', 2.5, 80); SUN3.position.set(CX + 10, 8, 4); qs.add(SUN3);
const N18 = tag('あと18日', { size: 90, w: 460, h: 160, bg: '#e24050', sx: 0.9 }); qs.add(N18);
const tRock = tag('地球に向かう、巨大な岩のかたまり', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tRock);
const tDays = tag('ぶつかるまで、あと18日', { size: 48, w: 820, bg: '#e24050', sx: 1.85 }); qs.add(tDays);

// ---------- 4段目. 格納庫（x=200）。親方が娘と部下の間に割って入る → 発射台から2機のロケットが飛び立つ ----------
const DX = 200;
{ const fl = box(24, 0.04, 20, mat('#5a5a60')); fl.position.set(DX, 0.02, -6); qs.add(fl); const wl = box(24, 10, 0.3, mat('#8a8e96')); wl.position.set(DX, 5, -12); qs.add(wl);
  for (let i = 0; i < 6; i++) { const r = box(0.3, 10, 0.4, mat('#6a6e76')); r.position.set(DX - 10 + i * 4, 5, -11.8); qs.add(r); }
  const door = box(10, 6, 0.1, gl('#ffd8a0')); door.position.set(DX + 4, 3, -11.8); qs.add(door); }
const BOSS4 = person(BOSS, DX + 0.2, -4.2, 0); helmet(BOSS4);
const KID4 = person(KID, DX - 1.0, -5.4, 0.4); const BOY4 = person(BOY, DX + 1.4, -5.4, -0.4);
const HEART4 = tag('♥', { size: 90, w: 140, h: 140, bg: 'rgba(0,0,0,0)', color: '#ff6a8a', sx: 0.5 }); qs.add(HEART4);
const NO4 = tag('ダメだ！', { size: 60, w: 320, h: 130, bg: '#e24050', sx: 0.9 }); qs.add(NO4);
const PADX = DX + 60;
{ const g = box(30, 0.04, 30, mat('#6a7a5a')); g.position.set(PADX, 0.02, -10); qs.add(g);
 }
const ROCKETS4 = [-3, 3].map((dx) => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 7, 16), mat('#f0ece4')); b.position.y = 3.5; g.add(b);
  const n = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.6, 16), mat('#d84a2a')); n.position.y = 7.8; g.add(n);
  for (let i = 0; i < 3; i++) { const fin = box(0.08, 1.2, 0.8, mat('#2a2e3a')); const a = i * Math.PI * 2 / 3; fin.position.set(Math.cos(a) * 0.75, 0.6, Math.sin(a) * 0.75); fin.rotation.y = -a; g.add(fin); }
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.6, 3, 12), gl('#ffb040', 0.9)); fl.rotation.x = Math.PI; fl.position.y = -1.4; g.add(fl); g.userData.fl = fl;
  g.position.set(PADX + dx, 0, -12); qs.add(g); return g; });
const SMOKE4 = []; for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), mat('#e8e4dc')); s.userData.a = R() * 6; s.userData.d = 1 + R() * 4; qs.add(s); SMOKE4.push(s); }
const tLove = tag('親方は、娘と部下の恋に大反対', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tLove);
const tGo = tag('掘る仲間たちと、宇宙へ向かう', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tGo);

// ---------- 5段目. 夜の部屋（x=320）。テレビの光、1998 → 監督の名前 ----------
const EX = 320;
{ const fl = box(10, 0.04, 8, mat('#6a5040')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(10, 5, 0.2, mat('#d8ccb8')); wl.position.set(EX, 2.5, -5.4); qs.add(wl);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, 8, mat('#c8bca8')); sw.position.set(EX + s * 5, 2.5, -2); qs.add(sw); }
  const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX - 1.2, 0.25, -4.8); qs.add(tvb);
  const shelf = box(1.6, 2.4, 0.5, mat('#8a6a4a')); shelf.position.set(EX + 2.4, 1.2, -5.0); qs.add(shelf);
  for (let i = 0; i < 14; i++) { const c = box(0.08, 0.5, 0.36, mat(['#e24a3a', '#4a8ae0', '#e6b450', '#2a2e3a'][i % 4])); c.position.set(EX + 1.8 + (i % 7) * 0.18, 0.75 + Math.floor(i / 7) * 0.8, -4.85); qs.add(c); } }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX - 1.2, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ ...BOY, shirt: '#c84a3a' }, EX - 1.2, -1.2, Math.PI); VIEW5.userData.legs.forEach(l => l.rotation.x = -1.5); VIEW5.position.y = -0.42;
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX - 1.2, 1.3, -3.8); qs.add(L5);
const N98 = tag('1998', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N98);
const t1998 = tag('1998年の、アメリカの映画', { size: 48, w: 820, bg: '#e6b450', color: '#14161c', sx: 1.85 }); qs.add(t1998);
const tBay = tag('監督は、マイケル・ベイ', { size: 48, w: 820, bg: '#e24050', sx: 1.85 }); qs.add(tBay);

// ---------- 6段目. 小惑星の表面（x=380）。ドリルの車が岩に穴を掘る → 無地の筒（爆弾）を穴へ下ろす。空に地球 ----------
const FX = 380;
stars(FX, 120);
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(60, 60, 30, 30), new THREE.MeshStandardMaterial({ color: '#6a645a', roughness: 1, flatShading: true }));
  const p = g.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, (R() - 0.5) * 0.6); g.geometry.computeVertexNormals(); g.rotation.x = -Math.PI / 2; g.position.set(FX, 0, -10); qs.add(g);
  for (let i = 0; i < 14; i++) { const r = rock(0.6 + R() * 1.4, '#5a544a'); r.position.set(FX - 12 + R() * 24, 0.2, -6 - R() * 14); qs.add(r); } }
const EARTH6 = new THREE.Mesh(new THREE.SphereGeometry(2.2, 28, 20), new THREE.MeshStandardMaterial({ color: '#3a7ad8', emissive: '#1a3a7a' })); EARTH6.position.set(FX + 5, 7.5, -26); qs.add(EARTH6);
const RIG6 = new THREE.Group(); { const b = box(2.4, 1.0, 3.2, mat('#d8d4c8')); b.position.y = 1.0; RIG6.add(b);
  for (const a of [-1, 1]) for (const c of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.4, 14), mat('#2a2a2e')); w.rotation.z = Math.PI / 2; w.position.set(a * 1.35, 0.45, c * 1.1); RIG6.add(w); }
  const arm = box(0.12, 1.4, 0.12, mat('#e8a030')); arm.position.set(0, 2.0, 1.9); RIG6.add(arm); } RIG6.position.set(FX - 0.6, 0, -6.4); qs.add(RIG6);
const DRILL6 = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.6, 10), mat('#a0a4aa')); DRILL6.rotation.x = Math.PI; qs.add(DRILL6);
const HOLE6 = new THREE.Mesh(new THREE.CircleGeometry(0.6, 20), gl('#0a0806')); HOLE6.rotation.x = -Math.PI / 2; HOLE6.position.set(FX - 0.6, 0.32, -4.5); qs.add(HOLE6);
const DUST6 = []; for (let i = 0; i < 12; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 5), mat('#8a8070')); d.userData.a = R() * 6; qs.add(d); DUST6.push(d); }
const BOMB6 = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.8, 16), mat('#d8dce4')); BOMB6.add(c); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.16, 16), mat('#e6b450')); BOMB6.add(band);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), gl('#ff3030')); lamp.position.set(0, 0.5, 0.35); BOMB6.add(lamp); BOMB6.userData.lamp = lamp; } qs.add(BOMB6);
const CREW6 = [person(SUIT, FX + 1.2, -4.0, -0.8), person({ ...SUIT, shirt: '#e8e4dc', pants: '#e8e4dc' }, FX - 2.4, -3.6, 0.8)]; CREW6.forEach(p => helmet(p, '#e8e8ec'));
const tDig = tag('小惑星に穴を掘り、核爆弾を埋める', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tDig);
const tFate = tag('掘る男たちに、地球の運命が託された', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tFate);

// ---------- shots ----------
const ALL = [tFall, tCity, tBoss, tCall, tRock, tDays, tLove, tGo, t1998, tBay, tDig, tFate, Q1, N18, HEART4, NO4, N98];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotCity(t, quiz = 0) { // 1段目 0〜9：空から、光る石が降ってきた。街が、まるごと大きな被害に（0秒目がサムネ）
  base(); S.aim(AX, -8); lift(0); S.hemi.intensity = 0.55; S.key.intensity = 0.4; S.darken(0.4, '#140a10');
  const k = quiz ? 2.6 : t;
  MET1.forEach((m, i) => { const u = ((k + m.userData.t0) % 4.0) / 4.0; m.position.set(m.userData.x + (1 - u) * 6, 22 * (1 - u) + 0.5, m.userData.z); m.visible = u < 0.97; });
  const hit = k > 4.4;
  BOOM1.forEach((b, i) => { const c = k - 4.4 - i * 0.35; b.visible = !quiz && c > 0 && c < 1.6; b.position.set(AX - 6 + i * 4.2, 3 + i * 1.6, -14 - (i % 2) * 2); b.scale.setScalar(0.5 + clamp(c / 0.6) * (2.6 + i * 0.4)); b.material.opacity = 0.85 * (1 - clamp((c - 0.6) / 1.0)); });
  CHUNK1.forEach((c, i) => { const u = clamp(k - 4.6, 0, 2.4); c.visible = !quiz && hit; c.position.set(AX - 2 + c.userData.v.x * u, Math.max(0.3, 12 + c.userData.v.y * u - u * u * 3.2), -14 + c.userData.v.z * u); c.rotation.set(u * 2 + i, u, 0); });
  FIRE1.position.set(AX, 6, -10); FIRE1.intensity = hit && !quiz ? 4 + Math.sin(k * 20) * 1.5 : 1.2;
  RUN1.forEach((p, i) => { const run = !quiz && k > 1.0; p.rotation.y = run ? Math.PI : 0; p.position.z = -4 - (i % 2) * 1.5 + (run ? (k - 1.0) * 1.2 : 0); poseWalk(p, k * 9 + i, run ? 1.2 : 0); if (!run) p.userData.head.rotation.x = -0.5; else p.userData.head.rotation.x = 0; });
  if (k < 4.4) { const u = ease(clamp(k / 4.4)); look(AX + lerp(-1.0, -0.4, u), lerp(1.4, 1.6, u), lerp(4.0, 3.2, u), AX, 7, -14, 64); }
  else { const v = ease(clamp((k - 4.4) / 4.6)); look(AX + lerp(2.0, 1.4, v), lerp(2.2, 2.6, v), lerp(6.0, 7.0, v), AX - 1, 5, -14, 62); }
  if (quiz) look(AX - 0.6, 1.6, 3.4, AX, 7, -14, 64);
  Q1.position.set(AX + 0.5, 3.4, -2); Q1.userData.pop(0);
  pin(tFall, 1.05); pin(tCity, 1.05);
  if (!quiz) { tFall.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tFall.visible = false; tCity.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotRig(t) { // 2段目 9〜17：主人公は、石油を掘るベテランの親方。ある日突然、宇宙の研究機関に呼び出される
  base(); S.aim(BX, -6); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 1.3; S.darken(1, '#8ab8d8');
  BOSS2.userData.arms[1].rotation.x = -0.6 + Math.sin(t * 2) * 0.2; MEN2.forEach((p, i) => poseWalk(p, t * 3 + i, 0.3));
  const call = t > 4.3;
  const hc = clamp((t - 4.3) / 2.6); HELI2.visible = call; HELI2.position.set(BX + lerp(10, 3.6, ease(hc)), lerp(8, 2.0, ease(hc)), -5.4); HELI2.rotation.y = 0.3; HELI2.userData.rot.rotation.y = t * 20;
  BOSS2.rotation.y = call ? lerp(0.3, -1.0, ease(clamp((t - 4.6) / 0.8))) : 0.3; BOSS2.userData.head.rotation.x = call ? -0.25 : 0;
  if (!call) { const u = ease(t / 4.3); look(BX + lerp(1.6, 1.2, u), lerp(1.9, 1.8, u), lerp(-0.6, -1.6, u), BX + 0.2, 1.7, -5.4, 56); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(-2.6, -3.2, v), lerp(2.6, 3.0, v), lerp(2.4, 3.2, v), BX + 2, 1.8, -5.4, 58); }
  pin(tBoss, 1.05); pin(tCall, 1.05);
  tBoss.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBoss.visible = false; tCall.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSpace(t) { // 3段目 17〜25：地球に向かう、巨大な岩のかたまり。ぶつかるまで、あと18日
  base(); S.aim(CX, -8); lift(0); S.hemi.intensity = 0.25; S.key.intensity = 0.3; S.darken(1, '#020208');
  EARTH3.rotation.y = t * 0.08;
  ROCK3.position.set(CX + lerp(9, 5, ease(t / 8)), lerp(3.2, 2.0, ease(t / 8)), lerp(-6, -8, t / 8)); ROCK3.rotation.set(t * 0.12, t * 0.2, 0);
  N18.userData.pop((t - 4.8) / 0.3);
  const u = ease(t / 8); look(CX + lerp(12, 10, u), lerp(4.0, 3.4, u), lerp(8, 6, u), CX + 1.6, 1.4, -10, 62);
  pin(tRock, 1.05); pin(tDays, 1.05); pin(N18, 0.35, 3.4);
  tRock.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tRock.visible = false; tDays.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFamily(t) { // 4段目 25〜33：親方は、娘と部下の恋に大反対。掘る仲間たちと、宇宙へ向かう
  base(); lift(0);
  const go = t > 4.3;
  if (!go) { S.aim(DX, -5); S.hemi.intensity = 1.1; S.key.intensity = 1.0;
    KID4.rotation.y = 0.9; BOY4.rotation.y = -0.9; HEART4.position.set(DX + 0.2, 2.5, -5.4); HEART4.userData.pop(t < 1.8 ? (t - 0.4) / 0.3 : 0);
    const st = clamp((t - 1.6) / 0.6); BOSS4.position.set(DX + 0.2, 0, lerp(-3.0, -4.6, ease(st))); poseWalk(BOSS4, t * 8, st < 1 && t > 1.6 ? 0.9 : 0);
    BOSS4.rotation.y = Math.PI; BOSS4.userData.arms.forEach((a, i) => { a.rotation.x = t > 2.2 ? 0 : 0; a.rotation.z = t > 2.2 ? (i ? 1.3 : -1.3) : 0; });
    NO4.position.set(DX + 0.2, 2.35, -4.4); NO4.userData.pop((t - 2.4) / 0.3);
    if (t > 2.2) { KID4.rotation.y = 0.3; BOY4.rotation.y = -0.3; }
    const u = ease(t / 4.3); look(DX + lerp(-0.4, -0.2, u), lerp(2.0, 1.9, u), lerp(1.4, 0.4, u), DX + 0.2, 1.5, -5.0, 58); }
  else { S.aim(PADX, -10); S.hemi.intensity = 1.2; S.key.intensity = 1.2; S.darken(1, '#f0b080'); const c = t - 4.3;
    ROCKETS4.forEach((r, i) => { const up = Math.max(0, c - 0.6 - i * 0.4); r.position.y = up * up * 1.4; r.userData.fl.visible = c > 0.3 + i * 0.3; r.userData.fl.scale.y = 1 + Math.sin(c * 30 + i) * 0.15; });
    SMOKE4.forEach((s, i) => { const r = ROCKETS4[i % 2]; const k2 = clamp(c - 0.3); s.visible = k2 > 0; s.position.set(r.position.x + Math.cos(s.userData.a) * s.userData.d * k2, 0.8, -12 + Math.sin(s.userData.a) * s.userData.d * k2); s.scale.setScalar(0.6 + k2 * 1.2); });
    const v = ease(clamp(c / 3.7)); look(PADX + lerp(-1, 0, v), lerp(3, 6, v), lerp(14, 16, v), PADX, lerp(5, 9, v), -12, 60); }
  pin(tLove, 1.05); pin(tGo, 1.05);
  tLove.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tLove.visible = false; tGo.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：1998年の、アメリカの映画。監督は、マイケル・ベイ
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
  TV5.material.color.setHSL(0.06 + Math.sin(t * 1.3) * 0.04, 0.8, 0.55 + Math.sin(t * 5.1) * 0.1);
  N98.position.set(EX - 1.2, 1.3, -4.6); N98.userData.pop((t - 1.0) / 0.3); if (t > 4.3) N98.visible = false;
  if (t < 4.3) { const u = ease(t / 4.3); look(EX + lerp(0.4, 0.2, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX - 1.0, 1.1, -4.6, 58); }
  else { const v = ease(clamp((t - 4.3) / 4.7)); look(EX + lerp(0.6, 1.0, v), lerp(2.0, 1.9, v), lerp(-1.4, -2.2, v), EX + 2.4, 1.3, -4.9, 54); }
  pin(t1998, 1.05); pin(tBay, 1.05);
  t1998.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t1998.visible = false; tBay.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDrill(t) { // 6段目 42〜49（決め手）：小惑星に穴を掘り、核爆弾を埋める。掘る男たちに、地球の運命が託された
  base(); S.aim(FX, -5); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 1.4; S.darken(1, '#020208');
  const bomb = t > 3.4;
  DRILL6.visible = !bomb; DRILL6.position.set(FX - 0.6, 0.9 - clamp(t / 3) * 0.6 + Math.sin(t * 40) * 0.02, -4.5); DRILL6.rotation.y = t * 30;
  DUST6.forEach((d, i) => { d.visible = !bomb; const u = (t * 1.5 + i / 12) % 1; d.position.set(FX - 0.6 + Math.cos(d.userData.a) * u * 1.6, 0.4 + Math.sin(u * Math.PI) * 0.8, -4.5 + Math.sin(d.userData.a) * u * 1.6); });
  BOMB6.visible = bomb; BOMB6.position.set(FX - 0.6, lerp(2.4, 0.9, ease(clamp((t - 3.4) / 2.6))), -4.5); BOMB6.userData.lamp.material.color.set(Math.sin(t * 10) > 0 ? '#ff3030' : '#5a1010');
  CREW6.forEach((p, i) => { p.userData.arms.forEach(a => a.rotation.x = bomb ? -1.0 : -0.3); p.userData.head.rotation.x = 0.3; });
  if (!bomb) { const u = ease(t / 3.4); look(FX + lerp(3.4, 3.0, u), lerp(2.4, 2.2, u), lerp(0.6, -0.2, u), FX - 0.6, 0.9, -4.5, 58); }
  else { const v = ease(clamp((t - 3.4) / 3.6)); look(FX + lerp(-1.2, -0.6, v), lerp(2.0, 2.6, v), lerp(1.2, 2.2, v), FX + 0.6, 2.4, -8, 62); }
  pin(tDig, 1.05); pin(tFate, 1.05);
  if (!bomb) tDig.userData.pop((t - 0.3) / 0.35); else tFate.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（光る石が降る街に戻る）
  shotCity(8.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotCity(t, 0) },
  { a: 9, b: 17, f: shotRig },
  { a: 17, b: 25, f: shotSpace },
  { a: 25, b: 33, f: shotFamily },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotDrill },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '空から、<br>光る石が降ってきた。'],
  [4.6, 9.0, '街が、まるごと<br>大きな被害に。'],
  [9.2, 13.2, '主人公は、石油を掘る<br>ベテランの親方。'],
  [13.2, 17.0, 'ある日突然、宇宙の<br>研究機関に呼び出される。'],
  [17.2, 21.0, '地球に向かう、<br>巨大な岩のかたまり。'],
  [21.0, 25.0, 'ぶつかるまで、<br>あと18日。'],
  [25.2, 29.0, '親方は、娘と部下の<br>恋に大反対。'],
  [29.0, 33.0, '掘る仲間たちと、<br>宇宙へ向かう。'],
  [33.2, 37.4, '1998年の、<br>アメリカの映画。'],
  [37.4, 41.8, '監督は、<br>マイケル・ベイ。'],
  [42.2, 45.6, '小惑星に穴を掘り、<br>核爆弾を埋める。'],
  [45.6, 49.0, '掘る男たちに、<br>地球の運命が託された。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>アルマゲドン。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q211', v2: true, answer: 'アルマゲドン',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 21110,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 4.4, 9.4, 13.4, 17.4, 21.4, 25.6, 27.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [1.0, 'whoosh'], [4.4, 'poof', 0.8], [5.0, 'poof', 0.6], [9.0, 'whoosh'], [13.4, 'drone', 0.4], [17.0, 'whoosh'], [17.4, 'drone', 0.5], [21.4, 'alarm', 0.3], [25.0, 'whoosh'], [27.6, 'buzz', 0.4], [29.4, 'drone', 0.6], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [42.4, 'drone', 0.4], [45.6, 'meter', 0.4], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'アルマゲドン': 'アルマゲドン', '空から': 'そらから', '光る石': 'ひかるいし', '降ってきた': 'ふってきた', '街が': 'まちが', '大きな被害': 'おおきなひがい', '主人公': 'しゅじんこう', '石油を掘る': 'せきゆをほる', '親方': 'おやかた', 'ある日突然': 'あるひとつぜん', '宇宙の研究機関': 'うちゅうのけんきゅうきかん', '呼び出される': 'よびだされる', '地球に向かう': 'ちきゅうにむかう', '巨大な岩': 'きょだいないわ', '18日': 'じゅうはちにち', '娘と部下': 'むすめとぶか', '恋に大反対': 'こいにだいはんたい', '掘る仲間たち': 'ほるなかまたち', '宇宙へ向かう': 'うちゅうへむかう', '1998年': 'せんきゅうひゃくきゅうじゅうはちねん', 'アメリカの映画': 'アメリカのえいが', '監督': 'かんとく', '小惑星': 'しょうわくせい', '穴を掘り': 'あなをほり', '核爆弾': 'かくばくだん', '埋める': 'うめる', '掘る男たち': 'ほるおとこたち', '地球の運命': 'ちきゅうのうんめい', '託された': 'たくされた', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n空から、光る石が降ってきた。街が、まるごと大きな被害に。主人公は、石油を掘るベテランの親方。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', 'Hulu', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'アルマゲドン', info: 'Disney+・Hulu｜映画・150分', answerSize: 120 });
