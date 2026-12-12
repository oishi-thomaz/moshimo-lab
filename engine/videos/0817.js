import * as THREE from 'three';
import { clamp, lerp, ease, easeOut, fade, mat, box, rng } from '../lib.js';
import { cam, lift, look, runStory, endCard, makeSparkles, setTop, setHud, el } from '../story.js';
import { makeMan, label, pop } from '../satire-kit.js';
import { makeSuit, poseClear, poseSit, makeChair } from '../scenes/office.js';
import { planTimes } from '../scenes/fitness.js';
import { makeSet, makeShelf } from '../scenes/home.js';
import { makeDataStage, makeStudyCrowd, makePeds } from '../scenes/datakit.js';

// もしも1か月、毎日ナッツをひとつかみ食べたら？（台本 S219・A 体が気持ちよく変わる1か月・STRATEGY.md 00000）
// 2026/12/12 ゆうと承認（投稿サーバーで ok）。夜中、ポテトチップスの袋へ伸びた手の中に、ナッツがザラッと現れる。
// 数字（一次資料で確認・2026/12/12）：Bao Y ほか N Engl J Med 2013;369:2001-2011（Nurses' Health Study 76,464人 1980〜2010年・Health Professionals Follow-up Study 42,498人 1986〜2010年、計118,962人。
//  ナッツを食べない人と比べ週7回以上で全死因死亡 HR 0.80、がん・心疾患・呼吸器疾患の死亡も低い）。観察研究と画面に出す。研究にナッツの業界団体の資金が入っていることはキャプションの出典に書く。
//  ナッツアレルギーの人は食べない・味つきの塩分に注意 を画面に出す。お菓子・ナッツのブランドは出さない（無地の袋）。台の高さは 食べない人＝1 とした比

