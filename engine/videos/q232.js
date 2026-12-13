import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #232 1917 命をかけた伝令（映画・イギリスとアメリカ・2019年製作・119分。U-NEXT で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/1917-ming-wokaketachuan-ling（定額：U-NEXT）と
//   Filmarks の作品ページの配信欄（U-NEXT 見放題）で2026/12/13確認。
//   Filmarks 4.0・レビュー90,405件 filmarks.com/movies/85560（上映日 2020年2月14日・119分・アメリカ イギリス））
// 確かめた事実（2026/12/13）：
//   ・映画.com eiga.com/movie/92086 の解説：2019年製作／119分／イギリス・アメリカ合作。サム・メンデスが第1次世界大戦を舞台に描く戦争ドラマ。
//     若きイギリス兵のスコフィールドとブレイクの2人が、兄を含めた最前線にいる仲間1600人の命を救うべく、重要な命令を一刻も早く伝達するため、
//     さまざまな危険が待ち受ける敵陣に身を投じて駆け抜けていく姿を、全編ワンカット撮影で描いた。1917年4月、フランスの西部戦線。
//     第92回アカデミー賞では作品賞、監督賞を含む10部門でノミネートされ撮影賞、録音賞、視覚効果賞を受賞した
//   ・Filmarks・JustWatch のあらすじ：1917年のある朝、若きイギリス人兵士の2人にひとつの重要な任務が命じられる。一触即発の最前線にいる1600人の味方に、
//     明朝までに作戦中止の命令を届けること。進行する先には罠が張り巡らされており、さらに1600人の中にはブレイクの兄も配属されていた。
//     この伝令が間に合わなければ味方兵士全員が命を落とす
// 構成（ヒント6段）：1 ある朝、2人の若い兵士が呼び出された・明日の朝までに、この命令を届けろ → 2 主人公は、若い2人の兵士・届け先は、最前線の1600人
//   → 3 鉄条網と、ぬかるみの土地・その先には、罠が張りめぐらされている → 4 1600人の中には、相棒の兄がいる・間に合わなければ、全員が命を落とす
//   → 5 2019年の、イギリス・アメリカ映画・アカデミー賞で、撮影賞など3部門 → 6 決め手：全編が、ひとつながりのワンカット・タイトルは、4ケタの数字
// 2人がどうなるか・命令が間に合うか・結末は言わない。人物の名前・国名（フランス・ドイツ）・戦場の地名は字幕・札・小物に出さない。
//   映画の映像・ポスター・俳優の顔・ロゴ・アカデミー賞の像は使わない。有名な場面の構図（草原の木の下で眠る2人・走る兵士と突撃する兵士の列・
//   燃える夜の町・川の滝など）はなぞらない。人は汎用の3D、命令書や地図は文字なし
const S = quizStage({ bg: '#8a8e90', floor: '#5a5040', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(23210);

const KHAKI = '#8a7a52', KHAKI2 = '#7a6c48';
const SOL1 = { skin: '#f0c8a8', hair: '#6a4a2a', shirt: KHAKI, pants: KHAKI2 };
const SOL2 = { skin: '#f0c8a8', hair: '#2a1e18', shirt: KHAKI, pants: KHAKI2 };
const OFF = { skin: '#e8c0a0', hair: '#8a8a8a', shirt: '#6a5a3a', pants: '#5a4a30' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
function helmet(p) { const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 16), mat('#5a5a40')); brim.position.y = 0.5; p.userData.head.add(brim);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#5a5a40')); dome.position.y = 0.5; dome.scale.y = 0.6; p.userData.head.add(dome); return p; }
function pack(p) { const b = box(0.4, 0.44, 0.18, mat('#6a5e3e')); b.position.set(0, 1.18, -0.22); p.add(b); const r = box(0.06, 0.06, 1.0, mat('#4a3a2a')); r.position.set(0.22, 1.3, -0.2); r.rotation.x = 1.2; p.add(r); return p; }
function soldier(o, x, z, ry) { return pack(helmet(person(o, x, z, ry))); }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sandbags(x, z, len, rows = 3, alongX = false) { for (let r = 0; r < rows; r++) for (let i = 0; i < len; i++) { const b = box(0.7, 0.3, 0.42, mat(['#a89a78', '#9a8c6a', '#b0a280'][(i + r) % 3])); b.position.set(alongX ? x + i * 0.72 + (r % 2) * 0.36 : x, 0.15 + r * 0.3, alongX ? z : z + i * 0.72 + (r % 2) * 0.36); if (!alongX) b.rotation.y = Math.PI / 2; qs.add(b); } }

// ---------- 1段目. 地下の壕（x=20）。ろうそくの明かりの机で、年配の将校が2人の若い兵士に封筒を渡す → 封筒のアップ（文字なし） ----------
const AX = 20;
{ const fl = box(6, 0.04, 6, mat('#4a3a2a')); fl.position.set(AX, 0.03, -2); qs.add(fl);
  const bw = box(6, 3, 0.2, mat('#5a4a36')); bw.position.set(AX, 1.5, -5); qs.add(bw); for (const s of [-1, 1]) { const sw = box(0.2, 3, 6, mat('#5a4a36')); sw.position.set(AX + s * 3, 1.5, -2); qs.add(sw); }
  const ce = box(6, 0.2, 6, mat('#3a2e22')); ce.position.set(AX, 3.0, -2); qs.add(ce); for (let i = 0; i < 5; i++) { const bm = box(6, 0.18, 0.2, mat('#6a5038')); bm.position.set(AX, 2.85, -4.4 + i * 1.2); qs.add(bm); }
  for (let i = 0; i < 4; i++) { const pl = box(0.16, 3, 0.16, mat('#6a5038')); pl.position.set(AX + (i % 2 ? 2.7 : -2.7), 1.5, -4.6 + Math.floor(i / 2) * 3); qs.add(pl); }
  const tb = box(1.8, 0.08, 1.0, mat('#7a5a3a')); tb.position.set(AX, 0.85, -3.2); qs.add(tb); for (const sx of [-0.8, 0.8]) { const l = box(0.08, 0.85, 0.8, mat('#5a3a2a')); l.position.set(AX + sx, 0.42, -3.2); qs.add(l); }
  const mp = box(1.0, 0.01, 0.7, mat('#d8ccaa')); mp.position.set(AX - 0.3, 0.9, -3.2); qs.add(mp); for (let i = 0; i < 4; i++) { const ln = box(0.9, 0.012, 0.01, mat('#8a6a4a')); ln.position.set(AX - 0.3, 0.905, -3.45 + i * 0.16); qs.add(ln); }
  const cd = box(0.06, 0.16, 0.06, gl('#f4ecd8')); cd.position.set(AX + 0.6, 0.97, -3.3); qs.add(cd); const fl2 = box(0.04, 0.07, 0.04, gl('#ffb040')); fl2.position.set(AX + 0.6, 1.09, -3.3); qs.add(fl2);
  const lamp = box(0.2, 0.3, 0.2, gl('#ffd080')); lamp.position.set(AX - 2.4, 2.3, -4.7); qs.add(lamp); }
const OFF1 = helmet(person(OFF, AX, -4.0, 0)); OFF1.userData.head.children.forEach(c => { if (c.geometry && c.geometry.type !== 'BoxGeometry') c.visible = false; });
{ const cap = box(0.46, 0.1, 0.46, mat('#5a4a30')); cap.position.y = 0.52; OFF1.userData.head.add(cap); const vz = box(0.4, 0.03, 0.18, mat('#2a2018')); vz.position.set(0, 0.48, 0.26); OFF1.userData.head.add(vz); }
const SA1 = soldier(SOL1, AX - 0.45, -2.1, Math.PI), SB1 = soldier(SOL2, AX + 0.45, -2.1, Math.PI);
const ENV1 = new THREE.Group(); { const e = box(0.32, 0.02, 0.2, mat('#f4ead0')); ENV1.add(e); const fl = box(0.32, 0.022, 0.08, mat('#e4d8b8')); fl.position.z = -0.06; ENV1.add(fl); const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 12), mat('#b8202a')); seal.position.set(0, 0.015, -0.02); ENV1.add(seal); } qs.add(ENV1);
const CL1 = new THREE.PointLight('#ffb050', 3.2, 6); CL1.position.set(AX + 0.6, 1.4, -3.3); qs.add(CL1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tCalled = tag('ある朝、2人の若い兵士が呼び出された', { size: 36, w: 1020, bg: '#14161c', sx: 2.25 }); qs.add(tCalled);
const tOrder = tag('明日の朝までに、この命令を届けろ', { size: 38, w: 1020, bg: '#e24050', sx: 2.25 }); qs.add(tOrder);

// ---------- 2段目. 塹壕の通路（x=100）。土のうの壁にはさまれた細い道を行く2人の背中 → 机の地図に並ぶ、たくさんの小さな兵隊の駒と 1600 の札 ----------
const BX = 100;
{ const fl = box(2.0, 0.04, 40, mat('#5a4a36')); fl.position.set(BX, 0.03, -16); qs.add(fl); for (let i = 0; i < 50; i++) { const db = box(1.2, 0.04, 0.14, mat('#7a6040')); db.position.set(BX, 0.07, 2 - i * 0.8); qs.add(db); }
  for (const s of [-1, 1]) { const w = box(0.6, 2.4, 40, mat('#6a5a40')); w.position.set(BX + s * 1.3, 1.2, -16); qs.add(w); sandbags(BX + s * 1.15, -34, 50, 1); for (let i = 0; i < 14; i++) { const st = box(0.12, 2.6, 0.12, mat('#5a4430')); st.position.set(BX + s * 1.0, 1.3, 1 - i * 2.8); qs.add(st); } }
  for (let i = 0; i < 6; i++) { const lad = new THREE.Group(); for (const s of [-1, 1]) { const r = box(0.05, 2.6, 0.05, mat('#7a5a3a')); r.position.x = s * 0.2; lad.add(r); } for (let k = 0; k < 6; k++) { const rg = box(0.4, 0.04, 0.04, mat('#7a5a3a')); rg.position.y = -1.1 + k * 0.45; lad.add(rg); } lad.position.set(BX - 0.85, 1.3, -3 - i * 5.5); lad.rotation.x = 0.15; qs.add(lad); } }
const SA2 = soldier(SOL1, BX - 0.2, -4, Math.PI), SB2 = soldier(SOL2, BX + 0.25, -5.2, Math.PI);
const WAIT2 = [0, 1, 2, 3].map(i => { const p = soldier(i % 2 ? SOL2 : SOL1, BX + (i % 2 ? 0.75 : -0.75), -9 - i * 3.5, i % 2 ? -Math.PI / 2 : Math.PI / 2); p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = -0.36; return p; });
const MX = BX + 40;
{ const tb = box(5, 0.1, 3.4, mat('#6a4a30')); tb.position.set(MX, 0.85, -2); qs.add(tb); const mp = box(4.6, 0.01, 3.0, mat('#d8ccaa')); mp.position.set(MX, 0.91, -2); qs.add(mp);
  for (let i = 0; i < 6; i++) { const ln = box(4.4, 0.012, 0.02, mat('#a88a6a')); ln.position.set(MX, 0.92, -3.2 + i * 0.5); ln.rotation.y = (R() - 0.5) * 0.3; qs.add(ln); }
  const rv = box(0.12, 0.013, 3.0, mat('#6a9ac8')); rv.position.set(MX + 1.1, 0.92, -2); rv.rotation.y = 0.3; qs.add(rv); }
const PIECES2 = []; for (let i = 0; i < 120; i++) { const g = new THREE.Group(); const b = box(0.05, 0.1, 0.05, mat('#8a7a52')); b.position.y = 0.05; g.add(b); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.012, 8), mat('#5a5a40')); h.position.y = 0.12; g.add(h);
  g.position.set(MX - 1.9 + (i % 20) * 0.16, 0.92, -3.0 + Math.floor(i / 20) * 0.14); qs.add(g); PIECES2.push(g); }
