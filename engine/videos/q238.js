import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #238 ハリー・ポッターと炎のゴブレット（映画・イギリス／アメリカ・2005年／日本公開2005年11月26日・157分。Prime Video・Hulu で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/haripotsutatoyan-nogoburetsuto（定額：Amazon Prime Video・HBO Max on U-Next）と
//   Filmarks の作品ページの配信欄 filmarks.com/movies/24168/vod（Prime Video・Hulu 見放題）で2026/12/15確認。
//   Filmarks 4.0・レビュー253,574件 filmarks.com/movies/24168（上映日 2005年11月26日・157分・イギリス、アメリカ））
// 確かめた事実（2026/12/15）：
//   ・ja.wikipedia.org ハリー・ポッターと炎のゴブレット (映画)：2005年のファンタジー映画。監督マイク・ニューウェル。シリーズ第4作。
//     ハリーが炎のゴブレットによって三大魔法学校対抗試合の出場選手に選ばれる、ホグワーツ魔法魔術学校の4年目を描く。
//     ボーバトン魔法アカデミー（青い絹の制服）とダームストラング専門学校（真紅のローブと毛皮の帽子）。ユールボール（クリスマス舞踏会）。
//     第1の課題でドラゴンと対決、第2の課題は水中、最終課題は迷路
//   ・ja.wikipedia.org ハリー・ポッターと炎のゴブレット（原作）：対象は17歳以上の生徒に限られ、候補者は名前を書いた紙を炎のゴブレットに入れる。
//     3校の代表が選ばれたあと、応募していないハリーの名前が出てきて4人目の代表になり、周囲は反発し親友も疑う。
//     第1の課題はドラゴンから金の卵を奪うこと。代表選手はクリスマスのダンスパーティーで最初に踊る。第2の課題は湖の底
// 構成（ヒント6段）：1 名前を呼ばれたのは、応募していない少年・会場中の目が、彼に集まる → 2 主人公は、14歳の男の子・その大会は、17歳以上しか出られない
//   → 3 湖のほとりに建つ、古い学校・外国から2つの学校が、泊まりにくる → 4 親友にまで、ズルを疑われる・最初の課題は、ドラゴンから卵を奪うこと
//   → 5 2005年の、イギリスとアメリカの映画・大人気ファンタジーシリーズの4作目 → 6 決め手：青い炎の杯が、代表選手を選ぶ・クリスマスの舞踏会に、湖の底の課題
// 結末・迷路の先で起きること・名前を入れた犯人は言わない。人物・学校・呪文の名前は字幕・札・小物に出さない（紙・旗・紋章は文字なしの無地）。
//   俳優の顔・ポスター・ロゴ・眼鏡と額の傷・有名な場面の構図（浮かぶろうそくの大広間・湖から現れる船・空飛ぶ馬車）は使わない。人と建物は汎用の3D
const S = quizStage({ bg: '#161a28', floor: '#2a2630', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(23810);

const ROBE = (i) => ({ skin: ['#f0c8a8', '#e8c0a0', '#c89a78', '#f4d3b5'][i % 4], hair: ['#1a1410', '#8a4a2a', '#4a3426', '#c8a060'][i % 4], shirt: '#1e1e26', pants: '#1e1e26', long: i % 3 === 1 });
const HERO = { skin: '#f0c8a8', hair: '#1a1410', shirt: '#1e1e26', pants: '#2a2a32' };
const BLUE = (i) => ({ skin: ['#f4d3b5', '#f0c8a8'][i % 2], hair: ['#e8d080', '#6a4a33'][i % 2], shirt: '#6a9ad8', pants: '#6a9ad8', long: true, skirt: true });
const RED = (i) => ({ skin: ['#e8c0a0', '#f0c8a8'][i % 2], hair: '#1a1410', shirt: '#9a1e24', pants: '#3a2a22' });
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3(), _r = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4, rt = 0) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); if (rt) { _r.crossVectors(_f, _u).normalize(); sp.position.addScaledVector(_r, rt); } }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
function hall(x, w, d, wall, floor, zBack) { const fl = box(w, 0.04, d, mat(floor)); fl.position.set(x, 0.03, zBack + d / 2); qs.add(fl);
  const bw = box(w, 9, 0.3, mat(wall)); bw.position.set(x, 4.5, zBack); qs.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.3, 9, d, mat(wall)); sw.position.set(x + s * w / 2, 4.5, zBack + d / 2); qs.add(sw);
    for (let i = 0; i < 3; i++) { const win = box(0.05, 3.2, 1.0, gl('#3a4a7a')); win.position.set(x + s * (w / 2 - 0.17), 5, zBack + 2 + i * 3.4); qs.add(win); } } }