const GOLD = '#ffd27a', GREEN = '#9be86a', BLUE = '#7fc8ff';
const { S, flat, room, hemi, sun } = makeSet({ bg: '#1a2238', ground: '#3a3a44' });
function makeNuts(n = 14, seed = 1, r0 = 0.12) { const g = new THREE.Group(); const r = rng(seed); const cols = ['#c8925a', '#a8703a', '#e0b880']; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.028 + r() * 0.012, 0), mat(cols[i % 3], { flatShading: true })); m.scale.set(1.3, 0.8, 1); const a = r() * 6.28, rr = r() * r0; m.position.set(Math.cos(a) * rr, r() * 0.05, Math.sin(a) * rr); m.rotation.set(r() * 3, r() * 3, 0); g.add(m); } return g; }
function makeChipBag(color = '#e8b83a', s = 1) { const g = new THREE.Group(); const b = box(0.36 * s, 0.5 * s, 0.12 * s, mat(color)); b.position.y = 0.25 * s; g.add(b); const w = box(0.22 * s, 0.16 * s, 0.01, new THREE.MeshBasicMaterial({ color: '#fff4c8' })); w.position.set(0, 0.26 * s, 0.065 * s); g.add(w); return g; }
// ---------- A：夜のリビング（原点） ----------
room({ x: 0, w: 8, d: 6, h: 2.8, wall: '#b8b4c8', floor: '#6a5a4c' });
const SOFA = new THREE.Group(); { const b = box(2.4, 0.45, 0.9, mat('#5a6a8a')); b.position.y = 0.3; SOFA.add(b); const bk = box(2.4, 0.6, 0.2, mat('#4a5a7a')); bk.position.set(0, 0.75, -0.4); SOFA.add(bk); } SOFA.position.set(0, 0, -2.4); S.add(SOFA);
const LOWT = box(1.2, 0.4, 0.6, mat('#8a6a4c')); LOWT.position.set(0, 0.2, -1.2); S.add(LOWT);
const TVL = new THREE.PointLight(0x8ab4ff, 6, 4, 1.4); TVL.position.set(0, 1.4, 0.8); S.add(TVL);
const lamp = new THREE.PointLight(0xffd9a0, 6, 6, 1.3); lamp.position.set(-1.5, 2.2, -1.5); S.add(lamp);
const ME = makeSuit({ jacket: '#5a6a7a', tie: '#3a6ab2' }); S.add(ME);
const BAG = makeChipBag('#e8b83a', 0.55); BAG.position.set(0.42, 0.4, -1.2); S.add(BAG);
const PALM = makeNuts(14, 3, 0.05); S.add(PALM);
const zara = label('ザラッ', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.5 }); S.add(zara);
const spark = makeSparkles(70, 0.03, 0xffe0a0); S.add(spark.points); spark.init([[0.2, 0.85, -1.0]], 0.15, 0.3);
const katamaru = label('…', { w: 384, h: 192, size: 140, color: '#222', bg: 'rgba(255,255,255,.95)', sx: 0.36 }); S.add(katamaru);
const CLOCK = label('0:30', { w: 384, size: 120, color: '#9be86a', bg: 'rgba(14,16,20,.97)', sx: 0.42 }); CLOCK.position.set(-1.0, 1.9, -2.9); S.add(CLOCK);
const BOWL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.07, 14), mat('#f4f0e8')); S.add(BOWL); const BOWLN = makeNuts(16, 5, 0.09); S.add(BOWLN);
const hitotsukami = label('ひとつかみに 替える', { w: 900, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.05 }); S.add(hitotsukami);
const pori = label('ポリポリ', { w: 512, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.55 }); S.add(pori);
const yashoku = label('夜食が 減る', { w: 640, size: 110, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 0.75 }); S.add(yashoku);
const honto = label('ナッツで 本当に変わる？', { w: 1000, size: 100, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: 1.2 }); S.add(honto);
const gohoubi = label('罪悪感 → ごほうび', { w: 900, size: 100, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.1 }); S.add(gohoubi);
// ---------- B：コンビニの棚（x=60） ----------
const BX = 60;
flat(20, 12, '#e8e8e2', BX, 0); const BW = box(12, 4, 0.2, mat('#f4f4f0')); BW.position.set(BX, 2, -2.6); S.add(BW);
const SHELF = makeShelf({ w: 3, h: 2, colors: ['#c8925a', '#a8703a', '#e0b880', '#8a6a3a'], rows: 3, seed: 7 }); SHELF.position.set(BX, 0, -2.2); S.add(SHELF);
const SIGN = label('ナッツ', { w: 512, size: 110, color: '#fff', bg: 'rgba(168,112,58,.97)', sx: 0.8 }); SIGN.position.set(BX, 2.5, -2.0); S.add(SIGN);
const ME2 = makeSuit({ jacket: '#3a4a66', tie: '#c8503a' }); S.add(ME2);
const tachidomaru = label('立ち止まる', { w: 640, size: 110, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 0.75 }); S.add(tachidomaru);
// ---------- C：机の引き出し（x=120） ----------
const CX = 120;
makeDataStage(S, { x: CX, floor: '#3a3448', back: '#2e2a3a' });
const DRAWER = new THREE.Group(); { const b = box(2.0, 0.6, 1.4, mat('#9aa0aa')); b.position.y = 0.3; DRAWER.add(b); const inner = box(1.8, 0.05, 1.2, mat('#5a5e68')); inner.position.y = 0.58; DRAWER.add(inner); } DRAWER.position.set(CX, 0.4, 0); S.add(DRAWER);
const SMALL = []; { const r = rng(11); for (let i = 0; i < 24; i++) { const b = box(0.28, 0.06, 0.36, mat(['#c8925a', '#3a8a6a', '#e0b880', '#a8703a'][i % 4])); b.position.set(CX - 0.75 + (i % 6) * 0.3, 1.04 + Math.floor(i / 12) * 0.07, -0.4 + Math.floor((i % 12) / 6) * 0.42 + r() * 0.04); b.rotation.y = (r() - 0.5) * 0.3; S.add(b); SMALL.push(b); } }
const ippai = label('ナッツの小袋で いっぱい', { w: 1100, size: 96, color: '#2a1a00', bg: 'rgba(255,210,122,.97)', sx: 1.35 }); S.add(ippai);
const chuui = label('アレルギーの人は食べない・味つきは塩分に注意', { w: 1500, size: 76, color: '#2a1a00', bg: 'rgba(255,255,255,.95)', sx: 1.7 }); S.add(chuui);
// ---------- D：データ（x=240） ----------
const DX = 240;
makeDataStage(S, { x: DX });
const CROWD = makeStudyCrowd(S, { x: DX, z: -3, n: 70, cols: 14, dx: 0.55, dz: 0.6, seed: 219 });
makeDataStage(S, { x: DX + 40 });
const PA = makePeds(S, { x: DX + 40, names: ['ほとんど 食べない', '週7回以上'], gap: 2.4, w: 1.3, d: 0.8, nameSize: 0.95, valSize: 0.9 });
const niju = label('20% 低い', { w: 512, size: 120, color: '#2a1a00', bg: 'rgba(155,232,106,.98)', sx: 0.7 }); S.add(niju);
const gan = label('がん・心臓・呼吸の病気も ↓', { w: 1200, size: 90, color: '#fff', bg: 'rgba(60,150,90,.97)', sx: 1.45 }); S.add(gan);

