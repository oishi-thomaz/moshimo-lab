import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #240 アイアンマン3（映画・アメリカ・2013年／日本公開2013年4月26日・131分。ディズニープラスで見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/aianman3（定額：Disney Plus）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/52904/vod（ディズニープラス 見放題）で2026/12/15確認。
//   Filmarks 3.9・レビュー139,316件 filmarks.com/movies/52904（上映日 2013年04月26日・131分・アメリカ））
// 確かめた事実（2026/12/15）：
//   ・ja.wikipedia.org アイアンマン3：2013年のアメリカ映画。MCU の7作目、アイアンマンシリーズの3作目。監督シェーン・ブラック、主演ロバート・ダウニー・Jr。
//     2012年12月が舞台で、クライマックスはクリスマスの夜。前作の決戦の約7か月後、主人公は不眠とパニック発作に苦しみ、アーマーを次々に開発する。
//     テロ組織の首謀者を名乗る人物が爆破テロを起こし、電波ジャックで犯行声明を流す。主人公の自宅が武装ヘリに襲撃され、破壊されて水中に沈む。
//     アーマーが故障し、テネシー州の田舎町に不時着。現地で出会った科学好きの少年の協力を得て、事件の調査を進める
// 構成（ヒント6段）：1 海辺の豪邸に、ヘリが襲いかかる・家ごと、海へ崩れ落ちた → 2 主人公は、天才発明家の大富豪・でも最近は、夜も眠れない
//   → 3 テレビを乗っ取る、謎のテロリスト・季節は、クリスマス → 4 冬の田舎町に、ひとりで不時着・相棒は、科学好きの少年
//   → 5 2013年の、アメリカ映画・人気ヒーローシリーズの3作目 → 6 決め手：胸に光る、丸い動力源・赤と金のスーツが、何十体も空を飛ぶ
// テロリストの正体・黒幕・結末は言わない。人物・組織・地名の名前は字幕・札・小物に出さない（画面・新聞・看板は文字なし）。
//   俳優の顔・ポスター・ロゴ・実在のスーツのデザイン・有名な場面の構図（昼の崖の豪邸が崩れる場面・海から引き上がる場面）は使わない。
//   襲撃は夜の遠景だけ。人と家とスーツは汎用の3D
const S = quizStage({ bg: '#0e1424', floor: '#1e2430', fogNear: 30, fogFar: 160 });
const qs = S.scene;
const R = rng(24010);

const HERO = { skin: '#e8c0a0', hair: '#2a1e18', shirt: '#2a2c34', pants: '#2a2a30' };
const KID = { skin: '#f0c8a8', hair: '#6a4a33', shirt: '#6a8a5a', pants: '#3a4a6a' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
// 汎用のヘリ（実在の機体ではない形）
function heli() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 10), mat('#1a1c22')); b.scale.set(1, 0.8, 1.8); g.add(b);
  const tail = box(0.2, 0.2, 2.6, mat('#1a1c22')); tail.position.z = -2.2; g.add(tail); const rot = box(4, 0.04, 0.2, mat('#3a3a40')); rot.position.y = 0.8; rot.name = 'rot'; g.add(rot);
  const lt = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 4), gl('#ff3030')); lt.position.set(0, -0.6, 1.2); g.add(lt); qs.add(g); return g; }
// 汎用のパワードスーツ（赤と金の人型。顔はのっぺりした金の面）
function suit(s = 1) { const g = new THREE.Group(); const red = new THREE.MeshStandardMaterial({ color: '#b8202a', metalness: 0.7, roughness: 0.3 }), gold = new THREE.MeshStandardMaterial({ color: '#d8a838', metalness: 0.8, roughness: 0.25 });
  const torso = box(0.6, 0.7, 0.34, red); torso.position.y = 1.2; g.add(torso); const head = box(0.4, 0.44, 0.4, red); head.position.y = 1.8; g.add(head); const face = box(0.3, 0.3, 0.02, gold); face.position.set(0, 1.78, 0.21); g.add(face);
  const core = new THREE.Mesh(new THREE.CircleGeometry(0.1, 16), gl('#a8f0ff')); core.position.set(0, 1.3, 0.18); g.add(core);
  for (const k of [-1, 1]) { const a = box(0.18, 0.66, 0.2, gold); a.position.set(k * 0.4, 1.15, 0); g.add(a); const l = box(0.22, 0.84, 0.24, red); l.position.set(k * 0.15, 0.42, 0); g.add(l);
    const jet = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.5, 8), gl('#a8e0ff', 0.8)); jet.rotation.x = Math.PI; jet.position.set(k * 0.15, -0.2, 0); jet.name = 'jet'; g.add(jet); }
  g.scale.setScalar(s); qs.add(g); return g; }

