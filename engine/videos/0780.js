import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop, makePhone } from '../satire-kit.js';
import { makeSweat, poseClear, poseSit } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeTable } from '../scenes/home.js';

// もしも日本から、束縛彼氏が消えたら？（社会の消えたら・台本 S186）
// 2026/12/05 ゆうと承認（投稿サーバーで ok）。彼女のスマホを勝手に見て、男友だちの連絡先を消させ、門限を決める束縛彼氏の手から、スマホが抜ける回。
// 後半で 彼氏の位置情報を24時間見ている彼女 にも返す（不安として描き、見下さない）
// 数字は使わない（夜9時・0件・1か月は筋の中の数。デートDVの相談件数などは出さない）。実在のSNS・位置情報アプリの画面・ロゴは出さない（架空の画面）
// 暴力・どなる・物を壊す絵はなし（スマホを見る・門限 までにとどめる）。彼女（若い女性）は笑われる側にしない

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#efe6d6', ground: '#b48a5e' }); hemi.intensity = 1.3;
const KARE = makeMan({ shirt: '#3a3a4a', pants: '#2b3346', hair: '#2a211c' }); S.add(KARE); const sweatK = makeSweat(); KARE.userData.head.add(sweatK);
const KANO = makeWoman({ shirt: '#e8a0b8', pants: '#3a4a6a', hair: '#3a2620' }); S.add(KANO); const sweatN = makeSweat(); KANO.userData.head.add(sweatN);
const FRIENDS = [makeWoman({ shirt: '#9ad0a8', hair: '#2a1e18' }), makeMan({ shirt: '#6a8aa8' }), makeWoman({ shirt: '#c8a0d8', hair: '#5a3a28' })]; FRIENDS.forEach(p => S.add(p));
const KFRIEND = makeMan({ shirt: '#c8885a', hair: '#1d1a19' }); S.add(KFRIEND);
const BAG = new THREE.Group(); { const b = box(0.42, 0.32, 0.16, mat('#c86a7a')); b.position.y = 0.16; BAG.add(b); const h = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 6, 16, Math.PI), mat('#a84a5a')); h.position.y = 0.32; BAG.add(h); } S.add(BAG);
// 架空の画面
function scr(kind) { return (g, w, h) => {
  g.fillStyle = '#f4f6fa'; g.fillRect(0, 0, w, h); g.textAlign = 'center';
  if (kind === 'photo') { g.fillStyle = '#e8d8b8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { const x = 70 + i * 100, y = 470 + (i % 2) * 40; g.fillStyle = ['#3a2620', '#1d1a19', '#5a3a28', '#2a211c', '#3a2620'][i]; g.beginPath(); g.arc(x, y - 30, 42, Math.PI, 0); g.fill(); g.fillStyle = '#f5d3b5'; g.beginPath(); g.arc(x, y - 18, 36, 0, 7); g.fill(); g.fillStyle = ['#e8a0b8', '#6a8aa8', '#9ad0a8', '#c8885a', '#c8a0d8'][i]; g.fillRect(x - 40, y + 20, 80, 120); } g.fillStyle = '#222'; g.font = '900 48px "Noto Sans CJK JP"'; g.fillText('飲み会', w / 2, 120); }
  if (kind === 'zero') { g.fillStyle = '#3a7fd0'; g.fillRect(0, 0, w, 140); g.fillStyle = '#fff'; g.font = '900 56px "Noto Sans CJK JP"'; g.fillText('通知', w / 2, 92); g.fillStyle = '#222'; g.font = '900 120px "Noto Sans CJK JP"'; g.fillText('0件', w / 2, 560); }
  if (kind === 'map' || kind === 'nomap') { if (kind === 'map') { g.fillStyle = '#d8e8c8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 26; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0, 200 + i * 220); g.lineTo(w, 140 + i * 240); g.stroke(); g.beginPath(); g.moveTo(80 + i * 140, 0); g.lineTo(120 + i * 140, h); g.stroke(); } g.fillStyle = '#d61e28'; g.beginPath(); g.arc(w / 2, 500, 44, 0, 7); g.fill(); g.beginPath(); g.moveTo(w / 2 - 40, 520); g.lineTo(w / 2 + 40, 520); g.lineTo(w / 2, 610); g.fill(); } else { g.fillStyle = '#e8eaee'; g.fillRect(0, 0, w, h); g.fillStyle = '#9aa0aa'; g.font = '900 52px "Noto Sans CJK JP"'; g.fillText('地図は 見られません', w / 2, 540); } }
  if (kind === 'msg') { g.fillStyle = '#e8eaee'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(40, 380, 360, 110, 30); g.fill(); g.fillStyle = '#222'; g.font = '900 54px "Noto Sans CJK JP"'; g.textAlign = 'left'; g.fillText('いま駅。帰るね', 66, 452); }
  if (kind === 'friend') { g.fillStyle = '#e8eaee'; g.fillRect(0, 0, w, h); g.fillStyle = '#7fd08a'; g.beginPath(); g.roundRect(120, 420, 380, 110, 30); g.fill(); g.fillStyle = '#222'; g.font = '900 54px "Noto Sans CJK JP"'; g.textAlign = 'left'; g.fillText('久しぶり！飲もう', 140, 492); }
}; }
const PH = makePhone({ w: 0.4, h: 0.8 }); S.add(PH.g);
const PH2 = makePhone({ w: 0.4, h: 0.8 }); S.add(PH2.g);
const sparkA = makeSparkles(70, 0.05, 0xfff2c0); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }

// ---------- A：彼氏の部屋（原点） ----------
room({ x: 0, w: 8, d: 6, h: 3.0, wall: '#efe6d6', floor: '#b48a5e' });
const SOFA = new THREE.Group(); { const base = box(2.2, 0.45, 0.9, mat('#6a6a7a')); base.position.y = 0.22; SOFA.add(base); const back = box(2.2, 0.6, 0.22, mat('#5a5a6a')); back.position.set(0, 0.7, -0.34); SOFA.add(back); } SOFA.position.set(0, 0, -1.8); S.add(SOFA);
const WIN = box(1.6, 1.2, 0.05, new THREE.MeshBasicMaterial({ color: '#cfe8ff' })); WIN.position.set(-2.4, 1.8, -2.92); S.add(WIN);
const CAM = new THREE.Group(); { const b = box(0.36, 0.2, 0.2, mat('#f4f4f2')); CAM.add(b); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 12), mat('#222')); l.rotation.x = Math.PI / 2; l.position.z = 0.12; CAM.add(l); const a = box(0.05, 0.25, 0.05, mat('#c8ccd4')); a.position.set(0, 0.15, -0.08); CAM.add(a); const r = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 4), new THREE.MeshBasicMaterial({ color: '#ff3a3a' })); r.position.set(0.12, 0.05, 0.11); CAM.add(r); } S.add(CAM);
const otoko = label('男いるじゃん', { w: 800, size: 100, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.85 }); S.add(otoko);
const shu = label('シュッ', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,255,255,.96)', sx: 0.42 }); S.add(shu);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const FUMAN = [['スマホチェック', 'rgba(70,76,92,.96)'], ['男友だちの連絡先 削除', 'rgba(214,30,40,.97)'], ['門限 夜9時', 'rgba(58,60,110,.97)']].map(([s, c]) => { const l = label(s, { w: 1000, size: 90, color: '#fff', bg: c, sx: 1.0 }); S.add(l); return l; });
const uroa = label('することがない', { w: 800, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.85 }); S.add(uroa);
const nannen = label('何年ぶりの 連絡', { w: 900, size: 96, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.95 }); S.add(nannen);
const daretoita = label('だれといたの？', { w: 800, size: 100, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.85 }); S.add(daretoita);
const tanoshikatta = label('楽しかった？', { w: 800, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.85 }); S.add(tanoshikatta);
const bouhan = label('防犯カメラ', { w: 640, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.7 }); S.add(bouhan);
const fuan = label('自信がない 不安', { w: 900, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.95 }); S.add(fuan);

