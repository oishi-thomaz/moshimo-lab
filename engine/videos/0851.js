import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも日本中の年賀状が、一斉に消えたら？（台本 S265・リアル版）
// 背景 engine/real/0851/scenes.py（元日の朝の郵便受け：年賀状の束 → 空っぽ・夜のこたつ）、人物 sprites.py（ママ）
// 年賀状を出す人・やめた人のどちらも笑わない。キャラクターの年賀はがきの絵柄は出さない

const GOLD = '#ffd27a', RED = '#ff8a7a', GREEN = '#7ff0a0', BLUE = '#9cc8ff';
const DIR = '../assets/real0851/';
const BG = ['mail1', 'mail0', 'kotatsu'];
const SP = ['m_stand', 'm_write', 'm_freeze', 'm_free', 'm_think', 'm_relax', 'm_smile'];

makeGfx({
  bubs: { pon: ['ポン', '#fff', '#c84a4a'], aku: ['夜が まるごと空いた', '#2a1a00', '#ffd27a'], dare: ['…だれも 見に来ない', '#fff', '#464c5c'], nani: ['今 何枚 出てる？', '#fff', '#464c5c'],
    shimai: ['年賀状じまいも いらない', '#2a1a00', '#ffd27a'], ah: ['あの人 元気かな', '#fff', '#5a6a8a'] },
  css: `
#gfx .big{position:absolute;left:50%;top:360px;width:960px;margin-left:-480px;text-align:center;color:#fff;font-weight:900;opacity:0}
#gfx .big b{display:block;font-size:124px;line-height:1.1;text-shadow:0 4px 14px rgba(0,0,0,.6)}
#gfx .big span{display:block;font-size:46px;margin-top:12px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .bars{position:absolute;left:80px;right:80px;top:330px;opacity:0;color:#fff;font-weight:900}
#gfx .bars .row{position:relative;height:150px;margin-bottom:24px}
#gfx .bars .lab{font-size:44px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .bars .bar{position:absolute;left:0;top:60px;height:80px;border-radius:0 18px 18px 0;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .bars .val{position:absolute;top:62px;font-size:58px;white-space:nowrap;text-shadow:0 3px 12px rgba(0,0,0,.6)}
#gfx .stack{position:absolute;left:50%;top:330px;width:900px;margin-left:-450px;text-align:center;color:#fff;font-weight:900;opacity:0}
#gfx .stack .cards{position:relative;height:300px}
#gfx .stack .cards i{position:absolute;left:50%;width:150px;height:220px;margin-left:-75px;border-radius:8px;background:#fbfaf4;box-shadow:0 6px 14px rgba(0,0,0,.3)}
#gfx .stack .cards i:after{content:"";position:absolute;right:16px;top:16px;width:34px;height:40px;border:4px solid #c83a30;border-radius:4px}
#gfx .stack b{display:block;font-size:110px;line-height:1.1;text-shadow:0 4px 14px rgba(0,0,0,.6)}
#gfx .stack span{display:block;font-size:46px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
`,
  html: `<div class="big" id="big"><b id="bigB"></b><span id="bigS"></span></div>
<div class="bars" id="bars">${[0, 1].map(i => `<div class="row" id="r${i}"><div class="lab"></div><div class="bar"></div><div class="val"></div></div>`).join('')}</div>
<div class="stack" id="stack"><div class="cards" id="cards">${Array.from({ length: 10 }, (_, i) => `<i style="transform:translate(${(i - 4.5) * 46}px,${Math.abs(i - 4.5) * 8}px) rotate(${(i - 4.5) * 5}deg)"></i>`).join('')}</div><b id="stB">100枚</b><span id="stS"></span></div>`,
  ids: ['big', 'bars', 'stack'],
});
function big(t, b, s) { $g('big').style.opacity = fade(t, 0.05, 99, 0.25); $g('bigB').textContent = b; $g('bigS').textContent = s; }
function bars(t, rows, max) {
  $g('bars').style.opacity = fade(t, 0.05, 99, 0.25);
  rows.forEach(([lab, v, col, txt], i) => {
    const r = $g('r' + i); r.style.display = 'block';
    const u = easeOut(clamp((t - 0.15 - i * 0.35) / 0.8));
    const w = 20 + v / max * 420 * u;
    r.children[0].textContent = lab; r.children[1].style.width = w + 'px'; r.children[1].style.background = col;
    r.children[2].style.left = Math.min(w + 16, 680) + 'px'; r.children[2].textContent = u > 0.95 ? txt : '';
  });
}

