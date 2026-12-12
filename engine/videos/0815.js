import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, makeOji, label, pop } from '../satire-kit.js';
import { poseClear } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';
import { rng } from '../lib.js';
import { makeDataStage } from '../scenes/datakit.js';

// もしも日本から、雪が一晩で消えたら？（台本 S226・B 日本中の大きなもしも（12月の季節）・STRATEGY.md 00000）
// 2026/12/12 ゆうと承認（投稿サーバーで ok）。雪国の屋根に積もった雪が、一斉にフワッと消える。
// 数字（一次資料で確認・2026/12/12）：国土交通省 豪雪地帯対策（豪雪地帯は国土の約51%・総人口の約15%。豪雪地帯対策特別措置法）。
//  スキー場や雪どけ水の量の数字は出さない（確かめていない）。白いダム は雪どけ水が春の水になるたとえ。実在のスキー場・地名は出さない

const GOLD = '#ffd27a', GREEN = '#9be86a', BLUE = '#7fc8ff';
const { S, flat, hemi, sun } = makeSet({ bg: '#c8d4e0', ground: '#9a9a90' });
// ---------- A：雪国の家並み（原点） ----------
const SNOWG = flat(40, 30, '#f4f6fa', 0, -4, -0.8); const ROAD = flat(40, 3, '#5a5a62', 0, 1.2, -0.75); const ROADSNOW = flat(40, 3, '#e8ecf2', 0, 1.2, -0.7);
const HOUSES = [[-3.4, -3.0, '#b8a088'], [0, -3.4, '#c8b8a0'], [3.4, -3.0, '#a8b0b8']].map(([x, z, c]) => { const g = new THREE.Group(); const b = box(2.6, 2.2, 2.4, mat(c)); b.position.y = 1.1; g.add(b); const r1 = box(1.6, 0.12, 2.7, mat('#5a3a3a')); r1.position.set(-0.7, 2.6, 0); r1.rotation.z = 0.55; g.add(r1); const r2 = r1.clone(); r2.position.x = 0.7; r2.rotation.z = -0.55; g.add(r2); const w = box(0.6, 0.6, 0.04, new THREE.MeshBasicMaterial({ color: '#ffe8b8' })); w.position.set(0.5, 1.2, 1.22); g.add(w); const d = box(0.6, 1.1, 0.04, mat('#6a4a34')); d.position.set(-0.6, 0.55, 1.22); g.add(d);
  const s1 = box(1.65, 0.45, 2.75, mat('#fbfcff')); s1.position.set(-0.62, 2.88, 0); s1.rotation.z = 0.55; g.add(s1); const s2 = s1.clone(); s2.position.x = 0.62; s2.rotation.z = -0.55; g.add(s2); g.userData.snow = [s1, s2]; g.position.set(x, 0, z); S.add(g); return g; });
