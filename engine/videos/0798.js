import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, comma } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, makeWoman, label, pop } from '../satire-kit.js';
import { makeSweat, poseClear } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet } from '../scenes/home.js';

// もしも年賀状から、近況マウントが消えたら？（台本 S208・社会の消えたら）
// 2026/12/09 ゆうと承認（投稿サーバーで ok）。郵便受けからあふれた年賀状の、海外旅行とマイホームと子どもの賞状の写真が、一斉に白く消える
//  → 毎年いちばん豪華な年賀状を送っていた同級生のママが、届いた束を持ったまま固まる。後半で 印刷だけで一言も書かない夫 にも返す
// 数字（一次資料で確認・2026/12/09）：日本郵便 2027（令和9）年用年賀はがきの券種一覧（2026年8月31日発表の別紙1）当初発行枚数 全種類合計 5億5,593万枚。
//  2026（令和8）年用（2025年8月29日発表の別紙1）全種類合計 7億4,841万枚。差 1億9,248万枚 を 約1億9,000万枚 と言う。
//  年賀状を出す人の割合などほかの数字は出さない。実在の写真・旅行会社・キャラクターなし。子どもは笑わない。ママの見た目や家をばかにしない。夫も見下さない

const GOLD = '#ffd27a', RED = '#e83a3a';
const { S, flat, room, hemi } = makeSet({ bg: '#c8dcec', ground: '#a8a49a' }); hemi.intensity = 1.35;
const MAMA = makeWoman({ shirt: '#d8a0b8', pants: '#3a3f4a', hair: '#6a4030' }); S.add(MAMA); const sweatM = makeSweat(); MAMA.userData.head.add(sweatM);
const OTTO = makeMan({ shirt: '#5a6a7a', pants: '#2b3346', hair: '#2a2220' }); S.add(OTTO); const sweatO = makeSweat(); OTTO.userData.head.add(sweatO);
const ME = makeWoman({ shirt: '#7a9ac0', pants: '#3a3f4a', hair: '#2a1c18' }); S.add(ME);
const STACK = new THREE.Group(); for (let i = 0; i < 6; i++) { const c = box(0.1, 0.15, 0.01, mat('#fbfaf6')); c.position.set(0, 0, i * 0.012); STACK.add(c); } MAMA.userData.arms[1].add(STACK); STACK.position.set(0, -0.72, 0.1); STACK.rotation.x = -1.0;

