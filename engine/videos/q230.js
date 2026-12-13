import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #230 スパイダーマン：ファー・フロム・ホーム（映画・アメリカ・2019年・130分。Prime Video・U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/supaidaman-huahuromuhomu（定額：Prime Video・U-NEXT・Hulu・Netflix・Disney Plus ほか）と
//   Filmarks の作品ページの配信欄（Prime Video・U-NEXT・Hulu ほか 見放題）で2026/12/13確認。どちらにも出ている Prime Video・U-NEXT を info に書く。
//   Filmarks 4.1・レビュー166,124件 filmarks.com/movies/76158（上映日 2019年6月28日・130分・アメリカ））
// 確かめた事実（2026/12/13）：
//   ・映画.com eiga.com/movie/89601 の解説：「スパイダーマン ホームカミング」の続編。マーベル・シネマティック・ユニバースの世界に参戦。
//     スパイダーマンこと高校生のピーター・パーカーの新たな戦いと成長を描く。夏休みに学校の研修旅行でヨーロッパへ行くことになったピーターは、
//     旅行中に思いを寄せるMJに告白しようと計画していた。最初の目的地であるベネチアに着いたピーターたちは水の都を満喫するが、そこに水を操るモンスターが出現。
//     ピーターの前には元「S.H.I.E.L.D.」長官でアベンジャーズを影から支えてきたニック・フューリーが現れる
//   ・Filmarks のあらすじ：“ホーム”であるニューヨークを離れ、舞台はヨーロッパへ。親友のネッドやMJたちと2週間の夏休み旅行へ出かける。
//     フューリーは「出番だぞ。私と共に戦う覚悟はあるか？」とピーターに告げる。原作 スタン・リー
// 構成（ヒント6段）：1 夏休み、クラスで海の向こうへ旅行・旅先で、あの子に告白する計画 → 2 主人公は、ふつうの高校生・でも、ほんとうの姿はだれにも言えない
//   → 3 運河に浮かぶ、水の都・そこに突然、水の怪物が現れた → 4 眼帯の男が、待ちかまえていた・出番だぞ、と任務を言い渡される
//   → 5 2019年の、アメリカ映画・ヒーローの世界がつながるシリーズ → 6 決め手：ご近所のヒーローが、家を遠く離れて・タイトルは、家から遠く離れて、という意味
// 敵の正体・どの人物が味方か敵か・結末・告白の結果は言わない（謎のヒーローの人物にもふれない）。人物の名前・地名・国名は字幕・札・小物に出さない。
//   映画の映像・ポスター・俳優の顔・ロゴ・スーツの柄やクモの印は使わない。有名な場面の構図（水の怪物の巨人の姿・橋の上の戦い・幻影の場面など）はなぞらない。人は汎用の3D
const S = quizStage({ bg: '#1a2232', floor: '#2a2c34', fogNear: 30, fogFar: 160 });
const qs = S.scene;
const R = rng(23010);

const HERO = { skin: '#f0c8a8', hair: '#5a3a22', shirt: '#4a6a9a', pants: '#3a3e4a' };
const GIRL = { skin: '#e8c0a0', hair: '#2a1a12', shirt: '#7a5a8a', pants: '#3a3a48', long: true };
const PAL = { skin: '#d8a888', hair: '#1a1410', shirt: '#c8a050', pants: '#4a4a58' };
const STUD = [{ skin: '#f4d3b5', hair: '#3a2418', shirt: '#c86a5a', pants: '#3a3a48', long: true }, { skin: '#e8c0a0', hair: '#1a1410', shirt: '#5a8a6a', pants: '#3a3a40' }, { skin: '#f0c8a8', hair: '#a8865a', shirt: '#d8d0c0', pants: '#4a5a7a' }, { skin: '#e8c0a0', hair: '#2a1e18', shirt: '#6a8ab0', pants: '#4a4a5a', long: true }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
function sit(p, dy = -0.36) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = dy; return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function giftBox() { const g = new THREE.Group(); const b = box(0.16, 0.1, 0.16, mat('#2a3a6a')); g.add(b); const lid = box(0.17, 0.035, 0.17, mat('#34488a')); lid.position.y = 0.065; g.add(lid);
  const r1 = box(0.175, 0.04, 0.03, mat('#e6b450')); r1.position.y = 0.07; g.add(r1); const r2 = box(0.03, 0.04, 0.175, mat('#e6b450')); r2.position.y = 0.07; g.add(r2); return g; }

// ---------- 1段目. 夜の飛行機（x=20）。窓ぎわの席で、小さな箱を見つめる少年 → 箱にスポット（？） ----------
const AX = 20;
{ const fl = box(4.4, 0.04, 16, mat('#3a3e4a')); fl.position.set(AX, 0.03, -5); qs.add(fl);
  for (const s of [-1, 1]) { const w = box(0.12, 3.2, 16, mat('#d8d8dc')); w.position.set(AX + s * 2.2, 1.6, -5); qs.add(w);
    for (let i = 0; i < 6; i++) { const win = box(0.04, 0.42, 0.3, gl('#0a1028')); win.position.set(AX + s * 2.13, 1.55, -0.6 - i * 1.6); qs.add(win); } }
  const ce = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 16, 16, 1, true, -Math.PI / 2, Math.PI), new THREE.MeshLambertMaterial({ color: '#e4e4e8', side: THREE.DoubleSide })); ce.rotation.x = Math.PI / 2; ce.rotation.z = Math.PI; ce.position.set(AX, 2.6, -5); ce.scale.y = 1; qs.add(ce);
  for (const s of [-1, 1]) { const bin = box(1.0, 0.4, 16, mat('#d0d0d6')); bin.position.set(AX + s * 1.65, 2.75, -5); qs.add(bin); } }
