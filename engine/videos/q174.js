import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards, SONG_GREEN, makeDisc, makeBars } from './quiz-kit.js';

// タイトル当てクイズ #174 栄光の架橋（曲・ゆず・2004年）。曲の回（docs/QUIZ.md の 曲のクイズ）
// 確かめた事実（2026/12/01）：
//   ・日本レコード協会のストリーミング認定 プラチナ（1億回以上。2025年10月度。riaj.or.jp/data/st/search/ の認定データ
//     f/data/api/StProducts.json で「栄光の架橋」、トラック・ゆず・配信開始 2019-05-10・SENHA&Co.）
//   ・ゆずオフィシャルサイト yuzu-official.com/contents/discography/68dd95b6-5222-4d23-814b-fe7fb18eec38 ：2004.07.22 Release・栄光の架橋（SNCC-86908）
//   ・ja.wikipedia.org 栄光の架橋 ：ゆずの21枚目のシングル。2004年7月22日発売。2004年8月のNHK『アテネオリンピック中継』公式テーマソング。
//     本番に向けて努力した者を讃える内容で、代表選手を讃える場面などで流れる
// 物語：曲が描く状況（人に見せない苦しい日々を重ね、何度もやめかけながら続けてきた人が、晴れの舞台にたどり着く）を、
//   陸上部の補欠の少年の話として自分の言葉で作り直したもの（視点・場面・順番は創作）。
//   歌詞の言葉・言い回しは使わない（tools/lyric-check.py で歌詞と見比べて、重なる言葉が曲名と文法の切れ端だけなのを確かめた）。
//   音源・ジャケット・MV の映像や設定・歌手の見た目・五輪の映像やマークは使わない。人は汎用の3D。橋は6段目まで見せない
// 構成（ヒント6段）：1 夜明け前のグラウンド、ひとり走る少年・ストップウォッチの数字は、まだ足りない → 2 主人公は、ずっと補欠の選手・ケガで、半年も走れなかった
//   → 3 雨のグラウンド、仲間はもう帰った・ずぶぬれのまま、ひざをかかえる → 4 やめようと思った朝も、くつひもを結んだ・家族と監督の顔が、目にうかぶ
//   → 5 2004年発売、男性2人組のシングル・オリンピック中継のテーマ曲、再生は1億回をこえた → 6 決め手：晴れ舞台へと、かかる大きな橋・タイトルは5文字、漢字4つとひらがな1つ
const S = quizStage({ bg: '#1a2438', floor: '#3a4a3a', fogNear: 30, fogFar: 130 });
const qs = S.scene;
const R = rng(17410);

const BOY = { skin: '#f1c9a5', hair: '#1d1a19', shirt: '#e8e4da', pants: '#2a3a6a' };
const JERSEY = { skin: '#f1c9a5', hair: '#1d1a19', shirt: '#2a5a9a', pants: '#2a3a6a' };
const MATES = [{ skin: '#e8b98f', hair: '#2a2018', shirt: '#2a5a9a', pants: '#2a3a6a' }, { skin: '#f4d3b5', hair: '#4a3426', shirt: '#2a5a9a', pants: '#2a3a6a' }, { skin: '#d9a57c', hair: '#1a1a22', shirt: '#2a5a9a', pants: '#2a3a6a' }];
const COACH = { skin: '#e0b08a', hair: '#8a8a8a', shirt: '#3a3a44', pants: '#2a2a30' };
const MOM = { skin: '#f1c9a5', hair: '#4a3020', shirt: '#c88a6a', pants: '#4a4a52', long: true, skirt: true };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function trackField(x, col = '#b8583a') { const g = new THREE.Group(); const t = box(14, 0.04, 6, mat(col)); t.position.y = 0.03; g.add(t); for (let i = 0; i < 7; i++) { const l = box(14, 0.045, 0.04, mat('#f0ece4')); l.position.set(0, 0.035, -2.9 + i * 0.96); g.add(l); }
  const gr = box(14, 0.03, 8, mat('#3a6a3a')); gr.position.set(0, 0.02, -7); g.add(gr); g.position.set(x, 0, -3); qs.add(g); return g; }
