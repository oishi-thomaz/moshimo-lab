import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #248 トゥルーマン・ショー（映画・アメリカ・1998年／日本公開1998年11月14日・103分。Netflix・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/tourumanshiyo（定額：Amazon Prime Video・Hulu・Netflix・U-NEXT）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/1996（Netflix・Hulu ほか見放題）で2026/12/16確認。
//   Filmarks 3.9・レビュー204,856件 filmarks.com/movies/1996（上映日 1998年11月14日・103分））
// 確かめた事実（2026/12/16）：
//   ・ja.wikipedia.org トゥルーマン・ショー：1998年のアメリカ映画。主演ジム・キャリー（コメディ中心だったジム・キャリーの新境地となるシリアスな演技）。監督ピーター・ウィアー。
//     離島で保険会社に勤める青年は、生まれてから1度も島から出たことがない（子供の頃に父を亡くした体験から水恐怖症）。
//     ある日、出勤しようとすると空から突然ライトが降ってくる。直後のラジオで「航空機からライトが脱落した」と報道される。
//     雑踏の中で1人のホームレスの老人を見かけるが、それは死んだはずの父だった。直後、老人は瞬く間に何者かに連れ去られる。
//     学生時代に出会った女性が忘れられず、いつか島を出てフィジーにいるという彼女を探すことを夢見ている。
//     主人公は生まれた時から人生の全てを24時間撮影されており、リアリティ番組として世界220か国で放送され続けていた
// 構成（ヒント6段）：1 朝、空から急にライトが落ちてくる・ラジオは、飛行機の部品だと言う → 2 主人公は、保険会社で働く明るい男・生まれてから一度も、島を出たことがない
//   → 3 人ごみで、死んだはずの父を見かける・その老人は、すぐに連れ去られる → 4 忘れられないのは、学生時代に会った女性・いつか島を出て、彼女をさがしに行きたい
//   → 5 1998年の、アメリカ映画・主演は、ジム・キャリー → 6 決め手：彼の人生は、生まれた時から24時間撮影・世界中に、テレビで放送されていた
// 結末（島の外へ出られるか・最後の場面）は言わない。人物・島・番組の名前は字幕・札・小物に出さない（看板・新聞・画面は文字なし）。
//   俳優の顔・ポスター・ロゴ・有名な場面の構図（空の描かれた壁にぶつかる船・壁ぞいの階段と出口の扉・カメラに向かってのあいさつ）は使わない。人と街は汎用の3D
const S = quizStage({ bg: '#a8d0f0', floor: '#8a9a7a', fogNear: 40, fogFar: 160 });
const qs = S.scene;
const R = rng(24810);

const TRU = { skin: '#f0c8a8', hair: '#3a2418', shirt: '#e8e0c8', pants: '#5a5a64', tie: true };
const OLD = { skin: '#d8b898', hair: '#9a9a9a', shirt: '#6a5a4a', pants: '#4a4038' };
const SUIT = { skin: '#e8c0a0', hair: '#2a2420', shirt: '#2a2e3a', pants: '#2a2e3a', tie: true };
const GIRL = { skin: '#f0c8a8', hair: '#c88a4a', shirt: '#e8a0b0', pants: '#5a6a8a', long: true, skirt: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
const PASTEL = ['#f4d8d0', '#d8e8f4', '#f4ecc8', '#d8f0d8', '#ecd8f0'];
function house(x, z, col, ry = 0) { const g = new THREE.Group(); const b = box(4, 3, 4, mat(col)); b.position.y = 1.5; g.add(b); const rf = new THREE.Mesh(new THREE.ConeGeometry(3.3, 1.6, 4), mat('#e8e4dc')); rf.rotation.y = Math.PI / 4; rf.position.y = 3.8; g.add(rf);
  for (const s of [-1, 1]) { const w = box(0.9, 0.8, 0.04, gl('#cfe6f8')); w.position.set(s * 1.0, 1.9, 2.02); g.add(w); } const d = box(0.8, 1.5, 0.04, mat('#fafafa')); d.position.set(0, 0.75, 2.02); g.add(d);
  const fence = box(4.4, 0.5, 0.08, mat('#fafafa')); fence.position.set(0, 0.25, 3.4); g.add(fence); g.position.set(x, 0, z); g.rotation.y = ry; qs.add(g); return g; }
function studioLight() { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.3, 0.6, 16), mat('#1a1a1e')); body.rotation.x = Math.PI / 2; g.add(body);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.3, 16), gl('#f8f0d0')); lens.position.z = 0.31; g.add(lens); const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 6, 16, Math.PI), mat('#2a2a2e')); yoke.rotation.z = Math.PI; g.add(yoke); return g; }