const N1600 = tag('1600', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N1600);
const ML2 = new THREE.PointLight('#ffe0b0', 2.6, 8); ML2.position.set(MX, 3, -1); qs.add(ML2);
const tTwo = tag('主人公は、若い2人の兵士', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tTwo);
const tFront = tag('届け先は、最前線の1600人', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tFront);

// ---------- 3段目. ぬかるみの土地（x=180）。穴だらけの地面・鉄条網・枯れ木を進む2人 → 薄暗い通路の足元に、ぴんと張った細い線（罠） ----------
const CX = 180;
const MUD3 = []; { const g = box(60, 0.04, 60, mat('#5a4a36')); g.position.set(CX, 0.03, -20); qs.add(g);
  for (let i = 0; i < 24; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(1 + R() * 1.4, 0.4, 0.3, 14), mat('#3a3024')); c.position.set(CX - 12 + R() * 24, 0.06, -2 - R() * 40); qs.add(c); const w = new THREE.Mesh(new THREE.CircleGeometry(0.6 + R() * 0.5, 12), new THREE.MeshStandardMaterial({ color: '#6a7a80', metalness: 0.6, roughness: 0.2 })); w.rotation.x = -Math.PI / 2; w.position.set(c.position.x, 0.1, c.position.z); qs.add(w); }
  for (let i = 0; i < 9; i++) { const tr = box(0.24, 3 + R() * 3, 0.24, mat('#2a2420')); tr.position.set(CX - 10 + R() * 20, tr.geometry.parameters.height / 2, -8 - R() * 30); tr.rotation.z = (R() - 0.5) * 0.3; qs.add(tr);
    const br = box(1.2, 0.1, 0.1, mat('#2a2420')); br.position.set(tr.position.x + 0.3, tr.geometry.parameters.height * 0.8, tr.position.z); br.rotation.z = 0.6; qs.add(br); }
  for (let k = 0; k < 3; k++) { for (let i = 0; i < 12; i++) { const st = box(0.08, 1.0, 0.08, mat('#4a4a4a')); st.position.set(CX - 9 + i * 1.6, 0.5, -6 - k * 8); st.rotation.z = (R() - 0.5) * 0.4; qs.add(st); }
    for (let j = 0; j < 3; j++) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.015, 4, 12), mat('#8a8a8a')); for (let i = 0; i < 22; i++) { const c = w.clone(); c.position.set(CX - 9 + i * 0.85, 0.35 + j * 0.25, -6 - k * 8); c.rotation.y = Math.PI / 2; qs.add(c); } } } }
