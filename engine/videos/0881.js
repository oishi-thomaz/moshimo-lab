import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしもランチ代が、全部会社持ちだったら？（台本 S305・リアル版。0870 の作り直し）
// 背景 engine/real/0881/scenes.py（定食屋のレジ・から揚げ定食・昼休みの公園）、人物 sprites.py（会社員・店員・列の人）
// 民間の調査（食事補助の会社）と出して、国の統計とは言わない。弁当・安いランチの人を笑わない。会社名・実在の店は出さない

const TP = 0.3, CL = 1052, SRC = '民間の調査（食事補助の会社）', YR = '2026年・1,344人';
const KY = { x: 300, y: 1720, h: 980 }, TN = { x: 735, y: 1555, h: 860, clip: CL };
function coin(x, y, s = 1, rot = 0, op = 1) { const e = $g('coin'); e.style.opacity = op; e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.transform = `translate(-50%,-50%) scale(${s * Math.max(0.12, Math.abs(Math.cos(rot)))},${s})`; }
function modoru(t, tp) { const u = ease(clamp((t - tp) / 0.4)); coin(lerp(640, 455, u), lerp(1015, 985, u) - Math.sin(u * Math.PI) * 190, lerp(1, 1.12, u), u * Math.PI * 3); }
function shot0(t) { shot('regi', t, 3.0, 1.0, 1.05); chr('t_niko', { ...TN, sy: breathe(t + 0.4) }); chr(t < TP + 0.35 ? 'k_dasu' : 'k_odoroki', { ...KY, sy: breathe(t), ...hop(t, TP + 0.4, 0.3, 28) }); modoru(t, TP); return S; }
const sNokoru = two((t, d) => { shot('regi', t, d, 1.0, 1.06, 0, 0, 0, 0, 0.62); chr('t_niko', { ...TN, sy: breathe(t + 0.4), dark: 0.65 }); chr('k_guts', { x: 540, y: 1790, h: 940, sy: breathe(t), dark: 0.85, ...hop(t, 0.1, 0.32, 34) }); K.rain(t + 3, 120, 960, 620, 1250, { n: 18, k: 0.9 }); K.big(t, Math.round(lerp(1, 12, ease(clamp(t / (d * 0.5))))) + '万円', '', { lab: '1年で 財布に残る', col: GOLD, y: 340, size: 210 }); hud('500円 × 20日 × 12か月（単純計算）', '約12万円'); return S; });
const DIM = (b = 'regi', k = 0.28) => shot(b, 0, 1, 1.05, 1.05, 0, 0, 0, 0, k);
const sDay1 = two((t, d) => {
  const v = t < d * 0.48; if (v) { shot('koen', t, d, 1.0, 1.05); chr('k_onigiri', { x: 540, y: 1740, h: 1000, sy: breathe(t) }); bub('oni', 540, 720, t, 0.3); }
  else { shot('regi', t, d, 1.0, 1.05); chr('t_niko', { ...TN, x: 800, sy: breathe(t) }); [['b', 640, 1660, 900], ['a', 400, 1720, 910], ['k', 150, 1790, 1000]].forEach(([k, x, y, h], i) => chr(k + '_narabu', { x: x + 14 * Math.sin(t * 1.4 + i), y, h, sy: breathe(t + i), lift: Math.abs(Math.sin(t * 5 + i)) * 10 })); chr('prop_karaage', { x: 880, y: 1050, h: 330 }); K.steam(t, 880, 950, 0.8, 0.9); }
  hud('ランチが 全部会社持ち', '1日目'); return S;
});
const sSha = two((t, d) => { shot('sha', t, d, 1.0, 1.08); chr(Math.sin(t * 13) > 0 ? 'x_den1' : 'x_den2', { x: 500, y: 1520, h: 900, clip: 1165, sy: breathe(t, 1.5) }); [0, 1, 2, 3, 4, 5].forEach(i => { const e = $g('ry' + i), u = clamp((t - i * 0.12) / 0.2); e.style.opacity = u; e.style.transform = `translateY(${(1 - u) * -260}px) rotate(${[-7, 5, -3, 8, -5, 3][i]}deg)`; }); hud('みんなの ランチの領収書', '社長室'); return S; });
const s55 = (t, d) => { DIM(); K.grid(t, 55.5, GOLD, `<span style="color:${GOLD}">1食 500円未満</span>`); hud(SRC, YR); top(t, '1食 500円未満の人', '55.5%', GOLD, 0.6); return S; };
const s78 = (t, d) => { DIM(); K.grid(t, 8, GREEN, `<span style="color:${GREEN}">1食 1,000円以上</span>`); hud(SRC, YR); top(t, '1,000円以上 使う人', '7.8%', GREEN, 0.5); return S; };
const sChu = (t, d) => { DIM(); K.grid(9, 55.5, GOLD, '会社員など 1,344人に聞いた'); hud(SRC, '2026年'); top(9, '1食 500円未満の人', '55.5%', GOLD); return S; };
const s738 = (t, d) => { DIM(); K.grid(t, 74, RED, `<span style="color:${RED}">値上がりが 負担</span>`); hud(SRC, YR); top(t, '値上がりが負担', '73.8%', RED, 0.6); return S; };
const s22 = two((t, d) => { shot('koen', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.7); chr('k_hara', { x: 540, y: 1740, h: 980, sy: breathe(t, 0.5) }); if (t > d * 0.45) bub('nuku', 540, 760, t, d * 0.47); hud(SRC, '負担と答えた人のうち'); top(t, '昼を抜く・量を減らす', '22.0%', RED, 0.4); return S; });
const HB = [['補助が 出ている人', 0.72 * 5.8 / 66.9, GRAY, '5.8%'], ['補助が ほしい人', 0.72, GOLD, '66.9%']];
const s58 = two((t, d) => { DIM(); K.bars(t, HB.slice(0, 1), { y: 430 }); hud('会社からの 食事の補助', YR); if (t > d * 0.45) top(t, '出ている人は', 'たったの 5.8%', RED, d * 0.47); return S; });
const s669 = (t, d) => { DIM(); K.bars(t, HB, { y: 430, old: 1 }); hud('会社からの 食事の補助', YR); return S; };
const sKekka = two((t, d) => { shot('zen', t, d, 1.0, 1.08, 0, 0, 0, 0, 0.92); K.steam(t, 400, 1290, 0.7, 1.1); K.steam(t + 1, 720, 1330, 0.7, 1); coin(540, 700 - Math.abs(Math.sin(t * 3)) * 30, 2.1, t * 1.6); hud('500円 × 20日 × 12か月（単純計算）', '1人1年'); top(t, '結果：財布に 残ったのは', '約12万円', GOLD, 0.35); return S; });
const sTwist = two((t, d) => { shot('regi', t, d, 1.0, 1.07); const v = t < d * 0.55; chr('t_niko', { ...TN, x: 800, sy: breathe(t) }); chr('a_warai', { x: 830, y: 1740, h: 900, sy: breathe(t + 0.5) }); chr('b_warai', { x: 250, y: 1740, h: 930, sy: breathe(t + 0.2) }); chr(v ? 'k_hara' : 'k_guts', { x: 540, y: 1800, h: 1000, sy: breathe(t), ...hop(t, d * 0.55, 0.32, 44) }); if (!v) bub('gogo', 540, 690, t, d * 0.57); return S; });
const sAsk = (t, d) => { shot('regi', t, d, 1.0, 1.03); chr('t_niko', { ...TN, sy: breathe(t + 0.4) }); chr('k_dasu', { ...KY, sy: breathe(t) }); coin(640, 1015); return S; };

