import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #186 PSYCHO-PASS サイコパス（アニメ・日本・2012年・全22話。Hulu・U-NEXT などで見放題、
//   JustWatch 日本版 justwatch.com/jp/テレビ番組/psycho-pass（定額：Netflix・Hulu・U-NEXT・FOD・Amazon Prime Video・Anime Times／dアニメ Amazon Channel）で
//   2026/12/04確認。Filmarks 4.3・レビュー30,421件 filmarks.com/animes/5/7）
// 確かめた事実（2026/12/04）：
//   ・Filmarks filmarks.com/animes/5/7 ：人間の心理状態や性格的傾向を計測し、数値化できるようになった未来世界。あらゆる感情、欲望、社会病質的心理傾向はすべて記録・管理され、
//     大衆は「良き人生」の指標として、その数値的な実現に躍起になっていた。制作 Production I.G・監督 塩谷直義・脚本 虚淵玄
//   ・ja.wikipedia.org PSYCHO-PASS サイコパス ：フジテレビ「ノイタミナ」枠で 2012年10月〜2013年3月に放送、全22話。舞台は西暦2112年の日本。
//     シビュラシステムが心理状態や性格傾向を数値化（サイコパス）。犯罪係数が規定値を超えると、罪を犯していなくても「潜在犯」として裁かれる。
//     公安局の刑事はシビュラと接続された特殊拳銃「ドミネーター」を使う。主人公 常守朱は刑事課一係に配属された新任監視官。部下の執行官は潜在犯だが、能力を買われて捜査に加わる。
//     狡噛慎也は元は監視官だったが、犯罪係数の上昇で潜在犯と認定され、執行官に降格
// 構成（ヒント6段）：1 街を歩くだけで、心の状態を測られる・数値が悪いと、罪を犯す前に捕まる → 2 主人公は、配属されたばかりの新人刑事・部下は、罪を犯す前に捕まった者たち
//   → 3 管理されつくした、100年後の未来都市・人々は、数値のとおりに生きている → 4 部下のひとりは、元は上司だった男・人の心を数字で裁くのは、正しいのか
//   → 5 2012年放送の、日本のアニメ・近未来が舞台の、刑事もの → 6 決め手：相手の数値で、撃ち方が変わる銃・西暦2112年、心を裁くシステムの世界
// 結末・事件の黒幕・システムの正体は言わない。人物・組織・システムの名前は出さない。原作アニメの絵・キャラクターの見た目・ロゴ・銃の実際の形・有名な場面の構図は使わない。
//   人は汎用の3D、看板や画面は文字のない無地
const S = quizStage({ bg: '#121a2a', floor: '#1a2030', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(18610);

const HER = { skin: '#f4d3b5', hair: '#8a5a3a', shirt: '#1e2230', pants: '#1e2230', long: false };
const HIM = { skin: '#f1c9a5', hair: '#1a1a20', shirt: '#2a2e38', pants: '#22262e' };
const MEN = [HIM, { skin: '#e0b08a', hair: '#7a7a7a', shirt: '#3a3a40', pants: '#22262e' }, { skin: '#f1c9a5', hair: '#c86a2a', shirt: '#4a3a5a', pants: '#22262e' }, { skin: '#f4d3b5', hair: '#1a1a20', shirt: '#2a2a30', pants: '#22262e', long: true }];
const CROWD = [{ skin: '#f1c9a5', hair: '#2a2018', shirt: '#c8ccd4', pants: '#4a4e58' }, { skin: '#e0b08a', hair: '#5a3a24', shirt: '#8aa4c8', pants: '#3a3e48', long: true, skirt: true }, { skin: '#f4d3b5', hair: '#1a1a1e', shirt: '#e8e4dc', pants: '#5a5e68' }, { skin: '#d9a57c', hair: '#3a2a20', shirt: '#a8b8c8', pants: '#3a3e48' }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function tower(x, z, w, h, c) { const b = box(w, h, w, mat(c)); b.position.set(x, h / 2, z); qs.add(b);
  for (let y = 2; y < h - 1; y += 2.2) { const s = box(w + 0.04, 0.12, w + 0.04, gl(R() < 0.5 ? '#3ac8e8' : '#5a7aa8')); s.position.set(x, y, z); qs.add(s); } return b; }

// ---------- 1段目. 夜の歩道（x=20）。歩く人々の上を、光の輪がなめていく。ひとりだけ赤く光って立ち止まる ----------
const AX = 20;
{ const fl = box(14, 0.04, 40, mat('#2a3242')); fl.position.set(AX, 0.03, -10); qs.add(fl);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) tower(AX + s * (6 + R() * 2), -4 - i * 8, 3 + R() * 1.5, 10 + R() * 12, '#1e2638');
  for (let i = 0; i < 10; i++) { const l = box(0.1, 0.02, 1.2, gl('#3ac8e8')); l.position.set(AX - 2.5, 0.06, 2 - i * 3); qs.add(l); const l2 = l.clone(); l2.position.x = AX + 2.5; qs.add(l2); } }
const WALK1 = [[-1.9, 0], [1.7, -2.5], [-1.6, -5], [1.9, -7.5], [-2.0, -9.5], [1.3, -12]].map(([x, z], i) => person(CROWD[i % 4], AX + x, z, Math.PI));
const STOP1 = person({ skin: '#f1c9a5', hair: '#2a2018', shirt: '#5a5e68', pants: '#3a3e48' }, AX + 0.2, -3.6, 0);
const RING1 = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.05, 8, 40), gl('#3ae8ff', 0.9)); RING1.rotation.x = Math.PI / 2; qs.add(RING1);
const SCAN1 = new THREE.Group(); { const b = box(0.7, 0.24, 0.5, mat('#c8d4e0')); SCAN1.add(b); const lens = box(0.3, 0.06, 0.3, gl('#3ae8ff')); lens.position.y = -0.14; SCAN1.add(lens);
  for (const s of [-1, 1]) { const r = box(0.5, 0.03, 0.12, mat('#8a96a4')); r.position.set(s * 0.55, 0.06, 0); SCAN1.add(r); } } qs.add(SCAN1);