// ---------- 年賀はがき（canvas。kind で絵を描き分ける） ----------
const FONT = (px) => `900 ${px}px "Noto Sans CJK JP", sans-serif`;
function drawCard(g, w, h, kind, white = 0) {
  g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e0d8c8'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
  g.fillStyle = '#c8242c'; g.font = FONT(44); g.textAlign = 'center'; g.textBaseline = 'middle';
  const photo = (fn) => { g.save(); g.beginPath(); g.rect(30, 90, w - 60, h * 0.52); g.clip(); fn(); g.restore(); if (white > 0) { g.fillStyle = `rgba(255,253,246,${white})`; g.fillRect(30, 90, w - 60, h * 0.52); } };
  if (kind === 'island') { g.fillText('謹賀新年', w / 2, 50); photo(() => { g.fillStyle = '#5ac8e8'; g.fillRect(30, 90, w - 60, h * 0.52); g.fillStyle = '#f4e0a8'; g.fillRect(30, 90 + h * 0.36, w - 60, h * 0.16); g.fillStyle = '#3a8a4a'; g.fillRect(w - 110, 120, 14, 140); g.beginPath(); g.arc(w - 103, 120, 50, 0, 7); g.fill(); for (let i = 0; i < 4; i++) { g.fillStyle = ['#f29bbb', '#5a6a8a', '#f2c14e', '#6ac46a'][i]; g.fillRect(70 + i * 60, 200, 34, 70); g.fillStyle = '#f5d3b5'; g.beginPath(); g.arc(87 + i * 60, 185, 18, 0, 7); g.fill(); } }); g.fillStyle = '#333'; g.font = FONT(30); g.fillText(white > 0.5 ? 'あけましておめでとう' : '家族で南の島へ！', w / 2, h - 70); }
  else if (kind === 'house') { g.fillText('賀正', w / 2, 50); photo(() => { g.fillStyle = '#a8d0f0'; g.fillRect(30, 90, w - 60, h * 0.52); g.fillStyle = '#f4f0e8'; g.fillRect(90, 170, w - 180, 130); g.fillStyle = '#5a4a5a'; g.beginPath(); g.moveTo(70, 175); g.lineTo(w / 2, 105); g.lineTo(w - 70, 175); g.fill(); g.fillStyle = '#8a6a4a'; g.fillRect(w / 2 - 20, 240, 40, 60); }); g.fillStyle = '#333'; g.font = white > 0.5 ? '400 32px "Noto Serif CJK JP", serif' : FONT(30); g.fillText(white > 0.5 ? '今年もよろしくね' : '新居に引っ越しました！', w / 2, h - 70); }
  else if (kind === 'award') { g.fillText('HAPPY NEW YEAR', w / 2, 50); photo(() => { g.fillStyle = '#f8f0d8'; g.fillRect(30, 90, w - 60, h * 0.52); g.strokeStyle = '#c8a040'; g.lineWidth = 10; g.strokeRect(60, 110, w - 120, 130); g.fillStyle = '#333'; g.font = FONT(40); g.fillText('賞状', w / 2, 150); g.font = FONT(26); g.fillText('模試 1位', w / 2, 210); g.fillStyle = '#c8242c'; g.beginPath(); g.arc(w - 90, 270, 26, 0, 7); g.fill(); }); g.fillStyle = '#333'; g.font = FONT(30); g.fillText(white > 0.5 ? '元気です' : '今年も 全国模試 1位！', w / 2, h - 70); }
  else if (kind === 'print') { g.fillText('謹賀新年', w / 2, 50); g.fillStyle = '#9a9a9a'; g.font = FONT(26); for (let i = 0; i < 4; i++) g.fillText('旧年中は格別のご厚情を', w / 2, 140 + i * 50); g.fillStyle = '#c8242c'; g.font = FONT(40); g.fillText('印刷だけ', w / 2, h - 80); if (white > 0) { g.fillStyle = `rgba(255,253,246,${white})`; g.fillRect(0, 0, w, h); } }
  else if (kind === 'reply') { g.fillText('謹賀新年', w / 2, 50); g.fillStyle = '#2a3a6a'; g.font = '400 40px "Noto Serif CJK JP", serif'; g.fillText('字がきれいだね', w / 2, h / 2); g.fillText('また会おう', w / 2, h / 2 + 70); }
}
function makeCard(scale = 1) { const c = document.createElement('canvas'); c.width = 400; c.height = 600; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.4 * scale, 0.6 * scale), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide })); let key = ''; m.userData.set = (kind, white = 0) => { const w = Math.round(white * 10) / 10; const k = kind + w; if (k === key) return; key = k; drawCard(c.getContext('2d'), 400, 600, kind, w); t.needsUpdate = true; }; m.userData.set('island'); S.add(m); return m; }
const CARDS = [makeCard(1), makeCard(1), makeCard(1)];
const BIG = makeCard(1.8);

