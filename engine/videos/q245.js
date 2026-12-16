import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #245 シャン・チー／テン・リングスの伝説（映画・アメリカ・2021年／日本公開2021年9月3日・132分。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/shang-chi-and-the-legend-of-the-ten-rings（定額：Disney Plus）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/85345（Disney+ 見放題）で2026/12/16確認。
//   Filmarks 3.9・レビュー76,562件 filmarks.com/movies/85345（上映日 2021年09月03日・132分））
// 確かめた事実（2026/12/16）：
//   ・ja.wikipedia.org シャン・チー/テン・リングスの伝説：2021年のアメリカ合衆国のスーパーヒーロー映画。マーベル・シネマティック・ユニバースの第25作目。
//     監督デスティン・ダニエル・クレットン、出演シム・リウ、オークワフィナ、トニー・レオンら。
//     組織のリーダー（主人公の父）は“テン・リングス”という腕輪でスーパー・パワーと永遠の命を得て、約1000年に渡り暗躍してきた。
//     母は息子に「腕輪の力に勝ったのは故郷の村を守護する龍の力だ」と語り聞かせ、ペンダントを託した。
//     現代、サンフランシスコのホテルで働く主人公は、通勤中のバス車内で、ペンダントを奪おうとする刺客たちに襲われる。
//     7歳の頃に母が亡くなってから父の意向で暗殺者として訓練された。妹の住むマカオへ。そこは闘技場を兼ねたナイトクラブ。
//     10年振りに父と再会。父は、妻の故郷ター・ロー（神秘の世界）へ向かおうとする
// 構成（ヒント6段）：1 通勤のバスで、いきなり襲われる青年・狙われたのは、首にかけたペンダント → 2 主人公は、ホテルで働くふつうの青年・でも子どものころ、父に暗殺者として鍛えられた
//   → 3 海をこえて、妹がいる街へ・ネオンの店の奥は、戦いのリング → 4 10年ぶりに会った父は、闇の組織のボス・父が向かうのは、母のふるさとの、幻の世界
//   → 5 2021年の、アメリカのヒーロー映画・人気ヒーローシリーズの、25作目 → 6 決め手：父の力の源は、10個の腕輪・母のふるさとを守るのは、大きな龍
// 結末・父と子の決着・最後の戦いの中身は言わない。人物・組織・街・村の名前は字幕・札・小物に出さない（看板・ネオンは文字なし）。
//   俳優の顔・ポスター・ロゴ・コスチュームのデザイン・有名な場面の構図（坂を走るバスの戦い・ビルの足場の戦い）は使わない。人と生き物は汎用の3D
const S = quizStage({ bg: '#141a26', floor: '#262a34', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(24510);

const SHAUN = { skin: '#f0caa6', hair: '#141210', shirt: '#2a3a5a', pants: '#2a2a30' };
const SHAUN_H = { skin: '#f0caa6', hair: '#141210', shirt: '#8a2a2a', pants: '#1a1a20', tie: true };
const KID = { skin: '#f0caa6', hair: '#141210', shirt: '#e8e0d0', pants: '#e8e0d0', scale: 0.6 };
const DAD = { skin: '#e8c4a0', hair: '#2a2420', shirt: '#1a1a1e', pants: '#1a1a1e' };
const THUG = { skin: '#d8b090', hair: '#1a1410', shirt: '#2a2a30', pants: '#2a2a30' };
const SIS = { skin: '#f0caa6', hair: '#141210', shirt: '#6a1a2a', pants: '#1a1a20', long: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
const JADE = new THREE.MeshStandardMaterial({ color: '#3ab87a', metalness: 0.2, roughness: 0.25, emissive: '#0a3a20' });
function pendant() { const g = new THREE.Group(); const s = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.03, 8, 16), JADE); g.add(s); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.3, 4), mat('#c8a050')); c.position.y = 0.16; g.add(c); return g; }

// ---------- 1段目. 走るバスの車内（x=20）。つり革の青年に、黒い服の男たちが手をのばす → 胸元の緑のペンダントに、黒い手袋の手がかかる ----------
const AX = 20;
const BUS = new THREE.Group(); qs.add(BUS); BUS.position.set(AX, 0, -3);
{ const fl = box(2.6, 0.1, 12, mat('#4a4a52')); fl.position.y = 0.05; BUS.add(fl); const rf = box(2.6, 0.1, 12, mat('#d8d4cc')); rf.position.y = 2.5; BUS.add(rf);
  for (const s of [-1, 1]) { const wl = box(0.1, 0.9, 12, mat('#c8402a')); wl.position.set(s * 1.3, 0.5, 0); BUS.add(wl);
    for (let i = 0; i < 6; i++) { const w = box(0.04, 1.0, 1.6, gl('#9ab8d8', 0.6)); w.position.set(s * 1.28, 1.5, -5 + i * 2); BUS.add(w); const st = box(0.8, 0.5, 0.6, mat('#3a5a8a')); st.position.set(s * 0.8, 0.35, -5 + i * 2); BUS.add(st); const sb = box(0.8, 0.6, 0.12, mat('#3a5a8a')); sb.position.set(s * 0.8, 0.85, -5.25 + i * 2); BUS.add(sb); }
    const bar = box(0.04, 0.04, 12, mat('#c8c8c8')); bar.position.set(s * 0.45, 2.2, 0); BUS.add(bar); }
  for (let i = 0; i < 8; i++) { const st = box(0.04, 0.3, 0.04, mat('#c8c8c8')); st.position.set(0.45, 2.05, -5 + i * 1.4); BUS.add(st); const rg = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 6, 12), mat('#f0f0f0')); rg.position.set(0.45, 1.85, -5 + i * 1.4); BUS.add(rg); } }
