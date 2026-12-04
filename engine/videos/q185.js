import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #185 キャプテン・アメリカ／ウィンター・ソルジャー（映画・アメリカ・2014年・136分。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/kiyaputenamerika-uintasoruziya（Disney Plus で配信中。Amazon Video・FOD・Apple TV Store はレンタル）で
//   2026/12/04確認。Filmarks 4.0・レビュー125,457件 filmarks.com/movies/55652）
// 確かめた事実（2026/12/04）：
//   ・Filmarks filmarks.com/movies/55652 ：アベンジャーズの戦いから2年。キャプテン・アメリカ、ニック・フューリー、ブラック・ウィドウは、これまで共に戦ってきた仲間である
//     国際平和維持組織シールドから、突然生命を狙われる。逃亡者となった彼らの前に、謎の暗殺者“ウィンター・ソルジャー”が立ちはだかる。上映日 2014年04月19日・アメリカ・136分
//   ・ja.wikipedia.org キャプテン・アメリカ/ウィンター・ソルジャー ：2014年のアメリカ映画。キャプテン・アメリカのシリーズ第2作、MCU の第9作。スティーブはワシントンD.C.で暮らし、
//     S.H.I.E.L.D.で働きながら現代社会への適応に苦労している。フューリーは謎の暗殺者の部隊に襲われ、スティーブの部屋に逃げ込んで USBメモリを渡す。
//     スティーブは S.H.I.E.L.D.の部隊に襲われ、逃亡犯として追われる身に。ナターシャと、元米空軍の落下傘兵の友人サム・ウィルソンに助けを求める
// 構成（ヒント6段）：1 信じていた組織から、ある日とつぜん狙われる・さっきまでの仲間に、ぐるりと囲まれた → 2 彼は、はるか昔の時代から来た男・今の世の中には、まだ慣れない
//   → 3 川のそばにそびえる、巨大な組織の本部・上司が襲われ、謎のデータを託される → 4 赤い髪の女スパイと、ふたりで逃げる・空を飛ぶ元兵士も、仲間に加わる
//   → 5 2014年の、アメリカ映画・あるヒーローのシリーズ、2作目 → 6 決め手：丸い盾のヒーローが、組織に追われる・立ちはだかるのは、鉄の腕の暗殺者
// 結末・組織の中の黒幕・暗殺者の正体は言わない。人物・組織・街の名前は出さない。俳優の顔・ポスター・ロゴ・コスチュームの模様（盾の星など）・
//   有名な場面の構図（エレベーターの中の戦い・朝のジョギングの追い抜き）は使わない。人は汎用の3D、建物は無地
const S = quizStage({ bg: '#2a3244', floor: '#2a2e38', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(18510);

const HERO = { skin: '#f1c9a5', hair: '#c8a060', shirt: '#2a3a5a', pants: '#3a3e48' };
const AGENT = { skin: '#e8b98f', hair: '#1a1a1e', shirt: '#14161c', pants: '#14161c', tie: true };
const AGENTS = [AGENT, { ...AGENT, skin: '#d9a57c', hair: '#3a2a20' }, { ...AGENT, skin: '#f1c9a5', hair: '#5a4a3a' }, { ...AGENT, skin: '#c89a74', hair: '#1a1a1e' }];
const BOSS = { skin: '#8a5a3a', hair: '#1a1a1e', shirt: '#14161c', pants: '#14161c', bald: true };
const SPY = { skin: '#f4d3b5', hair: '#b8402a', shirt: '#1e2028', pants: '#1e2028', long: true };
const WING = { skin: '#8a5a3a', hair: '#1a1a1e', shirt: '#4a5a44', pants: '#3a3e34' };
const ASSASSIN = { skin: '#e8d0b8', hair: '#2a2420', shirt: '#1a1c22', pants: '#1a1c22', long: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function shield() { const g = new THREE.Group(); const d = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 32), new THREE.MeshStandardMaterial({ color: '#b8bcc4', metalness: 0.8, roughness: 0.3 })); d.rotation.x = Math.PI / 2; g.add(d);
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.025, 6, 32), mat('#8a8e96')); r.position.z = 0.035; g.add(r); return g; }

