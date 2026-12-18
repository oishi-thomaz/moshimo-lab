import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #258 コーダ あいのうた（映画・アメリカ／フランス／カナダ・2021年／日本公開2022年1月21日・112分。U-NEXT・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/coda-2021（定額：Amazon Prime Video・Hulu・U-NEXT）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/96257/vod（Prime Video・U-NEXT・Hulu・WOWOWオンデマンド 見放題）で2026/12/18確認。
//   Filmarks 4.2・レビュー163,440件 filmarks.com/movies/96257（112分））
// 確かめた事実（2026/12/18）：
//   ・eiga.com/movie/96041 コーダ あいのうた：家族の中でただひとり耳の聞こえる少女の勇気が、家族やさまざまな問題を力に変えていく姿を描いたヒューマンドラマ。
//     2014年製作のフランス映画「エール！」のリメイク。海の町でやさしい両親と兄と暮らす高校生のルビー。家族の中で1人だけ耳が聞こえる。幼い頃から家族の耳となったルビーは
//     家業の漁業も毎日欠かさず手伝っていた。新学期、合唱クラブに入部したルビーの歌の才能に気づいた顧問の先生は、都会の名門音楽大学の受験を強く勧めるが、
//     ルビーの歌声が聞こえない両親は娘の才能を信じられずにいた。タイトルの「CODA」は Children of Deaf Adults＝耳の聴こえない両親に育てられた子ども。
//     第94回アカデミー賞で作品賞・助演男優賞・脚色賞を受賞。2021年製作／112分／アメリカ・フランス・カナダ合作
//   ・Filmarks の作品ページのあらすじ：家族の中でたった一人“聴者”である少女・ルビーは、「歌うこと」を夢みた
// 構成（ヒント6段）：1 夜明け前の海、漁船で働く女子高生・家族の仕事を、毎日手伝っている → 2 主人公は、海の町に住む高校生・家族の中で、耳が聞こえるのは彼女だけ
//   → 3 新学期、合唱クラブに入ってみる・顧問の先生が、彼女の歌声に気づく → 4 都会の音楽大学を目指せと、勧められる・でも家族は、彼女の歌声を聞いたことがない
//   → 5 2021年の、アメリカ映画・アカデミー賞で、作品賞を受賞 → 6 決め手：フランス映画「エール！」のリメイク・タイトルは、耳の聞こえない親に育てられた子ども
// 結末（受験の結果・家族の決断・最後の歌の場面）は言わない。人物の名前・地名は字幕・札・小物に出さない（船・楽譜・看板は文字なし）。
//   俳優の顔・ポスター・ロゴ・有名な場面の構図（舞台の歌唱で音が消える場面・トラックの荷台）は使わない。賞の像は使わず、汎用の金のトロフィー。人と海は汎用の3D
const S = quizStage({ bg: '#a8c0d8', floor: '#c8c0b0', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(25810);

const RUBY = { skin: '#f4d0b8', hair: '#5a3a24', shirt: '#e8a040', pants: '#3a4a6a', long: true };
const DAD = { skin: '#e8c0a0', hair: '#5a4a3a', shirt: '#6a7a5a', pants: '#3a3a40' };
const MOM = { skin: '#f0c8a8', hair: '#c8a060', shirt: '#a85a6a', pants: '#3a3a4a', long: true };
const BRO = { skin: '#e8c0a0', hair: '#3a2a1a', shirt: '#3a5a7a', pants: '#3a3a40' };
const TEACH = { skin: '#c8a080', hair: '#1a1410', shirt: '#2a2a34', pants: '#2a2a34' };
const KID = (i) => ({ skin: ['#f0d0b8', '#c8a080', '#e8c0a0', '#8a5a3a'][i % 4], hair: ['#3a2418', '#1a1410', '#c8a060', '#1a1410'][i % 4], shirt: ['#7a8aa8', '#a87a7a', '#8aa87a', '#c8a878'][i % 4], pants: '#3a3a4a', long: i % 2 === 0 });
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
// 手で話す（手話の雰囲気だけ。決まった形はなぞらない）
function signs(p, t, k = 1) { p.userData.arms[0].rotation.set(-1.3 - Math.sin(t * 5) * 0.35 * k, 0, 0.3 + Math.sin(t * 3.4) * 0.25 * k); p.userData.arms[1].rotation.set(-1.4 - Math.cos(t * 4.4) * 0.35 * k, 0, -0.3 - Math.cos(t * 2.8) * 0.25 * k); }
function note(col = '#ffe080') { const n = tag('♪', { size: 90, w: 140, h: 140, bg: 'rgba(0,0,0,0)', color: col, sx: 0.36 }); qs.add(n); return n; }

// ---------- 1段目. 夜明け前の海（x=20）。小さな漁船で網を引く少女と家族 → 港で魚の箱を運ぶ ----------
const AX = 20;
const SEA = box(80, 0.05, 60, mat('#2a4a6a')); SEA.position.set(AX, 0.02, -20); qs.add(SEA);
{ const sun = new THREE.Mesh(new THREE.CircleGeometry(2.4, 28), gl('#ffb880')); sun.position.set(AX + 6, 1.6, -48); qs.add(sun); }
const BOAT1 = new THREE.Group(); { const h = box(3.4, 1.0, 9, mat('#e8e4dc')); h.position.y = 0.5; BOAT1.add(h); const dk = box(3.0, 0.08, 8.6, mat('#8a7a5a')); dk.position.y = 1.02; BOAT1.add(dk);
  const cab = box(2.2, 1.8, 2.2, mat('#f4f0e8')); cab.position.set(0, 1.9, -2.6); BOAT1.add(cab); const win = box(1.6, 0.6, 0.04, gl('#2a3a4a')); win.position.set(0, 2.2, -1.48); BOAT1.add(win);
  const mast = box(0.12, 3.6, 0.12, mat('#5a5a60')); mast.position.set(0, 3.2, -3.4); BOAT1.add(mast);
  const net = box(2.2, 0.3, 1.6, mat('#3a6a5a')); net.position.set(0.2, 1.2, 2.6); BOAT1.add(net); }
BOAT1.position.set(AX, 0, -6); qs.add(BOAT1);
const RUBY1 = person({ ...RUBY, shirt: '#e8c030' }, AX + 0.7, -3.0, 0.5, 1.05);
const DAD1 = person({ ...DAD, shirt: '#e8c030' }, AX - 0.8, -3.8, Math.PI * 0.85, 1.05);
const BRO1 = person({ ...BRO, shirt: '#e8c030' }, AX - 0.6, -2.2, -Math.PI * 0.8, 1.05);
const FISH1 = []; for (let i = 0; i < 8; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), mat('#a8b8c8')); f.scale.set(2.2, 0.7, 0.8); f.position.set(AX - 0.4 + R() * 1.2, 1.4, -3.8 + R() * 1.0); qs.add(f); FISH1.push(f); }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tDawn = tag('夜明け前の海、漁船で働く女子高生', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tDawn);
const tHelp = tag('家族の仕事を、毎日手伝っている', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tHelp);

