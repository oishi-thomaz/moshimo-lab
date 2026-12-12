import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #228 ハリー・ポッターとアズカバンの囚人（映画・イギリス／アメリカ・2004年・141分。Prime Video・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/haripotsutatoazukabannoqiu-ren（定額：Amazon Prime Video・HBO Max on U-Next）と
//   Filmarks の作品ページの配信欄（Prime Video・Hulu 見放題）で2026/12/12確認。
//   Filmarks 4.0・レビュー272,762件 filmarks.com/movies/35140）
// 確かめた事実（2026/12/12）：
//   ・JustWatch の作品紹介（公式のあらすじ）：アズカバン刑務所に史上最強の凶悪犯が収監されていた。ところが彼は脱獄し、しかも主人公の命を狙っている
//   ・Filmarks のあらすじ：13歳になった主人公を待ち受けるのは、不吉な死の予言さえ告げられる中、主人公が直面する両親の死の真相。第3章
//   ・ja.wikipedia.org ハリー・ポッターとアズカバンの囚人 (映画)：2004年のファンタジー映画、イギリス・アメリカ、141分。映画シリーズの第3作。魔法魔術学校に入学して
//     3年目、脱獄した囚人と主人公や亡くなった両親との関係など、主人公の過去の真実を明らかにしようとする姿を描く
//   ・ja.wikipedia.org ハリー・ポッターとアズカバンの囚人（原作のあらすじ）：夏休み、意地悪な親戚に耐えきれず魔法を使って家を飛び出した直後、暗闇の中に大きな黒い犬を目撃する。
//     学校の初戦で吸魂鬼の影響で箒から落ちる（黒い影が学校のまわりをただよう）
// 構成（ヒント6段）：1 意地悪な親せきに、ついカッとなる・家を飛び出した夜、暗がりに大きな黒い犬 → 2 主人公は、13歳の少年・両親は、幼いころに亡くなった
//   → 3 霧の湖のそばの、古い城の学校・黒い影が、空をただよう → 4 脱獄した男が、少年の命を狙う・その男は、亡き両親と関わりがあった
//   → 5 2004年の、イギリス・アメリカ映画・大人気ファンタジーシリーズの3作目 → 6 決め手：魔法学校の、3年生・男が逃げ出したのは、アズカバン
// 脱獄した男の本当の姿・黒い犬の正体・真犯人・結末・時間にまつわる仕掛けは言わない。人物の名前は字幕・札・小物に出さない。映画の映像・ポスター・ロゴ・テーマ曲・
//   俳優の顔・キャラクターの見た目（丸めがね・額の傷）・有名な場面の構図（ふくらんで飛んでいく親戚・紫の3階建てバス・ヒッポグリフに乗って湖の上を飛ぶ場面）は使わない
const S = quizStage({ bg: '#141a26', floor: '#24282e', fogNear: 30, fogFar: 160 });
const qs = S.scene;
const R = rng(22810);

const BOY = { skin: '#f4d3b5', hair: '#1a1410', shirt: '#5a5a66', pants: '#2a2a34' };
const AUNT = { skin: '#f0c8a8', hair: '#8a6a4a', shirt: '#8a4a6a', pants: '#4a3a4a', long: true, skirt: true };
const PALS = [{ skin: '#f4d3b5', hair: '#c8602a', shirt: '#3a3a44', pants: '#2a2a34' }, { skin: '#f0c8a8', hair: '#6a4028', shirt: '#3a3a44', pants: '#2a2a34', long: true, skirt: true }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function robe(p, c = '#1a1a22') { const b = box(0.58, 1.0, 0.34, mat(c)); b.position.y = 0.85; p.add(b); return p; }
// 大きな黒い犬（汎用の形）
function dog() { const g = new THREE.Group(); const k = mat('#0e0e12'); const b = box(0.5, 0.5, 1.2, k); b.position.y = 0.7; g.add(b); const h = box(0.36, 0.36, 0.44, k); h.position.set(0, 1.0, 0.72); g.add(h); const sn = box(0.2, 0.18, 0.24, k); sn.position.set(0, 0.92, 1.0); g.add(sn);
  for (const s of [-1, 1]) { const e = box(0.1, 0.16, 0.06, k); e.position.set(s * 0.12, 1.24, 0.62); g.add(e); const ey = box(0.05, 0.04, 0.02, gl('#e8d060')); ey.position.set(s * 0.09, 1.06, 0.95); g.add(ey); }
  for (const a of [-1, 1]) for (const z of [-1, 1]) { const l = box(0.13, 0.5, 0.13, k); l.position.set(a * 0.17, 0.25, z * 0.45); g.add(l); } const t = box(0.08, 0.08, 0.5, k); t.position.set(0, 0.86, -0.78); t.rotation.x = 0.6; g.add(t); qs.add(g); return g; }
// ぼろ布の黒い影（ただよう）
function shade() { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(0.6, 2.4, 8, 1, true), new THREE.MeshBasicMaterial({ color: '#0a0a10', transparent: true, opacity: 0.85, side: THREE.DoubleSide })); c.rotation.x = Math.PI; g.add(c);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), gl('#0a0a10', 0.9)); h.position.y = 1.2; g.add(h); for (let i = 0; i < 5; i++) { const s = box(0.08, 0.9, 0.02, gl('#14141c', 0.7)); s.position.set(Math.cos(i * 1.3) * 0.45, -1.2, Math.sin(i * 1.3) * 0.45); g.add(s); } qs.add(g); return g; }

