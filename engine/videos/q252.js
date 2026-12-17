import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards, makeDisc, makeBars } from './quiz-kit.js';

// タイトル当てクイズ #252 ラーゲリより愛を込めて（映画・日本・2022年12月9日公開・133分。Netflix・U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/fragments-of-the-last-will（定額：Amazon Prime Video・Netflix・U-NEXT）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/99768（Prime Video・U-NEXT・Lemino・Netflix 見放題）で2026/12/17確認。
//   Filmarks 4.1・レビュー101,965件 filmarks.com/movies/99768（上映日 2022年12月9日・133分））
// 確かめた事実（2026/12/17）：
//   ・ja.wikipedia.org ラーゲリより愛を込めて：2022年12月9日公開の日本映画。原作は辺見じゅんのノンフィクション『収容所（ラーゲリ）から来た遺書』。主演は二宮和也。
//     ロシア語が堪能で満鉄調査部に勤める山本幡男は、妻と4人の幼い子供たちとハルビンで暮らしていた。終戦によりソ連軍の捕虜とされた。妻子はなんとか日本に戻れた。
//     帰国のためにシベリア鉄道に乗せられたが、途中で下車させられた一部の兵士たちは、そのまま別の収容所に送られた。冬期には零下40度にもなる過酷なシベリアで強制労働。
//     生きる気力を失い荒んで行く仲間たちを「諦めるな！」と励まし続ける。主題歌 Mrs. GREEN APPLE「Soranji」
//   ・Filmarks の作品ページのあらすじ：シベリアの強制収容所（ラーゲリ）に抑留された日本人捕虜たちは、零下40度にもなる過酷な環境の中、わずかな食糧のみで重い労働を強いられた。
//     山本幡男は生きる希望を捨てず、帰国（ダモイ）を信じて周囲の人々を励まし続ける
// 構成（ヒント6段）：1 家に帰れるはずの列車が・途中で止まり、降ろされる → 2 主人公は、語学が得意な男（ロシア語が堪能）・妻と4人の子どもは、先に国へ帰れた
//   → 3 冬は、零下40度の凍った大地・わずかな食べ物で、重い労働の毎日 → 4 希望をなくしていく仲間を・あきらめるなと、励まし続ける
//   → 5 2022年の、日本映画・主演は、二宮和也 → 6 決め手：主題歌は、Mrs. GREEN APPLE・タイトルの言葉は、ロシア語で収容所
// 結末（主人公の体のこと・仲間たちの行動・家族に届くもの）は言わない。人物・地名・国名は字幕・札・小物に出さない（列車・小屋・看板は文字なし）。
//   俳優の顔・ポスター・ロゴ・有名な場面の構図は使わない。人と景色は汎用の3D、主題歌の音源・ジャケットは使わない
const S = quizStage({ bg: '#c8d0d8', floor: '#e8ecf0', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(25210);

const MAN = { skin: '#e8c0a0', hair: '#1a1410', shirt: '#6a6448', pants: '#5a5440' };
const POW = (i) => ({ skin: ['#e8c0a0', '#dcb090', '#e0b898'][i % 3], hair: '#1a1410', shirt: ['#6a6448', '#5e5a44', '#726a50'][i % 3], pants: '#4e4a3a' });
const GUARD = { skin: '#f0d0b8', hair: '#8a6a4a', shirt: '#5a5e64', pants: '#3a3e44' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function cap(p, col = '#5a5a40') { const c = box(0.44, 0.12, 0.42, mat(col)); c.position.y = 0.5; p.userData.head.add(c); const b = box(0.3, 0.03, 0.14, mat(col)); b.position.set(0, 0.44, 0.24); p.userData.head.add(b); }
const SNOW = []; for (let i = 0; i < 110; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.04, 5, 4), gl('#ffffff', 0.9)); s.userData.s = [R(), R(), R()]; qs.add(s); SNOW.push(s); }
function snow(t, speed = 1.2, wind = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); SNOW.forEach(s => { const [a, b, c] = s.userData.s; s.visible = true; s.position.copy(cam.position).addScaledVector(_f, 2 + c * 8); s.position.x += (a - 0.5) * 8 + ((t * wind + a * 3) % 3); s.position.y = cam.position.y - 3 + ((b * 7 - t * speed) % 7 + 7) % 7; }); }

