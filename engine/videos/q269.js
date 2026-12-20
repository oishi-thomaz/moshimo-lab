import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #269 ナイブズ・アウト／名探偵と刃の館の秘密（映画・アメリカ・2019年／日本公開2020年1月31日・130分。Netflix・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/naibuzuauto-ming-tan-zhen-toren-noguan-nomi-mi（定額：Netflix・Hulu ほか）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/81437/vod（Netflix・U-NEXT・Hulu 見放題）で2026/12/20確認。
//   Filmarks 3.8・レビュー106,391件 filmarks.com/movies/81437）
// 確かめた事実（2026/12/20）：
//   ・Filmarks の作品ページのあらすじ：NYの豪邸で世界的ミステリー作家の85歳の誕生日パーティーが開かれた翌朝、彼が遺体で発見される。
//     名探偵ブノワ・ブランは、匿名の人物からこの事件の調査依頼を受けることになる。パーティーに参加していた資産家の家族や看護師、家政婦ら
//     屋敷にいた全員が第一容疑者。調査が進むうちに名探偵が家族のもつれた謎を解き明かし、事件の真相に迫っていく
//     （上映日 2020年01月31日・アメリカ・130分・クライム・監督 脚本 ライアン・ジョンソン）
//   ・ja.wikipedia.org ナイブズ・アウト/名探偵と刃の館の秘密：アメリカでは2019年11月27日、日本では2020年1月31日公開・130分・監督 ライアン・ジョンソン。
//     ミステリー作家の85歳の誕生日パーティーの翌朝、遺体で見つかる。匿名の依頼人が私立探偵を雇う。家族にはそれぞれ彼との間に緊張関係があった
// 構成（ヒント6段）：1 誕生日パーティーの、次の朝・屋敷の主が、遺体で見つかる → 2 呼ばれたのは、名探偵・依頼したのが誰かは、わからない
//   → 3 森の中の、大きな古いお屋敷・集まっていたのは、お金持ちの一族 → 4 家族も、看護師も、家政婦も・屋敷にいた全員が、容疑者
//   → 5 2019年の、アメリカ映画・亡くなったのは、85歳のミステリー作家 → 6 決め手：探偵が、家族のもつれた謎をほどいていく・タイトルは「ナイフ」の英語で始まる
// 犯人・真相・結末は言わない（特定の人物を怪しく見せる演出もしない）。人物の名前は出さない。遺体は見せない（白い布と警察の明かりだけ）。
//   俳優の顔・ポスター・ロゴ・有名な場面の構図（刃物を円く並べた飾りなど）は使わない。人と屋敷は汎用の3D
const S = quizStage({ bg: '#1e2228', floor: '#3a3a34', fogNear: 30, fogFar: 160 });
const qs = S.scene;
const R = rng(26910);

