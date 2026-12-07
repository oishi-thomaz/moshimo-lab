import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSweat, poseClear, poseSit } from '../scenes/office.js';
import { makeTimer, fmtMS, planTimes } from '../scenes/fitness.js';
import { makeSet, makeTub, makeSteam } from '../scenes/home.js';

// もしも熱いお風呂じまんの父が、1か月 41度で入ったら？（人体の限界・台本 S189）
// 2026/12/07 ゆうと承認（投稿サーバーで ok）。一番風呂を44度にして 熱くないと入った気がせん と言い、家族が水でうめないと入れない父の追いだきが 41 に戻る回（H1：0秒目から 10:00 のタイマー）。
// 後半で 湯船で1時間スマホを見ている娘 にも返す（娘は浴室のドアの外から描き、入浴の姿は出さない）
// 数字（一次資料で確認・2026/12/07）：消費者庁 高齢者の事故に注意し、年末年始を安全に過ごしましょう!（2021年12月8日公表。
//  https://www.caa.go.jp/policies/policy/consumer_safety/caution/caution_055/）の 入浴中の溺水：
//  入浴前に脱衣所や浴室を暖めましょう。／湯温は41度以下、湯につかる時間は10分までを目安にしましょう。／自宅の浴槽内での死者数は交通事故の約2倍!
// 死者の人数・何度で何分の体温などほかの数字は出さない。44度・2週間は筋の中の数。倒れる・おぼれる絵はなし。実在の給湯器・入浴剤のロゴは出さない
// 父の年齢や体型をばかにしない。娘（若い女性）は笑われる側にしない（10分のタイマーが出るだけ）

const GOLD = '#ffd27a', BLUE = '#8ab0e8';
const { S, flat, room, hemi } = makeSet({ bg: '#cfe4ee', ground: '#9ab8c8' }); hemi.intensity = 1.35;
const CHICHI = makeMan({ shirt: '#f1c9a5', pants: '#f1c9a5', hair: '#6a6a6a' }); S.add(CHICHI); const sweatC = makeSweat(); CHICHI.userData.head.add(sweatC);
const TOWEL = box(0.34, 0.07, 0.24, mat('#f8f8f6')); TOWEL.position.set(0, 0.56, 0); CHICHI.userData.head.add(TOWEL);
const CHICHI2 = makeMan({ shirt: '#5a7aa8', pants: '#3a4a6a', hair: '#6a6a6a' }); S.add(CHICHI2); // お風呂あがり（パジャマ）
const HAHA = makeWoman({ shirt: '#c8a0d8', pants: '#3a4a6a', hair: '#3a2620' }); S.add(HAHA);
const KID = makeMan({ shirt: '#f2c14e', pants: '#3a4a6a', hair: '#2a1e18', scale: 0.62 }); S.add(KID);
const KIDB = makeMan({ shirt: '#f5d3b5', pants: '#f5d3b5', hair: '#2a1e18', scale: 0.62 }); S.add(KIDB); // 湯船の子ども
const PITCHER = new THREE.Group(); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.24, 12), new THREE.MeshLambertMaterial({ color: '#bfe2f4', transparent: true, opacity: 0.8 })); PITCHER.add(b); const w = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.16, 12), mat('#7fc8ee')); w.position.y = -0.03; PITCHER.add(w); } HAHA.userData.arms[1].add(PITCHER); PITCHER.position.set(0, -0.7, 0.1);
const sparkA = makeSparkles(70, 0.05, 0xd8f0ff); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }

const TIMER = makeTimer({ w: 0.9, h: 0.38 }); S.add(TIMER);
const TIMER2 = makeTimer({ w: 0.7, h: 0.3 }); S.add(TIMER2);
const PANEL = label('44℃', { w: 512, size: 130, color: '#ff8a3a', bg: 'rgba(20,24,30,.96)', sx: 0.42 }); PANEL.material.depthTest = true; S.add(PANEL);
const kachi = label('カチッ', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.42 }); S.add(kachi);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const atsukunai = label('熱くないと 入った気がせん', { w: 1100, size: 88, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.1 }); S.add(atsukunai);
const umeru = label('水で うめないと 入れない', { w: 1100, size: 88, color: '#fff', bg: 'rgba(58,127,208,.97)', sx: 1.1 }); S.add(umeru);
const nurui = label('ぬるい', { w: 512, size: 120, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.5 }); S.add(nurui);
const juppun = label('10分で 出る', { w: 700, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.7 }); S.add(juppun);
const danbo = label('脱衣所を 暖める', { w: 900, size: 96, color: '#fff', bg: 'rgba(214,110,40,.97)', sx: 0.85 }); S.add(danbo);
const tasazu = label('水を 足さずに 入る', { w: 900, size: 96, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.85 }); S.add(tasazu);
const ichijikan = label('湯船で 1時間', { w: 800, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.75 }); S.add(ichijikan);
const futatsu = label('約2倍', { w: 512, size: 130, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.6 }); S.add(futatsu);
const nibanburo = label('二番風呂', { w: 640, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.65 }); S.add(nibanburo);
const gaman = label('我慢くらべ', { w: 640, size: 110, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.65 }); S.add(gaman);
const hyosho = label('表彰台', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.6 }); S.add(hyosho);

