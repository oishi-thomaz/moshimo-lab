import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #171 スパイダーマン：ホームカミング（映画・アメリカ・2017年製作・133分。Netflix・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/supaidaman-homukamingu（サブスクリプション：Netflix・Hulu・Disney Plus ほか。
//   Prime Video は「終了まであと10日」、U-NEXT は「終了まであと29日」の表示があったので info には入れない）で2026/12/01確認。
//   Filmarks 3.9・レビュー196,043件 filmarks.com/movies/62932）
// 確かめた事実（2026/12/01）：
//   ・映画.com eiga.com/movie/82383 ：2017年製作／133分／アメリカ。3度目の映画化となる新たな作品で、同じマーベルコミック原作の作品同士で
//     世界観を共有している「マーベル・シネマティック・ユニバース」に参戦。ベルリンでのアベンジャーズ同士の戦いに参加し、
//     キャプテン・アメリカのシールドを奪ったことに興奮する15歳の高校生は、ニューヨークに戻ったあとも、トニー・スタークからもらった
//     特製スーツを駆使し、放課後の部活のノリで街を救う活動にいそしんでいた。トニー・スタークに恨みを抱く謎の敵が出現。
//     ヒーローとして認めてもらい、アベンジャーズの仲間入りをしたい主人公は、トニーの忠告を無視してひとりで戦いに挑む
//   ・JustWatch のあらすじ：まだ若い彼の才能に気付いたアイアンマンことトニー・スタークは、彼を真のヒーローとして育てようとする
// 構成（ヒント6段）：1 放課後の路地裏、高校生がカバンをかくす・ここから先は、だれにも内緒 → 2 主人公は、15歳の高校生・あこがれの大人から、特製のスーツをもらった
//   → 3 放課後は、部活みたいなノリで街を救う・ほんとうのヒーローとして、認められたい → 4 あこがれの大人をうらむ、謎の敵が現れる・忠告を無視して、ひとりで立ち向かう
//   → 5 2017年の、アメリカ映画・3度目の映画化、ヒーローの世界がつながるシリーズ → 6 決め手：前の戦いで、盾をうばって大はしゃぎ・育ててくれるのは、鉄のスーツのヒーロー
// 結末・敵の正体は言わない。登場人物・ヒーローの名前・地名は出さない。俳優の顔・ポスター・ロゴ・スーツの柄は使わない。有名な場面の構図
//   （逆さまのキス・フェリーが割れる・エレベーターの救出など）はなぞらない。人は汎用の3D
const S = quizStage({ bg: '#1a2232', floor: '#2e3038', fogNear: 40, fogFar: 150 });
const qs = S.scene;
const R = rng(17110);

const KID = { skin: '#f1c9a5', hair: '#4a3020', shirt: '#3a5a8a', pants: '#3a3a48', scale: 0.92 };
const MENTOR = { skin: '#e8c09a', hair: '#2a2018', shirt: '#2a2a34', pants: '#2a2a34', tie: true };
const PASS = [{ skin: '#f1c9a5', hair: '#2a2018', shirt: '#8a4a3a', pants: '#3a3a40' }, { skin: '#c8956a', hair: '#1a1410', shirt: '#4a7a5a', pants: '#2a2a34', long: true, skirt: true }, { skin: '#f4d3b5', hair: '#c8a060', shirt: '#6a5a8a', pants: '#3a3a40', long: true }, { skin: '#e0b08a', hair: '#3a2a1a', shirt: '#8a8a94', pants: '#2a2a34' }];
const FOE = { skin: '#2a2a30', hair: '#1a1a1e', shirt: '#3a3a40', pants: '#26262c', bald: true, scale: 1.1 };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function backpack(c = '#c84a3a') { const g = new THREE.Group(); const b = box(0.4, 0.5, 0.2, mat(c)); g.add(b); const p = box(0.3, 0.2, 0.06, mat('#2a2a30')); p.position.set(0, -0.08, 0.12); g.add(p); for (const s of [-1, 1]) { const st = box(0.05, 0.42, 0.04, mat('#2a2a30')); st.position.set(s * 0.12, 0, -0.12); g.add(st); } return g; }
function building(x, z, w, h, d, col, lit = 0.3) { const g = new THREE.Group(); const b = box(w, h, d, mat(col)); b.position.y = h / 2; g.add(b);
  const nx = Math.max(1, Math.floor(w / 1.2)), ny = Math.max(1, Math.floor(h / 1.6));
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const on = R() < lit; const wdw = box(0.6, 0.8, 0.04, gl(on ? '#ffd890' : '#1a2030')); wdw.position.set(-w / 2 + (i + 0.5) * (w / nx), 1.2 + j * 1.6, d / 2 + 0.02); g.add(wdw); }
  g.position.set(x, 0, z); qs.add(g); return g; }

