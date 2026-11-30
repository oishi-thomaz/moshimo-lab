import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #168 ぼっち・ざ・ろっく！（アニメ・日本・2022年10月〜12月・第1期 全12話。U-NEXT・Hulu ほかで見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/botsuchizarotsuku（シーズン1・12エピソード：Netflix, Hulu, U-NEXT, Amazon Prime Video ほかで見放題。
//   Prime Video は「終了まであと6日」の表示があったので info には入れない）で2026/11/30確認。Filmarks 4.1・レビュー33,817件 filmarks.com/animes/2459/3144）
// 確かめた事実（2026/11/30）：
//   ・JustWatch のあらすじ：会話の頭に必ず「あっ」って付けてしまう極度の人見知りで陰キャな少女。バンド活動に憧れギターを始めるも友達がいないため、
//     一人で毎日6時間ギターを弾く中学生時代を過ごす。演奏動画をネットに投稿したりしていると、友達が一人も出来ないまま高校生に。
//     ある日、バンドでドラムをやっている少女に声をかけられたことで、日常が少しずつ変わっていく
//   ・ja.wikipedia.org ぼっち・ざ・ろっく! ：原作は はまじあき の4コマ漫画（まんがタイムきららMAX）。テレビアニメ第1期は2022年10月〜12月。
//     主人公は高校1年生で極度の人見知り。追い詰められるとゴミ箱や段ボールに隠れ、家では押し入れにこもってギターを弾く。
//     中学の約3年間、毎日6時間以上ギターを練習。顔が映らないように撮った演奏動画をネットに投稿していて、多くのファンがいる。
//     ドラムの少女が、ギターが抜けたバンドのライブの助っ人として公園にいた主人公に声をかけ、ライブハウスへ連れて行く
// 構成（ヒント6段）：1 休み時間、机に突っ伏したままの少女・本当は、誰かに話しかけてほしい → 2 主人公は、極度の人見知りの女子高生・中学のころから毎日6時間ギター
//   → 3 地下にある、小さなライブハウス・うす暗いフロアに、まぶしい照明 → 4 公園でドラムの女の子に声をかけられた・ライブの助っ人を頼まれてしまう
//   → 5 2022年の日本のアニメ・全12話、原作は4コマまんが → 6 決め手：ネットでは顔を隠した凄腕ギタリスト・落ち着く場所は、押し入れの中
// 結末・ライブがどうなるかは言わない。登場人物の名前・バンド名・地名・ネットでの名前は出さない。アニメの絵・キャラクターの見た目（髪の色・髪飾り・ジャージ）・ロゴは使わない。
// 押し入れ・ネットの動画は6段目まで見せない。人は汎用の3D
const S = quizStage({ bg: '#1a1e2c', floor: '#3a3a40', fogNear: 30, fogFar: 120 });
const qs = S.scene;
const R = rng(16810);

const GIRL = { skin: '#f6dcc4', hair: '#2a2228', shirt: '#2a3048', pants: '#3a3a52', long: true, skirt: true };
const HOME = { skin: '#f6dcc4', hair: '#2a2228', shirt: '#8a8a94', pants: '#5a5a66', long: true };
const DRUM = { skin: '#f4d3b5', hair: '#c89a4a', shirt: '#e8e4da', pants: '#3a3a52', skirt: true };
const CLASS = [{ skin: '#f1c9a5', hair: '#1d1a19', shirt: '#2a3048', pants: '#3a3a52', long: true, skirt: true }, { skin: '#e8b98f', hair: '#4a3426', shirt: '#2a3048', pants: '#3a3a52', long: true, skirt: true },
  { skin: '#f5d3b5', hair: '#2c2421', shirt: '#2a3048', pants: '#3a3a52' }, { skin: '#f1c9a5', hair: '#6b4a33', shirt: '#2a3048', pants: '#3a3a52', long: true, skirt: true }, { skin: '#d9a57c', hair: '#1a1a22', shirt: '#2a3048', pants: '#3a3a52' }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function guitar(body = '#2a2a2e') { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 20), mat(body)); b.rotation.x = Math.PI / 2; g.add(b);
  const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.07, 20), mat(body)); b2.rotation.x = Math.PI / 2; b2.position.y = 0.24; g.add(b2);
  const pg = box(0.12, 0.16, 0.01, mat('#f0f0ec')); pg.position.set(0.05, 0.02, 0.04); g.add(pg);
  const nk = box(0.06, 0.62, 0.04, mat('#6a4a2a')); nk.position.y = 0.66; g.add(nk); const hd = box(0.09, 0.14, 0.04, mat('#1a1a1a')); hd.position.y = 1.02; g.add(hd); return g; }
