import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { label, pop } from '../satire-kit.js';
import { makeSuit, makeSweat, makeChair, poseClear, poseSit } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeTable } from '../scenes/home.js';
import { makeDoc } from '../scenes/hanko.js';

// もしも面接で 結婚の予定は？ と聞いた面接官に、同じ質問が返ってきたら？（図星／大人の本音・台本 S193）
// 2026/12/07 ゆうと承認（投稿サーバーで ok）。女子の学生にだけ 結婚の予定は？ と聞く面接官の机に、同じ質問の札がポンと返ってくる回。
// 後半で どの会社にも 御社が第一志望です と言っている就活生 にも軽く返す
// 数字・決まり（一次資料で確認・2026/12/07）：厚生労働省 労働者に対する性別を理由とする差別の禁止等に関する規定に定める事項に関し、
//  事業主が適切に対処するための指針（平成18年厚生労働省告示第614号・最終改正 平成27年厚生労働省告示458号。https://www.mhlw.go.jp/content/11909500/000363855.pdf）
//  第2の2（募集及び採用）の 男女で異なる取扱いをしていると認められる例 ④ 採用面接に際して、結婚の予定の有無、子供が生まれた場合の継続就労の希望の有無等
//  一定の事項について女性に対してのみ質問すること。
// 男女どちらにも聞くことの扱い・罰則・相談件数は出さない。実在の会社名・ロゴは出さない。女子学生は笑われる側にしない。面接官の年齢や見た目をばかにしない

const GOLD = '#ffd27a', BLUE = '#8ab0e8';
const { S, flat, room, hemi } = makeSet({ bg: '#e6e9ee', ground: '#7d8798' }); hemi.intensity = 1.3;
const MENSETSU = makeSuit({ old: true, bald: true, jacket: '#3a3f4e', tie: '#8a3a3a', glasses: true }); S.add(MENSETSU); const sweatM = makeSweat(); MENSETSU.userData.head.add(sweatM);
const JOSHI = makeSuit({ woman: true, jacket: '#2a2e3a', hair: '#2a1e18', skirt: true }); S.add(JOSHI);
const DANSHI = makeSuit({ jacket: '#2a2e3a', tie: '#3a5a8a' }); S.add(DANSHI); const sweatD = makeSweat(); DANSHI.userData.head.add(sweatD);
const PEN = box(0.02, 0.02, 0.16, mat('#1a2a6a')); MENSETSU.userData.arms[1].add(PEN); PEN.position.set(0, -0.68, 0.1);
const sparkA = makeSparkles(70, 0.05, 0xfff2c0); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }

const kekkon = label('結婚の予定は？', { w: 800, size: 100, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.8 }); S.add(kekkon);
// 返ってくる札（机に立つ）
function fuda(text, c = 'rgba(214,30,40,.97)') { const l = label(text, { w: 1000, size: 86, color: '#fff', bg: c, sx: 1.0 }); S.add(l); return l; }
const F0 = fuda('結婚の予定は？');
const F1 = fuda('お子さんが生まれたら 仕事は続けますか？');
const F2 = fuda('転勤になったら ご家族は大丈夫ですか？');
const F3 = fuda('育休は 何か月取りますか？');
const F4 = fuda('ほかに何社 受けてますか？', 'rgba(58,127,208,.97)');
const pon = label('ポン', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.38 }); S.add(pon);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const FUMAN = [['女子にだけ', 'rgba(214,30,40,.97)'], ['結婚と出産の予定', 'rgba(70,76,92,.96)']].map(([s, c]) => { const l = label(s, { w: 900, size: 96, color: '#fff', bg: c, sx: 0.9 }); S.add(l); return l; });
const toranai = label('取ったこと ない', { w: 800, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.75 }); S.add(toranai);
const daiichi = label('御社が 第一志望です', { w: 1000, size: 92, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.9 }); S.add(daiichi);
const shigoto = label('仕事のことだけ', { w: 800, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.8 }); S.add(shigoto);
const hatarakitai = label('この人と 働きたいか', { w: 1000, size: 92, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.95 }); S.add(hatarakitai);
const tsuika = label('追加の試験', { w: 640, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.62 }); S.add(tsuika);
const josei = label('女性にだけ', { w: 640, size: 110, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.62 }); S.add(josei);