const PILES = [[-2.0, 0.0], [1.6, -0.2], [4.6, 0.1]].map(([x, z]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 8), mat('#fbfcff', { flatShading: true })); m.scale.y = 0.55; m.position.set(x, 0.1, z); S.add(m); return m; });
const OJI = makeOji(rng(7), { shirt: '#c84a3a' }); S.add(OJI);
const HAT = box(0.46, 0.14, 0.44, mat('#3a5a8a')); OJI.userData.head.add(HAT); HAT.position.y = 0.52;
const SHOVEL = new THREE.Group(); { const h = box(0.04, 1.1, 0.04, mat('#8a6a4c')); h.position.y = 0.55; SHOVEL.add(h); const b = box(0.4, 0.04, 0.35, mat('#e8c840')); b.position.set(0, 0.0, 0.1); b.rotation.x = 0.3; SHOVEL.add(b); } S.add(SHOVEL);
const fuwa = label('フワッ', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.55 }); S.add(fuwa);
const sparkS = makeSparkles(260, 0.06, 0xffffff); S.add(sparkS.points); sparkS.init([[-3.4, 2.9, -3.0], [0, 2.9, -3.4], [3.4, 2.9, -3.0], [0, 0.4, 0]], 1.4, 1.2);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.4 }); S.add(katamaru);
const negai = label('毎朝 出勤前に 雪かき', { w: 1000, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 1.2 }); S.add(negai);
const asphalt = label('乾いた アスファルト', { w: 900, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.1 }); S.add(asphalt);
const CARS = [0, 1, 2].map(i => { const g = new THREE.Group(); const b = box(1.8, 0.55, 0.9, mat(['#e8e8ee', '#5a6a8a', '#b84a4a'][i])); b.position.y = 0.45; g.add(b); const c = box(1.0, 0.45, 0.85, mat('#2a3448')); c.position.set(-0.1, 0.95, 0); g.add(c); S.add(g); return g; });
const okurenai = label('車が 遅れない', { w: 768, size: 110, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.95 }); S.add(okurenai);
const komaru = label('困る人も いた', { w: 768, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.95 }); S.add(komaru);
// ---------- B：スキー場（x=60） ----------
const BX = 60;
const SLOPE = new THREE.Mesh(new THREE.PlaneGeometry(14, 30), mat('#8a7a5a', { flatShading: true })); SLOPE.rotation.x = -Math.PI / 2 + 0.35; SLOPE.position.set(BX, 4.5, -12); S.add(SLOPE);
const GRASSP = []; { const r = rng(9); for (let i = 0; i < 40; i++) { const g = box(0.2, 0.3, 0.05, mat('#a8945a')); const zz = -2 - r() * 22; g.position.set(BX - 6 + r() * 12, 0.15 + (-zz - 0) * Math.tan(0.35) * 0 , zz); S.add(g); GRASSP.push(g); } }
const LIFTP = []; for (let i = 0; i < 5; i++) { const p = box(0.2, 3, 0.2, mat('#8a8e98')); p.position.set(BX + 3.5, 1.5 + i * 2.2, -2 - i * 6); S.add(p); LIFTP.push(p); }
const SKIER = makeMan({ shirt: '#e84a3a', hair: '#1d1a19' }); S.add(SKIER);
const tsuchi = label('土と枯れ草のまま', { w: 900, size: 100, color: '#fff', bg: 'rgba(122,96,60,.97)', sx: 1.1 }); S.add(tsuchi);
// ---------- C：子どもと田んぼ（x=120） ----------
const CX = 120;
flat(30, 20, '#8a7a5a', CX, -2, -0.8);
const KIDS = [makeMan({ shirt: '#f2c14e', hair: '#2a1e1a', scale: 0.62 }), makeWoman({ shirt: '#e86a9a', hair: '#3a2620', scale: 0.6 })]; KIDS.forEach(p => S.add(p));
const GHOST = new THREE.Group(); { const gm = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, depthWrite: false }); const a = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), gm); a.position.y = 0.5; GHOST.add(a); const b = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10), gm); b.position.y = 1.18; GHOST.add(b); } GHOST.position.set(CX + 0.2, 0, -1.6); S.add(GHOST);
const yukidaruma = label('雪だるまの 作り方を知らない', { w: 1100, size: 96, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.35 }); S.add(yukidaruma);
const DX0 = 180;
const PADDY = flat(16, 10, '#9a8060', DX0, -2, -0.75);
const CRACKS = []; for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.04), new THREE.MeshBasicMaterial({ color: '#5a4430', depthWrite: false })); c.rotation.x = -Math.PI / 2; c.rotation.z = i * 0.9; c.position.set(DX0 - 5 + (i % 7) * 1.6, 0.02, -4 + Math.floor(i / 7) * 3); c.renderOrder = -0.6; S.add(c); CRACKS.push(c); }
const FARMER = makeOji(rng(3), { shirt: '#7a8a5a' }); S.add(FARMER);
const MTN = new THREE.Group(); { const m = new THREE.Mesh(new THREE.ConeGeometry(6, 6, 7), mat('#5a7a5a', { flatShading: true })); m.position.y = 3; MTN.add(m); const cap = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.6, 7), mat('#fbfcff', { flatShading: true })); cap.position.y = 4.75; MTN.add(cap); MTN.userData.cap = cap; } MTN.position.set(DX0, 0, -16); S.add(MTN);
const mizu = label('水が 足りない', { w: 768, size: 110, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.95 }); S.add(mizu);
const dam = label('白いダム', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.8 }); S.add(dam);
// ---------- D：データ（x=240） ----------
const DX = 240;
makeDataStage(S, { x: DX });
function fracBar(y, color) { const g = new THREE.Group(); const bg = box(3.0, 0.5, 0.3, mat('#4a5262')); g.add(bg); const f = box(3.0, 0.52, 0.32, mat(color)); f.geometry.translate(1.5, 0, 0); f.position.x = -1.5; g.add(f); g.position.set(DX, y, 0); S.add(g); g.userData.f = f; return g; }
const BAR1 = fracBar(2.0, '#e8eef8'), BAR2 = fracBar(0.9, '#7fc8ff');
const L1 = label('国土の 約51%', { w: 768, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.95 }); S.add(L1);
const L2 = label('人口の 約15%', { w: 768, size: 100, color: '#2a1a00', bg: 'rgba(127,200,255,.97)', sx: 0.95 }); S.add(L2);
const goosetsu = label('豪雪地帯', { w: 512, size: 110, color: '#fff', bg: 'rgba(42,90,200,.97)', sx: 0.65 }); S.add(goosetsu);