const LABELS = [zara, katamaru, hitotsukami, pori, yashoku, honto, gohoubi, tachidomaru, ippai, chuui, niju, gan];
const PEOPLE = [ME, ME2];
function reset() {
  PEOPLE.forEach(p => { poseClear(p); p.rotation.set(0, 0, 0); p.position.set(0, -50, 0); p.visible = false; });
  LABELS.forEach(l => l.visible = false); spark.set(0); el.flash.style.opacity = 0; PALM.visible = false; BOWL.visible = false; BOWLN.visible = false; BAG.visible = true; CLOCK.visible = true; SMALL.forEach(b => b.visible = false);
  CROWD.set(0); PA.hide(); S.background.set('#1a2238'); S.fog.color.set('#1a2238'); hemi.intensity = 0.95; sun.intensity = 0.4;
}
function say(l, t, t0, x, y, z, sx) { l.position.set(x, y, z); pop(l, t, t0, 0.25, sx); }
const TP = 0.35;
function sitSofa(reach = 0, look2 = 0) { ME.visible = true; ME.position.set(0, 0.0, -2.25); poseSit(ME); ME.position.y = -0.39 + 0.28; const u = ME.userData; u.arms[0].rotation.set(-0.6, 0, 0); u.arms[1].rotation.set(-0.6 - 0.75 * reach, 0, -0.1 * reach); u.head.rotation.x = 0.35 * look2; }
function palmNuts() { ME.updateMatrixWorld(true); const v = new THREE.Vector3(0, -0.66, 0.06); ME.userData.arms[1].localToWorld(v); PALM.visible = true; PALM.position.set(v.x, v.y + 0.03, v.z); }
function nCam(u = 0) { look(lerp(1.0, 0.8, u), 2.2, lerp(2.2, 1.9, u), 0.1, 1.62, -1.8, 50); }
function shot0(t) { // 0秒＝サムネ：夜中、ポテトチップスの袋へ伸びた手の中に、ナッツがザラッと現れる
  reset(); lift(0); sitSofa(1, 0.6); say(CLOCK, t, -1, -1.0, 1.9, -2.9, 0.42);
  if (t > TP) { palmNuts(); const k = easeOut(clamp((t - TP) / 0.25)); PALM.scale.setScalar(Math.max(0.01, k) * 1.4); say(zara, t, TP, 0.6, 1.25, -1.4, 0.42); if (t < TP + 0.6) spark.set(clamp((t - TP) / 0.6)); el.flash.style.opacity = t < TP + 0.08 ? 0.2 : 0; }
  nCam(ease(clamp(t / 3)) * 0.4); return S;
}
function sKatamaru(t, d) { // 袋を開けかけた会社員が、手のひらを見て固まる
  reset(); lift(240); sitSofa(1, 1); palmNuts(); PALM.scale.setScalar(1.4); if (t > d * 0.45) say(katamaru, t, d * 0.45, 0.2, 1.95, -2.2, 0.34);
  look(1.2, 1.8, 1.4, 0.1, 1.1, -1.8, 50); return S;
}
function sDay1(t, d) { // 1日目。おやつのポテチを、ナッツひとつかみに替える
  reset(); lift(240); sitSofa(0, 0.3); BAG.visible = t < d * 0.4; BOWL.visible = t >= d * 0.4; BOWL.position.set(0.25, 0.435, -1.15); BOWLN.visible = BOWL.visible; BOWLN.position.set(0.25, 0.47, -1.15);
  if (t > d * 0.45) say(hitotsukami, t, d * 0.45, 0.1, 1.7, -1.6, 1.0); setHud('毎日 ナッツひとつかみ', '1日目', 1);
  look(1.2, 2.0, 1.9, 0.1, 1.0, -1.6, 50); return S;
}
function sWeek1(t, d) { // 1週間後。ポリポリかむうちに、夜食の量が減る
  reset(); lift(240); sitSofa(0.4, 0.2); BAG.visible = false; BOWL.visible = true; BOWL.position.set(0.25, 0.435, -1.15); BOWLN.visible = true; BOWLN.position.set(0.25, 0.47, -1.15); BOWLN.scale.setScalar(Math.max(0.3, 1 - t / d * 0.6)); ME.userData.head.rotation.x = Math.sin(t * 8) * 0.05;
  say(pori, t, 0.2, -0.4, 1.95, -1.9, 0.5); if (t > d * 0.5) say(yashoku, t, d * 0.5, 0.5, 1.65, -1.6, 0.7); setHud('毎日 ナッツひとつかみ', '1週間後', 1);
  look(1.2, 2.0, 1.9, 0.1, 1.0, -1.6, 50); return S;
}
function sShelf(t, d) { // 2週間後。コンビニのナッツの棚の前で、立ち止まる
  reset(); lift(220); S.background.set('#e8e8e2'); hemi.intensity = 1.35; CLOCK.visible = false; const k = clamp(t / (d * 0.5)); ME2.visible = true; ME2.position.set(BX - 2.4 + 2.4 * ease(k), 0, -0.9); ME2.rotation.y = k < 1 ? Math.PI / 2 : Math.PI;
  if (k < 1) { const ph = t * 7; ME2.userData.legs[0].rotation.x = Math.sin(ph) * 0.45; ME2.userData.legs[1].rotation.x = -Math.sin(ph) * 0.45; } else say(tachidomaru, t, d * 0.5, BX + 0.6, 2.3, -1.0, 0.7);
  setHud('毎日 ナッツひとつかみ', '2週間後', 1); look(BX + 1.6, 1.8, 2.8, BX, 1.3, -1.6, 50); return S;
}
function sHonto(t, d) { // でも、ナッツで、本当に何か変わるのか
  reset(); lift(240); sitSofa(1, 1); palmNuts(); PALM.scale.setScalar(1.4); if (t > 0.3) say(honto, t, 0.3, 0.1, 1.75, -2.0, 1.05); look(1.2, 1.8, 1.4, 0.1, 1.1, -1.8, 50); return S;
}
function dataBg() { S.background.set('#242a3a'); S.fog.color.set('#242a3a'); hemi.intensity = 1.2; }
function sStudy(t, d) { // アメリカの大人、約12万人を、最長30年追いかけた研究がある（2013年）
  reset(); lift(160); dataBg(); CLOCK.visible = false; CROWD.set(clamp((t - 0.1) / 1.6), t);
  setTop('アメリカの大人を最長30年追跡', '約' + Math.round(12 * easeOut(clamp((t - 0.3) / 1.4))) + '万人', fade(t, 0.3, d, 0.25), BLUE); setHud('観察研究', '2013年', 1);
  const u = ease(clamp(t / d)); look(DX + lerp(0.6, 0, u), lerp(5.2, 4.6, u), lerp(7.5, 6.6, u), DX, 0.6, -5.5, 50); return S;
}
function pedCam() { look(DX + 40, 1.6, 8.6, DX + 40, 1.1, 0, 50); }
function sNiju(t, d) { // ナッツを週7回以上食べる人は／ほとんど食べない人より、亡くなるリスクが20%低かった
  reset(); lift(330); dataBg(); CLOCK.visible = false; PA.set(0, 2.0, { color: '#8a92a2', val: '1', t: (t - 0.2) / 0.5 }); const k = t > d * 0.3; PA.set(1, 1.6, { color: '#c8925a', val: k ? '0.80' : null, show: k, t: (t - d * 0.3) / 0.6 });
  if (t > d * 0.6) say(niju, t, d * 0.6, DX + 40 + 1.2, 2.45, 0.3, 0.65);
  setHud('亡くなるリスク（ほとんど食べない人＝1）', '観察研究', 1); if (t > d * 0.6) setTop('ナッツを週7回以上食べる人', '20%低い', fade(t, d * 0.6, d, 0.25), GREEN); pedCam(); return S;
}
function sGan(t, d) { // がん、心臓の病気、呼吸の病気で亡くなる人も、少なかった
  reset(); lift(330); dataBg(); CLOCK.visible = false; PA.set(0, 2.0, { color: '#8a92a2' }); PA.set(1, 1.6, { color: '#c8925a' }); if (t > 0.3) say(gan, t, 0.3, DX + 40, 2.75, 0.3, 1.45);
  setHud('ナッツをよく食べる人', '観察研究', 1); pedCam(); return S;
}
function sDrawer(t, d) { // 1か月後。会社員の机の引き出しが、ナッツの小袋でいっぱいになる
  reset(); lift(260); S.background.set('#2e2a3a'); hemi.intensity = 1.2; CLOCK.visible = false; SMALL.forEach((b, i) => b.visible = t > 0.2 + i * (d * 0.5 / 24));
  if (t > d * 0.55) say(ippai, t, d * 0.55, CX, 1.65, 0.3, 1.3); say(chuui, t, 0.4, CX, 2.0, 0.3, 1.6); setHud('毎日 ナッツひとつかみ', '1か月後', 1);
  look(CX, 2.6, 4.8, CX, 1.45, 0, 50); return S;
}
function sKekka(t, d) { // 結果：週7回のナッツで、亡くなるリスクは20%低かった
  reset(); lift(330); dataBg(); CLOCK.visible = false; PA.set(0, 2.0, { color: '#8a92a2', val: '1' }); PA.set(1, 1.6, { color: '#c8925a', val: '0.80' }); say(niju, t, -1, DX + 40 + 1.2, 2.45, 0.3, 0.65);
  setTop('結果：週7回のナッツで 亡くなるリスク', '20%低い', fade(t, 0.3, d, 0.25), GOLD); setHud('観察研究', 'NEJM 2013', 1); pedCam(); return S;
}
function sGohoubi(t, d) { // 夜中の罪悪感のおやつは、手のひら1杯で、ごほうびに変わった
  reset(); lift(240); sitSofa(1, 0.6); palmNuts(); PALM.scale.setScalar(1.4); BAG.visible = false; say(CLOCK, t, -1, -1.0, 1.9, -2.9, 0.42); if (t > d * 0.5) say(gohoubi, t, d * 0.5, 0.1, 1.75, -2.0, 1.0);
  look(1.2, 1.8, 1.4, 0.1, 1.1, -1.8, 50); return S;
}
function sAsk(t) { reset(); lift(150); sitSofa(1, 0.6); palmNuts(); PALM.scale.setScalar(1.4); BAG.visible = false; nCam(0.4); return S; }

