import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeWoman, makeMan, label, pop } from '../satire-kit.js';
import { makeSweat, poseClear, poseSit } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeTent, makePipeChair, makeBed, makeAlarm, makeTable } from '../scenes/home.js';
import { makeDoc } from '../scenes/hanko.js';

// もしも少年野球から、お茶当番が消えたら？（社会の消えたら・台本 S157）
// 2026/11/30 ゆうと承認（投稿サーバーで ok）。お茶当番・車出し・監督のお弁当を新入りの母親に回す古株ママ（チームで強い側）が困る回。
// 後半で それを 伝統 と言ってベンチで座っている監督 に返す（女叩きの回。若い女性は笑われる側にしない）
// 数字は使わない（1週目〜3週目・次の春 は筋の中の時間）。実在のチーム・連盟・ユニフォーム・ロゴは出さない（ユニフォームは無地）
// 子どもは笑わない（練習の絵は楽しく）。古株ママの年齢や見た目をばかにしない（叩くのは当番を押しつけるふるまい）

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#a8cce8', ground: '#c8a878' }); hemi.intensity = 1.3;
const FURU = makeWoman({ shirt: '#e8783a', hair: '#5a3a2a', pants: '#3a3f4e' }); S.add(FURU); // 古株ママ
const sweatF = makeSweat(); FURU.userData.head.add(sweatF);
const SHIN = makeWoman({ shirt: '#9ac0d8', hair: '#2a1a14', pants: '#4a4f5e' }); S.add(SHIN); // 新入りのママ
const KANTOKU = makeMan({ shirt: '#f4f4f2', pants: '#3a3f4e', hair: '#9a9a9a' }); S.add(KANTOKU); // 監督
const CAPK = box(0.44, 0.1, 0.44, mat('#2a3a6a')); CAPK.position.y = 0.5; KANTOKU.userData.head.add(CAPK); const BRIMK = box(0.3, 0.03, 0.2, mat('#2a3a6a')); BRIMK.position.set(0, 0.47, 0.28); KANTOKU.userData.head.add(BRIMK);
const BELLY = box(0.46, 0.32, 0.16, mat('#f4f4f2')); BELLY.position.set(0, 1.02, 0.17); KANTOKU.add(BELLY);
const sweatK = makeSweat(); KANTOKU.userData.head.add(sweatK);
const KIDS = []; for (let i = 0; i < 12; i++) { const p = makeMan({ shirt: '#f4f4f2', pants: '#e8e8e4', hair: '#2a211c', scale: 0.55 }); const c = box(0.44, 0.1, 0.44, mat('#2a3a6a')); c.position.y = 0.5; p.userData.head.add(c); const b = box(0.3, 0.03, 0.2, mat('#2a3a6a')); b.position.set(0, 0.47, 0.28); p.userData.head.add(b); S.add(p); KIDS.push(p); }
const OYA = [makeWoman({ shirt: '#c8b0e0', hair: '#3a2620' }), makeMan({ shirt: '#5a7a5a', hair: '#1d1a19' })]; OYA.forEach(p => S.add(p));