const BEAM1 = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.4, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#3ae8ff', transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false })); qs.add(BEAM1);
const RED1 = new THREE.PointLight('#ff3040', 0, 4); qs.add(RED1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tScan = tag('街を歩くだけで、心の状態を測られる', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tScan);
const tCaught = tag('数値が悪いと、罪を犯す前に捕まる', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tCaught);

// ---------- 2段目. 青白いオフィス（x=80）。スーツの若い女性と、後ろに並ぶ4人の部下 ----------
const BX = 80;
{ const fl = box(12, 0.04, 10, mat('#2a3040')); fl.position.set(BX, 0.03, -3); qs.add(fl); const wl = box(12, 4.4, 0.2, mat('#1e2432')); wl.position.set(BX, 2.2, -7.5); qs.add(wl);
  for (let i = 0; i < 4; i++) { const sc = box(2.0, 1.1, 0.05, gl(i % 2 ? '#2a6a8a' : '#3a8aaa')); sc.position.set(BX - 4.2 + i * 2.8, 2.6, -7.38); qs.add(sc); }
  for (let i = 0; i < 3; i++) { const d = box(2.2, 0.08, 1.0, mat('#c8ccd4')); d.position.set(BX - 4.6 + i * 4.6, 0.8, -8.6); qs.add(d); const l = box(0.1, 0.8, 0.8, mat('#6a707c')); l.position.set(BX - 4.6 + i * 4.6, 0.4, -8.6); qs.add(l); }
  const strip = box(12, 0.04, 0.2, gl('#3ac8e8')); strip.position.set(BX, 4.3, -7.3); qs.add(strip); }
const HER2 = person(HER, BX, -3.2, 0);
const MEN2 = MEN.map((o, i) => person(o, BX - 2.4 + i * 1.6, -6.0 + (i % 2) * 0.3, 0));
const tNew = tag('主人公は、配属されたばかりの新人刑事', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tNew);
const tTeam = tag('部下は、罪を犯す前に捕まった者たち', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tTeam);

// ---------- 3段目. 光の帯が走る高層の未来都市（x=140）。空に浮かぶ無地の大画面、整然と歩く人々 ----------
const CX = 140;
{ const fl = box(60, 0.04, 60, mat('#1a2232')); fl.position.set(CX, 0.02, -15); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshBasicMaterial({ color: '#0e1830', fog: false })); sky.position.set(CX, 20, -80); qs.add(sky);
  for (let i = 0; i < 18; i++) { const s = i % 2 ? 1 : -1; tower(CX + s * (5 + R() * 14), -6 - Math.floor(i / 2) * 6, 3 + R() * 3, 14 + R() * 26, R() < 0.5 ? '#26304a' : '#1e2a40'); } }