// ---------- 1段目. 夕方の路地裏（x=20）。れんがの壁、ゴミ箱、フェンス。高校生がカバンをゴミ箱のうしろにかくす → 本人は消えてカバンだけ ----------
const AX = 20;
{ for (const s of [-1, 1]) { const w = box(0.4, 6, 14, mat('#7a4a3a')); w.position.set(AX + s * 3.2, 3, -5); qs.add(w);
    for (let i = 0; i < 18; i++) { const ln = box(0.02, 0.04, 14, mat('#5a3428')); ln.position.set(AX + s * 3.0, 0.3 + i * 0.33, -5); qs.add(ln); } }
  const fl = box(6, 0.04, 14, mat('#4a4a50')); fl.position.set(AX, 0.02, -5); qs.add(fl);
  const fence = new THREE.Group(); for (let i = 0; i < 12; i++) { const p = box(0.04, 2.4, 0.04, mat('#8a8a90')); p.position.set(-2.8 + i * 0.5, 1.2, 0); fence.add(p); } for (let j = 0; j < 4; j++) { const h = box(5.8, 0.03, 0.03, mat('#8a8a90')); h.position.y = 0.3 + j * 0.65; fence.add(h); }
  fence.position.set(AX, 0, -11.5); qs.add(fence);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), new THREE.MeshBasicMaterial({ color: '#e8885a', fog: false })); sky.position.set(AX, 7, -20); qs.add(sky);
  const L = new THREE.PointLight('#ffb070', 2.0, 16); L.position.set(AX, 4, -6); qs.add(L); }
