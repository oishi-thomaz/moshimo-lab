import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #190 ブラックパンサー（映画・アメリカ・2018年・134分。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/buratsukupansa（定額：Disney Plus）で2026/12/05確認。
//   Filmarks 3.8・レビュー141,968件 filmarks.com/movies/60411）
// 確かめた事実（2026/12/05）：
//   ・Filmarks filmarks.com/movies/60411 ：上映日 2018年03月01日・アメリカ・134分。若き国王ティ・チャラ、またの名をブラックパンサー。祖国である超文明国家ワカンダの秘密
//     ＝ヴィブラニウム（世界を破壊するパワーを秘めた鉱石）を守る使命。突然の父の死によって王位を継ぐ
//   ・ja.wikipedia.org ブラックパンサー (映画) ：マーベル・シネマティック・ユニバースの18作目。昔、ヴィブラニウムでできた隕石がアフリカに落ちた。ワカンダは世界から隔絶された
//     高度な科学技術を持つ超文明。父の死の後、ティ・チャラが新国王に。戴冠の儀式で挑戦者を打ち負かす。親衛隊長オコエ（女性の親衛隊ドーラ・ミラージュ）、
//     妹シュリ（ワカンダの技術を担う）。ハート型のハーブでブラックパンサーの力を得る。スーパーヒーロー映画で初めてアカデミー賞作品賞にノミネート
// 構成（ヒント6段）：1 突然、父を亡くした若者・明日から、この国の王になる → 2 王になるには、決闘に勝つこと・挑戦者と、素手でぶつかり合う
//   → 3 外から見れば、静かな農業の国・でも森の奥に、未来都市が隠れている → 4 王を守るのは、槍を持つ女性たち・天才の妹が、最新の道具をつくる
//   → 5 2018年の、アメリカ映画・アフリカの架空の国が舞台のヒーロー → 6 決め手：空から落ちた、最強の金属・黒い豹のスーツで戦う王
// 敵の正体・王位争いの行方・結末は言わない。人物・国・金属の名前は出さない。俳優の顔・ポスター・ロゴ・有名な場面の構図（滝の崖での決闘・腕を交差させる挨拶）は使わない。
//   人は汎用の3D、スーツは無地の黒い人形に耳と紫の線を足しただけ
const S = quizStage({ bg: '#1a1826', floor: '#24222e', fogNear: 30, fogFar: 160 });
const qs = S.scene;
const R = rng(19010);

const KING = { skin: '#6a442c', hair: '#1a1210', shirt: '#1c1c24', pants: '#1c1c24' };
const RIVAL = { skin: '#5a3a26', hair: '#1a1210', shirt: '#7a5a3a', pants: '#4a3a2a' };
const GUARD = { skin: '#6a442c', hair: '#6a442c', shirt: '#b8282e', pants: '#b8282e', bald: true };
const SIS = { skin: '#7a4e32', hair: '#1a1210', shirt: '#e8e4dc', pants: '#3a3a44', long: true };
const SUIT = { skin: '#141418', hair: '#141418', shirt: '#141418', pants: '#141418' };
const CROWD = ['#3a6a9a', '#c88a2a', '#2a7a4a', '#8a3a6a', '#d8d0b8', '#5a3a8a'];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function spear(len = 2.4) { const g = new THREE.Group(); const s = box(0.04, len, 0.04, mat('#8a8e96')); s.position.y = len / 2; g.add(s);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 6), mat('#d8dce4')); tip.position.y = len + 0.15; g.add(tip); return g; }
function suitUp(p) { // 黒い人形に、耳と紫の線と白い目を足す
  const h = p.userData.head;
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 4), mat('#141418')); e.position.set(s * 0.15, 0.56, 0); h.add(e);
    const eye = box(0.1, 0.035, 0.02, gl('#e8e8f0')); eye.position.set(s * 0.09, 0.27, 0.2); eye.rotation.z = s * -0.25; h.add(eye); }
  const purple = gl('#a070ff');
  for (const y of [1.0, 1.2, 1.4]) { const l = box(0.52, 0.025, 0.3, purple); l.position.y = y; p.add(l); }
  const v = box(0.03, 0.55, 0.3, purple); v.position.y = 1.18; p.add(v);
  return p; }

