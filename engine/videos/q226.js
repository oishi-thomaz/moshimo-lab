import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #226 BANANA FISH（日本のアニメ・2018年・全24話。FOD・Hulu・Netflix・U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/bananahuitsushiyu（定額：FOD・Hulu・Netflix・U-NEXT・アニメタイムズ）と
//   Filmarks の作品ページの配信欄（U-NEXT・DMM TV・FOD・Hulu・Netflix ほか 見放題）で2026/12/12確認。
//   Filmarks 4.3・レビュー33,392件 filmarks.com/animes/23/41）
// 確かめた事実（2026/12/12）：
//   ・Filmarks・JustWatch の作品紹介（公式のあらすじ）：ニューヨーク。並外れて整った容姿と、卓越した戦闘力を持つ少年。ストリートギャングを束ねる彼は
//     手下に殺された男が死ぬ間際に“バナナフィッシュ”という謎の言葉を発するのを聞く。同じころ、カメラマンの助手として取材にやってきた日本人の少年と出会う。
//     二人はともに“バナナフィッシュ”の謎を追い求めることに
//   ・ja.wikipedia.org BANANA FISH：吉田秋生の漫画。別冊少女コミック（小学館）1985年5月号〜1994年4月号。テレビアニメは MAPPA 制作、
//     フジテレビほかで2018年7月6日〜12月21日・全24話。1973年、ベトナム戦争の最中に兵士が仲間に銃を乱射し、謎の言葉をつぶやく（物語の発端）
// 構成（ヒント6段）：1 撃たれた男が、最後に・謎の言葉を言い残す → 2 主人公は、ギャングを束ねる少年・整った顔と、ずば抜けた強さ
//   → 3 何年も前、遠い戦場で・兵士が、同じ言葉をつぶやいた → 4 取材に来た、日本人の少年と出会う・ふたりで、言葉の謎を追う
//   → 5 2018年の、日本のアニメ・原作は、80年代の少女漫画 → 6 決め手：舞台は、ニューヨーク・謎の言葉は、バナナフィッシュ
// 言葉の正体・黒幕・結末・人物の運命は言わない。人物の名前は字幕・札・小物に出さない。アニメの絵・キャラクターの見た目（金髪など）・ロゴ・
//   主題歌・有名な場面の構図は使わない。人と街は汎用の3D、看板は文字なし
const S = quizStage({ bg: '#141a24', floor: '#24262c', fogNear: 30, fogFar: 160 });
const qs = S.scene;
const R = rng(22610);

const BOY = { skin: '#f0d0b0', hair: '#4a3a2a', shirt: '#2e3a4a', pants: '#3a3a44' };
const GUEST = { skin: '#f4d3b5', hair: '#1a1410', shirt: '#e8e4dc', pants: '#4a5a7a' };
const GANG = [{ skin: '#8a5a3a', hair: '#1a1410', shirt: '#6a2a2a', pants: '#2a2a30' }, { skin: '#e8c0a0', hair: '#2a2420', shirt: '#3a4a3a', pants: '#2a2a30' }, { skin: '#a8704a', hair: '#1a1410', shirt: '#4a4a5a', pants: '#2a2a30', bald: true }, { skin: '#f0c8a8', hair: '#6a4a2a', shirt: '#5a3a1a', pants: '#2a2a30' }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function brick(x, z, w, h, ry = 0, c = '#6a3a2e') { const b = box(w, h, 0.4, mat(c)); b.position.set(x, h / 2, z); b.rotation.y = ry; qs.add(b);
  for (let i = 0; i < Math.floor(w / 1.6); i++) for (let j = 0; j < Math.floor(h / 2.2) - 1; j++) { const win = box(0.7, 1.0, 0.04, gl(R() < 0.3 ? '#ffd890' : '#2a2c34')); win.position.set(-w / 2 + 0.9 + i * 1.6, -h / 2 + 2.2 + j * 2.2, 0.22); b.add(win); } return b; }
// 吹き出しのような、文字の読めないモヤ（言葉そのものは見せない）
function whisper() { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.12 + i * 0.08, 12, 8), gl('#e8f0ff', 0.75)); s.position.set(i * 0.28, i * 0.24, 0); g.add(s); } const c = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), gl('#e8f0ff', 0.85)); c.scale.set(1.4, 0.8, 0.3); c.position.set(1.1, 0.9, 0); g.add(c);
  for (let k = 0; k < 3; k++) { const d = box(0.14, 0.14, 0.02, gl('#2a2c34')); d.position.set(0.8 + k * 0.3, 0.9, 0.16); g.add(d); } qs.add(g); return g; }

