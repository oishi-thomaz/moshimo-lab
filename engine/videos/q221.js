import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #221 ベイマックス（アニメ映画・アメリカ・2014年・102分。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/beimatsukusu（定額：Disney Plus）と
//   Filmarks の作品ページの配信欄（ディズニープラス 見放題）で2026/12/11確認。
//   Filmarks 3.9・レビュー263,345件 filmarks.com/movies/56911（上映日 2014年12月20日・アメリカ・102分））
// 確かめた事実（2026/12/11）：
//   ・JustWatch の作品紹介（公式のあらすじ）：未来のサンフランソウキョウに住む14歳の少年ヒロ・ハマダは天才少年だが、その才能を
//     非合法のロボット・ファイトに利用する自堕落な生活を送っていた。見かねた兄のタダシは、彼を自身の所属する工科大学へ連れていく。
//     タダシの友人の「科学オタク」たちの発明品や、兄が開発した白くて風船の様な見た目のケアロボットを目にして刺激を受けたヒロは、
//     科学の夢を追究したいと飛び級入学を決意する。
//   ・ja.wikipedia.org ベイマックス：2014年のアメリカの3Dコンピュータアニメーション映画。ウォルト・ディズニー・アニメーション・スタジオ製作。
//     第87回アカデミー賞 長編アニメ映画賞を受賞
// 構成（ヒント6段）：1 夜の裏通りで、違法なロボット対戦・出ているのは、小さな少年 → 2 主人公は、14歳の天才少年・その才能を、ムダづかいしている
//   → 3 舞台は、未来の大都市・和風と洋風が、混ざった街並み → 4 兄に連れられて、工科大学へ・仲間の発明に、心を動かされる
//   → 5 2014年の、ディズニーのアニメ映画・アカデミー賞、長編アニメ映画賞 → 6 決め手：兄が作った、白いケアロボット・風船みたいに、ふわふわの体
// 兄に起きること・事件の犯人・結末は言わない。人物やロボットの名前は字幕・札・小物に出さない。映画の映像・ポスター・ロゴ・キャラクターのデザイン
//   （顔の線・赤いアーマー・鯉のぼりの飛行船など）・有名な場面の構図は使わない。人とロボットは汎用の3D
const S = quizStage({ bg: '#161c2c', floor: '#2a2c36', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(22110);

const BOY = { skin: '#e8c4a0', hair: '#1a1a1a', shirt: '#4a6a8a', pants: '#5a4a3a', scale: 0.78 };
const BRO = { skin: '#e8c4a0', hair: '#1a1a1a', shirt: '#6a5a3a', pants: '#3a3a44' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
// 小さな対戦ロボット（箱）
function bot(c, eye = '#40e0ff') { const g = new THREE.Group(); const b = box(0.36, 0.3, 0.36, mat(c)); b.position.y = 0.25; g.add(b); const h = box(0.22, 0.14, 0.2, mat('#2a2a30')); h.position.y = 0.47; g.add(h);
  const e = box(0.14, 0.04, 0.02, gl(eye)); e.position.set(0, 0.48, 0.11); g.add(e); const arms = []; for (const k of [-1, 1]) { const a = box(0.08, 0.26, 0.08, mat('#8a8a90')); a.position.set(k * 0.24, 0.28, 0.06); g.add(a); arms.push(a); }
  for (const k of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 10), mat('#141414')); w.rotation.z = Math.PI / 2; w.position.set(k * 0.2, 0.08, 0); g.add(w); }
  g.userData.arms = arms; qs.add(g); return g; }
// 白くてふわふわのケアロボット（球の組み合わせ。顔は小さな黒い点2つだけ）
function puffy() { const g = new THREE.Group(); const w = new THREE.MeshStandardMaterial({ color: '#f6f6f4', roughness: 0.55, emissive: '#2a2a2a' });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.9, 24, 18), w); body.scale.set(1, 1.15, 0.85); body.position.y = 1.25; g.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.75, 20, 14), w); belly.scale.set(1.05, 0.8, 0.9); belly.position.set(0, 0.8, 0.05); g.add(belly);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 14), w); head.scale.set(1.2, 0.85, 1); head.position.y = 2.45; g.add(head);
  for (const k of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), mat('#141414')); e.position.set(k * 0.15, 2.47, 0.28); g.add(e); }
  const arms = []; for (const k of [-1, 1]) { const a = new THREE.Group(); a.position.set(k * 0.85, 1.75, 0); const s = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), w); s.scale.set(1, 2.4, 1); s.position.y = -0.55; a.add(s); g.add(a); arms.push(a); a.rotation.z = k * 0.25; }
  for (const k of [-1, 1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), w); l.scale.set(1, 1.3, 1); l.position.set(k * 0.38, 0.28, 0); g.add(l); }
  g.userData = { arms, head, body }; qs.add(g); return g; }