const SA3 = soldier(SOL1, CX - 0.5, -3, Math.PI), SB3 = soldier(SOL2, CX + 0.6, -3.8, Math.PI);
const TX = CX + 40; // 罠
{ const fl = box(4, 0.04, 10, mat('#4a4034')); fl.position.set(TX, 0.03, -3); qs.add(fl); for (const s of [-1, 1]) { const w = box(0.3, 2.6, 10, mat('#7a7468')); w.position.set(TX + s * 1.6, 1.3, -3); qs.add(w); }
  const ce = box(4, 0.3, 10, mat('#5a5448')); ce.position.set(TX, 2.7, -3); qs.add(ce); for (let i = 0; i < 4; i++) { const bm = box(3.4, 0.2, 0.24, mat('#5a4430')); bm.position.set(TX, 2.45, 0 - i * 2.4); qs.add(bm); }
  const cr = box(0.8, 0.6, 0.6, mat('#6a5038')); cr.position.set(TX + 0.9, 0.3, -5.4); qs.add(cr); }
const WIRE3 = box(2.9, 0.012, 0.012, gl('#e8e8e8')); WIRE3.position.set(TX, 0.18, -2.6); qs.add(WIRE3);
const PEG3 = [-1, 1].map(s => { const p = box(0.05, 0.3, 0.05, mat('#3a3a3a')); p.position.set(TX + s * 1.45, 0.15, -2.6); qs.add(p); return p; });
const CAN3 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.22, 10), mat('#3a4030')); CAN3.position.set(TX + 1.45, 0.2, -2.72); qs.add(CAN3);
const BOOT3 = person(SOL2, TX + 0.1, -0.9, Math.PI); helmet(BOOT3);
const SP3 = new THREE.SpotLight('#fff0d0', 0, 7, 0.35, 0.6, 1); SP3.position.set(TX + 0.4, 2.3, -0.8); SP3.target.position.set(TX, 0.1, -2.6); qs.add(SP3); qs.add(SP3.target);
const tMud = tag('鉄条網と、ぬかるみの土地', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tMud);
const tTrap = tag('その先には、罠が張りめぐらされている', { size: 36, w: 1020, bg: '#e24050', sx: 2.25 }); qs.add(tTrap);