const OUT1 = []; for (let i = 0; i < 10; i++) { const b = box(3, 4 + R() * 6, 3, mat(['#c8b8a0', '#a8b8c8', '#d8c8b8'][i % 3])); b.position.set(AX + (i % 2 ? 5 : -5), 3, -14 + i * 3); qs.add(b); OUT1.push(b); }
const SHAUN1 = person(SHAUN, AX + 0.05, -2.8, 0);
const PEND1 = pendant(); qs.add(PEND1);
const THUGS1 = [person(THUG, AX + 0.75, -1.6, Math.PI + 0.5), person(THUG, AX - 0.3, -4.3, 0)];
const PASS1 = [person({ skin: '#e8c0a0', hair: '#9a9a9a', shirt: '#8a7a5a', pants: '#4a4a40' }, AX - 0.8, -6.9, 0), person({ skin: '#f0c8a8', hair: '#5a3a22', shirt: '#e8a0b0', pants: '#4a4a5a', long: true }, AX + 0.8, -4.9, 0)]; PASS1.forEach(p => { sit(p, -0.25); });
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const PCX = AX + 30;
room(PCX, 6, 5, '#3a3e48', '#2a2a30', -4);
const SHAUN1B = person(SHAUN, PCX, -2.4, 0);
const PEND1B = pendant(); qs.add(PEND1B);
const HAND1 = new THREE.Group(); { const a = box(0.14, 0.14, 0.6, mat('#2a2a30')); a.position.z = -0.3; HAND1.add(a); const h = box(0.14, 0.12, 0.16, mat('#0e0e10')); HAND1.add(h); } qs.add(HAND1);
const tBus = tag('通勤のバスで、いきなり襲われる青年', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tBus);
const tPend = tag('狙われたのは、首にかけたペンダント', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tPend);

// ---------- 2段目. ホテルの正面玄関（x=100）。赤い上着の青年が、車のキーを受け取る → 夜の中庭、木の柱を打つ小さな少年と、腕を組む父 ----------
const BX = 100;
{ const g = box(30, 0.04, 20, mat('#8a8a90')); g.position.set(BX, 0.02, -6); qs.add(g); const ht = box(12, 10, 3, mat('#e8dcc8')); ht.position.set(BX, 5, -11); qs.add(ht);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const w = box(1.0, 1.2, 0.04, gl('#ffe8b8')); w.position.set(BX - 4.5 + c * 1.8, 2.8 + r * 1.9, -9.48); qs.add(w); }
  const can = box(5, 0.3, 3, mat('#8a2a2a')); can.position.set(BX, 3.2, -8.2); qs.add(can); for (const s of [-1, 1]) { const p = box(0.15, 3.2, 0.15, mat('#c8a050')); p.position.set(BX + s * 2.3, 1.6, -6.9); qs.add(p); }
  const door = box(2.4, 2.6, 0.06, gl('#ffe0a0')); door.position.set(BX, 1.3, -9.45); qs.add(door); const rug = box(2.4, 0.03, 4, mat('#a82a2a')); rug.position.set(BX, 0.05, -7.6); qs.add(rug); }
const CAR2 = new THREE.Group(); { const b = box(1.8, 0.7, 4, mat('#1a1a22')); b.position.y = 0.55; CAR2.add(b); const tp = box(1.6, 0.55, 2.2, mat('#1a1a22')); tp.position.set(0, 1.15, -0.2); CAR2.add(tp);
  for (const s of [-1, 1]) for (const z of [-1.3, 1.3]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 14), mat('#0a0a0a')); wh.rotation.z = Math.PI / 2; wh.position.set(s * 0.9, 0.34, z); CAR2.add(wh); } }