const DET = { skin: '#f0c8a8', hair: '#6a5a4a', shirt: '#8a7a5a', pants: '#5a4a3a', tie: true };
const FAM = (i) => ({ skin: ['#f0c8a8', '#e8c0a0', '#f4d0b8', '#f0c8a8', '#e8c0a0'][i], hair: ['#c8c8c8', '#6a4a2a', '#d8b860', '#1a1410', '#3a2a1a'][i], shirt: ['#2a2a34', '#e8e4f0', '#8a2a3a', '#2a4a6a', '#e8c04a'][i], pants: ['#2a2a34', '#3a3a44', '#3a2a2a', '#2a2a30', '#5a4a3a'][i], long: i === 1 || i === 2, skirt: i === 1, tie: i === 0 || i === 3 });
const NURSE = { skin: '#d8a888', hair: '#2a1a10', shirt: '#7ac0c8', pants: '#7ac0c8', long: true };
const MAID = { skin: '#e8c0a0', hair: '#6a6a6a', shirt: '#2a2a30', pants: '#2a2a30', skirt: true, long: true };
const COP = { skin: '#e8c0a0', hair: '#2a2018', shirt: '#2a3a5a', pants: '#2a3a5a' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function balloon(c) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), mat(c)); b.scale.y = 1.2; g.add(b); const s = box(0.01, 0.8, 0.01, mat('#f4f4f4')); s.position.y = -0.65; g.add(s); qs.add(g); return g; }
function mansion(x, z) { const g = new THREE.Group(); const b = box(12, 6, 5, mat('#8a6a5a')); b.position.y = 3; g.add(b);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.5, 3, 4), mat('#3a3a40')); roof.position.y = 7.4; roof.rotation.y = Math.PI / 4; roof.scale.x = 1.8; g.add(roof);
  for (const s of [-1, 1]) { const tw = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 8, 12), mat('#7a5a4a')); tw.position.set(s * 6, 4, 0.5); g.add(tw); const tr = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2, 12), mat('#3a3a40')); tr.position.set(s * 6, 9, 0.5); g.add(tr); }
  const wins = []; for (let i = 0; i < 8; i++) { const w = box(0.8, 1.1, 0.05, gl('#ffd890')); w.position.set(-4.2 + i * 1.2, 2 + (i % 2) * 2.4, 2.53); g.add(w); wins.push(w); }
  const door = box(1.4, 2.2, 0.06, mat('#3a2418')); door.position.set(0, 1.1, 2.54); g.add(door);
  g.position.set(x, 0, z); qs.add(g); return g; }

// ---------- 1段目. 朝の大広間（x=20）。しぼみかけた風船とケーキの残り → 屋敷の前に、パトカーの赤と青の光 ----------
const AX = 20;
room(AX, 10, 8, '#5a3a2a', '#6a4a30', -5);
{ const tb = box(3.6, 0.08, 1.4, mat('#e8e4dc')); tb.position.set(AX, 0.8, -2.6); qs.add(tb); for (const s of [-1, 1]) for (const z of [-1, 1]) { const l = box(0.08, 0.76, 0.08, mat('#3a2418')); l.position.set(AX + s * 1.6, 0.4, -2.6 + z * 0.6); qs.add(l); }
  const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 20, 1, false, 0, Math.PI * 1.5), mat('#f4ecd8')); cake.position.set(AX - 0.4, 1.0, -2.6); qs.add(cake);
  const icing = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.06, 20, 1, false, 0, Math.PI * 1.5), mat('#c83a4a')); icing.position.set(AX - 0.4, 1.17, -2.6); qs.add(icing);
  for (let i = 0; i < 5; i++) { const g = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.18, 10), gl('#d8e8f0', 0.7)); g.position.set(AX + 0.4 + i * 0.25, 0.93, -2.4 - (i % 2) * 0.3); if (i === 3) { g.rotation.z = Math.PI / 2; g.position.y = 0.87; } qs.add(g); }
  for (let i = 0; i < 3; i++) { const w = box(1.2, 2.4, 0.05, gl('#c8d8e8')); w.position.set(AX - 3 + i * 3, 2.4, -4.88); qs.add(w); } }
const BALL1 = ['#e24050', '#e8c04a', '#4a7ac8', '#f4f4f4'].map((c, i) => { const b = balloon(c); b.position.set(AX - 1.6 + i * 1.1, 1.6 - (i % 2) * 0.5, -3.6); b.rotation.z = (i - 1.5) * 0.3; return b; });
const MX1 = AX + 30;
{ const g = box(30, 0.04, 20, mat('#5a6a4a')); g.position.set(MX1, 0.02, -6); qs.add(g); }
mansion(MX1, -12);
const POL1 = new THREE.Group(); { const b = box(3.4, 0.7, 1.6, mat('#f4f4f4')); b.position.y = 0.6; POL1.add(b); const tp = box(1.8, 0.5, 1.4, mat('#2a2a30')); tp.position.set(-0.2, 1.2, 0); POL1.add(tp);
  const r = box(0.3, 0.14, 0.3, gl('#ff2a2a')); r.position.set(-0.45, 1.52, 0); POL1.add(r); const bl = box(0.3, 0.14, 0.3, gl('#3060ff')); bl.position.set(0.05, 1.52, 0); POL1.add(bl); POL1.userData.r = r; POL1.userData.b = bl; }