// ---------- 4段目. 夜明け前の最前線（x=260）。はしごを立てかけ、並んで待つ兵士たちの列 → 列の中の1人の顔に光 ----------
const DX = 260;
{ const fl = box(30, 0.04, 2.4, mat('#4a3e2e')); fl.position.set(DX, 0.03, -2); qs.add(fl); const fw = box(30, 2.4, 0.6, mat('#5a4a36')); fw.position.set(DX, 1.2, -3.5); qs.add(fw); sandbags(DX - 14, -3.3, 40, 1, true);
  const bw = box(30, 1.6, 0.6, mat('#5a4a36')); bw.position.set(DX, 0.8, -0.5); qs.add(bw);
  for (let i = 0; i < 9; i++) { const lad = new THREE.Group(); for (const s of [-1, 1]) { const r = box(0.05, 2.8, 0.05, mat('#7a5a3a')); r.position.x = s * 0.2; lad.add(r); } for (let k = 0; k < 6; k++) { const rg = box(0.4, 0.04, 0.04, mat('#7a5a3a')); rg.position.y = -1.2 + k * 0.48; lad.add(rg); } lad.position.set(DX - 8 + i * 2, 1.4, -3.0); lad.rotation.x = -0.25; qs.add(lad); } }
const LINE4 = []; for (let i = 0; i < 16; i++) { const p = soldier(i % 3 ? SOL1 : SOL2, DX - 8.4 + i * 1.05, -2.2, Math.PI); p.userData.head.rotation.x = -0.15 + R() * 0.2; LINE4.push(p); }
const BRO4 = LINE4[8]; { const m = box(0.2, 0.05, 0.03, mat('#3a2410')); m.position.set(0, 0.15, 0.2); BRO4.userData.head.add(m); }
const SP4 = new THREE.SpotLight('#ffe8c8', 0, 6, 0.35, 0.6, 1); SP4.position.set(DX + 0.4, 1.9, 0.2); SP4.target.position.set(DX - 0.0, 1.6, -2.2); qs.add(SP4); qs.add(SP4.target);
const tBro = tag('1600人の中には、相棒の兄がいる', { size: 40, w: 1000, bg: '#14161c', sx: 2.2 }); qs.add(tBro);
const tAll = tag('間に合わなければ、全員が命を落とす', { size: 38, w: 1020, bg: '#e24050', sx: 2.25 }); qs.add(tAll);

