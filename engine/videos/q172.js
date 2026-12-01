import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #172 あの日見た花の名前を僕達はまだ知らない。（アニメ・日本・2011年4月〜6月・全11話。U-NEXT・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/anohana-the-flower-we-saw-that-day（シーズン1・11エピソード。サブスクリプション：Hulu・U-NEXT）と
//   Filmarks の動画配信欄（U-NEXT・DMM TV・FOD・Hulu ほか見放題）で2026/12/01確認。Filmarks 4.1・レビュー34,370件 filmarks.com/animes/1330/1770）
// 確かめた事実（2026/12/01）：
//   ・公式サイト anohana.jp/tv/intro ：昔は仲良しだった幼馴染たち。でも、高校生になった彼らの距離はいつの間にか離れてしまっていた。ヒキコモリぎみの主人公。
//     ある日、“お願いを叶えて欲しい”と主人公にお願いをする少女。その願い事がきっかけとなり、幼馴染達は再びかつてのように集まりはじめる
//   ・JustWatch のあらすじ：6人は小学校時代にあだ名で呼び合い、グループを結成して秘密基地に集まって遊ぶ間柄だった。突然の少女の死をきっかけに距離が生まれ、
//     中学校卒業後の現在では疎遠な関係に。高校受験に失敗し、引きこもり気味の生活を送っていた主人公の元に、死んだはずの少女が現れ、
//     「お願いを叶えて欲しい」と頼まれる。少女の姿は主人公以外の人間には見えない
//   ・ja.wikipedia.org あの日見た花の名前を僕達はまだ知らない。：A-1 Pictures 制作のオリジナル作品。2011年4月から6月までフジテレビ・ノイタミナ枠などで放送された
//     全11話のテレビアニメ。埼玉県秩父市が舞台設定のモデル。監督は舞台に、山に囲まれた土地の閉塞感といった雰囲気を重ねた
// 構成（ヒント6段）：1 夏の日、ひきこもりの少年の部屋に・子どものころの幼なじみが、ふいに現れる → 2 主人公は、高校受験に失敗した少年・学校にも行かず、家にこもっている
//   → 3 山にかこまれた、静かな町・昔の仲間は、みんなバラバラになった → 4 その子の姿は、主人公にしか見えない・お願いをかなえてほしい、と頼まれる
//   → 5 2011年の日本のアニメ・全11話・舞台のモデルは、埼玉の秩父 → 6 決め手：その子は、子どものころに亡くなったはず・小学生のころ、秘密基地に集まった6人
// お願いの中身・結末は言わない。登場人物の名前・あだ名・グループ名は出さない。アニメの絵・キャラクターの見た目（白いワンピース・銀色の長い髪など）・ロゴは使わない。
// 地名は5段目まで出さない。人は汎用の3D
const S = quizStage({ bg: '#2a3a4e', floor: '#4a5a3a', fogNear: 40, fogFar: 140 });
const qs = S.scene;
const R = rng(17210);

const BOY = { skin: '#f1c9a5', hair: '#2a2420', shirt: '#5a5a62', pants: '#3a3a44' };
const GIRL = { skin: '#f6dcc4', hair: '#6a4a30', shirt: '#f0d070', pants: '#e8e0c8', long: true, skirt: true, scale: 0.82 };
const OLD = [{ skin: '#f1c9a5', hair: '#c89a50', shirt: '#e8e4da', pants: '#3a4a6a', long: true, skirt: true }, { skin: '#e8b98f', hair: '#2a2420', shirt: '#2a3a5a', pants: '#2a2a34' },
  { skin: '#f4d3b5', hair: '#1a1410', shirt: '#2a3a5a', pants: '#2a3a5a', long: true, skirt: true }, { skin: '#d8a070', hair: '#1a1410', shirt: '#e8e4da', pants: '#6a5a48', scale: 1.1 }];
