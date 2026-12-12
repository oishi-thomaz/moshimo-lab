import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #225 ワイルド・スピード SKY MISSION（映画・アメリカ・2015年・138分。Netflix・U-NEXT・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/wairudosupido-sky-mission（定額：Amazon Prime Video・Hulu・Netflix・U-NEXT）と
//   Filmarks の作品ページの配信欄（U-NEXT・TELASA・Hulu・Netflix 見放題）で2026/12/12確認。
//   Filmarks 4.2・レビュー105,684件 filmarks.com/movies/60235（上映日 2015年04月17日・138分））
// 確かめた事実（2026/12/12）：
//   ・Filmarks のあらすじ：前作で戦った男の兄で、一国の軍隊と変わらないほどの戦闘力を持つシリーズ史上最強の敵が、東京で仲間を襲撃。
//     弟の仇を討つべく主人公たちの前に立ちふさがる。元・特殊部隊の暗殺者。最速メンバーは最後の戦いに挑む
//   ・ja.wikipedia.org ワイルド・スピード SKY MISSION：2015年のアメリカのアクション映画。シリーズの第7作目。敵は仲間を事故に見せかけて殺害し、
//     主人公の自宅に爆弾を送り届けて家を吹き飛ばす。山中の車両部隊へ空からの急襲をかける。高層ビル2棟を車で飛び越える
// 構成（ヒント6段）：1 夜の交差点で、車が大破・事故じゃない、仲間が狙われた → 2 主人公は、車の腕で生きてきた男・仲間のことは、家族と呼ぶ
//   → 3 静かな家に、小包が届く・次の瞬間、家ごと吹き飛ぶ → 4 敵は、元特殊部隊の男・弟のかたきを、討ちに来た
//   → 5 2015年の、アメリカ映画・人気カーアクションの7作目 → 6 決め手：飛行機から、車ごと空へ・ビルからビルへ、車で飛び移る
// 結末・敵との決着・人物のその後は言わない。人物・街・車種の名前は出さない。俳優の顔・ポスター・ロゴ・実在の車のデザイン・有名な場面の構図
//   （輸送機から車が次々に落ちる場面・ビルの窓を突き破って飛ぶ場面・最後の別れ道）は使わない。人と車は汎用の3D、ナンバーや看板は文字なし
const S = quizStage({ bg: '#121722', floor: '#1e2028', fogNear: 30, fogFar: 160 });
const qs = S.scene;
const R = rng(22510);

const HERO = { skin: '#d8a888', hair: '#1a1410', shirt: '#2a2c30', pants: '#3a3a40', bald: true };
const PALS = [HERO, { skin: '#f0c8a8', hair: '#c8a060', shirt: '#6a8ab0', pants: '#3a3a48' }, { skin: '#e8c0a0', hair: '#2a1e18', shirt: '#8a3a3a', pants: '#2a2a30', long: true },
  { skin: '#8a5a3a', hair: '#1a1410', shirt: '#d8c060', pants: '#3a3a40' }, { skin: '#a8704a', hair: '#1a1410', shirt: '#3a6a4a', pants: '#2a2a30', bald: true }, { skin: '#f4d3b5', hair: '#3a2a20', shirt: '#e8e4dc', pants: '#4a4a60', long: true }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
const _r = new THREE.Vector3();
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
// 汎用のクーペ（実在の車種ではない形）
function car(color, lights = true) { const g = new THREE.Group(); const b = box(1.9, 0.62, 4.3, mat(color)); b.position.y = 0.52; g.add(b);
  const c = box(1.6, 0.5, 1.9, mat(color)); c.position.set(0, 1.05, -0.3); g.add(c);
  const ws = box(1.5, 0.42, 0.04, gl('#7a98b8')); ws.position.set(0, 1.05, 0.66); ws.rotation.x = -0.5; g.add(ws);
  for (const a of [-1, 1]) for (const z of [-1, 1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 14), mat('#121212')); wh.rotation.z = Math.PI / 2; wh.position.set(a * 0.92, 0.34, z * 1.4); g.add(wh); }
  if (lights) for (const k of [-1, 1]) { const h = box(0.36, 0.14, 0.04, gl('#fff6d0')); h.position.set(k * 0.62, 0.62, 2.16); g.add(h); const t = box(0.36, 0.12, 0.04, gl('#ff3030')); t.position.set(k * 0.62, 0.66, -2.16); g.add(t); }
  qs.add(g); return g; }