CAR2.position.set(BX + 2.6, 0, -6.2); qs.add(CAR2);
const SHAUN2 = person(SHAUN_H, BX + 1.3, -5.6, 0.6);
const GUEST2 = person({ skin: '#f0c8a8', hair: '#c8a060', shirt: '#2a2a3a', pants: '#2a2a3a', tie: true }, BX + 2.1, -4.8, -2.4);
const KEY2 = box(0.06, 0.12, 0.02, mat('#d8d8e0')); qs.add(KEY2);
const YDX = BX + 30;
{ const g = box(20, 0.04, 16, mat('#6a5a48')); g.position.set(YDX, 0.02, -6); qs.add(g); const wall = box(16, 4, 0.6, mat('#8a2a24')); wall.position.set(YDX, 2, -11); qs.add(wall);
  const rf = new THREE.Mesh(new THREE.ConeGeometry(9.5, 1.6, 4), mat('#2a2a2e')); rf.rotation.y = Math.PI / 4; rf.position.set(YDX, 4.8, -11); rf.scale.z = 0.12; qs.add(rf);
  for (const s of [-1, 1]) { const ln = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.25, 0.6, 12), gl('#ff7a4a')); ln.position.set(YDX + s * 3, 3.2, -10.4); qs.add(ln); } }
const POST2 = new THREE.Group(); { const p = box(0.3, 1.6, 0.3, mat('#8a6a42')); p.position.y = 0.8; POST2.add(p); for (let i = 0; i < 3; i++) { const a = box(0.5, 0.08, 0.08, mat('#8a6a42')); a.position.set(0.2, 0.6 + i * 0.3, 0); a.rotation.y = (i - 1) * 0.5; POST2.add(a); } } POST2.position.set(YDX - 0.4, 0, -6.4); qs.add(POST2);
const KID2 = person(KID, YDX + 0.3, -6.0, -1.6);
const DAD2 = person(DAD, YDX + 2.2, -7.8, -0.6);
const L2 = new THREE.PointLight('#ff9a5a', 2.6, 12); L2.position.set(YDX, 3, -7); qs.add(L2);
const tHotel = tag('主人公は、ホテルで働くふつうの青年', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tHotel);
const tTrain = tag('でも子どものころ、父に暗殺者として鍛えられた', { size: 30, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tTrain);

// ---------- 3段目. 夜の海の向こうに、ネオンの光るビル街（x=180）→ 金網のリングで、赤い服の女と組み合う青年。まわりで観客がさわぐ ----------
const CX = 180;
const SEA3 = box(60, 0.05, 30, mat('#0a1a2a')); SEA3.position.set(CX, 0.03, -10); qs.add(SEA3);
const NEON3 = []; for (let i = 0; i < 12; i++) { const h = 4 + R() * 12; const b = box(2.6, h, 2.6, mat('#1a1a28')); b.position.set(CX - 16 + i * 2.9, h / 2, -26); qs.add(b);
  for (let k = 0; k < 3; k++) { const n = box(1.8, 0.25, 0.04, gl(['#ff3a8a', '#3ae0ff', '#ffd84a', '#a84aff'][(i + k) % 4])); n.position.set(CX - 16 + i * 2.9, 1.5 + k * (h / 3.5), -24.68); qs.add(n); NEON3.push(n); } }
const REFL3 = []; for (let i = 0; i < 16; i++) { const r = box(0.3 + R() * 0.6, 0.02, 0.06, gl(['#ff3a8a', '#3ae0ff', '#ffd84a'][i % 3], 0.6)); r.position.set(CX - 12 + R() * 24, 0.07, -22 + R() * 8); qs.add(r); REFL3.push(r); }
const BOAT3 = new THREE.Group(); { const h = box(1.2, 0.4, 3, mat('#e8e4dc')); h.position.y = 0.3; BOAT3.add(h); const c = box(0.8, 0.5, 1, mat('#3a4a5a')); c.position.set(0, 0.75, 0.2); BOAT3.add(c); } BOAT3.position.set(CX, 0, -8); qs.add(BOAT3);
const RGX = CX + 30;
room(RGX, 14, 12, '#1a1420', '#2a2028', -8);
{ const ring = box(5, 0.5, 5, mat('#3a3a44')); ring.position.set(RGX, 0.25, -3.5); qs.add(ring);
  for (const [x, z, ry] of [[0, -6, 0], [0, -1, 0], [-2.5, -3.5, Math.PI / 2], [2.5, -3.5, Math.PI / 2]]) { const f = box(5, 2.2, 0.04, gl('#9a9aa4', 0.35)); f.position.set(RGX + x, 1.6, z); f.rotation.y = ry; qs.add(f); } }
const SIS3 = person(SIS, RGX - 0.6, -3.6, Math.PI / 2, 0.5);
const SHAUN3 = person(SHAUN, RGX + 0.6, -3.6, -Math.PI / 2, 0.5);
const CROWD3 = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; const p = person({ skin: '#e8c0a0', hair: '#2a2420', shirt: ['#ff3a8a', '#3ae0ff', '#ffd84a', '#5a5a64'][i % 4], pants: '#1a1a20' }, RGX + Math.cos(a) * 4.4, -3.5 + Math.sin(a) * 3.4, -a - Math.PI / 2); p.userData.ph = R() * 6; CROWD3.push(p); }
const SP3 = new THREE.SpotLight('#ffd0e8', 0, 14, 0.4, 0.5, 1); SP3.position.set(RGX, 7, -3.5); SP3.target.position.set(RGX, 0, -3.5); qs.add(SP3); qs.add(SP3.target);
const tSea = tag('海をこえて、妹がいる街へ', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tSea);
const tRing = tag('ネオンの店の奥は、戦いのリング', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tRing);

