import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, poseWalk } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { label, pop } from '../satire-kit.js';
import { makeSuit, makeSweat, makeDeskIsland, poseClear, poseSit, posePoint } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';
import { makeDoc } from '../scenes/hanko.js';

// もしも 最近の若いもんは と言う部長の、新人時代の日報が出てきたら？（大人の本音・台本 S185）
// 2026/12/05 ゆうと承認（投稿サーバーで ok）。朝礼のたびに 最近の若いもんは根性がない と言う部長の前に、30年前の日報が落ちてくる回。
// 後半で Z世代は〜 と後輩をひとくくりにする30代の先輩 にも返す
// 数字は使わない（30年前・10年前は筋の中の数。世代の意識調査の数字は出さない）。実在の会社名・ロゴは出さない（架空の日報）
// 部長・先輩の年齢や見た目をばかにしない（叩くのは ひとくくりにするふるまい）。新人は笑わない

const GOLD = '#ffd27a';
const { S, flat, room, hemi } = makeSet({ bg: '#e4e7ec', ground: '#8a8f99' }); hemi.intensity = 1.3;
const BUCHO = makeSuit({ old: true, bald: true, jacket: '#3a3f4e', tie: '#8a3a3a' }); S.add(BUCHO); const sweatB = makeSweat(); BUCHO.userData.head.add(sweatB);
const SENPAI = makeSuit({ jacket: '#4a4a5a', tie: '#3a6aa8', glasses: true }); S.add(SENPAI); const sweatS = makeSweat(); SENPAI.userData.head.add(sweatS);
const NEW = [makeSuit({ woman: true, jacket: '#3a6a8a', hair: '#3a2620' }), makeSuit({ jacket: '#2e3442', tie: '#3a8a5a' }), makeSuit({ woman: true, jacket: '#5a4a5a', hair: '#2a1e18' }), makeSuit({ jacket: '#3a4a5a', tie: '#c8885a' })]; NEW.forEach(p => S.add(p));
function nippou(title) { const d = makeDoc({ title, rows: ['日付', '内容'], head: '#8a6a3a', w: 1.0, h: 1.3 }); d.traverse(o => { if (o.material && o.material.map) { o.material.color = new THREE.Color('#f0dca8'); } }); S.add(d); return d; }
const DOCS = [nippou('日報'), nippou('日報'), nippou('日報'), nippou('日報'), nippou('日報')];
DOCS[0].userData.fill(0, '30年前'); DOCS[0].userData.fill(1, '本日、寝坊');
DOCS[1].userData.fill(0, '30年前'); DOCS[1].userData.fill(1, '会議で居眠り');
DOCS[2].userData.fill(0, '30年前'); DOCS[2].userData.fill(1, '辞めたい');
DOCS[3].userData.fill(0, '10年前'); DOCS[3].userData.fill(1, 'ゆとり、つらい');
DOCS[4].userData.fill(0, '30年前'); DOCS[4].userData.fill(1, '上司が分からない');
const ERASER = new THREE.Group(); { const b = box(0.5, 0.22, 0.24, mat('#f4f4f2')); ERASER.add(b); const s = box(0.3, 0.23, 0.25, mat('#3a7fd0')); s.position.x = 0.06; ERASER.add(s); } S.add(ERASER);
const sparkA = makeSparkles(70, 0.05, 0xfff2c0); S.add(sparkA.points); { const i0 = sparkA.init; let done = false; sparkA.init = (...a) => { if (!done) { done = true; i0(...a); } }; }