// ---------- 1段目. 夜の交差点（x=20）。青い車が交差点に入る → 横から黒い車がぶつかり、閃光 → 炎を上げる車 ----------
const AX = 20;
{ const g = box(60, 0.04, 60, mat('#24262e')); g.position.set(AX, 0.02, -10); qs.add(g);
  const r1 = box(8, 0.02, 60, mat('#30323a')); r1.position.set(AX, 0.04, -10); qs.add(r1); const r2 = box(60, 0.02, 8, mat('#30323a')); r2.position.set(AX, 0.045, -10); qs.add(r2);
  for (let i = 0; i < 6; i++) { const z = box(0.6, 0.02, 2.4, gl('#d8d8d0')); z.position.set(AX - 3 + i * 1.2, 0.06, -4.6); qs.add(z); }
  for (let i = 0; i < 12; i++) { const h = 8 + R() * 18; const b = box(6, h, 6, mat(['#2a2e3a', '#323646', '#262a36'][i % 3])); const sx = i % 4 < 2 ? -1 : 1, sz = i % 2 ? -1 : 1;
    b.position.set(AX + sx * (9 + (i % 3) * 7), h / 2, -10 + sz * (9 + Math.floor(i / 4) * 7)); qs.add(b);
    for (let k = 0; k < 6; k++) { const w = box(0.8, 0.5, 0.04, gl(['#ff60a0', '#40c8ff', '#ffd060', '#f0f0e0'][(i + k) % 4])); w.position.set(b.position.x - 1.8 + (k % 3) * 1.8, 2 + Math.floor(k / 3) * 3 + R() * 2, b.position.z + 3.02 * (sz < 0 ? 1 : -1)); qs.add(w); } } }
const CAR1 = car('#2a5ab0'); const HIT1 = car('#1a1a1e');
const HB1 = [CAR1, HIT1].map(c => { const l = new THREE.SpotLight('#fff2c8', 40, 30, 0.45, 0.5, 1.2); l.position.set(0, 0.7, 2.3); l.target.position.set(0, 0, 12); c.add(l); c.add(l.target); return l; });
const FLASH1 = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), gl('#ffd080', 0.85)); qs.add(FLASH1);
const FIRE1 = []; for (let i = 0; i < 10; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.3 + R() * 0.3, 1 + R(), 8), gl(i % 2 ? '#ff7a20' : '#ffc040', 0.85)); f.userData = { x: (R() - 0.5) * 1.6, z: (R() - 0.5) * 3, p: R() }; qs.add(f); FIRE1.push(f); }
const FL1 = new THREE.PointLight('#ff8a30', 0, 30); qs.add(FL1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tCrash = tag('夜の交差点で、車が大破', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tCrash);
const tTarget = tag('事故じゃない。仲間が狙われた', { size: 40, w: 960, bg: '#e24050', sx: 2.1 }); qs.add(tTarget);

// ---------- 2段目. ガレージ（x=100）。持ち上げた車の下で工具を回す男 → 夜の裏庭、長いテーブルを囲む仲間 ----------
const BX = 100;
room(BX, 10, 8, '#5a5650', '#3a3834', -5.4);
{ for (let i = 0; i < 3; i++) { const l = box(1.6, 0.06, 0.3, gl('#f8f0d8')); l.position.set(BX - 3 + i * 3, 4.9, -2); qs.add(l); }
  const bench = box(3, 0.9, 0.8, mat('#6a4a2a')); bench.position.set(BX + 3.2, 0.45, -4.8); qs.add(bench);
  for (let i = 0; i < 8; i++) { const tl = box(0.06, 0.4, 0.02, mat('#a8acb4')); tl.position.set(BX + 2.2 + i * 0.28, 2.2, -5.28); qs.add(tl); }
  for (const s of [-1, 1]) { const p = box(0.2, 2.4, 0.2, mat('#b8302a')); p.position.set(BX - 1 + s * 1.3, 1.2, -2.6); qs.add(p); } }
const CAR2 = car('#2a2c30', false); CAR2.position.set(BX - 1, 1.3, -2.6); CAR2.rotation.y = Math.PI / 2;
const MECH2 = person(HERO, BX - 0.2, -1.4, Math.PI * 0.85);
const WRENCH2 = box(0.06, 0.06, 0.4, mat('#c8ccd4')); WRENCH2.position.set(0.05, -0.62, 0.2); MECH2.userData.arms[1].add(WRENCH2);
const GL2 = new THREE.PointLight('#ffe0b0', 3, 9); GL2.position.set(BX, 3.6, -1); qs.add(GL2);
const YARDX = BX + 40;
{ const g = box(30, 0.04, 30, mat('#3a5a34')); g.position.set(YARDX, 0.02, -6); qs.add(g); const tb = box(4.4, 0.1, 1.2, mat('#8a6a4a')); tb.position.set(YARDX, 0.8, -4); qs.add(tb);
  for (const s of [-1, 1]) for (const z of [-1, 1]) { const l = box(0.1, 0.8, 0.1, mat('#6a4a2a')); l.position.set(YARDX + s * 2, 0.4, -4 + z * 0.5); qs.add(l); }
  for (let i = 0; i < 8; i++) { const c = box(0.14, 0.2, 0.14, gl(['#e8c060', '#c84a3a', '#e8e4dc'][i % 3])); c.position.set(YARDX - 1.8 + i * 0.5, 0.95, -4 + (i % 2 ? 0.2 : -0.2)); qs.add(c); }
  const fence = box(14, 1.6, 0.1, mat('#8a7a64')); fence.position.set(YARDX, 0.8, -8); qs.add(fence);
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), gl('#ffd890')); b.position.set(YARDX - 4 + i, 2.6 - Math.sin(i / 8 * Math.PI) * 0.4, -5.4); qs.add(b); } }
const FAM2 = PALS.map((o, i) => { const left = i < 3; const p = person(o, YARDX - 1.4 + (i % 3) * 1.4, left ? -4.9 : -3.1, left ? 0 : Math.PI); p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = -0.38; return p; });
const YL2 = new THREE.PointLight('#ffd890', 2.4, 10); YL2.position.set(YARDX, 3, -4); qs.add(YL2);
const tHero = tag('主人公は、車の腕で生きてきた男', { size: 40, w: 980, bg: '#14161c', sx: 2.15 }); qs.add(tHero);
const tFamily = tag('仲間のことは、家族と呼ぶ', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tFamily);