function sky(x, c, w = 40) { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, 30), new THREE.MeshBasicMaterial({ color: c, fog: false })); s.position.set(x, 12, -40); qs.add(s); return s; }
function watch() { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 32), mat('#c8ccd4')); b.rotation.x = Math.PI / 2; g.add(b); const f = new THREE.Mesh(new THREE.CircleGeometry(0.38, 32), gl('#f4f4f0')); f.position.z = 0.065; g.add(f);
  const btn = box(0.12, 0.14, 0.12, mat('#8a8e98')); btn.position.y = 0.52; g.add(btn); for (let i = 0; i < 12; i++) { const m = box(0.02, 0.06, 0.01, gl('#3a3a40')); const a = i * Math.PI / 6; m.position.set(Math.sin(a) * 0.32, Math.cos(a) * 0.32, 0.07); m.rotation.z = -a; g.add(m); }
  const hand = box(0.025, 0.3, 0.01, gl('#e03030')); hand.geometry.translate(0, 0.15, 0); hand.position.z = 0.075; g.add(hand); g.userData.hand = hand; return g; }

// ---------- 1段目. 夜明け前のグラウンド（x=20）。照明ひとつ、走る少年、宙に浮かぶストップウォッチ ----------
const AX = 20;
trackField(AX); sky(AX, '#2a3a5a');
const LAMP1 = new THREE.Group(); { const p = box(0.15, 7, 0.15, mat('#5a5a62')); p.position.y = 3.5; LAMP1.add(p); const h = box(1.2, 0.4, 0.5, mat('#3a3a40')); h.position.y = 7; LAMP1.add(h); const lt = box(1.0, 0.2, 0.05, gl('#fff4d0')); lt.position.set(0, 6.9, 0.27); LAMP1.add(lt); }
LAMP1.position.set(AX - 6, 0, -8); qs.add(LAMP1); const LL1 = new THREE.SpotLight('#fff0d0', 40, 30, 0.7, 0.5, 1.2); LL1.position.set(AX - 6, 7, -7.5); LL1.target.position.set(AX, 0, -3); qs.add(LL1); qs.add(LL1.target);
const RUN1 = person(BOY, AX, -2.0, Math.PI / 2);
const WATCH1 = watch(); WATCH1.position.set(AX + 1.4, 2.3, -3.6); qs.add(WATCH1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: SONG_GREEN, sx: 0.5 }); qs.add(Q1);
const tDawn = tag('夜明け前のグラウンド、ひとり走る少年', { size: 40, w: 960, bg: '#14161c', sx: 2.05 }); qs.add(tDawn);
const tShort = tag('ストップウォッチの数字は、まだ足りない', { size: 40, w: 960, bg: SONG_GREEN, sx: 2.05 }); qs.add(tShort);

// ---------- 2段目. 部室（x=60）。ベンチにすわる少年、ひざのテーピングと松葉づえ。カレンダーの6枚がめくれていく ----------
const BX = 60;
{ const fl = box(8, 0.04, 7, mat('#6a6a72')); fl.position.set(BX, 0.03, -3); qs.add(fl); const wl = box(8, 3.4, 0.2, mat('#7a8a8a')); wl.position.set(BX, 1.7, -6.2); qs.add(wl);
  for (const s of [-1, 1]) { const sw = box(0.2, 3.4, 7, mat('#6e7e7e')); sw.position.set(BX + s * 4, 1.7, -3); qs.add(sw); }
  for (let i = 0; i < 6; i++) { const lk = box(0.6, 1.9, 0.5, mat('#5a7a9a')); lk.position.set(BX - 3.2 + i * 0.64, 0.95, -5.8); qs.add(lk); const ln = box(0.3, 0.02, 0.01, mat('#3a4a5a')); ln.position.set(BX - 3.2 + i * 0.64, 1.6, -5.54); qs.add(ln); }
  const bench = box(2.6, 0.1, 0.5, mat('#9a7a58')); bench.position.set(BX + 0.6, 0.45, -3.6); qs.add(bench); for (const s of [-1, 1]) { const lg = box(0.08, 0.45, 0.4, mat('#7a5a40')); lg.position.set(BX + 0.6 + s * 1.1, 0.22, -3.6); qs.add(lg); }
  const L = new THREE.PointLight('#e8f0ff', 1.6, 12); L.position.set(BX, 3.0, -2); qs.add(L); }