function desk(x, z, c = '#b8925a') { const g = new THREE.Group(); const tp = box(0.7, 0.05, 0.5, mat(c)); tp.position.y = 0.74; g.add(tp); for (const sx of [-0.3, 0.3]) for (const sz of [-0.2, 0.2]) { const l = box(0.04, 0.74, 0.04, mat('#6a6a70')); l.position.set(sx, 0.37, sz); g.add(l); } g.position.set(x, 0, z); qs.add(g); return g; }
function chair(x, z, ry = 0) { const g = new THREE.Group(); const s = box(0.42, 0.04, 0.4, mat('#a8824a')); s.position.y = 0.44; g.add(s); const b = box(0.42, 0.4, 0.04, mat('#a8824a')); b.position.set(0, 0.68, -0.19); g.add(b); for (const sx of [-0.18, 0.18]) for (const sz of [-0.17, 0.17]) { const l = box(0.03, 0.44, 0.03, mat('#6a6a70')); l.position.set(sx, 0.22, sz); g.add(l); } g.position.set(x, 0, z); g.rotation.y = ry; qs.add(g); return g; }
function sit(p, y = -0.36) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }

// ---------- 1段目. 休み時間の教室（x=0）。窓ぎわの席で机に突っ伏す少女、まわりではおしゃべりの輪 ----------
{ const fl = box(12, 0.04, 9, mat('#b89a70')); fl.position.set(0, 0.03, -4); qs.add(fl); const wl = box(12, 4, 0.3, mat('#e8e4d8')); wl.position.set(0, 2, -8.4); qs.add(wl);
  const bd = box(4.4, 1.3, 0.05, mat('#2e4a3a')); bd.position.set(-1.6, 2.1, -8.22); qs.add(bd);
  const ww = box(0.3, 4, 9, mat('#e8e4d8')); ww.position.set(3.4, 2, -4); qs.add(ww);
  for (let i = 0; i < 3; i++) { const w = box(0.05, 1.6, 1.6, gl('#bfe0f4')); w.position.set(3.24, 2.1, -6.6 + i * 2.2); qs.add(w); }
  const L = new THREE.PointLight('#fff6e4', 2.2, 12); L.position.set(2, 3, -4); qs.add(L); }
for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) desk(-2.6 + c * 1.5, -6.8 + r * 1.6, '#c8a26a');
const DESK1 = desk(2.1, -4.55); chair(2.1, -5.0, 0);
const GIRL1 = person(GIRL, 2.1, -5.05, 0); sit(GIRL1);
GIRL1.userData.arms.forEach((a, i) => { a.rotation.x = -1.45; a.rotation.z = (i ? -1 : 1) * 0.35; });
const CL1 = CLASS.map((o, i) => person(o, [-1.6, -0.9, -1.3, 0.2, 0.8][i], [-6.0, -5.8, -5.1, -7.0, -6.6][i], [0.9, -1.4, 3.0, 1.2, -2.0][i]));
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#d0457a', sx: 0.5 }); qs.add(Q1);
const tBreak = tag('休み時間、机に突っ伏したままの少女', { size: 40, w: 960, bg: '#14161c', sx: 2.1 }); qs.add(tBreak);
const tWait = tag('本当は、誰かに話しかけてほしい', { size: 44, w: 900, bg: '#d0457a', sx: 2.0 }); qs.add(tWait);

// ---------- 2段目. 夜の自分の部屋（x=50）。床に座ってギターを弾く少女、壁の時計、「毎日6時間」の札 ----------
const AX = 50;
{ const fl = box(8, 0.04, 7, mat('#8a6a4a')); fl.position.set(AX, 0.03, -4); qs.add(fl); const wl = box(8, 4, 0.3, mat('#d8cfc0')); wl.position.set(AX, 2, -7.4); qs.add(wl);
  const win = box(1.4, 1.2, 0.05, gl('#1a2a4a')); win.position.set(AX + 2, 2.3, -7.22); qs.add(win); const mn = new THREE.Mesh(new THREE.CircleGeometry(0.14, 16), gl('#f4f0d0')); mn.position.set(AX + 2.3, 2.6, -7.18); qs.add(mn);
  const bed = box(1.6, 0.4, 2.2, mat('#7a8ab0')); bed.position.set(AX - 2.4, 0.2, -5.8); qs.add(bed);
  const L = new THREE.PointLight('#ffe2b0', 2.4, 9); L.position.set(AX, 2.8, -4); qs.add(L); }
