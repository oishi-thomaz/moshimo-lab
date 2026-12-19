import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも日本中の子どもが、ひとりっ子になったら？（台本 S267・リアル版）
// 背景 engine/real/0846/scenes.py（運動会の芝生とレジャーシート・リビング・公園）、人物 sprites.py（子どもたち・ママ）
// ひとりっ子の家・きょうだいの多い家・子どものいない家のどれも笑わない。ワガママかどうかは言い切らない

const GOLD = '#ffd27a', RED = '#ff8a7a', GREEN = '#7ff0a0', BLUE = '#9cc8ff';
const DIR = '../assets/real0846/';
const BG = ['undokai', 'living', 'bench'];
const SP = ['a_stand', 'a_think', 'a_happy', 'k1_sit', 'k1_grab', 'k1_alone', 'k1_toy', 'k1_run1', 'k1_run2', 'k1_happy', 'k2_sit', 'k3_sit', 'k3_run1', 'k3_run2', 'k4_sit', 'k5_sit', 'k6_sit'];
const SRC = '出生動向基本調査（結婚して15〜19年の夫婦）';

makeGfx({
  bubs: { kyoton: ['…あれ？', '#fff', '#464c5c'], karaage: ['唐揚げ ちょうだい！', '#2a1a00', '#ffd27a'], toy: ['ぜんぶ ぼくの', '#2a1a00', '#ffd27a'],
    nani: ['ひとりっ子の家って 今どれくらい？', '#fff', '#464c5c'], asobo: ['あそぼ！', '#2a1a00', '#ffd27a'], wa: ['ワガママ？', '#fff', '#c84a4a'] },
  css: `
#gfx .bars{position:absolute;left:80px;right:80px;top:330px;opacity:0;color:#fff;font-weight:900}
#gfx .bars .row{position:relative;height:150px;margin-bottom:24px}
#gfx .bars .lab{font-size:44px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .bars .bar{position:absolute;left:0;top:60px;height:80px;border-radius:0 18px 18px 0;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .bars .val{position:absolute;top:62px;font-size:60px;white-space:nowrap;text-shadow:0 3px 12px rgba(0,0,0,.6)}
#gfx .two{position:absolute;left:50%;top:340px;width:940px;margin-left:-470px;display:flex;justify-content:space-around;opacity:0;color:#fff;font-weight:900;text-align:center}
#gfx .two div{width:420px}
#gfx .two b{display:block;font-size:130px;line-height:1.1;text-shadow:0 4px 14px rgba(0,0,0,.6)}
#gfx .two span{display:block;font-size:46px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .big{position:absolute;left:50%;top:360px;width:900px;margin-left:-450px;text-align:center;color:#fff;font-weight:900;opacity:0}
#gfx .big b{display:block;font-size:140px;line-height:1.1;text-shadow:0 4px 14px rgba(0,0,0,.6)}
#gfx .big span{display:block;font-size:48px;margin-top:12px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
`,
  html: `<div class="bars" id="bars">${[0, 1, 2].map(i => `<div class="row" id="r${i}"><div class="lab"></div><div class="bar"></div><div class="val"></div></div>`).join('')}</div>
<div class="two" id="two"><div id="t0"><span>理想の 子どもの数</span><b style="color:${GOLD}">2.25人</b></div><div id="t1"><span>実際の 子どもの数</span><b style="color:${BLUE}">1.90人</b></div></div>
<div class="big" id="big"><b id="bigB"></b><span id="bigS"></span></div>`,
  ids: ['bars', 'two', 'big'],
});
function bars(t, rows) {
  $g('bars').style.opacity = fade(t, 0.05, 99, 0.25);
  rows.forEach(([lab, v, col, txt], i) => {
    const r = $g('r' + i); r.style.display = 'block';
    const u = easeOut(clamp((t - 0.15 - i * 0.3) / 0.8));
    const w = 20 + v / 60 * 640 * u;
    r.children[0].textContent = lab; r.children[1].style.width = w + 'px'; r.children[1].style.background = col;
    r.children[2].style.left = Math.min(w + 16, 760) + 'px'; r.children[2].textContent = u > 0.95 ? txt : '';
  });
  for (let i = rows.length; i < 3; i++) $g('r' + i).style.display = 'none';
}

