import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #251 ガーディアンズ・オブ・ギャラクシー：リミックス（映画・アメリカ・2017年／日本公開2017年5月12日・136分。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/gadeianzuobugiyarakushi-rimitsukusu（定額：Disney Plus）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/59603（ディズニープラス 見放題）で2026/12/17確認。
//   Filmarks 4.1・レビュー138,040件 filmarks.com/movies/59603（上映日 2017年5月12日・136分））
// 確かめた事実（2026/12/17）：
//   ・Filmarks の作品ページのあらすじ：スター・ロードことピーター・クイルをリーダーに、凶暴なアライグマのロケット、ドラックス、ガモーラなど、
//     たまたま出会ったノリで結成された宇宙の“はみ出し者”チーム。小遣い稼ぎに請けた仕事をきっかけに、強大な力を持つ“黄金の惑星”の指導者アイーシャ率いる
//     無敵艦隊から総攻撃を受け、宇宙船ミラノ号は壊滅寸前に。ガーディアンズを救ったのは“ピーターの父親”と名乗る謎の男エゴ。
//     仲間からの忠告にも関わらずエゴに魅了されていくピーター。“ピーター育ての親”ヨンドゥが率いる宇宙海賊の襲撃。チーム一小さくてキュートな…“木”グルート
//   ・ja.wikipedia.org ガーディアンズ・オブ・ギャラクシー:リミックス：2017年のアメリカのスーパーヒーロー映画。マーベル・コミックのチームが原作。
//     『ガーディアンズ・オブ・ギャラクシー』（2014年）の続編。謎の宇宙船がソヴリンの艦隊を撃破。エゴは自らの意識で美しい惑星を作った。クイルの謎だった実の父がエゴ
// 構成（ヒント6段）：1 宇宙の仕事のあと、黄金の艦隊に追われる・絶体絶命のその時、謎の宇宙船が助けに来る → 2 主人公は、宇宙のはみ出し者チームのリーダー・本当の父親を、知らずに育った
//   → 3 降り立ったのは、色あざやかな美しい星・男は名乗る、私がお前の父だ → 4 仲間たちは、その男をあやしむ・育ての親の宇宙海賊も、追ってくる
//   → 5 2017年の、アメリカ映画・マーベルの人気チームの、2作目 → 6 決め手：仲間は、しゃべるアライグマと・まだ小さい、木の子ども
// 結末（父の正体と目的・戦いの行方・だれがどうなるか）は言わない。人物・星・船の名前は字幕・札・小物に出さない。
//   俳優の顔・ポスター・ロゴ・有名な場面の構図（冒頭で踊る木の子ども・カセットプレーヤー）は使わない。人と宇宙船は汎用の3D
const S = quizStage({ bg: '#0a0c1e', floor: null, fogNear: 60, fogFar: 220 });
const qs = S.scene;
const R = rng(25110);

const HERO = { skin: '#f0c8a8', hair: '#8a5a34', shirt: '#9a2a24', pants: '#3a3a44' };
const DAD = { skin: '#e8c0a0', hair: '#d8d0c8', shirt: '#e8e0d0', pants: '#6a5a4a' };
const GW = { skin: '#6aa86a', hair: '#2a1a2a', shirt: '#2a2a34', pants: '#2a2a34', long: true };
const BIG = { skin: '#8a9098', hair: '#8a9098', shirt: '#8a9098', pants: '#4a3a34', bald: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function stars(cx, n = 160, spread = 80) { const pos = []; for (let i = 0; i < n; i++) pos.push(cx + (R() - 0.5) * spread, R() * 40 - 8, -30 - R() * 40); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 0.25 })); qs.add(p); return p; }
function ship(body = '#3a5a8a', wing = '#e8902a') { const g = new THREE.Group(); const b = box(1.4, 0.7, 3.6, mat(body)); g.add(b); const nose = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.4, 4), mat(body)); nose.rotation.x = Math.PI / 2; nose.rotation.y = Math.PI / 4; nose.position.z = 2.4; g.add(nose);
  const cp = box(0.9, 0.4, 1.0, gl('#8ad0ff')); cp.position.set(0, 0.45, 1.0); g.add(cp); for (const s of [-1, 1]) { const w = box(2.4, 0.12, 1.4, mat(wing)); w.position.set(s * 1.7, -0.1, -0.4); w.rotation.z = s * 0.15; g.add(w); const en = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.6, 10), gl('#ffb050')); en.rotation.x = Math.PI / 2; en.position.set(s * 0.5, 0, -2.0); g.add(en); }
  qs.add(g); return g; }

