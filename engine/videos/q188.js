import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #188 オーシャンズ11（映画・アメリカ・2001年・116分。Netflix・U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/oshiyanzu11（Netflix・U-NEXT・HBO Max on U-Next で配信中。FOD・Amazon Video・Apple TV Store はレンタル）で
//   2026/12/04確認。Filmarks 3.9・レビュー174,382件 filmarks.com/movies/17241）
// 確かめた事実（2026/12/04）：
//   ・Filmarks filmarks.com/movies/17241 ：史上最強の犯罪ドリームチーム誕生。超豪華オールスター・キャストで放つサスペンス・アクション。上映日 2002年02月02日・アメリカ・116分・アクション／クライム
//   ・ja.wikipedia.org オーシャンズ11 ：監督 スティーヴン・ソダーバーグ。1960年の映画『オーシャンと十一人の仲間』のリメイク。凄腕の泥棒で詐欺師のダニー・オーシャンは4年の服役を終えて仮出所し、
//     服役中に練っていた計画のため相棒ラスティと再会。標的はラスベガスの3大カジノの地下金庫の現金。ボクシングの世界タイトルマッチの日が決行日。
//     全米から8人の専門家（イカサマディーラー・爆発物・機械や通信の技術者・曲芸師・往年の詐欺師・若いスリなど）を集める。カジノの経営者はダニーのライバルで、ダニーの元妻テスは今その恋人
// 構成（ヒント6段）：1 刑務所を出たその日に、男は動き出す・頭の中には、4年かけて練った計画 → 2 彼の本業は、凄腕の泥棒・相棒と組んで、仲間集めを始める
//   → 3 砂漠の真ん中に輝く、眠らない街・巨大なホテルの地下に、大金が眠る → 4 集めたのは、それぞれの道のプロたち・金庫の持ち主の恋人は、男の元妻
//   → 5 2001年の、アメリカ映画・昔の名作を、豪華キャストでリメイク → 6 決め手：狙うのは、3つのカジノの大金庫・総勢11人で挑む、前代未聞の大泥棒
// 結末・計画のからくり・作戦の成否は言わない。人物・街・カジノの名前は出さない。俳優の顔・ポスター・ロゴ・有名な場面の構図（噴水の前に並ぶ仲間たち）は使わない。
//   人は汎用の3D、看板やネオンは文字のない無地
const S = quizStage({ bg: '#20242e', floor: '#2a2c34', fogNear: 30, fogFar: 160 });
const qs = S.scene;
const R = rng(18810);

const DAN = { skin: '#f1c9a5', hair: '#4a4a4a', shirt: '#14161c', pants: '#14161c', tie: true };
const PAL = { skin: '#f4d3b5', hair: '#c8a060', shirt: '#6a4a3a', pants: '#3a3028' };
const RIVAL = { skin: '#f1c9a5', hair: '#1a1a1e', shirt: '#2a2a30', pants: '#2a2a30', tie: true };
const EX_WIFE = { skin: '#f4d3b5', hair: '#5a3a24', shirt: '#a82a3a', pants: '#a82a3a', long: true, skirt: true };
const CREW = [DAN, PAL, { skin: '#d9a57c', hair: '#1a1a1e', shirt: '#3a5a8a', pants: '#2a2e3a' }, { skin: '#f1c9a5', hair: '#8a5a3a', shirt: '#4a6a4a', pants: '#2a2e3a' },
  { skin: '#8a5a3a', hair: '#1a1a1e', shirt: '#c8a040', pants: '#2a2e3a' }, { skin: '#f4d3b5', hair: '#d8d8d4', shirt: '#6a5a8a', pants: '#3a3a44' }, { skin: '#e0b08a', hair: '#3a2a20', shirt: '#e8e4dc', pants: '#2a2e3a', scale: 0.85 },
  { skin: '#f1c9a5', hair: '#c86a2a', shirt: '#2a6a6a', pants: '#2a2e3a' }, { skin: '#c89a74', hair: '#1a1a1e', shirt: '#8a3a3a', pants: '#2a2e3a' }, { skin: '#f4d3b5', hair: '#6a4a2a', shirt: '#3a3a44', pants: '#2a2e3a', tie: true },
  { skin: '#e8b98f', hair: '#2a2018', shirt: '#5a6a7a', pants: '#2a2e3a' }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function vault(r = 1.6) { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: '#b8bcc4', metalness: 0.85, roughness: 0.3 });
  const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.4, 40), m); d.rotation.x = Math.PI / 2; g.add(d);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.12, 8, 40), mat('#6a6e78')); rim.position.z = 0.2; g.add(rim);
  const hub = new THREE.Group(); hub.position.z = 0.26; g.add(hub); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 20), mat('#8a8e96')); c.rotation.x = Math.PI / 2; hub.add(c);
  for (let i = 0; i < 3; i++) { const sp = box(r * 1.2, 0.08, 0.08, mat('#d8dce4')); sp.rotation.z = i * Math.PI / 3; hub.add(sp); } g.userData.hub = hub; return g; }

