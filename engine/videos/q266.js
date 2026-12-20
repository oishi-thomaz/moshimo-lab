import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #266 ナイトメアー・ビフォア・クリスマス（アニメ映画・アメリカ・1993年／日本公開1994年10月15日・76分。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/naitomeabihuoakurisumasu（定額：Disney Plus）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/16716/vod（ディズニープラス 見放題）で2026/12/20確認。
//   Filmarks 3.9・レビュー86,931件 filmarks.com/movies/16716）
// 確かめた事実（2026/12/20）：
//   ・Filmarks の作品ページのあらすじ：ティム・バートン監督がおくるストップ・モーションと最新デジタル映像技法を取り入れたミュージカル・アニメーション。
//     ハロウィンタウンの王様ジャックは、クリスマスタウンに迷い込んだことをきっかけにクリスマスに魅了される（上映日 1994年10月15日・アメリカ・76分・ファンタジー ファミリー アニメ）
//   ・ja.wikipedia.org ナイトメアー・ビフォア・クリスマス：1993年（米国）・1994年（日本）公開、76分、監督ヘンリー・セリック（原案ティム・バートン）、ストップモーション・アニメーション。
//     死者の町ハロウィン・タウンの住人は恐怖を楽しみながらハロウィンを祝う。町の王ジャックは毎年同じことの繰り返しに虚しさを感じていた。
//     森の奥で不思議な扉のついた木を見つけ、開けると雪と電飾に彩られた明るいクリスマス・タウンが広がる。心を奪われ、自分たちの手でクリスマスを作ろうと計画を始める
// 構成（ヒント6段）：1 森の奥の木に、小さな扉がある・開けると、まぶしい雪の町が広がる → 2 主人公は、背の高いやせっぽちの王様・毎年同じお祭りに、うんざりしている
//   → 3 住んでいるのは、おばけたちの町・みんな、人を怖がらせるのが大好き → 4 雪の町のお祭りに、すっかり夢中・自分たちの手で、あのお祭りをやろうとする
//   → 5 1993年の、アメリカの映画・人形を少しずつ動かして撮った、人形アニメ → 6 決め手：ハロウィンの町の王様が、クリスマスに出会う・タイトルは、クリスマスの前の悪夢
// 結末は言わない。登場人物の名前は出さない。キャラクターの見た目（骸骨の顔・縞のスーツ・幽霊の犬など）・ポスター・ロゴ・有名な場面の構図（渦巻きの丘など）は使わない。
//   王様は汎用の3Dの人（細長くした makePerson と王冠）、おばけは白い布の形、かぼちゃは汎用の形
const S = quizStage({ bg: '#1a1426', floor: '#2a2236', fogNear: 26, fogFar: 140 });
const qs = S.scene;
const R = rng(26610);

const KING = { skin: '#e8e4dc', hair: '#2a2a30', shirt: '#2a2a34', pants: '#2a2a34' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function king(x, z, ry = 0) { const p = person(KING, x, z, ry); p.scale.set(0.82, 1.3, 0.82);
  const cr = new THREE.Group(); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 10, 1, true), mat('#e8a020')); cr.add(band);
  for (let i = 0; i < 5; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 6), mat('#e8a020')); const a = i / 5 * Math.PI * 2; sp.position.set(Math.cos(a) * 0.19, 0.11, Math.sin(a) * 0.19); cr.add(sp); }
  cr.position.y = 0.6; p.userData.head.add(cr); return p; }
function pumpkin(r = 0.35, lit = true) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat('#e87a1a')); b.scale.y = 0.8; g.add(b);
  const st = box(0.06, 0.14, 0.06, mat('#3a5a2a')); st.position.y = r * 0.85; g.add(st);
  if (lit) { for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.08, 3), gl('#ffe060')); e.rotation.x = Math.PI / 2; e.position.set(s * r * 0.35, r * 0.15, r * 0.95); g.add(e); }
    const m = box(r * 0.8, 0.05, 0.04, gl('#ffe060')); m.position.set(0, -r * 0.22, r * 0.95); g.add(m); }
  qs.add(g); return g; }