// ---------- A：グラウンドのテント（原点） ----------
flat(40, 24, '#c8a878', 0, -6);
const GRASS = flat(60, 30, '#7aa85a', 0, -26, -0.85);
const FENCE = box(30, 2.2, 0.08, new THREE.MeshLambertMaterial({ color: '#9aa4ae', transparent: true, opacity: 0.6 })); FENCE.position.set(0, 1.1, -14); S.add(FENCE);
const TENT = makeTent({ color: '#3f7fd0', w: 3.6, d: 2.6, h: 2.4 }); TENT.position.set(0, 0, -1.2); S.add(TENT);
const TTABLE = makeTable({ w: 1.6, d: 0.7, h: 0.7, color: '#d8d0c0' }); TTABLE.position.set(0.6, 0, -1.6); S.add(TTABLE);
const KCHAIR = makePipeChair('#4a5a7a'); KCHAIR.position.set(-0.9, 0, -1.9); S.add(KCHAIR);
const BENCH = box(4, 0.08, 0.4, mat('#8a6a42')); BENCH.position.set(4.2, 0.45, -2.6); S.add(BENCH);
for (const dx of [-1.8, 0, 1.8]) { const l = box(0.08, 0.45, 0.35, mat('#6a5a48')); l.position.set(4.2 + dx, 0.22, -2.6); S.add(l); }
const JUG = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.42, 14), mat('#e85a3a')); b.position.y = 0.21; JUG.add(b); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 14), mat('#f4f4f2')); l.position.y = 0.44; JUG.add(l); } S.add(JUG);
const BENTO = new THREE.Group(); { const b = box(0.36, 0.08, 0.26, mat('#2a2e38')); BENTO.add(b); const r = box(0.16, 0.02, 0.22, mat('#fbfbf6')); r.position.set(-0.08, 0.05, 0); BENTO.add(r); const o = box(0.12, 0.03, 0.2, mat('#e8782a')); o.position.set(0.09, 0.05, 0); BENTO.add(o); } S.add(BENTO);
const TOBAN = makeDoc({ title: '当番表', rows: ['お茶', 'お弁当', '車出し', '洗濯'], head: '#c8242c', w: 0.6, h: 0.8 }); ['新入り', '新入り', '新入り', '新入り'].forEach((v, i) => TOBAN.userData.fill(i, v)); S.add(TOBAN);
const sparkA = makeSparkles(80, 0.05, 0xfff2c0); S.add(sparkA.points);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const mukashi = label('昔からこうなの', { w: 900, size: 96, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.0 }); S.add(mukashi);
const donichi = label('親の土日 全部', { w: 768, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.95 }); S.add(donichi);
const nashi = label('お茶もお弁当も なし', { w: 1000, size: 92, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 1.2 }); S.add(nashi);
const WEEK = ['1週目', '2週目', '3週目'].map(s => { const l = label(s, { w: 512, size: 110, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 0.55 }); S.add(l); return l; });
const SUITO = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 12), mat('#3a8a5a')); S.add(SUITO);
const jibun = label('自分の水筒', { w: 640, size: 100, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 0.75 }); S.add(jibun);
const touban = label('当番はありますか？', { w: 1000, size: 92, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.15 }); S.add(touban);
const nai = label('ないです', { w: 512, size: 110, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 0.65 }); S.add(nai);

// ---------- B：遠征の車（x=60） ----------
const BX = 60;
flat(30, 10, '#6a6a72', BX, 0);
function makeCar(color) { const g = new THREE.Group(); const b = box(1.7, 0.6, 3.6, mat(color)); b.position.y = 0.55; g.add(b); const c = box(1.5, 0.6, 2.0, mat(color)); c.position.set(0, 1.15, -0.2); g.add(c); const w = box(1.52, 0.42, 1.6, new THREE.MeshBasicMaterial({ color: '#9fc6e8' })); w.position.set(0, 1.15, -0.2); g.add(w); for (const [x, z] of [[-0.8, 1.2], [0.8, 1.2], [-0.8, -1.2], [0.8, -1.2]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.2, 14), mat('#1a1a1e')); t.rotation.z = Math.PI / 2; t.position.set(x, 0.32, z); g.add(t); } return g; }
const CARS = ['#e8e8e4', '#5a7aa8'].map(c => { const g = makeCar(c); S.add(g); return g; });
const ikeru = label('行ける人だけ', { w: 768, size: 100, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 0.95 }); S.add(ikeru);

// ---------- C：寝室（x=90） ----------
const CX = 90;
room({ x: CX, w: 6, d: 5, h: 3.0, wall: '#efe6d6', floor: '#b8966a' });
const BED = makeBed({ blanket: '#e8a07a' }); BED.position.set(CX, 0, -1.2); BED.userData.blanket.position.y = 0.92; BED.userData.blanket.position.z = 0.55; S.add(BED);
const ALARM = makeAlarm(); ALARM.position.set(CX + 1.3, 0.55, -2.0); ALARM.scale.setScalar(0.7); S.add(ALARM);
const NIGHT = box(0.5, 0.55, 0.45, mat('#8a6a4c')); NIGHT.position.set(CX + 1.3, 0.27, -2.0); S.add(NIGHT);
const nebou = label('初めての 寝坊', { w: 768, size: 100, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 0.95 }); S.add(nebou);
const zzz = label('Zzz', { w: 384, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.45 }); S.add(zzz);

