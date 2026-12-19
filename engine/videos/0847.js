import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも1か月、週末にバドミントンをしたら？（台本 S260・リアル版）
// 背景 engine/real/0847/scenes.py（土曜の朝の体育館・夕方の体育館・リビング）、人物 sprites.py（ジャージの会社員・友だち2人）
// 観察研究なので 観察研究 と出す。スポーツのブランド・体育館の名前は出さない

const GOLD = '#ffd27a', RED = '#ff8a7a', GREEN = '#7ff0a0', BLUE = '#9cc8ff';
const DIR = '../assets/real0847/';
const BG = ['gym', 'gymE', 'living'];
const SP = ['m_stand', 'm_jump', 'm_pant', 'm_thigh', 'm_sw1', 'm_sw2', 'm_laugh', 'm_think', 'm_phone', 'm_happy', 'f_sw1', 'f_sw2', 'f_laugh', 'g_laugh'];

makeGfx({
  bubs: { pan: ['パーン！', '#2a1a00', '#ffd27a'], haa: ['ハァ…たのしい', '#2a1a00', '#ffd27a'], panpan: ['太もも パンパン…', '#fff', '#c84a4a'],
    rally: ['10回 続いた！', '#2a1a00', '#ffd27a'], nani: ['遊びで 変わる？', '#fff', '#464c5c'] },
  css: `
#gfx .shuttle{position:absolute;width:34px;height:44px;margin:-22px 0 0 -17px;opacity:0}
#gfx .shuttle:before{content:"";position:absolute;left:0;top:0;width:34px;height:30px;background:#fbfaf4;clip-path:polygon(0 0,100% 0,70% 100%,30% 100%);box-shadow:0 4px 8px rgba(0,0,0,.2)}
#gfx .shuttle:after{content:"";position:absolute;left:9px;top:28px;width:16px;height:16px;border-radius:8px;background:#e8e2d0}
#gfx .bars{position:absolute;left:70px;right:70px;top:290px;opacity:0;color:#fff;font-weight:900}
#gfx .bars .row{position:relative;height:104px;margin-bottom:8px}
#gfx .bars .lab{font-size:40px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .bars .bar{position:absolute;left:0;top:52px;height:58px;border-radius:0 16px 16px 0;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .bars .val{position:absolute;top:50px;font-size:50px;white-space:nowrap;text-shadow:0 3px 12px rgba(0,0,0,.6)}
#gfx .study{position:absolute;left:50%;top:360px;width:900px;margin-left:-450px;text-align:center;color:#fff;font-weight:900;opacity:0}
#gfx .study b{display:block;font-size:130px;line-height:1.1;text-shadow:0 4px 14px rgba(0,0,0,.6)}
#gfx .study span{display:block;font-size:46px;margin-top:10px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .chat{position:absolute;left:50%;top:560px;width:600px;margin-left:-300px;padding:26px 26px 30px;border-radius:40px;background:#f4f2ec;box-shadow:0 20px 44px rgba(0,0,0,.45);opacity:0;font-weight:900;color:#20242c}
#gfx .chat .hd{font-size:34px;text-align:center;margin-bottom:18px;color:#5a6070}
#gfx .chat .m{display:block;width:fit-content;max-width:430px;margin:12px 0;padding:14px 22px;border-radius:24px;font-size:34px;line-height:1.3;background:#fff;box-shadow:0 3px 8px rgba(0,0,0,.08);opacity:0}
#gfx .chat .m.me{margin-left:auto;background:#bfe8a8}
`,
  html: `<div class="shuttle" id="sh"></div>
<div class="study" id="study"><b>約8万人</b><span>ふだんのスポーツを調べて 追いかけた</span></div>
<div class="bars" id="bars">${[0, 1, 2, 3, 4, 5].map(i => `<div class="row" id="r${i}"><div class="lab"></div><div class="bar"></div><div class="val"></div></div>`).join('')}</div>
<div class="chat" id="chat"><div class="hd">週末バドミントン部（3）</div><span class="m" id="m0">来週も やる？</span><span class="m me" id="m1">やる！</span><span class="m" id="m2">土曜の朝 体育館 予約したよ</span></div>`,
  ids: ['sh', 'study', 'bars', 'chat'],
});
function shuttle(x, y, rot = 0) { const e = $g('sh'); e.style.opacity = 1; e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.transform = `rotate(${rot}deg)`; }
// そのスポーツをしない人に比べて、亡くなるリスク（低い割合）
const ROWS = [['自転車', 15, '#7fc8a0'], ['エアロビクス', 27, '#7fc8a0'], ['水泳', 28, '#7fc8a0'], ['ラケットスポーツ', 47, GOLD], ['ランニング', 0, '#8a90a0'], ['サッカー', 0, '#8a90a0']];
function bars(t, n, hi) {
  $g('bars').style.opacity = fade(t, 0.05, 99, 0.25);
  ROWS.forEach(([lab, v, col], i) => {
    const r = $g('r' + i), on = i < n; r.style.opacity = on ? 1 : 0;
    const u = on ? easeOut(clamp((t - 0.15 - Math.max(0, i - (n - (hi === 'run' ? 2 : 1))) * 0.25) / 0.7)) : 0;
    const w = 16 + v / 50 * 640 * u;
    r.children[0].textContent = lab; r.children[1].style.width = w + 'px'; r.children[1].style.background = col;
    r.children[2].style.left = Math.min(w + 16, 760) + 'px'; r.children[2].textContent = u > 0.95 ? (v ? v + '%低い' : 'はっきりした差なし') : '';
    r.children[2].style.color = i === 3 ? GOLD : '#fff';
  });
}