function ghost(s = 1) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.9, 14, 1, true), gl('#f4f4ff', 0.88)); b.position.y = 0.2; g.add(b);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), gl('#f4f4ff', 0.92)); h.position.y = 0.62; g.add(h);
  for (const x of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), mat('#14141c')); e.position.set(x * 0.09, 0.66, 0.23); g.add(e); }
  g.scale.setScalar(s); qs.add(g); return g; }
function tree(h = 5, col = '#2a2030') { const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.45, h, 8), mat(col)); t.position.y = h / 2; g.add(t);
  for (let i = 0; i < 3; i++) { const br = box(0.12, 1.4, 0.12, mat(col)); br.position.set((i - 1) * 0.5, h - 0.3 - i * 0.6, 0); br.rotation.z = (i - 1) * 0.9 + 0.2; g.add(br); }
  qs.add(g); return g; }
function gift(c, s = 0.4) { const g = new THREE.Group(); const b = box(s, s, s, mat(c)); g.add(b); const r1 = box(s * 1.02, s * 1.02, s * 0.16, mat('#f4f4f4')); g.add(r1); const r2 = box(s * 0.16, s * 1.02, s * 1.02, mat('#f4f4f4')); g.add(r2); qs.add(g); return g; }
function xmasTree(h = 2.4) { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.9 - i * 0.22, h * 0.45, 12), mat('#2a8a4a')); c.position.y = 0.5 + i * h * 0.24; g.add(c); }
  const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), gl('#ffe060')); st.position.y = 0.5 + h * 0.72; g.add(st);
  const lights = []; for (let i = 0; i < 14; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), gl(['#ff4a4a', '#ffe060', '#4ab0ff'][i % 3])); const a = i * 1.7, y = 0.4 + (i / 14) * h * 0.65; const r = 0.85 * (1 - (y - 0.3) / (h * 0.9)); l.position.set(Math.cos(a) * r, y, Math.sin(a) * r); g.add(l); lights.push(l); }
  g.userData.lights = lights; qs.add(g); return g; }

// ---------- 1段目. 夜の森（x=20）。1本の木に、光が漏れる小さな扉 → 扉が開き、まぶしい光と雪 ----------
const AX = 20;
for (let i = 0; i < 12; i++) { const t = tree(4 + R() * 3); t.position.set(AX - 9 + i * 1.6 + R() * 0.6, 0, -6 - R() * 5); }
const DTREE = new THREE.Group(); { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.2, 6, 10), mat('#3a2a34')); t.position.y = 3; DTREE.add(t); }
DTREE.position.set(AX, 0, -4); qs.add(DTREE);
const DFRAME = box(0.7, 1.0, 0.06, mat('#6a4a2a')); DFRAME.position.set(AX, 0.75, -2.84); qs.add(DFRAME);
const DOOR1 = new THREE.Group(); { const d = box(0.6, 0.9, 0.05, mat('#8a5a2a')); d.position.x = 0.3; DOOR1.add(d); const k = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), mat('#e8c040')); k.position.set(0.5, 0, 0.04); DOOR1.add(k); }
DOOR1.position.set(AX - 0.3, 0.75, -2.8); qs.add(DOOR1);
const GLOW1 = box(0.56, 0.86, 0.02, gl('#fff4d0')); GLOW1.position.set(AX, 0.75, -2.83); qs.add(GLOW1);
const LIGHT1 = new THREE.PointLight('#fff0c0', 0, 8); LIGHT1.position.set(AX, 1, -2.2); qs.add(LIGHT1);
const SNOW1 = []; for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 4), gl('#ffffff')); s.userData.p = [R(), R(), R()]; qs.add(s); SNOW1.push(s); }
const MOON = new THREE.Mesh(new THREE.SphereGeometry(1.6, 20, 14), gl('#f4ecc8')); MOON.position.set(AX + 5, 9, -20); qs.add(MOON);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tDoor = tag('森の奥の木に、小さな扉がある', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tDoor);
const tSnow = tag('開けると、まぶしい雪の町が広がる', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tSnow);

// ---------- 2段目. 町の広場（x=100）、背の高いやせた王様が、かぼちゃの山の前でため息 → 同じ飾りが毎年くり返す（カレンダーの紙がめくれる） ----------
const BX = 100;
{ const g = box(20, 0.04, 14, mat('#3a3040')); g.position.set(BX, 0.02, -5); qs.add(g);
  for (let i = 0; i < 6; i++) { const h = 3 + R() * 3; const b = box(2, h, 2, mat(['#4a3a5a', '#3a3048'][i % 2])); b.position.set(BX - 7 + i * 2.8, h / 2, -11); b.rotation.z = (R() - 0.5) * 0.12; qs.add(b);
    const w = box(0.5, 0.6, 0.05, gl('#f0a030')); w.position.set(BX - 7 + i * 2.8, h * 0.6, -9.97); qs.add(w); } }