const NARR = {
  '袋': 'ふくろ', '開けかけた': 'あけかけた', '会社員': 'かいしゃいん', '手のひら': 'てのひら', '見て': 'みて', '固まる': 'かたまる', '1日目': 'いちにちめ', '替える': 'かえる', '1週間後': 'いっしゅうかんご',
  '夜食': 'やしょく', '量': 'りょう', '減る': 'へる', '2週間後': 'にしゅうかんご', '棚': 'たな', '前': 'まえ', '立ち止まる': 'たちどまる', '本当に': 'ほんとうに', '何か': 'なにか', '変わる': 'かわる',
  '大人': 'おとな', '約12万人': 'やくじゅうにまんにん', '最長30年': 'さいちょうさんじゅうねん', '追いかけた': 'おいかけた', '研究': 'けんきゅう', '週7回以上': 'しゅうななかいいじょう', '食べる': 'たべる', '人': 'ひと',
  '食べない': 'たべない', '亡くなる': 'なくなる', '20%': 'にじゅっパーセント', '低かった': 'ひくかった', '心臓': 'しんぞう', '病気': 'びょうき', '呼吸': 'こきゅう', '少なかった': 'すくなかった', '1か月後': 'いっかげつご',
  '机': 'つくえ', '引き出し': 'ひきだし', '小袋': 'こぶくろ', '結果：': '結果、', '結果': 'けっか', '週7回': 'しゅうななかい', '夜中': 'よなか', '罪悪感': 'ざいあくかん', '1杯': 'いっぱい', '何': 'なに', '食べてる': 'たべてる',
};
const P = planTimes([
  ['袋を開けかけた会社員が、<br>手のひらを見て固まる。', sKatamaru],
  ['1日目。おやつのポテチを、<br>ナッツひとつかみに替える。', sDay1],
  ['1週間後。ポリポリかむうちに、<br>夜食の量が減る。', sWeek1],
  ['2週間後。コンビニの<br>ナッツの棚の前で、立ち止まる。', sShelf],
  ['でも、ナッツで、<br>本当に何か変わるのか。', sHonto],
  ['アメリカの大人、約12万人を、<br>最長30年追いかけた研究がある。', sStudy],
  ['ナッツを週7回以上食べる人は、', (t, d) => sNiju(t, d + 3.6)],
  ['ほとんど食べない人より、<br>亡くなるリスクが20%低かった。', (t, d) => sNiju(t + 3.6, d + 3.6)],
  ['がん、心臓の病気、<br>呼吸の病気で', (t, d) => sGan(t, 2 * d)],
  ['亡くなる人も、少なかった。', (t, d) => sGan(t + d, 2 * d)],
  ['1か月後。会社員の机の引き出しが、', (t, d) => sDrawer(t, 2 * d)],
  ['ナッツの小袋で<br>いっぱいになる。', (t, d) => sDrawer(t + d, 2 * d)],
  ['結果：週7回のナッツで、', (t, d) => sKekka(t, 2 * d)],
  ['亡くなるリスクは<br>20%低かった。', (t, d) => sKekka(t + d, 2 * d)],
  ['夜中の罪悪感のおやつは、', (t, d) => sGohoubi(t, 2 * d)],
  ['手のひら1杯で、<br>ごほうびに変わった。', (t, d) => sGohoubi(t + d, 2 * d)],
  ['おやつ、何食べてる？', sAsk],
], { shot0, endCard, start: 3.2, end: 61.6, narr: NARR });