// ---------- 5段目. 映画館（x=340）2019 → 暗い台の上に、3つの金色の杯（像ではない無地のトロフィー） ----------
const EX = 340;
{ const fl = box(12, 0.04, 10, mat('#3a1a1e')); fl.position.set(EX, 0.03, -1.4); qs.add(fl); const bw = box(12, 6, 0.2, mat('#2a1c20')); bw.position.set(EX, 3, -6.4); qs.add(bw);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) { const st = box(0.8, 0.5, 0.6, mat('#8a1e2a')); st.position.set(EX - 3.6 + i * 1.2, 0.3 + r * 0.2, -1.6 + r * 1.3); qs.add(st); const bk = box(0.8, 0.8, 0.12, mat('#8a1e2a')); bk.position.set(EX - 3.6 + i * 1.2, 0.7 + r * 0.2, -1.3 + r * 1.3); qs.add(bk); } }
const SCR5 = box(9, 4.6, 0.06, gl('#c8d0d8')); SCR5.position.set(EX, 3.0, -6.25); qs.add(SCR5);
const AUD5 = [0, 1, 2, 3].map(i => { const p = person(i % 2 ? SOL1 : OFF, EX - 1.2 + i * 1.2, -1.4, Math.PI); p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = -0.18; return p; });
const N19 = tag('2019', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N19);
const PX = EX + 40;
{ const ped = box(4.4, 0.8, 1.4, mat('#1a1a20')); ped.position.set(PX, 0.4, -3); qs.add(ped); const bk = box(10, 6, 0.2, mat('#14141a')); bk.position.set(PX, 3, -5); qs.add(bk); const fl = box(10, 0.04, 8, mat('#14141a')); fl.position.set(PX, 0.02, -2); qs.add(fl); }
const CUPS5 = [-1.4, 0, 1.4].map(x => { const g = new THREE.Group(); const gm = new THREE.MeshStandardMaterial({ color: '#e6b450', metalness: 0.9, roughness: 0.25 });
  const base = box(0.5, 0.16, 0.5, mat('#2a2a2a')); base.position.y = 0.08; g.add(base); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 0.5, 12), gm); st.position.y = 0.41; g.add(st);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.12, 0.5, 20), gm); cup.position.y = 0.9; g.add(cup); for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 6, 12, Math.PI), gm); h.position.set(s * 0.36, 0.95, 0); h.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(h); }
  g.position.set(PX + x, 0.8, -3); qs.add(g); return g; });
const SP5 = new THREE.SpotLight('#fff0d0', 0, 8, 0.5, 0.5, 1); SP5.position.set(PX, 4.4, -0.6); SP5.target.position.set(PX, 1.2, -3); qs.add(SP5); qs.add(SP5.target);
const t2019 = tag('2019年の、イギリス・アメリカ映画', { size: 40, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.2 }); qs.add(t2019);
const tAward = tag('アカデミー賞で、撮影賞など3部門', { size: 40, w: 1000, bg: '#e24050', sx: 2.2 }); qs.add(tAward);

// ---------- 6段目. 決め手（x=420）。走る兵士のすぐ後ろを、映画のカメラが途切れずについていく（足元に1本の長い線） → 4つの空き札 ----------
const FX = 420;
{ const g = box(14, 0.04, 40, mat('#6a5a40')); g.position.set(FX, 0.03, -14); qs.add(g); }
const PATH6 = box(0.1, 0.02, 40, gl('#e6b450')); PATH6.position.set(FX, 0.06, -14); qs.add(PATH6);
const RUN6 = soldier(SOL1, FX, -6, Math.PI);
const CAM6 = new THREE.Group(); { const body = box(0.5, 0.42, 0.7, mat('#2a2a2e')); CAM6.add(body); const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.4, 14), mat('#14141a')); lens.rotation.x = Math.PI / 2; lens.position.z = -0.5; CAM6.add(lens);
  for (const s of [-1, 1]) { const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 18), mat('#3a3a40')); reel.rotation.z = Math.PI / 2; reel.position.set(0, 0.4, s * 0.2); CAM6.add(reel); }
  const rec = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), gl('#ff3030')); rec.position.set(0.2, 0.15, -0.36); CAM6.add(rec); const pole = box(0.06, 1.2, 0.06, mat('#3a3a3a')); pole.position.y = -0.8; CAM6.add(pole); }