// ---------- A：朝礼（原点）。部長は奥に立ち、新人は手前に並ぶ ----------
room({ x: 0, w: 10, d: 8, h: 3.2, wall: '#e8eaee', floor: '#8a8f99' });
const BOARD = box(2.6, 1.1, 0.06, mat('#fbfcfd')); BOARD.position.set(0, 1.9, -3.9); S.add(BOARD);
const chourei = label('朝礼', { w: 384, size: 110, color: '#1a2a6a', sx: 0.5 }); chourei.position.set(0, 1.95, -3.85); S.add(chourei);
const DI = makeDeskIsland(2); DI.position.set(3.2, 0, -2.0); S.add(DI);
const wakaimon = label('最近の若いもんは', { w: 900, size: 96, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.0 }); S.add(wakaimon);
const basa = label('バサッ', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.42 }); S.add(basa);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.42 }); S.add(katamaru);
const nebou = label('本日、寝坊', { w: 700, size: 100, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.75 }); S.add(nebou);
const tabini = label('朝礼のたびに', { w: 800, size: 100, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.85 }); S.add(tabini);
const NUM = ['1枚目', '2枚目', '3枚目'].map(s => { const l = label(s, { w: 512, size: 100, color: '#fff', bg: 'rgba(138,106,58,.97)', sx: 0.55 }); S.add(l); return l; });
const LINES = ['本日、会議で居眠り', '今の仕事は向いてない。辞めたい', '最近の上司は、分かってくれない'].map(s => { const l = label(s, { w: 1100, size: 90, color: '#222', bg: 'rgba(240,220,168,.98)', sx: 1.2 }); S.add(l); return l; });
const zsedai = label('Z世代は…', { w: 640, size: 100, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 0.7 }); S.add(zsedai);
const yutori = label('ゆとりって言われるの、つらい', { w: 1200, size: 86, color: '#222', bg: 'rgba(240,220,168,.98)', sx: 1.3 }); S.add(yutori);
const oremo = label('俺も最初は 寝坊した', { w: 1000, size: 92, color: '#222', bg: 'rgba(255,255,255,.97)', sx: 1.05 }); S.add(oremo);
const soudan = label('初めての 相談', { w: 800, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.85 }); S.add(soudan);
const keshigomu = label('消しゴム', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.6 }); S.add(keshigomu);

const LABELS = [wakaimon, basa, katamaru, nebou, tabini, ...NUM, ...LINES, zsedai, yutori, oremo, soudan, keshigomu];
const PEOPLE = [BUCHO, SENPAI, ...NEW];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatB.userData.set(0); sweatS.userData.set(0);
  DOCS.forEach(d => d.visible = false); ERASER.visible = false; DOCS[0].userData.fill(1, '本日、寝坊');
  S.background.set('#e4e7ec'); hemi.intensity = 1.3;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