// ---------- 置き場所（こたつの向こうに座っている） ----------
const KT = 1240;
const MAMA = { x: 560, y: 1620, h: 840, clip: KT };
const TP = 0.3;
function shot0(t) {   // 郵便受けから 年賀状の束がポンと消える
  swap('mail1', 'mail0', t, TP, 0.1, 3.0, 1.08, 1.11, 0, 0, 1, 1);
  if (t > TP) bub('pon', 540, 880, t, TP, 2.5);
  el.flash.style.opacity = t > TP && t < TP + 0.06 ? 0.22 : 0;
  return S;
}
function sFreeze(t, d) {      // こたつで年賀状を書いていたママが、ペンを持ったまま固まる
  shot('kotatsu', t, d, 1.0, 1.05, 0, 0, 0.05, 0.08, 0.85);
  const t0 = d * 0.45;
  chr(t < t0 ? 'm_write' : 'm_freeze', Object.assign({ sy: t < t0 ? breathe(t) : 1, lift: t < t0 ? Math.abs(Math.sin(t * 8)) * 3 : 0 }, MAMA));
  return S;
}
function sDay1(t, d) {        // 1日目。12月の夜、年賀状を書く時間がまるごと空く
  shot('kotatsu', t, d, 1.0, 1.05, 0, 0, 0.05, 0.08, 0.85);
  chr('m_free', Object.assign({ sy: breathe(t) }, MAMA, hop(t, d * 0.3, 0.3, 14)));
  bub('aku', 560, 700, t, d * 0.3);
  setHud('日本中の年賀状が 消えて', '1日目', 1);
  return S;
}
function sWeek1(t, d) {       // 1週間後。元日の朝、郵便受けを見に行く人がいない
  shot('mail0', t, d, 1.0, 1.06, 0, 0, 0.3, 0.4);
  bub('dare', 540, 700, t, d * 0.3);
  setHud('日本中の年賀状が 消えて', '1週間後', 1);
  return S;
}
function sQ(t, d) {           // でも、年賀状は今、どれくらい出されているのか
  shot('kotatsu', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d)));
  chr('m_think', Object.assign({ sy: breathe(t), dark: lerp(1, 0.7, clamp(t / d)) }, MAMA));
  bub('nani', 560, 700, t, 0.3);
  return S;
}
const DIM = () => shot('mail1', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
const sBars = (rows, max, top, hud, yr) => (t, d) => {
  DIM(); bars(t, rows, max); setHud(hud, yr, 1);
  if (top) setTop(top[0], top[1], fade(t, 0.5, d, 0.25), top[2]);
  return S;
};
const P26 = ['2026年用', 7.5, GOLD, '7億5,000万枚'], P25 = ['2025年用', 10.7, '#8a90a0', '約10億7,000万枚'];
const D26 = ['2026年の元日', 3.63, GOLD, '3億6,300万通'], D25 = ['2025年の元日', 4.91, '#8a90a0', '4億9,100万通'];
const sBig = (b, s, top, hud) => (t, d) => {
  DIM(); big(t, b, s); setHud(hud, '日本郵便', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.5, d, 0.25), top[2]);
  return S;
};
function sStack(t, d) {       // 年賀はがきは1枚85円。100枚出すと、8,500円
  DIM();
  $g('stack').style.opacity = fade(t, 0.05, 99, 0.25);
  const c = $g('cards').children; for (let i = 0; i < c.length; i++) c[i].style.opacity = clamp((t - 0.1 - i * 0.06) / 0.15);
  const k = t > d * 0.45;
  $g('stB').textContent = k ? '8,500円' : '1枚 85円'; $g('stS').textContent = k ? '100枚 出すと（単純計算）' : '年賀はがき';
  $g('stB').style.color = k ? GOLD : '#fff';
  setHud('年賀はがき（無地）', '2026年用', 1);
  return S;
}
function sMonth(t, d) {       // 1か月後。年賀状じまいのあいさつも、もう出さなくていい
  shot('kotatsu', t, d, 1.0, 1.05);
  chr('m_relax', Object.assign({ sy: breathe(t) }, MAMA));
  bub('shimai', 560, 700, t, d * 0.3);
  setHud('日本中の年賀状が 消えて', '1か月後', 1);
  return S;
}
function sKekka(t, d) {       // 結果：年賀状は、消える前から、1年で約3割へっていた
  shot('mail0', t, d, 1.0, 1.05, 0, 0, 0.3, 0.4);
  setTop('結果：消える前から 1年で', '約3割へっていた', fade(t, 0.3, d, 0.25), GOLD);
  setHud('年賀はがきの発行枚数（2025年用 → 2026年用）', '日本郵便', 1);
  return S;
}
function sTwist(t, d) {       // 消えて困ったのは、新年のあいさつじゃなく、住所しか知らない人との、1年1回のつながりだった
  shot('kotatsu', t, d, 1.02, 1.06, 0, 0, 0.05, 0.08, 0.85);
  chr('m_smile', Object.assign({ sy: breathe(t, 0.5) }, MAMA));
  bub('ah', 560, 700, t, d * 0.4);
  return S;
}
function sAsk(t, d) {         // 冒頭に似せる
  shot('mail1', t, d, 1.08, 1.11, 0, 0, 1, 1);
  return S;
}

