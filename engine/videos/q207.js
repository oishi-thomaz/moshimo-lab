import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #207 侍タイムスリッパー（映画・日本・2024年・131分。Netflix・Prime Video で見放題、
//   Filmarks の作品ページの配信欄で Netflix・Prime Video・Hulu・TELASA・J:COM STREAM が見放題を2026/12/08確認。
//   Filmarks 3.9・レビュー63,126件 filmarks.com/movies/113802（上映日 2024年8月17日・日本・131分））
// 確かめた事実（2026/12/08）：
//   ・Filmarks filmarks.com/movies/113802 の作品紹介：時は幕末、京の夜。会津藩士は暗闇に身を潜めていた。「長州藩士を討て」と家老じきじきの密命である。
//     名乗り合い両者が刃を交えた刹那、落雷が轟いた。やがて眼を覚ますと、そこは現代の時代劇撮影所。行く先々で騒ぎを起こしながら、
//     守ろうとした江戸幕府がとうの昔に滅んだと知り愕然となる。一度は死を覚悟したものの心優しい人々に助けられ少しずつ元気を取り戻していく。
//     やがて刀を握り締め、磨き上げた剣の腕だけを頼りに「斬られ役」として生きていくため撮影所の門を叩く
//   ・ja.wikipedia.org 侍タイムスリッパー：自主製作映画（未来映画社、監督 安田淳一）。2024年8月17日に池袋シネマ・ロサ1館で公開、
//     9月にギャガが配給に加わり全国に拡大、2024年11月29日時点で344館。第48回日本アカデミー賞 最優秀作品賞
// 構成（ヒント6段）：1 夜の町で、刀を交えた瞬間・空から、雷が落ちた → 2 主人公は、幕末の侍・目を覚ますと、何かがおかしい
//   → 3 そこは、時代劇の撮影所・行く先々で、大さわぎ → 4 守ろうとした幕府は、とっくに滅んでいた・やさしい人たちに、助けられて
//   → 5 2024年の、日本映画・1館の公開から、全国300館以上へ → 6 決め手：剣の腕を頼りに、斬られ役として生きる・自主製作から生まれた、時代劇コメディ
// 後半の展開・相手の侍がどうなったか・結末は言わない。人物・藩の名前は出さない。俳優の顔・ポスター・ロゴ・有名な場面の構図は使わない。人と町は汎用の3D
const S = quizStage({ bg: '#121626', floor: '#2a2a2e', fogNear: 26, fogFar: 120 });
const qs = S.scene;
const R = rng(20710);

