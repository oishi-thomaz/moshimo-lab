import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #233 ガーディアンズ・オブ・ギャラクシー：VOLUME 3（映画・アメリカ・2023年・150分。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/guardians-of-the-galaxy-vol-3（定額：Disney Plus）と
//   Filmarks の作品ページの配信欄（ディズニープラス 見放題）で2026/12/13確認。
//   Filmarks 4.4・レビュー80,419件 filmarks.com/movies/78019（上映日 2023年5月3日・150分・アメリカ））
// 確かめた事実（2026/12/13）：
//   ・映画.com eiga.com/movie/95011 の解説：クセが強くてワケありな銀河の落ちこぼれたちが結成したチームの活躍を描く、マーベル・シネマティック・ユニバースの
//     人気シリーズ第3弾。アベンジャーズの一員としてサノスを倒し、世界を救ったものの、最愛の恋人を失ったショックから立ち直れないリーダーと仲間たち。
//     そんな彼らの前に、銀河を完璧な世界に作り変えようとする恐るべき敵が現れ、仲間のロケットが命を失う危機にさらされる。
//     ロケットの命を救う鍵は、ロケット自身の知られざる過去にあった。監督・脚本はシリーズを一貫して手がけてきたジェームズ・ガン
//   ・Filmarks・JustWatch のあらすじ：最強の落ちこぼれチームvs最凶の完璧主義者の、全銀河の運命をかけたラストバトル
// 構成（ヒント6段）：1 恋人を失って、立ち直れない男・そんなとき、仲間が命の危機に → 2 主人公は、クセの強いチームのリーダー・仲間は、ワケありの落ちこぼればかり
//   → 3 舞台は、銀河のはるか彼方・おんぼろの宇宙船で、星から星へ → 4 敵は、銀河を完璧に作り変えようとする男・仲間を救うカギは、その仲間の知られざる過去
//   → 5 2023年の、アメリカ映画・人気シリーズの、第3弾 → 6 決め手：前の戦いで、アベンジャーズと一緒に戦った・タイトルの意味は、銀河の守り手たち
// 仲間の過去の中身・敵の正体・だれが助かるか・結末・チームのその後は言わない。登場人物・チームの名前は字幕・札・小物に出さない。
//   映画の映像・ポスター・俳優の顔・ロゴ・キャラクターの見た目（アライグマ・木の姿・肌の色や模様・赤いマスク）は使わない。
//   有名な場面の構図（通路で並んで戦う長回し・横一列で歩く場面など）はなぞらない。人と宇宙船は汎用の3D、札や小物は文字なし
const S = quizStage({ bg: '#0a0c1a', floor: '#1a1c28', fogNear: 40, fogFar: 200 });
const qs = S.scene;
const R = rng(23310);

