import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも日本中の人が、毎晩7時間寝られるようになったら？（台本 S246・リアル版）
// 背景 engine/real/0834/scenes.py（夜中の街の窓：ついている／消えた・夜の寝室・残業のオフィス・午後のオフィス・朝の電車）、人物 sprites.py（20代の女性・40代の会社員）

const GOLD = '#ffd27a', RED = '#ff8a7a', BLUE = '#9cc8ff';
const DIR = '../assets/real0834/';
const BG = ['town1', 'town0', 'bed', 'overtime', 'meeting', 'car'];
const SP = ['o_stand', 'o_phone', 'o_type', 'o_sleep', 'o_happy', 'o_strap', 'o_think', 'f_stand', 'f_phone', 'f_type', 'f_sleep', 'f_happy', 'f_strap', 'f_think'];

makeGfx({
  bubs: { kane: ['ゴーン 23時', '#2a1a00', '#ffd27a'], zzz: ['…zzz', '#fff', '#3a4a6a'], neteinai: ['立ったまま 寝てない', '#2a1a00', '#ffd27a'], akubi: ['あくび ゼロ', '#2a1a00', '#ffd27a'],
    dore: ['どれくらい 寝てない？', '#fff', '#464c5c'], shizuka: ['タイムラインが 静か', '#fff', '#3a4a6a'], yuuki: ['切り上げる 勇気', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .gauge{position:absolute;left:50%;top:300px;width:620px;height:620px;margin-left:-310px;opacity:0}
#gfx .bars{position:absolute;left:80px;right:80px;top:330px;opacity:0;color:#fff;font-weight:900}
#gfx .bars h3{margin:0 0 20px;font-size:44px;text-align:center;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .bars .row{position:relative;height:170px;margin-bottom:24px}
#gfx .bars .lab{font-size:44px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .bars .bar{position:absolute;left:0;top:62px;height:90px;border-radius:0 20px 20px 0;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .bars .val{position:absolute;top:66px;font-size:72px;white-space:nowrap;text-shadow:0 3px 12px rgba(0,0,0,.6)}
`,
  html: `<svg class="gauge" id="gauge" viewBox="0 0 200 200"><circle cx="100" cy="100" r="80" fill="rgba(0,0,0,.35)" stroke="rgba(255,255,255,.2)" stroke-width="22"/>
<circle id="garc" cx="100" cy="100" r="80" fill="none" stroke="#9cc8ff" stroke-width="22" stroke-dasharray="0 503" transform="rotate(-90 100 100)"/>
<line id="goal" x1="100" y1="8" x2="100" y2="34" stroke="#ffd27a" stroke-width="5" transform="rotate(216 100 100)"/>
<text id="gnum" x="100" y="108" fill="#fff" font-size="40" font-weight="900" text-anchor="middle">0%</text>
<text x="100" y="134" fill="#fff" font-size="11" font-weight="900" text-anchor="middle">すすめる睡眠が とれている</text>
<text id="gtxt" x="100" y="196" fill="#ffd27a" font-size="15" font-weight="900" text-anchor="middle">国の目標 60%</text></svg>
<div class="bars" id="bars"><h3 id="bh"></h3><div class="row"><div class="lab" id="bl0"></div><div class="bar" id="bb0"></div><div class="val" id="bv0"></div></div>
<div class="row"><div class="lab" id="bl1"></div><div class="bar" id="bb1"></div><div class="val" id="bv1"></div></div></div>`,
  ids: ['gauge', 'bars'],
});
function gauge(t, goal) {
  $g('gauge').style.opacity = fade(t, 0.05, 99, 0.25);
  const u = easeOut(clamp((t - 0.15) / 1.2)), v = 55.0 * u;
  $g('garc').setAttribute('stroke-dasharray', `${503 * v / 100} 503`);
  $g('gnum').textContent = v.toFixed(1) + '%';
  $g('goal').style.opacity = goal ? 1 : 0; $g('gtxt').style.opacity = goal ? 1 : 0;
}
function bars(t, head, rows, col) {   // rows = [[ラベル, %], [ラベル, %]]
  $g('bars').style.opacity = fade(t, 0.05, 99, 0.25); $g('bh').textContent = head;
  rows.forEach(([l, v], i) => {
    const u = easeOut(clamp((t - 0.2 - i * 0.3) / 0.9)), w = 640 * v / 50 * u;
    $g('bl' + i).textContent = l; $g('bb' + i).style.width = w + 'px'; $g('bb' + i).style.background = col;
    $g('bv' + i).style.left = (w + 18) + 'px'; $g('bv' + i).textContent = (v * u).toFixed(1) + '%';
  });
}

// ---------- 置き場所 ----------
const TP = 0.35;
const BED = { x: 870, y: 1450, h: 650, clip: 1165 };
function shot0(t) {   // 窓の明かりが、端からパタパタと消えていく（右から左へ溶かす）
  swap('town1', 'town0', t, TP, 0.5, 3.0, 1.0, 1.03, 0, 0, 0.1, 0.12);
  if (t > TP) bub('kane', 540, 1150, t, TP);
  return S;
}
function sTwo(t, d) {        // 布団の中でスマホを見ていた20代と、残業中の40代が、同時に まぶたが落ちる
  const half = d * 0.5, t0 = d * 0.35;
  if (t < half) {
    shot('bed', t, half, 1.03, 1.08, 0.3, 0.35, 0.05, 0.08);
    chr(t > t0 * 0.6 + half * 0.4 ? 'f_sleep' : 'f_phone', Object.assign({ sy: breathe(t), tint: '#a8c4ff' }, BED));
  } else {
    const tt = t - half;
    shot('overtime', tt, half, 1.0, 1.05, 0, 0, 0, 0, 0.6);
    chr(tt > half * 0.4 ? 'o_sleep' : 'o_type', { x: 540, y: 1760, h: 940, sy: breathe(t), dark: 0.8 });
    if (tt > half * 0.4) bub('zzz', 540, 740, tt, half * 0.4);
  }
  return S;
}
function sDay1(t, d) {       // 1日目。満員電車で、立ったまま寝ている人がいない
  shot('car', t, d, 1.0, 1.04, 0, 0, 0.05, 0.08);
  chr('o_strap', { x: 330, y: 1760, h: 940, sy: breathe(t) });
  chr('f_strap', { x: 760, y: 1700, h: 880, flip: true, sy: breathe(t + 0.4) });
  bub('neteinai', 540, 720, t, d * 0.35);
  setHud('毎晩 7時間', '1日目', 1);
  return S;
}
function sWeek1(t, d) {      // 1週間後。午後の会議で、あくびが出なくなる
  shot('meeting', t, d, 1.0, 1.05);
  chr('o_happy', Object.assign({ x: 480, y: 1760, h: 940, sy: breathe(t) }, hop(t, d * 0.4, 0.35, 20)));
  bub('akubi', 480, 720, t, d * 0.45);
  setHud('毎晩 7時間', '1週間後', 1);
  return S;
}
function sQ(t, d) {          // でも、そもそも日本人は、どれくらい寝られていないのか
  shot('town1', t, d, 1.0, 1.05, 0, 0, 0.1, 0.12, lerp(1, 0.6, clamp(t / d)));
  chr('o_think', { x: 540, y: 1780, h: 920, sy: breathe(t), tint: '#b8c0e0' });
  bub('dore', 540, 780, t, 0.3);
  return S;
}
const sGauge = (goal, top) => (t, d) => {
  shot('town0', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.5);
  gauge(t, goal);
  setHud('厚生労働省 国民健康・栄養調査', '2025年', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.5, d, 0.25), top[2]);
  return S;
};
const sBars = (head, rows, col, hud, bg) => (t, d) => {
  shot(bg || 'town0', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.35);
  bars(t, head, rows, col);
  setHud(hud, '2025年', 1);
  return S;
};
function sMonth(t, d) {      // 1か月後。夜11時のSNSのタイムラインが静かになり、朝の駅のコーヒー屋の行列が短くなる
  if (t < d * 0.5) {
    shot('bed', t, d * 0.5, 1.02, 1.06, 0.3, 0.35, 0.05, 0.08);
    chr('f_sleep', Object.assign({ sy: breathe(t, 0.5), tint: '#a8c4ff' }, BED));
    bub('shizuka', 560, 800, t, 0.2);
  } else {
    shot('car', t - d * 0.5, d * 0.5, 1.0, 1.04);
    chr('f_happy', { x: 540, y: 1760, h: 900, sy: breathe(t) });
  }
  setHud('毎晩 7時間', '1か月後', 1);
  return S;
}
function sKekka(t, d) {      // 結果：日本の大人の半分近くは、国のすすめる睡眠をとれていなかった
  shot('town1', t, d, 1.0, 1.05, 0, 0, 0.1, 0.12);
  setTop('結果：すすめる睡眠が とれていない', '約45%（半分近く）', fade(t, 0.3, d, 0.25), GOLD);
  setHud('100 − 55.0%（国民健康・栄養調査）', '2025年', 1);
  return S;
}
function sTwist(t, d) {      // 足りなかったのは、気合いじゃなく、寝る前の画面と残業を切り上げる、ほんの少しの勇気だった
  const k = t / d;
  if (k < 0.5) { shot('overtime', t, d * 0.5, 1.0, 1.05, 0, 0, 0, 0, 0.6); chr('o_type', { x: 540, y: 1760, h: 940, sy: breathe(t), dark: 0.8 }); }
  else { shot('bed', t - d * 0.5, d * 0.5, 1.02, 1.07, 0.3, 0.35, 0.05, 0.08); chr('f_sleep', Object.assign({ sy: breathe(t, 0.5), tint: '#a8c4ff' }, BED)); bub('yuuki', 600, 800, t, d * 0.55); }
  return S;
}
function sAsk(t, d) {        // 冒頭に似せる（夜中の街）
  swap('town1', 'town0', t, 0.6, 0.6, d, 1.0, 1.03, 0, 0, 0.1, 0.12);
  return S;
}

const SB1 = sBars('睡眠時間が 足りないと感じる', [['20代の女性', 40.7], ['30代の男性', 34.1]], '#ff8a7a', '厚生労働省 国民健康・栄養調査');
const SB2 = sBars('20代の眠りのじゃま 1位：スマホ・ゲーム', [['20代の男性', 45.5], ['20代の女性', 46.5]], '#9cc8ff', '厚生労働省 国民健康・栄養調査', 'bed');
const NARR = {
  '布団': 'ふとん', '中': 'なか', '見ていた': 'みていた', '20代': 'にじゅうだい', '残業中': 'ざんぎょうちゅう', '40代': 'よんじゅうだい', '同時': 'どうじ', '落ちる': 'おちる', '1日目': 'いちにちめ',
  '満員電車': 'まんいんでんしゃ', '立った': 'たった', '寝ている': 'ねている', '人': 'ひと', '1週間後': 'いっしゅうかんご', '午後': 'ごご', '会議': 'かいぎ', '出なくなる': 'でなくなる', '日本人': 'にほんじん',
  '寝られていない': 'ねられていない', '国': 'くに', '睡眠': 'すいみん', '6時間以上9時間未満': 'ろくじかんいじょう、くじかんみまん', '60歳以上': 'ろくじゅっさいいじょう', '8時間未満': 'はちじかんみまん',
  '55.0%': 'ごじゅうごてんゼロパーセント', '目標': 'もくひょう', '60%': 'ろくじゅっパーセント', '届いていない': 'とどいていない', '睡眠時間': 'すいみんじかん', '足りない': 'たりない', '感じる': 'かんじる',
  '女性': 'じょせい', '40.7%': 'よんじゅってんななパーセント', '30代': 'さんじゅうだい', '男性': 'だんせい', '34.1%': 'さんじゅうよんてんいちパーセント', '眠り': 'ねむり', '1位': 'いちい', '男女': 'だんじょ',
  '寝る前': 'ねるまえ', '男45.5%': 'おとこ、よんじゅうごてんごパーセント', '女46.5%': 'おんな、よんじゅうろくてんごパーセント', '40〜50代': 'よんじゅうだいからごじゅうだい', '仕事': 'しごと',
  '38.4%': 'さんじゅうはちてんよんパーセント', '41.8%': 'よんじゅういってんはちパーセント', '1か月後': 'いっかげつご', '夜11時': 'よるじゅういちじ', '静か': 'しずか', '朝': 'あさ', '駅': 'えき', '屋': 'や',
  '行列': 'ぎょうれつ', '短く': 'みじかく', '結果：': '結果、', '結果': 'けっか', '日本': 'にほん', '大人': 'おとな', '半分近く': 'はんぶんちかく', '気合い': 'きあい', '画面': 'がめん', '残業': 'ざんぎょう',
  '切り上げる': 'きりあげる', '少し': 'すこし', '勇気': 'ゆうき', '昨日': 'きのう', '何時': 'なんじ',
};
const P = planTimes([
  ['布団の中でスマホを<br>見ていた20代と、', (t, d) => sTwo(t, 2 * d)],
  ['残業中の40代が、<br>同時に まぶたが落ちる。', (t, d) => sTwo(t + d, 2 * d)],
  ['1日目。満員電車で、<br>立ったまま寝ている人がいない。', sDay1],
  ['1週間後。午後の会議で、<br>あくびが出なくなる。', sWeek1],
  ['でも、そもそも日本人は、<br>どれくらい寝られていないのか。', sQ],
  ['国のすすめる睡眠<br>（6時間以上9時間未満。', (t, d) => sGauge(false, null)(t, 2 * d)],
  ['60歳以上は8時間未満）が<br>とれている人は、55.0%だけ。', (t, d) => sGauge(false, ['すすめる睡眠が とれている', '55.0%', BLUE])(t + d, 2 * d)],
  ['国の目標は60%。<br>まだ届いていない。', sGauge(true, ['国の目標', '60%', GOLD])],
  ['睡眠時間が足りないと<br>感じる人は、20代の女性で40.7%、', (t, d) => SB1(t, 2 * d)],
  ['30代の男性で34.1%。', (t, d) => SB1(t + d, 2 * d)],
  ['眠りのじゃまの1位は、<br>20代では男女とも', (t, d) => SB2(t, 2 * d)],
  ['寝る前のスマホやゲーム<br>（男45.5%・女46.5%）。', (t, d) => SB2(t + d, 2 * d)],
  ['40〜50代の男性の1位は、<br>仕事（38.4%・41.8%）。', sBars('40〜50代の男性 眠りのじゃま 1位：仕事', [['40代の男性', 38.4], ['50代の男性', 41.8]], '#ffb04a', '厚生労働省 国民健康・栄養調査', 'overtime')],
  ['1か月後。夜11時のSNSの<br>タイムラインが静かになり、', (t, d) => sMonth(t, 2 * d)],
  ['朝の駅のコーヒー屋の<br>行列が短くなる。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：日本の大人の半分近くは、<br>国のすすめる睡眠を', (t, d) => sKekka(t, 2 * d)],
  ['とれていなかった。', (t, d) => sKekka(t + d, 2 * d)],
  ['足りなかったのは、<br>気合いじゃなく、', (t, d) => sTwist(t, 3 * d)],
  ['寝る前の画面と残業を<br>切り上げる、', (t, d) => sTwist(t + d, 3 * d)],
  ['ほんの少しの<br>勇気だった。', (t, d) => sTwist(t + 2 * d, 3 * d)],
  ['昨日、何時に寝た？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0834',
    v2: true,
    hookLine: '夜中1時の街の窓の明かりが、23時の鐘と同時に、端からパタパタと一斉に消えていく。',
    series: '社会の消えたら',
    hookType: 'H2',
    cat: '健康・体',
    title: 'もしも日本中の人が、毎晩7時間寝られるようになったら？',
    titleHtml: 'もしも<br>日本中の人が、毎晩<br>7時間寝られる<br>ようになったら？',
    mood: 'calm', seed: 834, hits: [TP, P.at(6, 0.6)], risers: [P.at(4)], impacts: [P.at(6, 0.9), P.at(8, 0.6), P.at(11, 0.4), P.at(12, 0.4), P.at(15, 0.4)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(1, 0.3), 'bubble'], [P.at(4, 0.3), 'meter', 0.4]],
    narr: NARR,
    ask: '昨日、何時に寝た？',
    caption: 'もしも日本中の人が、毎晩7時間寝られるようになったら？\n\n夜中1時の街の窓の明かりが、23時の鐘と同時に、端からパタパタと一斉に消えていく。\n布団の中でスマホを見ていた20代と、残業中の40代が、同時に まぶたが落ちる。\n1日目。満員電車で、立ったまま寝ている人がいない。\n1週間後。午後の会議で、あくびが出なくなる。\n\n国のすすめる睡眠（6時間以上9時間未満。60歳以上は8時間未満）がとれている人は、55.0%だけ（2025年 国民健康・栄養調査）。\n国の目標は60%。まだ届いていない。\n睡眠時間が足りないと感じる人は、20代の女性で40.7%、30代の男性で34.1%。\n眠りのじゃまの1位は、20代では男女とも 寝る前のスマホやゲーム（男45.5%・女46.5%）。\n40〜50代の男性の1位は、仕事（38.4%・41.8%）。\n\n結果：日本の大人の半分近くは、国のすすめる睡眠をとれていなかった（100−55.0%）。\n足りなかったのは、気合いじゃなく、寝る前の画面と残業を切り上げる、ほんの少しの勇気だった。\n\n夜ふかしの友だち・残業続きの家族に送って。\n\n昨日、何時に寝た？ コメントで教えて。\n\n※もしもの話です。人物は架空です\n出典：厚生労働省 令和7年国民健康・栄養調査結果の概要（1日の平均睡眠時間が6時間以上9時間未満（60歳以上は6時間以上8時間未満）の者 55.0%・健康日本21（第三次）の目標60%、睡眠時間が足りないと感じる 20〜29歳女性40.7%・30〜39歳男性34.1%、睡眠の確保の妨げ 就寝前に携帯電話・スマートフォン、メール、ゲームなどに熱中すること 20〜29歳 男45.5%・女46.5%、仕事 40〜49歳男性38.4%・50〜59歳男性41.8%）',
    hashtags: ['もしもラボ', 'もしも', '睡眠', '夜ふかし', '社会の消えたら'],
    endStats: [['すすめる睡眠が とれている', '55.0%', '国の目標は60%（2025年）'], ['睡眠が足りないと感じる', '40.7%', '20代の女性'], ['眠りのじゃま 1位', 'スマホ・ゲーム', '20代（男45.5%・女46.5%）']],
    sources: '出典：厚生労働省 令和7年国民健康・栄養調査結果の概要<br>※人物は架空です',
  },
}));