// ---------- 1段目. 雪の荒野に止まった長い列車（x=20）。貨車の戸が開き、男たちが降ろされる ----------
const AX = 20;
{ const rail = box(80, 0.1, 2.4, mat('#5a5048')); rail.position.set(AX, 0.06, -6); qs.add(rail); for (let i = 0; i < 40; i++) { const sl = box(0.3, 0.08, 2.8, mat('#4a3e34')); sl.position.set(AX - 40 + i * 2, 0.05, -6); qs.add(sl); }
  for (let i = 0; i < 12; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(1.0, 4, 7), mat('#3a4a3e')); tr.position.set(AX - 30 + i * 5.5 + R() * 2, 2, -22 - R() * 8); qs.add(tr); } }
const CARS1 = []; for (let i = 0; i < 6; i++) { const g = new THREE.Group(); const b = box(6, 2.6, 2.6, mat('#5a3a2a')); b.position.y = 1.9; g.add(b); const rf = box(6.2, 0.2, 2.8, mat('#e8ecf0')); rf.position.y = 3.3; g.add(rf);
  for (const x of [-2, 2]) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.2, 12), mat('#1a1a1a')); w.rotation.x = Math.PI / 2; w.position.set(x, 0.5, s * 1.1); g.add(w); }
  const door = box(1.6, 2.0, 0.06, mat('#3a2418')); door.position.set(0.6, 1.8, 1.32); g.add(door); g.userData.door = door; const dark = box(1.6, 2.0, 0.04, mat('#0a0806')); dark.position.set(0, 1.8, 1.31); g.add(dark);
  g.position.set(AX - 14 + i * 6.4, 0, -6); qs.add(g); CARS1.push(g); }