const LEAD = { skin: '#f0c8a8', hair: '#8a5a32', shirt: '#8a2a24', pants: '#2a2a30' };
const TEAM = [LEAD, { skin: '#c8a888', hair: '#2a2a2a', shirt: '#4a4a52', pants: '#3a3a40', scale: 1.25, bald: true }, { skin: '#f4d3b5', hair: '#1a1a2a', shirt: '#3a5a4a', pants: '#2a2a30', long: true }, { skin: '#e8c0a0', hair: '#c8a050', shirt: '#6a4a8a', pants: '#3a3a48', scale: 0.85 }, { skin: '#d8b090', hair: '#3a2418', shirt: '#2a4a7a', pants: '#2a2a30', scale: 0.6 }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
function coat(p, c = '#7a2420') { const b = box(0.56, 0.9, 0.34, mat(c)); b.position.y = 0.95; p.add(b); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
const STARS = []; for (let i = 0; i < 260; i++) { const s = box(0.12, 0.12, 0.12, gl(['#ffffff', '#c8d8ff', '#ffe8c8'][i % 3])); const a = R() * Math.PI * 2, b = (R() - 0.3) * 1.4, r = 120 + R() * 30; s.position.set(220 + Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r + 20, Math.sin(a) * Math.cos(b) * r); s.scale.setScalar(1 + R() * 2); qs.add(s); STARS.push(s); }

// ---------- 1段目. 宇宙の酒場（x=20）。ネオンの灯るカウンターで、ひとりうつむく赤い上着の男 → 医務室のベッド。毛布の下の小さな体と、波打つ心拍の線 ----------
const AX = 20;
room(AX, 10, 8, '#1a1a2e', '#22223a', -5.4);
{ const ctr = box(6, 1.1, 0.8, mat('#3a2a3a')); ctr.position.set(AX, 0.55, -2.6); qs.add(ctr); const top = box(6.2, 0.08, 1.0, mat('#6a4a5a')); top.position.set(AX, 1.14, -2.6); qs.add(top);
  for (let i = 0; i < 4; i++) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 14), mat('#8a3a5a')); st.position.set(AX - 1.8 + i * 1.2, 0.8, -1.7); qs.add(st); const lg = box(0.06, 0.8, 0.06, mat('#3a3a40')); lg.position.set(AX - 1.8 + i * 1.2, 0.4, -1.7); qs.add(lg); }
  for (let i = 0; i < 12; i++) { const b = box(0.12, 0.34, 0.12, gl(['#40e8c8', '#e840a8', '#e8c840', '#4080ff'][i % 4], 0.85)); b.position.set(AX - 2.2 + i * 0.4, 1.9 + (i % 2) * 0.6, -5.2); qs.add(b); }
  const sh1 = box(5, 0.06, 0.4, mat('#4a3a4a')); sh1.position.set(AX, 1.7, -5.1); qs.add(sh1); const sh2 = sh1.clone(); sh2.position.y = 2.3; qs.add(sh2);
  for (const [c, y] of [['#e840a8', 3.4], ['#40e8c8', 3.7]]) { const n = box(6, 0.06, 0.06, gl(c)); n.position.set(AX, y, -5.15); qs.add(n); }
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.16, 10), new THREE.MeshStandardMaterial({ color: '#e8a040', transparent: true, opacity: 0.8 })); glass.position.set(AX - 0.4, 1.26, -2.5); qs.add(glass); }
const LEAD1 = coat(person(LEAD, AX - 0.6, -1.7, Math.PI)); LEAD1.userData.legs.forEach(l => l.rotation.x = -1.5); LEAD1.position.y = 0.0;
const PATRON1 = [[AX + 1.8, '#5a8a6a', 2], [AX + 2.6, '#8a6a3a', 3]].map(([x, c, k]) => { const p = person({ ...TEAM[k], shirt: c, scale: 1 }, x, -1.7, Math.PI); p.userData.legs.forEach(l => l.rotation.x = -1.5); return p; });
const NE1 = new THREE.PointLight('#e840a8', 2.4, 8); NE1.position.set(AX, 3, -3.6); qs.add(NE1);
const MX = AX + 40; // 医務室
room(MX, 8, 6, '#c8d0d8', '#9aa4ae', -4);
{ const bed = box(1.2, 0.5, 2.4, mat('#e8ecf0')); bed.position.set(MX, 0.55, -2.0); qs.add(bed); const fr = box(1.3, 0.3, 2.5, mat('#6a7480')); fr.position.set(MX, 0.2, -2.0); qs.add(fr);
  const mon = box(0.9, 0.6, 0.08, mat('#1a1e24')); mon.position.set(MX + 1.2, 1.6, -3.4); mon.rotation.y = -0.4; qs.add(mon); const ms = box(0.06, 1.2, 0.06, mat('#6a7480')); ms.position.set(MX + 1.2, 0.7, -3.4); qs.add(ms);
  for (let i = 0; i < 3; i++) { const lp = box(1.0, 0.06, 0.3, gl('#e8f4ff')); lp.position.set(MX - 2 + i * 2, 3.6, -2); qs.add(lp); } }