// ---------- A：面接の部屋（原点）。面接官は机の奥、学生は手前の椅子 ----------
room({ x: 0, w: 9, d: 7, h: 3.2, wall: '#e6e9ee', floor: '#7d8798' });
const DESK = makeTable({ w: 1.8, d: 0.8, h: 0.72, color: '#c9a77a' }); DESK.position.set(0, 0, -1.6); S.add(DESK);
const DY = DESK.userData.topY;
const FRONTP = box(1.8, 0.66, 0.04, mat('#a8845a')); FRONTP.position.set(0, 0.36, -1.2); S.add(FRONTP);
const NAMEP = new THREE.Group(); { const b = box(0.5, 0.14, 0.12, mat('#f4f4f2')); NAMEP.add(b); } NAMEP.position.set(0.35, DY + 0.07, -1.35); S.add(NAMEP);
const NAMEL = label('面接官', { w: 512, size: 110, color: '#222', bg: 'rgba(244,244,242,.98)', sx: 0.3 }); NAMEL.material.depthTest = true; S.add(NAMEL);
const CH = makeChair('#30343e'); CH.position.set(0, 0, 0.3); CH.rotation.y = 0; S.add(CH);
const MCH = makeChair('#30343e'); MCH.position.set(0, 0, -2.25); MCH.rotation.y = Math.PI; S.add(MCH);
const SHEET = makeDoc({ title: '面接の質問', rows: ['志望動機', '学生時代', '強み'], head: '#3a6aa8', w: 0.5, h: 0.64 }); S.add(SHEET);
const WIN = box(2.0, 1.2, 0.05, new THREE.MeshBasicMaterial({ color: '#cfe8ff' })); WIN.position.set(-2.0, 1.9, -3.45); S.add(WIN);

const LABELS = [kekkon, F0, F1, F2, F3, F4, pon, katamaru, ...FUMAN, toranai, daiichi, shigoto, hatarakitai, tsuika, josei, NAMEL];
const PEOPLE = [MENSETSU, JOSHI, DANSHI];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatM.userData.set(0); sweatD.userData.set(0);
  SHEET.visible = false; SHEET.scale.setScalar(1); PEN.visible = true;
  S.background.set('#e6e9ee'); hemi.intensity = 1.3;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function mensetsu() { MENSETSU.visible = true; MENSETSU.position.set(0, 0, -2.15); poseSit(MENSETSU); MENSETSU.rotation.y = 0; MENSETSU.userData.arms[1].rotation.set(-1.2, 0, 0.1); MENSETSU.userData.arms[0].rotation.set(-1.05, 0, -0.1); NAMEL.visible = true; NAMEL.position.set(0.35, DY + 0.08, -1.27); NAMEL.userData.size(0.3); }