// 汎用の城（塔と壁。実在の城や作品の城の形ではない）
function castle(x, z, s = 1) { const g = new THREE.Group(); const c = mat('#8a8478'), r = mat('#3a3a52');
  const main = box(10, 6, 5, c); main.position.y = 3; g.add(main);
  [[-6, 9, 1.6], [6, 11, 1.8], [-2, 13, 1.4], [2.5, 8, 1.2], [-9, 7, 1.2]].forEach(([tx, th, tr]) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(tr, tr, th, 14), c); t.position.set(tx, th / 2, -0.5); g.add(t); const cone = new THREE.Mesh(new THREE.ConeGeometry(tr * 1.2, tr * 2.4, 14), r); cone.position.set(tx, th + tr * 1.2, -0.5); g.add(cone); });
  for (let i = 0; i < 14; i++) { const w = box(0.4, 0.7, 0.05, gl('#ffd890')); w.position.set(-4.5 + (i % 7) * 1.5, 2 + Math.floor(i / 7) * 2.2, 2.53); g.add(w); }
  g.scale.setScalar(s); g.position.set(x, 0, z); qs.add(g); return g; }

// ---------- 1段目. 夜の大きな講堂（x=20）。長い机に並ぶ黒いローブの生徒たち。宙を舞う焦げた紙切れ → 立ち上がる少年に、全員が振り向く ----------
const AX = 20;
hall(AX, 16, 18, '#4a4038', '#3a3028', -12);
const TABLES1 = []; for (const tx of [-4, 0, 4]) { const t = box(1.2, 0.08, 11, mat('#5a3a22')); t.position.set(AX + tx, 0.8, -4); qs.add(t); TABLES1.push(t); }
const STU1 = []; for (const tx of [-4, 0, 4]) for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { if (tx === 0 && s === 1 && i === 4) continue; const p = person(ROBE(STU1.length), AX + tx + s * 0.95, -9 + i * 1.6, s > 0 ? -Math.PI / 2 : Math.PI / 2); sit(p, -0.3); p.userData.s = s; STU1.push(p); }
const HERO1 = person(HERO, AX + 0.95, -9 + 4 * 1.6, -Math.PI / 2);
const PAPER1 = new THREE.Group(); { const p = box(0.36, 0.5, 0.01, mat('#e8dcc0')); PAPER1.add(p); const burn = box(0.36, 0.06, 0.012, gl('#ff8a30')); burn.position.y = 0.25; PAPER1.add(burn); } qs.add(PAPER1);
const GLOW1 = new THREE.PointLight('#ffb060', 8, 10); qs.add(GLOW1);
for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), gl('#ffcc70')); b.position.set(AX - 7.5 + (i % 2) * 15, 3.5, -9 + Math.floor(i / 2) * 8); qs.add(b); const l = new THREE.PointLight('#ffb060', 2.5, 12); l.position.copy(b.position); qs.add(l); }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tCalled = tag('名前を呼ばれたのは、応募していない少年', { size: 34, w: 1020, bg: '#14161c', sx: 2.2 }); qs.add(tCalled);
const tEyes = tag('会場中の目が、彼に集まる', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tEyes);

// ---------- 2段目. 寮の部屋（x=100）。ベッドに座る少年と、14 の札 → 床に描かれた白い線。17 の札の前で、年下の子がはじかれる ----------
const BX = 100;
{ const fl = box(10, 0.04, 8, mat('#5a3a2a')); fl.position.set(BX, 0.03, -2); qs.add(fl); const bw = box(10, 5, 0.2, mat('#6a3030')); bw.position.set(BX, 2.5, -6); qs.add(bw);
  for (let i = 0; i < 2; i++) { const bed = box(1.4, 0.5, 2.4, mat('#8a2a2a')); bed.position.set(BX - 1.6 + i * 3.2, 0.35, -4.4); qs.add(bed); const post = box(0.1, 2.2, 0.1, mat('#4a2a1a')); post.position.set(BX - 2.3 + i * 3.2, 1.1, -5.6); qs.add(post); }
  const win = box(1.4, 1.8, 0.05, gl('#2a3a6a')); win.position.set(BX, 2.8, -5.88); qs.add(win); }
const HERO2 = person(HERO, BX - 1.6, -3.8, 0); sit(HERO2, -0.15);
const N14 = tag('14歳', { size: 90, w: 300, h: 160, bg: '#e6b450', color: '#14161c', sx: 1.0 }); qs.add(N14);
const LINEX = BX + 30;
hall(LINEX, 12, 10, '#4a4038', '#3a3028', -8);
const RING2 = new THREE.Mesh(new THREE.RingGeometry(1.9, 2.0, 48), gl('#e8e8ff')); RING2.rotation.x = -Math.PI / 2; RING2.position.set(LINEX, 0.06, -4); qs.add(RING2);
const KID2 = person(ROBE(2), LINEX + 3.2, -3.4, -Math.PI / 2);
const N17 = tag('17歳以上', { size: 80, w: 420, h: 150, bg: '#e24050', sx: 1.3 }); qs.add(N17);
const tBoy = tag('主人公は、14歳の男の子', { size: 46, w: 880, bg: '#14161c', sx: 1.95 }); qs.add(tBoy);
const tAge = tag('その大会は、17歳以上しか出られない', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tAge);