const SAMU = { skin: '#e8b98f', hair: '#1d1a19', shirt: '#3a3a4a', pants: '#5a5a6a', skirt: true };
const RIVAL = { skin: '#e0b08a', hair: '#1d1a19', shirt: '#5a3a2a', pants: '#4a4a3a', skirt: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function topknot(p) { const k = box(0.08, 0.06, 0.24, mat('#1d1a19')); k.position.set(0, 0.57, -0.02); p.userData.head.add(k); }
function katana(p, hand = 1) { const g = new THREE.Group(); const b = box(0.04, 0.9, 0.02, mat('#d8dce4')); b.position.y = -0.55; g.add(b); const h = box(0.05, 0.22, 0.05, mat('#2a2a2e')); h.position.y = 0.0; g.add(h);
  g.position.set(0, -0.62, 0.05); g.rotation.x = Math.PI; p.userData.arms[hand].add(g); return g; }
function samurai(o, x, z, ry) { const p = person(o, x, z, ry); topknot(p); const sw = katana(p); p.userData.sw = sw; return p; }
function house(x, z, w = 3, d = 3, ry = 0) { const g = new THREE.Group(); const b = box(w, 2.6, d, mat('#6a5038')); b.position.y = 1.3; g.add(b);
  const rf = box(w + 0.6, 0.3, d + 0.6, mat('#3a3a40')); rf.position.y = 2.75; g.add(rf);
  for (let i = 0; i < 3; i++) { const sl = box(w * 0.22, 1.2, 0.03, mat('#e8dcc0')); sl.position.set(-w * 0.3 + i * w * 0.3, 1.2, d / 2 + 0.02); g.add(sl); }
  g.position.set(x, 0, z); g.rotation.y = ry; qs.add(g); return g; }

// ---------- 1段目. 夜の古い町（x=20）。木の家が並ぶ通りで、2人の侍が刀を交える → 白い雷 ----------
const AX = 20;
{ const fl = box(10, 0.04, 40, mat('#5a5048')); fl.position.set(AX, 0.03, -12); qs.add(fl);
  for (let i = 0; i < 6; i++) { house(AX - 4, -2 - i * 4, 3, 3.6, Math.PI / 2); house(AX + 4, -2 - i * 4, 3, 3.6, -Math.PI / 2); } }
const SAM1 = samurai(SAMU, AX - 0.55, -6, Math.PI / 2);
const RIV1 = samurai(RIVAL, AX + 0.55, -6, -Math.PI / 2);
[SAM1, RIV1].forEach(p => p.userData.arms.forEach(a => a.rotation.x = -1.3));
const BOLT1 = new THREE.Group(); { let y = 14, x = 0; for (let i = 0; i < 6; i++) { const nx = (R() - 0.5) * 1.6; const len = 2.4; const seg = box(0.18, len, 0.18, gl('#fff27a')); seg.position.set((x + nx) / 2, y - len / 2, 0); seg.rotation.z = Math.atan2(nx - x, len); BOLT1.add(seg); x = nx; y -= len; } }
BOLT1.position.set(AX, 0, -6.2); qs.add(BOLT1);
const FLASH1 = new THREE.PointLight('#e8f0ff', 0, 30); FLASH1.position.set(AX, 6, -4); qs.add(FLASH1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.42 }); qs.add(Q1);
const tClash = tag('夜の町で、刀を交えた瞬間', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tClash);
const tBolt = tag('空から、雷が落ちた', { size: 50, w: 760, bg: '#e24050', sx: 1.75 }); qs.add(tBolt);

// ---------- 2段目. 朝の路地（x=80）。倒れていた侍が起き上がる。そばに光る自動販売機と、電線 ----------
const BX = 80;
{ const fl = box(12, 0.04, 14, mat('#8a8278')); fl.position.set(BX, 0.03, -4); qs.add(fl);
  house(BX - 3.5, -6, 3, 3, 0); house(BX + 2.5, -7, 3, 3, 0);
  const pole = box(0.2, 6, 0.2, mat('#6a6a6a')); pole.position.set(BX + 4.2, 3, -3.5); qs.add(pole);
  const wire = box(10, 0.03, 0.03, mat('#2a2a2a')); wire.position.set(BX, 5.6, -3.5); qs.add(wire); }
const VEND2 = new THREE.Group(); { const b = box(1.0, 1.8, 0.7, mat('#c83a3a')); b.position.y = 0.9; VEND2.add(b); const f = box(0.8, 0.8, 0.02, gl('#f0f4ff')); f.position.set(0, 1.2, 0.36); VEND2.add(f);
  for (let i = 0; i < 8; i++) { const c = box(0.12, 0.22, 0.02, gl(['#4a90e0', '#e6b450', '#4ad07a', '#e24050'][i % 4])); c.position.set(-0.27 + (i % 4) * 0.18, 1.38 - Math.floor(i / 4) * 0.3, 0.38); VEND2.add(c); } }
