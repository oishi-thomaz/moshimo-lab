import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards, SONG_GREEN, makeDisc, makeBars } from './quiz-kit.js';

// タイトル当てクイズ #182 ヒロイン（曲・back number・2015年）。曲の回（docs/QUIZ.md の 曲のクイズ）
// 確かめた事実（2026/12/03）：
//   ・日本レコード協会のストリーミング認定 トリプル・プラチナ（3億回以上。2025年3月度。riaj.or.jp/data/st/search/ の認定データ
//     f/data/api/StProducts.json で「ヒロイン」、トラック・back number）
//   ・BARKS barks.jp/news/735092 ：back numberの2015年第一弾シングル（2015年1月21日発売）。JR東日本グループ “JR SKISKI” のキャンペーンテレビCMソング。CMに合わせて書き下ろされた楽曲
//   ・ja.wikipedia.org ヒロイン (back numberの曲) ：back number の11枚目のシングル。2015年1月21日発売。JR東日本『JR SKISKI』CMソング
//   ・UtaTen の解説 utaten.com/specialArticle/index/3133 ：冬のラブソング。好きな人を思う切なさと、どんな場面でもその人だけが主役（ヒロイン）だという気持ち
// 物語：曲が描く状況（冬の夜、片想いの相手を思い、そばにいたいと願う）を、友だちのふりを続けてきた青年が、冷えこんだ夜に気持ちを伝えようとする話として
//   自分の言葉で作り直したもの（視点・場面・順番は創作）。歌詞の言葉・言い回しは使わない（tools/lyric-check.py で歌詞と見比べて、重なる言葉が曲名と文法の切れ端だけなのを確かめた）。
//   音源・ジャケット・CM の映像や設定（スキー場・CM の出演者）・歌手の見た目は使わない。人は汎用の3D
// 構成（ヒント6段）：1 その冬いちばん冷えこんだ夜・彼は、送れないメッセージを何度も書き直す → 2 想いを言えないまま、ずっと友だちのふり・彼女のまわりには、いつも誰かがいる
//   → 3 夜の駅前、街灯の下でひとり・吐く息まで、こおりそうな夜風 → 4 自信なんて、ひとつもない・それでも、今夜だけは伝えたい
//   → 5 2015年発売、冬のラブソング・スキーのCMソングで、再生は3億回超え → 6 決め手：彼にとって彼女は、物語の主役・タイトルは、カタカナ4文字
const S = quizStage({ bg: '#141c30', floor: '#2a3040', fogNear: 30, fogFar: 130 });
const qs = S.scene;
const R = rng(18210);

const HIM = { skin: '#f1c9a5', hair: '#2a2018', shirt: '#3a4a6a', pants: '#2a2e3a' };
const COAT = { skin: '#f1c9a5', hair: '#2a2018', shirt: '#5a4a3a', pants: '#2a2e3a' };
const HER = { skin: '#f4d3b5', hair: '#5a3a24', shirt: '#e8e0d8', pants: '#8a5a6a', long: true, skirt: true };
const FRIENDS = [{ skin: '#e0b08a', hair: '#1a1a22', shirt: '#c84a3a', pants: '#2a2e3a' }, { skin: '#f4d3b5', hair: '#2a2018', shirt: '#4a8a6a', pants: '#3a3a44', long: true, skirt: true }, { skin: '#d9a57c', hair: '#6a4a2a', shirt: '#d8c060', pants: '#2a2e3a' }, { skin: '#f1c9a5', hair: '#3a2a20', shirt: '#6a7ac8', pants: '#2a2e3a', long: true }];
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
function sit(p, y = -0.42) { p.userData.legs.forEach(l => l.rotation.x = -1.5); p.position.y = y; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function flakes(n, cx, cz, w, d, h) { const a = []; for (let i = 0; i < n; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.035 + R() * 0.03, 6, 4), gl('#ffffff', 0.9)); f.userData.p = [cx + (R() - 0.5) * w, R() * h, cz + (R() - 0.5) * d, R() * 6]; qs.add(f); a.push(f); } a.h = h; return a; }
function fall(a, t, sp = 0.6) { a.forEach(f => { const [x, y, z, ph] = f.userData.p; f.position.set(x + Math.sin(t * 0.8 + ph) * 0.2, a.h - ((a.h - y + t * sp) % a.h), z); }); }
function lamp(x, z) { const g = new THREE.Group(); const p = box(0.12, 3.6, 0.12, mat('#3a3e48')); p.position.y = 1.8; g.add(p); const h = box(0.5, 0.18, 0.5, mat('#3a3e48')); h.position.y = 3.6; g.add(h);
  const b = box(0.36, 0.08, 0.36, gl('#ffe8b0')); b.position.y = 3.48; g.add(b); const L = new THREE.PointLight('#ffd890', 2.2, 7); L.position.y = 3.2; g.add(L); g.position.set(x, 0, z); qs.add(g); return g; }