const CLOCK2 = new THREE.Group(); { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.06, 28), mat('#f8f6f0')); f.rotation.x = Math.PI / 2; CLOCK2.add(f);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.04, 8, 28), mat('#3a3a40')); CLOCK2.add(rim); }
const HAND_H = box(0.04, 0.2, 0.02, mat('#1a1a1a')); HAND_H.geometry.translate(0, 0.1, 0); HAND_H.position.z = 0.05; CLOCK2.add(HAND_H);
const HAND_M = box(0.03, 0.3, 0.02, mat('#c83a3a')); HAND_M.geometry.translate(0, 0.15, 0); HAND_M.position.z = 0.06; CLOCK2.add(HAND_M);
CLOCK2.position.set(AX - 0.9, 2.7, -7.2); qs.add(CLOCK2);
const GIRL2 = person(HOME, AX, -5.0, 0.15); sit(GIRL2, -0.5);
const GT2 = guitar('#3a3a44'); GT2.position.set(AX + 0.05, 0.7, -4.75); GT2.rotation.set(0.1, 0.15, -1.15); qs.add(GT2);
GIRL2.userData.arms[0].rotation.set(-0.9, 0, 0.5); GIRL2.userData.arms[1].rotation.set(-0.7, 0, -0.2);
const H6 = tag('毎日6時間', { size: 70, w: 420, h: 140, bg: '#e6b450', color: '#14161c', sx: 0.85 }); qs.add(H6);
const tShy = tag('主人公は、極度の人見知りの女子高生', { size: 40, w: 960, bg: '#14161c', sx: 2.1 }); qs.add(tShy);
const tPractice = tag('中学のころから、毎日6時間ギター', { size: 42, w: 920, bg: '#d0457a', sx: 2.05 }); qs.add(tPractice);

// ---------- 3段目. 地下の小さなライブハウス（x=100）。ステージにアンプとドラム、マイクスタンド、色の照明 ----------
const BX = 100;
{ const fl = box(12, 0.04, 10, mat('#1e1e22')); fl.position.set(BX, 0.03, -4); qs.add(fl); const wl = box(12, 5, 0.3, mat('#16161a')); wl.position.set(BX, 2.5, -9.2); qs.add(wl);
  for (const s of [-1, 1]) { const sw = box(0.3, 5, 10, mat('#1a1a1e')); sw.position.set(BX + s * 6, 2.5, -4); qs.add(sw); }
  const stg = box(8, 0.5, 3.2, mat('#2a2622')); stg.position.set(BX, 0.25, -7.4); qs.add(stg);
  for (const s of [-1, 1]) { const amp = box(0.9, 1.0, 0.6, mat('#121214')); amp.position.set(BX + s * 2.6, 1.0, -8.4); qs.add(amp); const gr = box(0.8, 0.8, 0.02, mat('#3a3a3a')); gr.position.set(BX + s * 2.6, 1.0, -8.09); qs.add(gr); }
  const drum = new THREE.Group(); const kick = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.4, 24), mat('#e8e4da')); kick.rotation.x = Math.PI / 2; kick.position.y = 0.4; drum.add(kick);
  for (const s of [-1, 1]) { const tm = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.2, 18), mat('#c83a3a')); tm.position.set(s * 0.45, 0.75, 0.1); drum.add(tm); const cy = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.01, 20), mat('#d8b040')); cy.position.set(s * 0.85, 1.2, -0.1); cy.rotation.z = s * 0.2; drum.add(cy); const st = box(0.02, 1.2, 0.02, mat('#8a8a8a')); st.position.set(s * 0.85, 0.6, -0.1); drum.add(st); }
  drum.position.set(BX, 0.5, -8.2); qs.add(drum);
  const mic = new THREE.Group(); const ms = box(0.03, 1.5, 0.03, mat('#8a8a8a')); ms.position.y = 0.75; mic.add(ms); const mh = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), mat('#2a2a2a')); mh.position.y = 1.52; mic.add(mh); mic.position.set(BX, 0.5, -6.6); qs.add(mic);
  const bar = box(3, 1.1, 0.6, mat('#3a2a22')); bar.position.set(BX - 4.2, 0.55, -2.4); qs.add(bar);
  const stair = new THREE.Group(); for (let i = 0; i < 6; i++) { const st = box(1.4, 0.2, 0.35, mat('#2e2e34')); st.position.set(0, 0.1 + i * 0.22, -i * 0.35); stair.add(st); } stair.position.set(BX + 4.6, 0, -1.6); qs.add(stair); }