const SEATS1 = []; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) for (const k of [0, 1]) {
  const x = AX + s * (0.75 + k * 0.62), z = -0.4 - i * 1.6; const st = box(0.56, 0.18, 0.56, mat('#2a3a6a')); st.position.set(x, 0.5, z); qs.add(st);
  const bk = box(0.56, 1.0, 0.14, mat('#2a3a6a')); bk.position.set(x, 1.05, z + 0.32); qs.add(bk); const hr = box(0.4, 0.14, 0.12, mat('#d8d8e0')); hr.position.set(x, 1.48, z + 0.3); qs.add(hr); SEATS1.push([x, z]); }
const HERO1 = sit(person(HERO, AX - 0.75, -8.4 + 0.04, Math.PI), -0.32);
const PAL1 = sit(person(PAL, AX - 1.37, -8.4 + 0.04, Math.PI), -0.32);
const OTH1 = [[AX + 0.75, -6.8, 0], [AX + 1.37, -6.8, 1], [AX - 0.75, -6.8, 2], [AX - 1.37, -5.2, 3], [AX + 0.75, -5.2, 1], [AX - 0.75, -3.6, 0], [AX + 1.37, -3.6, 2], [AX + 0.75, -8.4, 3]].map(([x, z, k]) => sit(person(STUD[k], x, z + 0.04, Math.PI), -0.32));
const GIFT1 = giftBox(); GIFT1.scale.setScalar(1.3); GIFT1.position.set(AX - 0.75, 0.62, -8.88); qs.add(GIFT1);
const RL1 = new THREE.SpotLight('#fff0c8', 0, 4, 0.5, 0.5, 1); RL1.position.set(AX - 0.75, 2.5, -8.7); RL1.target.position.set(AX - 0.75, 0.6, -8.9); qs.add(RL1); qs.add(RL1.target);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tTrip = tag('夏休み、クラスで海の向こうへ', { size: 42, w: 960, bg: '#14161c', sx: 2.1 }); qs.add(tTrip);
const tPlan = tag('旅先で、あの子に告白する計画', { size: 42, w: 960, bg: '#e24050', sx: 2.1 }); qs.add(tPlan);

// ---------- 2段目. ホテルの部屋（x=100）。鏡の前の少年 → ベッドのスーツケースが少しだけ開き、中から赤い光（中身は見せない） ----------
const BX = 100;
room(BX, 7, 6, '#c8b89a', '#6a5040', -3.8);
{ const bed = box(1.8, 0.5, 2.4, mat('#e8e4dc')); bed.position.set(BX + 1.6, 0.3, -2.2); qs.add(bed); const hb = box(1.9, 1.0, 0.12, mat('#6a4a30')); hb.position.set(BX + 1.6, 0.8, -3.5); qs.add(hb);
  const mir = box(0.9, 1.6, 0.04, new THREE.MeshStandardMaterial({ color: '#b8c8d8', metalness: 0.9, roughness: 0.1 })); mir.position.set(BX - 1.6, 1.6, -3.66); qs.add(mir);
  const fr = box(1.0, 1.7, 0.03, mat('#5a4030')); fr.position.set(BX - 1.6, 1.6, -3.69); qs.add(fr);
  const lamp = box(0.3, 0.5, 0.3, gl('#ffe0a0')); lamp.position.set(BX + 2.9, 0.9, -3.3); qs.add(lamp); const tb = box(0.5, 0.6, 0.5, mat('#6a4a30')); tb.position.set(BX + 2.9, 0.3, -3.3); qs.add(tb);
  const win = box(1.6, 1.4, 0.04, gl('#1a2a4a')); win.position.set(BX + 3.48, 1.8, -1.6); win.rotation.y = Math.PI / 2; qs.add(win); }