// ---------- 4段目. 赤い柱の大広間（x=260）。黒い服の男たちが並び、奥の椅子に父 → 霧の竹林の奥、光る門の向こうに幻の世界 ----------
const DX = 260;
room(DX, 14, 14, '#2a1a18', '#3a2a24', -10);
for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const c = box(0.6, 5, 0.6, mat('#9a2a24')); c.position.set(DX + s * 3.6, 2.5, -8 + i * 2.6); qs.add(c); }
{ const dais = box(4, 0.5, 2.4, mat('#4a3a30')); dais.position.set(DX, 0.25, -8.4); qs.add(dais); const th = box(1.4, 2.2, 0.9, mat('#1a1a1e')); th.position.set(DX, 1.6, -8.8); qs.add(th); }
const DAD4 = person(DAD, DX, -8.4, 0, 0.5); sit(DAD4, 0.2);
const ARMY4 = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const p = person(THUG, DX - 2.2 + c * 1.45, -5.4 + r * 1.3, Math.PI); ARMY4.push(p); }
const RINGS4 = []; for (let i = 0; i < 3; i++) { const g = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 8, 18), gl('#6ad8ff')); qs.add(g); RINGS4.push(g); }
const L4 = new THREE.PointLight('#ff6a3a', 2.4, 14); L4.position.set(DX, 4, -6); qs.add(L4);
const FGX = DX + 30;
{ const g = box(30, 0.04, 24, mat('#3a5a3a')); g.position.set(FGX, 0.02, -8); qs.add(g); const path = box(2, 0.06, 20, mat('#8a8a7a')); path.position.set(FGX, 0.05, -8); qs.add(path);
  for (let i = 0; i < 40; i++) { const s = R() < 0.5 ? -1 : 1; const h = 4 + R() * 5; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, h, 6), mat(['#6aa85a', '#5a9a4a', '#7ab86a'][i % 3])); b.position.set(FGX + s * (1.6 + R() * 6), h / 2, -2 - R() * 18); qs.add(b); }
  const ringG = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.35, 10, 32), mat('#6a6a64')); ringG.position.set(FGX, 2.2, -16); qs.add(ringG);
  for (const s of [-1, 1]) { const w = box(4, 4.6, 0.5, mat('#6a6a64')); w.position.set(FGX + s * 4.2, 2.3, -16); qs.add(w); } }