const LIGHTS3 = [], BEAM3 = []; ['#ff3a7a', '#3a8aff', '#ffd040', '#40e0a0'].forEach((c, i) => { const L = new THREE.SpotLight(c, 6, 14, 0.36, 0.5, 1); L.position.set(BX - 3 + i * 2, 4.6, -5.5); L.target.position.set(BX - 1.5 + i, 0.5, -7.4); qs.add(L); qs.add(L.target);
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.3, 12), gl(c)); can.position.set(BX - 3 + i * 2, 4.6, -5.5); qs.add(can); LIGHTS3.push(L);
  const bm = new THREE.Mesh(new THREE.ConeGeometry(0.9, 4.2, 16, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })); bm.position.set(BX - 3 + i * 2, 2.5, -6.4); bm.rotation.x = 0.4; bm.rotation.z = (i - 1.5) * -0.25; qs.add(bm); BEAM3.push(bm); });
const CROWD3 = [0, 1, 2, 3, 4].map(i => { const p = makePerson({ skin: '#e8c09a', hair: '#1a1410', shirt: ['#3a3a4a', '#5a2a3a', '#2a3a5a', '#4a4a3a', '#3a2a4a'][i], pants: '#22222a', long: i % 2 === 1 }); p.position.set(BX - 2.4 + i * 1.2, 0, -5.0 - (i % 2) * 0.4); p.rotation.y = Math.PI; qs.add(p); return p; });
const tUnder = tag('地下にある、小さなライブハウス', { size: 44, w: 880, bg: '#14161c', sx: 1.95 }); qs.add(tUnder);
const tLight = tag('うす暗いフロアに、まぶしい照明', { size: 44, w: 880, bg: '#d0457a', sx: 1.95 }); qs.add(tLight);