const MEN1 = []; for (let i = 0; i < 7; i++) { const p = person(POW(i), AX + (i - 3) * 0.9, -3.6 - (i % 2) * 0.6, 0.2); cap(p); MEN1.push(p); }
const GU1 = [person(GUARD, AX + 3.6, -2.6, -0.8), person(GUARD, AX - 3.6, -2.8, 0.8)]; GU1.forEach(g => cap(g, '#4a4e54'));
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tTrain = tag('家に帰れるはずの列車が', { size: 46, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tTrain);
const tOff = tag('途中で止まり、降ろされる', { size: 44, w: 920, bg: '#e24050', sx: 2.0 }); qs.add(tOff);

// ---------- 2段目. 雪の中、ノートに文字を書きとめる男（x=100）→ 青い海を行く船の甲板で手をふる、母と4人の子ども ----------
const BX = 100;
{ const g = box(40, 0.04, 20, mat('#e8ecf0')); g.position.set(BX, 0.02, -6); qs.add(g); const hut = box(8, 3, 4, mat('#6a5a48')); hut.position.set(BX - 2, 1.5, -9); qs.add(hut); const hr = box(8.4, 0.3, 4.4, mat('#e8ecf0')); hr.position.set(BX - 2, 3.1, -9); qs.add(hr); }
const MAN2 = person(MAN, BX, -4, 0.3); cap(MAN2);
const BOOK2 = new THREE.Group(); { const c = box(0.36, 0.03, 0.26, mat('#3a3a5a')); BOOK2.add(c); const pg = box(0.34, 0.035, 0.24, mat('#f4f0e4')); pg.position.y = 0.01; BOOK2.add(pg); for (let i = 0; i < 4; i++) { const l = box(0.22, 0.004, 0.012, gl('#3a3a3a')); l.position.set(0, 0.03, -0.07 + i * 0.05); BOOK2.add(l); } }
qs.add(BOOK2);
const CYR2 = []; for (let i = 0; i < 5; i++) { const t = tag(['A', 'あ', 'Я', '文', 'B'][i], { size: 70, w: 120, h: 120, bg: 'rgba(255,255,255,.9)', color: '#3a5a8a', sx: 0.26 }); qs.add(t); CYR2.push(t); }
const SEX = BX + 40;
{ const sea = box(60, 0.05, 40, mat('#3a7ab0')); sea.position.set(SEX, 0.02, -10); qs.add(sea); }
const SHIP2 = new THREE.Group(); { const h = box(10, 1.6, 3.4, mat('#e8e4dc')); h.position.y = 0.8; SHIP2.add(h); const dk = box(9.6, 0.1, 3.0, mat('#a88a5a')); dk.position.y = 1.65; SHIP2.add(dk); const cb = box(3, 1.6, 2.4, mat('#f4f0e8')); cb.position.set(-2.4, 2.5, 0); SHIP2.add(cb); const fn = box(0.8, 1.6, 0.8, mat('#2a2a2a')); fn.position.set(-2.4, 4, 0); SHIP2.add(fn); const rl = box(9.6, 0.5, 0.05, mat('#f4f4f4')); rl.position.set(0, 1.95, 1.48); SHIP2.add(rl); }
SHIP2.position.set(SEX, 0, -6); qs.add(SHIP2);
const FAM2 = [person({ skin: '#f0d0b8', hair: '#1a1410', shirt: '#8a6a7a', pants: '#4a3a44', long: true, skirt: true }, SEX + 0.6, -5.2, 0, 1.7)];
[[1.4, 0.72], [2.0, 0.62], [2.5, 0.52], [2.9, 0.42]].forEach(([x, sc], i) => { const k = person({ skin: '#f4d6c0', hair: '#1a1410', shirt: ['#c8a878', '#7a8aa8', '#a87a7a', '#8aa87a'][i], pants: '#4a4a54', scale: sc, long: i === 1, skirt: i === 1 }, SEX + x, -5.2, 0, 1.7); FAM2.push(k); });
const tRus = tag('主人公は、語学が得意な男', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tRus);
const tFam = tag('妻と4人の子どもは、先に国へ帰れた', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tFam);

// ---------- 3段目. 吹雪の森で丸太を運ぶ男たちと、−40の寒暖計 → 小屋の中、ほんの少しのスープ ----------
const CX = 180;
{ const g = box(40, 0.04, 30, mat('#e8ecf0')); g.position.set(CX, 0.02, -8); qs.add(g); for (let i = 0; i < 16; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(0.9, 4.4, 7), mat('#2e3e34')); tr.position.set(CX - 14 + (i % 8) * 4 + R(), 2.2, -10 - Math.floor(i / 8) * 5); qs.add(tr); } }
const LOGS3 = [0, 1].map(i => { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 4.2, 10), mat('#7a5a3a')); l.rotation.z = Math.PI / 2; qs.add(l); return l; });
const CARRY3 = []; for (let i = 0; i < 4; i++) { const p = person(POW(i), 0, 0, Math.PI / 2); cap(p); CARRY3.push(p); }
const THERM3 = new THREE.Group(); { const b = box(0.36, 1.8, 0.08, mat('#f4f4f4')); THERM3.add(b); const tube = box(0.06, 1.4, 0.02, mat('#d8d8d8')); tube.position.z = 0.05; THERM3.add(tube); const red = box(0.06, 0.14, 0.025, gl('#d82a2a')); red.position.set(0, -0.62, 0.06); THERM3.add(red); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), gl('#d82a2a')); bulb.position.set(0, -0.78, 0.05); THERM3.add(bulb); }
THERM3.position.set(CX + 1.7, 1.6, -3.4); qs.add(THERM3);
const N40 = tag('−40℃', { size: 90, w: 360, h: 150, bg: '#3a6ab8', sx: 1.1 }); qs.add(N40);
const HTX = CX + 30;
room(HTX, 8, 6, '#5a4a38', '#4a3e30', -4);
{ const tb = box(3.6, 0.08, 1.0, mat('#7a5a3a')); tb.position.set(HTX, 0.8, -2.2); qs.add(tb); }
const BOWLS3 = [-1.2, 0, 1.2].map(x => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.13, 0.14, 14), mat('#8a8a90')); g.add(b); const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.01, 14), mat('#c8b890')); sp.position.y = -0.02; g.add(sp); g.position.set(HTX + x, 0.91, -2.2); qs.add(g); return g; });
const EAT3 = [-1.2, 0, 1.2].map((x, i) => { const p = person(POW(i), HTX + x, -1.4, Math.PI); sit(p, -0.36); return p; });
const L3 = new THREE.PointLight('#ffc880', 3.6, 7); L3.position.set(HTX, 2.4, -1.2); qs.add(L3);
const tCold = tag('冬は、零下40度の凍った大地', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tCold);
const tWork = tag('わずかな食べ物で、重い労働の毎日', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tWork);