// ---------- 1段目. 夕食の食卓（x=20）。向かいで指を突きつける親せき、少年が椅子を倒して立ち上がる → 夜の住宅街、トランクを引く少年と、街灯の下の大きな黒い犬 ----------
const AX = 20;
room(AX, 8, 6, '#c8b090', '#6a4a34', -4);
{ const tb = box(2.4, 0.08, 1.2, mat('#8a5a3a')); tb.position.set(AX, 0.85, -2); qs.add(tb); for (const a of [-1, 1]) for (const z of [-1, 1]) { const l = box(0.08, 0.85, 0.08, mat('#6a4a2a')); l.position.set(AX + a * 1.1, 0.42, -2 + z * 0.5); qs.add(l); }
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.03, 16), mat('#f4f4f4')); p.position.set(AX - 0.8 + i * 0.55, 0.9, -2 + (i % 2 ? 0.3 : -0.3)); qs.add(p); }
  const pic = box(1.0, 0.7, 0.04, mat('#8a7a5a')); pic.position.set(AX - 2, 2.6, -3.88); qs.add(pic); const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.3, 12), gl('#ffe0a0')); lamp.position.set(AX, 3.2, -2); qs.add(lamp); }
const AUNT1 = person(AUNT, AX - 0.4, -3.0, 0); AUNT1.userData.legs.forEach(l => l.rotation.x = -1.5); AUNT1.position.y = -0.36;
const BOY1 = person(BOY, AX + 0.4, -1.0, Math.PI);
const CHAIR1 = new THREE.Group(); { const s = box(0.5, 0.06, 0.5, mat('#6a4a2a')); s.position.y = 0.48; CHAIR1.add(s); const b = box(0.5, 0.6, 0.06, mat('#6a4a2a')); b.position.set(0, 0.8, 0.24); CHAIR1.add(b); } CHAIR1.position.set(AX + 0.4, 0, -0.9); qs.add(CHAIR1);
const GLASS1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.16, 10), gl('#c8e0f0', 0.7)); GLASS1.position.set(AX - 0.4, 0.97, -2.3); qs.add(GLASS1);
const FL1 = new THREE.PointLight('#ffe0a0', 2.4, 8); FL1.position.set(AX, 3, -2); qs.add(FL1);
const NIGHTX = AX + 40;
{ const g = box(30, 0.04, 40, mat('#2a2c34')); g.position.set(NIGHTX, 0.02, -10); qs.add(g); const walk = box(3, 0.06, 40, mat('#4a4c54')); walk.position.set(NIGHTX - 2, 0.04, -10); qs.add(walk);
  for (let i = 0; i < 5; i++) { const h = box(5, 4, 5, mat('#3a3a44')); h.position.set(NIGHTX - 8, 2, -2 - i * 7); qs.add(h); const rf = new THREE.Mesh(new THREE.ConeGeometry(4, 2, 4), mat('#2a2a34')); rf.rotation.y = Math.PI / 4; rf.position.set(NIGHTX - 8, 5, -2 - i * 7); qs.add(rf);
    const w = box(0.04, 0.9, 1.0, gl(i % 2 ? '#ffd890' : '#2a2c34')); w.position.set(NIGHTX - 5.48, 2, -2 - i * 7); qs.add(w); }
  const pole = box(0.12, 4, 0.12, mat('#2a2a2a')); pole.position.set(NIGHTX + 0.4, 2, -9); qs.add(pole); const lt = box(0.4, 0.2, 0.4, gl('#ffe0a0')); lt.position.set(NIGHTX + 0.4, 4, -9); qs.add(lt); }