// ---------- 1段目. 夜の石の広間（x=20）。空っぽの玉座と、その前に立ち尽くす黒い服の若者 ----------
const AX = 20;
{ const fl = box(16, 0.04, 14, mat('#3a3440')); fl.position.set(AX, 0.03, -4); qs.add(fl);
  const wl = box(16, 7, 0.4, mat('#2a2632')); wl.position.set(AX, 3.5, -10); qs.add(wl);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const c = box(0.8, 6, 0.8, mat('#4a4250')); c.position.set(AX + s * (3.2 + i * 0.1), 3, -8.6 + i * 2.6); qs.add(c); }
  const st = box(3.4, 0.5, 2.0, mat('#5a5060')); st.position.set(AX, 0.25, -8.2); qs.add(st);
  const st2 = box(2.6, 0.5, 1.4, mat('#6a6070')); st2.position.set(AX, 0.75, -8.4); qs.add(st2); }
const THRONE1 = new THREE.Group(); { const seat = box(1.2, 0.3, 0.9, mat('#6a5a7a')); seat.position.y = 1.3; THRONE1.add(seat);
  const back = box(1.3, 2.4, 0.2, mat('#5a4a6a')); back.position.set(0, 2.5, -0.4); THRONE1.add(back);
  for (const s of [-1, 1]) { const a = box(0.2, 0.5, 0.9, mat('#6a5a7a')); a.position.set(s * 0.7, 1.6, 0); THRONE1.add(a); }
  const rim = box(1.4, 0.08, 0.24, gl('#b090ff')); rim.position.set(0, 3.7, -0.4); THRONE1.add(rim); }
THRONE1.position.set(AX, 0, -8.4); qs.add(THRONE1);
const TL1 = new THREE.PointLight('#9a7aff', 3.4, 12); TL1.position.set(AX, 3.6, -6.6); qs.add(TL1);
const CANDLES1 = []; for (let i = 0; i < 8; i++) { const s = i < 4 ? -1 : 1; const c = box(0.08, 0.3, 0.08, mat('#e8e0d0')); c.position.set(AX + s * (1.8 + (i % 4) * 0.35), 0.15, -6.4 + (i % 4) * 0.4); qs.add(c);
  const f = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), gl('#ffc860')); f.position.set(c.position.x, 0.36, c.position.z); qs.add(f); CANDLES1.push(f); }
const KING1 = person(KING, AX, -3.2, Math.PI);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tLoss = tag('突然、父を亡くした若者', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tLoss);
const tKing = tag('明日から、この国の王になる', { size: 44, w: 900, bg: '#e24050', sx: 2.0 }); qs.add(tKing);

// ---------- 2段目. 丸い砂の闘技場（x=80）。色とりどりの衣の人々が囲む中、二人の男が素手で向き合う ----------
const BX = 80;
{ const ring = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 0.06, 40), mat('#b89a6a')); ring.position.set(BX, 0.03, -4); qs.add(ring);
  const edge = new THREE.Mesh(new THREE.TorusGeometry(4.3, 0.12, 6, 40), mat('#6a5a44')); edge.rotation.x = Math.PI / 2; edge.position.set(BX, 0.1, -4); qs.add(edge);
  for (let i = 0; i < 9; i++) { const st = box(1.6, 0.5 + (i % 3) * 0.3, 1.0, mat('#5a4a3a')); const a = Math.PI * (0.15 + i * 0.09); st.position.set(BX + Math.cos(a) * 6.2, 0.3, -4 - Math.sin(a) * 6.2); st.rotation.y = -a + Math.PI / 2; qs.add(st); } }
const CROWD2 = []; for (let i = 0; i < 14; i++) { const a = Math.PI * (0.12 + i * 0.055); const p = person({ skin: ['#6a442c', '#5a3a26', '#7a4e32'][i % 3], hair: '#1a1210', shirt: CROWD[i % 6], pants: CROWD[(i + 2) % 6], long: i % 3 === 0 }, BX + Math.cos(a) * 6.0, -4 - Math.sin(a) * 6.0, -a - Math.PI / 2, 0.5); CROWD2.push(p); }
const KING2 = person({ ...KING, shirt: '#6a442c' }, BX - 1.1, -3.6, Math.PI / 2);
const RIV2 = person({ ...RIVAL, shirt: '#5a3a26' }, BX + 1.1, -3.6, -Math.PI / 2);
const FIRE2 = [-1, 1].map(s => { const f = new THREE.PointLight('#ffa040', 2.0, 9); f.position.set(BX + s * 4.5, 1.6, -2); qs.add(f);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.25, 0.5, 12), mat('#4a3a2a')); bowl.position.set(BX + s * 4.5, 1.0, -2); qs.add(bowl);
  const fl = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.7, 8), gl('#ffb040')); fl.position.set(BX + s * 4.5, 1.6, -2); qs.add(fl); return fl; });