const BLANKET1 = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#5a7aa8')); BLANKET1.scale.set(0.8, 0.5, 1.2); BLANKET1.position.set(MX, 0.8, -1.9); qs.add(BLANKET1);
const PILLOW1 = box(0.7, 0.14, 0.4, mat('#f4f4f4')); PILLOW1.position.set(MX, 0.86, -2.9); qs.add(PILLOW1);
const BEAT1 = []; for (let i = 0; i < 22; i++) { const d = box(0.03, 0.03, 0.01, gl('#40ff80')); qs.add(d); BEAT1.push(d); }
const ML1 = new THREE.PointLight('#e8f4ff', 2.2, 8); ML1.position.set(MX, 3, -1); qs.add(ML1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tLost = tag('恋人を失って、立ち直れない男', { size: 42, w: 960, bg: '#14161c', sx: 2.1 }); qs.add(tLost);
const tCrisis = tag('そんなとき、仲間が命の危機に', { size: 42, w: 960, bg: '#e24050', sx: 2.1 }); qs.add(tCrisis);

// ---------- 2段目. 宇宙船の格納庫（x=100）。背の高さも服もばらばらの5人が、それぞれ好き勝手にしている → 赤い上着の男のアップ ----------
const BX = 100;
room(BX, 12, 9, '#3a3e4a', '#2a2c34', -6.4);
{ for (let i = 0; i < 5; i++) { const rib = box(0.3, 5, 0.3, mat('#5a5e6a')); rib.position.set(BX - 5.6, 2.5, -5.6 + i * 2); qs.add(rib); const rib2 = rib.clone(); rib2.position.x = BX + 5.6; qs.add(rib2); }
  for (let i = 0; i < 4; i++) { const cr = box(0.9, 0.7, 0.9, mat(['#8a6a3a', '#5a6a7a', '#7a4a3a', '#4a5a4a'][i])); cr.position.set(BX - 4 + (i % 2) * 0.95, 0.35 + Math.floor(i / 2) * 0.7, -5.2); qs.add(cr); }
  const lt = box(8, 0.1, 0.3, gl('#ffd890')); lt.position.set(BX, 4.6, -3); qs.add(lt); }
const TEAM2 = TEAM.map((o, i) => { const p = person(o, BX - 2.6 + i * 1.3, -3.2 + (i % 2) * 0.6, (R() - 0.5) * 0.9); if (i === 0) coat(p); return p; });
const HL2 = new THREE.PointLight('#ffe0b0', 2.4, 12); HL2.position.set(BX, 3.6, -1); qs.add(HL2);
const tLeader = tag('主人公は、クセの強いチームのリーダー', { size: 36, w: 1020, bg: '#14161c', sx: 2.25 }); qs.add(tLeader);
const tMisfit = tag('仲間は、ワケありの落ちこぼればかり', { size: 38, w: 1020, bg: '#e24050', sx: 2.25 }); qs.add(tMisfit);

// ---------- 3段目. 宇宙（x=220 付近）。色とりどりの惑星と星雲 → その間を飛ぶ、つぎはぎのおんぼろ宇宙船 ----------
const CX = 220;
const PLANETS3 = [['#e8a050', 9, -14, 4, -60], ['#5a8ae8', 4, 12, -6, -40], ['#a85ae8', 2.4, 6, 9, -30], ['#4ac8a0', 6, -10, -10, -80]].map(([c, r, x, y, z]) => { const p = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 18), new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 })); p.position.set(CX + x, 6 + y, z); qs.add(p); return p; });
{ const ring = new THREE.Mesh(new THREE.TorusGeometry(13, 0.8, 4, 48), new THREE.MeshBasicMaterial({ color: '#f0c890', transparent: true, opacity: 0.6 })); ring.rotation.x = 1.3; ring.position.copy(PLANETS3[0].position); qs.add(ring); }
const NEB3 = []; for (let i = 0; i < 14; i++) { const n = new THREE.Mesh(new THREE.SphereGeometry(6 + R() * 6, 10, 8), new THREE.MeshBasicMaterial({ color: ['#e840a8', '#4080ff', '#40e8c8'][i % 3], transparent: true, opacity: 0.08, depthWrite: false })); n.position.set(CX - 40 + R() * 80, R() * 30 - 5, -90 - R() * 30); qs.add(n); NEB3.push(n); }
const SHIP3 = new THREE.Group(); { const hull = box(1.6, 0.7, 3.6, mat('#7a8088')); SHIP3.add(hull); const nose = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.4, 4), mat('#8a9098')); nose.rotation.x = -Math.PI / 2; nose.rotation.y = Math.PI / 4; nose.position.z = -2.4; SHIP3.add(nose);
  for (const s of [-1, 1]) { const w = box(2.2, 0.12, 1.4, mat('#6a7078')); w.position.set(s * 1.8, -0.1, 0.4); w.rotation.z = s * 0.2; SHIP3.add(w); const e = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.9, 12), mat('#4a4e56')); e.rotation.x = Math.PI / 2; e.position.set(s * 0.9, 0, 1.9); SHIP3.add(e); const fl = new THREE.Mesh(new THREE.ConeGeometry(0.26, 1.0, 10), gl('#60c8ff', 0.85)); fl.rotation.x = Math.PI / 2; fl.position.set(s * 0.9, 0, 2.8); SHIP3.add(fl); }
  for (let i = 0; i < 5; i++) { const pt = box(0.4 + R() * 0.4, 0.04, 0.4 + R() * 0.4, mat(['#a86a3a', '#5a6a8a', '#8a8a5a'][i % 3])); pt.position.set((R() - 0.5) * 1.2, 0.37, (R() - 0.5) * 2.8); SHIP3.add(pt); }
  const cp = box(0.9, 0.4, 1.0, gl('#80d0ff', 0.7)); cp.position.set(0, 0.45, -1.2); SHIP3.add(cp); }