// ---------- 1段目. 夜の部屋（x=20）。窓の外は白いものが舞う。ベッドに座った青年がスマホを見つめ、打っては消す ----------
const AX = 20;
{ const fl = box(8, 0.04, 7, mat('#5a4a3e')); fl.position.set(AX, 0.03, -2); qs.add(fl); const wl = box(8, 4, 0.2, mat('#c8c0b4')); wl.position.set(AX, 2, -5.4); qs.add(wl);
  const sw = box(0.2, 4, 7, mat('#bab2a6')); sw.position.set(AX - 4, 2, -2); qs.add(sw); const sw2 = box(0.2, 4, 7, mat('#bab2a6')); sw2.position.set(AX + 4, 2, -2); qs.add(sw2);
  const bed = box(2.2, 0.5, 1.4, mat('#e0dcd4')); bed.position.set(AX - 1.2, 0.25, -3.8); qs.add(bed); const blanket = box(2.2, 0.12, 1.0, mat('#4a5a8a')); blanket.position.set(AX - 1.0, 0.56, -3.9); qs.add(blanket); }
const WIN1 = box(2.4, 1.8, 0.04, gl('#1e3050')); WIN1.position.set(AX + 1.4, 2.2, -5.27); qs.add(WIN1);
{ const fr = mat('#e8e4dc'); for (const [w, h, x, y] of [[2.6, 0.08, 0, 0.92], [2.6, 0.08, 0, -0.92], [0.08, 1.9, -1.26, 0], [0.08, 1.9, 1.26, 0], [0.06, 1.8, 0, 0]]) { const b = box(w, h, 0.06, fr); b.position.set(AX + 1.4 + x, 2.2 + y, -5.22); qs.add(b); } }
const SNOW1 = flakes(34, AX + 1.4, -5.2, 2.2, 0.02, 1.7);
const DESKL1 = new THREE.PointLight('#ffd8a0', 1.6, 6); DESKL1.position.set(AX - 2.6, 1.6, -2.4); qs.add(DESKL1);
const HIM1 = person(HIM, AX - 1.0, -3.4, 0.25); sit(HIM1, -0.32); HIM1.userData.head.rotation.x = 0.45; HIM1.userData.arms.forEach(a => { a.rotation.x = -1.1; a.rotation.z = (a.position.x > 0 ? 0.35 : -0.35); });
const PHONE1 = box(0.16, 0.28, 0.03, mat('#1a1a1e')); qs.add(PHONE1); const SCR1 = box(0.13, 0.24, 0.01, gl('#bfe0ff')); qs.add(SCR1);
const LINES1 = []; for (let i = 0; i < 4; i++) { const l = box(0.09, 0.015, 0.005, gl('#3a4a6a')); qs.add(l); LINES1.push(l); }
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: '#e24050', sx: 0.5 }); qs.add(Q1);
const tCold = tag('その冬いちばん冷えこんだ夜', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tCold);
const tRewrite = tag('送れないメッセージを、何度も書き直す', { size: 40, w: 980, bg: SONG_GREEN, sx: 2.1 }); qs.add(tRewrite);