// ---------- 1段目. 夜の裏通り（x=20）。ランプの下の丸い台で、2台の小さなロボットがぶつかり合う、まわりに大人たち → 小さな少年がコントローラーをにぎる ----------
const AX = 20;
{ const g = box(30, 0.04, 20, mat('#2a2a30')); g.position.set(AX, 0.02, -6); qs.add(g);
  for (const k of [-1, 1]) { const w = box(0.4, 8, 20, mat('#3a3644')); w.position.set(AX + k * 5, 4, -8); qs.add(w); }
  const back = box(10, 8, 0.4, mat('#34303e')); back.position.set(AX, 4, -10); qs.add(back);
  for (let i = 0; i < 5; i++) { const ln = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), gl(['#ff6a4a', '#ffd04a', '#ff6a4a', '#ffd04a', '#ff6a4a'][i])); ln.scale.y = 1.3; ln.position.set(AX - 3 + i * 1.5, 4.2, -6); qs.add(ln); } }
const RING1 = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.3, 0.3, 28), mat('#5a5a62')); RING1.position.set(AX, 0.15, -5); qs.add(RING1);
const RL1 = new THREE.PointLight('#ffe0b0', 5, 8); RL1.position.set(AX, 3.2, -5); qs.add(RL1);
const BOT_A = bot('#d84a3a', '#ffd040'); const BOT_B = bot('#4a7ad8');
const MEN1 = []; for (let i = 0; i < 6; i++) { const a = Math.PI * (0.9 + i * 0.24); const p = person({ skin: ['#e0b48c', '#c8946a', '#e8c0a0'][i % 3], hair: '#1a1a1a', shirt: ['#3a3a44', '#5a3a3a', '#2a3a4a', '#4a4a3a'][i % 4], pants: '#2a2a30' }, AX + Math.cos(a) * 2.6, -5 + Math.sin(a) * 2.2, 0); p.lookAt(AX, 0, -5); MEN1.push(p); }
const BOY1 = person(BOY, AX + 0.2, -2.4, Math.PI); BOY1.rotation.y = Math.PI;
const PAD1 = box(0.26, 0.08, 0.14, mat('#2a2a30')); qs.add(PAD1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tFight = tag('夜の裏通りで、違法なロボット対戦', { size: 38, w: 980, bg: '#14161c', sx: 2.15 }); qs.add(tFight);
const tKid = tag('出ているのは、小さな少年', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tKid);

// ---------- 2段目. 少年の部屋（x=100）。机いっぱいの部品と工具、「14」の札 → ベッドに寝ころび、小さなロボットを放り投げてひま ----------
const BX = 100;
room(BX, 9, 7, '#c8b898', '#7a6048', -5);
{ const desk = box(3, 0.08, 1.1, mat('#8a6a4a')); desk.position.set(BX - 1.4, 0.95, -4.2); qs.add(desk); for (const k of [-1, 1]) { const l = box(0.08, 0.95, 1.0, mat('#6a4a2a')); l.position.set(BX - 1.4 + k * 1.4, 0.47, -4.2); qs.add(l); }
  for (let i = 0; i < 12; i++) { const p = box(0.08 + R() * 0.16, 0.05 + R() * 0.12, 0.08 + R() * 0.16, mat(['#8a8a90', '#c8a040', '#4a7ad8', '#3a3a40', '#c84a3a'][i % 5])); p.position.set(BX - 2.6 + R() * 2.4, 1.02, -4.6 + R() * 0.8); p.rotation.y = R() * 3; qs.add(p); }
  const bed = box(2.2, 0.5, 1.2, mat('#5a7aa8')); bed.position.set(BX + 2.2, 0.25, -3.8); qs.add(bed); const pil = box(0.6, 0.16, 0.9, mat('#f0f0f0')); pil.position.set(BX + 3.0, 0.58, -3.8); qs.add(pil);
  const win = box(1.6, 1.2, 0.04, gl('#1a2a50')); win.position.set(BX + 1.6, 2.6, -4.88); qs.add(win); }
const LMP2 = new THREE.PointLight('#ffe0a0', 2.6, 7); LMP2.position.set(BX - 1.2, 2.4, -3.2); qs.add(LMP2);
const BOY2 = person(BOY, BX - 1.4, -3.2, Math.PI); sit(BOY2, -0.3);
const BOY2b = person(BOY, BX + 2.0, -3.4, 0); sit(BOY2b, 0.18);
const TOSS2 = bot('#d84a3a', '#ffd040'); TOSS2.scale.setScalar(0.6);
const N14 = tag('14歳', { size: 90, w: 380, h: 160, bg: '#e6b450', color: '#14161c', sx: 1.3 }); qs.add(N14);
const tGenius = tag('主人公は、14歳の天才少年', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tGenius);
const tWaste = tag('その才能を、ムダづかいしている', { size: 40, w: 960, bg: '#e24050', sx: 2.1 }); qs.add(tWaste);

// ---------- 3段目. 未来の大都市（x=180）。瓦屋根をのせた高層ビルが並び、坂道を路面電車がのぼる → 夕焼けの港と、赤い大きな橋 ----------
const CX = 180;
{ const g = box(60, 0.04, 40, mat('#5a5a62')); g.position.set(CX, 0.02, -10); qs.add(g);
  for (let i = 0; i < 9; i++) { const h = 8 + R() * 12, x = CX - 18 + i * 4.6, z = -16 - (i % 3) * 3; const b = box(3.2, h, 3.2, mat(['#c8b8a0', '#a8b0c0', '#d0c0a8', '#9aa8b8'][i % 4])); b.position.set(x, h / 2, z); qs.add(b);
    for (let r = 0; r < 2; r++) { const rf = new THREE.Mesh(new THREE.ConeGeometry(2.6 - r * 0.6, 0.9, 4), mat('#3a4a5a')); rf.rotation.y = Math.PI / 4; rf.position.set(x, h + 0.45 + r * 0.8, z); qs.add(rf); }
    for (let k = 0; k < 8; k++) { const w = box(0.5, 0.6, 0.04, gl(R() > 0.4 ? '#f0e0a0' : '#5a6a8a')); w.position.set(x - 1 + (k % 3) * 1.0, 2 + Math.floor(k / 3) * 2.2, z + 1.62); qs.add(w); } }
  const lan = []; for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), gl('#ff6a4a')); l.scale.y = 1.3; l.position.set(CX - 6 + i * 1.7, 3.2, -6); qs.add(l); }
  const ropes = box(14, 0.03, 0.03, mat('#2a2a2a')); ropes.position.set(CX, 3.4, -6); qs.add(ropes); }