qs.add(CAM6);
const BOX6 = [0, 1, 2, 3].map(i => { const b = tag('?', { size: 90, w: 150, h: 150, bg: i % 2 ? '#e6b450' : '#e24050', color: '#14161c', sx: 0.42 }); qs.add(b); return b; });
const tOne = tag('全編が、ひとつながりのワンカット', { size: 40, w: 1000, bg: '#14161c', sx: 2.2 }); qs.add(tOne);
const tNum = tag('タイトルは、4ケタの数字', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(tNum);

// ---------- shots ----------
const ALL = [tCalled, tOrder, tTwo, tFront, tMud, tTrap, tBro, tAll, t2019, tAward, tOne, tNum, Q1, N1600, N19, ...BOX6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SP3.intensity = 0; SP4.intensity = 0; SP5.intensity = 0; }

function shotBunker(t, quiz = 0) { // 1段目 0〜9：ある朝、2人の若い兵士が呼び出された。明日の朝までに、この命令を届けろ（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.2; S.darken(0.85, '#0a0806');
  const k = t;
  OFF1.userData.arms[1].rotation.x = -1.1; OFF1.userData.head.rotation.x = 0.1;
  SA1.userData.head.rotation.x = -0.05; SB1.userData.head.rotation.x = -0.05; SA1.userData.arms[0].rotation.x = -0.5;
  const hand = ease(clamp((k - 4.8) / 1.6)); ENV1.position.set(AX + 0.25 - hand * 0.2, 0.93 + hand * 0.04, -3.45 + hand * 0.4); ENV1.rotation.y = 0.2;
  if (k < 4.4) { const u = ease(clamp(k / 4.4)); look(AX + lerp(2.5, 2.3, u), lerp(2.0, 1.9, u), lerp(-0.9, -1.3, u), AX - 0.3, 1.35, -3.1, 56);
    pin(Q1, 0.3, 3.4, -0.55); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0)); }
  else { const c = k - 4.4; const v = ease(clamp(c / 4.6)); look(AX + lerp(0.15, 0.1, v), lerp(2.0, 1.9, v), lerp(-2.35, -2.45, v), AX + 0.05, 0.92, -3.15, 50); if (quiz) { pin(Q1, 0.3, 3.4, -0.55); Q1.userData.pop(1); } }
  pin(tCalled, 1.05); pin(tOrder, 1.05);
  if (!quiz) { tCalled.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tCalled.visible = false; tOrder.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotTrench(t) { // 2段目 9〜17：主人公は、若い2人の兵士。届け先は、最前線の1600人
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -6); qs.background.set('#a8acae'); qs.fog.color.set('#a8acae'); S.hemi.intensity = 0.9; S.key.intensity = 0.6;
    SA2.position.z = -4 - t * 0.9; SB2.position.z = -5.2 - t * 0.9; poseWalk(SA2, t * 6, 0.9); poseWalk(SB2, t * 6 + 1.4, 0.9);
    const u = ease(t / 4.3); look(BX + 0.2, lerp(1.9, 1.85, u), lerp(-0.4, -3.6, u), BX, 1.3, -14, 58); }
  else { const c = t - 4.3; S.aim(MX, -2); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#0a0806');
    PIECES2.forEach((p, i) => p.visible = c > (i % 20) * 0.03);
    N1600.userData.pop((c - 1.0) / 0.3);
    const v = ease(clamp(c / 3.7)); look(MX + lerp(0.4, 0.2, v), lerp(2.9, 2.7, v), lerp(0.8, 0.4, v), MX - 0.4, 0.9, -2.6, 56); }
  pin(tTwo, 1.05); pin(tFront, 1.05); pin(N1600, 0.35, 3.4, 0);
  tTwo.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tTwo.visible = false; tFront.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotMud(t) { // 3段目 17〜25：鉄条網と、ぬかるみの土地。その先には、罠が張りめぐらされている
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -8); qs.background.set('#9a9ea0'); qs.fog.color.set('#9a9ea0'); S.hemi.intensity = 0.8; S.key.intensity = 0.5;
    SA3.position.z = -3 - t * 0.5; SB3.position.z = -3.8 - t * 0.5; poseWalk(SA3, t * 4.5, 0.7); poseWalk(SB3, t * 4.5 + 1.2, 0.7);
    const u = ease(t / 4.3); look(CX + lerp(2.4, 2.0, u), lerp(2.6, 2.4, u), lerp(2.8, 1.6, u), CX, 1.2, -10, 56); }
  else { const c = t - 4.3; S.aim(TX, -3); S.hemi.intensity = 0.3; S.key.intensity = 0.15; S.darken(0.85, '#06060a'); SP3.intensity = 22;
    BOOT3.userData.legs[0].rotation.x = -0.3; BOOT3.position.z = -0.9 - Math.min(c, 1.6) * 0.3; poseWalk(BOOT3, Math.min(c, 1.6) * 3, 0.4);
    WIRE3.material.color.setHSL(0, 0, 0.75 + Math.sin(c * 6) * 0.2);
    const v = ease(clamp(c / 3.7)); look(TX + lerp(0.6, 0.5, v), lerp(1.2, 1.15, v), lerp(-4.6, -4.4, v), TX + 0.2, -0.25, -1.6, 52); }
  pin(tMud, 1.05); pin(tTrap, 1.05);
  tMud.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tMud.visible = false; tTrap.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotLine(t) { // 4段目 25〜33：1600人の中には、相棒の兄がいる。間に合わなければ、全員が命を落とす
  base(); lift(0); S.aim(DX, -2); qs.background.set('#3a4a6a'); qs.fog.color.set('#3a4a6a'); S.hemi.intensity = 0.45; S.key.intensity = 0.25;
  BRO4.rotation.y = Math.PI; if (t < 4.3) { SP4.intensity = 8; S.hemi.intensity = 0.7; BRO4.userData.head.rotation.x = 0; BRO4.rotation.y = 0.25;
    const u = ease(t / 4.3); look(DX + lerp(1.0, 0.8, u), lerp(1.85, 1.8, u), lerp(0.4, 0.0, u), DX - 0.2, 1.6, -2.2, 50); }
  else { const c = t - 4.3; LINE4.forEach((p, i) => { p.userData.arms[1].rotation.x = -2.6 * ease(clamp((c - 1 - Math.abs(i - 8) * 0.06) / 0.5)); });
    const v = ease(clamp(c / 3.7)); look(DX + lerp(5.4, 4.6, v), lerp(2.6, 2.4, v), lerp(0.4, 0.0, v), DX - 3.0, 1.5, -2.6, 54); }
  pin(tBro, 1.05); pin(tAll, 1.05);
  tBro.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBro.visible = false; tAll.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2019年の、イギリス・アメリカ映画。アカデミー賞で、撮影賞など3部門
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.4; S.key.intensity = 0.2; S.darken(0.85, '#04060c');
    SCR5.material.color.setHSL(0.1 + Math.sin(t * 1.3) * 0.03, 0.15, 0.7 + Math.sin(t * 3.1) * 0.05);
    N19.position.set(EX, 3.0, -6.0); N19.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(0.4, 0.2, u), lerp(2.4, 2.2, u), lerp(4.6, 3.6, u), EX, 2.4, -6, 58); }
  else { const c = t - 4.3; S.aim(PX, -3); S.hemi.intensity = 0.25; S.key.intensity = 0.1; S.darken(0.92, '#04060c'); SP5.intensity = 40;
    CUPS5.forEach((g, i) => { const k = ease(clamp((c - 0.3 - i * 0.4) / 0.4)); g.visible = k > 0; g.scale.setScalar(k); g.rotation.y = c * 0.4; });
    const v = ease(clamp(c / 4.7)); look(PX + lerp(0.6, 0.3, v), lerp(2.4, 2.2, v), lerp(3.4, 2.8, v), PX, 1.5, -3, 52); }
  pin(t2019, 1.05); pin(tAward, 1.05);
  t2019.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2019.visible = false; tAward.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotKey(t) { // 6段目 42〜49（決め手）：全編が、ひとつながりのワンカット。タイトルは、4ケタの数字
  base(); lift(0); S.aim(FX, -8); qs.background.set('#a8a090'); qs.fog.color.set('#a8a090'); S.hemi.intensity = 0.8; S.key.intensity = 0.6;
  const late = t > 3.4;
  const z = -6 - t * 2.2; RUN6.position.z = z; poseWalk(RUN6, t * 9, 1.3); RUN6.userData.arms[0].rotation.x = -0.9;
  CAM6.position.set(FX + 0.8, 1.9, z + 2.4); CAM6.rotation.y = 0.25; CAM6.children.forEach((c, i) => { if (c.geometry && c.geometry.type === 'CylinderGeometry' && c.position.y > 0.3) c.rotation.x = t * 6; });
  if (!late) { look(FX + 3.6, 2.6, z + 4.6, FX + 0.3, 1.4, z + 0.6, 56); }
  else { const c = t - 3.4; look(FX + 3.6, 2.6, z + 4.6, FX + 0.3, 1.4, z + 0.6, 56);
    BOX6.forEach((b, i) => { pin(b, 0.1, 3.4, -0.66 + i * 0.44); b.userData.pop((c - 0.3 - i * 0.2) / 0.3); }); }
  pin(tOne, 1.05); pin(tNum, 1.05);
  if (!late) tOne.userData.pop((t - 0.3) / 0.35); else tNum.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（壕に戻る）
  shotBunker(3.6, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotBunker(t, 0) },
  { a: 9, b: 17, f: shotTrench },
  { a: 17, b: 25, f: shotMud },
  { a: 25, b: 33, f: shotLine },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotKey },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, 'ある朝、2人の若い兵士が<br>呼び出された。'],
  [4.6, 9.0, '明日の朝までに、<br>この命令を届けろ。'],
  [9.2, 13.2, '主人公は、<br>若い2人の兵士。'],
  [13.2, 17.0, '届け先は、<br>最前線の1600人。'],
  [17.2, 21.0, '鉄条網と、<br>ぬかるみの土地。'],
  [21.0, 25.0, 'その先には、<br>罠が張りめぐらされている。'],
  [25.2, 29.0, '1600人の中には、<br>相棒の兄がいる。'],
  [29.0, 33.0, '間に合わなければ、<br>全員が命を落とす。'],
  [33.2, 37.4, '2019年の、<br>イギリス・アメリカ映画。'],
  [37.4, 41.8, 'アカデミー賞で、<br>撮影賞など3部門。'],
  [42.2, 45.6, '全編が、ひとつながりの<br>ワンカット。'],
  [45.6, 49.0, 'タイトルは、<br>4ケタの数字。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、1917<br>命をかけた伝令。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q232', v2: true, answer: '1917 命をかけた伝令',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 23210,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.1, 0.4, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 46.0, 56.4],
    sfx: [[0.1, 'drone', 0.4], [4.4, 'whoosh'], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.4, 'meter', 0.4], [17.0, 'whoosh'], [21.4, 'whoosh'], [21.8, 'buzz', 0.3], [25.0, 'whoosh'], [29.4, 'whoosh'], [29.8, 'alarm', 0.3], [33.0, 'whoosh'], [37.6, 'whoosh'], [38.0, 'meter', 0.4], [42.0, 'whoosh'], [45.6, 'whoosh'], [45.8, 'meter', 0.5], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '1917': 'いちきゅういちなな', '命をかけた伝令': 'いのちをかけたでんれい', 'ある朝': 'あるあさ', '2人の若い兵士': 'ふたりのわかいへいし', '呼び出された': 'よびだされた', '明日の朝': 'あしたのあさ', '命令を届けろ': 'めいれいをとどけろ', '主人公': 'しゅじんこう', '若い2人の兵士': 'わかいふたりのへいし', '届け先': 'とどけさき', '最前線': 'さいぜんせん', '1600人': 'せんろっぴゃくにん', '鉄条網': 'てつじょうもう', '土地': 'とち', '先には': 'さきには', '罠が張りめぐらされている': 'わながはりめぐらされている', '中には': 'なかには', '相棒の兄': 'あいぼうのあに', '間に合わなければ': 'まにあわなければ', '全員が命を落とす': 'ぜんいんがいのちをおとす', '2019年': 'にせんじゅうきゅうねん', 'イギリス・アメリカ映画': 'イギリス、アメリカえいが', 'アカデミー賞': 'アカデミーしょう', '撮影賞など3部門': 'さつえいしょうなどさんぶもん', '全編': 'ぜんぺん', 'ひとつながり': 'ひとつながり', '4ケタの数字': 'よんけたのすうじ', '映画': 'えいが', '間に、': 'あいだに、', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\nある朝、2人の若い兵士が呼び出された。明日の朝までに、この命令を届けろ。主人公は、若い2人の兵士。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'U-NEXT', '映画好き', '洋画', '戦争映画'],
  },
});
applyQuizCards({ answer: '1917<br><span style="font-size:76px">命をかけた伝令</span>', info: 'U-NEXT｜映画・119分', answerSize: 150 });