// ---------- 1段目. 灰色の塀と鉄の門（x=20）。門が開き、黒いスーツの男がひとり歩き出す ----------
const AX = 20;
{ const fl = box(30, 0.04, 30, mat('#5a5c60')); fl.position.set(AX, 0.03, -6); qs.add(fl);
  for (const s of [-1, 1]) { const w = box(10, 5, 0.8, mat('#8a8c90')); w.position.set(AX + s * 6.6, 2.5, -8); qs.add(w); }
  const top = box(24, 0.3, 1.0, mat('#6a6c70')); top.position.set(AX, 5.1, -8); qs.add(top);
  for (let i = 0; i < 12; i++) { const wire = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 4, 10), mat('#4a4c50')); wire.position.set(AX - 11 + i * 2, 5.6, -8); qs.add(wire); }
  const tw = box(2, 8, 2, mat('#7a7c80')); tw.position.set(AX - 9, 4, -9); qs.add(tw); }
const GATES1 = [-1, 1].map(s => { const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const b = box(0.08, 4.6, 0.08, mat('#3a3c42')); b.position.set(s * (0.2 + i * 0.28), 2.3, 0); g.add(b); }
  const h = box(1.6, 0.1, 0.1, mat('#3a3c42')); h.position.set(s * 0.9, 1.2, 0); g.add(h); const h2 = h.clone(); h2.position.y = 3.8; g.add(h2); g.position.set(AX + s * 0.0, 0, -8); qs.add(g); return g; });
const DAN1 = person(DAN, AX, -10, 0);
const BAG1 = box(0.3, 0.4, 0.15, mat('#5a4a3a')); BAG1.position.set(0, -0.55, 0.05); DAN1.userData.arms[0].add(BAG1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tOut = tag('刑務所を出たその日に、男は動き出す', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tOut);
const tPlan = tag('頭の中には、4年かけて練った計画', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tPlan);

// ---------- 2段目. 薄暗いカードの部屋（x=80）。緑のテーブルでトランプを配る相棒と、向かいに座る男 ----------
const BX = 80;
{ const fl = box(10, 0.04, 8, mat('#3a2a24')); fl.position.set(BX, 0.03, -2.5); qs.add(fl); const wl = box(10, 4, 0.2, mat('#4a2a2a')); wl.position.set(BX, 2, -6.4); qs.add(wl);
  const tb = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.1, 32), mat('#1e6a3a')); tb.position.set(BX, 0.8, -3); qs.add(tb); const leg = box(0.2, 0.8, 0.2, mat('#3a2418')); leg.position.set(BX, 0.4, -3); qs.add(leg);
  const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.4, 16, 1, true), mat('#2a4a2a')); lamp.position.set(BX, 2.6, -3); qs.add(lamp); }