function gakusei(p = JOSHI, look = 0) { p.visible = true; p.position.set(0, 0, 0.35); poseSit(p); p.rotation.y = Math.PI; p.userData.head.rotation.x = look; p.userData.arms.forEach(a => a.rotation.set(-0.6, 0, 0)); }
// 札：面接官の名札の上に立つ
function fudaOn(l, t, t0, sx = 0.65, y = DY + 0.3, x = 0.2) { say(l, t, t0, x, y, -1.3, sx); }
function hookCam(u = 0) { look(lerp(1.0, 0.95, u), 1.75, lerp(2.0, 1.8, u), 0.05, 1.95, -1.4, 50); }
function shot0(t) { // 0秒＝サムネ：面接で 結婚の予定は？ と聞いた面接官の机に、同じ質問の札がポンと返ってきて、面接官の名札の上に立つ
  reset(); lift(0); mensetsu(); gakusei(JOSHI, 0.25);
  if (t < TP) say(kekkon, t, -1, -0.45, 1.85, -1.9, 0.5);
  else { const k = easeOut(clamp((t - TP) / 0.2)); say(F0, t, -1, lerp(-0.45, 0.2, k), lerp(1.85, DY + 0.3, k), lerp(-1.9, -1.3, k), lerp(0.5, 0.8, k)); say(pon, t, TP + 0.2, 0.75, DY + 0.65, -1.2, 0.3); el.flash.style.opacity = t < TP + 0.08 ? 0.2 : 0; sparkA.init([[0.2, DY + 0.3, -1.3]], 0.3, 0.5); sparkA.set(clamp((t - TP) / 0.7)); }
  hookCam(ease(clamp(t / 3)));
  return S;
}
function sKatamaru(t, d) { // 答えに詰まっていた女子学生が、顔を上げる。面接官が、ペンを持ったまま固まる
  reset(); lift(120); mensetsu(); gakusei(JOSHI, lerp(0.3, -0.1, ease(clamp((t - 0.3) / 0.6)))); fudaOn(F0, t, -1);
  if (t > d * 0.55) { say(katamaru, t, d * 0.55, 0.0, 2.3, -2.1, 0.28); sweatM.userData.set(1, t); }
  const u = ease(clamp(t / d)); look(lerp(1.2, 1.0, u), 1.7, lerp(1.0, 0.8, u), 0.0, 1.35, -1.6, 50);
  return S;
}
function sFuman(t, d) { // 就活生たちの不満から。女子にだけ、結婚と出産の予定
  reset(); lift(120); gakusei(JOSHI, 0.25);
  FUMAN.forEach((l, i) => { const t0 = 0.2 + i * d * 0.35; if (t > t0) say(l, t, t0, 0.0, 2.05 - i * 0.38, 0.35, 0.65); });
  look(0.0, 1.6, -2.2, 0.0, 1.45, 0.4, 50);
  return S;
}
function card(t, d, l, n, extra) {
  reset(); lift(330); mensetsu(); gakusei(JOSHI, 0); fudaOn(l, t, 0.15, 0.6, DY + 0.32, 0.0);
  if (t > d * 0.55) sweatM.userData.set(1, t);
  setHud('同じ質問が 返ってくる', n, 1);
  if (extra) extra(t, d);
  look(0.7, 1.65, 0.9, 0.0, 1.45, -1.7, 50);
  return S;
}
function sDakeja(t, d) { // でも、質問が返ってきたのは、面接官だけじゃなかった
  reset(); lift(120); mensetsu(); gakusei(DANSHI, 0);
  const u = ease(clamp(t / d)); look(lerp(-1.4, -1.1, u), 1.7, lerp(2.9, 2.4, u), 0.0, 1.3, 0.0, 50);
  return S;
}
function sDanshi(t, d) { // どの会社にも 御社が第一志望です と言っていた学生の前にも、札。ほかに何社受けてますか？
  reset(); lift(120); mensetsu(); gakusei(DANSHI, 0); MENSETSU.userData.head.rotation.x = 0;
  say(daiichi, t, 0.15, 0.0, 2.1, 0.35, 0.8);
  if (t > d * 0.45) { daiichi.visible = false; say(F4, t, d * 0.45, 0.0, 1.25, 0.85, 0.65); sweatD.userData.set(1, t); }
  look(0.2, 1.5, 3.0, 0.0, 1.3, 0.2, 50);
  return S;
}
function sShishin(t, d, part) { // 女性にだけ結婚の予定を聞くこと／国の男女雇用機会均等法の指針では、してはいけない取り扱いの例に入っている
  reset(); lift(120); mensetsu(); gakusei(JOSHI, 0.1); fudaOn(F0, t, -1, 0.6, DY + 0.32, 0.0);
  if (part === 0) { say(josei, t, 0.2, 0.0, 2.4, -1.7, 0.55); setTop('採用の面接で', '女性にだけ 結婚の予定を聞く', fade(t, 0.3, d, 0.25), GOLD); }
  else setTop('厚生労働省の指針（均等法）', '異なる取扱いの例', fade(t, 0.3, d, 0.25), BLUE);
  setHud('厚生労働省', '男女雇用機会均等法の指針', 1);
  look(1.1, 1.75, 1.0, 0.0, 1.5, -1.6, 50);
  return S;
}
function sTsugi(t, d) { // 次の面接から、質問の紙には、仕事のことだけが並ぶ
  reset(); lift(120); mensetsu(); MENSETSU.userData.head.rotation.x = 0.4; SHEET.visible = true; SHEET.position.set(-0.42, 1.45, -1.45); SHEET.rotation.set(0, 0, 0); SHEET.scale.setScalar(1.0); MENSETSU.userData.arms[0].rotation.set(-1.4, 0, -0.3);
  if (t > d * 0.4) say(shigoto, t, d * 0.4, 0.3, 2.35, -1.6, 0.55);
  look(-0.05, 1.7, 1.9, -0.05, 1.7, -1.7, 50);
  return S;
}
function sKekka(t, d) { // 結果：同じ質問が返ってきて、面接から消えたのは結婚の予定で、残ったのは、この人と働きたいか だけだった
  reset(); lift(120); mensetsu(); MENSETSU.userData.arms[1].rotation.set(-0.8, 0, 0.3); gakusei(JOSHI, -0.1); JOSHI.userData.arms[1].rotation.set(-0.9, 0, -0.2);
  if (t > d * 0.62) say(hatarakitai, t, d * 0.62, 0.0, 2.2, -1.0, 0.75);
  setTop('結果：残ったのは', 'この人と働きたいか', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(lerp(1.8, 2.0, u), 1.8, lerp(1.6, 1.9, u), 0.0, 1.4, -0.9, 50);
  return S;
}
function sTsuika(t, d) { // 結婚の予定は？ は、雑談じゃなく、女性にだけ用意された、追加の試験だったのかもしれない
  reset(); lift(120); mensetsu(); gakusei(JOSHI, 0.25);
  say(kekkon, t, 0.1, -0.3, 2.3, -1.9, 0.55);
  if (t > d * 0.35) say(josei, t, d * 0.35, 0.4, 1.9, -1.4, 0.5);
  if (t > d * 0.66) { kekkon.visible = false; josei.visible = false; say(tsuika, t, d * 0.66, 0.0, 2.15, -1.5, 0.6); }
  look(1.2, 1.75, 1.2, 0.0, 1.5, -1.6, 50);
  return S;
}
function sAsk(t) { reset(); lift(150); mensetsu(); gakusei(JOSHI, 0.25); fudaOn(F0, t, -1); say(pon, t, -1, 0.75, DY + 0.65, -1.2, 0.3); hookCam(0.6); return S; }

const NARR = { '答え': 'こたえ', '詰まっていた': 'つまっていた', '女子学生': 'じょしがくせい', '顔': 'かお', '上げる': 'あげる', '面接官': 'めんせつかん', '持った': 'もった', '固まる': 'かたまる', '就活生': 'しゅうかつせい', '不満': 'ふまん', '女子': 'じょし', '結婚': 'けっこん', '出産': 'しゅっさん', '予定': 'よてい', '1枚目': 'いちまいめ', '子さん': 'こさん', '生まれたら': 'うまれたら', '仕事': 'しごと', '続けます': 'つづけます', '2枚目': 'にまいめ', '転勤': 'てんきん', '家族': 'かぞく', '大丈夫': 'だいじょうぶ', '3枚目': 'さんまいめ', '育休': 'いくきゅう', '何か月': 'なんかげつ', '取ります': 'とります', '取った': 'とった', '質問': 'しつもん', '返ってきた': 'かえってきた', '会社': 'かいしゃ', '御社': 'おんしゃ', '第一志望': 'だいいちしぼう', '言っていた': 'いっていた', '学生': 'がくせい', '前': 'まえ', '札': 'ふだ', '何社': 'なんしゃ', '受けてます': 'うけてます', '女性': 'じょせい', '聞く': 'きく', '国': 'くに', '男女雇用機会均等法': 'だんじょこようきかいきんとうほう', '指針': 'ししん', '取り扱い': 'とりあつかい', '例': 'れい', '入っている': 'はいっている', '次': 'つぎ', '面接': 'めんせつ', '紙': 'かみ', '並ぶ': 'ならぶ', '結果：': '結果、', '同じ': 'おなじ', '消えた': 'きえた', '残った': 'のこった', '人': 'ひと', '働きたい': 'はたらきたい', '雑談': 'ざつだん', '用意': 'ようい', '追加': 'ついか', '試験': 'しけん', '聞かれて': 'きかれて', '困った': 'こまった' };
const P = planTimes([
  ['答えに詰まっていた<br>女子学生が、顔を上げる。', (t, d) => sKatamaru(t, 2 * d)],
  ['面接官が、ペンを<br>持ったまま固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['就活生たちの不満から。', (t, d) => sFuman(t, 2 * d)],
  ['女子にだけ、<br>結婚と出産の予定。', (t, d) => sFuman(t + d, 2 * d)],
  ['1枚目。お子さんが生まれたら、<br>仕事は続けますか？', (t, d) => card(t, d, F1, '1枚目')],
  ['2枚目。転勤になったら、<br>ご家族は大丈夫ですか？', (t, d) => card(t, d, F2, '2枚目')],
  ['3枚目。育休は、<br>何か月取りますか？', (t, d) => card(t, 2 * d, F3, '3枚目')],
  ['面接官は、取ったことがない。', (t, d) => card(t + d, 2 * d, F3, '3枚目', (tt, dd) => { if (tt > dd * 0.5) say(toranai, tt, dd * 0.5, 0.0, 2.35, -2.1, 0.6); })],
  ['でも、質問が返ってきたのは、<br>面接官だけじゃなかった。', sDakeja],
  ['どの会社にも 御社が第一志望です<br>と言っていた学生の前にも、札。', (t, d) => sDanshi(t, 2 * d)],
  ['ほかに何社受けてますか？', (t, d) => sDanshi(t + d, 2 * d)],
  ['女性にだけ<br>結婚の予定を聞くこと。', (t, d) => sShishin(t, d, 0)],
  ['国の男女雇用機会均等法の<br>指針では、してはいけない', (t, d) => sShishin(t, 2 * d, 1)],
  ['取り扱いの例に入っている。', (t, d) => sShishin(t + d, 2 * d, 1)],
  ['次の面接から、質問の紙には、<br>仕事のことだけが並ぶ。', sTsugi],
  ['結果：同じ質問が返ってきて、<br>面接から消えたのは', (t, d) => sKekka(t, 3 * d)],
  ['結婚の予定で、<br>残ったのは、', (t, d) => sKekka(t + d, 3 * d)],
  ['この人と働きたいか<br>だけだった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['結婚の予定は？ は、<br>雑談じゃなく、', (t, d) => sTsuika(t, 3 * d)],
  ['女性にだけ用意された、', (t, d) => sTsuika(t + d, 3 * d)],
  ['追加の試験だったのかもしれない。', (t, d) => sTsuika(t + 2 * d, 3 * d)],
  ['面接で、<br>聞かれて困った質問ある？', sAsk],
], { shot0, endCard, start: 4.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0787',
    v2: true,
    tt: 'main',
    hookLine: '面接で 結婚の予定は？ と聞いた面接官の机に、同じ質問の札がポンと返ってきて、面接官の名札の上に立つ。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '社会・仕事',
    title: 'もしも面接で 結婚の予定は？ と聞いた面接官に、同じ質問が返ってきたら？',
    titleHtml: 'もしも面接で<br>結婚の予定は？ と<br>聞いた面接官に、<br>同じ質問が<br>返ってきたら？',
    mood: 'mystery', seed: 787, hits: [TP + 0.2, P.at(4), P.at(7)], risers: [P.at(8)], impacts: [P.at(7, 0.3), P.at(11, 0.3), P.at(12, 0.3)],
    sfx: [[0.05, 'whoosh'], [TP + 0.2, 'poof'], [P.at(0, 0.3), 'meter', 0.3], [P.at(4, 0.2), 'bubble'], [P.at(5, 0.2), 'bubble'], [P.at(6, 0.2), 'bubble'], [P.at(9, 1.4), 'poof'], [P.at(14, 0.4), 'bubble']],
    narr: NARR,
    ask: '面接で、聞かれて困った質問ある？',
    caption: 'もしも面接で 結婚の予定は？ と聞いた面接官に、同じ質問が返ってきたら？\n\n答えに詰まっていた女子学生が、顔を上げる。面接官が、ペンを持ったまま固まる。\n就活生たちの不満から。女子にだけ、結婚と出産の予定。\n1枚目。お子さんが生まれたら、仕事は続けますか？\n2枚目。転勤になったら、ご家族は大丈夫ですか？\n3枚目。育休は、何か月取りますか？ 面接官は、取ったことがない。\nでも、質問が返ってきたのは、面接官だけじゃなかった。\nどの会社にも 御社が第一志望です と言っていた学生の前にも、札。ほかに何社受けてますか？\n女性にだけ結婚の予定を聞くこと。\n国の男女雇用機会均等法の指針では、してはいけない取り扱いの例に入っている。\n次の面接から、質問の紙には、仕事のことだけが並ぶ。\n\n結果：同じ質問が返ってきて、面接から消えたのは結婚の予定で、残ったのは、この人と働きたいか だけだった。\n結婚の予定は？ は、雑談じゃなく、女性にだけ用意された、追加の試験だったのかもしれない。\n\n面接で、聞かれて困った質問ある？ コメントで教えて。\n\n出典：厚生労働省 労働者に対する性別を理由とする差別の禁止等に関する規定に定める事項に関し、事業主が適切に対処するための指針（平成18年厚生労働省告示第614号）第2の2 募集及び採用（男女で異なる取扱いをしていると認められる例：採用面接に際して、結婚の予定の有無、子供が生まれた場合の継続就労の希望の有無等一定の事項について女性に対してのみ質問すること）\n※登場する人物・会社は架空です',
    hashtags: ['もしもラボ', 'もしも', '就活', '面接', '大人の本音'],
    endStats: [['女性にだけ 結婚の予定を聞く', '異なる取扱いの例', '厚生労働省の指針'], ['残ったのは', 'この人と働きたいか', ''], ['結婚の予定は？ の正体', '追加の試験', 'かもしれない']],
    sources: '出典：厚生労働省 性別を理由とする差別の禁止等に<br>関する指針（男女雇用機会均等法）<br>※人物・会社は架空です',
  },
});