const BZ = -2.4; // 部長の立ち位置
const NPOS = [[-1.1, -0.7], [-0.2, -0.45], [-1.9, -1.0], [-2.6, -1.3]];
function chourei0(t, { point = 0.8, n = 3 } = {}) {
  BUCHO.visible = true; BUCHO.position.set(0.4, 0, BZ); BUCHO.rotation.y = -0.35; posePoint(BUCHO, point);
  NEW.slice(0, n).forEach((p, i) => { p.visible = true; p.position.set(NPOS[i][0], 0, NPOS[i][1]); p.rotation.y = Math.PI - 0.45; });
}
function hookCam(u = 0) { look(lerp(2.2, 2.0, u), 1.15, lerp(2.9, 2.6, u), -0.3, 1.75, -1.6, 50); }
function sideCam(u = 0) { lift(0); look(lerp(2.3, 2.1, u), 1.7, lerp(3.0, 2.8, u), -0.4, 1.3, -1.5, 50); }
function shot0(t) { // 0秒＝サムネ：朝礼で 最近の若いもんは と言いかけた部長の前に、黄ばんだ30年前の日報がバサッと落ちてくる
  reset(); lift(0); chourei0(t); const on = t > TP;
  say(wakaimon, t, -1, -0.3, 0.9, BZ + 0.6, 1.0);
  if (on) { const u = easeOut(clamp((t - TP) / 0.35)); const D = DOCS[0]; D.visible = true; D.position.set(0.15, lerp(3.4, 1.05, u), BZ + 0.55); D.rotation.set(-0.15, 0.2 + (1 - u) * 1.5, (1 - u) * 0.6); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; if (t > TP + 0.3) say(basa, t, TP + 0.3, 0.3, 1.75, BZ + 0.9, 0.34); sweatB.userData.set(clamp((t - TP) * 2), t); }
  hookCam(ease(clamp(t / 3)));
  return S;
}
function sNebou(t, d) { // 拾い上げた新人が読み上げる。本日、寝坊。部長が固まる
  reset(); lift(120); chourei0(t, { point: 0.3 }); const p = NEW[1]; p.rotation.y = Math.PI; p.userData.arms.forEach(a => a.rotation.set(-1.2, 0, 0));
  p.updateMatrixWorld(); const v = new THREE.Vector3(0, -0.6, 0.15); p.userData.arms[1].localToWorld(v); const D = DOCS[0]; D.visible = true; D.position.set(v.x + 0.2, v.y + 0.3, v.z - 0.1); D.rotation.set(0, 0, 0);
  if (t > d * 0.3) say(nebou, t, d * 0.3, v.x + 0.1, 2.3, v.z, 0.7);
  if (t > d * 0.6) { say(katamaru, t, d * 0.6, 0.0, 2.35, BZ, 0.3); sweatB.userData.set(1, t); }
  sideCam(ease(clamp(t / d)));
  return S;
}
function sFuman(t, d) { // 新人たちの不満から。朝礼のたびに、最近の若いもんは
  reset(); lift(120); chourei0(t, { point: 1 }); NEW.forEach(p => p.userData.head.rotation.x = 0.3);
  say(tabini, t, 0.2, 0.0, 2.3, -0.6, 0.75);
  if (t > d * 0.45) say(wakaimon, t, d * 0.45, -0.3, 2.35, BZ, 0.85);
  sideCam(0.5);
  return S;
}
function sMai(t, d, n) { // n枚目の日報
  reset(); lift(120); chourei0(t, { point: 0, n: 0 }); BUCHO.userData.head.rotation.x = 0.2; sweatB.userData.set(0.5 + n * 0.25, t);
  const D = DOCS[[1, 2, 4][n]]; D.visible = true; D.position.set(1.15, 1.45, BZ + 0.4); D.rotation.set(0, -0.3, 0); D.scale.setScalar(0.85 * easeOut(clamp(t / 0.3)));
  say(NUM[n], t, 0.1, 1.15, 2.4, BZ + 0.4, 0.5);
  look(0.7, 1.6, BZ + 4.6, 0.7, 1.3, BZ + 0.3, 50);
  return S;
}
function sDakeja(t, d) { // でも、日報が出てきたのは、部長だけじゃなかった
  reset(); lift(120); chourei0(t, { point: 0 }); SENPAI.visible = true; SENPAI.position.set(1.6, 0, BZ + 0.3); SENPAI.rotation.y = -0.4;
  const u = ease(clamp(t / d)); lift(0); look(lerp(2.3, 2.6, u), 1.6, lerp(3.0, BZ + 3.6, u), lerp(-0.4, 1.4, u), 1.3, lerp(-1.5, BZ + 0.6, u), 50);
  return S;
}
function sZsedai(t, d) { // Z世代は… と後輩をひとくくりにしていた30代の先輩の、10年前の日報も出てくる
  reset(); lift(120); SENPAI.visible = true; SENPAI.position.set(1.6, 0, BZ + 0.3); SENPAI.rotation.y = -0.4; posePoint(SENPAI, 0.8);
  NEW.slice(0, 2).forEach((p, i) => { p.visible = true; p.position.set(0.6 + i * 0.7, 0, BZ + 1.6); p.rotation.y = Math.PI - 0.2; });
  say(zsedai, t, 0.15, 1.2, 2.25, BZ + 0.3, 0.65);
  if (t > d * 0.5) { const u = easeOut(clamp((t - d * 0.5) / 0.35)); const D = DOCS[3]; D.visible = true; D.position.set(1.9, lerp(3.4, 1.1, u), BZ + 0.8); D.rotation.set(-0.15, -0.3 + (1 - u) * 1.5, (1 - u) * 0.6); sweatS.userData.set(1, t); }
  look(2.4, 1.6, BZ + 4.8, 1.5, 1.2, BZ + 0.6, 50);
  return S;
}
function sYutori(t, d) { // そこには、ゆとりって言われるの、つらい
  reset(); lift(120); SENPAI.visible = true; SENPAI.position.set(1.6, 0, BZ + 0.3); SENPAI.rotation.y = -0.4; sweatS.userData.set(1, t);
  const D = DOCS[3]; D.visible = true; D.position.set(0.6, 1.45, BZ + 0.6); D.rotation.set(0, 0.3, 0); D.scale.setScalar(0.85);
  look(1.3, 1.6, BZ + 4.4, 1.1, 1.3, BZ + 0.5, 50);
  return S;
}
function sOremo(t, d) { // 次の朝礼。部長が初めて、俺も最初は寝坊した と言う
  reset(); lift(120); chourei0(t, { point: 0 }); BUCHO.userData.arms[0].rotation.set(0, 0, -0.3); BUCHO.userData.head.rotation.x = 0.1;
  if (t > d * 0.35) say(oremo, t, d * 0.35, -0.3, 2.35, BZ, 0.9);
  setHud('日報が出てきた職場', '次の朝礼', 1);
  sideCam(0.5);
  return S;
}
function buchoSeat() { const s = DI.userData.seats[1]; BUCHO.visible = true; BUCHO.position.set(3.2 + s.x, 0, -2.0 + s.z); BUCHO.rotation.y = s.ry + 0.9; poseSit(BUCHO); return s; }
function sSoudan(t, d) { // 朝礼のあと、新人が初めて、部長の席へ相談に来る
  reset(); lift(120); const s = buchoSeat(); const k = clamp(t / (d * 0.5)); const p = NEW[0]; p.visible = true; p.position.set(lerp(1.2, 3.2 + s.x - 0.9, ease(k)), 0, lerp(0.6, -2.0 + s.z + 0.2, ease(k))); p.rotation.y = k < 1 ? Math.atan2(2.0 + s.x - 0.9, -2.6 + s.z + 0.2) : Math.PI / 2; if (k < 1) poseWalk(p, t * 6, 0.6); else p.userData.arms[1].rotation.set(-0.6, 0, 0);
  if (t > d * 0.55) say(soudan, t, d * 0.55, 3.2 + s.x - 0.4, 2.15, -2.0 + s.z, 0.8);
  look(1.2, 1.7, 2.6, 2.6, 1.15, -1.0, 50);
  return S;
}
function sKekka(t, d) { // 結果：日報が出てきて、変わったのは若いもんじゃなく、若いもんだった自分を忘れていた上司たちだった
  reset(); lift(120); chourei0(t, { point: 0 }); BUCHO.userData.arms[0].rotation.set(0, 0, -0.3); SENPAI.visible = true; SENPAI.position.set(1.0, 0, BZ + 0.2); SENPAI.rotation.y = -0.3;
  setTop('結果：変わったのは', '上司たちだった', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); lift(0); look(lerp(2.4, 2.6, u), 1.7, lerp(3.1, 3.6, u), -0.3, 1.3, -1.5, 50);
  return S;
}
function sKeshigomu(t, d) { // 最近の若いもんは は、ぼやきじゃなく、昔の自分の失敗を、なかったことにしておくための、消しゴムだったのかもしれない
  reset(); lift(120); chourei0(t, { point: 1, n: 0 }); const D = DOCS[0]; D.visible = true; D.position.set(1.2, 1.3, BZ + 0.5); D.rotation.set(0, -0.3, 0); D.scale.setScalar(0.85);
  say(wakaimon, t, 0.1, 0.35, 2.05, BZ + 0.6, 0.7);
  if (t > d * 0.35) { ERASER.visible = true; const k = clamp((t - d * 0.35) / (d * 0.3)); ERASER.position.set(1.2 + Math.sin(k * 20) * 0.22, 1.2, BZ + 0.62); ERASER.rotation.z = 0.3; D.userData.fill(1, k > 0.6 ? '' : '本日、寝坊'); }
  if (t > d * 0.68) say(keshigomu, t, d * 0.68, 1.1, 2.15, BZ + 0.6, 0.5);
  look(0.8, 1.6, BZ + 4.8, 0.8, 1.3, BZ + 0.4, 50);
  return S;
}
function sAsk(t) { reset(); lift(0); chourei0(t); const D = DOCS[0]; D.visible = true; D.position.set(0.15, 1.05, BZ + 0.55); D.rotation.set(-0.15, 0.2, 0); say(wakaimon, t, -1, -0.3, 0.9, BZ + 0.6, 1.0); hookCam(0.6); return S; }