const LMP2 = new THREE.PointLight('#ffe0a0', 2.2, 6); LMP2.position.set(BX, 2.3, -3); qs.add(LMP2);
const DAN2 = person(DAN, BX - 1.4, -3, Math.PI / 2); sit(DAN2, -0.3); DAN2.userData.arms.forEach(a => a.rotation.x = -1.2);
const PAL2 = person(PAL, BX + 1.4, -3, -Math.PI / 2); sit(PAL2, -0.3); PAL2.userData.arms.forEach(a => a.rotation.x = -1.2);
const CARDS2 = []; for (let i = 0; i < 10; i++) { const c = box(0.18, 0.01, 0.26, mat(i % 3 ? '#f4f0e8' : '#c83a3a')); qs.add(c); CARDS2.push(c); }
const CHIPS2 = []; for (let i = 0; i < 4; i++) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.05 + i * 0.04, 14), mat(['#c83a3a', '#3a5ac8', '#e8e4dc', '#2a2a2e'][i])); st.position.set(BX - 0.4 + i * 0.25, 0.87 + i * 0.02, -2.4); qs.add(st); CHIPS2.push(st); }
const tThief = tag('彼の本業は、凄腕の泥棒', { size: 48, w: 820, bg: '#14161c', sx: 1.9 }); qs.add(tThief);
const tPartner = tag('相棒と組んで、仲間集めを始める', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tPartner);

// ---------- 3段目. 夜の砂漠に光る街（x=140）。色とりどりに光る巨大なホテル → 地下の丸い金庫の扉 ----------
const CX = 140;
{ const fl = box(120, 0.04, 80, mat('#5a4430')); fl.position.set(CX, 0.02, -20); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(120, 50), new THREE.MeshBasicMaterial({ color: '#1a1430', fog: false })); sky.position.set(CX, 16, -90); qs.add(sky);
  for (let i = 0; i < 10; i++) { const h = 8 + R() * 18, w = 3 + R() * 3; const b = box(w, h, w, mat('#2a2a3a')); const x = CX - 22 + i * 4.8, z = -48 - R() * 10; b.position.set(x, h / 2, z); qs.add(b);
    const c = ['#ffd050', '#ff5aa0', '#5ae0ff', '#ff8a3a', '#a07aff'][i % 5]; for (let y = 1.5; y < h - 0.5; y += 1.6) { const s = box(w + 0.05, 0.25, w + 0.05, gl(c)); s.position.set(x, y, z); qs.add(s); } }
  for (let i = 0; i < 30; i++) { const l = box(0.2, 0.2, 0.2, gl(['#ffe070', '#ff7ab0', '#7ae8ff'][i % 3])); l.position.set(CX - 30 + R() * 60, 0.2, -20 - R() * 20); qs.add(l); } }
const VAULT3 = vault(1.6); VAULT3.position.set(CX + 40, 1.9, -6); qs.add(VAULT3);
{ const wl = box(8, 5, 0.3, mat('#4a4e56')); wl.position.set(CX + 40, 2.5, -6.3); qs.add(wl); const fl = box(8, 0.04, 6, mat('#3a3c42')); fl.position.set(CX + 40, 0.03, -3.5); qs.add(fl); }
const VL3 = new THREE.PointLight('#fff0d0', 2.0, 8); VL3.position.set(CX + 40, 3.6, -3); qs.add(VL3);
const tCity = tag('砂漠の真ん中に輝く、眠らない街', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tCity);
const tCash = tag('巨大なホテルの地下に、大金が眠る', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tCash);

// ---------- 4段目. 倉庫（x=200）。思い思いの服で並ぶプロたち → 高い窓辺で寄りそう赤いドレスの女性とスーツの男 ----------
const DX = 200;
{ const fl = box(16, 0.04, 10, mat('#4a4844')); fl.position.set(DX, 0.03, -3); qs.add(fl); const wl = box(16, 5, 0.2, mat('#5a5048')); wl.position.set(DX, 2.5, -8); qs.add(wl);
  for (let i = 0; i < 4; i++) { const w = box(2, 1.2, 0.05, gl('#a8b4c0')); w.position.set(DX - 6 + i * 4, 3.6, -7.88); qs.add(w); } }
