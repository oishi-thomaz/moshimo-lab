import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #218 おおかみこどもの雨と雪（アニメ映画・日本・2012年・117分。Netflix・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/ookamikodomonoyu-toxue（定額：Amazon Prime Video・Hulu・Netflix）と
//   Filmarks の作品ページの配信欄（Hulu・Netflix 見放題）で2026/12/10確認。
//   Filmarks 3.8・レビュー268,438件 filmarks.com/movies/26555（上映日 2012年7月21日・日本・117分））
// 確かめた事実（2026/12/10）：
//   ・ja.wikipedia.org おおかみこどもの雨と雪 ：2012年7月21日公開、117分、監督 細田守。第36回日本アカデミー賞 最優秀アニメーション作品賞。
//     大学生の花は、大学で出会った男性に惹かれて交際する。彼は自分がニホンオオカミの末裔で「おおかみおとこ」であることを明かす。花はそれを受け入れ、
//     2人の子ども（姉の雪と弟の雨）を授かる。2人とも人間の姿とおおかみの姿の両方になれる「おおかみこども」。花は独りで子育てをするが、
//     子どもたちが変身して周囲に迷惑をかけるようになり、都会での育児を諦め、動物が多く子どもたちが野性的に振る舞っても困らない田舎の古民家へ移住する。
//     田舎で、雪と雨は人間の姿とおおかみの姿を使い分けながら成長していく
// 構成（ヒント6段）：1 都会のアパートで、小さな姉弟が大さわぎ・母は、ひとりきりで子育てをしている → 2 主人公は、大学で恋をした女の人・相手の彼には、ある秘密があった
//   → 3 都会での子育てを、あきらめた・引っ越した先は、山あいの古い家 → 4 子どもたちは、田舎ですくすく育つ・上はお姉ちゃん、下は弟
//   → 5 2012年の、日本のアニメ映画・日本アカデミー賞、最優秀アニメーション作品賞 → 6 決め手：父は、ニホンオオカミの末裔・子どもたちは、人間にもおおかみにもなれる
// 父のこと（その後）・子どもたちが選ぶ道・結末は言わない。人物の名前は字幕・札・小物に出さない。アニメの絵・キャラクター・ポスター・ロゴ・
//   有名な場面の構図（雪の斜面を駆け下りる場面など）は使わない。人とおおかみは汎用の3D
const S = quizStage({ bg: '#1c2432', floor: '#3a3e48', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(21810);

const MOM = { skin: '#f4d3b5', hair: '#2a1e18', shirt: '#e8e0d0', pants: '#4a5a7a', long: true };
const HIM = { skin: '#e8c0a0', hair: '#2a2420', shirt: '#4a4a52', pants: '#2a2a30' };
const SIS = { skin: '#f4d3b5', hair: '#2a1e18', shirt: '#e85a5a', pants: '#3a3a44', long: true, skirt: true, scale: 0.55 };
const BRO = { skin: '#f4d3b5', hair: '#2a1e18', shirt: '#5a8ac8', pants: '#3a3a44', scale: 0.5 };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function wolf(c = '#7a7a84', s = 1) { const g = new THREE.Group(); const m = mat(c); const b = box(0.5, 0.4, 1.0, m); b.position.y = 0.55; g.add(b);
  const h = box(0.36, 0.34, 0.4, m); h.position.set(0, 0.8, 0.6); g.add(h); const sn = box(0.2, 0.16, 0.24, mat('#9a9aa4')); sn.position.set(0, 0.72, 0.86); g.add(sn); const no = box(0.08, 0.06, 0.04, mat('#141414')); no.position.set(0, 0.78, 0.98); g.add(no);
  for (const k of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 4), m); e.position.set(k * 0.12, 1.05, 0.55); g.add(e); const ey = box(0.05, 0.04, 0.02, mat('#141414')); ey.position.set(k * 0.09, 0.86, 0.8); g.add(ey); }
  const legs = []; for (const a of [-1, 1]) for (const z of [-1, 1]) { const l = box(0.12, 0.4, 0.12, m); l.position.set(a * 0.16, 0.2, z * 0.36); g.add(l); legs.push(l); }
  const tl = box(0.1, 0.1, 0.5, m); tl.position.set(0, 0.62, -0.7); tl.rotation.x = 0.5; g.add(tl); g.userData.legs = legs; g.scale.setScalar(s); qs.add(g); return g; }
