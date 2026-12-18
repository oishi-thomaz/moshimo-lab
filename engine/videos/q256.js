import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #256 永遠の0（映画・日本・2013年12月21日公開・144分。Prime Video・Netflix で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/yong-yuan-no0（定額：Amazon Prime Video・Netflix・U-NEXT）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/54393/vod（Prime Video・U-NEXT・Lemino・Netflix 見放題）で2026/12/18確認。
//   Filmarks 3.9・レビュー149,304件 filmarks.com/movies/54393（144分））
// 確かめた事実（2026/12/18）：
//   ・eiga.com/movie/58291 永遠の0：百田尚樹の同名ベストセラー小説を、岡田准一主演、山崎貴監督で映画化。司法試験に落ち続け、人生の目標を失いかけた青年・佐伯健太郎と、
//     フリーライターの姉・慶子は、実の祖父だと思っていた賢一郎とは血のつながりがなく、本当の祖父は太平洋戦争で特攻により戦死した宮部久蔵という人物であることを知る。
//     久蔵について調べ始めた2人は、祖父が凄腕のパイロットであり、生きることに強く執着した人物であったことを知る。元戦友たちの証言から祖父の実像が明らかになっていく。
//     2013年製作／144分／日本。劇場公開日 2013年12月21日。第38回日本アカデミー賞 最優秀作品賞
//   ・Filmarks の作品ページのあらすじ：ゼロ戦を操るパイロットは宮部久蔵。天才的な操縦技術を持ちながら、生還することにのみ執着し、仲間から『臆病者』と罵られた男だった
// 構成（ヒント6段）：1 家族が集まった日、知らされた秘密・本当のおじいちゃんは、別の人だった → 2 主人公は、司法試験に落ち続ける青年・姉といっしょに、その祖父を調べ始める
//   → 3 話を聞きに行くと、年老いた元兵士は・あいつは臆病者だった、と言う → 4 腕は一流のパイロットなのに・生きて帰ることに、こだわり続けた男
//   → 5 2013年の、日本映画・主演は、岡田准一 → 6 決め手：祖父が乗っていたのは、あの戦闘機・原作は、百田尚樹のベストセラー
// 結末（祖父の最後の出撃の理由・今の祖父との関係）は言わない。人物の名前・地名は字幕・札・小物に出さない（写真・本・機体は文字や印なし）。
//   俳優の顔・ポスター・ロゴ・有名な場面の構図（空母への突入）は使わない。人と飛行機は汎用の3D、国旗や日の丸も出さない
const S = quizStage({ bg: '#c8c0b0', floor: '#d8d0c0', fogNear: 30, fogFar: 140 });
const qs = S.scene;
const R = rng(25610);

const KEN = { skin: '#f0c8a8', hair: '#2a1e18', shirt: '#2a2a30', pants: '#2a2a30', tie: true };
const SIS = { skin: '#f4d0b8', hair: '#3a2418', shirt: '#2a2a30', pants: '#2a2a30', long: true, skirt: true };
const OLD = { skin: '#e0b898', hair: '#d8d8d8', shirt: '#2a2a30', pants: '#2a2a30' };
const MOM = { skin: '#f0c8a8', hair: '#2a1e18', shirt: '#2a2a30', pants: '#2a2a30', long: true, skirt: true };
const VET = { skin: '#d8a888', hair: '#e8e8e8', shirt: '#6a6a5a', pants: '#4a4a40', bald: true };
const PILOT = { skin: '#e8c0a0', hair: '#1a1410', shirt: '#6a5a3a', pants: '#5a4a30' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function kneel(p) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = -0.62; }
function room(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 5, 0.2, mat(wall)); bw.position.set(x, 2.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.2, 5, d, mat(wall)); sw.position.set(x + s * w / 2, 2.5, zBack + d / 2); qs.add(sw); } }
function tatami(x, z, w, d) { for (let i = 0; i < w / 2; i++) for (let j = 0; j < d / 2; j++) { const t = box(1.96, 0.05, 1.96, mat((i + j) % 2 ? '#b8b070' : '#c0b878')); t.position.set(x - w / 2 + 1 + i * 2, 0.05, z + 1 + j * 2); qs.add(t); } }
// 文字も印もない写真立て
function frame(col = '#b8a888') { const g = new THREE.Group(); const f = box(0.5, 0.64, 0.04, mat('#3a2a1a')); g.add(f); const ph = box(0.42, 0.56, 0.01, gl(col)); ph.position.z = 0.025; g.add(ph);
  const sh = box(0.16, 0.24, 0.005, gl('#6a5a48')); sh.position.set(0, -0.06, 0.032); g.add(sh); const hd = new THREE.Mesh(new THREE.CircleGeometry(0.07, 14), gl('#6a5a48')); hd.position.set(0, 0.11, 0.033); g.add(hd); qs.add(g); return g; }