// ---------- 置き場所（手前のコートに会社員、ネットの向こうに友だち） ----------
const NEAR = { x: 660, y: 1700, h: 780 };
const FAR = { x: 330, y: 1010, h: 400 };
function shot0(t) {
  shot('gym', t, 3.0, 1.0, 1.04, 0, 0, 0.05, 0.1);
  const k = clamp(t / 0.5);
  chr(t < 0.25 ? 'f_sw2' : 'f_sw1', FAR);
  chr(t < 0.3 ? 'm_sw1' : 'm_jump', Object.assign({}, NEAR, { x: lerp(600, 700, k), lift: t > 0.3 ? Math.sin(clamp((t - 0.3) / 0.9) * Math.PI) * 120 : 0 }));
  shuttle(lerp(380, 760, k), 960 - Math.sin(k * Math.PI) * 260 - k * 40, -20 + k * 140);
  if (t > 0.1) bub('pan', 420, 880, t, 0.1, 1.6);
  return S;
}
function sPant(t, d) {        // ソファでごろごろしていたはずの会社員が、ラケットを持って、息を切らして笑っている
  const t0 = d * 0.35;
  if (t < t0) { shot('living', t, d, 1.0, 1.04, 0, 0, 0, 0, 0.8); chr('m_think', { x: 560, y: 1800, h: 960, sy: breathe(t, 0.5), dark: 0.8 }); }
  else {
    shot('gym', t, d, 1.04, 1.08, 0, 0, 0.1, 0.15);
    chr('f_laugh', FAR);
    chr('m_pant', Object.assign({ sy: breathe(t, 1.8) * (1 + 0.015 * Math.sin(t * 14)) }, NEAR));
    bub('haa', 560, 820, t, t0 + 0.2);
  }
  return S;
}
function sDay1(t, d) {        // 1日目。10分で、太ももがパンパン
  shot('gym', t, d, 1.0, 1.05);
  chr('m_thigh', Object.assign({ sy: breathe(t, 1.8) }, NEAR));
  bub('panpan', 560, 820, t, d * 0.3);
  setHud('週末に バドミントン', '1日目', 1);
  return S;
}
function sWeek1(t, d) {       // 1週間後。ラリーが10回続く。友だちと大笑い
  shot('gym', t, d, 1.0, 1.05);
  const ph = (t % 1.2) / 1.2, back = ph > 0.5, u = back ? (ph - 0.5) * 2 : ph * 2;
  const late = t > d * 0.65;
  if (!late) {
    shuttle(back ? lerp(500, 600, u) : lerp(600, 500, u), (back ? lerp(980, 980, u) : 980) - Math.sin(u * Math.PI) * 420, back ? 160 : -20);
    chr(back && u < 0.2 ? 'f_sw2' : 'f_sw1', FAR);
    chr(!back && u < 0.2 ? 'm_sw2' : 'm_sw1', NEAR);
  } else {
    chr('f_laugh', FAR);
    chr('m_laugh', Object.assign({ sy: breathe(t, 2) }, NEAR, hop(t, d * 0.65, 0.35, 20)));
  }
  bub('rally', 560, 780, t, d * 0.5);
  setHud('週末に バドミントン', '1週間後', 1);
  return S;
}
function sQ(t, d) {           // でも、遊びみたいなスポーツで、体まで変わるのか
  shot('gym', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d)));
  chr('m_think', { x: 540, y: 1780, h: 960, sy: breathe(t), dark: lerp(1, 0.7, clamp(t / d)) });
  bub('nani', 540, 760, t, 0.3);
  return S;
}
const DIM = () => shot('gym', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
function sStudy(t, d) {
  DIM(); $g('study').style.opacity = fade(t, 0.05, 99, 0.25);
  setHud('観察研究（イギリス 平均52歳）', '2017年', 1);
  return S;
}
const sBars = (n, top, hi) => (t, d) => {
  DIM(); bars(t, n, hi);
  setHud('観察研究（しない人と比べた 亡くなるリスク）', '2017年', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.5, d, 0.25), top[2]);
  return S;
};
function sMonth(t, d) {       // 1か月後。友だちのグループに、来週の体育館の予約が入っている
  shot('gymE', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.6);
  $g('chat').style.opacity = fade(t, 0.05, 99, 0.25);
  for (let i = 0; i < 3; i++) { const e = $g('m' + i); e.style.opacity = clamp((t - 0.3 - i * d * 0.25) / 0.2); }
  setHud('週末に バドミントン', '1か月後', 1);
  return S;
}
function sKekka(t, d) {       // 結果：ラケットスポーツをする人は、亡くなるリスクが47%低かった
  shot('gymE', t, d, 1.0, 1.05);
  chr('f_laugh', FAR);
  chr('g_laugh', { x: 470, y: 1040, h: 420 });
  chr('m_happy', Object.assign({ sy: breathe(t) }, NEAR));
  setTop('結果：ラケットスポーツで 亡くなるリスク', '47%低い', fade(t, 0.3, d, 0.25), GOLD);
  setHud('観察研究（イギリス 約8万人）', '2017年', 1);
  return S;
}
function sTwist(t, d) {       // 長生きのコツは、ひとりで歯をくいしばることじゃなく、友だちと笑って打ち合うことだった
  shot('gymE', t, d, 1.02, 1.07, 0, 0, 0.05, 0.1);
  const ph = (t % 1.2) / 1.2, back = ph > 0.5, u = back ? (ph - 0.5) * 2 : ph * 2;
  shuttle(back ? 560 : 520, 980 - Math.sin(u * Math.PI) * 400, back ? 160 : -20);
  chr(back && u < 0.2 ? 'f_sw2' : 'f_sw1', FAR);
  chr(!back && u < 0.2 ? 'm_sw2' : 'm_sw1', NEAR);
  return S;
}
function sAsk(t, d) {         // 冒頭に似せる
  shot('gym', t, d, 1.0, 1.04, 0, 0, 0.05, 0.1);
  chr('f_sw1', FAR);
  chr('m_jump', Object.assign({}, NEAR, { x: 700, lift: 60 + Math.sin(t * 2) * 10 }));
  shuttle(700, 640, 120);
  return S;
}