const KING2 = king(BX, -4, 0);
const PUMPS2 = []; for (let i = 0; i < 7; i++) { const p = pumpkin(0.3 + R() * 0.15); p.position.set(BX - 1.8 + (i % 4) * 1.2 + (i > 3 ? 0.6 : 0), 0.3 + (i > 3 ? 0.5 : 0), -5.6); PUMPS2.push(p); }
const SIGH2 = tag('はぁ…', { size: 54, w: 240, h: 110, bg: 'rgba(255,255,255,.9)', color: '#14161c', sx: 0.7 }); qs.add(SIGH2);
const CAL2 = []; for (let i = 0; i < 4; i++) { const c = box(1.2, 1.4, 0.04, mat('#f4ecd8')); qs.add(c); CAL2.push(c); }
const CALP2 = []; for (let i = 0; i < 4; i++) { const p = pumpkin(0.22, true); p.scale.setScalar(1); CALP2.push(p); }
const tKing = tag('主人公は、背の高いやせっぽちの王様', { size: 36, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tKing);
const tBored = tag('毎年同じお祭りに、うんざりしている', { size: 36, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tBored);

// ---------- 3段目. 紫の霧の町（x=180）、ふわふわ飛ぶおばけたちと光るかぼちゃ → 通りの角から、おばけが「わっ！」と飛び出す ----------
const CX = 180;
{ const g = box(24, 0.04, 16, mat('#2a2236')); g.position.set(CX, 0.02, -5); qs.add(g);
  for (let i = 0; i < 7; i++) { const h = 3 + R() * 4; const b = box(2.2, h, 2.2, mat(['#3a2e4a', '#2e2a3e', '#4a3a4a'][i % 3])); b.position.set(CX - 9 + i * 3, h / 2, -10); b.rotation.z = (R() - 0.5) * 0.18; qs.add(b);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.7, 1.6, 4), mat('#1e1a28')); roof.position.set(CX - 9 + i * 3, h + 0.8, -10); roof.rotation.y = Math.PI / 4; qs.add(roof); } }
const GHOSTS3 = []; for (let i = 0; i < 6; i++) { const g = ghost(0.8 + R() * 0.4); g.userData.p = [R() * 6, R()]; GHOSTS3.push(g); }
const PUMPS3 = []; for (let i = 0; i < 6; i++) { const p = pumpkin(0.28); p.position.set(CX - 5 + i * 2, 0.25, -4.5 + (i % 2) * 1.2); PUMPS3.push(p); }
const L3 = new THREE.PointLight('#b070ff', 2.0, 14); L3.position.set(CX, 3, -3); qs.add(L3);
const BOO3 = ghost(1.3); const VIC3 = person({ skin: '#e8c0a0', hair: '#3a2a1a', shirt: '#3a8a6a', pants: '#4a4a5a' }, CX + 30, -3, -Math.PI / 2);
{ const g = box(14, 0.04, 10, mat('#2a2236')); g.position.set(CX + 30, 0.02, -4); qs.add(g); const w = box(3, 5, 3, mat('#3a2e4a')); w.position.set(CX + 28, 2.5, -5); qs.add(w); }
const WA3 = tag('わっ！', { size: 70, w: 260, h: 140, bg: '#ffe060', color: '#14161c', sx: 0.8 }); qs.add(WA3);
const tTown = tag('住んでいるのは、おばけたちの町', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tTown);
const tScare = tag('みんな、人を怖がらせるのが大好き', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tScare);

// ---------- 4段目. 王様の部屋（x=260）、雪の町の飾りとプレゼントを並べて夢中 → 作業場（x=290）、おばけたちがプレゼントを包む ----------
const DX = 260;
{ const fl = box(10, 0.04, 8, mat('#2a2032')); fl.position.set(DX, 0.03, -3); qs.add(fl); const wall = box(10, 6, 0.2, mat('#3a2a44')); wall.position.set(DX, 3, -6.6); qs.add(wall);
  const tb = box(3, 0.08, 1.2, mat('#5a4030')); tb.position.set(DX, 0.9, -3.6); qs.add(tb); }