const TRAM3 = new THREE.Group(); { const b = box(3.2, 1.6, 1.4, mat('#e8d060')); b.position.y = 1.1; TRAM3.add(b); const rf = box(3.3, 0.2, 1.5, mat('#c84a3a')); rf.position.y = 2.0; TRAM3.add(rf); for (let i = 0; i < 4; i++) { const w = box(0.5, 0.5, 1.42, gl('#f0f0d0')); w.position.set(-1.1 + i * 0.74, 1.4, 0); TRAM3.add(w); } } qs.add(TRAM3);
const WALK3 = []; for (let i = 0; i < 10; i++) WALK3.push(person({ skin: ['#f4d3b5', '#e0b48c', '#c8946a'][i % 3], hair: '#2a2420', shirt: ['#e85a5a', '#5a8ac8', '#f0d060', '#70b070', '#f0f0f0'][i % 5], pants: '#3a3a44', long: i % 2 === 0 }, CX - 6 + i * 1.3, -4 - (i % 2) * 1.0, (i % 2 ? 1 : -1) * Math.PI / 2));
const BAYX = CX + 40;
{ const sea = box(80, 0.04, 40, gl('#3a6a9a')); sea.position.set(BAYX, 0.02, -20); qs.add(sea);
  for (const k of [-1, 1]) { const tw = box(1.2, 14, 1.2, mat('#c8402a')); tw.position.set(BAYX + k * 8, 7, -24); qs.add(tw); const tb = box(1.4, 0.6, 1.4, mat('#c8402a')); tb.position.set(BAYX + k * 8, 13, -24); qs.add(tb); }
  const deck = box(40, 0.6, 2.4, mat('#a8382a')); deck.position.set(BAYX, 5, -24); qs.add(deck);
  for (let i = 0; i < 16; i++) { const c = box(0.06, 0.06, 0.06, mat('#c8402a')); c.position.set(BAYX - 15 + i * 2, 5.4 + Math.abs(Math.sin((i - 7.5) / 7.5 * 1.57)) * 7.6, -24); c.scale.set(1, 1, 1); qs.add(c); }
  const cable = new THREE.Mesh(new THREE.TorusGeometry(8, 0.08, 6, 30, Math.PI), mat('#c8402a')); cable.position.set(BAYX, 13.2, -24); cable.rotation.z = Math.PI; cable.scale.y = 0.95; qs.add(cable);
  for (let i = 0; i < 5; i++) { const h = 6 + R() * 6; const b = box(2.6, h, 2.6, mat('#8a7a8a')); b.position.set(BAYX - 20 + i * 3.4, h / 2, -40); qs.add(b); const rf = new THREE.Mesh(new THREE.ConeGeometry(2.1, 0.8, 4), mat('#3a4a5a')); rf.rotation.y = Math.PI / 4; rf.position.set(BAYX - 20 + i * 3.4, h + 0.4, -40); qs.add(rf); } }