// ---------- A：浴室（原点）。湯船は奥、パネルは奥の壁 ----------
room({ x: 0, w: 5, d: 4, h: 2.8, wall: '#d8e8ef', floor: '#9ab8c8' });
const TILE = new THREE.Group(); for (let i = 0; i < 9; i++) { const l = box(5, 0.012, 0.02, mat('#b8d0dc')); l.position.set(0, 0.3 + i * 0.3, -1.92); TILE.add(l); } S.add(TILE);
const TUB = makeTub(); TUB.position.set(0, 0, -1.4); S.add(TUB); TUB.userData.setWater(1);
const STEAM = makeSteam(22, { w: 1.4, d: 0.6, h: 1.5 }); STEAM.position.set(0, 0.55, -1.4); S.add(STEAM);
const PANELBOX = box(0.5, 0.36, 0.05, mat('#e8ecef')); PANELBOX.position.set(0.85, 1.05, -1.95); S.add(PANELBOX);

// ---------- B：廊下（x=50） ----------
const BX = 50;
room({ x: BX, w: 6, d: 4, h: 2.8, wall: '#efe6d6', floor: '#b48a5e' });
const BDOOR = box(0.9, 2.0, 0.06, new THREE.MeshLambertMaterial({ color: '#e8f2f8', transparent: true, opacity: 0.85 })); BDOOR.position.set(BX - 0.2, 1.0, -1.95); S.add(BDOOR);
const BDOORF = box(1.0, 2.1, 0.04, mat('#a8b0b8')); BDOORF.position.set(BX - 0.2, 1.05, -1.98); S.add(BDOORF);
const GLOW = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.34), new THREE.MeshBasicMaterial({ color: '#a8d8ff', transparent: true, opacity: 0.7 })); GLOW.position.set(BX - 0.25, 1.05, -1.91); S.add(GLOW);
const BSTEAM = makeSteam(14, { w: 0.8, d: 0.2, h: 0.8 }); BSTEAM.position.set(BX - 0.2, 1.9, -1.85); S.add(BSTEAM);

// ---------- C：脱衣所（x=100） ----------
const CX = 100;
room({ x: CX, w: 6, d: 4, h: 2.8, wall: '#f2ece0', floor: '#c8b898' });
const HEATER = new THREE.Group(); { const b = box(0.5, 0.6, 0.25, mat('#e8e4dc')); b.position.y = 0.3; HEATER.add(b); const g = box(0.38, 0.32, 0.01, new THREE.MeshBasicMaterial({ color: '#552a1a' })); g.position.set(0, 0.32, 0.13); HEATER.add(g); HEATER.userData.glow = g; } HEATER.position.set(CX + 0.7, 0, -1.4); S.add(HEATER);
const SINK = new THREE.Group(); { const b = box(0.9, 0.85, 0.5, mat('#f4f4f2')); b.position.y = 0.42; SINK.add(b); const m = box(0.7, 0.8, 0.03, new THREE.MeshBasicMaterial({ color: '#cfe4ee' })); m.position.set(0, 1.5, -0.2); SINK.add(m); } SINK.position.set(CX - 1.2, 0, -1.7); S.add(SINK);