function runWolf(w, t) { w.userData.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 12 + (i % 2 ? 0 : Math.PI)) * 0.6); }

// ---------- 1段目. 都会のアパート（x=20）。飛びはねる小さな姉弟、ひっくり返る箱、ふすまに穴 → 赤ちゃんを抱いて、ひとりで台所に立つ母 ----------
const AX = 20;
room(AX, 9, 7, '#e8dcc4', '#b89a70', -5);
{ const win = box(2.0, 1.4, 0.04, gl('#1a2440')); win.position.set(AX - 1.8, 2.6, -4.88); qs.add(win);
  for (let i = 0; i < 6; i++) { const l = box(0.18, 0.18, 0.02, gl('#f0d070')); l.position.set(AX - 2.5 + (i % 3) * 0.6, 2.3 + Math.floor(i / 3) * 0.5, -4.86); qs.add(l); }
  const fus = box(2.4, 2.0, 0.06, mat('#f4f0e4')); fus.position.set(AX + 2.2, 1.0, -4.86); qs.add(fus); const hole = new THREE.Mesh(new THREE.CircleGeometry(0.22, 12), mat('#3a3028')); hole.position.set(AX + 2.0, 0.6, -4.82); qs.add(hole);
  const tbl = box(1.4, 0.06, 0.9, mat('#8a6a4a')); tbl.position.set(AX + 0.2, 0.4, -2.8); qs.add(tbl); }
const SIS1 = person(SIS, AX - 0.5, -2.2, 0.4);
const BRO1 = person(BRO, AX + 0.9, -2.0, -0.6);
const BOXES1 = [0, 1, 2].map(i => { const b = box(0.4, 0.3, 0.3, mat(['#c8a070', '#d8b080', '#b89060'][i])); qs.add(b); return b; });
const CUPS1 = [0, 1].map(i => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.14, 10), mat('#f4f0e6')); qs.add(c); return c; });
const MOM1 = person(MOM, AX + 30, -3.6, 0);
const KITX = AX + 30;
room(KITX, 7, 6, '#e0d4bc', '#a88a64', -5);
{ const sink = box(2.6, 0.9, 0.6, mat('#c8c4bc')); sink.position.set(KITX, 0.45, -4.6); qs.add(sink); const lamp = new THREE.PointLight('#ffe0a0', 2.4, 6); lamp.position.set(KITX, 2.6, -3.2); qs.add(lamp);
  const win2 = box(1.4, 1.0, 0.04, gl('#1a2440')); win2.position.set(KITX + 1.6, 2.2, -4.88); qs.add(win2); }
const BABY1 = new THREE.Group(); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), mat('#f4f0e6')); b.scale.set(1, 0.8, 1.4); BABY1.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), mat('#f4d3b5')); h.position.set(0, 0.06, 0.2); BABY1.add(h); } qs.add(BABY1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const BANG1 = tag('ドタバタ', { size: 46, w: 260, h: 110, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.62 }); qs.add(BANG1);
const tNoise = tag('都会のアパートで、小さな姉弟が大さわぎ', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tNoise);
const tAlone = tag('母は、ひとりきりで子育てをしている', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tAlone);

// ---------- 2段目. 大学の教室（x=100）。後ろの席で目が合うふたり → 夜の帰り道、ふたりの影の片方だけ、とがった耳の形 ----------
const BX = 100;
room(BX, 12, 10, '#d8d0bc', '#8a7a62', -7);
{ for (let r = 0; r < 3; r++) { const dk = box(8, 0.08, 0.7, mat('#a8885a')); dk.position.set(BX, 0.9 + r * 0.3, -3.6 + r * 1.4); qs.add(dk); const fr = box(8, 0.8, 0.06, mat('#8a6a44')); fr.position.set(BX, 0.5 + r * 0.3, -3.25 + r * 1.4); qs.add(fr); }
  const bd = box(5, 1.8, 0.06, mat('#2a4a3a')); bd.position.set(BX, 2.6, -6.86); qs.add(bd); }
const STUD2 = []; for (let i = 0; i < 5; i++) { const p = person({ skin: ['#e8c0a0', '#f0c8a8', '#d8b090'][i % 3], hair: '#2a2420', shirt: ['#6a7a8a', '#8a6a5a', '#5a7a5a', '#7a6a8a', '#9a8a6a'][i], pants: '#3a3a44', long: i % 2 === 0 }, BX - 3 + i * 1.5, -3.0, Math.PI); sit(p, -0.12); STUD2.push(p); }
const MOM2 = person({ ...MOM, shirt: '#d8c8a8' }, BX - 0.5, -0.2, Math.PI); sit(MOM2, 0.18);
const HIM2 = person(HIM, BX + 0.5, -0.2, Math.PI); sit(HIM2, 0.18);
const NIGHTX = BX + 30;
{ const g = box(30, 0.04, 20, mat('#2a2e3a')); g.position.set(NIGHTX, 0.02, -6); qs.add(g); const wall = box(30, 3.2, 0.3, mat('#4a4e5a')); wall.position.set(NIGHTX, 1.6, -5.5); qs.add(wall);
  const pole = box(0.12, 4, 0.12, mat('#6a6a70')); pole.position.set(NIGHTX - 3, 2, -3.8); qs.add(pole); }
const LAMP2 = new THREE.PointLight('#ffe0a0', 6, 12); LAMP2.position.set(NIGHTX - 3, 3.9, -3.6); qs.add(LAMP2);
const SHAD2 = new THREE.Group(); { const sm = gl('#14161e', 0.85); const a = box(0.6, 1.8, 0.02, sm); a.position.set(-0.5, 1.4, 0); SHAD2.add(a); const ah = new THREE.Mesh(new THREE.CircleGeometry(0.24, 14), sm); ah.position.set(-0.5, 2.5, 0); SHAD2.add(ah);
  const b = box(0.66, 1.9, 0.02, sm); b.position.set(0.5, 1.45, 0); SHAD2.add(b); const bh = new THREE.Mesh(new THREE.CircleGeometry(0.26, 14), sm); bh.position.set(0.5, 2.6, 0); SHAD2.add(bh);
  for (const k of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 3), sm); e.position.set(0.5 + k * 0.15, 2.92, 0); SHAD2.add(e); } } SHAD2.position.set(NIGHTX + 1, 0, -5.33); qs.add(SHAD2);