// ---------- 4段目. 夜の小屋（x=260）。うなだれる仲間たちの前で、立ち上がって声をかける男 → 雪の外で、朝日を見上げる男たち ----------
const DX = 260;
room(DX, 10, 7, '#4a3c2e', '#3a3026', -5);
{ for (const s of [-1, 1]) { const bk = box(1.0, 0.4, 5, mat('#6a5440')); bk.position.set(DX + s * 1.45, 0.2, -2.4); qs.add(bk); } }
const SAD4 = []; for (let i = 0; i < 6; i++) { const p = person(POW(i), DX + (i % 2 ? 1.2 : -1.2), -3.4 + Math.floor(i / 2) * 1.2, i % 2 ? -Math.PI / 2 : Math.PI / 2, 0); sit(p, -0.1); p.userData.head.rotation.x = 0.55; SAD4.push(p); }
const MAN4 = person(MAN, DX, -4.5, 0); cap(MAN4);
const L4 = new THREE.PointLight('#ffb870', 2.4, 7); L4.position.set(DX, 2.6, -2.2); qs.add(L4);
const SUX = DX + 30;
{ const g = box(40, 0.04, 30, mat('#e8ecf0')); g.position.set(SUX, 0.02, -8); qs.add(g); const sun = new THREE.Mesh(new THREE.CircleGeometry(2.2, 28), gl('#ffd890')); sun.position.set(SUX, 4, -40); qs.add(sun); }
const UP4 = []; for (let i = 0; i < 5; i++) { const p = person(i === 2 ? MAN : POW(i), SUX - 2.4 + i * 1.2, -4 - Math.abs(i - 2) * 0.4, Math.PI); cap(p); p.userData.head.rotation.x = -0.35; UP4.push(p); }
const tHope = tag('希望をなくしていく仲間を', { size: 44, w: 920, bg: '#14161c', sx: 2.0 }); qs.add(tHope);
const tCheer = tag('あきらめるなと、励まし続ける', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tCheer);

