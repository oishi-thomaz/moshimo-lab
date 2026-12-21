import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #272 怪物（映画・日本・2023年6月2日公開・125分。Netflix・U-NEXT・Prime Video で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/kaibutsu（定額：Amazon Prime Video・Netflix・U-NEXT）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/106550/vod（Netflix・U-NEXT 見放題）で2026/12/21確認。
//   Filmarks 4.1・レビュー190,528件 filmarks.com/movies/106550）
// 確かめた事実（2026/12/21）：
//   ・eiga.com/movie/98367 怪物 の解説・あらすじ：是枝裕和監督、坂元裕二のオリジナル脚本、音楽 坂本龍一。大きな湖のある郊外の町。
//     息子を愛するシングルマザー、生徒思いの学校教師、無邪気な子どもたちが平穏な日常を送っている。ある日、学校でケンカが起きる。
//     よくある子ども同士のケンカのように見えたが、当人たちの主張は食い違い、次第に社会やメディアをも巻き込んだ大事へと発展していく。
//     ある嵐の朝、子どもたちがこつ然と姿を消してしまう。登場人物それぞれの視線を通した「怪物」探し。
//     2023年・第76回カンヌ国際映画祭コンペティション部門に出品され脚本賞を受賞。2023年製作／125分／日本・劇場公開日 2023年6月2日
// 構成（ヒント6段）：1 学校で、子ども同士のケンカが起きる・でも、それぞれの言い分が食い違う → 2 息子を愛する、シングルマザー・生徒思いの、学校の先生
//   → 3 大きな湖のある、郊外の町・騒ぎは、メディアまで巻き込んでいく → 4 ある嵐の朝、子どもたちが姿を消す・同じ出来事も、見る人によって違って見える
//   → 5 2023年の、日本映画・カンヌ国際映画祭で、脚本賞 → 6 決め手：監督 是枝裕和×脚本 坂元裕二、音楽 坂本龍一・タイトルは、漢字2文字
// 結末・子どもたちのその後・ケンカの真相・誰が何をしたかは言わない（特定の人物を怪しく見せる演出もしない）。人物の名前・学校名は出さない。
//   俳優の顔・ポスター・ロゴ・有名な場面の構図は使わない。人・学校・町は汎用の3D、看板・黒板は文字なし
const S = quizStage({ bg: '#a8b8c8', floor: '#6a7a5a', fogNear: 30, fogFar: 160 });
const qs = S.scene;
const R = rng(27210);

const BOY = (i) => ({ skin: ['#f0c8a8', '#f4d0b8', '#e8c0a0'][i % 3], hair: ['#2a2018', '#3a2a1a', '#1a1410'][i % 3], shirt: ['#e8e4dc', '#6a9ac8', '#c8a050'][i % 3], pants: '#3a3a48', scale: 0.72 });
const MOM = { skin: '#f4d0b8', hair: '#3a2418', shirt: '#c8b098', pants: '#4a4a5a', long: true };
const TEACH = { skin: '#f0c8a8', hair: '#2a2018', shirt: '#e8e8ec', pants: '#3a3a48', tie: true };
const PRESS = (i) => ({ skin: ['#f0c8a8', '#e8c0a0', '#f4d0b8'][i % 3], hair: ['#2a2018', '#5a3a2a', '#1a1410'][i % 3], shirt: ['#3a3a44', '#5a5a64', '#2a3a5a'][i % 3], pants: '#2a2a30' });
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function desk(x, z) { const g = new THREE.Group(); const tp = box(0.9, 0.05, 0.6, mat('#c8a070')); tp.position.y = 0.7; g.add(tp); for (const a of [-1, 1]) for (const b of [-1, 1]) { const l = box(0.05, 0.7, 0.05, mat('#8a8e98')); l.position.set(a * 0.4, 0.35, b * 0.25); g.add(l); } g.position.set(x, 0, z); qs.add(g); return g; }
function house(x, z, c) { const g = new THREE.Group(); const b = box(3, 2.4, 2.6, mat(c)); b.position.y = 1.2; g.add(b); const r = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.4, 4), mat('#5a4a44')); r.position.y = 3.1; r.rotation.y = Math.PI / 4; g.add(r);
  const w = box(0.7, 0.6, 0.05, gl('#ffd890')); w.position.set(-0.6, 1.4, 1.33); g.add(w); g.position.set(x, 0, z); qs.add(g); return g; }