const LABELS = [fuwa, katamaru, negai, asphalt, okurenai, komaru, tsuchi, yukidaruma, mizu, dam, L1, L2, goosetsu];
const PEOPLE = [OJI, SKIER, ...KIDS, FARMER];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkS.set(0); el.flash.style.opacity = 0; SHOVEL.visible = false; CARS.forEach(c => c.visible = false); BAR1.visible = false; BAR2.visible = false;
  snow(1); S.background.set('#c8d4e0'); S.fog.color.set('#c8d4e0'); hemi.intensity = 1.3; sun.intensity = 0.85; MTN.userData.cap.visible = true;
}
function snow(k) { const on = k > 0.001; HOUSES.forEach(h => h.userData.snow.forEach(s => { s.visible = on; s.scale.y = Math.max(0.01, k); })); PILES.forEach(p => { p.visible = on; p.scale.set(k, 0.55 * k, k); }); SNOWG.visible = on; ROADSNOW.visible = on; SNOWG.material.opacity = 1; }
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function oji(t, swing = 0) { OJI.visible = true; OJI.position.set(0.6, 0, 0.4); OJI.rotation.y = -0.5; const u = OJI.userData; const a = -1.0 - 1.6 * swing; u.arms.forEach(r => r.rotation.set(a, 0, 0)); OJI.updateMatrixWorld(true); const v = new THREE.Vector3(0, -0.66, 0.05); u.arms[1].localToWorld(v); SHOVEL.visible = true; SHOVEL.position.copy(v); SHOVEL.rotation.set(Math.PI + a, -0.5, 0); SHOVEL.position.y -= 0.0; }
function tCam(u = 0) { look(lerp(1.4, 1.0, u), 2.9, lerp(8.0, 7.4, u), 0, 2.4, -2.4, 50); }
function shot0(t) { // 0秒＝サムネ：雪国の屋根に積もった雪が、一斉にフワッと消える
  reset(); lift(0); const k = 1 - easeOut(clamp((t - TP) / 0.3)); snow(k); oji(t, t < TP ? 0.8 : 1);
  if (t > TP) { say(fuwa, t, TP, 1.4, 3.1, -2.6, 0.95); if (t < TP + 1.0) sparkS.set(clamp((t - TP) / 1.0)); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; }
  tCam(ease(clamp(t / 3)) * 0.4); return S;
}
function sKatamaru(t, d) { // スコップを振り上げたおじいちゃんが、空を切って固まる
  reset(); lift(220); snow(0); const sw = t < d * 0.4 ? 1 - clamp(t / (d * 0.4)) * 1.6 : -0.6; oji(t, Math.max(-0.6, sw)); if (t > d * 0.5) say(katamaru, t, d * 0.5, 0.6, 2.25, 0.4, 0.4);
  look(3.4, 2.2, 5.0, 0.4, 1.3, 0.0, 50); return S;
}
function sNegai(t, d) { // 雪国の人たちの願いから。毎朝、出勤前に雪かき
  reset(); lift(220); snow(1); oji(t, 0.3 + Math.abs(Math.sin(t * 2.5)) * 0.4); if (t > 0.3) say(negai, t, 0.3, 0.6, 2.3, 0.4, 1.15);
  look(3.4, 2.2, 5.4, 0.4, 1.3, 0.0, 50); return S;
}
function sDay1(t, d) { // 1日目。家の前の道が、乾いたアスファルトになる
  reset(); lift(200); snow(0); S.background.set('#c8dcf0'); if (t > d * 0.4) say(asphalt, t, d * 0.4, 0, 2.0, 1.2, 1.05);
  setHud('雪が一晩で消えた', '1日目', 1); const u = ease(clamp(t / d)); look(lerp(-2, 2, u), 1.8, 5.2, 0, 0.6, 0.6, 50); return S;
}
function sDay7(t, d) { // 1週間後。冬の朝の通勤に、車が遅れない
  reset(); lift(200); snow(0); S.background.set('#c8dcf0'); CARS.forEach((c, i) => { c.visible = true; c.position.set(((t * 4 + i * 6) % 18) - 9, 0, 1.2 + (i % 2 ? 0.5 : -0.5)); });
  if (t > d * 0.4) say(okurenai, t, d * 0.4, 0, 2.2, 1.2, 0.95); setHud('雪が一晩で消えた', '1週間後', 1);
  look(0, 2.6, 7.0, 0, 0.8, 0.4, 50); return S;
}
function sKomaru(t, d) { // でも、雪が消えて、困る人もいた
  reset(); lift(160); snow(0); if (t > 0.3) say(komaru, t, 0.3, 0, 3.4, -1.0, 1.6); tCam(0.7); return S;
}
function dataBg() { S.background.set('#242a3a'); S.fog.color.set('#242a3a'); hemi.intensity = 1.2; }
function bars(t, n, grow = true) { BAR1.visible = true; BAR1.userData.f.scale.x = Math.max(0.01, 0.51 * (grow && n === 1 ? easeOut(clamp((t - 0.3) / 0.8)) : 1)); say(L1, t, grow && n === 1 ? 0.9 : -1, DX + 0.7, 2.6, 0.3, 0.85);
  if (n >= 2) { BAR2.visible = true; BAR2.userData.f.scale.x = Math.max(0.01, 0.15 * (grow && n === 2 ? easeOut(clamp((t - 0.3) / 0.8)) : 1)); say(L2, t, grow && n === 2 ? 0.9 : -1, DX + 0.7, 1.5, 0.3, 0.85); }
  say(goosetsu, t, -1, DX - 1.0, 2.6, 0.3, 0.55); }
