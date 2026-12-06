import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards } from './quiz-kit.js';

// タイトル当てクイズ #195 ジョン・ウィック（映画・アメリカ・2014年・101分。U-NEXT・FOD で見放題、
//   JustWatch 日本版 justwatch.com/jp/映画/ziyonuitsuku（定額：Prime Video・FOD・Hulu・Netflix・U-NEXT）で2026/12/06確認。
//   Filmarks 3.8・レビュー171,872件 filmarks.com/movies/57328）
// 確かめた事実（2026/12/06）：
//   ・Filmarks filmarks.com/movies/57328 ：上映日 2015年10月16日・アメリカ・101分・アクション。裏社会に語り継がれる伝説の殺し屋。
//     愛を知り、表の世界へと足を洗い平穏な日々を送っていた彼は、愛するもの全てをマフィアに奪われ、復讐のために独り立ち上がる
//   ・ja.wikipedia.org ジョン・ウィック ：2014年公開のアメリカのアクションスリラー映画。最愛の妻が病で亡くなり、葬儀の夜に妻が手配していた子犬が届く。
//     愛車を狙った強盗に家を襲われ、車と子犬を奪われる。強盗はロシアンマフィアのボスの息子のグループ。殺し屋たちが利用し掟によって守られている
//     コンチネンタル・ホテル（利用には特殊な金貨が用いられる）。ガンとカンフーを組み合わせた ガン・フー。続編は コンセクエンス（2023年）まで
// 構成（ヒント6段）：1 妻を亡くした男に、贈り物が届く・箱の中には、小さな子犬が1匹 → 2 ある夜、若者たちが押し入る・愛車も、大切なものも奪われる
//   → 3 眠らない大都会の、きらびやかな夜・その裏では、悪い組織が動いている → 4 男の正体は、伝説の殺し屋・足を洗った男が、復讐のために戻る
//   → 5 2014年の、アメリカ映画・銃と格闘をまぜた、新しいアクション → 6 決め手：殺し屋だけが集まる、掟のホテル・支払いは、特別な金貨
// 結末・復讐の相手がどうなるか・誰が裏切るかは言わない。人物・組織・ホテル・街の名前は出さない。俳優の顔・ポスター・ロゴ・実在の車のデザイン・
//   有名な場面の構図（床を掘り返す場面・鉛筆の逸話）は使わない。暴力の場面は見せない。人と犬と車は汎用の3D、看板やナンバーは文字なし
const S = quizStage({ bg: '#12151c', floor: '#1e2026', fogNear: 30, fogFar: 150 });
const qs = S.scene;
const R = rng(19510);

const MAN = { skin: '#e2b994', hair: '#18181c', shirt: '#141518', pants: '#141518' };
const BOSS = { skin: '#e8c4a4', hair: '#b8b8bc', shirt: '#3a2a2a', pants: '#2a2224' };
const THUG = { skin: '#e8c4a4', hair: '#2a2420', shirt: '#22242a', pants: '#22242a' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
function tie(p, c = '#141518') { const t = box(0.08, 0.38, 0.02, mat(c)); t.position.set(0, 1.24, 0.15); p.add(t); const col = box(0.22, 0.08, 0.02, mat('#e8e8ec')); col.position.set(0, 1.45, 0.145); p.add(col); }
function hood(p, c) { const h = box(0.48, 0.5, 0.46, mat(c)); h.position.set(0, 1.78, -0.02); p.add(h); return h; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function puppy() { // 小さな子犬（白と茶。前は +z）
  const g = new THREE.Group(); const w = mat('#f2ece2'), b = mat('#a8703a');
  const body = box(0.26, 0.2, 0.4, w); body.position.y = 0.22; g.add(body); const sp = box(0.24, 0.06, 0.26, b); sp.position.set(0, 0.33, -0.04); g.add(sp);
  const head = new THREE.Group(); head.position.set(0, 0.42, 0.22); g.add(head);
  const hd = box(0.22, 0.2, 0.22, w); head.add(hd); const top = box(0.22, 0.06, 0.18, b); top.position.set(0, 0.1, -0.02); head.add(top);
  const nose = box(0.1, 0.08, 0.1, w); nose.position.set(0, -0.04, 0.14); head.add(nose); const nt = box(0.04, 0.035, 0.02, mat('#1a1a1a')); nt.position.set(0, -0.01, 0.19); head.add(nt);
  for (const s of [-1, 1]) { const e = box(0.035, 0.04, 0.01, mat('#141414')); e.position.set(s * 0.055, 0.03, 0.111); head.add(e); const ear = box(0.06, 0.16, 0.12, b); ear.position.set(s * 0.13, -0.02, -0.02); head.add(ear); }
  for (const x of [-0.08, 0.08]) for (const z of [-0.13, 0.13]) { const l = box(0.07, 0.14, 0.07, w); l.position.set(x, 0.07, z); g.add(l); }
  const tail = box(0.04, 0.04, 0.16, b); tail.position.set(0, 0.34, -0.24); tail.rotation.x = 0.7; g.add(tail);
  g.userData = { head, tail }; return g; }
function oldCar(c) { // ボンネットの長い、古い2ドアの車（無地。前は +x）
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: c, metalness: 0.55, roughness: 0.3 });
  const body = box(3.0, 0.5, 1.3, m); body.position.y = 0.5; g.add(body);
  const cab = box(1.1, 0.42, 1.16, mat('#0e1014')); cab.position.set(-0.45, 0.96, 0); g.add(cab);
  const scoop = box(0.5, 0.08, 0.4, m); scoop.position.set(0.8, 0.78, 0); g.add(scoop);
  for (const s of [-1, 1]) { const st = box(2.6, 0.05, 0.02, gl('#c8c8cc')); st.position.set(0, 0.62, s * 0.66); g.add(st); }
  for (const x of [-0.95, 0.95]) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.2, 16), mat('#101012')); w.rotation.x = Math.PI / 2; w.position.set(x, 0.27, s * 0.62); g.add(w); }
  for (const s of [-1, 1]) { const hl = new THREE.Mesh(new THREE.CircleGeometry(0.09, 14), gl('#fff2c8')); hl.rotation.y = Math.PI / 2; hl.position.set(1.51, 0.55, s * 0.42); g.add(hl); const tl = box(0.03, 0.08, 0.3, gl('#ff2a2a')); tl.position.set(-1.51, 0.58, s * 0.4); g.add(tl); }
  return g; }