POL1.position.set(MX1 + 3.6, 0, -8.2); POL1.rotation.y = 0.5; qs.add(POL1);
const PL1 = new THREE.PointLight('#ff2a2a', 0, 10); PL1.position.set(MX1 + 3.0, 2.2, -7.0); qs.add(PL1);
const COPS1 = [0, 1].map(i => person(COP, MX1 - 0.8 + i * 1.2, -8.6, Math.PI));
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tParty = tag('誕生日パーティーの、次の朝', { size: 44, w: 920, bg: '#14161c', sx: 1.95 }); qs.add(tParty);
const tFound = tag('屋敷の主が、遺体で見つかる', { size: 42, w: 960, bg: '#e24050', sx: 2.05 }); qs.add(tFound);

// ---------- 2段目. 屋敷の玄関（x=100）、帽子の男が車から降りる → 机の上に、差出人のない封筒と札束 ----------
const BX = 100;
{ const g = box(24, 0.04, 16, mat('#5a6a4a')); g.position.set(BX, 0.02, -5); qs.add(g); const path = box(2.4, 0.03, 12, mat('#a8a090')); path.position.set(BX, 0.04, -4); qs.add(path); }
mansion(BX, -13);
const CAR2 = new THREE.Group(); { const b = box(3.6, 0.7, 1.7, mat('#2a2a2e')); b.position.y = 0.6; CAR2.add(b); const tp = box(1.9, 0.55, 1.5, mat('#2a2a2e')); tp.position.set(-0.2, 1.22, 0); CAR2.add(tp); }
CAR2.position.set(BX - 2.6, 0, -4); CAR2.rotation.y = Math.PI / 2; qs.add(CAR2);
const DET2 = person(DET, BX - 1.4, -3.6, 0);
const HAT2 = new THREE.Group(); { const br = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 20), mat('#4a3a2a')); HAT2.add(br); const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.2, 20), mat('#4a3a2a')); cr.position.y = 0.11; HAT2.add(cr); } HAT2.position.y = 0.56; DET2.userData.head.add(HAT2);
const DKX = BX + 30;
room(DKX, 8, 6, '#3a2a24', '#4a3424', -4);
{ const tb = box(2.4, 0.08, 1.2, mat('#6a4a2a')); tb.position.set(DKX, 0.8, -2.2); qs.add(tb); }
const ENV2 = box(0.9, 0.02, 0.6, mat('#e8dcc0')); ENV2.position.set(DKX - 0.3, 0.85, -2.2); ENV2.rotation.y = 0.2; qs.add(ENV2);
const CASH2 = []; for (let i = 0; i < 3; i++) { const c = box(0.5, 0.1, 0.24, mat('#8ab07a')); c.position.set(DKX + 0.6, 0.89 + i * 0.1, -2.2); qs.add(c); CASH2.push(c); }
const WHO2 = tag('？', { size: 100, w: 140, h: 140, bg: '#14161c', sx: 0.3 }); qs.add(WHO2);
const tDet = tag('呼ばれたのは、名探偵', { size: 48, w: 860, bg: '#14161c', sx: 1.85 }); qs.add(tDet);
const tWho = tag('依頼したのが誰かは、わからない', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tWho);

// ---------- 3段目. 森の中の古い屋敷（x=180）、霧の朝 → 書斎（x=210）、ソファに並ぶ黒い服の一族 ----------
const CX = 180;
{ const g = box(40, 0.04, 30, mat('#4a5a3a')); g.position.set(CX, 0.02, -8); qs.add(g);
  for (let i = 0; i < 18; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(1.3 + R() * 0.6, 5 + R() * 3, 8), mat(['#2a3a24', '#34422a'][i % 2])); tr.position.set(CX - 16 + i * 1.9 + R(), 3, -20 - R() * 4); qs.add(tr); }
  for (let i = 0; i < 6; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(1.1, 4.4, 8), mat('#2a3a24')); tr.position.set(CX + (i < 3 ? -12 + i * 1.6 : 8 + (i - 3) * 1.6), 2.2, -9 - R() * 3); qs.add(tr); } }