// ---------- 1段目. 白い廊下（x=20）。真ん中に立つ男、両側から黒いスーツの男たちが近づいて囲む ----------
const AX = 20;
{ const fl = box(8, 0.04, 30, mat('#c8ccd2')); fl.position.set(AX, 0.03, -8); qs.add(fl);
  for (const s of [-1, 1]) { const w = box(0.2, 4, 30, mat('#e4e6ea')); w.position.set(AX + s * 3.4, 2, -8); qs.add(w);
    for (let i = 0; i < 5; i++) { const d = box(0.06, 2.4, 1.1, mat('#8a929e')); d.position.set(AX + s * 3.28, 1.2, -2 - i * 5); qs.add(d); } }
  const ce = box(7, 0.1, 30, mat('#f0f0f2')); ce.position.set(AX, 4, -8); qs.add(ce);
  for (let i = 0; i < 6; i++) { const l = box(1.6, 0.04, 0.4, gl('#ffffff')); l.position.set(AX, 3.93, 1 - i * 5); qs.add(l); } }
const HERO1 = person(HERO, AX, -6, 0);
const AG1 = [[-2.4, -3.0, 0.6], [2.4, -3.4, -0.6], [-2.2, -9.4, 2.5], [2.3, -9.0, -2.5], [-1.0, -11.5, 3.0], [1.2, -11.8, -3.0]].map(([x, z, ry], i) => person(AGENTS[i % 4], AX + x, z, ry));
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tTarget = tag('信じていた組織から、ある日とつぜん狙われる', { size: 34, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tTarget);
const tSurround = tag('さっきまでの仲間に、ぐるりと囲まれた', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tSurround);

// ---------- 2段目. 古い家具の部屋（x=80）。回るレコード、白黒の写真、窓の外の高層ビル ----------
const BX = 80;
{ const fl = box(9, 0.04, 8, mat('#6a5040')); fl.position.set(BX, 0.03, -2.5); qs.add(fl); const wl = box(9, 4, 0.2, mat('#8a7a62')); wl.position.set(BX, 2, -6.4); qs.add(wl);
  for (const s of [-1, 1]) { const sw = box(0.2, 4, 8, mat('#7a6a54')); sw.position.set(BX + s * 4.5, 2, -2.5); qs.add(sw); }
  const win = box(2.2, 1.8, 0.05, gl('#9ab4d0')); win.position.set(BX - 1.8, 2.3, -6.28); qs.add(win);
  for (let i = 0; i < 5; i++) { const t = box(0.3, 0.6 + (i % 3) * 0.35, 0.02, gl('#5a6a80')); t.position.set(BX - 2.7 + i * 0.45, 1.7 + (0.3 + (i % 3) * 0.17), -6.25); qs.add(t); }
  const tb = box(1.4, 0.7, 0.6, mat('#5a3a24')); tb.position.set(BX + 1.8, 0.35, -5.6); qs.add(tb);
  const ch = box(0.9, 0.5, 0.8, mat('#6a2a2a')); ch.position.set(BX - 0.2, 0.25, -3.4); qs.add(ch); const cb = box(0.9, 0.8, 0.15, mat('#6a2a2a')); cb.position.set(BX - 0.2, 0.75, -3.8); qs.add(cb); }
const TURN2 = new THREE.Group(); { const b = box(0.6, 0.14, 0.5, mat('#3a2418')); TURN2.add(b); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.02, 28), mat('#141414')); r.position.y = 0.08; TURN2.add(r); const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.022, 16), mat('#c84a3a')); lb.position.y = 0.09; TURN2.add(lb); TURN2.userData.rec = r; } TURN2.position.set(BX + 1.8, 0.77, -5.6); qs.add(TURN2);
const PHOTO2 = new THREE.Group(); { const f = box(0.5, 0.4, 0.04, mat('#c8b890')); PHOTO2.add(f); const pic = box(0.42, 0.32, 0.01, mat('#9a9a9a')); pic.position.z = 0.025; PHOTO2.add(pic); for (const x of [-0.1, 0.08]) { const h = box(0.06, 0.12, 0.01, mat('#4a4a4a')); h.position.set(x, -0.03, 0.033); PHOTO2.add(h); } } PHOTO2.position.set(BX + 1.5, 1.6, -6.25); qs.add(PHOTO2);
const HERO2 = person(HERO, BX - 0.2, -3.3, 0.2); sit(HERO2, -0.36);
const tOld = tag('彼は、はるか昔の時代から来た男', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tOld);
const tNew = tag('今の世の中には、まだ慣れない', { size: 46, w: 860, bg: '#e24050', sx: 1.95 }); qs.add(tNew);