const DUMP1 = new THREE.Group(); { const b = box(1.6, 1.1, 1.0, mat('#2e5a3e')); b.position.y = 0.55; DUMP1.add(b); const lid = box(1.66, 0.08, 1.06, mat('#24482f')); lid.position.y = 1.14; DUMP1.add(lid); }
DUMP1.position.set(AX + 2.0, 0, -6.0); qs.add(DUMP1);
const KID1 = person(KID, AX - 0.6, -1.5, Math.PI);
const BAG1 = backpack(); qs.add(BAG1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tHide = tag('放課後の路地裏、高校生がカバンをかくす', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tHide);
const tSecret = tag('ここから先は、だれにも内緒', { size: 48, w: 820, bg: '#e24050', sx: 1.85 }); qs.add(tSecret);

// ---------- 2段目. 主人公の部屋（x=60）。ベッド・机・壁のポスター（無地）。届いた箱から、銀色の特製スーツ ----------
const BX = 60;
{ const fl = box(8, 0.04, 7, mat('#8a7058')); fl.position.set(BX, 0.03, -3); qs.add(fl); const wl = box(8, 3.6, 0.2, mat('#5a6a7a')); wl.position.set(BX, 1.8, -6.4); qs.add(wl);
  const wl2 = box(0.2, 3.6, 7, mat('#52606e')); wl2.position.set(BX - 4, 1.8, -3); qs.add(wl2);
  const bed = box(1.6, 0.5, 2.6, mat('#3a4a6a')); bed.position.set(BX - 2.8, 0.25, -4.6); qs.add(bed); const pl = box(1.2, 0.18, 0.5, mat('#e8e4da')); pl.position.set(BX - 2.8, 0.6, -5.6); qs.add(pl);
  const desk = box(1.8, 0.08, 0.8, mat('#8a6a48')); desk.position.set(BX + 2.4, 0.8, -5.8); qs.add(desk); for (const s of [-1, 1]) { const lg = box(0.06, 0.8, 0.7, mat('#6a5038')); lg.position.set(BX + 2.4 + s * 0.85, 0.4, -5.8); qs.add(lg); }
  const pc = box(0.7, 0.45, 0.05, mat('#1a1a22')); pc.position.set(BX + 2.4, 1.1, -6.05); qs.add(pc); const sc = box(0.62, 0.37, 0.01, gl('#5a9ad8')); sc.position.set(BX + 2.4, 1.1, -6.02); qs.add(sc);
  for (let i = 0; i < 3; i++) { const po = box(0.7, 0.9, 0.02, mat(['#c8a040', '#4a8a6a', '#8a4a6a'][i])); po.position.set(BX - 1.4 + i * 1.0, 2.3, -6.28); qs.add(po); }
  const L = new THREE.PointLight('#fff0dc', 2.2, 12); L.position.set(BX, 3.2, -2.6); qs.add(L); }
const KID2 = person(KID, BX - 0.2, -3.2, 0.2);
const CASE2 = new THREE.Group(); { const b = box(1.2, 0.3, 0.8, mat('#c8ccd4')); CASE2.add(b); const lid = box(1.2, 0.06, 0.8, mat('#a8acb4')); lid.position.set(0, 0.42, -0.36); lid.rotation.x = -1.2; CASE2.add(lid); CASE2.userData.lid = lid;
  const suit = box(0.9, 0.06, 0.55, mat('#8a94a8')); suit.position.y = 0.17; CASE2.add(suit); for (let i = 0; i < 3; i++) { const g = box(0.8, 0.012, 0.02, gl('#7ad8ff')); g.position.set(0, 0.205, -0.18 + i * 0.18); CASE2.add(g); } }
CASE2.position.set(BX + 0.4, 0.62, -4.2); qs.add(CASE2);
const STAND2 = box(1.4, 0.6, 1.0, mat('#6a5a48')); STAND2.position.set(BX + 0.4, 0.3, -4.2); qs.add(STAND2);
const GLOW2 = new THREE.PointLight('#7ad8ff', 0, 4); GLOW2.position.set(BX + 0.4, 1.2, -4.0); qs.add(GLOW2);
const tKid = tag('主人公は、15歳の高校生', { size: 50, w: 780, bg: '#14161c', sx: 1.8 }); qs.add(tKid);
const tSuit = tag('あこがれの大人から、特製のスーツをもらった', { size: 38, w: 1000, bg: '#e24050', sx: 1.95 }); qs.add(tSuit);

// ---------- 3段目. 放課後の街角（x=110）。通りを歩く人たち、横断歩道。小さな人助け → 遠くに光る高いタワーを見上げる ----------
const CX = 110;
{ const st = box(14, 0.03, 4, mat('#3a3a42')); st.position.set(CX, 0.02, -4); qs.add(st); for (let i = 0; i < 6; i++) { const z = box(0.6, 0.035, 3.6, mat('#e8e8e8')); z.position.set(CX - 3 + i * 1.2, 0.03, -4); qs.add(z); }
  const sw = box(14, 0.12, 2.4, mat('#8a8a90')); sw.position.set(CX, 0.06, -1); qs.add(sw); }
building(CX - 5, -10, 4, 9, 3, '#6a5a50', 0.4); building(CX - 0.5, -11, 4, 7, 3, '#5a6270', 0.35); building(CX + 4.5, -10, 4, 10, 3, '#706050', 0.4);
const TOWER3 = new THREE.Group(); { const b = box(3, 34, 3, mat('#9aa4b4')); b.position.y = 17; TOWER3.add(b); const tp = box(3.4, 1.2, 3.4, gl('#e8f4ff')); tp.position.y = 34.6; TOWER3.add(tp); const ant = box(0.2, 4, 0.2, mat('#c8ccd4')); ant.position.y = 37; TOWER3.add(ant); }
TOWER3.position.set(CX + 12, 0, -40); qs.add(TOWER3);
const SKY3 = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshBasicMaterial({ color: '#f0a070', fog: false })); SKY3.position.set(CX + 6, 18, -60); qs.add(SKY3);
const KID3 = person(KID, CX - 3.4, -1.0, Math.PI / 2);
const BAG3 = backpack(); qs.add(BAG3);
const OLD3 = person({ skin: '#f1d0b0', hair: '#d8d8d8', shirt: '#8a6a8a', pants: '#4a4a52', long: true, skirt: true, scale: 0.88 }, CX - 2.6, -1.0, Math.PI / 2);
const WALK3 = PASS.map((o, i) => person(o, CX + 1 + i * 1.3, -0.8 - (i % 2) * 0.6, -Math.PI / 2));
const tClub = tag('放課後は、部活みたいなノリで街を救う', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tClub);
const tWant = tag('ほんとうのヒーローとして、認められたい', { size: 40, w: 960, bg: '#e24050', sx: 1.95 }); qs.add(tWant);