const HERO2 = person(HERO, BX - 1.6, -2.2, Math.PI);
const CASE2 = new THREE.Group(); { const b = box(1.0, 0.3, 0.7, mat('#3a3a44')); b.position.y = 0.15; CASE2.add(b); const lid = new THREE.Group(); const lb = box(1.0, 0.1, 0.7, mat('#44444e')); lb.position.set(0, 0, 0.35); lid.add(lb); lid.position.set(0, 0.32, -0.35); CASE2.add(lid); CASE2.userData.lid = lid;
  const glow = box(0.9, 0.04, 0.6, gl('#e8303a')); glow.position.y = 0.29; CASE2.add(glow); CASE2.userData.glow = glow; } CASE2.position.set(BX + 1.6, 0.55, -2.0); CASE2.rotation.y = 0.2; qs.add(CASE2);
const RED2 = new THREE.PointLight('#ff3040', 0, 4); RED2.position.set(BX + 1.6, 1.2, -2.0); qs.add(RED2);
const ML2 = new THREE.PointLight('#fff0d0', 2.2, 8); ML2.position.set(BX, 2.8, -1.2); qs.add(ML2);
const tNormal = tag('主人公は、ふつうの高校生', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tNormal);
const tSecret = tag('ほんとうの姿は、だれにも言えない', { size: 40, w: 1000, bg: '#e24050', sx: 2.2 }); qs.add(tSecret);

// ---------- 3段目. 水の都（x=180）。運河と古い建物と小舟 → 運河の水が渦を巻いて高く立ち上がる（怪物は形のない水の柱） ----------
const CX = 180;
{ const water = new THREE.Mesh(new THREE.PlaneGeometry(10, 60), new THREE.MeshStandardMaterial({ color: '#2a6a7a', metalness: 0.4, roughness: 0.25 })); water.rotation.x = -Math.PI / 2; water.position.set(CX, 0.05, -20); qs.add(water);
  for (const s of [-1, 1]) { const walk = box(2.4, 0.5, 60, mat('#a89a84')); walk.position.set(CX + s * 6.2, 0.25, -20); qs.add(walk);
    for (let i = 0; i < 9; i++) { const h = 6 + R() * 5; const col = ['#d8a878', '#c87a5a', '#e8d0a8', '#b86a50', '#d8c090'][i % 5];
      const b = box(5, h, 5.6, mat(col)); b.position.set(CX + s * 9.9, h / 2, -2 - i * 6); qs.add(b);
      const roof = box(5.2, 0.3, 5.8, mat('#8a4a3a')); roof.position.set(CX + s * 9.9, h + 0.15, -2 - i * 6); qs.add(roof);
      for (let k = 0; k < 3; k++) for (let j = 0; j < 2; j++) { const w = box(0.04, 1.0, 0.6, gl(R() < 0.4 ? '#ffd890' : '#3a3030')); w.position.set(CX + s * 7.38, 1.6 + k * 1.7, -3.2 - i * 6 + j * 2.2); qs.add(w);
        const arch = box(0.05, 0.16, 0.66, mat('#f0e8d8')); arch.position.set(CX + s * 7.37, 2.16 + k * 1.7, -3.2 - i * 6 + j * 2.2); qs.add(arch); } } }
  const tower = box(2.2, 16, 2.2, mat('#c8705a')); tower.position.set(CX + 4, 8, -46); qs.add(tower); const tt = new THREE.Mesh(new THREE.ConeGeometry(1.7, 3.4, 4), mat('#4a7a6a')); tt.rotation.y = Math.PI / 4; tt.position.set(CX + 4, 17.7, -46); qs.add(tt);
  const br = new THREE.Mesh(new THREE.TorusGeometry(5, 0.5, 6, 20, Math.PI), mat('#e8dcc8')); br.position.set(CX, 0.2, -26); qs.add(br); }
const BOATS3 = []; for (let i = 0; i < 4; i++) { const g = new THREE.Group(); const hl = box(0.7, 0.25, 4.2, mat('#14141a')); hl.position.y = 0.15; g.add(hl);
  const pr = box(0.12, 0.6, 0.2, mat('#14141a')); pr.position.set(0, 0.5, 2.0); pr.rotation.x = -0.3; g.add(pr); const seat = box(0.6, 0.1, 0.8, mat('#8a2a2a')); seat.position.y = 0.32; g.add(seat);
  g.position.set(CX + (i % 2 ? 2.4 : -2.2), 0, -6 - i * 7); g.rotation.y = (R() - 0.5) * 0.3; qs.add(g); BOATS3.push(g); }