// ---------- 3段目. 昼の静かな住宅街（x=180）。玄関先に小さな箱 → 白い閃光と煙、家が崩れる ----------
const CX = 180;
{ const g = box(50, 0.04, 40, mat('#5a8a4a')); g.position.set(CX, 0.02, -8); qs.add(g); const rd = box(50, 0.03, 4, mat('#5a5c64')); rd.position.set(CX, 0.04, 4); qs.add(rd);
  const walk = box(1.4, 0.04, 6, mat('#b8b0a0')); walk.position.set(CX, 0.05, -1); qs.add(walk);
  for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 10), mat('#3a6a3a')); t.position.set(CX + (i < 2 ? -8 : 8) + (i % 2) * 2, 2.6, -6 - (i % 2) * 3); qs.add(t); const tr = box(0.3, 1.6, 0.3, mat('#5a3a24')); tr.position.set(t.position.x, 0.8, t.position.z); qs.add(tr); } }
const HOUSE3 = new THREE.Group(); { const b = box(8, 4, 6, mat('#e8dcc4')); b.position.y = 2; HOUSE3.add(b); const rf = new THREE.Mesh(new THREE.ConeGeometry(6, 2.4, 4), mat('#6a3a2a')); rf.rotation.y = Math.PI / 4; rf.scale.z = 0.8; rf.position.y = 5.2; HOUSE3.add(rf);
  const dr = box(1.1, 2.1, 0.06, mat('#5a3a24')); dr.position.set(0, 1.05, 3.02); HOUSE3.add(dr); for (const s of [-1, 1]) { const w = box(1.4, 1.1, 0.06, gl('#c8e0f0')); w.position.set(s * 2.6, 2.3, 3.02); HOUSE3.add(w); } } HOUSE3.position.set(CX, 0, -7); qs.add(HOUSE3);
const PKG3 = box(0.5, 0.36, 0.4, mat('#b88a50')); PKG3.position.set(CX + 0.2, 0.22, -3.6); qs.add(PKG3); const TAPE3 = box(0.52, 0.04, 0.08, mat('#8a6a3a')); TAPE3.position.set(CX + 0.2, 0.41, -3.6); qs.add(TAPE3);
const BOOM3 = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), gl('#fff0c0', 0.9)); BOOM3.position.set(CX, 2.4, -4); qs.add(BOOM3);
const SMK3 = []; for (let i = 0; i < 16; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.9 + R() * 0.9, 10, 8), gl('#4a4a50', 0.8)); s.userData = { a: R() * 6.28, v: 0.5 + R() * 0.7, h: R() }; qs.add(s); SMK3.push(s); }
const DEB3 = []; for (let i = 0; i < 14; i++) { const d = box(0.3 + R() * 0.5, 0.1, 0.3 + R() * 0.4, mat(['#e8dcc4', '#6a3a2a', '#5a3a24'][i % 3])); d.userData = { a: R() * 6.28, v: 2 + R() * 3, up: 3 + R() * 4 }; qs.add(d); DEB3.push(d); }
const BL3 = new THREE.PointLight('#ffb050', 0, 40); BL3.position.set(CX, 3, -2); qs.add(BL3);
const tParcel = tag('静かな家に、小包が届く', { size: 46, w: 880, bg: '#14161c', sx: 1.95 }); qs.add(tParcel);
const tBlast = tag('次の瞬間、家ごと吹き飛ぶ', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tBlast);