// ---------- 1段目. 教室（x=20）。倒れた机と、にらみ合う2人の男の子 → 2人の頭の上に、食い違う吹き出し ----------
const AX = 20;
room(AX, 12, 8, '#e8e0c8', '#b8906a', -5);
{ const bb = box(5, 1.8, 0.05, mat('#2a4a3a')); bb.position.set(AX, 2.4, -4.88); qs.add(bb);
  for (let i = 0; i < 3; i++) { const w = box(1.8, 2.0, 0.05, gl('#c8e0f0')); w.position.set(AX + 5.88, 2.4, -3.4 + i * 2.2); w.rotation.y = Math.PI / 2; qs.add(w); } }
const DESKS1 = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) DESKS1.push(desk(AX - 3 + i * 2, -3.2 + r * 1.6));
const FALL1 = desk(AX + 0.2, -0.6); FALL1.rotation.z = Math.PI / 2; FALL1.position.y = 0.45;
const B1 = person(BOY(0), AX - 0.6, -0.4, Math.PI / 2 - 0.3); const B2 = person(BOY(1), AX + 1.0, -0.4, -Math.PI / 2 + 0.3);
const KIDS1 = [2, 0, 1].map((i, k) => person(BOY(i), AX - 2.6 + k * 2.6, -2.4 - (k % 2) * 0.5, 0.2 - k * 0.2));
const SAY1 = tag('あいつが先に！', { size: 50, w: 420, h: 110, bg: '#f4f4f4', color: '#14161c', sx: 1.05 }); qs.add(SAY1);
const SAY2 = tag('ちがう！', { size: 50, w: 280, h: 110, bg: '#f4f4f4', color: '#14161c', sx: 0.7 }); qs.add(SAY2);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tFight = tag('学校で、子ども同士のケンカが起きる', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tFight);
const tDiff = tag('でも、それぞれの言い分が食い違う', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tDiff);

// ---------- 2段目. 台所（x=100）、お弁当を作る母と、ランドセルの息子 → 教室（x=130）、子どもたちを見守る先生 ----------
const BX = 100;
room(BX, 8, 6, '#e8dcc8', '#a88a6a', -4);
{ const ctr = box(3.2, 0.9, 0.7, mat('#e8e4dc')); ctr.position.set(BX - 0.6, 0.45, -3.4); qs.add(ctr); const top = box(3.3, 0.06, 0.8, mat('#8a7a6a')); top.position.set(BX - 0.6, 0.93, -3.4); qs.add(top);
  const win = box(1.6, 1.2, 0.05, gl('#f4e8c8')); win.position.set(BX - 0.6, 2.2, -3.88); qs.add(win);
  const lunch = box(0.5, 0.18, 0.34, mat('#4a8ac8')); lunch.position.set(BX - 0.4, 1.05, -3.3); qs.add(lunch); }