VEND2.position.set(BX + 1.6, 0, -3.6); VEND2.rotation.y = -0.4; qs.add(VEND2);
const VL2 = new THREE.PointLight('#e8f0ff', 1.2, 4); VL2.position.set(BX + 1.4, 1.3, -2.8); qs.add(VL2);
const SAM2 = samurai(SAMU, BX - 0.4, -3.2, 0.5);
const QS2 = [0, 1, 2].map(i => { const b = tag('?', { size: 70, w: 110, h: 110, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.26 }); qs.add(b); return b; });
const tWho = tag('主人公は、幕末の侍', { size: 50, w: 760, bg: '#14161c', sx: 1.75 }); qs.add(tWho);
const tOdd = tag('目を覚ますと、何かがおかしい', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tOdd);

// ---------- 3段目. 撮影所（x=140）。昔の町並みのセットの手前に、カメラと照明と大勢のスタッフ。侍が入ってきて、みんな驚く ----------
const CX = 140;
{ const fl = box(16, 0.04, 16, mat('#6a6258')); fl.position.set(CX, 0.03, -5); qs.add(fl);
  house(CX - 3, -10, 3.4, 3, 0); house(CX + 1, -10, 3.4, 3, 0); house(CX + 5, -10, 3.4, 3, 0);
  for (const s of [-1, 1]) { const st = box(0.08, 2.6, 0.08, mat('#2a2a2e')); st.position.set(CX + s * 3.4, 1.3, -2.2); qs.add(st); const lp = box(0.8, 0.6, 0.5, mat('#2a2a2e')); lp.position.set(CX + s * 3.4, 2.7, -2.2); qs.add(lp);
    const lf = box(0.6, 0.45, 0.02, gl('#fff6d8')); lf.position.set(CX + s * 3.4, 2.7, -2.46); qs.add(lf); }
  const tri = box(0.1, 1.4, 0.1, mat('#2a2a2e')); tri.position.set(CX - 1.2, 0.7, -1.4); qs.add(tri); const camb = box(0.5, 0.45, 0.8, mat('#1a1a1e')); camb.position.set(CX - 1.2, 1.6, -1.4); qs.add(camb);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.3, 16), mat('#3a3a40')); lens.rotation.x = Math.PI / 2; lens.position.set(CX - 1.2, 1.6, -1.9); qs.add(lens); }
const SETL3 = new THREE.PointLight('#fff2d0', 2.4, 12); SETL3.position.set(CX, 3, -3); qs.add(SETL3);
const CREW3 = [[-2.4, -1.2], [-0.2, -0.8], [1.6, -1.4], [2.6, -0.6], [-1.6, -0.2]].map(([x, z], i) => person({ skin: ['#f1c9a5', '#e8b98f', '#d9a57c', '#f5d3b5', '#e0b08a'][i], hair: '#2c2421', shirt: ['#2f4a7a', '#59606e', '#3f8f6b', '#2b2f3a', '#d97a3a'][i], pants: '#2b3346' }, CX + x, z, Math.PI));
const SAM3 = samurai(SAMU, CX + 0.8, -6.5, 0);
const BANG3 = CREW3.map(() => { const b = tag('!', { size: 80, w: 110, h: 110, bg: '#e6b450', color: '#14161c', sx: 0.3 }); qs.add(b); return b; });
const tStudio = tag('そこは、時代劇の撮影所', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tStudio);
const tFuss = tag('行く先々で、大さわぎ', { size: 48, w: 800, bg: '#e24050', sx: 1.85 }); qs.add(tFuss);

// ---------- 4段目. お寺の縁側（x=200）。うつむいて座る侍 → おにぎりを差し出す、やさしい人たち ----------
const DX = 200;
{ const fl = box(14, 0.04, 12, mat('#6a7a5a')); fl.position.set(DX, 0.03, -4); qs.add(fl);
  const eng = box(6, 0.5, 1.4, mat('#8a6a48')); eng.position.set(DX, 0.25, -5); qs.add(eng);
  const hall = box(6, 3, 2.6, mat('#7a5a3a')); hall.position.set(DX, 2, -7); qs.add(hall); const rf = box(7.4, 0.4, 4, mat('#3a3a40')); rf.position.set(DX, 3.6, -6.6); qs.add(rf);
  for (let i = 0; i < 4; i++) { const sl = box(1.2, 1.8, 0.03, mat('#e8dcc0')); sl.position.set(DX - 2.1 + i * 1.4, 1.5, -5.68); qs.add(sl); } }