// ---------- 1段目. 夜の路地裏（x=20）。壁にもたれて倒れこむ男、駆け寄る少年 → 男の口元から、文字のない吹き出し ----------
const AX = 20;
{ const g = box(12, 0.04, 40, mat('#1e2026')); g.position.set(AX, 0.02, -10); qs.add(g);
  brick(AX - 3.2, -10, 30, 12, Math.PI / 2); brick(AX + 3.2, -10, 30, 12, -Math.PI / 2, '#5a3428');
  for (let i = 0; i < 3; i++) { const fe = box(0.06, 4, 1.4, mat('#3a3a40')); fe.position.set(AX + 2.9, 4 + i * 2.6, -6 - i * 3); qs.add(fe); }
  for (let i = 0; i < 4; i++) { const bin = box(0.8, 1.0, 0.6, mat(['#3a4a3a', '#4a4a50'][i % 2])); bin.position.set(AX - 2.4, 0.5, -3 - i * 3.2); qs.add(bin); }
  for (let i = 0; i < 5; i++) { const p = box(1.0, 0.01, 0.7, gl('#2a3a5a', 0.6)); p.position.set(AX - 0.8 + (i % 2) * 1.4, 0.05, -1 - i * 2.4); qs.add(p); } }
const MAN1 = person({ skin: '#e8c0a0', hair: '#5a5a5a', shirt: '#6a5a4a', pants: '#3a3a40' }, AX - 1.8, -5.4, Math.PI / 2);
const BOY1 = person(BOY, AX - 0.9, -6.4, -0.67);
const BLOOD1 = new THREE.Mesh(new THREE.CircleGeometry(0.5, 16), gl('#6a1a1a', 0.8)); BLOOD1.rotation.x = -Math.PI / 2; BLOOD1.position.set(AX - 1.6, 0.05, -5.0); qs.add(BLOOD1);
const W1 = whisper(); W1.scale.setScalar(0.9);
const LAMP1 = new THREE.SpotLight('#ffd8a0', 40, 16, 0.5, 0.6, 1.2); LAMP1.position.set(AX - 1, 6, -3.6); LAMP1.target.position.set(AX - 1.2, 0, -5); qs.add(LAMP1); qs.add(LAMP1.target);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tShot = tag('撃たれた男が、最後に', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tShot);
const tWord = tag('謎の言葉を、言い残す', { size: 46, w: 860, bg: '#e24050', sx: 1.95 }); qs.add(tWord);

// ---------- 2段目. 廃ビルのたまり場（x=100）。ソファに座る少年のまわりに、仲間たちが集まる → 屋上で、ひとり街を見下ろす ----------
const BX = 100;
room(BX, 12, 9, '#4a4440', '#2e2a28', -6.4);
{ const sofa = box(2.6, 0.5, 1.0, mat('#6a2a2a')); sofa.position.set(BX, 0.4, -5.2); qs.add(sofa); const sb = box(2.6, 0.8, 0.3, mat('#6a2a2a')); sb.position.set(BX, 0.9, -5.7); qs.add(sb);
  for (let i = 0; i < 3; i++) { const l = box(0.08, 0.6, 0.08, mat('#f8e0b0')); l.position.set(BX - 3 + i * 3, 4.4, -3); qs.add(l); }
  for (let i = 0; i < 6; i++) { const g = box(1.2, 0.8, 0.02, gl(['#c84a6a', '#4a8ac8', '#e8c040'][i % 3], 0.7)); g.position.set(BX - 5 + i * 2, 2.6 + (i % 2) * 0.8, -6.28); g.rotation.z = (R() - 0.5) * 0.4; qs.add(g); } }