// ---------- 2段目. 家の台所（x=100）。手で話す家族の食卓 → 少女だけが、外の物音にふり向く ----------
const BX = 100;
room(BX, 10, 8, '#e8dcc8', '#8a6a4a', -5);
{ const tb = box(3, 0.08, 1.6, mat('#a87a4a')); tb.position.set(BX, 0.82, -2.6); qs.add(tb); const win = box(2, 1.4, 0.05, gl('#ffe0b0')); win.position.set(BX + 2.6, 2.4, -4.88); qs.add(win);
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 14), mat('#f4f4f4')); p.position.set(BX - 1 + i * 0.66, 0.88, -2.6 + (i % 2 ? 0.4 : -0.4)); qs.add(p); } }
const FAM2 = [[DAD, -0.8, -3.6, 0], [MOM, 0.8, -3.6, 0], [BRO, -0.8, -1.6, Math.PI], [RUBY, 0.8, -1.6, Math.PI]].map(([o, x, z, r]) => { const p = person(o, BX + x, z, r); sit(p); return p; });
const DOOR2 = box(1.2, 2.2, 0.05, mat('#7a5a3a')); DOOR2.position.set(BX - 4.9, 1.1, -1.4); DOOR2.rotation.y = Math.PI / 2; qs.add(DOOR2);
const KNOCK2 = [0, 1, 2].map(() => { const s = tag('((', { size: 70, w: 120, h: 120, bg: 'rgba(0,0,0,0)', color: '#ffffff', sx: 0.3 }); qs.add(s); return s; });
const L2 = new THREE.PointLight('#ffd8a0', 2.6, 8); L2.position.set(BX, 2.6, -2.6); qs.add(L2);
const tTown = tag('主人公は、海の町に住む高校生', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tTown);
const tOnly = tag('家族の中で、耳が聞こえるのは彼女だけ', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tOnly);