// 汎用のプロペラ戦闘機（印なし。前が +x）
function plane(col = '#7a8a6a') { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.16, 4.2, 12), mat(col)); body.rotation.z = Math.PI / 2; g.add(body);
  const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.3, 12), mat('#2a2a2a')); nose.rotation.z = Math.PI / 2; nose.position.x = 2.1; g.add(nose);
  const wing = box(1.1, 0.06, 5.6, mat(col)); wing.position.set(0.5, -0.12, 0); g.add(wing); const tw = box(0.5, 0.05, 1.6, mat(col)); tw.position.set(-1.9, 0.05, 0); g.add(tw); const fin = box(0.5, 0.7, 0.05, mat(col)); fin.position.set(-1.9, 0.38, 0); g.add(fin);
  const can = box(0.8, 0.28, 0.36, gl('#a8c8d8', 0.8)); can.position.set(0.3, 0.32, 0); g.add(can);
  const prop = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = box(0.04, 1.3, 0.12, mat('#1a1a1a')); b.position.y = 0.0; b.rotation.x = i * 2.09; prop.add(b); } prop.position.x = 2.28; g.add(prop); g.userData.prop = prop;
  qs.add(g); return g; }

// ---------- 1段目. 黒い服の家族が集まった和室（x=20）。老人が話し、ふすまの前に伏せた写真立て → 古い写真立てのアップ ----------
const AX = 20;
room(AX, 10, 8, '#e8dcc0', '#b8b070', -5);
tatami(AX, -5, 10, 8);
{ const tb = box(2.4, 0.34, 1.2, mat('#5a3a24')); tb.position.set(AX, 0.2, -2.4); qs.add(tb); for (let i = 0; i < 4; i++) { const fs = box(1.2, 2.8, 0.05, mat('#f0e8d8')); fs.position.set(AX - 1.8 + i * 1.22, 1.45, -4.85); qs.add(fs); } }
const OLD1 = person(OLD, AX, -3.6, 0); kneel(OLD1);
const FAM1 = [[KEN, -1.6, -2.4, Math.PI / 2], [SIS, -1.6, -1.4, Math.PI / 2], [MOM, 1.6, -1.6, -Math.PI / 2]].map(([o, x, z, r]) => { const p = person(o, AX + x, z, r); kneel(p); return p; });
const PH1 = frame('#b8a888'); PH1.position.set(AX + 0.3, 0.5, -2.4); PH1.rotation.x = -1.3;
const PHX = AX + 30;
room(PHX, 6, 6, '#e8dcc0', '#5a3a24', -3);
const PH1B = frame('#c8b898'); PH1B.position.set(PHX, 1.4, -2.4); PH1B.scale.setScalar(1.6);
const L1 = new THREE.PointLight('#ffe0b0', 2.0, 6); L1.position.set(PHX, 2.2, -0.6); qs.add(L1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tSecret = tag('家族が集まった日、知らされた秘密', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tSecret);
const tReal = tag('本当のおじいちゃんは、別の人だった', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tReal);

// ---------- 2段目. 夜の小さな部屋（x=100）。分厚い本の山に、うなだれる青年 → 昼の道を、姉と歩きながらノートを開く ----------
const BX = 100;
room(BX, 8, 7, '#d8d0c0', '#8a7058', -4.5);
{ const desk = box(2.4, 0.08, 1.0, mat('#7a5a3a')); desk.position.set(BX, 0.82, -3.2); qs.add(desk); for (const s of [-1, 1]) { const lg = box(0.08, 0.8, 0.9, mat('#5a3a24')); lg.position.set(BX + s * 1.1, 0.4, -3.2); qs.add(lg); } }
const BOOKS2 = []; for (let i = 0; i < 9; i++) { const b = box(0.5, 0.12, 0.36, mat(['#3a4a6a', '#6a3a3a', '#3a5a4a', '#5a5a5a'][i % 4])); b.position.set(BX - 0.8 + (i % 3) * 0.06, 0.92 + Math.floor(i / 1) * 0.0 + i * 0.12, -3.3); if (i > 5) b.position.set(BX + 0.8, 0.92 + (i - 6) * 0.12, -3.3); qs.add(b); BOOKS2.push(b); }
const KEN2 = person({ ...KEN, shirt: '#8a9aa8', tie: false }, BX, -2.3, Math.PI); sit(KEN2);
const L2 = new THREE.PointLight('#ffe8c0', 2.4, 6); L2.position.set(BX, 2.4, -2.6); qs.add(L2);
const RX = BX + 30;
{ const g = box(40, 0.04, 20, mat('#a8a8a0')); g.position.set(RX, 0.02, -6); qs.add(g); for (let i = 0; i < 8; i++) { const tr = new THREE.Mesh(new THREE.SphereGeometry(1.2, 10, 8), mat('#6a8a5a')); tr.position.set(RX - 14 + i * 4, 2.6, -10); qs.add(tr); const tk = box(0.2, 2, 0.2, mat('#5a4030')); tk.position.set(RX - 14 + i * 4, 1, -10); qs.add(tk); } }
const KEN2B = person({ ...KEN, shirt: '#8a9aa8', tie: false }, RX - 0.5, -4, 0.2);
const SIS2 = person({ ...SIS, shirt: '#c87a5a', pants: '#3a3a4a' }, RX + 0.5, -4, -0.2);
const NOTE2 = box(0.3, 0.02, 0.22, mat('#f4f0e4')); qs.add(NOTE2);
const tKen = tag('主人公は、司法試験に落ち続ける青年', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tKen);
const tSis = tag('姉といっしょに、その祖父を調べ始める', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tSis);

// ---------- 3段目. 古い家の縁側（x=180）。年老いた元兵士の前に座る姉弟 → 目を伏せて首をふる元兵士のアップ ----------
const CX = 180;
room(CX, 10, 8, '#c8b898', '#a88a5a', -5);
{ const tb = box(1.6, 0.4, 1.0, mat('#5a3a24')); tb.position.set(CX, 0.2, -2.4); qs.add(tb); const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.1, 10), mat('#e8e0d0')); cup.position.set(CX + 0.3, 0.45, -2.4); qs.add(cup);
  const gd = box(10, 0.04, 6, mat('#6a8a4a')); gd.position.set(CX, 0.02, 4); qs.add(gd); }
