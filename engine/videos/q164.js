import * as THREE from 'three';
import { clamp, lerp, ease, mat, box, makePerson, poseWalk, rng } from '../lib.js';
import { lift, look, runStory, endCard, cam } from '../story.js';
import { quizStage, tag, countdown, applyQuizCards, SONG_GREEN, makeDisc, makeBars } from './quiz-kit.js';

// タイトル当てクイズ #164 シンデレラボーイ（曲・Saucy Dog・2021年）。曲の回（docs/QUIZ.md の 曲のクイズ）
// 確かめた事実（2026/11/30）：
//   ・日本レコード協会のストリーミング認定 ダイヤモンド（5億回以上。2025年10月度。riaj.or.jp/data/st/search/ の認定データ
//     f/data/api/StProducts.json で「シンデレラボーイ」、トラック・Saucy Dog・配信開始 2021-08-18）
//   ・Billboard JAPAN billboard-japan.com/d_news/detail/109109/2 ：2021年8月25日リリースのミニ・アルバム『レイジーサンデー』の収録曲で、
//     本作のリード・トラック扱い
//   ・UtaTen utaten.com/specialArticle/index/6986 ：『レイジーサンデー』の収録曲。アルバム発売に先がけ 8月18日より配信。作詞 石原慎也。
//     サウシー初の全編女性目線で書かれた歌詞
//   ・Saucy Dog は3人組のロックバンド（ボーカル・ベース・ドラム）
// 物語：曲が描く状況（いっしょに暮らす彼の心がほかへ向いていると気づいている女の子 → 問いつめれば終わるとわかっていて、
//   気づかないまま笑っている）を自分の言葉で作り直したもの。歌詞の言葉・言い回しは使わない（tools/lyric-check.py で歌詞と見比べて、
//   重なる言葉が曲名と文法の切れ端だけなのを確かめた）。音源・ジャケット・MV の映像や設定（まんが仕立て）・歌手の見た目は使わない。人は汎用の3D
// 構成（ヒント6段）：1 寝しずまったころ、彼のスマホが光った・画面には知らない名前 → 2 主人公は彼と暮らす女の子・本当はもう気づいている
//   → 3 おそろいのマグカップ・彼の帰りはいつもおそい → 4 問いつめたら全部終わってしまう・だから今日も気づかないまま笑う
//   → 5 2021年の3人組ロックバンドの曲・ストリーミングは5億回をこえた → 6 決め手：男性ボーカルが女の子の目線で歌う・童話のヒロイン＋男の子、カタカナ8文字
const S = quizStage({ bg: '#141a26', floor: '#2a2e36', fogNear: 30, fogFar: 110 });
const qs = S.scene;
const R = rng(16410);

const HER = { skin: '#f4d3b5', hair: '#4a2e20', shirt: '#e8dcd0', pants: '#7a8aa8', long: true };
const HIM = { skin: '#e8c09a', hair: '#1a1410', shirt: '#3a4a5a', pants: '#2a2a30' };
function gl(c, o) { return new THREE.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1 }); }
function person(o, x, z, ry = 0, y = 0) { const p = makePerson(o); p.position.set(x, y, z); p.rotation.y = ry; qs.add(p); return p; }
const _f = new THREE.Vector3(), _u = new THREE.Vector3();
function pin(sp, up = 1.0, d = 3.4) { cam.updateMatrixWorld(); cam.getWorldDirection(_f); _u.set(0, 1, 0).applyQuaternion(cam.quaternion); sp.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_u, up); }
function mug(c) { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.2, 16), mat(c)); b.position.y = 0.1; g.add(b); const h = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.015, 6, 12), mat(c)); h.position.set(0.1, 0.11, 0); g.add(h); return g; }
function phone() { const g = new THREE.Group(); const b = box(0.12, 0.02, 0.24, mat('#1a1a1e')); g.add(b); const s = box(0.11, 0.005, 0.22, gl('#8ad0ff')); s.position.y = 0.012; g.add(s); g.userData.scr = s; return g; }
function room(x, wallC = '#3a3a48', floorC = '#6a5848') { const fl = box(10, 0.04, 8, mat(floorC)); fl.position.set(x, 0.03, -4); qs.add(fl); const wl = box(10, 4, 0.3, mat(wallC)); wl.position.set(x, 2, -7.6); qs.add(wl); }