// ---------- 3段目. 川辺の巨大な本部ビル（x=140）→ 暗い部屋で、光る小さなデータを手に ----------
const CX = 140;
{ const fl = box(60, 0.04, 30, mat('#3a4048')); fl.position.set(CX, 0.02, 2); qs.add(fl); const river = box(70, 0.05, 20, mat('#3a5a7a')); river.position.set(CX, 0.04, -22); qs.add(river);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(90, 50), new THREE.MeshBasicMaterial({ color: '#7a8aa4', fog: false })); sky.position.set(CX, 18, -75); qs.add(sky);
  const hq = box(10, 22, 8, mat('#8a9aae')); hq.position.set(CX, 11, -40); qs.add(hq);
  for (let y = 0; y < 10; y++) for (let x = 0; x < 6; x++) { const w = box(1.1, 1.3, 0.05, gl(R() < 0.5 ? '#d8e4f0' : '#5a6a80')); w.position.set(CX - 3.8 + x * 1.52, 1.6 + y * 2.0, -35.97); qs.add(w); }
  for (const s of [-1, 1]) { const t = box(5, 12, 5, mat('#6a7a8e')); t.position.set(CX + s * 9, 6, -42); qs.add(t); } }
const ROOM3 = new THREE.Group(); { const f = box(4, 0.04, 4, mat('#1e2028')); ROOM3.add(f); const w = box(4, 3, 0.1, mat('#2a2c34')); w.position.set(0, 1.5, -1.6); ROOM3.add(w); } ROOM3.position.set(CX + 30, 0, 0); qs.add(ROOM3);
const HAND3 = person(HERO, CX + 30, -0.6, 0); HAND3.userData.arms[1].rotation.x = -1.3;
const BOSS3 = person(BOSS, CX + 29.0, -0.9, 0.8); BOSS3.userData.arms[0].rotation.x = -1.2;
const USB3 = new THREE.Group(); { const b = box(0.12, 0.05, 0.22, mat('#2a2c30')); USB3.add(b); const c = box(0.08, 0.03, 0.08, mat('#c8ccd2')); c.position.z = 0.14; USB3.add(c); const led = box(0.03, 0.02, 0.03, gl('#4ae0ff')); led.position.set(0, 0.035, -0.05); USB3.add(led); } qs.add(USB3);
const GLOW3 = new THREE.PointLight('#6ad0ff', 0, 3); qs.add(GLOW3);
const tHQ = tag('川のそばにそびえる、巨大な組織の本部', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tHQ);
const tData = tag('上司が襲われ、謎のデータを託される', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tData);

// ---------- 4段目. 夜の道路（x=200）。並んで歩くふたり → 屋上で翼の装置を背負う男 ----------
const DX = 200;
{ const rd = box(10, 0.04, 40, mat('#24262c')); rd.position.set(DX, 0.03, -10); qs.add(rd);
  for (let i = 0; i < 8; i++) { const ln = box(0.15, 0.02, 1.4, gl('#e8e0c0')); ln.position.set(DX, 0.06, 2 - i * 5); qs.add(ln); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const p = box(0.12, 4, 0.12, mat('#4a4c52')); p.position.set(DX + s * 4.6, 2, -i * 9); qs.add(p); const lp = box(0.5, 0.12, 0.3, gl('#ffe8b0')); lp.position.set(DX + s * 4.3, 4, -i * 9); qs.add(lp); }
  const car = box(1.8, 0.8, 3.6, mat('#2a2c30')); car.position.set(DX + 2.2, 0.6, -6); qs.add(car); const cr = box(1.6, 0.6, 1.8, gl('#3a4a5a')); cr.position.set(DX + 2.2, 1.3, -6.2); qs.add(cr); }