const KIDS = [{ ...BOY, shirt: '#4a7aba', scale: 0.62 }, { ...GIRL, scale: 0.6 }, { ...OLD[0], scale: 0.6 }, { ...OLD[1], shirt: '#8a4a4a', scale: 0.62 }, { ...OLD[2], shirt: '#6a8a5a', scale: 0.6 }, { ...OLD[3], shirt: '#c87a3a', scale: 0.64 }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function glowOn(p, k) { p.traverse(o => { if (o.isMesh) { if (!o.userData.m0) { o.userData.m0 = o.material; o.material = o.material.clone(); o.material.transparent = true; } o.material.opacity = k; o.material.emissive && o.material.emissive.set('#3a3020'); } }); }
function mountain(x, z, r, h, c) { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mat(c)); m.position.set(x, h / 2 - 0.2, z); qs.add(m); return m; }
function house(x, z, c, ry = 0) { const g = new THREE.Group(); const b = box(2.2, 1.6, 2.0, mat(c)); b.position.y = 0.8; g.add(b); const rf = new THREE.Mesh(new THREE.ConeGeometry(1.75, 0.9, 4), mat('#4a4a54')); rf.position.y = 2.05; rf.rotation.y = Math.PI / 4; g.add(rf);
  const w = box(0.5, 0.5, 0.04, gl('#d8e8f0')); w.position.set(0.5, 1.0, 1.02); g.add(w); g.position.set(x, 0, z); g.rotation.y = ry; qs.add(g); return g; }
function tree(x, z, s = 1) { const g = new THREE.Group(); const tk = box(0.2, 1.0, 0.2, mat('#5a3a24')); tk.position.y = 0.5; g.add(tk); const lf = new THREE.Mesh(new THREE.SphereGeometry(0.8, 8, 6), mat('#3a7a3a')); lf.position.y = 1.4; g.add(lf); g.position.set(x, 0, z); g.scale.setScalar(s); qs.add(g); return g; }

// ---------- 1段目. 夏の昼、カーテンを閉めた少年の部屋（x=20）。ゲームの光る画面の前の少年 → ふり向くと、うしろに知らない…いや、昔の幼なじみ ----------
const AX = 20;
{ const fl = box(7, 0.04, 6, mat('#8a7a60')); fl.position.set(AX, 0.03, -3); qs.add(fl); const wl = box(7, 3.4, 0.2, mat('#7a8a8a')); wl.position.set(AX, 1.7, -6); qs.add(wl);
  const wl2 = box(0.2, 3.4, 6, mat('#6e7e7e')); wl2.position.set(AX + 3.5, 1.7, -3); qs.add(wl2); const wl3 = box(0.2, 3.4, 6, mat('#6e7e7e')); wl3.position.set(AX - 3.5, 1.7, -3); qs.add(wl3);
  const cur = box(2.4, 2.0, 0.06, mat('#3a5a8a')); cur.position.set(AX - 1.6, 1.9, -5.85); qs.add(cur); const gap = box(0.06, 2.0, 0.07, gl('#fff4c0')); gap.position.set(AX - 1.6, 1.9, -5.82); qs.add(gap);
  const bed = box(1.4, 0.45, 2.4, mat('#5a6a7a')); bed.position.set(AX + 2.6, 0.23, -4.4); qs.add(bed);
  for (let i = 0; i < 5; i++) { const c = box(0.3 + R() * 0.2, 0.05, 0.3, mat(['#c8c0b0', '#8a8a94', '#c84a3a'][i % 3])); c.position.set(AX - 1.8 + R() * 2.6, 0.06, -1.6 - R() * 2); c.rotation.y = R() * 3; qs.add(c); }
  const L = new THREE.PointLight('#ffe8c0', 1.2, 10); L.position.set(AX, 3.0, -2); qs.add(L); }
const TV1 = box(1.6, 1.0, 0.1, mat('#121214')); TV1.position.set(AX - 0.4, 0.95, -5.6); qs.add(TV1);
const SCR1 = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.85), new THREE.MeshBasicMaterial({ color: '#4a8ad8' })); SCR1.position.set(AX - 0.4, 0.95, -5.54); qs.add(SCR1);
const TVL1 = new THREE.PointLight('#6aa0ff', 2.0, 6); TVL1.position.set(AX - 0.4, 1.0, -4.8); qs.add(TVL1);
const BOY1 = person(BOY, AX - 0.4, -3.4, Math.PI); BOY1.userData.legs.forEach(l => l.rotation.x = -1.5); BOY1.position.y = -0.55; BOY1.userData.arms.forEach(a => a.rotation.x = -1.0);
const GIRL1 = person(GIRL, AX + 0.5, -1.7, Math.PI);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#8a5ad0', sx: 0.5 }); qs.add(Q1);
const tRoom = tag('夏の日、ひきこもりの少年の部屋に', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tRoom);
const tFriend = tag('子どものころの幼なじみが、ふいに現れる', { size: 40, w: 960, bg: '#8a5ad0', sx: 2.05 }); qs.add(tFriend);

