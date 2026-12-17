import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも日本中から、痩せてるね の一言が消えたら？（台本 S256・リアル版）
// 背景 engine/real/0838/scenes.py（職場の給湯室・昼のオフィス）、人物 sprites.py（20代の女性・同僚の女性・同僚の男）
// やせすぎの体・体重計・食事を抜く絵は出さない。言った人を責めない（叩くのは 体型を口に出していい という空気）

const GOLD = '#ffd27a', RED = '#ff8a7a', PINK = '#ffa0b8';
const DIR = '../assets/real0838/';
const BG = ['kyuto', 'office'];
const SP = ['y_stand', 'y_oni', 'y_bite', 'y_talk', 'y_think', 'y_look', 'c_stand', 'c_say', 'c_laugh', 'o_stand', 'o_say', 'o_laugh'];

makeGfx({
  bubs: { pari: ['パリン', '#2a1a00', '#ffd27a'], hotto: ['ほっ', '#fff', '#c8607a'], uzai: ['痩せてるね〜 がウザい', '#fff', '#a03a3a'], homete: ['ほめたつもり', '#2a1a00', '#ffd27a'],
    mirareta: ['体を 見られてる…', '#fff', '#464c5c'], drama: ['昨日のドラマ 見た？', '#2a1a00', '#ffd27a'], dore: ['どれくらい？', '#fff', '#464c5c'], kieta: ['体の話、ゼロ', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .crack{position:absolute;left:330px;top:870px;width:440px;height:130px;opacity:0;transform:translate(-50%,-100%)}
#gfx .crack span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;border-radius:30px;background:#fff;color:#a03a3a;font-size:58px;font-weight:900;box-shadow:0 12px 30px rgba(0,0,0,.3)}
#gfx .crack .a{clip-path:polygon(0 0,52% 0,44% 38%,56% 62%,47% 100%,0 100%)}
#gfx .crack .b{clip-path:polygon(52% 0,100% 0,100% 100%,47% 100%,56% 62%,44% 38%)}
#gfx .tile{position:absolute;left:50%;top:320px;width:860px;margin-left:-430px;text-align:center;color:#fff;font-weight:900;opacity:0}
#gfx .tile .s{font-size:46px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .tile b{display:block;font-size:150px;line-height:1.1;text-shadow:0 4px 14px rgba(0,0,0,.6)}
#gfx .ppl{display:flex;justify-content:center;gap:16px;margin-top:20px}
#gfx .ppl i{display:block;width:90px;height:220px;border-radius:45px 45px 14px 14px;background:rgba(255,255,255,.45)}
#gfx .ppl i.on{background:#ffa0b8;box-shadow:0 0 30px #ffa0b8}
#gfx .goal{display:inline-block;margin-top:24px;font-size:52px;padding:10px 30px;border-radius:30px;background:rgba(160,120,20,.85)}
`,
  html: `<div class="crack" id="crack"><span class="a" id="ca">痩せてるね〜</span><span class="b" id="cb">痩せてるね〜</span></div>
<div class="tile" id="tile"><div class="s" id="tS">20〜30代の女性で やせ（BMI18.5未満）</div><b id="tB">0%</b><div class="ppl" id="ppl">${'<i></i>'.repeat(5)}<i class="on"></i></div><div class="goal" id="goal">国の目標 15%</div></div>`,
  ids: ['crack', 'tile'],
});
// 痩せてるね〜 の吹き出し：t0 で出て、tb でパリンと割れる
function crack(t, t0, tb) {
  const e = $g('crack'); if (t < t0) return;
  e.style.opacity = 1;
  const s = 0.5 + 0.5 * pop(t, t0, 0.2);
  const u = clamp((t - tb) / 0.4);
  e.style.transform = `translate(-50%,-100%) scale(${s})`;
  $g('ca').style.transform = `translate(${-90 * u}px,${160 * u * u}px) rotate(${-25 * u}deg)`;
  $g('cb').style.transform = `translate(${90 * u}px,${180 * u * u}px) rotate(${30 * u}deg)`;
  e.style.opacity = 1 - u;
}
function tile(t, mode) {   // mode 0 数字 / 1 6人に1人 / 2 目標
  $g('tile').style.opacity = fade(t, 0.05, 99, 0.25);
  const u = easeOut(clamp((t - 0.15) / 1.0));
  $g('tB').textContent = (15.9 * (mode ? 1 : u)).toFixed(1) + '%';
  $g('ppl').style.display = mode >= 1 ? 'flex' : 'none'; $g('goal').style.display = mode >= 2 ? 'inline-block' : 'none';
  const c = $g('ppl').children; for (let i = 0; i < c.length; i++) c[i].style.transform = `scale(${0.4 + 0.6 * easeOut(clamp((t - 0.05 * i) / 0.3))})`;
}

// ---------- 置き場所 ----------
const TP = 0.15, TB = 0.5;
const SAY = { x: 300, y: 1730, h: 860 };
const YY = { x: 770, y: 1750, h: 840 };
function shot0(t) {
  shot('kyuto', t, 3.0, 1.0, 1.03, 0, 0, 0.05, 0.08);
  chr('c_say', Object.assign({ sy: breathe(t) }, SAY));
  chr(t < TB + 0.2 ? 'y_oni' : 'y_bite', Object.assign({ sy: breathe(t + 0.4) }, YY, t >= TB + 0.2 ? hop(t, TB + 0.2, 0.3, 12) : {}));
  crack(t, -0.2, TB);
  if (t > TB) bub('pari', 330, 1060, t, TB);
  return S;
}
function sBite(t, d) {       // 言われかけた20代の女性が、持っていたおにぎりを、ほっとした顔でひと口かじる
  shot('kyuto', t, d, 1.03, 1.08, 0.3, 0.4, 0.08, 0.12);
  chr('c_stand', Object.assign({ sy: breathe(t) }, SAY));
  chr(t < d * 0.3 ? 'y_oni' : 'y_bite', Object.assign({ sy: breathe(t + 0.4) }, YY));
  if (t > d * 0.35) bub('hotto', 770, 760, t, d * 0.35);
  return S;
}
function sHonne(t, d) {      // ネットの本音から。痩せてるね〜 がウザい
  shot('kyuto', t, d, 1.0, 1.04, 0, 0, 0.05, 0.08, 0.85);
  chr('y_think', { x: 540, y: 1700, h: 880, sy: breathe(t) });
  bub('uzai', 540, 740, t, d * 0.3);
  return S;
}
function sTsumori(t, d) {    // 言う側は、ほめ言葉のつもり。言われる側は、体を見られている
  shot('kyuto', t, d, 1.02, 1.06);
  const half = d * 0.5;
  chr(t < half ? 'c_say' : 'c_stand', Object.assign({ sy: breathe(t) }, SAY));
  chr(t < half ? 'y_oni' : 'y_look', Object.assign({ sy: breathe(t + 0.4) }, YY));
  if (t < half) bub('homete', 300, 760, t, 0.3, half); else bub('mirareta', 770, 760, t, half + 0.1);
  return S;
}
function sDay1(t, d) {       // 1日目。ランチの話題が、体型から、昨日のドラマに変わる
  shot('office', t, d, 1.0, 1.05);
  chr('o_laugh', { x: 260, y: 1680, h: 860, sy: breathe(t) });
  chr('y_talk', { x: 560, y: 1720, h: 860, sy: breathe(t + 0.3) });
  chr('c_laugh', { x: 840, y: 1660, h: 830, flip: true, sy: breathe(t + 0.6) });
  bub('drama', 560, 760, t, d * 0.3);
  setHud('痩せてるね が消えた', '1日目', 1);
  return S;
}
function sQ(t, d) {          // でも、日本の若い女性は、どれくらい痩せているのか
  shot('office', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d)));
  chr('y_think', { x: 540, y: 1700, h: 880, sy: breathe(t), dark: lerp(1, 0.7, clamp(t / d)) });
  bub('dore', 540, 740, t, 0.3);
  return S;
}
const sTile = (mode, top) => (t, d) => {
  shot('kyuto', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  tile(t, mode);
  setHud('厚生労働省 国民健康・栄養調査', '2025年', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.5, d, 0.25), top[2]);
  return S;
};
function sTaikei(t, d) {     // 体型の話は、細くても、太っていても、言われた側にしか分からない
  shot('kyuto', t, d, 1.02, 1.07, 0.3, 0.35, 0.05, 0.08);
  chr('y_look', Object.assign({ sy: breathe(t) }, YY));
  chr('c_stand', Object.assign({ sy: breathe(t + 0.4), dark: 0.85 }, SAY));
  return S;
}
function sMonth(t, d) {      // 1か月後。給湯室の会話から、体の話が消えている
  shot('kyuto', t, d, 1.0, 1.05);
  chr('c_laugh', Object.assign({ sy: breathe(t) }, SAY));
  chr('y_talk', Object.assign({ sy: breathe(t + 0.4) }, YY));
  bub('kieta', 540, 760, t, d * 0.35);
  setHud('痩せてるね が消えた', '1か月後', 1);
  return S;
}
function sKekka(t, d) {      // 結果：20〜30代の女性の約6人に1人は、やせすぎの側だった
  shot('kyuto', t, d, 1.0, 1.05);
  chr('y_bite', Object.assign({ sy: breathe(t) }, YY));
  chr('c_laugh', Object.assign({ sy: breathe(t + 0.4) }, SAY));
  setTop('結果：20〜30代の女性の', '約6人に1人が やせ', fade(t, 0.3, d, 0.25), GOLD);
  setHud('国民健康・栄養調査（15.9%）', '2025年', 1);
  return S;
}
function sTwist(t, d) {      // 痩せてるね は、ほめ言葉の顔をした、体のチェックだった
  shot('kyuto', t, d, 1.04, 1.1, 0, 0, 0.08, 0.12);
  chr('c_say', Object.assign({ sy: breathe(t) }, SAY));
  chr('y_look', Object.assign({ sy: breathe(t + 0.4) }, YY));
  crack(t, 0.2, d * 0.7);
  return S;
}
function sAsk(t, d) {        // 冒頭に似せる
  shot('kyuto', t, d, 1.02, 1.05, 0, 0, 0.05, 0.08);
  chr('c_stand', Object.assign({ sy: breathe(t) }, SAY));
  chr('y_bite', Object.assign({ sy: breathe(t + 0.4) }, YY));
  return S;
}

const NARR = {
  '言われかけた': 'いわれかけた', '20代': 'にじゅうだい', '女性': 'じょせい', '持っていた': 'もっていた', '顔': 'かお', '口': 'くち', '本音': 'ほんね', '痩せてるね〜': 'やせてるねー', '痩せてるね': 'やせてるね',
  '言う側': 'いうがわ', 'ほめ言葉': 'ほめことば', '言われる側': 'いわれるがわ', '体': 'からだ', '見られている': 'みられている', '1日目': 'いちにちめ', '話題': 'わだい', '体型': 'たいけい', '昨日': 'きのう',
  '変わる': 'かわる', '日本': 'にほん', '若い': 'わかい', '痩せている': 'やせている', '20〜30代': 'にじゅうだいからさんじゅうだい', 'BMI18.5未満': 'ビーエムアイじゅうはってんごみまん', '人': 'ひと',
  '15.9%': 'じゅうごてんきゅうパーセント', '約6人に1人': 'やくろくにんにひとり', '国': 'くに', '目標': 'もくひょう', '15%': 'じゅうごパーセント', '届いていない': 'とどいていない', '話': 'はなし', '細くても': 'ほそくても',
  '太っていても': 'ふとっていても', '言われた側': 'いわれたがわ', '分からない': 'わからない', '1か月後': 'いっかげつご', '給湯室': 'きゅうとうしつ', '会話': 'かいわ', '消えている': 'きえている', '結果：': '結果、', '結果': 'けっか',
  'やせすぎ': 'やせすぎ', '側': 'がわ', 'イヤ': 'いや',
};
const P = planTimes([
  ['言われかけた20代の女性が、<br>持っていたおにぎりを、', (t, d) => sBite(t, 2 * d)],
  ['ほっとした顔で<br>ひと口かじる。', (t, d) => sBite(t + d, 2 * d)],
  ['ネットの本音から。<br>痩せてるね〜 がウザい。', sHonne],
  ['言う側は、<br>ほめ言葉のつもり。', (t, d) => sTsumori(t, 2 * d)],
  ['言われる側は、<br>体を見られている。', (t, d) => sTsumori(t + d, 2 * d)],
  ['1日目。ランチの話題が、<br>体型から、昨日のドラマに変わる。', sDay1],
  ['でも、日本の若い女性は、<br>どれくらい痩せているのか。', sQ],
  ['20〜30代の女性で、やせ<br>（BMI18.5未満）の人は、15.9%。', sTile(0, ['20〜30代の女性で やせ', '15.9%', PINK])],
  ['約6人に1人。', sTile(1, ['20〜30代の女性', '約6人に1人', PINK])],
  ['国の目標は、15%。<br>まだ届いていない。', sTile(2, ['国の目標', '15%', GOLD])],
  ['体型の話は、<br>細くても、太っていても、', (t, d) => sTaikei(t, 2 * d)],
  ['言われた側にしか<br>分からない。', (t, d) => sTaikei(t + d, 2 * d)],
  ['1か月後。給湯室の会話から、<br>体の話が消えている。', sMonth],
  ['結果：20〜30代の女性の<br>約6人に1人は、', (t, d) => sKekka(t, 2 * d)],
  ['やせすぎの側だった。', (t, d) => sKekka(t + d, 2 * d)],
  ['痩せてるね は、<br>ほめ言葉の顔をした、', (t, d) => sTwist(t, 2 * d)],
  ['体のチェックだった。', (t, d) => sTwist(t + d, 2 * d)],
  ['痩せてるね って言われて、<br>うれしい？ イヤ？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0838',
    v2: true,
    hookLine: '職場の給湯室で、痩せてるね〜 の吹き出しが、言い終わる前にパリンと割れて消える。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '男女・職場',
    title: 'もしも日本中から、痩せてるね の一言が消えたら？',
    titleHtml: 'もしも日本中から、<br>痩せてるね の一言が<br>消えたら？',
    mood: 'mystery', seed: 838, hits: [TB, P.at(7, 0.3)], risers: [P.at(6)], impacts: [P.at(7, 0.6), P.at(8, 0.3), P.at(9, 0.4), P.at(13, 0.4)],
    sfx: [[0.05, 'whoosh'], [TB, 'poof'], [P.at(6, 0.3), 'meter', 0.4], [P.at(16, 0.3), 'poof']],
    narr: NARR,
    ask: '痩せてるね って言われて、うれしい？ イヤ？',
    caption: 'もしも日本中から、痩せてるね の一言が消えたら？\n\n職場の給湯室で、痩せてるね〜 の吹き出しが、言い終わる前にパリンと割れて消える。\n言われかけた20代の女性が、持っていたおにぎりを、ほっとした顔でひと口かじる。\nネットの本音から。痩せてるね〜 がウザい（ガールズちゃんねる 12月）。\n言う側は、ほめ言葉のつもり。言われる側は、体を見られている。\n1日目。ランチの話題が、体型から、昨日のドラマに変わる。\n\n20〜30代の女性で、やせ（BMI18.5未満）の人は、15.9%（2025年 国民健康・栄養調査）。\n約6人に1人。\n国の目標は、15%。まだ届いていない。\n体型の話は、細くても、太っていても、言われた側にしか分からない。\n\n結果：20〜30代の女性の約6人に1人は、やせすぎの側だった。\n痩せてるね は、ほめ言葉の顔をした、体のチェックだった。\n\n職場で体型の話をされてモヤっとした友だちに送って。\n\n痩せてるね って言われて、うれしい？ イヤ？ コメントで教えて。\n\n※もしもの話です。言った人を責める動画ではありません。人物・会社は架空です。約6人に1人は 15.9% の言い換え\n出典：厚生労働省 令和7年国民健康・栄養調査結果の概要（20〜30歳代女性のやせ（BMI18.5未満）15.9%・健康日本21（第三次）の目標 若年女性のやせ15%）',
    hashtags: ['もしもラボ', 'もしも', '痩せてるね', '職場', '大人の本音'],
    endStats: [['20〜30代の女性で やせ', '15.9%', 'BMI18.5未満・2025年'], ['言いかえると', '約6人に1人', '20〜30代の女性'], ['国の目標', '15%', 'まだ届いていない']],
    sources: '出典：厚生労働省 令和7年国民健康・栄養調査結果の概要<br>※人物・会社は架空です',
  },
}));