const MOM2 = person(MOM, BX - 0.5, -2.6, Math.PI * 0.85);
const SON2 = person(BOY(0), BX + 0.9, -2.1, -Math.PI * 0.75);
const BAG2 = box(0.36, 0.42, 0.18, mat('#2a2a34')); BAG2.position.set(0, 1.15, -0.2); SON2.add(BAG2);
const HEART2 = tag('♥', { size: 90, w: 140, h: 140, bg: '#e8708a', sx: 0.36 }); qs.add(HEART2);
const CX2 = BX + 30;
room(CX2, 12, 8, '#e8e0c8', '#b8906a', -5);
{ const bb = box(5, 1.8, 0.05, mat('#2a4a3a')); bb.position.set(CX2, 2.4, -4.88); qs.add(bb); for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) desk(CX2 - 3 + i * 2, -1.2 + r * 1.4); }
const TEACH2 = person(TEACH, CX2, -3.6, 0);
const PUP2 = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const p = person(BOY(i + r), CX2 - 3 + i * 2, -0.7 + r * 1.4, Math.PI); p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = -0.26; PUP2.push(p); }
const tMom = tag('息子を愛する、シングルマザー', { size: 42, w: 960, bg: '#14161c', sx: 2.05 }); qs.add(tMom);
const tTeach = tag('生徒思いの、学校の先生', { size: 46, w: 900, bg: '#e24050', sx: 1.9 }); qs.add(tTeach);

// ---------- 3段目. 夕方の大きな湖と郊外の家並み（x=180）→ 校門（x=210）に集まるカメラとマイク、光るフラッシュ ----------
const CX = 180;
{ const lake = box(40, 0.05, 24, mat('#4a7a9a')); lake.position.set(CX, 0.05, -22); qs.add(lake);
  for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(5 + R() * 3, 6 + R() * 4, 6), mat(['#4a6a4a', '#3a5a40'][i % 2])); m.position.set(CX - 20 + i * 6, 3, -38 - R() * 4); qs.add(m); }
  for (let i = 0; i < 6; i++) house(CX - 9 + i * 3.6, -6 - (i % 2) * 1.2, ['#e8dcc8', '#c8d0d8', '#d8c0a8'][i % 3]);
  for (let i = 0; i < 6; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.6, 8), mat('#3a5a30')); tr.position.set(CX - 10 + i * 4, 1.3, -3); qs.add(tr); } }
const SX = CX + 30;
{ const g = box(30, 0.04, 20, mat('#8a8a84')); g.position.set(SX, 0.03, -6); qs.add(g); const sch = box(16, 6, 4, mat('#e8e4d8')); sch.position.set(SX, 3, -14); qs.add(sch);
  for (let i = 0; i < 10; i++) { const w = box(1.0, 0.9, 0.05, gl('#a8c8e0')); w.position.set(SX - 6.8 + i * 1.5, 1.6 + (i % 2) * 2.4, -11.97); qs.add(w); }
  for (const s of [-1, 1]) { const p = box(0.5, 2, 0.5, mat('#b8b4a8')); p.position.set(SX + s * 2.4, 1, -8); qs.add(p); } }
const PRESS3 = []; for (let i = 0; i < 9; i++) { const p = person(PRESS(i), SX - 3.6 + (i % 5) * 1.8 + (i > 4 ? 0.9 : 0), -5.2 + (i > 4 ? 1.2 : 0), Math.PI + (R() - 0.5) * 0.4);
  const camB = box(0.3, 0.24, 0.36, mat('#1a1a1e')); camB.position.set(0.2, 1.5, -0.2); p.add(camB); p.userData.arms[1].rotation.x = -1.6; PRESS3.push(p); }
const MICS3 = [0, 1, 2].map(i => { const m = new THREE.Group(); const st = box(0.04, 0.6, 0.04, mat('#2a2a30')); m.add(st); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), mat('#3a3a40')); hd.position.y = 0.32; m.add(hd); m.position.set(SX - 0.6 + i * 0.6, 1.6, -7.0); m.rotation.x = 0.5; qs.add(m); return m; });
const FLASH3 = []; for (let i = 0; i < 6; i++) { const f = new THREE.PointLight('#ffffff', 0, 5); f.position.set(SX - 3 + i * 1.2, 1.8, -5); qs.add(f); FLASH3.push(f); }
const tLake = tag('大きな湖のある、郊外の町', { size: 44, w: 920, bg: '#14161c', sx: 1.95 }); qs.add(tLake);
const tMedia = tag('騒ぎは、メディアまで巻き込んでいく', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tMedia);