// ---------- 2段目. うす暗い同じ部屋（x=60）。壁にかかったままの制服、机の上の大きな✕の答案、閉じたドア ----------
const BX = 60;
{ const fl = box(7, 0.04, 6, mat('#6a5a48')); fl.position.set(BX, 0.03, -3); qs.add(fl); const wl = box(7, 3.4, 0.2, mat('#5a6666')); wl.position.set(BX, 1.7, -6); qs.add(wl);
  for (const s of [-1, 1]) { const sw = box(0.2, 3.4, 6, mat('#525e5e')); sw.position.set(BX + s * 3.5, 1.7, -3); qs.add(sw); }
  const door = box(1.0, 2.2, 0.06, mat('#8a6a4a')); door.position.set(BX + 2.4, 1.1, -5.88); qs.add(door); const kb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat('#c8b070')); kb.position.set(BX + 2.05, 1.05, -5.82); qs.add(kb);
  const desk = box(1.8, 0.08, 0.8, mat('#8a6a48')); desk.position.set(BX - 0.6, 0.8, -5.4); qs.add(desk); for (const s of [-1, 1]) { const lg = box(0.06, 0.8, 0.7, mat('#6a5038')); lg.position.set(BX - 0.6 + s * 0.85, 0.4, -5.4); qs.add(lg); }
  const L = new THREE.PointLight('#c8d0e0', 1.2, 10); L.position.set(BX, 3.0, -2); qs.add(L); }
const UNI2 = new THREE.Group(); { const hg = box(0.6, 0.04, 0.04, mat('#c8c8c8')); hg.position.y = 0.48; UNI2.add(hg); const jk = box(0.7, 0.9, 0.12, mat('#1e2a44')); UNI2.add(jk); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 4), mat('#d8c070')); b.position.set(0, 0.25 - i * 0.22, 0.07); UNI2.add(b); }
  const cl = box(0.3, 0.12, 0.13, mat('#e8e8e8')); cl.position.set(0, 0.38, 0.01); UNI2.add(cl); }
UNI2.position.set(BX - 2.6, 1.9, -5.8); qs.add(UNI2);
const PAPER2 = new THREE.Group(); { const p = box(0.6, 0.01, 0.8, mat('#f4f0e6')); PAPER2.add(p); for (let i = 0; i < 6; i++) { const l = box(0.44, 0.012, 0.015, mat('#8a8a94')); l.position.set(-0.02, 0.006, -0.3 + i * 0.1); PAPER2.add(l); }
  for (const s of [-1, 1]) { const x = box(0.06, 0.014, 0.72, gl('#e03030')); x.rotation.y = s * 0.62; x.position.y = 0.01; PAPER2.add(x); } }
PAPER2.position.set(BX - 0.6, 0.85, -5.3); qs.add(PAPER2);
const BOY2 = person(BOY, BX + 0.5, -4.4, -1.9);
const tFail = tag('主人公は、高校受験に失敗した少年', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tFail);
const tShut = tag('学校にも行かず、家にこもっている', { size: 44, w: 900, bg: '#8a5ad0', sx: 2.0 }); qs.add(tShut);