const SUN3 = new THREE.Mesh(new THREE.SphereGeometry(2.4, 20, 14), gl('#ffb070')); SUN3.position.set(BAYX + 12, 6, -60); qs.add(SUN3);
const tCity = tag('舞台は、未来の大都市', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tCity);
const tMix = tag('和風と洋風が、混ざった街並み', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tMix);

// ---------- 4段目. 工科大学（x=260）。兄に肩をたたかれ、大きな建物へ → 研究室で光る発明品（宙に浮く玉・光の板）に目を輝かせる少年 ----------
const DX = 260;
{ const g = box(30, 0.04, 20, mat('#9aa08a')); g.position.set(DX, 0.02, -6); qs.add(g);
  const hall = box(14, 7, 5, mat('#d8d0c0')); hall.position.set(DX, 3.5, -12); qs.add(hall); for (let i = 0; i < 6; i++) { const c = box(0.6, 6, 0.6, mat('#f0ece0')); c.position.set(DX - 5 + i * 2, 3, -9.4); qs.add(c); }
  const dome = new THREE.Mesh(new THREE.SphereGeometry(3, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#8ab0c8')); dome.position.set(DX, 7, -12); qs.add(dome);
  for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.SphereGeometry(1.2, 10, 8), mat('#4a7a3a')); t.position.set(DX - 7 + i * 4.6, 2.2, -6); qs.add(t); const tr = box(0.2, 1.6, 0.2, mat('#5a3a1a')); tr.position.set(DX - 7 + i * 4.6, 0.8, -6); qs.add(tr); } }
const BRO4 = person(BRO, DX - 0.6, -2, Math.PI); const BOY4 = person(BOY, DX + 0.2, -2, Math.PI);
const LABX = DX + 40;
room(LABX, 10, 8, '#e0e4e8', '#9aa0a8', -5.4);
{ for (let i = 0; i < 3; i++) { const t = box(1.8, 0.1, 0.9, mat('#c8ccd4')); t.position.set(LABX - 3 + i * 3, 0.9, -3.6); qs.add(t); for (const k of [-1, 1]) { const l = box(0.08, 0.9, 0.8, mat('#8a8e96')); l.position.set(LABX - 3 + i * 3 + k * 0.8, 0.45, -3.6); qs.add(l); } } }
const ORBS4 = []; for (let i = 0; i < 5; i++) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), gl(['#40e0ff', '#ffd040', '#ff6aa0', '#8aff6a', '#ffffff'][i])); qs.add(o); ORBS4.push(o); }
const PANEL4 = box(1.4, 0.9, 0.04, gl('#40c0ff', 0.6)); PANEL4.position.set(LABX + 3, 1.7, -3.6); qs.add(PANEL4);
const BEAM4 = box(0.04, 0.04, 2.0, gl('#ff4a4a')); BEAM4.position.set(LABX - 3, 1.3, -3.6); qs.add(BEAM4);
const BOY4b = person(BOY, LABX, -1.4, Math.PI); const NERD4 = [person({ skin: '#c8946a', hair: '#1a1a1a', shirt: '#f0e060', pants: '#3a3a44' }, LABX - 3, -4.6, 0), person({ skin: '#f4d3b5', hair: '#e8c060', shirt: '#e86ab0', pants: '#4a4a5a', long: true }, LABX + 3, -4.6, 0)];
const tUni = tag('兄に連れられて、工科大学へ', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tUni);
const tInv = tag('仲間の発明に、心を動かされる', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tInv);

