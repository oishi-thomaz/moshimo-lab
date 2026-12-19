import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも日本中の会社が、週休3日になったら？（台本 S263・リアル版）
// 背景 engine/real/0845/scenes.py（オフィス・朝の寝室・平日の昼の歩道・水曜の公園）、人物 sprites.py（会社員・休みの日のパパ・子ども）
// 給料が増える減る・国や都の制度の話はしない。会社名は出さない。対象は常用労働者30人以上の民間企業

const GOLD = '#ffd27a', RED = '#ff6a5a', GREEN = '#7ff0a0', BLUE = '#9cc8ff';
const DIR = '../assets/real0845/';
const BG = ['office', 'morning', 'street', 'park'];
const SP = ['m_stand', 'm_mug', 'm_freeze', 'm_wake', 'm_walk1', 'm_walk2', 'm_walk3', 'm_walk4', 'm_ok', 'm_think', 'm_happy', 'o_throw1', 'o_throw2', 'o_happy', 'k_catch1', 'k_catch2'];
const SRC = '就労条件総合調査（30人以上の会社）';

makeGfx({
  bubs: { e: ['え…水曜も 休み？', '#fff', '#c84a4a'], quiet: ['…鳴らない', '#2a1a00', '#ffd27a'], ha: ['歯医者 完了', '#2a1a00', '#ffd27a'], yaku: ['役所も 完了', '#2a1a00', '#ffd27a'],
    nani: ['今 どれくらい休めてる？', '#fff', '#464c5c'], nice: ['ナイスキャッチ！', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .cal{position:absolute;left:330px;top:770px;width:520px;margin-left:-260px;padding:16px 18px 20px;border-radius:14px;background:#fbfaf4;box-shadow:0 18px 40px rgba(0,0,0,.4);opacity:0}
#gfx .cal .hd{text-align:center;font:900 34px/1.2 "Noto Sans CJK JP",sans-serif;color:#20242c;margin-bottom:8px}
#gfx .cal .g{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
#gfx .cal .g span{display:block;text-align:center;font:900 30px/42px "Noto Sans CJK JP",sans-serif;color:#20242c;border-radius:8px}
#gfx .cal .g span.w{font-size:26px;line-height:36px;color:#6a6e78}
#gfx .ball{position:absolute;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:20px;background:#fbfaf4;box-shadow:inset -6px -6px 0 rgba(0,0,0,.12),0 6px 12px rgba(0,0,0,.25);opacity:0}
#gfx .bars{position:absolute;left:80px;right:80px;top:330px;opacity:0;color:#fff;font-weight:900}
#gfx .bars .row{position:relative;height:150px;margin-bottom:24px}
#gfx .bars .lab{font-size:44px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .bars .bar{position:absolute;left:0;top:60px;height:80px;border-radius:0 18px 18px 0;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .bars .val{position:absolute;top:62px;font-size:60px;white-space:nowrap;text-shadow:0 3px 12px rgba(0,0,0,.6)}
#gfx .big{position:absolute;left:50%;top:380px;width:900px;margin-left:-450px;text-align:center;color:#fff;font-weight:900;opacity:0}
#gfx .big b{display:block;font-size:130px;line-height:1.1;text-shadow:0 4px 14px rgba(0,0,0,.6)}
#gfx .big span{display:block;font-size:48px;margin-top:12px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
`,
  html: `<div class="cal" id="cal"><div class="hd">12月</div><div class="g" id="calg">${'日月火水木金土'.split('').map(c => `<span class="w">${c}</span>`).join('')}${Array.from({ length: 35 }, (_, i) => { const d = i - 1; return `<span>${d >= 1 && d <= 31 ? d : ''}</span>`; }).join('')}</div></div>
<div class="ball" id="ball"></div>
<div class="bars" id="bars">${[0, 1, 2].map(i => `<div class="row" id="r${i}"><div class="lab"></div><div class="bar"></div><div class="val"></div></div>`).join('')}</div>
<div class="big" id="big"><b id="bigB"></b><span id="bigS"></span></div>`,
  ids: ['cal', 'ball', 'bars', 'big'],
});
// 壁のカレンダー：日曜・土曜は赤。水曜（列3）が上から順に パタパタ と赤に変わる
function cal(t, t0) {
  $g('cal').style.opacity = 1;
  const c = $g('calg').children;
  for (let i = 7; i < c.length; i++) {
    const col = (i - 7) % 7, row = Math.floor((i - 7) / 7), e = c[i];
    let red = col === 0 || col === 6, flip = 1;
    if (col === 3) { const u = clamp((t - t0 - row * 0.09) / 0.1); red = u >= 0.5; flip = Math.abs(Math.cos(u * Math.PI)); }
    e.style.background = red && e.textContent ? (col === 3 ? RED : 'transparent') : 'transparent';
    e.style.color = red ? (col === 3 ? '#fff' : '#d84a3a') : '#20242c';
    e.style.transform = `scaleY(${col === 3 ? Math.max(0.1, flip) : 1})`;
  }
}
function bars(t, rows, max = 100) {
  $g('bars').style.opacity = fade(t, 0.05, 99, 0.25);
  rows.forEach(([lab, v, col, txt], i) => {
    const r = $g('r' + i); r.style.display = 'block';
    const u = easeOut(clamp((t - 0.15 - i * 0.3) / 0.8));
    const w = 20 + v / max * 680 * u;
    r.children[0].textContent = lab; r.children[1].style.width = w + 'px'; r.children[1].style.background = col;
    r.children[2].style.left = Math.min(w + 16, 760) + 'px'; r.children[2].textContent = u > 0.95 ? txt : '';
  });
  for (let i = rows.length; i < 3; i++) $g('r' + i).style.display = 'none';
}
function big(t, b, s) { $g('big').style.opacity = fade(t, 0.05, 99, 0.25); $g('bigB').textContent = b; $g('bigS').textContent = s; }

// ---------- 置き場所 ----------
const TP = 0.15;
const DESK = { x: 830, y: 1720, h: 880 };
function shot0(t) {
  shot('office', t, 3.0, 1.0, 1.03, 0, 0, 0.05, 0.08);
  cal(t, TP);
  chr(t < 0.55 ? 'm_mug' : 'm_freeze', Object.assign({ sy: t < 0.55 ? breathe(t) : 1 }, DESK));
  return S;
}
function sFreeze(t, d) {      // パソコンに向かっていた会社員が、赤い水曜日を見て、マグを持ったまま固まる
  shot('office', t, d, 1.03, 1.07, 0.1, 0.15, 0.08, 0.12);
  cal(t, -9);
  const t0 = d * 0.35;
  chr(t < t0 ? 'm_mug' : 'm_freeze', Object.assign({ sy: t < t0 ? breathe(t) : 1 }, DESK));
  if (t > t0) bub('e', 800, 820, t, t0);
  return S;
}
function sDay1(t, d) {        // 1日目。水曜の朝、目覚ましが鳴らない
  shot('morning', t, d, 1.0, 1.05);
  chr('m_wake', { x: 400, y: 1720, h: 900, sy: breathe(t) });
  bub('quiet', 400, 760, t, d * 0.3);
  setHud('日本中の会社が 週休3日', '1日目', 1);
  return S;
}
function sWeek1(t, d) {       // 1週間後。平日の昼に、歯医者と役所の用事が片づく
  shot('street', t, d, 1.0, 1.05);
  const k = clamp(t / d);
  chr(frames(t, ['m_walk1', 'm_walk2', 'm_walk3', 'm_walk4'], 0.14), { x: lerp(240, 760, k), y: lerp(1820, 1640, k), h: lerp(940, 820, k), lift: bob(t, 3.5, 8) });
  bub('ha', 330, 760, t, d * 0.15, d * 0.55); bub('yaku', 700, 760, t, d * 0.55);
  setHud('日本中の会社が 週休3日', '1週間後', 1);
  return S;
}
function sQ(t, d) {           // でも、今の会社は、どれくらい休めているのか
  shot('office', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d)));
  chr('m_think', { x: 540, y: 1760, h: 920, sy: breathe(t), dark: lerp(1, 0.7, clamp(t / d)) });
  bub('nani', 540, 760, t, 0.3);
  return S;
}
const DIM = () => shot('office', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
const sBars = (rows, top, hud) => (t, d) => {
  DIM(); bars(t, rows);
  setHud(SRC, hud || '2025年', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.5, d, 0.25), top[2]);
  return S;
};
const R25 = ['2025年', 65.5, GREEN, '65.5%'], R24 = ['2024年', 56.7, '#8a90a0', '56.7%'];
const sBig = (b, s, hud, top) => (t, d) => {
  DIM(); big(t, b, s); setHud(SRC, hud, 1);
  if (top) setTop(top[0], top[1], fade(t, 0.5, d, 0.25), top[2]);
  return S;
};
// 公園のキャッチボール
function catchBall(t) {
  const ph = (t % 1.6) / 1.6, back = ph > 0.5, u = back ? (ph - 0.5) * 2 : ph * 2;
  const x0 = 330, x1 = 780, x = back ? lerp(x1, x0, u) : lerp(x0, x1, u), y = 1000 - Math.sin(u * Math.PI) * 220;
  const b = $g('ball'); b.style.opacity = 1; b.style.left = x + 'px'; b.style.top = y + 'px';
  return ph;
}
function sMonth(t, d) {       // 1か月後。水曜の公園で、パパと子どもがキャッチボールをしている
  shot('park', t, d, 1.0, 1.05);
  const ph = catchBall(t);
  chr(ph < 0.12 || ph > 0.9 ? 'o_throw2' : 'o_throw1', { x: 260, y: 1740, h: 900, sy: breathe(t) });
  chr(ph > 0.4 && ph < 0.6 ? 'k_catch2' : 'k_catch1', { x: 830, y: 1700, h: 900, sy: breathe(t + 0.3) });
  bub('nice', 300, 700, t, d * 0.5);
  setHud('日本中の会社が 週休3日', '1か月後', 1);
  return S;
}
function sKekka(t, d) {       // 結果：日本の会社の約3社に1社は、まだ土日がきっちり休めていなかった
  shot('office', t, d, 1.0, 1.05, 0, 0, 0.05, 0.08);
  chr('m_think', Object.assign({ sy: breathe(t) }, DESK));
  setTop('結果：土日がきっちり休めない会社', '約3社に1社', fade(t, 0.3, d, 0.25), GOLD);
  setHud('100−65.5＝34.5%（2025年）', '単純計算', 1);
  return S;
}
function sTwist(t, d) {       // 週休3日の前に、まず追いつきたいのは、当たり前の週休2日だった
  shot('office', t, d, 1.03, 1.07, 0.1, 0.15, 0.08, 0.12);
  cal(t, -9);
  chr('m_mug', Object.assign({ sy: breathe(t) }, DESK));
  return S;
}
function sAsk(t, d) {         // 冒頭に似せる
  shot('office', t, d, 1.0, 1.03, 0, 0, 0.05, 0.08);
  cal(t, 0.2);
  chr('m_freeze', DESK);
  return S;
}

const NARR = {
  '会社員': 'かいしゃいん', '向かって': 'むかって', '赤い': 'あかい', '水曜日': 'すいようび', '見て': 'みて', '持った': 'もった', '固まる': 'かたまる', '1日目': 'いちにちめ', '水曜': 'すいよう', '朝': 'あさ',
  '目覚まし': 'めざまし', '鳴らない': 'ならない', '1週間後': 'いっしゅうかんご', '平日': 'へいじつ', '昼': 'ひる', '歯医者': 'はいしゃ', '役所': 'やくしょ', '用事': 'ようじ', '片づく': 'かたづく', '今': 'いま',
  '会社': 'かいしゃ', '休めて': 'やすめて', '土日': 'どにち', '休み': 'やすみ', '完全週休2日': 'かんぜんしゅうきゅうふつか', '65.5%': 'ろくじゅうごてんごパーセント', '前の年': 'まえのとし',
  '56.7%': 'ごじゅうろくてんななパーセント', '一気': 'いっき', '週休3日': 'しゅうきゅうみっか', '0.9%': 'れいてんきゅうパーセント', '毎週': 'まいしゅう', '3日': 'みっか', '0.0%': 'れいパーセント',
  '働く人1人': 'はたらくひとひとり', '1年': 'いちねん', '116.6日': 'ひゃくじゅうろくてんろくにち', '過去最多': 'かこさいた', '約52日': 'やくごじゅうににち', '1か月後': 'いっかげつご', '公園': 'こうえん',
  '子ども': 'こども', '結果：': '結果、', '結果': 'けっか', '日本': 'にほん', '約3社に1社': 'やくさんしゃにいっしゃ', '前': 'まえ', '追いつきたい': 'おいつきたい', '当たり前': 'あたりまえ',
  '週休2日': 'しゅうきゅうふつか', '何曜日': 'なんようび',
};
const P = planTimes([
  ['パソコンに向かっていた<br>会社員が、', (t, d) => sFreeze(t, 2 * d)],
  ['赤い水曜日を見て、<br>マグを持ったまま固まる。', (t, d) => sFreeze(t + d, 2 * d)],
  ['1日目。水曜の朝、<br>目覚ましが鳴らない。', sDay1],
  ['1週間後。平日の昼に、歯医者と<br>役所の用事が片づく。', sWeek1],
  ['でも、今の会社は、<br>どれくらい休めているのか。', sQ],
  ['土日がきっちり休みの<br>完全週休2日 の会社は、', (t, d) => sBars([R25], null)(t, 2 * d)],
  ['65.5%（2025年<br>就労条件総合調査）。', (t, d) => sBars([R25], ['完全週休2日の会社', '65.5%', GREEN])(t + d, 2 * d)],
  ['前の年の56.7%から、<br>一気にふえた。', sBars([R24, R25], ['1年で', '+8.8ポイント', GREEN])],
  ['週休3日の会社は、0.9%。', (t, d) => sBars([['何らかの 週休3日', 0.9, GOLD, '0.9%'], ['完全週休3日', 0, RED, '0.0%']], ['週休3日の会社', '0.9%', GOLD])(t, 2 * d)],
  ['毎週きっちり3日休みの<br>会社は、0.0%。', (t, d) => sBars([['何らかの 週休3日', 0.9, GOLD, '0.9%'], ['完全週休3日', 0, RED, '0.0%']], ['毎週きっちり3日休み', '0.0%', RED])(t + d, 2 * d)],
  ['働く人1人の1年の休みは、<br>116.6日。過去最多。', sBig('116.6日', '働く人1人の 1年の休み', '2024年の1年間', ['1985年からで', '過去最多', GOLD])],
  ['週休3日になると、1年の休みは、<br>約52日ふえる（単純計算）。', sBig('+約52日', '1年52週 × 1日（単純計算）', '週休3日になると', null)],
  ['1か月後。水曜の公園で、<br>パパと子どもが', (t, d) => sMonth(t, 2 * d)],
  ['キャッチボールをしている。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：日本の会社の<br>約3社に1社は、', (t, d) => sKekka(t, 2 * d)],
  ['まだ土日がきっちり<br>休めていなかった。', (t, d) => sKekka(t + d, 2 * d)],
  ['週休3日の前に、まず<br>追いつきたいのは、', (t, d) => sTwist(t, 2 * d)],
  ['当たり前の<br>週休2日だった。', (t, d) => sTwist(t + d, 2 * d)],
  ['週休3日になったら、<br>何曜日を休みにしたい？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0845',
    v2: true,
    hookLine: 'オフィスの壁のカレンダーで、水曜日の数字が、上から順にパタパタと赤に変わっていく。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '社会・暮らし',
    title: 'もしも日本中の会社が、週休3日になったら？',
    titleHtml: 'もしも日本中の<br>会社が、週休3日<br>になったら？',
    mood: 'hopeful', seed: 845, hits: [TP, P.at(6, 0.3)], risers: [P.at(4)], impacts: [P.at(6, 0.6), P.at(9, 0.6), P.at(10, 0.5), P.at(13, 0.3)],
    sfx: [[TP, 'whoosh'], [TP + 0.2, 'whoosh'], [P.at(1, 0.3), 'alarm'], [P.at(4, 0.3), 'meter', 0.4]],
    narr: NARR,
    ask: '週休3日になったら、何曜日を休みにしたい？',
    caption: 'もしも日本中の会社が、週休3日になったら？\n\nオフィスの壁のカレンダーで、水曜日の数字が、上から順にパタパタと赤に変わっていく。\nパソコンに向かっていた会社員が、赤い水曜日を見て、マグを持ったまま固まる。\n1日目。水曜の朝、目覚ましが鳴らない。\n1週間後。平日の昼に、歯医者と役所の用事が片づく。\n\n土日がきっちり休みの 完全週休2日 の会社は、65.5%（2025年 就労条件総合調査）。前の年の56.7%から、一気にふえた。\n週休3日の会社は、0.9%。毎週きっちり3日休みの会社は、0.0%。\n働く人1人の1年の休みは、116.6日。過去最多。\n週休3日になると、1年の休みは、約52日ふえる（単純計算）。\n\n結果：日本の会社の約3社に1社は、まだ土日がきっちり休めていなかった。\n週休3日の前に、まず追いつきたいのは、当たり前の週休2日だった。\n\n毎週水曜がしんどい同僚に送って。\n\n週休3日になったら、何曜日を休みにしたい？ コメントで教えて。\n\n※もしもの話です。対象は常用労働者30人以上の民間企業です。約3社に1社は 100−65.5、約52日は 1年52週×1日 の単純計算です。人物は架空です\n出典：厚生労働省 令和7年就労条件総合調査 結果の概況（第2表 完全週休2日制65.5%（令和6年56.7%）・何らかの週休3日制0.9%・完全週休3日制0.0%、第4表 2024年1年間の年間休日総数 労働者1人平均116.6日・昭和60年以降最多）',
    hashtags: ['もしもラボ', 'もしも', '週休3日', '働き方', '大人の本音'],
    endStats: [['土日がきっちり休めない会社', '約3社に1社', '2025年（単純計算）'], ['完全週休2日の会社', '65.5%', '前の年は56.7%'], ['働く人1人の 1年の休み', '116.6日', '過去最多']],
    sources: '出典：厚生労働省 就労条件総合調査（2025年）<br>※単純計算あり。人物は架空です',
  },
}));