// ---------- B：飲み会（x=50） ----------
const BX = 50;
room({ x: BX, w: 8, d: 6, h: 3.0, wall: '#4a3a30', floor: '#5a4a3a' });
const BTBL = makeTable({ w: 1.8, d: 0.9, color: '#8a5a34' }); BTBL.position.set(BX, 0, -1.2); S.add(BTBL);
const LAMP = new THREE.PointLight(0xffd8a8, 10, 8, 1.2); LAMP.position.set(BX, 2.6, -0.8); S.add(LAMP);
const zero = label('通知 0件', { w: 640, size: 100, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 0.7 }); S.add(zero);

// ---------- C：カレンダー（x=100） ----------
const CX = 100;
room({ x: CX, w: 8, d: 6, h: 3.0, wall: '#efe6d6', floor: '#b48a5e' });
function calTex() { const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#fbfaf5'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#c8242c'; g.fillRect(0, 0, 512, 90); g.fillStyle = '#fff'; g.font = '900 60px "Noto Sans CJK JP"'; g.textAlign = 'center'; g.fillText('12月', 256, 66); g.fillStyle = '#333'; g.font = '700 34px "Noto Sans CJK JP"'; for (let i = 0; i < 31; i++) { const x = 40 + (i % 7) * 72, y = 140 + Math.floor(i / 7) * 74; g.fillText(String(i + 1), x + 10, y + 20); } g.strokeStyle = '#d61e28'; g.lineWidth = 8; g.beginPath(); g.arc(40 + 5 * 72 + 10, 140 + 2 * 74 + 8, 30, 0, 7); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const CAL = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ map: calTex() })); CAL.position.set(CX, 1.8, -2.9); S.add(CAL);
const aubi = label('会う日を 決める', { w: 900, size: 96, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.95 }); S.add(aubi);

const LABELS = [otoko, shu, katamaru, ...FUMAN, uroa, nannen, daretoita, tanoshikatta, bouhan, fuan, zero, aubi];
const PEOPLE = [KARE, KANO, ...FRIENDS, KFRIEND];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatK.userData.set(0); sweatN.userData.set(0);
  PH.g.visible = false; PH2.g.visible = false; BAG.visible = false; CAM.visible = false;
  S.background.set('#efe6d6'); hemi.intensity = 1.3;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function hand(p, i = 1) { p.updateMatrixWorld(); const v = new THREE.Vector3(0, -0.66, 0.12); p.userData.arms[i].localToWorld(v); return v; }
function couch() { KARE.visible = true; KARE.position.set(-0.4, 0.05, -1.65); poseSit(KARE); KARE.position.y = 0.05; KARE.rotation.y = 0.35; KANO.visible = true; KANO.position.set(0.55, 0.05, -1.65); poseSit(KANO); KANO.position.y = 0.05; KANO.rotation.y = -0.4; BAG.visible = true; BAG.position.set(1.4, 0.45, -1.65); }
function phoneIn(p, P, kind, dy = 0.3) { p.userData.arms[1].rotation.set(-1.35, 0, 0.15); const v = hand(p); P.g.visible = true; P.g.position.set(v.x, v.y + dy, v.z + 0.06); P.g.lookAt(cam.position); P.draw(kind, scr(kind)); return P.g.position.clone(); }
function hookCam(u = 0) { look(lerp(0.2, 0.25, u), 1.0, lerp(3.0, 2.7, u), 0.25, 1.8, -1.6, 50); }
function shot0(t) { // 0秒＝サムネ：飲み会の写真を見て 男いるじゃん と言いかけた彼氏の手から、彼女のスマホがシュッと抜けて、彼女のカバンに戻る
  reset(); lift(0); couch(); const on = t > TP;
  hookCam(ease(clamp(t / 3)));
  const p0 = phoneIn(KARE, PH, 'photo', 0.32);
  say(otoko, t, -1, 0.1, 0.55, -0.9, 0.75);
  if (on) { const u = ease(clamp((t - TP) / 0.6)); const tgt = BAG.position.clone(); tgt.y += 0.35; PH.g.position.set(lerp(p0.x, tgt.x, u), lerp(p0.y, tgt.y, u) + Math.sin(Math.PI * u) * 0.5, lerp(p0.z, tgt.z, u)); PH.g.rotation.z = u * 6; PH.g.scale.setScalar(1 - u * 0.6); el.flash.style.opacity = t < TP + 0.08 ? 0.2 : 0; say(shu, t, TP, 0.6, 1.95, -1.5, 0.36); sparkA.init([[p0.x, p0.y, p0.z]], 0.3, 0.5); sparkA.set(clamp((t - TP) / 0.7)); }
  return S;
}
function roomCam(u = 0) { look(lerp(0.4, 0.3, u), 1.6, lerp(3.6, 3.3, u), 0.2, 1.05, -1.6, 50); }
function sKatamaru(t, d) { // 空っぽの手のまま、彼氏が固まる
  reset(); lift(120); couch(); KARE.userData.arms[1].rotation.set(-1.35, 0, 0.15); sweatK.userData.set(clamp(t / d * 2), t);
  if (t > d * 0.4) say(katamaru, t, d * 0.4, -0.45, 1.95, -1.6, 0.3);
  const u = ease(clamp(t / d)); look(lerp(-0.8, -0.6, u), 1.45, lerp(1.4, 1.2, u), -0.4, 1.2, -1.65, 50);
  return S;
}
function sFuman(t, d) { // 彼女たちの不満から。スマホは見られて、男友だちの連絡先は消されて、門限は夜9時
  reset(); lift(120); couch(); KANO.userData.head.rotation.x = 0.3;
  FUMAN.forEach((l, i) => { const t0 = 0.2 + i * d * 0.25; if (t > t0) say(l, t, t0, 0.2, 2.55 - i * 0.42, -1.6, 0.95); });
  roomCam(0.5);
  return S;
}
function sNomikai(t, d) { // 1日目。彼女が、友だちとの飲み会に行く。彼氏からの通知は0件
  reset(); lift(120); S.background.set('#3a2e2a'); hemi.intensity = 1.1;
  const pos = [[-0.6, -0.55, Math.PI], [0.6, -0.55, Math.PI], [-0.6, -1.85, 0], [0.6, -1.85, 0]];
  [KANO, ...FRIENDS].forEach((p, i) => { p.visible = true; p.position.set(BX + pos[i][0], 0, pos[i][1]); p.rotation.y = pos[i][2]; poseSit(p); p.userData.arms[1].rotation.set(-0.9 + Math.sin(t * 3 + i) * 0.2, 0, 0); });
  KANO.position.set(BX + 0.6, 0, -1.85); KANO.rotation.y = 0.6; FRIENDS[1].position.set(BX - 0.6, 0, -0.55);
  look(BX + 2.6, 1.7, 0.6, BX + 0.3, 1.05, -1.3, 50);
  if (t > d * 0.45) { phoneIn(KANO, PH, 'zero', 0.25); say(zero, t, d * 0.45, BX + 0.6, 2.2, -1.9, 0.6); }
  setHud('束縛が消えた', '1日目', 1);
  return S;
}
function nightRoom() { S.background.set('#2a2838'); hemi.intensity = 1.0; }
function sUrouro(t, d) { // 1週間後。彼氏が、ひとりの夜にすることがなくて、部屋をうろうろ
  reset(); lift(120); nightRoom(); KARE.visible = true; const ph = t * 0.9; KARE.position.set(Math.sin(ph) * 1.6, 0, -0.9 + Math.cos(ph * 0.7) * 0.4); KARE.rotation.y = Math.cos(ph) > 0 ? Math.PI / 2 : -Math.PI / 2; poseWalk(KARE, t * 6, 0.5);
  if (t > d * 0.4) say(uroa, t, d * 0.4, 0.0, 2.45, -1.2, 0.85);
  setHud('束縛が消えた', '1週間後', 1);
  look(0.0, 1.6, 4.6, 0.0, 1.2, -1.0, 50);
  return S;
}
function sTomodachi(t, d) { // 2週間後。彼氏が、何年ぶりかに、自分の友だちに連絡する
  reset(); lift(120); KARE.visible = true; KARE.position.set(-0.3, 0.05, -1.65); poseSit(KARE); KARE.position.y = 0.05; KARE.rotation.y = 0.2; look(0.3, 1.5, 1.9, -0.2, 1.35, -1.6, 50); phoneIn(KARE, PH, 'friend', 0.32);
  if (t > d * 0.45) say(nannen, t, d * 0.45, 0.2, 2.3, -1.6, 0.85);
  setHud('束縛が消えた', '2週間後', 1);
  return S;
}
function sDakeja(t, d) { // でも、束縛が消えたのは、彼氏だけじゃなかった
  reset(); lift(120); nightRoom(); KANO.visible = true; KANO.position.set(0.55, 0.05, -1.65); poseSit(KANO); KANO.position.y = 0.05; KANO.rotation.y = -0.2;
  const u = ease(clamp(t / d)); look(lerp(0.4, 0.8, u), 1.5, lerp(3.4, 1.8, u), 0.5, 1.2, -1.6, 50);
  return S;
}
function kanoPhone(kind) { KANO.visible = true; KANO.position.set(0.55, 0.05, -1.65); poseSit(KANO); KANO.position.y = 0.05; KANO.rotation.y = -0.2; return phoneIn(KANO, PH2, kind, 0.32); }
function sMap(t, d) { // 彼氏の位置情報を24時間見ていた彼女の画面からも、地図が消える
  reset(); lift(120); nightRoom(); look(1.3, 1.55, 1.9, 0.4, 1.3, -1.6, 50); const on = t > d * 0.55; const p = kanoPhone(on ? 'nomap' : 'map');
  if (on) { el.flash.style.opacity = t < d * 0.55 + 0.08 ? 0.18 : 0; sweatN.userData.set(0.7, t); say(shu, t, d * 0.55, p.x - 0.4, p.y + 0.3, p.z, 0.28); }
  return S;
}
function sMsg(t, d) { // 彼女も、彼氏の帰りを、地図じゃなく、メッセージで待つ
  reset(); lift(120); nightRoom(); look(1.3, 1.55, 1.9, 0.4, 1.3, -1.6, 50); kanoPhone(t > d * 0.4 ? 'msg' : 'nomap');
  return S;
}
function sCal(t, d) { // 1か月後。ふたりは、見張る時間の代わりに、会う日を決める
  reset(); lift(120); [KARE, KANO].forEach((p, i) => { p.visible = true; p.position.set(CX - 0.5 + i * 1.0, 0, -1.6); p.rotation.y = Math.PI; }); KARE.userData.arms[1].rotation.set(-2.2, 0, 0.2);
  if (t > d * 0.45) say(aubi, t, d * 0.45, CX, 2.65, -2.4, 0.9);
  setHud('束縛が消えた', '1か月後', 1);
  look(CX + 0.4, 1.7, 2.0, CX, 1.5, -2.0, 50);
  return S;
}
function sKuchiguse(t, d) { // 彼氏の口ぐせ だれといたの？ が、楽しかった？ に変わる
  reset(); lift(120); couch(); BAG.visible = false; KARE.rotation.y = 0.6;
  if (t < d * 0.45) say(daretoita, t, 0.15, -0.4, 2.2, -1.6, 0.8); else say(tanoshikatta, t, d * 0.45, -0.4, 2.2, -1.6, 0.8);
  roomCam(0.6);
  return S;
}
function sKekka(t, d) { // 結果：束縛が消えて、ふたりに残ったのは、相手の居場所が分からない不安と、それでも会いたいと思えるかどうかだった
  reset(); lift(120); [KARE, KANO].forEach((p, i) => { p.visible = true; p.position.set(CX - 0.4 + i * 0.8, 0, -1.4); p.rotation.y = (i ? -1 : 1) * 1.2; }); KARE.userData.arms[1].rotation.set(-0.5, 0, 0.3); KANO.userData.arms[0].rotation.set(-0.5, 0, -0.3);
  setTop('結果：残ったのは', 'それでも会いたいか', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(CX + lerp(0.3, 0.4, u), 1.6, lerp(2.4, 3.0, u), CX, 1.2, -1.6, 50);
  return S;
}
function sBouhan(t, d) { // 束縛は、愛情の深さじゃなく、自分に自信がない不安を、相手のスマホに見張らせておく、防犯カメラだったのかもしれない
  reset(); lift(120); couch(); look(-0.1, 1.5, 1.8, -0.3, 1.5, -1.6, 50); const p0 = phoneIn(KARE, PH, 'photo', 0.32);
  if (t > d * 0.25) say(fuan, t, d * 0.25, -0.3, 2.35, -1.6, 0.8);
  if (t > d * 0.4) { CAM.visible = true; CAM.position.set(-1.0, 2.15, -1.1); CAM.lookAt(p0); CAM.scale.setScalar(easeOut(clamp((t - d * 0.4) / 0.3))); fuan.visible = t < d * 0.6; }
  if (t > d * 0.68) say(bouhan, t, d * 0.68, 0.1, 2.35, -1.2, 0.55);
  return S;
}
function sAsk(t) { reset(); lift(0); couch(); hookCam(0.6); phoneIn(KARE, PH, 'photo', 0.32); say(otoko, t, -1, 0.1, 0.55, -0.9, 0.75); return S; }

const NARR = { '空っぽ': 'からっぽ', '手': 'て', '彼氏': 'かれし', '固まる': 'かたまる', '彼女たち': 'かのじょたち', '彼女': 'かのじょ', '不満': 'ふまん', '見られて': 'みられて', '男友だち': 'おとこともだち', '連絡先': 'れんらくさき', '消されて': 'けされて', '門限': 'もんげん', '夜9時': 'よるくじ', '1日目': 'いちにちめ', '友だち': 'ともだち', '飲み会': 'のみかい', '行く': 'いく', '通知': 'つうち', '0件': 'ぜろけん', '1週間後': 'いっしゅうかんご', '夜': 'よる', '部屋': 'へや', '2週間後': 'にしゅうかんご', '何年ぶり': 'なんねんぶり', '自分': 'じぶん', '連絡': 'れんらく', '束縛': 'そくばく', '消えた': 'きえた', '位置情報': 'いちじょうほう', '24時間': 'にじゅうよじかん', '見ていた': 'みていた', '画面': 'がめん', '地図': 'ちず', '消える': 'きえる', '帰り': 'かえり', '待つ': 'まつ', '1か月後': 'いっかげつご', '見張る': 'みはる', '時間': 'じかん', '代わり': 'かわり', '会う日': 'あうひ', '決める': 'きめる', '口ぐせ': 'くちぐせ', '楽しかった': 'たのしかった', '変わる': 'かわる', '結果：': '結果、', '残った': 'のこった', '相手': 'あいて', '居場所': 'いばしょ', '分からない': 'わからない', '不安': 'ふあん', '会いたい': 'あいたい', '思える': 'おもえる', '愛情': 'あいじょう', '深さ': 'ふかさ', '自信': 'じしん', '見張らせて': 'みはらせて', '防犯カメラ': 'ぼうはんかめら', '恋人': 'こいびと' };
const P = planTimes([
  ['空っぽの手のまま、<br>彼氏が固まる。', sKatamaru],
  ['彼女たちの不満から。<br>スマホは見られて、', (t, d) => sFuman(t, 3 * d)],
  ['男友だちの連絡先は消されて、', (t, d) => sFuman(t + d, 3 * d)],
  ['門限は夜9時。', (t, d) => sFuman(t + 2 * d, 3 * d)],
  ['1日目。彼女が、<br>友だちとの飲み会に行く。', (t, d) => sNomikai(t, 2 * d)],
  ['彼氏からの通知は0件。', (t, d) => sNomikai(t + d, 2 * d)],
  ['1週間後。彼氏が、ひとりの<br>夜にすることがなくて、', (t, d) => sUrouro(t, 2 * d)],
  ['部屋をうろうろ。', (t, d) => sUrouro(t + d, 2 * d)],
  ['2週間後。彼氏が、<br>何年ぶりかに、', (t, d) => sTomodachi(t, 2 * d)],
  ['自分の友だちに連絡する。', (t, d) => sTomodachi(t + d, 2 * d)],
  ['でも、束縛が消えたのは、<br>彼氏だけじゃなかった。', sDakeja],
  ['彼氏の位置情報を<br>24時間見ていた', (t, d) => sMap(t, 2 * d)],
  ['彼女の画面からも、<br>地図が消える。', (t, d) => sMap(t + d, 2 * d)],
  ['彼女も、彼氏の帰りを、', (t, d) => sMsg(t, 2 * d)],
  ['地図じゃなく、<br>メッセージで待つ。', (t, d) => sMsg(t + d, 2 * d)],
  ['1か月後。ふたりは、<br>見張る時間の代わりに、', (t, d) => sCal(t, 2 * d)],
  ['会う日を決める。', (t, d) => sCal(t + d, 2 * d)],
  ['彼氏の口ぐせ<br>だれといたの？ が、', (t, d) => sKuchiguse(t, 2 * d)],
  ['楽しかった？ に変わる。', (t, d) => sKuchiguse(t + d, 2 * d)],
  ['結果：束縛が消えて、<br>ふたりに残ったのは、', (t, d) => sKekka(t, 3 * d)],
  ['相手の居場所が<br>分からない不安と、', (t, d) => sKekka(t + d, 3 * d)],
  ['それでも会いたいと<br>思えるかどうかだった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['束縛は、愛情の深さじゃなく、', (t, d) => sBouhan(t, 4 * d)],
  ['自分に自信がない不安を、', (t, d) => sBouhan(t + d, 4 * d)],
  ['相手のスマホに<br>見張らせておく、', (t, d) => sBouhan(t + 2 * d, 4 * d)],
  ['防犯カメラだった<br>のかもしれない。', (t, d) => sBouhan(t + 3 * d, 4 * d)],
  ['恋人のスマホ、見たことある？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0780',
    v2: true,
    tt: 'main',
    hookLine: '飲み会の写真を見て 男いるじゃん と言いかけた彼氏の手から、彼女のスマホがシュッと抜けて、彼女のカバンに戻る。',
    series: '社会の消えたら',
    hookType: 'H2',
    cat: '恋愛・人間関係',
    title: 'もしも日本から、束縛彼氏が消えたら？',
    titleHtml: 'もしも日本から、<br>束縛彼氏が<br>消えたら？',
    mood: 'mystery', seed: 780, hits: [TP, P.at(10), P.at(19)], risers: [P.at(10)], impacts: [P.at(5, 0.2), P.at(19, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'whoosh'], [P.at(0, 0.3), 'meter', 0.3], [P.at(1, 0.2), 'alarm'], [P.at(5, 0.2), 'bubble'], [P.at(12, 0.1), 'poof'], [P.at(14, 0.3), 'bubble']],
    narr: NARR,
    ask: '恋人のスマホ、見たことある？',
    caption: 'もしも日本から、束縛彼氏が消えたら？\n\n空っぽの手のまま、彼氏が固まる。\n彼女たちの不満から。スマホは見られて、男友だちの連絡先は消されて、門限は夜9時。\n1日目。彼女が、友だちとの飲み会に行く。彼氏からの通知は0件。\n1週間後。彼氏が、ひとりの夜にすることがなくて、部屋をうろうろ。\n2週間後。彼氏が、何年ぶりかに、自分の友だちに連絡する。\nでも、束縛が消えたのは、彼氏だけじゃなかった。\n彼氏の位置情報を24時間見ていた彼女の画面からも、地図が消える。\n彼女も、彼氏の帰りを、地図じゃなく、メッセージで待つ。\n1か月後。ふたりは、見張る時間の代わりに、会う日を決める。\n彼氏の口ぐせ だれといたの？ が、楽しかった？ に変わる。\n\n結果：束縛が消えて、ふたりに残ったのは、相手の居場所が分からない不安と、それでも会いたいと思えるかどうかだった。\n束縛は、愛情の深さじゃなく、自分に自信がない不安を、相手のスマホに見張らせておく、防犯カメラだったのかもしれない。\n\n恋人のスマホ、見たことある？ コメントで教えて。\n\n※登場する人物・アプリは架空です',
    hashtags: ['もしもラボ', 'もしも', '束縛', '恋愛', '社会の消えたら'],
    endStats: [['消えたのは', '束縛', 'もしもの設定'], ['残ったのは', 'それでも会いたいか', ''], ['束縛 の正体', '防犯カメラ', 'かもしれない']],
    sources: '※登場する人物・アプリは架空です',
  },
});