// ---------- 1段目. 夜の海辺の崖（x=20）。灯りのついた白い豪邸に、3機のヘリが近づき、閃光 → 崖から崩れ落ちる家と、水しぶき（遠景） ----------
const AX = 20;
{ const sea = box(120, 0.02, 80, gl('#0e2a44')); sea.position.set(AX, 0.01, -20); qs.add(sea);
  const cliff = box(30, 8, 14, mat('#3a3a3a')); cliff.position.set(AX - 10, 4, -24); qs.add(cliff); for (let i = 0; i < 8; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(1.5 + R() * 2), mat('#2e2e30')); r.position.set(AX - 2 + R() * 6, 1 + R() * 4, -18 - R() * 10); qs.add(r); } }
const HOUSE1 = new THREE.Group(); { const m = mat('#e8e8ec'); const a = box(8, 2.4, 6, m); a.position.set(0, 1.2, 0); HOUSE1.add(a); const b = box(5, 2.2, 5, m); b.position.set(-1, 3.5, -0.4); HOUSE1.add(b);
  for (let i = 0; i < 6; i++) { const w = box(1.0, 1.4, 0.05, gl('#ffd890')); w.position.set(-3 + i * 1.2, 1.3, 3.03); HOUSE1.add(w); } for (let i = 0; i < 3; i++) { const w = box(1.2, 1.2, 0.05, gl('#ffe8b0')); w.position.set(-2.4 + i * 1.4, 3.5, 2.13); HOUSE1.add(w); } }
HOUSE1.position.set(AX - 2, 8, -22); qs.add(HOUSE1);
const HELI1 = [0, 1, 2].map(() => heli());
const FLASH1 = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), gl('#ffc060', 0.8)); qs.add(FLASH1);
const SPLASH1 = []; for (let i = 0; i < 30; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.3 + R() * 0.4, 6, 4), gl('#d8e8f8', 0.7)); s.userData = { a: R() * 6.28, v: 2 + R() * 4, p: R() }; qs.add(s); SPLASH1.push(s); }
const DEBRIS1 = []; for (let i = 0; i < 14; i++) { const d = box(0.6 + R(), 0.3, 0.6 + R(), mat('#d8d8dc')); d.userData = { x: (R() - 0.5) * 8, v: R() }; qs.add(d); DEBRIS1.push(d); }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tHeli = tag('海辺の豪邸に、ヘリが襲いかかる', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tHeli);
const tFall = tag('家ごと、海へ崩れ落ちた', { size: 46, w: 880, bg: '#e24050', sx: 1.95 }); qs.add(tFall);