// ---------- 5段目. 2022（x=340）。夜の部屋のテレビ → 舞台のスポットライトに立つひとりの男 ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#c8d8e8')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#7a6a9a', pants: '#5a5a6a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#c8d8ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N22 = tag('2022', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N22);
const STX = EX + 30;
room(STX, 12, 8, '#1a1a24', '#2a2226', -5);
{ const st = box(8, 0.5, 4, mat('#4a3a30')); st.position.set(STX, 0.25, -3); qs.add(st); }
const ACT5 = person({ skin: '#e8c0a0', hair: '#1a1410', shirt: '#2a2a34', pants: '#2a2a34' }, STX, -3, 0, 0.5);
const SP5 = new THREE.SpotLight('#fff0d0', 0, 12, 0.32, 0.5, 1); SP5.position.set(STX, 6, -0.5); SP5.target.position.set(STX, 0.5, -3); qs.add(SP5); qs.add(SP5.target);
const t2022 = tag('2022年の、日本映画', { size: 46, w: 880, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2022);
const tNino = tag('主演は、二宮和也', { size: 48, w: 860, bg: '#e24050', sx: 1.9 }); qs.add(tNino);

// ---------- 6段目. 決め手（x=420）。ジャケットのない無地のディスクと音のバー → 雪の中の高い見張り台と、とげのある鉄線の柵 ----------
const FX = 420;
room(FX, 10, 8, '#1a2a24', '#202a26', -5);
const DISC6 = makeDisc('#2eaa5a'); DISC6.scale.setScalar(0.75); DISC6.position.set(FX - 0.6, 1.9, -3); qs.add(DISC6);
const BARS6 = makeBars(7, '#2eaa5a'); BARS6.position.set(FX + 1.2, 1.0, -3); qs.add(BARS6);
const L6 = new THREE.PointLight('#c8ffd8', 2.2, 8); L6.position.set(FX, 3, -1); qs.add(L6);
const CPX = FX + 40;
{ const g = box(60, 0.04, 40, mat('#e8ecf0')); g.position.set(CPX, 0.02, -10); qs.add(g);
  for (let i = 0; i < 14; i++) { const p = box(0.14, 2.6, 0.14, mat('#4a3a2a')); p.position.set(CPX - 13 + i * 2, 1.3, -6); qs.add(p); }
  for (let k = 0; k < 5; k++) { const w = box(26, 0.025, 0.025, mat('#5a5a5a')); w.position.set(CPX, 0.5 + k * 0.48, -6); qs.add(w); for (let i = 0; i < 40; i++) { const b = box(0.06, 0.06, 0.06, mat('#5a5a5a')); b.position.set(CPX - 13 + i * 0.65 + (k % 2) * 0.3, 0.5 + k * 0.48, -6); b.rotation.set(0.7, 0.7, 0); qs.add(b); } }
  const tw = new THREE.Group(); for (const [x, z] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) { const l = box(0.18, 6, 0.18, mat('#4a3a2a')); l.position.set(x, 3, z); tw.add(l); } const cab = box(2.6, 1.4, 2.6, mat('#5a4a38')); cab.position.y = 6.6; tw.add(cab); const rf = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1, 4), mat('#3a3028')); rf.rotation.y = Math.PI / 4; rf.position.y = 7.8; tw.add(rf);
  tw.position.set(CPX + 4, 0, -10); qs.add(tw);
  for (let i = 0; i < 4; i++) { const b = box(6, 2.4, 3, mat('#6a5a48')); b.position.set(CPX - 9 + i * 7, 1.2, -16); qs.add(b); const r = box(6.2, 0.2, 3.2, mat('#e8ecf0')); r.position.set(CPX - 9 + i * 7, 2.5, -16); qs.add(r); } }
const tSong = tag('主題歌は、Mrs. GREEN APPLE', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tSong);
const tWord = tag('タイトルの言葉は、ロシア語で収容所', { size: 34, w: 1020, bg: '#e6b450', color: '#14161c', sx: 2.2 }); qs.add(tWord);

// ---------- shots ----------
const ALL = [tTrain, tOff, tRus, tFam, tCold, tWork, tHope, tCheer, t2022, tNino, tSong, tWord, Q1, ...CYR2, N40, N22];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SNOW.forEach(s => s.visible = false); SP5.intensity = 0; }
function hold(p, obj, arm = 1, off = [0, -0.62, 0.12]) { p.updateMatrixWorld(); const a = p.userData.arms[arm]; a.updateMatrixWorld(); obj.position.copy(new THREE.Vector3(...off).applyMatrix4(a.matrixWorld)); }