// ---------- A：玄関と郵便受け（原点） ----------
room({ x: 0, w: 8, d: 6, h: 3.2, wall: '#e8dcc8', floor: '#8a8a86' });
const DOOR = box(1.0, 2.1, 0.08, mat('#6a4a30')); DOOR.position.set(-1.4, 1.05, -2.95); S.add(DOOR);
const POST = new THREE.Group(); { const b = box(0.6, 0.45, 0.35, mat('#c8242c')); POST.add(b); const sl = box(0.4, 0.04, 0.02, mat('#2a1a1a')); sl.position.set(0, 0.1, 0.18); POST.add(sl); const p = box(0.1, 1.0, 0.1, mat('#5a5a5a')); p.position.y = -0.7; POST.add(p); } POST.position.set(0.5, 1.2, -2.6); S.add(POST);
const sparkA = makeSparkles(140, 0.07, 0xffffff); S.add(sparkA.points); sparkA.init([[0.45, 1.55, -2.0]], 0.7, 0.5);
const pa = label('パッ', { w: 384, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.3 }); S.add(pa);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.3 }); S.add(katamaru);
const jiman = label('近況の 自慢大会', { w: 900, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.85 }); S.add(jiman);
const kirei = label('字が きれいだね', { w: 900, size: 96, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.85 }); S.add(kirei);
const seiseki = label('成績表', { w: 512, size: 120, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.55 }); S.add(seiseki);
const masshiro = label('まっ白', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 0.5 }); S.add(masshiro);
const ichigyo = label('手書きの 1行', { w: 768, size: 100, color: '#fff', bg: 'rgba(60,140,90,.96)', sx: 0.7 }); S.add(ichigyo);

// ---------- B：数字（x=80） ----------
const BX = 80;
flat(30, 20, '#2c3446', BX, -2); const BACKB = box(18, 10, 0.2, mat('#242a3a')); BACKB.position.set(BX, 5, -5); S.add(BACKB);
const stB = new THREE.PointLight(0xffffff, 14, 14, 1.2); stB.position.set(BX, 3.5, 3); S.add(stB);
function makePile(color) { const g = new THREE.Group(); const b = box(0.8, 1, 1.1, mat(color)); b.geometry.translate(0, 0.5, 0); g.add(b); const top = box(0.82, 0.04, 1.12, mat('#c8242c')); g.add(top); g.userData.set = (h) => { b.scale.y = Math.max(0.001, h); top.position.y = h; }; S.add(g); return g; }
const PILE1 = makePile('#e8e4dc'); PILE1.position.set(BX - 0.65, 0, -0.5);
const PILE2 = makePile('#fbfaf6'); PILE2.position.set(BX + 0.65, 0, -0.5);
const lp1 = label('2026年用', { w: 512, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.5 }); S.add(lp1);
const lp2 = label('2027年用', { w: 512, size: 96, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.5 }); S.add(lp2);
const v1 = label('7億4,841万枚', { w: 640, size: 96, color: '#fff', bg: 'rgba(70,76,92,.96)', sx: 0.6 }); S.add(v1);
const v2 = label('5億5,593万枚', { w: 640, size: 96, color: '#fff', bg: 'rgba(214,30,40,.97)', sx: 0.6 }); S.add(v2);

const LABELS = [pa, katamaru, jiman, kirei, seiseki, masshiro, ichigyo, lp1, lp2, v1, v2];
const PEOPLE = [MAMA, OTTO, ME];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); sparkA.set(0); el.flash.style.opacity = 0; sweatM.userData.set(0); sweatO.userData.set(0);
  CARDS.forEach(c => c.visible = false); BIG.visible = false; PILE1.userData.set(0); PILE2.userData.set(0); PILE1.visible = false; PILE2.visible = false;
  S.background.set('#c8dcec'); hemi.intensity = 1.35;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
