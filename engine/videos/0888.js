import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// 毎日1回のコンビニを、43年続けたら？（台本 S313・リアル版）
// 背景 engine/real/0888/scenes.py（架空のコンビニ もしもマート・車のある家・家の部屋）、人物 sprites.py（22歳〜65歳・店員・札束の家）
// 店や買う人を責めず、回数の話にする。今の金額が続いた場合の単純計算と出す

const JFA = '日本フランチャイズチェーン協会', DIM = (b = 'heya', k = 0.42) => shot(b, 0, 1, 1.05, 1.05, 0, 0, 0, 0, k);
const CK = { x: 560, y: 1330, h: 640, clip: 1055 }; // レジの店員
const wk = (t, p = 'o') => p + '_walk' + (1 + Math.floor(t / 0.16) % 4);
// 札束の家が、レジ（rx, ry）に吸いこまれる：u＝0〜1
function ie(t, u, x, y, h, rx = 270, ry = 990) { const q = u * u; if (u >= 1) return; chr('prop_ie', { x: lerp(x, rx, q), y: lerp(y, ry, q), h: h * (1 - 0.93 * q), rot: q * 2.6 + Math.sin(t * 5) * 0.02, sx: 1 - 0.3 * q, op: u > 0.92 ? (1 - u) / 0.08 : 1 }); }
function shot0(t) { shot('reji', t, 3.4, 1.0, 1.05); chr('c_mae', { ...CK, x: 540, sy: breathe(t) }); ie(t, clamp((t + 0.15) / 1.5), 290, 1165, 560); if (t > 1.35) K.rain(t, 180, 360, 760, 990, { n: 10, k: 0.9 }); chr(t < 1.5 ? wk(t) : 'o_odo', { x: 770, y: 1850 + Math.min(t, 1.5) * 14, h: 1050 + Math.min(t, 1.5) * 20, sy: breathe(t), ...(t < 1.5 ? {} : hop(t, 1.5, 0.3, 24)) }); return S; }
const s1167 = [(t, d) => { DIM(); K.big(t, '約1,167万円', '', { lab: '43年で 消えたのは', col: RED, y: 440, size: 165 }); K.rain(t + 3, 80, 1000, 680, 1060, { n: 14, k: 0.8 }); hud('今の金額が 続いた場合（単純計算）', '43年'); return S; }, (t, d) => { shot('kuruma', t, d, 1.0, 1.06, 0, 0, 0, 0, 0.75); chr('prop_ie', { x: 540, y: 1100, h: 1100 * (0.7 + 0.3 * easeOut(clamp(t / 0.4))), rot: Math.sin(t * 2) * 0.02 }); top(t, '約1,167万円は', '家の 頭金', GOLD, 0.15); return S; }];
const sTsu = [(t, d) => { shot('tana', t, d, 1.0, 1.05); chr('o_mizu', { x: 540, y: 1780, h: 1000, sy: breathe(t) }); bub('miz', 560, 730, t, 0.2); return S; }, (t, d) => { shot('tana', t, d, 1.05, 1.1); chr('o_think', { x: 540, y: 1780, h: 1000, sy: breathe(t) }); hud('毎日 1回', '寄っただけ'); return S; }];
const s743 = [(t, d) => { shot('reji', t, d, 1.0, 1.05); chr('c_mae', { ...CK, sy: breathe(t) }); K.rain(t + 3, 180, 360, 700, 990, { n: 8, k: 0.9 }); hud('1回の 買い物で', '1人あたり'); return S; }, (t, d) => { DIM(); K.big(t, '743.8円', '税抜き', { lab: 'コンビニで 1回に 使うお金', col: GOLD, y: 430, size: 190 }); hud(JFA, '2025年'); return S; }, (t, d) => { shot('reji', t, d, 1.05, 1.1, 0, 0, 0, 0, 0.6); chr('c_mae', { ...CK, sy: breathe(t), dark: 0.8 }); hud(JFA + '（税抜き）', '2025年'); top(t, '1回の 平均', '過去最高', RED, 0.1); return S; }];
const s600 = (t, d) => { DIM(); K.cols(t, [['2021年', 0.692 * 1.2, BLUE, '692.1円'], ['2025年', 0.7438 * 1.2, RED, '743.8円']]); hud(JFA + '（税抜き）', '1回あたり'); return S; };
const sKara = [(t, d) => { shot('tana', t, d, 1.0, 1.05); chr('o_mizu', { x: 540, y: 1780, h: 1000, sy: breathe(t) }); hud('今日は', '水だけ'); return S; }, (t, d) => { shot('reji', t, d, 1.0, 1.06); chr('c_mae', { ...CK, x: 500, sy: breathe(t) }); chr('o_chira', { x: 330, y: 1800, h: 1000, sy: breathe(t) }); chr('prop_kara', { x: 850, y: 1050, h: 520 * pop(t, 0.1, 0.35) + 1 }); return S; }, (t, d) => { shot('reji', t, d, 1.08, 1.14, 0.3, 0.4); chr('o_hoshi', { x: 330, y: 1800, h: 1000, sy: breathe(t), ...hop(t, 0.1, 0.3, 20) }); chr('prop_kara', { x: 790, y: 1050 + Math.sin(t * 6) * 8, h: 640 }); K.steam(t + 3, 790, 640, 0.9, 1.5); bub('kara', 330, 760, t, 0.15); return S; }];
const s1m = (t, d) => { DIM('heya', 0.4); K.sheet(t, 'コンビニの 足し算', [['1回', '743.8円'], ['1か月', '約2万2,000円']], { n: 2, y: 400, last: t - 0.3 }); hud('743.8円 × 365日 ÷ 12', '1か月'); return S; };
const s1y = [(t, d) => { DIM('heya', 0.4); K.sheet(t, 'コンビニの 足し算', [['1回', '743.8円'], ['1か月', '約2万2,000円'], ['1年', '約27万1,000円']], { n: 3, y: 370, last: t - 0.1 }); hud('743.8円 × 365日', '1年'); return S; }, (t, d) => { shot('heya', t, d, 1.0, 1.06, 0, 0, 0, 0, 0.8); chr('prop_pc', { x: 540, y: 1010, h: 900 * pop(t, 0.05, 0.35) + 1 }); hud('1年分の コンビニで', '約27万1,000円'); top(t, '買えたもの', '新しい パソコン', GOLD, 0.2); return S; }];
const s10 = [(t, d) => { DIM('heya', 0.4); K.sheet(t, 'コンビニの 足し算', [['1か月', '約2万2,000円'], ['1年', '約27万1,000円'], ['10年', '約271万円']], { n: 3, y: 370, last: t - 0.1 }); hud('743.8円 × 365日 × 10年', '10年'); return S; }, (t, d) => { shot('kuruma', t, d, 1.0, 1.08, -0.3, -0.3); chr('o_yoro', { x: 780, y: 1740, h: 920, sy: breathe(t), ...hop(t, 0.1, 0.32, 36) }); hud('10年分の コンビニで', '約271万円'); top(t, '買えたもの', '車 1台', GOLD, 0.15); return S; }];
const s43 = [(t, d) => { shot('reji', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.8); const v = t / d; [['y_mae', 220, '22歳'], ['o_odo', 540, ''], ['g_mae', 860, '65歳']].forEach(([k, x], i) => { const u = pop(t, 0.05 + i * d * 0.25, 0.3); if (u > 0.02) chr(k, { x, y: 1760, h: 960, sy: u * breathe(t + i) }); }); [0, 1].forEach(i => { $g('sai' + i).style.opacity = clamp((v - i * 0.5) / 0.1); }); hud('毎日 1回ずつ', '22歳 → 65歳'); return S; }, (t, d) => { DIM('heya', 0.4); K.sheet(t, 'コンビニの 足し算', [['1年', '約27万1,000円'], ['10年', '約271万円']], { n: 2, y: 370, go: ['43年', '約1,167万円'], last: t - 0.1 }); hud('743.8円 × 365日 × 43年', '43年'); return S; }];
const s584 = [(t, d) => { shot('tana', t, d, 1.0, 1.05); chr(wk(t), { x: 540, y: 1780, h: 1000, lift: -bob(t, 3.1, 10) }); hud('やめるんじゃなくて', '2日に 1回'); return S; }, (t, d) => { shot('kuruma', t, d, 1.0, 1.06, 0, 0, 0, 0, 0.8); chr('prop_yama', { x: 330, y: 1730, h: 900 }); chr('o_yoro', { x: 780, y: 1750, h: 960, sy: breathe(t), ...hop(t, 0.1, 0.32, 40) }); hud('43年で（単純計算）', '半分に すると'); top(t, '手もとに 残る', '約584万円', GREEN, 0.15); return S; }];
const sKek = [(t, d) => { shot('reji', t, d, 1.0, 1.06); chr('c_mae', { ...CK, sy: breathe(t) }); ie(t, clamp((t - 0.2) / (d * 0.8)), 300, 1130, 760); chr('g_odo', { x: 770, y: 1800, h: 1000, sy: breathe(t) }); hud('22歳から', '65歳まで'); return S; }, (t, d) => { DIM(); K.big(t, '約1,167万円', '', { lab: '結果：43年で', col: RED, y: 440, size: 165 }); K.rain(t + 3, 80, 1000, 680, 1060, { n: 14, k: 0.8 }); hud('今の金額が 続いた場合（単純計算）', '43年'); return S; }];
const sTaka = [(t, d) => { shot('reji', t, d, 1.0, 1.05); chr('c_mae', { ...CK, sy: breathe(t) }); hud('1回は', '743.8円'); return S; }, (t, d) => { shot('tana', t, d, 1.0, 1.06, 0, 0, 0, 0, 0.75); hiduke(t); chr(wk(t), { x: 540, y: 1850, h: 800, lift: -bob(t, 3.1, 10) }); top(t, '高かったのは', '毎日', GOLD, 0.15); return S; }];
function hiduke(t) { $g('hid').style.opacity = 1; const c = $g('hidg').children; for (let i = 0; i < 28; i++) { const u = clamp((t - i * 0.03) / 0.1); c[i].textContent = u > 0.5 ? '✓' : ''; c[i].style.background = u > 0.5 ? '#d8523a' : '#e6e3d8'; } }
const sAsk = (t, d) => { shot('reji', t, d, 1.0, 1.03); chr('c_mae', { ...CK, x: 540, sy: breathe(t) }); chr('prop_ie', { x: 290, y: 1060, h: 700, rot: Math.sin(t * 3) * 0.02 }); chr(wk(t), { x: 770, y: 1850, h: 1050, sy: breathe(t) }); return S; };