// ---------- 4段目. 夕方の公園（x=150）。ベンチにギターケースを背負った少女、手をのばすドラムの女の子 ----------
const CX = 150;
{ const gr = box(16, 0.04, 12, mat('#6a8a4a')); gr.position.set(CX, 0.03, -6); qs.add(gr); const path = box(16, 0.05, 1.6, mat('#c8b48a')); path.position.set(CX, 0.04, -3.6); qs.add(path);
  for (let i = 0; i < 4; i++) { const tr = box(0.24, 1.8, 0.24, mat('#5a3a24')); tr.position.set(CX - 6 + i * 4, 0.9, -10); qs.add(tr); const lv = new THREE.Mesh(new THREE.SphereGeometry(1.1, 12, 10), mat('#4a7a3a')); lv.position.set(CX - 6 + i * 4, 2.4, -10); qs.add(lv); }
  const sw = new THREE.Group(); for (const s of [-1, 1]) { const p = box(0.08, 2.0, 0.08, mat('#c83a3a')); p.position.set(s * 0.9, 1.0, 0); sw.add(p); } const tb = box(1.9, 0.08, 0.08, mat('#c83a3a')); tb.position.y = 2.0; sw.add(tb);
  const seat = box(0.5, 0.05, 0.25, mat('#3a3a3a')); seat.position.y = 0.5; sw.add(seat); sw.position.set(CX + 3.2, 0, -7); qs.add(sw);
  const sun = new THREE.Mesh(new THREE.SphereGeometry(2.6, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffa860', fog: false })); sun.position.set(CX - 12, 5, -60); qs.add(sun); }
const BENCH4 = new THREE.Group(); { const s = box(1.8, 0.08, 0.5, mat('#8a5a3a')); s.position.y = 0.45; BENCH4.add(s); const b = box(1.8, 0.4, 0.06, mat('#8a5a3a')); b.position.set(0, 0.75, -0.24); BENCH4.add(b); for (const x of [-0.8, 0.8]) { const l = box(0.06, 0.45, 0.45, mat('#3a3a3a')); l.position.set(x, 0.22, 0); BENCH4.add(l); } }
BENCH4.position.set(CX - 0.4, 0, -5.6); qs.add(BENCH4);
const GIRL4 = person(GIRL, CX - 0.6, -5.45, 0); sit(GIRL4, -0.4); GIRL4.userData.arms.forEach(a => a.rotation.x = -0.4);
const CASE4 = box(0.42, 1.15, 0.16, mat('#1a1a1e')); CASE4.position.set(CX - 0.6, 1.05, -5.75); CASE4.rotation.z = 0.12; qs.add(CASE4);
const DRUM4 = person(DRUM, CX + 0.9, -4.7, -0.9);
const STICK4 = [0, 1].map(i => { const s = box(0.025, 0.42, 0.025, mat('#e0c890')); qs.add(s); return s; });
const tCall = tag('公園で、ドラムの女の子に声をかけられた', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tCall);
const tHelp = tag('ライブの助っ人を、頼まれてしまう', { size: 44, w: 900, bg: '#d0457a', sx: 2.0 }); qs.add(tHelp);

// ---------- 5段目. 夜の居間のテレビ（x=200）。光る画面とソファ、「全12話」の札 ----------
const DX = 200;
{ const fl = box(8, 0.04, 7, mat('#3a3430')); fl.position.set(DX, 0.03, -2); qs.add(fl); const wl = box(8, 3.6, 0.2, mat('#2e2a34')); wl.position.set(DX, 1.8, -5.2); qs.add(wl);
  const sofa = box(2.6, 0.5, 0.9, mat('#6a3a4a')); sofa.position.set(DX, 0.3, -0.4); qs.add(sofa); }
const TV5 = box(2.6, 1.5, 0.12, mat('#121214')); TV5.position.set(DX, 1.6, -4.9); qs.add(TV5);
const SCR5 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.32), new THREE.MeshBasicMaterial({ color: '#ca7aa0' })); SCR5.position.set(DX, 1.6, -4.83); qs.add(SCR5);
const STAND5 = box(2.2, 0.6, 0.5, mat('#4a3a2e')); STAND5.position.set(DX, 0.3, -4.8); qs.add(STAND5);
const L5 = new THREE.PointLight('#ffb0d0', 3, 8); L5.position.set(DX, 1.6, -3.8); qs.add(L5);
const N12 = tag('全12話', { size: 80, w: 300, h: 140, bg: '#e6b450', color: '#14161c', sx: 0.62 }); qs.add(N12);
const BOOK5 = new THREE.Group(); for (let k = 0; k < 4; k++) { const fr = box(0.5, 0.36, 0.02, mat('#f8f6f0')); fr.position.set(0, 0.6 - k * 0.4, 0); BOOK5.add(fr); const ln = box(0.5, 0.36, 0.005, new THREE.MeshBasicMaterial({ color: '#2a2a2a', wireframe: true })); ln.position.set(0, 0.6 - k * 0.4, 0.012); BOOK5.add(ln); }
qs.add(BOOK5);
const t2022 = tag('2022年の、日本のアニメ', { size: 50, w: 780, bg: '#e6b450', color: '#14161c', sx: 1.8 }); qs.add(t2022);
const t4koma = tag('原作は、4コマまんが', { size: 52, w: 720, bg: '#d0457a', sx: 1.7 }); qs.add(t4koma);

// ---------- 6段目. 押し入れの中（x=250）。ふすまを開けた押し入れでギターを弾く少女、光るノートパソコン ----------
const EX = 250;
{ const fl = box(8, 0.04, 8, mat('#c8b080')); fl.position.set(EX, 0.03, -4); qs.add(fl); const wl = box(8, 4, 0.3, mat('#d8cfb8')); wl.position.set(EX, 2, -7.6); qs.add(wl);
  const back = box(2.4, 2.1, 0.05, mat('#3a3028')); back.position.set(EX, 1.05, -7.5); qs.add(back); for (const s of [-1, 1]) { const sd = box(0.06, 2.1, 1.2, mat('#4a3e30')); sd.position.set(EX + s * 1.2, 1.05, -6.9); qs.add(sd); }
  const shelf = box(2.4, 0.06, 1.2, mat('#8a7050')); shelf.position.set(EX, 2.05, -6.9); qs.add(shelf); const flr = box(2.2, 0.06, 1.1, mat('#a88a60')); flr.position.set(EX, 0.5, -6.9); qs.add(flr);
  for (const s of [-1, 1]) { const fu = box(1.2, 1.9, 0.05, mat('#f0ead8')); fu.position.set(EX + s * 1.85, 1.05, -6.3); qs.add(fu); for (let k = 0; k < 3; k++) { const fr = box(1.2, 0.03, 0.02, mat('#8a7050')); fr.position.set(EX + s * 1.85, 0.4 + k * 0.6, -6.27); qs.add(fr); } } }
const L6 = new THREE.PointLight('#a8c8ff', 2.2, 4); L6.position.set(EX + 0.4, 1.0, -6.4); qs.add(L6);
const GIRL6 = person(HOME, EX - 0.3, -7.05, 0.2, 0.0); sit(GIRL6, -0.27);
const GT6 = guitar('#3a3a44'); GT6.position.set(EX - 0.25, 0.98, -6.8); GT6.rotation.set(0.1, 0.2, -1.15); qs.add(GT6);
GIRL6.userData.arms[0].rotation.set(-0.9, 0, 0.5); GIRL6.userData.arms[1].rotation.set(-0.7, 0, -0.2);
const PC6 = new THREE.Group(); { const b = box(0.5, 0.03, 0.34, mat('#2a2a2e')); PC6.add(b); const sc = box(0.5, 0.32, 0.02, mat('#2a2a2e')); sc.position.set(0, 0.16, -0.17); sc.rotation.x = -0.2; PC6.add(sc);
  const gl6 = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.28), new THREE.MeshBasicMaterial({ color: '#a8d0ff' })); gl6.position.set(0, 0.16, -0.155); gl6.rotation.x = -0.2; PC6.add(gl6);
  const play = new THREE.Mesh(new THREE.CircleGeometry(0.05, 3), new THREE.MeshBasicMaterial({ color: '#ffffff' })); play.position.set(0, 0.16, -0.15); play.rotation.x = -0.2; PC6.add(play); }
