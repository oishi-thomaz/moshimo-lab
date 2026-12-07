import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #202 塔の上のラプンツェル（アニメ映画・アメリカ・2010年・101分。Disney+ で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/tangled（定額：Disney Plus）で2026/12/07確認。Filmarks の配信欄でも ディズニープラス 見放題。
//   Filmarks 4.0・レビュー269,036件 filmarks.com/movies/31849）
// 確かめた事実（2026/12/07）：
//   ・Filmarks filmarks.com/movies/31849 ：日本の上映日 2011年3月12日・アメリカ・101分・ファミリー／アニメ
//   ・JustWatch の作品紹介（配給の紹介文）：魔法の髪を持つ少女は生まれてから18年近く、深い森の中の高い塔の上で暮らし、母親から恐ろしい“外の世界”に行くなと
//     命じられてきた。好奇心旺盛で、毎年の誕生日に夜空に現われる不思議な“灯り”の正体を知りたいと夢見ていた。18歳の誕生日の前日、王冠を盗んで逃亡中、
//     塔に迷い込んだ大泥棒を魔法の髪で捕らえ、彼に自分を塔から連れ出させる
//   ・ja.wikipedia.org 塔の上のラプンツェル：2010年公開のアメリカのコンピュータアニメーションによるミュージカル・ファンタジー映画。ディズニーの長編アニメーション第50作。
//     グリム兄弟の童話が原作。約21メートルの長い金髪には、傷を癒やす魔法の力が宿る。塔に入り込んだ泥棒をフライパンで気絶させる。絵画などの才能を持つ
// 構成（ヒント6段）：1 森の奥に、入口も階段もない建物・そのてっぺんで、ずっと暮らす女の子 → 2 主人公は、もうすぐ18歳・一度も、外に出たことがない
//   → 3 外は危ないと、母に言い聞かされて育つ・誕生日の夜、遠くの空に浮かぶ無数の光 → 4 迷い込んできたのは、お尋ね者の泥棒・光の場所まで案内させる約束
//   → 5 2010年の、アメリカのアニメ映画・グリム童話がもとの、ミュージカル → 6 決め手：とても長い、魔法の金色の髪・いちばん頼れる武器は、フライパン
// 結末・母親の正体・王女の秘密は言わない。人物の名前は出さない。アニメの絵・キャラクターのデザイン・ポスター・ロゴ・有名な場面の構図
//   （湖のボートと灯りの場面・塔の窓から髪を垂らす場面）は使わない。人と塔は汎用の3D
const S = quizStage({ bg: '#9ac8ee', floor: '#5a8a40', fogNear: 40, fogFar: 170 });
const qs = S.scene;
const R = rng(20210);

const GIRL = { skin: '#f6dcc4', hair: '#e8c040', shirt: '#9a6ac8', pants: '#b48ad8', skirt: true, long: true };
const MOM = { skin: '#ecd0b4', hair: '#1a1418', shirt: '#7a1a2a', pants: '#5a1420', skirt: true, long: true };
const THIEF = { skin: '#e8c09a', hair: '#5a3a1e', shirt: '#d8d0b8', pants: '#3a4a5a' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function longHair(p, len = 1.4) { const h = box(0.36, len, 0.08, mat('#e8c040')); h.position.set(0, 1.72 - len / 2, -0.22); p.add(h); return h; }
function tree(x, z, s = 1) { const g = new THREE.Group(); const tr = box(0.4 * s, 2 * s, 0.4 * s, mat('#6a4a2a')); tr.position.y = s; g.add(tr); const c = new THREE.Mesh(new THREE.ConeGeometry(1.6 * s, 3.6 * s, 8), mat(['#2a6a3a', '#3a7a3a', '#2a5a32'][Math.floor(R() * 3)])); c.position.y = 3.4 * s; g.add(c); g.position.set(x, 0, z); qs.add(g); return g; }
function makeTower() { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.9, 14, 20), mat('#b8a890')); body.position.y = 7; g.add(body);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.0, 2.6, 20), mat('#c8b8a0')); top.position.y = 15.3; g.add(top);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.9, 3.4, 20), mat('#6a3a8a')); roof.position.y = 18.3; g.add(roof);
  const win = box(1.1, 1.3, 0.2, gl('#ffe08a')); win.position.set(0, 15.3, 2.35); g.add(win);
  for (let i = 0; i < 10; i++) { const v = box(0.12, 4 + R() * 6, 0.12, mat('#3a7a3a')); v.position.set(Math.cos(i) * 1.85, 3 + R() * 5, Math.sin(i) * 1.85); g.add(v); }
  return g; }