function coin(r = 0.5) { const g = new THREE.Group(); const gm = new THREE.MeshStandardMaterial({ color: '#e6b450', metalness: 0.9, roughness: 0.25, emissive: '#3a2a08' });
  const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * 0.14, 40), gm); d.rotation.x = Math.PI / 2; g.add(d);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.78, r * 0.05, 8, 40), gm); ring.position.z = r * 0.07; g.add(ring);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.32, r * 0.32, r * 0.04, 6), gm); c.rotation.x = Math.PI / 2; c.position.z = r * 0.08; g.add(c);
  return g; }
function rain(n, cx, cz, w, d, h = 7) { const a = []; for (let i = 0; i < n; i++) { const l = box(0.012, 0.36, 0.012, gl('#a8b8d0', 0.45)); qs.add(l); a.push([l, cx + (R() - 0.5) * w, cz + (R() - 0.5) * d, R() * h]); } return a; }
function fall(a, t, h = 7, sp = 9) { a.forEach(([l, x, z, o]) => l.position.set(x, h - ((t * sp + o) % h), z)); }

// ---------- 1段目. 雨の夜、ガラス張りの静かな家の玄関（x=20）。黒いスーツの男の足元に、リボンの箱 → 箱から子犬が顔を出す ----------
const AX = 20;
{ const fl = box(16, 0.04, 12, mat('#2a2c30')); fl.position.set(AX, 0.03, -4); qs.add(fl);
  const step = box(4.4, 0.24, 1.6, mat('#5a5c60')); step.position.set(AX, 0.12, -3.6); qs.add(step);
  const wall = box(9, 4.2, 0.3, mat('#3a3c42')); wall.position.set(AX, 2.1, -5.2); qs.add(wall);
  const door = box(1.2, 2.3, 0.1, mat('#2a1e18')); door.position.set(AX - 1.4, 1.39, -5.02); qs.add(door);
  for (let i = 0; i < 2; i++) { const w = box(1.5, 1.6, 0.05, gl('#e8c890', 0.85)); w.position.set(AX + 1.2 + i * 1.8, 1.9, -5.02); qs.add(w); }
  const roof = box(9.6, 0.2, 2.4, mat('#1e2024')); roof.position.set(AX, 4.3, -4.2); qs.add(roof);
  const lamp = box(0.16, 0.24, 0.16, gl('#ffe4a8')); lamp.position.set(AX - 0.5, 2.6, -4.98); qs.add(lamp); }
const PL1 = new THREE.PointLight('#ffd8a0', 2.2, 7); PL1.position.set(AX - 0.4, 2.5, -4.2); qs.add(PL1);
const MAN1 = person(MAN, AX - 0.3, -3.6, 0.15, 0.24); tie(MAN1);
const BOX1 = new THREE.Group(); { const b = box(0.62, 0.42, 0.5, mat('#e8e4dc')); b.position.y = 0.21; BOX1.add(b);
  for (const r of [0, Math.PI / 2]) { const rb = box(0.64, 0.43, 0.07, mat('#b8303a')); rb.position.y = 0.21; rb.rotation.y = r; BOX1.add(rb); }
  const lid = box(0.66, 0.08, 0.54, mat('#e8e4dc')); lid.position.y = 0.46; BOX1.add(lid); BOX1.userData.lid = lid;
  const bow = box(0.24, 0.1, 0.1, mat('#b8303a')); bow.position.y = 0.53; lid.add(bow); bow.position.set(0, 0.06, 0); }
BOX1.position.set(AX + 0.5, 0.24, -2.9); qs.add(BOX1);
const PUP1 = puppy(); PUP1.position.set(AX + 0.5, 0.24, -2.9); PUP1.rotation.y = -0.3; qs.add(PUP1);
const RAIN1 = rain(220, AX, -1, 12, 6);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tGift = tag('妻を亡くした男に、贈り物が届く', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tGift);
const tPup = tag('箱の中には、小さな子犬が1匹', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tPup);