// ---------- 1段目. 宇宙（x=20）。小さな宇宙船を、金色の無人機の大群が追う → 白く大きな卵形の船が現れ、無人機がはじける ----------
const AX = 20;
stars(AX); stars(AX + 40);
const SHIP1 = ship();
const DRONES1 = []; for (let i = 0; i < 26; i++) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.OctahedronGeometry(0.35), mat('#e8c040')); b.scale.set(1, 0.5, 1.6); g.add(b); const e = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), gl('#fff0a0')); e.position.z = -0.5; g.add(e); g.userData.s = [R(), R(), R()]; qs.add(g); DRONES1.push(g); }
const LASER1 = []; for (let i = 0; i < 6; i++) { const l = box(0.05, 0.05, 2.0, gl('#ffd040')); l.userData.s = R(); qs.add(l); LASER1.push(l); }
const EGG1 = new THREE.Group(); { const e = new THREE.Mesh(new THREE.SphereGeometry(2.4, 24, 18), mat('#f4f0e4')); e.scale.set(1, 0.8, 1.5); EGG1.add(e); const r = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.12, 8, 40), gl('#ffd890')); r.rotation.x = Math.PI / 2; EGG1.add(r); }
qs.add(EGG1);
const POOF1 = []; for (let i = 0; i < 14; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), gl('#ffb040', 0.8)); qs.add(p); POOF1.push(p); }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tFleet = tag('宇宙の仕事のあと、黄金の艦隊に追われる', { size: 32, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tFleet);
const tSave = tag('絶体絶命のその時、謎の宇宙船が助けに来る', { size: 31, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tSave);

// ---------- 2段目. 岩の星に不時着した船の横（x=100）。赤い上着の男と、くせの強い仲間たち → 夜の野原で空を見上げる少年と、点線の大人のかげ ----------
const BX = 100;
{ const g = box(60, 0.04, 40, mat('#6a5a6a')); g.position.set(BX, 0.02, -10); qs.add(g); for (let i = 0; i < 14; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6 + R() * 1.6), mat(['#5a4a5a', '#7a6a7a'][i % 2])); r.position.set(BX - 18 + R() * 36, 0.4, -6 - R() * 18); qs.add(r); } }
stars(BX); const SHIP2 = ship(); SHIP2.position.set(BX + 3.4, 0.6, -6); SHIP2.rotation.set(0.15, -0.8, 0.2);
const HERO2 = person(HERO, BX, -2.6, 0.2);
const MATES2 = [person(GW, BX - 1.4, -3.8, 0.5), person(BIG, BX + 1.5, -3.9, -0.4)]; MATES2[1].scale.setScalar(1.18);
const KDX = BX + 40;
{ const g = box(40, 0.04, 30, mat('#2a3a2a')); g.position.set(KDX, 0.02, -10); qs.add(g); }
stars(KDX, 220);
const KID2 = person({ ...HERO, shirt: '#5a7ab0', pants: '#3a4a6a', scale: 0.62 }, KDX, -3, Math.PI);
const GHOST2 = makePerson({ skin: '#ffffff', hair: '#ffffff', shirt: '#ffffff', pants: '#ffffff' }); GHOST2.traverse(o => { if (o.isMesh) o.material = gl('#c8d8ff', 0.22); }); GHOST2.position.set(KDX + 0.9, 0, -3.2); GHOST2.rotation.y = Math.PI; qs.add(GHOST2);
const QG2 = tag('？', { size: 80, w: 130, h: 130, bg: 'rgba(255,255,255,.92)', color: '#e24050', sx: 0.42 }); qs.add(QG2);
const tLead = tag('主人公は、宇宙のはみ出し者チームのリーダー', { size: 30, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tLead);
const tDad = tag('本当の父親を、知らずに育った', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tDad);

// ---------- 3段目. 色あざやかな星（x=180）。光の粒が舞う花の木の間に降り立つ → 白ひげの男が両手を広げて迎える ----------
const CX = 180;
{ const g = box(60, 0.04, 40, mat('#c8a8e0')); g.position.set(CX, 0.02, -10); qs.add(g); }
const TREES3 = []; for (let i = 0; i < 16; i++) { const x = CX - 14 + (i % 8) * 4 + R() * 1.2, z = -6 - Math.floor(i / 8) * 6 - R() * 2; const tk = box(0.3, 2.6, 0.3, mat('#f4f0e8')); tk.position.set(x, 1.3, z); qs.add(tk);
  const cr = new THREE.Mesh(new THREE.SphereGeometry(1.2 + R() * 0.5, 12, 10), mat(['#f08ac0', '#8ad0f0', '#f0d070', '#a0f0b0'][i % 4])); cr.position.set(x, 3.2, z); qs.add(cr); TREES3.push(cr); }
const SPARK3 = []; for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), gl('#fff8d0')); s.userData.s = [R(), R(), R()]; qs.add(s); SPARK3.push(s); }
const SKY3 = new THREE.Mesh(new THREE.SphereGeometry(3, 20, 14), gl('#ffd8f0', 0.5)); SKY3.position.set(CX + 6, 14, -40); qs.add(SKY3);
const HERO3 = person(HERO, CX - 0.6, -2.6, 0.6);
const DAD3 = person(DAD, CX + 1.0, -3.2, -0.6);
{ const bd = box(0.36, 0.26, 0.08, mat('#d8d0c8')); bd.position.set(0, 0.06, 0.2); DAD3.userData.head.add(bd); }
const tWorld = tag('降り立ったのは、色あざやかな美しい星', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tWorld);
const tFather = tag('男は名乗る、私がお前の父だ', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tFather);