// ---------- 3段目. 湖のほとりの城（x=180）。夕暮れの湖と森 → 校庭に並ぶ生徒の前へ、青い制服の一団と、赤いローブの一団が行進してくる ----------
const CX = 180;
{ const lake = box(90, 0.02, 40, gl('#2a4a6a')); lake.position.set(CX, 0.02, -10); qs.add(lake);
  for (let i = 0; i < 26; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(1 + R(), 4 + R() * 3, 7), mat(['#1e3a2a', '#24402e', '#1a3224'][i % 3])); t.position.set(CX - 40 + i * 3.2, 2.5, -34 - R() * 6); qs.add(t); } }
const CASTLE3 = castle(CX + 6, -30, 1.1);
const YARDX = CX + 40;
{ const g = box(30, 0.04, 24, mat('#6a7a5a')); g.position.set(YARDX, 0.03, -6); qs.add(g); const w = box(24, 4, 0.6, mat('#8a8478')); w.position.set(YARDX, 2, -14); qs.add(w);
  for (let i = 0; i < 6; i++) { const a = box(1.2, 2.6, 0.62, gl('#2a2a3a')); a.position.set(YARDX - 10 + i * 4, 1.3, -13.7); qs.add(a); } }
const LOCAL3 = []; for (let i = 0; i < 10; i++) { const p = person(ROBE(i), YARDX - 6 + (i % 5) * 0.9, -4 + Math.floor(i / 5) * 0.9, Math.PI / 2); LOCAL3.push(p); }
const BLUE3 = []; for (let i = 0; i < 6; i++) BLUE3.push(person(BLUE(i), 0, 0, 0));
const RED3 = []; for (let i = 0; i < 6; i++) { const p = person(RED(i), 0, 0, 0); const hat = box(0.46, 0.2, 0.44, mat('#6a4a2a')); hat.position.y = 2.05; p.add(hat); RED3.push(p); }
const tLake = tag('湖のほとりに建つ、古い学校', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tLake);
const tGuests = tag('外国から2つの学校が、泊まりにくる', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tGuests);

// ---------- 4段目. 夜の廊下（x=260）。並んで歩いていた2人の片方が、背を向けて去る → 岩場の競技場。翼を広げるドラゴンと、岩の上に光る金の卵 ----------
const DX = 260;
hall(DX, 8, 14, '#5a5048', '#4a4038', -10);
const HERO4 = person(HERO, DX - 0.6, -3, Math.PI);
const PAL4 = person({ skin: '#f4d3b5', hair: '#c85a2a', shirt: '#1e1e26', pants: '#1e1e26' }, DX + 0.6, -3, Math.PI);
const ARENAX = DX + 36;
{ const g = box(40, 0.04, 40, mat('#5a5048')); g.position.set(ARENAX, 0.02, -10); qs.add(g);
  for (let i = 0; i < 18; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.8 + R() * 1.6), mat(['#6a6058', '#5a5048', '#7a7068'][i % 3])); r.position.set(ARENAX - 12 + R() * 24, 0.4, -6 - R() * 14); r.rotation.set(R(), R(), R()); qs.add(r); }
  for (let i = 0; i < 3; i++) { const st = box(30, 1.2 + i, 1.2, mat('#4a3a2a')); st.position.set(ARENAX, 0.6 + i * 0.8, -22 - i * 1.2); qs.add(st); } }
const DRAGON4 = new THREE.Group(); { const dm = mat('#2a3a2a'), bel = mat('#5a6a4a');
  const body = new THREE.Mesh(new THREE.SphereGeometry(1.4, 16, 12), dm); body.scale.set(1, 0.8, 1.6); body.position.y = 2; DRAGON4.add(body);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.6, 2.6, 10), dm); neck.position.set(0, 3.4, 1.6); neck.rotation.x = 0.6; DRAGON4.add(neck);
  const head = box(0.7, 0.6, 1.3, dm); head.position.set(0, 4.5, 2.4); head.name = 'head'; DRAGON4.add(head);
  for (const s of [-1, 1]) { const horn = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.6, 6), mat('#c8b890')); horn.position.set(s * 0.25, 5.0, 2.1); horn.rotation.x = -0.6; DRAGON4.add(horn);
    const eye = box(0.1, 0.08, 0.05, gl('#ffd040')); eye.position.set(s * 0.25, 4.6, 3.05); DRAGON4.add(eye);
    const wing = new THREE.Mesh(new THREE.ConeGeometry(2.6, 0.1, 3), new THREE.MeshStandardMaterial({ color: '#3a4a3a', side: THREE.DoubleSide })); wing.scale.set(1, 1, 0.6); wing.position.set(s * 2.4, 3.2, -0.2); wing.rotation.z = s * 0.4; wing.name = 'wing' + s; DRAGON4.add(wing);
    for (const z of [-0.8, 0.8]) { const leg = box(0.35, 1.2, 0.35, dm); leg.position.set(s * 0.8, 0.6, z); DRAGON4.add(leg); } }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.5, 3.5, 8), dm); tail.position.set(0, 1.4, -3.4); tail.rotation.x = -1.4; DRAGON4.add(tail);
  const b2 = new THREE.Mesh(new THREE.SphereGeometry(1.0, 12, 10), bel); b2.scale.set(0.8, 0.6, 1.2); b2.position.set(0, 1.7, 0.6); DRAGON4.add(b2); }
