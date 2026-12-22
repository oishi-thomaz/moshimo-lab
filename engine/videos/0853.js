import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも日本中の家から、テレビが消えたら？（台本 S277・リアル版）
// 背景 engine/real/0853/scenes.py（大みそかの居間：壁のテレビ → 四角い跡・押し入れ）、人物 sprites.py（おじいちゃん・高校生・パパ・ママ）
// 実在の番組名・テレビ局・メーカーは出さない。60代・70代を笑わない。年代別の分数はグラフの読み取りになるので出さない

const SRC = '総務省の調査（13〜79歳）';
const KT = 1137;                    // こたつの奥のふち（ここから下は隠す）
const G = { x: 225, y: 1560, h: 790, clip: KT }, KK = { x: 860, y: 1560, h: 790, clip: KT };
const TP = 0.3;
function pair(t, g = 'g_katamaru', k = 'k_phone', dark = 1) {
  chr(g, { ...G, dark, sy: breathe(t) }); chr(k, { ...KK, dark, sy: breathe(t + 0.5) });
}
function shot0(t) {
  swap('on', 'mark', t, TP, 0.06, 3.0, 1.0, 1.03, 0, 0, 0, 0);
  pair(t, t < TP + 0.12 ? 'g_mikan' : 'g_katamaru');
  el.flash.style.opacity = t > TP && t < TP + 0.08 ? 0.35 : 0;
  return S;
}
const sKatamaru = two((t, d) => {   // 固まるおじいちゃん。高校生はスマホから顔も上げない
  const v = t < d * 0.5; shot('mark', t, d, v ? 1.3 : 1.3, 1.36, v ? -0.8 : 0.8, v ? -0.8 : 0.8, 0.05, 0.08);
  pair(t); if (v) bub('e', 250, 745, t, 0.3, d * 0.5); else bub('nani0', 850, 745, t, d * 0.55);
  return S;
});
const FAM = [['g_phone', 175, 0], ['p_phone', 420, 0.45], ['m_phone', 665, 0.9], ['k_phone', 905, 1.35]];
const sCount = two((t, d) => {      // カウントダウンが、スマホ4台でバラバラに始まる
  shot('mark', t, d, 1.0, 1.05);
  FAM.forEach(([n, x, dl], i) => {
    const s = 3 - Math.floor((t - 0.2 - dl) / 0.9), done = s <= 0;
    chr(done && i ? n.replace('phone', 'happy').replace('m_happy', 'm_phone') : n, { x, y: 1560, h: 790, clip: KT, sy: breathe(t + i), ...(done ? { lift: Math.abs(Math.sin(t * 6)) * 10 } : {}) });
    const e = $g('cd' + i); e.style.opacity = t > 0.2 + dl ? 1 : 0; e.style.left = x + 'px'; e.textContent = done ? 'おめでとう' : s; e.style.fontSize = done ? '34px' : '64px'; e.style.background = done ? GOLD : '#fff';
  });
  hud('日本中の家から テレビが消えた', '1分後');
  return S;
});
const sRadio = two((t, d) => {      // おじいちゃんは、ラジオを探して押し入れを開ける
  shot('oshi', t, d, 1.0, 1.06, 0, -0.2, 0, 0.05);
  const v = t < d * 0.6; chr(v ? 'g_think' : 'g_radio', { x: 700, y: 1800, h: 940, sy: breathe(t), ...hop(t, d * 0.6, 0.35, 34) });
  if (!v) bub('atta', 700, 790, t, d * 0.62);
  hud('日本中の家から テレビが消えた', '1時間後');
  return S;
});
const sQ = (t, d) => {
  shot('mark', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(0.95, 0.6, clamp(t / d)));
  chr('g_think', { x: 540, y: 1800, h: 960, sy: breathe(t), dark: 0.95 }); bub('dare', 540, 740, t, 0.3);
  return S;
};
const DIM = () => shot('mark', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.26);
const HE = ['平日 テレビ', 156.1 / 200, RED, '156.1分'], HN = ['平日 ネット', 183.9 / 200, BLUE, '183.9分'];
const sHei = two((t, d) => { DIM(); hud(SRC, '2025年度'); K.bars(t, [HE], { y: 420, max: 560 }); top(t, '平日にテレビを見る時間', '156.1分', RED); return S; });
const sNet = [0, 1].map(k => (t, d) => { DIM(); hud(SRC, '2025年度'); K.bars(t, [HE, HN], { y: 420, max: 560, old: k ? 2 : 1 }); top(t, k ? '平日は' : '平日のネット', k ? 'ネットのほうが長い' : '183.9分', BLUE, k ? 0 : 0.4); return S; });
const AGE = ['10代', '20代', '30代', '40代', '50代', '60代', '70代'];
const ages = (t, on, lab) => {
  $g('ages').style.opacity = fade(t, 0.02, 99, 0.2);
  AGE.forEach((_, i) => { const e = $g('ag' + i), u = clamp((t - 0.2 - i * 0.09) / 0.25), tv = i >= on; e.style.opacity = u; e.style.background = tv ? RED : '#3f6aa8'; e.children[1].textContent = tv ? 'テレビ' : 'ネット'; e.style.transform = `scale(${tv ? 1 + 0.05 * Math.abs(Math.sin(t * 4)) : 1})`; });
  $g('agl').textContent = lab;
};
const sOld = two((t, d) => { DIM(); ages(t, 5, '平日 長いのはどっち？'); hud(SRC, '2025年度'); top(t, '平日もテレビのほうが長い', '60代と70代だけ', RED, d * 0.4); return S; });
const YT = ['休日 テレビ', 189.2 / 200, RED, '189.2分'], YN = ['休日 ネット', 192.9 / 200, BLUE, '192.9分'];
const sKyu = two((t, d) => { DIM(); hud(SRC, '2025年度'); K.bars(t, [YT, YN], { y: 420, max: 560 }); return S; });
const sSa = (t, d) => { DIM(); hud(SRC, '2025年度'); K.bars(t, [YT, YN], { y: 420, max: 560, old: 2 }); top(t, '休日の差（単純計算）', 'たった3.7分', GOLD, 0.1); return S; };
const s50 = (t, d) => { DIM(); ages(t, 4, '休日 長いのはどっち？'); hud(SRC, '2025年度'); top(t, '休日なら', '50代もテレビ', RED, 0.6); return S; };
const sMonth = two((t, d) => {      // 家族4人が、4つのスマホで、同じ番組を見ている
  shot('mark', t, d, 1.0, 1.05);
  FAM.forEach(([n, x], i) => { chr(n, { x, y: 1560, h: 790, clip: KT, sy: breathe(t + i) }); const e = $g('sc' + i); e.style.opacity = fade(t, 0.4 + i * 0.15, 99, 0.2); e.style.left = x + 'px'; e.style.transform = `translate(-50%,0) translateY(${Math.sin(t * 2.2 + i) * 6}px)`; });
  hud('日本中の家から テレビが消えた', '1か月後'); top(t, 'スマホ4台で', '同じ番組', GOLD, d * 0.5);
  return S;
});
const sKekka = two((t, d) => {
  shot('mark', t, d, 1.05, 1.12, -0.5, -0.6, 0.05, 0.05); pair(t, t < d * 0.5 ? 'g_sigh' : 'g_katamaru');
  top(t, '結果：本当に困ったのは 平日もテレビが長い', '60代と70代', GOLD, 0.3); hud(SRC, '2025年度');
  return S;
});
const sTwist = two((t, d) => { shot('mark', t, d, 1.04, 1.1, 0, 0, 0, 0, 0.9); FAM.forEach(([n, x], i) => chr(n, { x, y: 1560, h: 790, clip: KT, dark: 0.92, sy: breathe(t + i, 0.6) })); return S; });
const sAsk = (t, d) => { shot('mark', t, d, 1.0, 1.03); pair(t); return S; };