// ---------- 4段目. 暗い倉庫（x=260）。壁の写真に赤い印が増えていく、背を向けた黒いコートの男 → 雨の路地で、こちらへ歩いてくる ----------
const DX = 260;
room(DX, 10, 8, '#2e3036', '#1e1e22', -5.4);
const PHOTOS4 = []; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); const b = box(0.8, 1.0, 0.02, mat('#e8e4dc')); g.add(b); const f = box(0.5, 0.5, 0.02, mat(['#c8a888', '#8a5a3a', '#e0c0a0'][i % 3])); f.position.set(0, 0.12, 0.012); g.add(f);
  const x1 = box(0.9, 0.08, 0.02, gl('#e02020')), x2 = x1.clone(); x1.rotation.z = 0.8; x2.rotation.z = -0.8; x1.position.z = x2.position.z = 0.03; g.add(x1, x2); g.userData.x = [x1, x2];
  g.position.set(DX - 2.8 + (i % 3) * 1.4, 2.6 + Math.floor(i / 3) * 1.3 - 0.6, -5.28); qs.add(g); PHOTOS4.push(g); }
const STR4 = []; for (let i = 0; i < 5; i++) { const s = box(1.4, 0.02, 0.02, gl('#e02020')); s.position.set(DX - 2.1 + (i % 2) * 1.4, 2.6 + (i < 2 ? 0.7 : -0.6), -5.25); s.rotation.z = (i % 2 ? -0.3 : 0.3); qs.add(s); STR4.push(s); }
const COAT = { skin: '#e8c0a0', hair: '#2a2420', shirt: '#14161c', pants: '#14161c' };
const ENEMY4 = person(COAT, DX + 0.6, -2.6, Math.PI); { const c = box(0.56, 0.9, 0.32, mat('#14161c')); c.position.y = 0.9; ENEMY4.add(c); }
const LAMP4 = new THREE.SpotLight('#f0e0c0', 30, 14, 0.5, 0.6, 1.2); LAMP4.position.set(DX - 1, 4.8, -2); LAMP4.target.position.set(DX - 1.4, 2.2, -5.3); qs.add(LAMP4); qs.add(LAMP4.target);
const ALLEYX = DX + 40;
{ const g = box(10, 0.04, 40, mat('#1a1c22')); g.position.set(ALLEYX, 0.02, -10); qs.add(g);
  for (const s of [-1, 1]) { const w = box(0.4, 10, 40, mat('#2a2c34')); w.position.set(ALLEYX + s * 3, 5, -10); qs.add(w); for (let i = 0; i < 6; i++) { const l = box(0.06, 0.6, 0.9, gl('#ffc870')); l.position.set(ALLEYX + s * 2.78, 3 + (i % 2) * 2, -2 - i * 4); qs.add(l); } }
  for (let i = 0; i < 4; i++) { const p = box(1.2, 0.01, 0.8, gl('#3a4a6a', 0.6)); p.position.set(ALLEYX - 1 + (i % 2) * 1.6, 0.05, -1 - i * 2.5); qs.add(p); } }
const ENEMY4B = person(COAT, ALLEYX, -8, 0); { const c = box(0.56, 0.9, 0.32, mat('#14161c')); c.position.y = 0.9; ENEMY4B.add(c); }
const RAIN4 = []; for (let i = 0; i < 70; i++) { const r = box(0.012, 0.3, 0.012, gl('#a8b8d8', 0.6)); r.userData = { x: (R() - 0.5) * 5, z: -R() * 14, p: R() }; qs.add(r); RAIN4.push(r); }
const tEnemy = tag('敵は、元特殊部隊の男', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tEnemy);
const tRevenge = tag('弟のかたきを、討ちに来た', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tRevenge);

// ---------- 5段目. テレビ（x=340）2015 → 棚に並ぶ7台のミニカー、最後の1台にスポット ----------
const EX = 340;
room(EX, 10, 8, '#d0c4b0', '#5a4434', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX - 1.6, 0.25, -4.8); qs.add(tvb); const shelf = box(3.6, 0.1, 0.6, mat('#8a6a4a')); shelf.position.set(EX + 2.2, 1.4, -5.0); qs.add(shelf); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX - 1.6, 1.25, -4.9); qs.add(TV5);
const MINI5 = []; const MC = ['#c8302a', '#e8a020', '#2a6ab0', '#3a8a4a', '#e8e4dc', '#6a3a8a', '#2a2c30'];
for (let i = 0; i < 7; i++) { const g = new THREE.Group(); const b = box(0.2, 0.08, 0.42, mat(MC[i])); b.position.y = 0.06; g.add(b); const c = box(0.17, 0.07, 0.2, mat(MC[i])); c.position.set(0, 0.13, -0.03); g.add(c);
  for (const a of [-1, 1]) for (const z of [-1, 1]) { const w = box(0.03, 0.06, 0.06, mat('#121212')); w.position.set(a * 0.1, 0.03, z * 0.13); g.add(w); }
  g.position.set(EX + 0.7 + i * 0.5, 1.45, -5.0); g.rotation.y = 0.5; qs.add(g); MINI5.push(g); }