// ---------- 2段目. ガラス張りの研究室（x=100）。宙に浮かぶ青い設計図の光と、作業台の男 → 夜明けのソファで、目を開けたまま横たわる男と時計 ----------
const BX = 100;
room(BX, 12, 9, '#2a3040', '#3a3e48', -6);
const HOLO2 = []; for (let i = 0; i < 14; i++) { const h = box(0.6 + R() * 0.8, 0.02, 0.02, gl('#60c8ff', 0.85)); h.position.set(BX - 1.4 + R() * 2.8, 1.6 + R() * 1.4, -3.4 + R() * 0.6); h.rotation.z = (R() - 0.5) * 1.5; qs.add(h); HOLO2.push(h); }
const RING2 = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.02, 8, 40), gl('#60c8ff')); RING2.position.set(BX, 2.2, -3.2); qs.add(RING2);
{ const desk = box(3, 0.9, 1.2, mat('#5a5e68')); desk.position.set(BX, 0.45, -2.0); qs.add(desk); for (let i = 0; i < 6; i++) { const t = box(0.3, 0.1, 0.1, mat('#8a8a90')); t.position.set(BX - 1 + i * 0.4, 0.95, -1.8); t.rotation.y = R(); qs.add(t); } }
const HERO2 = person(HERO, BX + 0.2, -0.8, Math.PI);
const SOFAX = BX + 30;
room(SOFAX, 8, 6, '#3a3a48', '#4a4a52', -6);
{ const sofa = box(3.2, 0.6, 1.2, mat('#5a4a3a')); sofa.position.set(SOFAX, 0.4, -4.4); qs.add(sofa); const back = box(3.2, 0.9, 0.3, mat('#5a4a3a')); back.position.set(SOFAX, 0.9, -5.0); qs.add(back); }
const HERO2B = person(HERO, SOFAX - 1.0, -4.3, 0); HERO2B.rotation.set(-Math.PI / 2, 0, Math.PI / 2); HERO2B.position.set(SOFAX + 0.9, 0.95, -4.3);
const CLOCK2 = new THREE.Group(); { const f = new THREE.Mesh(new THREE.CircleGeometry(0.4, 24), gl('#e8e8ec')); CLOCK2.add(f); const h = box(0.03, 0.22, 0.01, gl('#14161c')); h.position.y = 0.1; h.name = 'h'; CLOCK2.add(h); const m = box(0.02, 0.32, 0.01, gl('#e24050')); m.position.y = 0.15; m.name = 'm'; CLOCK2.add(m); }
CLOCK2.position.set(SOFAX + 1.8, 2.3, -5.88); qs.add(CLOCK2);
const N3 = tag('3:00', { size: 80, w: 300, h: 140, bg: '#e6b450', color: '#14161c', sx: 1.0 }); qs.add(N3);
const tGenius = tag('主人公は、天才発明家の大富豪', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tGenius);
const tSleep = tag('でも最近は、夜も眠れない', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tSleep);

// ---------- 3段目. 街角の大型画面（x=180）。どの画面も砂嵐から同じ黒い影に切り替わる → 雪のちらつく通り、光の飾りの木 ----------
const CX = 180;
{ const g = box(40, 0.04, 30, mat('#2a2c34')); g.position.set(CX, 0.02, -8); qs.add(g); }
const SCR3 = []; for (let i = 0; i < 6; i++) { const h = 3 + (i % 3) * 2; const b = box(4, h + 6, 4, mat('#262a36')); b.position.set(CX - 10 + i * 4.2, (h + 6) / 2, -12 - (i % 2) * 3); qs.add(b);
  const s = box(3.2, 2, 0.05, gl('#8a8a90')); s.position.set(b.position.x, h + 2, b.position.z + 2.03); qs.add(s); SCR3.push(s);
  const sil = new THREE.Group(); const hd = new THREE.Mesh(new THREE.CircleGeometry(0.3, 16), gl('#0a0a0c')); hd.position.y = 0.3; sil.add(hd); const sh = box(1.2, 0.6, 0.01, gl('#0a0a0c')); sh.position.y = -0.3; sil.add(sh); sil.position.set(s.position.x, s.position.y - 0.2, s.position.z + 0.04); sil.visible = false; qs.add(sil); s.userData.sil = sil; }
const CROWD3 = []; for (let i = 0; i < 8; i++) { const p = person({ skin: ['#e8c0a0', '#f0c8a8', '#c89a78'][i % 3], hair: '#2a2018', shirt: ['#3a3a48', '#6a3a3a', '#3a5a6a'][i % 3], pants: '#2a2a30', long: i % 3 === 1 }, CX - 5 + i * 1.3, -2 - (i % 2) * 0.8, Math.PI); CROWD3.push(p); }
const XMASX = CX + 36;
{ const g = box(30, 0.04, 30, mat('#d8dce4')); g.position.set(XMASX, 0.02, -8); qs.add(g); for (let i = 0; i < 8; i++) { const b = box(5, 7 + R() * 4, 5, mat(['#5a3a3a', '#3a4a5a', '#4a4a3a'][i % 3])); b.position.set(XMASX - 14 + i * 4, 4, -16); qs.add(b); } }
const TREE3 = new THREE.Group(); for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(2.2 - i * 0.45, 1.8, 12), mat('#1e5a32')); c.position.y = 1.4 + i * 1.1; TREE3.add(c); }
const BULBS3 = []; for (let i = 0; i < 40; i++) { const a = R() * 6.28, y = 1 + R() * 4; const r = (2.1 - (y - 1) * 0.42); const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), gl(['#ff4040', '#ffd040', '#40a0ff', '#ffffff'][i % 4])); b.position.set(Math.cos(a) * r, y, Math.sin(a) * r); TREE3.add(b); BULBS3.push(b); }
const STAR3 = new THREE.Mesh(new THREE.OctahedronGeometry(0.35), gl('#ffd040')); STAR3.position.y = 5.8; TREE3.add(STAR3);
TREE3.position.set(XMASX, 0, -8); qs.add(TREE3);
const SNOW3 = []; for (let i = 0; i < 70; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.04, 4, 3), gl('#ffffff')); s.userData = { x: (R() - 0.5) * 14, z: -R() * 10, p: R() }; qs.add(s); SNOW3.push(s); }
const tJack = tag('テレビを乗っ取る、謎のテロリスト', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tJack);
const tXmas = tag('季節は、クリスマス', { size: 50, w: 760, bg: '#e24050', sx: 1.75 }); qs.add(tXmas);