// ---------- 1段目. パステルの家が並ぶ、明るい朝の通り（x=20）。かばんを持つ男の目の前に、空から黒いライトが落ちてくる → 車の中のラジオから、声の波 ----------
const AX = 20;
{ const road = box(40, 0.04, 6, mat('#8a8a90')); road.position.set(AX, 0.03, -6); qs.add(road); const walk = box(40, 0.1, 2, mat('#d8d4cc')); walk.position.set(AX, 0.05, -2.2); qs.add(walk);
  for (let i = 0; i < 5; i++) house(AX - 10 + i * 5, -12.5, PASTEL[i]); for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.SphereGeometry(0.8, 10, 8), mat('#6aa86a')); t.position.set(AX - 12 + i * 5, 2.2, -9); qs.add(t); const tr = box(0.2, 1.6, 0.2, mat('#7a5a3a')); tr.position.set(AX - 12 + i * 5, 0.8, -9); qs.add(tr); } }
const CAR1 = new THREE.Group(); { const b = box(1.8, 0.7, 4, mat('#c8d8e8')); b.position.y = 0.55; CAR1.add(b); const tp = box(1.6, 0.55, 2.2, mat('#c8d8e8')); tp.position.set(0, 1.15, -0.2); CAR1.add(tp); for (const s of [-1, 1]) for (const z of [-1.3, 1.3]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 14), mat('#1a1a1a')); wh.rotation.z = Math.PI / 2; wh.position.set(s * 0.9, 0.34, z); CAR1.add(wh); } }
CAR1.position.set(AX + 3, 0, -5.4); CAR1.rotation.y = Math.PI / 2; qs.add(CAR1);
const TRU1 = person(TRU, AX - 0.4, -2.4, 0.3);
const CASE1 = box(0.4, 0.3, 0.1, mat('#5a3a24')); qs.add(CASE1);
const LIGHT1 = studioLight(); LIGHT1.scale.setScalar(1.5); qs.add(LIGHT1);
const DEB1 = []; for (let i = 0; i < 10; i++) { const d = box(0.1, 0.06, 0.1, mat('#2a2a2e')); d.userData.s = [R(), R()]; qs.add(d); DEB1.push(d); }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const EX1 = tag('！？', { size: 60, w: 200, h: 130, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.5 }); qs.add(EX1);
const RDX = AX + 30;
room(RDX, 6, 5, '#3a3e48', '#2a2a30', -4);
{ const dash = box(4, 0.8, 1.2, mat('#4a4a54')); dash.position.set(RDX, 0.9, -3.2); qs.add(dash); const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 8, 20), mat('#1a1a1e')); wheel.position.set(RDX - 0.9, 1.5, -2.6); wheel.rotation.x = -0.5; qs.add(wheel); }
const RADIO1 = new THREE.Group(); { const b = box(0.8, 0.3, 0.1, mat('#2a2a2e')); RADIO1.add(b); const sc = box(0.4, 0.12, 0.02, gl('#ffc860')); sc.position.set(-0.1, 0.03, 0.06); RADIO1.add(sc); for (const x of [0.25, 0.34]) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.04, 10), mat('#c8c8c8')); k.rotation.x = Math.PI / 2; k.position.set(x, 0, 0.06); RADIO1.add(k); } }
RADIO1.position.set(RDX + 0.1, 1.35, -2.58); qs.add(RADIO1);
const WAVE1 = [0, 1, 2].map(i => { const w = new THREE.Mesh(new THREE.TorusGeometry(0.25 + i * 0.18, 0.015, 6, 24, Math.PI), gl('#ffc860', 0.8)); w.position.set(RDX + 0.1, 1.45, -2.5); qs.add(w); return w; });
const PLANE1 = new THREE.Group(); { const f = box(0.16, 0.16, 0.9, mat('#e8e8e8')); PLANE1.add(f); const w = box(1.0, 0.03, 0.2, mat('#e8e8e8')); PLANE1.add(w); const t = box(0.3, 0.03, 0.1, mat('#e8e8e8')); t.position.z = -0.4; PLANE1.add(t); }
PLANE1.position.set(RDX + 0.1, 2.15, -2.5); PLANE1.rotation.y = Math.PI / 2; PLANE1.scale.setScalar(0.5); qs.add(PLANE1);
const tLight = tag('朝、空から急にライトが落ちてくる', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tLight);
const tRadio = tag('ラジオは、飛行機の部品だと言う', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tRadio);

