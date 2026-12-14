import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも会社から、氷河期世代が一斉に消えたら？（台本 S243・リアル版）
// 背景 engine/real/0825/scenes.py（朝のオフィス・夕方のオフィス・忘年会の座敷）、人物と書類の山 sprites.py

const GOLD = '#ffd27a', RED = '#ff6a6a', BLUE = '#8fc8ff';
const DIR = '../assets/real0825/';
const BG = ['officeF', 'officeD', 'party'];
const SP = ['b_stand', 'b_nod', 'g_stand', 'y_stand', 'y_shock', 'y_busy1', 'y_busy2', 'y_look', 't_stand', 't_stress', 't_toast1', 't_toast2', 'prop_papers', 'prop_papers2'];

makeGfx({
  bubs: { e: ['えっ、課長は？', '#fff', '#d01c28'], warikui: ['ずっと 割を食ってきた', '#fff', '#464c5c'], q1: ['これ、誰に聞けば？', '#2a1a00', '#fff'], q2: ['決裁は？', '#2a1a00', '#fff'],
    q3: ['取引先は？', '#2a1a00', '#fff'], bucho: ['今日から 部長…？', '#fff', '#d01c28'], dore: ['何人 消えた？', '#fff', '#464c5c'], kanpai: ['かんぱーい！', '#2a1a00', '#ffd27a'], sasaeru: ['いちばん大勢で 支える世代', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .ages{position:absolute;left:80px;right:80px;top:300px;height:740px;opacity:0}
#gfx .ages .col{position:absolute;bottom:90px;width:190px;border-radius:18px 18px 0 0;background:#7a8090;box-shadow:0 12px 26px rgba(0,0,0,.35)}
#gfx .ages .col.hi{background:#ff8a5a}
#gfx .ages .col.ghost{background:transparent;border:5px dashed rgba(255,255,255,.7);box-shadow:none}
#gfx .ages .lab{position:absolute;bottom:20px;width:230px;margin-left:-20px;text-align:center;color:#fff;font-size:38px;font-weight:900}
#gfx .ages .val{position:absolute;width:230px;margin-left:-20px;text-align:center;color:#fff;font-size:46px;font-weight:900;text-shadow:0 3px 10px rgba(0,0,0,.6)}
`,
  html: `<div class="ages" id="ages"></div>`,
  ids: ['ages'],
});
const AGES = [['25〜34歳', 1150], ['35〜44歳', 1250], ['45〜54歳', 1606], ['55〜64歳', 1299]];
const COLS = AGES.map(([l, v], i) => {
  const x = 10 + i * 230;
  const c = document.createElement('div'); c.className = 'col' + (i === 2 ? ' hi' : ''); c.style.left = x + 'px';
  const b = document.createElement('div'); b.className = 'lab'; b.style.left = x + 'px'; b.textContent = l;
  const n = document.createElement('div'); n.className = 'val'; n.style.left = x + 'px';
  $g('ages').append(c, b, n); return { c, n, v, x };
});
const GHOST = document.createElement('div'); GHOST.className = 'col ghost'; GHOST.style.left = (10 + 230) + 'px'; $g('ages').appendChild(GHOST);
const GV = document.createElement('div'); GV.className = 'val'; GV.style.left = (10 + 230) + 'px'; GV.style.color = '#ffd27a'; GV.style.fontSize = '30px'; $g('ages').appendChild(GV);
function ages(t, show, ghost = 0) { // show＝何本目まで、ghost＝10年前の35〜44歳の点線
  $g('ages').style.opacity = 1;
  const H = 560 / 1606;
  COLS.forEach((o, i) => {
    const k = i < show ? easeOut(clamp((t - 0.1 * i) / 0.7)) : 0;
    o.c.style.height = (o.v * H * k) + 'px'; o.c.style.opacity = i < show ? 1 : 0;
    o.n.style.bottom = (90 + o.v * H * k + 8) + 'px'; o.n.textContent = i < show ? o.v.toLocaleString() + '万' : '';
  });
  GHOST.style.height = (1510 * H) + 'px'; GHOST.style.opacity = ghost; GV.style.bottom = (90 + 1510 * H + 8) + 'px'; GV.textContent = ghost ? '10年前1,510万' : ''; GV.style.opacity = ghost;
}

// ---------- 置き場所 ----------
const TP = 0.35;
const BOSS = { b: [250, 1640, 830], g: [830, 1640, 800] };
const Y0 = { x: 540, y: 1560, h: 740 };
function bosses(t, gone) { // gone＝消えた時刻（その前は立っている）
  for (const [n, [x, y, h]] of Object.entries(BOSS)) {
    if (gone != null && t > gone + 0.25) continue;
    const k = gone != null && t > gone ? (t - gone) / 0.25 : 0;
    chr(n === 'b' ? 'b_stand' : 'g_stand', { x, y, h, op: 1 - k, sx: 1 - k * 0.6, sy: 1 + k * 0.4 });
  }
}
function papers(t, fall) { chr(fall != null && t > fall ? 'prop_papers2' : 'prop_papers', Object.assign({ x: 690, y: 1190, h: 640 }, fall != null && t > fall ? hop(t, fall, 0.3, 20) : {})); }
function shot0(t) {
  shot('officeF', t, 3.0, 1.04, 1.07, 0, 0, 0.1, 0.12);
  bosses(t, TP);
  papers(t, TP + 0.25);
  chr(t < TP ? 'y_stand' : 'y_shock', Object.assign({ sy: breathe(t) }, Y0, t >= TP ? hop(t, TP, 0.3, 25) : {}));
  el.flash.style.opacity = t > TP && t < TP + 0.08 ? 0.3 : 0;
  return S;
}
function sHoreru(t, d) {  // 20代の社員が顔を上げる。決裁待ちの書類の山が、ドサッと崩れる
  shot('officeF', t, d, 1.07, 1.12, 0, 0, 0.12, 0.15);
  papers(t, d * 0.45);
  chr(t < d * 0.45 ? 'y_look' : 'y_shock', Object.assign({ sy: breathe(t) }, Y0));
  bub('e', 540, 760, t, 0.2);
  return S;
}
function sHonne(t, d) {   // ネットの本音から。氷河期世代は、ずっと割を食ってきた
  shot('officeD', t, d, 1.0, 1.05);
  bosses(t, null);
  bub('warikui', 540, 760, t, 0.4);
  return S;
}
function sDay1(t, d) {    // 1日目。誰に聞けばいいか分からない質問が、20代に集まる
  shot('officeF', t, d, 1.0, 1.06, 0, 0, 0, 0.05);
  chr(frames(t, ['y_busy1', 'y_busy2'], 0.3), { x: 540, y: 1700, h: 900, sy: breathe(t) });
  bub('q1', 300, 700, t, 0.3); bub('q2', 790, 640, t, 0.9); bub('q3', 560, 520, t, 1.5);
  setHud('氷河期世代が消えて', '1日目', 1);
  return S;
}
function sWeek1(t, d) {   // 1週間後。30代が、いきなり部長の仕事を任される
  shot('officeD', t, d, 1.0, 1.06, 0, 0, 0, 0.05);
  chr(t < d * 0.35 ? 't_stand' : 't_stress', Object.assign({ x: 540, y: 1700, h: 900, sy: breathe(t) }, hop(t, d * 0.35, 0.3, 25)));
  bub('bucho', 540, 700, t, d * 0.35);
  setHud('氷河期世代が消えて', '1週間後', 1);
  return S;
}
function sDore(t, d) {    // でも、消えたのは、どれくらいの人数なのか
  shot('officeF', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d)));
  chr('y_look', Object.assign({ sy: breathe(t) }, Y0));
  bub('dore', 540, 760, t, 0.3);
  return S;
}
function sTotal(t, d) {   // 日本で働く人は、6,828万人
  shot('officeF', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  setTop('日本で働く人（2025年）', Math.round(6828 * easeOut(clamp((t - 0.2) / 1.4))).toLocaleString() + '万人', fade(t, 0.2, d, 0.25), BLUE);
  setHud('総務省 労働力調査', '2025年', 1);
  return S;
}
function sAges(t, d) {    // 年代でいちばん多いのは、45〜54歳。1,606万人 ／ 就職氷河期に社会に出た世代が、ちょうど今この年代
  shot('officeF', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  ages(t, 4);
  setHud('働く人の数（2025年）', '年代別', 1);
  if (t > d * 0.3) setTop('いちばん多いのは 45〜54歳', '1,606万人', fade(t, d * 0.3, d, 0.25), '#ff8a5a');
  return S;
}
function sShita(t, d) {   // その下の35〜44歳は1,250万人。10年前の35〜44歳より、260万人少ない
  shot('officeF', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  ages(9, 4, clamp((t - d * 0.4) / 0.4));
  setHud('35〜44歳', '2015年 → 2025年', 1);
  if (t > d * 0.5) setTop('10年前の35〜44歳より', '260万人 少ない', fade(t, d * 0.5, d, 0.25), RED);
  return S;
}
function sBonen(t, d) {   // 1か月後。会社の忘年会で、乾杯のあいさつをするのが32歳になる
  shot('party', t, d, 1.0, 1.05, 0, 0, 0, 0.05);
  chr(t < d * 0.45 ? 't_toast1' : 't_toast2', Object.assign({ x: 470, y: 1720, h: 1000, sy: breathe(t) }, hop(t, d * 0.45, 0.35, 30)));
  chr('y_look', { x: 880, y: 1600, h: 820, sy: breathe(t + 0.5) });
  if (t > d * 0.45) bub('kanpai', 470, 700, t, d * 0.45);
  setHud('氷河期世代が消えて', '1か月後', 1);
  return S;
}
function sKekka(t, d) {   // 結果：氷河期世代が消えたら、日本で働く人の4人に1人近くが、一晩でいなくなった
  shot('officeF', t, d, 1.0, 1.06, 0, 0, 0, 0.05);
  papers(9, 0);
  chr('y_shock', Object.assign({ sy: breathe(t) }, Y0));
  setTop('結果：45〜54歳が消えると 働く人の', '4人に1人近く', fade(t, 0.3, d, 0.25), GOLD);
  setHud('1,606万÷6,828万＝23.5%', '単純計算', 1);
  return S;
}
function sSasaeru(t, d) { // 就職で冷たくされた世代は、いつの間にか、日本の会社をいちばん大勢で支える世代になっていた
  shot('officeD', t, d, 1.0, 1.08);
  bosses(t, null);
  if (t > d * 0.5) bub('sasaeru', 540, 760, t, d * 0.5);
  return S;
}
function sAsk(t, d) { shot('officeF', t, d, 1.07, 1.1, 0, 0, 0.12, 0.14); papers(9, 0); chr('y_shock', Object.assign({ sy: breathe(t) }, Y0)); return S; }

const NARR = {
  '20代': 'にじゅうだい', '社員': 'しゃいん', '顔を上げる': 'かおをあげる', '決裁待ち': 'けっさいまち', '書類': 'しょるい', '山': 'やま', '崩れる': 'くずれる', '本音': 'ほんね', '氷河期世代': 'ひょうがきせだい',
  '割を食ってきた': 'わりをくってきた', '1日目': 'いちにちめ', '誰': 'だれ', '聞けば': 'きけば', '分からない': 'わからない', '質問': 'しつもん', '集まる': 'あつまる', '1週間後': 'いっしゅうかんご', '30代': 'さんじゅうだい',
  '部長': 'ぶちょう', '仕事': 'しごと', '任される': 'まかされる', '消えた': 'きえた', '人数': 'にんずう', '日本': 'にほん', '働く': 'はたらく', '人': 'ひと', '6,828万人': 'ろくせんはっぴゃくにじゅうはちまんにん',
  '年代': 'ねんだい', '多い': 'おおい', '45〜54歳': 'よんじゅうごから、ごじゅうよんさい', '1,606万人': 'せんろっぴゃくろくまんにん', '就職': 'しゅうしょく', '社会': 'しゃかい', '出た': 'でた', '世代': 'せだい', '今': 'いま',
  '下': 'した', '35〜44歳': 'さんじゅうごから、よんじゅうよんさい', '1,250万人': 'せんにひゃくごじゅうまんにん', '10年前': 'じゅうねんまえ', '260万人': 'にひゃくろくじゅうまんにん', '少ない': 'すくない', '1か月後': 'いっかげつご',
  '会社': 'かいしゃ', '忘年会': 'ぼうねんかい', '乾杯': 'かんぱい', '32歳': 'さんじゅうにさい', '結果：': '結果、', '結果': 'けっか', '4人に1人近く': 'よにんにひとりちかく', '一晩': 'ひとばん', '冷たく': 'つめたく',
  '間': 'ま', '大勢': 'おおぜい', '支える': 'ささえる', '職場': 'しょくば', '何歳': 'なんさい',
};
const P = planTimes([
  ['20代の社員が顔を上げる。', (t, d) => sHoreru(t, 2 * d)],
  ['決裁待ちの書類の山が、<br>ドサッと崩れる。', (t, d) => sHoreru(t + d, 2 * d)],
  ['ネットの本音から。', (t, d) => sHonne(t, 2 * d)],
  ['氷河期世代は、<br>ずっと割を食ってきた。', (t, d) => sHonne(t + d, 2 * d)],
  ['1日目。誰に聞けばいいか<br>分からない質問が、20代に集まる。', sDay1],
  ['1週間後。30代が、いきなり<br>部長の仕事を任される。', sWeek1],
  ['でも、消えたのは、<br>どれくらいの人数なのか。', sDore],
  ['日本で働く人は、6,828万人。', sTotal],
  ['年代でいちばん多いのは、<br>45〜54歳。1,606万人。', (t, d) => sAges(t, 2 * d)],
  ['就職氷河期に社会に出た世代が、<br>ちょうど今この年代。', (t, d) => sAges(t + d, 2 * d)],
  ['その下の35〜44歳は1,250万人。', (t, d) => sShita(t, 2 * d)],
  ['10年前の35〜44歳より、<br>260万人少ない。', (t, d) => sShita(t + d, 2 * d)],
  ['1か月後。会社の忘年会で、', (t, d) => sBonen(t, 2 * d)],
  ['乾杯のあいさつをするのが<br>32歳になる。', (t, d) => sBonen(t + d, 2 * d)],
  ['結果：氷河期世代が消えたら、<br>日本で働く人の4人に1人近くが、', (t, d) => sKekka(t, 2 * d)],
  ['一晩でいなくなった。', (t, d) => sKekka(t + d, 2 * d)],
  ['就職で冷たくされた世代は、<br>いつの間にか、', (t, d) => sSasaeru(t, 2 * d)],
  ['日本の会社をいちばん大勢で<br>支える世代になっていた。', (t, d) => sSasaeru(t + d, 2 * d)],
  ['あなたの職場、いちばん<br>多いのは何歳くらい？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0825',
    v2: true,
    hookLine: '朝のオフィスで、課長と係長の席のイスだけが、一斉にクルッと空になる。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '社会',
    title: 'もしも会社から、氷河期世代が一斉に消えたら？',
    titleHtml: 'もしも会社から、<br>氷河期世代が<br>一斉に<br>消えたら？',
    mood: 'tension', seed: 825, hits: [TP, P.at(8, 0.3)], risers: [P.at(6)], impacts: [P.at(7, 0.4), P.at(8, 0.8), P.at(11, 0.5), P.at(14, 0.6)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [TP + 0.25, 'skitter'], [P.at(4, 0.3), 'alarm'], [P.at(6, 0.3), 'meter', 0.4]],
    narr: NARR,
    ask: 'あなたの職場、いちばん多いのは何歳くらい？',
    caption: 'もしも会社から、氷河期世代が一斉に消えたら？\n\n朝のオフィスで、課長と係長の席が、一斉に空になる。\n20代の社員が顔を上げる。決裁待ちの書類の山が、ドサッと崩れる。\nネットの本音から。氷河期世代は、ずっと割を食ってきた。\n1日目。誰に聞けばいいか分からない質問が、20代に集まる。\n1週間後。30代が、いきなり部長の仕事を任される。\n\n日本で働く人は、6,828万人（2025年）。\n年代でいちばん多いのは、45〜54歳。1,606万人。就職氷河期に社会に出た世代が、ちょうど今この年代。\nその下の35〜44歳は1,250万人。10年前の35〜44歳より、260万人少ない。\n\n結果：氷河期世代が消えたら、日本で働く人の4人に1人近くが、一晩でいなくなった（45〜54歳で単純計算）。\n就職で冷たくされた世代は、いつの間にか、日本の会社をいちばん大勢で支える世代になっていた。\n\n職場の40代50代の先輩に送って。いつもありがとうの代わりに。\n\nあなたの職場、いちばん多いのは何歳くらい？ コメントで教えて。\n\n※もしもの話です。45〜54歳は氷河期世代とぴったり同じではありません。4人に1人近く は 1,606万÷6,828万＝23.5% の単純計算。人物・会社は架空です\n出典：総務省統計局 労働力調査（基本集計）2025年平均 年齢階級別就業者数（就業者6,828万人・25〜34歳1,150万人・35〜44歳1,250万人・45〜54歳1,606万人・55〜64歳1,299万人、2015年の35〜44歳1,510万人）',
    hashtags: ['もしもラボ', 'もしも', '氷河期世代', '会社員', '大人の本音'],
    endStats: [['いちばん多い年代 45〜54歳', '1,606万人', '労働力調査 2025年'], ['35〜44歳は10年前より', '260万人 少ない', '1,510万→1,250万'], ['働く人の', '4人に1人近く', '45〜54歳・単純計算']],
    sources: '出典：総務省統計局 労働力調査（基本集計）2025年平均<br>※人物・会社は架空です',
  },
}));