// ---------- 置き場所（運動会のシート3枚。座った子の足もとの基準は おしりの下） ----------
const KH = 820;
// [名前, x, y, 消える秒（null は残る）, flip]
const KIDS = [
  ['k5_sit', 70, 1370, 0.22, false], ['k4_sit', 190, 1390, null, true],
  ['k2_sit', 430, 1370, 0.34, true], ['k1_grab', 560, 1400, null, false], ['k3_sit', 680, 1370, 0.46, false],
  ['k6_sit', 910, 1390, null, false], ['k2_sit', 1030, 1370, 0.58, false],
];
function sheets(t, t0 = 0, alone = 'k1_alone') {
  for (const [nm, x, y, tp, flip] of KIDS) {
    const gone = tp != null && t >= t0 + tp;
    if (tp != null && gone) {
      const u = clamp((t - t0 - tp) / 0.18);
      if (u < 1) chr(nm, { x, y, h: KH, flip, sx: 1 + u * 0.4, sy: 1 - u, op: 1 - u });
      continue;
    }
    const name = nm === 'k1_grab' && t >= t0 + 0.5 ? alone : nm;
    chr(name, { x, y, h: KH, flip, sy: breathe(t + x * 0.01) });
  }
}
function shot0(t) {
  shot('undokai', t, 3.0, 1.1, 1.12, 0, 0, 1, 1);
  sheets(t, 0);
  el.flash.style.opacity = t > 0.22 && t < 0.28 ? 0.2 : 0;
  return S;
}
function sAlone(t, d) {       // 唐揚げの取り合いをしていたはずの男の子が、ひとりでお弁当を抱えたまま、きょとんとする
  shot('undokai', t, d, 1.08, 1.2, 0, 0, 0.35, 0.45);
  sheets(t, -9);
  bub('kyoton', 560, 800, t, d * 0.25);
  return S;
}
function sNet(t, d) {         // ネットの本音から。ひとりっ子はワガママ って、本当？
  shot('undokai', t, d, 1.08, 1.1, 0, 0, 0.4, 0.45, 0.6);
  sheets(t, -9);
  bub('wa', 560, 820, t, 0.3);
  setHud('ネットの本音（ガールズちゃんねる）', '12月', 1);
  return S;
}
function sDay1(t, d) {        // 1日目。おもちゃの取り合いが、日本中の家から消える
  shot('living', t, d, 1.0, 1.05);
  chr('k1_toy', { x: 540, y: 1960, h: 900, sy: breathe(t) });
  bub('toy', 560, 900, t, d * 0.3);
  setHud('日本中の子どもが ひとりっ子', '1日目', 1);
  return S;
}
function sQ(t, d) {           // でも、ひとりっ子の家は、今どれくらいあるのか
  shot('living', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d)));
  chr('a_think', { x: 540, y: 1780, h: 940, sy: breathe(t), dark: lerp(1, 0.7, clamp(t / d)) });
  bub('nani', 540, 760, t, 0.3);
  return S;
}
const DIM = () => shot('undokai', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
const sSurvey = (t, d) => {
  DIM();
  $g('big').style.opacity = fade(t, 0.05, 99, 0.25); $g('bigB').textContent = '15〜19年'; $g('bigS').textContent = '結婚して この年数の夫婦を 国が調べた';
  setHud('出生動向基本調査', '2021年', 1);
  return S;
};
const sBars = (rows, top) => (t, d) => {
  DIM(); bars(t, rows);
  setHud(SRC, '2021年', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.5, d, 0.25), top[2]);
  return S;
};
const ONE = ['子ども 1人', 19.7, GOLD, '19.7%'], TWO = ['子ども 2人', 50.8, BLUE, '50.8%'], TWO0 = ['子ども 2人（前の回）', 54.1, '#8a90a0', '54.1%'];
const sTwo = (k) => (t, d) => {
  DIM();
  $g('two').style.opacity = fade(t, 0.05, 99, 0.25);
  $g('t1').style.opacity = k ? clamp((t - 0.2) / 0.3) : 0.15;
  setHud(SRC, '2021年', 1);
  return S;
};
const sWhy = (t, d) => {
  DIM();
  $g('big').style.opacity = fade(t, 0.05, 99, 0.25); $g('bigB').textContent = '52.6%'; $g('bigS').textContent = '子育てや教育に お金がかかりすぎる';
  setHud('理想の数まで 子どもを持たない理由の1位', '2021年', 1);
  return S;
};
function sMonth(t, d) {       // 1か月後。公園で、ひとりっ子どうしが、きょうだいみたいに遊んでいる
  shot('bench', t, d, 1.0, 1.05);
  const k = (Math.sin(t * 1.6) + 1) / 2;
  chr(frames(t, ['k1_run1', 'k1_run2'], 0.14), { x: lerp(260, 640, k), y: 1740, h: 1000, lift: bob(t, 3.5, 14), flip: Math.cos(t * 1.6) < 0 });
  chr(frames(t + 0.07, ['k3_run1', 'k3_run2'], 0.14), { x: lerp(480, 860, k), y: 1780, h: 1000, lift: bob(t + 0.1, 3.5, 14), flip: Math.cos(t * 1.6) < 0 });
  bub('asobo', 560, 860, t, d * 0.3);
  setHud('日本中の子どもが ひとりっ子', '1か月後', 1);
  return S;
}
function sKekka(t, d) {       // 結果：ひとりっ子の家は、もう5組に1組。めずらしくなかった
  shot('bench', t, d, 1.0, 1.05);
  chr('a_happy', { x: 380, y: 1720, h: 920, sy: breathe(t) });
  chr('k1_happy', { x: 700, y: 1740, h: 920, sy: breathe(t + 0.3) });
  setTop('結果：ひとりっ子の家', '5組に1組', fade(t, 0.3, d, 0.25), GOLD);
  setHud(SRC + ' 19.7%', '2021年', 1);
  return S;
}
function sTwist(t, d) {       // ひとりっ子をつくっていたのは、ワガママじゃなく、家計のため息だった
  shot('living', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.85);
  chr('a_think', { x: 380, y: 1760, h: 940, sy: breathe(t, 0.5) });
  chr('k1_toy', { x: 770, y: 1980, h: 860, sy: breathe(t) });
  return S;
}
function sAsk(t, d) {         // 冒頭に似せる
  shot('undokai', t, d, 1.1, 1.12, 0, 0, 1, 1);
  sheets(t, -9);
  return S;
}