const BOARD3 = [[-4, 10, -18, '#3ac8e8'], [5, 13, -24, '#e84aa0'], [0, 17, -34, '#4ae0a0']].map(([x, y, z, c]) => { const b = box(4, 2.2, 0.1, gl(c, 0.7)); b.position.set(CX + x, y, z); qs.add(b); return b; });
const CROWD3 = []; for (let i = 0; i < 12; i++) { const p = person(CROWD[i % 4], CX - 2.2 + (i % 4) * 1.4, -4 - Math.floor(i / 4) * 2.2, Math.PI); CROWD3.push(p); }
const tCity = tag('管理されつくした、100年後の未来都市', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tCity);
const tLive = tag('人々は、数値のとおりに生きている', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tLive);

// ---------- 4段目. 雨の屋上（x=200）。並んで夜景を見る、女性と黒髪の男 ----------
const DX = 200;
{ const fl = box(10, 0.3, 8, mat('#2a303c')); fl.position.set(DX, 0.15, -2); qs.add(fl); const rail = box(10, 0.08, 0.08, mat('#6a7080')); rail.position.set(DX, 1.3, -5.9); qs.add(rail);
  for (let i = 0; i < 11; i++) { const p = box(0.06, 1.0, 0.06, mat('#6a7080')); p.position.set(DX - 5 + i, 0.8, -5.9); qs.add(p); }
  for (let i = 0; i < 14; i++) tower(DX - 18 + i * 2.8, -26 - R() * 14, 2 + R() * 2, 8 + R() * 20, '#1a2236'); }
const HER4 = person(HER, DX - 0.6, -4.8, Math.PI, 0.3);
const HIM4 = person(HIM, DX + 0.6, -4.9, Math.PI, 0.3);
const RAIN4 = []; for (let i = 0; i < 70; i++) { const d = box(0.012, 0.35, 0.012, gl('#9ab4d8', 0.6)); qs.add(d); RAIN4.push([d, R() * 8 - 4, R() * 6 - 6, R()]); }
const tBoss = tag('部下のひとりは、元は上司だった男', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tBoss);
const tJudge = tag('人の心を数字で裁くのは、正しいのか', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tJudge);