film({
  dir: '../assets/real0881/', bg: ['regi', 'zen', 'koen', 'sha'],
  sp: ['k_dasu', 'k_odoroki', 'k_onigiri', 'k_narabu', 'k_guts', 'k_hara', 't_niko', 'x_den1', 'x_den2', 'a_narabu', 'a_warai', 'b_narabu', 'b_warai', 'prop_karaage'],
  bubs: { oni: ['いつもは おにぎり1個', '#fff', '#464c5c'], nuku: ['昼は 抜こ…', '#fff', '#464c5c'], gogo: ['午後も いける！', '#2a1a00', '#ffd27a'] },
  css: `#gfx #coin{position:absolute;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle at 36% 30%,#fff3c4,#e8bc4a 46%,#b8862a);border:6px solid #a87820;box-sizing:border-box;color:#6a4a10;font-size:42px;font-weight:900;line-height:108px;text-align:center;box-shadow:0 12px 24px rgba(0,0,0,.4);opacity:0}
#gfx .ry{position:absolute;width:210px;height:150px;background:#fbfaf4;border-radius:4px;box-shadow:0 10px 20px rgba(0,0,0,.4);color:#2a2f3a;font-size:26px;font-weight:900;text-align:center;opacity:0;padding-top:10px;box-sizing:border-box}#gfx .ry b{font-size:28px;letter-spacing:6px}#gfx .ry i{display:block;height:3px;background:#c8c6ba;margin:4px 16px}#gfx .ry u{display:block;text-decoration:none;color:#c8322e;font-size:38px}`,
  html: '<div id="coin">500</div>' + [0, 1, 2, 3, 4, 5].map(i => `<div class="ry" id="ry${i}" style="left:${700 + (i % 2) * 90}px;top:${880 - i * 46}px"><b>領収書</b><i></i>ランチ<u>¥${['11,500', '9,800', '12,400', '8,700', '13,200', '10,600'][i]}</u></div>`).join(''), ids: ['coin', 'ry0', 'ry1', 'ry2', 'ry3', 'ry4', 'ry5'],
  shot0,
  plan: [
    ['1年で約12万円が、', sNokoru[0]],
    ['財布に残る。', sNokoru[1]],
    ['おにぎり1個だった人が、', sDay1[0]],
    ['から揚げ定食の列に並ぶ。', sDay1[1]],
    ['社長だけが、<br>領収書の山を見て', sSha[0]],
    ['電卓をたたいている。', sSha[1]],
    ['今のランチは、1食500円<br>未満の人が55.5%', s55],
    ['（2026年 会社員など <br>1,344人の調査）。', sChu],
    ['1,000円以上使う人は、<br>7.8%。', s78],
    ['値上がりが負担と<br>答えた人は、73.8%。', s738],
    ['その中の22.0%は、', s22[0]],
    ['昼ごはんを抜くか、<br>量を減らしていた。', s22[1]],
    ['会社から食事の補助が<br>出ている人は、', s58[0]],
    ['たったの5.8%。', s58[1]],
    ['ほしい人は、66.9%。', s669],
    ['結果：1食500円、<br>月20日なら、', sKekka[0]],
    ['1年 約12万円が<br>戻ってきた。', sKekka[1]],
    ['みんなが削っていたのは、', sTwist[0]],
    ['ぜいたくじゃなく、<br>午後の元気だった。', sTwist[1]],
    ['今日のランチ、<br>いくらだった？', sAsk],
  ],
  narr: { '500円<br>未満': 'ごひゃくえんみまん', '500円未満': 'ごひゃくえんみまん', '1年 約12万円': 'いちねん やくじゅうにまんえん', '領収書': 'りょうしゅうしょ', '全部': 'ぜんぶ', '500円': 'ごひゃくえん', '1,000円以上': 'せんえんいじょう', '1食': 'いっしょく', '1個': 'いっこ', '月20日': 'つきはつか', '1年で': 'いちねんで', '12万円': 'じゅうにまんえん', '1人で': 'ひとりで', '1人1年': 'ひとりいちねん', '抜くか': 'ぬくか', '削って': 'けずって', 'お代': 'おだい', '会社持ち': 'かいしゃもち', '列': 'れつ', '今の': 'いまの', '今日': 'きょう', '1,344人': 'せんさんびゃくよんじゅうよにん' },
  send: '同僚のグループに うちの会社もやって って送って。',
  note: '調査は食事補助のサービスの会社によるインターネット調査で、国の統計ではありません。500円未満の人には、弁当を持っていく人も入っています。12万円は500円×20日×12か月の単純計算で、税金の扱いは計算に入れていません。人物とお店は架空です',
  src: '働く人のランチ調査（2026年12月7日発表。全国の働く20〜50代 1,344人・民間のインターネット調査）',
  meta: {
    id: '0881', v2: true, remakeOf: '0870',
    hookLine: '昼休みの定食屋のレジで、会社員が出した500円玉が、スッと手の中に戻ってくる。',
    series: '大人の本音', hookType: 'H2', cat: '仕事・会社',
    title: 'もしもランチ代が、全部会社持ちだったら？',
    titleHtml: 'もしもランチ代が、<br>全部会社持ち<br>だったら？',
    mood: 'hopeful', seed: 881, hits: [TP + 0.1, [0, 0.1]], risers: [[5]], impacts: [[0, 0.1], [6, 0.5], [9, 0.5], [13, 0.2], [16, 0.3]],
    sfx: [[TP, 'whoosh'], [[3, 0], 'whoosh'], [[4, 0.1], 'whoosh']],
    ask: '今日のランチ、いくらだった？',
    hashtags: ['もしもラボ', 'もしも', 'ランチ', '会社員', '会社の本音'],
    endStats: [['1食 500円未満の人', '55.5%', '民間の調査・1,344人'], ['補助が 出ている人', '5.8%', 'ほしい人は 66.9%'], ['1食500円が 浮くと', '1年 約12万円', '月20日・単純計算']],
    sources: '出典：働く人のランチ調査（2026年12月・食事補助の会社の調査）<br>※国の統計ではありません。人物とお店は架空です',
  },
});