const BOY1B = person(BOY, NIGHTX - 2, -3, Math.PI);
const TRUNK1 = box(0.5, 0.4, 0.9, mat('#6a3a2a')); qs.add(TRUNK1);
const DOG1 = dog(); DOG1.position.set(NIGHTX + 0.2, 0, -9.4); DOG1.rotation.y = -2.4; DOG1.scale.setScalar(1.3);
const SL1 = new THREE.SpotLight('#ffe0a0', 60, 9, 0.6, 0.5, 1.0); SL1.position.set(NIGHTX + 0.4, 3.9, -9); SL1.target.position.set(NIGHTX + 0.2, 0, -9.4); qs.add(SL1); qs.add(SL1.target);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tAngry = tag('意地悪な親せきに、ついカッとなる', { size: 40, w: 980, bg: '#14161c', sx: 2.15 }); qs.add(tAngry);
const tDog = tag('家を飛び出した夜、暗がりに大きな黒い犬', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tDog);

// ---------- 2段目. 屋根裏の小さな部屋（x=100）。ベッドに座る少年、窓辺のろうそくの小さなケーキ → 写真立ての、顔の描かれていない2人の影 ----------
const BX = 100;
room(BX, 6, 6, '#8a7a64', '#5a4430', -4);
{ const bed = box(1.2, 0.4, 2.2, mat('#6a5a7a')); bed.position.set(BX - 1.6, 0.3, -2.6); qs.add(bed); const pil = box(0.8, 0.14, 0.4, mat('#e8e4dc')); pil.position.set(BX - 1.6, 0.56, -3.4); qs.add(pil);
  const win = box(1.0, 1.0, 0.04, gl('#1a2a4a')); win.position.set(BX + 0.6, 2.4, -3.88); qs.add(win); const sill = box(1.2, 0.08, 0.4, mat('#6a4a2a')); sill.position.set(BX + 0.6, 1.86, -3.7); qs.add(sill);
  const desk = box(1.2, 0.06, 0.6, mat('#6a4a2a')); desk.position.set(BX + 1.8, 0.9, -3.4); qs.add(desk); }
const BOY2 = person(BOY, BX - 1.4, -2.2, 0.4); BOY2.userData.legs.forEach(l => l.rotation.x = -1.5); BOY2.position.y = -0.3;
const CAKE2 = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 16), mat('#f4ecdc')); CAKE2.add(c); const cd = box(0.02, 0.1, 0.02, mat('#e8e0f0')); cd.position.y = 0.11; CAKE2.add(cd); const fl = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 4), gl('#ffc040')); fl.position.y = 0.18; CAKE2.add(fl); } CAKE2.position.set(BX + 0.6, 1.96, -3.7); qs.add(CAKE2);
const CL2 = new THREE.PointLight('#ffb040', 1.6, 4); CL2.position.set(BX + 0.6, 2.3, -3.4); qs.add(CL2);
const FRAME2 = new THREE.Group(); { const f = box(0.7, 0.5, 0.04, mat('#a88a4a')); FRAME2.add(f); const p = box(0.6, 0.4, 0.01, mat('#d8ccb0')); p.position.z = 0.025; FRAME2.add(p);
  for (const s of [-1, 1]) { const sh = new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), gl('#5a4a3a')); sh.position.set(s * 0.12, 0.06, 0.035); FRAME2.add(sh); const bd = box(0.16, 0.14, 0.005, gl('#5a4a3a')); bd.position.set(s * 0.12, -0.08, 0.035); FRAME2.add(bd); } }
FRAME2.position.set(BX + 1.8, 1.18, -3.5); FRAME2.rotation.x = -0.15; qs.add(FRAME2);
const DL2 = new THREE.PointLight('#fff0d0', 0, 3); DL2.position.set(BX + 1.8, 1.8, -2.8); qs.add(DL2);
const t13 = tag('主人公は、13歳の少年', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(t13);
const tParents = tag('両親は、幼いころに亡くなった', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tParents);

// ---------- 3段目. 霧の湖（x=180）。湖の向こうの岩山に建つ、たくさんの塔の古い城 → 曇り空を、黒いぼろ布の影がいくつも漂う ----------
const CX = 180;
{ const lake = box(120, 0.04, 70, new THREE.MeshStandardMaterial({ color: '#2a3a4a', metalness: 0.5, roughness: 0.3 })); lake.position.set(CX, 0.02, -40); qs.add(lake);
  const shore = box(40, 0.3, 6, mat('#3a4a34')); shore.position.set(CX, 0.15, 1); qs.add(shore);
  const rock = new THREE.Mesh(new THREE.ConeGeometry(14, 10, 7), mat('#3a3a40')); rock.position.set(CX + 4, 5, -46); qs.add(rock);
  const towers = [[-6, 16, 1.4], [-3, 20, 1.2], [0, 24, 1.6], [3, 18, 1.2], [6, 22, 1.4], [9, 15, 1.1], [-9, 13, 1.0]];
  towers.forEach(([x, h, r]) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 10), mat('#4a4a54')); t.position.set(CX + 4 + x, 6 + h / 2, -46 + (Math.abs(x) % 3)); qs.add(t);
    const cn = new THREE.Mesh(new THREE.ConeGeometry(r * 1.3, r * 3, 10), mat('#2a2e3a')); cn.position.set(t.position.x, 6 + h + r * 1.5, t.position.z); qs.add(cn);
    for (let k = 0; k < 3; k++) { const w = box(0.3, 0.6, 0.05, gl('#ffd890')); w.position.set(t.position.x, 9 + k * 4, t.position.z + r + 0.02); qs.add(w); } });
  const hall = box(16, 8, 6, mat('#4a4a54')); hall.position.set(CX + 4, 10, -44); qs.add(hall); }