// ---------- 4段目. 雪の田舎道（x=260）。森の中に、雪をかぶった壊れた人型の機械を引きずる男 → 古い納屋の作業台、男と少年が並んで手を動かす ----------
const DX = 260;
{ const g = box(40, 0.04, 40, mat('#e8ecf0')); g.position.set(DX, 0.02, -10); qs.add(g); for (let i = 0; i < 24; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(1 + R() * 0.6, 4 + R() * 2, 7), mat(['#2a3a2e', '#24342a'][i % 2])); t.position.set(DX - 14 + (i % 12) * 2.4 + R(), 2.4, i < 12 ? -10 - R() * 4 : -18 - R() * 4); qs.add(t); const cap = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.2, 7), mat('#f4f6f8')); cap.position.set(t.position.x, t.position.y + 1.6, t.position.z); qs.add(cap); } }
const HERO4 = person({ ...HERO, shirt: '#3a3a40' }, DX, -4, Math.PI / 2);
const WRECK4 = suit(1); WRECK4.rotation.set(-Math.PI / 2 + 0.2, 0, 0);
const BARNX = DX + 34;
room(BARNX, 10, 8, '#6a4a32', '#5a4a3a', -6);
{ const bench = box(4, 0.9, 1.2, mat('#7a5a3a')); bench.position.set(BARNX, 0.45, -3.6); qs.add(bench); const lamp = new THREE.PointLight('#ffc880', 6, 10); lamp.position.set(BARNX, 3, -3); qs.add(lamp); }
const PARTS4 = []; for (let i = 0; i < 8; i++) { const p = box(0.2 + R() * 0.3, 0.12, 0.2 + R() * 0.2, new THREE.MeshStandardMaterial({ color: i % 2 ? '#b8202a' : '#d8a838', metalness: 0.7, roughness: 0.3 })); p.position.set(BARNX - 1.4 + i * 0.4, 0.98, -3.6 + (R() - 0.5) * 0.6); p.rotation.y = R(); qs.add(p); PARTS4.push(p); }
const HERO4B = person(HERO, BARNX - 0.6, -2.6, Math.PI); const KID4 = person(KID, BARNX + 0.7, -2.6, Math.PI); KID4.scale.setScalar(0.78);
const tCrash = tag('冬の田舎町に、ひとりで不時着', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tCrash);
const tKid = tag('相棒は、科学好きの少年', { size: 46, w: 880, bg: '#e24050', sx: 1.95 }); qs.add(tKid);