const tDuel = tag('王になるには、決闘に勝つこと', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tDuel);
const tFist = tag('挑戦者と、素手でぶつかり合う', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tFist);

// ---------- 3段目. 緑の丘と小さな家（x=140）→ 森の奥の光る膜の向こうに、未来の高層ビル ----------
const CX = 140;
{ const fl = box(80, 0.04, 60, mat('#4a7a3a')); fl.position.set(CX, 0.02, -20); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(140, 60), new THREE.MeshBasicMaterial({ color: '#e8b070', fog: false })); sky.position.set(CX, 18, -80); qs.add(sky);
  for (let i = 0; i < 6; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(6 + R() * 5, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(['#5a8a44', '#4a7a3a', '#6a9a4a'][i % 3])); h.position.set(CX - 30 + i * 12, 0, -36 - R() * 8); h.scale.y = 0.5; qs.add(h); }
  for (let i = 0; i < 5; i++) { const hut = new THREE.Group(); const w = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.2, 12), mat('#c8a070')); w.position.y = 0.6; hut.add(w);
    const r = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.0, 12), mat('#8a6a3a')); r.position.y = 1.7; hut.add(r); hut.position.set(CX - 6 + i * 3, 0, -10 - (i % 2) * 3); qs.add(hut); }
  for (let i = 0; i < 6; i++) { const c = box(0.9, 0.5, 0.4, mat(i % 2 ? '#e8e0d0' : '#5a3a2a')); c.position.set(CX - 4 + i * 1.6, 0.6, -5 - (i % 3) * 0.8); qs.add(c); } }
const FUT3 = new THREE.Group(); FUT3.position.set(CX + 40, 0, -20); qs.add(FUT3);
{ const fl = box(60, 0.04, 40, mat('#2a4a3a')); fl.position.set(0, 0.03, -6); FUT3.add(fl);
  for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.2, 8), mat('#2a6a3a')); t.position.set(-8 + i * 5, 1.6, 6); FUT3.add(t); }
  for (let i = 0; i < 9; i++) { const h = 8 + R() * 14; const t = new THREE.Mesh(new THREE.CylinderGeometry(0.8 + R(), 1.6 + R(), h, 8), mat(['#8a8aa0', '#6a7a9a', '#a0a0b8'][i % 3])); t.position.set(-14 + i * 3.5, h / 2, -10 - R() * 8); FUT3.add(t);
    const top = new THREE.Mesh(new THREE.ConeGeometry(1.0, 2.0, 8), gl('#b090ff')); top.position.set(t.position.x, h + 1, t.position.z); FUT3.add(top);
    for (let y = 2; y < h - 1; y += 2.2) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.3 + R() * 0.3, 0.06, 4, 20), gl('#8ae0ff')); r.rotation.x = Math.PI / 2; r.position.set(t.position.x, y, t.position.z); FUT3.add(r); } }
  for (let i = 0; i < 6; i++) { const v = box(1.0, 0.2, 0.4, gl('#ffe080')); v.position.set(-10 + i * 4, 6 + (i % 3), -4); FUT3.add(v); } }
const VEIL3 = new THREE.Mesh(new THREE.PlaneGeometry(90, 50), new THREE.MeshBasicMaterial({ color: '#7ae0a0', transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false })); VEIL3.position.set(CX + 40, 20, -18); qs.add(VEIL3);
const tFarm = tag('外から見れば、静かな農業の国', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tFarm);
const tCity = tag('でも森の奥に、未来都市が隠れている', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tCity);

// ---------- 4段目. 赤い衣の女性たちが槍を立てて並ぶ（x=200）→ 光る作業台で道具をつくる若い女性 ----------
const DX = 200;
{ const fl = box(16, 0.04, 10, mat('#4a4048')); fl.position.set(DX, 0.03, -3); qs.add(fl); const wl = box(16, 6, 0.3, mat('#3a3240')); wl.position.set(DX, 3, -8); qs.add(wl);
  for (let i = 0; i < 4; i++) { const p = box(0.12, 5, 0.12, gl('#b090ff')); p.position.set(DX - 6 + i * 4, 2.5, -7.8); qs.add(p); } }