const MIST3 = []; for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(4 + R() * 4, 12, 8), gl('#a8b0bc', 0.18)); m.scale.y = 0.25; m.userData = { x: (R() - 0.5) * 60, z: -10 - R() * 30, p: R() }; qs.add(m); MIST3.push(m); }
const SHADES3 = []; for (let i = 0; i < 6; i++) { const s = shade(); s.userData = { a: i * 1.05, r: 3 + R() * 3, h: 3 + R() * 3 }; SHADES3.push(s); }
const tCastle = tag('霧の湖のそばの、古い城の学校', { size: 40, w: 960, bg: '#14161c', sx: 2.1 }); qs.add(tCastle);
const tShade = tag('黒い影が、空をただよう', { size: 46, w: 880, bg: '#e24050', sx: 1.95 }); qs.add(tShade);

// ---------- 4段目. 石造りの廊下（x=260）。壁に貼られた、顔の部分が黒い手配書を、3人が見上げる → 雨の夜の窓、外の暗がりからこちらを見る影 ----------
const DX = 260;
room(DX, 8, 8, '#6a6660', '#4a4640', -5.4);
{ for (let i = 0; i < 3; i++) { const a = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.2, 6, 16, Math.PI), mat('#5a5650')); a.position.set(DX - 2.6 + i * 2.6, 3.4, -5.2); qs.add(a); }
  for (let i = 0; i < 4; i++) { const tch = box(0.08, 0.3, 0.08, mat('#3a2a1a')); tch.position.set(DX - 3.6 + i * 2.4, 2.6, -5.2); qs.add(tch); const f = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 6), gl('#ffa040')); f.position.set(DX - 3.6 + i * 2.4, 2.86, -5.2); qs.add(f); } }
const POSTER4 = new THREE.Group(); { const p = box(1.2, 1.6, 0.02, mat('#d8c8a0')); POSTER4.add(p); const face = box(0.7, 0.8, 0.01, mat('#1a1a1a')); face.position.set(0, 0.2, 0.015); POSTER4.add(face);
  for (let k = 0; k < 3; k++) { const l = box(0.8 - k * 0.15, 0.06, 0.01, mat('#6a5a3a')); l.position.set(0, -0.45 - k * 0.14, 0.015); POSTER4.add(l); } } POSTER4.position.set(DX, 1.9, -5.26); qs.add(POSTER4);
const TRIO4 = [BOY, ...PALS].map((o, i) => robe(person(o, DX - 0.8 + i * 0.8, -3.6, Math.PI), '#1a1a22'));
const TL4 = new THREE.PointLight('#ffa040', 2.2, 8); TL4.position.set(DX, 2.6, -3.6); qs.add(TL4);
const WINX = DX + 40;
{ const fl = box(6, 0.04, 5, mat('#3a3630')); fl.position.set(WINX, 0.03, -0.5); qs.add(fl);
  for (const sx of [-1, 1]) { const sw = box(0.2, 5, 5, mat('#4a4640')); sw.position.set(WINX + sx * 3, 2.5, -0.5); qs.add(sw); const bw = box(2.2, 5, 0.2, mat('#4a4640')); bw.position.set(WINX + sx * 1.9, 2.5, -3); qs.add(bw); }
  const top = box(1.6, 1.8, 0.2, mat('#4a4640')); top.position.set(WINX, 4.1, -3); qs.add(top); const bot = box(1.6, 1.2, 0.2, mat('#4a4640')); bot.position.set(WINX, 0.6, -3); qs.add(bot);
  const yard = box(20, 0.04, 20, mat('#1e2620')); yard.position.set(WINX, 0.02, -13); qs.add(yard); }