function shotTrain(t, quiz = 0) { // 1段目 0〜9：家に帰れるはずの列車が、途中で止まり、降ろされる（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  S.aim(AX, -5); S.hemi.intensity = 1.1; S.key.intensity = 0.8;
  CARS1.forEach((c, i) => { c.userData.door.position.x = 0.6 + ease(clamp((k - 0.2 - i * 0.15) / 0.8)) * 1.4; });
  MEN1.forEach((p, i) => { const w = clamp((k - 0.4 - i * 0.35) / 1.4); p.visible = w > 0 || quiz; p.position.set(AX - 6 + i * 2.1, 0, lerp(-4.4, -2.6, quiz ? 1 : ease(w))); p.rotation.y = 0.0; poseWalk(p, k * 5 + i, w < 1 ? 0.6 : 0); p.userData.head.rotation.x = 0.25; });
  GU1.forEach(g => g.userData.arms[0].rotation.x = -0.4);
  if (k < 4.6) { const u = ease(clamp(k / 4.6)); look(AX + lerp(-1.0, -0.6, u), lerp(2.6, 2.4, u), lerp(7.2, 6.0, u), AX, 1.6, -4.2, 58); }
  else { const c = k - 4.6; const v = ease(clamp(c / 4.4)); look(AX + lerp(6, 4.6, v), lerp(1.7, 1.6, v), lerp(1.2, 0.6, v), AX - 2, 1.3, -3.4, 56); }
  snow(k, 0.9, 0.4);
  pin(Q1, 0.55, 3.4, 0.7); Q1.userData.pop(quiz ? 1 : (k > 2.6 && k < 4.6 ? (k - 2.6) / 0.3 : 0));
  pin(tTrain, 1.05); pin(tOff, 1.05);
  if (!quiz) { tTrain.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tTrain.visible = false; tOff.userData.pop((t - 4.7) / 0.35); }
  return qs;
}
function shotFamily(t) { // 2段目 9〜17：主人公は、ロシア語が得意な男。妻と4人の子どもは、先に国へ帰れた
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -4); S.hemi.intensity = 1.1; S.key.intensity = 0.8;
    MAN2.userData.arms.forEach(a => a.rotation.x = -1.0); hold(MAN2, BOOK2, 0, [0.16, -0.62, 0.12]); BOOK2.rotation.set(0.3, 0.3, 0); BOOK2.visible = true; MAN2.userData.head.rotation.x = 0.4;
    CYR2.forEach((c, i) => { c.position.set(BX - 0.64 + i * 0.32, 2.22 + Math.sin(t * 2 + i) * 0.04, -3.7); c.userData.pop((t - 0.8 - i * 0.3) / 0.3); });
    const u = ease(t / 4.3); look(BX + lerp(0.8, 0.6, u), lerp(1.9, 1.85, u), lerp(-0.4, -1.2, u), BX, 1.6, -4, 58); snow(t, 0.8); }
  else { const c = t - 4.3; S.aim(SEX, -6); S.hemi.intensity = 1.3; S.key.intensity = 1.3; qs.background.set('#b8d8f0'); qs.fog.color.set('#b8d8f0'); BOOK2.visible = false;
    SHIP2.position.x = SEX + c * 0.4; SHIP2.rotation.z = Math.sin(c * 1.2) * 0.02; FAM2.forEach((p, i) => { p.position.x = SEX + [0.6, 1.4, 2.0, 2.5, 2.9][i] + c * 0.4; p.userData.arms[1].rotation.x = -2.6 + Math.sin(c * 6 + i) * 0.3; });
    const v = ease(clamp(c / 3.7)); look(SEX + 1.8 + c * 0.4, lerp(3.0, 2.9, v), lerp(1.4, 0.4, v), SEX + 1.9 + c * 0.4, 2.4, -5.2, 58); }
  pin(tRus, 1.05); pin(tFam, 1.05);
  tRus.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tRus.visible = false; tFam.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCold(t) { // 3段目 17〜25：冬は、零下40度の凍った大地。わずかな食べ物で、重い労働の毎日
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -4); S.hemi.intensity = 0.9; S.key.intensity = 0.6; qs.background.set('#a8b4c0'); qs.fog.color.set('#a8b4c0');
    const x = CX - 2 + t * 0.5; CARRY3.forEach((p, i) => { p.position.set(x + (i % 2) * 2.2 - 1.1, 0, -4.4 + Math.floor(i / 2) * 1.0); poseWalk(p, t * 4 + i, 0.5); p.userData.arms.forEach(a => a.rotation.x = -2.9); p.userData.head.rotation.x = 0.3; });
    LOGS3.forEach((l, i) => l.position.set(x, 2.25, -4.4 + i * 1.0));
    N40.position.set(CX + 1.2, 2.75, -3.4); N40.userData.pop((t - 1.2) / 0.3);
    const u = ease(t / 4.3); look(CX + lerp(3.4, 3.0, u), lerp(2.2, 2.1, u), lerp(1.6, 0.8, u), CX + 0.6, 1.8, -4, 60); snow(t, 2.6, 2.0); }
  else { const c = t - 4.3; S.aim(HTX, -2); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.6, '#0a0806');
    EAT3.forEach((p, i) => { p.userData.head.rotation.x = 0.5; p.userData.arms[0].rotation.x = -0.9 - Math.sin(c * 2 + i) * 0.1; });
    const v = ease(clamp(c / 3.7)); look(HTX + lerp(0.3, 0.2, v), lerp(2.2, 2.0, v), lerp(-3.6, -3.4, v), HTX, 0.9, -2.0, 54); }
  pin(tCold, 1.05); pin(tWork, 1.05);
  tCold.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tCold.visible = false; tWork.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCheer(t) { // 4段目 25〜33：希望をなくしていく仲間を、あきらめるなと、励まし続ける
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -2); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.7, '#08060a');
    const up = ease(clamp((t - 1.4) / 0.6)); MAN4.userData.arms[0].rotation.x = -2.6 * up; MAN4.userData.arms[1].rotation.x = -0.6 * up;
    SAD4.forEach((p, i) => p.userData.head.rotation.x = 0.55 - up * 0.4 * (i % 2 ? 1 : 0.6));
    const u = ease(t / 4.3); look(DX + lerp(0.3, 0.2, u), lerp(2.3, 2.2, u), lerp(1.6, 1.0, u), DX, 1.2, -3.0, 64); }
  else { const c = t - 4.3; S.aim(SUX, -4); S.hemi.intensity = 1.0; S.key.intensity = 0.8; qs.background.set('#f0c8a0'); qs.fog.color.set('#f0c8a0');
    UP4.forEach((p, i) => { p.userData.head.rotation.x = -0.35; if (i === 2) p.userData.arms[1].rotation.z = -0.3; });
    const v = ease(clamp(c / 3.7)); look(SUX + lerp(0.4, 0.2, v), lerp(1.5, 1.4, v), lerp(0.4, -0.6, v), SUX, 2.2, -10, 60); snow(c, 0.5); }
  pin(tHope, 1.05); pin(tCheer, 1.05);
  tHope.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tHope.visible = false; tCheer.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2022年の、日本映画。主演は、二宮和也
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.58 + Math.sin(t * 1.3) * 0.03, 0.3, 0.75 + Math.sin(t * 3.1) * 0.04);
    N22.position.set(EX, 1.3, -4.6); N22.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(STX, -3); S.hemi.intensity = 0.25; S.key.intensity = 0.15; S.darken(0.9, '#040306'); SP5.intensity = c > 0.4 ? 14 : 0;
    ACT5.userData.head.rotation.x = -0.1;
    const v = ease(clamp(c / 4.7)); look(STX + lerp(0.3, 0.1, v), lerp(2.0, 1.95, v), lerp(2.6, 1.6, v), STX, 1.8, -3, 58); }
  pin(t2022, 1.05); pin(tNino, 1.05);
  t2022.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2022.visible = false; tNino.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCamp(t) { // 6段目 42〜49（決め手）：主題歌は、Mrs. GREEN APPLE。タイトルの言葉は、ロシア語で収容所
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -3); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.8, '#020806');
    DISC6.rotation.z = -t * 2.4; BARS6.userData.update(t);
    const u = ease(t / 3.4); look(FX + lerp(0.3, 0.1, u), lerp(1.9, 1.8, u), lerp(3.6, 3.0, u), FX + 0.1, 1.6, -3, 58); }
  else { const c = t - 3.4; S.aim(CPX, -8); S.hemi.intensity = 0.9; S.key.intensity = 0.6; qs.background.set('#a8b0b8'); qs.fog.color.set('#a8b0b8');
    const v = ease(clamp(c / 3.6)); look(CPX + lerp(-2.0, -1.4, v), lerp(2.2, 2.4, v), lerp(2.0, 0.6, v), CPX + 2, 3.2, -9, 60); snow(c, 1.4, 0.6); }
  pin(tSong, 1.05); pin(tWord, 1.05);
  if (!late) tSong.userData.pop((t - 0.3) / 0.35); else tWord.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（雪の中の列車に戻る）
  shotTrain(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotTrain(t, 0) },
  { a: 9, b: 17, f: shotFamily },
  { a: 17, b: 25, f: shotCold },
  { a: 25, b: 33, f: shotCheer },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotCamp },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '家に帰れるはずの<br>列車が、'],
  [4.6, 9.0, '途中で止まり、<br>降ろされる。'],
  [9.2, 13.2, '主人公は、<br>語学が得意な男。'],
  [13.2, 17.0, '妻と4人の子どもは、<br>先に国へ帰れた。'],
  [17.2, 21.0, '冬は、零下40度の<br>凍った大地。'],
  [21.0, 25.0, 'わずかな食べ物で、<br>重い労働の毎日。'],
  [25.2, 29.0, '希望をなくしていく<br>仲間を、'],
  [29.0, 33.0, 'あきらめるなと、<br>励まし続ける。'],
  [33.2, 37.4, '2022年の、<br>日本映画。'],
  [37.4, 41.8, '主演は、<br>二宮和也。'],
  [42.2, 45.6, '主題歌は、<br>Mrs. GREEN APPLE。'],
  [45.6, 49.0, 'タイトルの言葉は、<br>ロシア語で収容所。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ラーゲリより愛を込めて。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q252', v2: true, answer: 'ラーゲリより愛を込めて',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'emotional', seed: 25210,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.3, 'whoosh'], [4.8, 'whoosh'], [9.0, 'whoosh'], [10.0, 'bubble'], [13.4, 'whoosh'], [17.0, 'whoosh'], [18.4, 'bubble'], [21.4, 'whoosh'], [25.0, 'whoosh'], [29.4, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.6, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ラーゲリより愛を込めて': 'ラーゲリよりあいをこめて', '家に帰れるはず': 'いえにかえれるはず', '列車': 'れっしゃ', '途中で止まり': 'とちゅうでとまり', '降ろされる': 'おろされる', '主人公': 'しゅじんこう', '語学が得意な男': 'ごがくがとくいなおとこ', '妻と4人の子ども': 'つまとよにんのこども', '先に国へ帰れた': 'さきにくにへかえれた', '冬は': 'ふゆは', '零下40度': 'れいかよんじゅうど', '凍った大地': 'こおっただいち', 'わずかな食べ物': 'わずかなたべもの', '重い労働の毎日': 'おもいろうどうのまいにち', '希望をなくしていく': 'きぼうをなくしていく', '仲間': 'なかま', '励まし続ける': 'はげましつづける', '2022年': 'にせんにじゅうにねん', '日本映画': 'にほんえいが', '主演': 'しゅえん', '二宮和也': 'にのみやかずなり', '主題歌': 'しゅだいか', 'Mrs. GREEN APPLE': 'ミセスグリーンアップル', 'タイトルの言葉': 'タイトルのことば', 'ロシア語で収容所': 'ロシアごでしゅうようじょ', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n家に帰れるはずの列車が、途中で止まり、降ろされる。主人公は、語学が得意な男。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'U-NEXT', '映画好き', '邦画'],
  },
});
applyQuizCards({ answer: 'ラーゲリより<br>愛を込めて', info: 'Netflix・U-NEXT｜映画・133分', answerSize: 112 });