// ---------- D：数字（x=150） ----------
const DX = 150;
flat(30, 20, '#2c3446', DX, -2);
const BACKD = box(18, 10, 0.2, mat('#242a3a')); BACKD.position.set(DX, 5, -5); S.add(BACKD);
const BARS = [['浴槽', '#7fc8ee', 2], ['交通事故', '#8a8f99', 1]].map(([n, c, h]) => { const b = box(0.8, 1, 0.5, mat(c)); S.add(b); const l = label(n, { w: 640, size: 96, color: '#fff', bg: 'rgba(30,34,44,.92)', sx: 0.6 }); S.add(l); return { b, l, h }; });
// 表彰台
const PODIUM = new THREE.Group(); [[0, 0.9, '#ffd27a'], [-0.85, 0.6, '#c8ccd4'], [0.85, 0.4, '#c88a5a']].forEach(([x, h, c]) => { const b = box(0.8, h, 0.7, mat(c)); b.position.set(x, h / 2, 0); PODIUM.add(b); }); PODIUM.position.set(DX + 20, 0, -0.8); S.add(PODIUM);

const LABELS = [PANEL, kachi, katamaru, atsukunai, umeru, nurui, juppun, danbo, tasazu, ichijikan, futatsu, nibanburo, gaman, hyosho, ...BARS.map(b => b.l)];
const PEOPLE = [CHICHI, CHICHI2, HAHA, KID, KIDB];
function reset() {
  PEOPLE.forEach(p => { p.userData.legs.forEach(l => l.visible = true); poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatC.userData.set(0);
  TIMER.visible = false; TIMER2.visible = false; STEAM.userData.set(0); BSTEAM.userData.set(0); PITCHER.visible = true; BARS.forEach(b => b.b.visible = false); GLOW.visible = true;
  HEATER.userData.glow.material.color.set('#552a1a');
  S.background.set('#cfe4ee'); hemi.intensity = 1.35;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function inTub(p, x = -0.35) { p.visible = true; poseSit(p); p.userData.legs.forEach(l => l.visible = false); p.position.set(x, -0.74 * p.scale.y + 0.08, -1.4); p.rotation.y = Math.PI / 2 - 0.35; }
function panel(s, col) { PANEL.visible = true; PANEL.userData.set(s); PANEL.material.color.set(col || '#ffffff'); PANEL.position.set(0.85, 1.05, -1.9); PANEL.userData.size(0.4); }
function timer(s, col = '#7dff8a', x = 0.3, y = 1.4) { TIMER.visible = true; TIMER.position.set(x, y, -1.5); TIMER.userData.set(s, col); }
function hookCam(u = 0) { look(lerp(0.45, 0.4, u), 1.5, lerp(2.4, 2.2, u), 0.2, 1.5, -1.4, 50); }
function shot0(t) { // 0秒＝サムネ：44度の追いだきボタンを押した父の指の先で、表示が 41 にカチッと戻り、湯船に 10:00 のタイマーが浮かぶ
  reset(); lift(0); inTub(CHICHI); STEAM.userData.set(t < TP ? 0.6 : lerp(0.6, 0.35, clamp((t - TP) / 0.6)), t); CHICHI.userData.arms[0].rotation.set(-1.45, 0, 0.0);
  const on = t > TP;
  panel(on ? '41℃' : '44℃'); if (!on) PANEL.userData.set('44℃');
  timer(fmtMS(on ? 600 - (t - TP) : 600), on ? '#7dff8a' : '#ff8a3a');
  if (on) { say(kachi, t, TP, 0.85, 0.75, -1.85, 0.32); el.flash.style.opacity = t < TP + 0.08 ? 0.2 : 0; sparkA.init([[0.85, 1.05, -1.85]], 0.3, 0.5); sparkA.set(clamp((t - TP) / 0.7)); }
  hookCam(ease(clamp(t / 3)));
  return S;
}
function sKatamaru(t, d) { // 湯気の中で、父が固まる。廊下で水を持って待っていた家族が、顔を見合わせる
  reset(); lift(120);
  if (t < d * 0.42) { inTub(CHICHI); STEAM.userData.set(0.6, t); sweatC.userData.set(1, t); panel('41℃'); timer(fmtMS(590 - t)); say(katamaru, t, 0.2, -0.3, 1.55, -1.3, 0.28); look(0.05, 1.5, 1.9, -0.05, 1.25, -1.4, 50); }
  else {
    S.background.set('#efe6d6'); HAHA.visible = true; HAHA.position.set(BX - 0.9, 0, -1.1); HAHA.userData.arms[1].rotation.set(-1.1, 0, 0); KID.visible = true; KID.position.set(BX + 0.6, 0, -1.0);
    const k = ease(clamp((t - d * 0.5) / 0.4)); HAHA.rotation.y = 0.9 * k; KID.rotation.y = -0.9 * k; BSTEAM.userData.set(0.5, t);
    look(BX - 0.15, 1.5, 2.6, BX - 0.15, 1.25, -1.3, 50);
  }
  return S;
}
function sFuman(t, d) { // 家族の不満から。父のあとは、水でうめないと入れない
  reset(); lift(120); S.background.set('#efe6d6'); HAHA.visible = true; HAHA.position.set(BX - 0.9, 0, -1.1); HAHA.rotation.y = 0.3; HAHA.userData.arms[1].rotation.set(-1.4, 0, 0); KID.visible = true; KID.position.set(BX + 0.6, 0, -1.0); KID.rotation.y = -0.3; BSTEAM.userData.set(0.5, t);
  say(atsukunai, t, 0.15, BX - 0.15, 2.35, -1.6, 0.95);
  if (t > d * 0.5) say(umeru, t, d * 0.5, BX - 0.15, 1.95, -1.4, 0.95);
  look(BX - 0.15, 1.6, 3.0, BX - 0.15, 1.45, -1.3, 50);
  return S;
}
function sDay1(t, d) { // 1日目。父が、ぬるい とぼやきながら、41度に肩まで
  reset(); lift(120); inTub(CHICHI); CHICHI.position.y -= 0.12 * ease(clamp(t / (d * 0.6))); STEAM.userData.set(0.55, t); panel('41℃'); timer(fmtMS(600 - t * 8));
  if (t > d * 0.3) say(nurui, t, d * 0.3, -0.35, 1.5, -1.2, 0.38);
  setHud('お湯は41度', '1日目', 1);
  look(0.05, 1.5, 1.9, -0.05, 1.25, -1.4, 50);
  return S;
}
function datsui(t, heat = 1) { S.background.set('#f2ece0'); HEATER.userData.glow.material.color.set(new THREE.Color('#552a1a').lerp(new THREE.Color('#ff7a2a'), heat)); }
function sWeek1(t, d) { // 1週間後。父が、10分で湯船から出て、脱衣所の暖房をつける
  reset(); lift(120);
  if (t < d * 0.4) { inTub(CHICHI); STEAM.userData.set(0.55, t); panel('41℃'); timer('0:00', '#ffd27a'); say(juppun, t, 0.2, -0.35, 1.55, -1.2, 0.5); look(0.05, 1.5, 1.9, -0.05, 1.25, -1.4, 50); }
  else { const k = clamp((t - d * 0.45) / (d * 0.3)); datsui(t, k); CHICHI2.visible = true; CHICHI2.position.set(CX + 0.1, 0, -1.0); CHICHI2.rotation.y = 0.9; CHICHI2.userData.arms[1].rotation.set(-0.9, 0, 0); if (k > 0) say(danbo, t, d * 0.45, CX + 0.4, 2.25, -1.3, 0.8); look(CX + 0.2, 1.6, 2.7, CX + 0.3, 1.2, -1.2, 50); }
  setHud('お湯は41度', '1週間後', 1);
  return S;
}
function sWeek2(t, d) { // 2週間後。父のあとに入った子どもが、水を足さずにそのまま入る
  reset(); lift(120); inTub(KIDB, -0.05); STEAM.userData.set(0.5, t); panel('41℃');
  if (t > d * 0.4) say(tasazu, t, d * 0.4, 0.0, 1.35, -1.3, 0.65);
  setHud('お湯は41度', '2週間後', 1);
  look(0.3, 1.25, 1.2, 0.05, 0.85, -1.4, 50);
  return S;
}
function sDakeja(t, d) { // でも、お風呂のルールが変わったのは、父だけじゃなかった
  reset(); lift(120); S.background.set('#efe6d6'); BSTEAM.userData.set(0.7, t); GLOW.material.opacity = 0.5 + Math.sin(t * 3) * 0.2;
  const u = ease(clamp(t / d)); look(BX - 0.2, 1.45, lerp(3.6, 2.4, u), BX - 0.2, 1.25, -1.9, 50);
  return S;
}
function sMusume(t, d) { // 湯船で1時間スマホを見ていた娘の前にも、10:00 のタイマー
  reset(); lift(120); S.background.set('#efe6d6'); BSTEAM.userData.set(0.7, t);
  say(ichijikan, t, 0.15, BX - 0.2, 2.3, -1.7, 0.75);
  if (t > d * 0.5) { ichijikan.visible = false; TIMER2.visible = true; TIMER2.position.set(BX - 0.2, 1.55, -1.85); TIMER2.scale.setScalar(easeOut(clamp((t - d * 0.5) / 0.25))); TIMER2.userData.set(fmtMS(600 - (t - d * 0.5))); }
  look(BX - 0.2, 1.45, 2.4, BX - 0.2, 1.3, -1.9, 50);
  return S;
}
function sShohi(t, d) { // 消費者庁のお願い。冬の入浴は、お湯は41度以下、つかるのは10分まで
  reset(); lift(120); STEAM.userData.set(0.5, t); panel('41℃'); timer('10:00');
  setTop('消費者庁（冬の入浴）', t < d * 0.5 ? 'お湯は 41度以下' : 'つかるのは 10分まで', fade(t, 0.3, d, 0.25), t < d * 0.5 ? GOLD : BLUE); setHud('消費者庁', '2021年12月の呼びかけ', 1);
  look(0.4, 1.7, 2.1, 0.3, 1.35, -1.4, 50);
  return S;
}
function sAtatame(t, d) { // 入る前に、脱衣所とお風呂場を暖める
  reset(); lift(120); datsui(t, 1);
  setTop('消費者庁（入る前に）', '脱衣所と浴室を暖める', fade(t, 0.3, d, 0.25), GOLD); setHud('消費者庁', '2021年12月の呼びかけ', 1);
  look(CX + 0.2, 1.5, 2.2, CX + 0.4, 1.0, -1.3, 50);
  return S;
}
function sNibai(t, d) { // 自宅の浴槽で亡くなる人は、交通事故の約2倍と呼びかけている
  reset(); lift(400); S.background.set('#242a3a'); const k = easeOut(clamp((t - 0.3) / 1.0));
  BARS.forEach((B, i) => { B.b.visible = true; const h = Math.max(0.01, B.h * 0.55 * k); B.b.scale.y = h; B.b.position.set(DX - 0.6 + i * 1.2, h / 2, 0); B.l.visible = true; B.l.position.set(DX - 0.6 + i * 1.2, h + 0.3, 0.3); B.l.userData.size(0.62); });
  setTop('自宅の浴槽で亡くなる人', '交通事故の 約2倍', fade(t, 0.3, d, 0.25), '#ff8a8a'); setHud('消費者庁', '2021年12月の呼びかけ', 1);
  look(DX, 1.3, 5.2, DX, 1.1, 0, 50);
  return S;
}
function sKekka(t, d) { // 結果：お湯を41度にして、父が失ったのは熱さの我慢で、家族が手に入れたのは、水を足さずに入れる二番風呂だった
  reset(); lift(120); S.background.set('#efe6d6'); CHICHI2.visible = true; CHICHI2.position.set(BX - 1.1, 0, -0.9); CHICHI2.rotation.y = 0.5; HAHA.visible = true; HAHA.position.set(BX + 0.2, 0, -1.3); HAHA.rotation.y = -0.2; PITCHER.visible = false; KID.visible = true; KID.position.set(BX + 0.8, 0, -0.9); KID.rotation.y = -0.4; BSTEAM.userData.set(0.5, t);
  if (t > d * 0.6) say(nibanburo, t, d * 0.6, BX - 0.2, 2.35, -1.7, 0.6);
  setTop('結果：家族が手に入れたのは', '水を足さない 二番風呂', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(BX - 0.15, 1.6, lerp(3.2, 3.6, u), BX - 0.15, 1.3, -1.2, 50);
  return S;
}
function sHyosho(t, d) { // 熱い一番風呂は、体のためじゃなく、自分がいちばん強いと家族に見せる、我慢くらべの表彰台だったのかもしれない
  reset(); lift(150); S.background.set('#3a3e4a'); const PX = DX + 20;
  CHICHI2.visible = true; CHICHI2.position.set(PX, 0.9, -0.8); CHICHI2.userData.arms[0].rotation.set(0, 0, -2.6); CHICHI2.userData.arms[1].rotation.set(0, 0, 2.6);
  if (t > d * 0.3) say(gaman, t, d * 0.3, PX, 2.95, -0.6, 0.55);
  if (t > d * 0.66) say(hyosho, t, d * 0.66, PX, 0.55, -0.2, 0.55);
  const u = ease(clamp(t / d)); look(PX, 1.9, lerp(4.2, 4.6, u), PX, 1.7, -0.8, 50);
  return S;
}
function sAsk(t) { reset(); lift(150); inTub(CHICHI); CHICHI.userData.arms[0].rotation.set(-1.45, 0, 0.0); STEAM.userData.set(0.55, t); panel('41℃'); timer(fmtMS(600 - t)); hookCam(0.6); return S; }

const NARR = { '湯気': 'ゆげ', '中': 'なか', '父': 'ちち', '固まる': 'かたまる', '廊下': 'ろうか', '水': 'みず', '持って': 'もって', '待っていた': 'まっていた', '家族': 'かぞく', '顔': 'かお', '見合わせる': 'みあわせる', '不満': 'ふまん', '入れない': 'はいれない', '1日目': 'いちにちめ', '41度': 'よんじゅういちど', '肩': 'かた', '1週間後': 'いっしゅうかんご', '10分': 'じゅっぷん', '湯船': 'ゆぶね', '出て': 'でて', '脱衣所': 'だついじょ', '暖房': 'だんぼう', '2週間後': 'にしゅうかんご', '入った': 'はいった', '子ども': 'こども', '足さず': 'たさず', '入る': 'はいる', '変わった': 'かわった', '1時間': 'いちじかん', '見ていた': 'みていた', '娘': 'むすめ', '前': 'まえ', '10:00': 'じゅっぷん', '消費者庁': 'しょうひしゃちょう', '冬': 'ふゆ', '入浴': 'にゅうよく', '41度以下': 'よんじゅういちどいか', '暖める': 'あたためる', '風呂場': 'ふろば', '自宅': 'じたく', '浴槽': 'よくそう', '亡くなる': 'なくなる', '人': 'ひと', '交通事故': 'こうつうじこ', '約2倍': 'やくにばい', '呼びかけて': 'よびかけて', '結果：': '結果、', '失った': 'うしなった', '熱さ': 'あつさ', '我慢': 'がまん', '手に入れた': 'てにいれた', '二番風呂': 'にばんぶろ', '一番風呂': 'いちばんぶろ', '熱い': 'あつい', '体': 'からだ', '自分': 'じぶん', '強い': 'つよい', '見せる': 'みせる', '表彰台': 'ひょうしょうだい', '何度': 'なんど' };
const P = planTimes([
  ['湯気の中で、父が固まる。', (t, d) => sKatamaru(t, 3 * d)],
  ['廊下で水を持って<br>待っていた家族が、', (t, d) => sKatamaru(t + d, 3 * d)],
  ['顔を見合わせる。', (t, d) => sKatamaru(t + 2 * d, 3 * d)],
  ['家族の不満から。', (t, d) => sFuman(t, 2 * d)],
  ['父のあとは、水で<br>うめないと入れない。', (t, d) => sFuman(t + d, 2 * d)],
  ['1日目。父が、<br>ぬるい とぼやきながら、', (t, d) => sDay1(t, 2 * d)],
  ['41度に肩まで。', (t, d) => sDay1(t + d, 2 * d)],
  ['1週間後。父が、<br>10分で湯船から出て、', (t, d) => sWeek1(t, 2 * d)],
  ['脱衣所の暖房をつける。', (t, d) => sWeek1(t + d, 2 * d)],
  ['2週間後。父のあとに<br>入った子どもが、', (t, d) => sWeek2(t, 2 * d)],
  ['水を足さずにそのまま入る。', (t, d) => sWeek2(t + d, 2 * d)],
  ['でも、お風呂のルールが<br>変わったのは、', (t, d) => sDakeja(t, 2 * d)],
  ['父だけじゃなかった。', (t, d) => sDakeja(t + d, 2 * d)],
  ['湯船で1時間スマホを<br>見ていた娘の前にも、', (t, d) => sMusume(t, 2 * d)],
  ['10:00 のタイマー。', (t, d) => sMusume(t + d, 2 * d)],
  ['消費者庁のお願い。<br>冬の入浴は、', (t, d) => sShohi(t, 3 * d)],
  ['お湯は41度以下、', (t, d) => sShohi(t + d, 3 * d)],
  ['つかるのは10分まで。', (t, d) => sShohi(t + 2 * d, 3 * d)],
  ['入る前に、脱衣所と<br>お風呂場を暖める。', sAtatame],
  ['自宅の浴槽で亡くなる人は、', (t, d) => sNibai(t, 2 * d)],
  ['交通事故の約2倍と<br>呼びかけている。', (t, d) => sNibai(t + d, 2 * d)],
  ['結果：お湯を41度にして、<br>父が失ったのは熱さの我慢で、', (t, d) => sKekka(t, 3 * d)],
  ['家族が手に入れたのは、', (t, d) => sKekka(t + d, 3 * d)],
  ['水を足さずに入れる<br>二番風呂だった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['熱い一番風呂は、<br>体のためじゃなく、', (t, d) => sHyosho(t, 4 * d)],
  ['自分がいちばん強いと<br>家族に見せる、', (t, d) => sHyosho(t + d, 4 * d)],
  ['我慢くらべの', (t, d) => sHyosho(t + 2 * d, 4 * d)],
  ['表彰台だったのかもしれない。', (t, d) => sHyosho(t + 3 * d, 4 * d)],
  ['お風呂、何度で入ってる？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0784',
    v2: true,
    tt: 'main',
    hookLine: '44度の追いだきボタンを押した父の指の先で、表示が 41 にカチッと戻り、湯船に 10:00 のタイマーが浮かぶ。',
    series: '人体の限界',
    hookType: 'H1',
    cat: '体・健康',
    title: 'もしも熱いお風呂じまんの父が、1か月 41度で入ったら？',
    titleHtml: 'もしも熱いお風呂<br>じまんの父が、<br>1か月 41度で<br>入ったら？',
    mood: 'calm', seed: 784, hits: [TP, P.at(7, 0.8), P.at(14)], risers: [P.at(11)], impacts: [P.at(16, 0.2), P.at(17, 0.2), P.at(20, 0.3)],
    sfx: [[0.05, 'whoosh'], [TP, 'bubble'], [P.at(0, 0.3), 'meter', 0.3], [P.at(4, 0.2), 'bubble'], [P.at(7, 0.3), 'alarm'], [P.at(10, 0.3), 'bubble'], [P.at(14, 0.4), 'alarm']],
    narr: NARR,
    ask: 'お風呂、何度で入ってる？',
    caption: 'もしも熱いお風呂じまんの父が、1か月 41度で入ったら？\n\n湯気の中で、父が固まる。廊下で水を持って待っていた家族が、顔を見合わせる。\n家族の不満から。父のあとは、水でうめないと入れない。\n1日目。父が、ぬるい とぼやきながら、41度に肩まで。\n1週間後。父が、10分で湯船から出て、脱衣所の暖房をつける。\n2週間後。父のあとに入った子どもが、水を足さずにそのまま入る。\nでも、お風呂のルールが変わったのは、父だけじゃなかった。\n湯船で1時間スマホを見ていた娘の前にも、10:00 のタイマー。\n消費者庁のお願い。冬の入浴は、お湯は41度以下、つかるのは10分まで。\n入る前に、脱衣所とお風呂場を暖める。\n自宅の浴槽で亡くなる人は、交通事故の約2倍と呼びかけている。\n\n結果：お湯を41度にして、父が失ったのは熱さの我慢で、家族が手に入れたのは、水を足さずに入れる二番風呂だった。\n熱い一番風呂は、体のためじゃなく、自分がいちばん強いと家族に見せる、我慢くらべの表彰台だったのかもしれない。\n\nお風呂、何度で入ってる？ コメントで教えて。\n\n出典：消費者庁 高齢者の事故に注意し、年末年始を安全に過ごしましょう!（2021年12月8日）入浴中の溺水（湯温は41度以下、湯につかる時間は10分までを目安に／入浴前に脱衣所や浴室を暖める／自宅の浴槽内での死者数は交通事故の約2倍）\n※登場する人物は架空です',
    hashtags: ['もしもラボ', 'もしも', 'お風呂', '冬の入浴', '人体の限界'],
    endStats: [['消費者庁（冬の入浴）', '41度以下・10分まで', '2021年12月'], ['自宅の浴槽で亡くなる人', '交通事故の約2倍', '消費者庁'], ['熱い一番風呂 の正体', '我慢くらべの表彰台', 'かもしれない']],
    sources: '出典：消費者庁 高齢者の事故に注意し、<br>年末年始を安全に過ごしましょう!（2021年12月）<br>※人物は架空です',
  },
});