const MOON4 = new THREE.PointLight('#8aa0d0', 6, 10); MOON4.position.set(WINX + 1, 3, -5); qs.add(MOON4);
const WIN4 = box(1.6, 2.0, 0.04, gl('#0e1420', 0.3)); WIN4.position.set(WINX, 2.2, -2.86); qs.add(WIN4);
{ const f1 = box(0.08, 2.1, 0.1, mat('#3a2a1a')); f1.position.set(WINX, 2.2, -2.82); qs.add(f1); const f2 = box(1.7, 0.08, 0.1, mat('#3a2a1a')); f2.position.set(WINX, 2.2, -2.82); qs.add(f2); }
const SIL4 = person({ skin: '#3a3a40', hair: '#0a0a0c', shirt: '#1a1a20', pants: '#1a1a20', long: true }, WINX + 0.3, -6, 0);
const RAIN4 = []; for (let i = 0; i < 60; i++) { const r = box(0.012, 0.3, 0.012, gl('#8898b8', 0.6)); r.userData = { x: (R() - 0.5) * 4, z: -4 - R() * 6, p: R() }; qs.add(r); RAIN4.push(r); }
const tEscape = tag('脱獄した男が、少年の命を狙う', { size: 40, w: 960, bg: '#14161c', sx: 2.1 }); qs.add(tEscape);
const tLink = tag('その男は、亡き両親と関わりがあった', { size: 36, w: 1000, bg: '#e24050', sx: 2.2 }); qs.add(tLink);

// ---------- 5段目. テレビ（x=340）2004 → 棚に並ぶ、背表紙に文字のない分厚い本が3冊、3冊目にスポット ----------
const EX = 340;
room(EX, 10, 8, '#d0c4b0', '#5a4434', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX - 1.6, 0.25, -4.8); qs.add(tvb); const shelf = box(2.4, 0.1, 0.6, mat('#8a6a4a')); shelf.position.set(EX + 2.4, 1.4, -5.0); qs.add(shelf); }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX - 1.6, 1.25, -4.9); qs.add(TV5);
const BOOKS5 = ['#7a2a2a', '#2a4a3a', '#3a3a6a'].map((c, i) => { const b = box(0.26, 0.8, 0.6, mat(c)); b.position.set(EX + 1.9 + i * 0.36, 1.85, -5.0); qs.add(b); const band = box(0.27, 0.06, 0.61, mat('#c8a050')); band.position.set(EX + 1.9 + i * 0.36, 2.05, -5.0); qs.add(band); return b; });
const VIEW5 = person({ skin: '#f4d3b5', hair: '#3a2a20', shirt: '#6a8ab0', pants: '#5a5a6a' }, EX - 1.6, -1.2, Math.PI); VIEW5.userData.legs.forEach(l => l.rotation.x = -1.5); VIEW5.position.y = -0.42;
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX - 1.6, 1.3, -3.8); qs.add(L5);
const SP5 = new THREE.SpotLight('#ffe8a0', 0, 6, 0.25, 0.5, 1); SP5.position.set(EX + 2.62, 3.4, -3.8); SP5.target.position.set(EX + 2.62, 1.85, -5); qs.add(SP5); qs.add(SP5.target);
const N04 = tag('2004', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N04);
const t2004 = tag('2004年の、イギリス・アメリカ映画', { size: 38, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.2 }); qs.add(t2004);
const tThird = tag('大人気ファンタジーシリーズの3作目', { size: 36, w: 1000, bg: '#e24050', sx: 2.2 }); qs.add(tThird);

// ---------- 6段目. 決め手（x=420）。夜の大広間、宙に浮かぶたくさんのろうそく → 荒れた海に浮かぶ、三角の黒い監獄の塔 ----------
const FX = 420;
room(FX, 12, 14, '#5a5650', '#4a3a2a', -10);
{ for (let i = 0; i < 4; i++) { const t = box(1.2, 0.8, 9, mat('#6a4a2a')); t.position.set(FX - 3.6 + i * 2.4, 0.4, -4.5); qs.add(t); }
  for (let i = 0; i < 5; i++) { const w = box(1.0, 3.0, 0.04, gl('#3a4a7a')); w.position.set(FX - 4 + i * 2, 3, -9.88); qs.add(w); } }