// ---------- 2段目. 夜のガレージ（x=80）。古い黒い車に、フードの若者3人が懐中電灯で近づく → 空っぽのガレージと、空の餌皿 ----------
const BX = 80;
{ const fl = box(12, 0.04, 9, mat('#3a3a3e')); fl.position.set(BX, 0.03, -2.5); qs.add(fl);
  const wl = box(12, 4, 0.2, mat('#2e3036')); wl.position.set(BX, 2, -6.8); qs.add(wl);
  for (const s of [-1, 1]) { const sw = box(0.2, 4, 9, mat('#2a2c30')); sw.position.set(BX + s * 6, 2, -2.5); qs.add(sw); }
  for (let i = 0; i < 6; i++) { const t = box(0.06, 0.46, 0.04, mat('#7a7e86')); t.position.set(BX - 4 + i * 0.36, 2.2, -6.66); qs.add(t); }
  const shelf = box(2.4, 0.06, 0.5, mat('#4a4038')); shelf.position.set(BX + 3.4, 1.4, -6.4); qs.add(shelf);
  const ceil = box(12.4, 0.2, 14, mat('#1e2024')); ceil.position.set(BX, 4.0, -0.5); qs.add(ceil); const hi = box(12, 6, 0.2, mat('#1e2024')); hi.position.set(BX, 5, -6.9); qs.add(hi); }
const CAR2 = oldCar('#121316'); CAR2.position.set(BX, 0, -3.6); qs.add(CAR2);
const THIEF2 = [0, 1, 2].map(i => { const p = person({ ...THUG, shirt: ['#3a3e48', '#4a3030', '#2a3a3a'][i] }, BX + 4.6 + i * 0.9, -1.2 - i * 0.7, -Math.PI / 2 - 0.4); hood(p, ['#3a3e48', '#4a3030', '#2a3a3a'][i]); p.userData.arms[1].rotation.x = -1.2; return p; });
const BEAMS2 = THIEF2.map(p => { const f = box(0.08, 0.08, 0.2, gl('#fff4d0')); f.position.set(0, -0.62, 0.12); p.userData.arms[1].add(f); return f; });
const GL2 = new THREE.PointLight('#a8c0ff', 2.2, 12); GL2.position.set(BX + 1, 3.6, -1); qs.add(GL2);
const TL2 = new THREE.PointLight('#fff4d0', 1.6, 6); qs.add(TL2);
const BOWL2 = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.1, 20), mat('#b8303a')); BOWL2.position.set(BX - 1.0, 0.08, -2.0); qs.add(BOWL2);
const MAN2 = person(MAN, BX + 0.2, 0.6, Math.PI); tie(MAN2);
const tBreak = tag('ある夜、若者たちが押し入る', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tBreak);
const tLost = tag('愛車も、大切なものも奪われる', { size: 42, w: 940, bg: '#e24050', sx: 2.05 }); qs.add(tLost);

// ---------- 3段目. 夜の大都市（x=140）。光る高層ビル → ネオンのクラブ。奥の仕切りの前に、黒服の見張り ----------
const CX = 140;
{ const fl = box(120, 0.04, 80, mat('#16181e')); fl.position.set(CX, 0.02, -30); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(160, 60), new THREE.MeshBasicMaterial({ color: '#1a1830', fog: false })); sky.position.set(CX, 18, -95); qs.add(sky);
  for (let i = 0; i < 18; i++) { const h = 14 + R() * 34, w = 3 + R() * 4; const b = box(w, h, w, mat('#22242e')); const x = CX - 40 + i * 4.8, z = -58 - R() * 16; b.position.set(x, h / 2, z); qs.add(b);
    for (let y = 2; y < h - 1; y += 2) if (R() < 0.65) { const wl = box(w * 0.7, 0.32, 0.05, gl(R() < 0.6 ? '#ffe0a0' : '#a0c8ff')); wl.position.set(x, y, z + w / 2 + 0.03); qs.add(wl); } }
  const river = box(100, 0.03, 10, gl('#1e2a44')); river.position.set(CX, 0.05, -44); qs.add(river); }
const CLUB3 = new THREE.Group(); CLUB3.position.set(CX + 40, 0, 0); qs.add(CLUB3);
const TILES3 = [];
{ const wl = box(14, 5, 0.2, mat('#14121c')); wl.position.set(0, 2.5, -7); CLUB3.add(wl);
  for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { const t = box(1.1, 0.03, 1.1, gl('#ff3aa0')); t.position.set(-3.6 + i * 1.2, 0.06, -5.6 + j * 1.2); CLUB3.add(t); TILES3.push(t); }
  const booth = box(2.6, 1.1, 0.8, mat('#2a2a34')); booth.position.set(0, 0.55, -6.3); CLUB3.add(booth);
  for (let i = 0; i < 6; i++) { const b = box(0.1, 3.4, 0.1, gl(['#5ae0ff', '#ff5ad0'][i % 2])); b.position.set(-5 + i * 2, 3.6, -6.8); CLUB3.add(b); }
  const rope = box(2.6, 0.05, 0.05, mat('#b8303a')); rope.position.set(5.2, 0.9, -2.6); CLUB3.add(rope);
  for (const x of [3.9, 6.5]) { const p = box(0.08, 1.0, 0.08, mat('#e6b450')); p.position.set(x, 0.5, -2.6); CLUB3.add(p); }
  const curtain = box(2.8, 3.4, 0.1, mat('#5a1a24')); curtain.position.set(5.2, 1.7, -4.2); CLUB3.add(curtain); }