qs.add(SHIP3);
const tFar = tag('舞台は、銀河のはるか彼方', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tFar);
const tShip = tag('おんぼろの宇宙船で、星から星へ', { size: 40, w: 1000, bg: '#e24050', sx: 2.2 }); qs.add(tShip);

// ---------- 4段目. 真っ白な研究所（x=300）。整然と並ぶガラスの筒と、白い服の男の背中 → 暗い部屋で、鍵のかかった小さな箱が光る ----------
const DX = 300;
room(DX, 12, 10, '#f0f2f4', '#e4e8ec', -7.4);
const TUBES4 = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 2.4, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#a8e8ff', transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
  t.position.set(DX - 3.6 + i * 1.8, 1.4, -6 + r * 1.8); qs.add(t); TUBES4.push(t); const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.16, 16), mat('#c8ccd4')); cap.position.set(t.position.x, 2.65, t.position.z); qs.add(cap); const bt = cap.clone(); bt.position.y = 0.12; qs.add(bt);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), gl('#80e8ff')); glow.position.set(t.position.x, 1.4, t.position.z); qs.add(glow); }
const VILL4 = person({ skin: '#e8c8b0', hair: '#1a1a24', shirt: '#f4f4f8', pants: '#e8e8ee' }, DX, -0.6, Math.PI); { const c = box(0.6, 1.3, 0.36, mat('#ffffff')); c.position.y = 0.8; VILL4.add(c); }
const KX = DX + 40;
room(KX, 6, 5, '#14141c', '#1a1a22', -3.4);
const BOXK = new THREE.Group(); { const b = box(0.8, 0.5, 0.6, mat('#5a4a3a')); b.position.y = 0.25; BOXK.add(b); const lid = box(0.84, 0.1, 0.64, mat('#6a5a48')); lid.position.y = 0.55; BOXK.add(lid);
  const lock = box(0.16, 0.2, 0.06, mat('#e6b450')); lock.position.set(0, 0.42, 0.32); BOXK.add(lock); const seam = box(0.82, 0.02, 0.62, gl('#ffe8a0')); seam.position.y = 0.5; BOXK.add(seam); BOXK.userData.seam = seam; }
BOXK.position.set(KX, 0.7, -2.0); qs.add(BOXK);
{ const ped = box(1.0, 0.7, 0.8, mat('#2a2a34')); ped.position.set(KX, 0.35, -2.0); qs.add(ped); }
const KL = new THREE.PointLight('#ffe0a0', 0, 4); KL.position.set(KX, 1.6, -1.6); qs.add(KL);
const tPerfect = tag('敵は、銀河を完璧に作り変えようとする男', { size: 34, w: 1020, bg: '#14161c', sx: 2.25 }); qs.add(tPerfect);
const tPast = tag('救うカギは、仲間の知られざる過去', { size: 38, w: 1020, bg: '#e24050', sx: 2.25 }); qs.add(tPast);