// ---------- 4段目. 同じ星の木かげ（x=260）。顔を見合わせる仲間たち → 赤い海賊船と、追ってくる大勢の影 ----------
const DX = 260;
{ const g = box(40, 0.04, 30, mat('#b898d0')); g.position.set(DX, 0.02, -8); qs.add(g); for (let i = 0; i < 6; i++) { const tk = box(0.3, 2.6, 0.3, mat('#f4f0e8')); tk.position.set(DX - 8 + i * 3.2, 1.3, -8); qs.add(tk); const cr = new THREE.Mesh(new THREE.SphereGeometry(1.4, 12, 10), mat(['#f08ac0', '#8ad0f0', '#f0d070'][i % 3])); cr.position.set(DX - 8 + i * 3.2, 3.3, -8); qs.add(cr); } }
const GW4 = person(GW, DX - 0.6, -3, 0.5); const BIG4 = person(BIG, DX + 0.8, -3.1, -0.5); BIG4.scale.setScalar(1.18);
const EX4 = tag('！？', { size: 60, w: 200, h: 130, bg: 'rgba(255,255,255,.92)', color: '#14161c', sx: 0.5 }); qs.add(EX4);
const PRX = DX + 40;
stars(PRX, 200);
const PIRATE4 = ship('#8a1a1a', '#3a1a1a'); PIRATE4.scale.setScalar(3.2);
const PIR4 = []; for (let i = 0; i < 12; i++) { const p = person({ skin: '#6a8ac0', hair: '#2a1a1a', shirt: '#5a2a24', pants: '#2a2a2a' }, 0, 0, 0); p.userData.i = i; PIR4.push(p); }
const tDoubt = tag('仲間たちは、その男をあやしむ', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tDoubt);
const tPirate = tag('育ての親の宇宙海賊も、追ってくる', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tPirate);