DRAGON4.position.set(ARENAX - 1.2, 0, -10); DRAGON4.rotation.y = 0.3; qs.add(DRAGON4);
const EGG4 = new THREE.Mesh(new THREE.SphereGeometry(0.4, 18, 14), new THREE.MeshStandardMaterial({ color: '#e6b450', metalness: 0.9, roughness: 0.2, emissive: '#5a4010' })); EGG4.scale.y = 1.3; EGG4.position.set(ARENAX + 1.6, 1.4, -8.6); qs.add(EGG4);
const ROCK4 = box(1.6, 0.9, 1.6, mat('#6a6058')); ROCK4.position.set(ARENAX + 1.6, 0.45, -8.6); qs.add(ROCK4);
const FIRE4 = []; for (let i = 0; i < 12; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.2 + R() * 0.25, 8, 6), gl(i % 2 ? '#ff7a20' : '#ffc040', 0.85)); f.userData.p = R(); qs.add(f); FIRE4.push(f); }
const tDoubt = tag('親友にまで、ズルを疑われる', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tDoubt);
const tDragon = tag('最初の課題は、ドラゴンから卵を奪うこと', { size: 34, w: 1020, bg: '#e24050', sx: 2.2 }); qs.add(tDragon);

// ---------- 5段目. 映画館（x=340）。暗い客席とスクリーンの光、金色の 2005 → 星空に並ぶ本の背（無地）、4冊目に光 ----------
const EX = 340;
{ const fl = box(14, 0.04, 12, mat('#2a1e22')); fl.position.set(EX, 0.03, -2); qs.add(fl); const scr = box(8, 4, 0.1, gl('#e8d0b0')); scr.position.set(EX, 3, -7.8); scr.name = 'scr5'; qs.add(scr);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const st = box(0.7, 0.9, 0.6, mat('#8a2a2a')); st.position.set(EX - 3 + c * 1.0, 0.45 + r * 0.25, -2 + r * 1.1); qs.add(st); } }
const SCR5 = qs.getObjectByName('scr5');
const N05 = tag('2005', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N05);
const SHELFX = EX + 32;
const STARS5 = []; for (let i = 0; i < 80; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.03, 4, 3), gl('#ffffff')); s.position.set(SHELFX + (R() - 0.5) * 16, R() * 8, -8 - R() * 6); qs.add(s); STARS5.push(s); }
const BOOKS5 = []; for (let i = 0; i < 7; i++) { const b = box(0.5, 2.0 + (i % 3) * 0.15, 1.4, mat(['#6a2a2a', '#2a4a6a', '#3a5a3a', '#7a5a2a', '#4a2a5a', '#2a3a4a', '#5a3a2a'][i])); b.position.set(SHELFX - 1.8 + i * 0.6, 2.2, -4); qs.add(b); BOOKS5.push(b); }
const N4 = tag('4', { size: 110, w: 190, h: 170, bg: '#e24050', sx: 0.62 }); qs.add(N4);
const t2005 = tag('2005年の、イギリスとアメリカの映画', { size: 36, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(t2005);
const tSeries = tag('大人気ファンタジーシリーズの4作目', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tSeries);

// ---------- 6段目. 決め手（x=420）。暗い広間の台の上、青い炎を噴く大きな杯から紙が舞い上がる → 氷の飾りの舞踏会で回る2組、奥の窓の外は湖の水面 ----------
const FX = 420;
hall(FX, 14, 14, '#3a3a4a', '#2a2a36', -10);
const CUP6 = new THREE.Group(); { const gm = new THREE.MeshStandardMaterial({ color: '#8a6a3a', roughness: 0.5, metalness: 0.4 });
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.35, 0.9, 20, 1, true), gm); bowl.position.y = 2.45; CUP6.add(bowl);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 1.2, 12), gm); stem.position.y = 1.4; CUP6.add(stem);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.2, 18), gm); foot.position.y = 0.8; CUP6.add(foot);
  const ped = box(1.6, 0.7, 1.6, mat('#5a5a66')); ped.position.y = 0.35; CUP6.add(ped); }