// ---------- 1段目. 寝しずまった部屋（x=0）。ベッドで眠る彼、まくら元で光るスマホ、起き上がる主人公 ----------
room(0, '#262a38', '#4a4038');
{ const win = box(1.6, 1.4, 0.05, gl('#2a3a6a')); win.position.set(2.6, 2.3, -7.42); qs.add(win); const mn = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), gl('#f4f0d0')); mn.position.set(2.9, 2.6, -7.38); qs.add(mn); }
const BED1 = new THREE.Group(); { const f = box(2.2, 0.4, 2.6, mat('#5a4a3a')); f.position.y = 0.2; BED1.add(f); const m = box(2.1, 0.2, 2.5, mat('#e8e4dc')); m.position.y = 0.5; BED1.add(m);
  const hb = box(2.2, 0.9, 0.12, mat('#5a4a3a')); hb.position.set(0, 0.65, -1.3); BED1.add(hb); const bl = box(2.1, 0.12, 1.6, mat('#7a8ab8')); bl.position.set(0, 0.66, 0.4); BED1.add(bl);
  for (const x of [-0.5, 0.5]) { const pl = box(0.8, 0.14, 0.4, mat('#f4f4f0')); pl.position.set(x, 0.67, -0.9); BED1.add(pl); } }
BED1.position.set(0, 0, -5.2); qs.add(BED1);
const HIM1 = person(HIM, 0.45, -5.0, 0); HIM1.rotation.set(-Math.PI / 2, 0, 0); HIM1.position.set(0.45, 0.72, -4.2);
const HER1 = person(HER, -0.5, -5.6, 0); HER1.userData.legs.forEach(l => l.rotation.x = -1.5); HER1.position.y = -0.2;
const STAND1 = box(0.5, 0.6, 0.5, mat('#5a4a3a')); STAND1.position.set(1.5, 0.3, -6.0); qs.add(STAND1);
const PH1 = phone(); PH1.position.set(1.5, 0.62, -5.95); qs.add(PH1);
const GLOW1 = new THREE.PointLight('#8ad0ff', 0, 3.5); GLOW1.position.set(1.5, 0.9, -5.9); qs.add(GLOW1);
const NAME1 = tag('？？？', { size: 70, w: 300, h: 120, bg: '#8ad0ff', color: '#14161c', sx: 0.5 }); qs.add(NAME1);
const Q1 = tag('？', { size: 100, w: 140, h: 140, bg: SONG_GREEN, sx: 0.5 }); qs.add(Q1);
const tLight = tag('寝しずまったころ、彼のスマホが光った', { size: 40, w: 980, bg: '#14161c', sx: 2.1 }); qs.add(tLight);
const tName = tag('画面には、知らない名前', { size: 52, w: 740, bg: SONG_GREEN, sx: 1.75 }); qs.add(tName);

// ---------- 2段目. 朝の台所（x=50）。窓から光、マグを2つ並べる主人公、うしろで出かける支度をする彼 ----------
const AX = 50;
room(AX, '#e8e0d4', '#b89878');
{ const cn = box(3.6, 0.9, 0.7, mat('#f4f0e8')); cn.position.set(AX - 0.6, 0.45, -6.8); qs.add(cn); const tp = box(3.7, 0.06, 0.75, mat('#8a6a4a')); tp.position.set(AX - 0.6, 0.92, -6.8); qs.add(tp);
  const win = box(1.6, 1.2, 0.05, gl('#fff4d0')); win.position.set(AX - 0.6, 2.2, -7.42); qs.add(win);
  const L = new THREE.PointLight('#fff0d0', 2.4, 12); L.position.set(AX - 0.6, 3, -5); qs.add(L); }
const HER2 = person(HER, AX - 0.6, -5.8, Math.PI);
const MUG2 = [mug('#e88aa8'), mug('#8ab0e8')]; MUG2.forEach((m, i) => { m.position.set(AX - 0.9 + i * 0.5, 0.95, -6.7); qs.add(m); });
const HIM2 = person(HIM, AX + 2.4, -3.2, -0.6);
const tLive = tag('主人公は、彼と暮らす女の子', { size: 50, w: 800, bg: '#14161c', sx: 1.8 }); qs.add(tLive);
const tKnow = tag('本当は、もう気づいている', { size: 50, w: 780, bg: SONG_GREEN, sx: 1.8 }); qs.add(tKnow);