const BOY2 = person(JERSEY, BX + 0.2, -3.6, 0); BOY2.userData.legs.forEach(l => l.rotation.x = -1.5); BOY2.position.y = -0.38; BOY2.userData.arms.forEach(a => a.rotation.x = -0.4);
const TAPE2 = box(0.2, 0.14, 0.24, gl('#f4f4f0')); qs.add(TAPE2);
const CRUTCH2 = new THREE.Group(); for (const s of [-1, 1]) { const c = box(0.05, 1.4, 0.05, mat('#a8acb4')); c.position.set(s * 0.12, 0.7, 0); CRUTCH2.add(c); } { const tp = box(0.32, 0.06, 0.08, mat('#3a3a40')); tp.position.y = 1.4; CRUTCH2.add(tp); }
CRUTCH2.position.set(BX + 1.4, 0, -3.9); CRUTCH2.rotation.z = 0.25; qs.add(CRUTCH2);
const CAL2 = new THREE.Group(); { const b = box(0.8, 1.0, 0.03, mat('#f4f0e6')); CAL2.add(b); const top = box(0.8, 0.18, 0.04, gl('#c84a3a')); top.position.y = 0.41; CAL2.add(top);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const d = box(0.1, 0.08, 0.035, mat('#8a8a94')); d.position.set(-0.28 + c * 0.14, 0.18 - r * 0.16, 0.01); CAL2.add(d); } }
CAL2.position.set(BX + 2.6, 2.3, -6.05); qs.add(CAL2);
const PAGES2 = []; for (let i = 0; i < 6; i++) { const p = box(0.8, 1.0, 0.01, mat('#f4f0e6')); qs.add(p); PAGES2.push(p); }
const tSub = tag('主人公は、ずっと補欠の選手', { size: 48, w: 820, bg: '#14161c', sx: 1.85 }); qs.add(tSub);
const tHurt = tag('ケガで、半年も走れなかった', { size: 48, w: 820, bg: SONG_GREEN, sx: 1.85 }); qs.add(tHurt);

// ---------- 3段目. 雨のグラウンド（x=110）。降りしきる雨、からっぽのスタンド、帰っていく仲間たち → トラックのすみでひざをかかえる少年 ----------
const CX = 110;
trackField(CX, '#8a4a34'); sky(CX, '#4a5260');
{ for (let r = 0; r < 4; r++) { const st = box(14, 0.4, 0.8, mat('#6a6a72')); st.position.set(CX, 0.2 + r * 0.4, -12 - r * 0.8); qs.add(st); } }
const RAIN3 = []; for (let i = 0; i < 90; i++) { const d = box(0.015, 0.4, 0.015, gl('#c8d8f0', 0.6)); d.userData.o = [CX - 6 + R() * 12, R() * 6, -1 - R() * 9]; qs.add(d); RAIN3.push(d); }
const MATES3 = MATES.map((o, i) => person(o, CX - 2 + i * 1.2, -6, Math.PI));
const BOY3 = person(JERSEY, CX + 1.6, -2.2, -0.4); BOY3.userData.legs.forEach(l => l.rotation.x = -1.9); BOY3.position.y = -0.6; BOY3.userData.arms.forEach(a => a.rotation.x = -1.4); BOY3.userData.head.rotation.x = 0.5;
const tRain = tag('雨のグラウンド、仲間はもう帰った', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tRain);
const tKnees = tag('ずぶぬれのまま、ひざをかかえる', { size: 46, w: 860, bg: SONG_GREEN, sx: 1.95 }); qs.add(tKnees);