PC6.position.set(EX + 0.6, 0.55, -6.7); PC6.rotation.y = -0.6; qs.add(PC6);
const HEART6 = []; for (let i = 0; i < 6; i++) { const h = tag('♥', { size: 70, w: 110, h: 110, bg: 'rgba(0,0,0,0)', color: '#ff5a8a', sx: 0.22 }); qs.add(h); HEART6.push(h); }
const tNet = tag('ネットでは、顔を隠した凄腕ギタリスト', { size: 40, w: 960, bg: '#14161c', sx: 2.1 }); qs.add(tNet);
const tCloset = tag('落ち着く場所は、押し入れの中', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(tCloset);

// ---------- shots ----------
const ALL = [tBreak, tWait, tShy, tPractice, tUnder, tLight, tCall, tHelp, t2022, t4koma, tNet, tCloset, Q1, H6, N12, ...HEART6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotClass(t, quiz = 0) { // 1段目 0〜9：休み時間、机に突っ伏したままの少女。本当は、誰かに話しかけてほしい（0秒目がサムネ）
  base(); S.aim(0, -5); lift(0); S.hemi.intensity = 1.15; S.key.intensity = 1.0;
  qs.background.set('#cfe4f0'); qs.fog.color.set('#cfe4f0');
  const peek = !quiz && t > 5.0 && t < 7.4;
  GIRL1.userData.head.rotation.x = peek ? 0.5 : 0.95; GIRL1.userData.head.rotation.y = peek ? -0.55 : 0;
  CL1.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(t * 1.6 + i) * 0.25; p.userData.arms[1].rotation.x = -0.4 + Math.sin(t * 3 + i * 2) * 0.35; });
  Q1.position.set(1.45, 1.55, -5.2); Q1.userData.pop(1); if (!quiz && t > 4.3) Q1.visible = false;
  const u = ease(t / 9);
  if (quiz || t < 4.6) look(lerp(2.6, 2.4, u), lerp(1.9, 1.85, u), lerp(-1.6, -1.9, u), 1.2, 1.0, -5.8, 58);
  else { const v = ease(clamp((t - 4.6) / 4.4)); look(lerp(2.5, 2.4, v), lerp(1.35, 1.3, v), lerp(-3.0, -3.2, v), 2.1, 0.95, -5.0, 52); }
  pin(tBreak, 1.05); pin(tWait, 1.05);
  if (!quiz) { tBreak.userData.pop((t - 1.6) / 0.35); if (t > 5.2) tBreak.visible = false; tWait.userData.pop((t - 5.5) / 0.35); }
  return qs;
}
function shotRoom(t) { // 2段目 9〜17：主人公は、極度の人見知りの女子高生。中学のころから、毎日6時間ギター
  base(); S.aim(AX, -5); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.3, '#0a0c18');
  GIRL2.userData.arms[1].rotation.x = -0.7 + Math.sin(t * 16) * 0.12;
  GIRL2.userData.head.rotation.x = 0.35;
  HAND_M.rotation.z = -t * 2.4; HAND_H.rotation.z = -t * 0.2;
  const pr = t > 4.3;
  H6.position.set(AX - 0.9, 2.05, -6.9); H6.userData.pop((t - 4.7) / 0.3);
  const u = ease(t / 8);
  if (!pr) look(AX + lerp(1.0, 0.8, u), lerp(1.4, 1.35, u), lerp(-2.0, -2.3, u), AX, 0.7, -5.0, 58);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(AX + lerp(0.6, 0.4, v), lerp(1.7, 1.75, v), lerp(-1.2, -1.5, v), AX - 0.3, 1.5, -5.8, 60); }
  pin(tShy, 1.05); pin(tPractice, 1.05);
  tShy.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tShy.visible = false; tPractice.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotLive(t) { // 3段目 17〜25：地下にある、小さなライブハウス。うす暗いフロアに、まぶしい照明
  base(); S.aim(BX, -6); lift(0); S.hemi.intensity = 0.75; S.key.intensity = 0.35; S.darken(0.85, '#050508');
  BEAM3.forEach((b, i) => { b.material.opacity = t > 4.3 ? 0.22 + Math.sin(t * 5 + i * 1.7) * 0.08 : 0.08; });
  LIGHTS3.forEach((L, i) => { L.intensity = t > 4.3 ? 14 + Math.sin(t * 5 + i * 1.7) * 5 : 6; L.target.position.x = BX - 1.5 + i + Math.sin(t * 1.3 + i) * 0.8; });
  CROWD3.forEach((p, i) => { p.position.y = t > 4.3 ? Math.abs(Math.sin(t * 5 + i)) * 0.06 : 0; });
  const u = ease(t / 8);
  look(BX + lerp(1.6, 0.7, u), lerp(3.3, 3.2, u), lerp(-1.4, -2.0, u), BX, 1.2, -7.8, 62);
  pin(tUnder, 1.05); pin(tLight, 1.05);
  tUnder.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tUnder.visible = false; tLight.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotPark(t) { // 4段目 25〜33：公園で、ドラムの女の子に声をかけられた。ライブの助っ人を、頼まれてしまう
  base(); S.aim(CX, -6); lift(0); S.hemi.intensity = 0.95; S.key.intensity = 0.8; S.darken(0.2, '#ff9a6a');
  qs.background.set('#f0b890'); qs.fog.color.set('#f0b890');
  const ask = t > 4.3;
  DRUM4.userData.arms[0].rotation.x = ask ? -1.3 : -0.3 + Math.sin(t * 3) * 0.1; DRUM4.userData.arms[1].rotation.x = ask ? -0.4 : -0.6;
  DRUM4.updateMatrixWorld(); const hw = new THREE.Vector3(0, -0.6, 0); DRUM4.userData.arms[1].localToWorld(hw); STICK4.forEach((s, i) => { s.position.set(hw.x + i * 0.04, hw.y + 0.05, hw.z); s.rotation.set(0.3, 0, 0.2 + i * 0.15); });
  GIRL4.userData.head.rotation.y = ask ? 0.6 : 0.2; GIRL4.userData.head.rotation.x = ask ? 0.05 : 0.4;
  GIRL4.position.x = CX - 0.6 - (ask ? ease(clamp((t - 4.6) / 0.6)) * 0.12 : 0); CASE4.position.x = GIRL4.position.x;
  const u = ease(t / 8);
  look(CX + lerp(1.0, 0.8, u), lerp(1.55, 1.5, u), lerp(-0.6, -1.0, u), CX + 0.15, 1.05, -5.3, 58);
  pin(tCall, 1.05); pin(tHelp, 1.05);
  tCall.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tCall.visible = false; tHelp.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2022年の、日本のアニメ。原作は、4コマまんが
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.8, '#020204');
  SCR5.material.color.setHSL(0.92, 0.45, 0.6 + Math.sin(t * 3.1) * 0.08); L5.intensity = 3 + Math.sin(t * 3.1) * 0.6;
  N12.position.set(DX + 0.8, 2.1, -3.4); N12.userData.pop((t - 1.0) / 0.3);
  BOOK5.visible = t > 4.3; BOOK5.position.set(DX - 0.65, 1.45, -2.8); BOOK5.scale.setScalar(ease(clamp((t - 4.4) / 0.4)) * 0.7 + 0.001);
  const u = ease(t / 9);
  look(DX + lerp(-0.3, 0.3, u), lerp(1.7, 1.6, u), lerp(1.8, 0.8, u), DX + 0.2, 1.6, -4.8, 62);
  pin(t2022, 1.05); pin(t4koma, 1.05);
  t2022.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2022.visible = false; t4koma.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCloset(t) { // 6段目 42〜49（決め手）：ネットでは、顔を隠した凄腕ギタリスト。落ち着く場所は、押し入れの中
  base(); S.aim(EX, -6); lift(0); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.5, '#0a0806');
  GIRL6.userData.arms[1].rotation.x = -0.7 + Math.sin(t * 16) * 0.12; GIRL6.userData.head.rotation.x = 0.35;
  HEART6.forEach((h, i) => { const ph = (t * 0.45 + i / HEART6.length) % 1; h.visible = t < 3.6; h.position.set(EX + 0.45 + (i % 3) * 0.18 + Math.sin(t * 2 + i) * 0.05, 0.9 + ph * 0.9, -6.6); h.material.opacity = 1 - ph; });
  const u = ease(t / 7);
  if (t < 3.6) look(EX + lerp(1.3, 1.1, u), lerp(1.2, 1.2, u), lerp(-4.4, -4.7, u), EX + 0.2, 0.95, -6.9, 56);
  else { const v = ease(clamp((t - 3.6) / 3.4)); look(EX + lerp(0.4, 0.3, v), lerp(1.5, 1.45, v), lerp(-3.2, -3.6, v), EX, 1.1, -6.9, 60); }
  pin(tNet, 1.05); pin(tCloset, 1.05);
  if (t < 3.6) tNet.userData.pop((t - 0.3) / 0.35); else tCloset.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この作品、わかった？（教室に戻る）
  shotClass(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotClass(t, 0) },
  { a: 9, b: 17, f: shotRoom },
  { a: 17, b: 25, f: shotLive },
  { a: 25, b: 33, f: shotPark },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotCloset },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, '休み時間、<br>机に突っ伏したままの少女。'],
  [5.6, 9.0, '本当は、誰かに<br>話しかけてほしい。'],
  [9.2, 13.2, '主人公は、極度の<br>人見知りの女子高生。'],
  [13.2, 17.0, '中学のころから、<br>毎日6時間ギターを弾いてきた。'],
  [17.2, 21.0, '地下にある、<br>小さなライブハウス。'],
  [21.0, 25.0, 'うす暗いフロアに、<br>まぶしい照明。'],
  [25.2, 29.0, '公園で、ドラムの女の子に<br>声をかけられた。'],
  [29.0, 33.0, 'ライブの助っ人を、<br>頼まれてしまう。'],
  [33.2, 37.4, '2022年の、<br>日本のアニメ。'],
  [37.4, 41.8, '原作は、<br>4コマまんが。'],
  [42.2, 45.4, 'ネットでは、顔を隠した<br>凄腕ギタリスト。'],
  [45.4, 49.0, '落ち着く場所は、<br>押し入れの中。'],
  [49.2, 52.0, 'この作品、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ぼっち・ざ・ろっく！'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q168', v2: true, answer: 'ぼっち・ざ・ろっく！',
    title: 'この作品のタイトルは？',
    titleHtml: 'この作品の<br>タイトルは？',
    mood: 'hopeful', seed: 16810,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 0.8, 5.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.8, 'bubble'], [5.6, 'drone', 0.4], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'bubble'], [25.0, 'whoosh'], [29.0, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ぼっち・ざ・ろっく！': 'ぼっちざろっく', '休み時間': 'やすみじかん', '机': 'つくえ', '突っ伏した': 'つっぷした', '少女': 'しょうじょ', '本当': 'ほんとう', '誰か': 'だれか', '話しかけて': 'はなしかけて', '主人公': 'しゅじんこう', '極度': 'きょくど', '人見知り': 'ひとみしり', '女子高生': 'じょしこうせい', '中学': 'ちゅうがく', '毎日6時間': 'まいにちろくじかん', '弾いてきた': 'ひいてきた', '地下': 'ちか', '小さな': 'ちいさな', 'うす暗い': 'うすぐらい', '照明': 'しょうめい', '公園': 'こうえん', '女の子': 'おんなのこ', '声': 'こえ', '助っ人': 'すけっと', '頼まれて': 'たのまれて', '2022年': 'にせんにじゅうにねん', '日本': 'にほん', '原作': 'げんさく', '4コマ': 'よんこま', '顔': 'かお', '隠した': 'かくした', '凄腕': 'すごうで', '落ち着く': 'おちつく', '場所': 'ばしょ', '押し入れ': 'おしいれ', '中': 'なか', '作品': 'さくひん', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この作品のタイトル、わかる？\n休み時間、机に突っ伏したままの少女。本当は、誰かに話しかけてほしい。主人公は、極度の人見知りの女子高生。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'U-NEXT', 'Hulu', 'アニメ好き', '日本のアニメ'],
  },
});
applyQuizCards({ answer: 'ぼっち・ざ・<br>ろっく！', info: 'U-NEXT・Hulu｜日本のアニメ・全12話', answerSize: 120 });