const SAM4 = samurai(SAMU, DX, -4.7, 0); SAM4.userData.legs.forEach(l => l.rotation.x = -1.5); SAM4.position.y = 0.1; SAM4.userData.sw.visible = false;
const KIND4 = [person({ skin: '#f1c9a5', hair: '#3a2a20', shirt: '#c87a5a', pants: '#3a3a44', long: true, skirt: true }, DX + 1.3, -3.2, -2.4), person({ skin: '#e8b98f', hair: '#9a9a9a', shirt: '#4a4a52', pants: '#3a3a44' }, DX - 1.2, -3.0, 2.5)];
const RICE4 = new THREE.Group(); { const r = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.18, 3), mat('#f4f4ee')); r.rotation.x = Math.PI / 2; RICE4.add(r); const nori = box(0.12, 0.06, 0.03, mat('#1a2a1a')); nori.position.set(0, -0.05, 0.05); RICE4.add(nori); }
qs.add(RICE4);
const tFell = tag('守ろうとした幕府は、とっくに滅んでいた', { size: 34, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tFell);
const tHelp = tag('やさしい人たちに、助けられて', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tHelp);

// ---------- 5段目. 夜の映画館（x=260）。小さな1つのスクリーン → 奥に並ぶたくさんのスクリーンに次々と明かり ----------
const EX = 260;
{ const fl = box(30, 0.04, 30, mat('#1a1620')); fl.position.set(EX, 0.03, -10); qs.add(fl); }
const SCR5 = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const s = box(1.4, 0.8, 0.06, gl('#2a2a34')); s.position.set(EX - 4.8 + c * 1.6, 1.2 + r * 1.1, -8 - r * 0.6); qs.add(s); SCR5.push(s); }
const ONE5 = box(1.4, 0.8, 0.06, gl('#f4ecd0')); ONE5.position.set(EX, 1.9, -5.2); qs.add(ONE5);
const N24 = tag('2024', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N24);
const t2024 = tag('2024年の、日本映画', { size: 50, w: 760, bg: '#e6b450', color: '#14161c', sx: 1.75 }); qs.add(t2024);
const tSpread = tag('1館の公開から、全国300館以上へ', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tSpread);

// ---------- 6段目. 決め手（x=320）。撮影の本番。主役の刀が振られ、侍が大きくのけぞって倒れる。カメラが回る ----------
const FX = 320;
{ const fl = box(16, 0.04, 16, mat('#6a6258')); fl.position.set(FX, 0.03, -5); qs.add(fl);
  house(FX - 2.5, -9, 3.4, 3, 0); house(FX + 1.5, -9, 3.4, 3, 0);
  const tri = box(0.1, 1.4, 0.1, mat('#2a2a2e')); tri.position.set(FX + 2.4, 0.7, -2.0); qs.add(tri); const camb = box(0.5, 0.45, 0.8, mat('#1a1a1e')); camb.position.set(FX + 2.4, 1.6, -2.0); qs.add(camb); }
