import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, shake, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも日本中のパパに、陣痛が来たら？（台本 S262・リアル版）
// 背景 engine/real/0842/scenes.py（産科の廊下・陣痛室・夜のダイニング）、人物 sprites.py（パパ・ママ・パパ友）
// 血やお産の場面そのものは出さない。無痛分娩を すすめる・責める 言い方はしない。病院名は出さない

const GOLD = '#ffd27a', RED = '#ff8a7a', GREEN = '#7ff0a0', BLUE = '#9cc8ff';
const DIR = '../assets/real0842/';
const BG = ['hall', 'room', 'dining'];
const SP = ['p_stand', 'p_sit', 'p_cramp1', 'p_cramp2', 'p_walk1', 'p_walk2', 'p_walk3', 'p_walk4', 'p_think', 'p_phone', 'p_rub', 'p_happy', 'm_talk1', 'm_talk2', 'm_smile', 'f_phone'];

makeGfx({
  bubs: { itai: ['いたたた…！', '#fff', '#c84a4a'], shinko: ['深呼吸 して〜', '#2a1a00', '#ffd27a'], uro: ['まだ？ まだなの？', '#fff', '#c84a4a'],
    nanin: ['何人 生まれてる？', '#fff', '#464c5c'], muts: ['無痛分娩って…', '#2a1a00', '#ffd27a'], sasu: ['さすさす', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .big{position:absolute;left:50%;top:360px;width:900px;margin-left:-450px;text-align:center;color:#fff;font-weight:900;opacity:0}
#gfx .big b{display:block;font-size:130px;line-height:1.1;text-shadow:0 4px 14px rgba(0,0,0,.6)}
#gfx .big span{display:block;font-size:48px;margin-top:12px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .grid{position:absolute;left:50%;top:300px;width:700px;margin-left:-350px;opacity:0}
#gfx .grid .g{display:grid;grid-template-columns:repeat(10,1fr);gap:9px}
#gfx .grid .g i{display:block;height:61px;border-radius:30px 30px 10px 10px;background:#5a5e6a}
#gfx .grid .lg{display:flex;justify-content:center;gap:26px;margin-top:22px;color:#fff;font-size:36px;font-weight:900;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .grid .lg em{font-style:normal;opacity:0}
#gfx .grid .lg em:before{content:"";display:inline-block;width:30px;height:30px;border-radius:15px;margin-right:8px;vertical-align:-4px;background:currentColor}
`,
  html: `<div class="big" id="big"><b id="bigB"></b><span id="bigS"></span></div>
<div class="grid" id="grid"><div class="g" id="gg">${'<i></i>'.repeat(100)}</div><div class="lg"><em id="lg0" style="color:${BLUE}">帝王切開</em><em id="lg1" style="color:${GOLD}">無痛分娩</em><em id="lg2" style="color:${RED}">麻酔なし</em></div></div>`,
  ids: ['big', 'grid'],
});
function big(t, b, s) {
  $g('big').style.opacity = fade(t, 0.05, 99, 0.25);
  $g('bigB').textContent = b; $g('bigS').textContent = s;
}
// 100人のママ：0〜22 帝王切開・23〜36 無痛分娩・37〜99 麻酔なし（stage で色をつける段階）
function grid(t, stage) {
  $g('grid').style.opacity = fade(t, 0.05, 99, 0.25);
  const c = $g('gg').children;
  for (let i = 0; i < 100; i++) {
    const g = i < 23 ? 0 : i < 37 ? 1 : 2;
    const on = g < stage || (g === stage && clamp((t - 0.2) / 1.0) * 100 > (g === 0 ? i : g === 1 ? (i - 23) * 1.6 : (i - 37) * 1.6));
    c[i].style.background = on ? [BLUE, GOLD, RED][g] : '#5a5e6a';
  }
  for (let k = 0; k < 3; k++) $g('lg' + k).style.opacity = k <= stage ? 1 : 0;
}

// ---------- 置き場所 ----------
const TP = 0.4;
const BENCH = { x: 230, y: 1640, h: 740 };
const BED = { x: 650, y: 1520, h: 640, clip: 1160 };
function shot0(t) {
  shot('hall', t, 3.0, 1.0, 1.04, -0.3, -0.35, 0.05, 0.1);
  if (t < TP) chr('p_sit', Object.assign({ sy: breathe(t) }, BENCH));
  else chr(frames(t, ['p_cramp1', 'p_cramp2'], 0.35), Object.assign({ sx: 1 + 0.01 * Math.sin(t * 30) }, BENCH, { x: BENCH.x + shake(t, 3) }));
  if (t > TP) bub('itai', 400, 930, t, TP);
  el.flash.style.opacity = t > TP && t < TP + 0.07 ? 0.25 : 0;
  return S;
}
function sMama(t, d) {        // 分娩台の上のママは、けろっとした顔で、パパに 深呼吸 と声をかける
  shot('room', t, d, 1.02, 1.07, 0.1, 0.15, 0.05, 0.1);
  chr(frames(t, ['m_talk1', 'm_talk2'], 0.18), Object.assign({ sy: breathe(t) }, BED));
  chr(frames(t, ['p_cramp1', 'p_cramp2'], 0.4), { x: 180, y: 1880, h: 900, sx: 1 + 0.01 * Math.sin(t * 30) });
  bub('shinko', 650, 600, t, d * 0.25);
  return S;
}
function sAll(t, d) {         // 日本中のパパに、陣痛が来た
  shot('hall', t, d, 1.0, 1.06, -0.3, -0.3, 0.05, 0.1);
  chr(frames(t, ['p_cramp1', 'p_cramp2'], 0.3), Object.assign({}, BENCH, { x: BENCH.x + shake(t, 3) }));
  chr(frames(t + 0.2, ['p_walk1', 'p_walk2', 'p_walk3', 'p_walk4'], 0.16), { x: lerp(820, 640, clamp(t / d)), y: 1360, h: 520, lift: bob(t, 3, 6), flip: true });
  return S;
}
function sDay1(t, d) {        // 1日目。立ち会いのパパが、ママより先に、汗だくで廊下を歩き回る
  shot('hall', t, d, 1.0, 1.05, 0, 0.1, 0.05, 0.1);
  const k = (Math.sin(t / d * Math.PI * 2 - Math.PI / 2) + 1) / 2;
  const back = Math.cos(t / d * Math.PI * 2 - Math.PI / 2) < 0;
  chr(frames(t, ['p_walk1', 'p_walk2', 'p_walk3', 'p_walk4'], 0.14), { x: lerp(380, 760, k), y: lerp(1720, 1600, k), h: lerp(860, 800, k), lift: bob(t, 3.5, 8), flip: back });
  bub('uro', lerp(380, 760, k), 760, t, d * 0.3);
  setHud('日本中のパパに 陣痛', '1日目', 1);
  return S;
}
function sQ(t, d) {           // でも、日本では1年に、どれくらい赤ちゃんが生まれているのか
  shot('hall', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d)));
  chr('p_think', { x: 540, y: 1760, h: 900, sy: breathe(t), dark: lerp(1, 0.7, clamp(t / d)) });
  bub('nanin', 540, 760, t, 0.3);
  return S;
}
const sBig = (b, s, hud, yr) => (t, d) => {
  shot('room', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.35);
  big(t, b, s);
  setHud(hud, yr, 1);
  return S;
};
const sGrid = (stage, top, hud) => (t, d) => {
  shot('room', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.35);
  grid(t, stage);
  setHud(hud || '病院と診療所のお産（2023年9月の1か月・単純計算）', '100人なら', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.5, d, 0.25), top[2]);
  return S;
};
function sMonth(t, d) {       // 1か月後。パパたちのグループで、無痛分娩のことが、真剣に調べられている
  shot('dining', t, d, 1.0, 1.06, 0, 0, 0, 0.05);
  chr('f_phone', { x: 330, y: 1700, h: 820, sy: breathe(t) });
  chr('p_phone', { x: 740, y: 1740, h: 860, sy: breathe(t + 0.5) });
  bub('muts', 740, 760, t, d * 0.3);
  setHud('日本中のパパに 陣痛', '1か月後', 1);
  return S;
}
function sKekka(t, d) {       // 結果：日本のママの約6割は、麻酔なしで、あの痛みを乗りこえていた
  shot('room', t, d, 1.0, 1.06, 0.1, 0.15, 0.05, 0.1);
  chr('m_smile', Object.assign({ sy: breathe(t) }, BED));
  setTop('結果：麻酔なしで 乗りこえたママ', '約6割', fade(t, 0.3, d, 0.25), GOLD);
  setHud('2023年9月の お産（単純計算）', '医療施設調査', 1);
  return S;
}
function sTwist(t, d) {       // 陣痛に必要だったのは、がんばれ の一言じゃなく、背中をさする手だった
  shot('room', t, d, 1.03, 1.08, 0.1, 0.2, 0.05, 0.1);
  chr('m_smile', Object.assign({ sy: breathe(t) }, BED));
  chr('p_rub', { x: 300, y: 1820, h: 900, sx: 1 + 0.01 * Math.sin(t * 6) });
  if (t > d * 0.5) bub('sasu', 330, 820, t, d * 0.5);
  return S;
}
function sAsk(t, d) {         // 冒頭に似せる
  shot('hall', t, d, 1.0, 1.04, -0.3, -0.35, 0.05, 0.1);
  chr(frames(t, ['p_cramp1', 'p_cramp2'], 0.35), Object.assign({}, BENCH, { x: BENCH.x + shake(t, 3) }));
  return S;
}

const NARR = {
  '分娩台': 'ぶんべんだい', '上': 'うえ', '顔': 'かお', '深呼吸': 'しんこきゅう', '声': 'こえ', '日本中': 'にほんじゅう', '陣痛': 'じんつう', '来た': 'きた', '1日目': 'いちにちめ', '立ち会い': 'たちあい',
  '先': 'さき', '汗だく': 'あせだく', '廊下': 'ろうか', '歩き回る': 'あるきまわる', '日本': 'にほん', '1年': 'いちねん', '赤ちゃん': 'あかちゃん', '生まれて': 'うまれて', '2025年': 'にせんにじゅうごねん',
  '生まれた': 'うまれた', '67万1,270人': 'ろくじゅうななまんせんにひゃくななじゅうにん', '10年連続': 'じゅうねんれんぞく', '過去最少': 'かこさいしょう', '国': 'くに', '1か月': 'いっかげつ', '病院': 'びょういん',
  '診療所': 'しんりょうじょ', '行われた': 'おこなわれた', 'お産': 'おさん', '全部': 'ぜんぶ', '数えて': 'かぞえて', '帝王切開': 'ていおうせっかい', '23.0%': 'にじゅうさんパーセント', '約4人に1人': 'やくよにんにひとり',
  '無痛分娩': 'むつうぶんべん', '13.8%': 'じゅうさんてんはちパーセント', '2020年': 'にせんにじゅうねん', '8.6%': 'はちてんろくパーセント', '残り': 'のこり', '約6割': 'やくろくわり', '麻酔': 'ますい',
  '乗りこえて': 'のりこえて', '1か月後': 'いっかげつご', '真剣': 'しんけん', '調べられて': 'しらべられて', '結果：': '結果、', '結果': 'けっか', '痛み': 'いたみ', '必要': 'ひつよう', '一言': 'ひとこと',
  '背中': 'せなか', '手': 'て', '選べる': 'えらべる', '選ぶ': 'えらぶ',
};
const P = planTimes([
  ['分娩台の上のママは、<br>けろっとした顔で、', (t, d) => sMama(t, 2 * d)],
  ['パパに 深呼吸 と<br>声をかける。', (t, d) => sMama(t + d, 2 * d)],
  ['日本中のパパに、<br>陣痛が来た。', sAll],
  ['1日目。立ち会いのパパが、<br>ママより先に、', (t, d) => sDay1(t, 2 * d)],
  ['汗だくで廊下を<br>歩き回る。', (t, d) => sDay1(t + d, 2 * d)],
  ['でも、日本では1年に、<br>どれくらい赤ちゃんが', (t, d) => sQ(t, 2 * d)],
  ['生まれているのか。', (t, d) => sQ(t + d, 2 * d)],
  ['2025年に生まれた赤ちゃんは、<br>67万1,270人。', sBig('67万1,270人', '2025年に 生まれた赤ちゃん', '人口動態統計', '2025年')],
  ['10年連続で過去最少<br>（人口動態統計）。', sBig('10年連続', '過去最少', '人口動態統計', '2025年')],
  ['国は、1か月に病院と診療所で<br>行われたお産を、', (t, d) => sBig('5万9,026件', '病院と診療所の お産（1か月）', '医療施設調査', '2023年9月')(t, 2 * d)],
  ['全部数えている（2023年9月<br>医療施設調査）。', (t, d) => sBig('5万9,026件', '病院と診療所の お産（1か月）', '医療施設調査', '2023年9月')(t + d, 2 * d)],
  ['帝王切開は、23.0%。<br>約4人に1人（単純計算）。', sGrid(0, ['帝王切開', '23.0%', BLUE])],
  ['帝王切開ではない無痛分娩は、<br>13.8%。', (t, d) => sGrid(1, ['無痛分娩', '13.8%', GOLD])(t, 2 * d)],
  ['2020年の8.6%から、<br>ふえた（単純計算）。', (t, d) => sGrid(1, ['無痛分娩', '8.6% → 13.8%', GOLD])(t + d, 2 * d)],
  ['残りの約6割のママは、<br>麻酔なしで、', (t, d) => sGrid(2, ['麻酔なし', '約6割', RED])(t, 2 * d)],
  ['陣痛を乗りこえていた<br>（単純計算）。', (t, d) => sGrid(2, ['麻酔なし', '約6割', RED])(t + d, 2 * d)],
  ['1か月後。パパたちのグループで、<br>無痛分娩のことが、', (t, d) => sMonth(t, 2 * d)],
  ['真剣に調べられている。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：日本のママの約6割は、<br>麻酔なしで、', (t, d) => sKekka(t, 2 * d)],
  ['あの痛みを<br>乗りこえていた。', (t, d) => sKekka(t + d, 2 * d)],
  ['陣痛に必要だったのは、<br>がんばれ の一言じゃなく、', (t, d) => sTwist(t, 2 * d)],
  ['背中をさする手だった。', (t, d) => sTwist(t + d, 2 * d)],
  ['無痛分娩、<br>選べるなら選ぶ？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0842',
    v2: true,
    hookLine: '分娩室の前のベンチで、スマホを見ていたパパが、急にお腹を押さえてうずくまる。',
    series: '男と女のもしも',
    hookType: 'H2',
    cat: '男女・家族',
    title: 'もしも日本中のパパに、陣痛が来たら？',
    titleHtml: 'もしも日本中の<br>パパに、<br>陣痛が来たら？',
    mood: 'tension', seed: 842, hits: [TP, P.at(7, 0.3)], risers: [P.at(5)], impacts: [P.at(7, 0.6), P.at(11, 0.5), P.at(14, 0.6), P.at(18, 0.3)],
    sfx: [[0.05, 'whoosh'], [TP, 'alarm'], [P.at(2, 0.2), 'whoosh'], [P.at(5, 0.3), 'meter', 0.4]],
    narr: NARR,
    ask: '無痛分娩、選べるなら選ぶ？',
    caption: 'もしも日本中のパパに、陣痛が来たら？\n\n分娩室の前のベンチで、スマホを見ていたパパが、急にお腹を押さえてうずくまる。\n分娩台の上のママは、けろっとした顔で、パパに 深呼吸 と声をかける。\n日本中のパパに、陣痛が来た。\n1日目。立ち会いのパパが、ママより先に、汗だくで廊下を歩き回る。\n\n2025年に生まれた赤ちゃんは、67万1,270人。10年連続で過去最少（人口動態統計）。\n国は、1か月に病院と診療所で行われたお産を、全部数えている（2023年9月 医療施設調査）。\n帝王切開は、23.0%。約4人に1人（単純計算）。\n帝王切開ではない無痛分娩は、13.8%。2020年の8.6%から、ふえた（単純計算）。\n残りの約6割のママは、麻酔なしで、陣痛を乗りこえていた（単純計算）。\n\n結果：日本のママの約6割は、麻酔なしで、あの痛みを乗りこえていた。\n陣痛に必要だったのは、がんばれ の一言じゃなく、背中をさする手だった。\n\nこれからパパになる友だちに送って。\n\n無痛分娩、選べるなら選ぶ？ コメントで教えて。\n\n※もしもの話です。お産の方法に良い悪いはありません。割合は2023年9月の1か月分の調査からの単純計算です。人物は架空です\n出典：厚生労働省 令和7(2025)年人口動態統計（確定数）の概況（出生数671,270人）／厚生労働省 令和5(2023)年医療施設（静態・動態）調査の概況 表14（9月中の分娩 一般病院32,691件・一般診療所26,335件。帝王切開9,523件・4,028件、帝王切開を除く無痛分娩4,306件・3,834件。令和2年は分娩38,086件・31,847件、無痛分娩3,578件・2,430件）。23.0%・13.8%・8.6%・約6割は単純計算',
    hashtags: ['もしもラボ', 'もしも', '陣痛', '無痛分娩', '男と女のもしも'],
    endStats: [['麻酔なしで 乗りこえたママ', '約6割', '2023年9月（単純計算）'], ['無痛分娩', '13.8%', '2020年は8.6%'], ['生まれた赤ちゃん', '67万1,270人', '2025年・過去最少']],
    sources: '出典：厚生労働省 人口動態統計（2025年）・医療施設調査（2023年）<br>※単純計算。人物は架空です',
  },
}));