// ---------- 3段目. 山にかこまれた静かな町（x=110）。夏の空、低い家並み、田んぼ道 → 4人がそれぞれ別の方向へ歩いていく ----------
const CX = 110;
{ const fl = box(30, 0.04, 22, mat('#6a8a4a')); fl.position.set(CX, 0.02, -8); qs.add(fl); const rd = box(30, 0.05, 1.6, mat('#9a9080')); rd.position.set(CX, 0.04, -3); qs.add(rd);
  const rd2 = box(1.4, 0.05, 14, mat('#9a9080')); rd2.position.set(CX, 0.045, -9); qs.add(rd2);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(60, 50), new THREE.MeshBasicMaterial({ color: '#8ac0e8', fog: false })); sky.position.set(CX, 18, -60); qs.add(sky);
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(2 + R() * 1.5, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); c.scale.y = 0.5; c.position.set(CX - 20 + i * 13, 20 + R() * 4, -58); qs.add(c); } }
for (let i = 0; i < 9; i++) mountain(CX - 34 + i * 8.5, -38 - (i % 2) * 6, 7 + R() * 3, 9 + R() * 6, ['#3a6a4a', '#466e50', '#335e44'][i % 3]);
house(CX - 6, -8, '#d8ccb4', 0.2); house(CX - 3, -13, '#c8b8a0', -0.1); house(CX + 4.5, -9, '#e0d4bc', -0.3); house(CX + 7.5, -14, '#ccc0a8', 0.1);
tree(CX - 9, -5, 1.2); tree(CX + 9, -5.5, 1.3); tree(CX + 2.2, -16, 1.1);
const POLE3 = new THREE.Group(); { const p = box(0.12, 5, 0.12, mat('#7a7068')); p.position.y = 2.5; POLE3.add(p); const a = box(1.2, 0.08, 0.08, mat('#7a7068')); a.position.y = 4.6; POLE3.add(a); } POLE3.position.set(CX - 2.2, 0, -2.0); qs.add(POLE3);
const WALK3 = OLD.map((o, i) => person(o, CX + [-0.6, 0.6, -0.2, 0.3][i], -3 - [0, 0.3, -0.2, 0.2][i], 0));
const DIR3 = [[-1, 0.1], [1, 0.05], [0, -1], [0.3, 1]];
const tTown = tag('山にかこまれた、静かな町', { size: 50, w: 800, bg: '#14161c', sx: 1.85 }); qs.add(tTown);
const tApart = tag('昔の仲間は、みんなバラバラになった', { size: 44, w: 900, bg: '#8a5ad0', sx: 2.0 }); qs.add(tApart);

// ---------- 4段目. 夕方の町の通り（x=160）。少年のとなりを歩く女の子。すれちがう人は少年しか見ていない → 女の子が手を合わせてお願い ----------
const DX = 160;
{ const rd = box(16, 0.05, 4, mat('#8a8278')); rd.position.set(DX, 0.03, -3); qs.add(rd); const wall = box(16, 1.2, 0.3, mat('#b8b0a0')); wall.position.set(DX, 0.6, -5.4); qs.add(wall);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: '#f0a878', fog: false })); sky.position.set(DX, 14, -50); qs.add(sky); }
for (let i = 0; i < 5; i++) mountain(DX - 24 + i * 12, -40, 8, 12, '#4a6a5a');
house(DX - 5, -8.5, '#d0c4ac', 0); house(DX + 1, -9, '#c4b8a0', 0); house(DX + 6.5, -8.5, '#d8ccb4', 0);
const BOY4 = person(BOY, DX - 0.4, -2.6, Math.PI / 2);
const GIRL4 = person(GIRL, DX + 0.3, -2.4, Math.PI / 2);
const AUNT4 = person({ skin: '#f1c9a5', hair: '#5a4030', shirt: '#7a8a6a', pants: '#4a4a52', long: true, skirt: true }, DX + 5, -3.2, -Math.PI / 2);
const MAN4 = person({ skin: '#e0b08a', hair: '#2a2018', shirt: '#e8e4da', pants: '#3a3a44' }, DX + 6.2, -2.8, -Math.PI / 2);
const SPARK4 = []; for (let i = 0; i < 10; i++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.05), gl('#fff4b0')); qs.add(s); SPARK4.push(s); }
const tOnly = tag('その子の姿は、主人公にしか見えない', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tOnly);
const tWish = tag('お願いをかなえてほしい、と頼まれる', { size: 44, w: 900, bg: '#8a5ad0', sx: 2.0 }); qs.add(tWish);