// ---------- 5段目. 映画館（x=380）2023 → 暗い台に、同じ形の3つの箱が並び、3つ目だけに光 ----------
const EX = 380;
{ const fl = box(12, 0.04, 10, mat('#3a1a1e')); fl.position.set(EX, 0.03, -1.4); qs.add(fl); const bw = box(12, 6, 0.2, mat('#2a1c20')); bw.position.set(EX, 3, -6.4); qs.add(bw);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) { const st = box(0.8, 0.5, 0.6, mat('#8a1e2a')); st.position.set(EX - 3.6 + i * 1.2, 0.3 + r * 0.2, -1.6 + r * 1.3); qs.add(st); const bk = box(0.8, 0.8, 0.12, mat('#8a1e2a')); bk.position.set(EX - 3.6 + i * 1.2, 0.7 + r * 0.2, -1.3 + r * 1.3); qs.add(bk); } }
const SCR5 = box(9, 4.6, 0.06, gl('#c8d0f0')); SCR5.position.set(EX, 3.0, -6.25); qs.add(SCR5);
const AUD5 = [0, 1, 2, 3].map(i => { const p = person({ ...TEAM[i], scale: 1 }, EX - 1.2 + i * 1.2, -1.4, Math.PI); p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = -0.18; return p; });
const N23 = tag('2023', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N23);
const PX = EX + 40;
{ const ped = box(5, 0.8, 1.4, mat('#1a1a20')); ped.position.set(PX, 0.4, -3); qs.add(ped); const bk = box(10, 6, 0.2, mat('#101018')); bk.position.set(PX, 3, -5); qs.add(bk); const fl = box(10, 0.04, 8, mat('#101018')); fl.position.set(PX, 0.02, -2); qs.add(fl); }
const CASES5 = [-1.5, 0, 1.5].map((x, i) => { const g = new THREE.Group(); const b = box(0.9, 1.3, 0.2, mat(['#5a6a8a', '#6a5a8a', '#8a5a6a'][i])); b.position.y = 0.65; g.add(b); const sp = box(0.12, 1.3, 0.22, mat('#2a2a34')); sp.position.set(-0.4, 0.65, 0); g.add(sp); g.position.set(PX + x, 0.8, -3); qs.add(g); return g; });
const BADGE5 = []; for (let i = 0; i < 3; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), gl('#e6b450')); d.position.set(PX - 0.25 + i * 0.25, 2.5, -2.9); qs.add(d); BADGE5.push(d); }
const SP5 = new THREE.SpotLight('#fff0d0', 0, 8, 0.25, 0.5, 1); SP5.position.set(PX + 1.5, 4.4, -0.6); SP5.target.position.set(PX + 1.5, 1.4, -3); qs.add(SP5); qs.add(SP5.target);
const t2023 = tag('2023年の、アメリカ映画', { size: 46, w: 880, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2023);
const tThird = tag('人気シリーズの、第3弾', { size: 46, w: 860, bg: '#e24050', sx: 1.95 }); qs.add(tThird);

// ---------- 6段目. 決め手（x=460）。宇宙に浮かぶ大きな銀河の渦 → その前に並ぶ、背の高さがばらばらの5つの影（守り手たち） ----------
const FX = 460;
const GAL6 = new THREE.Group(); for (let arm = 0; arm < 3; arm++) for (let i = 0; i < 70; i++) { const u = i / 70; const a = arm * (Math.PI * 2 / 3) + u * 4.2; const r = 0.3 + u * 4.6;
  const d = new THREE.Mesh(new THREE.SphereGeometry(0.06 + (1 - u) * 0.08, 6, 4), gl(['#ffe8c8', '#c8d8ff', '#e8a8ff'][i % 3])); d.position.set(Math.cos(a) * r + (R() - 0.5) * 0.4, (R() - 0.5) * 0.2, Math.sin(a) * r + (R() - 0.5) * 0.4); GAL6.add(d); }
{ const core = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 10), gl('#fff0c8')); GAL6.add(core); }
GAL6.position.set(FX, 6, -16); GAL6.rotation.x = 1.1; qs.add(GAL6);
{ const fl = box(16, 0.1, 6, mat('#2a2c38')); fl.position.set(FX, 0, -2); qs.add(fl); }
const SIL6 = TEAM.map((o, i) => { const p = person({ ...o, skin: '#0e0e16', hair: '#0e0e16', shirt: '#0e0e16', pants: '#0e0e16' }, FX - 2.4 + i * 1.2, -2.4, Math.PI); return p; });
const RIM6 = new THREE.PointLight('#c8b8ff', 3, 12); RIM6.position.set(FX, 3, -6); qs.add(RIM6);
const GLOW6 = new THREE.Mesh(new THREE.CircleGeometry(7, 32), new THREE.MeshBasicMaterial({ color: '#3a2a6a', transparent: true, opacity: 0.7, depthWrite: false })); GLOW6.position.set(FX, 4.5, -18); qs.add(GLOW6);
const tAvg = tag('前の戦いでは、アベンジャーズと共に', { size: 38, w: 1020, bg: '#14161c', sx: 2.25 }); qs.add(tAvg);
const tMean = tag('タイトルの意味は、銀河の守り手たち', { size: 38, w: 1020, bg: '#e6b450', color: '#14161c', sx: 2.25 }); qs.add(tMean);