// ---------- D：入団の紙・次の春（x=120） ----------
const DX = 120;
room({ x: DX, w: 6, d: 5, h: 3.0, wall: '#f2ece0', floor: '#c9b8a0' });
const DTABLE = makeTable({ w: 1.4, d: 0.8, h: 0.72, color: '#c9a77a' }); DTABLE.position.set(DX, 0, -1.4); S.add(DTABLE);
const NYUDAN = makeDoc({ title: '入団届', rows: ['名前', '学年', '保護者'], head: '#3a6ab2', w: 0.6, h: 0.8 }); S.add(NYUDAN);
const tomo = label('共働きの家', { w: 640, size: 100, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 0.8 }); S.add(tomo);
const PARENTS2 = [makeWoman({ shirt: '#d88a6a', hair: '#3a2620' }), makeMan({ shirt: '#4f6a8f', hair: '#1d1a19' })]; PARENTS2.forEach(p => S.add(p));
const SAKURA = []; for (let i = 0; i < 3; i++) { const g = new THREE.Group(); const tr = box(0.2, 1.6, 0.2, mat('#6a4a32')); tr.position.y = 0.8; g.add(tr); const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.0, 0), mat('#f4b8c8', { flatShading: true })); c.position.y = 2.0; g.add(c); g.position.set(-3.5 + i * 3.5, 0, -6); S.add(g); SAKURA.push(g); }
const fueru = label('少しだけ 増える', { w: 768, size: 100, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 0.95 }); S.add(fueru);

// ---------- 結果・ひねり ----------
const otona = label('困ったのは 大人たち', { w: 1000, size: 92, color: '#fff', bg: 'rgba(214,30,40,.98)', sx: 1.2 }); S.add(otona);
const kaihi = label('会費', { w: 384, size: 130, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.55 }); S.add(kaihi);
const dentou = label('伝統', { w: 384, size: 120, color: '#fff', bg: 'rgba(110,116,128,.96)', sx: 0.5 }); S.add(dentou);
const ENV = new THREE.Group(); { const e = box(0.5, 0.32, 0.02, mat('#f4ecd8')); ENV.add(e); const f = box(0.5, 0.02, 0.025, mat('#d8ccb0')); f.position.y = 0.1; ENV.add(f); } S.add(ENV);