const VET3 = person(VET, CX, -3.4, 0); kneel(VET3);
const PAIR3 = [person({ ...KEN, shirt: '#2a2a30' }, CX - 0.5, -1.3, Math.PI), person({ ...SIS, shirt: '#5a4a5a' }, CX + 0.5, -1.3, Math.PI)]; PAIR3.forEach(kneel);
const tVisit = tag('話を聞きに行くと、年老いた元兵士は', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tVisit);
const tCow = tag('あいつは臆病者だった、と言う', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tCow);

// ---------- 4段目. 昔の飛行場（x=260）。夕焼けの中、並んだ戦闘機と若いパイロット → 机で、小さな写真を見つめるパイロット ----------
const DX = 260;
{ const g = box(60, 0.04, 30, mat('#b8a888')); g.position.set(DX, 0.02, -8); qs.add(g); const sun = new THREE.Mesh(new THREE.CircleGeometry(2.6, 28), gl('#ffc880')); sun.position.set(DX, 3.6, -42); qs.add(sun);
  for (let i = 0; i < 3; i++) { const t = box(5, 3, 4, mat('#6a5a48')); t.position.set(DX - 12 + i * 12, 1.5, -18); qs.add(t); } }
const PLANES4 = [-6, 0, 6].map(x => { const p = plane(); p.position.set(DX + x, 1.0, -9); p.rotation.y = Math.PI / 2; return p; });
const PIL4 = person(PILOT, DX + 1.2, -4.6, 0.3);
const HELM = box(0.46, 0.2, 0.44, mat('#5a4a30')); HELM.position.y = 0.48; PIL4.userData.head.add(HELM);
const MATES4 = [0, 1].map(i => { const p = person({ ...PILOT, shirt: '#5e5034' }, DX - 2.6 - i * 1.0, -5.4, 0.6); return p; });
const TX = DX + 30;
room(TX, 6, 6, '#6a5a48', '#4a3e30', -3.5);
{ const tb = box(2.0, 0.08, 1.0, mat('#7a5a3a')); tb.position.set(TX, 0.8, -1.8); qs.add(tb); }
const PIL4B = person(PILOT, TX, -2.6, 0); sit(PIL4B);
const PH4 = frame('#d8c8a8'); PH4.scale.setScalar(0.4);
const L4 = new THREE.PointLight('#ffc880', 2.6, 5); L4.position.set(TX + 0.6, 1.8, -1.0); qs.add(L4);
const tAce = tag('腕は一流のパイロットなのに', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tAce);
const tLive = tag('生きて帰ることに、こだわり続けた男', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tLive);