function dCam() { look(DX, 1.6, 7.0, DX, 1.6, 0, 50); }
function sArea(t, d) { // 日本の国土の約51%は、豪雪地帯に指定されている（国土交通省）
  reset(); lift(300); dataBg(); bars(t, 1); setHud('豪雪地帯（国土交通省）', '国土の面積', 1); if (t > 0.9) setTop('豪雪地帯は 国土の', '約51%', fade(t, 0.9, d, 0.25), BLUE); dCam(); return S;
}
function sPop(t, d) { // そこに、日本の人口の約15%が住んでいる
  reset(); lift(300); dataBg(); bars(t, 2); setHud('豪雪地帯（国土交通省）', '住んでいる人', 1); if (t > 0.9) setTop('豪雪地帯に住む人は 人口の', '約15%', fade(t, 0.9, d, 0.25), BLUE); dCam(); return S;
}
function sSki(t, d) { // スキー場のゲレンデが、土と枯れ草のまま、年を越す
  reset(); lift(200); snow(0); S.background.set('#c8d4e0'); SKIER.visible = true; SKIER.position.set(BX + 0.9, 0, 1.6); SKIER.rotation.y = Math.PI * 0.85; SKIER.userData.head.rotation.x = -0.3;
  if (t > d * 0.35) say(tsuchi, t, d * 0.35, BX + 0.8, 2.9, 1.0, 1.6);
  look(BX + 3.0, 3.2, 9.5, BX, 2.6, -8, 50); return S;
}
function sKids(t, d) { // 子どもたちが、雪だるまの作り方を知らないまま、冬が終わる
  reset(); lift(220); S.background.set('#c8d0d8'); KIDS.forEach((p, i) => { p.visible = true; p.position.set(CX - 0.5 + i * 1.2, 0, -0.6); p.rotation.y = Math.PI + (i ? 0.5 : -0.5); p.rotation.y = (i ? -0.6 : 0.6); p.userData.head.rotation.y = (i ? 0.4 : -0.4); });
  if (t > d * 0.4) say(yukidaruma, t, d * 0.4, CX + 0.2, 2.1, -1.4, 1.2);
  look(CX + 0.2, 1.6, 3.6, CX + 0.2, 0.9, -1.0, 50); return S;
}
function sPaddy(t, d) { // 春。雪どけ水を待っていた田んぼに、水が足りない
  reset(); lift(200); S.background.set('#d8e4ec'); MTN.userData.cap.visible = false; FARMER.visible = true; FARMER.position.set(DX0 + 0.5, 0, 0.0); FARMER.rotation.y = Math.PI * 0.85; FARMER.userData.head.rotation.x = 0.4;
  if (t > d * 0.4) say(mizu, t, d * 0.4, DX0, 2.6, -0.5, 0.95); setHud('雪が一晩で消えた', '春', 1);
  look(DX0 + 1.6, 2.6, 4.6, DX0, 1.2, -2.0, 50); return S;
}
function sKekka(t, d) { // 結果：雪が消えたら、日本の半分の土地から雪かきが消えて、春の田んぼの水も減った
  reset(); lift(300); dataBg(); bars(t, 2, false); setTop('結果：雪かきが消える土地', '国土の半分', fade(t, 0.3, d, 0.25), GOLD); setHud('豪雪地帯は国土の約51%', '春の田んぼの水も減る', 1); dCam(); return S;
}
function sDam(t, d) { // 雪は、冬のじゃまものじゃなく、春まで水をためておく、白いダムだった
  reset(); lift(200); S.background.set('#d8e4ec'); MTN.userData.cap.visible = true; if (t > d * 0.5) say(dam, t, d * 0.5, DX0, 6.6, -14, 2.4);
  look(DX0, 3.0, 4.0, DX0, 3.6, -16, 50); return S;
}
function sAsk(t) { reset(); lift(150); snow(0); oji(t, 1); tCam(0.4); return S; }