const KING4 = king(DX - 0.2, -4.6, 0);
const TREE4 = xmasTree(2.2); TREE4.position.set(DX + 2.6, 0, -4.4);
const GIFTS4 = ['#e24050', '#2e9ad8', '#e8c030', '#5aa86a'].map((c, i) => { const g = gift(c, 0.32); g.position.set(DX - 1.0 + i * 0.6, 1.1, -3.6); return g; });
const BALL4 = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), new THREE.MeshStandardMaterial({ color: '#e24050', metalness: 0.6, roughness: 0.2 })); BALL4.position.set(DX + 0.2, 1.9, -4.0); qs.add(BALL4);
const HEART4 = tag('♥', { size: 90, w: 160, h: 160, bg: 'rgba(0,0,0,0)', color: '#ff5a8a', sx: 0.42 }); qs.add(HEART4);
const WX = DX + 30;
{ const fl = box(12, 0.04, 8, mat('#2a2032')); fl.position.set(WX, 0.03, -3); qs.add(fl); const wall = box(12, 6, 0.2, mat('#2e2440')); wall.position.set(WX, 3, -6.6); qs.add(wall);
  const tb = box(6, 0.08, 1.4, mat('#5a4030')); tb.position.set(WX, 0.9, -3.4); qs.add(tb); }
const GH4 = [0, 1, 2].map(i => { const g = ghost(0.9); g.position.set(WX - 2 + i * 2, 0.9, -4.4); return g; });
const WRAP4 = []; for (let i = 0; i < 6; i++) { const g = gift(['#e24050', '#2e9ad8', '#e8c030', '#5aa86a', '#9a5ad8', '#e86a1a'][i], 0.36); g.position.set(WX - 2.4 + i * 0.95, 1.12, -3.2); WRAP4.push(g); }
const tLove = tag('雪の町のお祭りに、すっかり夢中', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tLove);
const tPlan = tag('自分たちの手で、あのお祭りをやろうとする', { size: 33, w: 1040, bg: '#e24050', sx: 2.25 }); qs.add(tPlan);

// ---------- 5段目. 夜の部屋（x=340）テレビ 1993 → 撮影台（x=370）、三脚のカメラの前で人形を少しずつ動かす手 ----------
const EX = 340;
{ const fl = box(10, 0.04, 8, mat('#6a5040')); fl.position.set(EX, 0.03, -1.4); qs.add(fl); const wall = box(10, 5, 0.2, mat('#d8ccb8')); wall.position.set(EX, 2.5, -5.4); qs.add(wall);
  const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a7a9a', pants: '#5a5a6a' }, EX, -1.4, Math.PI); VIEW5.userData.legs.forEach(l => l.rotation.x = -1.5); VIEW5.position.y = -0.42;
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N93 = tag('1993', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N93);
const SX = EX + 30;
{ const fl = box(10, 0.04, 8, mat('#3a3a40')); fl.position.set(SX, 0.03, -3); qs.add(fl); const wall = box(10, 6, 0.2, mat('#1e1e26')); wall.position.set(SX, 3, -6.4); qs.add(wall);
  const tb = box(3.2, 0.9, 1.6, mat('#7a6a5a')); tb.position.set(SX, 0.45, -3.6); qs.add(tb);
  const back = box(3.2, 1.6, 0.06, mat('#3a2e50')); back.position.set(SX, 1.7, -4.38); qs.add(back); }
const DOLL5 = makePerson({ skin: '#e8e4dc', hair: '#2a2a30', shirt: '#4a4a5a', pants: '#4a4a5a' }); DOLL5.scale.set(0.22, 0.3, 0.22); DOLL5.position.set(SX, 0.92, -3.6); qs.add(DOLL5);
const MPUMP5 = pumpkin(0.1); MPUMP5.position.set(SX + 0.5, 0.98, -3.7);
const CAM5 = new THREE.Group(); { const b = box(0.5, 0.36, 0.4, mat('#1a1a1e')); b.position.y = 1.5; CAM5.add(b); const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.3, 14), mat('#2a2a30')); lens.rotation.x = Math.PI / 2; lens.position.set(0, 1.5, -0.32); CAM5.add(lens);
  for (let i = 0; i < 3; i++) { const l = box(0.04, 1.4, 0.04, mat('#5a5a60')); const a = i * 2.1; l.position.set(Math.cos(a) * 0.25, 0.7, Math.sin(a) * 0.25); l.rotation.set(Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2); CAM5.add(l); } }