const GATE4 = new THREE.Mesh(new THREE.CircleGeometry(1.8, 32), gl('#bfefff', 0.85)); GATE4.position.set(FGX, 2.2, -16.05); qs.add(GATE4);
const MIST4 = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1.2 + R(), 10, 8), gl('#dfe8f0', 0.18)); m.position.set(FGX - 6 + R() * 12, 0.6 + R(), -4 - R() * 12); qs.add(m); MIST4.push(m); }
const WALK4 = [person(SHAUN, FGX - 0.4, -6, Math.PI), person(SIS, FGX + 0.4, -6.4, Math.PI)];
const tDad = tag('10年ぶりに会った父は、闇の組織のボス', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tDad);
const tHome = tag('父が向かうのは、母のふるさとの、幻の世界', { size: 31, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tHome);

// ---------- 5段目. 夜の部屋のテレビ 2021（x=340）→ 25本の光の柱が並ぶ中に、青年のシルエット ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a7a9a', pants: '#5a5a6a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N21 = tag('2021', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N21);
const PLX = EX + 30;
{ const g = box(30, 0.04, 20, mat('#14141c')); g.position.set(PLX, 0.02, -6); qs.add(g); }
const PILL5 = []; for (let i = 0; i < 25; i++) { const row = Math.floor(i / 5), col = i % 5; const p = box(0.5, 3 + (i === 24 ? 1.5 : 0), 0.5, gl(i === 24 ? '#e6b450' : '#4a6a9a', 0.85)); p.position.set(PLX - 4 + col * 2, (3 + (i === 24 ? 1.5 : 0)) / 2, -4 - row * 2); qs.add(p); PILL5.push(p); }
const HERO5 = person({ skin: '#101014', hair: '#101014', shirt: '#101014', pants: '#101014' }, PLX, -1.6, 0);
const N25 = tag('25', { size: 100, w: 260, h: 160, bg: '#e6b450', color: '#14161c', sx: 0.9 }); qs.add(N25);
const t2021 = tag('2021年の、アメリカのヒーロー映画', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(t2021);
const t25 = tag('人気ヒーローシリーズの、25作目', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(t25);

// ---------- 6段目. 決め手（x=420）。父の両腕に、青く光る10個の輪 → 湖から、うろこの大きな龍が昇る ----------
const FX = 420;
room(FX, 12, 10, '#1a1418', '#241c20', -7);
const DAD6 = person(DAD, FX, -3, 0);
const RINGS6 = []; for (let i = 0; i < 10; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.022, 8, 20), gl('#6ad8ff')); qs.add(r); RINGS6.push(r); }
const L6 = new THREE.PointLight('#6ad8ff', 0, 6); L6.position.set(FX, 0.6, -1.6); qs.add(L6);
const LKX = FX + 30;
{ const lake = box(30, 0.05, 20, mat('#1a3a4a')); lake.position.set(LKX, 0.04, -10); qs.add(lake); for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(4 + R() * 3, 8 + R() * 6, 6), mat('#2a4a3a')); m.position.set(LKX - 15 + i * 6, 4, -26); qs.add(m); } }
const DRAGON6 = new THREE.Group(); const SEG6 = [];
for (let i = 0; i < 22; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.55 - i * 0.016, 12, 10), mat(i % 2 ? '#e8e0c8' : '#d8d0b4')); DRAGON6.add(s); SEG6.push(s);
  if (i % 3 === 0) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 6), mat('#b83a2a')); f.position.y = 0.5; s.add(f); } }
{ const hd = SEG6[0]; const sn = box(0.5, 0.35, 0.7, mat('#e8e0c8')); sn.position.z = 0.5; hd.add(sn); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), gl('#ffd84a')); e.position.set(s * 0.25, 0.18, 0.35); hd.add(e); const h = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.6, 6), mat('#c8a050')); h.position.set(s * 0.2, 0.45, -0.1); h.rotation.x = -0.6; hd.add(h); const w = box(0.04, 0.04, 0.9, mat('#e8e0c8')); w.position.set(s * 0.25, -0.05, 0.9); w.rotation.y = s * 0.3; hd.add(w); } }
DRAGON6.position.set(LKX, 0, -12); DRAGON6.scale.setScalar(1.5); qs.add(DRAGON6);
const SPL6 = []; for (let i = 0; i < 14; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 4), gl('#bfefff', 0.8)); d.userData.s = [R(), R(), R()]; qs.add(d); SPL6.push(d); }
const tTen = tag('父の力の源は、10個の腕輪', { size: 42, w: 960, bg: '#14161c', sx: 2.05 }); qs.add(tTen);
const tDragon = tag('母のふるさとを守るのは、大きな龍', { size: 38, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tDragon);

// ---------- shots ----------
const ALL = [tBus, tPend, tHotel, tTrain, tSea, tRing, tDad, tHome, t2021, t25, tTen, tDragon, Q1, N21, N25];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SP3.intensity = 0; L6.intensity = 0; }
function hang(p, pd, z = 0.16) { p.updateMatrixWorld(); pd.position.copy(new THREE.Vector3(0, 1.3, z).applyMatrix4(p.matrixWorld)); pd.rotation.y = p.rotation.y; }