// ---------- 5段目. 映画館（x=340）。暗い客席とスクリーンの光、金色の 2013 → 星空に浮かぶ3枚のフィルムの枠、3枚目に光 ----------
const EX = 340;
{ const fl = box(14, 0.04, 12, mat('#2a1e22')); fl.position.set(EX, 0.03, -2); qs.add(fl); const scr = box(8, 4, 0.1, gl('#e8d0b0')); scr.position.set(EX, 3, -7.8); scr.name = 'scr5'; qs.add(scr);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const st = box(0.7, 0.9, 0.6, mat('#8a2a2a')); st.position.set(EX - 3 + c * 1.0, 0.45 + r * 0.25, -2 + r * 1.1); qs.add(st); } }
const SCR5 = qs.getObjectByName('scr5');
const N13 = tag('2013', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N13);
const FRAMEX = EX + 32;
const STARS5 = []; for (let i = 0; i < 80; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.03, 4, 3), gl('#ffffff')); s.position.set(FRAMEX + (R() - 0.5) * 16, R() * 8, -8 - R() * 6); qs.add(s); STARS5.push(s); }
const FRAMES5 = [0, 1, 2].map(i => { const g = new THREE.Group(); const f = box(1.3, 1.0, 0.05, mat('#2a2a30')); g.add(f); const in_ = box(1.1, 0.8, 0.06, gl(i === 2 ? '#e6b450' : '#4a4a58')); g.add(in_); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const h = box(0.1, 0.08, 0.07, gl('#14161c')); h.position.set(-0.45 + k * 0.3, s * 0.45, 0); g.add(h); } g.position.set(FRAMEX - 1.5 + i * 1.5, 2.4, -4); qs.add(g); return g; });
const N3B = tag('3', { size: 110, w: 190, h: 170, bg: '#e24050', sx: 0.62 }); qs.add(N3B);
const t2013 = tag('2013年の、アメリカ映画', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2013);
const tThird = tag('人気ヒーローシリーズの3作目', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tThird);

// ---------- 6段目. 決め手（x=420）。暗闇に浮かぶ、胸の丸い光（青白い光の輪） → 夜空いっぱいに、赤と金のスーツの群れが飛ぶ ----------
const FX = 420;
const CORE6 = new THREE.Group(); { const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.08, 10, 48), gl('#a8f0ff')); CORE6.add(r1); const c = new THREE.Mesh(new THREE.CircleGeometry(0.5, 32), gl('#e8fcff')); CORE6.add(c);
  for (let i = 0; i < 10; i++) { const sp = box(0.08, 0.3, 0.02, gl('#60c8ff')); sp.position.set(Math.cos(i * 0.628) * 0.6, Math.sin(i * 0.628) * 0.6, 0.01); sp.rotation.z = i * 0.628 + Math.PI / 2; CORE6.add(sp); } }