// ---------- 2段目. 明るいオフィス（x=100）。机でにこやかに電話する男 → 船着き場、桟橋の先で、海を見て後ずさる男 ----------
const BX = 100;
room(BX, 12, 9, '#e8ecf0', '#b8bcc4', -6);
for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const d = box(1.6, 0.08, 0.8, mat('#c8a878')); d.position.set(BX - 3 + c * 3, 0.78, -4 + r * 2.4); qs.add(d); const pc = box(0.5, 0.4, 0.06, mat('#e8e4dc')); pc.position.set(BX - 3 + c * 3, 1.05, -4.3 + r * 2.4); qs.add(pc);
  if (!(r === 1 && c === 1)) { const p = person({ skin: '#e8c0a0', hair: ['#2a2420', '#6a4a2a', '#9a9a9a'][(r + c) % 3], shirt: ['#d8e0e8', '#e8e0d0'][c % 2], pants: '#4a4a54', tie: true }, BX - 3 + c * 3, -3.5 + r * 2.4, Math.PI); sit(p, -0.32); } }
const TRU2 = person(TRU, BX, -1.1, Math.PI); sit(TRU2, -0.32);
const PHONE2 = box(0.06, 0.2, 0.06, mat('#2a2a2e')); qs.add(PHONE2);
const DKX = BX + 30;
{ const sea = box(40, 0.05, 30, mat('#2a7ab0')); sea.position.set(DKX, 0.02, -14); qs.add(sea); const land = box(40, 0.4, 8, mat('#b8b0a0')); land.position.set(DKX, 0.2, 4); qs.add(land);
  const pier = box(2.4, 0.2, 10, mat('#8a6a48')); pier.position.set(DKX, 0.5, -4.6); qs.add(pier); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const p = box(0.15, 1.0, 0.15, mat('#6a4a30')); p.position.set(DKX + s * 1.1, 0.2, -1 - i * 2.2); qs.add(p); } }
const BOAT2 = new THREE.Group(); { const h = box(2.4, 0.9, 6, mat('#f4f0e8')); h.position.y = 0.45; BOAT2.add(h); const c = box(1.8, 1.2, 2.4, mat('#3a6a9a')); c.position.set(0, 1.5, 0); BOAT2.add(c); } BOAT2.position.set(DKX + 3, 0, -8); qs.add(BOAT2);
const TRU2B = person(TRU, DKX, -6.4, 0, 0.6);
const tWork = tag('主人公は、保険会社で働く明るい男', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tWork);
const tIsle = tag('生まれてから一度も、島を出たことがない', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tIsle);

// ---------- 3段目. 人であふれる昼の広場（x=180）。人ごみのすき間から、白髪の老人が見える → 黒い服の2人が、老人の腕をつかんでバスへ乗せる ----------
const CX = 180;
{ const g = box(30, 0.04, 20, mat('#d8ccb8')); g.position.set(CX, 0.02, -6); qs.add(g); for (let i = 0; i < 4; i++) house(CX - 8 + i * 5.3, -14, PASTEL[(i + 2) % 5]); }
const CROWD3 = []; for (let i = 0; i < 18; i++) { const p = person({ skin: ['#f0c8a8', '#e8c0a0', '#d8b090'][i % 3], hair: ['#2a2420', '#6a4a2a', '#c8a060'][i % 3], shirt: PASTEL[i % 5].replace('f4', 'c8'), pants: '#5a5a64', long: i % 3 === 0, skirt: i % 4 === 0 }, CX - 5 + (i % 6) * 2, -3 - Math.floor(i / 6) * 2.2, R() * 6); p.userData.ph = R() * 6; p.userData.dir = R() < 0.5 ? 1 : -1; CROWD3.push(p); }
const OLD3 = person(OLD, CX + 0.6, -6.6, 0);
const BUSX = CX + 30;
{ const g = box(30, 0.04, 20, mat('#d8ccb8')); g.position.set(BUSX, 0.02, -6); qs.add(g); }
const BUS3 = new THREE.Group(); { const b = box(8, 2.6, 2.4, mat('#e8c84a')); b.position.y = 1.6; BUS3.add(b); for (let k = 0; k < 6; k++) { const w = box(0.9, 0.8, 0.04, gl('#3a4a5a')); w.position.set(-3 + k * 1.2, 2.2, 1.22); BUS3.add(w); } const d = box(1.0, 1.8, 0.04, mat('#2a2a30')); d.position.set(3.0, 1.2, 1.22); BUS3.add(d);
  for (const x of [-2.6, 2.6]) for (const s of [-1, 1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.3, 14), mat('#1a1a1a')); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.45, s * 1.15); BUS3.add(wh); } }
BUS3.position.set(BUSX - 1, 0, -6.6); qs.add(BUS3);
const OLD3B = person(OLD, BUSX + 1.6, -4.6, 0);
const MEN3 = [person(SUIT, BUSX + 1.0, -4.7, 0.8), person(SUIT, BUSX + 2.2, -4.7, -0.8)];
const TRU3 = person(TRU, BUSX + 4.6, -2.0, -0.8);
const tDad = tag('人ごみで、死んだはずの父を見かける', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tDad);
const tTaken = tag('その老人は、すぐに連れ去られる', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tTaken);