const PROS4 = CREW.slice(2).map((o, i) => person(o, DX - 4.0 + i * 1.0, -4.6 + (i % 2) * 0.5, 0));
const HALL4 = new THREE.Group(); { const fl = box(6, 0.04, 4, mat('#6a5a4a')); HALL4.add(fl); const wl = box(6, 4, 0.2, mat('#d8c8a8')); wl.position.set(0, 2, -2); HALL4.add(wl); const win = box(2.6, 2.4, 0.05, gl('#2a2a50')); win.position.set(0, 2, -1.88); HALL4.add(win); } HALL4.position.set(DX + 40, 0, 0); qs.add(HALL4);
const WIFE4 = person(EX_WIFE, DX + 39.6, -0.6, 0.3);
const RIV4 = person(RIVAL, DX + 40.5, -0.8, -0.3); RIV4.userData.arms[0].rotation.z = 0.5;
const tPros = tag('集めたのは、それぞれの道のプロたち', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tPros);
const tWife = tag('金庫の持ち主の恋人は、男の元妻', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tWife);

// ---------- 5段目. 夕暮れの映写室（x=260）。回るフィルムのリールと、光の帯、金色の年号 ----------
const EX = 260;
{ const fl = box(10, 0.04, 8, mat('#2a2220')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(10, 5, 0.2, mat('#1e1816')); wl.position.set(EX, 2.5, -5.4); qs.add(wl);
  const pj = box(1.0, 0.7, 1.6, mat('#3a3a40')); pj.position.set(EX - 2.4, 1.35, -2.6); qs.add(pj); const st = box(0.8, 1.0, 1.0, mat('#2a2a30')); st.position.set(EX - 2.4, 0.5, -2.6); qs.add(st); }
const REELS5 = [-0.5, 0.5].map(dz => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 20), mat('#8a8a90')); r.rotation.x = Math.PI / 2; r.rotation.z = Math.PI / 2; r.position.set(EX - 2.4, 2.25, -2.6 + dz); qs.add(r); return r; });
const BEAM5 = new THREE.Mesh(new THREE.ConeGeometry(1.6, 5, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fff0c8', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })); BEAM5.rotation.z = Math.PI / 2; BEAM5.position.set(EX + 0.6, 1.5, -2.6); qs.add(BEAM5);
const DUST5 = []; for (let i = 0; i < 24; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.02, 4, 3), gl('#fff4d8')); qs.add(d); DUST5.push(d); }
const N01 = tag('2001', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N01);
const N60 = tag('1960', { size: 110, w: 420, h: 170, bg: '#5a6a8a', color: '#ffffff', sx: 1.4 }); qs.add(N60);
const t2001 = tag('2001年の、アメリカ映画', { size: 52, w: 740, bg: '#e6b450', color: '#14161c', sx: 1.75 }); qs.add(t2001);
const tRemake = tag('昔の名作を、豪華キャストでリメイク', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tRemake);