CORE6.position.set(FX, 2.4, -4); qs.add(CORE6);
const CL6 = new THREE.PointLight('#a8f0ff', 6, 10); CL6.position.set(FX, 2.4, -3); qs.add(CL6);
const SKYX = FX + 40;
{ const g = box(80, 0.04, 80, mat('#141a24')); g.position.set(SKYX, 0.02, -30); qs.add(g); for (let i = 0; i < 16; i++) { const h = 4 + R() * 12; const b = box(4, h, 4, mat('#1e2430')); b.position.set(SKYX - 30 + i * 4, h / 2, -40); qs.add(b); } }
const SUITS6 = []; for (let i = 0; i < 24; i++) { const s = suit(1.3); s.userData = { x: (R() - 0.5) * 18, y: 3 + R() * 8, z: -6 - R() * 16, p: R() }; SUITS6.push(s); }
const tCore = tag('胸に光る、丸い動力源', { size: 46, w: 880, bg: '#14161c', sx: 1.95 }); qs.add(tCore);
const tSuits = tag('赤と金のスーツが、何十体も空を飛ぶ', { size: 38, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tSuits);

// ---------- shots ----------
const ALL = [tHeli, tFall, tGenius, tSleep, tJack, tXmas, tCrash, tKid, t2013, tThird, tCore, tSuits, Q1, N3, N13, N3B];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotHouse(t, quiz = 0) { // 1段目 0〜9：海辺の豪邸に、ヘリが襲いかかる。家ごと、海へ崩れ落ちた（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -20); S.hemi.intensity = 0.5; S.key.intensity = 0.5; S.darken(0.5, '#04060c');
  const k = quiz ? 3.0 : t;
  HELI1.forEach((h, i) => { const a = ease(clamp(k / 3.0)); h.position.set(AX + 9 - a * 4 + i * 2.6, 10.5 + i * 1.2 - a * 1, -14 - i * 3); h.rotation.y = -Math.PI / 2 - 0.3; h.getObjectByName('rot').rotation.y = k * 30 + i; });
  FLASH1.visible = k > 2.8 && k < 4.0; FLASH1.position.set(AX - 1, 10, -20); FLASH1.scale.setScalar(1.5 + (k - 2.8) * 3);
  const fall = ease(clamp((k - 3.6) / 4.6)); HOUSE1.position.set(AX - 2 + fall * 3, 8 - fall * 7, -22 + fall * 2); HOUSE1.rotation.z = -fall * 0.7;
  DEBRIS1.forEach(d => { d.visible = fall > 0; d.position.set(AX + d.userData.x + fall * 3, 8 - fall * (6 + d.userData.v * 6), -19); d.rotation.set(fall * 4 * d.userData.v, fall * 3, 0); });
  const sp = clamp((k - 5.0) / 3.0); SPLASH1.forEach(s => { s.visible = sp > 0 && sp < 1; const u = (sp + s.userData.p * 0.3); s.position.set(AX + 1 + Math.cos(s.userData.a) * u * 4, Math.sin(u * Math.PI) * s.userData.v, -18 + Math.sin(s.userData.a) * u * 2); });
  const u = ease(clamp(k / 9)); look(AX + lerp(24, 22, u), lerp(7, 6.5, u), lerp(10, 8, u), AX, lerp(8, 5, u), -20, 56);
  pin(Q1, 0.55, 3.4, 0.7); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0));
  pin(tHeli, 1.05); pin(tFall, 1.05);
  if (!quiz) { tHeli.userData.pop((t - 1.0) / 0.35); if (t > 4.4) tHeli.visible = false; tFall.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotLab(t) { // 2段目 9〜17：主人公は、天才発明家の大富豪。でも最近は、夜も眠れない
  base(); lift(0); SPLASH1.forEach(s => s.visible = false); DEBRIS1.forEach(d => d.visible = false); FLASH1.visible = false;
  if (t < 4.3) { S.aim(BX, -3); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.6, '#04060c');
    RING2.rotation.y = t; HOLO2.forEach((h, i) => h.position.y += Math.sin(t * 2 + i) * 0.002);
    HERO2.userData.arms.forEach(a => a.rotation.x = -1.4 + Math.sin(t * 3) * 0.1); HERO2.userData.head.rotation.x = -0.2;
    const u = ease(t / 4.3); look(BX + lerp(1.4, 1.0, u), lerp(2.2, 2.1, u), lerp(2.6, 1.8, u), BX, 1.8, -2.6, 58); }
  else { const c = t - 4.3; S.aim(SOFAX, -4); S.hemi.intensity = 0.35; S.key.intensity = 0.25; S.darken(0.7, '#04060c');
    CLOCK2.getObjectByName('m').rotation.z = -c * 1.5; CLOCK2.getObjectByName('h').rotation.z = -Math.PI;
    N3.position.set(SOFAX + 0.5, 2.5, -5.6); N3.userData.pop((c - 1.0) / 0.3);
    const v = ease(clamp(c / 3.7)); look(SOFAX + lerp(-0.6, -0.4, v), lerp(2.0, 1.9, v), lerp(0.4, -0.4, v), SOFAX + 0.6, 1.4, -4.6, 58); }
  pin(tGenius, 1.05); pin(tSleep, 1.05);
  tGenius.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tGenius.visible = false; tSleep.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotJack(t) { // 3段目 17〜25：テレビを乗っ取る、謎のテロリスト。季節は、クリスマス
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -8); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.75, '#04060c');
    SCR3.forEach((s, i) => { const sw = t > 1.0 + i * 0.15; s.material.color.set(sw ? '#c83030' : (Math.sin(t * 40 + i) > 0 ? '#9a9aa0' : '#6a6a70')); s.userData.sil.visible = sw; });
    CROWD3.forEach((p, i) => { p.userData.head.rotation.x = -0.4; });
    const u = ease(t / 4.3); look(CX + lerp(0.6, 0.2, u), lerp(2.0, 2.4, u), lerp(6, 4.6, u), CX, 4.6, -10, 60); }
  else { const c = t - 4.3; S.aim(XMASX, -8); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.75, '#04060c');
    BULBS3.forEach((b, i) => b.visible = Math.sin(c * 4 + i) > -0.6);
    SNOW3.forEach(s => { const u = (c * 0.2 + s.userData.p) % 1; s.position.set(XMASX + s.userData.x, 7 - u * 7, -4 + s.userData.z * 0.6); });
    const v = ease(clamp(c / 3.7)); look(XMASX + lerp(1.6, 1.0, v), lerp(3.0, 3.2, v), lerp(4.4, 3.4, v), XMASX, 3.2, -8, 60); }
  pin(tJack, 1.05); pin(tXmas, 1.05);
  tJack.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tJack.visible = false; tXmas.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSnow(t) { // 4段目 25〜33：冬の田舎町に、ひとりで不時着。相棒は、科学好きの少年
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -4); S.hemi.intensity = 1.0; S.key.intensity = 0.6; qs.background.set('#b8c4d4'); qs.fog.color.set('#b8c4d4'); qs.fog.near = 12; qs.fog.far = 60;
    const w = t * 0.5; HERO4.position.set(DX - 1 + w, 0, -4); HERO4.rotation.y = Math.PI / 2; poseWalk(HERO4, t * 4, 0.4); HERO4.userData.arms[0].rotation.x = 2.6;
    WRECK4.position.set(DX - 2.6 + w, 0.25, -4); WRECK4.rotation.set(-Math.PI / 2, 0, Math.PI / 2 + 0.2);
    const u = ease(t / 4.3); look(DX + lerp(0.2, 1.0, u), lerp(2.4, 2.3, u), lerp(2.6, 2.0, u), DX - 1.4 + w, 0.8, -4, 60); }
  else { const c = t - 4.3; S.aim(BARNX, -3); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.5, '#0a0806');
    [HERO4B, KID4].forEach((p, i) => { p.userData.arms.forEach(a => a.rotation.x = -1.3 + Math.sin(c * 4 + i) * 0.12); p.userData.head.rotation.y = i ? 0.3 : -0.3; });
    const v = ease(clamp(c / 3.7)); look(BARNX + lerp(-0.4, 0.0, v), lerp(2.2, 2.1, v), lerp(1.6, 0.9, v), BARNX, 1.2, -3.2, 58); }
  pin(tCrash, 1.05); pin(tKid, 1.05);
  tCrash.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tCrash.visible = false; tKid.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFilm(t) { // 5段目 33〜42：2013年の、アメリカ映画。人気ヒーローシリーズの3作目
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.9, '#04040a');
    SCR5.material.color.setHSL(0.06 + Math.sin(t) * 0.02, 0.5, 0.65 + Math.sin(t * 3) * 0.05);
    N13.position.set(EX, 3.0, -7.4); N13.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(0.4, 0.2, u), lerp(2.4, 2.3, u), lerp(2.6, 1.6, u), EX, 2.4, -7.6, 58); }
  else { const c = t - 4.3; S.aim(FRAMEX, -4); S.hemi.intensity = 0.7; S.key.intensity = 0.7; S.darken(0.9, '#04040a');
    FRAMES5.forEach((f, i) => { f.position.y = 2.4 + (i === 2 ? ease(clamp((c - 1.0) / 0.5)) * 0.4 : 0); f.rotation.y = Math.sin(c + i) * 0.1; });
    N3B.position.set(FRAMEX + 1.5, 3.7, -3.8); N3B.userData.pop((c - 1.3) / 0.3);
    const v = ease(clamp(c / 4.7)); look(FRAMEX + lerp(0.4, 0.2, v), lerp(2.6, 2.6, v), lerp(3.6, 2.8, v), FRAMEX, 2.7, -4, 58); }
  pin(t2013, 1.05); pin(tThird, 1.05);
  t2013.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2013.visible = false; tThird.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSuits(t) { // 6段目 42〜49（決め手）：胸に光る、丸い動力源。赤と金のスーツが、何十体も空を飛ぶ
  base(); lift(0);
  const late = t > 3.3;
  if (!late) { S.aim(FX, -4); S.hemi.intensity = 0.1; S.key.intensity = 0.1; S.darken(1, '#020206');
    CORE6.rotation.z = t * 0.6; CORE6.scale.setScalar(0.6 + ease(clamp(t / 1.2)) * 0.5 + Math.sin(t * 6) * 0.03); CL6.intensity = 6 + Math.sin(t * 6) * 2;
    const u = ease(t / 3.3); look(FX, 2.4, lerp(1.4, 0.2, u), FX, 2.4, -4, 56); }
  else { const c = t - 3.3; S.aim(SKYX, -20); S.hemi.intensity = 0.7; S.key.intensity = 0.8; S.darken(0.85, '#04060e');
    SUITS6.forEach(s => { const d = s.userData; const u = (c * 0.25 + d.p) % 1; s.position.set(SKYX + d.x + (u - 0.5) * 10, d.y + Math.sin(u * 6) * 0.4, d.z); s.rotation.set(0, Math.PI / 2, -1.25); });
    const v = ease(clamp(c / 3.6)); look(SKYX + lerp(-2, 0, v), lerp(2.6, 3.2, v), lerp(6, 4, v), SKYX, 7, -20, 62); }
  pin(tCore, 1.05); pin(tSuits, 1.05);
  if (!late) tCore.userData.pop((t - 0.3) / 0.35); else tSuits.userData.pop((t - 3.4) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（夜の海辺に戻る）
  shotHouse(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotHouse(t, 0) },
  { a: 9, b: 17, f: shotLab },
  { a: 17, b: 25, f: shotJack },
  { a: 25, b: 33, f: shotSnow },
  { a: 33, b: 42, f: shotFilm },
  { a: 42, b: 49, f: shotSuits },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.0, 4.6, '海辺の豪邸に、<br>ヘリが襲いかかる。'],
  [4.6, 9.0, '家ごと、<br>海へ崩れ落ちた。'],
  [9.2, 13.2, '主人公は、<br>天才発明家の大富豪。'],
  [13.2, 17.0, 'でも最近は、<br>夜も眠れない。'],
  [17.2, 21.0, 'テレビを乗っ取る、<br>謎のテロリスト。'],
  [21.0, 25.0, '季節は、<br>クリスマス。'],
  [25.2, 29.0, '冬の田舎町に、<br>ひとりで不時着。'],
  [29.0, 33.0, '相棒は、<br>科学好きの少年。'],
  [33.2, 37.4, '2013年の、<br>アメリカ映画。'],
  [37.4, 41.8, '人気ヒーローシリーズの、<br>3作目。'],
  [42.2, 45.6, '胸に光る、<br>丸い動力源。'],
  [45.6, 49.0, '赤と金のスーツが、<br>何十体も空を飛ぶ。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>アイアンマン3。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q240', v2: true, answer: 'アイアンマン3',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 24010,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 2.8, 4.6, 9.4, 13.4, 17.4, 18.2, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.1, 'drone', 0.4], [0.3, 'whoosh'], [2.8, 'poof', 0.8], [4.6, 'whoosh'], [5.2, 'poof', 0.5], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.4, 'meter', 0.3], [17.0, 'whoosh'], [18.2, 'meter', 0.4], [21.4, 'whoosh'], [22.2, 'bubble'], [25.0, 'whoosh'], [29.4, 'whoosh'], [33.0, 'whoosh'], [37.6, 'whoosh'], [38.6, 'bubble'], [42.0, 'whoosh'], [42.6, 'meter', 0.4], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'アイアンマン3': 'アイアンマンスリー', '海辺の豪邸': 'うみべのごうてい', '襲いかかる': 'おそいかかる', '家ごと': 'いえごと', '海へ崩れ落ちた': 'うみへくずれおちた', '主人公': 'しゅじんこう', '天才発明家': 'てんさいはつめいか', '大富豪': 'だいふごう', '最近': 'さいきん', '夜も眠れない': 'よるもねむれない', '乗っ取る': 'のっとる', '謎のテロリスト': 'なぞのテロリスト', '季節': 'きせつ', '冬の田舎町': 'ふゆのいなかまち', '不時着': 'ふじちゃく', '相棒': 'あいぼう', '科学好きの少年': 'かがくずきのしょうねん', '2013年': 'にせんじゅうさんねん', 'アメリカ映画': 'アメリカえいが', '人気ヒーローシリーズ': 'にんきヒーローシリーズ', '3作目': 'さんさくめ', '胸に光る': 'むねにひかる', '丸い動力源': 'まるいどうりょくげん', '赤と金': 'あかときん', '何十体も空を飛ぶ': 'なんじったいもそらをとぶ', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n海辺の豪邸に、ヘリが襲いかかる。家ごと、海へ崩れ落ちた。主人公は、天才発明家の大富豪。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', '洋画', '映画好き', 'マーベル'],
  },
});
applyQuizCards({ answer: 'アイアンマン3', info: 'Disney+｜映画・131分', answerSize: 128 });