const ROWER3 = person({ skin: '#e8c0a0', hair: '#2a2420', shirt: '#f4f4f4', pants: '#14141a' }, CX - 2.2, -7.6, 0); ROWER3.position.y = 0.25;
const TOUR3 = [0, 1, 2].map(i => person(STUD[i], CX - 5.6 + i * 0.7, -4 - i * 0.6, 0.6, 0.5));
const SWIRL3 = new THREE.Group(); { for (let i = 0; i < 9; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.6 - i * 0.08, 0.36, 8, 24), new THREE.MeshStandardMaterial({ color: '#5ab8d0', transparent: true, opacity: 0.75, metalness: 0.2, roughness: 0.1, emissive: '#0a3a4a' })); r.rotation.x = Math.PI / 2; r.position.y = i * 1.0; SWIRL3.add(r); }
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.6, 9, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#3a98b8', transparent: true, opacity: 0.55, side: THREE.DoubleSide })); core.position.y = 4.5; SWIRL3.add(core); }
SWIRL3.position.set(CX, 0, -22); qs.add(SWIRL3);
const DROPS3 = []; for (let i = 0; i < 40; i++) { const d = box(0.14, 0.14, 0.14, gl('#a8e0f0')); d.userData = { a: R() * 6.28, r: 1.6 + R() * 2.4, y: R() * 9, s: 0.6 + R() }; qs.add(d); DROPS3.push(d); }
const tCity = tag('運河に浮かぶ、水の都', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tCity);
const tMonster = tag('そこに突然、水の怪物が現れた', { size: 42, w: 960, bg: '#e24050', sx: 2.1 }); qs.add(tMonster);

// ---------- 4段目. 暗い部屋（x=260）。窓の光を背に、黒い長いコートで眼帯の男 → 向かい合う少年。机の上に1枚の封筒（文字なし） ----------
const DX = 260;
room(DX, 8, 7, '#2a2c34', '#1a1a20', -4.6);
{ const tb = box(1.8, 0.08, 0.9, mat('#3a3a42')); tb.position.set(DX, 0.85, -1.8); qs.add(tb); const lg = box(0.1, 0.85, 0.1, mat('#2a2a30')); lg.position.set(DX, 0.42, -1.8); qs.add(lg);
  const win = box(2.4, 2.8, 0.04, gl('#5a7aa8')); win.position.set(DX, 2.2, -4.46); qs.add(win);
  for (let i = 0; i < 5; i++) { const sl = box(2.4, 0.06, 0.06, mat('#14141a')); sl.position.set(DX, 1.0 + i * 0.6, -4.4); qs.add(sl); } }
const FURY4 = person({ skin: '#7a5440', hair: '#14141a', shirt: '#14141a', pants: '#14141a', bald: true }, DX, -3.2, 0);
{ const coat = box(0.62, 1.3, 0.36, mat('#0e0e12')); coat.position.y = 0.95; FURY4.add(coat); for (const s of [-1, 1]) { const tail = box(0.3, 0.6, 0.32, mat('#0e0e12')); tail.position.set(s * 0.16, 0.3, 0); FURY4.add(tail); }
  const patch = box(0.1, 0.1, 0.02, mat('#0a0a0a')); patch.position.set(-0.085, 0.27, 0.205); FURY4.userData.head.add(patch); const strap = box(0.42, 0.025, 0.4, mat('#0a0a0a')); strap.position.set(0, 0.3, 0.0); strap.rotation.z = 0.35; FURY4.userData.head.add(strap); }
const HERO4 = person(HERO, DX, -0.4, Math.PI);
const ENV4 = box(0.4, 0.02, 0.28, mat('#d8ccb0')); ENV4.position.set(DX, 0.9, -1.8); ENV4.rotation.y = 0.3; qs.add(ENV4);
const BL4 = new THREE.SpotLight('#a8c0e8', 30, 9, 0.5, 0.5, 1.2); BL4.position.set(DX, 2.6, -4.2); BL4.target.position.set(DX, 1, -0.6); qs.add(BL4); qs.add(BL4.target);
const FL4 = new THREE.PointLight('#c8d0e8', 0, 6, 0.6); FL4.position.set(DX + 0.5, 2.0, -2.0); qs.add(FL4);
const tEye = tag('眼帯の男が、待ちかまえていた', { size: 42, w: 960, bg: '#14161c', sx: 2.1 }); qs.add(tEye);
const tMission = tag('出番だぞ、と任務を言い渡される', { size: 40, w: 1000, bg: '#e24050', sx: 2.2 }); qs.add(tMission);