const STAR6 = samurai({ skin: '#f1c9a5', hair: '#1d1a19', shirt: '#e8e4da', pants: '#3a3a6a', skirt: true }, FX - 0.7, -5, Math.PI / 2);
const SAM6 = samurai(SAMU, FX + 0.6, -5, -Math.PI / 2);
const SETL6 = new THREE.PointLight('#fff2d0', 2.4, 12); SETL6.position.set(FX, 3, -2); qs.add(SETL6);
const tRole = tag('剣の腕を頼りに、斬られ役として生きる', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tRole);
const tIndie = tag('自主製作から生まれた、時代劇コメディ', { size: 36, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tIndie);

// ---------- shots ----------
const ALL = [tClash, tBolt, tWho, tOdd, tStudio, tFuss, tFell, tHelp, t2024, tSpread, tRole, tIndie, Q1, N24, ...QS2, ...BANG3];
function base() { S.reset(); ALL.forEach(x => x.visible = false); if (S.floor) S.floor.visible = true; FLASH1.intensity = 0; BOLT1.visible = false; VL2.intensity = 0; SETL3.intensity = 0; SETL6.intensity = 0; }

function shotNight(t, quiz = 0) { // 1段目 0〜9：夜の町で、刀を交えた瞬間。空から、雷が落ちた（0秒目がサムネ）
  base(); S.aim(AX, -6); lift(0); S.hemi.intensity = 0.45; S.key.intensity = 0.35; S.darken(0.5, '#04060c');
  const k = quiz ? 3.0 : t;
  const clash = Math.sin(k * 2.2) * 0.15;
  SAM1.userData.arms.forEach(a => a.rotation.x = -1.3 + clash); RIV1.userData.arms.forEach(a => a.rotation.x = -1.3 - clash);
  SAM1.position.x = AX - 0.55 + Math.max(0, Math.sin(k * 2.2)) * 0.06; RIV1.position.x = AX + 0.55 - Math.max(0, -Math.sin(k * 2.2)) * 0.06;
  const strike = !quiz && k > 4.8 && k < 6.2;
  if (strike) { BOLT1.visible = Math.floor(k * 14) % 4 !== 3; FLASH1.intensity = 8; S.darken(0, '#04060c'); S.scene.background.set('#4a5a8a'); S.hemi.intensity = 1.6; }
  if (k < 4.8) { const u = ease(clamp(k / 4.8)); look(AX + lerp(0.5, 0.3, u), lerp(1.7, 1.6, u), lerp(-1.4, -2.0, u), AX, 1.35, -6, 56); }
  else { const v = ease(clamp((k - 4.8) / 4.2)); look(AX + lerp(0.4, 0.2, v), lerp(0.6, 0.5, v), lerp(-1.0, -0.4, v), AX, 3.6, -6.2, 66); }
  Q1.position.set(AX, 2.2, -6); if (k < 4.8) Q1.userData.pop(1); else Q1.visible = false;
  pin(tClash, 1.05); pin(tBolt, 1.05);
  if (!quiz) { tClash.userData.pop((t - 1.6) / 0.35); if (t > 4.6) tClash.visible = false; tBolt.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotWake(t) { // 2段目 9〜17：主人公は、幕末の侍。目を覚ますと、何かがおかしい
  base(); S.aim(BX, -4); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 1.2; VL2.intensity = 1.2;
  const late = t > 4.3;
  const up = ease(clamp((t - 0.8) / 2.6));
  SAM2.rotation.x = 0; SAM2.position.y = 0; SAM2.userData.legs.forEach(l => l.rotation.x = lerp(-1.5, -1.5, up)); SAM2.position.y = -0.38;
  SAM2.userData.head.rotation.y = late ? -0.7 + Math.sin(t * 2) * 0.4 : 0;
  QS2.forEach((q, i) => { q.position.set(BX - 0.6 + i * 0.4, 1.8 + i * 0.12, -3.2); if (late) q.userData.pop((t - 4.8 - i * 0.3) / 0.25); else q.visible = false; });
  if (!late) { const u = ease(t / 4.3); look(BX + lerp(0.8, 0.6, u), lerp(1.5, 1.4, u), lerp(-0.2, -0.6, u), BX - 0.4, 0.7, -3.2, 56); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(-2.0, -2.4, v), lerp(1.6, 1.8, v), lerp(0.6, 1.2, v), BX + 0.5, 1.0, -3.4, 56); }
  pin(tWho, 1.05); pin(tOdd, 1.05);
  tWho.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tWho.visible = false; tOdd.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotStudio(t) { // 3段目 17〜25：そこは、時代劇の撮影所。行く先々で、大さわぎ
  base(); S.aim(CX, -4); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 1.0; SETL3.intensity = 2.4;
  const late = t > 4.3;
  SAM3.position.z = late ? -6.5 + Math.min(2.2, (t - 4.3) * 1.2) : -6.5; poseWalk(SAM3, t * 6, late && t < 6.1 ? 1 : 0);
  CREW3.forEach((p, i) => { p.rotation.y = late ? Math.PI : 0; if (late) { p.userData.arms.forEach(a => a.rotation.x = -2.4); p.position.y = Math.abs(Math.sin(t * 8 + i)) * 0.06; } else p.userData.arms.forEach(a => a.rotation.x = 0); });
  BANG3.forEach((b, i) => { const p = CREW3[i]; b.position.set(p.position.x, 2.35, p.position.z); if (late) b.userData.pop((t - 4.6 - i * 0.15) / 0.25); else b.visible = false; });
  if (!late) { const u = ease(t / 4.3); look(CX + lerp(1.6, 1.2, u), lerp(3.4, 3.2, u), lerp(3.4, 2.6, u), CX + 0.4, 1.2, -6, 56); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(0.6, 0.4, v), lerp(2.0, 1.9, v), lerp(-9.0, -8.6, v), CX, 1.4, -1.5, 58); }
  pin(tStudio, 1.05); pin(tFuss, 1.05);
  tStudio.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tStudio.visible = false; tFuss.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTemple(t) { // 4段目 25〜33：守ろうとした幕府は、とっくに滅んでいた。やさしい人たちに、助けられて
  base(); S.aim(DX, -4); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.9; S.darken(0.3, '#f0a070');
  const late = t > 4.3;
  SAM4.userData.head.rotation.x = late ? 0.1 : 0.55; SAM4.userData.arms.forEach(a => a.rotation.x = late ? -0.9 : -0.3);
  KIND4.forEach(p => p.visible = late); KIND4[0].userData.arms[0].rotation.x = -1.2;
  RICE4.visible = late; RICE4.position.set(DX + 0.55, 1.1, -3.9);
  if (!late) { const u = ease(t / 4.3); look(DX + lerp(1.2, 1.0, u), lerp(1.6, 1.5, u), lerp(-0.6, -1.2, u), DX, 0.9, -4.7, 54); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(DX + lerp(-0.4, -0.2, v), lerp(1.9, 1.8, v), lerp(0.6, 0.0, v), DX, 1.0, -4.0, 56); }
  pin(tFell, 1.05); pin(tHelp, 1.05);
  tFell.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tFell.visible = false; tHelp.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2024年の、日本映画。1館の公開から、全国300館以上へ
  base(); S.aim(EX, -6); lift(0); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.7, '#06060c');
  const late = t > 4.3;
  N24.position.set(EX, 1.95, -5.0); ONE5.visible = late; N24.userData.pop((t - 0.9) / 0.3); if (late) N24.visible = false;
  SCR5.forEach((s, i) => s.material.color.set(late && (t - 4.5) * 7 > i ? '#f4ecd0' : '#2a2a34'));
  const u = ease(t / 9); look(EX + lerp(-0.4, 0.4, u), lerp(1.8, 2.4, u), lerp(-0.8, 2.6, u), EX, 1.9, -6, 58);
  pin(t2024, 1.05); pin(tSpread, 1.05);
  t2024.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2024.visible = false; tSpread.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotKey(t) { // 6段目 42〜49（決め手）：剣の腕を頼りに、斬られ役として生きる。自主製作から生まれた、時代劇コメディ
  base(); S.aim(FX, -5); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 1.0; SETL6.intensity = 2.4;
  const late = t > 3.4;
  const cyc = (t % 3.4) / 3.4;
  STAR6.userData.arms.forEach(a => a.rotation.x = cyc < 0.3 ? -2.6 : lerp(-2.6, -0.6, ease(clamp((cyc - 0.3) / 0.15))));
  const fallk = ease(clamp((cyc - 0.42) / 0.35));
  SAM6.rotation.set(0, -Math.PI / 2, 0); SAM6.rotation.z = -fallk * 1.35; SAM6.position.x = FX + 0.6 + fallk * 0.5; SAM6.userData.arms.forEach(a => a.rotation.x = -1.0 - fallk * 1.4);
  look(FX + lerp(0.2, 0.0, ease(t / 7)), lerp(1.6, 1.5, ease(t / 7)), lerp(0.2, -0.6, ease(t / 7)), FX, 1.1, -5, 56);
  pin(tRole, 1.05); pin(tIndie, 1.05);
  if (!late) tRole.userData.pop((t - 0.3) / 0.35); else tIndie.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（夜の町に戻る）
  shotNight(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotNight(t, 0) },
  { a: 9, b: 17, f: shotWake },
  { a: 17, b: 25, f: shotStudio },
  { a: 25, b: 33, f: shotTemple },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotKey },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '夜の町で、<br>刀を交えた瞬間。'],
  [5.0, 9.0, '空から、<br>雷が落ちた。'],
  [9.2, 13.2, '主人公は、<br>幕末の侍。'],
  [13.2, 17.0, '目を覚ますと、<br>何かがおかしい。'],
  [17.2, 21.0, 'そこは、<br>時代劇の撮影所。'],
  [21.0, 25.0, '行く先々で、<br>大さわぎ。'],
  [25.2, 29.0, '守ろうとした幕府は、<br>とっくに滅んでいた。'],
  [29.0, 33.0, 'やさしい人たちに、<br>助けられて。'],
  [33.2, 37.4, '2024年の、<br>日本映画。'],
  [37.4, 41.8, '1館の公開から、<br>全国300館以上へ。'],
  [42.2, 45.6, '剣の腕を頼りに、<br>斬られ役として生きる。'],
  [45.6, 49.0, '自主製作から生まれた、<br>時代劇コメディ。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>侍タイムスリッパー。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q207', v2: true, answer: '侍タイムスリッパー',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 20710,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [4.9, 'poof', 0.6], [5.0, 'drone', 0.4], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'bubble'], [25.0, 'whoosh'], [29.2, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '侍タイムスリッパー': 'さむらいタイムスリッパー', '夜の町': 'よるのまち', '刀を交えた瞬間': 'かたなをまじえたしゅんかん', '空から': 'そらから', '雷が落ちた': 'かみなりがおちた', '主人公': 'しゅじんこう', '幕末の侍': 'ばくまつのさむらい', '目を覚ます': 'めをさます', '何か': 'なにか', '時代劇の撮影所': 'じだいげきのさつえいじょ', '行く先々': 'いくさきざき', '大さわぎ': 'おおさわぎ', '守ろうとした幕府': 'まもろうとしたばくふ', '滅んでいた': 'ほろんでいた', 'やさしい人たち': 'やさしいひとたち', '助けられて': 'たすけられて', '2024年': 'にせんにじゅうよねん', '日本映画': 'にほんえいが', '1館の公開': 'いっかんのこうかい', '全国300館以上': 'ぜんこく、さんびゃっかんいじょう', '剣の腕を頼りに': 'けんのうでをたよりに', '斬られ役': 'きられやく', '生きる': 'いきる', '自主製作': 'じしゅせいさく', '生まれた': 'うまれた', '時代劇コメディ': 'じだいげきコメディ', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n夜の町で、刀を交えた瞬間。空から、雷が落ちた。主人公は、幕末の侍。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'PrimeVideo', '邦画', '映画好き'],
  },
});
applyQuizCards({ answer: '侍タイムスリッパー', info: 'Netflix・Prime Video｜映画・131分', answerSize: 104 });