const LABELS = [katamaru, mukashi, donichi, nashi, ...WEEK, jibun, touban, nai, ikeru, nebou, zzz, tomo, fueru, otona, kaihi, dentou];
const PEOPLE = [FURU, SHIN, KANTOKU, ...KIDS, ...OYA, ...PARENTS2];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatF.userData.set(0); sweatK.userData.set(0);
  JUG.visible = false; BENTO.visible = false; TOBAN.visible = false; SUITO.visible = false; NYUDAN.visible = false; ENV.visible = false; CARS.forEach(c => c.visible = false); SAKURA.forEach(s => s.visible = false);
  S.background.set('#a8cce8');
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.3;
function kantokuSit() { KANTOKU.visible = true; KANTOKU.position.set(-0.9, 0.06, -1.9); poseSit(KANTOKU); KANTOKU.position.y += 0.06; KANTOKU.userData.arms.forEach(a => a.rotation.set(-0.3, 0, 0)); }
function kidsPlay(t, n = 8, x0 = 0, z0 = -7) { KIDS.forEach((p, i) => { p.visible = i < n; const a = t * 0.8 + i * 0.8; p.position.set(x0 - 4 + (i % 6) * 1.6 + Math.sin(a) * 0.3, 0, z0 - Math.floor(i / 6) * 1.6); p.rotation.y = Math.PI * 0.1 * Math.sin(a); poseWalk(p, t * 7 + i, 0.6); }); }
// 古株ママが当番表を差し出す（k=1 で腕を伸ばす）
function hand(k = 1) {
  FURU.visible = true; FURU.position.set(0.1, 0, -0.6); FURU.rotation.y = 0.55; FURU.userData.arms[1].rotation.set(-1.4 * k, 0, 0.1);
  SHIN.visible = true; SHIN.position.set(1.3, 0, -0.1); SHIN.rotation.y = -1.0; SHIN.userData.arms.forEach(a => a.rotation.set(-0.2, 0, 0));
}
function docInHand() { FURU.updateMatrixWorld(); const v = new THREE.Vector3(0, -0.66, 0.1); FURU.userData.arms[1].localToWorld(v); return v; }
function tentCam(u = 0) { look(lerp(0.9, 0.8, u), lerp(2.0, 1.95, u), lerp(4.8, 4.4, u), 0.6, 1.62, -0.8, 50); }
function shot0(t) { // 0秒＝サムネ：グラウンドのテントで、新入りのママに渡されかけた 当番表 が、パッと消える
  reset(); lift(0); kantokuSit(); kidsPlay(t); hand(1);
  const v = docInHand();
  if (t < TP) { TOBAN.visible = true; TOBAN.position.copy(v); TOBAN.position.y += 0.15; TOBAN.rotation.set(0, 0.55, 0); TOBAN.scale.setScalar(1.4); }
  else { sparkA.init([[v.x, v.y + 0.15, v.z]], 0.5, 0.5); sparkA.set(clamp((t - TP) / 0.7)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; }
  tentCam(ease(clamp(t / 3)) * 0.3);
  return S;
}
function sKatamaru(t, d) { // 当番表を渡そうとした古株ママが、手を伸ばしたまま固まる
  reset(); lift(150); kantokuSit(); kidsPlay(t); hand(1); sweatF.userData.set(clamp(t / d * 2), t);
  if (t > d * 0.45) say(katamaru, t, d * 0.45, 0.1, 2.35, -0.6, 0.36);
  const u = ease(clamp(t / d)); look(lerp(1.3, 1.1, u), 1.65, lerp(3.2, 2.8, u), 0.5, 1.3, -0.5, 50);
  return S;
}
function sFuman(t, d) { // 新入りの親たちの不満から。子どもを入れたら、親の土日が全部消えた
  reset(); lift(150); kantokuSit(); kidsPlay(t); hand(0.3); SHIN.userData.head.rotation.x = 0.25;
  if (t < d * 0.5) say(mukashi, t, 0.2, 0.0, 2.15, -0.5, 0.85); else say(donichi, t, d * 0.5, 1.2, 2.2, -0.1, 0.8);
  tentCam(0.5);
  return S;
}
function sWeek1(t, d) { // 1週目。監督の前に、お茶とお弁当が出てこない
  reset(); lift(150); kantokuSit(); kidsPlay(t); KANTOKU.userData.head.rotation.y = Math.sin(t * 2) * 0.4; KANTOKU.userData.arms[1].rotation.set(-1.0, 0, 0.2);
  if (t > d * 0.3) say(nashi, t, d * 0.3, -0.1, 1.75, -1.5, 0.75);
  setHud('お茶当番のない少年野球', '1週目', 1);
  look(0.45, 1.75, 2.7, -0.2, 1.0, -1.8, 50);
  return S;
}
function sWeek2(t, d) { // 2週目。遠征の車出しは、行ける人だけ
  reset(); lift(150); CARS.forEach((c, i) => { c.visible = true; c.position.set(BX - 1.3 + i * 2.6, 0, -1.5 - i * 0.3); });
  OYA.forEach((p, i) => { p.visible = true; p.position.set(BX - 1.3 + i * 2.6 + 1.1, 0, -0.4); p.rotation.y = -0.3; });
  KIDS.forEach((p, i) => { p.visible = i < 5; const x = BX - 3 + i * 0.7 + Math.min(1, t / d) * 0.8; p.position.set(x, 0, 0.3); p.rotation.y = Math.PI / 2; poseWalk(p, t * 7 + i, 0.8); });
  if (t > d * 0.4) say(ikeru, t, d * 0.4, BX + 0.6, 2.3, -1.2, 0.8);
  setHud('お茶当番のない少年野球', '2週目', 1);
  look(BX + 0.2, 2.3, 5.6, BX, 1.0, -0.8, 50);
  return S;
}
function sWeek3(t, d) { // 3週目。古株ママが、初めて土曜の朝に寝坊する
  reset(); lift(150); S.background.set('#efe6d6'); FURU.visible = true; FURU.position.set(CX, 0.84, -0.4); FURU.rotation.set(-Math.PI / 2, 0, 0); FURU.userData.head.rotation.x = -0.3;
  ALARM.userData.set('9:30', '#ff5a4a');
  say(zzz, t, 0.4, CX + 0.4, 1.35, -1.8, 0.4); if (t > d * 0.45) say(nebou, t, d * 0.45, CX + 0.2, 1.7, -1.4, 0.8);
  setHud('お茶当番のない少年野球', '3週目・土曜の朝', 1);
  look(CX + 0.9, 2.3, 2.7, CX + 0.45, 0.85, -1.5, 50);
  return S;
}
function sKomatta(t, d) { // でも、困ったのは、ママたちだけじゃなかった
  reset(); lift(150); kantokuSit(); kidsPlay(t); sweatK.userData.set(clamp(t / d), t); KANTOKU.userData.head.rotation.x = 0.2;
  const u = ease(clamp(t / d)); look(lerp(0.9, -0.5, u), lerp(1.7, 1.35, u), lerp(4.4, 1.4, u), lerp(0.5, -0.9, u), 1.0, -1.9, 50);
  return S;
}
function sSuito(t, d) { // 座っていただけの監督が、自分の水筒を持ってくる
  reset(); lift(150); kantokuSit(); kidsPlay(t); KANTOKU.userData.arms[1].rotation.set(-1.4, 0, 0.2);
  KANTOKU.updateMatrixWorld(); const v = new THREE.Vector3(0, -0.66, 0.08); KANTOKU.userData.arms[1].localToWorld(v); SUITO.visible = true; SUITO.position.copy(v);
  say(dentou, t, 0.2, -1.25, 1.75, -1.9, 0.42); if (t > d * 0.4) say(jibun, t, d * 0.4, -0.45, 1.5, -1.6, 0.5);
  look(-0.4, 1.4, 1.6, -0.8, 1.0, -1.9, 50);
  return S;
}
function sTaiken(t, d) { // 体験に来た親が、最初に聞くのは 当番はありますか？／ない と聞いて
  reset(); lift(150); kidsPlay(t); kantokuSit(); PARENTS2[0].visible = true; PARENTS2[0].position.set(1.2, 0, -0.2); PARENTS2[0].rotation.y = -0.9; PARENTS2[0].userData.arms[1].rotation.set(-0.6, 0, 0);
  KIDS[11].visible = true; KIDS[11].position.set(1.6, 0, 0.3); KIDS[11].rotation.y = -0.9;
  FURU.visible = true; FURU.position.set(0.0, 0, -0.7); FURU.rotation.y = 0.8;
  say(touban, t, 0.2, 0.9, 2.2, -0.2, 0.9); if (t > d * 0.55) { touban.visible = false; say(nai, t, d * 0.55, 0.0, 2.15, -0.6, 0.55); }
  tentCam(0.4);
  return S;
}
function sNyudan(t, d) { // 共働きの家が入団の紙を書く
  reset(); lift(150); S.background.set('#f2ece0');
  PARENTS2.forEach((p, i) => { p.visible = true; p.position.set(DX - 0.45 + i * 0.9, 0, -2.05); poseSit(p); p.position.y = 0.06; p.userData.arms.forEach(a => a.rotation.set(-1.1, 0, 0)); });
  NYUDAN.visible = true; NYUDAN.position.set(DX, 0.77, -1.35); NYUDAN.rotation.set(-Math.PI / 2, 0, 0); const n = Math.floor(t / (d / 3.5)); NYUDAN.userData.fill(0, n > 0 ? 'もしも 太郎' : ''); NYUDAN.userData.fill(1, n > 1 ? '3年' : ''); NYUDAN.userData.fill(2, n > 2 ? '共働き' : '');
  if (t > d * 0.3) say(tomo, t, d * 0.3, DX, 1.85, -1.8, 0.7);
  look(DX, 2.1, 0.6, DX, 0.75, -1.4, 50);
  return S;
}
function sHaru(t, d) { // 次の春、ベンチの子どもが、少しだけ増える
  reset(); lift(150); S.background.set('#cfe4f4'); SAKURA.forEach(s => s.visible = true);
  const n = 7 + Math.min(3, Math.floor(t / (d / 4)));
  KIDS.forEach((p, i) => { p.visible = i < n; p.position.set(4.2 - 1.8 + (i % 10) * 0.4, 0.06, -2.55); poseSit(p); p.position.y = 0.45 - 0.86 * 0.55 + 0.04 + 0.0; p.userData.arms.forEach(a => a.rotation.set(-0.3 + Math.sin(t * 4 + i) * 0.1, 0, 0)); });
  if (t > d * 0.45) say(fueru, t, d * 0.45, 4.2, 1.5, -2.3, 0.85);
  setHud('次の春', 'ベンチの子ども', 1);
  look(4.2, 1.3, 1.4, 4.2, 0.6, -2.6, 50);
  return S;
}
function sKekka(t, d) { // 結果：お茶当番が消えて、困ったのは子どもじゃなく、親の土日を当たり前に使っていた大人たちだった
  reset(); lift(150); kantokuSit(); kidsPlay(t); hand(0); FURU.userData.head.rotation.x = 0.25; KANTOKU.userData.arms[1].rotation.set(-1.4, 0, 0.2); KANTOKU.updateMatrixWorld(); const v = new THREE.Vector3(0, -0.66, 0.08); KANTOKU.userData.arms[1].localToWorld(v); SUITO.visible = true; SUITO.position.copy(v);
  if (t > d * 0.6) say(otona, t, d * 0.6, 0.3, 2.3, -0.8, 1.0);
  setTop('結果', '困ったのは 大人たち', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(lerp(0.8, 0.9, u), lerp(1.7, 2.0, u), lerp(3.8, 4.8, u), 0.4, 1.1, -0.8, 50);
  return S;
}
function sKaihi(t, d) { // お茶当番は、伝統じゃなく、監督のお茶を、新入りの母親の土日で払わせる、会費だったのかもしれない
  reset(); lift(150); kantokuSit(); kidsPlay(t); SHIN.visible = true; SHIN.position.set(0.1, 0, -1.0); SHIN.rotation.y = -0.9; SHIN.userData.arms[1].rotation.set(-1.3, 0, 0.1);
  JUG.visible = true; JUG.position.set(-0.4, 0.72, -1.55); BENTO.visible = true; BENTO.position.set(0.9, 0.76, -1.6);
  SHIN.updateMatrixWorld(); const v = new THREE.Vector3(0, -0.66, 0.1); SHIN.userData.arms[1].localToWorld(v); ENV.visible = t > d * 0.35; ENV.position.copy(v); ENV.rotation.y = -0.9;
  say(dentou, t, 0.2, -0.9, 2.05, -1.9, 0.45); if (t > d * 0.35) { dentou.visible = false; say(kaihi, t, d * 0.35, -0.2, 2.0, -1.2, 0.5); }
  look(0.4, 1.6, 2.6, -0.3, 1.1, -1.4, 50);
  return S;
}
function sAsk(t) { reset(); lift(0); kantokuSit(); kidsPlay(t); hand(1); const v = docInHand(); TOBAN.visible = true; TOBAN.position.copy(v); TOBAN.position.y += 0.15; TOBAN.rotation.set(0, 0.55, 0); TOBAN.scale.setScalar(1.4); tentCam(0); return S; }

const NARR = { '当番表': 'とうばんひょう', '渡そう': 'わたそう', '古株': 'ふるかぶ', '手': 'て', '伸ばした': 'のばした', '固まる': 'かたまる', '新入り': 'しんいり', '親たち': 'おやたち', '不満': 'ふまん', '子ども': 'こども', '入れたら': 'いれたら', '親': 'おや', '土日': 'どにち', '全部': 'ぜんぶ', '消えた': 'きえた', '1週目': 'いっしゅうめ', '監督': 'かんとく', '前': 'まえ', 'お茶': 'おちゃ', 'お弁当': 'おべんとう', '出てこない': 'でてこない', '2週目': 'にしゅうめ', '遠征': 'えんせい', '車出し': 'くるまだし', '行ける人': 'いけるひと', '3週目': 'さんしゅうめ', '初めて': 'はじめて', '土曜': 'どよう', '朝': 'あさ', '寝坊': 'ねぼう', '困った': 'こまった', '座っていた': 'すわっていた', '自分': 'じぶん', '水筒': 'すいとう', '持ってくる': 'もってくる', '体験': 'たいけん', '来た': 'きた', '最初': 'さいしょ', '聞く': 'きく', '当番': 'とうばん', '聞いて': 'きいて', '共働き': 'ともばたらき', '家': 'いえ', '入団': 'にゅうだん', '紙': 'かみ', '書く': 'かく', '次の春': 'つぎのはる', '少し': 'すこし', '増える': 'ふえる', '結果：': '結果、', '当たり前': 'あたりまえ', '使っていた': 'つかっていた', '大人たち': 'おとなたち', '伝統': 'でんとう', '母親': 'ははおや', '払わせる': 'はらわせる', '会費': 'かいひ', '習い事': 'ならいごと' };
const P = planTimes([
  ['当番表を渡そうとした<br>古株ママが、', (t, d) => sKatamaru(t, 2 * d)],
  ['手を伸ばしたまま固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['新入りの親たちの不満から。<br>子どもを入れたら、', (t, d) => sFuman(t, 2 * d)],
  ['親の土日が全部消えた。', (t, d) => sFuman(t + d, 2 * d)],
  ['1週目。監督の前に、<br>お茶とお弁当が出てこない。', sWeek1],
  ['2週目。遠征の車出しは、<br>行ける人だけ。', sWeek2],
  ['3週目。古株ママが、初めて<br>土曜の朝に寝坊する。', sWeek3],
  ['でも、困ったのは、<br>ママたちだけじゃなかった。', sKomatta],
  ['座っていただけの監督が、<br>自分の水筒を持ってくる。', sSuito],
  ['体験に来た親が、最初に<br>聞くのは 当番はありますか？', (t, d) => sTaiken(t, 2 * d)],
  ['ない と聞いて、', (t, d) => sTaiken(t + d, 2 * d)],
  ['共働きの家が<br>入団の紙を書く。', sNyudan],
  ['次の春、ベンチの子どもが、<br>少しだけ増える。', sHaru],
  ['結果：お茶当番が消えて、<br>困ったのは子どもじゃなく、', (t, d) => sKekka(t, 2 * d)],
  ['親の土日を当たり前に<br>使っていた大人たちだった。', (t, d) => sKekka(t + d, 2 * d)],
  ['お茶当番は、伝統じゃなく、<br>監督のお茶を、', (t, d) => sKaihi(t, 3 * d)],
  ['新入りの母親の土日で<br>払わせる、', (t, d) => sKaihi(t + d, 3 * d)],
  ['会費だったのかもしれない。', (t, d) => sKaihi(t + 2 * d, 3 * d)],
  ['子どもの習い事、<br>親の当番あった？', sAsk],
], { shot0, endCard, start: 2.9, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0756',
    v2: true,
    tt: 'main',
    hookLine: 'グラウンドのテントで、新入りのママに渡されかけた 当番表 が、パッと消える。',
    series: '社会の消えたら',
    hookType: 'H2',
    cat: '日本の社会・人口・仕事',
    title: 'もしも少年野球から、お茶当番が消えたら？',
    titleHtml: 'もしも少年野球<br>から、お茶当番が<br>消えたら？',
    mood: 'tension', seed: 756, hits: [TP, P.at(13), P.at(17)], risers: [P.at(7)], impacts: [P.at(10, 0.2), P.at(12, 0.8)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(4, 0.3), 'bubble'], [P.at(5, 0.3), 'bubble'], [P.at(6, 0.3), 'bubble'], [P.at(8, 0.3), 'whoosh'], [P.at(10, 0.2), 'poof']],
    narr: NARR,
    ask: '子どもの習い事、親の当番あった？',
    caption: 'もしも少年野球から、お茶当番が消えたら？\n\n当番表を渡そうとした古株ママが、手を伸ばしたまま固まる。\n新入りの親たちの不満から。子どもを入れたら、親の土日が全部消えた。\n1週目。監督の前に、お茶とお弁当が出てこない。\n2週目。遠征の車出しは、行ける人だけ。\n3週目。古株ママが、初めて土曜の朝に寝坊する。\nでも、困ったのは、ママたちだけじゃなかった。\n座っていただけの監督が、自分の水筒を持ってくる。\n体験に来た親が、最初に聞くのは 当番はありますか？\nない と聞いて、共働きの家が入団の紙を書く。\n次の春、ベンチの子どもが、少しだけ増える。\n\n結果：お茶当番が消えて、困ったのは子どもじゃなく、親の土日を当たり前に使っていた大人たちだった。\nお茶当番は、伝統じゃなく、監督のお茶を、新入りの母親の土日で払わせる、会費だったのかもしれない。\n\n子どもの習い事、親の当番あった？ コメントで教えて。\n\n※登場する人物・チームは架空です',
    hashtags: ['もしもラボ', 'もしも', 'お茶当番', '少年野球', '親の負担'],
    endStats: [['困ったのは', '大人たち', 'もしもの結果'], ['次の春', 'ベンチが 少し増えた', 'もしもの結果'], ['お茶当番の正体', '会費', 'かもしれない']],
    sources: '※風刺ネタです（もしもの設定・登場するものは架空）',
  },
});