// ---------- 5段目. 2013（x=340）。夜の部屋のテレビ → 舞台のスポットライトに立つひとりの男 ----------
const EX = 340;
room(EX, 10, 8, '#d8ccb8', '#6a5040', -5.4);
{ const tvb = box(2.4, 0.5, 0.6, mat('#3a3030')); tvb.position.set(EX, 0.25, -4.8); qs.add(tvb); }
const TV5 = box(2.2, 1.3, 0.08, gl('#c8d8e8')); TV5.position.set(EX, 1.25, -4.9); qs.add(TV5);
const VIEW5 = person({ skin: '#e8c0a0', hair: '#3a2a20', shirt: '#7a6a9a', pants: '#5a5a6a' }, EX, -1.4, Math.PI); sit(VIEW5);
const L5 = new THREE.PointLight('#c8d8ff', 2.2, 7); L5.position.set(EX, 1.3, -3.8); qs.add(L5);
const N13 = tag('2013', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N13);
const STX = EX + 30;
room(STX, 12, 8, '#1a1a24', '#2a2226', -5);
{ const st = box(8, 0.5, 4, mat('#4a3a30')); st.position.set(STX, 0.25, -3); qs.add(st); }
const ACT5 = person({ skin: '#e8c0a0', hair: '#1a1410', shirt: '#2a2a34', pants: '#2a2a34' }, STX, -3, 0, 0.5);
const SP5 = new THREE.SpotLight('#fff0d0', 0, 12, 0.32, 0.5, 1); SP5.position.set(STX, 6, -0.5); SP5.target.position.set(STX, 0.5, -3); qs.add(SP5); qs.add(SP5.target);
const t2013 = tag('2013年の、日本映画', { size: 46, w: 880, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(t2013);
const tOkada = tag('主演は、岡田准一', { size: 48, w: 860, bg: '#e24050', sx: 1.9 }); qs.add(tOkada);

// ---------- 6段目. 決め手（x=440）。雲の上を飛ぶ1機の戦闘機 → 机の上の、分厚い1冊の本（表紙は無地） ----------
const FX = 440;
const CLOUDS6 = []; for (let i = 0; i < 26; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1.4 + R() * 1.6, 10, 8), gl('#ffffff', 0.92)); c.position.set(FX - 30 + R() * 60, -2 - R() * 2, -6 - R() * 26); c.scale.y = 0.45; qs.add(c); CLOUDS6.push(c); }
const SEA6 = box(140, 0.05, 80, mat('#4a7aa8')); SEA6.position.set(FX, -8, -20); qs.add(SEA6);
const PL6 = plane('#7a8a6a');
const BKX = FX + 50;
room(BKX, 8, 6, '#d8ccb8', '#7a5a40', -4);
{ const desk = box(3, 0.08, 1.4, mat('#6a4a30')); desk.position.set(BKX, 0.82, -2.4); qs.add(desk); }
const BOOK6 = new THREE.Group(); { const c = box(0.9, 0.22, 1.25, mat('#2a3a5a')); BOOK6.add(c); const pg = box(0.86, 0.18, 1.2, mat('#f4f0e4')); pg.position.x = 0.03; BOOK6.add(pg); } BOOK6.position.set(BKX, 0.97, -2.4); qs.add(BOOK6);
const L6 = new THREE.PointLight('#ffe0b0', 2.6, 6); L6.position.set(BKX, 2.4, -1.4); qs.add(L6);
const tPlane = tag('祖父が乗っていたのは、あの戦闘機', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tPlane);
const tNovel = tag('原作は、百田尚樹のベストセラー', { size: 38, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tNovel);

// ---------- shots ----------
const ALL = [tSecret, tReal, tKen, tSis, tVisit, tCow, tAce, tLive, t2013, tOkada, tPlane, tNovel, Q1, N13];
function base() { S.reset(); ALL.forEach(x => x.visible = false); SP5.intensity = 0; }
function hold(p, obj, arm = 1, off = [0, -0.62, 0.12]) { p.updateMatrixWorld(); const a = p.userData.arms[arm]; a.updateMatrixWorld(); obj.position.copy(new THREE.Vector3(...off).applyMatrix4(a.matrixWorld)); }

function shotSecret(t, quiz = 0) { // 1段目 0〜9：家族が集まった日、知らされた秘密。本当のおじいちゃんは、別の人だった（0秒目がサムネ）
  base(); lift(0);
  const k = quiz ? 3.0 : t;
  if (k < 4.6) { S.aim(AX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.6;
    OLD1.userData.head.rotation.x = 0.35; OLD1.userData.arms[1].rotation.x = -0.6 - Math.sin(k * 2) * 0.1;
    FAM1.forEach((p, i) => { p.userData.head.rotation.x = 0.15; p.userData.head.rotation.y = i === 2 ? 0.3 : -0.3; });
    FAM1[0].userData.head.rotation.x = -0.1 * ease(clamp((k - 2.2) / 0.6));
    const u = ease(clamp(k / 4.6)); look(AX + lerp(-2.6, -2.2, u), lerp(2.6, 2.4, u), lerp(2.2, 1.4, u), AX, 0.7, -2.8, 58); }
  else { const c = k - 4.6; S.aim(PHX, -2); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.4, '#1a1410');
    PH1B.rotation.y = Math.sin(c * 0.5) * 0.08;
    const v = ease(clamp(c / 4.4)); look(PHX + lerp(0.3, 0.1, v), lerp(1.6, 1.5, v), lerp(0.4, -0.6, v), PHX, 1.35, -2.4, 54); }
  pin(Q1, 0.62, 3.4, 0.75); Q1.userData.pop(quiz ? 1 : (k > 2.6 && k < 4.6 ? (k - 2.6) / 0.3 : 0));
  pin(tSecret, 1.05); pin(tReal, 1.05);
  if (!quiz) { tSecret.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tSecret.visible = false; tReal.userData.pop((t - 4.7) / 0.35); }
  return qs;
}
function shotKen(t) { // 2段目 9〜17：主人公は、司法試験に落ち続ける青年。姉といっしょに、その祖父を調べ始める
  base(); lift(0);
  if (t < 4.3) { S.aim(BX, -3); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.7, '#08080c');
    KEN2.userData.head.rotation.x = 0.5 + Math.sin(t) * 0.05; KEN2.userData.arms.forEach(a => a.rotation.x = -1.2);
    const u = ease(t / 4.3); look(BX + lerp(1.2, 1.0, u), lerp(2.0, 1.9, u), lerp(-4.1, -4.2, u), BX, 1.0, -2.2, 62); }
  else { const c = t - 4.3; S.aim(RX, -4); S.hemi.intensity = 1.2; S.key.intensity = 1.0; qs.background.set('#d8e4ec'); qs.fog.color.set('#d8e4ec');
    [KEN2B, SIS2].forEach((p, i) => { p.position.z = -4 + c * 0.5; poseWalk(p, c * 5 + i, 0.6); });
    SIS2.userData.arms[1].rotation.x = -1.2; hold(SIS2, NOTE2, 1, [0, -0.64, 0.14]);
    const v = ease(clamp(c / 3.7)); look(RX + lerp(0.8, 0.5, v), lerp(1.8, 1.7, v), lerp(0.8, 0.4, v) + c * 0.5, RX, 1.4, -4 + c * 0.5, 58); }
  pin(tKen, 1.05); pin(tSis, 1.05);
  tKen.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tKen.visible = false; tSis.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotVet(t) { // 3段目 17〜25：話を聞きに行くと、年老いた元兵士は、あいつは臆病者だった、と言う
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -3); S.hemi.intensity = 0.9; S.key.intensity = 0.7;
    VET3.userData.head.rotation.x = 0.1; VET3.userData.arms[0].rotation.x = -0.5;
    const u = ease(t / 4.3); look(CX + lerp(2.6, 2.3, u), lerp(1.5, 1.4, u), lerp(-0.6, -1.0, u), CX - 0.2, 0.9, -3.0, 56); }
  else { const c = t - 4.3; S.aim(CX, -3); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.3, '#1a1410');
    VET3.userData.head.rotation.y = Math.sin(c * 4) * 0.3 * clamp(c / 0.6); VET3.userData.head.rotation.x = 0.25;
    const v = ease(clamp(c / 3.7)); look(CX + lerp(0.15, 0.05, v), lerp(1.3, 1.25, v), lerp(-1.7, -1.85, v), CX, 1.0, -3.4, 64); }
  pin(tVisit, 1.05); pin(tCow, 1.05);
  tVisit.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tVisit.visible = false; tCow.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotPilot(t) { // 4段目 25〜33：腕は一流のパイロットなのに、生きて帰ることに、こだわり続けた男
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -6); S.hemi.intensity = 0.9; S.key.intensity = 0.8; qs.background.set('#f0b888'); qs.fog.color.set('#f0b888');
    PLANES4.forEach(p => p.userData.prop.rotation.x = t * 0.4);
    MATES4.forEach(p => p.userData.head.rotation.y = 0.4);
    const u = ease(t / 4.3); look(DX + lerp(3.4, 3.0, u), lerp(1.8, 1.7, u), lerp(-0.2, -1.0, u), DX + 0.4, 1.6, -6, 58); }
  else { const c = t - 4.3; S.aim(TX, -2); S.hemi.intensity = 0.3; S.key.intensity = 0.2; S.darken(0.75, '#0a0806');
    PIL4B.userData.arms.forEach(a => a.rotation.x = -1.1); hold(PIL4B, PH4, 1, [-0.1, -0.66, 0.1]); PH4.rotation.set(-0.4, 0, 0); PIL4B.userData.head.rotation.x = 0.45;
    const v = ease(clamp(c / 3.7)); look(TX + lerp(1.0, 0.8, v), lerp(1.9, 1.8, v), lerp(-0.2, -0.8, v), TX, 0.95, -2.3, 58); }
  pin(tAce, 1.05); pin(tLive, 1.05);
  tAce.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tAce.visible = false; tLive.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2013年の、日本映画。主演は、岡田准一
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.85, '#04060c');
    TV5.material.color.setHSL(0.58 + Math.sin(t * 1.3) * 0.03, 0.3, 0.75 + Math.sin(t * 3.1) * 0.04);
    N13.position.set(EX, 1.3, -4.6); N13.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(1.2, 0.8, u), lerp(1.9, 1.8, u), lerp(1.6, 0.8, u), EX, 1.1, -4.6, 58); }
  else { const c = t - 4.3; S.aim(STX, -3); S.hemi.intensity = 0.25; S.key.intensity = 0.15; S.darken(0.9, '#040306'); SP5.intensity = c > 0.4 ? 14 : 0;
    ACT5.userData.head.rotation.x = -0.1;
    const v = ease(clamp(c / 4.7)); look(STX + lerp(0.3, 0.1, v), lerp(2.0, 1.95, v), lerp(2.6, 1.6, v), STX, 1.8, -3, 58); }
  pin(t2013, 1.05); pin(tOkada, 1.05);
  t2013.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2013.visible = false; tOkada.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotZero(t) { // 6段目 42〜49（決め手）：祖父が乗っていたのは、あの戦闘機。原作は、百田尚樹のベストセラー
  base(); lift(0);
  const late = t > 3.4;
  if (!late) { S.aim(FX, -8); S.hemi.intensity = 1.3; S.key.intensity = 1.0; qs.background.set('#9cc4e4'); qs.fog.color.set('#9cc4e4');
    PL6.position.set(FX - 3 + t * 2.4, 0.6 + Math.sin(t * 1.4) * 0.2, -8); PL6.rotation.set(Math.sin(t) * 0.12, 0, 0); PL6.userData.prop.rotation.x = t * 40;
    CLOUDS6.forEach((c, i) => c.position.x += 0);
    const u = ease(t / 3.4); look(FX - 3 + t * 2.4 - lerp(3.4, 2.8, u), lerp(1.8, 1.4, u), lerp(-1.6, -2.6, u), FX - 2 + t * 2.4, 0.6, -8, 58); }
  else { const c = t - 3.4; S.aim(BKX, -2); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.6, '#0a0806');
    BOOK6.rotation.y = 0.3 + c * 0.05;
    const v = ease(clamp(c / 3.6)); look(BKX + lerp(0.6, 0.4, v), lerp(2.3, 2.0, v), lerp(-0.4, -1.0, v), BKX, 0.95, -2.4, 54); }
  pin(tPlane, 1.05); pin(tNovel, 1.05);
  if (!late) tPlane.userData.pop((t - 0.3) / 0.35); else tNovel.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（家族の和室に戻る）
  shotSecret(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotSecret(t, 0) },
  { a: 9, b: 17, f: shotKen },
  { a: 17, b: 25, f: shotVet },
  { a: 25, b: 33, f: shotPilot },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotZero },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.6, 4.6, '家族が集まった日、<br>知らされた秘密。'],
  [4.6, 9.0, '本当のおじいちゃんは、<br>別の人だった。'],
  [9.2, 13.2, '主人公は、司法試験に<br>落ち続ける青年。'],
  [13.2, 17.0, '姉といっしょに、<br>その祖父を調べ始める。'],
  [17.2, 21.0, '話を聞きに行くと、<br>年老いた元兵士は、'],
  [21.0, 25.0, 'あいつは臆病者だった、<br>と言う。'],
  [25.2, 29.0, '腕は一流の<br>パイロットなのに、'],
  [29.0, 33.0, '生きて帰ることに、<br>こだわり続けた男。'],
  [33.2, 37.4, '2013年の、<br>日本映画。'],
  [37.4, 41.8, '主演は、<br>岡田准一。'],
  [42.2, 45.6, '祖父が乗っていたのは、<br>あの戦闘機。'],
  [45.6, 49.0, '原作は、百田尚樹の<br>ベストセラー。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>永遠の0。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q256', v2: true, answer: '永遠の0',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'emotional', seed: 25610,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 4.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.4, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.3, 'whoosh'], [4.8, 'whoosh'], [9.0, 'whoosh'], [13.4, 'whoosh'], [17.0, 'whoosh'], [21.4, 'whoosh'], [22.0, 'meter', 0.3], [25.0, 'whoosh'], [29.4, 'whoosh'], [33.0, 'whoosh'], [34.2, 'bubble'], [37.6, 'whoosh'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '永遠の0': 'えいえんのゼロ', '家族が集まった日': 'かぞくがあつまったひ', '知らされた秘密': 'しらされたひみつ', '本当のおじいちゃん': 'ほんとうのおじいちゃん', '別の人': 'べつのひと', '主人公': 'しゅじんこう', '司法試験': 'しほうしけん', '落ち続ける青年': 'おちつづけるせいねん', '姉': 'あね', '祖父': 'そふ', '調べ始める': 'しらべはじめる', '話を聞きに行く': 'はなしをききにいく', '年老いた元兵士': 'としおいたもとへいし', '臆病者': 'おくびょうもの', '言う': 'いう', '腕は一流': 'うではいちりゅう', '生きて帰る': 'いきてかえる', 'こだわり続けた男': 'こだわりつづけたおとこ', '2013年': 'にせんじゅうさんねん', '日本映画': 'にほんえいが', '主演': 'しゅえん', '岡田准一': 'おかだじゅんいち', '乗っていた': 'のっていた', '戦闘機': 'せんとうき', '原作': 'げんさく', '百田尚樹': 'ひゃくたなおき', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n家族が集まった日、知らされた秘密。本当のおじいちゃんは、別の人だった。主人公は、司法試験に落ち続ける青年。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', 'Netflix', '映画好き', '邦画'],
  },
});
applyQuizCards({ answer: '永遠の0', info: 'Prime Video・Netflix｜映画・144分', answerSize: 140 });