const DANCE3 = []; for (let i = 0; i < 12; i++) { const p = makePerson({ skin: ['#f1c9a5', '#d9a57c', '#8a5a3a'][i % 3], hair: ['#1a1a1e', '#4a3a2a', '#d8b070'][i % 3], shirt: ['#e24050', '#5ae0ff', '#f0c020', '#8a3ae8', '#e8e8ec'][i % 5], pants: '#24242a', long: i % 2 === 0 }); p.position.set(-3.2 + (i % 6) * 1.3 + R() * 0.3, 0, -4.8 + Math.floor(i / 6) * 1.6); p.rotation.y = R() - 0.5; CLUB3.add(p); DANCE3.push(p); }
const GUARD3 = [0, 1].map(i => { const p = makePerson({ ...THUG, hair: '#141414' }); p.position.set(4.6 + i * 1.2, 0, -3.2); CLUB3.add(p); tie(p); return p; });
const tCity = tag('眠らない大都会の、きらびやかな夜', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tCity);
const tGang = tag('その裏では、悪い組織が動いている', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tGang);

// ---------- 4段目. 組織のボスの部屋（x=200）。電話を置いて青ざめるボスと、後ずさる手下たち → 雨の夜道を歩く黒いスーツの男 ----------
const DX = 200;
{ const fl = box(12, 0.04, 9, mat('#3a2a24')); fl.position.set(DX, 0.03, -2.5); qs.add(fl);
  const wl = box(12, 4.4, 0.2, mat('#2a2024')); wl.position.set(DX, 2.2, -6.6); qs.add(wl);
  const desk = box(2.8, 0.85, 1.2, mat('#4a2e1e')); desk.position.set(DX, 0.43, -4.4); qs.add(desk);
  const tel = box(0.4, 0.14, 0.26, mat('#141414')); tel.position.set(DX + 0.8, 0.93, -4.2); qs.add(tel);
  const lmp = box(0.3, 0.3, 0.3, gl('#ffd890')); lmp.position.set(DX - 1.1, 1.05, -4.5); qs.add(lmp);
  for (let i = 0; i < 3; i++) { const sh = box(0.9, 2.6, 0.4, mat('#3a2618')); sh.position.set(DX - 4.2 + i * 1.0, 1.3, -6.3); qs.add(sh); } }
const PL4 = new THREE.PointLight('#ffd890', 1.8, 6); PL4.position.set(DX - 1.1, 1.6, -4.0); qs.add(PL4);
const BOSS4 = person(BOSS, DX, -5.3, 0); tie(BOSS4, '#6a1a1a');
const HENCH4 = [0, 1, 2].map(i => { const p = person(THUG, DX + [-2.0, 2.0, -2.9][i], [-2.8, -2.8, -3.6][i], Math.PI + [-0.6, 0.6, -0.4][i]); tie(p); return p; });
const WALK4 = new THREE.Group(); WALK4.position.set(DX + 40, 0, 0); qs.add(WALK4);
{ const rd = box(10, 0.04, 40, mat('#24262c')); rd.position.set(0, 0.03, -12); WALK4.add(rd);
  const wet = box(3, 0.01, 40, gl('#3a4258', 0.6)); wet.position.set(0, 0.06, -12); WALK4.add(wet);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const b = box(3, 7 + (i % 3) * 2, 4, mat('#26282e')); b.position.set(s * 5.5, 3.5 + (i % 3), -2 - i * 6); WALK4.add(b);
    const w = box(0.05, 0.8, 1.6, gl(i % 2 ? '#ffd890' : '#5a6a8a')); w.position.set(s * 3.97, 2.4, -2 - i * 6); WALK4.add(w); }
  for (let i = 0; i < 5; i++) { const p = box(0.1, 4, 0.1, mat('#3a3a40')); p.position.set(2.4, 2, -1 - i * 7); WALK4.add(p); const b = box(0.4, 0.1, 0.3, gl('#fff0c8')); b.position.set(2.1, 4, -1 - i * 7); WALK4.add(b); } }
const MAN4 = person(MAN, DX + 40, -14, 0); tie(MAN4);
const RAIN4 = rain(240, DX + 40, -6, 9, 16);
const tLegend = tag('男の正体は、伝説の殺し屋', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tLegend);
const tBack = tag('足を洗った男が、復讐のために戻る', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tBack);