runStory({
  shots: P.shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0817',
    v2: true,
    tt: 'main',
    hookLine: '夜中、ポテトチップスの袋へ伸びた手の中に、ナッツがザラッと現れる。',
    series: '人体の限界',
    hookType: 'H4',
    cat: '体・健康',
    title: 'もしも1か月、毎日ナッツをひとつかみ食べたら？',
    titleHtml: 'もしも1か月、<br>毎日ナッツを<br>ひとつかみ<br>食べたら？',
    mood: 'hopeful', seed: 817, hits: [TP, P.at(7, 0.1)], risers: [P.at(4)], impacts: [P.at(7, 0.6), P.at(11, 0.2)],
    sfx: [[0.05, 'whoosh'], [TP, 'skitter'], [P.at(2, 0.3), 'bubble'], [P.at(4, 0.3), 'meter', 0.3]],
    narr: NARR,
    ask: 'おやつ、何食べてる？',
    caption: 'もしも1か月、毎日ナッツをひとつかみ食べたら？\n\n夜中、ポテトチップスの袋へ伸びた手の中に、ナッツがザラッと現れる。\n1日目。おやつのポテチを、ナッツひとつかみに替える。\n1週間後。ポリポリかむうちに、夜食の量が減る。\n2週間後。コンビニのナッツの棚の前で、立ち止まる。\n\nアメリカの大人、約12万人を最長30年追いかけた研究（2013年）。\nナッツを週7回以上食べる人は、ほとんど食べない人より、亡くなるリスクが20%低かった。\nがん、心臓の病気、呼吸の病気で亡くなる人も、少なかった。\n\n結果：週7回のナッツで、亡くなるリスクは20%低かった。\n夜中の罪悪感のおやつは、手のひら1杯で、ごほうびに変わった。\n\n夜中にお菓子が止まらない友だちに送って。これに替えて。\n\nおやつ、何食べてる？ コメントで教えて。\n\n※観察研究です。ナッツアレルギーの人は食べないで。味つきのものは塩分に注意。\n出典：Bao Y ほか N Engl J Med 2013;369:2001-2011（Nurses\' Health Study・Health Professionals Follow-up Study 計118,962人。研究資金の一部はナッツの業界団体）\n※人物・商品は架空です',
    hashtags: ['もしもラボ', 'もしも', 'ナッツ', 'おやつ', '人体の限界'],
    endStats: [['追いかけた人数', '約12万人', 'アメリカ・最長30年'], ['週7回以上ナッツの 亡くなるリスク', '20%低い', 'ほとんど食べない人と比べて'], ['がん・心臓・呼吸の病気', 'も少ない', '観察研究']],
    sources: '出典：Bao Y ほか N Engl J Med 2013<br>（観察研究・資金の一部はナッツの業界団体）<br>※人物・商品は架空です',
  },
});