const GUARDS4 = []; for (let i = 0; i < 6; i++) { const g = person(GUARD, DX - 2.5 + i * 1.0, -4.2 + Math.abs(i - 2.5) * 0.3, 0); const sp = spear(2.4); sp.position.set(0.42, 0, 0.1); g.add(sp); g.userData.arms[1].rotation.x = -0.3; GUARDS4.push(g); }
const LAB4 = new THREE.Group(); LAB4.position.set(DX + 40, 0, 0); qs.add(LAB4);
{ const fl = box(10, 0.04, 8, mat('#2a2a36')); fl.position.set(0, 0.03, -2); LAB4.add(fl); const wl = box(10, 5, 0.2, mat('#1e1e2a')); wl.position.set(0, 2.5, -5.4); LAB4.add(wl);
  const tb = box(2.8, 0.1, 1.2, gl('#2a3a5a')); tb.position.set(0, 0.95, -2.2); LAB4.add(tb); const leg = box(2.6, 0.9, 1.0, mat('#3a3a48')); leg.position.set(0, 0.45, -2.2); LAB4.add(leg);
  for (let i = 0; i < 5; i++) { const sc = box(1.0, 0.6, 0.03, gl(['#5ae0ff', '#b090ff', '#7aff9a'][i % 3], 0.55)); sc.position.set(-2.4 + i * 1.2, 2.3 + (i % 2) * 0.5, -4.6); LAB4.add(sc); } }
const SIS4 = person(SIS, DX + 40, -1.3, Math.PI); SIS4.userData.arms.forEach(a => a.rotation.x = -1.1);
const GADGET4 = new THREE.Group(); { const b = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.05, 8, 20), gl('#b090ff')); GADGET4.add(b); for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.22 + i * 0.07, 0.012, 4, 30), gl('#8ae0ff', 0.6)); GADGET4.add(r); } }
GADGET4.position.set(DX + 40, 1.25, -2.2); qs.add(GADGET4);
const LAB4L = new THREE.PointLight('#8ae0ff', 2.0, 6); LAB4L.position.set(DX + 40, 2.0, -1.6); qs.add(LAB4L);
const tGuard = tag('王を守るのは、槍を持つ女性たち', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tGuard);
const tSis = tag('天才の妹が、最新の道具をつくる', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tSis);

// ---------- 5段目. 映画館（x=260）。白く光るスクリーンと赤い座席、金色の年号 → 大地の色の大陸の形 ----------
const EX = 260;
{ const fl = box(12, 0.04, 10, mat('#2a1e22')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(12, 6, 0.2, mat('#1a1418')); wl.position.set(EX, 3, -6.4); qs.add(wl);
  const scr = box(7, 3.4, 0.05, gl('#e8e4f0')); scr.position.set(EX, 3.2, -6.25); qs.add(scr);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const st = box(0.7, 0.8, 0.6, mat('#8a2a32')); st.position.set(EX - 3 + i * 1.0, 0.4 + r * 0.25, 0.2 + r * 1.1); qs.add(st); } }
const MAP5 = new THREE.Group(); { // 角ばった大陸の形（無地）
  const pts = [[0, 1.6], [0.9, 1.4], [1.4, 0.8], [1.6, 0.2], [1.1, -0.6], [0.6, -1.5], [0.2, -1.8], [-0.2, -1.0], [-0.6, -0.2], [-1.4, 0.2], [-1.5, 0.9], [-0.8, 1.5]];
  const sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); sh.closePath();
  const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), gl('#d89a4a')); MAP5.add(m);
  const dot = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16), gl('#b090ff')); dot.position.set(0.7, -0.1, 0.01); MAP5.add(dot); MAP5.userData.dot = dot; }
MAP5.position.set(EX, 3.2, -6.1); qs.add(MAP5);
const N18 = tag('2018', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N18);
const t2018 = tag('2018年の、アメリカ映画', { size: 52, w: 740, bg: '#e6b450', color: '#14161c', sx: 1.75 }); qs.add(t2018);
const tHero = tag('アフリカの架空の国の、ヒーロー', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tHero);