// ---------- 4段目. 夜のビルの屋上（x=160）。大きな機械の翼を広げた影が、ネオンの夜空に浮かぶ → 屋上のはしで、ひとり身がまえる主人公 ----------
const DX = 160;
{ const rf = box(10, 0.3, 8, mat('#4a4a52')); rf.position.set(DX, 0.15, -3); qs.add(rf); const ed = box(10, 0.5, 0.2, mat('#5a5a62')); ed.position.set(DX, 0.55, 0.9); qs.add(ed);
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 1.6, 16), mat('#6a5a4a')); tank.position.set(DX - 3.2, 1.6, -5); qs.add(tank); for (const s of [-1, 1]) for (const t of [-1, 1]) { const lg = box(0.08, 0.8, 0.08, mat('#3a3a40')); lg.position.set(DX - 3.2 + s * 0.5, 0.6, -5 + t * 0.5); qs.add(lg); }
  const L = new THREE.PointLight('#9ab0ff', 1.6, 16); L.position.set(DX, 4, -2); qs.add(L); }
building(DX - 8, -18, 5, 16, 4, '#2a3040', 0.35); building(DX + 1, -22, 5, 22, 4, '#262c3a', 0.3); building(DX + 9, -18, 5, 14, 4, '#2a3040', 0.35);
const MOON4 = new THREE.Mesh(new THREE.CircleGeometry(2.2, 32), new THREE.MeshBasicMaterial({ color: '#f4ecd0', fog: false })); MOON4.position.set(DX + 4, 16, -40); qs.add(MOON4);
const WING4 = new THREE.Group(); { const body = makePerson(FOE); WING4.add(body); WING4.userData.body = body;
  for (const s of [-1, 1]) { const w = new THREE.Group(); for (let i = 0; i < 5; i++) { const f = box(1.9 - i * 0.22, 0.08, 0.34, mat(i % 2 ? '#5a5a64' : '#6e6a62')); f.position.set(s * (1.0 + i * 0.05), 0.2 - i * 0.24, 0); f.rotation.z = s * (0.35 + i * 0.12); w.add(f); }
    const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.5, 10), mat('#3a3a40')); jet.position.set(s * 0.4, 1.0, -0.2); w.add(jet); const fl = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.4, 10), gl('#7ad8ff')); fl.position.set(s * 0.4, 0.6, -0.2); fl.rotation.x = Math.PI; w.add(fl);
    w.position.set(0, 1.3, -0.25); WING4.add(w); }
  const eye = box(0.34, 0.08, 0.02, gl('#7affa0')); eye.position.set(0, 1.78, 0.2); WING4.add(eye); }
WING4.position.set(DX + 1.5, 4.2, -9); qs.add(WING4);
const KID4 = person({ ...KID, shirt: '#3a3a48', pants: '#2a2a34' }, DX - 0.8, -0.2, Math.PI);
const tFoe = tag('あこがれの大人をうらむ、謎の敵が現れる', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tFoe);
const tAlone = tag('忠告を無視して、ひとりで立ち向かう', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tAlone);