// ---------- 5段目. 2017（x=340）。夜の部屋のテレビ → 星空の舞台に並ぶ5つの影と、「2」 ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#8a6ac8')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#5a7a9a', pants: '#5a5a6a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#a08aff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N17 = tag('2017', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N17);
const STX = EX + 40;
stars(STX, 200);
{ const st = box(12, 0.5, 5, mat('#2a2a44')); st.position.set(STX, 0.25, -4); qs.add(st); }
const TEAM5 = [[-2.4, 0.9], [-1.2, 1.0], [0, 1.0], [1.3, 1.25], [2.4, 0.55]].map(([x, sc], i) => { const p = makePerson({ skin: '#14141c', hair: '#14141c', shirt: '#14141c', pants: '#14141c' }); p.position.set(STX + x, 0.5, -4); p.scale.setScalar(sc); qs.add(p); return p; });
const BACK5 = box(12, 6, 0.1, gl('#3a4ab0')); BACK5.position.set(STX, 3, -6.6); qs.add(BACK5);
const N2 = tag('2', { size: 110, w: 170, h: 170, bg: '#e24050', sx: 0.62 }); qs.add(N2);
const t2017 = tag('2017年の、アメリカ映画', { size: 46, w: 880, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2017);
const tSeq = tag('マーベルの人気チームの、2作目', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tSeq);

// ---------- 6段目. 決め手（x=420）。宇宙船の中、計器の前に立つアライグマ → その足もとに、小さな木の子ども ----------
const FX = 420;
room(FX, 8, 6, '#3a4458', '#2a3040', -4);
{ const pn = box(5, 1.1, 0.8, mat('#4a5468')); pn.position.set(FX, 0.55, -3.4); qs.add(pn); for (let i = 0; i < 10; i++) { const b = box(0.3, 0.12, 0.05, gl(['#ff6a4a', '#4aff9a', '#4ac8ff', '#ffd04a'][i % 4])); b.position.set(FX - 2 + i * 0.44, 1.0, -2.98); qs.add(b); }
  const win = box(5, 2.2, 0.05, gl('#0a1030')); win.position.set(FX, 2.6, -3.88); qs.add(win); }
const RAC6 = new THREE.Group(); { const fur = mat('#8a7a68'), dark = mat('#2a2420'), light = mat('#e8e0d4');
  const body = box(0.5, 0.6, 0.36, mat('#3a4a6a')); body.position.y = 0.62; RAC6.add(body);
  for (const s of [-1, 1]) { const lg = box(0.14, 0.34, 0.16, fur); lg.position.set(s * 0.12, 0.17, 0); RAC6.add(lg); const ar = box(0.12, 0.42, 0.14, fur); ar.position.set(s * 0.32, 0.66, 0.02); ar.rotation.z = s * 0.2; RAC6.add(ar); }
  const hd = box(0.5, 0.42, 0.44, fur); hd.position.y = 1.16; RAC6.add(hd); const mask = box(0.52, 0.12, 0.05, dark); mask.position.set(0, 1.2, 0.21); RAC6.add(mask);
  const sn = box(0.22, 0.14, 0.2, light); sn.position.set(0, 1.06, 0.3); RAC6.add(sn); const no = box(0.08, 0.06, 0.04, dark); no.position.set(0, 1.12, 0.41); RAC6.add(no);
  for (const s of [-1, 1]) { const e = box(0.06, 0.06, 0.02, mat('#f8f8f8')); e.position.set(s * 0.12, 1.21, 0.24); RAC6.add(e); const ear = box(0.14, 0.16, 0.08, fur); ear.position.set(s * 0.18, 1.44, 0); RAC6.add(ear); }
  for (let i = 0; i < 4; i++) { const t = box(0.16, 0.16, 0.18, i % 2 ? dark : fur); t.position.set(0, 0.4 - i * 0.04, -0.28 - i * 0.16); RAC6.add(t); } }
RAC6.scale.setScalar(1.4); RAC6.position.set(FX - 0.7, 0.03, -1.8); qs.add(RAC6);
const TREE6 = new THREE.Group(); { const wood = mat('#8a6238'); const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.4, 8), wood); bd.position.y = 0.3; TREE6.add(bd);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), wood); hd.position.y = 0.62; TREE6.add(hd); for (const s of [-1, 1]) { const e = box(0.04, 0.05, 0.02, mat('#141414')); e.position.set(s * 0.06, 0.64, 0.16); TREE6.add(e); const a = box(0.04, 0.24, 0.04, wood); a.position.set(s * 0.14, 0.34, 0); a.rotation.z = s * 0.5; TREE6.add(a); const l = box(0.05, 0.12, 0.05, wood); l.position.set(s * 0.05, 0.06, 0); TREE6.add(l); }
  for (let i = 0; i < 3; i++) { const lf = box(0.08, 0.02, 0.14, mat('#6ac86a')); lf.position.set(-0.06 + i * 0.06, 0.8, 0); lf.rotation.z = (i - 1) * 0.6; TREE6.add(lf); } }