// ---------- 3段目. 夕食のテーブル（x=100）。おそろいのマグとラップをかけたお皿、進んでいく壁の時計、ひとりで待つ主人公 ----------
const BX = 100;
room(BX, '#3a3448', '#6a5848');
{ const L = new THREE.PointLight('#ffd8a0', 2.2, 9); L.position.set(BX, 2.8, -4.2); qs.add(L); const sh = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.3, 16, 1, true), mat('#e8d8b0')); sh.position.set(BX, 2.6, -4.6); qs.add(sh); }
const TBL3 = box(1.8, 0.06, 1.1, mat('#8a6a4a')); TBL3.position.set(BX, 0.74, -4.6); qs.add(TBL3);
{ const lg = box(1.6, 0.7, 0.9, mat('#6a4a34')); lg.position.set(BX, 0.36, -4.6); qs.add(lg); }
const MUG3 = [mug('#e88aa8'), mug('#8ab0e8')]; MUG3.forEach((m, i) => { m.position.set(BX - 0.25 + i * 0.5, 0.77, -4.55); qs.add(m); });
const PLATE3 = [-1, 1].map(s => { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.04, 20), mat('#f4f4f0')); g.add(p); const f = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), gl('#e8f0f8', 0.55)); f.position.y = 0.02; g.add(f); g.position.set(BX + s * 0.5, 0.79, -4.9); qs.add(g); return g; });
const HER3 = person(HER, BX - 0.5, -3.9, Math.PI); HER3.userData.legs.forEach(l => l.rotation.x = -1.5); HER3.position.y = -0.32;
const CLOCK3 = new THREE.Group(); { const f = new THREE.Mesh(new THREE.CircleGeometry(0.5, 32), mat('#f4ece0')); CLOCK3.add(f); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.04, 8, 32), mat('#5a4a3a')); CLOCK3.add(rim);
  const mh = new THREE.Group(); const m = box(0.03, 0.4, 0.02, mat('#1a1a1a')); m.position.y = 0.2; mh.add(m); mh.position.z = 0.03; CLOCK3.add(mh); const hh = new THREE.Group(); const h = box(0.04, 0.26, 0.02, mat('#1a1a1a')); h.position.y = 0.13; hh.add(h); hh.position.z = 0.02; CLOCK3.add(hh); CLOCK3.userData = { mh, hh }; }
CLOCK3.position.set(BX + 1.3, 2.4, -7.42); qs.add(CLOCK3);
const tPair = tag('おそろいの、マグカップ', { size: 52, w: 740, bg: '#14161c', sx: 1.75 }); qs.add(tPair);
const tLate = tag('彼の帰りは、いつもおそい', { size: 50, w: 780, bg: SONG_GREEN, sx: 1.8 }); qs.add(tLate);

// ---------- 4段目. 玄関（x=150）。帰ってきた彼を笑顔でむかえる主人公 → 彼が通りすぎたあと、笑顔が消える ----------
const CX = 150;
room(CX, '#4a4450', '#7a6a58');
{ const door = box(1.1, 2.2, 0.08, mat('#6a4a34')); door.position.set(CX + 1.6, 1.1, -7.42); qs.add(door); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat('#d8c080')); kn.position.set(CX + 2.0, 1.1, -7.36); qs.add(kn);
  const step = box(1.6, 0.12, 1.0, mat('#8a8a8a')); step.position.set(CX + 1.6, 0.06, -6.8); qs.add(step);
  const L = new THREE.PointLight('#ffd8a0', 2.0, 9); L.position.set(CX + 1, 3, -5); qs.add(L); }
const HER4 = person(HER, CX + 0.2, -4.6, 0.6);
const HIM4 = person(HIM, CX + 1.6, -6.6, -2.6);
const SMILE4 = tag('にこっ', { size: 60, w: 240, h: 110, bg: '#f4a0b8', color: '#14161c', sx: 0.45 }); qs.add(SMILE4);
const tAsk = tag('問いつめたら、全部終わってしまう', { size: 44, w: 900, bg: '#14161c', sx: 2.0 }); qs.add(tAsk);
const tSmile = tag('だから今日も、気づかないまま笑う', { size: 44, w: 900, bg: SONG_GREEN, sx: 2.0 }); qs.add(tSmile);