// ---------- 5段目. 映画館（x=340）2019 → 夜空に、色のちがう光の柱がいくつも立ち、線でつながっていく ----------
const EX = 340;
room(EX, 12, 10, '#2a1c20', '#3a1a1e', -6.4);
{ const scr = box(9, 4.6, 0.06, gl('#c8d8f0')); scr.position.set(EX, 3.0, -6.25); qs.add(scr); EX_SCR = scr;
  for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) { const st = box(0.8, 0.5, 0.6, mat('#8a1e2a')); st.position.set(EX - 3.6 + i * 1.2, 0.3 + r * 0.2, -1.6 + r * 1.3); qs.add(st); const bk = box(0.8, 0.8, 0.12, mat('#8a1e2a')); bk.position.set(EX - 3.6 + i * 1.2, 0.7 + r * 0.2, -1.3 + r * 1.3); qs.add(bk); } }
var EX_SCR;
const AUD5 = [0, 1, 2, 3].map(i => { const p = sit(person(STUD[i], EX - 1.2 + i * 1.2, -1.7 + 0.3, Math.PI), -0.18); return p; });
const N19 = tag('2019', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N19);
const PX = EX + 40;
{ const g = box(30, 0.04, 30, mat('#14161e')); g.position.set(PX, 0.02, -8); qs.add(g); }
const PILL5 = []; const PC = ['#e24050', '#4a8ae8', '#e6b450', '#3ab870', '#a86ae8', '#e88a3a'];
for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 6, 12), gl(PC[i], 0.85)); p.position.set(PX + Math.cos(a) * 3.2, 3, -8 + Math.sin(a) * 3.2); qs.add(p); PILL5.push(p); }
const LINKS5 = []; for (let i = 0; i < 6; i++) { const a = PILL5[i].position, b = PILL5[(i + 1) % 6].position; const len = a.distanceTo(b); const l = box(0.08, 0.08, len, gl('#ffffff')); l.position.set((a.x + b.x) / 2, 4.6, (a.z + b.z) / 2); l.lookAt(b.x, 4.6, b.z); qs.add(l); LINKS5.push(l); }
const t2019 = tag('2019年の、アメリカ映画', { size: 46, w: 880, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2019);
const tSeries = tag('ヒーローの世界がつながるシリーズ', { size: 40, w: 1000, bg: '#e24050', sx: 2.2 }); qs.add(tSeries);

// ---------- 6段目. 決め手（x=420）。小さな家の模型から、光の線が地球儀の上を遠くへのびる → ベッドのスーツケースから赤と青の布（柄なし）がのぞく ----------
const FX = 420;
room(FX, 8, 6, '#2a3040', '#1e2028', -4);
const GLOBE6 = new THREE.Mesh(new THREE.SphereGeometry(1.4, 32, 20), new THREE.MeshStandardMaterial({ color: '#2a5a9a', roughness: 0.6 })); GLOBE6.position.set(FX - 0.8, 2.0, -2.6); qs.add(GLOBE6);
const LAND6 = []; for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), mat('#4a8a5a')); l.scale.set(0.25 + R() * 0.25, 0.05, 0.2 + R() * 0.2); const a = R() * 6.28, b = (R() - 0.5) * 2.2; l.position.set(Math.cos(a) * Math.cos(b) * 1.39, Math.sin(b) * 1.39, Math.sin(a) * Math.cos(b) * 1.39); l.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), l.position.clone().normalize()); GLOBE6.add(l); LAND6.push(l); }
const HOME6 = new THREE.Group(); { const h = box(0.2, 0.16, 0.2, mat('#f4f0e8')); HOME6.add(h); const r = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.14, 4), mat('#c83a3a')); r.rotation.y = Math.PI / 4; r.position.y = 0.15; HOME6.add(r); }
HOME6.position.set(-0.9, 0.7, 0.85); GLOBE6.add(HOME6);
const PIN6 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), gl('#e6b450')); PIN6.position.set(0.55, 0.95, 0.85); GLOBE6.add(PIN6);
const ARC6 = []; for (let i = 0; i < 24; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), gl('#e6b450')); ARC6.push(d); GLOBE6.add(d); }
function arcAt(u) { const a = new THREE.Vector3(-0.9, 0.7, 0.85).normalize(), b = new THREE.Vector3(0.55, 0.95, 0.85).normalize(); const v = a.clone().lerp(b, u).normalize(); return v.multiplyScalar(1.4 + Math.sin(u * Math.PI) * 0.45); }
const CASE6 = new THREE.Group(); { const b = box(1.1, 0.34, 0.76, mat('#3a3a44')); b.position.y = 0.17; CASE6.add(b); const lid = box(1.1, 0.1, 0.76, mat('#44444e')); lid.position.set(0, 0.62, -0.5); lid.rotation.x = -1.1; CASE6.add(lid);
  const red = box(0.6, 0.12, 0.5, mat('#c8202c')); red.position.set(-0.18, 0.36, 0.02); red.rotation.z = 0.1; CASE6.add(red); const blue = box(0.5, 0.1, 0.46, mat('#1e3a8a')); blue.position.set(0.26, 0.4, 0.06); blue.rotation.z = -0.12; CASE6.add(blue); }