const NARR = {
  '振り上げた': 'ふりあげた', '空': 'くう', '切って': 'きって', '固まる': 'かたまる', '雪国': 'ゆきぐに', '人': 'ひと', '願い': 'ねがい', '毎朝': 'まいあさ', '出勤前': 'しゅっきんまえ', '雪かき': 'ゆきかき',
  '1日目': 'いちにちめ', '家': 'いえ', '前': 'まえ', '道': 'みち', '乾いた': 'かわいた', '1週間後': 'いっしゅうかんご', '冬': 'ふゆ', '朝': 'あさ', '通勤': 'つうきん', '車': 'くるま', '遅れない': 'おくれない',
  '雪': 'ゆき', '消えて': 'きえて', '困る': 'こまる', '日本': 'にほん', '国土': 'こくど', '約51%': 'やくごじゅういちパーセント', '豪雪地帯': 'ごうせつちたい', '指定': 'してい', '国土交通省': 'こくどこうつうしょう',
  '人口': 'じんこう', '約15%': 'やくじゅうごパーセント', '住んで': 'すんで', '場': 'じょう', '土': 'つち', '枯れ草': 'かれくさ', '年': 'とし', '越す': 'こす', '子ども': 'こども', '作り方': 'つくりかた',
  '知らない': 'しらない', '終わる': 'おわる', '春': 'はる', '雪どけ水': 'ゆきどけみず', '待って': 'まって', '田んぼ': 'たんぼ', '水': 'みず', '足りない': 'たりない', '結果：': '結果、', '結果': 'けっか',
  '消えたら': 'きえたら', '半分': 'はんぶん', '土地': 'とち', '減った': 'へった', 'ためて': 'ためて', '白い': 'しろい', '好き': 'すき',
};
const P = planTimes([
  ['スコップを振り上げた<br>おじいちゃんが、', (t, d) => sKatamaru(t, 2 * d)],
  ['空を切って固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['雪国の人たちの願いから。<br>毎朝、出勤前に雪かき。', sNegai],
  ['1日目。家の前の道が、<br>乾いたアスファルトになる。', sDay1],
  ['1週間後。冬の朝の通勤に、<br>車が遅れない。', sDay7],
  ['でも、雪が消えて、<br>困る人もいた。', sKomaru],
  ['日本の国土の約51%は、<br>豪雪地帯に指定されている。', sArea],
  ['そこに、日本の人口の<br>約15%が住んでいる。', sPop],
  ['スキー場のゲレンデが、<br>土と枯れ草のまま、年を越す。', sSki],
  ['子どもたちが、雪だるまの<br>作り方を知らないまま、', (t, d) => sKids(t, d + 1.6)],
  ['冬が終わる。', (t, d) => sKids(t + 1.6, d + 1.6)],
  ['春。雪どけ水を待っていた<br>田んぼに、水が足りない。', sPaddy],
  ['結果：雪が消えたら、<br>日本の半分の土地から', (t, d) => sKekka(t, 3 * d)],
  ['雪かきが消えて、', (t, d) => sKekka(t + d, 3 * d)],
  ['春の田んぼの水も減った。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['雪は、冬のじゃまものじゃなく、', (t, d) => sDam(t, 2 * d)],
  ['春まで水をためておく、<br>白いダムだった。', (t, d) => sDam(t + d, 2 * d)],
  ['雪、好き？ きらい？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0815',
    v2: true,
    tt: 'main',
    hookLine: '雪国の屋根に積もった雪が、一斉にフワッと消える。',
    series: '社会の消えたら',
    hookType: 'H2',
    cat: '地球・宇宙・自然',
    title: 'もしも日本から、雪が一晩で消えたら？',
    titleHtml: 'もしも日本から、<br>雪が一晩で<br>消えたら？',
    mood: 'mystery', seed: 815, hits: [TP, P.at(6, 0.1), P.at(7, 0.1)], risers: [P.at(5)], impacts: [P.at(6, 0.9), P.at(7, 0.9), P.at(11, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'whoosh'], [P.at(5, 0.3), 'meter', 0.3], [P.at(15, 0.3), 'bubble']],
    narr: NARR,
    ask: '雪、好き？ きらい？',
    caption: 'もしも日本から、雪が一晩で消えたら？\n\n雪国の屋根に積もった雪が、一斉にフワッと消える。\nスコップを振り上げたおじいちゃんが、空を切って固まる。\n雪国の人たちの願い。毎朝、出勤前に雪かき。\n1日目。家の前の道が、乾いたアスファルトになる。\n1週間後。冬の朝の通勤に、車が遅れない。\n\nでも、雪が消えて、困る人もいた。\n日本の国土の約51%は、豪雪地帯に指定されている（国土交通省）。そこに、日本の人口の約15%が住んでいる。\nスキー場のゲレンデが、土と枯れ草のまま、年を越す。\n春。雪どけ水を待っていた田んぼに、水が足りない。\n\n結果：雪が消えたら、日本の半分の土地から雪かきが消えて、春の田んぼの水も減った。\n雪は、冬のじゃまものじゃなく、春まで水をためておく、白いダムだった。\n\n雪国に住む友だちに送って。雪かきおつかれ。\n\n雪、好き？ きらい？ コメントで教えて。\n\n出典：国土交通省 豪雪地帯対策（豪雪地帯は国土の約51%・総人口の約15%）\n※人物・場所は架空です',
    hashtags: ['もしもラボ', 'もしも', '雪', '雪かき', '雪国'],
    endStats: [['豪雪地帯は 国土の', '約51%', '国土交通省'], ['豪雪地帯に住む人', '人口の約15%', '国土交通省'], ['雪の正体', '白いダム', '春まで水をためておく']],
    sources: '出典：国土交通省 豪雪地帯対策<br>※人物・場所は架空です',
  },
});