const MAN3 = mansion(CX, -14);
const SX = CX + 30;
room(SX, 10, 7, '#4a2e24', '#5a3a24', -5);
{ for (let i = 0; i < 2; i++) { const sh = box(3.2, 4, 0.5, mat('#3a2418')); sh.position.set(SX - 3 + i * 6, 2, -4.6); qs.add(sh); for (let r = 0; r < 4; r++) for (let k = 0; k < 10; k++) { const b = box(0.24, 0.6, 0.3, mat(['#8a2a2a', '#2a4a6a', '#6a5a2a', '#3a5a3a'][(k + r) % 4])); b.position.set(SX - 4.2 + i * 6 + k * 0.27, 0.6 + r * 0.95, -4.4); qs.add(b); } }
  const sofa = box(4.4, 0.5, 1.0, mat('#6a2a2a')); sofa.position.set(SX, 0.25, -2.8); qs.add(sofa); const back = box(4.4, 0.9, 0.3, mat('#6a2a2a')); back.position.set(SX, 0.8, -3.3); qs.add(back);
  const fire = box(1.6, 1.2, 0.3, mat('#2a1a14')); fire.position.set(SX, 0.6, -4.7); qs.add(fire); }
const FIRE3 = new THREE.PointLight('#ff9040', 2.0, 8); FIRE3.position.set(SX, 1.0, -4.2); qs.add(FIRE3);
const FAM3 = [0, 1, 2, 3, 4].map(i => { const p = person(FAM(i), SX - 1.8 + i * 0.9, -2.7, 0); sit(p, -0.18); return p; });
const GOLD3 = []; for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 16), mat('#e8c040')); c.rotation.x = Math.PI / 2; qs.add(c); GOLD3.push(c); }
const tWood = tag('森の中の、大きな古いお屋敷', { size: 42, w: 960, bg: '#14161c', sx: 2.05 }); qs.add(tWood);
const tRich = tag('集まっていたのは、お金持ちの一族', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tRich);

// ---------- 4段目. 大広間（x=260）、ひとりずつスポットが当たる：家族・看護師・家政婦 → 全員の頭の上に「？」 ----------
const DX = 260;
room(DX, 14, 7, '#3a2a24', '#4a3424', -5);
const ALL4 = [FAM(0), FAM(1), FAM(2), NURSE, MAID, FAM(3), FAM(4)].map((o, i) => person(o, DX - 4.2 + i * 1.4, -2.8, 0));
const SPOT4 = new THREE.PointLight('#fff0d0', 0, 4); qs.add(SPOT4);
const LBL4 = ['家族', '看護師', '家政婦'].map((s, i) => { const t = tag(s, { size: 50, w: 260, h: 110, bg: ['#2e6ab0', '#2e9a8a', '#6a4a8a'][i], sx: 0.75 }); qs.add(t); return t; });
const QS4 = ALL4.map(() => { const t = tag('？', { size: 80, w: 110, h: 110, bg: '#e24050', sx: 0.32 }); qs.add(t); return t; });
const tAll = tag('家族も、看護師も、家政婦も', { size: 42, w: 960, bg: '#14161c', sx: 2.05 }); qs.add(tAll);
const tSus = tag('屋敷にいた全員が、容疑者', { size: 44, w: 920, bg: '#e24050', sx: 1.95 }); qs.add(tSus);