// ---------- 6段目. 地下の大金庫（x=320）。並んだ3つの丸い扉と金色の札束、前に並ぶ11人の影 ----------
const FX = 320;
{ const fl = box(16, 0.04, 12, mat('#2e3038')); fl.position.set(FX, 0.03, -4); qs.add(fl); const wl = box(16, 6, 0.3, mat('#3a3e46')); wl.position.set(FX, 3, -9.3); qs.add(wl); }
const VAULTS6 = [-4, 0, 4].map(x => { const v = vault(1.5); v.position.set(FX + x, 2.0, -9.0); qs.add(v); return v; });
const CASH6 = []; for (let i = 0; i < 18; i++) { const c = box(0.5, 0.18, 0.26, mat(i % 2 ? '#d8b850' : '#7aa05a')); c.position.set(FX - 2.5 + (i % 6) * 1.0, 0.1 + Math.floor(i / 6) * 0.19, -7.4); qs.add(c); CASH6.push(c); }
const CREW6 = CREW.map((o, i) => person(o, FX - 5 + i * 1.0, -4.2, Math.PI));
const L6 = new THREE.PointLight('#ffe8b0', 2.6, 14); L6.position.set(FX, 4.6, -6); qs.add(L6);
const N11 = tag('11人', { size: 100, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.3 }); qs.add(N11);
const tVault = tag('狙うのは、3つのカジノの大金庫', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tVault);
const tEleven = tag('総勢11人で挑む、前代未聞の大泥棒', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tEleven);

