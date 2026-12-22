import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも日本中のメガネが、一瞬で消えたら？（台本 S275・リアル版）
// 背景 engine/real/0859/scenes.py（高校の教室・席から見た黒板・学校の廊下）、人物 sprites.py（メガネの高校生・先生）
// 裸眼視力の区分なので メガネの人数 とは言わない。目の悪い人を笑わない。視力の低下の原因は言い切らない。調査時期の違う 令和2〜5年度 は使わない

const SRC = '学校保健統計（裸眼の視力1.0未満）';
const DESK = [['e', 256, 1249, 455, 960], ['c', 947, 1385, 590, 1050], ['b', 133, 1385, 590, 1050], ['a', 540, 1610, 830, 1171]];   // 奥の席から
const TP = 0.3;
function kids(t, st, { dark = 1, lift = false } = {}) {
  DESK.forEach(([k, x, y, h, clip], i) => { const s = typeof st === 'function' ? st(k, i) : st; chr(`${k}_${s}`, { x, y, h, clip, dark, sy: breathe(t + i * 0.4), ...(lift ? hop(t, lift + i * 0.04, 0.32, 26) : {}) }); });
}
function boke(px) { const e = $g('boke'); e.style.opacity = px > 0.2 ? 1 : 0; const f = `blur(${px.toFixed(1)}px)`; e.style.backdropFilter = f; e.style.webkitBackdropFilter = f; }
function megas(t, tp) {        // 消えたメガネが ポンと飛んで消える
  DESK.forEach(([, x, y, h], i) => { const e = $g('me' + i), u = clamp((t - tp - i * 0.03) / 0.4), k = h / 830; e.style.opacity = u > 0 && u < 1 ? 1 - u : 0; e.style.left = x + 'px'; e.style.top = y - h * 0.86 - 130 * k * easeOut(u) + 'px'; e.style.transform = `translate(-50%,-50%) scale(${k * (1 + u * 0.5)}) rotate(${(i % 2 ? 1 : -1) * 24 * u}deg)`; });
}
function shot0(t) {
  shot('seki', t, 3.0, 1.0, 1.04, 0, 0, 0, 0.1); kids(t, t < TP ? 'megane' : t < 1.5 ? 'nashi' : 'hosome', { lift: TP }); megas(t, TP);
  el.flash.style.opacity = t > TP && t < TP + 0.06 ? 0.3 : 0; return S;
}
const sKoku = two((t, d) => {       // 黒板の字がぐにゃっとにじんで、教室じゅうが目を細める
  const v = t < d * 0.55;
  if (v) { shot('ita', t, d, 1.6, 1.7, 0, 0, -0.35, -0.35); boke(18 * ease(clamp((t - 0.35) / 0.8)) + 2 * Math.sin(t * 5)); }
  else { shot('seki', t, d, 1.02, 1.06); kids(t, 'hosome'); bub('nani1', 540, 740, t, d * 0.6); }
  return S;
});
const sSensei = two((t, d) => { shot('ita', t, d, 1.0, 1.06); chr('t_komaru', { x: 540, y: 1640, h: 900, sy: breathe(t) }); boke(16 + 2 * Math.sin(t * 4)); if (t > d * 0.35) bub('dare', 540, 680, t, d * 0.4); hud('日本中のメガネが 消えた', '1分後'); return S; });
const sRoka = two((t, d) => {       // 友だちに手をふったら、知らない人だった
  shot('roka', t, d, 1.0, 1.05); const v = t < d * 0.5;
  chr('c_hatena', { x: 800, y: 1660, h: 830, sy: breathe(t + 0.3) }); chr(v ? 'a_furu' : 'a_hazukashi', { x: 310, y: 1770, h: 930, sy: breathe(t), ...(v ? { rot: Math.sin(t * 9) * 0.03 } : {}) });
  if (v) { bub('oi', 300, 790, t, 0.2); boke(0); } else bub('dochira', 790, 800, t, d * 0.52); hud('日本中のメガネが 消えた', '1時間後'); return S;
});
const sQ = (t, d) => { shot('seki', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d))); chr('a_think', { x: 540, y: 1790, h: 950, sy: breathe(t) }); bub('nani', 540, 740, t, 0.3); return S; };
const DIM = () => shot('seki', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
const s71 = two((t, d) => { DIM(); K.grid(t, 72, GOLD, '裸眼の視力が 1.0に届かない 高校生'); hud(SRC, '2025年度'); top(t, '高校生', '71.51%', GOLD, 0.5); return S; });
const s29 = (t, d) => { DIM(); K.grid(t, 29, GOLD, '1クラス 40人なら（単純計算）', { total: 40, per: 8 }); hud(SRC, '2025年度'); top(t, '40人の教室なら', '約29人', GOLD, 0.5); return S; };
const KO = ['高校生', 0.93, GOLD, '71.5%'], CH = ['中学生', 0.93 * 59.35 / 71.51, BLUE, '59.35%'], SH = ['小学生', 0.93 * 36.07 / 71.51, GREEN, '36.07%'];
const sCh = [0, 1].map(k => (t, d) => { DIM(); K.cols(t, [KO, CH, SH].slice(0, k + 2), { old: k + 1 }); hud(SRC, '2025年度'); return S; });
const s79 = (t, d) => { DIM(); K.big(t, '17.91%', '裸眼の視力 1.0未満', { lab: '1979年度の小学生', col: BLUE }); hud(SRC, '1979年度'); return S; };
const s2b = two((t, d) => { DIM(); K.line(t, [['1979年度', 17.91, '17.91%'], ['2025年度', 36.07, '36.07%']], 0, 42, RED, { d: d * 0.4 }); hud('小学生（裸眼の視力1.0未満）', '46年'); if (t > d * 0.4) top(t, '小学生の割合は 46年で（単純計算）', '約2倍', RED, d * 0.45); return S; });
const sMonth = two((t, d) => {      // 席は、前から順に、目の悪い人で埋まっている
  shot('seki', t, d, 1.0, 1.05); kids(t, 'hosome'); DESK.forEach(([k, x, y, h], i) => bub('n' + i, x, y - h - 12, t, 0.5 + (3 - i) * 0.35)); hud('日本中のメガネが 消えた', '1か月後'); return S;
});
const sKekka = two((t, d) => { shot('seki', t, d, 1.0, 1.05); kids(t, 'nashi'); hud(SRC, '2025年度'); top(t, '結果：視力が1.0に届かない高校生', '10人に7人', GOLD, 0.3); return S; });
const sTwist = two((t, d) => { shot('seki', t, d, 1.02, 1.1, 0, 0, 0, 0, 0.95); kids(t, t < d * 0.5 ? 'nashi' : 'megane'); return S; });
const sAsk = (t, d) => { shot('seki', t, d, 1.0, 1.03); kids(t, 'hosome'); return S; };

film({
  dir: '../assets/real0859/', bg: ['seki', 'ita', 'roka'],
  sp: [...['a', 'b', 'c', 'e'].flatMap(k => ['megane', 'nashi', 'hosome'].map(s => k + '_' + s)), 'a_furu', 'a_hazukashi', 'a_think', 'c_hatena', 't_komaru'],
  bubs: { nani1: ['…なんて書いてある？', '#fff', '#464c5c'], dare: ['先生…ですよね？', '#fff', '#464c5c'], oi: ['おーい！', '#2a1a00', '#ffd27a'], dochira: ['…だれ？', '#fff', '#464c5c'], nani: ['困るのは 何人？', '#fff', '#464c5c'], n0: ['0.7', '#20242c', '#fff'], n1: ['0.3', '#20242c', '#fff'], n2: ['0.3', '#20242c', '#fff'], n3: ['0.1', '#20242c', '#ffd27a'] },
  css: `#gfx .boke{position:absolute;inset:0;opacity:0}#gfx .bub{z-index:3}#logo,#hud,#sub,#topstat,#title{z-index:5}#end{z-index:6}
#gfx .me{position:absolute;opacity:0;width:230px;height:90px}#gfx .me i{position:absolute;top:0;width:92px;height:78px;border:10px solid #16161a;border-radius:16px;box-sizing:border-box;background:rgba(200,230,255,.35)}#gfx .me i:first-child{left:0}#gfx .me i:last-child{right:0}#gfx .me b{position:absolute;left:88px;top:24px;width:54px;height:10px;background:#16161a}`,
  html: `<div class="boke" id="boke"></div>${[0, 1, 2, 3].map(i => `<div class="me" id="me${i}"><i></i><b></b><i></i></div>`).join('')}`, ids: ['boke', 'me0', 'me1', 'me2', 'me3'],
  shot0,
  plan: [
    ['黒板の字がぐにゃっと<br>にじんで、', sKoku[0]],
    ['教室じゅうが目を細める。', sKoku[1]],
    ['1分後。先生の顔が、', sSensei[0]],
    ['だれだか分からない。', sSensei[1]],
    ['1時間後。廊下で友だちに<br>手をふったら、', sRoka[0]],
    ['知らない人だった。', sRoka[1]],
    ['でも、メガネなしの目で<br>困るのは、何人なのか。', sQ],
    ['裸眼で視力1.0に<br>届かない高校生は、', s71[0]],
    ['71.51%（2025年度<br>学校保健統計）。', s71[1]],
    ['教室の40人なら、<br>約29人（単純計算）。', s29],
    ['中学生は59.35%。', sCh[0]],
    ['小学生も36.07%。', sCh[1]],
    ['1979年度の小学生は、<br>17.91%だった。', s79],
    ['小学生の割合は、46年で', s2b[0]],
    ['約2倍になった（単純計算）。', s2b[1]],
    ['1か月後。教室の席は、', sMonth[0]],
    ['前から順に、目の悪い人で<br>埋まっている。', sMonth[1]],
    ['結果：メガネが消えたら、', sKekka[0]],
    ['高校生の10人に7人が、<br>視力1.0に届かなくなった。', sKekka[1]],
    ['メガネはもう、', sTwist[0]],
    ['少数派の持ち物じゃなかった。', sTwist[1]],
    ['あなたの裸眼の視力、<br>1.0ある？', sAsk],
  ],
  narr: { '裸眼': 'らがん', '40人': 'よんじゅうにん', '約29人': 'やくにじゅうきゅうにん', '1979年度': 'せんきゅうひゃくななじゅうきゅうねんど', '46年': 'よんじゅうろくねん', '約2倍': 'やくにばい', '10人に7人': 'じゅうにんにななにん', '何人': 'なんにん', '1分後': 'いっぷんご', '1時間後': 'いちじかんご', '前から': 'まえから', '目を細める': 'めをほそめる', '1.0': 'いってんぜろ', '廊下': 'ろうか' },
  send: 'メガネの友だちや コンタクトの家族に 教室の7割 って送って。',
  note: '裸眼の視力が1.0未満の人の割合で、メガネをかけている人の数ではありません。約29人・約2倍は単純計算です。人物は架空です',
  src: '文部科学省 令和7年度学校保健統計（2026年2月13日公表。裸眼視力1.0未満 高等学校71.51%・中学校59.35%・小学校36.07%、小学校の1979年度17.91%）',
  meta: {
    id: '0859',
    v2: true,
    hookLine: '高校の教室で、生徒たちの顔から、メガネが一斉にポンと消える。',
    series: '社会の消えたら',
    hookType: 'H2',
    cat: '社会・暮らし',
    title: 'もしも日本中のメガネが、一瞬で消えたら？',
    titleHtml: 'もしも日本中の<br>メガネが、一瞬で<br>消えたら？',
    mood: 'mystery', seed: 859, hits: [TP, [7, 0.3]], risers: [[6]], impacts: [[7, 0.6], [9, 0.5], [13, 0.4], [14, 0.4], [18, 0.4]],
    sfx: [[TP, 'poof'], [[0, 0.3], 'whoosh'], [[2, 0.2], 'whoosh'], [[6, 0.3], 'meter', 0.4]],
    ask: 'あなたの裸眼の視力、1.0ある？',
    hashtags: ['もしもラボ', 'もしも', 'メガネ', '視力', '社会の消えたら'],
    endStats: [['視力1.0に届かない 高校生', '71.51%', '2025年度'], ['40人の教室なら', '約29人', '単純計算'], ['小学生は 46年で', '約2倍', '17.91% → 36.07%']],
    sources: '出典：文部科学省 学校保健統計（2025年度）<br>※裸眼の視力1.0未満の割合。人物は架空です',
  },
});