film({
  dir: '../assets/real0853/', bg: ['on', 'mark', 'oshi'],
  sp: ['g_mikan', 'g_katamaru', 'g_think', 'g_radio', 'g_phone', 'g_sigh', 'k_phone', 'k_happy', 'p_phone', 'p_happy', 'm_phone'],
  bubs: { e: ['…えっ？', '#fff', '#c84a4a'], nani0: ['（気づいてない）', '#fff', '#464c5c'], atta: ['あった！', '#2a1a00', '#ffd27a'], dare: ['困るのは だれ？', '#fff', '#464c5c'] },
  css: `
#gfx .cd{position:absolute;top:650px;transform:translateX(-50%);min-width:96px;height:96px;padding:0 16px;border-radius:48px;text-align:center;line-height:96px;color:#20242c;font-weight:900;box-shadow:0 10px 24px rgba(0,0,0,.35);opacity:0;white-space:nowrap}
#gfx .sc{position:absolute;top:640px;width:150px;height:96px;border-radius:14px;border:6px solid #18181c;background:linear-gradient(#c8404a 0 62%,#ffd9a0 62%);box-shadow:0 10px 24px rgba(0,0,0,.35);opacity:0}
#gfx .sc:after{content:"♪";position:absolute;left:0;right:0;top:4px;text-align:center;font-size:48px;color:#fff;font-weight:900}
#gfx .ages{position:absolute;left:60px;right:60px;top:400px;opacity:0;color:#fff;font-weight:900;text-align:center}
#gfx .ages .l{font-size:48px;margin-bottom:34px;text-shadow:0 4px 14px rgba(0,0,0,.65)}
#gfx .ages .w{display:flex;flex-wrap:wrap;justify-content:center;gap:20px}
#gfx .ages .a{width:220px;padding:20px 0 24px;border-radius:26px;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .ages .a b{display:block;font-size:40px}#gfx .ages .a i{display:block;font-style:normal;font-size:50px;line-height:1.2}`,
  html: `${[0, 1, 2, 3].map(i => `<div class="cd" id="cd${i}">3</div><div class="sc" id="sc${i}"></div>`).join('')}<div class="ages" id="ages"><div class="l" id="agl"></div><div class="w">${AGE.map((a, i) => `<div class="a" id="ag${i}"><b>${a}</b><i></i></div>`).join('')}</div></div>`,
  ids: ['cd0', 'cd1', 'cd2', 'cd3', 'sc0', 'sc1', 'sc2', 'sc3', 'ages'],
  shot0,
  plan: [
    ['みかんを持ったおじいちゃんが<br>固まり、', sKatamaru[0]],
    ['横の高校生は<br>スマホから顔も上げない。', sKatamaru[1]],
    ['1分後。年越しの<br>カウントダウンが、', sCount[0]],
    ['家族それぞれのスマホで、<br>バラバラに始まる。', sCount[1]],
    ['1時間後。おじいちゃんは、', sRadio[0]],
    ['ラジオを探して<br>押し入れを開ける。', sRadio[1]],
    ['でも、テレビが消えて<br>困るのは、だれなのか。', sQ],
    ['日本人が平日にテレビを見る<br>時間は、1日156.1分', sHei[0]],
    ['（2025年度 総務省の調査）。', sHei[1]],
    ['ネットは183.9分。', sNet[0]],
    ['もう、ネットのほうが長い。', sNet[1]],
    ['平日もテレビのほうが長いのは、', sOld[0]],
    ['60代と70代だけ。', sOld[1]],
    ['休日は、テレビ189.2分、', sKyu[0]],
    ['ネット192.9分。', sKyu[1]],
    ['差はたった3.7分（単純計算）。', sSa],
    ['休日なら、50代も<br>テレビのほうが長い。', s50],
    ['1か月後。こたつの家族4人が、', sMonth[0]],
    ['4つのスマホで、<br>同じ番組を見ている。', sMonth[1]],
    ['結果：テレビが消えて<br>本当に困ったのは、', sKekka[0]],
    ['平日もテレビが長い<br>60代と70代だった。', sKekka[1]],
    ['なくなったのは画面じゃなく、', sTwist[0]],
    ['家族で同じものを見る<br>時間だった。', sTwist[1]],
    ['あなたの家、テレビは<br>毎日つける？', sAsk],
  ],
  narr: { '家族4人': 'かぞくよにん', '4つ': 'よっつ', '60代': 'ろくじゅうだい', '70代': 'ななじゅうだい', '50代': 'ごじゅうだい', '日本人': 'にほんじん', '年越し': 'としこし', '1分後': 'いっぷんご', '1時間後': 'いちじかんご', '横の': 'よこの', '差は': 'さは' },
  send: '年末に実家に帰る家族のグループに うちはどっち派？ って送って。',
  note: 'テレビはリアルタイム視聴の時間です。3.7分は単純計算です。人物は架空です',
  src: '総務省情報通信政策研究所 令和7年度 情報通信メディアの利用時間と情報行動に関する調査報告書 概要（13〜79歳 1,800人。平日 テレビ156.1分・ネット183.9分、休日 テレビ189.2分・ネット192.9分）',
  meta: {
    id: '0853',
    v2: true,
    hookLine: '大みそかの夜のリビングで、こたつの前のテレビがポンと消えて、壁に四角い跡だけが残る。',
    series: '社会の消えたら',
    hookType: 'H2',
    cat: '社会・暮らし',
    title: 'もしも日本中の家から、テレビが消えたら？',
    titleHtml: 'もしも日本中の<br>家から、テレビが<br>消えたら？',
    mood: 'emotional', seed: 853, hits: [TP, [7, 0.3]], risers: [[6]], impacts: [[7, 0.6], [9, 0.6], [12, 0.4], [15, 0.4], [20, 0.4]],
    sfx: [[TP, 'poof'], [[2, 0.3], 'whoosh'], [[5, 0.3], 'whoosh'], [[6, 0.3], 'meter', 0.4]],
    ask: 'あなたの家、テレビは毎日つける？',
    hashtags: ['もしもラボ', 'もしも', '大みそか', 'テレビ', '社会の消えたら'],
    endStats: [['平日もテレビが長いのは', '60代と70代だけ', '2025年度'], ['平日 テレビとネット', '156.1分 と 183.9分', '2025年度'], ['休日の差', '3.7分', '単純計算']],
    sources: '出典：総務省 情報通信メディアの利用時間と情報行動に関する調査（2025年度）<br>※人物は架空です',
  },
});