// ---------- 2段目. 昼の教室（x=80）。窓ぎわで友だちに囲まれて笑う彼女、少し離れた席から見ている青年 ----------
const BX = 80;
{ const fl = box(12, 0.04, 10, mat('#8a7458')); fl.position.set(BX, 0.03, -3); qs.add(fl); const wl = box(12, 4.5, 0.2, mat('#e8e4d8')); wl.position.set(BX, 2.25, -7.5); qs.add(wl);
  for (let i = 0; i < 3; i++) { const w = box(2.4, 1.8, 0.05, gl('#cfe4f4')); w.position.set(BX - 3.6 + i * 3.6, 2.4, -7.38); qs.add(w); }
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const d = box(1.0, 0.7, 0.6, mat('#c8a878')); d.position.set(BX - 3.6 + i * 2.4, 0.35, -2.4 - r * 2.2); qs.add(d); } }
const HER2 = person(HER, BX + 1.2, -5.6, 0.5);
const FR2 = FRIENDS.map((o, i) => person(o, BX + 1.2 + Math.cos(i * 1.4 + 0.8) * 1.1, -5.6 + Math.sin(i * 1.4 + 0.8) * 0.9 - 0.3, -0.5 + i * 0.6));
const HIM2 = person(HIM, BX - 3.0, -2.0, 0.9); sit(HIM2, -0.42); HIM2.userData.arms.forEach(a => a.rotation.x = -1.2);
const tFriend = tag('想いを言えないまま、ずっと友だちのふり', { size: 38, w: 1000, bg: '#14161c', sx: 2.15 }); qs.add(tFriend);
const tAround = tag('彼女のまわりには、いつも誰かがいる', { size: 40, w: 980, bg: SONG_GREEN, sx: 2.1 }); qs.add(tAround);

// ---------- 3段目. 夜の駅前（x=140）。街灯の下でひとり立つ青年、白い息、降りつづける白いもの ----------
const CX = 140;
{ const fl = box(30, 0.04, 24, mat('#3a3e4a')); fl.position.set(CX, 0.02, -6); qs.add(fl); const sky = new THREE.Mesh(new THREE.PlaneGeometry(50, 40), new THREE.MeshBasicMaterial({ color: '#0e1628', fog: false })); sky.position.set(CX, 14, -50); qs.add(sky);
  const st = box(14, 5, 3, mat('#4a4e5a')); st.position.set(CX, 2.5, -14); qs.add(st); for (let i = 0; i < 6; i++) { const w = box(1.6, 1.2, 0.05, gl('#ffe0a8')); w.position.set(CX - 5 + i * 2, 2.2, -12.47); qs.add(w); }
  const sn = box(30, 0.05, 24, gl('#e8eef6', 0.35)); sn.position.set(CX, 0.05, -6); qs.add(sn); }
lamp(CX - 0.6, -4.4); lamp(CX + 5, -7); lamp(CX - 6, -8);
const COAT3 = person(COAT, CX, -4, 0.3);
const SCARF3 = box(0.46, 0.12, 0.32, mat('#c84a4a')); SCARF3.position.set(CX, 1.47, -4); qs.add(SCARF3);
const BREATH3 = []; for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), gl('#ffffff', 0.5)); qs.add(b); BREATH3.push(b); }
const SNOW3 = flakes(90, CX, -5, 12, 10, 6);
const PASS3 = [person(FRIENDS[0], CX + 4, -9, -Math.PI / 2), person(FRIENDS[3], CX - 5, -10, Math.PI / 2)];
const tStation = tag('夜の駅前、街灯の下でひとり', { size: 46, w: 860, bg: '#14161c', sx: 1.95 }); qs.add(tStation);
const tBreath = tag('吐く息まで、こおりそうな夜風', { size: 46, w: 860, bg: SONG_GREEN, sx: 1.95 }); qs.add(tBreath);

// ---------- 4段目. 夜の橋の上（x=200）。手すりにもたれる青年 → スマホを耳にあてて、まっすぐ前を向く ----------
const DX = 200;
{ const fl = box(4, 0.3, 30, mat('#4a4e58')); fl.position.set(DX, 0.15, -6); qs.add(fl); const water = box(40, 0.04, 40, gl('#0a1222')); water.position.set(DX, -1.5, -10); qs.add(water);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ color: '#101a32', fog: false })); sky.position.set(DX, 14, -50); qs.add(sky);
  for (const s of [-1, 1]) { const r = box(0.08, 0.08, 30, mat('#8a8e98')); r.position.set(DX + s * 1.9, 1.3, -6); qs.add(r); for (let i = 0; i < 15; i++) { const p = box(0.06, 1.0, 0.06, mat('#8a8e98')); p.position.set(DX + s * 1.9, 0.8, 8 - i * 2); qs.add(p); } }
  for (let i = 0; i < 30; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 4), gl(['#ffe0a0', '#a0d0ff', '#ffb0c8'][i % 3])); c.position.set(DX - 18 + R() * 36, 0.6 + R() * 5, -26 - R() * 8); qs.add(c); } }