// ---------- 5段目. 暗いステージ（x=200）。無地のディスクと音のバー、「5億回」の札 ----------
const FX = 200;
{ const fl = box(10, 0.04, 8, mat('#14141a')); fl.position.set(FX, 0.03, -3); qs.add(fl); }
const DISC = makeDisc(SONG_GREEN); DISC.position.set(FX, 2.2, -2.6); DISC.scale.setScalar(0.55); qs.add(DISC);
const BARS = makeBars(11, SONG_GREEN); BARS.position.set(FX, 0.3, -2.0); BARS.scale.set(0.8, 0.5, 0.8); qs.add(BARS);
const N5 = tag('5億回', { size: 80, w: 300, h: 140, bg: '#e6b450', color: '#14161c', sx: 0.62 }); qs.add(N5);
const t2021 = tag('2021年の、3人組ロックバンドの曲', { size: 44, w: 900, bg: '#e6b450', color: '#14161c', sx: 2.0 }); qs.add(t2021);
const t5oku = tag('ストリーミングは、5億回をこえた', { size: 46, w: 860, bg: SONG_GREEN, sx: 1.95 }); qs.add(t5oku);

// ---------- 6段目. 童話の夜（x=250）。丘の上のお城と時計塔、石の階段をかけおりていく男の子、ころがったかぼちゃ ----------
const EX = 250;
{ const gr = box(30, 0.04, 20, mat('#2a3a4a')); gr.position.set(EX, 0.03, -8); qs.add(gr);
  const cs = box(6, 3.5, 2, mat('#c8c0d8')); cs.position.set(EX, 1.75, -12); qs.add(cs);
  for (const x of [-3, 3]) { const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 5, 12), mat('#c8c0d8')); tw.position.set(EX + x, 2.5, -12); qs.add(tw); const cn = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.6, 12), mat('#5a4a8a')); cn.position.set(EX + x, 5.8, -12); qs.add(cn); }
  const ct = box(1.6, 6.5, 1.6, mat('#d8d0e8')); ct.position.set(EX, 3.25, -11.6); qs.add(ct); const cc = new THREE.Mesh(new THREE.ConeGeometry(1.3, 1.8, 4), mat('#5a4a8a')); cc.rotation.y = Math.PI / 4; cc.position.set(EX, 7.4, -11.6); qs.add(cc);
  for (let i = 0; i < 6; i++) { const st = box(2.2, 0.2, 0.7, mat('#a8a0b8')); st.position.set(EX, 0.1 + i * 0.2, -6 - i * 0.7); st.scale.y = 1 + i * 2; st.position.y = (0.2 * (1 + i * 2)) / 2; qs.add(st); }
  for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); s.position.set(EX - 20 + R() * 40, 8 + R() * 10, -30 - R() * 10); qs.add(s); } }
const CLOCK6 = new THREE.Group(); { const f = new THREE.Mesh(new THREE.CircleGeometry(0.6, 32), gl('#fff4c0')); CLOCK6.add(f); const mh = box(0.05, 0.5, 0.02, mat('#1a1a1a')); mh.position.set(0, 0.22, 0.02); CLOCK6.add(mh); const hh = box(0.06, 0.34, 0.02, mat('#1a1a1a')); hh.position.set(0, 0.15, 0.02); CLOCK6.add(hh); }
CLOCK6.position.set(EX, 5.2, -10.78); qs.add(CLOCK6);
const PUMP6 = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 10), mat('#e88a2a')); PUMP6.scale.set(1.2, 0.8, 1.2); PUMP6.position.set(EX + 1.6, 0.3, -4.6); qs.add(PUMP6);
{ const st = box(0.06, 0.16, 0.06, mat('#4a6a2a')); st.position.set(EX + 1.6, 0.6, -4.6); qs.add(st); }
const BOY6 = person({ skin: '#f1c9a5', hair: '#1a1410', shirt: '#4a6aa8', pants: '#2a2a40' }, EX - 0.3, -8.4, 0, 1.2);
const tVoice = tag('男性ボーカルが、女の子の目線で歌う', { size: 42, w: 940, bg: '#14161c', sx: 2.05 }); qs.add(tVoice);
const tTitle = tag('童話のヒロイン＋男の子、カタカナ8文字', { size: 42, w: 940, bg: '#e6b450', color: '#14161c', sx: 2.15 }); qs.add(tTitle);

// ---------- shots ----------
const ALL = [tLight, tName, tLive, tKnow, tPair, tLate, tAsk, tSmile, t2021, t5oku, tVoice, tTitle, Q1, NAME1, SMILE4, N5];
function base() { S.reset(); ALL.forEach(x => x.visible = false); }