// ---------- 5段目. 夜のビルの屋上（x=260）。金色の年号 → 格闘の練習場。男が練習人形を投げる ----------
const EX = 260;
{ const fl = box(20, 0.04, 14, mat('#2a2c32')); fl.position.set(EX, 0.03, -5); qs.add(fl);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshBasicMaterial({ color: '#14162a', fog: false })); sky.position.set(EX, 14, -40); qs.add(sky);
  for (let i = 0; i < 10; i++) { const h = 8 + R() * 16; const b = box(4, h, 4, mat('#1e2028')); b.position.set(EX - 22 + i * 5, h / 2 - 4, -30); qs.add(b); for (let y = -2; y < h - 5; y += 2) if (R() < 0.6) { const w = box(2.8, 0.3, 0.05, gl('#ffe0a0')); w.position.set(EX - 22 + i * 5, y, -27.97); qs.add(w); } }
  for (let i = 0; i < 2; i++) { const t = box(0.2, 1.2, 12, mat('#4a4c52')); t.position.set(EX + (i ? 9.5 : -9.5), 0.6, -5); qs.add(t); } }
const N14 = tag('2014', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 4.2 }); qs.add(N14);
const GYM5 = new THREE.Group(); GYM5.position.set(EX + 40, 0, 0); qs.add(GYM5);
{ const fl = box(10, 0.04, 8, mat('#4a5a6a')); fl.position.set(0, 0.03, -2.5); GYM5.add(fl); const mt = box(5, 0.06, 4, mat('#2a4a8a')); mt.position.set(0, 0.06, -2.5); GYM5.add(mt);
  const wl = box(10, 4, 0.2, mat('#3a3e46')); wl.position.set(0, 2, -6.4); GYM5.add(wl);
  for (let i = 0; i < 3; i++) { const bag = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.2, 16), mat('#8a2a2a')); bag.position.set(2.6 + i * 1.2, 1.9, -5.6); GYM5.add(bag); const ch = box(0.03, 0.8, 0.03, mat('#9a9aa0')); ch.position.set(2.6 + i * 1.2, 2.9, -5.6); GYM5.add(ch); }
  const lt = box(4, 0.1, 0.4, gl('#f0f4ff')); lt.position.set(0, 3.9, -2.5); GYM5.add(lt); }
const MAN5 = person({ ...MAN, shirt: '#1e2026' }, EX + 40 - 0.6, -2.4, Math.PI / 2);
const DUMMY5 = new THREE.Group(); { const b = box(0.46, 0.7, 0.3, mat('#c8a878')); b.position.y = 1.15; DUMMY5.add(b); const h = box(0.36, 0.36, 0.34, mat('#c8a878')); h.position.y = 1.7; DUMMY5.add(h);
  for (const s of [-1, 1]) { const l = box(0.16, 0.8, 0.18, mat('#b8986a')); l.position.set(s * 0.12, 0.4, 0); DUMMY5.add(l); const a = box(0.12, 0.55, 0.14, mat('#b8986a')); a.position.set(s * 0.32, 1.15, 0); DUMMY5.add(a); } }
qs.add(DUMMY5);
const t2014 = tag('2014年の、アメリカ映画', { size: 52, w: 740, bg: '#e6b450', color: '#14161c', sx: 1.75 }); qs.add(t2014);
const tFu = tag('銃と格闘をまぜた、新しいアクション', { size: 38, w: 1000, bg: '#e24050', sx: 2.15 }); qs.add(tFu);

// ---------- 6段目. 重厚なホテルのロビー（x=320）。カウンターに金貨が1枚すべる → 黒服の客たちが静かに行き交うロビー ----------
const FX = 320;
{ const fl = box(18, 0.04, 14, mat('#3a2a1e')); fl.position.set(FX, 0.03, -4); qs.add(fl);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) { const t = box(2, 0.01, 2, mat('#2a1e16')); t.position.set(FX - 8 + i * 2, 0.06, -10 + j * 2); qs.add(t); }
  const wl = box(18, 6, 0.3, mat('#4a3424')); wl.position.set(FX, 3, -10.8); qs.add(wl);
  for (let i = 0; i < 6; i++) { const p = box(0.5, 6, 0.5, mat('#6a4a2a')); p.position.set(FX - 7.5 + i * 3, 3, -10.4); qs.add(p); }
  const desk = box(6, 1.1, 1.0, mat('#2a1a10')); desk.position.set(FX, 0.55, -6.2); qs.add(desk);
  const top = box(6.2, 0.06, 1.1, mat('#7a5a30')); top.position.set(FX, 1.13, -6.2); qs.add(top);
  for (let i = 0; i < 3; i++) { const ch = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), gl('#ffe4a8')); ch.position.set(FX - 5 + i * 5, 4.6, -8.5); qs.add(ch); }
  for (let i = 0; i < 12; i++) { const k = box(0.3, 0.4, 0.05, mat('#8a6a3a')); k.position.set(FX - 2 + (i % 6) * 0.8, 2.2 + Math.floor(i / 6) * 0.6, -10.6); qs.add(k); } }