const COAT4 = person(COAT, DX + 1.4, -3, Math.PI / 2 + 0.2, 0.3);
const SCARF4 = box(0.46, 0.12, 0.32, mat('#c84a4a')); qs.add(SCARF4);
const PHONE4 = box(0.08, 0.16, 0.03, mat('#1a1a1e')); qs.add(PHONE4);
const SNOW4 = flakes(50, DX, -4, 6, 8, 5);
const tNoConf = tag('自信なんて、ひとつもない', { size: 48, w: 820, bg: '#14161c', sx: 1.85 }); qs.add(tNoConf);
const tTonight = tag('それでも、今夜だけは伝えたい', { size: 46, w: 860, bg: SONG_GREEN, sx: 1.95 }); qs.add(tTonight);

// ---------- 5段目. 暗い部屋（x=260）。回る無地のディスクと音のバー、金色の年号 ----------
const EX = 260;
{ const fl = box(10, 0.04, 8, mat('#1e2230')); fl.position.set(EX, 0.03, -2); qs.add(fl); const wl = box(10, 6, 0.2, mat('#161a26')); wl.position.set(EX, 3, -5.4); qs.add(wl); }
const DISC = makeDisc(SONG_GREEN); DISC.position.set(EX, 2.2, -2.6); DISC.scale.setScalar(0.55); qs.add(DISC);
const BARS = makeBars(11, SONG_GREEN); BARS.position.set(EX, 0.3, -2.0); BARS.scale.set(0.8, 0.5, 0.8); qs.add(BARS);
const SNOW5 = flakes(40, EX, -3, 6, 3, 5);
const N15 = tag('2015', { size: 110, w: 420, h: 170, bg: '#e6b450', color: '#14161c', sx: 1.4 }); qs.add(N15);
const t2015 = tag('2015年発売、冬のラブソング', { size: 48, w: 820, bg: '#e6b450', color: '#14161c', sx: 1.85 }); qs.add(t2015);
const tCM = tag('スキーのCMソングで、再生は3億回超え', { size: 38, w: 1000, bg: SONG_GREEN, sx: 2.15 }); qs.add(tCM);

