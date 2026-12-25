import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも日本中の食べ残しが、ゼロになったら？（台本 S293・リアル版）
// 背景 engine/real/0866/scenes.py（焼肉の食べ放題の席・家の食卓）、人物 sprites.py（食べすぎた4人・家族・肉の皿・カニ・ゴミ箱）
// 3.8兆円・1人3万1,097円は 食品ロス全体 の数字。外食の70万トンを 客の食べ残し とは言わない。客を笑わない・無理に食べきるのをすすめない

const TP = 0.3, CL = 1085, LOSS = '環境省・農林水産省 食品ロス';
const P4 = [['a', 150, 1550, 860], ['b', 405, 1550, 850], ['c', 680, 1580, 880], ['d', 930, 1550, 840]];
const SARA = [[165, 1150, 0.9], [905, 1150, 0.9], [350, 1200, 1], [735, 1200, 1], [540, 1245, 1.12], [120, 1255, 1.05], [965, 1255, 1.05]];
function four(t, pose, o = {}) { P4.forEach(([k, x, y, h], i) => chr(`${k}_${pose}`, { x, y, h, clip: CL, sy: breathe(t + i * 0.4), ...o })); }
function sara(t, t0, o = {}) { SARA.forEach(([x, y, s], i) => { const tt = t0 + i * 0.09, kara = t > tt, u = kara ? 1 + 0.18 * Math.max(0, 1 - (t - tt) / 0.2) : 1; chr(kara ? 'prop_kara' : 'prop_mori', { x, y, h: 470 * s, sx: u, sy: kara ? u : 1, lift: kara ? Math.max(0, 1 - (t - tt) / 0.2) * 26 : 0, ...o }); }); }
function shot0(t) { shot('yaki', t, 3.0, 1.0, 1.05); four(t, t > TP + 0.3 ? 'pokan' : 'hara', hop(t, TP + 0.3, 0.3, 24)); sara(t, TP); return S; }
const sPokan = two((t, d) => { shot('yaki', t, d, 1.05, 1.16); const v = t < d * 0.55; four(t, v ? 'hara' : 'pokan', hop(t, d * 0.55, 0.3, 26)); sara(t, -2); return S; });
const sNet = three((t, d) => { shot('yaki', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.62); const D = { dark: 0.72 }; four(t, 'hara', D); if (t < d * 0.6) chr('a_chumon', { x: 150, y: 1550, h: 860, clip: CL }); sara(t, 99, { dark: 0.8 }); if (t < d * 0.6) bub('ato', 330, 715, t, 0.5); else bub('nabe', 540, 705, t, d * 0.62); hud('ネットの本音（ガールズちゃんねる）', '12月'); return S; });
const sQ = two((t, d) => { shot('yaki', t, d, 1.0, 1.08, 0, 0, 0, 0, lerp(0.9, 0.55, clamp(t / d))); chr('a_think', { x: 540, y: 1560, h: 980, clip: CL, sy: breathe(t) }); sara(t, 99); bub('dore', 540, 540, t, 0.4); return S; });
const DIM = (b = 'yaki', k = 0.28) => shot(b, 0, 1, 1.05, 1.05, 0, 0, 0, 0, k);
const s461 = two((t, d) => { DIM(); K.big(t, `${Math.round(461 * ease(clamp((t - 0.1) / (d * 0.5))))}万トン`, '1年に 捨てられた食べ物', { lab: 'まだ食べられるのに', col: RED, y: 390, size: 180 }); hud(LOSS, '2024年度'); return S; });
const ROWS = [['食品ロス 全体', 0.72, GRAY, '461万トン'], ['家の 食べ残し', 0.72 * 93 / 461, GOLD, '93万トン'], ['外食のお店から 出る分', 0.72 * 70 / 461, RED, '70万トン']];
const s93 = (t, d) => { DIM(); K.bars(t, ROWS.slice(0, 2), { y: 340, old: 1 }); hud(LOSS, '2024年度'); return S; };
const s70 = (t, d) => { DIM(); K.bars(t, ROWS, { y: 340, old: 2 }); hud(LOSS, '2024年度'); return S; };
const sFue = (t, d) => { DIM(); K.line(t, [['2022年度', 60, '60'], ['2023年度', 66, '66'], ['2024年度', 70, '70']], 50, 74, RED, { d: d * 0.5 }); hud('外食のお店から 出る食品ロス', '万トン'); top(t, '2年で', '10万トン 増えた', RED, d * 0.5); return S; };
const sIe = (t, d) => { DIM('ie', 0.32); K.line(t, [['2022年度', 100, '100'], ['2023年度', 97, '97'], ['2024年度', 93, '93']], 88, 104, GREEN, { d: d * 0.5 }); hud('家のごはんの 食べ残し', '万トン'); top(t, '家のごはんは', '減っている', GREEN, d * 0.45); return S; };
const sSoto = (t, d) => { DIM(); K.two(t, { l: '家のごはん<br>（食べ残し）', v: '▼ 7', s: '万トン', c: GREEN }, { l: '外のごはん<br>（お店の分）', v: '▲ 10', s: '万トン', c: RED }, { t1: 0.5, y: 420 }); hud('食品ロス 2年の変化', '2022→24年度'); return S; };
const s38 = two((t, d) => { DIM(); chr('prop_gomi', { x: 540, y: 1045, h: 430 }); K.big(t, '3.8兆円', '捨てた食べ物を お金にすると', { col: GOLD, y: 330, size: 180 }); hud('消費者庁 食品ロス全体の損失', '2024年度'); return S; });
const s31 = two((t, d) => { DIM(); K.big(t, `${Math.round(31097 * ease(clamp((t - 0.1) / (d * 0.5)))).toLocaleString('en-US')}円`, '1人あたり 1年（赤ちゃんも入れて）', { col: GOLD, y: 420, size: 170 }); hud('消費者庁 食品ロス全体の損失', '2024年度'); return S; });
const F4 = [['p_ban', 180, 1540, 900], ['k_ban', 425, 1490, 1000], ['t_ban', 660, 1480, 1000], ['m_ban', 905, 1540, 900]];
const s12 = two((t, d) => { shot('ie', t, d, 1.0, 1.06); const g = t > d * 0.42; F4.forEach(([n, x, y, h], i) => chr(n, { x, y, h, clip: 1090, sy: breathe(t + i), lift: g ? Math.abs(Math.sin(t * 6 + i)) * 18 : 0 })); if (g) chr('prop_kani', { x: 540, y: 1195, h: 760, sx: pop(t, d * 0.42), sy: pop(t, d * 0.42) }); else chr('prop_nabe', { x: 540, y: 1165, h: 520 }); top(t, '31,097円 × 4人（食品ロス全体）', '約12万円', GOLD, 0.35); return S; });
const YEN = 9;
function osatsu(t, t0) { for (let i = 0; i < YEN; i++) { const e = $g('y' + i), ph = ((t - t0) * 0.55 + i / YEN) % 1, a = (i / YEN - 0.5) * 2.2; e.style.opacity = t > t0 ? Math.sin(ph * Math.PI) : 0; e.style.left = 540 + Math.sin(a) * 620 * ph + 'px'; e.style.top = 1130 - 700 * ph + 260 * ph * ph + 'px'; e.style.transform = `translate(-50%,-50%) rotate(${a * 40 + ph * 80}deg) scale(${0.6 + ph * 0.5})`; } }
const sKekka = two((t, d) => { shot('ie', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.7); chr('prop_gomi', { x: 540, y: 1690, h: 900, ...hop(t, d * 0.35, 0.35, 30) }); osatsu(t, d * 0.35); hud('消費者庁 食品ロス全体の損失', '1人 1年'); top(t, '結果：1人1年', '約3万円分', GOLD, d * 0.35); return S; });
const sTwist = two((t, d) => { shot('yaki', t, d, 1.25, 1.36, 0, 0, 0.35, 0.4); chr('prop_mori', { x: 540, y: 1235, h: 1150 }); if (t > d * 0.45) bub('taka', 540, 740, t, d * 0.47); return S; });
const sAsk = (t, d) => { shot('yaki', t, d, 1.0, 1.03); four(t, 'hara'); sara(t, 99); return S; };