// ---------- 4段目. 朝日のさす玄関（x=160）。くつひもを結ぶ少年 → うしろにうっすら浮かぶ、監督と母の姿 ----------
const DX = 160;
{ const fl = box(8, 0.04, 7, mat('#8a7a68')); fl.position.set(DX, 0.03, -3); qs.add(fl); const wl = box(8, 3.4, 0.2, mat('#d8ccb4')); wl.position.set(DX, 1.7, -6.2); qs.add(wl);
  for (const s of [-1, 1]) { const sw = box(0.2, 3.4, 7, mat('#ccc0a8')); sw.position.set(DX + s * 4, 1.7, -3); qs.add(sw); }
  const door = box(1.4, 2.4, 0.06, mat('#8a6a4a')); door.position.set(DX + 1.8, 1.2, -6.08); qs.add(door); const win = box(0.9, 0.9, 0.04, gl('#ffe0a0')); win.position.set(DX - 1.6, 2.0, -6.08); qs.add(win);
  const step = box(8, 0.25, 1.6, mat('#9a8a78')); step.position.set(DX, 0.12, -4.6); qs.add(step);
  const L = new THREE.PointLight('#ffd8a0', 2.4, 10); L.position.set(DX - 1.6, 2.2, -4.6); qs.add(L); }
const BOY4 = person(JERSEY, DX - 0.2, -3.0, 0.3); BOY4.userData.legs[0].rotation.x = -1.4; BOY4.userData.legs[1].rotation.x = -0.2; BOY4.position.y = -0.2; BOY4.userData.arms.forEach(a => a.rotation.x = -1.2); BOY4.userData.head.rotation.x = 0.5;
const SHOE4 = box(0.2, 0.12, 0.32, mat('#e8e4da')); qs.add(SHOE4);
const GHOST4 = [person(COACH, DX - 1.6, -5.2, 0), person(MOM, DX + 1.2, -5.3, 0)];
GHOST4.forEach(p => p.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0; } }));
const tTie = tag('やめようと思った朝も、くつひもを結んだ', { size: 40, w: 960, bg: '#14161c', sx: 2.05 }); qs.add(tTie);
const tFaces = tag('家族と監督の顔が、目にうかぶ', { size: 46, w: 860, bg: SONG_GREEN, sx: 1.95 }); qs.add(tFaces);

// ---------- 5段目. 暗いステージ（x=210）。無地のディスクと音のバー、「1億回」の札 ----------
const EX = 210;
{ const fl = box(10, 0.04, 8, mat('#14141a')); fl.position.set(EX, 0.03, -3); qs.add(fl); }
const DISC = makeDisc(SONG_GREEN); DISC.position.set(EX, 2.2, -2.6); DISC.scale.setScalar(0.55); qs.add(DISC);
const BARS = makeBars(11, SONG_GREEN); BARS.position.set(EX, 0.3, -2.0); BARS.scale.set(0.8, 0.5, 0.8); qs.add(BARS);
const N1 = tag('1億回', { size: 80, w: 300, h: 140, bg: '#e6b450', color: '#14161c', sx: 0.62 }); qs.add(N1);
const t2004 = tag('2004年発売、男性2人組のシングル', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(t2004);
const tOly = tag('オリンピック中継のテーマ曲、再生は1億回超え', { size: 36, w: 1000, bg: SONG_GREEN, sx: 2.05 }); qs.add(tOly);

// ---------- 6段目. 夜のスタジアム（x=260）。明るいトラックへ、少年の頭上に光のアーチの橋がかかる ----------
const FX = 260;
trackField(FX); sky(FX, '#0e1428');
{ for (let r = 0; r < 6; r++) { const st = box(16, 0.5, 1.0, mat('#3a3e4a')); st.position.set(FX, 0.25 + r * 0.5, -12 - r * 1.0); qs.add(st); for (let k = 0; k < 24; k++) { if (R() < 0.5) continue; const c = box(0.22, 0.3, 0.2, mat(['#e24050', '#2a5a9a', '#f0d070', '#e8e4da'][k % 4])); c.position.set(FX - 7.6 + k * 0.66, 0.65 + r * 0.5, -12 - r * 1.0); qs.add(c); } }
  for (const s of [-1, 1]) { const p = box(0.3, 12, 0.3, mat('#5a5a62')); p.position.set(FX + s * 9, 6, -14); qs.add(p); const lt = box(2.4, 1.0, 0.2, gl('#fffbe8')); lt.position.set(FX + s * 9, 12, -13.8); qs.add(lt); }
  const L = new THREE.PointLight('#fff8e0', 4, 30); L.position.set(FX, 9, -4); qs.add(L); }
const BRIDGE6 = new THREE.Group(); for (let i = 0; i < 24; i++) { const seg = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.2, 8, 4, Math.PI / 24 + 0.01), gl(i % 2 ? '#fff4c0' : '#ffe080')); seg.rotation.z = Math.PI - (i + 1) * Math.PI / 24; BRIDGE6.add(seg); }
BRIDGE6.scale.set(1, 0.8, 1); BRIDGE6.position.set(FX, 0.1, -5.5); qs.add(BRIDGE6);
const BOY6 = person(JERSEY, FX - 4.5, -3.2, Math.PI / 2);
const tBridge = tag('晴れ舞台へと、かかる大きな橋', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tBridge);
const tChars = tag('タイトルは5文字、漢字4つとひらがな1つ', { size: 38, w: 1000, bg: '#e6b450', color: '#14161c', sx: 2.1 }); qs.add(tChars);

