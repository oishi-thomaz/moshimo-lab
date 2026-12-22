import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, chr, breathe, hop, shake, bub, hearts } from '../real.js';
import { K, film, two, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも日本中の独身に、一斉に恋人ができたら？（台本 S279・リアル版）
// 背景 engine/real/0852/scenes.py（クリスマス前の駅前のベンチ・夜のワンルーム）、人物 sprites.py（会社員・女性・大学生と、その横に現れる恋人）
// 恋人のいない人・望まない人のどちらも笑わない。調査は 異性との交際 をたずねたものなので画面にそう書く。実在のアプリ・チキンの店は出さない

const SRC = '18〜34歳の独身（異性との交際）';
// ---------- 置き場所（ベンチに座る。y＝足もと） ----------
const Y = 1420, H = 640;
const PAIR = [['a', 150 + 60, 'b', 390], ['c', 510, 'd', 690], ['e', 850, 'f', 1010]];
const POPS = [0.14, 0.3, 0.46];
function bench(t, { pops = POPS, dark = 1, a = null, only = false } = {}) {
  PAIR.forEach(([m, mx, n, nx], i) => {
    const on = !only && t >= pops[i], q = hop(t, pops[i] + 0.12, 0.35, 30);
    const nm = m === 'a' ? (a || (on ? 'a_bikkuri' : 'a_chi')) : on ? m + '_odoroki' : m + '_sit';
    chr(nm, { x: mx, y: Y, h: H, dark, sy: breathe(t + i), lift: on ? q.lift : 0 });
    if (on) { const u = clamp((t - pops[i]) / 0.22); chr(n + '_sit', { x: nx, y: Y, h: H, dark, sx: 0.5 + 0.5 * easeBack(u), sy: (0.3 + 0.7 * easeBack(u)) * breathe(t + i + 0.5), op: clamp(u * 3) }); }
  });
}
function shot0(t) {
  shot('eki', t, 3.0, 1.0, 1.03, 0, 0, 0, 0);
  bench(t);
  el.flash.style.opacity = POPS.some(p => t > p && t < p + 0.05) ? 0.16 : 0;
  return S;
}
const sOtosu = two((t, d) => {      // となりを見て、チキンを落とす
  shot('eki', t, d, 1.3, 1.38, -1, -1, 0.1, 0.12);
  const t0 = d * 0.56, u = clamp((t - t0) / 0.45);
  bench(9 + t, { a: t < t0 ? 'a_bikkuri' : 'a_drop' });
  if (t >= t0) chr('prop_tori', { x: 120 - u * 10, y: lerp(1080, 1500, u * u), h: 330, rot: u * 2.6 });
  hearts(t, 0.9, 395, 760);
  return S;
});
const sNet = two((t, d) => {
  shot('eki', t, d, 1.0, 1.04, 0, 0, 0, 0, 0.55); bench(9 + t, { dark: 0.55, a: 'a_drop' });
  bub('donna', 540, 760, t, 0.3); hud('ネットの本音（はてな匿名ダイアリー）', '12月');
  return S;
});
const sDay1 = two((t, d) => {       // メッセージの返し方が分からず、30分悩む
  shot('heya', t, d, 1.0, 1.06, 0, 0, 0, 0.1);
  chr('a_nayami', { x: 300, y: 1560, h: 850, clip: 1150, sy: breathe(t) });
  const min = Math.min(30, Math.round(30 * clamp(t / (d * 0.85))));
  K.chat(t, '恋人', [[0.1, 'おやすみ♡'], [d * 0.3, 'えっと…', 1], [d * 0.55, '入力中', 1]], 330);
  document.getElementById('kchat').style.transform = 'translateX(200px) scale(.78)';
  hud('日本中の独身に 恋人', '1日目'); top(t, '返事を考えて', min + '分', RED, 0.2);
  return S;
});
const sQ = (t, d) => {
  shot('eki', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(0.9, 0.6, clamp(t / d)));
  chr('a_think', { x: 540, y: 1800, h: 960, sy: breathe(t), dark: 0.9 }); bub('nani', 540, 740, t, 0.3);
  return S;
};
const DIM = () => shot('eki', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
const sIru = [0, 1].map(k => (t, d) => {
  DIM(); hud(SRC, '2021年');
  const A = { l: '恋人か婚約者がいる<br>男性', v: '21.1%', c: BLUE }, B = { l: '恋人か婚約者がいる<br>女性', v: '27.8%', c: PINK };
  K.two(k ? 9 : t, A, k ? B : null, k ? { t1: 9.0 - 0 } : {});
  if (k) { K.two(t + 0.5, A, B, { t0: -1, t1: 0.6 }); }
  return S;
});
const sInai = [['男性', 72.2, BLUE], ['女性', 64.2, PINK]].map(([w, v, c]) => (t, d) => {
  DIM(); hud(SRC, '2021年'); K.grid(t, Math.round(v), c, `異性の交際相手が いない ${w}`); top(t, `交際相手がいない ${w}`, v.toFixed(1) + '%', c); return S;
});
const sNozo = [['男性', 72, 33.5, BLUE], ['女性', 64, 34.1, PINK]].map(([w, n, v, c]) => (t, d) => {
  DIM(); hud(SRC, '2021年'); K.grid(t, n, c, `<span style="color:${GOLD}">黄色＝交際を望んでいない ${w}</span>`, { from: n, n2: Math.round(v * clamp((t - 0.2) / 0.8)), col2: GOLD });
  top(t, `交際を望んでいない ${w}`, v.toFixed(1) + '%', GOLD); return S;
});
const sPeak = two((t, d) => {
  DIM(); hud('恋人がいる割合のピーク', '18〜34歳の独身');
  K.two(t, { l: '男性のピーク', v: '2005年', s: '27.1% → 21.1%', c: BLUE }, { l: '女性のピーク', v: '2002年', s: '37.1% → 27.8%', c: PINK }, { t1: d * 0.45 });
  return S;
});
const sNetde = two((t, d) => {
  DIM(); hud('恋人がいる人のうち', '2021年');
  K.bars(t, [['ネットで知り合った 男性', 0.55, BLUE, '11.9%'], ['ネットで知り合った 女性', 0.83, PINK, t > d * 0.45 ? '17.9%' : '']].slice(0, t > d * 0.45 ? 2 : 1), { y: 400, old: t > d * 0.45 ? 1 : 0 });
  return S;
});
const sMonth = two((t, d) => {      // 3人に1人は、またベンチにひとり
  shot('eki', t, d, 1.0, 1.05);
  const t0 = d * 0.3;
  PAIR.forEach(([m, mx, n, nx], i) => {
    const go = i === 0 ? clamp((t - t0) / 0.5) : 0;
    chr(m === 'a' ? (go > 0.5 ? 'a_sumashi' : 'a_drop') : m + '_odoroki', { x: mx, y: Y, h: H, sy: breathe(t + i) });
    if (go < 1) chr(n + '_sit', { x: nx, y: Y, h: H, sy: breathe(t + i + 0.5), op: 1 - go });
  });
  if (t > t0 + 0.6) bub('hitori', 260, 770, t, t0 + 0.6);
  hud('日本中の独身に 恋人', '1か月後'); top(t, '交際を望んでいなかった', '3人に1人', GOLD, t0);
  return S;
});
const sKekka = two((t, d) => {
  shot('eki', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.45);
  const h = d * 0.5; K.grid(t, 72, BLUE, t < h ? '相手がいない人 約7割' : `<span style="color:${GOLD}">その約半分は 望んでいない</span>`, { n2: t > h ? Math.round(34 * clamp((t - h) / 0.7)) : 0, col2: GOLD, from: t > 1.2 ? 72 : 0 });
  top(t, t < h ? '結果：交際相手がいない 独身' : 'そのうち 望んでいない人', t < h ? '約7割' : '約半分', GOLD, 0.2); hud(SRC, '2021年');
  return S;
});
const sTwist = two((t, d) => {
  shot('eki', t, d, 1.3, 1.4, -0.5, -0.55, 0.1, 0.12, 0.9); PAIR.forEach(([m, mx], i) => chr(m === 'a' ? 'a_sumashi' : m + '_sit', { x: mx, y: Y, h: H, sy: breathe(t + i) }));
  return S;
});
const sAsk = (t, d) => { shot('eki', t, d, 1.0, 1.03); bench(9 + t); return S; };

film({
  dir: '../assets/real0852/', bg: ['eki', 'heya'],
  sp: ['a_chi', 'a_bikkuri', 'a_drop', 'a_sumashi', 'a_nayami', 'a_think', 'b_sit', 'c_sit', 'c_odoroki', 'd_sit', 'e_sit', 'e_odoroki', 'f_sit', 'prop_tori'],
  bubs: { donna: ['付き合うって どんな感じ？', '#fff', '#464c5c'], nani: ['いない人って 何人？', '#fff', '#464c5c'], hitori: ['やっぱり これ', '#2a1a00', '#ffd27a'] },
  shot0,
  plan: [
    ['ひとりでチキンを持っていた<br>会社員が、', sOtosu[0]],
    ['となりを見て、チキンを落とす。', sOtosu[1]],
    ['ネットの本音から。<br>好きな人と付き合うって、', sNet[0]],
    ['実際どんな感じ？<br>（はてな匿名ダイアリー 12月）', sNet[1]],
    ['1日目。メッセージの返し方が<br>分からず、', sDay1[0]],
    ['30分悩む。', sDay1[1]],
    ['でも、恋人がいない人は、<br>どれくらいいるのか。', sQ],
    ['18〜34歳の独身で、恋人か<br>婚約者がいる男性は、21.1%。', sIru[0]],
    ['女性は27.8%（2021年<br>出生動向基本調査）。', sIru[1]],
    ['異性の交際相手が<br>だれもいない人は、男性72.2%、', sInai[0]],
    ['女性64.2%。', sInai[1]],
    ['しかも、男性の33.5%、', sNozo[0]],
    ['女性の34.1%は、<br>交際を望んでいなかった。', sNozo[1]],
    ['恋人がいる割合のピークは、<br>男性は2005年、', sPeak[0]],
    ['女性は2002年。', sPeak[1]],
    ['いまの恋人とネットで知り<br>合った人は、男性11.9%、', sNetde[0]],
    ['女性17.9%。', sNetde[1]],
    ['1か月後。3人に1人は、<br>恋人よりひとりの時間を選んで、', sMonth[0]],
    ['またベンチにひとりで<br>座っている。', sMonth[1]],
    ['結果：独身の7割は、<br>交際相手がいなかった。', sKekka[0]],
    ['でも、その約半分は、<br>ほしいとも思っていなかった。', sKekka[1]],
    ['恋人がいないのは、さみしい人<br>だけじゃなく、', sTwist[0]],
    ['ひとりを選んだ人でもあった。', sTwist[1]],
    ['恋人、ほしい？<br>ひとりがいい？', sAsk],
  ],
  narr: { '好きな人': 'すきなひと', '実際': 'じっさい', '返し方': 'かえしかた', '30分': 'さんじゅっぷん', '悩む': 'なやむ', '18〜34歳': 'じゅうはっさいから さんじゅうよんさい', '異性': 'いせい', '3人に1人': 'さんにんにひとり', '独身の7割': 'どくしんのななわり', '約半分': 'やくはんぶん', '2005年': 'にせんごねん', '2002年': 'にせんにねん', '会社員': 'かいしゃいん' },
  send: 'クリスマス前にひとりの友だちに 7割らしい って送って。',
  note: '約半分は、交際を望んでいない人（未婚者全体の男性33.5%・女性34.1%）を、交際相手がいない人（72.2%・64.2%）で割った単純計算です。調査は異性との交際をたずねたものです。ネットで知り合った割合は、恋人がいる人のうちの数字です。人物は架空です',
  src: '国立社会保障・人口問題研究所 第16回出生動向基本調査 結果の概要（2021年。18〜34歳の未婚者）',
  meta: {
    id: '0852',
    v2: true,
    hookLine: 'クリスマス前の駅前のベンチで、ひとりで座っていた人たちの横に、ポン、ポン、ポンと恋人が現れる。',
    series: '男と女のもしも',
    hookType: 'H2',
    cat: '男女・家族',
    title: 'もしも日本中の独身に、一斉に恋人ができたら？',
    titleHtml: 'もしも日本中の<br>独身に、一斉に<br>恋人ができたら？',
    mood: 'hopeful', seed: 852, hits: [POPS[0], [9, 0.3]], risers: [[6]], impacts: [[7, 0.6], [9, 0.6], [12, 0.6], [19, 0.3], [20, 0.4]],
    sfx: [[POPS[0], 'poof'], [POPS[1], 'poof'], [POPS[2], 'poof'], [[1, 0.2], 'whoosh'], [[2, 0.3], 'whoosh'], [[6, 0.3], 'meter', 0.4], [[17, 1.2], 'poof']],
    ask: '恋人、ほしい？ ひとりがいい？',
    hashtags: ['もしもラボ', 'もしも', '恋人', 'クリスマス', '男と女のもしも'],
    endStats: [['交際相手がいない 独身', '男性 72.2%・女性 64.2%', '2021年'], ['交際を望んでいない', '男性 33.5%・女性 34.1%', '2021年'], ['恋人か婚約者がいる', '男性 21.1%・女性 27.8%', '2021年']],
    sources: '出典：国立社会保障・人口問題研究所 第16回出生動向基本調査（2021年）<br>※異性との交際をたずねた調査。人物は架空です',
  },
});