function pan() { const g = new THREE.Group(); const d = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.06, 20), mat('#2a2a2e')); g.add(d); const hnd = box(0.05, 0.04, 0.4, mat('#4a3a2a')); hnd.position.z = 0.4; g.add(hnd); return g; }

// ---------- 1段目. 深い森（x=20）。木々の向こうに、入口のない高い塔 → 塔の窓の中、ひとりで本を読む女の子 ----------
const AX = 20;
{ const fl = box(60, 0.04, 50, mat('#4a7a38')); fl.position.set(AX, 0.03, -15); qs.add(fl);
  for (let i = 0; i < 30; i++) { const a = R() * Math.PI * 2, r = 8 + R() * 18; tree(AX + Math.cos(a) * r, -18 + Math.sin(a) * r * 0.7, 0.9 + R() * 0.7); }
  const cliff = new THREE.Mesh(new THREE.CylinderGeometry(9, 11, 4, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#8a8478', side: THREE.DoubleSide })); cliff.position.set(AX, 2, -18); qs.add(cliff);
  const fall = box(1.2, 4, 0.1, gl('#bfe8ff', 0.8)); fall.position.set(AX - 3, 2, -8.2); qs.add(fall); }
const TOWER1 = makeTower(); TOWER1.position.set(AX, 0, -18); qs.add(TOWER1);
// 塔の上の部屋（窓の内側。カメラを寄せたときだけ見える小さなセット）
const ROOM1 = new THREE.Group(); ROOM1.position.set(AX, 14.2, -18); qs.add(ROOM1);
{ const fl = new THREE.Mesh(new THREE.CircleGeometry(2.2, 24), mat('#a07a50')); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.02; ROOM1.add(fl);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.25, 2.4, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#e8d8b0', side: THREE.BackSide })); wall.position.y = 1.2; ROOM1.add(wall);
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.28; const pt = box(0.36, 0.5, 0.02, mat(['#f08a8a', '#8ac8f0', '#f0d870', '#a0e0a0', '#c8a0f0'][i % 5])); pt.position.set(Math.cos(a) * 2.18, 1.2 + (i % 3) * 0.4, Math.sin(a) * 2.18); pt.lookAt(0, pt.position.y, 0); ROOM1.add(pt); } }
const RWIN1 = box(1.0, 1.1, 0.04, gl('#bfe0ff')); RWIN1.position.set(0, 1.4, -2.15); ROOM1.add(RWIN1);
const GIRL1 = makePerson(GIRL); longHair(GIRL1, 1.5); GIRL1.position.set(0.2, 0.02, -0.9); GIRL1.rotation.y = 0.3; ROOM1.add(GIRL1); GIRL1.userData.arms.forEach(a => a.rotation.x = -1.0);
const BOOK1 = box(0.36, 0.26, 0.04, mat('#3a5a9a')); BOOK1.position.set(0.0, -0.62, 0.12); GIRL1.userData.arms[1].add(BOOK1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 1.6 }); qs.add(Q1);
const tTower = tag('森の奥に、入口も階段もない建物', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tTower);
const tLive = tag('そのてっぺんで、ずっと暮らす女の子', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tLive);