function stand(p, x, z, ry = 0) { p.visible = true; p.position.set(x, 0, z); p.rotation.y = ry; }
const TP = 0.35;
const KINDS = ['island', 'house', 'award'];
function fan(white, t = 0, y = 1.55, z = -2.0) { CARDS.forEach((c, i) => { c.visible = true; c.userData.set(KINDS[i], white); c.position.set(0.45 + (i - 1) * 0.36, y + (i === 1 ? 0.06 : 0), z + i * 0.01); c.rotation.set(0, 0, (1 - i) * 0.18); }); }
function mama(t) { stand(MAMA, -0.6, -1.0, 0.5); MAMA.userData.arms[1].rotation.set(-1.1, 0, -0.1); }
function postCam(u = 0) { look(lerp(0.5, 0.45, u), 1.7, lerp(0.7, 0.5, u), 0.45, 1.9, -2.0, 50); }
function shot0(t) { // 0秒＝サムネ：郵便受けからあふれた年賀状の、海外旅行とマイホームと子どもの賞状の写真が、一斉に白く消える
  reset(); lift(0); const k = clamp((t - TP) / 0.3); fan(k, t, 1.42);
  if (t > TP) { sparkA.set(clamp((t - TP) / 0.9)); say(pa, t, TP + 0.1, 0.98, 1.75, -1.9, 0.18); el.flash.style.opacity = t < TP + 0.08 ? 0.22 : 0; }
  postCam(ease(clamp(t / 3)) * 0.4);
  return S;
}
function sKatamaru(t, d) { // 毎年いちばん豪華な年賀状を送っていた同級生のママが、届いた束を持ったまま固まる
  reset(); lift(120); mama(t); MAMA.userData.head.rotation.x = 0.3;
  if (t > d * 0.5) { say(katamaru, t, d * 0.5, -0.6, 2.05, -1.0, 0.26); sweatM.userData.set(1, t); }
  const u = ease(clamp(t / d)); look(lerp(0.6, 0.4, u), 1.75, lerp(2.4, 2.0, u), -0.5, 1.45, -1.2, 50);
  return S;
}
function sFuman(t, d) { // 受け取る側の不満から。毎年の年賀状が、近況の自慢大会
  reset(); lift(120); stand(ME, 0.6, -0.8, -0.3); ME.userData.arms[1].rotation.set(-1.1, 0, 0.1); ME.userData.head.rotation.x = 0.3; fan(0, t, 1.55, -0.6); CARDS.forEach((c, i) => c.position.set(0.6 + (i - 1) * 0.36, 1.55, -0.3 + i * 0.01));
  if (t > d * 0.4) say(jiman, t, d * 0.4, 0.6, 2.25, -0.6, 0.75);
  look(0.6, 1.75, 1.8, 0.6, 1.55, -0.6, 50);
  return S;
}
function sCard(i, t, d) { // 1枚目 南の島／2枚目 新築の家／3枚目 賞状と模試
  reset(); lift(140); S.background.set('#e8dcc8');
  BIG.visible = true; const k = clamp((t - d * 0.35) / 0.4); BIG.userData.set(KINDS[i], k); BIG.position.set(0, 1.6, -1.5); BIG.rotation.set(0, Math.sin(t * 0.8) * 0.06, 0);
  if (k > 0 && k < 1) { sparkA.init([[0, 1.75, -1.4]], 0.6, 0.4); }
  if (i === 1 && k >= 1) say(ichigyo, t, d * 0.35 + 0.4, 0, 2.3, -1.4, 0.6);
  setHud('近況マウントが消えて', ['1枚目', '2枚目', '3枚目'][i], 1);
  look(0, 1.55, 1.1, 0, 1.4, -1.5, 50);
  return S;
}
function sDakeja(t, d) { // でも、白くなったのは、写真だけじゃなかった
  reset(); lift(120); stand(OTTO, 0.5, -1.0, -0.4); OTTO.userData.arms[1].rotation.set(-1.0, 0, 0.1); OTTO.userData.head.rotation.x = 0.3;
  CARDS[0].visible = true; CARDS[0].userData.set('print', 0); CARDS[0].position.set(0.15, 1.35, -0.55); CARDS[0].rotation.set(-0.4, -0.3, 0);
  const u = ease(clamp(t / d)); look(lerp(1.6, 1.3, u), 1.8, lerp(1.8, 1.4, u), 0.3, 1.45, -0.9, 50);
  return S;
}
function sOtto(t, d) { // 宛名も文も印刷だけで、一言も書かなかった夫の年賀状は、まっ白で届く
  reset(); lift(140); S.background.set('#e8dcc8'); BIG.visible = true; BIG.userData.set('print', clamp((t - d * 0.5) / 0.4)); BIG.position.set(0, 1.6, -1.5); BIG.rotation.set(0, 0, 0);
  if (t > d * 0.6) say(masshiro, t, d * 0.6, 0.45, 2.3, -1.4, 0.4);
  look(0, 1.55, 1.1, 0, 1.4, -1.5, 50);
  return S;
}
const H1 = 7.4841 / 3.2, H2 = 5.5593 / 3.2;
function sNum(i, t, d) { // 2027年用 5億5,593万枚／去年より約1億9,000万枚少ない
  reset(); lift(200); S.background.set('#242a3a'); PILE1.visible = true; PILE2.visible = true;
  const k = i === 0 ? easeOut(clamp((t - 0.3) / 1.3)) : 1; PILE2.userData.set(H2 * k); PILE1.userData.set(i === 0 ? 0 : H1 * easeOut(clamp((t - 0.2) / 1.0)));
  say(lp2, t, 0.1, BX + 0.65, 0.3, 0.2, 0.45); if (k > 0.98) say(v2, t, i === 0 ? 1.6 : 0, BX + 0.65, H2 + 0.35, -0.3, 0.55);
  if (i === 1) { say(lp1, t, 0.1, BX - 0.65, 0.3, 0.2, 0.45); if (t > 1.2) say(v1, t, 1.2, BX - 0.65, H1 + 0.35, -0.3, 0.55); }
  if (i === 0) setTop('2027年用の年賀はがき（当初発行）', (5.5593 * k).toFixed(4).replace(/(\d)\.(\d{4})/, (m, a, b) => `${a}億${comma(+b)}`) + '万枚', fade(t, 0.3, d, 0.25), GOLD);
  else setTop('2026年用より', '約1億9,000万枚 少ない', fade(t, 0.3, d, 0.25), RED);
  setHud('日本郵便', '当初発行枚数', 1);
  look(BX, 1.8, 5.6, BX, 1.4, -0.5, 50);
  return S;
}
function sReply(t, d) { // 1月2日。同級生のママに、初めて 字がきれいだね と返事が来る
  reset(); lift(140); mama(t); MAMA.userData.head.rotation.x = 0.3; STACK.visible = false;
  CARDS[0].visible = true; CARDS[0].userData.set('reply'); CARDS[0].position.set(-0.05, 1.15, -0.45); CARDS[0].rotation.set(-0.3, 0.2, 0);
  if (t > d * 0.45) say(kirei, t, d * 0.45, -0.4, 2.15, -1.0, 0.7);
  setHud('近況マウントが消えて', '1月2日', 1);
  look(0.4, 1.7, 2.2, -0.35, 1.5, -0.9, 50);
  return S;
}
function sKekka(t, d) { // 結果：近況マウントが消えて、年賀状に残ったのは、自慢の写真じゃなく、たった1行の手書きだった
  reset(); lift(140); S.background.set('#e8dcc8'); BIG.visible = true; BIG.userData.set('house', 1); BIG.position.set(0, 1.6, -1.5);
  setTop('結果：年賀状に残ったのは', 'たった1行の手書き', fade(t, 0.3, d, 0.25), GOLD);
  const u = ease(clamp(t / d)); look(0, 1.55, lerp(1.1, 1.5, u), 0, 1.4, -1.5, 50);
  return S;
}
function sSeiseki(t, d) { // 豪華な年賀状は、あいさつじゃなく、1年分の勝ち負けを郵便で配る、成績表だったのかもしれない
  reset(); lift(0); fan(0, t, 1.42);
  if (t > d * 0.6) { say(seiseki, t, d * 0.62, 0.45, 1.95, -1.85, 0.4); CARDS.forEach((c, i) => c.rotation.z = (1 - i) * 0.18 + Math.sin(t * 6 + i) * 0.03); }
  postCam(0.6);
  return S;
}
function sAsk(t) { reset(); lift(0); fan(1, t, 1.42); postCam(0.3); return S; }