// ---------- 5段目. テレビ（x=350）2014 → 金色のトロフィー ----------
const EX = 350;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX - 1.2, 0.25, -4.8); qs.add(tvb); const shelf = box(1.6, 0.1, 0.5, mat('#8a6a4a')); shelf.position.set(EX + 2.4, 1.4, -5.0); qs.add(shelf); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX - 1.2, 1.25, -4.9); qs.add(TV5);
const CUP5 = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.1, 0.5, 18), new THREE.MeshStandardMaterial({ color: '#e6b450', metalness: 0.7, roughness: 0.3 })); b.position.y = 0.55; CUP5.add(b);
  const st = box(0.1, 0.24, 0.1, mat('#c8983a')); st.position.y = 0.2; CUP5.add(st); const ba = box(0.4, 0.1, 0.4, mat('#3a3030')); ba.position.y = 0.05; CUP5.add(ba); } CUP5.position.set(EX + 2.4, 1.45, -5.0); qs.add(CUP5);
const VIEW5 = person({ skin: '#f4d3b5', hair: '#3a2a20', shirt: '#6a8ab0', pants: '#5a5a6a' }, EX - 1.2, -1.2, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX - 1.2, 1.3, -3.8); qs.add(L5);
const SP5 = new THREE.PointLight('#ffe8a0', 0, 5); SP5.position.set(EX + 2.4, 2.6, -3.8); qs.add(SP5);
const N14y = tag('2014', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N14y);
const t2014 = tag('2014年の、ディズニーのアニメ映画', { size: 38, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(t2014);
const tOscar = tag('アカデミー賞、長編アニメ映画賞', { size: 40, w: 960, bg: '#e24050', sx: 2.1 }); qs.add(tOscar);

// ---------- 6段目. 決め手（x=420）。研究室で、白くて大きなロボットがゆっくり立ち上がる → 少年をやさしく包むように腕を広げる ----------
const FX = 420;
room(FX, 10, 8, '#e0e4e8', '#a8aeb6', -5.4);
{ const t = box(2.4, 0.1, 1.0, mat('#c8ccd4')); t.position.set(FX + 3, 0.9, -4.2); qs.add(t); const ca = box(1.2, 0.6, 1.0, mat('#d84a3a')); ca.position.set(FX - 2.6, 0.3, -4.2); qs.add(ca); }
const PUF6 = puffy(); PUF6.position.set(FX, 0, -3.4);
const BOY6 = person(BOY, FX + 1.5, -1.8, Math.PI);
const L6 = new THREE.PointLight('#fff4e0', 3, 9); L6.position.set(FX + 1, 3.2, -1); qs.add(L6);
const tCare = tag('兄が作った、白いケアロボット', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tCare);
const tPuff = tag('風船みたいに、ふわふわの体', { size: 42, w: 940, bg: '#e6b450', color: '#14161c', sx: 2.05 }); qs.add(tPuff);

// ---------- shots ----------
const ALL = [tFight, tKid, tGenius, tWaste, tCity, tMix, tUni, tInv, t2014, tOscar, tCare, tPuff, Q1, N14, N14y];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SP5.intensity = 0; }

function shotFight(t, quiz = 0) { // 1段目 0〜9：夜の裏通りで、違法なロボット対戦。出ているのは、小さな少年（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -5); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.75, '#04040c');
  const k = quiz ? 3.0 : t;
  const hit = Math.sin(k * 6);
  BOT_A.position.set(AX - 0.35 - Math.max(0, hit) * 0.12, 0.3, -5); BOT_A.rotation.y = Math.PI / 2; BOT_A.userData.arms.forEach((a, i) => a.rotation.x = -1.2 - Math.max(0, Math.sin(k * 6 + i)) * 0.6);
  const down = k > 6.8 ? clamp((k - 6.8) / 0.3) : 0;
  BOT_B.position.set(AX + 0.35 + Math.max(0, -hit) * 0.12 + down * 0.3, 0.3, -5); BOT_B.rotation.y = -Math.PI / 2; BOT_B.rotation.z = -down * 1.4; BOT_B.userData.arms.forEach((a, i) => a.rotation.x = -1.2 - Math.max(0, Math.sin(k * 6 + 2 + i)) * 0.6);
  MEN1.forEach((p, i) => { p.userData.arms[i % 2].rotation.x = -1.0 - Math.abs(Math.sin(k * 3 + i)) * 1.4; });
  BOY1.userData.arms.forEach(a => a.rotation.x = -1.1); PAD1.position.set(AX + 0.2, 0.95, -2.4 - 0.3); PAD1.rotation.y = 0;
  if (k < 4.4) { const u = ease(clamp(k / 4.4)); look(AX + lerp(1.2, 0.8, u), lerp(1.4, 1.2, u), lerp(-2.0, -2.8, u), AX, 0.4, -5, 56);
    Q1.position.set(AX, 0.72, -5.6); Q1.userData.pop(quiz ? 1 : (k > 2.6 ? (k - 2.6) / 0.3 : 0)); }
  else { const c = k - 4.4; const v = ease(clamp(c / 4.6)); look(AX + lerp(1.4, 1.1, v), lerp(1.3, 1.2, v), lerp(-6.4, -5.8, v), AX + 0.2, 0.7, -2.6, 54); }
  pin(tFight, 1.05); pin(tKid, 1.05);
  if (!quiz) { tFight.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tFight.visible = false; tKid.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotRoom(t) { // 2段目 9〜17：主人公は、14歳の天才少年。その才能を、ムダづかいしている
  base(); lift(0); S.aim(BX, -3); S.hemi.intensity = 0.8; S.key.intensity = 0.6;
  if (t < 4.3) { BOY2.visible = true; BOY2b.visible = false; TOSS2.visible = false; BOY2.userData.arms.forEach((a, i) => a.rotation.x = -1.2 + Math.sin(t * 8 + i * 2) * 0.15); BOY2.userData.head.rotation.x = 0.3;
    N14.position.set(BX - 1.4, 2.6, -4.6); N14.userData.pop((t - 1.4) / 0.3);
    const u = ease(t / 4.3); look(BX + lerp(0.4, 0.0, u), lerp(1.9, 1.8, u), lerp(0.4, -0.6, u), BX - 1.4, 1.2, -4.2, 58); }
  else { const c = t - 4.3; BOY2.visible = false; BOY2b.visible = true; TOSS2.visible = true; const ph = (c * 0.9) % 1; TOSS2.position.set(BX + 2.3, 1.0 + Math.sin(ph * Math.PI) * 0.6, -2.9); TOSS2.rotation.x = c * 3;
    BOY2b.userData.arms[0].rotation.x = -2.4 + Math.sin(c * 5.6) * 0.3;
    const v = ease(clamp(c / 3.7)); look(BX + lerp(1.2, 1.0, v), lerp(2.2, 2.1, v), lerp(-0.6, -1.4, v), BX + 2.2, 0.9, -3.8, 56); }
  pin(tGenius, 1.05); pin(tWaste, 1.05);
  tGenius.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tGenius.visible = false; tWaste.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCity(t) { // 3段目 17〜25：舞台は、未来の大都市。和風と洋風が、混ざった街並み
  base(); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 1.1;
  if (t < 4.3) { S.aim(CX, -10); qs.background.set('#8ac0e8'); qs.fog.color.set('#8ac0e8');
    TRAM3.position.set(CX - 6 + t * 1.6, 0, -8); TRAM3.rotation.y = 0;
    WALK3.forEach((p, i) => { p.position.x += 0; poseWalk(p, t * 6 + i, 0.7); p.position.x = CX - 6 + i * 1.3 + (i % 2 ? 1 : -1) * t * 0.4; });
    const u = ease(t / 4.3); look(CX + lerp(-2, 1, u), lerp(2.4, 2.8, u), lerp(6, 4.6, u), CX, 4.6, -14, 62); }
  else { const c = t - 4.3; S.aim(BAYX, -20); qs.background.set('#f0a070'); qs.fog.color.set('#f0a070'); S.hemi.intensity = 1.0;
    const v = ease(clamp(c / 3.7)); look(BAYX + lerp(-6, -4, v), lerp(4, 4.6, v), lerp(10, 8, v), BAYX, 7, -24, 62); }
  pin(tCity, 1.05); pin(tMix, 1.05);
  tCity.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tCity.visible = false; tMix.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotUni(t) { // 4段目 25〜33：兄に連れられて、工科大学へ。仲間の発明に、心を動かされる
  base(); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 1.1;
  if (t < 4.3) { S.aim(DX, -6); qs.background.set('#8ac0e8'); qs.fog.color.set('#8ac0e8');
    BRO4.position.z = -2 - t * 0.6; BOY4.position.z = -2 - t * 0.6; poseWalk(BRO4, t * 6, 0.8); poseWalk(BOY4, t * 7 + 1, 0.9); BRO4.userData.arms[1].rotation.x = -0.4; BRO4.userData.arms[1].rotation.z = 0.6;
    const u = ease(t / 4.3); look(DX + lerp(1.4, 1.0, u), lerp(1.6, 1.9, u), lerp(1.6, 0.6, u), DX, 2.6, -9, 60); }
  else { const c = t - 4.3; S.aim(LABX, -3);
    ORBS4.forEach((o, i) => o.position.set(LABX - 3 + Math.cos(c * 2 + i * 1.26) * 0.5, 1.5 + Math.sin(c * 3 + i) * 0.15, -3.6 + Math.sin(c * 2 + i * 1.26) * 0.3));
    PANEL4.material.opacity = 0.5 + Math.sin(c * 4) * 0.2; BEAM4.scale.z = 0.5 + Math.abs(Math.sin(c * 2)); BOY4b.userData.head.rotation.y = Math.sin(c * 0.9) * 0.6; BOY4b.userData.arms[0].rotation.x = c > 1.5 ? -1.6 : -0.2;
    const v = ease(clamp(c / 3.7)); look(LABX + lerp(0.6, 0.3, v), lerp(1.7, 1.6, v), lerp(1.8, 1.2, v), LABX - 0.6, 1.3, -3.6, 60); }
  pin(tUni, 1.05); pin(tInv, 1.05);
  tUni.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tUni.visible = false; tInv.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2014年の、ディズニーのアニメ映画。アカデミー賞、長編アニメ映画賞
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
  TV5.material.color.setHSL(0.55 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
  N14y.position.set(EX - 1.2, 1.3, -4.6); N14y.userData.pop((t - 1.0) / 0.3); if (t > 4.3) N14y.visible = false;
  CUP5.visible = t > 4.3; CUP5.scale.setScalar(ease(clamp((t - 4.3) / 0.3)) + 0.001); CUP5.rotation.y = t * 0.6; SP5.intensity = t > 4.3 ? 2.6 : 0;
  if (t < 4.3) { const u = ease(t / 4.3); look(EX + lerp(0.4, 0.2, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX - 1.0, 1.1, -4.6, 58); }
  else { const v = ease(clamp((t - 4.3) / 4.7)); look(EX + 2.4, lerp(1.9, 1.85, v), lerp(-1.6, -2.2, v), EX + 2.4, 1.75, -5.0, 56); }
  pin(t2014, 1.05); pin(tOscar, 1.05);
  t2014.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2014.visible = false; tOscar.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotPuff(t) { // 6段目 42〜49（決め手）：兄が作った、白いケアロボット。風船みたいに、ふわふわの体
  base(); lift(0); S.aim(FX, -3); S.hemi.intensity = 1.1; S.key.intensity = 0.9;
  const late = t > 3.4;
  const rise = ease(clamp(t / 1.6));
  PUF6.scale.set(1, 0.35 + rise * 0.65, 1); PUF6.userData.head.rotation.y = late ? 0 : Math.sin(t * 1.2) * 0.2;
  PUF6.userData.body.scale.set(1 + Math.sin(t * 3) * 0.02, 1.15, 0.85);
  PUF6.userData.arms.forEach((a, i) => { const k = i ? 1 : -1; a.rotation.z = k * (late ? lerp(0.25, 1.1, ease(clamp((t - 3.6) / 1.0))) : 0.25); });
  BOY6.userData.head.rotation.x = -0.35; BOY6.rotation.y = -0.9;
  if (!late) { const u = ease(t / 3.4); look(FX + lerp(-1.0, -0.6, u), lerp(1.4, 1.6, u), lerp(2.0, 1.2, u), FX + 0.2, 1.6, -3.4, 58); }
  else { const c = t - 3.4; BOY6.rotation.y = Math.PI + 0.9; const v = ease(clamp(c / 3.6)); look(FX + lerp(-1.6, -1.2, v), lerp(1.5, 1.6, v), lerp(1.8, 1.4, v), FX, 1.5, -2.6, 58); }
  pin(tCare, 1.05); pin(tPuff, 1.05);
  if (!late) tCare.userData.pop((t - 0.3) / 0.35); else tPuff.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（ロボット対戦に戻る）
  shotFight(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotFight(t, 0) },
  { a: 9, b: 17, f: shotRoom },
  { a: 17, b: 25, f: shotCity },
  { a: 25, b: 33, f: shotUni },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotPuff },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '夜の裏通りで、<br>違法なロボット対戦。'],
  [4.6, 9.0, '出ているのは、<br>小さな少年。'],
  [9.2, 13.2, '主人公は、<br>14歳の天才少年。'],
  [13.2, 17.0, 'その才能を、<br>ムダづかいしている。'],
  [17.2, 21.0, '舞台は、<br>未来の大都市。'],
  [21.0, 25.0, '和風と洋風が、<br>混ざった街並み。'],
  [25.2, 29.0, '兄に連れられて、<br>工科大学へ。'],
  [29.0, 33.0, '仲間の発明に、<br>心を動かされる。'],
  [33.2, 37.4, '2014年の、<br>ディズニーのアニメ映画。'],
  [37.4, 41.8, 'アカデミー賞、<br>長編アニメ映画賞。'],
  [42.2, 45.6, '兄が作った、<br>白いケアロボット。'],
  [45.6, 49.0, '風船みたいに、<br>ふわふわの体。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ベイマックス。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q221', v2: true, answer: 'ベイマックス',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 22110,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 1.0, 2.0, 4.6, 6.8, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 46.0, 56.4],
    sfx: [[0.2, 'whoosh'], [1.0, 'buzz', 0.4], [2.0, 'buzz', 0.4], [4.4, 'whoosh'], [6.8, 'poof', 0.5], [9.0, 'whoosh'], [10.4, 'bubble'], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.4, 'whoosh'], [25.0, 'whoosh'], [29.4, 'meter', 0.4], [33.0, 'whoosh'], [37.6, 'meter', 0.4], [42.0, 'whoosh'], [42.6, 'bubble', 0.5], [46.0, 'poof', 0.5], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ベイマックス': 'ベイマックス', '夜の裏通り': 'よるのうらどおり', '違法なロボット対戦': 'いほうなロボットたいせん', '出ているのは': 'でているのは', '小さな少年': 'ちいさなしょうねん', '主人公': 'しゅじんこう', '14歳の天才少年': 'じゅうよんさいのてんさいしょうねん', 'その才能': 'そのさいのう', 'ムダづかい': 'ムダづかい', '舞台': 'ぶたい', '未来の大都市': 'みらいのだいとし', '和風と洋風': 'わふうとようふう', '混ざった街並み': 'まざったまちなみ', '兄に連れられて': 'あににつれられて', '工科大学': 'こうかだいがく', '仲間の発明': 'なかまのはつめい', '心を動かされる': 'こころをうごかされる', '2014年': 'にせんじゅうよねん', 'ディズニーのアニメ映画': 'ディズニーのアニメえいが', 'アカデミー賞': 'アカデミーしょう', '長編アニメ映画賞': 'ちょうへんアニメえいがしょう', '兄が作った': 'あにがつくった', '白いケアロボット': 'しろいケアロボット', '風船みたいに': 'ふうせんみたいに', 'ふわふわの体': 'ふわふわのからだ', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n夜の裏通りで、違法なロボット対戦。出ているのは、小さな少年。主人公は、14歳の天才少年。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', 'DisneyPlus', '映画好き', 'アニメ映画'],
  },
});
applyQuizCards({ answer: 'ベイマックス', info: 'Disney+｜アニメ映画・102分', answerSize: 128 });