// ---------- 4段目. 嵐の朝（x=260）、しなる木と叩きつける雨、空っぽの子ども部屋 → 同じ机を3方向から照らす3つの目（x=290） ----------
const DX = 260;
room(DX, 8, 6, '#c8ccd4', '#8a7a6a', -4);
{ const bed = box(1.2, 0.4, 2.2, mat('#6a8ab0')); bed.position.set(DX - 2.2, 0.3, -2.6); qs.add(bed); const win = box(2.4, 1.8, 0.05, gl('#4a5868')); win.position.set(DX + 0.8, 2.4, -3.88); qs.add(win);
  const dk = desk(DX + 1.6, -2.8); }
const CURT4 = [0, 1].map(i => { const c = box(0.6, 2.0, 0.05, mat('#e8d8b0')); c.position.set(DX - 0.6 + i * 2.8, 2.3, -3.7); qs.add(c); return c; });
const RAIN4 = []; for (let i = 0; i < 40; i++) { const d = box(0.015, 0.35, 0.015, gl('#c8d8e8', 0.7)); d.userData.o = R(); d.userData.x = DX - 0.4 + R() * 2.4; qs.add(d); RAIN4.push(d); }
const TREES4 = [0, 1, 2].map(i => { const tr = new THREE.Mesh(new THREE.ConeGeometry(0.6, 2.4, 8), mat('#2a3a2a')); tr.position.set(DX - 0.2 + i * 1.0, 1.4, -6); qs.add(tr); return tr; });
const EX4 = DX + 30;
{ const fl = box(14, 0.04, 10, mat('#2a2a30')); fl.position.set(EX4, 0.03, -2); qs.add(fl); }
const ITEM4 = desk(EX4, -2.4); const Q4 = tag('？', { size: 90, w: 130, h: 130, bg: '#e24050', sx: 0.36 }); qs.add(Q4);
const EYES4 = ['#e6b450', '#4ac0e8', '#e8708a'].map((c, i) => { const g = new THREE.Group(); const e = new THREE.Mesh(new THREE.SphereGeometry(0.35, 18, 12), mat('#f4f4f4')); e.scale.z = 0.5; g.add(e); const pu = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), mat('#14161c')); pu.position.z = 0.15; g.add(pu);
  g.position.set(EX4 - 1.1 + i * 1.1, 2.3, -3.8); g.lookAt(EX4, 1.4, 1.0); qs.add(g);
  const beam = new THREE.SpotLight(c, 0, 8, 0.35, 0.5); beam.position.copy(g.position); beam.target.position.set(EX4, 0.7, -2.4); qs.add(beam); qs.add(beam.target); g.userData.beam = beam; return g; });