const WALK2 = [person({ ...MOM, shirt: '#d8c8a8' }, NIGHTX - 1, -3.0, Math.PI / 2), person(HIM, NIGHTX - 0.2, -3.0, Math.PI / 2)];
const tLove = tag('主人公は、大学で恋をした女の人', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tLove);
const tSecret = tag('相手の彼には、ある秘密があった', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tSecret);

// ---------- 3段目. 都会の夜（x=170）。窓の明かりがびっしりのビル、段ボールを積んだ小さな車が走り出す → 山あいの古い家と、緑の田畑 ----------
const CX = 170;
{ const g = box(40, 0.04, 30, mat('#3a3a40')); g.position.set(CX, 0.02, -8); qs.add(g);
  for (let i = 0; i < 7; i++) { const h = 10 + R() * 8; const b = box(4, h, 4, mat(['#3a3e4a', '#4a4e5a', '#343844'][i % 3])); b.position.set(CX - 13 + i * 4.4, h / 2, -14); qs.add(b);
    for (let k = 0; k < 14; k++) { const w = box(0.6, 0.6, 0.04, gl(R() > 0.35 ? '#f0d890' : '#24262c')); w.position.set(CX - 14.2 + i * 4.4 + (k % 3) * 1.2, 1.5 + Math.floor(k / 3) * 1.8, -11.98); qs.add(w); } } }
const CAR3 = new THREE.Group(); { const b = box(2.0, 0.8, 1.2, mat('#e8e4dc')); b.position.y = 0.6; CAR3.add(b); const cab = box(0.8, 0.6, 1.1, mat('#e8e4dc')); cab.position.set(0.5, 1.3, 0); CAR3.add(cab);
  for (let i = 0; i < 3; i++) { const bx = box(0.5, 0.4, 0.5, mat('#c8a070')); bx.position.set(-0.6 + (i % 2) * 0.3, 1.2 + Math.floor(i / 2) * 0.4, (i - 1) * 0.3); CAR3.add(bx); }
  for (const a of [-1, 1]) for (const z of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 12), mat('#141414')); w.rotation.x = Math.PI / 2; w.position.set(a * 0.7, 0.24, z * 0.6); CAR3.add(w); } } qs.add(CAR3);