// ---------- 5段目. 夜の部屋（x=340）テレビ 2019 → 書斎の机（x=370）、積み上がった推理小説（表紙は無地）と 85 の札 ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a7a9a', pants: '#5a5a6a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N19 = tag('2019', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N19);
const WX = EX + 30;
room(WX, 8, 6, '#3a2a24', '#4a3424', -4);
{ const tb = box(2.8, 0.08, 1.3, mat('#5a3a20')); tb.position.set(WX, 0.8, -2.2); qs.add(tb);
  for (let st = 0; st < 3; st++) for (let i = 0; i < 6 - st; i++) { const b = box(0.5, 0.1, 0.7, mat(['#8a2a2a', '#2a2a2a', '#2a4a6a', '#6a2a5a'][(i + st) % 4])); b.position.set(WX - 1.0 + st * 0.7, 0.89 + i * 0.1, -2.3); b.rotation.y = (R() - 0.5) * 0.2; qs.add(b); }
  const tw = box(0.5, 0.2, 0.4, mat('#3a3a3a')); tw.position.set(WX + 1.0, 0.94, -2.4); qs.add(tw); }
const N85 = tag('85', { size: 110, w: 260, h: 160, bg: '#c83a4a', sx: 0.75 }); qs.add(N85);
const tYear = tag('2019年の、アメリカ映画', { size: 46, w: 900, bg: '#e6b450', color: '#14161c', sx: 1.9 }); qs.add(tYear);
const tAuthor = tag('亡くなったのは、85歳のミステリー作家', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tAuthor);

// ---------- 6段目. 決め手（x=420）。もつれた赤い糸を、探偵の手がほどいていく → マス2つ（x=450）：ナイフ＋アウト？（英語の頭） ----------
const FX = 420;
{ const wall = box(12, 8, 0.2, mat('#1e1418')); wall.position.set(FX, 4, -3.4); qs.add(wall); const tb = box(3, 0.9, 1.4, mat('#4a3a2a')); tb.position.set(FX, 0.45, -2.4); qs.add(tb); }
const KNOT6 = new THREE.Mesh(new THREE.TorusKnotGeometry(0.4, 0.04, 120, 8, 3, 5), mat('#c8303a')); KNOT6.position.set(FX, 1.6, -2.4); qs.add(KNOT6);
const LINE6 = box(2.6, 0.04, 0.04, mat('#c8303a')); LINE6.position.set(FX, 1.6, -2.4); qs.add(LINE6);
const DET6 = person(DET, FX + 1.3, -2.9, -0.5);
const TX = FX + 30;
{ const wall = box(12, 8, 0.2, mat('#4a4a54')); wall.position.set(TX, 4, -3.2); qs.add(wall); }
const KNIFE6 = new THREE.Group(); { const bl = box(1.0, 0.18, 0.03, new THREE.MeshStandardMaterial({ color: '#d8dce4', metalness: 0.8, roughness: 0.25 })); bl.position.x = 0.3; KNIFE6.add(bl); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 3), new THREE.MeshStandardMaterial({ color: '#d8dce4', metalness: 0.8, roughness: 0.25 })); tip.rotation.z = -Math.PI / 2; tip.position.x = 0.95; tip.scale.z = 0.3; KNIFE6.add(tip); const hd = box(0.5, 0.16, 0.08, mat('#3a2418')); hd.position.x = -0.45; KNIFE6.add(hd); }
KNIFE6.position.set(TX, 2.5, -2.9); qs.add(KNIFE6);
const EN6 = tag('KNIFE = ナイフ', { size: 56, w: 560, h: 120, bg: '#f4f0e6', color: '#14161c', sx: 1.6 }); qs.add(EN6);
const tUnravel = tag('探偵が、家族のもつれた謎をほどいていく', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tUnravel);
const tTitle = tag('タイトルは「ナイフ」の英語で始まる', { size: 36, w: 1020, bg: '#e6b450', color: '#14161c', sx: 2.2 }); qs.add(tTitle);