// ---------- 6段目. 夜の谷（x=320）。紫に光る隕石の結晶 → 黒い豹のスーツの王が月明かりの下を駆ける ----------
const FX = 320;
{ const fl = box(40, 0.04, 30, mat('#1e1c28')); fl.position.set(FX, 0.03, -8); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshBasicMaterial({ color: '#141430', fog: false })); sky.position.set(FX, 14, -40); qs.add(sky);
  const moon = new THREE.Mesh(new THREE.CircleGeometry(2.2, 32), new THREE.MeshBasicMaterial({ color: '#f0ecd8', fog: false })); moon.position.set(FX + 8, 14, -39); qs.add(moon);
  for (let i = 0; i < 7; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(2 + R() * 2), mat('#2e2a38')); r.position.set(FX - 14 + i * 4.6, 0.6, -18 - R() * 4); qs.add(r); } }
const ROCK6 = new THREE.Group(); { const core = new THREE.Mesh(new THREE.DodecahedronGeometry(1.3), mat('#3a3448')); ROCK6.add(core);
  for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.3 + R() * 0.35), gl(i % 2 ? '#b090ff' : '#8a5aff')); const a = i * 0.7; c.position.set(Math.cos(a) * 1.1, Math.sin(a * 1.3) * 0.9, Math.sin(a) * 1.1); c.scale.y = 1.8; c.lookAt(0, 0, 0); ROCK6.add(c); } }
ROCK6.position.set(FX - 3, 1.4, -8); qs.add(ROCK6);
const GLOW6 = new THREE.PointLight('#a070ff', 3.2, 10); GLOW6.position.set(FX - 3, 2.4, -6.5); qs.add(GLOW6);
const PANTHER6 = suitUp(person(SUIT, FX + 3, -6, Math.PI / 2));
const MOON6 = new THREE.DirectionalLight('#c8d0ff', 0.8); MOON6.position.set(FX + 8, 14, -20); MOON6.target.position.set(FX, 0, -6); qs.add(MOON6); qs.add(MOON6.target);
const tMetal = tag('空から落ちた、最強の金属', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tMetal);
const tSuit = tag('黒い豹のスーツで戦う王', { size: 48, w: 820, bg: '#e6b450', color: '#14161c', sx: 1.9 }); qs.add(tSuit);

// ---------- shots ----------
const ALL = [tLoss, tKing, tDuel, tFist, tFarm, tCity, tGuard, tSis, t2018, tHero, tMetal, tSuit, Q1, N18];
function base() { S.reset(); ALL.forEach(x => x.visible = false); MOON6.intensity = 0; }