const FARMX = CX + 40;
{ const g = box(60, 0.04, 40, mat('#6a9a4a')); g.position.set(FARMX, 0.02, -10); qs.add(g);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(8 + R() * 4, 9 + R() * 5, 7), mat(['#3a6a3a', '#4a7a44', '#2e5a34'][i % 3])); m.position.set(FARMX - 22 + i * 9, 4.5, -30); qs.add(m); }
  for (let r = 0; r < 4; r++) { const f = box(10, 0.1, 1.2, mat(r % 2 ? '#8aba5a' : '#7aa850')); f.position.set(FARMX + 3, 0.06, -6 + r * 1.5); qs.add(f); }
  const hs = box(5, 2.6, 4, mat('#a8906a')); hs.position.set(FARMX - 4, 1.3, -12); qs.add(hs); const rf = new THREE.Mesh(new THREE.ConeGeometry(4.2, 2.6, 4), mat('#5a4a3a')); rf.rotation.y = Math.PI / 4; rf.scale.z = 0.8; rf.position.set(FARMX - 4, 3.9, -12); qs.add(rf);
  const en = box(1.2, 1.8, 0.06, mat('#5a3a24')); en.position.set(FARMX - 4, 0.9, -9.97); qs.add(en); }
const tGiveUp = tag('都会での子育てを、あきらめた', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tGiveUp);
const tMove = tag('引っ越した先は、山あいの古い家', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tMove);

// ---------- 4段目. 雪の田舎（x=260）。雪の野原を走りまわる小さな姉弟 → 縁側にならぶ大小の長ぐつ ----------
const DX = 260;
{ const g = box(60, 0.04, 40, mat('#f0f4f8')); g.position.set(DX, 0.02, -10); qs.add(g);
  for (let i = 0; i < 8; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(1.2, 3.4, 8), mat('#3a5a4a')); tr.position.set(DX - 12 + i * 3.4, 1.7, -12 - (i % 2) * 2); qs.add(tr); const sn = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.0, 8), mat('#ffffff')); sn.position.set(DX - 12 + i * 3.4, 3.1, -12 - (i % 2) * 2); qs.add(sn); }
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(9, 10, 7), mat('#dfe6ee')); m.position.set(DX - 25 + i * 10, 5, -34); qs.add(m); } }
const SIS4 = person({ ...SIS, shirt: '#e85a5a' }, DX - 1, -4, 0); const BRO4 = person({ ...BRO, shirt: '#5a8ac8' }, DX + 1, -4, 0);
const FLAKES = []; for (let i = 0; i < 60; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.04, 5, 4), gl('#ffffff')); f.userData = { x: (R() - 0.5) * 12, z: -1 - R() * 8, p: R() }; qs.add(f); FLAKES.push(f); }
const PORCHX = DX + 40;
{ const g = box(20, 0.04, 20, mat('#e8eef4')); g.position.set(PORCHX, 0.02, -6); qs.add(g); const fl = box(6, 0.5, 1.6, mat('#8a6a44')); fl.position.set(PORCHX, 0.25, -4.2); qs.add(fl);
  const wl = box(6, 3, 0.2, mat('#a8906a')); wl.position.set(PORCHX, 2, -5.1); qs.add(wl); const sh = box(4, 2, 0.06, mat('#f4f0e4')); sh.position.set(PORCHX, 1.5, -4.98); qs.add(sh); }
const BOOTS4 = [[0.2, '#4a6a9a'], [0.16, '#e85a5a'], [0.13, '#5a8ac8']].map(([s, c], i) => { const g = new THREE.Group(); for (const k of [-1, 1]) { const b = box(s * 0.8, s * 2.2, s * 1.4, mat(c)); b.position.set(k * s * 0.6, s * 1.1, 0); g.add(b); } g.position.set(PORCHX - 0.9 + i * 0.9, 0.04, -3.0); qs.add(g); return g; });
const tGrow = tag('子どもたちは、田舎ですくすく育つ', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tGrow);
const tSib = tag('上はお姉ちゃん、下は弟', { size: 46, w: 860, bg: '#e24050', sx: 1.95 }); qs.add(tSib);

// ---------- 5段目. テレビ（x=350）2012 → 金色のトロフィー ----------
const EX = 350;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX - 1.2, 0.25, -4.8); qs.add(tvb); const shelf = box(1.6, 0.1, 0.5, mat('#8a6a4a')); shelf.position.set(EX + 2.4, 1.4, -5.0); qs.add(shelf); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX - 1.2, 1.25, -4.9); qs.add(TV5);
const CUP5 = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.1, 0.5, 18), new THREE.MeshStandardMaterial({ color: '#e6b450', metalness: 0.7, roughness: 0.3 })); b.position.y = 0.55; CUP5.add(b);
  const st = box(0.1, 0.24, 0.1, mat('#c8983a')); st.position.y = 0.2; CUP5.add(st); const ba = box(0.4, 0.1, 0.4, mat('#3a3030')); ba.position.y = 0.05; CUP5.add(ba); } CUP5.position.set(EX + 2.4, 1.45, -5.0); qs.add(CUP5);