// ---------- 3段目. 学校の音楽室（x=180）。合唱の列のはしで、少女が小さく口を開く → ピアノの先生が、手を止めて彼女を見る ----------
const CX = 180;
room(CX, 12, 9, '#d8d0e0', '#a88a6a', -5.5);
{ for (let r = 0; r < 2; r++) { const st = box(7, 0.3 + r * 0.3, 1.0, mat('#8a6a4a')); st.position.set(CX, 0.15 + r * 0.15, -4.4 + r * 1.0); qs.add(st); } }
const CHOIR3 = []; for (let i = 0; i < 9; i++) { const r = i < 5 ? 0 : 1; const p = person(KID(i), CX - 2.4 + (i % 5) * 1.2 + (r ? 0.6 : 0), -4.4 + r * 1.0 - 0.0, 0, 0.3 + (1 - r) * 0.3); CHOIR3.push(p); }
const RUBY3 = person(RUBY, CX + 1.6, -2.4, -0.2, 0);
const PIANO3 = new THREE.Group(); { const b = box(2.0, 1.1, 0.8, mat('#1a1a1a')); b.position.y = 0.75; PIANO3.add(b); const k = box(1.8, 0.05, 0.3, mat('#f4f4f4')); k.position.set(0, 0.9, 0.5); PIANO3.add(k); } PIANO3.position.set(CX - 2.6, 0, -0.6); PIANO3.rotation.y = Math.PI * 0.8; qs.add(PIANO3);
const TEACH3 = person(TEACH, CX - 2.2, 0.4, Math.PI * 0.8); sit(TEACH3);
const NOTES3 = [0, 1, 2].map(() => note('#ffe080'));
const tClub = tag('新学期、合唱クラブに入ってみる', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tClub);
const tVoice = tag('顧問の先生が、彼女の歌声に気づく', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tVoice);

// ---------- 4段目. 先生と少女（x=260）。遠くの大きな街を指さす → 家の居間、少女の歌に気づかない家族 ----------
const DX = 260;
{ const g = box(40, 0.04, 24, mat('#7a9a5a')); g.position.set(DX, 0.02, -6); qs.add(g); for (let i = 0; i < 9; i++) { const h = 6 + R() * 10; const b = box(3, h, 3, mat(['#8a9ab8', '#a8b0c8', '#7a8aa8'][i % 3])); b.position.set(DX - 12 + i * 3.2, h / 2, -40); qs.add(b); } }
const TEACH4 = person(TEACH, DX - 0.7, -3.4, 0.4);
const RUBY4 = person(RUBY, DX + 0.6, -3.6, -0.3);
const LVX = DX + 30;
room(LVX, 10, 8, '#d8c8b0', '#8a6a4a', -5);
{ const sofa = box(3.6, 0.8, 1.2, mat('#6a5a8a')); sofa.position.set(LVX - 1.2, 0.4, -4); qs.add(sofa); const tv = box(1.6, 0.9, 0.08, gl('#5a7a9a')); tv.position.set(LVX - 1.2, 1.4, -0.6); qs.add(tv); }
const FAM4 = [DAD, MOM, BRO].map((o, i) => { const p = person(o, LVX - 2.2 + i * 1.0, -3.8, 0); sit(p, -0.1); return p; });
const RUBY4B = person(RUBY, LVX + 2.4, -2.6, -0.7);
const NOTES4 = [0, 1, 2, 3].map(() => note('#ffd060'));
const tCity = tag('都会の音楽大学を目指せと、勧められる', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tCity);
const tNever = tag('でも家族は、彼女の歌声を聞いたことがない', { size: 32, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tNever);

// ---------- 5段目. 2021（x=340）。夜の部屋のテレビ → 金色の汎用トロフィーと、拍手する観客 ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#c8d8e8')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#7a6a9a', pants: '#5a5a6a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#c8d8ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N21 = tag('2021', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N21);
const TRX = EX + 30;
room(TRX, 14, 9, '#2a1a2a', '#3a2a30', -5.5);
const CUP5 = new THREE.Group(); { const gold = new THREE.MeshStandardMaterial({ color: '#e6b450', metalness: 0.8, roughness: 0.25, emissive: '#3a2a08' });
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.25, 0.7, 20), gold); bowl.position.y = 1.2; CUP5.add(bowl); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.4, 10), gold); st.position.y = 0.7; CUP5.add(st);
  const bs = box(0.6, 0.2, 0.6, gold); bs.position.y = 0.45; CUP5.add(bs); for (const s of [-1, 1]) { const hd = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 16, Math.PI), gold); hd.position.set(s * 0.52, 1.25, 0); hd.rotation.z = s * -Math.PI / 2; CUP5.add(hd); } }