TREE6.scale.setScalar(1.6); TREE6.position.set(FX + 0.8, 0.03, -1.6); qs.add(TREE6);
const L6 = new THREE.PointLight('#a8d0ff', 2.6, 8); L6.position.set(FX, 2.6, -0.6); qs.add(L6);
const tRac = tag('仲間は、しゃべるアライグマと', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tRac);
const tTree = tag('まだ小さい、木の子ども', { size: 44, w: 920, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(tTree);

// ---------- shots ----------
const ALL = [tFleet, tSave, tLead, tDad, tWorld, tFather, tDoubt, tPirate, t2017, tSeq, tRac, tTree, Q1, QG2, EX4, N17, N2];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotFleet(t, quiz = 0) { // 1段目 0〜9：宇宙の仕事のあと、黄金の艦隊に追われる。絶体絶命のその時、謎の宇宙船が助けに来る（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  const z = -10 - k * 1.2; SHIP1.position.set(AX + Math.sin(k * 1.3) * 0.6, 3 + Math.sin(k * 2.1) * 0.3, z); SHIP1.rotation.set(0, 0, Math.sin(k * 1.3) * 0.4);
  const burst = k > 5.4;
  DRONES1.forEach((d, i) => { const [a, b, c] = d.userData.s; d.position.set(AX + (a - 0.5) * 9 + Math.sin(k * 2 + i) * 0.4, 3 + (b - 0.5) * 5, z + 4 + c * 9); d.lookAt(SHIP1.position); d.visible = !burst || i % 3 === 0 && k < 5.4 + i * 0.02; });
  LASER1.forEach((l, i) => { const u = (k * 1.4 + l.userData.s) % 1; const d = DRONES1[i * 4]; l.position.copy(d.position).lerp(SHIP1.position, u); l.lookAt(SHIP1.position); l.visible = !burst; });
  EGG1.visible = k > 4.4; EGG1.position.set(AX + lerp(14, 3.6, ease(clamp((k - 4.4) / 1.2))), 5.6, z + 6); EGG1.rotation.y = k * 0.3;
  POOF1.forEach((p, i) => { const d = DRONES1[i]; const u = clamp((k - 5.4 - i * 0.05) / 0.5); p.visible = burst && u < 1; p.position.copy(d.position); p.scale.setScalar(0.5 + u * 2.5); p.material.opacity = 0.8 * (1 - u); });
  if (k < 4.4) { look(AX + 3.2, 5.2, z + 15, AX, 3.2, z + 3, 58); }
  else { const c = k - 4.4; look(AX + 1.6 + c * 0.2, 2.6, z + 22, AX + 2.0, 4.2, z + 4, 58); }
  pin(Q1, 0.55, 3.4, 0.7); Q1.userData.pop(quiz ? 1 : (k > 2.6 && k < 4.4 ? (k - 2.6) / 0.3 : 0));
  pin(tFleet, 1.05); pin(tSave, 1.05);
  if (!quiz) { tFleet.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tFleet.visible = false; tSave.userData.pop((t - 4.7) / 0.35); }
  return qs;
}
function shotLead(t) { // 2段目 9〜17：主人公は、宇宙のはみ出し者チームのリーダー。本当の父親を、知らずに育った
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -4); S.hemi.intensity = 0.9; S.key.intensity = 0.9;
    HERO2.userData.arms[0].rotation.x = -0.4; HERO2.userData.head.rotation.y = Math.sin(t) * 0.2; MATES2[0].userData.arms[1].rotation.x = -0.8; MATES2[1].userData.arms.forEach(a => a.rotation.z = 0.0);
    const u = ease(t / 4.3); look(BX + lerp(0.6, 0.4, u), lerp(1.9, 1.85, u), lerp(2.6, 1.8, u), BX, 1.4, -3.2, 58); }
  else { const c = t - 4.3; S.aim(KDX, -3); S.hemi.intensity = 0.35; S.key.intensity = 0.3; KID2.userData.head.rotation.x = -0.5;
    GHOST2.visible = true; GHOST2.traverse(o => { if (o.isMesh) o.material.opacity = 0.12 + 0.12 * Math.sin(c * 2) ** 2; });
    QG2.position.set(KDX + 0.9, 2.05, -3.2); QG2.userData.pop((c - 1.0) / 0.3);
    const v = ease(clamp(c / 3.7)); look(KDX + lerp(0.6, 0.45, v), lerp(1.5, 1.45, v), lerp(1.4, 0.9, v), KDX + 0.45, 1.25, -3.1, 58); }
  pin(tLead, 1.05); pin(tDad, 1.05);
  tLead.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tLead.visible = false; tDad.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotWorld(t) { // 3段目 17〜25：降り立ったのは、色あざやかな美しい星。男は名乗る、私がお前の父だ
  base(); lift(0);
  S.aim(CX, -4); S.hemi.intensity = 1.3; S.key.intensity = 1.2; qs.background.set('#f4c8e8'); qs.fog.color.set('#f4c8e8');
  SPARK3.forEach(s => { const [a, b, c] = s.userData.s; s.position.set(CX - 6 + a * 12, ((b * 4 + t * 0.5) % 4) + 0.3, -1 - c * 8); });
  if (t < 4.3) { HERO3.userData.head.rotation.y = Math.sin(t * 0.8) * 0.5; HERO3.userData.head.rotation.x = -0.2; DAD3.visible = false;
    const u = ease(t / 4.3); look(CX + lerp(-2.0, -1.0, u), lerp(2.2, 2.0, u), lerp(4.4, 3.2, u), CX, 2.0, -5, 60); }
  else { const c = t - 4.3; DAD3.visible = true; const op = ease(clamp(c / 0.8)); DAD3.userData.arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * 1.0 * op); HERO3.userData.head.rotation.set(0, 0, 0);
    const v = ease(clamp(c / 3.7)); look(CX + lerp(0.2, 0.1, v), lerp(1.9, 1.85, v), lerp(1.4, 0.6, v), CX + 0.2, 1.5, -2.9, 58); }
  pin(tWorld, 1.05); pin(tFather, 1.05);
  tWorld.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tWorld.visible = false; tFather.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDoubt(t) { // 4段目 25〜33：仲間たちは、その男をあやしむ。育ての親の宇宙海賊も、追ってくる
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -3); S.hemi.intensity = 1.1; S.key.intensity = 1.0; qs.background.set('#e8c0e0'); qs.fog.color.set('#e8c0e0');
    GW4.userData.head.rotation.y = 0.5; BIG4.userData.head.rotation.y = -0.5; GW4.userData.arms[0].rotation.x = -0.4; BIG4.userData.arms.forEach(a => a.rotation.x = -0.3);
    EX4.position.set(DX + 0.1, 2.3, -3); EX4.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(DX + lerp(0.3, 0.1, u), lerp(1.9, 1.85, u), lerp(1.8, 1.0, u), DX + 0.1, 1.6, -3, 58); }
  else { const c = t - 4.3; S.aim(PRX, -8);
    PIRATE4.position.set(PRX + 2, 4 + Math.sin(c) * 0.3, -14 + c * 1.6); PIRATE4.rotation.set(0.05, 0.3, Math.sin(c * 1.2) * 0.05);
    PIR4.forEach(p => { const i = p.userData.i; p.position.set(PRX - 4 + (i % 6) * 1.2, 0.2 + Math.floor(i / 6) * 0.1, -5 - Math.floor(i / 6) * 1.6 + c * 0.6); p.rotation.y = 0; poseWalk(p, c * 6 + i, 0.8); });
    const v = ease(clamp(c / 3.7)); look(PRX + lerp(0.4, 0.2, v), lerp(2.6, 2.4, v), lerp(4.6, 4.0, v), PRX, 2.6, -8, 60); }
  pin(tDoubt, 1.05); pin(tPirate, 1.05);
  tDoubt.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tDoubt.visible = false; tPirate.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2017年の、アメリカ映画。マーベルの人気チームの、2作目
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.72 + Math.sin(t * 1.3) * 0.05, 0.5, 0.6 + Math.sin(t * 3.1) * 0.06);
    N17.position.set(EX, 1.3, -4.6); N17.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(STX, -4); S.hemi.intensity = 0.5; S.key.intensity = 0.4;
    TEAM5.forEach((p, i) => { p.visible = c > 0.2 + i * 0.25; });
    N2.position.set(STX, 3.6, -4); N2.userData.pop((c - 1.6) / 0.3);
    const v = ease(clamp(c / 4.7)); look(STX + lerp(0.3, 0.1, v), lerp(2.2, 2.1, v), lerp(4.6, 3.8, v), STX, 2.0, -4, 60); }
  pin(t2017, 1.05); pin(tSeq, 1.05);
  t2017.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2017.visible = false; tSeq.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCrew(t) { // 6段目 42〜49（決め手）：仲間は、しゃべるアライグマと、まだ小さい、木の子ども
  base(); lift(0);
  S.aim(FX, -2); S.hemi.intensity = 0.8; S.key.intensity = 0.7; S.darken(0.4, '#06081a');
  const late = t > 3.4;
  RAC6.rotation.y = late ? 0.4 : Math.sin(t * 1.5) * 0.2; RAC6.children[5].rotation.z = -0.2 - Math.sin(t * 5) * 0.3;
  TREE6.position.y = 0.03 + Math.abs(Math.sin(t * 4)) * 0.04;
  if (!late) { const u = ease(t / 3.4); look(FX + lerp(-0.2, -0.4, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), FX - 0.6, 1.3, -1.8, 56); }
  else { const c = t - 3.4; const v = ease(clamp(c / 3.6)); look(FX + lerp(1.0, 0.9, v), lerp(1.2, 1.0, v), lerp(0.8, 0.4, v), FX + 0.7, 0.8, -1.6, 56); }
  pin(tRac, 1.05); pin(tTree, 1.05);
  if (!late) tRac.userData.pop((t - 0.3) / 0.35); else tTree.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（金色の大群に戻る）
  shotFleet(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotFleet(t, 0) },
  { a: 9, b: 17, f: shotLead },
  { a: 17, b: 25, f: shotWorld },
  { a: 25, b: 33, f: shotDoubt },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotCrew },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '宇宙の仕事のあと、<br>黄金の艦隊に追われる。'],
  [4.6, 9.0, '絶体絶命のその時、<br>謎の宇宙船が助けに来る。'],
  [9.2, 13.2, '主人公は、宇宙のはみ出し者<br>チームのリーダー。'],
  [13.2, 17.0, '本当の父親を、<br>知らずに育った。'],
  [17.2, 21.0, '降り立ったのは、<br>色あざやかな美しい星。'],
  [21.0, 25.0, '男は名乗る。<br>私がお前の父だ。'],
  [25.2, 29.0, '仲間たちは、<br>その男をあやしむ。'],
  [29.0, 33.0, '育ての親の宇宙海賊も、<br>追ってくる。'],
  [33.2, 37.4, '2017年の、<br>アメリカ映画。'],
  [37.4, 41.8, 'マーベルの人気チームの、<br>2作目。'],
  [42.2, 45.6, '仲間は、<br>しゃべるアライグマと、'],
  [45.6, 49.0, 'まだ小さい、<br>木の子ども。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、ガーディアンズ・<br>オブ・ギャラクシー：リミックス。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q251', v2: true, answer: 'ガーディアンズ・オブ・ギャラクシー：リミックス',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 25110,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 4.6, 5.4, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.3, 'whoosh'], [2.0, 'alarm', 0.3], [4.8, 'whoosh'], [5.4, 'poof', 0.7], [9.0, 'whoosh'], [13.4, 'whoosh'], [14.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'whoosh'], [25.0, 'whoosh'], [26.0, 'bubble'], [29.4, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.6, 'whoosh'], [39.0, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ガーディアンズ・オブ・ギャラクシー：リミックス': 'ガーディアンズオブギャラクシーリミックス', '宇宙の仕事': 'うちゅうのしごと', '黄金の艦隊': 'おうごんのかんたい', '追われる': 'おわれる', '絶体絶命': 'ぜったいぜつめい', '謎の宇宙船': 'なぞのうちゅうせん', '助けに来る': 'たすけにくる', '主人公': 'しゅじんこう', '宇宙のはみ出し者': 'うちゅうのはみだしもの', '本当の父親': 'ほんとうのちちおや', '知らずに育った': 'しらずにそだった', '降り立った': 'おりたった', '色あざやかな美しい星': 'いろあざやかなうつくしいほし', '男は名乗る': 'おとこはなのる', '私がお前の父だ': 'わたしがおまえのちちだ', '仲間たち': 'なかまたち', 'その男': 'そのおとこ', '育ての親': 'そだてのおや', '宇宙海賊': 'うちゅうかいぞく', '追ってくる': 'おってくる', '2017年': 'にせんじゅうななねん', 'アメリカ映画': 'アメリカえいが', '人気チーム': 'にんきチーム', '2作目': 'にさくめ', '仲間は': 'なかまは', '小さい': 'ちいさい', '木の子ども': 'きのこども', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n宇宙の仕事のあと、黄金の艦隊に追われる。絶体絶命のその時、謎の宇宙船が助けに来る。主人公は、宇宙のはみ出し者チームのリーダー。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', 'マーベル', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'ガーディアンズ・<br>オブ・ギャラクシー<br>：リミックス', info: 'Disney+｜映画・136分', answerSize: 92 });