const VIEW5 = person({ skin: '#f4d3b5', hair: '#3a2a20', shirt: '#6a8ab0', pants: '#5a5a6a' }, EX - 1.2, -1.2, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX - 1.2, 1.3, -3.8); qs.add(L5);
const SP5 = new THREE.PointLight('#ffe8a0', 0, 5); SP5.position.set(EX + 2.4, 2.6, -3.8); qs.add(SP5);
const N12 = tag('2012', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N12);
const t2012 = tag('2012年の、日本のアニメ映画', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(t2012);
const tAward = tag('日本アカデミー賞、最優秀アニメーション作品賞', { size: 32, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tAward);

// ---------- 6段目. 決め手（x=420）。月夜の森の岩の上に、大きなおおかみ → 小さな姉弟が光に包まれ、2匹の子おおかみになって走り出す ----------
const FX = 420;
{ const g = box(40, 0.04, 30, mat('#2a3a2e')); g.position.set(FX, 0.02, -8); qs.add(g);
  for (let i = 0; i < 12; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(1.0 + R() * 0.6, 4 + R() * 2, 8), mat(['#1e3a2a', '#244432', '#1a3024'][i % 3])); tr.position.set(FX - 10 + i * 1.8, 2.4, -9 - (i % 3) * 2); qs.add(tr); }
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2, 0), mat('#6a6a70')); rock.scale.set(1.4, 0.7, 1); rock.position.set(FX, 0.6, -6); qs.add(rock); }
const MOON6 = new THREE.Mesh(new THREE.SphereGeometry(1.2, 20, 14), gl('#f4ecd0')); MOON6.position.set(FX + 5, 10, -30); qs.add(MOON6);
const BIGW6 = wolf('#8a8a94', 1.5); BIGW6.position.set(FX, 1.15, -6); BIGW6.rotation.y = 0.5;
const ML6 = new THREE.PointLight('#c8d8ff', 4, 16); ML6.position.set(FX + 2, 5, -3); qs.add(ML6);
const KIDX = FX + 30;
{ const g = box(30, 0.04, 30, mat('#6a8a4a')); g.position.set(KIDX, 0.02, -8); qs.add(g); for (let i = 0; i < 8; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(1.2, 4, 8), mat('#3a6a3a')); tr.position.set(KIDX - 8 + i * 2.4, 2, -10 - (i % 2) * 2); qs.add(tr); } }
const SIS6 = person(SIS, KIDX - 0.6, -4, 0); const BRO6 = person(BRO, KIDX + 0.6, -4, 0);
const PUPS6 = [wolf('#b8b0a8', 0.55), wolf('#8a8a94', 0.5)];
const POOF6 = []; for (let i = 0; i < 16; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), gl('#fff4d0', 0.8)); p.userData = { a: R() * Math.PI * 2, k: i % 2 }; qs.add(p); POOF6.push(p); }
const tWolf = tag('父は、ニホンオオカミの末裔', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tWolf);
const tBoth = tag('子どもたちは、人間にもおおかみにもなれる', { size: 34, w: 1020, bg: '#e6b450', color: '#14161c', sx: 2.2 }); qs.add(tBoth);

// ---------- shots ----------
const ALL = [tNoise, tAlone, tLove, tSecret, tGiveUp, tMove, tGrow, tSib, t2012, tAward, tWolf, tBoth, Q1, BANG1, N12];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SP5.intensity = 0; }