// ---------- shots ----------
const ALL = [tOut, tPlan, tThief, tPartner, tCity, tCash, tPros, tWife, t2001, tRemake, tVault, tEleven, Q1, N01, N60, N11];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotGate(t, quiz = 0) { // 1段目 0〜9：刑務所を出たその日に、男は動き出す。頭の中には、4年かけて練った計画（0秒目がサムネ）
  base(); S.aim(AX, -6); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.9;
  const k = quiz ? 7 : t;
  const open = ease(clamp(k / 2.0)); GATES1.forEach((g, i) => g.position.x = AX + (i ? 1 : -1) * open * 1.8);
  const w = clamp((k - 1.4) / 7); DAN1.position.z = lerp(-10, -3.6, ease(w)); poseWalk(DAN1, k * 6, w < 1 ? 1 : 0); DAN1.userData.arms[0].rotation.x = 0.05;
  const u = ease(clamp(t / 9));
  if (quiz) look(AX + 1.2, 1.7, 0.6, AX, 1.5, -5, 56);
  else look(AX + lerp(1.4, 1.0, u), lerp(1.3, 1.6, u), lerp(-2.6, 0.2, u), AX, lerp(1.9, 1.5, u), DAN1.position.z - 1, 58);
  Q1.position.set(AX, 2.6, DAN1.position.z); Q1.userData.pop(0);
  pin(tOut, 1.05); pin(tPlan, 1.05);
  if (!quiz) { tOut.userData.pop((t - 1.6) / 0.35); if (t > 4.6) tOut.visible = false; tPlan.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotCards(t) { // 2段目 9〜17：彼の本業は、凄腕の泥棒。相棒と組んで、仲間集めを始める
  base(); S.aim(BX, -3); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.4);
  CARDS2.forEach((c, i) => { const u = clamp((t * 2.2 - i * 0.4) / 1); const side = i % 2 ? 1 : -1; c.position.set(BX + 1.0 + (side * 0.9 - 1.0) * ease(u) + (i % 5) * 0.03 * side, 0.86 + i * 0.002, -3 + (i % 5 - 2) * 0.12 * u); c.rotation.y = u * (i * 0.4); });
  PAL2.userData.arms[1].rotation.x = -1.2 + Math.sin(t * 7) * 0.15;
  const late = t > 4.3;
  if (!late) { const u = ease(t / 4.3); look(BX + lerp(0.4, 0.6, u), lerp(2.2, 2.0, u), lerp(0.2, -0.4, u), BX - 1.2, 1.2, -3.1, 56); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(-0.2, 0.2, v), lerp(2.6, 2.4, v), lerp(0.6, 0.2, v), BX, 0.9, -3, 60); }
  pin(tThief, 1.05); pin(tPartner, 1.05);
  tThief.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tThief.visible = false; tPartner.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCity(t) { // 3段目 17〜25：砂漠の真ん中に輝く、眠らない街。巨大なホテルの地下に、大金が眠る
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(CX, -30); S.hemi.intensity = 0.6; S.key.intensity = 0.3; S.darken(0.5); const u = ease(t / 4.3); look(CX + lerp(-4, -1, u), lerp(3.0, 2.2, u), lerp(4, 0, u), CX, 9, -50, 60); }
  else { S.aim(CX + 40, -6); S.hemi.intensity = 0.9; S.key.intensity = 0.7; const v = ease(clamp((t - 4.3) / 3.7)); VAULT3.userData.hub.rotation.z = t * 0.8;
    look(CX + 40 + lerp(1.4, 0.8, v), lerp(1.8, 1.9, v), lerp(1.8, 0.8, v), CX + 40, 1.9, -6, 58); }
  pin(tCity, 1.05); pin(tCash, 1.05);
  tCity.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tCity.visible = false; tCash.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCrew(t) { // 4段目 25〜33：集めたのは、それぞれの道のプロたち。金庫の持ち主の恋人は、男の元妻
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(DX, -4); S.hemi.intensity = 1.0; S.key.intensity = 0.8; PROS4.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(t * 1.3 + i) * 0.3; p.userData.arms[0].rotation.x = i % 3 === 0 ? -1.2 : 0; });
    const u = ease(t / 4.3); look(DX + lerp(-2.0, 1.0, u), lerp(1.8, 1.8, u), lerp(1.4, 1.0, u), DX + lerp(-1.6, 0.6, u), 1.2, -4.6, 60); }
  else { S.aim(DX + 40, 0); S.hemi.intensity = 0.8; S.key.intensity = 0.6; const v = ease(clamp((t - 4.3) / 3.7)); WIFE4.userData.head.rotation.y = 0.3;
    look(DX + 40 + lerp(0.4, 0.2, v), lerp(1.6, 1.55, v), lerp(3.0, 2.4, v), DX + 40, 1.3, -0.7, 54); }
  pin(tPros, 1.05); pin(tWife, 1.05);
  tPros.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tPros.visible = false; tWife.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFilm(t) { // 5段目 33〜42：2001年の、アメリカ映画。昔の名作を、豪華キャストでリメイク
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.85, '#04030a');
  REELS5.forEach(r => r.rotation.y = t * 2);
  DUST5.forEach((d, i) => { const u = ((t * 0.3 + i * 0.13) % 1); d.position.set(EX - 1.6 + u * 4.4, 1.5 + Math.sin(i * 2.1) * 0.6 * u, -2.6 + Math.cos(i * 1.7) * 0.6 * u); });
  const late = t > 4.3;
  N01.position.set(EX + 1.2, 2.2, -3.4); N01.userData.pop((t - 0.9) / 0.3); if (late) N01.visible = false;
  N60.position.set(EX + 1.2, 2.2, -3.4); N60.userData.pop((t - 4.7) / 0.3);
  const u = ease(t / 9);
  look(EX + lerp(-0.4, 0.4, u), lerp(2.0, 1.9, u), lerp(2.6, 2.0, u), EX, 1.8, -3.0, 60);
  pin(t2001, 1.05); pin(tRemake, 1.05);
  t2001.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2001.visible = false; tRemake.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotVault(t) { // 6段目 42〜49（決め手）：狙うのは、3つのカジノの大金庫。総勢11人で挑む、前代未聞の大泥棒
  base(); S.aim(FX, -6); lift(0); S.hemi.intensity = 0.9; S.key.intensity = 0.7; S.darken(0.3);
  VAULTS6.forEach((v, i) => v.userData.hub.rotation.z = t * (0.6 + i * 0.2));
  const late = t > 3.4;
  CREW6.forEach((p, i) => { p.visible = late; const a = ease(clamp((t - 3.4 - i * 0.08) / 0.5)); p.position.y = (1 - a) * -2.2; });
  N11.position.set(FX, 4.2, -8.6); N11.userData.pop((t - 3.8) / 0.3);
  if (!late) { const u = ease(t / 3.4); look(FX + lerp(-1.0, 1.0, u), lerp(2.2, 2.1, u), lerp(1.2, 0.6, u), FX + lerp(-0.6, 0.6, u), 1.9, -9, 64); }
  else { const v = ease(clamp((t - 3.4) / 3.6)); look(FX + lerp(0.3, 0.0, v), lerp(2.6, 2.8, v), lerp(3.2, 3.8, v), FX, 1.9, -6, 64); }
  pin(tVault, 1.05); pin(tEleven, 1.05);
  if (!late) tVault.userData.pop((t - 0.3) / 0.35); else tEleven.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（門に戻る）
  shotGate(7, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotGate(t, 0) },
  { a: 9, b: 17, f: shotCards },
  { a: 17, b: 25, f: shotCity },
  { a: 25, b: 33, f: shotCrew },
  { a: 33, b: 42, f: shotFilm },
  { a: 42, b: 49, f: shotVault },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '刑務所を出たその日に、<br>男は動き出す。'],
  [5.0, 9.0, '頭の中には、<br>4年かけて練った計画。'],
  [9.2, 13.2, '彼の本業は、<br>凄腕の泥棒。'],
  [13.2, 17.0, '相棒と組んで、<br>仲間集めを始める。'],
  [17.2, 21.0, '砂漠の真ん中に輝く、<br>眠らない街。'],
  [21.0, 25.0, '巨大なホテルの地下に、<br>大金が眠る。'],
  [25.2, 29.0, '集めたのは、<br>それぞれの道のプロたち。'],
  [29.0, 33.0, '金庫の持ち主の恋人は、<br>男の元妻。'],
  [33.2, 37.4, '2001年の、<br>アメリカ映画。'],
  [37.4, 41.8, '昔の名作を、<br>豪華キャストでリメイク。'],
  [42.2, 45.6, '狙うのは、<br>3つのカジノの大金庫。'],
  [45.6, 49.0, '総勢11人で挑む、<br>前代未聞の大泥棒。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>オーシャンズ・イレブン。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q188', v2: true, answer: 'オーシャンズ11',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 18810,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'poof', 0.4], [5.0, 'bubble'], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'drone', 0.3], [25.0, 'whoosh'], [29.2, 'drone', 0.4], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'オーシャンズ・イレブン': 'オーシャンズ・イレブン', '刑務所を出た': 'けいむしょをでた', 'その日': 'そのひ', '男は動き出す': 'おとこはうごきだす', '頭の中': 'あたまのなか', '4年かけて練った計画': 'よねんかけてねったけいかく', '彼の本業': 'かれのほんぎょう', '凄腕の泥棒': 'すごうでのどろぼう', '相棒と組んで': 'あいぼうとくんで', '仲間集めを始める': 'なかまあつめをはじめる', '砂漠の真ん中': 'さばくのまんなか', '輝く': 'かがやく', '眠らない街': 'ねむらないまち', '巨大なホテルの地下': 'きょだいなホテルのちか', '大金が眠る': 'たいきんがねむる', '集めた': 'あつめた', 'それぞれの道': 'それぞれのみち', '金庫の持ち主': 'きんこのもちぬし', '恋人': 'こいびと', '男の元妻': 'おとこのもとつま', '2001年': 'にせんいちねん', 'アメリカ映画': 'アメリカえいが', '昔の名作': 'むかしのめいさく', '豪華キャスト': 'ごうかキャスト', '狙う': 'ねらう', '3つのカジノの大金庫': 'みっつのカジノのだいきんこ', '総勢11人で挑む': 'そうぜいじゅういちにんでいどむ', '前代未聞の大泥棒': 'ぜんだいみもんのおおどろぼう', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n刑務所を出たその日に、男は動き出す。頭の中には、4年かけて練った計画。彼の本業は、凄腕の泥棒。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'U-NEXT', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'オーシャンズ11', info: 'Netflix・U-NEXT｜映画・116分', answerSize: 120 });