CUP6.position.set(FX, 0, -5); qs.add(CUP6);
const FLAME6 = []; for (let i = 0; i < 16; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.18 + R() * 0.2, 0.9 + R() * 0.8, 8), gl(i % 2 ? '#4aa0ff' : '#a8d8ff', 0.85)); f.userData = { p: R(), x: (R() - 0.5) * 1.0, z: (R() - 0.5) * 1.0 }; qs.add(f); FLAME6.push(f); }
const BL6 = new THREE.PointLight('#5ab0ff', 6, 14); BL6.position.set(FX, 3.6, -4.6); qs.add(BL6);
const SLIP6 = new THREE.Group(); { const p = box(0.3, 0.42, 0.01, mat('#e8dcc0')); SLIP6.add(p); const b = box(0.3, 0.05, 0.012, gl('#4aa0ff')); b.position.y = -0.21; SLIP6.add(b); } qs.add(SLIP6);
const BALLX = FX + 36;
hall(BALLX, 14, 14, '#c8d8e8', '#e8eef4', -10);
const ICE6 = []; for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.25, 1.2 + R(), 6), new THREE.MeshStandardMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.8, roughness: 0.1 })); c.rotation.x = Math.PI; c.position.set(BALLX - 6 + i * 1.7, 7.4, -9.6); qs.add(c); ICE6.push(c); }
const WATER6 = box(6, 3, 0.05, gl('#1e4a6a')); WATER6.position.set(BALLX, 4, -9.82); qs.add(WATER6);
const BUBS6 = []; for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06 + R() * 0.06, 6, 4), gl('#a8d8ff', 0.8)); b.userData = { x: (R() - 0.5) * 5.4, p: R() }; qs.add(b); BUBS6.push(b); }
const SNOW6 = []; for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.04, 4, 3), gl('#ffffff')); s.userData = { x: (R() - 0.5) * 12, z: -R() * 8, p: R() }; qs.add(s); SNOW6.push(s); }
const COUPLES6 = [[{ skin: '#f0c8a8', hair: '#1a1410', shirt: '#1a1a22', pants: '#1a1a22' }, { skin: '#f4d3b5', hair: '#6a4a33', shirt: '#d87aa8', pants: '#d87aa8', long: true, skirt: true }],
  [{ skin: '#e8c0a0', hair: '#2a2018', shirt: '#1a1a22', pants: '#1a1a22' }, { skin: '#f0c8a8', hair: '#8a4a2a', shirt: '#8ab0e8', pants: '#8ab0e8', long: true, skirt: true }]].map(pr => pr.map(o => person(o, 0, 0, 0)));
const tCup = tag('青い炎の杯が、代表選手を選ぶ', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tCup);
const tBall = tag('クリスマスの舞踏会に、湖の底の課題', { size: 38, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.2 }); qs.add(tBall);