CAM5.position.set(SX, 0, -1.6); qs.add(CAM5);
const HAND5 = new THREE.Group(); { const palm = box(0.16, 0.08, 0.2, mat('#e8c0a0')); palm.position.y = 0.3; HAND5.add(palm); const arm = box(0.12, 0.6, 0.12, mat('#4a6a9a')); arm.position.y = 0.64; HAND5.add(arm); for (let i = 0; i < 2; i++) { const f = box(0.035, 0.16, 0.035, mat('#e8c0a0')); f.position.set(-0.03 + i * 0.06, 0.2, 0.06); HAND5.add(f); } } qs.add(HAND5);
const FLASH5 = new THREE.PointLight('#ffffff', 0, 6); FLASH5.position.set(SX, 2, -2.5); qs.add(FLASH5);
const tYear = tag('1993年の、アメリカの映画', { size: 44, w: 920, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(tYear);
const tDoll = tag('人形を少しずつ動かして撮った、人形アニメ', { size: 33, w: 1040, bg: '#e24050', sx: 2.25 }); qs.add(tDoll);

// ---------- 6段目. 決め手（x=420）。光るかぼちゃとクリスマスツリーが並ぶ → 夜空（x=450）、雪の中にマス2つ：クリスマスの前＋悪夢 ----------
const FX = 420;
{ const wall = box(12, 8, 0.2, mat('#1a1424')); wall.position.set(FX, 4, -3.4); qs.add(wall); }
const PUMP6 = pumpkin(0.55); PUMP6.position.set(FX - 1.1, 1.6, -2.6);
const TREE6 = xmasTree(2.0); TREE6.position.set(FX + 1.1, 0.6, -2.8);
const MEET6 = tag('×', { size: 100, w: 140, h: 140, bg: 'rgba(0,0,0,0)', color: '#ffffff', sx: 0.4 }); qs.add(MEET6);
const TX = FX + 30;
{ const wall = box(12, 8, 0.2, mat('#141a2a')); wall.position.set(TX, 4, -3.2); qs.add(wall); }
const TILES6 = [0, 1].map(i => { const g = new THREE.Group(); const t = box(2.0, 1.3, 0.14, mat(i === 0 ? '#2a8a4a' : '#5a2a6a')); g.add(t);
  const lb = tag(i === 0 ? 'クリスマスの前' : '悪夢', { size: i === 0 ? 46 : 60, w: 380, h: 120, bg: 'rgba(0,0,0,0)', color: '#ffffff', sx: 1.75 }); lb.position.set(0, 0, 0.12); lb.userData.pop(1); g.add(lb);
  g.position.set(TX - 1.1 + i * 2.2, 2.0, -3); qs.add(g); return g; });
const SNOW6 = []; for (let i = 0; i < 30; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 4), gl('#ffffff')); s.userData.p = [R(), R(), R()]; qs.add(s); SNOW6.push(s); }
const tMeet = tag('ハロウィンの町の王様が、クリスマスに出会う', { size: 32, w: 1060, bg: '#14161c', sx: 2.3 }); qs.add(tMeet);
const tTitle = tag('タイトルは、クリスマスの前の悪夢', { size: 37, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tTitle);

// ---------- shots ----------
const ALL = [tDoor, tSnow, tKing, tBored, tTown, tScare, tLove, tPlan, tYear, tDoll, tMeet, tTitle, Q1, SIGH2, WA3, HEART4, N93, MEET6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }
function snow(arr, t, x, y, z, w = 3, h = 3) { arr.forEach(s => { const [a, b, c] = s.userData.p; s.position.set(x + (a - 0.5) * w + Math.sin(t + c * 6) * 0.1, y + h - ((t * 0.3 + b) % 1) * h, z + (c - 0.5) * 1.5); }); }

function shotForest(t, quiz = 0) { // 1段目 0〜9（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -4); S.hemi.intensity = 0.95; S.key.intensity = 0.6; S.darken(0.25, '#0a0818');
  const k = quiz ? 3.0 : t;
  const open = clamp((k - 4.6) / 1.2);
  DOOR1.rotation.y = -open * 1.9; LIGHT1.intensity = 2.2 + open * 4; GLOW1.material.color.setHSL(0.13, 1, 0.75 + open * 0.2);
  SNOW1.forEach(s => s.visible = open > 0.1); if (open > 0.1) snow(SNOW1, k, AX, 0.2, -2.2, 2.2, 1.6);
  if (k < 4.4) { const u = ease(clamp(k / 4.4)); look(AX + lerp(1.2, 0.8, u), lerp(1.6, 1.3, u), lerp(1.8, 0.9, u), AX, 0.95, -2.8, 56); }
  else { const v = ease(clamp((k - 4.4) / 4.6)); look(AX + lerp(0.6, 0.3, v), lerp(1.2, 1.0, v), lerp(0.6, -0.6, v), AX, 0.8, -2.9, 52); }
  pin(Q1, 0.62, 3.4, 0.25); Q1.userData.pop(quiz ? 1 : (k > 2.4 && k < 4.4 ? (k - 2.4) / 0.3 : 0));
  pin(tDoor, 1.05); pin(tSnow, 1.05);
  if (!quiz) { tDoor.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tDoor.visible = false; tSnow.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotKing(t) { // 2段目 9〜17
  base(); lift(0); S.aim(BX, -4); S.hemi.intensity = 0.8; S.key.intensity = 0.5; S.darken(0.45, '#140a20');
  CAL2.forEach(c => c.visible = false); CALP2.forEach(c => c.visible = false);
  if (t < 4.3) { KING2.userData.head.rotation.x = 0.25 + Math.sin(t * 1.5) * 0.05; KING2.userData.arms.forEach(a => a.rotation.x = 0); KING2.rotation.y = 0;
    SIGH2.position.set(BX + 0.7, 3.0, -3.8); SIGH2.userData.pop((t - 1.6) / 0.3);
    const u = ease(t / 4.3); look(BX + lerp(2.8, 2.4, u), lerp(2.4, 2.3, u), lerp(1.0, 0.4, u), BX, 1.9, -4.4, 58); }
  else { const c = t - 4.3; KING2.userData.head.rotation.x = 0.35;
    CAL2.forEach((p, i) => { p.visible = true; const flip = clamp((c - i * 0.85) / 0.4); p.position.set(BX - 2.7 + i * 1.8, 2.2, -2.2); p.rotation.x = -flip * 0.0; p.scale.setScalar(flip > 0 ? 1 : 0.001); });
    CALP2.forEach((p, i) => { const flip = clamp((c - i * 0.85) / 0.4); p.visible = flip > 0; p.position.set(BX - 2.7 + i * 1.8, 2.1, -2.12); p.scale.setScalar(Math.max(0.01, flip)); });
    look(BX - 0.2, 2.3, 2.4, BX - 0.2, 2.0, -3, 60); }
  pin(tKing, 1.05); pin(tBored, 1.05);
  tKing.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tKing.visible = false; tBored.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTown(t) { // 3段目 17〜25
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -4); S.hemi.intensity = 0.7; S.key.intensity = 0.4; S.darken(0.4, '#1a0a2a');
    GHOSTS3.forEach((g, i) => { const [ph] = g.userData.p; g.position.set(CX - 4 + i * 1.6 + Math.sin(t * 0.8 + ph) * 0.4, 1.4 + Math.sin(t * 1.6 + ph) * 0.3, -5 + Math.cos(t * 0.6 + ph) * 0.8); g.rotation.y = Math.sin(t + ph) * 0.4; });
    const u = ease(t / 4.3); look(CX + lerp(-1.0, 1.0, u), 2.0, 3.2, CX, 1.4, -5, 60); }
  else { const c = t - 4.3; S.aim(CX + 30, -4); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.4, '#1a0a2a');
    const jump = clamp((c - 0.6) / 0.35); BOO3.position.set(CX + 28.4 + jump * 0.9, 0.8 + Math.sin(jump * Math.PI) * 0.4, -3); BOO3.rotation.y = Math.PI / 2;
    VIC3.userData.arms.forEach((a, i) => a.rotation.x = c > 0.9 ? -2.4 : 0); VIC3.position.x = CX + 31 + (c > 0.9 ? Math.min(0.4, (c - 0.9)) : 0);
    WA3.position.set(CX + 29.0, 1.95, -2.6); WA3.userData.pop((c - 0.8) / 0.25);
    look(CX + 30, 1.7, 1.8, CX + 30, 1.2, -3, 58); }
  pin(tTown, 1.05); pin(tScare, 1.05);
  tTown.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tTown.visible = false; tScare.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotXmas(t) { // 4段目 25〜33
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -4); S.hemi.intensity = 0.9; S.key.intensity = 0.7; S.darken(0.3, '#1a1020');
    TREE4.userData.lights.forEach((l, i) => l.visible = Math.sin(t * 6 + i) > -0.3);
    KING4.userData.arms[0].rotation.x = -1.3 + Math.sin(t * 3) * 0.2; KING4.userData.head.rotation.z = Math.sin(t * 2) * 0.12;
    BALL4.position.y = 1.9 + Math.sin(t * 2) * 0.08; BALL4.rotation.y = t;
    HEART4.position.set(DX - 0.2, 3.6, -4.4); HEART4.userData.pop((t - 1.6) / 0.3);
    const u = ease(t / 4.3); look(DX + lerp(1.2, 0.8, u), lerp(2.4, 2.3, u), lerp(1.4, 0.8, u), DX + 0.2, 2.0, -4.2, 60); }
  else { const c = t - 4.3; S.aim(WX, -4); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.35, '#1a1020');
    GH4.forEach((g, i) => { g.position.y = 0.9 + Math.sin(c * 3 + i) * 0.1; g.rotation.z = Math.sin(c * 4 + i) * 0.15; });
    WRAP4.forEach((w, i) => { w.visible = c > 0.3 + i * 0.4; w.rotation.y = Math.max(0, 1 - (c - 0.3 - i * 0.4) * 3) * 2; });
    const v = ease(clamp(c / 3.7)); look(WX + lerp(0.8, 0.4, v), lerp(2.4, 2.2, v), lerp(2.4, 1.8, v), WX, 1.2, -3.6, 60); }
  pin(tLove, 1.05); pin(tPlan, 1.05);
  tLove.userData.pop((t - 0.4) / 0.35); if (t > 4.0) tLove.visible = false; tPlan.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.6, 0.6 + Math.sin(t * 3.1) * 0.06);
    N93.position.set(EX, 1.3, -4.6); N93.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(SX, -3); S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.6, '#08080c');
    const step = Math.floor(c * 2.5); const ph = c * 2.5 - step;
    DOLL5.position.x = SX - 0.6 + step * 0.06; DOLL5.userData.arms[0].rotation.x = -(step % 5) * 0.3; DOLL5.userData.legs[0].rotation.x = (step % 2) * 0.4; DOLL5.userData.legs[1].rotation.x = -(step % 2) * 0.4;
    HAND5.visible = ph < 0.5; HAND5.position.set(DOLL5.position.x + 0.02, 1.18, -3.6);
    FLASH5.intensity = ph > 0.6 && ph < 0.75 ? 4 : 0;
    const v = ease(clamp(c / 4.7)); look(SX + lerp(1.7, 1.4, v), lerp(1.8, 1.7, v), lerp(-0.6, -1.0, v), SX - 0.3, 1.0, -3.6, 50); }
  pin(tYear, 1.05); pin(tDoll, 1.05);
  tYear.userData.pop((t - 0.4) / 0.35); if (t > 4.1) tYear.visible = false; tDoll.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTitle(t) { // 6段目 42〜49（決め手）
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -3); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.6, '#0a0410');
    PUMP6.rotation.y = Math.sin(t * 1.5) * 0.3; TREE6.rotation.y = t * 0.6; TREE6.userData.lights.forEach((l, i) => l.visible = Math.sin(t * 6 + i) > -0.3);
    MEET6.position.set(FX, 1.7, -2.5); MEET6.userData.pop((t - 1.2) / 0.3); TREE6.visible = t > 1.0;
    look(FX, 1.8, lerp(3.6, 3.2, ease(t / 3.4)), FX, 1.7, -2.6, 60); }
  else { const c = t - 3.4; S.aim(TX, -3); S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.75, '#04060e');
    TILES6.forEach((tl, i) => { tl.visible = c > 0.2 + i * 0.3; tl.rotation.y = Math.max(0, 1 - (c - 0.2 - i * 0.3) * 4) * 1.5; });
    snow(SNOW6, c, TX, 0.5, -2.2, 5, 3);
    look(TX, 1.8, lerp(4.8, 4.2, ease(clamp(c / 3.6))), TX, 1.8, -3, 62); }
  SNOW6.forEach(s => s.visible = late);
  pin(tMeet, 1.05); pin(tTitle, 1.05);
  if (!late) tMeet.userData.pop((t - 0.3) / 0.35); else tTitle.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（森の扉に戻る）
  shotForest(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotForest(t, 0) },
  { a: 9, b: 17, f: shotKing },
  { a: 17, b: 25, f: shotTown },
  { a: 25, b: 33, f: shotXmas },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotTitle },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '森の奥の木に、<br>小さな扉がある。'],
  [4.6, 9.0, '開けると、<br>まぶしい雪の町が広がる。'],
  [9.2, 13.2, '主人公は、<br>背の高いやせっぽちの王様。'],
  [13.2, 17.0, '毎年同じお祭りに、<br>うんざりしている。'],
  [17.2, 21.0, '住んでいるのは、<br>おばけたちの町。'],
  [21.0, 25.0, 'みんな、人を怖がらせるのが<br>大好き。'],
  [25.2, 29.0, '雪の町のお祭りに、<br>すっかり夢中。'],
  [29.0, 33.0, '自分たちの手で、<br>あのお祭りをやろうとする。'],
  [33.2, 37.4, '1993年の、<br>アメリカの映画。'],
  [37.4, 41.8, '人形を少しずつ動かして撮った、<br>人形アニメ。'],
  [42.2, 45.6, 'ハロウィンの町の王様が、<br>クリスマスに出会う。'],
  [45.6, 49.0, 'タイトルは、<br>クリスマスの前の悪夢。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ナイトメアー・ビフォア・クリスマス。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q266', v2: true, answer: 'ナイトメアー・ビフォア・クリスマス',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'mystery', seed: 26610,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.4, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'howl', 0.3], [2.4, 'bubble'], [4.8, 'poof'], [9.0, 'whoosh'], [10.8, 'bubble'], [13.4, 'whoosh'], [17.0, 'whoosh'], [17.6, 'drone', 0.4], [21.4, 'whoosh'], [22.0, 'poof'], [25.0, 'whoosh'], [27.0, 'bubble'], [29.4, 'whoosh'], [33.0, 'whoosh'], [34.4, 'bubble'], [37.6, 'whoosh'], [42.0, 'whoosh'], [43.4, 'bubble'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ナイトメアー・ビフォア・クリスマス': 'ナイトメアー・ビフォア・クリスマス', '森の奥の木': 'もりのおくのき', '小さな扉': 'ちいさなとびら', '開けると': 'あけると', '雪の町': 'ゆきのまち', '広がる': 'ひろがる', '主人公': 'しゅじんこう', '背の高い': 'せのたかい', '王様': 'おうさま', '毎年同じお祭り': 'まいとしおなじおまつり', 'お祭り': 'おまつり', '住んでいる': 'すんでいる', '人を怖がらせる': 'ひとをこわがらせる', '大好き': 'だいすき', '夢中': 'むちゅう', '自分たちの手で': 'じぶんたちのてで', '1993年': 'せんきゅうひゃくきゅうじゅうさんねん', 'アメリカの映画': 'アメリカのえいが', '人形を少しずつ動かして撮った': 'にんぎょうをすこしずつうごかしてとった', '人形アニメ': 'にんぎょうアニメ', 'ハロウィンの町': 'ハロウィンのまち', '出会う': 'であう', 'クリスマスの前の悪夢': 'クリスマスのまえのあくむ', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n森の奥の木に、小さな扉がある。開けると、まぶしい雪の町が広がる。主人公は、背の高いやせっぽちの王様。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', 'クリスマス映画', '映画好き', 'アニメ映画'],
  },
});
applyQuizCards({ answer: 'ナイトメアー・<br>ビフォア・<br>クリスマス', info: 'Disney+｜アニメ映画・76分', answerSize: 112 });