// ---------- 4段目. 夜の砂浜（x=260）。カーディガンの女の子が、何か言いかけて振り返る → 夜の部屋、地球儀の遠い南の島を、指でさす男 ----------
const DX = 260;
{ const sand = box(30, 0.04, 14, mat('#c8b890')); sand.position.set(DX, 0.02, -3); qs.add(sand); const sea = box(40, 0.05, 30, mat('#14243a')); sea.position.set(DX, 0.01, -24); qs.add(sea); }
const MOON4 = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24), gl('#f4f0d8')); MOON4.position.set(DX + 6, 9, -50); qs.add(MOON4);
const GIRL4 = person(GIRL, DX - 0.6, -5.2, 0.4);
const BOY4 = person({ ...TRU, shirt: '#3a5a8a', tie: false }, DX + 0.7, -5.0, -0.6);
const GLX = DX + 30;
room(GLX, 8, 6, '#3a3448', '#4a3e38', -4);
{ const desk = box(2, 0.9, 1, mat('#5a3e28')); desk.position.set(GLX, 0.45, -3.2); qs.add(desk); const lamp = box(0.3, 0.4, 0.3, gl('#ffd890')); lamp.position.set(GLX + 0.8, 1.1, -3.4); qs.add(lamp); }
const GLOBE4 = new THREE.Group(); { const st = box(0.06, 0.35, 0.06, mat('#8a6a3a')); st.position.y = 0.18; GLOBE4.add(st); const s = new THREE.Mesh(new THREE.SphereGeometry(0.35, 20, 14), mat('#3a7ac0')); s.position.y = 0.65; GLOBE4.add(s);
  for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.1 + R() * 0.08, 8, 6), mat('#6aa86a')); const a = R() * 6.28, b = (R() - 0.5) * 2; l.position.set(Math.cos(a) * 0.3, 0.65 + b * 0.18, Math.sin(a) * 0.3); l.scale.set(1, 0.5, 1); GLOBE4.add(l); } }
GLOBE4.position.set(GLX - 0.3, 0.9, -3.2); qs.add(GLOBE4);
const DOT4 = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), gl('#ff3a3a')); qs.add(DOT4);
const TRU4 = person({ ...TRU, shirt: '#5a6a8a', tie: false }, GLX - 0.3, -2.0, Math.PI);
const L4 = new THREE.PointLight('#ffd8a0', 2.4, 6); L4.position.set(GLX + 0.8, 1.8, -2.6); qs.add(L4);
const tGirl = tag('忘れられないのは、学生時代に会った女性', { size: 32, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tGirl);
const tFind = tag('いつか島を出て、彼女をさがしに行きたい', { size: 32, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tFind);

// ---------- 5段目. 夜の部屋のテレビ 1998（x=340）→ 明るい舞台で、いろんな顔を見せるひとりの男 ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a7a9a', pants: '#5a5a6a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N98 = tag('1998', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N98);
const STX = EX + 30;
room(STX, 12, 8, '#3a1a24', '#4a2a2a', -5);
{ const st = box(8, 0.5, 4, mat('#6a4a30')); st.position.set(STX, 0.25, -3); qs.add(st); for (const s of [-1, 1]) { const cu = box(2, 5, 0.3, mat('#a82a3a')); cu.position.set(STX + s * 4.4, 2.5, -4.6); qs.add(cu); } }
const ACT5 = person({ ...TRU, shirt: '#e8c84a', tie: false }, STX, -3, 0, 0.5);
const SP5 = new THREE.SpotLight('#fff0d0', 0, 12, 0.35, 0.5, 1); SP5.position.set(STX, 6, -0.5); SP5.target.position.set(STX, 0.5, -3); qs.add(SP5); qs.add(SP5.target);
const FACES5 = ['！', '？', '♪'].map(s => { const t = tag(s, { size: 70, w: 150, h: 130, bg: 'rgba(255,255,255,.92)', color: '#e24050', sx: 0.42 }); qs.add(t); return t; });
const t1998 = tag('1998年の、アメリカ映画', { size: 46, w: 880, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t1998);
const tJim = tag('主演は、ジム・キャリー', { size: 46, w: 880, bg: '#e24050', sx: 1.95 }); qs.add(tJim);

// ---------- 6段目. 決め手（x=420）。いつもの通りの街灯・植えこみ・ポストの中に、赤いランプのカメラがいくつも → 地球のまわりに並ぶたくさんのテレビ ----------
const FX = 420;
{ const road = box(30, 0.04, 6, mat('#8a8a90')); road.position.set(FX, 0.03, -6); qs.add(road); const walk = box(30, 0.1, 2, mat('#d8d4cc')); walk.position.set(FX, 0.05, -2.2); qs.add(walk);
  for (let i = 0; i < 4; i++) house(FX - 8 + i * 5.3, -12.5, PASTEL[(i + 1) % 5]); }
const TRU6 = person(TRU, FX, -2.4, 0.2);
const CAMS6 = []; const camSpots = [[-1.7, 3.2, -3.0, 0.4], [1.8, 2.6, -2.8, -0.5], [-1.2, 0.7, -0.8, 0.3], [1.3, 0.9, -1.0, -0.3], [-2.4, 1.8, -6.4, 0.6], [2.4, 3.6, -7, -0.5], [0.4, 4.0, -4.6, 0]];
camSpots.forEach(([x, y, z, ry]) => { const g = new THREE.Group(); const b = box(0.32, 0.22, 0.4, mat('#1a1a1e')); g.add(b); const ln = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.16, 12), mat('#3a3a40')); ln.rotation.x = Math.PI / 2; ln.position.z = 0.26; g.add(ln);
  const rec = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), gl('#ff2020')); rec.position.set(0.11, 0.08, 0.2); g.add(rec); g.userData.rec = rec; g.position.set(FX + x, y, z); g.scale.setScalar(1.6); g.lookAt(FX, 1.5, -2.4); qs.add(g); CAMS6.push(g); });