const BOY2 = person(BOY, BX, -5.0, 0); BOY2.userData.legs.forEach(l => l.rotation.x = -1.5); BOY2.position.y = -0.2;
const GANG2 = GANG.map((o, i) => person(o, BX + [-2.2, -1.4, 1.4, 2.2][i], -3.6 + (i % 2) * 0.6, [0.5, 0.3, -0.3, -0.5][i] + Math.PI * 0));
GANG2.forEach(p => p.rotation.y += Math.PI);
const ROOFX = BX + 40;
{ const g = box(14, 0.3, 10, mat('#4a4a50')); g.position.set(ROOFX, 0.15, -3); qs.add(g); const rim = box(14, 0.6, 0.3, mat('#5a5a60')); rim.position.set(ROOFX, 0.6, -8); qs.add(rim);
  const wt = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 1.8, 14), mat('#6a4a30')); wt.position.set(ROOFX + 4, 2.4, -5); qs.add(wt); for (const a of [-1, 1]) for (const b of [-1, 1]) { const l = box(0.1, 1.4, 0.1, mat('#3a3a3a')); l.position.set(ROOFX + 4 + a * 0.7, 0.9, -5 + b * 0.7); qs.add(l); }
  for (let i = 0; i < 26; i++) { const h = 10 + R() * 40; const b = box(4 + R() * 3, h, 4, mat(['#2a2e3a', '#323646', '#262a36'][i % 3])); b.position.set(ROOFX - 40 + (i % 13) * 6.4, h / 2 - 20, -30 - Math.floor(i / 13) * 14 - R() * 4); qs.add(b);
    for (let k = 0; k < 8; k++) { const w = box(0.5, 0.7, 0.04, gl(R() < 0.5 ? '#ffd890' : '#f0f0d0')); w.position.set(b.position.x - 1.4 + (k % 4) * 0.9, b.position.y - h / 2 + 22 + Math.floor(k / 4) * 3 + R() * h * 0.5, b.position.z + 2.02); qs.add(w); } } }
const BOY2B = person(BOY, ROOFX, -6.6, Math.PI);
const tBoss = tag('主人公は、ギャングを束ねる少年', { size: 40, w: 980, bg: '#14161c', sx: 2.15 }); qs.add(tBoss);
const tStrong = tag('整った顔と、ずば抜けた強さ', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tStrong);

// ---------- 3段目. 何年も前の遠い戦場（x=180）。夜のジャングル、銃を下げてうずくまる兵士 → その口元にも、同じ吹き出し ----------
const CX = 180;
{ const g = box(40, 0.04, 30, mat('#2a3a24')); g.position.set(CX, 0.02, -8); qs.add(g);
  for (let i = 0; i < 26; i++) { const x = CX - 12 + R() * 24, z = -4 - R() * 16; const tr = box(0.3, 4 + R() * 3, 0.3, mat('#3a2a1a')); tr.position.set(x, tr.geometry.parameters.height / 2, z); qs.add(tr);
    for (let k = 0; k < 4; k++) { const lf = box(2.4, 0.06, 0.6, mat(['#2e5a2a', '#3a6a30', '#24481e'][k % 3])); lf.position.set(x, tr.geometry.parameters.height - 0.2, z); lf.rotation.set(0.3, k * 0.8, 0.2); qs.add(lf); } }
  for (let i = 0; i < 20; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.9, 5), mat('#3a6a30')); f.position.set(CX - 6 + R() * 12, 0.45, -1 - R() * 8); qs.add(f); } }