const NARR = {
  '会社員': 'かいしゃいん', '持って': 'もって', '息': 'いき', '切らして': 'きらして', '笑って': 'わらって', '1日目': 'いちにちめ', '10分': 'じゅっぷん', '太もも': 'ふともも', '1週間後': 'いっしゅうかんご',
  '10回': 'じゅっかい', '続く': 'つづく', '友だち': 'ともだち', '大笑い': 'おおわらい', '遊び': 'あそび', '体': 'からだ', '変わる': 'かわる', '約8万人': 'やくはちまんにん', '調べて': 'しらべて',
  '追いかけた': 'おいかけた', '研究': 'けんきゅう', '比べて': 'くらべて', '亡くなる': 'なくなる', '自転車': 'じてんしゃ', '15%': 'じゅうごパーセント', '27%': 'にじゅうななパーセント',
  '水泳': 'すいえい', '28%': 'にじゅうはちパーセント', '低かった': 'ひくかった', '差': 'さ', '大きかった': 'おおきかった', '47%': 'よんじゅうななパーセント', '出なかった': 'でなかった', '1か月後': 'いっかげつご',
  '来週': 'らいしゅう', '体育館': 'たいいくかん', '予約': 'よやく', '入って': 'はいって', '結果：': '結果、', '結果': 'けっか', '長生き': 'ながいき', '歯': 'は', '打ち合う': 'うちあう', '最後': 'さいご', '握った': 'にぎった',
};
const P = planTimes([
  ['ソファでごろごろしていた<br>はずの会社員が、', (t, d) => sPant(t, 2 * d)],
  ['ラケットを持って、息を<br>切らして笑っている。', (t, d) => sPant(t + d, 2 * d)],
  ['1日目。10分で、<br>太ももがパンパン。', sDay1],
  ['1週間後。ラリーが10回続く。<br>友だちと大笑い。', sWeek1],
  ['でも、遊びみたいなスポーツで、<br>体まで変わるのか。', sQ],
  ['イギリスで、約8万人の<br>ふだんのスポーツを調べて、', (t, d) => sStudy(t, 2 * d)],
  ['追いかけた研究がある。', (t, d) => sStudy(t + d, 2 * d)],
  ['そのスポーツをしない人に<br>比べて、亡くなるリスクは', sBars(0, null)],
  ['自転車は15%、エアロビクスは<br>27%、水泳は28%低かった。', sBars(3, null)],
  ['いちばん差が大きかったのは、<br>テニスやバドミントンの', (t, d) => sBars(3, null)(t + 9, 2 * d)],
  ['ラケットスポーツ。<br>47%低かった。', sBars(4, ['ラケットスポーツ', '47%低い', GOLD])],
  ['ランニングとサッカーは、<br>はっきりした差が出なかった。', sBars(6, ['ランニング・サッカー', 'はっきりした差なし', '#fff'], 'run')],
  ['1か月後。友だちのグループに、<br>来週の体育館の予約が', (t, d) => sMonth(t, 2 * d)],
  ['入っている。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：ラケットスポーツを<br>する人は、', (t, d) => sKekka(t, 2 * d)],
  ['亡くなるリスクが<br>47%低かった。', (t, d) => sKekka(t + d, 2 * d)],
  ['長生きのコツは、ひとりで<br>歯をくいしばることじゃなく、', (t, d) => sTwist(t, 2 * d)],
  ['友だちと笑って<br>打ち合うことだった。', (t, d) => sTwist(t + d, 2 * d)],
  ['最後にラケットを<br>握ったの、いつ？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0847',
    v2: true,
    hookLine: '土曜の朝の体育館で、白いシャトルがパーンと高く打ち上がり、ジャージの会社員が飛びつく。',
    series: '人体の限界',
    hookType: 'H2',
    cat: '健康・体',
    title: 'もしも1か月、週末にバドミントンをしたら？',
    titleHtml: 'もしも1か月、<br>週末にバドミントン<br>をしたら？',
    mood: 'hopeful', seed: 847, hits: [0.1, P.at(10, 0.3)], risers: [P.at(4)], impacts: [P.at(8, 0.8), P.at(10, 0.5), P.at(15, 0.3)],
    sfx: [[0.1, 'whoosh'], [P.at(3, 0.5), 'whoosh'], [P.at(4, 0.3), 'meter', 0.4]],
    narr: NARR,
    ask: '最後にラケットを握ったの、いつ？',
    caption: 'もしも1か月、週末にバドミントンをしたら？\n\n土曜の朝の体育館で、白いシャトルがパーンと高く打ち上がり、ジャージの会社員が飛びつく。\nソファでごろごろしていたはずの会社員が、ラケットを持って、息を切らして笑っている。\n1日目。10分で、太ももがパンパン。\n1週間後。ラリーが10回続く。友だちと大笑い。\n\nイギリスで、約8万人のふだんのスポーツを調べて、追いかけた研究がある（2017年・観察研究）。\nそのスポーツをしない人に比べて、亡くなるリスクは、自転車は15%、エアロビクスは27%、水泳は28%低かった。\nいちばん差が大きかったのは、テニスやバドミントンのラケットスポーツ。47%低かった。\nランニングとサッカーは、はっきりした差が出なかった。\n\n結果：ラケットスポーツをする人は、亡くなるリスクが47%低かった。\n長生きのコツは、ひとりで歯をくいしばることじゃなく、友だちと笑って打ち合うことだった。\n\n運動したいって言ってる友だちに送って。\n\n最後にラケットを握ったの、いつ？ コメントで教えて。\n\n※もしもの話です。観察研究で、ラケットスポーツをすれば長生きするわけではありません。久しぶりに動くときは準備運動をして、無理をしないでください。人物は架空です\n出典：Oja P ほか Br J Sports Med 2017;51(10):812-817（イングランドとスコットランドの健康調査 80,306人・平均52歳。全死亡のハザード比 自転車0.85・水泳0.72・ラケットスポーツ0.53・エアロビクス0.73、サッカーとランニングは有意な関連なし）',
    hashtags: ['もしもラボ', 'もしも', 'バドミントン', '運動習慣', '人体の限界'],
    endStats: [['亡くなるリスク', '47%低い', 'ラケットスポーツ'], ['水泳', '28%低い', 'しない人と比べて'], ['追いかけた人', '約8万人', 'イギリス・平均52歳']],
    sources: '出典：Oja ほか Br J Sports Med 2017（観察研究）<br>※人物は架空です',
  },
}));