const tStorm = tag('ある嵐の朝、子どもたちが姿を消す', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tStorm);
const tView = tag('同じ出来事も、見る人によって違って見える', { size: 33, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tView);

// ---------- 5段目. 夜の部屋（x=340）テレビ 2023 → 海辺の映画祭（x=370）、赤いじゅうたんと金のトロフィー ----------
const FX5 = 340;
room(FX5, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(FX5, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(FX5, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a7a9a', pants: '#5a5a6a' }, FX5, -1.4, Math.PI); VIEW5.userData.legs.forEach(l => l.rotation.x = -1.5); VIEW5.position.y = -0.42;
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(FX5, 1.3, -3.8); qs.add(L5);
const N23 = tag('2023', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N23);
const RX = FX5 + 30;
{ const g = box(30, 0.04, 20, mat('#d8d0c0')); g.position.set(RX, 0.03, -6); qs.add(g); const sea = box(40, 0.05, 20, mat('#3a7ab0')); sea.position.set(RX, 0.04, -26); qs.add(sea);
  const carpet = box(2.2, 0.05, 14, mat('#b8202a')); carpet.position.set(RX, 0.06, -4); qs.add(carpet);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const p = box(0.08, 1.0, 0.08, mat('#c8a040')); p.position.set(RX + s * 1.4, 0.5, -9 + i * 2); qs.add(p); }
  const stairs = box(6, 1.2, 3, mat('#b8202a')); stairs.position.set(RX, 0.6, -12); qs.add(stairs); const hall = box(14, 6, 4, mat('#e8e4dc')); hall.position.set(RX, 3, -15.5); qs.add(hall); }
const TROPHY5 = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: '#e8c040', metalness: 0.5, roughness: 0.35, emissive: '#6a4a10' }); const b = box(0.4, 0.2, 0.4, m); TROPHY5.add(b); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.6, 10), m); s.position.y = 0.4; TROPHY5.add(s); const c = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 12), m); c.position.y = 0.85; TROPHY5.add(c); }
TROPHY5.position.set(RX, 1.1, -3.6); qs.add(TROPHY5);
const PEN5 = tag('脚本賞', { size: 70, w: 340, h: 130, bg: '#c83a4a', sx: 0.6 }); qs.add(PEN5);
const tYear = tag('2023年の、日本映画', { size: 48, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.85 }); qs.add(tYear);
const tCannes = tag('カンヌ国際映画祭で、脚本賞', { size: 42, w: 960, bg: '#e24050', sx: 2.05 }); qs.add(tCannes);

// ---------- 6段目. 決め手（x=420）。誰もいない撮影現場の3つの椅子と名前の札 → マス2つ（x=450）、漢字2文字 ----------
const GX = 420;
{ const fl = box(14, 0.04, 8, mat('#3a3a40')); fl.position.set(GX, 0.03, -2); qs.add(fl); const wall = box(14, 8, 0.2, mat('#1e2028')); wall.position.set(GX, 4, -5); qs.add(wall); }
const CHAIRS6 = [0, 1, 2].map(i => { const g = new THREE.Group(); const seat = box(0.7, 0.06, 0.6, mat('#2a2a2e')); seat.position.y = 0.7; g.add(seat); const back = box(0.7, 0.5, 0.04, mat('#e8e4dc')); back.position.set(0, 1.25, -0.3); g.add(back);
  for (const a of [-1, 1]) { const l = box(0.05, 0.7, 0.6, mat('#8a6a44')); l.position.set(a * 0.33, 0.35, 0); l.rotation.x = a * 0.0; g.add(l); } g.position.set(GX - 1.1 + i * 1.1, 0, -2.6); qs.add(g); return g; });