const BUSH6 = [[-1.2, -0.8], [1.3, -1.0]].map(([x, z]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.6, 10, 8), mat('#5a9a5a')); b.position.set(FX + x, 0.4, z); qs.add(b); return b; });
const POLES6 = [[-1.7, -3.0], [1.8, -2.8]].map(([x, z]) => { const p = box(0.12, 3.6, 0.12, mat('#4a4a50')); p.position.set(FX + x, 1.8, z); qs.add(p); return p; });
const WDX = FX + 40;
{ const sp = box(40, 0.04, 30, mat('#06081a')); sp.position.set(WDX, 0.02, -8); qs.add(sp); }
const EARTH6 = new THREE.Mesh(new THREE.SphereGeometry(1.6, 28, 20), mat('#3a7ac0')); EARTH6.position.set(WDX, 2.6, -8); qs.add(EARTH6);
for (let i = 0; i < 10; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.5 + R() * 0.3, 10, 8), mat('#6aa86a')); const a = R() * 6.28, b = (R() - 0.5) * 1.6; l.position.set(Math.cos(a) * 1.3, b, Math.sin(a) * 1.3); l.scale.set(1, 0.5, 1); EARTH6.add(l); }
const TVS6 = []; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; const g = new THREE.Group(); const f = box(0.9, 0.62, 0.12, mat('#1a1a1e')); g.add(f); const sc = box(0.78, 0.5, 0.02, gl('#a8d0f0')); sc.position.z = 0.07; g.add(sc);
  const mini = new THREE.Group(); const bd = box(0.12, 0.2, 0.02, gl('#e8e0c8')); bd.position.y = -0.08; mini.add(bd); const hd = box(0.1, 0.1, 0.02, gl('#f0c8a8')); hd.position.y = 0.08; mini.add(hd); mini.position.z = 0.09; g.add(mini);
  g.position.set(WDX + Math.cos(a) * 3.4, 2.6 + Math.sin(a * 2) * 0.6, -8 + Math.sin(a) * 3.4); g.lookAt(WDX, 2.6, -8); g.rotateY(Math.PI); g.userData.a = a; qs.add(g); TVS6.push(g); }