function shotBed(t, quiz = 0) { // 1段目 0〜9：寝しずまったころ、彼のスマホが光った。画面には、知らない名前（0秒目がサムネ）
  base(); S.aim(0, -5); lift(0); S.hemi.intensity = 0.35; S.key.intensity = 0.2; S.darken(0.7, '#020308');
  const on = quiz || (t % 2.4) < 1.8; PH1.userData.scr.material.color.set(on ? '#8ad0ff' : '#1a2a3a'); GLOW1.intensity = on ? 2.6 : 0;
  const up = quiz ? 1 : ease(clamp((t - 0.6) / 1.4)); HER1.rotation.x = 0; HER1.position.set(-0.5, -0.2, -5.6); HER1.userData.head.rotation.y = -0.6 * up;
  const nm = !quiz && t > 4.6; NAME1.position.set(1.5, 1.05, -5.9); NAME1.userData.pop((t - 4.8) / 0.3);
  Q1.position.set(1.5, 1.2, -5.9); Q1.userData.pop(1); if (nm) Q1.visible = false;
  const u = ease(t / 9);
  if (!nm) look(lerp(-1.1, -0.9, u), lerp(2.2, 2.0, u), lerp(-1.0, -1.6, u), 0.35, 0.8, -5.8, 62);
  else { const v = ease(clamp((t - 4.6) / 4.4)); look(lerp(0.4, 0.6, v), lerp(1.6, 1.5, v), lerp(-3.4, -3.8, v), 1.4, 0.9, -5.9, 54); }
  pin(tLight, 1.05); pin(tName, 1.05);
  if (!quiz) { tLight.userData.pop((t - 1.6) / 0.35); if (t > 5.2) tLight.visible = false; tName.userData.pop((t - 5.5) / 0.35); }
  return qs;
}
function shotKitchen(t) { // 2段目 9〜17：主人公は、彼と暮らす女の子。本当は、もう気づいている
  base(); S.aim(AX, -5); lift(0); S.hemi.intensity = 1.1; S.key.intensity = 0.9;
  HER2.userData.arms[0].rotation.x = -0.8 + Math.sin(t * 2) * 0.1; HER2.userData.arms[1].rotation.x = -0.7;
  const k = ease(clamp((t - 1.0) / 6)); HIM2.position.set(AX + 1.8 - k * 1.2, 0, -4.6 + k * 1.4); if (t > 1 && t < 7) poseWalk(HIM2, t * 5, 0.5); HIM2.rotation.y = -0.7;
  const kn = t > 4.3; HER2.userData.head.rotation.y = kn ? -0.9 : 0; HER2.rotation.y = kn ? Math.PI - 0.6 : Math.PI;
  const u = ease(t / 8);
  if (!kn) look(AX + lerp(2.6, 2.3, u), lerp(1.8, 1.8, u), lerp(-1.4, -1.8, u), AX - 0.2, 1.2, -5.8, 60);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(AX + lerp(0.9, 0.7, v), lerp(1.7, 1.7, v), lerp(-3.4, -3.7, v), AX - 0.6, 1.6, -5.8, 54); }
  pin(tLive, 1.05); pin(tKnow, 1.05);
  tLive.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tLive.visible = false; tKnow.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTable(t) { // 3段目 17〜25：おそろいの、マグカップ。彼の帰りは、いつもおそい
  base(); S.aim(BX, -5); lift(0); S.hemi.intensity = 0.55; S.key.intensity = 0.35; S.darken(0.5, '#04040a');
  CLOCK3.userData.mh.rotation.z = -t * 2.2; CLOCK3.userData.hh.rotation.z = -1.0 - t * 0.18;
  HER3.userData.arms.forEach(a => a.rotation.x = -1.2); HER3.userData.head.rotation.x = 0.25;
  const late = t > 4.3;
  const u = ease(t / 8);
  if (!late) look(BX + lerp(0.6, 0.4, u), lerp(1.4, 1.3, u), lerp(-3.4, -3.6, u), BX, 0.85, -4.6, 52);
  else { const v = ease(clamp((t - 4.3) / 3.7)); look(BX + lerp(-1.4, -1.6, v), lerp(1.7, 1.7, v), lerp(-1.6, -1.9, v), BX + 0.6, 1.6, -6.4, 60); }
  pin(tPair, 1.05); pin(tLate, 1.05);
  tPair.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tPair.visible = false; tLate.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotDoor(t) { // 4段目 25〜33：問いつめたら、全部終わってしまう。だから今日も、気づかないまま笑う
  base(); S.aim(CX, -5); lift(0); S.hemi.intensity = 0.7; S.key.intensity = 0.5; S.darken(0.35, '#04040a');
  const k = ease(clamp((t - 0.4) / 5)); HIM4.position.set(CX + 1.6 - k * 2.4, 0, -6.6 + k * 2.6); HIM4.rotation.y = lerp(-2.6, -0.6, ease(clamp(t / 1.6))) ; if (t > 0.4 && t < 5.4) poseWalk(HIM4, t * 5, 0.5);
  HER4.rotation.y = lerp(0.6, -0.4, k); const sm = t > 4.3;
  HER4.userData.arms[1].rotation.x = sm ? -0.5 : -0.2; HER4.userData.head.rotation.x = t > 6.0 ? 0.4 : 0;
  SMILE4.position.set(CX + 0.2, 2.25, -4.6); SMILE4.userData.pop(sm && t < 6.0 ? 1 : 0);
  const u = ease(t / 8);
  look(CX + lerp(-1.4, -1.2, u), lerp(1.7, 1.7, u), lerp(-1.6, -2.0, u), CX + 0.6, 1.4, -5.4, 58);
  pin(tAsk, 1.05); pin(tSmile, 1.05);
  tAsk.userData.pop((t - 0.5) / 0.35); if (t > 4.0) tAsk.visible = false; tSmile.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotFacts(t) { // 5段目 33〜42：2021年の、3人組ロックバンドの曲。ストリーミングは、5億回をこえた
  base(); S.aim(FX, -3); lift(0); S.hemi.intensity = 0.4; S.key.intensity = 0.3; S.darken(0.8, '#020204');
  DISC.rotation.z = t * 1.4; DISC.rotation.y = Math.sin(t * 0.6) * 0.3; BARS.userData.update(t);
  N5.position.set(FX + 0.9, 1.4, -2.2); N5.userData.pop((t - 4.6) / 0.3);
  const u = ease(t / 9);
  look(FX + lerp(-0.4, 0.4, u), lerp(1.8, 1.7, u), lerp(3.0, 2.4, u), FX, 1.6, -2.2, 62);
  pin(t2021, 1.05); pin(t5oku, 1.05);
  t2021.userData.pop((t - 0.4) / 0.35); if (t > 4.1) t2021.visible = false; t5oku.userData.pop((t - 4.3) / 0.35);
  return qs;
}
function shotTale(t) { // 6段目 42〜49（決め手）：男性ボーカルが、女の子の目線で歌う。童話のヒロインに「男の子」を足した、カタカナ8文字
  base(); S.aim(EX, -8); lift(0); S.hemi.intensity = 0.55; S.key.intensity = 0.35; S.darken(0.6, '#060418');
  const k = ease(clamp(t / 6.5)); BOY6.position.set(EX - 0.3 + k * 0.2, 1.2 - k * 1.2, -8.4 + k * 3.4); BOY6.rotation.y = 0.1; poseWalk(BOY6, t * 9, 1.0);
  PUMP6.rotation.y = t * 0.4;
  const u = ease(t / 7);
  look(EX + lerp(3.0, 2.6, u), lerp(1.8, 2.0, u), lerp(-0.6, -1.0, u), EX, 2.6, -9.0, 62);
  pin(tVoice, 1.05); pin(tTitle, 1.05);
  if (t < 3.6) tVoice.userData.pop((t - 0.3) / 0.35); else tTitle.userData.pop((t - 3.7) / 0.3);
  return qs;
}
function shotQuiz(t) { // 49〜56：この曲、わかった？（夜の部屋に戻る）
  shotBed(3.0, 1);
  ALL.forEach(x => x.visible = false); Q1.visible = true; Q1.userData.pop(1);
  countdown(t);
  return qs;
}

const SHOTS = [
  { a: 0, b: 9, f: (t) => shotBed(t, 0) },
  { a: 9, b: 17, f: shotKitchen },
  { a: 17, b: 25, f: shotTable },
  { a: 25, b: 33, f: shotDoor },
  { a: 33, b: 42, f: shotFacts },
  { a: 42, b: 49, f: shotTale },
  { a: 49, b: 56, f: shotQuiz },
  { a: 56, b: 64, f: endCard },
];
const SUBS = [
  [2.0, 5.6, '寝しずまったころ、<br>彼のスマホが光った。'],
  [5.6, 9.0, '画面には、<br>知らない名前。'],
  [9.2, 13.2, '主人公は、<br>彼と暮らす女の子。'],
  [13.2, 17.0, '本当は、<br>もう気づいている。'],
  [17.2, 21.0, 'おそろいの、<br>マグカップ。'],
  [21.0, 25.0, '彼の帰りは、<br>いつもおそい。'],
  [25.2, 29.0, '問いつめたら、<br>全部終わってしまう。'],
  [29.0, 33.0, 'だから今日も、<br>気づかないまま笑う。'],
  [33.2, 37.4, '2021年の、<br>3人組ロックバンドの曲。'],
  [37.4, 41.8, 'ストリーミングは、<br>5億回をこえた。'],
  [42.2, 45.4, '男性ボーカルが、<br>女の子の目線で歌う。'],
  [45.4, 49.0, '童話のヒロイン＋男の子。<br>カタカナ8文字。'],
  [49.2, 52.0, 'この曲、<br>わかった？'],
  [52.0, 55.8, 'カウントダウンの間に、<br>当ててみて。'],
  [56.4, 59.6, '答えは、<br>シンデレラボーイ。'],
  [59.6, 63.6, '何秒で、どこでわかった？<br>感想も聞かせて。'],
];

runStory({
  shots: SHOTS, subs: SUBS, duration: 64,
  dim: (f) => false,
  meta: {
    id: 'q164', v2: true, answer: 'シンデレラボーイ', kind: '曲',
    title: 'この曲のタイトルは？',
    titleHtml: 'この曲の<br>タイトルは？',
    mood: 'tension', seed: 16410,
    hits: [5.6, 13.2, 21.0, 29.0, 45.4, 56.4], risers: [37.4, 52.0],
    impacts: [0.3, 0.8, 5.6, 9.4, 13.4, 17.4, 21.4, 25.6, 29.2, 37.6, 42.4, 45.6, 56.4],
    sfx: [[0.2, 'whoosh'], [0.8, 'bubble'], [5.6, 'drone', 0.4], [9.0, 'whoosh'], [13.4, 'bubble'], [17.0, 'whoosh'], [21.4, 'bubble'], [25.0, 'whoosh'], [29.0, 'drone', 0.4], [33.0, 'whoosh'], [37.6, 'bubble'], [42.0, 'whoosh'], [45.4, 'whoosh'], [49.0, 'whoosh'], [49.4, 'meter', 0.5]],
    narr: { 'シンデレラボーイ': 'シンデレラボーイ', '寝しずまった': 'ねしずまった', '彼': 'かれ', '光った': 'ひかった', '画面': 'がめん', '知らない名前': 'しらないなまえ', '主人公': 'しゅじんこう', '暮らす': 'くらす', '女の子': 'おんなのこ', '本当': 'ほんとう', '気づいている': 'きづいている', '帰り': 'かえり', '問いつめたら': 'といつめたら', '全部': 'ぜんぶ', '終わって': 'おわって', '今日': 'きょう', '気づかない': 'きづかない', '笑う': 'わらう', '2021年': 'にせんにじゅういちねん', '3人組': 'さんにんぐみ', '曲': 'きょく', '5億回': 'ごおくかい', '男性': 'だんせい', '目線': 'めせん', '歌う': 'うたう', '童話': 'どうわ', '男の子': 'おとこのこ', '8文字': 'はちもじ', '間に': 'あいだに', '当ててみて': 'あててみて', '答え': 'こたえ', '何秒': 'なんびょう', '感想': 'かんそう', '聞かせて': 'きかせて' },
    caption: 'この曲のタイトル、わかる？\n寝しずまったころ、彼のスマホが光った。画面には、知らない名前。主人公は、彼と暮らす女の子。\n\n曲が描いている物語を、オリジナルの文で作り直したクイズ。答えは動画の最後で。何秒でわかった？どこでわかった？コメントで教えて。感想も聞かせて。\nわかったら、友だちにも出してみて👀',
    hashtags: ['タイトル当てクイズ', '曲当てクイズ', '名曲', '邦楽', 'バンド好き'],
  },
});
applyQuizCards({ answer: 'シンデレラボーイ', info: 'Saucy Dog｜2021年', answerSize: 118, kind: '曲' });