// ---------- shots ----------
const ALL = [tCalled, tEyes, tBoy, tAge, tLake, tGuests, tDoubt, tDragon, t2005, tSeries, tCup, tBall, Q1, N14, N17, N05, N4];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotHall(t, quiz = 0) { // 1段目 0〜9：名前を呼ばれたのは、応募していない少年。会場中の目が、彼に集まる（0秒目がサムネ）
  base(); lift(0); S.aim(AX, -4); S.hemi.intensity = 0.8; S.key.intensity = 0.7; S.darken(0.2, '#06070c');
  const k = quiz ? 6.0 : t;
  const fall = clamp(k / 3.2); PAPER1.position.set(AX + 0.6 - fall * 0.2 + Math.sin(k * 3) * 0.25, 3.6 - fall * 1.8, -2.0 + fall * 0.6); PAPER1.scale.setScalar(1.6); PAPER1.rotation.set(Math.sin(k * 2) * 0.6, k * 1.4, Math.sin(k * 3) * 0.4);
  GLOW1.position.copy(PAPER1.position);
  const stand = ease(clamp((k - 3.6) / 0.8)); HERO1.position.y = 0; HERO1.userData.legs.forEach(l => l.rotation.x = -1.5 * (1 - stand)); HERO1.position.y = -0.3 * (1 - stand);
  const turn = ease(clamp((k - 4.4) / 0.9));
  STU1.forEach(p => { const dx = HERO1.position.x - p.position.x, dz = HERO1.position.z - p.position.z; const face = Math.atan2(dx, dz); const baseRy = p.userData.s > 0 ? -Math.PI / 2 : Math.PI / 2; p.userData.head.rotation.y = 0; p.rotation.y = lerp(baseRy, face, turn * 0.7); });
  if (k < 4.4) { const u = ease(clamp(k / 4.4)); look(AX + lerp(2.6, 2.4, u), lerp(2.9, 2.7, u), lerp(3.0, 2.4, u), AX + 0.6, lerp(3.0, 2.0, u), -2.6, 58); }
  else { const v = ease(clamp((k - 4.4) / 4.6)); look(AX - lerp(2.6, 2.2, v), lerp(2.8, 2.6, v), lerp(1.2, 0.6, v), AX + 0.95, 1.5, -2.6, 56); }
  pin(Q1, 0.55, 3.4, 0.7); Q1.userData.pop(quiz ? 1 : (k > 2.4 ? (k - 2.4) / 0.3 : 0));
  pin(tCalled, 1.05); pin(tEyes, 1.05);
  if (!quiz) { tCalled.userData.pop((t - 1.4) / 0.35); if (t > 4.4) tCalled.visible = false; tEyes.userData.pop((t - 4.6) / 0.35); }
  return qs;
}
function shotRoom(t) { // 2段目 9〜17：主人公は、14歳の男の子。その大会は、17歳以上しか出られない
  base(); lift(0); PAPER1.visible = false;
  if (t < 4.3) { S.aim(BX, -3); S.hemi.intensity = 0.6; S.key.intensity = 0.5; S.darken(0.5, '#06070c');
    HERO2.userData.head.rotation.x = 0.25; HERO2.userData.arms.forEach(a => a.rotation.x = -0.5);
    N14.position.set(BX - 0.4, 2.3, -4.2); N14.userData.pop((t - 1.2) / 0.3);
    const u = ease(t / 4.3); look(BX - 0.6 + lerp(0.6, 0.4, u), lerp(1.9, 1.8, u), lerp(1.6, 0.9, u), BX - 1.2, 1.4, -4.2, 56); }
  else { const c = t - 4.3; S.aim(LINEX, -4); S.hemi.intensity = 1.0; S.key.intensity = 0.8; S.darken(0.1, '#06070c');
    const w = clamp(c / 1.4); const bounce = c > 1.4 ? ease(clamp((c - 1.4) / 0.5)) : 0;
    KID2.position.set(LINEX + lerp(3.4, 2.1, w) + bounce * 0.8, 0, -3.4); KID2.rotation.z = bounce * 0.5 * (1 - clamp((c - 2.2) / 0.8)); poseWalk(KID2, c * 6, w < 1 ? 0.7 : 0);
    RING2.material.color.set(c > 1.4 && c < 2.4 ? '#ff6a6a' : '#e8e8ff');
    N17.position.set(LINEX + 0.4, 2.4, -4.6); N17.userData.pop((c - 0.3) / 0.3);
    const v = ease(clamp(c / 3.7)); look(LINEX + lerp(1.4, 1.6, v), lerp(2.4, 2.3, v), lerp(3.2, 2.6, v), LINEX + 1.6, 1.0, -3.6, 58); }
  pin(tBoy, 1.05); pin(tAge, 1.05);
  tBoy.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBoy.visible = false; tAge.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotLake(t) { // 3段目 17〜25：湖のほとりに建つ、古い学校。外国から2つの学校が、泊まりにくる
  base(); lift(0);
  if (t < 4.3) { S.aim(CX, -20); S.hemi.intensity = 0.9; S.key.intensity = 1.0; qs.background.set('#e8a070'); qs.fog.color.set('#e8a070'); qs.fog.near = 40; qs.fog.far = 140;
    const u = ease(t / 4.3); look(CX + lerp(-10, -4, u), lerp(4, 5, u), lerp(14, 12, u), CX + 4, 6, -28, 56); }
  else { const c = t - 4.3; S.aim(YARDX, -4); S.hemi.intensity = 1.1; S.key.intensity = 1.2; qs.background.set('#a8b8d0'); qs.fog.color.set('#a8b8d0'); qs.fog.near = 30; qs.fog.far = 120;
    BLUE3.forEach((p, i) => { const z = -11 + c * 2.0 - Math.floor(i / 2) * 1.1; p.position.set(YARDX + 1.2 + (i % 2) * 0.8, 0, z); p.rotation.y = 0; poseWalk(p, c * 6 + i, 0.6); });
    RED3.forEach((p, i) => { const z = -12 + c * 2.0 - Math.floor(i / 2) * 1.1; p.position.set(YARDX + 4.2 + (i % 2) * 0.8, 0, z); p.rotation.y = 0; poseWalk(p, c * 6 + i + 1, 0.6); });
    LOCAL3.forEach(p => { p.rotation.y = Math.PI / 2; p.userData.head.rotation.y = 0.3; });
    const v = ease(clamp(c / 3.7)); look(YARDX + lerp(-3, -2.4, v), lerp(3.0, 2.8, v), lerp(4, 3.4, v), YARDX + 2.6, 1.2, -6, 58); }
  pin(tLake, 1.05); pin(tGuests, 1.05);
  tLake.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tLake.visible = false; tGuests.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDragon(t) { // 4段目 25〜33：親友にまで、ズルを疑われる。最初の課題は、ドラゴンから卵を奪うこと
  base(); lift(0);
  if (t < 4.3) { S.aim(DX, -4); S.hemi.intensity = 0.5; S.key.intensity = 0.4; S.darken(0.5, '#06070c');
    const g = ease(clamp((t - 1.0) / 2.6)); PAL4.position.set(DX + 0.6 + g * 0.4, 0, -3 + g * 3.5); PAL4.rotation.y = g > 0.05 ? 0 : Math.PI; poseWalk(PAL4, t * 6, g > 0 && g < 1 ? 0.7 : 0);
    HERO4.userData.head.rotation.y = -g * 0.6; HERO4.rotation.y = Math.PI - g * 0.4;
    const u = ease(t / 4.3); look(DX + lerp(-0.6, -0.4, u), lerp(1.8, 1.8, u), lerp(-7.0, -7.4, u), DX, 1.4, -1.0, 56); }
  else { const c = t - 4.3; S.aim(ARENAX, -8); S.hemi.intensity = 0.8; S.key.intensity = 1.0; qs.background.set('#7a8090'); qs.fog.color.set('#7a8090'); qs.fog.near = 30; qs.fog.far = 100;
    DRAGON4.getObjectByName('wing-1').rotation.z = -0.4 - Math.sin(c * 3) * 0.3; DRAGON4.getObjectByName('wing1').rotation.z = 0.4 + Math.sin(c * 3) * 0.3;
    const breath = c > 1.6 && c < 3.2;
    FIRE4.forEach(f => { f.visible = breath; const u = (c * 1.8 + f.userData.p) % 1; f.position.set(DRAGON4.position.x + 1.0 + u * 2.6, 4.4 - u * 2.0, DRAGON4.position.z + 3.0 + u * 0.6); f.scale.setScalar(0.3 + u * 0.7); });
    EGG4.rotation.y = c;
    const v = ease(clamp(c / 3.7)); look(ARENAX + lerp(4.0, 3.4, v), lerp(3.4, 3.2, v), lerp(6.0, 5.0, v), ARENAX + 0.2, 2.4, -9.4, 60); }
  pin(tDoubt, 1.05); pin(tDragon, 1.05);
  tDoubt.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tDoubt.visible = false; tDragon.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFilm(t) { // 5段目 33〜42：2005年の、イギリスとアメリカの映画。大人気ファンタジーシリーズの4作目
  base(); lift(0);
  if (t < 4.3) { S.aim(EX, -3); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.9, '#04040a');
    SCR5.material.color.setHSL(0.06 + Math.sin(t) * 0.02, 0.5, 0.65 + Math.sin(t * 3) * 0.05);
    N05.position.set(EX, 3.0, -7.4); N05.userData.pop((t - 1.0) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(0.4, 0.2, u), lerp(2.4, 2.3, u), lerp(2.6, 1.6, u), EX, 2.4, -7.6, 58); }
  else { const c = t - 4.3; S.aim(SHELFX, -4); S.hemi.intensity = 0.7; S.key.intensity = 0.7; S.darken(0.9, '#04040a');
    BOOKS5.forEach((b, i) => { b.position.y = 2.2 + (i === 3 ? ease(clamp((c - 1.0) / 0.6)) * 0.5 : 0); });
    N4.position.set(SHELFX - 1.8 + 3 * 0.6, 3.9, -3.6); N4.userData.pop((c - 1.3) / 0.3);
    const v = ease(clamp(c / 4.7)); look(SHELFX + lerp(0.4, 0.2, v), lerp(2.6, 2.6, v), lerp(3.4, 2.6, v), SHELFX, 2.6, -4, 56); }
  pin(t2005, 1.05); pin(tSeries, 1.05);
  t2005.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2005.visible = false; tSeries.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCup(t) { // 6段目 42〜49（決め手）：青い炎の杯が、代表選手を選ぶ。クリスマスのダンスパーティーに、湖の底の課題
  base(); lift(0);
  const late = t > 3.3;
  if (!late) { S.aim(FX, -4); S.hemi.intensity = 0.3; S.key.intensity = 0.2; S.darken(0.85, '#02030a');
    FLAME6.forEach(f => { f.visible = true; const u = (t * 1.4 + f.userData.p) % 1; f.position.set(FX + f.userData.x * (1 - u * 0.5), 2.9 + u * 1.4, -5 + f.userData.z * (1 - u * 0.5)); f.scale.setScalar(1.1 - u * 0.7); });
    const up = ease(clamp((t - 1.0) / 1.4)); SLIP6.visible = t > 1.0; SLIP6.position.set(FX + up * 0.3, 3.0 + up * 2.0, -5 + up * 0.8); SLIP6.rotation.set(up * 2, up * 4, up);
    const u = ease(t / 3.3); look(FX + lerp(0.6, 0.3, u), lerp(2.8, 3.0, u), lerp(1.6, 0.8, u), FX, 3.2, -5, 58); }
  else { const c = t - 3.3; S.aim(BALLX, -4); S.hemi.intensity = 1.0; S.key.intensity = 0.6; FLAME6.forEach(f => f.visible = false); SLIP6.visible = false;
    COUPLES6.forEach((pr, j) => { const a = c * 1.2 + j * Math.PI; const cx = BALLX + (j ? 1.6 : -1.6), cz = -5 + (j ? -1 : 0.6);
      pr.forEach((p, k) => { const s = k ? 1 : -1; p.position.set(cx + Math.cos(a) * 0.3 * s, 0, cz + Math.sin(a) * 0.3 * s); p.rotation.y = a + (k ? Math.PI : 0) + Math.PI / 2; p.userData.arms.forEach(ar => ar.rotation.x = -1.0); }); });
    SNOW6.forEach(s => { const u = (c * 0.25 + s.userData.p) % 1; s.position.set(BALLX + s.userData.x, 7 - u * 7, -4 + s.userData.z); });
    BUBS6.forEach(b => { const u = (c * 0.4 + b.userData.p) % 1; b.position.set(BALLX + b.userData.x, 2.6 + u * 2.8, -9.78); });
    const v = ease(clamp(c / 3.6)); look(BALLX + lerp(0.8, 0.4, v), lerp(3.0, 2.8, v), lerp(4.6, 3.8, v), BALLX, 2.4, -6, 58); }
  pin(tCup, 1.05); pin(tBall, 1.05);
  if (!late) tCup.userData.pop((t - 0.3) / 0.35); else tBall.userData.pop((t - 3.4) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（講堂に戻る）
  shotHall(6.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotHall(t, 0) },
  { a: 9, b: 17, f: shotRoom },
  { a: 17, b: 25, f: shotLake },
  { a: 25, b: 33, f: shotDragon },
  { a: 33, b: 42, f: shotFilm },
  { a: 42, b: 49, f: shotCup },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [1.4, 4.6, '名前を呼ばれたのは、<br>応募していない少年。'],
  [4.6, 9.0, '会場中の目が、<br>彼に集まる。'],
  [9.2, 13.2, '主人公は、<br>14歳の男の子。'],
  [13.2, 17.0, 'その大会は、<br>17歳以上しか出られない。'],
  [17.2, 21.0, '湖のほとりに建つ、<br>古い学校。'],
  [21.0, 25.0, '外国から2つの学校が、<br>泊まりにくる。'],
  [25.2, 29.0, '親友にまで、<br>ズルを疑われる。'],
  [29.0, 33.0, '最初の課題は、<br>ドラゴンから卵を奪うこと。'],
  [33.2, 37.4, '2005年の、<br>イギリスとアメリカの映画。'],
  [37.4, 41.8, '大人気ファンタジーシリーズの、<br>4作目。'],
  [42.2, 45.6, '青い炎の杯が、<br>代表選手を選ぶ。'],
  [45.6, 49.0, 'クリスマスの舞踏会に、<br>湖の底の課題。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ハリー・ポッターと炎のゴブレット。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q238', v2: true, answer: 'ハリー・ポッターと炎のゴブレット',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'mystery', seed: 23810,
    hits: [4.6, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 3.6, 4.6, 9.4, 13.4, 15.6, 17.4, 21.4, 25.6, 29.4, 30.6, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.1, 'drone', 0.4], [0.3, 'whoosh'], [3.6, 'poof', 0.5], [4.6, 'whoosh'], [9.0, 'whoosh'], [10.4, 'bubble'], [13.4, 'whoosh'], [15.6, 'poof', 0.4], [17.0, 'whoosh'], [21.4, 'whoosh'], [25.0, 'whoosh'], [29.4, 'whoosh'], [30.6, 'poof', 0.6], [33.0, 'whoosh'], [37.6, 'whoosh'], [38.6, 'bubble'], [42.0, 'whoosh'], [43.2, 'bubble'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ハリー・ポッターと炎のゴブレット': 'ハリーポッターとほのおのゴブレット', '名前を呼ばれた': 'なまえをよばれた', '応募していない少年': 'おうぼしていないしょうねん', '会場中の目': 'かいじょうじゅうのめ', '彼に集まる': 'かれにあつまる', '主人公': 'しゅじんこう', '14歳': 'じゅうよんさい', '男の子': 'おとこのこ', '大会': 'たいかい', '17歳以上': 'じゅうななさいいじょう', '出られない': 'でられない', '湖のほとり': 'みずうみのほとり', '建つ': 'たつ', '古い学校': 'ふるいがっこう', '外国から2つの学校': 'がいこくからふたつのがっこう', '泊まりにくる': 'とまりにくる', '親友': 'しんゆう', '疑われる': 'うたがわれる', '最初の課題': 'さいしょのかだい', '卵を奪う': 'たまごをうばう', '2005年': 'にせんごねん', 'イギリスとアメリカの映画': 'イギリスとアメリカのえいが', '大人気': 'だいにんき', '4作目': 'よんさくめ', '青い炎の杯': 'あおいほのおのさかずき', '代表選手を選ぶ': 'だいひょうせんしゅをえらぶ', '湖の底の課題': 'みずうみのそこのかだい', 'クリスマスの舞踏会': 'クリスマスのぶとうかい', 'この映画': 'このえいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n名前を呼ばれたのは、応募していない少年。会場中の目が、彼に集まる。主人公は、14歳の男の子。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'PrimeVideo', 'Hulu', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'ハリー・ポッターと<span style="display:block;font-size:96px;margin-top:12px">炎のゴブレット</span>', info: 'Prime Video・Hulu｜映画・157分', answerSize: 92 });