function shotThrone(t, quiz = 0) { // 1段目 0〜9：突然、父を亡くした若者。明日から、この国の王になる（0秒目がサムネ）
  base(); S.aim(AX, -6); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 0.9; S.darken(0.2);
  const k = quiz ? 7 : t;
  CANDLES1.forEach((f, i) => f.scale.setScalar(1 + Math.sin(k * 9 + i) * 0.2));
  TL1.intensity = 3.4 + Math.sin(k * 1.3) * 0.5;
  KING1.userData.head.rotation.x = k < 4.5 ? 0.25 : lerp(0.25, -0.15, ease(clamp((k - 4.5) / 1.5)));
  const u = ease(clamp(t / 9));
  if (quiz) look(AX + 1.3, 1.8, 2.2, AX - 0.3, 1.7, -8, 56);
  else look(AX + lerp(1.8, 1.3, u), lerp(1.6, 1.8, u), lerp(1.2, 2.2, u), AX - 0.3, 1.7, -8, 56);
  Q1.position.set(AX, 4.6, -8.2); Q1.userData.pop(0);
  pin(tLoss, 1.05); pin(tKing, 1.05);
  if (!quiz) { tLoss.userData.pop((t - 1.6) / 0.35); if (t > 4.6) tLoss.visible = false; tKing.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotDuel(t) { // 2段目 9〜17：王になるには、決闘に勝つこと。挑戦者と、素手でぶつかり合う
  base(); S.aim(BX, -4); lift(0); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.35, '#1a0e08');
  FIRE2.forEach((f, i) => f.scale.set(1, 1 + Math.sin(t * 11 + i) * 0.2, 1));
  CROWD2.forEach((p, i) => { p.userData.arms.forEach(a => a.rotation.x = -2.6 + Math.sin(t * 6 + i) * 0.3); });
  const late = t > 4.3;
  const g = late ? Math.sin((t - 4.3) * 5) : Math.sin(t * 2);
  KING2.position.x = BX - 1.1 + (late ? 0.35 * Math.max(0, g) : 0); RIV2.position.x = BX + 1.1 - (late ? 0.35 * Math.max(0, -g) : 0);
  KING2.userData.arms.forEach((a, i) => a.rotation.x = -1.3 + (late ? (i ? g : -g) * 0.5 : 0)); RIV2.userData.arms.forEach((a, i) => a.rotation.x = -1.3 + (late ? (i ? -g : g) * 0.5 : 0));
  if (!late) { const u = ease(t / 4.3); look(BX + lerp(-3, 3, u), lerp(4.2, 3.4, u), lerp(3.6, 3.0, u), BX, 1.0, -4, 60); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(0.4, -0.4, v), lerp(1.9, 1.8, v), lerp(1.8, 1.4, v), BX, 1.0, -3.6, 60); }
  pin(tDuel, 1.05); pin(tFist, 1.05);
  tDuel.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tDuel.visible = false; tFist.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotLand(t) { // 3段目 17〜25：外から見れば、静かな農業の国。でも森の奥に、未来都市が隠れている
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(CX, -10); S.hemi.intensity = 1.1; S.key.intensity = 1.0; const u = ease(t / 4.3); look(CX + lerp(-6, -2, u), lerp(3.2, 2.6, u), lerp(4, 2, u), CX, 1.2, -10, 60); }
  else { S.aim(CX + 40, -20); S.hemi.intensity = 0.9; S.key.intensity = 0.8; S.darken(0.3, '#20102a'); const v = ease(clamp((t - 4.3) / 3.7));
    VEIL3.material.opacity = lerp(0.55, 0.06, v);
    look(CX + 40 + lerp(-2, 0, v), lerp(2.2, 3.4, v), lerp(4, -4, v), CX + 40, lerp(5, 8, v), -30, 62); }
  pin(tFarm, 1.05); pin(tCity, 1.05);
  tFarm.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tFarm.visible = false; tCity.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotGuard(t) { // 4段目 25〜33：王を守るのは、槍を持つ女性たち。天才の妹が、最新の道具をつくる
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(DX, -4); S.hemi.intensity = 0.8; S.key.intensity = 0.7; GUARDS4.forEach((g, i) => g.position.y = Math.max(0, Math.sin(t * 3 - i * 0.5)) * 0.03);
    const u = ease(t / 4.3); look(DX + lerp(-2.6, 1.8, u), lerp(1.9, 2.0, u), lerp(0.4, 0.6, u), DX + lerp(-1.2, 1.0, u), 1.5, -4.3, 60); }
  else { S.aim(DX + 40, -2); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.5); const v = ease(clamp((t - 4.3) / 3.7));
    GADGET4.rotation.y = t * 1.6; GADGET4.rotation.x = 0.4; GADGET4.children.forEach((c, i) => i && (c.rotation.x = t * (1 + i * 0.4)));
    SIS4.userData.head.rotation.x = 0.3;
    look(DX + 40 + lerp(1.4, 0.8, v), lerp(2.3, 2.2, v), lerp(-5.2, -4.8, v), DX + 40, 1.1, -1.6, 58); }
  pin(tGuard, 1.05); pin(tSis, 1.05);
  tGuard.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tGuard.visible = false; tSis.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFilm(t) { // 5段目 33〜42：2018年の、アメリカ映画。アフリカの架空の国の、ヒーロー
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.8, '#04030a');
  const late = t > 4.3;
  MAP5.visible = late; MAP5.scale.setScalar(late ? ease(clamp((t - 4.4) / 0.6)) : 0.01); MAP5.userData.dot.scale.setScalar(1 + Math.sin(t * 6) * 0.25);
  N18.position.set(EX, 3.2, -5.9); N18.userData.pop((t - 0.9) / 0.3); if (late) N18.visible = false;
  const u = ease(t / 9);
  look(EX + lerp(-0.6, 0.4, u), lerp(2.0, 2.3, u), lerp(3.4, 2.4, u), EX, 2.8, -6, 62);
  pin(t2018, 1.05); pin(tHero, 1.05);
  t2018.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2018.visible = false; tHero.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotPanther(t) { // 6段目 42〜49（決め手）：空から落ちた、最強の金属。黒い豹のスーツで戦う王
  base(); S.aim(FX, -6); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.6, '#06061a'); MOON6.intensity = 0.8;
  ROCK6.rotation.y = t * 0.4; GLOW6.intensity = 3.0 + Math.sin(t * 4) * 0.6;
  const late = t > 3.4;
  PANTHER6.visible = late;
  if (late) { const w = clamp((t - 3.4) / 3.6); PANTHER6.position.set(FX + lerp(4, -1, w), 0, -5.2); poseWalk(PANTHER6, t * 12, 1.3); PANTHER6.rotation.y = -Math.PI / 2; }
  if (!late) { const u = ease(t / 3.4); look(FX - 3 + lerp(-3.4, 1.4, u), lerp(2.8, 2.4, u), lerp(0.4, -0.4, u), FX - 3, 1.0, -8, 60); }
  else { const v = ease(clamp((t - 3.4) / 3.6)); look(FX + lerp(-2.0, -3.0, v), lerp(1.4, 1.3, v), lerp(-2.4, -2.6, v), PANTHER6.position.x, 1.2, -5.2, 58); }
  pin(tMetal, 1.05); pin(tSuit, 1.05);
  if (!late) tMetal.userData.pop((t - 0.3) / 0.35); else tSuit.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（玉座に戻る）
  shotThrone(7, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotThrone(t, 0) },
  { a: 9, b: 17, f: shotDuel },
  { a: 17, b: 25, f: shotLand },
  { a: 25, b: 33, f: shotGuard },
  { a: 33, b: 42, f: shotFilm },
  { a: 42, b: 49, f: shotPanther },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '突然、<br>父を亡くした若者。'],
  [5.0, 9.0, '明日から、<br>この国の王になる。'],
  [9.2, 13.2, '王になるには、<br>決闘に勝つこと。'],
  [13.2, 17.0, '挑戦者と、<br>素手でぶつかり合う。'],
  [17.2, 21.0, '外から見れば、<br>静かな農業の国。'],
  [21.0, 25.0, 'でも森の奥に、<br>未来都市が隠れている。'],
  [25.2, 29.0, '王を守るのは、<br>槍を持つ女性たち。'],
  [29.0, 33.0, '天才の妹が、<br>最新の道具をつくる。'],
  [33.2, 37.4, '2018年の、<br>アメリカ映画。'],
  [37.4, 41.8, 'アフリカの架空の国の、<br>ヒーロー。'],
  [42.2, 45.6, '空から落ちた、<br>最強の金属。'],
  [45.6, 49.0, '黒い豹のスーツで<br>戦う王。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ブラックパンサー。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q190', v2: true, answer: 'ブラックパンサー',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 19010,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'poof', 0.4], [5.0, 'bubble'], [9.0, 'whoosh'], [13.4, 'drone', 0.4], [17.0, 'whoosh'], [21.4, 'bubble'], [25.0, 'whoosh'], [29.2, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ブラックパンサー': 'ブラックパンサー', '突然': 'とつぜん', '父を亡くした若者': 'ちちをなくしたわかもの', '明日から': 'あしたから', 'この国の王': 'このくにのおう', '王になるには': 'おうになるには', '決闘に勝つ': 'けっとうにかつ', '挑戦者': 'ちょうせんしゃ', '素手で': 'すでで', '外から見れば': 'そとからみれば', '静かな農業の国': 'しずかなのうぎょうのくに', '森の奥': 'もりのおく', '未来都市': 'みらいとし', '隠れている': 'かくれている', '王を守る': 'おうをまもる', '槍を持つ女性': 'やりをもつじょせい', '天才の妹': 'てんさいのいもうと', '最新の道具': 'さいしんのどうぐ', '2018年': 'にせんじゅうはちねん', 'アメリカ映画': 'アメリカえいが', 'アフリカの架空の国': 'アフリカのかくうのくに', '空から落ちた': 'そらからおちた', '最強の金属': 'さいきょうのきんぞく', '黒い豹': 'くろいひょう', '戦う王': 'たたかうおう', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n突然、父を亡くした若者。明日から、この国の王になる。王になるには、決闘に勝つこと。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', 'マーベル', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'ブラックパンサー', info: 'Disney+｜映画・134分', answerSize: 104 });