const t24 = tag('彼の人生は、生まれた時から24時間撮影', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(t24);
const tTV = tag('世界中に、テレビで放送されていた', { size: 38, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tTV);

// ---------- shots ----------
const ALL = [tLight, tRadio, tWork, tIsle, tDad, tTaken, tGirl, tFind, t1998, tJim, t24, tTV, Q1, EX1, N98, ...FACES5];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SP5.intensity = 0; }
function hold(p, obj, arm = 1, off = [0, -0.62, 0.12]) { p.updateMatrixWorld(); const a = p.userData.arms[arm]; a.updateMatrixWorld(); obj.position.copy(new THREE.Vector3(...off).applyMatrix4(a.matrixWorld)); }

function shotLight(t, quiz = 0) { // 1段目 0〜9：朝、空から急にライトが落ちてくる。ラジオは、飛行機の部品だと言う（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  DEB1.forEach(d => d.visible = false); WAVE1.forEach(w => w.visible = false); PLANE1.visible = false;
  if (k < 4.6) { S.aim(AX, -6); S.hemi.intensity = 1.3; S.key.intensity = 1.4;
    hold(TRU1, CASE1, 1, [0, -0.66, 0]); CASE1.rotation.y = TRU1.rotation.y;
    const fall = clamp(k / 1.2); const land = k > 1.2;
    LIGHT1.position.set(AX + 1.5, land ? 0.48 : lerp(4.4, 0.48, fall * fall), -3.6); LIGHT1.rotation.set(land ? 0.4 : k * 3, 0.6, land ? 0.2 : k * 2);
    if (land) { DEB1.forEach(d => { const [a, b] = d.userData.s; const v = clamp((k - 1.2) / 0.5); d.position.set(AX + 1.5 + (a - 0.5) * 2.4 * v, 0.05 + Math.sin(v * Math.PI) * 0.5 * b, -3.6 + (b - 0.5) * 1.6 * v); d.visible = true; });
      TRU1.userData.arms[0].rotation.x = -1.6; TRU1.userData.head.rotation.x = 0.35; TRU1.rotation.y = 0.3 + Math.min(0.5, (k - 1.2) * 0.6); }
    else { TRU1.userData.arms[0].rotation.x = 0; TRU1.userData.head.rotation.x = 0; }
    EX1.position.set(AX - 0.4, 2.45, -2.4); EX1.userData.pop(quiz ? 1 : (k - 1.5) / 0.3);
    const u = ease(clamp(k / 4.6)); look(AX + lerp(-1.8, -1.5, u), lerp(1.8, 1.75, u), lerp(3.0, 2.2, u), AX + 0.6, 1.4, -3.4, 58);
    pin(Q1, 0.62, 3.4, 0.75); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const c = k - 4.6; S.aim(RDX, -3); S.hemi.intensity = 0.8; S.key.intensity = 0.6;
    WAVE1.forEach((w, i) => { const u = (c * 0.8 + i / 3) % 1; w.scale.setScalar(0.6 + u); w.material.opacity = 0.9 * (1 - u); w.visible = true; });
    PLANE1.visible = c > 1.0; PLANE1.position.x = RDX - 0.8 + ((c - 1.0) * 0.5) % 1.8; PLANE1.position.y = 2.15;
    const v = ease(clamp(c / 4.4)); look(RDX + lerp(0.2, 0.1, v), lerp(1.75, 1.7, v), lerp(-0.6, -1.0, v), RDX + 0.1, 1.55, -2.6, 54); }
  pin(tLight, 1.05); pin(tRadio, 1.05);
  if (!quiz) { tLight.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tLight.visible = false; tRadio.userData.pop((t - 4.7) / 0.35); }
  return qs;
}
function shotWork(t) { // 2段目 9〜17：主人公は、保険会社で働く明るい男。生まれてから一度も、島を出たことがない
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -3); S.hemi.intensity = 1.3; S.key.intensity = 1.1;
    TRU2.userData.arms.forEach((a, i) => a.rotation.x = -1.2 - Math.abs(Math.sin(t * 9 + i * 1.7)) * 0.15); PHONE2.visible = false; TRU2.userData.head.rotation.z = Math.sin(t * 2) * 0.1; TRU2.userData.head.rotation.y = 0.35;
    const u = ease(t / 4.3); look(BX + lerp(1.4, 1.2, u), lerp(2.3, 2.2, u), lerp(-3.4, -3.1, u), BX, 1.3, -1.1, 58); }
  else { const c = t - 4.3; S.aim(DKX, -6); S.hemi.intensity = 1.2; S.key.intensity = 1.2; qs.background.set('#b8d8f0'); qs.fog.color.set('#b8d8f0');
    const back = ease(clamp((c - 1.0) / 1.4)); TRU2B.position.z = -6.4 + back * 1.2; TRU2B.userData.arms.forEach((a, i) => { a.rotation.x = -0.6 * back; a.rotation.z = (i ? -1 : 1) * 0.3 * back; }); TRU2B.userData.head.rotation.x = 0.4 - back * 0.3;
    BOAT2.rotation.z = Math.sin(c * 1.5) * 0.03;
    const v = ease(clamp(c / 3.7)); look(DKX + lerp(2.6, 2.2, v), lerp(2.2, 2.1, v), lerp(-1.6, -2.4, v), DKX, 1.3, -6.2, 58); }
  pin(tWork, 1.05); pin(tIsle, 1.05);
  tWork.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tWork.visible = false; tIsle.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCrowd(t) { // 3段目 17〜25：人ごみで、死んだはずの父を見かける。その老人は、すぐに連れ去られる
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -6); S.hemi.intensity = 1.2; S.key.intensity = 1.2;
    CROWD3.forEach((p, i) => { p.position.x = CX + [-5, -3, -1.4, 2.6, 4.4, 6][i % 6] + p.userData.dir * 0.4 * ((t * 0.8 + p.userData.ph) % 2 - 1); p.rotation.y = p.userData.dir > 0 ? Math.PI / 2 : -Math.PI / 2; poseWalk(p, t * 6 + p.userData.ph, 0.8); });
    OLD3.userData.head.rotation.y = Math.sin(t) * 0.2;
    const u = ease(t / 4.3); look(CX + lerp(0.8, 0.6, u), lerp(1.75, 1.7, u), lerp(2.0, 0.8, u), CX + 0.6, 1.5, -6.6, 54); }
  else { const c = t - 4.3; S.aim(BUSX, -6); S.hemi.intensity = 1.2; S.key.intensity = 1.2;
    const g = ease(clamp(c / 2.2)); OLD3B.position.set(BUSX + 1.6 + g * 1.4, 0, -4.6 - g * 0.6); poseWalk(OLD3B, c * 5, 0.5); OLD3B.rotation.y = Math.PI / 2;
    MEN3.forEach((m, i) => { m.position.set(BUSX + (i ? 2.2 : 1.0) + g * 1.4, 0, -4.7 - g * 0.6 + (i ? 0.5 : -0.5)); m.rotation.y = Math.PI / 2; m.userData.arms[i ? 0 : 1].rotation.x = -1.0; poseWalk(m, c * 5 + i, 0.5); });
    TRU3.userData.arms[0].rotation.x = -1.6; TRU3.position.x = BUSX + 4.6 + Math.sin(c * 6) * 0.03;
    const v = ease(clamp(c / 3.7)); look(BUSX + lerp(6.0, 5.6, v), lerp(2.0, 1.95, v), lerp(3.0, 2.4, v), BUSX + 2.2, 1.3, -5.0, 58); }
  pin(tDad, 1.05); pin(tTaken, 1.05);
  tDad.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tDad.visible = false; tTaken.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotGirl(t) { // 4段目 25〜33：忘れられないのは、学生時代に会った女性。いつか島を出て、彼女をさがしに行きたい
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -5); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.85, '#060a18');
    GIRL4.userData.arms[0].rotation.x = -0.8 - Math.sin(t * 2) * 0.2; GIRL4.userData.head.rotation.y = t > 2 ? 0.4 : 0; BOY4.userData.head.rotation.y = 0.2;
    const u = ease(t / 4.3); look(DX + lerp(0.2, 0.1, u), lerp(1.6, 1.55, u), lerp(-1.4, -2.0, u), DX, 1.4, -5.2, 54); }
  else { const c = t - 4.3; S.aim(GLX, -3); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.7, '#08060a');
    GLOBE4.children[1].rotation.y = c * 0.3; GLOBE4.rotation.y = 0;
    TRU4.userData.arms[0].rotation.x = -1.4; hold(TRU4, DOT4, 0, [0, -0.7, 0.05]); DOT4.visible = c > 1.2;
    const v = ease(clamp(c / 3.7)); look(GLX + lerp(-1.2, -1.0, v), lerp(1.9, 1.85, v), lerp(-1.0, -1.6, v), GLX - 0.3, 1.5, -3.0, 56); }
  if (t < 4.3) DOT4.visible = false;
  pin(tGirl, 1.05); pin(tFind, 1.05);
  tGirl.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tGirl.visible = false; tFind.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：1998年の、アメリカ映画。主演は、ジム・キャリー
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N98.position.set(EX, 1.3, -4.6); N98.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(STX, -3); S.hemi.intensity = 0.3; S.key.intensity = 0.2; S.darken(0.85, '#06040a'); SP5.intensity = 6;
    const ph = Math.floor(c / 1.2) % 3; ACT5.userData.arms.forEach((a, i) => { a.rotation.x = [-2.8, -1.4, -0.4][(ph + i) % 3]; a.rotation.z = (i ? -1 : 1) * [0.6, 0.2, 0.9][ph]; }); ACT5.userData.head.rotation.z = [0.3, -0.3, 0][ph]; ACT5.position.y = 0.5 + Math.abs(Math.sin(c * 5)) * 0.12;
    FACES5.forEach((f, i) => { f.position.set(STX - 1.2 + i * 1.2, 2.75, -3); f.userData.pop((c - 0.5 - i * 1.2) / 0.3); });
    const v = ease(clamp(c / 4.7)); look(STX + lerp(0.3, 0.1, v), lerp(2.0, 1.95, v), lerp(2.6, 1.8, v), STX, 1.9, -3, 58); }
  pin(t1998, 1.05); pin(tJim, 1.05);
  t1998.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t1998.visible = false; tJim.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCams(t) { // 6段目 42〜49（決め手）：彼の人生は、生まれた時から24時間撮影。世界中に、テレビで放送されていた
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -6); S.hemi.intensity = 1.2; S.key.intensity = 1.2;
    CAMS6.forEach((c, i) => { c.visible = t > 0.4 + i * 0.25; c.userData.rec.visible = Math.sin(t * 6 + i) > 0; });
    TRU6.userData.arms[1].rotation.x = -0.3; TRU6.userData.head.rotation.y = Math.sin(t * 1.2) * 0.3;
    const u = ease(t / 3.4); look(FX + lerp(0.4, 0.2, u), lerp(2.0, 1.9, u), lerp(4.2, 3.4, u), FX, 2.0, -3.4, 68); }
  else { const c = t - 3.4; S.aim(WDX, -8); S.hemi.intensity = 0.8; S.key.intensity = 0.8; S.darken(0.9, '#02030c');
    EARTH6.rotation.y = c * 0.4; TVS6.forEach((g, i) => { g.visible = c > i * 0.08; g.children[1].material.color.setHSL(0.56, 0.6, 0.7 + Math.sin(c * 4 + i) * 0.05); });
    const v = ease(clamp(c / 3.6)); look(WDX + lerp(0.4, 0.2, v), lerp(3.4, 3.2, v), lerp(1.8, 0.6, v), WDX, 2.6, -8, 62); }
  pin(t24, 1.05); pin(tTV, 1.05);
  if (!late) t24.userData.pop((t - 0.3) / 0.35); else tTV.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（朝の通りに戻る）
  shotLight(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotLight(t, 0) },
  { a: 9, b: 17, f: shotWork },
  { a: 17, b: 25, f: shotCrowd },
  { a: 25, b: 33, f: shotGirl },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotCams },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '朝、空から急に<br>ライトが落ちてくる。'],
  [4.6, 9.0, 'ラジオは、<br>飛行機の部品だと言う。'],
  [9.2, 13.2, '主人公は、保険会社で働く<br>明るい男。'],
  [13.2, 17.0, '生まれてから一度も、<br>島を出たことがない。'],
  [17.2, 21.0, '人ごみで、<br>死んだはずの父を見かける。'],
  [21.0, 25.0, 'その老人は、<br>すぐに連れ去られる。'],
  [25.2, 29.0, '忘れられないのは、<br>学生時代に会った女性。'],
  [29.0, 33.0, 'いつか島を出て、<br>彼女をさがしに行きたい。'],
  [33.2, 37.4, '1998年の、<br>アメリカ映画。'],
  [37.4, 41.8, '主演は、<br>ジム・キャリー。'],
  [42.2, 45.6, '彼の人生は、<br>生まれた時から24時間撮影。'],
  [45.6, 49.0, '世界中に、<br>テレビで放送されていた。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>トゥルーマン・ショー。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q248', v2: true, answer: 'トゥルーマン・ショー',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'mystery', seed: 24810,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 1.2, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.3, 'whoosh'], [1.2, 'poof', 0.6], [1.6, 'bubble'], [4.8, 'whoosh'], [5.4, 'meter', 0.3], [9.0, 'whoosh'], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.4, 'whoosh'], [25.0, 'whoosh'], [29.4, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.6, 'whoosh'], [38.2, 'bubble'], [42.0, 'whoosh'], [42.6, 'meter', 0.4], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'トゥルーマン・ショー': 'トゥルーマンショー', '朝': 'あさ', '空から急に': 'そらからきゅうに', '落ちてくる': 'おちてくる', '飛行機の部品': 'ひこうきのぶひん', '言う': 'いう', '主人公': 'しゅじんこう', '保険会社で働く': 'ほけんがいしゃではたらく', '明るい男': 'あかるいおとこ', '生まれてから一度も': 'うまれてからいちども', '島を出た': 'しまをでた', '人ごみ': 'ひとごみ', '死んだはずの父': 'しんだはずのちち', '見かける': 'みかける', '老人': 'ろうじん', '連れ去られる': 'つれさられる', '忘れられない': 'わすれられない', '学生時代に会った女性': 'がくせいじだいにあったじょせい', '島を出て': 'しまをでて', '彼女': 'かのじょ', '行きたい': 'いきたい', '1998年': 'せんきゅうひゃくきゅうじゅうはちねん', 'アメリカ映画': 'アメリカえいが', '主演': 'しゅえん', '彼の人生': 'かれのじんせい', '生まれた時から24時間撮影': 'うまれたときからにじゅうよじかんさつえい', '世界中': 'せかいじゅう', '放送されていた': 'ほうそうされていた', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n朝、空から急にライトが落ちてくる。ラジオは、飛行機の部品だと言う。主人公は、保険会社で働く明るい男。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'Hulu', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'トゥルーマン・<br>ショー', info: 'Netflix・Hulu｜映画・103分', answerSize: 112 });