// ---------- 5段目. 夜の居間のテレビ（x=210）。光る画面の前に、小さな山並みの模型と、11枚のフィルムのコマ ----------
const EX = 210;
{ const fl = box(8, 0.04, 7, mat('#3a3430')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(8, 3.6, 0.2, mat('#2e2a34')); wl.position.set(EX, 1.8, -5.2); qs.add(wl);
  const sofa = box(2.6, 0.5, 0.9, mat('#5a4a6a')); sofa.position.set(EX, 0.3, -0.4); qs.add(sofa); }
const TV5 = box(2.6, 1.5, 0.12, mat('#121214')); TV5.position.set(EX, 1.6, -4.9); qs.add(TV5);
const SCR5 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.32), new THREE.MeshBasicMaterial({ color: '#8a6ad0' })); SCR5.position.set(EX, 1.6, -4.83); qs.add(SCR5);
const STAND5 = box(2.2, 0.6, 0.5, mat('#4a3a2e')); STAND5.position.set(EX, 0.3, -4.8); qs.add(STAND5);
const L5 = new THREE.PointLight('#b89aff', 3, 8); L5.position.set(EX, 1.6, -3.8); qs.add(L5);
const FRAMES5 = []; for (let i = 0; i < 11; i++) { const g = new THREE.Group(); const f = box(0.26, 0.2, 0.02, mat('#1a1a20')); g.add(f); const p = box(0.2, 0.14, 0.022, gl(['#8ac0e8', '#6a8a4a', '#f0a878', '#e8e4da'][i % 4])); g.add(p);
  g.position.set(EX - 1.5 + i * 0.3, 2.75 + Math.sin(i * 0.8) * 0.05, -3.4); qs.add(g); FRAMES5.push(g); }
const MINI5 = new THREE.Group(); for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.55, 7), mat(['#3a6a4a', '#466e50'][i % 2])); m.position.set(-0.6 + i * 0.4, 0.27, -(i % 2) * 0.2); MINI5.add(m); }
MINI5.position.set(EX + 0.8, 0.62, -4.5); qs.add(MINI5);
const N11 = tag('11', { size: 96, w: 200, h: 160, bg: '#e6b450', color: '#14161c', sx: 0.6 }); qs.add(N11);
const t2011 = tag('2011年の、日本のアニメ・全11話', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2011);
const tPlace = tag('舞台のモデルは、埼玉の秩父', { size: 48, w: 820, bg: '#8a5ad0', sx: 1.85 }); qs.add(tPlace);

// ---------- 6段目. 夏の森の中の小さな小屋＝秘密基地（x=260）。前に並ぶ小学生の6人、ひとりだけ光ってうすれていく ----------
const FX = 260;
{ const fl = box(16, 0.04, 14, mat('#4a6a3a')); fl.position.set(FX, 0.02, -5); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: '#9ac8e8', fog: false })); sky.position.set(FX, 14, -50); qs.add(sky); }
for (let i = 0; i < 12; i++) tree(FX - 8 + (i % 6) * 3.2 + R(), -9 - Math.floor(i / 6) * 3 - R(), 1.3 + R() * 0.5);
tree(FX - 6, -3, 1.4); tree(FX + 6, -3.5, 1.5);
const HUT6 = new THREE.Group(); { const b = box(3.2, 2.0, 2.4, mat('#8a6a48')); b.position.y = 1.0; HUT6.add(b); for (let i = 0; i < 6; i++) { const pl = box(3.22, 0.04, 2.42, mat('#6a5038')); pl.position.y = 0.3 + i * 0.3; HUT6.add(pl); }
  const rf = box(3.8, 0.12, 3.0, mat('#5a6a7a')); rf.position.y = 2.1; rf.rotation.z = 0.12; HUT6.add(rf); const dr = box(0.9, 1.4, 0.05, mat('#4a3424')); dr.position.set(-0.6, 0.7, 1.22); HUT6.add(dr);
  const wn = box(0.7, 0.5, 0.05, gl('#ffe8a0')); wn.position.set(0.8, 1.3, 1.22); HUT6.add(wn); }
HUT6.position.set(FX, 0, -7); qs.add(HUT6);
const KIDS6 = KIDS.map((o, i) => person(o, FX - 2.0 + i * 0.8, -4.6 + (i % 2) * 0.3, 0));
const tGone = tag('その子は、子どものころに亡くなったはず', { size: 40, w: 960, bg: '#14161c', sx: 2.05 }); qs.add(tGone);
const tBase = tag('小学生のころ、秘密基地に集まった6人', { size: 42, w: 940, bg: '#e6b450', color: '#14161c', sx: 2.05 }); qs.add(tBase);