// ---------- shots ----------
const ALL = [tParty, tFound, tDet, tWho, tWood, tRich, tAll, tSus, tYear, tAuthor, tUnravel, tTitle, Q1, WHO2, N19, N85, EN6, ...LBL4, ...QS4];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotMorning(t, quiz = 0) { // 1段目 0〜9（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  if (k < 4.4) { S.aim(AX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.7; S.darken(0.2, '#2a2a30');
    BALL1.forEach((b, i) => { b.position.y = 1.6 - (i % 2) * 0.5 + Math.sin(k * 1.2 + i) * 0.04; b.rotation.z = (i - 1.5) * 0.3 + Math.sin(k + i) * 0.05; });
    const u = ease(clamp(k / 4.4)); look(AX + lerp(2.6, 2.2, u), lerp(2.0, 1.9, u), lerp(1.0, 0.4, u), AX, 1.1, -2.8, 56); }
  else { const c = k - 4.4; S.aim(MX1, -10); S.hemi.intensity = 0.8; S.key.intensity = 0.6; qs.background.set('#8a98a8'); qs.fog.color.set('#8a98a8');
    const on = Math.sin(c * 12) > 0; POL1.userData.r.material.color.set(on ? '#ff2a2a' : '#401010'); POL1.userData.b.material.color.set(on ? '#101840' : '#3060ff'); PL1.intensity = 3; PL1.color.set(on ? '#ff2a2a' : '#3060ff');
    COPS1.forEach((p, i) => { poseWalk(p, c * 6 + i, c < 1.6 ? 1 : 0); p.position.z = -8.4 - Math.min(c, 1.6) * 0.5; });
    const v = ease(clamp(c / 4.6)); look(MX1 + lerp(1.2, 0.8, v), lerp(2.0, 2.2, v), lerp(0.6, -0.2, v), MX1 + 1.2, 1.8, -9, 60); }
  pin(Q1, 0.62, 3.4, 0.25); Q1.userData.pop(quiz ? 1 : (k > 2.4 && k < 4.4 ? (k - 2.4) / 0.3 : 0));
  pin(tParty, 1.05); pin(tFound, 1.05);
  if (!quiz) { tParty.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tParty.visible = false; tFound.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotDet(t) { // 2段目 9〜17
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -6); S.hemi.intensity = 1.0; S.key.intensity = 0.8; qs.background.set('#a0aab8'); qs.fog.color.set('#a0aab8');
    const u = clamp((t - 0.6) / 3); DET2.position.set(BX - 1.4 + u * 1.3, 0, -3.6 - u * 1.4); DET2.rotation.y = Math.PI * 0.85; poseWalk(DET2, t * 7, u > 0 && u < 1 ? 1 : 0);
    look(BX + lerp(1.6, 1.2, ease(t / 4.3)), 1.7, lerp(1.0, 0.4, ease(t / 4.3)), BX - 0.6, 1.5, -4.6, 56); }
  else { const c = t - 4.3; S.aim(DKX, -2); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.4, '#140a08');
    WHO2.position.set(DKX - 0.3, 1.25, -2.2); WHO2.userData.pop((c - 0.8) / 0.3);
    const v = ease(clamp(c / 3.7)); look(DKX + lerp(0.9, 0.6, v), lerp(2.3, 2.2, v), lerp(1.2, 0.8, v), DKX, 0.95, -2.2, 54); }
  pin(tDet, 1.05); pin(tWho, 1.05);
  tDet.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tDet.visible = false; tWho.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotEstate(t) { // 3段目 17〜25
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -12); S.hemi.intensity = 0.9; S.key.intensity = 0.7; qs.background.set('#9aa6a8'); qs.fog.color.set('#9aa6a8');
    const u = ease(t / 4.3); look(CX + lerp(-8, -4, u), lerp(3.0, 3.6, u), lerp(6, 3, u), CX, 4, -14, 60); }
  else { const c = t - 4.3; S.aim(SX, -3); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.4, '#140a08'); FIRE3.intensity = 2 + Math.sin(c * 9) * 0.3;
    FAM3.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(c * 0.8 + i) * 0.25; });
    GOLD3.forEach((g, i) => { g.position.set(SX - 1.4 + i * 0.95, 2.4 + ((c * 0.8 + i * 0.25) % 1) * -0.9, -2.4); g.rotation.y = c * 4 + i; });
    const v = ease(clamp(c / 3.7)); look(SX + lerp(0.6, 0.2, v), lerp(1.8, 1.7, v), lerp(2.0, 1.4, v), SX, 1.1, -2.8, 58); }
  pin(tWood, 1.05); pin(tRich, 1.05);
  tWood.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tWood.visible = false; tRich.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSuspects(t) { // 4段目 25〜33
  base(); lift(0); S.aim(DX, -3); S.hemi.intensity = 0.55; S.key.intensity = 0.35; S.darken(0.6, '#0a0606');
  if (t < 4.3) { const idx = Math.min(2, Math.floor(t / 1.35)); const groups = [[0, 1, 2], [3], [4]]; const g = groups[idx];
    const gx = g.reduce((a, i) => a + ALL4[i].position.x, 0) / g.length;
    SPOT4.intensity = 4; SPOT4.position.set(gx, 3.0, -1.8);
    LBL4.forEach((l, i) => { if (i <= idx) { const gg = groups[i]; const x = gg.reduce((a, j) => a + ALL4[j].position.x, 0) / gg.length; l.position.set(x, 2.6, -2.8); l.userData.pop(i === idx ? ((t - i * 1.35) / 0.3) : 1); } });
    look(lerp(DX - 1.8, DX + 0.2, ease(clamp(t / 4.3))), 1.8, 3.4, lerp(DX - 1.8, DX + 0.2, ease(clamp(t / 4.3))), 1.5, -2.8, 64); }
  else { const c = t - 4.3; SPOT4.intensity = 0; S.hemi.intensity = 0.8;
    QS4.forEach((q, i) => { q.position.set(ALL4[i].position.x, 2.35, -2.8); q.userData.pop((c - 0.3 - i * 0.15) / 0.25); });
    ALL4.forEach((p, i) => p.userData.head.rotation.y = Math.sin(c * 1.5 + i) * 0.3);
    const v = ease(clamp(c / 3.7)); look(DX, lerp(2.0, 1.9, v), lerp(5.6, 5.0, v), DX, 1.5, -2.8, 62); }
  pin(tAll, 1.05); pin(tSus, 1.05);
  tAll.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tAll.visible = false; tSus.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N19.position.set(EX, 1.3, -4.6); N19.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(WX, -2); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.35, '#140a08');
    N85.position.set(WX + 0.35, 1.45, -2.4); N85.userData.pop((c - 0.8) / 0.3);
    const v = ease(clamp(c / 4.7)); look(WX + lerp(0.5, 0.3, v), lerp(2.1, 2.0, v), lerp(1.4, 1.0, v), WX + 0.1, 1.15, -2.3, 56); }
  pin(tYear, 1.05); pin(tAuthor, 1.05);
  tYear.userData.pop((t - 0.4) / 0.35); if (t > 4.1) tYear.visible = false; tAuthor.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTitle(t) { // 6段目 42〜49（決め手）
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -3); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.5, '#0a0408');
    const u = clamp((t - 0.6) / 2.4); KNOT6.scale.setScalar(Math.max(0.01, 1 - u)); KNOT6.rotation.y = t; LINE6.scale.x = Math.max(0.01, u);
    DET6.userData.arms[1].rotation.x = -1.2 + Math.sin(t * 5) * 0.1;
    look(FX + 0.3, 1.8, lerp(2.6, 2.2, ease(t / 3.4)), FX + 0.3, 1.5, -2.5, 58); }
  else { const c = t - 3.4; S.aim(TX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.8; S.darken(0.5, '#08080a');
    KNIFE6.rotation.y = Math.sin(c * 1.5) * 0.25; KNIFE6.position.y = 2.75 + Math.sin(c * 2) * 0.04;
    EN6.position.set(TX, 2.2, -2.9); EN6.userData.pop((c - 0.4) / 0.3);
    look(TX, 2.3, lerp(1.6, 1.3, ease(clamp(c / 3.6))), TX, 2.3, -3, 58); }
  pin(tUnravel, 1.05); pin(tTitle, 1.05);
  if (!late) tUnravel.userData.pop((t - 0.3) / 0.35); else tTitle.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（パーティーの翌朝に戻る）
  shotMorning(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotMorning(t, 0) },
  { a: 9, b: 17, f: shotDet },
  { a: 17, b: 25, f: shotEstate },
  { a: 25, b: 33, f: shotSuspects },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotTitle },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '誕生日パーティーの、<br>次の朝。'],
  [4.6, 9.0, '屋敷の主が、<br>遺体で見つかる。'],
  [9.2, 13.2, '呼ばれたのは、<br>名探偵。'],
  [13.2, 17.0, '依頼したのが誰かは、<br>わからない。'],
  [17.2, 21.0, '森の中の、<br>大きな古いお屋敷。'],
  [21.0, 25.0, '集まっていたのは、<br>お金持ちの一族。'],
  [25.2, 29.0, '家族も、看護師も、<br>家政婦も。'],
  [29.0, 33.0, '屋敷にいた全員が、<br>容疑者。'],
  [33.2, 37.4, '2019年の、<br>アメリカ映画。'],
  [37.4, 41.8, '亡くなったのは、<br>85歳のミステリー作家。'],
  [42.2, 45.6, '探偵が、家族のもつれた謎を<br>ほどいていく。'],
  [45.6, 49.0, 'タイトルは、<br>「ナイフ」の英語で始まる。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ナイブズ・アウト。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q269', v2: true, answer: 'ナイブズ・アウト／名探偵と刃の館の秘密',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'mystery', seed: 26910,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.4, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [2.4, 'bubble'], [4.6, 'alarm', 0.4], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.4, 'bubble'], [17.0, 'whoosh'], [17.4, 'drone', 0.4], [21.4, 'whoosh'], [22.0, 'bubble'], [25.0, 'whoosh'], [25.6, 'poof'], [26.6, 'poof'], [28.0, 'poof'], [29.4, 'whoosh'], [29.8, 'bubble'], [33.0, 'whoosh'], [34.4, 'bubble'], [37.6, 'whoosh'], [38.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [46.2, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ナイブズ・アウト': 'ナイブズ・アウト', '誕生日パーティー': 'たんじょうびパーティー', '次の朝': 'つぎのあさ', '屋敷の主': 'やしきのあるじ', '遺体で見つかる': 'いたいでみつかる', '呼ばれた': 'よばれた', '名探偵': 'めいたんてい', '依頼した': 'いらいした', '誰か': 'だれか', '森の中': 'もりのなか', '大きな古いお屋敷': 'おおきなふるいおやしき', '集まっていた': 'あつまっていた', 'お金持ちの一族': 'おかねもちのいちぞく', '家族': 'かぞく', '看護師': 'かんごし', '家政婦': 'かせいふ', '屋敷にいた全員': 'やしきにいたぜんいん', '容疑者': 'ようぎしゃ', '2019年': 'にせんじゅうきゅうねん', 'アメリカ映画': 'アメリカえいが', '亡くなった': 'なくなった', '85歳': 'はちじゅうごさい', 'ミステリー作家': 'ミステリーさっか', '探偵': 'たんてい', 'もつれた謎': 'もつれたなぞ', 'ナイフ': 'ナイフ', '英語': 'えいご', '始まる': 'はじまる', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n誕生日パーティーの、次の朝。屋敷の主が、遺体で見つかる。呼ばれたのは、依頼主のわからない名探偵。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'Hulu', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'ナイブズ・アウト<span style="display:block;font-size:64px;margin-top:16px">名探偵と刃の館の秘密</span>', info: 'Netflix・Hulu｜映画・130分', answerSize: 112 });