CUP5.position.set(TRX, 0.8, -3.6); qs.add(CUP5);
{ const ped = box(1.0, 1.2, 1.0, mat('#1a1a1a')); ped.position.set(TRX, 0.6, -3.6); qs.add(ped); }
const AUD5 = []; for (let i = 0; i < 8; i++) { const p = person(KID(i), TRX - 3.5 + i * 1.0, -0.4 + (i % 2) * 0.5, Math.PI); AUD5.push(p); }
const SP5 = new THREE.SpotLight('#fff0d0', 0, 12, 0.3, 0.5, 1); SP5.position.set(TRX, 6, -1); SP5.target.position.set(TRX, 1, -3.6); qs.add(SP5); qs.add(SP5.target);
const t2021 = tag('2021年の、アメリカ映画', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2021);
const tOscar = tag('アカデミー賞で、作品賞を受賞', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tOscar);

// ---------- 6段目. 決め手（x=420）。2つの国の色の札が並ぶ（文字なし）→ 手で話す両親と、そのあいだに立つ娘 ----------
const FX = 420;
room(FX, 10, 8, '#1a1e2a', '#22262e', -5);
const FLAG6 = [['#3a5ab8', '#f4f4f4', '#d83a3a'], ['#3a5ab8', '#f4f4f4', '#d83a3a']];
const BANDS6 = []; { const g1 = new THREE.Group(); ['#2a4aa8', '#f4f4f4', '#d83a3a'].forEach((c, i) => { const b = box(0.5, 1.2, 0.05, mat(c)); b.position.x = -0.5 + i * 0.5; g1.add(b); }); g1.position.set(FX - 1.2, 2.0, -3); qs.add(g1); BANDS6.push(g1);
  const arrow = box(0.6, 0.12, 0.05, mat('#e6b450')); arrow.position.set(FX, 2.0, -3); qs.add(arrow); BANDS6.push(arrow); const ah = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 4), mat('#e6b450')); ah.rotation.z = -Math.PI / 2; ah.position.set(FX + 0.38, 2.0, -3); qs.add(ah); BANDS6.push(ah);
  const g2 = new THREE.Group(); { const b = box(1.5, 1.2, 0.05, mat('#f4f4f4')); g2.add(b); for (let k = 0; k < 4; k++) { const st = box(1.5, 0.12, 0.06, mat('#d83a3a')); st.position.y = -0.5 + k * 0.32; g2.add(st); } const cn = box(0.6, 0.6, 0.07, mat('#2a3a7a')); cn.position.set(-0.45, 0.3, 0); g2.add(cn); } g2.position.set(FX + 1.4, 2.0, -3); qs.add(g2); BANDS6.push(g2); }
const L6 = new THREE.PointLight('#ffffff', 2, 8); L6.position.set(FX, 3, -1); qs.add(L6);
const HX = FX + 30;
{ const g = box(20, 0.04, 14, mat('#8a7a5a')); g.position.set(HX, 0.02, -6); qs.add(g); const sea = box(40, 0.05, 20, mat('#3a6a9a')); sea.position.set(HX, 0.01, -22); qs.add(sea); }
const DAD6 = person(DAD, HX - 1.2, -4, 0.3), MOM6 = person(MOM, HX + 1.2, -4, -0.3), RUBY6 = person(RUBY, HX, -4.4, 0);
const tRemake = tag('フランス映画「エール！」のリメイク', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tRemake);
const tCoda = tag('タイトルは、耳の聞こえない親に育てられた子ども', { size: 28, w: 1020, bg: '#e6b450', color: '#14161c', sx: 2.2 }); qs.add(tCoda);