const NARR = {
  '唐揚げ': 'からあげ', '取り合い': 'とりあい', '男の子': 'おとこのこ', 'お弁当': 'おべんとう', '抱えた': 'かかえた', '本音': 'ほんね', 'ひとりっ子': 'ひとりっこ', '本当': 'ほんとう', '1日目': 'いちにちめ',
  '日本中': 'にほんじゅう', '家': 'いえ', '消える': 'きえる', '今': 'いま', '結婚して15〜19年': 'けっこんしてじゅうごからじゅうきゅうねん', '夫婦': 'ふうふ', '国': 'くに', '調べて': 'しらべて',
  '子ども1人': 'こどもひとり', '19.7%': 'じゅうきゅうてんななパーセント', '約5組に1組': 'やくごくみにひとくみ', '子ども2人': 'こどもふたり', '50.8%': 'ごじゅってんはちパーセント', '前の回': 'まえのかい',
  '54.1%': 'ごじゅうよんてんいちパーセント', '理想': 'りそう', '子どもの数': 'こどものかず', '2.25人': 'にてんにじゅうごにん', '実際': 'じっさい', '1.90人': 'いってんきゅうにん', '持たない': 'もたない',
  '理由': 'りゆう', '1位': 'いちい', '子育て': 'こそだて', '教育': 'きょういく', '1か月後': 'いっかげつご', '公園': 'こうえん', '遊んで': 'あそんで', '結果：': '結果、', '結果': 'けっか', '5組に1組': 'ごくみにひとくみ',
  '家計': 'かけい', 'ため息': 'ためいき',
};
const P = planTimes([
  ['唐揚げの取り合いをしていた<br>はずの男の子が、', (t, d) => sAlone(t, 2 * d)],
  ['ひとりでお弁当を抱えたまま、<br>きょとんとする。', (t, d) => sAlone(t + d, 2 * d)],
  ['ネットの本音から。<br>ひとりっ子はワガママ って、', (t, d) => sNet(t, 2 * d)],
  ['本当？（ガールズちゃんねる 12月）', (t, d) => sNet(t + d, 2 * d)],
  ['1日目。おもちゃの取り合いが、<br>日本中の家から消える。', sDay1],
  ['でも、ひとりっ子の家は、<br>今どれくらいあるのか。', sQ],
  ['結婚して15〜19年の夫婦を、', (t, d) => sSurvey(t, 2 * d)],
  ['国が調べている（2021年<br>出生動向基本調査）。', (t, d) => sSurvey(t + d, 2 * d)],
  ['子ども1人の夫婦は、19.7%。<br>約5組に1組。', sBars([ONE], ['子ども1人の夫婦', '約5組に1組', GOLD])],
  ['子ども2人の夫婦は、50.8%。', (t, d) => sBars([ONE, TWO], ['子ども2人の夫婦', '50.8%', BLUE])(t, 2 * d)],
  ['前の回の54.1%から<br>へった。', (t, d) => sBars([ONE, TWO, TWO0], ['前の回の 54.1%から', 'へった', '#fff'])(t + d, 2 * d)],
  ['夫婦が理想とする子どもの数は、<br>2.25人。', sTwo(0)],
  ['でも実際は、1.90人。', sTwo(1)],
  ['理想の数まで持たない理由の1位は、', (t, d) => sWhy(t, 2 * d)],
  ['子育てや教育に<br>お金がかかりすぎるから（52.6%）。', (t, d) => sWhy(t + d, 2 * d)],
  ['1か月後。公園で、ひとりっ子<br>どうしが、', (t, d) => sMonth(t, 2 * d)],
  ['きょうだいみたいに<br>遊んでいる。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：ひとりっ子の家は、<br>もう5組に1組。', (t, d) => sKekka(t, 2 * d)],
  ['めずらしくなかった。', (t, d) => sKekka(t + d, 2 * d)],
  ['ひとりっ子をつくっていたのは、<br>ワガママじゃなく、', (t, d) => sTwist(t, 2 * d)],
  ['家計のため息だった。', (t, d) => sTwist(t + d, 2 * d)],
  ['あなたは、ひとりっ子？<br>きょうだいがいる？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0846',
    v2: true,
    hookLine: '運動会のレジャーシートで、きょうだいの子どもたちがポン、ポンと消えて、どのシートにも子どもが1人ずつ残る。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '男女・家族',
    title: 'もしも日本中の子どもが、ひとりっ子になったら？',
    titleHtml: 'もしも日本中の<br>子どもが、<br>ひとりっ子に<br>なったら？',
    mood: 'emotional', seed: 846, hits: [0.22, P.at(8, 0.3)], risers: [P.at(5)], impacts: [P.at(8, 0.6), P.at(12, 0.5), P.at(14, 0.6), P.at(17, 0.3)],
    sfx: [[0.22, 'poof'], [0.34, 'poof'], [0.46, 'poof'], [0.58, 'poof'], [P.at(2, 0.3), 'whoosh'], [P.at(5, 0.3), 'meter', 0.4]],
    narr: NARR,
    ask: 'あなたは、ひとりっ子？ きょうだいがいる？',
    caption: 'もしも日本中の子どもが、ひとりっ子になったら？\n\n運動会のレジャーシートで、きょうだいの子どもたちがポン、ポンと消えて、どのシートにも子どもが1人ずつ残る。\n唐揚げの取り合いをしていたはずの男の子が、ひとりでお弁当を抱えたまま、きょとんとする。\nネットの本音から。ひとりっ子はワガママ って、本当？（ガールズちゃんねる 12月）\n1日目。おもちゃの取り合いが、日本中の家から消える。\n\n結婚して15〜19年の夫婦を、国が調べている（2021年 出生動向基本調査）。\n子ども1人の夫婦は、19.7%。約5組に1組。\n子ども2人の夫婦は、50.8%。前の回の54.1%からへった。\n夫婦が理想とする子どもの数は、2.25人。でも実際は、1.90人。\n理想の数まで持たない理由の1位は、子育てや教育にお金がかかりすぎるから（52.6%）。\n\n結果：ひとりっ子の家は、もう5組に1組。めずらしくなかった。\nひとりっ子をつくっていたのは、ワガママじゃなく、家計のため息だった。\n\n2人目はまだ？って聞かれてモヤっとしてる友だちに送って。\n\nあなたは、ひとりっ子？ きょうだいがいる？ コメントで教えて。\n\n※もしもの話です。どの家族の形にも良い悪いはありません。人物は架空です\n出典：国立社会保障・人口問題研究所 第16回出生動向基本調査 結果の概要（2021年。結婚持続期間15〜19年の夫婦 子ども1人19.7%・子ども2人50.8%（前回54.1%）・完結出生子ども数1.90人、平均理想子ども数2.25人、理想の数の子どもを持たない理由の最多 子育てや教育にお金がかかりすぎるから52.6%）',
    hashtags: ['もしもラボ', 'もしも', 'ひとりっ子', '子育て', '大人の本音'],
    endStats: [['ひとりっ子の家', '約5組に1組', '19.7%（2021年）'], ['理想と実際の 子どもの数', '2.25人 → 1.90人', '結婚して15〜19年'], ['持たない理由の1位', '52.6%', 'お金がかかりすぎる']],
    sources: '出典：国立社会保障・人口問題研究所 出生動向基本調査（2021年）<br>※人物は架空です',
  },
}));