// ---------- 6段目. 小さな劇場（x=320）。スポットライトを浴びて舞台の真ん中に立つ彼女、客席の青年が見上げる ----------
const FX = 320;
{ const fl = box(14, 0.04, 14, mat('#2a1a1e')); fl.position.set(FX, 0.02, -2); qs.add(fl); const wl = box(14, 8, 0.2, mat('#1a1014')); wl.position.set(FX, 4, -9); qs.add(wl);
  const stg = box(9, 1.0, 4, mat('#6a4a30')); stg.position.set(FX, 0.5, -6.5); qs.add(stg);
  for (const s of [-1, 1]) { const cu = box(2.2, 7, 0.3, mat('#8a1a2a')); cu.position.set(FX + s * 4.4, 3.5, -8.6); qs.add(cu); }
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const st = box(0.7, 0.8, 0.7, mat('#5a1a24')); st.position.set(FX - 3 + i * 1.0, 0.4, -1.5 + r * 1.3); qs.add(st); } }
const HER6 = person(HER, FX, -6.5, 0, 1.0);
const BEAM6 = new THREE.Mesh(new THREE.ConeGeometry(1.4, 7, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#fff2c0', transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false })); BEAM6.position.set(FX, 4.5, -6.5); qs.add(BEAM6);
const SPOT6 = new THREE.SpotLight('#fff0c8', 0, 14, 0.32, 0.4, 1); SPOT6.position.set(FX, 8, -6.5); SPOT6.target.position.set(FX, 1, -6.5); qs.add(SPOT6); qs.add(SPOT6.target);
const HIM6 = person(COAT, FX + 0.5, -0.2, Math.PI); sit(HIM6, -0.02); HIM6.userData.head.rotation.x = -0.15;
const SNOW6 = flakes(40, FX, -6.5, 3, 2, 6);
const tLead = tag('彼にとって彼女は、物語の主役', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tLead);
const tKana = tag('タイトルは、カタカナ4文字', { size: 46, w: 860, bg: '#e6b450', color: '#14161c', sx: 1.95 }); qs.add(tKana);

// ---------- shots ----------
const ALL = [tCold, tRewrite, tFriend, tAround, tStation, tBreath, tNoConf, tTonight, t2015, tCM, tLead, tKana, Q1, N15];
const SNOWS = [SNOW1, SNOW3, SNOW4, SNOW5, SNOW6];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotRoom(t, quiz = 0) { // 1段目 0〜9：その冬いちばん冷えこんだ夜。送れないメッセージを、何度も書き直す（0秒目がサムネ）
  base(); S.aim(AX, -3); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.25; S.darken(0.75, '#04060c');
  fall(SNOW1, t + 2, 0.4); SNOW1.forEach(f => { f.position.y += 1.35; f.position.z = -5.22; });
  const hp = new THREE.Vector3(AX - 1.0, 1.02, -3.02);
  PHONE1.position.copy(hp); PHONE1.rotation.set(-0.9, 0.25, 0); SCR1.position.copy(hp).add(new THREE.Vector3(0, 0.012, 0.014)); SCR1.rotation.copy(PHONE1.rotation);
  const n = quiz ? 2 : Math.floor((t * 1.6) % 5); LINES1.forEach((l, i) => { l.visible = i < n; l.position.copy(hp).add(new THREE.Vector3(-0.01, 0.07 - i * 0.04, 0.03 - i * 0.02)); l.rotation.copy(PHONE1.rotation); });
  const u = ease(clamp(t / 9));
  if (quiz) look(AX + 1.4, 1.6, 0.8, AX - 0.2, 1.2, -4.2, 58);
  else if (t < 4.6) look(AX + lerp(1.8, 1.4, u), lerp(1.7, 1.6, u), lerp(1.2, 0.8, u), AX - 0.2, 1.3, -4.4, 58);
  else { const v = ease(clamp((t - 4.6) / 4.4)); look(AX + lerp(-0.4, -0.5, v), lerp(1.7, 1.6, v), lerp(-1.6, -2.0, v), AX - 1.0, 1.0, -3.0, 50); }
  Q1.position.set(AX - 0.4, 2.4, -3.4); Q1.userData.pop(0);
  pin(tCold, 1.05); pin(tRewrite, 1.05);
  if (!quiz) { tCold.userData.pop((t - 1.6) / 0.35); if (t > 4.4) tCold.visible = false; tRewrite.userData.pop((t - 4.8) / 0.35); }
  return qs;
}
function shotClass(t) { // 2段目 9〜17：想いを言えないまま、ずっと友だちのふり。彼女のまわりには、いつも誰かがいる
  base(); S.aim(BX, -4); lift(0); S.hemi.intensity = 1.3; S.key.intensity = 1.2;
  FR2.forEach((p, i) => { p.userData.arms[i % 2].rotation.x = -0.4 - Math.abs(Math.sin(t * 3 + i)) * 0.6; p.userData.head.rotation.x = Math.sin(t * 4 + i) * 0.08; });
  HER2.userData.head.rotation.x = -0.1 + Math.sin(t * 5) * 0.08; HER2.userData.arms[0].rotation.x = -0.6;
  HIM2.userData.head.rotation.y = 0.5;
  const u = ease(t / 8);
  if (t < 4.3) look(BX + lerp(-5.6, -5.3, u), lerp(1.9, 1.9, u), lerp(0.8, 0.4, u), BX + 0.2, 1.1, -5.0, 56);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(2.8, 2.5, v), lerp(1.9, 1.9, v), lerp(-1.2, -1.8, v), BX + 1.1, 1.3, -5.8, 56); }
  pin(tFriend, 1.05); pin(tAround, 1.05);
  tFriend.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tFriend.visible = false; tAround.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotStation(t) { // 3段目 17〜25：夜の駅前、街灯の下でひとり。吐く息まで、こおりそうな夜風
  base(); S.aim(CX, -5); lift(0); S.hemi.intensity = 0.55; S.key.intensity = 0.2; S.darken(0.7, '#04060e');
  fall(SNOW3, t);
  PASS3[0].position.x = CX + 4 - t * 0.9; poseWalk(PASS3[0], t * 6, 0.8); PASS3[1].position.x = CX - 5 + t * 0.8; poseWalk(PASS3[1], t * 6 + 1, 0.8);
  COAT3.userData.arms.forEach(a => { a.rotation.x = -0.3; a.rotation.z = (a.position.x > 0 ? 0.2 : -0.2); });
  BREATH3.forEach((b, i) => { const u = ((t * 0.9 + i * 0.4) % 2.0); b.visible = t > 4.3; b.position.set(CX + 0.12 + u * 0.35, 1.66 + u * 0.2, -3.7 + u * 0.15); b.scale.setScalar(0.35 + u * 0.6); b.material.opacity = 0.55 * (1 - u / 2); });
  const u = ease(t / 4.3);
  if (t < 4.3) look(CX + lerp(2.6, 2.2, u), lerp(2.0, 1.9, u), lerp(3.2, 2.4, u), CX - 0.4, 1.6, -5, 60);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(CX + lerp(0.9, 0.8, v), lerp(1.75, 1.75, v), lerp(-2.4, -2.6, v), CX, 1.6, -4, 52); }
  pin(tStation, 1.05); pin(tBreath, 1.05);
  tStation.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tStation.visible = false; tBreath.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotBridge(t) { // 4段目 25〜33：自信なんて、ひとつもない。それでも、今夜だけは伝えたい
  base(); S.aim(DX, -4); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.2; S.darken(0.7, '#04060e');
  fall(SNOW4, t + 1);
  const call = t > 4.3;
  COAT4.rotation.y = call ? Math.PI / 2 + 0.2 : Math.PI / 2 + 0.2; COAT4.userData.head.rotation.x = call ? -0.05 : 0.4;
  COAT4.userData.arms[0].rotation.x = call ? 0 : -0.6; COAT4.userData.arms[1].rotation.x = call ? -2.5 : -0.6; COAT4.userData.arms[1].rotation.z = call ? 0.5 : 0;
  SCARF4.position.set(DX + 1.4, 1.77, -3); SCARF4.rotation.y = COAT4.rotation.y;
  PHONE4.visible = call; PHONE4.position.set(DX + 1.45, 2.05, -3.24); PHONE4.rotation.y = COAT4.rotation.y;
  const u = ease(t / 4.3);
  if (!call) look(DX - 0.8, lerp(2.0, 1.9, u), lerp(-0.2, -0.8, u), DX + 1.4, 1.5, -3.2, 56);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(DX + lerp(-1.2, -1.0, v), lerp(1.9, 2.0, v), lerp(-4.8, -4.4, v), DX + 1.4, 1.8, -3.0, 54); }
  pin(tNoConf, 1.05); pin(tTonight, 1.05);
  tNoConf.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tNoConf.visible = false; tTonight.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDisc(t) { // 5段目 33〜42：2015年発売、冬のラブソング。スキーのCMソングで、再生は3億回超え
  base(); S.aim(EX, -3); lift(0); S.hemi.intensity = 0.5; S.key.intensity = 0.3; S.darken(0.85, '#02030a');
  fall(SNOW5, t);
  DISC.rotation.z = t * 1.4; DISC.rotation.y = Math.sin(t * 0.6) * 0.3; BARS.userData.update(t);
  N15.position.set(EX, 3.4, -2.8); N15.userData.pop((t - 0.9) / 0.3); if (t > 4.2) N15.visible = false;
  const u = ease(t / 9);
  look(EX + lerp(-0.5, 0.5, u), lerp(1.9, 1.8, u), lerp(1.8, 1.2, u), EX, 1.9, -2.6, 58);
  pin(t2015, 1.05); pin(tCM, 1.05);
  t2015.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2015.visible = false; tCM.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotStage(t) { // 6段目 42〜49（決め手）：彼にとって彼女は、物語の主役。タイトルは、カタカナ4文字
  base(); S.aim(FX, -5); lift(0); S.hemi.intensity = 0.3; S.key.intensity = 0.1; S.darken(0.85, '#02030a');
  fall(SNOW6, t);
  SPOT6.intensity = 6 * ease(clamp(t / 0.8)); BEAM6.material.opacity = 0.18 * ease(clamp(t / 0.8));
  HER6.rotation.y = Math.sin(t * 0.7) * 0.2; HER6.userData.arms.forEach((a, i) => a.rotation.z = (i ? -1 : 1) * (0.3 + Math.sin(t * 1.4) * 0.1));
  const u = ease(t / 7);
  if (t < 3.4) look(FX + lerp(1.8, 1.6, u), lerp(1.7, 1.7, u), lerp(1.2, 0.8, u), FX, 2.0, -6.5, 54);
  else { const v = ease(clamp((t - 3.4) / 3.6)); look(FX + lerp(1.0, 0.7, v), lerp(2.2, 2.3, v), lerp(-2.0, -2.6, v), FX, 1.9, -6.5, 56); }
  pin(tLead, 1.05); pin(tKana, 1.05);
  if (t < 3.4) tLead.userData.pop((t - 0.3) / 0.35); else tKana.userData.pop((t - 3.5) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この曲、わかった？（夜の部屋に戻る）
  shotRoom(t + 3, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotRoom(t, 0) },
  { a: 9, b: 17, f: shotClass },
  { a: 17, b: 25, f: shotStation },
  { a: 25, b: 33, f: shotBridge },
  { a: 33, b: 42, f: shotDisc },
  { a: 42, b: 49, f: shotStage },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.0, 'その冬いちばん、<br>冷えこんだ夜。'],
  [5.0, 9.0, '送れないメッセージを、<br>何度も書き直す。'],
  [9.2, 13.2, '想いを言えないまま、<br>ずっと友だちのふり。'],
  [13.2, 17.0, '彼女のまわりには、<br>いつも誰かがいる。'],
  [17.2, 21.0, '夜の駅前、<br>街灯の下でひとり。'],
  [21.0, 25.0, '吐く息まで、<br>こおりそうな夜風。'],
  [25.2, 29.0, '自信なんて、<br>ひとつもない。'],
  [29.0, 33.0, 'それでも、<br>今夜だけは伝えたい。'],
  [33.2, 37.4, '2015年発売、<br>冬のラブソング。'],
  [37.4, 41.8, 'スキーのCMソングで、<br>再生は3億回超え。'],
  [42.2, 45.6, '彼にとって彼女は、<br>物語の主役。'],
  [45.6, 49.0, 'タイトルは、<br>カタカナ4文字。'],
  [49.2, 52.0, 'この曲、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>バックナンバーの、ヒロイン。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q182', v2: true, answer: 'ヒロイン', kind: '曲',
    title: 'この曲のタイトルは？',
    titleHtml: 'この曲の<br>タイトルは？',
    mood: 'emotional', seed: 18210,
    hits: [5.0, 13.2, 21.0, 29.0, 45.6, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 5.0, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [2.4, 'bubble', 0.4], [5.0, 'bubble'], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'drone', 0.3], [25.0, 'whoosh'], [29.2, 'bubble'], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.6, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'バックナンバー': 'バックナンバー', 'ヒロイン': 'ヒロイン', 'その冬': 'そのふゆ', '冷えこんだ夜': 'ひえこんだよる', '送れない': 'おくれない', '何度も書き直す': 'なんどもかきなおす', '想いを言えない': 'おもいをいえない', '友だち': 'ともだち', '彼女': 'かのじょ', '誰か': 'だれか', '夜の駅前': 'よるのえきまえ', '街灯の下': 'がいとうのした', '吐く息': 'はくいき', '夜風': 'よかぜ', '自信': 'じしん', '今夜': 'こんや', '伝えたい': 'つたえたい', '2015年発売': 'にせんじゅうごねんはつばい', '冬のラブソング': 'ふゆのラブソング', '再生は3億回超え': 'さいせいは、さんおくかいごえ', '物語の主役': 'ものがたりのしゅやく', '彼にとって': 'かれにとって', 'カタカナ4文字': 'カタカナよんもじ', '曲': 'きょく', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この曲のタイトル、わかる？\nその冬いちばん、冷えこんだ夜。送れないメッセージを、何度も書き直す。想いを言えないまま、ずっと友だちのふり。\n\n曲が描いている物語を、オリジナルの文で作り直したクイズ。答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', '曲当てクイズ', '名曲', '邦楽', '冬うた'],
  },
});
applyQuizCards({ answer: 'ヒロイン', info: 'back number｜2015年', answerSize: 150, kind: '曲' });