const HERO4 = person(HERO, DX - 0.6, -3, 0);
const SPY4 = person(SPY, DX + 0.5, -3.2, 0);
const DL4 = new THREE.PointLight('#ffe0b0', 1.6, 10); DL4.position.set(DX, 4, -2); qs.add(DL4);
const ROOF4 = box(8, 0.3, 8, mat('#4a4c54')); ROOF4.position.set(DX + 30, 6, -4); qs.add(ROOF4);
const WING4 = person(WING, DX + 30, -4, 0.3, 6.15);
const WINGS4 = new THREE.Group(); { const pk = box(0.42, 0.5, 0.18, mat('#5a5e66')); pk.position.set(0, 1.2, -0.2); WINGS4.add(pk); for (const s of [-1, 1]) { const w = box(1.5, 0.4, 0.05, mat('#9aa0ac')); w.position.set(s * 0.95, 1.45, -0.3); w.rotation.z = s * 0.35; WINGS4.add(w); w.userData.s = s; } } WING4.add(WINGS4);
const tSpy = tag('赤い髪の女スパイと、ふたりで逃げる', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tSpy);
const tWing = tag('空を飛ぶ元兵士も、仲間に加わる', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tWing);

// ---------- 5段目. 夕暮れの映写室（x=260）。回るフィルムのリールと、光の帯、金色の年号 ----------
const EX = 260;
{ const fl = box(10, 0.04, 8, mat('#2a2220')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(10, 5, 0.2, mat('#1e1816')); wl.position.set(EX, 2.5, -5.4); qs.add(wl);
  const pj = box(1.0, 0.7, 1.6, mat('#3a3a40')); pj.position.set(EX - 2.4, 1.35, -2.6); qs.add(pj); const st = box(0.8, 1.0, 1.0, mat('#2a2a30')); st.position.set(EX - 2.4, 0.5, -2.6); qs.add(st); }
const REELS5 = [-0.5, 0.5].map(dz => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 20), mat('#8a8a90')); r.rotation.x = Math.PI / 2; r.rotation.z = Math.PI / 2; r.position.set(EX - 2.4, 2.25, -2.6 + dz); qs.add(r); return r; });
const BEAM5 = new THREE.Mesh(new THREE.ConeGeometry(1.6, 5, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fff0c8', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })); BEAM5.rotation.z = Math.PI / 2; BEAM5.position.set(EX + 0.6, 1.5, -2.6); qs.add(BEAM5);
const DUST5 = []; for (let i = 0; i < 24; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.02, 4, 3), gl('#fff4d8')); qs.add(d); DUST5.push(d); }
const N14 = tag('2014', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N14);
const N2 = tag('2作目', { size: 100, w: 420, h: 170, bg: '#5a6a8a', color: '#ffffff', sx: 1.4 }); qs.add(N2);
const t2014 = tag('2014年の、アメリカ映画', { size: 52, w: 740, bg: '#e6b450', color: '#14161c', sx: 1.75 }); qs.add(t2014);
const tSeries = tag('あるヒーローのシリーズ、2作目', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tSeries);

// ---------- 6段目. 夜の高架の下（x=320）。丸い盾を構える男 → 霧の奥から現れる、銀色の腕の男 ----------
const FX = 320;
{ const fl = box(16, 0.04, 20, mat('#2e3036')); fl.position.set(FX, 0.03, -6); qs.add(fl); const br = box(16, 0.8, 4, mat('#3a3c44')); br.position.set(FX, 5, -6); qs.add(br);
  for (const s of [-1, 1]) { const c = box(0.8, 5, 0.8, mat('#4a4c54')); c.position.set(FX + s * 4, 2.5, -6); qs.add(c); } }
const HERO6 = person(HERO, FX - 0.8, -3.2, 0.5);
const SH6 = shield(); SH6.position.set(0.05, -0.45, 0.22); SH6.rotation.x = 1.2; HERO6.userData.arms[0].add(SH6); HERO6.userData.arms[0].rotation.x = -1.2;
const ASS6 = person(ASSASSIN, FX + 1.2, -8, -0.3);
const ARM6 = box(0.16, 0.58, 0.19, new THREE.MeshStandardMaterial({ color: '#e0e4ea', metalness: 0.6, roughness: 0.25, emissive: '#6a707c' })); ARM6.position.y = -0.3; ASS6.userData.arms[0].add(ARM6);
const MASK6 = box(0.42, 0.14, 0.04, mat('#14161c')); MASK6.position.set(0, 0.15, 0.2); ASS6.userData.head.add(MASK6);
const L6 = new THREE.PointLight('#a8c0ff', 2.4, 12); L6.position.set(FX, 3.6, -4); qs.add(L6);
const tShield = tag('丸い盾のヒーローが、組織に追われる', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tShield);
const tArm = tag('立ちはだかるのは、鉄の腕の暗殺者', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tArm);