// ---------- 2段目. 塔の部屋（同じセット）。壁いっぱいの絵、窓から外を見つめる → カレンダーに丸、もうすぐ誕生日 ----------
const CAKE2 = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.18, 20), mat('#f8f0e8')); CAKE2.add(c); const cd = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.12, 8), mat('#f08ab0')); cd.position.y = 0.15; CAKE2.add(cd); const fl = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), gl('#ffc860')); fl.position.y = 0.24; CAKE2.add(fl); }
CAKE2.position.set(-0.9, 0.62, -0.5); ROOM1.add(CAKE2);
const TBL2 = box(0.8, 0.5, 0.6, mat('#7a5a3a')); TBL2.position.set(-0.9, 0.27, -0.5); ROOM1.add(TBL2);
const N18 = tag('18', { size: 110, w: 240, h: 170, bg: '#e6b450', color: '#14161c', sx: 0.5 }); qs.add(N18);
const t18 = tag('主人公は、もうすぐ18歳', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(t18);
const tNever = tag('一度も、外に出たことがない', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tNever);

// ---------- 3段目. 夜の塔の部屋（x=80 の別セット）。母が窓を閉める → 窓の外、遠くの空にたくさんの光が浮かぶ ----------
const BX = 80;
{ const fl = box(8, 0.04, 7, mat('#a07a50')); fl.position.set(BX, 0.03, -2.5); qs.add(fl);
  const wl = box(8, 3.6, 0.2, mat('#5a4a6a')); wl.position.set(BX, 1.8, -6); qs.add(wl);
  for (const s of [-1, 1]) { const w = box(0.2, 3.6, 7, mat('#5a4a6a')); w.position.set(BX + s * 4, 1.8, -2.5); qs.add(w); } }
const WIN3 = box(2.0, 1.6, 0.05, gl('#0e1840')); WIN3.position.set(BX, 2.0, -5.88); qs.add(WIN3);
const FRAME3 = box(2.2, 0.12, 0.1, mat('#6a4a2a')); FRAME3.position.set(BX, 2.0, -5.85); qs.add(FRAME3);
const LIGHTS3 = Array.from({ length: 36 }, () => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.035 + R() * 0.03, 8, 6), gl('#ffc860')); l.userData.o = [(R() - 0.5) * 1.8, 1.3 + R() * 1.3, R() * 6]; qs.add(l); return l; });
const MOM3 = person(MOM, BX + 1.0, -4.0, -2.4);
const GIRL3 = person(GIRL, BX - 0.6, -3.2, Math.PI - 0.3); longHair(GIRL3, 1.5);
const LAMP3 = new THREE.PointLight('#ffb070', 2.0, 7); LAMP3.position.set(BX - 1.5, 2.4, -1.5); qs.add(LAMP3);
const tMom = tag('外は危ないと、母に言い聞かされて育つ', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tMom);
const tLights = tag('誕生日の夜、遠くの空に浮かぶ無数の光', { size: 36, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tLights);

// ---------- 4段目. 塔の部屋（x=140 の別セット）。窓から入ってきた男 → 女の子がフライパンを構える。約束の握手 ----------
const CX = 140;
{ const fl = box(8, 0.04, 7, mat('#a07a50')); fl.position.set(CX, 0.03, -2.5); qs.add(fl);
  const wl = box(8, 3.6, 0.2, mat('#e8d8b0')); wl.position.set(CX, 1.8, -6); qs.add(wl);
  for (const s of [-1, 1]) { const w = box(0.2, 3.6, 7, mat('#e0d0a8')); w.position.set(CX + s * 4, 1.8, -2.5); qs.add(w); }
  const win = box(1.4, 1.6, 0.05, gl('#bfe0ff')); win.position.set(CX + 2.0, 2.0, -5.88); qs.add(win);
  for (let i = 0; i < 6; i++) { const pt = box(0.6, 0.8, 0.02, mat(['#f08a8a', '#8ac8f0', '#f0d870', '#a0e0a0', '#c8a0f0', '#f0a8d8'][i])); pt.position.set(CX - 3 + i * 0.75, 2.4 - (i % 2) * 0.5, -5.88); qs.add(pt); } }
const THIEF4 = person(THIEF, CX + 1.1, -3.6, -0.7); const VEST4 = box(0.52, 0.4, 0.3, mat('#2a5a6a')); VEST4.position.y = 1.2; THIEF4.add(VEST4);
const BAG4 = box(0.3, 0.3, 0.16, mat('#6a4a2a')); BAG4.position.set(0, 1.1, -0.24); THIEF4.add(BAG4);
const GIRL4 = person(GIRL, CX - 0.9, -2.8, 0.7); longHair(GIRL4, 1.5);
const PAN4 = pan(); PAN4.rotation.x = Math.PI / 2; PAN4.position.set(0, -0.7, 0.1); GIRL4.userData.arms[1].add(PAN4);
const WANTED4 = tag('お尋ね者', { size: 56, w: 360, h: 140, bg: '#f4ecd8', color: '#6a2a1a', sx: 0.6 }); qs.add(WANTED4);
const tThief = tag('迷い込んできたのは、お尋ね者の泥棒', { size: 36, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tThief);
const tDeal = tag('光の場所まで、案内させる約束', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tDeal);

// ---------- 5段目. 夜の机（x=200）。開いた童話の本と、大きな年号 ----------
const DX = 200;
{ const fl = box(8, 0.04, 7, mat('#6a4a34')); fl.position.set(DX, 0.03, -2.5); qs.add(fl); const wl = box(8, 3.6, 0.2, mat('#3a2e5a')); wl.position.set(DX, 1.8, -6); qs.add(wl);
  const desk = box(2.0, 0.08, 1.0, mat('#a07a50')); desk.position.set(DX, 0.82, -3.4); qs.add(desk); const dl = box(1.8, 0.78, 0.8, mat('#7a5a3a')); dl.position.set(DX, 0.4, -3.4); qs.add(dl); }
const BOOK5 = new THREE.Group(); { const c = box(0.7, 0.04, 0.5, mat('#3a5a9a')); BOOK5.add(c); for (const s of [-1, 1]) { const p = box(0.32, 0.03, 0.46, mat('#f4ecd8')); p.position.set(s * 0.17, 0.03, 0); p.rotation.z = s * -0.08; BOOK5.add(p); } }
BOOK5.position.set(DX, 0.88, -3.3); qs.add(BOOK5);
const NOTES5 = Array.from({ length: 5 }, (_, i) => { const n = tag('♪', { size: 90, w: 130, h: 130, bg: 'rgba(0,0,0,0)', color: '#ffe08a', sx: 0.26 }); qs.add(n); return n; });
const LAMP5 = new THREE.PointLight('#ffd890', 2.0, 5); LAMP5.position.set(DX - 0.6, 1.8, -3.0); qs.add(LAMP5);
const N10 = tag('2010', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 0.9 }); qs.add(N10);
const t2010 = tag('2010年の、アメリカのアニメ映画', { size: 42, w: 940, bg: '#e6b450', color: '#14161c', sx: 2.05 }); qs.add(t2010);
const tGrimm = tag('グリム童話がもとの、ミュージカル', { size: 40, w: 980, bg: '#e24050', sx: 2.1 }); qs.add(tGrimm);

// ---------- 6段目. 草原（x=260）。光る、とても長い金色の髪が地面をうねる → フライパンを構える女の子 ----------
const EX = 260;
{ const fl = box(40, 0.04, 30, mat('#6a9a48')); fl.position.set(EX, 0.03, -10); qs.add(fl);
  for (let i = 0; i < 12; i++) tree(EX - 16 + i * 3, -18 - R() * 6, 0.8 + R() * 0.5);
  for (let i = 0; i < 30; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 5), mat(['#f08ab0', '#ffe08a', '#ffffff'][i % 3])); f.position.set(EX - 6 + R() * 12, 0.08, -2 - R() * 10); qs.add(f); } }