const CANDLES6 = []; for (let i = 0; i < 40; i++) { const g = new THREE.Group(); const c = box(0.06, 0.24, 0.06, mat('#f4ecdc')); g.add(c); const f = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 4), gl('#ffc040')); f.position.y = 0.16; g.add(f); g.userData = { x: FX - 5 + R() * 10, y: 3 + R() * 1.6, z: -9 + R() * 8, p: R() * 6 }; qs.add(g); CANDLES6.push(g); }
const HL6 = new THREE.PointLight('#ffc070', 3, 16); HL6.position.set(FX, 4, -4); qs.add(HL6);
const SEAX = FX + 40;
{ const sea = box(160, 0.04, 120, new THREE.MeshStandardMaterial({ color: '#1e2a36', metalness: 0.4, roughness: 0.4 })); sea.position.set(SEAX, 0.02, -50); qs.add(sea);
  const isl = new THREE.Mesh(new THREE.ConeGeometry(10, 3, 8), mat('#2a2a2e')); isl.position.set(SEAX, 1.4, -50); qs.add(isl);
  const prison = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 6, 34, 3), mat('#1a1a1e')); prison.position.set(SEAX, 18, -50); qs.add(prison); }
const WAVES6 = []; for (let i = 0; i < 26; i++) { const w = box(3 + R() * 3, 0.3, 0.4, gl('#8a9aaa', 0.5)); w.userData = { x: SEAX - 30 + R() * 60, z: -10 - R() * 40, p: R() * 6 }; qs.add(w); WAVES6.push(w); }
const tYear3 = tag('魔法学校の、3年生', { size: 48, w: 820, bg: '#14161c', sx: 1.9 }); qs.add(tYear3);
const tAzk = tag('男が逃げ出したのは、アズカバン', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tAzk);

// ---------- shots ----------
const ALL = [tAngry, tDog, t13, tParents, tCastle, tShade, tEscape, tLink, t2004, tThird, tYear3, tAzk, Q1, N04];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SP5.intensity = 0; DL2.intensity = 0; }