function shotApt(t, quiz = 0) { // 1段目 0〜9：都会のアパートで、小さな姉弟が大さわぎ。母は、ひとりきりで子育てをしている（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  if (k < 4.4) { S.aim(AX, -3); S.hemi.intensity = 1.1; S.key.intensity = 0.9;
    SIS1.position.y = Math.abs(Math.sin(k * 5)) * 0.5; BRO1.position.y = Math.abs(Math.sin(k * 5 + 1.4)) * 0.45; SIS1.userData.arms.forEach(a => a.rotation.x = -2.6); BRO1.userData.arms.forEach((a, i) => a.rotation.x = -2.2 + Math.sin(k * 10 + i) * 0.4);
    BOXES1.forEach((b, i) => { const f = clamp((k - 0.4 - i * 0.5) / 0.4); b.position.set(AX - 1.8 + i * 0.5 + f * 0.3, 0.15 + (1 - f) * (0.3 + i * 0.3), -3.6); b.rotation.z = f * 1.4; });
    CUPS1.forEach((c, i) => { const f = clamp((k - 1.6 - i * 0.4) / 0.3); c.position.set(AX + 0.2 + i * 0.3 + f * 0.3, 0.5 - f * 0.43, -2.8 + f * 0.4); c.rotation.z = f * 1.5; });
    BANG1.position.set(AX + 0.1, 1.45, -2.8); BANG1.userData.pop(quiz ? 0 : (k - 0.6) / 0.3);
    const u = ease(clamp(k / 4.4)); look(AX + lerp(0.6, 0.3, u), lerp(1.4, 1.3, u), lerp(1.4, 0.8, u), AX + 0.1, 0.7, -2.6, 58);
    Q1.position.set(AX + 0.1, 0.85, -3.2); Q1.userData.pop(quiz ? 0 : (k > 2.6 ? (k - 2.6) / 0.3 : 0)); }
  else { const c = k - 4.4; S.aim(KITX, -3); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.6, '#06080e');
    MOM1.position.set(KITX - 0.4, 0, -3.4); MOM1.rotation.y = 0.3; MOM1.userData.arms.forEach(a => a.rotation.x = -1.3); MOM1.userData.head.rotation.x = 0.35;
    BABY1.position.set(KITX - 0.4 + 0.1, 1.15, -3.0); BABY1.rotation.y = 0.3 + Math.sin(c * 2) * 0.1;
    const v = ease(clamp(c / 4.6)); look(KITX + lerp(1.0, 0.8, v), lerp(1.7, 1.6, v), lerp(-0.4, -1.0, v), KITX - 0.4, 1.2, -3.3, 56); }
  pin(tNoise, 1.05); pin(tAlone, 1.05);
  if (!quiz) { tNoise.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tNoise.visible = false; tAlone.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotCampus(t) { // 2段目 9〜17：主人公は、大学で恋をした女の人。相手の彼には、ある秘密があった
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -3); S.hemi.intensity = 1.15; S.key.intensity = 1.0;
    MOM2.userData.head.rotation.y = t > 1.6 ? -0.5 : 0; HIM2.userData.head.rotation.y = t > 2.2 ? 0.5 : 0; MOM2.userData.arms.forEach(a => a.rotation.x = -0.9); HIM2.userData.arms.forEach(a => a.rotation.x = -0.9);
    const u = ease(t / 4.3); look(BX + lerp(1.9, 1.6, u), lerp(2.6, 2.5, u), lerp(3.8, 3.3, u), BX, 1.1, -1.0, 56); }
  else { const c = t - 4.3; S.aim(NIGHTX, -4); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.75, '#04060c');
    WALK2.forEach((p, i) => { p.position.x = NIGHTX - 1 + i * 0.8 + c * 0.5; poseWalk(p, c * 5 + i, 0.8); });
    SHAD2.position.x = NIGHTX + 1 + c * 0.5;
    const v = ease(clamp(c / 3.7)); look(NIGHTX + lerp(0.6, 1.2, v), lerp(1.7, 1.75, v), lerp(2.2, 1.6, v), NIGHTX + lerp(0.4, 1.0, v), 1.6, -4.4, 60); }
  pin(tLove, 1.05); pin(tSecret, 1.05);
  tLove.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tLove.visible = false; tSecret.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotMove(t) { // 3段目 17〜25：都会での子育てを、あきらめた。引っ越した先は、山あいの古い家
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -8); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.75, '#06080e');
    CAR3.position.set(CX - 2 + ease(clamp((t - 1.0) / 3.3)) * 4, 0, -6); CAR3.rotation.y = 0;
    const u = ease(t / 4.3); look(CX + lerp(-1.0, -0.6, u), lerp(1.6, 1.8, u), lerp(1.6, 1.0, u), CX, 3.0, -10, 62); }
  else { const c = t - 4.3; S.aim(FARMX, -8); S.hemi.intensity = 1.25; S.key.intensity = 1.2; S.darken(0.05, '#e8c070');
    const v = ease(clamp(c / 3.7)); look(FARMX + lerp(3.6, 2.6, v), lerp(2.6, 2.4, v), lerp(3.0, 2.0, v), FARMX - 2.6, 1.8, -11, 58); }
  pin(tGiveUp, 1.05); pin(tMove, 1.05);
  tGiveUp.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tGiveUp.visible = false; tMove.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSnow(t) { // 4段目 25〜33：子どもたちは、田舎ですくすく育つ。上はお姉ちゃん、下は弟
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -6); S.hemi.intensity = 1.3; S.key.intensity = 1.1;
    SIS4.position.set(DX - 1 + Math.sin(t * 1.4) * 1.2, 0, -4 + Math.cos(t * 1.4) * 0.6); SIS4.rotation.y = t * 1.4 + Math.PI / 2; poseWalk(SIS4, t * 9, 1);
    BRO4.position.set(DX + 0.8 + Math.sin(t * 1.4 + 2) * 1.0, 0, -4.4 + Math.cos(t * 1.4 + 2) * 0.6); BRO4.rotation.y = t * 1.4 + 2 + Math.PI / 2; poseWalk(BRO4, t * 9 + 1, 1);
    FLAKES.forEach(f => { const u = (t * 0.15 + f.userData.p) % 1; f.position.set(DX + f.userData.x, 4 - u * 4, f.userData.z); });
    const u = ease(t / 4.3); look(DX + lerp(0.4, 0.0, u), lerp(1.6, 1.5, u), lerp(2.6, 1.8, u), DX, 0.6, -4.2, 58); }
  else { const c = t - 4.3; S.aim(PORCHX, -4); S.hemi.intensity = 1.2; S.key.intensity = 1.0;
    BOOTS4.forEach((b, i) => { b.visible = c > 0.3 + i * 0.4; });
    const v = ease(clamp(c / 3.7)); look(PORCHX + lerp(0.4, 0.2, v), lerp(1.2, 1.1, v), lerp(-0.6, -1.0, v), PORCHX, 0.3, -3.0, 56); }
  pin(tGrow, 1.05); pin(tSib, 1.05);
  tGrow.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tGrow.visible = false; tSib.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2012年の、日本のアニメ映画。日本アカデミー賞、最優秀アニメーション作品賞
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
  TV5.material.color.setHSL(0.08 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
  N12.position.set(EX - 1.2, 1.3, -4.6); N12.userData.pop((t - 1.0) / 0.3); if (t > 4.3) N12.visible = false;
  CUP5.visible = t > 4.3; CUP5.scale.setScalar(ease(clamp((t - 4.3) / 0.3)) + 0.001); CUP5.rotation.y = t * 0.6; SP5.intensity = t > 4.3 ? 2.6 : 0;
  if (t < 4.3) { const u = ease(t / 4.3); look(EX + lerp(0.4, 0.2, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX - 1.0, 1.1, -4.6, 58); }
  else { const v = ease(clamp((t - 4.3) / 4.7)); look(EX + 2.4, lerp(1.9, 1.85, v), lerp(-1.6, -2.2, v), EX + 2.4, 1.75, -5.0, 56); }
  pin(t2012, 1.05); pin(tAward, 1.05);
  t2012.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2012.visible = false; tAward.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotWolf(t) { // 6段目 42〜49（決め手）：父は、ニホンオオカミの末裔。子どもたちは、人間にもおおかみにもなれる
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -6); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.8, '#04081a');
    BIGW6.rotation.y = 0.5 + Math.sin(t * 0.8) * 0.1;
    const u = ease(t / 3.4); look(FX + lerp(1.8, 1.4, u), lerp(1.4, 1.5, u), lerp(-1.2, -1.8, u), FX, 1.8, -6, 58); }
  else { const c = t - 3.4; S.aim(KIDX, -4); S.hemi.intensity = 1.1; S.key.intensity = 1.0;
    const f = clamp((c - 0.6) / 0.4); SIS6.visible = BRO6.visible = f < 0.5; PUPS6.forEach((w, i) => { w.visible = f >= 0.5; w.position.set(KIDX + (i ? 0.6 : -0.6) + Math.max(0, c - 1.2) * 1.2 * (i ? 1 : 0.9), 0, -4 - Math.max(0, c - 1.2) * 0.6); w.rotation.y = Math.PI / 2 - 0.3; if (c > 1.2) runWolf(w, c); });
    POOF6.forEach((p, i) => { const k = p.userData.k; const r = 0.2 + f * 0.8; p.position.set(KIDX + (k ? 0.6 : -0.6) + Math.cos(p.userData.a) * r, 0.6 + Math.sin(p.userData.a) * r * 0.8, -4); p.visible = f > 0 && f < 1 || (c > 1.0 && c < 1.4); p.material.opacity = 0.8 * (1 - clamp((c - 1.0) / 0.4)); });
    const v = ease(clamp(c / 3.6)); look(KIDX + lerp(0.2, 0.6, v), lerp(1.4, 1.3, v), lerp(0.4, 0.0, v), KIDX + 0.2, 0.6, -4, 56); }
  pin(tWolf, 1.05); pin(tBoth, 1.05);
  if (!late) tWolf.userData.pop((t - 0.3) / 0.35); else tBoth.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（アパートに戻る）
  shotApt(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotApt(t, 0) },
  { a: 9, b: 17, f: shotCampus },
  { a: 17, b: 25, f: shotMove },
  { a: 25, b: 33, f: shotSnow },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotWolf },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '都会のアパートで、<br>小さな姉弟が大さわぎ。'],
  [4.6, 9.0, '母は、ひとりきりで<br>子育てをしている。'],
  [9.2, 13.2, '主人公は、大学で<br>恋をした女の人。'],
  [13.2, 17.0, '相手の彼には、<br>ある秘密があった。'],
  [17.2, 21.0, '都会での子育てを、<br>あきらめた。'],
  [21.0, 25.0, '引っ越した先は、<br>山あいの古い家。'],
  [25.2, 29.0, '子どもたちは、<br>田舎ですくすく育つ。'],
  [29.0, 33.0, '上はお姉ちゃん、<br>下は弟。'],
  [33.2, 37.4, '2012年の、<br>日本のアニメ映画。'],
  [37.4, 41.8, '日本アカデミー賞、<br>最優秀アニメーション作品賞。'],
  [42.2, 45.6, '父は、ニホンオオカミの<br>末裔。'],
  [45.6, 49.0, '子どもたちは、人間にも<br>おおかみにもなれる。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>おおかみこどもの雨と雪。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q218', v2: true, answer: 'おおかみこどもの雨と雪',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'emotional', seed: 21810,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 0.6, 1.8, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 46.0, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'poof', 0.4], [1.8, 'poof', 0.4], [4.4, 'whoosh'], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.0, 'drone', 0.3], [17.0, 'whoosh'], [21.4, 'whoosh'], [25.0, 'whoosh'], [29.4, 'bubble'], [30.0, 'bubble'], [33.0, 'whoosh'], [37.6, 'meter', 0.4], [42.0, 'whoosh'], [43.0, 'howl', 0.5], [46.0, 'poof', 0.6], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'おおかみこどもの雨と雪': 'おおかみこどもの、あめとゆき', '都会のアパート': 'とかいのアパート', '小さな姉弟': 'ちいさなきょうだい', '大さわぎ': 'おおさわぎ', '母は': 'ははは', 'ひとりきり': 'ひとりきり', '子育て': 'こそだて', '主人公': 'しゅじんこう', '大学で': 'だいがくで', '恋をした女の人': 'こいをしたおんなのひと', '相手の彼': 'あいてのかれ', 'ある秘密': 'あるひみつ', '都会での子育て': 'とかいでのこそだて', 'あきらめた': 'あきらめた', '引っ越した先': 'ひっこしたさき', '山あいの古い家': 'やまあいのふるいいえ', '子どもたち': 'こどもたち', '田舎で': 'いなかで', 'すくすく育つ': 'すくすくそだつ', '上はお姉ちゃん': 'うえはおねえちゃん', '下は弟': 'したはおとうと', '2012年': 'にせんじゅうにねん', '日本のアニメ映画': 'にほんのアニメえいが', '日本アカデミー賞': 'にっぽんアカデミーしょう', '最優秀アニメーション作品賞': 'さいゆうしゅうアニメーションさくひんしょう', '父は': 'ちちは', 'ニホンオオカミ': 'ニホンオオカミ', '末裔': 'まつえい', '人間にも': 'にんげんにも', 'おおかみにもなれる': 'おおかみにもなれる', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n都会のアパートで、小さな姉弟が大さわぎ。母は、ひとりきりで子育てをしている。主人公は、大学で恋をした女の人。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'Hulu', 'アニメ映画', '映画好き'],
  },
});
applyQuizCards({ answer: 'おおかみこどもの<br>雨と雪', info: 'Netflix・Hulu｜映画・117分', answerSize: 110 });