// ---------- shots ----------
const ALL = [tDawn, tHelp, tTown, tOnly, tClub, tVoice, tCity, tNever, t2021, tOscar, tRemake, tCoda, Q1, N21, ...KNOCK2, ...NOTES3, ...NOTES4];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SP5.intensity = 0; }

function shotBoat(t, quiz = 0) { // 1段目 0〜9：夜明け前の海、漁船で働く女子高生。家族の仕事を、毎日手伝っている（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  S.aim(AX, -5); S.hemi.intensity = 0.8; S.key.intensity = 0.6; qs.background.set('#e8b8a0'); qs.fog.color.set('#e8b8a0');
  BOAT1.rotation.z = Math.sin(k * 1.4) * 0.03; BOAT1.position.y = Math.sin(k * 1.1) * 0.06;
  [RUBY1, DAD1, BRO1].forEach((p, i) => { p.position.y = 1.05 + BOAT1.position.y; p.userData.arms.forEach(a => a.rotation.x = -1.0 - Math.sin(k * 3 + i) * 0.4); });
  FISH1.forEach((f, i) => f.position.y = 1.4 + BOAT1.position.y + Math.abs(Math.sin(k * 5 + i)) * 0.1);
  if (k < 4.6) { const u = ease(clamp(k / 4.6)); look(AX + lerp(3.2, 2.6, u), lerp(3.2, 2.9, u), lerp(1.6, 0.6, u), AX + 0.2, 1.9, -3.4, 58); }
  else { const c = k - 4.6; const v = ease(clamp(c / 4.4)); look(AX + lerp(1.2, 0.9, v), lerp(2.6, 2.5, v), lerp(-0.8, -1.2, v), AX + 0.6, 2.4, -3.2, 54); }
  pin(Q1, 0.62, 3.4, -0.75); Q1.userData.pop(quiz ? 1 : (k > 2.6 && k < 4.6 ? (k - 2.6) / 0.3 : 0));
  pin(tDawn, 1.05); pin(tHelp, 1.05);
  if (!quiz) { tDawn.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tDawn.visible = false; tHelp.userData.pop((t - 4.7) / 0.35); }
  return qs;
}
function shotHome(t) { // 2段目 9〜17：主人公は、海の町に住む高校生。家族の中で、耳が聞こえるのは彼女だけ
  base(); lift(0);
  S.aim(BX, -3); S.hemi.intensity = 0.8; S.key.intensity = 0.6;
  FAM2.forEach((p, i) => { if (i < 3) signs(p, t + i, i === 0 ? 1 : 0.5); });
  if (t < 4.3) { signs(FAM2[3], t + 3, 0.6); FAM2[3].userData.head.rotation.y = 0;
    const u = ease(t / 4.3); look(BX + lerp(0.4, 0.2, u), lerp(3.4, 3.2, u), lerp(1.6, 1.0, u), BX, 0.9, -2.6, 58); }
  else { const c = t - 4.3; FAM2[3].userData.arms.forEach(a => a.rotation.set(0, 0, 0)); FAM2[3].userData.head.rotation.y = -1.0 * ease(clamp((c - 0.3) / 0.4));
    KNOCK2.forEach((s, i) => { s.position.set(BX - 4.6 + i * 0.25, 1.6, -1.4); s.userData.pop((c - 0.2 - i * 0.2) / 0.25); });
    const v = ease(clamp(c / 3.7)); look(BX + lerp(1.6, 1.4, v), lerp(1.6, 1.55, v), lerp(1.0, 0.6, v), BX + 0.2, 1.0, -1.8, 60); }
  pin(tTown, 1.05); pin(tOnly, 1.05);
  tTown.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tTown.visible = false; tOnly.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotChoir(t) { // 3段目 17〜25：新学期、合唱クラブに入ってみる。顧問の先生が、彼女の歌声に気づく
  base(); lift(0);
  S.aim(CX, -3); S.hemi.intensity = 1.0; S.key.intensity = 0.7;
  CHOIR3.forEach((p, i) => p.userData.head.rotation.x = -0.1 + Math.sin(t * 2 + i) * 0.04);
  if (t < 4.3) { RUBY3.userData.head.rotation.x = 0.25;
    const u = ease(t / 4.3); look(CX + lerp(0.6, 1.2, u), lerp(2.0, 1.9, u), lerp(3.2, 2.2, u), CX + 0.8, 1.4, -4, 60); }
  else { const c = t - 4.3; RUBY3.userData.head.rotation.x = -0.15;
    NOTES3.forEach((n, i) => { n.position.set(CX + 1.4 - i * 0.3 + Math.sin(c * 2 + i) * 0.1, 2.6 + i * 0.3 + c * 0.1, -3.2); n.userData.pop((c - 0.3 - i * 0.3) / 0.3); });
    TEACH3.userData.arms.forEach(a => a.rotation.x = -1.0 + 0.6 * ease(clamp((c - 1.0) / 0.4))); TEACH3.rotation.y = Math.PI * 0.8 + 1.1 * ease(clamp((c - 1.2) / 0.6));
    const v = ease(clamp(c / 3.7)); look(CX - lerp(3.0, 2.8, v), lerp(2.0, 1.9, v), lerp(1.8, 1.4, v), CX + 1.4, 1.4, -2.6, 58); }
  pin(tClub, 1.05); pin(tVoice, 1.05);
  tClub.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tClub.visible = false; tVoice.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDream(t) { // 4段目 25〜33：都会の音楽大学を目指せと、勧められる。でも家族は、彼女の歌声を聞いたことがない
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -4); S.hemi.intensity = 1.2; S.key.intensity = 1.0; qs.background.set('#bcd4ec'); qs.fog.color.set('#bcd4ec');
    TEACH4.userData.arms[1].rotation.set(-2.0 * ease(clamp((t - 0.6) / 0.5)), 0, 0); RUBY4.userData.head.rotation.y = 0.2;
    const u = ease(t / 4.3); look(DX + lerp(0.2, 0.0, u), lerp(1.8, 1.9, u), lerp(1.6, 0.6, u), DX, 2.4, -14, 58); }
  else { const c = t - 4.3; S.aim(LVX, -3); S.hemi.intensity = 0.8; S.key.intensity = 0.6;
    RUBY4B.userData.head.rotation.x = -0.2;
    NOTES4.forEach((n, i) => { n.position.set(LVX + 2.2 - i * 0.6 - c * 0.2, 2.4 + Math.sin(c * 3 + i) * 0.15, -2.6 - i * 0.2); n.userData.pop((c - 0.3 - i * 0.25) / 0.3); });
    FAM4.forEach((p, i) => p.userData.head.rotation.y = 0.0);
    const v = ease(clamp(c / 3.7)); look(LVX + lerp(-0.2, -0.4, v), lerp(2.2, 2.1, v), lerp(3.4, 2.8, v), LVX + 0.6, 1.2, -3.2, 62); }
  pin(tCity, 1.05); pin(tNever, 1.05);
  tCity.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tCity.visible = false; tNever.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2021年の、アメリカ映画。アカデミー賞で、作品賞を受賞
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.58 + Math.sin(t * 1.3) * 0.03, 0.3, 0.75 + Math.sin(t * 3.1) * 0.04);
    N21.position.set(EX, 1.3, -4.6); N21.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(TRX, -3); S.hemi.intensity = 0.3; S.key.intensity = 0.2; S.darken(0.85, '#06030a'); SP5.intensity = c > 0.3 ? 16 : 0;
    CUP5.rotation.y = c * 0.6;
    AUD5.forEach((p, i) => { const k = Math.sin(c * 14 + i) * 0.25; p.userData.arms[0].rotation.set(-1.4, 0, 0.3 + k); p.userData.arms[1].rotation.set(-1.4, 0, -0.3 - k); });
    const v = ease(clamp(c / 4.7)); look(TRX + lerp(0.6, 0.3, v), lerp(3.0, 2.9, v), lerp(1.6, 1.0, v), TRX, 1.9, -3.6, 58); }
  pin(t2021, 1.05); pin(tOscar, 1.05);
  t2021.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2021.visible = false; tOscar.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCoda(t) { // 6段目 42〜49（決め手）：フランス映画「エール！」のリメイク。タイトルは、耳の聞こえない親に育てられた子ども
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -3); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.6, '#04060c');
    BANDS6.forEach((b, i) => b.visible = t > 0.3 + i * 0.35);
    const u = ease(t / 3.4); look(FX + lerp(0.2, 0.1, u), lerp(2.0, 2.0, u), lerp(3.4, 2.8, u), FX + 0.1, 2.0, -3, 62); }
  else { const c = t - 3.4; S.aim(HX, -4); S.hemi.intensity = 1.1; S.key.intensity = 0.9; qs.background.set('#f0c8a0'); qs.fog.color.set('#f0c8a0');
    signs(DAD6, c * 1.1, 0.7); signs(MOM6, c * 1.1 + 1, 0.7); signs(RUBY6, c * 1.1 + 2, 0.5);
    const v = ease(clamp(c / 3.6)); look(HX + lerp(0.3, 0.1, v), lerp(1.7, 1.6, v), lerp(0.6, -0.4, v), HX, 1.4, -4.2, 60); }
  pin(tRemake, 1.05); pin(tCoda, 1.05);
  if (!late) tRemake.userData.pop((t - 0.3) / 0.35); else tCoda.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（夜明けの漁船に戻る）
  shotBoat(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotBoat(t, 0) },
  { a: 9, b: 17, f: shotHome },
  { a: 17, b: 25, f: shotChoir },
  { a: 25, b: 33, f: shotDream },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotCoda },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '夜明け前の海、<br>漁船で働く女子高生。'],
  [4.6, 9.0, '家族の仕事を、<br>毎日手伝っている。'],
  [9.2, 13.2, '主人公は、<br>海の町に住む高校生。'],
  [13.2, 17.0, '家族の中で、耳が<br>聞こえるのは彼女だけ。'],
  [17.2, 21.0, '新学期、<br>合唱クラブに入ってみる。'],
  [21.0, 25.0, '顧問の先生が、<br>彼女の歌声に気づく。'],
  [25.2, 29.0, '都会の音楽大学を<br>目指せと、勧められる。'],
  [29.0, 33.0, 'でも家族は、彼女の<br>歌声を聞いたことがない。'],
  [33.2, 37.4, '2021年の、<br>アメリカ映画。'],
  [37.4, 41.8, 'アカデミー賞で、<br>作品賞を受賞。'],
  [42.2, 45.6, 'フランス映画<br>「エール！」のリメイク。'],
  [45.6, 49.0, 'タイトルは、耳の聞こえない<br>親に育てられた子ども。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>コーダ あいのうた。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q258', v2: true, answer: 'コーダ あいのうた',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 25810,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.3, 'whoosh'], [4.8, 'whoosh'], [9.0, 'whoosh'], [13.4, 'whoosh'], [13.8, 'bubble'], [17.0, 'whoosh'], [21.4, 'whoosh'], [21.8, 'bubble'], [25.0, 'whoosh'], [29.4, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.6, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'コーダ あいのうた': 'コーダ あいのうた', '夜明け前の海': 'よあけまえのうみ', '漁船で働く女子高生': 'ぎょせんではたらくじょしこうせい', '家族の仕事': 'かぞくのしごと', '毎日手伝っている': 'まいにちてつだっている', '主人公': 'しゅじんこう', '海の町に住む高校生': 'うみのまちにすむこうこうせい', '家族の中で': 'かぞくのなかで', '耳が': 'みみが', '聞こえるのは彼女だけ': 'きこえるのはかのじょだけ', '新学期': 'しんがっき', '合唱クラブに入ってみる': 'がっしょうクラブにはいってみる', '顧問の先生': 'こもんのせんせい', '彼女の歌声に気づく': 'かのじょのうたごえにきづく', '都会の音楽大学': 'とかいのおんがくだいがく', '目指せと、勧められる': 'めざせと、すすめられる', 'でも家族は': 'でもかぞくは', '彼女の': 'かのじょの', '歌声を聞いたことがない': 'うたごえをきいたことがない', '2021年': 'にせんにじゅういちねん', 'アメリカ映画': 'アメリカえいが', 'アカデミー賞': 'アカデミーしょう', '作品賞を受賞': 'さくひんしょうをじゅしょう', 'フランス映画': 'フランスえいが', '「エール！」': 'エール', '耳の聞こえない': 'みみのきこえない', '親に育てられた子ども': 'おやにそだてられたこども', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n夜明け前の海、漁船で働く女子高生。家族の仕事を、毎日手伝っている。主人公は、海の町に住む高校生。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'U-NEXT', 'Hulu', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'コーダ<br>あいのうた', info: 'U-NEXT・Hulu｜映画・112分', answerSize: 128 });