const NARR = {
  '年賀状': 'ねんがじょう', '書いて': 'かいて', '持った': 'もった', '固まる': 'かたまる', '1日目': 'いちにちめ', '12月': 'じゅうにがつ', '夜': 'よる', '時間': 'じかん', '空く': 'あく', '1週間後': 'いっしゅうかんご',
  '元日': 'がんじつ', '朝': 'あさ', '郵便受け': 'ゆうびんうけ', '見に行く': 'みにいく', '人': 'ひと', '今': 'いま', '出されて': 'だされて', '2026年用': 'にせんにじゅうろくねんよう', '年賀はがき': 'ねんがはがき',
  '7億5,000万枚': 'ななおくごせんまんまい', '刷られた': 'すられた', '日本郵便': 'にっぽんゆうびん', '前の年': 'まえのとし', '約10億7,000万枚': 'やくじゅうおくななせんまんまい', '1年': 'いちねん', '約3割': 'やくさんわり',
  '2026年': 'にせんにじゅうろくねん', '届いた': 'とどいた', '3億6,300万通': 'さんおくろくせんさんびゃくまんつう', '1人': 'ひとり', '約3通': 'やくさんつう', '4億9,100万通': 'よんおくきゅうせんひゃくまんつう',
  '約1億3,000万通': 'やくいちおくさんぜんまんつう', '1枚': 'いちまい', '85円': 'はちじゅうごえん', '100枚': 'ひゃくまい', '出す': 'だす', '8,500円': 'はっせんごひゃくえん', '1か月後': 'いっかげつご', '年賀状じまい': 'ねんがじょうじまい',
  '結果：': '結果、', '結果': 'けっか', '消える': 'きえる', '前': 'まえ', '困った': 'こまった', '新年': 'しんねん', '住所': 'じゅうしょ', '知らない': 'しらない', '1年1回': 'いちねんいっかい', '今年': 'ことし', '何枚': 'なんまい',
};
const P = planTimes([
  ['こたつで年賀状を書いていた<br>ママが、', (t, d) => sFreeze(t, 2 * d)],
  ['ペンを持ったまま固まる。', (t, d) => sFreeze(t + d, 2 * d)],
  ['1日目。12月の夜、年賀状を<br>書く時間がまるごと空く。', sDay1],
  ['1週間後。元日の朝、<br>郵便受けを見に行く人がいない。', sWeek1],
  ['でも、年賀状は今、<br>どれくらい出されているのか。', sQ],
  ['2026年用の年賀はがきは、', (t, d) => sBars([P26], 11, null, '年賀はがきの発行枚数', '日本郵便')(t, 2 * d)],
  ['7億5,000万枚 刷られた<br>（日本郵便）。', (t, d) => sBars([P26], 11, ['2026年用の年賀はがき', '7億5,000万枚', GOLD], '年賀はがきの発行枚数', '日本郵便')(t + d, 2 * d)],
  ['前の年は、約10億7,000万枚。<br>1年で約3割へった。', sBars([P25, P26], 11, ['1年で', '約3割へった', RED], '年賀はがきの発行枚数', '日本郵便')],
  ['2026年の元日に届いた年賀状は、<br>3億6,300万通。', (t, d) => sBig('3億6,300万通', '2026年の元日に 届いた年賀状', null, '元日に届いた年賀状')(t, 2 * d)],
  ['1人 約3通（日本郵便）。', (t, d) => sBig('3億6,300万通', '2026年の元日に 届いた年賀状', ['1人あたり', '約3通', GOLD], '元日に届いた年賀状')(t + d, 2 * d)],
  ['前の年は4億9,100万通。<br>1年で約1億3,000万通', (t, d) => sBars([D25, D26], 5.5, null, '元日に届いた年賀状', '日本郵便')(t, 2 * d)],
  ['へった（単純計算）。', (t, d) => sBars([D25, D26], 5.5, ['1年で', '約1億3,000万通へった', RED], '元日に届いた年賀状（単純計算）', '日本郵便')(t + d, 2 * d)],
  ['年賀はがきは1枚85円。', (t, d) => sStack(t, 2 * d)],
  ['100枚出すと、8,500円<br>（単純計算）。', (t, d) => sStack(t + d, 2 * d)],
  ['1か月後。年賀状じまいの<br>あいさつも、', (t, d) => sMonth(t, 2 * d)],
  ['もう出さなくていい。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：年賀状は、<br>消える前から、', (t, d) => sKekka(t, 2 * d)],
  ['1年で約3割へっていた。', (t, d) => sKekka(t + d, 2 * d)],
  ['消えて困ったのは、<br>新年のあいさつじゃなく、', (t, d) => sTwist(t, 2 * d)],
  ['住所しか知らない人との、<br>1年1回のつながりだった。', (t, d) => sTwist(t + d, 2 * d)],
  ['年賀状、<br>今年は何枚出す？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0851',
    v2: true,
    hookLine: '元日の朝の郵便受けから、ぎっしり詰まった年賀状の束がポンと消えて、空っぽの箱だけが残る。',
    series: '社会の消えたら',
    hookType: 'H2',
    cat: '社会・暮らし',
    title: 'もしも日本中の年賀状が、一斉に消えたら？',
    titleHtml: 'もしも日本中の<br>年賀状が、<br>一斉に消えたら？',
    mood: 'emotional', seed: 851, hits: [TP, P.at(6, 0.3)], risers: [P.at(4)], impacts: [P.at(6, 0.6), P.at(7, 0.6), P.at(8, 0.5), P.at(13, 0.6), P.at(16, 0.3)],
    sfx: [[TP, 'poof'], [P.at(1, 0.1), 'whoosh'], [P.at(4, 0.3), 'meter', 0.4]],
    narr: NARR,
    ask: '年賀状、今年は何枚出す？',
    caption: 'もしも日本中の年賀状が、一斉に消えたら？\n\n元日の朝の郵便受けから、ぎっしり詰まった年賀状の束がポンと消えて、空っぽの箱だけが残る。\nこたつで年賀状を書いていたママが、ペンを持ったまま固まる。\n1日目。12月の夜、年賀状を書く時間がまるごと空く。\n1週間後。元日の朝、郵便受けを見に行く人がいない。\n\n2026年用の年賀はがきは、7億5,000万枚 刷られた（日本郵便）。前の年は、約10億7,000万枚。1年で約3割へった。\n2026年の元日に届いた年賀状は、3億6,300万通。1人 約3通（日本郵便）。\n前の年は4億9,100万通。1年で約1億3,000万通へった（単純計算）。\n年賀はがきは1枚85円。100枚出すと、8,500円（単純計算）。\n\n結果：年賀状は、消える前から、1年で約3割へっていた。\n消えて困ったのは、新年のあいさつじゃなく、住所しか知らない人との、1年1回のつながりだった。\n\n年賀状じまいを迷ってる親に送って。\n\n年賀状、今年は何枚出す？ コメントで教えて。\n\n※もしもの話です。約1億3,000万通は 491−363（百万通）、8,500円は 85円×100枚 の単純計算です。人物は架空です\n出典：日本郵便 2026（令和8）年用年賀はがきなどの発行および販売に関するご案内（当初発行枚数7.5億枚・対前年比約69.9%、2025年用は約10.7億枚。無地85円）／日本郵便 2026（令和8）年年賀郵便物元日配達物数（3億63百万通・一人当たり約3通、2025年は491百万通・対前年74.0%）',
    hashtags: ['もしもラボ', 'もしも', '年賀状', '年賀状じまい', '社会の消えたら'],
    endStats: [['年賀はがき', '1年で約3割へった', '2025年用 → 2026年用'], ['元日に届いた年賀状', '3億6,300万通', '2026年・1人約3通'], ['100枚出すと', '8,500円', '1枚85円（単純計算）']],
    sources: '出典：日本郵便（2026年用 年賀はがき発行枚数・2026年 元日配達物数）<br>※単純計算あり。人物は架空です',
  },
}));