const VIEW5 = person({ skin: '#f4d3b5', hair: '#3a2a20', shirt: '#6a8ab0', pants: '#5a5a6a' }, EX - 1.6, -1.2, Math.PI); VIEW5.userData.legs.forEach(l => l.rotation.x = -1.5); VIEW5.position.y = -0.42;
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX - 1.6, 1.3, -3.8); qs.add(L5);
const SP5 = new THREE.SpotLight('#ffe8a0', 0, 6, 0.3, 0.5, 1); SP5.position.set(EX + 3.7, 3.2, -3.6); SP5.target.position.set(EX + 3.7, 1.45, -5); qs.add(SP5); qs.add(SP5.target);
const N15 = tag('2015', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N15);
const t2015 = tag('2015年の、アメリカ映画', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2015);
const tSeventh = tag('人気カーアクションの、7作目', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tSeventh);

// ---------- 6段目. 決め手（x=420）。輸送機の中、開いていく後ろの扉の向こうに青空と雲、背中にパラシュートの袋を積んだ車 → 夕暮れの砂の街、並んで立つ2本の高層ビルを下から見上げる ----------
const FX = 420;
{ const fl = box(5, 0.1, 14, mat('#5a5e66')); fl.position.set(FX, 0.05, -4); qs.add(fl);
  for (const s of [-1, 1]) { const w = box(0.2, 4, 14, mat('#6a6e76')); w.position.set(FX + s * 2.5, 2, -4); qs.add(w); for (let i = 0; i < 6; i++) { const rb = box(0.1, 4, 0.2, mat('#4a4e56')); rb.position.set(FX + s * 2.38, 2, -10 + i * 2.4); qs.add(rb); } }
  const ce = box(5, 0.2, 14, mat('#4a4e56')); ce.position.set(FX, 4, -4); qs.add(ce);
  for (let i = 0; i < 5; i++) { const l = box(0.3, 0.06, 0.3, gl('#ff4030')); l.position.set(FX + (i % 2 ? 2.2 : -2.2), 3.6, -9 + i * 2.6); qs.add(l); } }
const SKY6 = box(5, 4, 0.1, gl('#7ab8f0')); SKY6.position.set(FX, 2, 3.4); qs.add(SKY6);
const CLOUD6 = []; for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.5 + R() * 0.4, 10, 8), gl('#ffffff', 0.9)); c.position.set(FX - 2 + R() * 4, 0.6 + R() * 2.4, 3.3); c.scale.z = 0.1; qs.add(c); CLOUD6.push(c); }
const DOOR6 = box(5, 4.2, 0.2, mat('#5a5e66')); qs.add(DOOR6);
const CAR6 = car('#c8a020'); CAR6.position.set(FX, 0.1, -3); CAR6.rotation.y = Math.PI;
const CHUTE6 = box(1.0, 0.5, 0.8, mat('#3a5a3a')); CHUTE6.position.set(FX, 1.55, -3.6); qs.add(CHUTE6);
const RED6 = new THREE.PointLight('#ff4030', 0, 10); RED6.position.set(FX, 3.4, -4); qs.add(RED6);
const TWINX = FX + 40;
{ const g = box(90, 0.04, 60, mat('#c8a878')); g.position.set(TWINX, 0.02, -24); qs.add(g);
  const glass = new THREE.MeshStandardMaterial({ color: '#8aa8c8', metalness: 0.6, roughness: 0.25 });
  for (const s of [-1, 1]) { const t = box(6, 70 + (s > 0 ? 8 : 0), 6, glass); t.position.set(TWINX + s * 6, (70 + (s > 0 ? 8 : 0)) / 2, -36); t.rotation.y = s * 0.2; qs.add(t);
    const top = box(6.4, 1.2, 6.4, mat('#d8e0e8')); top.position.set(TWINX + s * 6, 70 + (s > 0 ? 8 : 0), -36); top.rotation.y = s * 0.2; qs.add(top); }
  for (let i = 0; i < 8; i++) { const h = 6 + R() * 12; const b = box(5, h, 5, mat(['#c8b898', '#b8a888', '#d8c8a8'][i % 3])); b.position.set(TWINX - 26 + i * 7.4, h / 2, -20 - (i % 3) * 4); qs.add(b); }
  for (let i = 0; i < 6; i++) { const p = box(0.3, 4, 0.3, mat('#6a5a3a')); p.position.set(TWINX - 8 + i * 3.2, 2, -10); qs.add(p); const lf = new THREE.Mesh(new THREE.ConeGeometry(1.0, 0.6, 6), mat('#4a7a3a')); lf.position.set(TWINX - 8 + i * 3.2, 4.1, -10); qs.add(lf); } }
const tPlane = tag('飛行機から、車ごと空へ', { size: 46, w: 880, bg: '#14161c', sx: 1.95 }); qs.add(tPlane);
const tJump = tag('ビルからビルへ、車で飛び移る', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tJump);

// ---------- shots ----------
const ALL = [tCrash, tTarget, tHero, tFamily, tParcel, tBlast, tEnemy, tRevenge, t2015, tSeventh, tPlane, tJump, Q1, N15];
function base() { S.reset(); ALL.forEach(x => x.visible = false); FL1.intensity = 0; BL3.intensity = 0; SP5.intensity = 0; RED6.intensity = 0; }