// ---------- shots ----------
const ALL = [tLost, tCrisis, tLeader, tMisfit, tFar, tShip, tPerfect, tPast, t2023, tThird, tAvg, tMean, Q1, N23];
function base() { S.reset(); ALL.forEach(x => x.visible = false); KL.intensity = 0; SP5.intensity = 0; STARS.forEach(s => s.visible = false); }

function shotBar(t, quiz = 0) { // 1段目 0〜9：恋人を失って、立ち直れない男。そんなとき、仲間が命の危機に（0秒目がサムネ）
  base(); lift(0);
  const k = t;
  if (k < 4.4) { S.aim(AX, -3); S.hemi.intensity = 0.85; S.key.intensity = 0.3; S.darken(0.6, '#06040e');
    LEAD1.userData.head.rotation.x = 0.55; LEAD1.userData.arms.forEach(a => a.rotation.x = -1.3); NE1.intensity = 2.4 + Math.sin(k * 3) * 0.4;
    const u = ease(clamp(k / 4.4)); look(AX + lerp(1.4, 1.1, u), lerp(1.75, 1.7, u), lerp(-4.6, -4.4, u), AX - 0.6, 1.25, -1.8, 54);
    pin(Q1, 0.3, 3.4, 0.55); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const c = k - 4.4; S.aim(MX, -2); S.hemi.intensity = 0.8; S.key.intensity = 0.4;
    BLANKET1.scale.y = 0.5 + Math.sin(c * 2.2) * 0.02;
    const ox = MX + 1.2, oy = 1.6, oz = -3.4; const cs = Math.cos(-0.4), sn = Math.sin(-0.4);
    BEAT1.forEach((d, i) => { const u = i / 21; const lx = -0.38 + u * 0.76; const ph = (u * 3 - c * 1.5) % 1; const y = Math.abs(ph - 0.5) < 0.04 ? 0.18 : (Math.abs(ph - 0.46) < 0.03 ? -0.1 : 0); d.position.set(ox + lx * cs, oy + y, oz - lx * sn + 0.05); d.rotation.y = -0.4; });
    const v = ease(clamp(c / 4.6)); look(MX - lerp(1.6, 1.4, v), lerp(2.0, 1.95, v), lerp(0.8, 0.4, v), MX + 0.2, 1.0, -2.4, 54); if (quiz) { pin(Q1, 0.3, 3.4, 0.55); Q1.userData.pop(1); } }
  pin(tLost, 1.05); pin(tCrisis, 1.05);
  if (!quiz) { tLost.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tLost.visible = false; tCrisis.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotTeam(t) { // 2段目 9〜17：主人公は、クセの強いチームのリーダー。仲間は、ワケありの落ちこぼればかり
  base(); lift(0); S.aim(BX, -3); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.5, '#06060e');
  TEAM2.forEach((p, i) => { p.userData.head.rotation.y = Math.sin(t * 0.8 + i * 1.7) * 0.4; if (i === 1) p.userData.arms.forEach(a => a.rotation.x = -0.4); if (i === 3) poseWalk(p, t * 3, 0.4); if (i === 4) p.userData.arms[0].rotation.x = -2.4 + Math.sin(t * 4) * 0.3; });
  if (t < 4.3) { const u = ease(t / 4.3); look(BX + lerp(-2.6, -2.5, u), lerp(1.8, 1.75, u), lerp(-0.6, -1.0, u), BX - 2.6, 1.5, -3.2, 52); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(0.4, 0.0, v), lerp(1.8, 1.75, v), lerp(7.0, 6.4, v), BX, 1.1, -3.0, 50); }
  pin(tLeader, 1.05); pin(tMisfit, 1.05);
  tLeader.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tLeader.visible = false; tMisfit.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotSpace(t) { // 3段目 17〜25：舞台は、銀河のはるか彼方。おんぼろの宇宙船で、星から星へ
  base(); lift(0); S.aim(CX, -30); qs.background.set('#05060e'); qs.fog.color.set('#05060e'); qs.fog.far = 400; S.hemi.intensity = 0.5; S.key.intensity = 1.2;
  STARS.forEach(s => s.visible = true); PLANETS3.forEach((p, i) => p.rotation.y = t * 0.1 * (i + 1));
  if (t < 4.3) { SHIP3.visible = false; const u = ease(t / 4.3); look(CX + lerp(-4, 2, u), lerp(4, 6, u), lerp(20, 16, u), CX, 6, -60, 56); }
  else { const c = t - 4.3; SHIP3.visible = true; SHIP3.position.set(CX + lerp(-6, 4, c / 3.7), 6 + Math.sin(c * 1.4) * 0.3, lerp(-4, -10, c / 3.7)); SHIP3.rotation.set(0.1, -0.9, Math.sin(c * 1.2) * 0.15);
    look(SHIP3.position.x + 3.6, SHIP3.position.y + 1.6, SHIP3.position.z + 7.4, SHIP3.position.x - 0.4, SHIP3.position.y, SHIP3.position.z - 1, 54); }
  pin(tFar, 1.05); pin(tShip, 1.05);
  tFar.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tFar.visible = false; tShip.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotLab(t) { // 4段目 25〜33：敵は、銀河を完璧に作り変えようとする男。救うカギは、仲間の知られざる過去
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -3); qs.background.set('#e8ecf0'); qs.fog.color.set('#e8ecf0'); S.hemi.intensity = 1.2; S.key.intensity = 0.8;
    VILL4.userData.arms.forEach(a => a.rotation.x = 0); VILL4.userData.head.rotation.x = -0.1;
    const u = ease(t / 4.3); look(DX + lerp(0.8, 0.6, u), lerp(1.9, 1.85, u), lerp(2.8, 2.0, u), DX, 1.5, -4, 54); }
  else { const c = t - 4.3; S.aim(KX, -2); S.hemi.intensity = 0.3; S.key.intensity = 0.1; S.darken(0.92, '#04040a');
    KL.intensity = 2.4 + Math.sin(c * 3) * 0.8; BOXK.userData.seam.material.color.setHSL(0.13, 1, 0.6 + Math.sin(c * 3) * 0.15);
    const v = ease(clamp(c / 3.7)); look(KX + lerp(0.8, 0.6, v), lerp(1.7, 1.6, v), lerp(0.4, -0.2, v), KX, 0.95, -2.0, 50); }
  pin(tPerfect, 1.05); pin(tPast, 1.05);
  tPerfect.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tPerfect.visible = false; tPast.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2023年の、アメリカ映画。人気シリーズの、第3弾
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.4; S.key.intensity = 0.2; S.darken(0.85, '#04060c');
    SCR5.material.color.setHSL(0.65 + Math.sin(t * 1.3) * 0.05, 0.35, 0.72 + Math.sin(t * 3.1) * 0.05);
    N23.position.set(EX, 3.0, -6.0); N23.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(0.4, 0.2, u), lerp(2.4, 2.2, u), lerp(4.6, 3.6, u), EX, 2.4, -6, 58); }
  else { const c = t - 4.3; S.aim(PX, -3); S.hemi.intensity = 0.3; S.key.intensity = 0.15; S.darken(0.92, '#04060c');
    CASES5.forEach((g, i) => { const k = ease(clamp((c - 0.2 - i * 0.4) / 0.4)); g.visible = k > 0; g.scale.setScalar(k); });
    SP5.intensity = c > 1.6 ? 40 : 0; CASES5[2].position.y = 0.8 + (c > 1.6 ? ease(clamp((c - 1.6) / 0.4)) * 0.2 : 0);
    const v = ease(clamp(c / 4.7)); look(PX + lerp(0.1, 0.0, v), lerp(2.3, 2.2, v), lerp(5.4, 4.8, v), PX, 1.6, -3, 54); }
  pin(t2023, 1.05); pin(tThird, 1.05);
  t2023.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2023.visible = false; tThird.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotKey(t) { // 6段目 42〜49（決め手）：前の戦いでは、アベンジャーズと共に。タイトルの意味は、銀河の守り手たち
  base(); lift(0); S.aim(FX, -4); qs.background.set('#06060e'); qs.fog.color.set('#06060e'); S.hemi.intensity = 0.3; S.key.intensity = 0.2;
  STARS.forEach(s => s.visible = false); GAL6.rotation.z = t * 0.15;
  const late = t > 3.4;
  SIL6.forEach((p, i) => { p.visible = late ? (t - 3.4) > i * 0.15 : false; });
  if (!late) { const u = ease(t / 3.4); look(FX + lerp(0.6, 0.3, u), lerp(3.4, 3.6, u), lerp(4.4, 3.6, u), FX, 5.4, -16, 56); }
  else { const c = t - 3.4; const v = ease(clamp(c / 3.6)); look(FX + lerp(0.3, 0.2, v), lerp(0.7, 0.65, v), lerp(4.6, 4.2, v), FX, 3.4, -10, 58); }
  pin(tAvg, 1.05); pin(tMean, 1.05);
  if (!late) tAvg.userData.pop((t - 0.3) / 0.35); else tMean.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（酒場に戻る）
  shotBar(3.6, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotBar(t, 0) },
  { a: 9, b: 17, f: shotTeam },
  { a: 17, b: 25, f: shotSpace },
  { a: 25, b: 33, f: shotLab },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotKey },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '恋人を失って、<br>立ち直れない男。'],
  [4.6, 9.0, 'そんなとき、<br>仲間が命の危機に。'],
  [9.2, 13.2, '主人公は、クセの強い<br>チームのリーダー。'],
  [13.2, 17.0, '仲間は、ワケありの<br>落ちこぼればかり。'],
  [17.2, 21.0, '舞台は、<br>銀河のはるか彼方。'],
  [21.0, 25.0, 'おんぼろの宇宙船で、<br>星から星へ。'],
  [25.2, 29.0, '敵は、銀河を完璧に<br>作り変えようとする男。'],
  [29.0, 33.0, '救うカギは、<br>仲間の知られざる過去。'],
  [33.2, 37.4, '2023年の、<br>アメリカ映画。'],
  [37.4, 41.8, '人気シリーズの、<br>第3弾。'],
  [42.2, 45.6, '前の戦いでは、<br>アベンジャーズと共に。'],
  [45.6, 49.0, 'タイトルの意味は、<br>銀河の守り手たち。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、ガーディアンズ・<br>オブ・ギャラクシー VOLUME 3。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q233', v2: true, answer: 'ガーディアンズ・オブ・ギャラクシー：VOLUME 3',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'emotional', seed: 23310,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.1, 0.4, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 46.0, 56.4],
    sfx: [[0.1, 'drone', 0.3], [4.4, 'whoosh'], [4.8, 'meter', 0.3], [9.0, 'whoosh'], [13.4, 'whoosh'], [13.8, 'bubble', 0.4], [17.0, 'whoosh'], [21.4, 'whoosh'], [25.0, 'whoosh'], [29.4, 'whoosh'], [29.8, 'drone', 0.4], [33.0, 'whoosh'], [37.6, 'whoosh'], [38.2, 'meter', 0.4], [42.0, 'whoosh'], [45.6, 'whoosh'], [45.8, 'meter', 0.5], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'VOLUME 3': 'ボリュームスリー', '恋人を失って': 'こいびとをうしなって', '立ち直れない男': 'たちなおれないおとこ', '仲間': 'なかま', '命の危機': 'いのちのきき', '主人公': 'しゅじんこう', 'クセの強い': 'クセのつよい', 'ワケあり': 'わけあり', '落ちこぼれ': 'おちこぼれ', '舞台': 'ぶたい', '銀河': 'ぎんが', 'はるか彼方': 'はるかかなた', '宇宙船': 'うちゅうせん', '星から星へ': 'ほしからほしへ', '敵は': 'てきは', '完璧に': 'かんぺきに', '作り変えようとする男': 'つくりかえようとするおとこ', '救うカギ': 'すくうカギ', '知られざる過去': 'しられざるかこ', '2023年': 'にせんにじゅうさんねん', 'アメリカ映画': 'アメリカえいが', '人気シリーズ': 'にんきシリーズ', '第3弾': 'だいさんだん', '前の戦い': 'まえのたたかい', '共に': 'ともに', '意味': 'いみ', '守り手たち': 'まもりてたち', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n恋人を失って、立ち直れない男。そんなとき、仲間が命の危機に。主人公は、クセの強いチームのリーダー。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', 'マーベル', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'ガーディアンズ・<br>オブ・ギャラクシー<br><span style="font-size:72px">VOLUME 3</span>', info: 'Disney+｜映画・150分', answerSize: 84 });