const SOLDIER = { skin: '#e8c0a0', hair: '#3a2a1c', shirt: '#4a5a34', pants: '#4a5a34' };
const SOL3 = person(SOLDIER, CX, -4, 0.3); { const h = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#3a4a2a')); h.position.y = 0.42; SOL3.userData.head.add(h); }
SOL3.userData.legs.forEach(l => l.rotation.x = -1.2); SOL3.position.y = -0.3;
const GUN3 = box(0.08, 0.1, 0.9, mat('#1e1e1e')); GUN3.position.set(CX + 0.3, 0.12, -3.4); GUN3.rotation.y = 0.6; qs.add(GUN3);
const W3 = whisper(); W3.scale.setScalar(0.8);
const MOON3 = new THREE.PointLight('#a8c0e0', 3, 20); MOON3.position.set(CX + 2, 6, 0); qs.add(MOON3);
const SEPIA3 = box(40, 0.01, 30, gl('#c8a060', 0.06)); SEPIA3.position.set(CX, 0.06, -8); qs.add(SEPIA3);
const tPast = tag('何年も前、遠い戦場で', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tPast);
const tSame = tag('兵士が、同じ言葉をつぶやいた', { size: 40, w: 960, bg: '#e24050', sx: 2.1 }); qs.add(tSame);

// ---------- 4段目. 昼のダイナー（x=260）。カメラを首から下げた黒髪の少年が、向かいに座る → 夕方の歩道を、ふたりで並んで歩く ----------
const DX = 260;
room(DX, 10, 8, '#c8b8a0', '#8a3a3a', -5.4);
{ for (let i = 0; i < 4; i++) { const w = box(1.8, 1.6, 0.04, gl('#a8d0f0')); w.position.set(DX - 3.4 + i * 2.3, 2.4, -5.28); qs.add(w); }
  const tb = box(1.6, 0.08, 0.9, mat('#e8e4dc')); tb.position.set(DX, 0.9, -3.4); qs.add(tb); const leg = box(0.12, 0.9, 0.12, mat('#a8acb4')); leg.position.set(DX, 0.45, -3.4); qs.add(leg);
  for (const s of [-1, 1]) { const bs = box(1.6, 0.5, 0.7, mat('#b8302a')); bs.position.set(DX, 0.4, -3.4 + s * 1.0); qs.add(bs); const bb = box(1.6, 0.9, 0.2, mat('#b8302a')); bb.position.set(DX, 1.0, -3.4 + s * 1.4); qs.add(bb); }
  for (let i = 0; i < 2; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.16, 12), mat('#f4f4f4')); c.position.set(DX - 0.3 + i * 0.6, 1.02, -3.4 + (i ? -0.2 : 0.2)); qs.add(c); } }
const BOY4 = person(BOY, DX, -4.4, 0); BOY4.userData.legs.forEach(l => l.rotation.x = -1.5); BOY4.position.y = -0.36;
const GUEST4 = person(GUEST, DX, -2.4, Math.PI); GUEST4.userData.legs.forEach(l => l.rotation.x = -1.5); GUEST4.position.y = -0.36;
const CAM4 = new THREE.Group(); { const b = box(0.32, 0.2, 0.14, mat('#1e1e22')); CAM4.add(b); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.12, 12), mat('#3a3a40')); l.rotation.x = Math.PI / 2; l.position.z = 0.12; CAM4.add(l); const st = box(0.36, 0.02, 0.02, mat('#2a2a30')); st.position.y = 0.24; CAM4.add(st); }
CAM4.position.set(0, 1.0, 0.18); GUEST4.add(CAM4);
const STREETX = DX + 40;
{ const g = box(14, 0.04, 50, mat('#8a8a8a')); g.position.set(STREETX, 0.02, -14); qs.add(g); const rd = box(8, 0.03, 50, mat('#3a3c44')); rd.position.set(STREETX + 7, 0.03, -14); qs.add(rd);
  for (let i = 0; i < 6; i++) { const h = 14 + R() * 10; brick(STREETX - 6, -4 - i * 7, 6.8, h, Math.PI / 2, ['#6a3a2e', '#7a5a44', '#5a4434'][i % 3]); }
  for (let i = 0; i < 5; i++) { const p = box(0.12, 4, 0.12, mat('#2a2a2a')); p.position.set(STREETX + 2.6, 2, -2 - i * 8); qs.add(p); const lt = box(0.5, 0.2, 0.3, gl('#ffd890')); lt.position.set(STREETX + 2.4, 4, -2 - i * 8); qs.add(lt); } }
const BOY4B = person(BOY, STREETX - 0.4, -6, 0), GUEST4B = person(GUEST, STREETX + 0.5, -6, 0);
{ const c = CAM4.clone(); GUEST4B.add(c); }
const tMeet = tag('取材に来た、日本人の少年と出会う', { size: 38, w: 1000, bg: '#14161c', sx: 2.2 }); qs.add(tMeet);
const tChase = tag('ふたりで、言葉の謎を追う', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tChase);