const GIRL6 = person(GIRL, EX, -3, 0.2); longHair(GIRL6, 1.5);
const PAN6 = pan(); PAN6.rotation.x = Math.PI / 2; PAN6.position.set(0, -0.7, 0.1); GIRL6.userData.arms[1].add(PAN6);
const HAIR6 = Array.from({ length: 60 }, (_, i) => { const s = box(0.3, 0.06, 0.34, new THREE.MeshStandardMaterial({ color: '#f0c840', emissive: '#6a4a00' })); qs.add(s); return s; });
const GLOW6 = new THREE.PointLight('#ffd860', 0, 8); GLOW6.position.set(EX, 1.5, -4); qs.add(GLOW6);
const tHair = tag('とても長い、魔法の金色の髪', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tHair);
const tPan = tag('いちばん頼れる武器は、フライパン', { size: 38, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tPan);

// ---------- shots ----------
const ALL = [tTower, tLive, t18, tNever, tMom, tLights, tThief, tDeal, t2010, tGrimm, tHair, tPan, Q1, N18, N10, WANTED4, ...NOTES5];
function base() { TOWER1.visible = true; S.reset(); ALL.forEach(x => x.visible = false); if (S.floor) S.floor.visible = true; LAMP3.intensity = 0; LAMP5.intensity = 0; GLOW6.intensity = 0; LIGHTS3.forEach(l => l.visible = false); }

function shotForest(t, quiz = 0) { // 1段目 0〜9：森の奥に、入口も階段もない建物。そのてっぺんで、ずっと暮らす女の子（0秒目がサムネ）
  base(); S.aim(AX, -18); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 1.3;
  const k = quiz ? 3.0 : t;
  if (k < 4.8) { const u = ease(clamp(k / 4.8)); look(AX + lerp(-1.5, -0.8, u), lerp(4, 8, u), lerp(10, 6, u), AX, lerp(10, 13, u), -18, 58); }
  else { const v = ease(clamp((k - 4.8) / 4.2)); TOWER1.visible = false; look(AX + lerp(-0.3, 0.0, v), 16.0, lerp(-16.0, -16.3, v), AX + 0.2, 15.5, -18.9, 66); }
  if (k >= 4.8) TOWER1.visible = false;
  TOWER1.visible = true; Q1.position.set(AX + 3.2, 16.6, -15.6); if (k < 4.8) Q1.userData.pop(1); else Q1.visible = false;
  pin(tTower, 1.05); pin(tLive, 1.05);
  if (!quiz) { tTower.userData.pop((t - 1.6) / 0.35); if (t > 4.6) tTower.visible = false; tLive.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotRoom(t) { // 2段目 9〜17：主人公は、もうすぐ18歳。一度も、外に出たことがない
  base(); S.aim(AX, -18); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 1.0;
  const late = t > 4.3;
  TOWER1.visible = false; BOOK1.visible = true; GIRL1.rotation.y = 0.3; GIRL1.userData.arms.forEach(a => a.rotation.x = -1.0);
  if (!late) { N18.position.set(AX - 0.9, 15.45, -18.5); N18.userData.pop((t - 0.9) / 0.3);
    const u = ease(t / 4.3); look(AX + lerp(0.3, 0.1, u), 16.0, lerp(-16.0, -16.3, u), AX - 0.3, 15.5, -19.0, 66); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); GIRL1.rotation.y = Math.PI; GIRL1.userData.arms.forEach(a => a.rotation.x = 0); GIRL1.userData.arms[1].rotation.x = -2.0; BOOK1.visible = false;
    look(AX + lerp(0.9, 0.7, v), 16.0, lerp(-16.2, -16.5, v), AX + 0.0, 15.7, -20.0, 64); }
  pin(t18, 1.05); pin(tNever, 1.05);
  t18.userData.pop((t - 0.5) / 0.35); if (t > 4.0) t18.visible = false; tNever.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotNight(t) { // 3段目 17〜25：外は危ないと、母に言い聞かされて育つ。誕生日の夜、遠くの空に浮かぶ無数の光
  base(); if (S.floor) S.floor.visible = false; S.aim(BX, -3); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.75, '#0a0c1e'); LAMP3.intensity = 2.0;
  const late = t > 4.3;
  if (!late) { MOM3.userData.arms[1].rotation.x = -1.3; MOM3.userData.arms[1].rotation.z = 0.4; MOM3.rotation.y = -2.4 + 0.2 * Math.sin(t * 2);
    const u = ease(t / 4.3); look(BX + lerp(-0.4, -0.2, u), 1.7, lerp(0.8, 0.2, u), BX + 0.2, 1.5, -3.6, 56); }
  else { const v = clamp((t - 4.3) / 3.7); MOM3.visible = false; GIRL3.rotation.y = Math.PI; GIRL3.position.set(BX - 0.2, 0, -4.6);
    LIGHTS3.forEach(l => { const o = l.userData.o; l.visible = true; l.position.set(BX + o[0], o[1] + ((v * 0.4 + o[2] * 0.05) % 0.4), -5.84); });
    look(BX - 0.3, lerp(1.9, 2.0, v), lerp(-2.0, -2.6, v), BX, 2.0, -5.9, 56); }
  pin(tMom, 1.05); pin(tLights, 1.05);
  tMom.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tMom.visible = false; tLights.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotThief(t) { // 4段目 25〜33：迷い込んできたのは、お尋ね者の泥棒。光の場所まで、案内させる約束
  base(); if (S.floor) S.floor.visible = false; S.aim(CX, -3); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 1.0;
  const late = t > 4.3;
  if (!late) { WANTED4.position.set(CX + 1.1, 2.35, -3.6); WANTED4.userData.pop((t - 0.9) / 0.3); GIRL4.userData.arms[1].rotation.x = -2.6; THIEF4.userData.arms.forEach(a => a.rotation.x = -2.8);
    const u = ease(t / 4.3); look(CX + lerp(-1.6, -1.2, u), 1.6, lerp(1.2, 0.6, u), CX + 0.2, 1.4, -3.2, 56); }
  else { const v = ease(clamp((t - 4.3) / 3.7)); GIRL4.userData.arms[1].rotation.x = -0.4; THIEF4.userData.arms.forEach(a => a.rotation.x = 0); THIEF4.userData.arms[0].rotation.x = -1.2; GIRL4.userData.arms[0].rotation.x = -1.2;
    THIEF4.position.set(CX + 0.0, 0, -3.3); GIRL4.position.set(CX - 0.9, 0, -2.8);
    look(CX + lerp(-0.5, -0.4, v), 1.5, lerp(-0.2, -0.6, v), CX - 0.45, 1.3, -3.1, 56); }
  pin(tThief, 1.05); pin(tDeal, 1.05);
  tThief.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tThief.visible = false; tDeal.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2010年の、アメリカのアニメ映画。グリム童話がもとの、ミュージカル
  base(); if (S.floor) S.floor.visible = false; S.aim(DX, -3); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.35; S.darken(0.6, '#0a0e1e'); LAMP5.intensity = 2.0;
  const late = t > 4.3;
  N10.position.set(DX, 1.75, -3.6); N10.userData.pop((t - 0.9) / 0.3); if (late) N10.visible = false;
  if (late) NOTES5.forEach((n, i) => { const k = ((t - 4.3) * 0.4 + i * 0.2) % 1; n.position.set(DX - 0.5 + i * 0.25, 1.0 + k * 1.2, -3.3); n.userData.pop((t - 4.5 - i * 0.15) / 0.3); });
  const u = ease(t / 9); look(DX + lerp(-0.4, 0.4, u), lerp(2.0, 1.8, u), lerp(-0.6, -1.2, u), DX, 1.4, -3.4, 58);
  pin(t2010, 1.05); pin(tGrimm, 1.05);
  t2010.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2010.visible = false; tGrimm.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHair(t) { // 6段目 42〜49（決め手）：とても長い、魔法の金色の髪。いちばん頼れる武器は、フライパン
  base(); S.aim(EX, -4); lift(0); S.hemi.intensity = 1.2; S.key.intensity = 1.3; GLOW6.intensity = 2.0 + Math.sin(t * 3) * 0.5;
  const late = t > 3.4;
  HAIR6.forEach((s, i) => { const u = i / HAIR6.length; s.position.set(EX + Math.sin(u * 9 + t * 0.8) * (0.6 + u * 2.4), 0.05 + 0.02 * Math.sin(i), -3.3 - u * 9); s.rotation.y = Math.cos(u * 9 + t * 0.8) * 0.8; });
  GIRL6.userData.arms[1].rotation.x = late ? -2.2 - Math.sin(t * 6) * 0.2 : -0.3;
  if (!late) { const u = ease(t / 3.4); look(EX + lerp(4, 3, u), lerp(5, 3.5, u), lerp(-4, -3, u), EX, 0.4, -8, 58); }
  else { const v = ease(clamp((t - 3.4) / 3.6)); look(EX + lerp(1.4, 1.2, v), 1.6, lerp(0.4, 0.0, v), EX, 1.3, -3, 56); }
  pin(tHair, 1.05); pin(tPan, 1.05);
  if (!late) tHair.userData.pop((t - 0.3) / 0.35); else tPan.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（森に戻る）
  shotForest(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotForest(t, 0) },
  { a: 9, b: 17, f: shotRoom },
  { a: 17, b: 25, f: shotNight },
  { a: 25, b: 33, f: shotThief },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotHair },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '森の奥に、<br>入口も階段もない建物。'],
  [5.0, 9.0, 'そのてっぺんで、<br>ずっと暮らす女の子。'],
  [9.2, 13.2, '主人公は、<br>もうすぐ18歳。'],
  [13.2, 17.0, '一度も、<br>外に出たことがない。'],
  [17.2, 21.0, '外は危ないと、<br>母に言い聞かされて育つ。'],
  [21.0, 25.0, '誕生日の夜、遠くの空に<br>浮かぶ無数の光。'],
  [25.2, 29.0, '迷い込んできたのは、<br>お尋ね者の泥棒。'],
  [29.0, 33.0, '光の場所まで、<br>案内させる約束。'],
  [33.2, 37.4, '2010年の、<br>アメリカのアニメ映画。'],
  [37.4, 41.8, 'グリム童話がもとの、<br>ミュージカル。'],
  [42.2, 45.6, 'とても長い、<br>魔法の金色の髪。'],
  [45.6, 49.0, 'いちばん頼れる武器は、<br>フライパン。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>塔の上のラプンツェル。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q202', v2: true, answer: '塔の上のラプンツェル',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'hopeful', seed: 20210,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'poof', 0.4], [5.0, 'bubble'], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'drone', 0.4], [25.0, 'whoosh'], [29.2, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '塔の上のラプンツェル': 'とうのうえのラプンツェル', '森の奥': 'もりのおく', '入口': 'いりぐち', '階段': 'かいだん', '建物': 'たてもの', 'ずっと暮らす女の子': 'ずっとくらすおんなのこ', '主人公': 'しゅじんこう', 'もうすぐ18歳': 'もうすぐじゅうはっさい', '一度も': 'いちども', '外に出た': 'そとにでた', '外は危ない': 'そとはあぶない', '母に言い聞かされて育つ': 'ははにいいきかされてそだつ', '誕生日の夜': 'たんじょうびのよる', '遠くの空': 'とおくのそら', '浮かぶ無数の光': 'うかぶむすうのひかり', '迷い込んできた': 'まよいこんできた', 'お尋ね者の泥棒': 'おたずねもののどろぼう', '光の場所': 'ひかりのばしょ', '案内させる約束': 'あんないさせるやくそく', '2010年': 'にせんじゅうねん', 'アメリカのアニメ映画': 'アメリカのアニメえいが', 'グリム童話': 'グリムどうわ', '魔法の金色の髪': 'まほうのきんいろのかみ', '頼れる武器': 'たよれるぶき', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n森の奥に、入口も階段もない建物。そのてっぺんで、ずっと暮らす女の子。主人公は、もうすぐ18歳。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'ディズニープラス', 'DisneyPlus', '映画好き', 'アニメ映画'],
  },
});
applyQuizCards({ answer: '塔の上の<br>ラプンツェル', info: 'Disney+｜アニメ映画・101分', answerSize: 112 });