film({
  dir: '../assets/real0888/', bg: ['reji', 'tana', 'kuruma', 'heya'],
  sp: ['o_walk1', 'o_walk2', 'o_walk3', 'o_walk4', 'o_odo', 'o_mizu', 'o_chira', 'o_hoshi', 'o_think', 'o_yoro', 'g_mae', 'g_odo', 'y_mae', 'c_mae', 'prop_ie', 'prop_yama', 'prop_kara', 'prop_pc'],
  bubs: { miz: ['飲み物だけ', '#20242c', '#fff'], kara: ['…あと、から揚げ', '#20242c', '#fff'] },
  css: `#gfx .sai{position:absolute;top:640px;width:260px;margin-left:-130px;text-align:center;color:#ffd27a;font-size:92px;font-weight:900;opacity:0;text-shadow:0 4px 16px rgba(0,0,0,.8)}
#gfx #hid{position:absolute;left:190px;top:330px;width:700px;padding:0 26px 28px;border-radius:26px;background:#fbfaf4;box-sizing:border-box;box-shadow:0 20px 44px rgba(0,0,0,.45);opacity:0}#gfx #hid h6{margin:0 -26px 20px;padding:14px 0;border-radius:26px 26px 0 0;background:#d8523a;color:#fff;text-align:center;font-size:56px;font-weight:900}#gfx #hidg{display:grid;grid-template-columns:repeat(7,1fr);gap:10px}#gfx #hidg i{height:92px;border-radius:12px;color:#fff;font-size:56px;font-weight:900;font-style:normal;display:flex;align-items:center;justify-content:center}`,
  html: `<div class="sai" id="sai0" style="left:220px">22歳</div><div class="sai" id="sai1" style="left:860px">65歳</div><div id="hid"><h6>コンビニに 行った日</h6><div id="hidg">${'<i></i>'.repeat(28)}</div></div>`, ids: ['sai0', 'sai1', 'hid'], shot0, start: 3.3,
  plan: [
    ['消えたのは、<br>約1,167万円。', s1167[0]],
    ['家の頭金だった。', s1167[1]],
    ['本人は、飲み物を買いに', sTsu[0]],
    ['寄っただけの<br>つもりだった。', sTsu[1]],
    ['コンビニで1回に<br>使うお金は、', s743[0]],
    ['平均743.8円。', s743[1]],
    ['過去最高<br>（2025年・税抜き）。', s743[2]],
    ['2021年までは、<br>600円台だった。', s600],
    ['水だけ買うはずが、', sKara[0]],
    ['レジの横で、', sKara[1]],
    ['から揚げが目に入る。', sKara[2]],
    ['1か月で、<br>約2万2,000円。', s1m],
    ['1年で、約27万1,000円。', s1y[0]],
    ['新しいパソコンが買える。', s1y[1]],
    ['10年で、約271万円。', s10[0]],
    ['車が1台。', s10[1]],
    ['22歳から65歳に<br>なるまで、43年。', s43[0]],
    ['約1,167万円。', s43[1]],
    ['2日に1回にするだけで、', s584[0]],
    ['約584万円が残る。', s584[1]],
    ['結果：毎日1回の<br>コンビニは、', sKek[0]],
    ['43年で約1,167万円に<br>なっていた。', sKek[1]],
    ['高かったのは、<br>店じゃない。', sTaka[0]],
    ['毎日 のほうだった。', sTaka[1]],
    ['コンビニ、<br>週に何回行く？', sAsk],
  ],
  narr: { '毎日1回': 'まいにちいっかい', '1,167万円': 'せんひゃくろくじゅうななまんえん', '743.8円': 'ななひゃくよんじゅうさんてんはちえん', '600円台': 'ろっぴゃくえんだい', '2万2,000円': 'にまんにせんえん', '27万1,000円': 'にじゅうななまんいっせんえん', '271万円': 'にひゃくななじゅういちまんえん', '584万円': 'ごひゃくはちじゅうよんまんえん', '1か月': 'いっかげつ', '1年で': 'いちねんで', '10年': 'じゅうねん', '43年': 'よんじゅうさんねん', '22歳': 'にじゅうにさい', '65歳': 'ろくじゅうごさい', '2日に1回': 'ふつかにいっかい', '1回に': 'いっかいに', '1台': 'いちだい', '2021年': 'にせんにじゅういちねん', '頭金': 'あたまきん', '目に入る': 'めにはいる', '何回': 'なんかい', '週に': 'しゅうに' },
  send: '毎日コンビニに寄る友だちに、1,167万円 って送って。',
  note: '約1,167万円は、2025年の1回の平均743.8円（税抜き）を毎日1回、43年続けたとして足した単純計算です（743.8円×365日×43年）。これからの値上げや、買うものの違いは入れていません。お店も人物も架空です',
  src: '日本フランチャイズチェーン協会 コンビニエンスストア統計調査年間集計（2025年・2021年。平均客単価は全店・税抜き）',
  meta: {
    id: '0888', v2: true,
    hookLine: 'レジ袋を持って店を出る後ろで、家1軒分の札束がレジに吸いこまれていく。',
    series: 'お財布のもしも', hookType: 'H2', cat: 'お金・経済',
    title: '毎日1回のコンビニを、43年続けたら？',
    titleHtml: '毎日1回の<br>コンビニを、43年<br>続けたら？',
    mood: 'mystery', seed: 888, hits: [0.1, [0, 0.1]], risers: [[15]], impacts: [[0, 0.1], [5, 0.1], [12, 0.2], [14, 0.2], [17, 0.2], [21, 0.1]],
    sfx: [[0, 'whoosh'], [1.3, 'poof'], [[20, 0.2], 'whoosh']],
    ask: 'コンビニ、週に何回行く？',
    hashtags: ['もしもラボ', 'コンビニ', '節約', '貯金', 'お財布のもしも'],
    endStats: [['1回の 平均', '743.8円', '2025年・税抜き'], ['毎日1回を 43年', '約1,167万円', '単純計算'], ['2日に1回に すると', '約584万円が 残る', '単純計算']],
    sources: '出典：日本フランチャイズチェーン協会（2025年・2021年）<br>※今の金額が続いた場合の単純計算',
  },
});