function shotCrash(t, quiz = 0) { // 1段目 0〜9：夜の交差点で、車が大破。事故じゃない。仲間が狙われた（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -10); S.hemi.intensity = 0.5; S.key.intensity = 0.25; S.darken(0.8, '#04060e');
  const k = quiz ? 6.0 : t;
  // 青い車は奥から交差点へ、黒い車は右から。2.0秒でぶつかる
  const hitT = 2.0;
  const zc = k < hitT ? lerp(-14, -10, k / hitT) : -10 + Math.min((k - hitT) * 1.2, 1.6);
  const xs = k < hitT ? 0 : -Math.min((k - hitT) * 2.2, 2.6);
  CAR1.position.set(AX - 1.8 + xs, 0, zc); CAR1.rotation.set(0, k < hitT ? 0 : Math.min((k - hitT) * 1.4, 1.1), k < hitT ? 0 : Math.min((k - hitT) * 0.4, 0.35));
  HIT1.position.set(k < hitT ? lerp(AX + 3.6, AX + 0.4, k / hitT) : AX + 0.4 - Math.min((k - hitT) * 1.2, 1.2), 0, -10.2); HIT1.rotation.y = -Math.PI / 2;
  const f = clamp((k - hitT) / 0.3); FLASH1.visible = k > hitT && k < hitT + 1.2; FLASH1.position.set(AX - 1.0, 1.0, -10); FLASH1.scale.setScalar(0.4 + f * 2.6); FLASH1.material.opacity = 0.9 * (1 - clamp((k - hitT - 0.3) / 0.9));
  const burn = k > hitT + 0.4; FIRE1.forEach(fl => { fl.visible = burn; const d = fl.userData; const s = 0.5 + Math.sin(k * 12 + d.p * 6) * 0.15; fl.scale.set(s, s, s); fl.position.set(CAR1.position.x + d.x * 0.7, 1.1 + d.p * 0.3, CAR1.position.z + d.z * 0.5); });
  FL1.intensity = k > hitT ? (k < hitT + 0.5 ? 40 : 10 + Math.sin(k * 14) * 3) : 0; FL1.position.set(CAR1.position.x, 2.5, CAR1.position.z + 1);
  if (k < 4.4) { const u = ease(clamp(k / 4.4)); look(AX + lerp(-3.4, -3.0, u), lerp(4.2, 3.8, u), lerp(0.4, -0.8, u), AX - 0.8, 0.4, -12.5, 50); }
  else { const v = ease(clamp((k - 4.4) / 4.6)); look(AX + lerp(-1.0, -0.4, v), lerp(2.2, 1.9, v), lerp(-2.4, -3.4, v), CAR1.position.x, 0.9, CAR1.position.z, 54); }
  pin(Q1, 0.25, 3.4, 0.55); Q1.userData.pop(quiz ? 1 : (k > 2.4 && k < 4.4 ? (k - 2.4) / 0.3 : 0));
  pin(tCrash, 1.05); pin(tTarget, 1.05);
  if (!quiz) { tCrash.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tCrash.visible = false; tTarget.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotHero(t) { // 2段目 9〜17：主人公は、車の腕で生きてきた男。仲間のことは、家族と呼ぶ
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -3); S.hemi.intensity = 0.8; S.key.intensity = 0.5;
    MECH2.userData.arms[1].rotation.x = -2.0 + Math.sin(t * 6) * 0.35; MECH2.userData.arms[0].rotation.x = -1.6; MECH2.userData.head.rotation.x = -0.4;
    const u = ease(t / 4.3); look(BX + lerp(2.6, 1.8, u), lerp(1.6, 1.5, u), lerp(1.8, 1.0, u), BX - 0.6, 1.4, -2.2, 56); }
  else { const c = t - 4.3; S.aim(YARDX, -4); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.75, '#0a0c18');
    FAM2.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(c * 1.4 + i) * 0.4; p.userData.arms[i % 2].rotation.x = -0.8 + Math.sin(c * 2 + i) * 0.3; });
    const v = ease(clamp(c / 3.7)); look(YARDX + lerp(3.6, 3.0, v), lerp(2.6, 2.3, v), lerp(0.4, -0.4, v), YARDX, 1.0, -4, 56); }
  pin(tHero, 1.05); pin(tFamily, 1.05);
  tHero.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tHero.visible = false; tFamily.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotParcel(t) { // 3段目 17〜25：静かな家に、小包が届く。次の瞬間、家ごと吹き飛ぶ
  base(); lift(0); S.aim(CX, -5); S.hemi.intensity = 1.1; S.key.intensity = 1.0; qs.background.set('#a8c8e8'); qs.fog.color.set('#a8c8e8');
  const boomT = 4.3, b = t - boomT;
  HOUSE3.visible = true; HOUSE3.scale.y = b > 0.3 ? Math.max(0.35, 1 - (b - 0.3) * 0.5) : 1; HOUSE3.rotation.z = b > 0.3 ? Math.min((b - 0.3) * 0.04, 0.06) : 0;
  PKG3.visible = TAPE3.visible = b < 0;
  BOOM3.visible = b > 0 && b < 1.6; BOOM3.scale.setScalar(0.5 + clamp(b / 0.4) * 5); BOOM3.material.opacity = 0.9 * (1 - clamp((b - 0.4) / 1.2));
  BL3.intensity = b > 0 ? 50 * (1 - clamp(b / 2)) + 4 : 0;
  SMK3.forEach(s => { s.visible = b > 0.2; const d = s.userData; const r = 1 + b * d.v * 1.5; s.position.set(CX + Math.cos(d.a) * r, 1.5 + b * d.v + d.h * 3, -6 + Math.sin(d.a) * r * 0.6); });
  DEB3.forEach(d => { d.visible = b > 0 && b < 3; const u = d.userData; const tt = Math.max(0, b); d.position.set(CX + Math.cos(u.a) * u.v * tt, Math.max(0.1, 2 + u.up * tt - 4.9 * tt * tt), -5 + Math.sin(u.a) * u.v * tt * 0.6); d.rotation.set(tt * 4, tt * 3, 0); });
  if (b < 0) { qs.background.set('#a8c8e8'); const u = ease(t / boomT); look(CX + lerp(1.4, 0.9, u), lerp(1.2, 1.0, u), lerp(-0.4, -1.4, u), CX + 0.2, 0.4, -3.6, 54); }
  else { S.darken(0.3, '#3a2a20'); const v = ease(clamp(b / 3.7)); look(CX + lerp(5, 6, v), lerp(2.2, 2.6, v), lerp(9, 11, v), CX, 2.6, -6, 56); }
  pin(tParcel, 1.05); pin(tBlast, 1.05);
  tParcel.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tParcel.visible = false; tBlast.userData.pop((t - 4.5) / 0.35);
  return qs;
}
function shotEnemy(t) { // 4段目 25〜33：敵は、元特殊部隊の男。弟のかたきを、討ちに来た
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -3); S.hemi.intensity = 0.3; S.key.intensity = 0.15; S.darken(0.9, '#02030a');
    PHOTOS4.forEach((g, i) => g.userData.x.forEach(x => x.visible = t > 0.8 + i * 0.5));
    ENEMY4.userData.head.rotation.y = Math.sin(t * 0.8) * 0.2;
    const u = ease(t / 4.3); look(DX + lerp(2.2, 1.6, u), lerp(1.9, 1.8, u), lerp(0.6, -0.2, u), DX - 0.6, 2.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(ALLEYX, -6); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.85, '#04060e');
    ENEMY4B.position.z = -8 + c * 0.9; poseWalk(ENEMY4B, c * 4.2, 0.6);
    RAIN4.forEach(r => { const u = (c * 1.6 + r.userData.p) % 1; r.position.set(ALLEYX + r.userData.x, 4.4 - u * 4.4, r.userData.z); });
    const v = ease(clamp(c / 3.7)); look(ALLEYX + lerp(0.6, 0.4, v), lerp(0.9, 1.0, v), ENEMY4B.position.z + lerp(4.2, 3.0, v), ALLEYX, 1.4, ENEMY4B.position.z, 56); }
  pin(tEnemy, 1.05); pin(tRevenge, 1.05);
  tEnemy.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tEnemy.visible = false; tRevenge.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2015年の、アメリカ映画。人気カーアクションの、7作目
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
  TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.5, 0.55 + Math.sin(t * 3.1) * 0.06);
  N15.position.set(EX - 1.6, 1.3, -4.6); N15.userData.pop((t - 1.0) / 0.3); if (t > 4.3) N15.visible = false;
  MINI5.forEach((m, i) => { m.visible = t > 4.3 + i * 0.25; }); SP5.intensity = t > 4.3 + 6 * 0.25 + 0.2 ? 30 : 0;
  if (t < 4.3) { const u = ease(t / 4.3); look(EX + lerp(0.2, 0.0, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX - 1.4, 1.1, -4.6, 58); }
  else { const v = ease(clamp((t - 4.3) / 4.7)); look(EX + lerp(2.0, 2.2, v), lerp(2.2, 2.05, v), lerp(-1.2, -1.8, v), EX + 2.2, 1.5, -5.0, 56); }
  pin(t2015, 1.05); pin(tSeventh, 1.05);
  t2015.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2015.visible = false; tSeventh.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotKey(t) { // 6段目 42〜49（決め手）：飛行機から、車ごと空へ。ビルからビルへ、車で飛び移る
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -3); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.6, '#0a0c14'); RED6.intensity = 4;
    const o = ease(clamp(t / 2.4)); DOOR6.position.set(FX, 2 + o * 0.2, 3.3 - o * 0.1); DOOR6.rotation.x = -o * 1.35; DOOR6.position.z = 3.3 + Math.sin(o * 1.35) * 2.1; DOOR6.position.y = 4 - Math.cos(o * 1.35) * 2.1;
    CLOUD6.forEach((c, i) => { c.position.x = FX - 2.4 + ((t * 0.8 + i * 0.8) % 4.8); });
    const u = ease(t / 3.4); look(FX + lerp(1.6, 1.2, u), lerp(3.4, 3.2, u), lerp(-9.6, -9.2, u), FX, 1.4, 1.5, 60); }
  else { const c = t - 3.4; S.aim(TWINX, -30); S.hemi.intensity = 1.1; S.key.intensity = 1.0; qs.background.set('#e8a870'); qs.fog.color.set('#e8a870'); qs.fog.far = 400;
    const v = ease(clamp(c / 3.6)); look(TWINX + lerp(1.2, 0.6, v), lerp(1.4, 1.2, v), lerp(4.0, 3.0, v), TWINX, lerp(30, 62, v), -36, 66); }
  pin(tPlane, 1.05); pin(tJump, 1.05);
  if (!late) tPlane.userData.pop((t - 0.3) / 0.35); else tJump.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（交差点の事故に戻る）
  shotCrash(6.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotCrash(t, 0) },
  { a: 9, b: 17, f: shotHero },
  { a: 17, b: 25, f: shotParcel },
  { a: 25, b: 33, f: shotEnemy },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotKey },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '夜の交差点で、<br>車が大破。'],
  [4.6, 9.0, '事故じゃない。<br>仲間が狙われた。'],
  [9.2, 13.2, '主人公は、<br>車の腕で生きてきた男。'],
  [13.2, 17.0, '仲間のことは、<br>家族と呼ぶ。'],
  [17.2, 21.3, '静かな家に、<br>小包が届く。'],
  [21.3, 25.0, '次の瞬間、<br>家ごと吹き飛ぶ。'],
  [25.2, 29.0, '敵は、<br>元特殊部隊の男。'],
  [29.0, 33.0, '弟のかたきを、<br>討ちに来た。'],
  [33.2, 37.4, '2015年の、<br>アメリカ映画。'],
  [37.4, 41.8, '人気カーアクションの、<br>7作目。'],
  [42.2, 45.6, '飛行機から、<br>車ごと空へ。'],
  [45.6, 49.0, 'ビルからビルへ、<br>車で飛び移る。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、ワイルド・スピード<br>スカイ・ミッション。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q225', v2: true, answer: 'ワイルド・スピード SKY MISSION',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 22510,
    hits: [4.6, 13.2, 21.3, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.1, 2.0, 4.6, 9.4, 13.4, 17.4, 21.3, 25.6, 29.4, 37.6, 42.4, 46.0, 56.4],
    sfx: [[0.1, 'drone', 0.4], [1.9, 'poof', 1.0], [4.4, 'whoosh'], [4.8, 'alarm', 0.3], [9.0, 'whoosh'], [9.6, 'meter', 0.3], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.3, 'poof', 1.0], [25.0, 'whoosh'], [25.8, 'buzz', 0.3], [29.4, 'whoosh'], [33.0, 'whoosh'], [37.6, 'meter', 0.4], [42.0, 'whoosh'], [42.6, 'drone', 0.5], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ワイルド・スピード': 'ワイルド・スピード', 'スカイ・ミッション': 'スカイ・ミッション', '夜の交差点': 'よるのこうさてん', '車が大破': 'くるまがたいは', '事故じゃない': 'じこじゃない', '仲間が狙われた': 'なかまがねらわれた', '主人公': 'しゅじんこう', '車の腕で生きてきた男': 'くるまのうでで いきてきたおとこ', '仲間のことは': 'なかまのことは', '家族と呼ぶ': 'かぞくとよぶ', '静かな家': 'しずかないえ', '小包が届く': 'こづつみがとどく', '次の瞬間': 'つぎのしゅんかん', '家ごと吹き飛ぶ': 'いえごとふきとぶ', '敵は': 'てきは', '元特殊部隊の男': 'もととくしゅぶたいのおとこ', '弟のかたき': 'おとうとのかたき', '討ちに来た': 'うちにきた', '2015年': 'にせんじゅうごねん', 'アメリカ映画': 'アメリカえいが', '人気カーアクション': 'にんきカーアクション', '7作目': 'ななさくめ', '飛行機から': 'ひこうきから', '車ごと空へ': 'くるまごとそらへ', 'ビルからビルへ': 'ビルからビルへ', '車で飛び移る': 'くるまでとびうつる', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n夜の交差点で、車が大破。事故じゃない。仲間が狙われた。そして静かな家に、小包が届く。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'U-NEXT', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'ワイルド・<br>スピード<span style="display:block;font-size:76px;margin-top:12px">SKY MISSION</span>', info: 'Netflix・U-NEXT｜映画・138分', answerSize: 112 });