const LOBBYL6 = new THREE.PointLight('#ffd8a0', 2.4, 14); LOBBYL6.position.set(FX, 4.2, -5); qs.add(LOBBYL6);
const CLERK6 = person({ skin: '#e8c4a4', hair: '#4a3a2a', shirt: '#2a2a30', pants: '#2a2a30' }, FX, -7.0, 0); tie(CLERK6, '#6a1a1a');
const COIN6 = coin(0.16); qs.add(COIN6);
const HAND6 = box(0.07, 0.05, 0.16, mat('#e2b994')); qs.add(HAND6);
const GUESTS6 = [0, 1, 2, 3].map(i => { const p = person({ ...THUG, shirt: ['#141518', '#2a2a34', '#1e1e22', '#3a2a2a'][i], long: i === 2 }, FX - 6 + i * 3.6, -2 - (i % 2) * 2.2, i % 2 ? -Math.PI / 2 : Math.PI / 2); tie(p); return p; });
const tHotel = tag('殺し屋だけが集まる、掟のホテル', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tHotel);
const tCoin = tag('支払いは、特別な金貨', { size: 48, w: 820, bg: '#e6b450', color: '#14161c', sx: 1.9 }); qs.add(tCoin);

// ---------- shots ----------
const ALL = [tGift, tPup, tBreak, tLost, tCity, tGang, tLegend, tBack, t2014, tFu, tHotel, tCoin, Q1, N14];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotGift(t, quiz = 0) { // 1段目 0〜9：妻を亡くした男に、贈り物が届く。箱の中には、小さな子犬が1匹（0秒目がサムネ）
  base(); S.aim(AX, -3); lift(0); S.hemi.intensity = 0.75; S.key.intensity = 0.5; S.darken(0.45, '#06080e');
  const k = quiz ? 8 : t;
  fall(RAIN1, k);
  MAN1.userData.head.rotation.x = 0.45;
  const open = clamp((k - 4.6) / 0.8);
  BOX1.userData.lid.position.set(0.1 + open * 0.3, 0.46 + open * 0.15, 0); BOX1.userData.lid.rotation.z = -open * 0.9;
  PUP1.visible = k > 4.8; PUP1.position.y = 0.24 + lerp(0.0, 0.18, clamp((k - 4.8) / 0.6)); PUP1.userData.head.rotation.z = Math.sin(k * 3) * 0.15; PUP1.userData.tail.rotation.y = Math.sin(k * 14) * 0.6;
  if (quiz) look(AX + 1.4, 1.6, 0.4, AX + 0.2, 0.8, -3.2, 56);
  else { const u = ease(clamp(t / 9)); look(AX + lerp(2.2, 1.3, u), lerp(1.9, 1.4, u), lerp(1.8, 0.4, u), AX + lerp(0, 0.3, u), lerp(1.2, 0.7, u), -3.2, 56); }
  Q1.position.set(AX + 0.5, 1.3, -2.9); Q1.userData.pop(quiz ? 1 : (k < 4.6 ? 1 : 0)); if (!quiz && k >= 4.6) Q1.visible = false;
  pin(tGift, 1.05); pin(tPup, 1.05);
  if (!quiz) { tGift.userData.pop((t - 1.6) / 0.35); if (t > 4.6) tGift.visible = false; tPup.userData.pop((t - 5.0) / 0.35); }
  return qs;
}
function shotGarage(t) { // 2段目 9〜17：ある夜、若者たちが押し入る。愛車も、大切なものも奪われる
  base(); S.aim(BX, -3); lift(0);
  const late = t > 4.3;
  if (!late) { S.hemi.intensity = 0.55; S.key.intensity = 0.35; S.darken(0.55, '#04050a'); CAR2.visible = true; MAN2.visible = false; BOWL2.visible = false; GL2.intensity = 2.2;
    THIEF2.forEach((p, i) => { p.visible = true; const w = clamp(t / 4.3); p.position.x = BX + 3.4 + i * 0.8 - w * 1.4; poseWalk(p, t * 6 + i, 0.6); p.userData.arms[1].rotation.x = -1.3; });
    TL2.position.set(THIEF2[0].position.x - 0.8, 1.4, THIEF2[0].position.z - 0.4); TL2.intensity = 1.6;
    const u = ease(t / 4.3); look(BX + lerp(1.2, 1.6, u), lerp(2.8, 2.6, u), lerp(6.2, 5.4, u), BX + 1.5, 0.8, -2.4, 60); }
  else { S.hemi.intensity = 0.65; S.key.intensity = 0.4; S.darken(0.5, '#04050a'); CAR2.visible = false; THIEF2.forEach(p => p.visible = false); MAN2.visible = true; BOWL2.visible = true; GL2.intensity = 1.6; TL2.intensity = 0;
    MAN2.position.set(BX + 1.6, 0, -0.6); MAN2.rotation.y = Math.PI + 0.6; MAN2.userData.head.rotation.x = 0.35; const v = ease(clamp((t - 4.3) / 3.7));
    look(BX + lerp(4.6, 4.2, v), lerp(3.0, 2.8, v), lerp(3.0, 2.6, v), BX + 0.2, 0.5, -2.4, 58); }
  pin(tBreak, 1.05); pin(tLost, 1.05);
  tBreak.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tBreak.visible = false; tLost.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotCity(t) { // 3段目 17〜25：眠らない大都会の、きらびやかな夜。その裏では、悪い組織が動いている
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(CX, -40); S.hemi.intensity = 0.5; S.key.intensity = 0.25; S.darken(0.55, '#06061a'); const u = ease(t / 4.3); look(CX + lerp(-6, 2, u), lerp(7, 6, u), lerp(8, 5, u), CX, 9, -60, 60); }
  else { S.aim(CX + 40, -3); S.hemi.intensity = 0.4; S.key.intensity = 0.2; S.darken(0.6, '#08040e'); const v = ease(clamp((t - 4.3) / 3.7));
    TILES3.forEach((tl, i) => tl.material.color.set(['#ff3aa0', '#5ae0ff', '#8a3ae8', '#f0c020'][(i + Math.floor(t * 4)) % 4]));
    DANCE3.forEach((p, i) => { p.position.y = Math.max(0, Math.sin(t * 9 + i)) * 0.12; p.userData.arms.forEach((a, j) => a.rotation.x = -2.4 + Math.sin(t * 9 + i + j) * 0.4); });
    GUARD3.forEach(p => p.userData.arms.forEach(a => a.rotation.x = -0.25));
    look(CX + 40 + lerp(1.0, 2.2, v), lerp(2.4, 2.2, v), lerp(3.6, 2.6, v), CX + 40 + lerp(1.6, 4.4, v), 1.2, -3.4, 60); }
  pin(tCity, 1.05); pin(tGang, 1.05);
  tCity.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tCity.visible = false; tGang.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotLegend(t) { // 4段目 25〜33：男の正体は、伝説の殺し屋。足を洗った男が、復讐のために戻る
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(DX, -4); S.hemi.intensity = 0.4; S.key.intensity = 0.25; S.darken(0.55, '#08050a'); const u = ease(t / 4.3);
    BOSS4.userData.head.rotation.x = 0.25; BOSS4.userData.arms[1].rotation.x = -0.6;
    HENCH4.forEach((p, i) => { p.position.z = [-2.8, -2.8, -3.6][i] + clamp((t - 1.2) / 2) * 0.6; });
    look(DX + lerp(0.4, 0.2, u), lerp(2.0, 1.9, u), lerp(0.6, -0.4, u), DX, 1.5, -4.8, 58); }
  else { S.aim(DX + 40, -8); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.6, '#04060c'); const v = clamp((t - 4.3) / 3.7);
    fall(RAIN4, t); MAN4.position.z = -14 + v * 4.2; poseWalk(MAN4, t * 5, 0.7);
    look(DX + 40 + 0.6, lerp(1.1, 1.3, v), MAN4.position.z + lerp(4.2, 3.6, v), DX + 40, 1.3, MAN4.position.z - 2, 56); }
  pin(tLegend, 1.05); pin(tBack, 1.05);
  tLegend.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tLegend.visible = false; tBack.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotYear(t) { // 5段目 33〜42：2014年の、アメリカ映画。銃と格闘をまぜた、新しいアクション
  base(); lift(0);
  const late = t > 4.3;
  if (!late) { S.aim(EX, -8); S.hemi.intensity = 0.45; S.key.intensity = 0.3; S.darken(0.6, '#04040e');
    N14.position.set(EX, 3.0, -9); N14.userData.pop((t - 0.9) / 0.3);
    const u = ease(t / 4.3); look(EX + lerp(-1.4, 1.0, u), lerp(2.0, 2.6, u), lerp(2.0, 0.6, u), EX, 2.6, -9, 56); }
  else { S.aim(EX + 40, -2); S.hemi.intensity = 0.85; S.key.intensity = 0.6; const v = clamp((t - 4.3) / 3.7);
    const kk = clamp((v - 0.2) / 0.2) * (1 - clamp((v - 0.6) / 0.2)); // 0 → 1 → 0 で、回し蹴り
    MAN5.userData.arms[0].rotation.x = -1.3; MAN5.userData.arms[1].rotation.x = -0.9; MAN5.userData.legs[1].rotation.x = -1.5 * kk; MAN5.userData.legs[0].rotation.x = 0.2 * kk;
    const hit = clamp((v - 0.32) / 0.25); DUMMY5.position.set(EX + 40 + 0.5, 0, -2.4); DUMMY5.rotation.set(0, -Math.PI / 2, -hit * 0.45);
    look(EX + 40 + lerp(0.0, 0.1, ease(v)), 1.6, lerp(2.4, 2.0, ease(v)), EX + 40, 1.1, -2.4, 58); }
  pin(t2014, 1.05); pin(tFu, 1.05);
  t2014.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2014.visible = false; tFu.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotHotel(t) { // 6段目 42〜49（決め手）：殺し屋だけが集まる、掟のホテル。支払いは、特別な金貨
  base(); S.aim(FX, -5); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.55; S.darken(0.35, '#0a0604');
  const late = t > 3.4;
  GUESTS6.forEach((p, i) => { p.position.x = FX - 6 + i * 3.6 + (i % 2 ? -1 : 1) * ((t * 0.5 + i) % 3); poseWalk(p, t * 4 + i, 0.5); });
  if (!late) { const u = ease(t / 3.4); COIN6.visible = false; HAND6.visible = false; look(FX + lerp(-3, -1.6, u), lerp(2.0, 1.9, u), lerp(3.6, 2.4, u), FX, 2.0, -7, 60); }
  else { const v = clamp((t - 3.4) / 3.6); const sl = ease(clamp(v / 0.5));
    COIN6.visible = true; COIN6.position.set(FX + 0.5 - sl * 0.5, 1.18, -5.9); COIN6.rotation.set(-Math.PI / 2, 0, 0);
    HAND6.visible = true; HAND6.position.set(FX + 0.5 - sl * 0.5, 1.2, -5.66);
    CLERK6.userData.head.rotation.x = 0.4;
    look(FX + lerp(0.15, 0.05, ease(v)), lerp(2.05, 1.95, ease(v)), lerp(-4.5, -4.7, ease(v)), FX, 0.85, -6.0, 50); }
  pin(tHotel, 1.05); pin(tCoin, 1.05);
  if (!late) tHotel.userData.pop((t - 0.3) / 0.35); else tCoin.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この映画、わかった？（雨の玄関に戻る）
  shotGift(8, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotGift(t, 0) },
  { a: 9, b: 17, f: shotGarage },
  { a: 17, b: 25, f: shotCity },
  { a: 25, b: 33, f: shotLegend },
  { a: 33, b: 42, f: shotYear },
  { a: 42, b: 49, f: shotHotel },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, '妻を亡くした男に、<br>贈り物が届く。'],
  [5.0, 9.0, '箱の中には、<br>小さな子犬が1匹。'],
  [9.2, 13.2, 'ある夜、<br>若者たちが押し入る。'],
  [13.2, 17.0, '愛車も、大切なものも、<br>奪われてしまう。'],
  [17.2, 21.0, '眠らない大都会の、<br>きらびやかな夜。'],
  [21.0, 25.0, 'その裏では、<br>悪い組織が動いている。'],
  [25.2, 29.0, '男の正体は、<br>伝説の殺し屋。'],
  [29.0, 33.0, '足を洗った男が、<br>復讐のために戻る。'],
  [33.2, 37.4, '2014年の、<br>アメリカ映画。'],
  [37.4, 41.8, '銃と格闘をまぜた、<br>新しいアクション。'],
  [42.2, 45.6, '殺し屋だけが集まる、<br>掟のホテル。'],
  [45.6, 49.0, '支払いは、<br>特別な金貨。'],
  [49.2, 52.0, 'この映画、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>ジョン・ウィック。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q195', v2: true, answer: 'ジョン・ウィック',
    title: 'この映画のタイトルは？',
    titleHtml: 'この映画の<br>タイトルは？',
    mood: 'tension', seed: 19510,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.6, 'poof', 0.4], [5.0, 'bubble'], [9.0, 'whoosh'], [13.4, 'drone', 0.4], [17.0, 'whoosh'], [21.4, 'drone', 0.4], [25.0, 'whoosh'], [29.2, 'drone', 0.4], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'bubble'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'ジョン・ウィック': 'ジョン・ウィック', '妻を亡くした男': 'つまをなくしたおとこ', '贈り物が届く': 'おくりものがとどく', '箱の中': 'はこのなか', '小さな子犬が1匹': 'ちいさなこいぬがいっぴき', 'ある夜': 'あるよる', '若者たちが押し入る': 'わかものたちがおしいる', '愛車': 'あいしゃ', '大切なもの': 'たいせつなもの', '奪われてしまう': 'うばわれてしまう', '眠らない大都会': 'ねむらないだいとかい', 'きらびやかな夜': 'きらびやかなよる', 'その裏では': 'そのうらでは', '悪い組織が動いている': 'わるいそしきがうごいている', '男の正体': 'おとこのしょうたい', '伝説の殺し屋': 'でんせつのころしや', '足を洗った男': 'あしをあらったおとこ', '復讐のために戻る': 'ふくしゅうのためにもどる', '2014年': 'にせんじゅうよねん', 'アメリカ映画': 'アメリカえいが', '銃と格闘をまぜた': 'じゅうとかくとうをまぜた', '新しいアクション': 'あたらしいアクション', '殺し屋だけが集まる': 'ころしやだけがあつまる', '掟のホテル': 'おきてのホテル', '支払い': 'しはらい', '特別な金貨': 'とくべつなきんか', '映画': 'えいが', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この映画のタイトル、わかる？\n妻を亡くした男に、贈り物が届く。箱の中には、小さな子犬が1匹。ある夜、若者たちが家に押し入る。\n\n答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。観た人は感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', 'U-NEXT', 'FOD', '映画好き', '洋画'],
  },
});
applyQuizCards({ answer: 'ジョン・ウィック', info: 'U-NEXT・FOD｜映画・101分', answerSize: 112 });