film({
  dir: '../assets/real0866/', bg: ['yaki', 'ie'],
  sp: ['a_hara', 'a_pokan', 'a_chumon', 'a_think', 'b_hara', 'b_pokan', 'c_hara', 'c_pokan', 'd_hara', 'd_pokan', 'p_ban', 'm_ban', 'k_ban', 't_ban', 'prop_mori', 'prop_kara', 'prop_kani', 'prop_nabe', 'prop_gomi'],
  bubs: { ato: ['あと10分！ 肉10皿！', '#fff', '#c84a4a'], nabe: ['鍋のスープ 戻していい？', '#fff', '#464c5c'], dore: ['どれくらい 残してる？', '#fff', '#464c5c'], taka: ['いちばん 高い一皿', '#2a1a00', '#ffd27a'] },
  css: '#gfx .yen{position:absolute;width:150px;height:72px;line-height:66px;text-align:center;border-radius:8px;background:#e9e2c4;border:4px solid #8a8250;box-sizing:border-box;color:#6a6236;font-size:34px;font-weight:900;opacity:0;box-shadow:0 10px 22px rgba(0,0,0,.35)}',
  html: Array.from({ length: YEN }, (_, i) => `<div class="yen" id="y${i}">円</div>`).join(''), ids: Array.from({ length: YEN }, (_, i) => 'y' + i),
  shot0,
  plan: [
    ['箸を持ったまま、お腹を<br>さすっていた4人が、', sPokan[0]],
    ['ぽかんと口を開ける。', sPokan[1]],
    ['ネットの本音から。食べ放題の<br>終了10分前に、大量注文。', sNet[0]],
    ['鍋のスープは、<br>戻していいのか', sNet[1]],
    ['（ガールズちゃんねる 12月）。', sNet[2]],
    ['では、日本人は<br>どれくらい、', sQ[0]],
    ['食べ物を残しているのか。', sQ[1]],
    ['まだ食べられるのに<br>捨てられた食べ物は、', s461[0]],
    ['1年に461万トン（2024年度 <br>環境省・農林水産省）。', s461[1]],
    ['そのうち、家の食べ残しが、<br>93万トン。', s93],
    ['外食のお店から出る分は、<br>70万トン。', s70],
    ['2年前の60万トンから、<br>増えていた。', sFue],
    ['家のごはんの食べ残しは、<br>減っている。', sIe],
    ['増えているのは、外のごはん。', sSoto],
    ['捨てた食べ物を<br>お金にすると、', s38[0]],
    ['3.8兆円。', s38[1]],
    ['赤ちゃんも入れて、', s31[0]],
    ['1人あたり1年に<br>3万1,097円。', s31[1]],
    ['4人家族なら、約12万円。', s12[0]],
    ['お正月に、カニが買える<br>（単純計算）。', s12[1]],
    ['結果：食べ物をぜんぶ<br>食べきったら、', sKekka[0]],
    ['1人1年 約3万円分が、<br>ゴミ箱から戻ってきた。', sKekka[1]],
    ['いちばん高い一皿は、', sTwist[0]],
    ['頼んで残した一皿だった。', sTwist[1]],
    ['食べ放題、元を取るまで<br>食べる？', sAsk],
  ],
  narr: { '4人が': 'よにんが', '4人家族': 'よにんかぞく', '10分前': 'じゅっぷんまえ', '461万トン': 'よんひゃくろくじゅういちまんトン', '93万トン': 'きゅうじゅうさんまんトン', '70万トン': 'ななじゅうまんトン', '60万トン': 'ろくじゅうまんトン', '2年前': 'にねんまえ', '3.8兆円': 'さんてんはっちょうえん', '3万1,097円': 'さんまんせんきゅうじゅうななえん', '約12万円': 'やくじゅうにまんえん', '約3万円分': 'やくさんまんえんぶん', '1人あたり': 'ひとりあたり', '1人1年': 'ひとりいちねん', '1年に': 'いちねんに', '一皿': 'ひとさら', '日本人': 'にほんじん', '箸': 'はし', '外の': 'そとの', '元を': 'もとを', '開ける': 'あける' },
  send: '食べ放題で頼みすぎる友だちや、飲み会の幹事に 1人3万円 って送って。',
  note: '3.8兆円と1人3万1,097円は、食べ残しだけでなく、作りすぎや未開封で捨てた分も入った食品ロス全体の数字です。全部が家計に戻るお金ではありません。外食の70万トンには作りすぎも入ります。約12万円は単純計算です。無理に食べきらず、頼む前に減らすのがいちばんです。人物とお店は架空です',
  src: '環境省 我が国の食品ロスの発生量の推移等（2024年度 461万トン・家庭の食べ残し93万トン・外食産業70万トン）／消費者庁 食品ロスによる経済損失（3.8兆円・国民1人当たり年間31,097円）',
  meta: {
    id: '0866', v2: true,
    hookLine: '食べ放題のテーブルで、山盛りに残った肉の皿が、ポンポンポンと空っぽに変わる。',
    series: '大人の本音', hookType: 'H2', cat: '社会・暮らし',
    title: 'もしも日本中の食べ残しが、ゼロになったら？',
    titleHtml: 'もしも日本中の<br>食べ残しが、<br>ゼロになったら？',
    mood: 'hopeful', seed: 866, hits: [TP, [8, 0.2]], risers: [[7]], impacts: [[8, 0.5], [15, 0.2], [17, 0.5], [21, 0.3]],
    sfx: [[TP, 'poof'], [TP + 0.3, 'poof'], [[13, 0.2], 'whoosh'], [[19, 0], 'whoosh']],
    ask: '食べ放題、元を取るまで食べる？',
    hashtags: ['もしもラボ', 'もしも', '食べ放題', '食品ロス', '大人の本音'],
    endStats: [['1年に 捨てられた食べ物', '461万トン', '2024年度'], ['1人あたり', '年 31,097円', '食品ロス全体'], ['4人家族なら', '約12万円', '単純計算']],
    sources: '出典：環境省・農林水産省、消費者庁（2024年度）<br>※金額は食品ロス全体の数字。人物とお店は架空です',
  },
});