CASE6.position.set(FX + 1.9, 0.5, -2.4); CASE6.rotation.y = -0.3; qs.add(CASE6);
{ const bd = box(2.0, 0.46, 1.6, mat('#e0dcd4')); bd.position.set(FX + 1.9, 0.23, -2.4); qs.add(bd); }
const SP6 = new THREE.SpotLight('#ffe8c0', 0, 6, 0.4, 0.5, 1); SP6.position.set(FX + 1.9, 3.4, -1.0); SP6.target.position.set(FX + 1.9, 0.7, -2.4); qs.add(SP6); qs.add(SP6.target);
const RL6 = new THREE.PointLight('#ffe0b0', 2.2, 9); RL6.position.set(FX - 0.6, 3, -0.4); qs.add(RL6);
const tFar = tag('ご近所のヒーローが、家を遠く離れて', { size: 38, w: 1020, bg: '#14161c', sx: 2.25 }); qs.add(tFar);
const tMean = tag('タイトルは、家から遠く離れて', { size: 42, w: 960, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tMean);

// ---------- shots ----------
const ALL = [tTrip, tPlan, tNormal, tSecret, tCity, tMonster, tEye, tMission, t2019, tSeries, tFar, tMean, Q1, N19];
function base() { S.reset(); ALL.forEach(x => x.visible = false); RL1.intensity = 0; RED2.intensity = 0; FL4.intensity = 0; SP6.intensity = 0; }

function shotPlane(t, quiz = 0) { // 1段目 0〜9：夏休み、クラスで海の向こうへ。旅先で、あの子に告白する計画（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -3);
  const k = t;
  S.hemi.intensity = 0.55; S.key.intensity = 0.3; S.darken(0.75, '#04060e');
  OTH1.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(k * 0.7 + i) * 0.25; });
  PAL1.userData.head.rotation.x = 0.4; PAL1.userData.head.rotation.z = 0.25; // となりは眠っている
  HERO1.userData.arms.forEach((a, i) => { a.rotation.x = -0.75; a.rotation.z = i ? 0.28 : -0.28; }); HERO1.userData.head.rotation.x = 0.45; HERO1.userData.head.rotation.y = -0.1;
  RL1.intensity = 10;
  if (k < 4.4) { const u = ease(clamp(k / 4.4)); look(AX + lerp(0.5, 0.35, u), lerp(1.8, 1.7, u), lerp(-11.2, -10.6, u), AX - 0.6, 1.15, -8.0, 54);
    pin(Q1, 0.3, 3.4, -0.55); Q1.userData.pop(quiz ? 1 : (k > 2.6 ? (k - 2.6) / 0.3 : 0)); }
  else { const c = k - 4.4; RL1.intensity = 22; const v = ease(clamp(c / 4.6)); look(AX + lerp(-0.15, -0.25, v), lerp(1.75, 1.7, v), lerp(-10.6, -10.35, v), AX - 0.75, 0.82, -8.75, 46);
    GIFT1.rotation.y = Math.sin(c * 0.8) * 0.15; if (quiz) { pin(Q1, 0.3, 3.4, -0.55); Q1.userData.pop(1); } }
  pin(tTrip, 1.05); pin(tPlan, 1.05);
  if (!quiz) { tTrip.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tTrip.visible = false; tPlan.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotHotel(t) { // 2段目 9〜17：主人公は、ふつうの高校生。ほんとうの姿は、だれにも言えない
  base(); lift(0); S.aim(BX, -2); S.hemi.intensity = 0.6; S.key.intensity = 0.35; S.darken(0.6, '#06080e');
  const late = t > 4.3;
  HERO2.userData.head.rotation.x = 0.05;
  if (!late) { HERO2.rotation.y = Math.PI; HERO2.userData.arms[1].rotation.x = -0.4 - Math.sin(t * 2) * 0.1; CASE2.userData.lid.rotation.x = 0; CASE2.userData.glow.visible = false;
    const u = ease(t / 4.3); look(BX + lerp(-1.0, -1.1, u), lerp(1.75, 1.72, u), lerp(-3.4, -3.3, u), BX - 1.6, 1.62, -2.2, 54); }
  else { const c = t - 4.3; HERO2.rotation.y = Math.PI - 1.0; const o = ease(clamp((c - 0.4) / 1.2)); CASE2.userData.lid.rotation.x = -o * 0.35; CASE2.userData.glow.visible = o > 0.05;
    RED2.intensity = o * (4 + Math.sin(c * 6) * 1.2);
    const v = ease(clamp(c / 3.7)); look(BX + lerp(0.2, 0.4, v), lerp(1.9, 1.75, v), lerp(0.2, -0.3, v), BX + 1.4, 0.7, -2.0, 54); }
  pin(tNormal, 1.05); pin(tSecret, 1.05);
  tNormal.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tNormal.visible = false; tSecret.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCanal(t) { // 3段目 17〜25：運河に浮かぶ、水の都。そこに突然、水の怪物が現れた
  base(); lift(0); S.aim(CX, -10); qs.background.set('#e8b890'); qs.fog.color.set('#e8b890'); S.hemi.intensity = 1.1; S.key.intensity = 1.0;
  BOATS3.forEach((b, i) => { b.position.y = Math.sin(t * 1.4 + i) * 0.05; b.rotation.z = Math.sin(t + i) * 0.03; });
  ROWER3.userData.arms.forEach(a => a.rotation.x = -1.0 + Math.sin(t * 1.5) * 0.4);
  if (t < 4.3) { SWIRL3.visible = false; DROPS3.forEach(d => d.visible = false); TOUR3.forEach((p, i) => poseWalk(p, t * 4 + i, 0.6));
    const u = ease(t / 4.3); look(CX + lerp(-1.0, -0.4, u), lerp(3.2, 3.0, u), lerp(6, 3, u), CX, 2.6, -24, 56); }
  else { const c = t - 4.3; SWIRL3.visible = true; const g = ease(clamp(c / 1.6)); SWIRL3.scale.set(0.6 + g * 0.6, g * 1.0 + 0.05, 0.6 + g * 0.6);
    SWIRL3.children.forEach((r, i) => { r.rotation.z = c * (1.6 + i * 0.2); r.position.x = Math.sin(c * 2 + i) * 0.2; });
    DROPS3.forEach(d => { const u = d.userData; d.visible = g > 0.2; const a = u.a + c * u.s * 2; d.position.set(CX + Math.cos(a) * u.r * g, (u.y + c * 2) % 10 * g, -22 + Math.sin(a) * u.r * g); });
    TOUR3.forEach((p, i) => { p.rotation.y = Math.PI * 0.85; p.userData.arms.forEach(a => a.rotation.x = -2.6); });
    qs.background.set('#a8a0a0'); qs.fog.color.set('#a8a0a0');
    const v = ease(clamp(c / 3.7)); look(CX + lerp(-2.0, -1.6, v), lerp(2.4, 2.2, v), lerp(4, 2.4, v), CX, 4.8, -22, 60); }
  pin(tCity, 1.05); pin(tMonster, 1.05);
  tCity.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tCity.visible = false; tMonster.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFury(t) { // 4段目 25〜33：眼帯の男が、待ちかまえていた。出番だぞ、と任務を言い渡される
  base(); lift(0); S.aim(DX, -2); S.hemi.intensity = 0.35; S.key.intensity = 0.15; S.darken(0.85, '#04060e');
  if (t < 4.3) { HERO4.visible = false; FURY4.userData.arms.forEach(a => a.rotation.x = 0); FURY4.userData.head.rotation.y = 0;
    const u = ease(t / 4.3); look(DX + lerp(0.6, 0.4, u), lerp(1.75, 1.8, u), lerp(-0.6, -1.3, u), DX, 1.75, -3.2, 50); }
  else { const c = t - 4.3; HERO4.visible = true; FURY4.userData.arms[1].rotation.x = -0.6 - ease(clamp(c / 0.8)) * 0.4;
    HERO4.userData.head.rotation.x = -0.05;
    FL4.intensity = 5; const v = ease(clamp(c / 3.7)); look(DX + lerp(0.75, 0.65, v), lerp(1.9, 1.85, v), lerp(0.9, 0.5, v), DX - 0.1, 1.55, -3.2, 50); }
  pin(tEye, 1.05); pin(tMission, 1.05);
  tEye.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tEye.visible = false; tMission.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2019年の、アメリカ映画。ヒーローの世界がつながるシリーズ
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.4; S.key.intensity = 0.2; S.darken(0.85, '#04060c');
    EX_SCR.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.4, 0.7 + Math.sin(t * 3.1) * 0.05);
    N19.position.set(EX, 3.0, -6.0); N19.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(0.4, 0.2, u), lerp(2.4, 2.2, u), lerp(4.6, 3.6, u), EX, 2.4, -6, 58); }
  else { const c = t - 4.3; S.aim(PX, -8); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.9, '#04060c');
    PILL5.forEach((p, i) => { const k = clamp((c - i * 0.3) / 0.3); p.visible = k > 0; p.scale.y = ease(k); p.position.y = 3 * ease(k); });
    LINKS5.forEach((l, i) => l.visible = c > 2.0 + i * 0.2);
    const a = c * 0.2; look(PX + Math.sin(a) * 14, 5.2, -8 + Math.cos(a) * 14, PX, 3.0, -8, 52); }
  pin(t2019, 1.05); pin(tSeries, 1.05);
  t2019.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2019.visible = false; tSeries.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotKey(t) { // 6段目 42〜49（決め手）：ご近所のヒーローが、家を遠く離れて。タイトルは、家から遠く離れて
  base(); lift(0); S.aim(FX, -2); S.hemi.intensity = 0.55; S.key.intensity = 0.35; S.darken(0.6, '#06080e');
  const late = t > 3.4;
  GLOBE6.rotation.y = -0.3 + t * 0.05;
  ARC6.forEach((d, i) => { const u = i / (ARC6.length - 1); d.visible = u < clamp((t - 0.6) / 2.0); d.position.copy(arcAt(u)); });
  if (!late) { const u = ease(t / 3.4); look(FX - 0.7, lerp(2.4, 2.3, u), lerp(4.2, 3.6, u), FX - 0.8, 2.1, -2.6, 52); }
  else { const c = t - 3.4; SP6.intensity = 24; const v = ease(clamp(c / 3.6)); look(FX + lerp(1.0, 1.2, v), lerp(2.3, 2.1, v), lerp(0.2, -0.4, v), FX + 1.9, 0.7, -2.4, 52); }
  pin(tFar, 1.05); pin(tMean, 1.05);
  if (!late) tFar.userData.pop((t - 0.3) / 0.35); else tMean.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（夜の飛行機に戻る）
  shotPlane(3.6, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotPlane(t, 0) },
  { a: 9, b: 17, f: shotHotel },
  { a: 17, b: 25, f: shotCanal },
  { a: 25, b: 33, f: shotFury },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotKey },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '夏休み、クラスで<br>海の向こうへ旅行。'],
  [4.6, 9.0, '旅先で、あの子に<br>告白する計画。'],
  [9.2, 13.2, '主人公は、<br>ふつうの高校生。'],
  [13.2, 17.0, 'でも、ほんとうの姿は<br>だれにも言えない。'],
  [17.2, 21.0, '運河に浮かぶ、<br>水の都。'],
  [21.0, 25.0, 'そこに突然、<br>水の怪物が現れた。'],
  [25.2, 29.0, '眼帯の男が、<br>待ちかまえていた。'],
  [29.0, 33.0, '出番だぞ、と<br>任務を言い渡される。'],
  [33.2, 37.4, '2019年の、<br>アメリカ映画。'],
  [37.4, 41.8, 'ヒーローの世界が<br>つながるシリーズ。'],
  [42.2, 45.6, 'ご近所のヒーローが、<br>家を遠く離れて。'],
  [45.6, 49.0, 'タイトルは、<br>家から遠く離れて。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、スパイダーマン<br>ファー・フロム・ホーム。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q230', v2: true, answer: 'スパイダーマン：ファー・フロム・ホーム',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 23010,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.1, 0.4, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 46.0, 56.4],
    sfx: [[0.1, 'drone', 0.3], [2.6, 'bubble', 0.4], [4.4, 'whoosh'], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.0, 'buzz', 0.3], [17.0, 'whoosh'], [21.4, 'whoosh'], [21.6, 'skitter', 0.4], [25.0, 'whoosh'], [29.4, 'whoosh'], [33.0, 'whoosh'], [34.0, 'meter', 0.4], [37.6, 'whoosh'], [42.0, 'whoosh'], [42.8, 'meter', 0.5], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '夏休み': 'なつやすみ', '海の向こう': 'うみのむこう', '旅行': 'りょこう', '旅先': 'たびさき', '告白する計画': 'こくはくするけいかく', '主人公': 'しゅじんこう', '高校生': 'こうこうせい', '本当の姿': 'ほんとうのすがた', 'ほんとうの姿': 'ほんとうのすがた', '運河': 'うんが', '水の都': 'みずのみやこ', '突然': 'とつぜん', '水の怪物': 'みずのかいぶつ', '現れた': 'あらわれた', '眼帯の男': 'がんたいのおとこ', '待ちかまえていた': 'まちかまえていた', '出番だぞ': 'でばんだぞ', '任務を言い渡される': 'にんむをいいわたされる', '2019年': 'にせんじゅうきゅうねん', 'アメリカ映画': 'アメリカえいが', '世界': 'せかい', 'ご近所': 'ごきんじょ', '家を遠く離れて': 'いえをとおくはなれて', '家から遠く離れて': 'いえからとおくはなれて', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n夏休み、クラスで海の向こうへ旅行。旅先で、あの子に告白する計画。主人公は、ふつうの高校生。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', 'U-NEXT', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'スパイダーマン<br><span style="font-size:72px">ファー・フロム・ホーム</span>', info: 'Prime Video・U-NEXT｜映画・130分', answerSize: 112 });