// ---------- 5段目. 部屋のテレビ（x=340）2018 → 机に積まれた古い漫画雑誌（表紙は無地） ----------
const EX = 340;
room(EX, 10, 8, '#d0c4b0', '#5a4434', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX - 1.6, 0.25, -4.8); qs.add(tvb); const desk = box(2.4, 0.08, 1.0, mat('#8a6a4a')); desk.position.set(EX + 2.2, 0.9, -4.4); qs.add(desk);
  for (const s of [-1, 1]) { const l = box(0.08, 0.9, 0.08, mat('#6a4a2a')); l.position.set(EX + 2.2 + s * 1.1, 0.45, -4.4); qs.add(l); } }
const TV5 = box(2.2, 1.3, 0.08, gl('#6ab0f0')); TV5.position.set(EX - 1.6, 1.25, -4.9); qs.add(TV5);
const MAGS5 = []; for (let i = 0; i < 8; i++) { const m = box(0.7, 0.05, 0.95, mat(['#e88aa8', '#f0c0d0', '#e8a0b8', '#f4d0dc'][i % 4])); m.position.set(EX + 2.2 + (R() - 0.5) * 0.1, 0.97 + i * 0.055, -4.4); m.rotation.y = (R() - 0.5) * 0.3; qs.add(m); MAGS5.push(m); }
const VIEW5 = person({ skin: '#f4d3b5', hair: '#3a2a20', shirt: '#6a8ab0', pants: '#5a5a6a' }, EX - 1.6, -1.2, Math.PI); VIEW5.userData.legs.forEach(l => l.rotation.x = -1.5); VIEW5.position.y = -0.42;
const L5 = new THREE.PointLight('#8ac0ff', 2.2, 7); L5.position.set(EX - 1.6, 1.3, -3.8); qs.add(L5);
const SP5 = new THREE.PointLight('#ffe8c0', 0, 5); SP5.position.set(EX + 2.2, 2.4, -3.4); qs.add(SP5);
const N18 = tag('2018', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N18);
const t2018 = tag('2018年の、日本のアニメ', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2018);
const tShojo = tag('原作は、80年代の少女漫画', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tShojo);

// ---------- 6段目. 決め手（x=420）。川ごしに見る、夕暮れの摩天楼とその手前の長い吊り橋 → 港の水面に、黄色い魚の影がゆらぐ ----------
const FX = 420;
{ const w = box(160, 0.04, 80, new THREE.MeshStandardMaterial({ color: '#2a4a6a', metalness: 0.4, roughness: 0.3 })); w.position.set(FX, 0.02, -40); qs.add(w);
  const bank = box(160, 1, 6, mat('#3a3a40')); bank.position.set(FX, 0.5, 2); qs.add(bank);
  for (let i = 0; i < 40; i++) { const h = 14 + R() * 50 + (i % 9 === 4 ? 30 : 0); const b = box(4 + R() * 3, h, 5, mat(['#3a3e4e', '#4a4e5e', '#2e3240'][i % 3])); b.position.set(FX - 80 + i * 4.2, h / 2, -70 - R() * 10); qs.add(b);
    if (i % 9 === 4) { const sp = box(0.4, 12, 0.4, mat('#8a8e9a')); sp.position.set(b.position.x, h + 6, b.position.z); qs.add(sp); } }
  for (const x of [-26, 26]) { for (const s of [-1, 1]) { const t = box(1.2, 22, 1.2, mat('#6a6e7a')); t.position.set(FX + x * 0.9 + s * 1.2, 11, -36); qs.add(t); } const cb = box(3.6, 1, 1.2, mat('#6a6e7a')); cb.position.set(FX + x * 0.9, 19, -36); qs.add(cb); }
  const deck = box(110, 0.8, 2.4, mat('#5a5e6a')); deck.position.set(FX, 6, -36); qs.add(deck);
  for (let i = 0; i < 44; i++) { const x = -54 + i * 2.5; const y = 6 + Math.max(0, 16 * (1 - Math.pow((Math.abs(x) - 23.4) / 23.4, 2))) * (Math.abs(x) < 47 ? 1 : 0); const c = box(0.1, Math.max(0.1, y - 6), 0.1, mat('#8a8e9a')); c.position.set(FX + x, 6 + (y - 6) / 2, -36); qs.add(c); } }