// ---------- 5段目. 夜の居間のテレビ（x=210）。光る画面、ソファ、宙に浮かぶフィルムのリールが3つ ----------
const EX = 210;
{ const fl = box(8, 0.04, 7, mat('#3a3430')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(8, 3.6, 0.2, mat('#2e2a34')); wl.position.set(EX, 1.8, -5.2); qs.add(wl);
  const sofa = box(2.6, 0.5, 0.9, mat('#3a4a5a')); sofa.position.set(EX, 0.3, -0.4); qs.add(sofa); }
const TV5 = box(2.6, 1.5, 0.12, mat('#121214')); TV5.position.set(EX, 1.6, -4.9); qs.add(TV5);
const SCR5 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.32), new THREE.MeshBasicMaterial({ color: '#6a8aba' })); SCR5.position.set(EX, 1.6, -4.83); qs.add(SCR5);
const STAND5 = box(2.2, 0.6, 0.5, mat('#4a3a2e')); STAND5.position.set(EX, 0.3, -4.8); qs.add(STAND5);
const L5 = new THREE.PointLight('#8ab0ff', 3, 8); L5.position.set(EX, 1.6, -3.8); qs.add(L5);
function reel() { const g = new THREE.Group(); const d = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 32), mat('#c8ccd4')); d.rotation.x = Math.PI / 2; g.add(d);
  for (let i = 0; i < 5; i++) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 12), mat('#2a2a30')); const a = i * Math.PI * 2 / 5; h.rotation.x = Math.PI / 2; h.position.set(Math.cos(a) * 0.24, Math.sin(a) * 0.24, 0); g.add(h); }
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 12), mat('#2a2a30')); c.rotation.x = Math.PI / 2; g.add(c); return g; }
const REELS5 = [0, 1, 2].map(i => { const r = reel(); r.position.set(EX - 0.9 + i * 0.9, 2.75, -3.6); qs.add(r); return r; });
const N3 = tag('3', { size: 100, w: 160, h: 160, bg: '#e6b450', color: '#14161c', sx: 0.5 }); qs.add(N3);
const t2017 = tag('2017年の、アメリカ映画', { size: 52, w: 740, bg: '#e6b450', color: '#14161c', sx: 1.75 }); qs.add(t2017);
const tThird = tag('3度目の映画化、ヒーローの世界がつながるシリーズ', { size: 34, w: 1000, bg: '#e24050', sx: 1.95 }); qs.add(tThird);

// ---------- 6段目. 夜のビルの谷間（x=260）。ビルとビルのあいだに張られた大きなクモの巣、まるい盾、鉄のスーツのシルエット ----------
const FX = 260;
building(FX - 5, -8, 4, 18, 4, '#2e3646', 0.35); building(FX + 5, -8, 4, 20, 4, '#323a4a', 0.35);
const WEB6 = new THREE.Group(); { const m = gl('#e8eef8'); const N = 12, Rr = 2.6;
  for (let i = 0; i < N; i++) { const a = i * Math.PI * 2 / N; const s = box(0.03, Rr, 0.03, m); s.position.set(Math.cos(a) * Rr / 2, Math.sin(a) * Rr / 2, 0); s.rotation.z = a - Math.PI / 2; WEB6.add(s); }
  for (let k = 1; k <= 5; k++) { const r = k * Rr / 5.4; for (let i = 0; i < N; i++) { const a1 = i * Math.PI * 2 / N, a2 = (i + 1) * Math.PI * 2 / N; const x1 = Math.cos(a1) * r, y1 = Math.sin(a1) * r, x2 = Math.cos(a2) * r, y2 = Math.sin(a2) * r;
    const len = Math.hypot(x2 - x1, y2 - y1); const s = box(len, 0.025, 0.025, m); s.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0); s.rotation.z = Math.atan2(y2 - y1, x2 - x1); WEB6.add(s); } }
  for (const s of [-1, 1]) { const an = box(2.6, 0.03, 0.03, m); an.position.set(s * 3.9, 0.4, 0); an.rotation.z = s * 0.15; WEB6.add(an); } }
WEB6.position.set(FX, 6, -7); qs.add(WEB6);
const SHIELD6 = new THREE.Group(); { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.08, 40), gl('#c8ccd4')); d.rotation.x = Math.PI / 2; SHIELD6.add(d);
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.04, 8, 40), gl('#6a6e78')); r1.position.z = 0.05; SHIELD6.add(r1); const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 8, 40), gl('#6a6e78')); r2.position.z = 0.05; SHIELD6.add(r2); }
qs.add(SHIELD6);
const IRON6 = new THREE.Group(); { const p = makePerson({ skin: '#a8acb4', hair: '#a8acb4', shirt: '#9aa0ac', pants: '#8a909c', bald: true }); IRON6.add(p); const core = new THREE.Mesh(new THREE.CircleGeometry(0.08, 16), gl('#bff0ff')); core.position.set(0, 1.3, 0.15); IRON6.add(core);
  const eye = box(0.3, 0.05, 0.02, gl('#bff0ff')); eye.position.set(0, 1.78, 0.2); IRON6.add(eye); }