// ---------- shots ----------
const ALL = [tDawn, tShort, tSub, tHurt, tRain, tKnees, tTie, tFaces, t2004, tOly, tBridge, tChars, Q1, N1];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotDawn(t, quiz = 0) { // 1段目 0〜9：夜明け前のグラウンド、ひとり走る少年。ストップウォッチの数字は、まだ足りない（0秒目がサムネ）
  base(); S.aim(AX, -3); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.4, '#0a0e1a');
  const k = quiz ? 3.0 : t; RUN1.position.set(AX - 5 + (k * 1.6) % 10, 0, -2.0); RUN1.rotation.y = Math.PI / 2; poseWalk(RUN1, k * 10, 1.4);
  const st = !quiz && t > 4.6; WATCH1.visible = st || quiz; WATCH1.scale.setScalar(quiz ? 1 : ease(clamp((t - 4.7) / 0.4))); WATCH1.userData.hand.rotation.z = -t * 3.5;
  Q1.position.set(RUN1.position.x, 2.75, -2.0); Q1.userData.pop(0);
  const u = ease(t / 9);
  if (!st) look(RUN1.position.x - 0.8, 1.3, 3.8, RUN1.position.x + 0.5, 1.1, -2.0, 58);
  else { const v = ease(clamp((t - 4.6) / 4.4)); look(AX + lerp(0.4, 0.8, v), lerp(1.7, 1.8, v), lerp(1.6, 1.0, v), AX + 1.2, 1.6, -3.4, 58); }
  pin(tDawn, 1.05); pin(tShort, 1.05);
  if (!quiz) { tDawn.userData.pop((t - 1.6) / 0.35); if (t > 5.2) tDawn.visible = false; tShort.userData.pop((t - 5.5) / 0.35); }
  return qs;
}
function shotBench(t) { // 2段目 9〜17：主人公は、ずっと補欠の選手。ケガで、半年も走れなかった
  base(); S.aim(BX, -3); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.5; S.darken(0.3, '#10141c');
  BOY2.updateMatrixWorld(); BOY2.userData.legs[1].localToWorld(TAPE2.position.set(0, -0.36, 0)); TAPE2.rotation.x = 0; TAPE2.visible = true;
  const hu = t > 4.3;
  PAGES2.forEach((p, i) => { const s = 4.6 + i * 0.4; const k = clamp((t - s) / 0.35); p.visible = hu && t < s + 0.35; p.position.set(BX + 2.6, 2.3 + k * 0.6, -6.0 + k * 0.6); p.rotation.x = -k * 1.6; });
  const u = ease(t / 8);
  if (!hu) look(BX + lerp(-1.4, -1.0, u), lerp(1.4, 1.4, u), lerp(-0.2, -0.8, u), BX + 0.4, 0.9, -3.6, 58);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(0.2, 0.4, v), lerp(1.6, 1.6, v), lerp(0.8, 0.4, v), BX + 1.3, 1.3, -4.6, 60); }
  pin(tSub, 1.05); pin(tHurt, 1.05);
  tSub.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tSub.visible = false; tHurt.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotRain(t) { // 3段目 17〜25：雨のグラウンド、仲間はもう帰った。ずぶぬれのまま、ひざをかかえる
  base(); S.aim(CX, -3); lift(0); S.hemi.intensity = 0.55; S.key.intensity = 0.25; S.darken(0.45, '#1a2028');
  RAIN3.forEach((d, i) => { const [x, y0, z] = d.userData.o; d.position.set(x, 6 - ((y0 + t * 9) % 6), z); });
  MATES3.forEach((p, i) => { p.position.z = -6 - t * 0.7; poseWalk(p, t * 5 + i, 0.6); });
  const u = ease(t / 8);
  if (t < 4.3) look(CX + lerp(-1.2, -0.6, u), lerp(1.8, 1.8, u), lerp(2.6, 2.0, u), CX, 1.0, -6, 58);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(0.2, 0.4, v), lerp(1.5, 1.4, v), lerp(2.0, 1.6, v), CX + 1.6, 0.5, -2.2, 58); }
  pin(tRain, 1.05); pin(tKnees, 1.05);
  tRain.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tRain.visible = false; tKnees.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotShoes(t) { // 4段目 25〜33：やめようと思った朝も、くつひもを結んだ。家族と監督の顔が、目にうかぶ
  base(); S.aim(DX, -3); lift(0); S.hemi.intensity = 0.9; S.key.intensity = 0.5;
  BOY4.updateMatrixWorld(); BOY4.userData.legs[0].localToWorld(SHOE4.position.set(0, -0.8, 0.06)); SHOE4.rotation.y = BOY4.rotation.y;
  BOY4.userData.arms.forEach((a, i) => a.rotation.x = -1.2 + Math.sin(t * 6 + i) * 0.15);
  const gh = t > 4.3; GHOST4.forEach((p, i) => { p.visible = gh; const op = gh ? 0.55 * ease(clamp((t - 4.5 - i * 0.4) / 1.0)) : 0; p.traverse(o => { if (o.isMesh) o.material.opacity = op; }); });
  const u = ease(t / 8);
  if (!gh) look(DX + lerp(1.6, 1.4, u), lerp(0.9, 0.9, u), lerp(1.2, 0.8, u), DX - 0.2, 1.2, -3.0, 58);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(DX + lerp(0.2, 0.0, v), lerp(1.6, 1.6, v), lerp(0.4, -0.2, v), DX, 1.3, -4.6, 60); }
  pin(tTie, 1.05); pin(tFaces, 1.05);
  tTie.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tTie.visible = false; tFaces.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFacts(t) { // 5段目 33〜42：2004年発売、男性2人組のシングル。オリンピック中継のテーマ曲、再生は1億回超え
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.8, '#020204');
  DISC.rotation.z = t * 1.4; DISC.rotation.y = Math.sin(t * 0.6) * 0.3; BARS.userData.update(t);
  N1.position.set(EX + 0.9, 1.4, -2.2); N1.userData.pop((t - 4.6) / 0.3);
  const u = ease(t / 9);
  look(EX + lerp(-0.4, 0.4, u), lerp(1.8, 1.7, u), lerp(3.0, 2.4, u), EX, 1.6, -2.2, 62);
  pin(t2004, 1.05); pin(tOly, 1.05);
  t2004.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2004.visible = false; tOly.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotStadium(t) { // 6段目 42〜49（決め手）：晴れ舞台へと、かかる大きな橋。タイトルは5文字、漢字4つとひらがな1つ
  base(); S.aim(FX, -4); lift(0); S.hemi.intensity = 0.8; S.key.intensity = 0.6; S.darken(0.5, '#05070e');
  const k = ease(clamp(t / 2.4)); BRIDGE6.children.forEach((c, i) => c.visible = i / 24 < k);
  BOY6.position.set(FX - 4.5 + Math.min(t, 3.6) * 0.6, 0, -3.2); if (t < 3.6) poseWalk(BOY6, t * 5, 0.6); else { poseWalk(BOY6, 0, 0); BOY6.rotation.y = 0.4; BOY6.userData.arms.forEach(a => a.rotation.x = -2.8); }
  const u = ease(t / 7);
  look(FX + lerp(-1.0, 0.0, u), lerp(1.2, 1.4, u), lerp(8.4, 9.4, u), FX, 1.0, -5, 60);
  pin(tBridge, 1.05); pin(tChars, 1.05);
  if (t < 3.6) tBridge.userData.pop((t - 0.3) / 0.35); else tChars.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この曲、わかった？（夜明けのグラウンドに戻る）
  shotDawn(6.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1); WATCH1.visible = false;
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotDawn(t, 0) },
  { a: 9, b: 17, f: shotBench },
  { a: 17, b: 25, f: shotRain },
  { a: 25, b: 33, f: shotShoes },
  { a: 33, b: 42, f: shotFacts },
  { a: 42, b: 49, f: shotStadium },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, '夜明け前のグラウンド、<br>ひとり走る少年。'],
  [5.6, 9.0, 'ストップウォッチの数字は、<br>まだ足りない。'],
  [9.2, 13.2, '主人公は、<br>ずっと補欠の選手。'],
  [13.2, 17.0, 'ケガで、半年も<br>走れなかった。'],
  [17.2, 21.0, '雨のグラウンド、<br>仲間はもう帰った。'],
  [21.0, 25.0, 'ずぶぬれのまま、<br>ひざをかかえる。'],
  [25.2, 29.0, 'やめようと思った朝も、<br>くつひもを結んだ。'],
  [29.0, 33.0, '家族と監督の顔が、<br>目にうかぶ。'],
  [33.2, 37.4, '2004年発売、<br>男性2人組のシングル。'],
  [37.4, 41.8, 'オリンピック中継のテーマ曲。<br>再生は1億回超え。'],
  [42.2, 45.4, '晴れ舞台へと、<br>かかる大きな橋。'],
  [45.4, 49.0, 'タイトルは5文字、<br>漢字4つとひらがな1つ。'],
  [49.2, 52.0, 'この曲、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>栄光の架橋。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q174', v2: true, answer: '栄光の架橋', kind: '曲',
    title: 'この曲のタイトルは？',
    titleHtml: 'この曲の<br>タイトルは？',
    mood: 'hopeful', seed: 17410,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 0.8, 5.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.8, 'bubble'], [5.6, 'bubble'], [9.0, 'whoosh'], [13.4, 'drone', 0.4], [17.0, 'whoosh'], [21.4, 'drone', 0.4], [25.0, 'whoosh'], [29.0, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { '栄光の架橋': 'えいこうのかけはし', '夜明け前': 'よあけまえ', '少年': 'しょうねん', '数字': 'すうじ', '足りない': 'たりない', '主人公': 'しゅじんこう', '補欠': 'ほけつ', '選手': 'せんしゅ', '半年': 'はんとし', '走れなかった': 'はしれなかった', '走る': 'はしる', '雨の': 'あめの', '仲間': 'なかま', '帰った': 'かえった', '思った': 'おもった', '朝': 'あさ', '結んだ': 'むすんだ', '顔': 'かお', '家族': 'かぞく', '監督': 'かんとく', '目に': 'めに', '2004年発売': 'にせんよねんはつばい', '男性2人組': 'だんせいふたりぐみ', '中継': 'ちゅうけい', '曲': 'きょく', '再生': 'さいせい', '1億回超え': 'いちおくかいごえ', '晴れ舞台': 'はれぶたい', '大きな橋': 'おおきなはし', '5文字': 'ごもじ', '漢字4つ': 'かんじよっつ', 'ひらがな1つ': 'ひらがなひとつ', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この曲のタイトル、わかる？\n夜明け前のグラウンド、ひとり走る少年。ストップウォッチの数字は、まだ足りない。主人公は、ずっと補欠の選手。\n\n曲が描いている物語を、オリジナルの文で作り直したクイズ。答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', '曲当てクイズ', '名曲', '邦楽', '応援ソング'],
  },
});
applyQuizCards({ answer: '栄光の架橋', info: 'ゆず｜2004年', answerSize: 128, kind: '曲' });
