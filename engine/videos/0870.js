import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも日本中のランチ代が、会社持ちになったら？（台本 S291・リアル版）
// 背景 engine/real/0870/scenes.py（定食屋のレジ・から揚げ定食・昼休みの公園）、人物 sprites.py（会社員・店員・列の人）
// 民間の調査（食事補助の会社）と出して、国の統計とは言わない。300円未満は話題としてだけ。弁当・安いランチの人を笑わない。会社名・実在の店は出さない

const TP = 0.3, CL = 1052, SRC = '民間の調査（食事補助の会社）', YR = '2026年・1,344人';
const KY = { x: 300, y: 1720, h: 980 }, TN = { x: 735, y: 1555, h: 860, clip: CL };
function coin(x, y, s = 1, rot = 0, op = 1) { const e = $g('coin'); e.style.opacity = op; e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.transform = `translate(-50%,-50%) scale(${s * Math.max(0.12, Math.abs(Math.cos(rot)))},${s})`; }
function modoru(t, tp) { const u = ease(clamp((t - tp) / 0.4)); coin(lerp(640, 455, u), lerp(1015, 985, u) - Math.sin(u * Math.PI) * 190, lerp(1, 1.12, u), u * Math.PI * 3); }
function shot0(t) { shot('regi', t, 3.0, 1.0, 1.05); chr('t_niko', { ...TN, sy: breathe(t + 0.4) }); chr(t < TP + 0.35 ? 'k_dasu' : 'k_odoroki', { ...KY, sy: breathe(t), ...hop(t, TP + 0.4, 0.3, 28) }); modoru(t, TP); return S; }
const sIu = two((t, d) => { shot('regi', t, d, 1.0, 1.1, 0.2, 0.3); chr(Math.sin(t * 20) > 0 ? 't_talk' : 't_talk2', { ...TN, sy: breathe(t + 0.4) }); chr('k_odoroki', { ...KY, sy: breathe(t) }); coin(455, 985, 1.12); if (t > d * 0.3) bub('odai', 640, 660, t, d * 0.32); return S; });
const DIM = (b = 'regi', k = 0.28) => shot(b, 0, 1, 1.05, 1.05, 0, 0, 0, 0, k);
const sNet = three((t, d) => { shot('regi', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.6); chr('k_saifu', { x: 540, y: 1780, h: 1000, sy: breathe(t), dark: 0.85 }); bub('ima', 540, 700, t, 0.4); hud('ネットの本音（5ちゃんねるのまとめ）', '12月'); return S; });
const sDay1 = two((t, d) => {
  const v = t < d * 0.48; if (v) { shot('koen', t, d, 1.0, 1.05); chr('k_onigiri', { x: 540, y: 1740, h: 1000, sy: breathe(t) }); bub('oni', 540, 720, t, 0.3); }
  else { shot('regi', t, d, 1.0, 1.05); chr('t_niko', { ...TN, x: 800, sy: breathe(t) }); [['b', 640, 1660, 900], ['a', 400, 1720, 910], ['k', 150, 1790, 1000]].forEach(([k, x, y, h], i) => chr(k + '_narabu', { x: x + 14 * Math.sin(t * 1.4 + i), y, h, sy: breathe(t + i), lift: Math.abs(Math.sin(t * 5 + i)) * 10 })); chr('prop_karaage', { x: 880, y: 1050, h: 330 }); K.steam(t, 880, 950, 0.8, 0.9); }
  hud('日本中のランチが 会社持ち', '1日目'); return S;
});
const sQ = two((t, d) => { shot('regi', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(0.95, 0.6, clamp(t / d))); chr('k_think', { x: 540, y: 1780, h: 1000, sy: breathe(t) }); bub('kiri', 540, 700, t, 0.35); return S; });
const s55 = (t, d) => { DIM(); K.grid(t, 55.5, GOLD, `<span style="color:${GOLD}">1食 500円未満</span>`); hud(SRC, YR); top(t, '1食 500円未満の人', '55.5%', GOLD, 0.6); return S; };
const s78 = (t, d) => { DIM(); K.grid(t, 8, GREEN, `<span style="color:${GREEN}">1食 1,000円以上</span>`); hud(SRC, YR); top(t, '1,000円以上 使う人', '7.8%', GREEN, 0.5); return S; };
const sChu = (t, d) => { DIM(); K.grid(9, 8, GREEN, '会社員など 1,344人に聞いた'); hud(SRC, '2026年'); top(9, '1,000円以上 使う人', '7.8%', GREEN); return S; };
const s738 = (t, d) => { DIM(); K.grid(t, 74, RED, `<span style="color:${RED}">値上がりが 負担</span>`); hud(SRC, YR); top(t, '値上がりが負担', '73.8%', RED, 0.6); return S; };
const s22 = two((t, d) => { shot('koen', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.7); chr('k_hara', { x: 540, y: 1740, h: 980, sy: breathe(t, 0.5) }); if (t > d * 0.45) bub('nuku', 540, 760, t, d * 0.47); hud(SRC, '負担と答えた人のうち'); top(t, '昼を抜く・量を減らす', '22.0%', RED, 0.4); return S; });
const HB = [['補助が 出ている人', 0.72 * 5.8 / 66.9, GRAY, '5.8%'], ['補助が ほしい人', 0.72, GOLD, '66.9%']];
const s58 = two((t, d) => { DIM(); K.bars(t, HB.slice(0, 1), { y: 430 }); hud('会社からの 食事の補助', YR); if (t > d * 0.45) top(t, '出ている人は', 'たったの 5.8%', RED, d * 0.47); return S; });
const s669 = (t, d) => { DIM(); K.bars(t, HB, { y: 430, old: 1 }); hud('会社からの 食事の補助', YR); return S; };
const s12 = two((t, d) => { DIM('zen', 0.4); const v = t < d * 0.55; K.big(t, v ? '500円 × 20日' : '12万円', v ? '× 12か月' : '500円 × 20日 × 12か月', { lab: v ? '1食500円なら' : '1年で', col: GOLD, y: 410, size: v ? 118 : 200 }); hud('1人分（単純計算）', '1年'); return S; });
const sKoen = two((t, d) => { shot('koen', t, d, 1.0, 1.06); const o = 1 - clamp((t - d * 0.5) / 0.7); if (o > 0) chr('k_pan', { x: 540, y: 1560, h: 760, sy: breathe(t, 0.6), op: o }); hud('日本中のランチが 会社持ち', '1か月後'); if (t > d * 0.6) top(t, '1人で パンをかじる人', '減っている', GREEN, d * 0.62); return S; });
const sKekka = two((t, d) => { shot('zen', t, d, 1.0, 1.08, 0, 0, 0, 0, 0.92); K.steam(t, 400, 1290, 0.7, 1.1); K.steam(t + 1, 720, 1330, 0.7, 1); coin(540, 700 - Math.abs(Math.sin(t * 3)) * 30, 2.1, t * 1.6); hud('500円 × 20日 × 12か月（単純計算）', '1人1年'); top(t, '結果：財布に 残ったのは', '約12万円', GOLD, 0.35); return S; });
const sTwist = two((t, d) => { shot('regi', t, d, 1.0, 1.07); const v = t < d * 0.55; chr('t_niko', { ...TN, x: 800, sy: breathe(t) }); chr('a_warai', { x: 830, y: 1740, h: 900, sy: breathe(t + 0.5) }); chr('b_warai', { x: 250, y: 1740, h: 930, sy: breathe(t + 0.2) }); chr(v ? 'k_hara' : 'k_guts', { x: 540, y: 1800, h: 1000, sy: breathe(t), ...hop(t, d * 0.55, 0.32, 44) }); if (!v) bub('gogo', 540, 690, t, d * 0.57); return S; });
const sAsk = (t, d) => { shot('regi', t, d, 1.0, 1.03); chr('t_niko', { ...TN, sy: breathe(t + 0.4) }); chr('k_dasu', { ...KY, sy: breathe(t) }); coin(640, 1015); return S; };