function shotRunaway(t, quiz = 0) { // 1段目 0〜9：意地悪な親せきに、ついカッとなる。家を飛び出した夜、暗がりに大きな黒い犬（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 7.0 : t;
  if (k < 4.4) { S.aim(AX, -2); S.hemi.intensity = 0.8; S.key.intensity = 0.6;
    AUNT1.userData.arms[1].rotation.x = -1.4 + Math.sin(k * 6) * 0.15; AUNT1.userData.head.rotation.x = -0.1; AUNT1.userData.head.rotation.z = Math.sin(k * 5) * 0.08;
    const st = clamp((k - 1.8) / 0.4); BOY1.userData.legs.forEach(l => l.rotation.x = lerp(-1.5, 0, st)); BOY1.position.y = lerp(-0.36, 0, st); BOY1.userData.arms.forEach(a => a.rotation.x = -0.3 * st);
    CHAIR1.rotation.x = st * 1.4; CHAIR1.position.z = -0.9 + st * 0.4; GLASS1.rotation.z = st * 1.4; GLASS1.position.y = 0.97 - st * 0.05;
    const u = ease(clamp(k / 4.4)); look(AX + lerp(2.8, 2.5, u), lerp(1.9, 1.8, u), lerp(1.8, 1.4, u), AX - 0.1, 0.9, -2.0, 54);
    pin(Q1, 0.25, 3.4, 0.6); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const c = k - 4.4; S.aim(NIGHTX, -6); S.hemi.intensity = 0.4; S.key.intensity = 0.2; S.darken(0.85, '#04060e');
    const z = -3 - c * 0.8; BOY1B.position.z = z; poseWalk(BOY1B, c * 4.5, 0.6); BOY1B.userData.arms[0].rotation.x = 0.3; TRUNK1.position.set(NIGHTX - 1.6, 0.25, z + 0.8);
    BOY1B.userData.head.rotation.y = c > 1.6 ? 0.5 : 0;
    const v = ease(clamp(c / 4.6)); look(NIGHTX + 1.5, lerp(2.5, 2.3, v), z + lerp(8.4, 7.6, v), NIGHTX - 0.6, 0.8, -8, 58); if (quiz) { pin(Q1, 0.25, 3.4, 0.6); Q1.userData.pop(1); } }
  pin(tAngry, 1.05); pin(tDog, 1.05);
  if (!quiz) { tAngry.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tAngry.visible = false; tDog.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotBoy(t) { // 2段目 9〜17：主人公は、13歳の少年。両親は、幼いころに亡くなった
  base(); lift(0); S.aim(BX, -2); S.hemi.intensity = 0.4; S.key.intensity = 0.2; S.darken(0.85, '#04060e');
  BOY2.userData.head.rotation.y = 0.5; BOY2.userData.head.rotation.x = 0.1;
  if (t < 4.3) { const u = ease(t / 4.3); look(BX + lerp(0.4, 0.2, u), lerp(1.5, 1.4, u), lerp(0.6, 0.2, u), BX - 1.2, 1.0, -2.6, 56); }
  else { const c = t - 4.3; DL2.intensity = 2.2; const v = ease(clamp(c / 3.7)); look(BX + 1.8 + lerp(0.3, 0.2, v), lerp(1.5, 1.45, v), lerp(-2.2, -2.6, v), BX + 1.8, 1.2, -3.5, 46); }
  pin(t13, 1.05); pin(tParents, 1.05);
  t13.userData.pop((t - 0.5) / 0.35); if (t > 4.0) t13.visible = false; tParents.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCastle(t) { // 3段目 17〜25：霧の湖のそばの、古い城の学校。黒い影が、空をただよう
  base(); lift(0); S.aim(CX, -30); S.hemi.intensity = 0.7; S.key.intensity = 0.4; qs.background.set('#6a7280'); qs.fog.color.set('#6a7280'); qs.fog.near = 20; qs.fog.far = 120;
  MIST3.forEach(m => { m.position.set(CX + m.userData.x + Math.sin(t * 0.2 + m.userData.p * 6) * 3, 1.2, m.userData.z); });
  const late = t > 4.3; SHADES3.forEach((s, i) => { s.visible = late; const d = s.userData; const a = d.a + t * 0.35; s.position.set(CX + Math.cos(a) * d.r, d.h + Math.sin(t + i) * 0.3, -6 + Math.sin(a) * d.r * 0.5); s.rotation.z = Math.sin(t * 1.3 + i) * 0.2; });
  if (!late) { const u = ease(t / 4.3); look(CX + lerp(-3, -1, u), lerp(2.4, 2.8, u), 6, CX + 4, 12, -46, 50); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); qs.background.set('#4a5260'); qs.fog.color.set('#4a5260'); look(CX + lerp(0.6, 0.2, v), lerp(1.6, 1.4, v), lerp(4.6, 4.0, v), CX, 4.6, -6, 60); }
  pin(tCastle, 1.05); pin(tShade, 1.05);
  tCastle.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tCastle.visible = false; tShade.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotWanted(t) { // 4段目 25〜33：脱獄した男が、少年の命を狙う。その男は、亡き両親と関わりがあった
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -4); S.hemi.intensity = 0.4; S.key.intensity = 0.2; S.darken(0.8, '#06060c');
    TRIO4.forEach((p, i) => { p.userData.head.rotation.x = -0.25; p.userData.head.rotation.y = (i - 1) * -0.15; });
    const u = ease(t / 4.3); look(DX + lerp(1.8, 1.4, u), lerp(2.6, 2.5, u), lerp(0.6, 0.0, u), DX, 1.8, -5.2, 56); }
  else { const c = t - 4.3; S.aim(WINX, -6); S.hemi.intensity = 0.3; S.key.intensity = 0.15; S.darken(0.9, '#02030a');
    RAIN4.forEach(r => { const u = (c * 1.6 + r.userData.p) % 1; r.position.set(WINX + r.userData.x, 4.4 - u * 4.4, r.userData.z); });
    SIL4.position.z = -6 + c * 0.3;
    const v = ease(clamp(c / 3.7)); look(WINX + lerp(0.5, 0.3, v), lerp(2.0, 1.9, v), lerp(-0.4, -1.2, v), WINX + 0.1, 1.8, -8, 56); }
  pin(tEscape, 1.05); pin(tLink, 1.05);
  tEscape.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tEscape.visible = false; tLink.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2004年の、イギリス・アメリカ映画。大人気ファンタジーシリーズの3作目
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
  TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.5, 0.55 + Math.sin(t * 3.1) * 0.06);
  N04.position.set(EX - 1.6, 1.3, -4.6); N04.userData.pop((t - 1.0) / 0.3); if (t > 4.3) N04.visible = false;
  BOOKS5.forEach((b, i) => b.visible = t > 4.3 + i * 0.3); SP5.intensity = t > 5.4 ? 30 : 0;
  if (t < 4.3) { const u = ease(t / 4.3); look(EX + lerp(0.2, 0.0, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX - 1.4, 1.1, -4.6, 58); }
  else { const v = ease(clamp((t - 4.3) / 4.7)); look(EX + lerp(2.2, 2.3, v), lerp(2.3, 2.15, v), lerp(-1.6, -2.2, v), EX + 2.3, 1.75, -5.0, 54); }
  pin(t2004, 1.05); pin(tThird, 1.05);
  t2004.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2004.visible = false; tThird.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotKey(t) { // 6段目 42〜49（決め手）：魔法学校の、3年生。男が逃げ出したのは、アズカバン
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -5); S.hemi.intensity = 0.4; S.key.intensity = 0.2; S.darken(0.85, '#04060e');
    CANDLES6.forEach(c => { const d = c.userData; c.position.set(d.x, d.y + Math.sin(t * 1.4 + d.p) * 0.08, d.z); });
    const u = ease(t / 3.4); look(FX + lerp(0.4, 0.2, u), lerp(1.8, 2.2, u), lerp(2.4, 1.6, u), FX, 3.2, -8, 60); }
  else { const c = t - 3.4; S.aim(SEAX, -40); S.hemi.intensity = 0.5; S.key.intensity = 0.3; qs.background.set('#3a4250'); qs.fog.color.set('#3a4250'); qs.fog.near = 30; qs.fog.far = 200;
    WAVES6.forEach(w => { const d = w.userData; w.position.set(d.x + Math.sin(c + d.p) * 0.6, 0.15 + Math.sin(c * 2 + d.p) * 0.12, d.z); });
    const v = ease(clamp(c / 3.6)); look(SEAX + lerp(-6, -4, v), lerp(3, 3.6, v), lerp(10, 6, v), SEAX, 14, -50, 56); }
  pin(tYear3, 1.05); pin(tAzk, 1.05);
  if (!late) tYear3.userData.pop((t - 0.3) / 0.35); else tAzk.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（夜道の黒い犬に戻る）
  shotRunaway(7.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotRunaway(t, 0) },
  { a: 9, b: 17, f: shotBoy },
  { a: 17, b: 25, f: shotCastle },
  { a: 25, b: 33, f: shotWanted },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotKey },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '意地悪な親せきに、<br>ついカッとなる。'],
  [4.6, 9.0, '家を飛び出した夜、<br>暗がりに大きな黒い犬。'],
  [9.2, 13.2, '主人公は、<br>13歳の少年。'],
  [13.2, 17.0, '両親は、<br>幼いころに亡くなった。'],
  [17.2, 21.0, '霧の湖のそばの、<br>古い城の学校。'],
  [21.0, 25.0, '黒い影が、<br>空をただよう。'],
  [25.2, 29.0, '脱獄した男が、<br>少年の命を狙う。'],
  [29.0, 33.0, 'その男は、<br>亡き両親と関わりがあった。'],
  [33.2, 37.4, '2004年の、<br>イギリス・アメリカ映画。'],
  [37.4, 41.8, '大人気ファンタジー<br>シリーズの3作目。'],
  [42.2, 45.6, '魔法学校の、<br>3年生。'],
  [45.6, 49.0, '男が逃げ出したのは、<br>アズカバン。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、ハリー・ポッターと<br>アズカバンの囚人。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q228', v2: true, answer: 'ハリー・ポッターとアズカバンの囚人',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'mystery', seed: 22810,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.1, 0.4, 2.0, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 46.0, 56.4],
    sfx: [[0.1, 'drone', 0.3], [2.0, 'poof', 0.6], [4.4, 'whoosh'], [6.4, 'howl', 0.4], [9.0, 'whoosh'], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.2, 'drone', 0.5], [25.0, 'whoosh'], [29.4, 'whoosh'], [33.0, 'whoosh'], [37.6, 'meter', 0.4], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ハリー・ポッター': 'ハリー・ポッター', 'アズカバンの囚人': 'アズカバンのしゅうじん', '意地悪な親せき': 'いじわるなしんせき', 'ついカッとなる': 'ついカッとなる', '家を飛び出した夜': 'いえをとびだしたよる', '暗がりに大きな黒い犬': 'くらがりに、おおきなくろいいぬ', '主人公': 'しゅじんこう', '13歳の少年': 'じゅうさんさいのしょうねん', '両親は': 'りょうしんは', '幼いころに亡くなった': 'おさないころになくなった', '霧の湖': 'きりのみずうみ', '古い城の学校': 'ふるいしろのがっこう', '黒い影': 'くろいかげ', '空をただよう': 'そらをただよう', '脱獄した男': 'だつごくしたおとこ', '少年の命を狙う': 'しょうねんのいのちをねらう', 'その男は': 'そのおとこは', '亡き両親': 'なきりょうしん', '関わりがあった': 'かかわりがあった', '2004年': 'にせんよねん', 'イギリス・アメリカ映画': 'イギリス・アメリカえいが', '大人気ファンタジー': 'だいにんきファンタジー', 'シリーズの3作目': 'シリーズのさんさくめ', '魔法学校': 'まほうがっこう', '3年生': 'さんねんせい', '男が逃げ出したのは': 'おとこがにげだしたのは', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n意地悪な親せきに、ついカッとなる。家を飛び出した夜、暗がりに大きな黒い犬。主人公は、13歳の少年。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', 'Hulu', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'ハリー・ポッターと<br>アズカバンの囚人', info: 'Prime Video・Hulu｜映画・141分', answerSize: 96 });