const FISH6 = new THREE.Group(); { const b = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 10), gl('#f0d040', 0.55)); b.scale.set(2.2, 0.5, 0.8); FISH6.add(b); const t = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.7, 4), gl('#f0d040', 0.55)); t.rotation.z = Math.PI / 2; t.position.x = -1.4; t.scale.z = 0.3; FISH6.add(t); } qs.add(FISH6);
const tNY = tag('舞台は、ニューヨーク', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tNY);
const tBanana = tag('謎の言葉は、バナナフィッシュ', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tBanana);

// ---------- shots ----------
const ALL = [tShot, tWord, tBoss, tStrong, tPast, tSame, tMeet, tChase, t2018, tShojo, tNY, tBanana, Q1, N18];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SP5.intensity = 0; W1.visible = false; W3.visible = false; }

function shotAlley(t, quiz = 0) { // 1段目 0〜9：撃たれた男が、最後に。謎の言葉を、言い残す（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -5); S.hemi.intensity = 0.4; S.key.intensity = 0.2; S.darken(0.8, '#04060e');
  const k = quiz ? 6.0 : t;
  MAN1.rotation.z = 0; MAN1.userData.legs.forEach(l => l.rotation.x = -1.5); MAN1.position.y = -0.4; MAN1.rotation.x = -0.25;
  MAN1.userData.head.rotation.x = 0.3 + Math.sin(k * 1.2) * 0.05; MAN1.userData.arms[0].rotation.x = -0.6; MAN1.userData.arms[1].rotation.x = -0.4 + Math.sin(k * 2) * 0.1;
  BOY1.userData.legs.forEach((l, i) => l.rotation.x = i ? -1.6 : 0.2); BOY1.position.y = -0.3; BOY1.userData.arms[1].rotation.x = -1.2;
  if (k < 4.4) { const u = ease(clamp(k / 4.4)); look(AX + lerp(1.6, 1.3, u), lerp(1.6, 1.4, u), lerp(-3.4, -3.8, u), AX - 1.3, 0.8, -5.8, 56);
    pin(Q1, 0.25, 3.4, 0.6); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const v = ease(clamp((k - 4.4) / 4.6)); look(AX + lerp(1.2, 1.0, v), lerp(1.4, 1.3, v), lerp(-4.0, -4.3, v), AX - 1.3, 1.0, -5.6, 54);
    W1.visible = true; W1.position.set(AX - 1.45, 1.25, -5.1); W1.rotation.y = 0.75; const p = clamp((k - 4.8) / 0.6); W1.scale.setScalar(0.15 + p * 0.17); if (quiz) { pin(Q1, 0.25, 3.4, 0.6); Q1.userData.pop(1); } }
  pin(tShot, 1.05); pin(tWord, 1.05);
  if (!quiz) { tShot.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tShot.visible = false; tWord.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotBoss(t) { // 2段目 9〜17：主人公は、ギャングを束ねる少年。整った顔と、ずば抜けた強さ
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -4); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.5, '#0a0c14');
    BOY2.userData.head.rotation.y = Math.sin(t * 0.7) * 0.2; GANG2.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(t + i) * 0.2; });
    const u = ease(t / 4.3); look(BX + lerp(0.6, 0.3, u), lerp(1.4, 1.3, u), lerp(-0.2, -1.4, u), BX, 1.1, -5.0, 56); }
  else { const c = t - 4.3; S.aim(ROOFX, -5); S.hemi.intensity = 0.6; S.key.intensity = 0.4; qs.background.set('#2a3050'); qs.fog.color.set('#2a3050'); qs.fog.far = 260;
    const v = ease(clamp(c / 3.7)); look(ROOFX + lerp(0.8, 0.6, v), lerp(1.9, 2.0, v), lerp(-3.4, -3.8, v), ROOFX + 0.2, 1.2, -14, 58); }
  pin(tBoss, 1.05); pin(tStrong, 1.05);
  tBoss.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBoss.visible = false; tStrong.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotWar(t) { // 3段目 17〜25：何年も前、遠い戦場で。兵士が、同じ言葉をつぶやいた
  base(); lift(0); S.aim(CX, -4); S.hemi.intensity = 0.45; S.key.intensity = 0.25; qs.background.set('#1a2418'); qs.fog.color.set('#1a2418'); qs.fog.near = 6; qs.fog.far = 40;
  SOL3.userData.head.rotation.x = 0.3; SOL3.userData.arms.forEach(a => a.rotation.x = -0.9);
  if (t < 4.3) { const u = ease(t / 4.3); look(CX + lerp(-4, -3, u), lerp(2.4, 1.8, u), lerp(3, 1.4, u), CX, 0.8, -4, 56); }
  else { const c = t - 4.3; W3.visible = true; W3.position.set(CX + 0.2, 1.15, -3.7); W3.rotation.y = -0.6; W3.scale.setScalar(0.25 + clamp((c - 0.3) / 0.6) * 0.3);
    const v = ease(clamp(c / 3.7)); look(CX + lerp(-1.8, -1.6, v), lerp(1.4, 1.3, v), lerp(-0.6, -1.0, v), CX + 0.4, 1.0, -4, 56); }
  pin(tPast, 1.05); pin(tSame, 1.05);
  tPast.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tPast.visible = false; tSame.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotMeet(t) { // 4段目 25〜33：取材に来た、日本人の少年と出会う。ふたりで、言葉の謎を追う
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -3); S.hemi.intensity = 1.1; S.key.intensity = 0.9;
    GUEST4.userData.head.rotation.y = Math.sin(t * 1.1) * 0.2; GUEST4.userData.arms[0].rotation.x = -1.0; BOY4.userData.head.rotation.x = -0.05;
    const u = ease(t / 4.3); look(DX + lerp(3.8, 3.4, u), lerp(2.5, 2.4, u), lerp(0.2, -0.4, u), DX, 1.0, -3.4, 50); }
  else { const c = t - 4.3; S.aim(STREETX, -6); S.hemi.intensity = 1.0; S.key.intensity = 0.8; qs.background.set('#e8a070'); qs.fog.color.set('#e8a070');
    const z = -6 + c * 1.1; BOY4B.position.z = z; GUEST4B.position.z = z; poseWalk(BOY4B, c * 5, 0.7); poseWalk(GUEST4B, c * 5 + 1, 0.7);
    BOY4B.userData.head.rotation.y = -0.3; GUEST4B.userData.head.rotation.y = 0.3;
    const v = ease(clamp(c / 3.7)); look(STREETX + lerp(2.4, 2.0, v), lerp(1.7, 1.6, v), z + lerp(4.6, 3.8, v), STREETX, 1.3, z, 54); }
  pin(tMeet, 1.05); pin(tChase, 1.05);
  tMeet.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tMeet.visible = false; tChase.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2018年の、日本のアニメ。原作は、80年代の少女漫画
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
  TV5.material.color.setHSL(0.6 + Math.sin(t * 1.3) * 0.05, 0.5, 0.55 + Math.sin(t * 3.1) * 0.06);
  N18.position.set(EX - 1.6, 1.3, -4.6); N18.userData.pop((t - 1.0) / 0.3); if (t > 4.3) N18.visible = false;
  SP5.intensity = t > 4.3 ? 3 : 0; MAGS5.forEach((m, i) => m.visible = t > 4.3 + i * 0.12);
  if (t < 4.3) { const u = ease(t / 4.3); look(EX + lerp(0.2, 0.0, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX - 1.4, 1.1, -4.6, 58); }
  else { const v = ease(clamp((t - 4.3) / 4.7)); look(EX + lerp(1.0, 1.3, v), lerp(2.2, 2.0, v), lerp(-1.4, -2.0, v), EX + 2.2, 1.1, -4.4, 56); }
  pin(t2018, 1.05); pin(tShojo, 1.05);
  t2018.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2018.visible = false; tShojo.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotKey(t) { // 6段目 42〜49（決め手）：舞台は、ニューヨーク。謎の言葉は、バナナフィッシュ
  base(); lift(0); S.aim(FX, -30); S.hemi.intensity = 1.0; S.key.intensity = 0.8; qs.background.set('#e89a6a'); qs.fog.color.set('#e89a6a'); qs.fog.near = 40; qs.fog.far = 300;
  const late = t > 3.4;
  FISH6.visible = late;
  if (!late) { const u = ease(t / 3.4); look(FX + lerp(-6, 6, u), lerp(7, 8, u), 10, FX, 12, -50, 60); }
  else { const c = t - 3.4; FISH6.position.set(FX - 1 + c * 0.4, 0.1, -6); FISH6.rotation.y = Math.sin(c * 2) * 0.2;
    const v = ease(clamp(c / 3.6)); look(FX + lerp(0.4, 0.0, v), lerp(3.6, 3.2, v), lerp(2.2, 1.8, v), FX, 0, -6.5, 56); }
  pin(tNY, 1.05); pin(tBanana, 1.05);
  if (!late) tNY.userData.pop((t - 0.3) / 0.35); else tBanana.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この作品、わかった？（路地裏に戻る）
  shotAlley(6.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotAlley(t, 0) },
  { a: 9, b: 17, f: shotBoss },
  { a: 17, b: 25, f: shotWar },
  { a: 25, b: 33, f: shotMeet },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotKey },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '撃たれた男が、<br>最後に。'],
  [4.6, 9.0, '謎の言葉を、<br>言い残す。'],
  [9.2, 13.2, '主人公は、<br>ギャングを束ねる少年。'],
  [13.2, 17.0, '整った顔と、<br>ずば抜けた強さ。'],
  [17.2, 21.0, '何年も前、<br>遠い戦場で。'],
  [21.0, 25.0, '兵士が、<br>同じ言葉をつぶやいた。'],
  [25.2, 29.0, '取材に来た、<br>日本人の少年と出会う。'],
  [29.0, 33.0, 'ふたりで、<br>言葉の謎を追う。'],
  [33.2, 37.4, '2018年の、<br>日本のアニメ。'],
  [37.4, 41.8, '原作は、<br>80年代の少女漫画。'],
  [42.2, 45.6, '舞台は、<br>ニューヨーク。'],
  [45.6, 49.0, '謎の言葉は、<br>バナナフィッシュ。'],
  [49.2, 52.0, 'この作品、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>バナナフィッシュ。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q226', v2: true, answer: 'BANANA FISH',
    title: 'この作品のタイトルは？',
    titleHtml: 'この作品の<br>タイトルは？',
    mood: 'mystery', seed: 22610,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.1, 0.4, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 46.0, 56.4],
    sfx: [[0.1, 'drone', 0.4], [1.0, 'poof', 0.6], [4.4, 'whoosh'], [5.0, 'buzz', 0.3], [9.0, 'whoosh'], [13.4, 'whoosh'], [17.0, 'whoosh'], [17.6, 'drone', 0.4], [21.4, 'whoosh'], [25.0, 'whoosh'], [29.4, 'whoosh'], [33.0, 'whoosh'], [37.6, 'meter', 0.4], [42.0, 'whoosh'], [45.8, 'bubble', 0.5], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'BANANA FISH': 'バナナフィッシュ', '撃たれた男': 'うたれたおとこ', '最後に': 'さいごに', '謎の言葉': 'なぞのことば', '言い残す': 'いいのこす', '主人公': 'しゅじんこう', 'ギャングを束ねる少年': 'ギャングをたばねるしょうねん', '整った顔': 'ととのったかお', 'ずば抜けた強さ': 'ずばぬけたつよさ', '何年も前': 'なんねんもまえ', '遠い戦場': 'とおいせんじょう', '兵士が': 'へいしが', '同じ言葉': 'おなじことば', '取材に来た': 'しゅざいにきた', '日本人の少年': 'にほんじんのしょうねん', '出会う': 'であう', '言葉の謎': 'ことばのなぞ', '追う': 'おう', '2018年': 'にせんじゅうはちねん', '日本のアニメ': 'にほんのアニメ', '原作': 'げんさく', '80年代': 'はちじゅうねんだい', '少女漫画': 'しょうじょまんが', '舞台は': 'ぶたいは', '作品': 'さくひん', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この作品のタイトル、わかる？\n撃たれた男が、最後に謎の言葉を言い残す。主人公は、ギャングを束ねる少年。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'FOD', 'Hulu', '日本のアニメ', 'アニメ好き'],
  },
});
applyQuizCards({ answer: 'BANANA FISH', info: 'FOD・Hulu｜日本のアニメ・全24話', answerSize: 118 });