film({
  dir: '../assets/real0870/', bg: ['regi', 'zen', 'koen'],
  sp: ['k_dasu', 'k_odoroki', 'k_onigiri', 'k_narabu', 'k_saifu', 'k_think', 'k_guts', 'k_hara', 'k_pan', 't_niko', 't_talk', 't_talk2', 'a_narabu', 'a_warai', 'b_narabu', 'b_warai', 'prop_karaage'],
  bubs: { odai: ['お代は 会社から もらってます', '#2a1a00', '#ffd27a'], ima: ['今日も 300円で…', '#fff', '#464c5c'], oni: ['いつもは おにぎり1個', '#fff', '#464c5c'], kiri: ['みんな いくら？', '#fff', '#464c5c'], nuku: ['昼は 抜こ…', '#fff', '#464c5c'], gogo: ['午後も いける！', '#2a1a00', '#ffd27a'] },
  css: `#gfx #coin{position:absolute;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle at 36% 30%,#fff3c4,#e8bc4a 46%,#b8862a);border:6px solid #a87820;box-sizing:border-box;color:#6a4a10;font-size:42px;font-weight:900;line-height:108px;text-align:center;box-shadow:0 12px 24px rgba(0,0,0,.4);opacity:0}`,
  html: '<div id="coin">500</div>', ids: ['coin'],
  shot0,
  plan: [
    ['店員が言う。', sIu[0]],
    ['お代は、会社から<br>もらってます。', sIu[1]],
    ['ネットの本音から。<br>会社員のランチ、', sNet[0]],
    ['300円未満が<br>いちばん多いらしい', sNet[1]],
    ['（5ちゃんねるのまとめ<br>12月）。', sNet[2]],
    ['1日目。おにぎり<br>1個だった人が、', sDay1[0]],
    ['から揚げ定食の列に並ぶ。', sDay1[1]],
    ['でも、今のランチは、', sQ[0]],
    ['どれくらい切りつめ<br>られているのか。', sQ[1]],
    ['1食500円未満の人が、<br>55.5%。', s55],
    ['1,000円以上使う人は、<br>7.8%', s78],
    ['（2026年 会社員など <br>1,344人の調査）。', sChu],
    ['値上がりが負担と<br>答えた人は、73.8%。', s738],
    ['その中の22.0%は、', s22[0]],
    ['昼ごはんを抜くか、<br>量を減らしていた。', s22[1]],
    ['会社から食事の補助が<br>出ている人は、', s58[0]],
    ['たったの5.8%。', s58[1]],
    ['ほしい人は、66.9%。', s669],
    ['1食500円、月20日なら、', s12[0]],
    ['1年で12万円（単純計算）。', s12[1]],
    ['1か月後。昼休みの公園から、', sKoen[0]],
    ['1人でパンをかじる人が<br>減っている。', sKoen[1]],
    ['結果：昼ごはんが<br>会社持ちになったら、', sKekka[0]],
    ['1人1年 約12万円が、<br>財布に残った。', sKekka[1]],
    ['みんなが削っていたのは、', sTwist[0]],
    ['ぜいたくじゃなく、<br>午後の元気だった。', sTwist[1]],
    ['今日のランチ、<br>いくらだった？', sAsk],
  ],
  narr: { '300円未満': 'さんびゃくえんみまん', '500円未満': 'ごひゃくえんみまん', '500円': 'ごひゃくえん', '1,000円以上': 'せんえんいじょう', '1食': 'いっしょく', '1個': 'いっこ', '月20日': 'つきはつか', '1年で': 'いちねんで', '12万円': 'じゅうにまんえん', '1人で': 'ひとりで', '1人1年': 'ひとりいちねん', '抜くか': 'ぬくか', '削って': 'けずって', 'お代': 'おだい', '会社持ち': 'かいしゃもち', '列': 'れつ', '今の': 'いまの', '今日': 'きょう', '1,344人': 'せんさんびゃくよんじゅうよにん' },
  send: '同僚のグループに うちの会社もやって って送って。',
  note: '調査は食事補助のサービスの会社によるインターネット調査で、国の統計ではありません。300円未満が多いという話題には、弁当を持っていく人も入っています。12万円は500円×20日×12か月の単純計算で、税金の扱いは計算に入れていません。人物とお店は架空です',
  src: '働く人のランチ調査（2026年12月7日発表。全国の働く20〜50代 1,344人・民間のインターネット調査）',
  meta: {
    id: '0870', v2: true,
    hookLine: '昼休みの定食屋のレジで、会社員が出した500円玉が、スッと手の中に戻ってくる。',
    series: 'お財布のもしも', hookType: 'H2', cat: 'お金・経済',
    title: 'もしも日本中のランチ代が、会社持ちになったら？',
    titleHtml: 'もしも日本中の<br>ランチ代が、会社<br>持ちになったら？',
    mood: 'hopeful', seed: 870, hits: [TP + 0.1, [9, 0.5]], risers: [[8]], impacts: [[9, 0.5], [12, 0.5], [16, 0.3], [19, 0.3], [23, 0.4]],
    sfx: [[TP, 'whoosh'], [[6, 0], 'whoosh'], [[21, 0.2], 'poof']],
    ask: '今日のランチ、いくらだった？',
    hashtags: ['もしもラボ', 'もしも', 'ランチ', '会社員', 'お財布のもしも'],
    endStats: [['1食 500円未満の人', '55.5%', '民間の調査・1,344人'], ['補助が 出ている人', '5.8%', 'ほしい人は 66.9%'], ['1食500円が 浮くと', '1年 約12万円', '月20日・単純計算']],
    sources: '出典：働く人のランチ調査（2026年12月・食事補助の会社の調査）<br>※国の統計ではありません。人物とお店は架空です',
  },
});