// ---------- shots ----------
const ALL = [tTarget, tSurround, tOld, tNew, tHQ, tData, tSpy, tWing, t2014, tSeries, tShield, tArm, Q1, N14, N2];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotHall(t, quiz = 0) { // 1段目 0〜9：信じていた組織から、ある日とつぜん狙われる。さっきまでの仲間に、ぐるりと囲まれた（0秒目がサムネ）
  base(); S.aim(AX, -6); lift(0); S.hemi.intensity = 1.3; S.key.intensity = 1.0;
  const k = quiz ? 8 : t; const close = ease(clamp((k - 0.2) / 6));
  AG1.forEach((p, i) => { const s = i % 2 ? 1 : -1; const z0 = p.userData.z0 ?? (p.userData.z0 = p.position.z); const x0 = p.userData.x0 ?? (p.userData.x0 = p.position.x);
    p.position.x = lerp(x0, AX + s * (i < 2 ? 1.2 : 1.0), close * 0.7); p.position.z = lerp(z0, i < 2 ? -4.6 : -7.6, close * 0.8);
    p.rotation.y = Math.atan2(AX - p.position.x, -6 - p.position.z); poseWalk(p, k * 6 + i, close < 0.95 ? 0.7 : 0); p.userData.arms[1].rotation.x = close > 0.6 ? -1.4 : p.userData.arms[1].rotation.x; });
  HERO1.rotation.y = Math.sin(k * 1.4) * 0.6; HERO1.userData.arms.forEach((a, i) => a.rotation.z = (i ? -1 : 1) * (close > 0.6 ? 0.5 : 0.1));
  const u = ease(clamp(t / 9));
  if (quiz) look(AX + 0.6, 2.4, 1.6, AX, 1.3, -6.5, 58);
  else look(AX + lerp(0.8, 0.4, u), lerp(2.6, 2.2, u), lerp(2.4, 0.6, u), AX, 1.3, -6.5, 58);
  Q1.position.set(AX, 2.6, -6); Q1.userData.pop(0);
  pin(tTarget, 1.05); pin(tSurround, 1.05);
  if (!quiz) { tTarget.userData.pop((t - 1.6) / 0.35); if (t > 4.6) tTarget.visible = false; tSurround.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotRoom(t) { // 2段目 9〜17：彼は、はるか昔の時代から来た男。今の世の中には、まだ慣れない
  base(); S.aim(BX, -3); lift(0); S.hemi.intensity = 0.9; S.key.intensity = 0.8;
  TURN2.userData.rec.rotation.y = t * 3.5;
  HERO2.userData.head.rotation.y = t < 4.3 ? 0.3 : -0.5; HERO2.userData.arms[0].rotation.x = -0.8;
  const u = ease(t / 4.3);
  if (t < 4.3) look(BX + lerp(2.4, 1.8, u), lerp(1.3, 1.4, u), lerp(-3.4, -3.8, u), BX + 1.7, 1.0, -5.6, 54);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(1.6, 1.2, v), lerp(2.2, 2.0, v), lerp(0.6, 0.0, v), BX - 1.2, 1.6, -5.8, 58); }
  pin(tOld, 1.05); pin(tNew, 1.05);
  tOld.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tOld.visible = false; tNew.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHQ(t) { // 3段目 17〜25：川のそばにそびえる、巨大な組織の本部。上司が襲われ、謎のデータを託される
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(CX, -30); S.hemi.intensity = 1.1; S.key.intensity = 1.0; const u = ease(t / 4.3); look(CX + lerp(-3, -1, u), lerp(2.0, 3.0, u), lerp(8, 6, u), CX, 11, -40, 60); GLOW3.intensity = 0; }
  else { S.aim(CX + 30, 0); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.7);
    const v = ease(clamp((t - 4.3) / 3.7));
    BOSS3.rotation.z = lerp(0, 0.12, v); BOSS3.position.y = 0;
    USB3.position.set(CX + 30 + lerp(-0.6, -0.25, v), 0.95, -0.25); GLOW3.position.copy(USB3.position).add(new THREE.Vector3(0, 0.2, 0.2)); GLOW3.intensity = 2.0;
    look(CX + 30 + lerp(1.4, 1.1, v), lerp(1.9, 1.7, v), lerp(2.6, 2.1, v), CX + 29.6, 1.1, -0.6, 54); }
  pin(tHQ, 1.05); pin(tData, 1.05);
  tHQ.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tHQ.visible = false; tData.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRun(t) { // 4段目 25〜33：赤い髪の女スパイと、ふたりで逃げる。空を飛ぶ元兵士も、仲間に加わる
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(DX, -3); S.hemi.intensity = 0.55; S.key.intensity = 0.35; S.darken(0.6);
    const z = -3 - t * 0.6; HERO4.position.z = z; SPY4.position.z = z - 0.2; HERO4.rotation.y = Math.PI; SPY4.rotation.y = Math.PI; poseWalk(HERO4, t * 7, 1); poseWalk(SPY4, t * 7 + 0.8, 1);
    const u = ease(t / 4.3); look(DX + lerp(1.4, 1.0, u), lerp(1.7, 1.8, u), z - lerp(3.6, 3.2, u), DX, 1.3, z, 58); }
  else { S.aim(DX + 30, -4); S.hemi.intensity = 1.1; S.key.intensity = 0.9;
    const v = ease(clamp((t - 4.3) / 3.7)); const open = ease(clamp((t - 4.8) / 1.2));
    WINGS4.children.forEach(w => { if (w.userData.s) { w.scale.x = lerp(0.3, 1.3, open); w.position.x = w.userData.s * lerp(0.35, 1.15, open); } });
    WING4.userData.arms.forEach((a, i) => a.rotation.z = (i ? -1 : 1) * lerp(0.1, 0.9, open));
    look(DX + 30 + lerp(1.6, 1.2, v), lerp(7.6, 7.8, v), lerp(0.8, 0.2, v), DX + 30, 7.3, -4, 60); }
  pin(tSpy, 1.05); pin(tWing, 1.05);
  tSpy.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSpy.visible = false; tWing.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFilm(t) { // 5段目 33〜42：2014年の、アメリカ映画。あるヒーローのシリーズ、2作目
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.85, '#04030a');
  REELS5.forEach(r => r.rotation.y = t * 2);
  DUST5.forEach((d, i) => { const u = ((t * 0.3 + i * 0.13) % 1); d.position.set(EX - 1.6 + u * 4.4, 1.5 + Math.sin(i * 2.1) * 0.6 * u, -2.6 + Math.cos(i * 1.7) * 0.6 * u); });
  const late = t > 4.3;
  N14.position.set(EX + 1.2, 2.2, -3.4); N14.userData.pop((t - 0.9) / 0.3); if (late) N14.visible = false;
  N2.position.set(EX + 1.2, 2.2, -3.4); N2.userData.pop((t - 4.7) / 0.3);
  const u = ease(t / 9);
  look(EX + lerp(-0.4, 0.4, u), lerp(2.0, 1.9, u), lerp(2.6, 2.0, u), EX, 1.8, -3.0, 60);
  pin(t2014, 1.05); pin(tSeries, 1.05);
  t2014.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2014.visible = false; tSeries.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotShield(t) { // 6段目 42〜49（決め手）：丸い盾のヒーローが、組織に追われる。立ちはだかるのは、鉄の腕の暗殺者
  base(); S.aim(FX, -5); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.9; S.darken(0.25);
  const late = t > 3.4;
  HERO6.userData.arms[0].rotation.x = -1.2 + Math.sin(t * 2) * 0.05; HERO6.rotation.y = late ? 0.2 : 0.5;
  ASS6.visible = late; const w = ease(clamp((t - 3.4) / 2.4)); ASS6.position.z = lerp(-10, -6.4, w); poseWalk(ASS6, t * 5, w < 1 ? 0.8 : 0); ASS6.userData.arms[0].rotation.x = lerp(0, -0.6, w);
  if (!late) { const u = ease(t / 3.4); look(FX + lerp(1.2, 0.9, u), lerp(1.6, 1.5, u), lerp(-0.2, -0.6, u), FX - 0.8, 1.2, -3.3, 56); }
  else { const v = ease(clamp((t - 3.4) / 3.6)); look(FX + lerp(2.8, 2.5, v), lerp(1.6, 1.5, v), lerp(-1.6, -2.0, v), FX + 1.3, 1.1, -6.6, 58); }
  pin(tShield, 1.05); pin(tArm, 1.05);
  if (!late) tShield.userData.pop((t - 0.3) / 0.35); else tArm.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（廊下に戻る）
  shotHall(8, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotHall(t, 0) },
  { a: 9, b: 17, f: shotRoom },
  { a: 17, b: 25, f: shotHQ },
  { a: 25, b: 33, f: shotRun },
  { a: 33, b: 42, f: shotFilm },
  { a: 42, b: 49, f: shotShield },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '信じていた組織から、<br>ある日とつぜん狙われる。'],
  [5.0, 9.0, 'さっきまでの仲間に、<br>ぐるりと囲まれた。'],
  [9.2, 13.2, '彼は、はるか昔の<br>時代から来た男。'],
  [13.2, 17.0, '今の世の中には、<br>まだ慣れない。'],
  [17.2, 21.0, '川のそばにそびえる、<br>巨大な組織の本部。'],
  [21.0, 25.0, '上司が襲われ、<br>謎のデータを託される。'],
  [25.2, 29.0, '赤い髪の女スパイと、<br>ふたりで逃げる。'],
  [29.0, 33.0, '空を飛ぶ元兵士も、<br>仲間に加わる。'],
  [33.2, 37.4, '2014年の、<br>アメリカ映画。'],
  [37.4, 41.8, 'あるヒーローの<br>シリーズ、2作目。'],
  [42.2, 45.6, '丸い盾のヒーローが、<br>組織に追われる。'],
  [45.6, 49.0, '立ちはだかるのは、<br>鉄の腕の暗殺者。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、キャプテン・アメリカ、<br>ウィンター・ソルジャー。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q185', v2: true, answer: 'キャプテン・アメリカ／ウィンター・ソルジャー',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 18510,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'poof', 0.4], [5.0, 'drone', 0.4], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'drone', 0.3], [25.0, 'whoosh'], [29.2, 'whoosh'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'drone', 0.4], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'キャプテン・アメリカ': 'キャプテン・アメリカ', 'ウィンター・ソルジャー': 'ウィンター・ソルジャー', '信じていた組織': 'しんじていたそしき', '狙われる': 'ねらわれる', '仲間': 'なかま', '囲まれた': 'かこまれた', '彼は': 'かれは', 'はるか昔': 'はるかむかし', '時代から来た男': 'じだいからきたおとこ', '今の世の中': 'いまのよのなか', '慣れない': 'なれない', '川のそば': 'かわのそば', '巨大な組織の本部': 'きょだいなそしきのほんぶ', '上司が襲われ': 'じょうしがおそわれ', '謎のデータ': 'なぞのデータ', '託される': 'たくされる', '赤い髪の女スパイ': 'あかいかみのおんなスパイ', '逃げる': 'にげる', '空を飛ぶ元兵士': 'そらをとぶもとへいし', '加わる': 'くわわる', '2014年': 'にせんじゅうよねん', 'アメリカ映画': 'アメリカえいが', '2作目': 'にさくめ', '丸い盾': 'まるいたて', '組織に追われる': 'そしきにおわれる', '立ちはだかる': 'たちはだかる', '鉄の腕の暗殺者': 'てつのうでのあんさつしゃ', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n信じていた組織から、ある日とつぜん狙われる。さっきまでの仲間に、ぐるりと囲まれた。彼は、はるか昔の時代から来た男。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', 'マーベル', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'キャプテン・アメリカ<span style="display:block;font-size:64px;margin-top:10px">／ウィンター・ソルジャー</span>', info: 'Disney+｜映画・136分', answerSize: 86 });