// ---------- 5段目. 夜の部屋（x=260）。テレビの光、机の上の時計、金色の年号 ----------
const EX = 260;
{ const fl = box(10, 0.04, 8, mat('#2a2420')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(10, 5, 0.2, mat('#1e1a20')); wl.position.set(EX, 2.5, -5.4); qs.add(wl);
  const tvb = box(1.8, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX - 1.6, 0.25, -4.6); qs.add(tvb); const sofa = box(2.4, 0.5, 0.9, mat('#4a3a4a')); sofa.position.set(EX + 0.8, 0.25, -0.6); qs.add(sofa); }
const TV5 = box(1.6, 0.95, 0.06, gl('#6ab8e8')); TV5.position.set(EX - 1.6, 1.05, -4.6); qs.add(TV5);
const TVL5 = new THREE.PointLight('#6ab8e8', 2.0, 7); TVL5.position.set(EX - 1.6, 1.1, -3.6); qs.add(TVL5);
const N12 = tag('2012', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N12);
const NFut = tag('近未来', { size: 100, w: 420, h: 170, bg: '#5a6a8a', color: '#ffffff', sx: 1.4 }); qs.add(NFut);
const t2012 = tag('2012年放送の、日本のアニメ', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2012);
const tCop = tag('近未来が舞台の、刑事もの', { size: 48, w: 820, bg: '#e24050', sx: 1.9 }); qs.add(tCop);

// ---------- 6段目. 暗い空間（x=320）。宙に浮かぶ大きな銃が、青から赤に光を変えて形を変える ----------
const FX = 320;
{ const fl = box(14, 0.04, 14, mat('#10141e')); fl.position.set(FX, 0.03, -3); qs.add(fl); }
const GUN6 = new THREE.Group();
const gBody = box(1.6, 0.42, 0.32, mat('#2a2e36')); GUN6.add(gBody);
const gGrip = box(0.32, 0.7, 0.28, mat('#22262e')); gGrip.position.set(-0.45, -0.48, 0); gGrip.rotation.z = -0.25; GUN6.add(gGrip);
const gTop = box(1.2, 0.16, 0.26, mat('#3a3e48')); gTop.position.set(0.15, 0.29, 0); GUN6.add(gTop);
const gNose = box(0.5, 0.3, 0.26, mat('#3a3e48')); gNose.position.set(1.0, 0, 0); GUN6.add(gNose);
const gFins = [-1, 1].map(s => { const f = box(0.7, 0.06, 0.3, mat('#4a4e58')); f.position.set(0.6, s * 0.2, 0); GUN6.add(f); return f; });
const gGlow = [0.3, -0.3].map((dx, i) => { const g = box(0.5, 0.05, 0.34, gl('#3ae8ff')); g.position.set(dx + 0.1, i ? -0.08 : 0.08, 0); GUN6.add(g); return g; });
GUN6.position.set(FX, 1.8, -3); qs.add(GUN6);
const GL6 = new THREE.PointLight('#3ae8ff', 2.4, 6); GL6.position.set(FX, 2.2, -2); qs.add(GL6);
const N2112 = tag('2112', { size: 110, w: 420, h: 170, bg: '#14161c', color: '#3ae8ff', sx: 1.4 }); qs.add(N2112);
const tGun = tag('相手の数値で、撃ち方が変わる銃', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tGun);
const tSys = tag('西暦2112年、心を裁くシステムの世界', { size: 38, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tSys);

// ---------- shots ----------
const ALL = [tScan, tCaught, tNew, tTeam, tCity, tLive, tBoss, tJudge, t2012, tCop, tGun, tSys, Q1, N12, NFut, N2112];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotStreet(t, quiz = 0) { // 1段目 0〜9：街を歩くだけで、心の状態を測られる。数値が悪いと、罪を犯す前に捕まる（0秒目がサムネ）
  base(); S.aim(AX, -4); lift(0); S.hemi.intensity = 0.7; S.key.intensity = 0.4; S.darken(0.3);
  const k = quiz ? 7 : t;
  WALK1.forEach((p, i) => { p.position.z = -[0, 2.5, 5, 7.5, 9.5, 12][i] - k * 0.5; poseWalk(p, k * 6 + i, 1); });
  const stop = k > 4.2;
  STOP1.position.z = stop ? -3.6 + 4.2 * 0.5 * 0 : -3.6; poseWalk(STOP1, k * 6, stop ? 0 : 1); STOP1.rotation.y = stop ? 0 : Math.PI;
  if (!stop) STOP1.position.z = -1.5 - k * 0.5;
  else STOP1.position.z = -1.5 - 4.2 * 0.5;
  const sx = stop ? STOP1.position.x : AX + Math.sin(k * 0.9) * 1.2, sz = stop ? STOP1.position.z : -2.5 - k * 0.4;
  SCAN1.position.set(sx, 3.4 + Math.sin(k * 3) * 0.05, sz); BEAM1.position.set(sx, 2.2, sz);
  const ry = stop ? 0.25 : 1.4 - ((k * 0.9) % 1.4);
  RING1.position.set(sx, ry, sz);
  const red = stop ? '#ff3040' : '#3ae8ff'; RING1.material.color.set(red); BEAM1.material.color.set(red); SCAN1.children[1].material.color.set(red);
  RED1.position.set(sx, 1.4, sz + 0.5); RED1.intensity = stop ? 2.5 : 0;
  STOP1.userData.arms.forEach((a, i) => a.rotation.z = stop ? (i ? -1 : 1) * 0.4 : 0);
  const u = ease(clamp(t / 9));
  if (quiz) look(AX + 1.6, 2.4, sz + 4.0, sx, 1.6, sz, 58);
  else look(AX + lerp(1.2, 0.8, u), lerp(3.4, 2.8, u), sz + lerp(4.4, 3.6, u), sx, 1.4, sz - 0.4, 58);
  Q1.position.set(sx, 4.2, sz); Q1.userData.pop(0);
  pin(tScan, 1.05); pin(tCaught, 1.05);
  if (!quiz) { tScan.userData.pop((t - 1.6) / 0.35); if (t > 4.6) tScan.visible = false; tCaught.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotOffice(t) { // 2段目 9〜17：主人公は、配属されたばかりの新人刑事。部下は、罪を犯す前に捕まった者たち
  base(); S.aim(BX, -4); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.8;
  const late = t > 4.3;
  HER2.userData.head.rotation.y = late ? Math.sin(t * 1.5) * 0.4 : 0; HER2.rotation.y = late ? Math.PI * 0.85 : 0;
  MEN2.forEach((p, i) => { p.userData.arms.forEach(a => a.rotation.x = 0); p.userData.head.rotation.y = Math.sin(t + i) * 0.2; });
  const u = ease(t / 4.3);
  if (!late) look(BX + lerp(0.8, 0.5, u), lerp(1.8, 1.7, u), lerp(0.4, -0.4, u), BX, 1.5, -3.4, 56);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(2.4, 2.0, v), lerp(2.1, 2.0, v), lerp(-0.6, -1.2, v), BX - 0.6, 1.3, -6.2, 60); }
  pin(tNew, 1.05); pin(tTeam, 1.05);
  tNew.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tNew.visible = false; tTeam.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCity(t) { // 3段目 17〜25：管理されつくした、100年後の未来都市。人々は、数値のとおりに生きている
  base(); S.aim(CX, -10); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.4;
  BOARD3.forEach((b, i) => b.material.opacity = 0.55 + Math.sin(t * 2 + i) * 0.15);
  CROWD3.forEach((p, i) => { p.position.z = -4 - Math.floor(i / 4) * 2.2 - t * 0.55; poseWalk(p, t * 6, 1); });
  const late = t > 4.3;
  if (!late) { const u = ease(t / 4.3); look(CX + lerp(-1, 0, u), lerp(1.6, 2.2, u), lerp(4, 3, u), CX, lerp(8, 12, u), -30, 62); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(3.0, 2.6, v), lerp(4.0, 3.6, v), lerp(1.0, 0.0, v), CX, 0.9, -8.5, 58); }
  pin(tCity, 1.05); pin(tLive, 1.05);
  tCity.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tCity.visible = false; tLive.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRoof(t) { // 4段目 25〜33：部下のひとりは、元は上司だった男。人の心を数字で裁くのは、正しいのか
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 0.55; S.key.intensity = 0.35; S.darken(0.4);
  RAIN4.forEach(([d, x, z, o]) => { const y = 6 - ((t * 9 + o * 6) % 6); d.position.set(DX + x, y, z - 1); });
  const late = t > 4.3;
  HIM4.userData.head.rotation.y = late ? -0.5 : 0; HER4.userData.head.rotation.y = late ? 0.4 : 0.6;
  if (!late) { const u = ease(t / 4.3); look(DX + lerp(-2.4, -2.0, u), lerp(1.9, 1.9, u), lerp(-7.6, -7.2, u), DX + 0.2, 1.5, -4.8, 56); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(DX + lerp(0.4, 0.2, v), lerp(2.2, 2.0, v), lerp(-1.0, -1.6, v), DX, 1.4, -6.0, 58); }
  pin(tBoss, 1.05); pin(tJudge, 1.05);
  tBoss.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBoss.visible = false; tJudge.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2012年放送の、日本のアニメ。近未来が舞台の、刑事もの
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.3; S.key.intensity = 0.15; S.darken(0.85, '#04030a');
  TV5.material.color.set(Math.sin(t * 5) > 0.6 ? '#8ad0f0' : '#6ab8e8'); TVL5.intensity = 1.8 + Math.sin(t * 5) * 0.3;
  const late = t > 4.3;
  N12.position.set(EX - 1.6, 2.4, -4.3); N12.userData.pop((t - 0.9) / 0.3); if (late) N12.visible = false;
  NFut.position.set(EX - 1.6, 2.4, -4.3); NFut.userData.pop((t - 4.7) / 0.3);
  const u = ease(t / 9);
  look(EX + lerp(0.8, 0.4, u), lerp(1.8, 1.7, u), lerp(1.6, 1.0, u), EX - 1.4, 1.6, -4.4, 60);
  pin(t2012, 1.05); pin(tCop, 1.05);
  t2012.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2012.visible = false; tCop.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotGun(t) { // 6段目 42〜49（決め手）：相手の数値で、撃ち方が変わる銃。西暦2112年、心を裁くシステムの世界
  base(); S.aim(FX, -3); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 1.0; S.darken(0.4);
  const ch = ease(clamp((t - 2.0) / 1.2));
  GUN6.rotation.y = 0.5 + Math.sin(t * 0.6) * 0.25; GUN6.position.y = 1.8 + Math.sin(t * 1.5) * 0.05;
  gFins.forEach((f, i) => { f.position.y = (i ? 1 : -1) * lerp(0.2, 0.42, ch); f.position.x = lerp(0.6, 0.9, ch); });
  gNose.scale.set(lerp(1, 1.4, ch), lerp(1, 1.5, ch), 1); gNose.position.x = lerp(1.0, 1.2, ch);
  const col = new THREE.Color('#3ae8ff').lerp(new THREE.Color('#ff3040'), ch);
  gGlow.forEach(g => g.material.color.copy(col)); GL6.color.copy(col);
  const late = t > 3.4;
  N2112.position.set(FX, 3.1, -3.4); N2112.userData.pop((t - 3.7) / 0.3);
  if (!late) { const u = ease(t / 3.4); look(FX + lerp(0.6, 0.3, u), lerp(2.3, 2.1, u), lerp(2.4, 1.8, u), FX + 0.1, 1.8, -3, 56); }
  else { const v = ease(clamp((t - 3.4) / 3.6)); look(FX + lerp(0.6, 0.3, v), lerp(2.4, 2.4, v), lerp(2.2, 1.8, v), FX + 0.2, 2.3, -3, 58); }
  pin(tGun, 1.05); pin(tSys, 1.05);
  if (!late) tGun.userData.pop((t - 0.3) / 0.35); else tSys.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この作品、わかった？（夜の歩道に戻る）
  shotStreet(7, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotStreet(t, 0) },
  { a: 9, b: 17, f: shotOffice },
  { a: 17, b: 25, f: shotCity },
  { a: 25, b: 33, f: shotRoof },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotGun },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '街を歩くだけで、<br>心の状態を測られる。'],
  [5.0, 9.0, '数値が悪いと、<br>罪を犯す前に捕まる。'],
  [9.2, 13.2, '主人公は、配属された<br>ばかりの新人刑事。'],
  [13.2, 17.0, '部下は、罪を犯す前に<br>捕まった者たち。'],
  [17.2, 21.0, '管理されつくした、<br>100年後の未来都市。'],
  [21.0, 25.0, '人々は、<br>数値のとおりに生きている。'],
  [25.2, 29.0, '部下のひとりは、<br>元は上司だった男。'],
  [29.0, 33.0, '人の心を数字で裁くのは、<br>正しいのか。'],
  [33.2, 37.4, '2012年放送の、<br>日本のアニメ。'],
  [37.4, 41.8, '近未来が舞台の、<br>刑事もの。'],
  [42.2, 45.6, '相手の数値で、<br>撃ち方が変わる銃。'],
  [45.6, 49.0, '西暦2112年、<br>心を裁くシステムの世界。'],
  [49.2, 52.0, 'この作品、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>サイコパス。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q186', v2: true, answer: 'PSYCHO-PASS サイコパス',
    title: 'この作品のタイトルは？',
    titleHtml: 'この作品の<br>タイトルは？',
    mood: 'mystery', seed: 18610,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'poof', 0.4], [4.2, 'meter', 0.5], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'drone', 0.3], [25.0, 'whoosh'], [29.2, 'drone', 0.4], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [44.0, 'meter', 0.5], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'サイコパス': 'サイコパス', '街を歩く': 'まちをあるく', '心の状態': 'こころのじょうたい', '測られる': 'はかられる', '数値が悪い': 'すうちがわるい', '罪を犯す前': 'つみをおかすまえ', '捕まる': 'つかまる', '捕まった者たち': 'つかまったものたち', '主人公': 'しゅじんこう', '配属された': 'はいぞくされた', '新人刑事': 'しんじんけいじ', '部下': 'ぶか', '管理されつくした': 'かんりされつくした', '100年後': 'ひゃくねんご', '未来都市': 'みらいとし', '人々': 'ひとびと', '数値のとおり': 'すうちのとおり', '生きている': 'いきている', '元は上司だった男': 'もとはじょうしだったおとこ', '人の心': 'ひとのこころ', '数字で裁く': 'すうじでさばく', '正しい': 'ただしい', '2012年放送': 'にせんじゅうにねんほうそう', '日本のアニメ': 'にほんのアニメ', '近未来': 'きんみらい', '舞台': 'ぶたい', '刑事もの': 'けいじもの', '相手の数値': 'あいてのすうち', '撃ち方': 'うちかた', '変わる銃': 'かわるじゅう', '西暦2112年': 'せいれきにせんひゃくじゅうにねん', '心を裁く': 'こころをさばく', '世界': 'せかい', '作品': 'さくひん', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この作品のタイトル、わかる？\n街を歩くだけで、心の状態を測られる。数値が悪いと、罪を犯す前に捕まる。主人公は、配属されたばかりの新人刑事。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Hulu', 'U-NEXT', 'アニメ好き', '日本のアニメ'],
  },
});
applyQuizCards({ answer: 'PSYCHO-PASS<span style="display:block;font-size:72px;margin-top:10px">サイコパス</span>', info: 'Hulu・U-NEXT｜日本のアニメ・全22話', answerSize: 110 });