// ---------- shots ----------
const ALL = [tRoom, tFriend, tFail, tShut, tTown, tApart, tOnly, tWish, t2011, tPlace, tGone, tBase, Q1, N11];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotRoom(t, quiz = 0) { // 1段目 0〜9：夏の日、ひきこもりの少年の部屋に。子どものころの幼なじみが、ふいに現れる（0秒目がサムネ）
  base(); S.aim(AX, -3); lift(0); S.hemi.intensity = 0.7; S.key.intensity = 0.4; S.darken(0.3, '#10141c');
  SCR1.material.color.setHSL(0.6, 0.6, 0.45 + Math.sin(t * 5) * 0.08); TVL1.intensity = 2 + Math.sin(t * 5) * 0.4;
  const app = quiz || t > 4.6; const k = quiz ? 1 : ease(clamp((t - 4.6) / 1.4));
  GIRL1.visible = app; glowOn(GIRL1, k);
  GIRL1.userData.arms[1].rotation.x = app ? -2.4 + Math.sin(t * 4) * 0.3 : 0;
  BOY1.rotation.y = app ? lerp(Math.PI, Math.PI + 2.0, ease(clamp((t - 5.8) / 0.6))) : Math.PI; BOY1.userData.arms.forEach(a => a.rotation.x = app && t > 5.8 ? -0.3 : -1.0);
  Q1.position.set(AX + 0.5, 2.0, -1.7); Q1.userData.pop(0);
  const u = ease(t / 9);
  if (!app) look(AX + lerp(1.0, 0.8, u), lerp(1.8, 1.7, u), lerp(-0.6, -1.2, u), AX - 0.4, 0.9, -5.4, 60);
  else { const v = quiz ? 1 : ease(clamp((t - 4.6) / 4.4)); look(AX + lerp(-3.0, -3.2, v), lerp(1.6, 1.5, v), lerp(-3.4, -3.7, v), AX + 0.4, 0.95, -2.4, 64); }
  pin(tRoom, 1.05); pin(tFriend, 1.05);
  if (!quiz) { tRoom.userData.pop((t - 1.6) / 0.35); if (t > 5.2) tRoom.visible = false; tFriend.userData.pop((t - 5.5) / 0.35); }
  return qs;
}
function shotFail(t) { // 2段目 9〜17：主人公は、高校受験に失敗した少年。学校にも行かず、家にこもっている
  base(); S.aim(BX, -3); lift(0); S.hemi.intensity = 0.6; S.key.intensity = 0.35; S.darken(0.45, '#0a0c12');
  BOY2.userData.head.rotation.x = 0.4; BOY2.position.y = Math.sin(t * 1.2) * 0.01;
  const sh = t > 4.3;
  const u = ease(t / 8);
  if (!sh) look(BX + lerp(0.3, 0.2, u), lerp(2.1, 2.0, u), lerp(-0.8, -1.4, u), BX - 0.2, 0.95, -5.0, 60);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(-1.2, -1.4, v), lerp(1.7, 1.7, v), lerp(0.6, 0.0, v), BX - 1.2, 1.3, -5.2, 60); }
  pin(tFail, 1.05); pin(tShut, 1.05);
  tFail.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tFail.visible = false; tShut.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTown(t) { // 3段目 17〜25：山にかこまれた、静かな町。昔の仲間は、みんなバラバラになった
  base(); S.aim(CX, -6); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 0.9;
  const sp = t > 4.3; const k = sp ? (t - 4.3) : 0;
  WALK3.forEach((p, i) => { const [dx, dz] = DIR3[i]; p.visible = sp; p.position.set(CX + [-0.6, 0.6, -0.2, 0.3][i] + dx * k * 0.9, 0, -3 - [0, 0.3, -0.2, 0.2][i] + dz * k * 0.9); p.rotation.y = Math.atan2(dx, dz); poseWalk(p, t * 5 + i, 0.6); });
  const u = ease(t / 8);
  if (!sp) look(CX + lerp(-6, -3, u), lerp(5.0, 4.6, u), lerp(10, 8, u), CX, 3.0, -24, 58);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(0.4, 0.2, v), lerp(4.6, 5.4, v), lerp(5.6, 6.2, v), CX, 0.6, -3, 58); }
  pin(tTown, 1.05); pin(tApart, 1.05);
  tTown.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tTown.visible = false; tApart.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotOnly(t) { // 4段目 25〜33：その子の姿は、主人公にしか見えない。お願いをかなえてほしい、と頼まれる
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.6; S.darken(0.15, '#4a2a20');
  const wi = t > 4.3;
  glowOn(GIRL4, 0.85 + Math.sin(t * 3) * 0.1);
  if (!wi) { const k = t * 0.45; BOY4.position.x = DX - 0.4 + k; GIRL4.position.x = DX + 0.3 + k; poseWalk(BOY4, t * 4, 0.5); poseWalk(GIRL4, t * 4 + 1, 0.5);
    AUNT4.position.x = DX + 5 - t * 0.7; MAN4.position.x = DX + 6.2 - t * 0.7; poseWalk(AUNT4, t * 4, 0.5); poseWalk(MAN4, t * 4 + 2, 0.5); AUNT4.userData.head.rotation.y = -0.4; MAN4.userData.head.rotation.y = -0.3; }
  else { BOY4.position.x = DX + 1.4; GIRL4.position.x = DX + 2.2; BOY4.rotation.y = Math.PI / 2; GIRL4.rotation.y = -Math.PI / 2; poseWalk(BOY4, 0, 0); poseWalk(GIRL4, 0, 0);
    GIRL4.userData.arms.forEach((a, i) => { a.rotation.x = -1.3; a.rotation.z = (i ? 1 : -1) * 0.5; }); GIRL4.position.y = Math.abs(Math.sin(t * 3)) * 0.06;
    AUNT4.position.x = DX - 3; MAN4.position.x = DX - 4.2; }
  SPARK4.forEach((s, i) => { s.visible = true; const a = t * 1.2 + i * 0.63; s.position.set(GIRL4.position.x + Math.cos(a) * 0.5, 0.5 + ((t * 0.4 + i * 0.13) % 1) * 1.2, -2.4 + Math.sin(a) * 0.5); });
  const u = ease(t / 8);
  if (!wi) look(DX + 1.6 + u * 1.2, 1.6, 2.6, DX + 1.4 + u * 1.4, 1.0, -2.8, 60);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(DX + lerp(3.6, 3.4, v), lerp(1.5, 1.5, v), lerp(0.4, 0.0, v), DX + 2.0, 1.0, -2.4, 58); }
  pin(tOnly, 1.05); pin(tWish, 1.05);
  tOnly.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tOnly.visible = false; tWish.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2011年の、日本のアニメ・全11話。舞台のモデルは、埼玉の秩父
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.4; S.key.intensity = 0.25; S.darken(0.8, '#020204');
  SCR5.material.color.setHSL(0.72, 0.45, 0.5 + Math.sin(t * 3.1) * 0.08); L5.intensity = 3 + Math.sin(t * 3.1) * 0.6;
  FRAMES5.forEach((f, i) => { f.visible = t <= 4.3; f.scale.setScalar(ease(clamp((t - 0.6 - i * 0.12) / 0.25))); f.rotation.y = Math.sin(t * 2 + i) * 0.2; });
  N11.position.set(EX, 2.25, -3.4); N11.userData.pop((t - 2.2) / 0.3); if (t > 4.3) N11.visible = false;
  MINI5.visible = t > 4.3; MINI5.scale.setScalar(ease(clamp((t - 4.4) / 0.4)) * 1.6); MINI5.position.set(EX, 1.75, -3.6); MINI5.rotation.y = t * 0.3;
  const u = ease(t / 9);
  look(EX + lerp(-0.3, 0.3, u), lerp(1.9, 1.9, u), lerp(1.8, 0.8, u), EX, 2.0, -4.8, 62);
  pin(t2011, 1.05); pin(tPlace, 1.05);
  t2011.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2011.visible = false; tPlace.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotBase(t) { // 6段目 42〜49（決め手）：その子は、子どものころに亡くなったはず。小学生のころ、秘密基地に集まった6人
  base(); S.aim(FX, -6); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.8;
  const one = t < 3.6;
  KIDS6.forEach((p, i) => { p.visible = !one || i === 1; p.userData.arms.forEach(a => a.rotation.x = !one ? -2.6 + Math.sin(t * 5 + i) * 0.3 : 0); p.position.y = !one ? Math.abs(Math.sin(t * 5 + i)) * 0.05 : 0; });
  glowOn(KIDS6[1], one ? 0.9 - ease(clamp(t / 3.4)) * 0.45 : 0.9);
  const u = ease(t / 7);
  if (one) look(FX + lerp(-1.0, -1.0, u), lerp(1.0, 0.9, u), lerp(-1.2, -2.2, u), FX - 1.2, 0.6, -4.4, 56);
  else { const v = ease(clamp((t - 3.6) / 3.4)); look(FX + lerp(0.0, 0.0, v), lerp(2.0, 1.8, v), lerp(2.6, 1.4, v), FX, 1.1, -6, 58); }
  pin(tGone, 1.05); pin(tBase, 1.05);
  if (one) tGone.userData.pop((t - 0.3) / 0.35); else tBase.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この作品、わかった？（夏の部屋に戻る）
  shotRoom(6.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotRoom(t, 0) },
  { a: 9, b: 17, f: shotFail },
  { a: 17, b: 25, f: shotTown },
  { a: 25, b: 33, f: shotOnly },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotBase },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, '夏の日、ひきこもりの<br>少年の部屋に。'],
  [5.6, 9.0, '子どものころの幼なじみが、<br>ふいに現れる。'],
  [9.2, 13.2, '主人公は、<br>高校受験に失敗した少年。'],
  [13.2, 17.0, '学校にも行かず、<br>家にこもっている。'],
  [17.2, 21.0, '山にかこまれた、<br>静かな町。'],
  [21.0, 25.0, '昔の仲間は、みんな<br>バラバラになった。'],
  [25.2, 29.0, 'その子の姿は、<br>主人公にしか見えない。'],
  [29.0, 33.0, 'お願いをかなえてほしい、<br>と頼まれる。'],
  [33.2, 37.4, '2011年の、日本のアニメ。<br>全11話。'],
  [37.4, 41.8, '舞台のモデルは、<br>埼玉の秩父。'],
  [42.2, 45.4, 'その子は、子どものころに<br>亡くなったはず。'],
  [45.4, 49.0, '小学生のころ、秘密基地に<br>集まった6人。'],
  [49.2, 52.0, 'この作品、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、あの日見た花の<br>名前を僕達はまだ知らない。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q172', v2: true, answer: 'あの日見た花の名前を僕達はまだ知らない。',
    title: 'この作品のタイトルは？',
    titleHtml: 'この作品の<br>タイトルは？',
    mood: 'emotional', seed: 17210,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 0.8, 5.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.8, 'bubble'], [5.6, 'bubble'], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'bubble'], [25.0, 'whoosh'], [29.2, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'あの日見た花の名前を僕達はまだ知らない': 'あのひみたはなのなまえを、ぼくたちはまだしらない', '夏の日': 'なつのひ', '少年': 'しょうねん', '部屋': 'へや', '子ども': 'こども', '幼なじみ': 'おさななじみ', '現れる': 'あらわれる', '主人公': 'しゅじんこう', '高校受験': 'こうこうじゅけん', '失敗': 'しっぱい', '学校': 'がっこう', '行かず': 'いかず', '家に': 'いえに', '山に': 'やまに', '静かな町': 'しずかなまち', '昔の仲間': 'むかしのなかま', '姿': 'すがた', '見えない': 'みえない', '頼まれる': 'たのまれる', '2011年': 'にせんじゅういちねん', '日本': 'にほん', '全11話': 'ぜんじゅういちわ', '舞台': 'ぶたい', '埼玉': 'さいたま', '秩父': 'ちちぶ', '亡くなった': 'なくなった', '小学生': 'しょうがくせい', '秘密基地': 'ひみつきち', '集まった': 'あつまった', '6人': 'ろくにん', '作品': 'さくひん', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この作品のタイトル、わかる？\n夏の日、ひきこもりの少年の部屋に、子どものころの幼なじみがふいに現れる。主人公は、高校受験に失敗した少年。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'U-NEXT', 'Hulu', 'アニメ好き', '日本のアニメ'],
  },
});
applyQuizCards({ answer: 'あの日見た花の名前を<br>僕達はまだ知らない。', info: 'U-NEXT・Hulu｜日本のアニメ・全11話', answerSize: 84 });