const NAMES6 = ['監督 是枝裕和', '脚本 坂元裕二', '音楽 坂本龍一'].map((s, i) => { const t = tag(s, { size: 40, w: 360, h: 100, bg: ['#14161c', '#14161c', '#2e6ab0'][i], sx: 0.8 }); qs.add(t); return t; });
const LAMP6 = new THREE.SpotLight('#fff0d0', 0, 12, 0.6, 0.5); LAMP6.position.set(GX, 5, 1); LAMP6.target.position.set(GX, 0.6, -2.6); qs.add(LAMP6); qs.add(LAMP6.target);
const TBX = GX + 30;
{ const wall = box(14, 8, 0.2, mat('#2a2a34')); wall.position.set(TBX, 4, -3.2); qs.add(wall); }
const BOXES6 = [0, 1].map(i => { const b = tag('？', { size: 100, w: 190, h: 190, bg: '#f4f0e6', color: '#14161c', sx: 0.6 }); b.position.set(TBX - 0.38 + i * 0.76, 2.3, -3.0); qs.add(b); return b; });
const KJ6 = tag('漢字', { size: 60, w: 260, h: 110, bg: '#e6b450', color: '#14161c', sx: 0.75 }); qs.add(KJ6);
const tStaff = tag('是枝裕和監督 × 坂元裕二脚本', { size: 40, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tStaff);
const tTitle = tag('タイトルは、漢字2文字', { size: 48, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.85 }); qs.add(tTitle);

// ---------- shots ----------
const ALL = [tFight, tDiff, tMom, tTeach, tLake, tMedia, tStorm, tView, tYear, tCannes, tStaff, tTitle, Q1, SAY1, SAY2, HEART2, Q4, N23, PEN5, ...NAMES6, ...BOXES6, KJ6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotClass(t, quiz = 0) { // 1段目 0〜9（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -2); S.hemi.intensity = 1.3;
  const k = quiz ? 3.0 : t;
  B1.userData.arms[1].rotation.x = -0.9 + Math.sin(k * 3) * 0.2; B2.userData.arms[0].rotation.x = -0.9 + Math.sin(k * 3 + 1) * 0.2;
  KIDS1.forEach((p, i) => { p.userData.head.rotation.y = 0.5 * (i - 1) * -1; });
  if (k < 4.4) { const u = ease(clamp(k / 4.4)); look(AX + lerp(0.6, 0.3, u), lerp(1.7, 1.6, u), lerp(4.8, 4.2, u), AX + 0.2, 0.8, -0.5, 58); }
  else { const c = k - 4.4; SAY1.position.set(AX - 0.5, 1.75, -0.4); SAY1.userData.pop((c - 0.3) / 0.25); SAY2.position.set(AX + 0.95, 2.05, -0.4); SAY2.userData.pop((c - 1.1) / 0.25);
    const v = ease(clamp(c / 4.6)); look(AX + 0.2, lerp(1.7, 1.6, v), lerp(5.0, 4.6, v), AX + 0.2, 1.2, -0.4, 58); }
  pin(Q1, 0.62, 3.4, 0.25); Q1.userData.pop(quiz ? 1 : (k > 2.4 && k < 4.4 ? (k - 2.4) / 0.3 : 0));
  pin(tFight, 1.05); pin(tDiff, 1.05);
  if (!quiz) { tFight.userData.pop((t - 1.0) / 0.35); if (t > 4.4) tFight.visible = false; tDiff.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotPeople(t) { // 2段目 9〜17
  base(); lift(0); S.hemi.intensity = 1.3;
  if (t < 4.3) { S.aim(BX, -2);
    MOM2.userData.head.rotation.y = 0.4 * Math.sin(t * 0.8); MOM2.userData.arms[1].rotation.x = -0.6 - Math.sin(t * 2) * 0.2;
    HEART2.position.set(BX + 0.2, 2.3, -2.4); HEART2.userData.pop((t - 1.4) / 0.3);
    const u = ease(t / 4.3); look(BX + lerp(1.2, 0.8, u), lerp(1.7, 1.6, u), lerp(1.6, 0.9, u), BX + 0.1, 1.2, -2.6, 60); }
  else { const c = t - 4.3; S.aim(CX2, -2);
    TEACH2.userData.arms[1].rotation.x = -1.0 + Math.sin(c * 2) * 0.2; TEACH2.userData.head.rotation.y = Math.sin(c * 0.9) * 0.4;
    const v = ease(clamp(c / 3.7)); look(CX2 + lerp(1.4, 0.8, v), lerp(2.1, 2.0, v), lerp(1.6, 1.0, v), CX2, 1.3, -3.2, 60); }
  pin(tMom, 1.05); pin(tTeach, 1.05);
  tMom.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tMom.visible = false; tTeach.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTown(t) { // 3段目 17〜25
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -10); qs.background.set('#e8b890'); qs.fog.color.set('#e8b890'); S.hemi.intensity = 1.0; S.key.intensity = 1.0;
    const u = ease(t / 4.3); look(CX + lerp(-4, -1, u), lerp(9, 8.4, u), lerp(2, 0.5, u), CX, 0, -20, 62); }
  else { const c = t - 4.3; S.aim(SX, -6); S.hemi.intensity = 1.0;
    FLASH3.forEach((f, i) => { f.intensity = ((c * 3 + i * 0.37) % 1) < 0.12 ? 6 : 0; });
    PRESS3.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(c * 2 + i) * 0.15; });
    const v = ease(clamp(c / 3.7)); look(SX + lerp(1.4, 0.8, v), lerp(2.4, 2.2, v), lerp(-0.6, -1.4, v), SX, 1.4, -7, 62); }
  pin(tLake, 1.05); pin(tMedia, 1.05);
  tLake.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tLake.visible = false; tMedia.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotStorm(t) { // 4段目 25〜33
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -2); qs.background.set('#3a4250'); qs.fog.color.set('#3a4250'); S.hemi.intensity = 0.7; S.key.intensity = 0.3;
    TREES4.forEach((tr, i) => { tr.rotation.z = 0.35 + Math.sin(t * 5 + i) * 0.15; });
    CURT4.forEach((c, i) => { c.rotation.x = 0.2 + Math.sin(t * 6 + i) * 0.15; });
    RAIN4.forEach(d => { const y = 3.4 - ((t * 2.2 + d.userData.o) % 1) * 3.0; d.position.set(d.userData.x, y, -4.3); d.rotation.z = 0.3; });
    const u = ease(t / 4.3); look(DX + lerp(-1.6, -1.2, u), lerp(1.8, 1.7, u), lerp(2.0, 1.2, u), DX - 0.2, 1.4, -3.2, 62); }
  else { const c = t - 4.3; S.aim(EX4, -2); S.hemi.intensity = 0.6; S.key.intensity = 0.2; S.darken(0.85, '#04040a');
    EYES4.forEach((e, i) => { const on = c > 0.4 + i * 0.7; e.visible = on; e.userData.beam.intensity = on ? 30 : 0; });
    Q4.position.set(EX4, 1.15, -2.4); Q4.userData.pop((c - 2.6) / 0.3);
    const v = ease(clamp(c / 3.7)); look(EX4, lerp(1.7, 1.6, v), lerp(1.4, 0.9, v), EX4, 1.5, -3.0, 62); }
  pin(tStorm, 1.05); pin(tView, 1.05);
  tStorm.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tStorm.visible = false; tView.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42
  base(); lift(0);
  if (t < 4.3) { S.aim(FX5, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N23.position.set(FX5, 1.3, -4.6); N23.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(FX5 + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), FX5, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(RX, -6); qs.background.set('#8ab8e0'); qs.fog.color.set('#8ab8e0'); S.hemi.intensity = 1.2; S.key.intensity = 1.1;
    TROPHY5.rotation.y = c * 0.8; PEN5.position.set(RX + 0.45, 1.5, -3.6); PEN5.userData.pop((c - 0.8) / 0.3);
    const v = ease(clamp(c / 4.7)); look(RX + lerp(0.8, 0.4, v), lerp(2.0, 1.9, v), lerp(0.2, -0.6, v), RX, 1.6, -3.6, 58); }
  pin(tYear, 1.05); pin(tCannes, 1.05);
  tYear.userData.pop((t - 0.4) / 0.35); if (t > 4.1) tYear.visible = false; tCannes.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTitle(t) { // 6段目 42〜49（決め手）
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(GX, -2); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.6, '#08080a'); LAMP6.intensity = 40;
    NAMES6.forEach((n, i) => { n.position.set(GX - 1.0 + i * 1.0, 1.75 + (i % 2) * 0.35, -2.6); n.userData.pop((t - 0.4 - i * 0.5) / 0.25); });
    look(GX, 1.9, lerp(3.2, 2.8, ease(t / 3.4)), GX, 1.5, -2.6, 60); }
  else { const c = t - 3.4; S.aim(TBX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.8; S.darken(0.5, '#08080a');
    BOXES6.forEach((b, i) => b.userData.pop((c - 0.2 - i * 0.2) / 0.25));
    KJ6.position.set(TBX, 1.6, -3.0); KJ6.userData.pop((c - 0.9) / 0.3);
    look(TBX, 2.1, lerp(2.4, 2.2, ease(clamp(c / 3.6))), TBX, 2.0, -3, 58); }
  pin(tStaff, 1.05); pin(tTitle, 1.05);
  if (!late) tStaff.userData.pop((t - 0.3) / 0.35); else tTitle.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（教室に戻る）
  shotClass(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotClass(t, 0) },
  { a: 9, b: 17, f: shotPeople },
  { a: 17, b: 25, f: shotTown },
  { a: 25, b: 33, f: shotStorm },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotTitle },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.0, 4.6, '学校で、子ども同士の<br>ケンカが起きる。'],
  [4.6, 9.0, 'でも、それぞれの言い分が<br>食い違う。'],
  [9.2, 13.2, '息子を愛する、<br>シングルマザー。'],
  [13.2, 17.0, '生徒思いの、<br>学校の先生。'],
  [17.2, 21.0, '大きな湖のある、<br>郊外の町。'],
  [21.0, 25.0, '騒ぎは、メディアまで<br>巻き込んでいく。'],
  [25.2, 29.0, 'ある嵐の朝、<br>子どもたちが姿を消す。'],
  [29.0, 33.0, '同じ出来事も、見る人によって<br>違って見える。'],
  [33.2, 37.4, '2023年の、<br>日本映画。'],
  [37.4, 41.8, 'カンヌ国際映画祭で、<br>脚本賞。'],
  [42.2, 45.6, '是枝裕和監督×坂元裕二脚本、<br>音楽は坂本龍一。'],
  [45.6, 49.0, 'タイトルは、<br>漢字2文字。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>怪物。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q272', v2: true, answer: '怪物',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'mystery', seed: 27210,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.4, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [2.4, 'bubble'], [4.7, 'bubble'], [5.5, 'bubble'], [9.0, 'whoosh'], [10.6, 'bubble'], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.4, 'whoosh'], [22.0, 'meter', 0.3], [25.0, 'whoosh'], [25.4, 'drone', 0.4], [29.4, 'whoosh'], [29.8, 'poof'], [30.5, 'poof'], [31.2, 'poof'], [33.0, 'whoosh'], [34.4, 'bubble'], [37.6, 'whoosh'], [38.6, 'bubble'], [42.0, 'whoosh'], [42.7, 'bubble'], [43.2, 'bubble'], [43.7, 'bubble'], [45.6, 'whoosh'], [46.0, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '怪物': 'かいぶつ', '学校': 'がっこう', '子ども同士': 'こどもどうし', 'ケンカが起きる': 'ケンカがおきる', '言い分': 'いいぶん', '食い違う': 'くいちがう', '息子を愛する': 'むすこをあいする', '生徒思い': 'せいとおもい', '先生': 'せんせい', '大きな湖': 'おおきなみずうみ', '郊外の町': 'こうがいのまち', '騒ぎ': 'さわぎ', '巻き込んでいく': 'まきこんでいく', 'ある嵐の朝': 'あるあらしのあさ', '子どもたち': 'こどもたち', '姿を消す': 'すがたをけす', '同じ出来事': 'おなじできごと', '見る人': 'みるひと', '違って見える': 'ちがってみえる', '2023年': 'にせんにじゅうさんねん', '日本映画': 'にほんえいが', 'カンヌ国際映画祭': 'カンヌこくさいえいがさい', '脚本賞': 'きゃくほんしょう', '是枝裕和監督': 'これえだひろかずかんとく', '坂元裕二脚本': 'さかもとゆうじきゃくほん', '音楽は坂本龍一': 'おんがくはさかもとりゅういち', '漢字2文字': 'かんじにもじ', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n学校で、子ども同士のケンカが起きる。でも、それぞれの言い分が食い違う。息子を愛するシングルマザーと、生徒思いの先生。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'U-NEXT', '映画好き', '邦画'],
  },
});
applyQuizCards({ answer: '怪物', info: 'Netflix・U-NEXT｜映画・125分', answerSize: 170 });