const NARR = { '拾い上げた': 'ひろいあげた', '新人': 'しんじん', '読み上げる': 'よみあげる', '本日': 'ほんじつ', '寝坊': 'ねぼう', '部長': 'ぶちょう', '固まる': 'かたまる', '新人たち': 'しんじんたち', '不満': 'ふまん', '朝礼': 'ちょうれい', '最近': 'さいきん', '若いもん': 'わかいもん', '1枚目': 'いちまいめ', '新人時代': 'しんじんじだい', '日報': 'にっぽう', '会議': 'かいぎ', '居眠り': 'いねむり', '2枚目': 'にまいめ', '今': 'いま', '仕事': 'しごと', '向いてない': 'むいてない', '辞めたい': 'やめたい', '3枚目': 'さんまいめ', '上司': 'じょうし', '分かって': 'わかって', '出てきた': 'でてきた', 'Z世代': 'ぜっとせだい', '後輩': 'こうはい', '30代': 'さんじゅうだい', '先輩': 'せんぱい', '10年前': 'じゅうねんまえ', '言われる': 'いわれる', '次': 'つぎ', '初めて': 'はじめて', '俺': 'おれ', '最初': 'さいしょ', '言う': 'いう', '席': 'せき', '相談': 'そうだん', '来る': 'くる', '結果：': '結果、', '変わった': 'かわった', '自分': 'じぶん', '忘れていた': 'わすれていた', '上司たち': 'じょうしたち', '昔': 'むかし', '失敗': 'しっぱい', '消しゴム': 'けしごむ', '言われたこと': 'いわれたこと' };
const P = planTimes([
  ['拾い上げた新人が読み上げる。', (t, d) => sNebou(t, 3 * d)],
  ['本日、寝坊。', (t, d) => sNebou(t + d, 3 * d)],
  ['部長が固まる。', (t, d) => sNebou(t + 2 * d, 3 * d)],
  ['新人たちの不満から。<br>朝礼のたびに、', (t, d) => sFuman(t, 2 * d)],
  ['最近の若いもんは。', (t, d) => sFuman(t + d, 2 * d)],
  ['1枚目。部長の新人時代の日報。<br>本日、会議で居眠り。', (t, d) => sMai(t, d, 0)],
  ['2枚目。今の仕事は向いてない。<br>辞めたい。', (t, d) => sMai(t, d, 1)],
  ['3枚目。最近の上司は、<br>分かってくれない。', (t, d) => sMai(t, d, 2)],
  ['でも、日報が出てきたのは、<br>部長だけじゃなかった。', sDakeja],
  ['Z世代は… と後輩を<br>ひとくくりにしていた', (t, d) => sZsedai(t, 2 * d)],
  ['30代の先輩の、<br>10年前の日報も出てくる。', (t, d) => sZsedai(t + d, 2 * d)],
  ['そこには、ゆとりって<br>言われるの、つらい。', sYutori],
  ['次の朝礼。部長が初めて、<br>俺も最初は寝坊した と言う。', sOremo],
  ['朝礼のあと、新人が初めて、<br>部長の席へ相談に来る。', sSoudan],
  ['結果：日報が出てきて、', (t, d) => sKekka(t, 3 * d)],
  ['変わったのは若いもんじゃなく、', (t, d) => sKekka(t + d, 3 * d)],
  ['若いもんだった自分を<br>忘れていた上司たちだった。', (t, d) => sKekka(t + 2 * d, 3 * d)],
  ['最近の若いもんは は、<br>ぼやきじゃなく、', (t, d) => sKeshigomu(t, 3 * d)],
  ['昔の自分の失敗を、<br>なかったことにしておくための、', (t, d) => sKeshigomu(t + d, 3 * d)],
  ['消しゴムだったのかもしれない。', (t, d) => sKeshigomu(t + 2 * d, 3 * d)],
  ['最近の若いもんは、<br>言われたことある？', sAsk],
], { shot0, endCard, start: 3.4, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0779',
    v2: true,
    tt: 'main',
    hookLine: '朝礼で 最近の若いもんは と言いかけた部長の前に、黄ばんだ30年前の日報がバサッと落ちてくる。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '仕事・職場',
    title: 'もしも 最近の若いもんは と言う部長の、新人時代の日報が出てきたら？',
    titleHtml: 'もしも 最近の<br>若いもんは と言う<br>部長の、新人時代の<br>日報が出てきたら？',
    mood: 'mystery', seed: 779, hits: [TP, P.at(8), P.at(14)], risers: [P.at(8)], impacts: [P.at(5, 0.4), P.at(14, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'whoosh'], [P.at(1, 0.1), 'poof'], [P.at(5, 0.2), 'bubble'], [P.at(6, 0.2), 'bubble'], [P.at(7, 0.2), 'bubble'], [P.at(10, 0.0), 'whoosh']],
    narr: NARR,
    ask: '最近の若いもんは、言われたことある？',
    caption: 'もしも 最近の若いもんは と言う部長の、新人時代の日報が出てきたら？\n\n拾い上げた新人が読み上げる。本日、寝坊。部長が固まる。\n新人たちの不満から。朝礼のたびに、最近の若いもんは。\n1枚目。部長の新人時代の日報。本日、会議で居眠り。\n2枚目。今の仕事は向いてない。辞めたい。\n3枚目。最近の上司は、分かってくれない。\nでも、日報が出てきたのは、部長だけじゃなかった。\nZ世代は… と後輩をひとくくりにしていた30代の先輩の、10年前の日報も出てくる。\nそこには、ゆとりって言われるの、つらい。\n次の朝礼。部長が初めて、俺も最初は寝坊した と言う。\n朝礼のあと、新人が初めて、部長の席へ相談に来る。\n\n結果：日報が出てきて、変わったのは若いもんじゃなく、若いもんだった自分を忘れていた上司たちだった。\n最近の若いもんは は、ぼやきじゃなく、昔の自分の失敗を、なかったことにしておくための、消しゴムだったのかもしれない。\n\n最近の若いもんは、言われたことある？ コメントで教えて。\n\n※登場する人物・会社は架空です',
    hashtags: ['もしもラボ', 'もしも', '最近の若いもんは', 'Z世代', '大人の本音'],
    endStats: [['部長の30年前の日報', '本日、寝坊', 'もしもの設定'], ['変わったのは', '上司たち', ''], ['最近の若いもんは の正体', '消しゴム', 'かもしれない']],
    sources: '※登場する人物・会社は架空です',
  },
});