const NARR = { '毎年': 'まいとし', '豪華': 'ごうか', '年賀状': 'ねんがじょう', '送っていた': 'おくっていた', '同級生': 'どうきゅうせい', '届いた': 'とどいた', '束': 'たば', '持った': 'もった', '固まる': 'かたまる', '受け取る': 'うけとる', '側': 'がわ', '不満': 'ふまん', '近況': 'きんきょう', '自慢大会': 'じまんたいかい', '1枚目': 'いちまいめ', '南の島': 'みなみのしま', '家族写真': 'かぞくしゃしん', '消えて': 'きえて', '2枚目': 'にまいめ', '新築': 'しんちく', '家': 'いえ', '前': 'まえ', '写真': 'しゃしん', '手書き': 'てがき', '1行': 'いちぎょう', '3枚目': 'さんまいめ', '子ども': 'こども', '賞状': 'しょうじょう', '模試': 'もし', '順位': 'じゅんい', '元気': 'げんき', '白く': 'しろく', '宛名': 'あてな', '文': 'ぶん', '印刷': 'いんさつ', '一言': 'ひとこと', '書かなかった': 'かかなかった', '夫': 'おっと', 'まっ白': 'まっしろ', '2027年用': 'にせんにじゅうななねんよう', '年賀はがき': 'ねんがはがき', '最初': 'さいしょ', '用意': 'ようい', '枚数': 'まいすう', '5億5,593万枚': 'ごおくごせんごひゃくきゅうじゅうさんまんまい', '去年': 'きょねん', '約1億9,000万枚': 'やくいちおくきゅうせんまんまい', '少ない': 'すくない', '1月2日': 'いちがつふつか', '初めて': 'はじめて', '字': 'じ', '返事': 'へんじ', '来る': 'くる', '結果：': '結果、', '近況マウント': 'きんきょうマウント', '残った': 'のこった', '自慢': 'じまん', '1年分': 'いちねんぶん', '勝ち負け': 'かちまけ', '郵便': 'ゆうびん', '配る': 'くばる', '成績表': 'せいせきひょう', '今年': 'ことし', '出す': 'だす' };
const P = planTimes([
  ['毎年いちばん豪華な年賀状を<br>送っていた同級生のママが、', (t, d) => sKatamaru(t, 2 * d)],
  ['届いた束を持ったまま固まる。', (t, d) => sKatamaru(t + d, 2 * d)],
  ['受け取る側の不満から。', (t, d) => sFuman(t, 2 * d)],
  ['毎年の年賀状が、<br>近況の自慢大会。', (t, d) => sFuman(t + d, 2 * d)],
  ['1枚目。南の島の<br>家族写真が消えて、', (t, d) => sCard(0, t, 2 * d)],
  ['あけましておめでとう だけ。', (t, d) => sCard(0, t + d, 2 * d)],
  ['2枚目。新築の家の前の写真が<br>消えて、手書きの1行。', (t, d) => sCard(1, t, d)],
  ['3枚目。子どもの賞状と<br>模試の順位が消えて、元気です。', (t, d) => sCard(2, t, d)],
  ['でも、白くなったのは、<br>写真だけじゃなかった。', sDakeja],
  ['宛名も文も印刷だけで、<br>一言も書かなかった', (t, d) => sOtto(t, 2 * d)],
  ['夫の年賀状は、<br>まっ白で届く。', (t, d) => sOtto(t + d, 2 * d)],
  ['2027年用の年賀はがき、<br>最初に用意された枚数は、', (t, d) => sNum(0, t, 2 * d)],
  ['5億5,593万枚。', (t, d) => sNum(0, t + d, 2 * d)],
  ['去年の最初の枚数より、<br>約1億9,000万枚少ない。', (t, d) => sNum(1, t, d)],
  ['1月2日。同級生のママに、<br>初めて 字がきれいだね と', (t, d) => sReply(t, 2 * d)],
  ['返事が来る。', (t, d) => sReply(t + d, 2 * d)],
  ['結果：近況マウントが消えて、<br>年賀状に残ったのは、', (t, d) => sKekka(t, 2 * d)],
  ['自慢の写真じゃなく、<br>たった1行の手書きだった。', (t, d) => sKekka(t + d, 2 * d)],
  ['豪華な年賀状は、<br>あいさつじゃなく、', (t, d) => sSeiseki(t, 3 * d)],
  ['1年分の勝ち負けを<br>郵便で配る、', (t, d) => sSeiseki(t + d, 3 * d)],
  ['成績表だったのかもしれない。', (t, d) => sSeiseki(t + 2 * d, 3 * d)],
  ['今年、年賀状出す？', sAsk],
], { shot0, endCard, start: 3.6, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0798',
    v2: true,
    tt: 'main',
    hookLine: '郵便受けからあふれた年賀状の、海外旅行とマイホームと子どもの賞状の写真が、一斉に白く消える。',
    series: '社会の消えたら',
    hookType: 'H2',
    cat: '日本の社会・人口・仕事',
    title: 'もしも年賀状から、近況マウントが消えたら？',
    titleHtml: 'もしも年賀状から、<br>近況マウントが<br>消えたら？',
    mood: 'mystery', seed: 798, hits: [TP, P.at(10, 0.1), P.at(17)], risers: [P.at(8)], impacts: [P.at(12, 0.2), P.at(13, 0.6)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.4), 'meter', 0.3], [P.at(4, 0.6), 'poof'], [P.at(6, 0.6), 'poof'], [P.at(7, 0.6), 'poof'], [P.at(10, 0.1), 'poof'], [P.at(14, 0.5), 'bubble']],
    narr: NARR,
    ask: '今年、年賀状出す？',
    caption: 'もしも年賀状から、近況マウントが消えたら？\n\n毎年いちばん豪華な年賀状を送っていた同級生のママが、届いた束を持ったまま固まる。\n受け取る側の不満から。毎年の年賀状が、近況の自慢大会。\n1枚目。南の島の家族写真が消えて、あけましておめでとう だけ。\n2枚目。新築の家の前の写真が消えて、手書きの1行。\n3枚目。子どもの賞状と模試の順位が消えて、元気です。\nでも、白くなったのは、写真だけじゃなかった。\n宛名も文も印刷だけで、一言も書かなかった夫の年賀状は、まっ白で届く。\n2027年用の年賀はがき、最初に用意された枚数は、5億5,593万枚。去年の最初の枚数より、約1億9,000万枚少ない。\n1月2日。同級生のママに、初めて 字がきれいだね と返事が来る。\n\n結果：近況マウントが消えて、年賀状に残ったのは、自慢の写真じゃなく、たった1行の手書きだった。\n豪華な年賀状は、あいさつじゃなく、1年分の勝ち負けを郵便で配る、成績表だったのかもしれない。\n\n今年、年賀状出す？ コメントで教えて。\n毎年、年賀状の写真で悩んでる人に送って。\n\n出典：日本郵便 2027（令和9）年用年賀はがきの当初発行枚数（全種類合計 5億5,593万枚）、2026（令和8）年用の当初発行枚数（7億4,841万枚）\n※約1億9,000万枚は2つの差（1億9,248万枚）です。登場する人物・写真は架空です',
    hashtags: ['もしもラボ', 'もしも', '年賀状', 'マウント', '社会の消えたら'],
    endStats: [['2027年用 年賀はがき（当初）', '5億5,593万枚', '日本郵便'], ['2026年用より', '約1億9,000万枚 少ない', '当初発行枚数の差'], ['豪華な年賀状 の正体', '成績表', 'かもしれない']],
    sources: '出典：日本郵便 年賀はがきの当初発行枚数（2026年用・2027年用）<br>※人物・写真は架空です',
  },
});