IRON6.position.set(FX + 2.6, 9.6, -6.4); IRON6.rotation.y = -0.4; qs.add(IRON6);
const tShield = tag('前の戦いで、盾をうばって大はしゃぎ', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tShield);
const tIron = tag('育ててくれるのは、鉄のスーツのヒーロー', { size: 40, w: 980, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tIron);

// ---------- shots ----------
const ALL = [tHide, tSecret, tKid, tSuit, tClub, tWant, tFoe, tAlone, t2017, tThird, tShield, tIron, Q1, N3];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotAlley(t, quiz = 0) { // 1段目 0〜9：放課後の路地裏、高校生がカバンをかくす。ここから先は、だれにも内緒（0秒目がサムネ）
  base(); S.aim(AX, -5); lift(0); S.hemi.intensity = 0.9; S.key.intensity = 0.6; S.darken(0.15, '#3a2018');
  const gone = !quiz && t > 4.6;
  const k = quiz ? 1 : ease(clamp(t / 3.4));
  KID1.visible = !gone; KID1.position.set(AX - 0.6 + k * 1.8, 0, -1.5 - k * 3.6); KID1.rotation.y = Math.PI - 0.3;
  if (!quiz && t < 3.4) poseWalk(KID1, t * 5, 0.5); else { KID1.userData.legs.forEach(l => l.rotation.x = 0); KID1.position.y = 0; }
  const crouch = !quiz && t > 3.4 && t < 4.6; if (crouch) { KID1.userData.legs.forEach(l => l.rotation.x = -0.6); KID1.position.y = -0.15; KID1.userData.arms.forEach(a => a.rotation.x = -1.0); }
  if (t < 3.6 && !quiz) { KID1.updateMatrixWorld(); BAG1.position.set(0, 1.15, -0.22).applyMatrix4(KID1.matrixWorld); BAG1.rotation.y = KID1.rotation.y; }
  else { BAG1.position.set(AX + 1.0, 0.25, -6.3); BAG1.rotation.set(0, 0.4, 0.15); }
  Q1.position.set(AX + 1.0, 1.4, -6.3); Q1.userData.pop(gone ? (t - 4.9) / 0.3 : quiz ? 1 : 0);
  const u = ease(t / 9);
  if (!gone) look(AX + lerp(-1.2, -0.8, u), lerp(1.7, 1.8, u), lerp(2.4, 1.2, u), AX + 0.6, 1.0, -5.0, 60);
  else { const v = ease(clamp((t - 4.6) / 4.4)); look(AX + lerp(-0.2, 0.2, v), lerp(1.6, 1.4, v), lerp(-2.2, -3.0, v), AX + 1.0, 0.6, -6.3, 58); }
  pin(tHide, 1.05); pin(tSecret, 1.05);
  if (!quiz) { tHide.userData.pop((t - 1.6) / 0.35); if (t > 5.2) tHide.visible = false; tSecret.userData.pop((t - 5.5) / 0.35); }
  return qs;
}
function shotRoom(t) { // 2段目 9〜17：主人公は、15歳の高校生。あこがれの大人から、特製のスーツをもらった
  base(); S.aim(BX, -4); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.6;
  const op = t > 4.3; const k = ease(clamp((t - 4.4) / 1.2));
  CASE2.userData.lid.rotation.x = op ? lerp(0, -1.2, k) : 0; CASE2.userData.lid.position.set(0, op ? lerp(0.18, 0.42, k) : 0.18, op ? lerp(0, -0.36, k) : 0);
  CASE2.children.forEach((c, i) => { if (i >= 2) c.visible = op; }); GLOW2.intensity = op ? 2.2 * k : 0;
  KID2.rotation.y = op ? 0.9 : 0.2; KID2.userData.arms.forEach(a => a.rotation.x = op ? -0.8 : 0); KID2.userData.head.rotation.x = op ? 0.3 : 0;
  KID2.position.y = op ? Math.abs(Math.sin(t * 6)) * 0.08 : 0;
  const u = ease(t / 8);
  if (!op) look(BX + lerp(0.8, 0.6, u), lerp(1.6, 1.6, u), lerp(1.6, 0.8, u), BX - 0.2, 1.2, -3.4, 58);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(1.8, 1.6, v), lerp(2.2, 2.0, v), lerp(-1.6, -2.0, v), BX + 0.3, 0.8, -4.2, 58); }
  pin(tKid, 1.05); pin(tSuit, 1.05);
  tKid.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tKid.visible = false; tSuit.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotStreet(t) { // 3段目 17〜25：放課後は、部活みたいなノリで街を救う。ほんとうのヒーローとして、認められたい
  base(); S.aim(CX, -4); lift(0); S.hemi.intensity = 1.0; S.key.intensity = 0.7; S.darken(0.1, '#4a2a20');
  const k = ease(clamp(t / 4.0));
  KID3.position.set(CX - 3.4 + k * 2.0, 0, -1.0 - k * 3.0); OLD3.position.set(CX - 2.6 + k * 2.0, 0, -1.0 - k * 3.0); KID3.rotation.y = OLD3.rotation.y = Math.PI * 0.85;
  if (t < 4.0) { poseWalk(KID3, t * 4, 0.4); poseWalk(OLD3, t * 4 + 1, 0.3); } KID3.userData.arms[1].rotation.x = -0.6;
  KID3.updateMatrixWorld(); BAG3.position.set(0, 1.15, -0.22).applyMatrix4(KID3.matrixWorld); BAG3.rotation.y = KID3.rotation.y;
  WALK3.forEach((p, i) => { p.position.x = CX + 1 + i * 1.3 - t * 0.5; poseWalk(p, t * 5 + i, 0.6); });
  const up = t > 4.3;
  if (up) { KID3.rotation.y = 2.6; KID3.userData.head.rotation.x = -0.35; }
  const u = ease(t / 8);
  if (!up) look(CX + lerp(-2.6, -1.4, u), lerp(1.6, 1.7, u), lerp(2.6, 1.6, u), CX - 1.6, 0.9, -2.8, 58);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(-3.2, -2.6, v), lerp(1.2, 1.0, v), lerp(-0.6, -1.0, v), CX + 6, 8, -30, 56); }
  pin(tClub, 1.05); pin(tWant, 1.05);
  tClub.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tClub.visible = false; tWant.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRoof(t) { // 4段目 25〜33：あこがれの大人をうらむ、謎の敵が現れる。忠告を無視して、ひとりで立ち向かう
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.35; S.darken(0.6, '#04060e');
  WING4.position.y = 4.2 + Math.sin(t * 1.6) * 0.25; WING4.position.x = DX + 1.5 - ease(clamp(t / 4)) * 1.0; WING4.rotation.y = Math.sin(t * 0.7) * 0.2;
  const al = t > 4.3; KID4.userData.legs[0].rotation.x = al ? -0.4 : 0; KID4.userData.legs[1].rotation.x = al ? 0.3 : 0; KID4.userData.arms.forEach((a, i) => a.rotation.x = al ? -0.9 - i * 0.3 : 0);
  const u = ease(t / 8);
  if (!al) look(DX + lerp(3.4, 2.8, u), lerp(1.6, 1.8, u), lerp(1.6, 0.8, u), DX + 0.8, 4.4, -9, 56);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(DX + lerp(-1.3, -1.1, v), 1.0, lerp(3.8, 3.4, v), DX + 0.4, 3.2, -7, 60); }
  pin(tFoe, 1.05); pin(tAlone, 1.05);
  tFoe.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tFoe.visible = false; tAlone.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTV(t) { // 5段目 33〜42：2017年の、アメリカ映画。3度目の映画化、ヒーローの世界がつながるシリーズ
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.8, '#020204');
  SCR5.material.color.setHSL(0.6, 0.4, 0.5 + Math.sin(t * 3.1) * 0.08); L5.intensity = 3 + Math.sin(t * 3.1) * 0.6;
  REELS5.forEach((r, i) => { r.rotation.z = t * (1.2 + i * 0.3); r.visible = t > 4.3; r.scale.setScalar(ease(clamp((t - 4.4 - i * 0.25) / 0.3))); });
  N3.position.set(EX, 2.2, -3.4); N3.userData.pop((t - 1.0) / 0.3); if (t > 4.3) N3.visible = false;
  const u = ease(t / 9);
  look(EX + lerp(-0.3, 0.3, u), lerp(1.8, 1.8, u), lerp(1.8, 0.8, u), EX, 1.9, -4.8, 62);
  pin(t2017, 1.05); pin(tThird, 1.05);
  t2017.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2017.visible = false; tThird.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotWeb(t) { // 6段目 42〜49（決め手）：前の戦いで、盾をうばって大はしゃぎ。育ててくれるのは、鉄のスーツのヒーロー
  base(); S.aim(FX, -7); lift(0); S.hemi.intensity = 0.6; S.key.intensity = 0.4; S.darken(0.55, '#04060e');
  WEB6.rotation.z = Math.sin(t * 0.5) * 0.03;
  const sh = t < 3.6; SHIELD6.visible = sh; IRON6.visible = !sh;
  SHIELD6.position.set(FX - 0.2, 6.1 + Math.sin(t * 2) * 0.1, -5.4); SHIELD6.rotation.y = t * 1.4;
  IRON6.position.y = 9.4 + Math.sin(t * 1.5) * 0.15;
  const u = ease(t / 7);
  if (sh) look(FX + lerp(-1.6, -1.0, u), lerp(5.2, 5.6, u), lerp(1.6, 0.6, u), FX, 5.6, -6.6, 60);
  else { const v = ease(clamp((t - 3.6) / 3.4)); look(FX + lerp(0.4, 0.9, v), lerp(9.2, 9.6, v), lerp(0.4, -0.4, v), FX + 2.2, 10.0, -6.6, 58); }
  pin(tShield, 1.05); pin(tIron, 1.05);
  if (sh) tShield.userData.pop((t - 0.3) / 0.35); else tIron.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（路地裏に戻る）
  shotAlley(6.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1); KID1.visible = false;
  look(AX + 0.0, 1.5, -2.6, AX + 1.0, 0.6, -6.3, 58);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotAlley(t, 0) },
  { a: 9, b: 17, f: shotRoom },
  { a: 17, b: 25, f: shotStreet },
  { a: 25, b: 33, f: shotRoof },
  { a: 33, b: 42, f: shotTV },
  { a: 42, b: 49, f: shotWeb },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, '放課後の路地裏、<br>高校生がカバンをかくす。'],
  [5.6, 9.0, 'ここから先は、<br>だれにも内緒。'],
  [9.2, 13.2, '主人公は、<br>15歳の高校生。'],
  [13.2, 17.0, 'あこがれの大人から、<br>特製のスーツをもらった。'],
  [17.2, 21.0, '放課後は、部活みたいな<br>ノリで街を救う。'],
  [21.0, 25.0, 'ほんとうのヒーローとして、<br>認められたい。'],
  [25.2, 29.0, 'あこがれの大人をうらむ、<br>謎の敵が現れる。'],
  [29.0, 33.0, '忠告を無視して、<br>ひとりで立ち向かう。'],
  [33.2, 37.4, '2017年の、<br>アメリカ映画。'],
  [37.4, 41.8, '3度目の映画化。ヒーローの<br>世界がつながるシリーズ。'],
  [42.2, 45.4, '前の戦いで、盾をうばって<br>大はしゃぎ。'],
  [45.4, 49.0, '育ててくれるのは、<br>鉄のスーツのヒーロー。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、スパイダーマン<br>ホームカミング。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q171', v2: true, answer: 'スパイダーマン：ホームカミング',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 17110,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 0.8, 5.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.8, 'bubble'], [5.6, 'whoosh'], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'bubble'], [25.0, 'whoosh'], [29.2, 'drone', 0.4], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'スパイダーマンホームカミング': 'スパイダーマン、ホームカミング', '放課後': 'ほうかご', '路地裏': 'ろじうら', '高校生': 'こうこうせい', '内緒': 'ないしょ', '主人公': 'しゅじんこう', '15歳': 'じゅうごさい', '特製': 'とくせい', '部活': 'ぶかつ', '街を救う': 'まちをすくう', '認められたい': 'みとめられたい', '謎の敵': 'なぞのてき', '現れる': 'あらわれる', '忠告': 'ちゅうこく', '無視': 'むし', '立ち向かう': 'たちむかう', '2017年': 'にせんじゅうななねん', 'アメリカ映画': 'アメリカえいが', '3度目': 'さんどめ', '映画化': 'えいがか', '世界': 'せかい', '前の戦い': 'まえのたたかい', '盾': 'たて', '大はしゃぎ': 'おおはしゃぎ', '育てて': 'そだてて', '鉄の': 'てつの', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n放課後の路地裏、高校生がカバンをかくす。ここから先は、だれにも内緒。主人公は、15歳の高校生。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'Netflix', 'Hulu', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'スパイダーマン：<br>ホームカミング', info: 'Netflix・Hulu｜映画・133分', answerSize: 112 });