function shotBus(t, quiz = 0) { // 1段目 0〜9：通勤のバスで、いきなり襲われる青年。狙われたのは、首にかけたペンダント（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  if (k < 4.6) { S.aim(AX, -3); S.hemi.intensity = 1.1; S.key.intensity = 0.9; qs.background.set('#a8c0d8'); qs.fog.color.set('#a8c0d8');
    BUS.rotation.z = Math.sin(k * 3) * 0.01; OUT1.forEach((b, i) => b.position.z = -14 + i * 3 + ((k * 8) % 3));
    SHAUN1.userData.arms[1].rotation.x = -2.9; SHAUN1.userData.arms[0].rotation.x = k > 1.4 ? -1.4 : 0; SHAUN1.userData.head.rotation.y = k > 1.0 ? 0.6 : 0;
    hang(SHAUN1, PEND1);
    const g = ease(clamp((k - 0.4) / 1.4)); THUGS1[0].position.z = lerp(-1.4, -2.1, g); THUGS1[0].userData.arms[1].rotation.x = -1.5 * g; THUGS1[0].userData.arms[1].rotation.z = 0.2;
    THUGS1[1].position.z = lerp(-4.6, -3.6, g); THUGS1[1].userData.arms[0].rotation.x = -1.4 * g; poseWalk(THUGS1[1], k * 6, g < 1 ? 0.5 : 0);
    PASS1.forEach((p, i) => { p.userData.head.rotation.y = (i ? -1 : 1) * 0.5; p.userData.arms[0].rotation.x = -1.2; });
    const u = ease(clamp(k / 4.6)); look(AX + lerp(-0.6, -0.5, u), lerp(1.85, 1.8, u), lerp(1.4, 0.8, u), AX + 0.05, 1.45, -3.0, 58);
    pin(Q1, 0.62, 3.4, 0.7); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const c = k - 4.6; S.aim(PCX, -3); S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.5, '#06080e');
    hang(SHAUN1B, PEND1B); PEND1B.rotation.z = Math.sin(c * 5) * 0.2;
    const r = ease(clamp(c / 1.6)); HAND1.position.set(PCX + lerp(0.9, 0.12, r), 1.3, lerp(-1.2, -2.15, r)); HAND1.rotation.y = 0.6;
    SHAUN1B.userData.arms[0].rotation.x = -1.1 * r;
    const v = ease(clamp(c / 4.4)); look(PCX + lerp(-0.5, -0.4, v), lerp(1.5, 1.45, v), lerp(-0.6, -1.0, v), PCX, 1.3, -2.3, 54); }
  pin(tBus, 1.05); pin(tPend, 1.05);
  if (!quiz) { tBus.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tBus.visible = false; tPend.userData.pop((t - 4.7) / 0.35); }
  return qs;
}
function shotHotel(t) { // 2段目 9〜17：主人公は、ホテルで働くふつうの青年。でも子どものころ、父に暗殺者として鍛えられた
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -6); S.hemi.intensity = 1.2; S.key.intensity = 1.2; qs.background.set('#c8dcf0'); qs.fog.color.set('#c8dcf0');
    const g = ease(clamp((t - 0.8) / 1.2)); SHAUN2.userData.arms[1].rotation.x = -1.1 * g; GUEST2.userData.arms[0].rotation.x = -1.0;
    SHAUN2.updateMatrixWorld(); KEY2.position.lerpVectors(new THREE.Vector3(BX + 1.75, 1.05, -5.05), new THREE.Vector3(BX + 1.5, 1.02, -5.2), g);
    SHAUN2.userData.head.rotation.x = -0.05;
    const u = ease(t / 4.3); look(BX + lerp(0.2, 0.4, u), lerp(1.8, 1.75, u), lerp(-0.6, -1.4, u), BX + 1.7, 1.4, -5.4, 56); }
  else { const c = t - 4.3; S.aim(YDX, -6); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.75, '#0a0608');
    const hit = Math.sin(c * 7); KID2.userData.arms[0].rotation.x = hit > 0 ? -1.5 : -0.4; KID2.userData.arms[1].rotation.x = hit > 0 ? -0.4 : -1.5; POST2.rotation.z = Math.max(0, hit) * 0.02;
    DAD2.userData.arms.forEach((a, i) => { a.rotation.x = -1.4; a.rotation.z = (i ? -1 : 1) * 0.6; });
    const v = ease(clamp(c / 3.7)); look(YDX + lerp(-2.6, -2.2, v), lerp(1.6, 1.55, v), lerp(-2.0, -2.6, v), YDX + 0.8, 1.0, -6.8, 58); }
  pin(tHotel, 1.05); pin(tTrain, 1.05);
  tHotel.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tHotel.visible = false; tTrain.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotNeon(t) { // 3段目 17〜25：海をこえて、妹がいる街へ。ネオンの店の奥は、戦いのリング
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -10); S.hemi.intensity = 0.3; S.key.intensity = 0.2; S.darken(0.9, '#04040e');
    NEON3.forEach((n, i) => n.visible = Math.sin(t * 3 + i * 1.7) > -0.7); REFL3.forEach((r, i) => r.position.x += Math.sin(t * 2 + i) * 0.002);
    BOAT3.position.z = -8 - t * 1.2; BOAT3.rotation.z = Math.sin(t * 2) * 0.03;
    const u = ease(t / 4.3); look(CX + lerp(1.6, 1.2, u), lerp(2.2, 2.0, u), lerp(0.4, -1.4, u), CX, 2.6, -22, 58); }
  else { const c = t - 4.3; S.aim(RGX, -4); S.hemi.intensity = 0.3; S.key.intensity = 0.2; S.darken(0.85, '#0a0410'); SP3.intensity = 8;
    const sw = Math.sin(c * 5); SIS3.userData.arms[0].rotation.x = -1.4 - sw * 0.5; SIS3.userData.arms[1].rotation.x = -0.8 + sw * 0.5; SIS3.userData.legs[0].rotation.x = c > 1.5 && c < 2.2 ? -1.2 : 0;
    SHAUN3.userData.arms.forEach((a, i) => { a.rotation.x = -1.3; a.rotation.z = (i ? -1 : 1) * 0.3; }); SHAUN3.position.x = RGX + 0.6 + Math.sin(c * 2) * 0.15;
    CROWD3.forEach(p => { p.userData.arms.forEach(a => a.rotation.x = -2.4 - Math.sin(c * 6 + p.userData.ph) * 0.4); p.position.y = Math.abs(Math.sin(c * 5 + p.userData.ph)) * 0.08; });
    const v = ease(clamp(c / 3.7)); look(RGX + lerp(-0.6, -0.3, v), lerp(2.4, 2.3, v), lerp(1.4, 0.8, v), RGX, 1.4, -3.6, 58); }
  pin(tSea, 1.05); pin(tRing, 1.05);
  tSea.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSea.visible = false; tRing.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDad(t) { // 4段目 25〜33：10年ぶりに会った父は、闇の組織のボス。父が向かうのは、母のふるさとの、幻の世界
  base(); lift(0);
  RINGS4.forEach(r => r.visible = false);
  if (t < 4.3) { S.aim(DX, -6); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.6, '#0a0404');
    DAD4.userData.arms.forEach(a => a.rotation.x = -0.6); DAD4.updateMatrixWorld();
    RINGS4.forEach((r, i) => { const a = DAD4.userData.arms[i % 2]; a.updateMatrixWorld(); r.position.copy(new THREE.Vector3(0, -0.4 - Math.floor(i / 2) * 0.12, 0).applyMatrix4(a.matrixWorld)); r.rotation.set(Math.PI / 2 - 0.6, 0, 0); r.visible = true; });
    const u = ease(t / 4.3); look(DX + lerp(0.3, 0.2, u), lerp(3.4, 3.2, u), lerp(-1.4, -2.6, u), DX, 1.4, -8.4, 56); }
  else { const c = t - 4.3; S.aim(FGX, -8); S.hemi.intensity = 1.0; S.key.intensity = 0.8; qs.background.set('#cfe0e4'); qs.fog.color.set('#cfe0e4'); qs.fog.near = 6; qs.fog.far = 40;
    WALK4.forEach((p, i) => { p.position.z = -6 - c * 0.7 - i * 0.4; poseWalk(p, c * 5 + i, 0.6); });
    MIST4.forEach((m, i) => m.position.x += Math.sin(c + i) * 0.003); GATE4.material.opacity = 0.6 + Math.sin(c * 3) * 0.2;
    const v = ease(clamp(c / 3.7)); look(FGX + lerp(0.8, 0.5, v), lerp(1.6, 1.7, v), lerp(-1.6, -3.0, v), FGX, 1.9, -16, 60); }
  if (t < 4.3) { qs.fog.near = 30; qs.fog.far = 150; }
  pin(tDad, 1.05); pin(tHome, 1.05);
  tDad.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tDad.visible = false; tHome.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2021年の、アメリカのヒーロー映画。人気ヒーローシリーズの、25作目
  base(); lift(0); qs.fog.near = 30; qs.fog.far = 150;
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N21.position.set(EX, 1.3, -4.6); N21.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(PLX, -6); S.hemi.intensity = 0.3; S.key.intensity = 0.2; S.darken(0.9, '#04040a');
    PILL5.forEach((p, i) => p.visible = c > i * 0.06);
    N25.position.set(PLX + 4, 5.0, -12); N25.userData.pop((c - 1.8) / 0.3);
    const v = ease(clamp(c / 4.7)); look(PLX + lerp(-0.6, -0.3, v), lerp(1.8, 2.0, v), lerp(3.2, 2.4, v), PLX + 0.6, 2.2, -8, 62); }
  pin(t2021, 1.05); pin(t25, 1.05);
  t2021.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2021.visible = false; t25.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRings(t) { // 6段目 42〜49（決め手）：父の力の源は、10個の腕輪。母のふるさとを守るのは、大きな龍
  base(); lift(0); qs.fog.near = 30; qs.fog.far = 150;
  const late = t > 3.4;
  RINGS6.forEach(r => r.visible = false); SPL6.forEach(d => d.visible = false);
  if (!late) { S.aim(FX, -3); S.hemi.intensity = 0.25; S.key.intensity = 0.15; S.darken(0.85, '#04040a'); L6.intensity = 1.6; S.hemi.intensity = 0.45;
    DAD6.userData.arms.forEach((a, i) => { a.rotation.x = -1.2; a.rotation.z = (i ? -1 : 1) * 0.75; }); DAD6.updateMatrixWorld();
    RINGS6.forEach((r, i) => { const a = DAD6.userData.arms[i % 2]; a.updateMatrixWorld(); r.position.copy(new THREE.Vector3(0, -0.2 - Math.floor(i / 2) * 0.09, 0).applyMatrix4(a.matrixWorld)); r.quaternion.copy(a.getWorldQuaternion(new THREE.Quaternion())); r.rotateX(Math.PI / 2); r.visible = t > 0.3 + i * 0.12; });
    const u = ease(t / 3.4); look(FX + lerp(0.2, 0.1, u), lerp(1.8, 1.7, u), lerp(1.4, 0.8, u), FX, 1.3, -3, 58); }
  else { const c = t - 3.4; S.aim(LKX, -10); S.hemi.intensity = 0.9; S.key.intensity = 0.8; qs.background.set('#9ab8c8'); qs.fog.color.set('#9ab8c8');
    const rise = ease(clamp(c / 2.6));
    SEG6.forEach((s, i) => { const u = i / 22; const y = Math.max(-1, rise * 9 - i * 0.55); s.position.set(Math.sin(c * 1.5 + i * 0.4) * 1.2, y, Math.cos(c * 1.2 + i * 0.3) * 0.6 + i * 0.1); s.visible = y > -0.6; });
    SEG6[0].lookAt(SEG6[0].position.clone().add(new THREE.Vector3(0, 0.3, 1)).add(DRAGON6.position));
    SPL6.forEach(d => { const [a, b, e] = d.userData.s; const u = (c * 0.8 + b) % 1; d.position.set(LKX - 2 + a * 4, u * 3, -12 + e * 2); d.visible = c < 2.6; });
    const v = ease(clamp(c / 3.6)); look(LKX + lerp(0.6, 0.3, v), lerp(1.2, 1.6, v), lerp(0.0, -1.0, v), LKX, 5.0, -12, 62); }
  pin(tTen, 1.05); pin(tDragon, 1.05);
  if (!late) tTen.userData.pop((t - 0.3) / 0.35); else tDragon.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（バスに戻る）
  shotBus(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotBus(t, 0) },
  { a: 9, b: 17, f: shotHotel },
  { a: 17, b: 25, f: shotNeon },
  { a: 25, b: 33, f: shotDad },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotRings },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '通勤のバスで、<br>いきなり襲われる青年。'],
  [4.6, 9.0, '狙われたのは、<br>首にかけたペンダント。'],
  [9.2, 13.2, '主人公は、ホテルで働く<br>ふつうの青年。'],
  [13.2, 17.0, 'でも子どものころ、<br>父に暗殺者として鍛えられた。'],
  [17.2, 21.0, '海をこえて、<br>妹がいる街へ。'],
  [21.0, 25.0, 'ネオンの店の奥は、<br>戦いのリング。'],
  [25.2, 29.0, '10年ぶりに会った父は、<br>闇の組織のボス。'],
  [29.0, 33.0, '父が向かうのは、<br>母のふるさとの、幻の世界。'],
  [33.2, 37.4, '2021年の、<br>アメリカのヒーロー映画。'],
  [37.4, 41.8, '人気ヒーローシリーズの、<br>25作目。'],
  [42.2, 45.6, '父の力の源は、<br>10個の腕輪。'],
  [45.6, 49.0, '母のふるさとを守るのは、<br>大きな龍。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、シャン・チー<br>テン・リングスの伝説。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q245', v2: true, answer: 'シャン・チー／テン・リングスの伝説',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 24510,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 1.0, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.1, 'drone', 0.4], [0.3, 'whoosh'], [1.0, 'whoosh'], [2.4, 'bubble'], [4.8, 'whoosh'], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.2, 'poof', 0.3], [17.0, 'whoosh'], [21.4, 'whoosh'], [22.4, 'poof', 0.35], [25.0, 'whoosh'], [29.4, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.6, 'whoosh'], [42.0, 'whoosh'], [42.6, 'meter', 0.4], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'シャン・チー': 'シャンチー', 'テン・リングスの伝説': 'テンリングスのでんせつ', '通勤のバス': 'つうきんのバス', '襲われる青年': 'おそわれるせいねん', '狙われた': 'ねらわれた', '首にかけた': 'くびにかけた', '主人公': 'しゅじんこう', '働く': 'はたらく', '青年': 'せいねん', '子どものころ': 'こどものころ', '父に暗殺者として鍛えられた': 'ちちにあんさつしゃとしてきたえられた', '海をこえて': 'うみをこえて', '妹がいる街': 'いもうとがいるまち', '店の奥': 'みせのおく', '戦いのリング': 'たたかいのリング', '10年ぶり': 'じゅうねんぶり', '会った父': 'あったちち', '闇の組織': 'やみのそしき', '父が向かう': 'ちちがむかう', '母のふるさと': 'ははのふるさと', '幻の世界': 'まぼろしのせかい', '2021年': 'にせんにじゅういちねん', 'ヒーロー映画': 'ヒーローえいが', '人気': 'にんき', '25作目': 'にじゅうごさくめ', '父の力の源': 'ちちのちからのみなもと', '10個の腕輪': 'じゅっこのうでわ', '守る': 'まもる', '大きな龍': 'おおきなりゅう', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n通勤のバスで、いきなり襲われる青年。狙われたのは、首にかけたペンダント。主人公は、ホテルで働くふつうの青年。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', 'マーベル', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'シャン・チー／<br>テン・リングスの<br>伝説', info: 'Disney+｜映画・132分', answerSize: 100 });
