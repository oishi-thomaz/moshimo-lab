import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも通勤時間にも給料が出たら？（台本 S298・リアル版）
// 背景 engine/real/0873/scenes.py（通勤電車・駅のホーム・会議室・家）、人物 sprites.py（満員電車の5人・経理の部長・家で働く人）
// 月160時間・20日で割った単純計算と画面に出す。会社名・路線は出さない

const TOU = '総務省 社会生活基本調査', CHIN = '厚生労働省 賃金構造基本統計調査';
const DIM = (b = 'den', k = 0.3) => shot(b, 0, 1, 1.05, 1.05, 0, 0, 0, 0, k);
// 満員電車：奥から手前へ重ねる。pose＝oshi（押される）/ miru（上を見る）
const NORI = [['d', 300, 1290, 640], ['b', 545, 1280, 660], ['a', 790, 1290, 640], ['c', 175, 1560, 860], ['a', 905, 1570, 860], ['b', 730, 1660, 930], ['d', 330, 1680, 900]];
function man(t, pose, o = {}) { const yu = Math.sin(t * 1.9) * 12; NORI.forEach(([k, x, y, h], i) => chr(`${k}_${pose}`, { x: x + yu * (1 + i * 0.12), y, h, sy: breathe(t + i * 0.7), flip: i % 2 === 1 && k !== 'b', ...o })); }
function shu(t, n, o = {}) { chr('k_' + n, { x: 540 + Math.sin(t * 1.9) * 24, y: 1800, h: 1040, sy: breathe(t), rot: Math.sin(t * 1.9) * -0.02, ...o }); }
function shot0(t) { shot('den', t, 3.0, 1.0, 1.05, Math.sin(t * 1.9) * 0.1, Math.sin(t * 1.9) * 0.1); man(t, t < 0.3 ? 'oshi' : 'miru'); shu(t, t < 0.3 ? 'oshi' : 'miru'); K.rain(t + 5, 90, 990, 620, 1500); return S; }
const sNi = [(t, d) => { shot('den', t, d, 1.04, 1.08); man(t, 'oshi'); shu(t, 'oshi'); K.rain(t + 5, 90, 990, 560, 1500); hud('通勤にも 給料', '1日目'); top(t, '押しつぶされているだけで', '＋' + Math.round(lerp(0, 1400, clamp(t / d))).toLocaleString() + '円', GOLD, 0.05); return S; },
  (t, d) => { shot('den', t, d, 1.08, 1.1, 0, 0, 0, 0, 0.62); man(t, 'miru', { dark: 0.6 }); shu(t, 'miru', { dark: 0.75 }); K.rain(t + 7, 90, 990, 560, 1500, { k: 0.8 }); K.big(t, '約2,800円', '', { lab: '1日の 通勤だけで', col: GOLD, y: 330, size: 172 }); hud('月160時間で割った 単純計算', '往復79分'); return S; }];
const CL = 1130;
const sKei = two((t, d) => { shot('kaigi', t, d, 1.0, 1.08); chr(Math.sin(t * 13) > 0 ? 'q_den1' : 'q_den2', { x: 540, y: 1440, h: 900, clip: CL, sy: breathe(t, 1.4) }); K.paper(t, 0.15, 250, 560, 330, 300, '<b style="margin-top:34px">給料</b><i></i><b style="margin-top:22px;font-size:34px">通勤 ＋67万円</b><i></i>', -8); if (t > d * 0.5) bub('fue', 760, 560, t, d * 0.52); return S; });
const WK = [['b', 0, 1480, 760], ['a', 1, 1600, 830], ['k', 2, 1740, 960]];
const s79 = two((t, d) => { shot('homu', t, d, 1.0, 1.05); WK.forEach(([k, i, y, h]) => chr(k + '_' + frames(t + i * 0.2, ['walk1', 'walk2', 'walk3', 'walk4'], 0.14), { x: 120 + i * 250 + t * 62, y, h, lift: -bob(t + i * 0.3) })); hud(TOU, '2021年'); top(t, '通勤・平日の全国平均', '往復 79分', GOLD, d * 0.3); return S; });
const s34 = [(t, d) => { DIM('kaigi'); K.big(t, '34万600円', '1か月・平均', { lab: 'フルタイムの 給料', col: '#fff', y: 410, size: 150 }); hud(CHIN, '2025年'); return S; }, (t, d) => { DIM('kaigi'); K.big(t, '約2,130円', '34万600円 ÷ 160時間', { lab: '1時間にすると', col: GOLD, y: 410, size: 160 }); hud('単純計算', '1時間'); return S; }];
const s28 = (t, d) => { DIM('den'); K.sheet(t, '通勤の 給料', [['1時間', '約2,130円'], ['往復', '79分']], { y: 380, go: t > 0.7 ? ['1日', '約2,800円'] : null, last: t > 0.7 ? t - 0.7 : t }); hud('単純計算', '1日'); return S; };
const s67 = [(t, d) => { DIM('den'); K.cols(t, [['1日', 0.03, GRAY, '約2,800円'], ['1か月', 0.09, BLUE, '約5万6,000円']]); hud('月20日（単純計算）', '1か月'); return S; }, (t, d) => { DIM('den'); K.cols(t, [['1日', 0.03, GRAY, '2,800円'], ['1か月', 0.09, BLUE, '5.6万円'], ['1年', 0.98, GOLD, '約67万円']], { old: 2 }); hud('月20日 × 12か月（単純計算）', '1年'); return S; }];
const KA = [['神奈川県', 0.95, RED, '往復100分'], ['全国', 0.75, GRAY, '79分']];
const s100 = [(t, d) => { DIM('homu', 0.36); K.bars(t, KA, { y: 430, max: 560 }); hud(TOU, '2021年'); return S; }, (t, d) => { DIM('homu', 0.36); K.bars(t, KA, { y: 430, max: 560, old: 2 }); hud('神奈川県・月20日（単純計算）', '1か月'); top(t, '往復100分なら', '約7万1,000円', GOLD, d * 0.4); return S; }];
const sGetsu = [(t, d) => { shot('kaigi', t, d, 1.02, 1.1); const o = Math.sin(t * 18) > 0; chr(o ? 'q_iu' : 'q_iu2', { x: 540, y: 1440, h: 900, clip: CL, sy: breathe(t) }); hud('通勤にも 給料', '月曜の朝'); bub('kyu', 540, 580, t, 0.3); return S; }, (t, d) => { const v = t < d * 0.45; if (v) { shot('kaigi', t, d, 1.1, 1.12); chr(Math.sin(t * 18) > 0 ? 'q_iu' : 'q_iu2', { x: 540, y: 1440, h: 900, clip: CL, sy: breathe(t) }); bub('ie', 540, 580, t, 0); } else { shot('ie', t, d, 1.0, 1.05); chr('n_pc', { x: 540, y: 1640, h: 900, clip: 1225, sy: breathe(t) }); top(t, '通勤', '往復 0分', GREEN, d * 0.55); } hud('通勤にも 給料', '次の日から'); return S; }];
const sKekka = [(t, d) => { DIM('kaigi', 0.36); K.big(t, '約67万円', '往復79分 × 月20日 × 12か月', { lab: '結果：1人 1年', col: GOLD, y: 410, size: 180 }); hud('単純計算', '1年'); return S; }, (t, d) => { shot('kaigi', t, d, 1.0, 1.08); chr('q_odo', { x: 540, y: 1440, h: 900, clip: CL, sy: breathe(t, 1.5) }); bub('tada', 540, 550, t, 0.25); hud('会社の 計算', '初めて'); return S; }];
const sMan = [(t, d) => { shot('den', t, d, 1.0, 1.06, Math.sin(t * 1.9) * 0.1, Math.sin(t * 1.9) * 0.1); man(t, 'oshi'); shu(t, 'tukare'); return S; }, (t, d) => { shot('den', t, d, 1.06, 1.1, 0, 0, 0, 0, 0.8); man(t, 'oshi', { dark: 0.75 }); shu(t, 'tukare', { dark: 0.9 }); top(t, '満員電車は', '払ってきた 残業', RED, 0.15); return S; }];
const sAsk = (t, d) => { shot('den', t, d, 1.0, 1.03); man(t, 'miru'); shu(t, 'miru'); K.rain(t + 5, 90, 990, 560, 1500); return S; };

film({
  dir: '../assets/real0873/', bg: ['den', 'homu', 'kaigi', 'ie'],
  sp: ['a_oshi', 'a_miru', 'b_oshi', 'b_miru', 'c_oshi', 'c_miru', 'd_oshi', 'd_miru', 'k_oshi', 'k_miru', 'k_tukare', ...['a', 'b', 'k'].flatMap(k => [1, 2, 3, 4].map(i => `${k}_walk${i}`)), 'q_den1', 'q_den2', 'q_iu', 'q_iu2', 'q_odo', 'n_pc'],
  bubs: { fue: ['合わない…', '#fff', '#464c5c'], kyu: ['みんなに 大事な話が', '#20242c', '#fff'], ie: ['明日から、家で', '#2a1a00', '#ffd27a'], tada: ['今まで タダだった…', '#fff', '#c86a7a'] },
  shot0,
  plan: [
    ['押しつぶされているだけで、', sNi[0]],
    ['1日 約2,800円。', sNi[1]],
    ['経理の部長は、<br>給料の紙を見て', sKei[0]],
    ['電卓をたたき直す。', sKei[1]],
    ['平日の通勤は、全国平均で', s79[0]],
    ['往復79分<br>（2021年 国の調査）。', s79[1]],
    ['1か月の給料は、平均<br>34万600円（2025年）。', s34[0]],
    ['1時間にすると<br>約2,130円。', s34[1]],
    ['79分なら、<br>1日 約2,800円。', s28],
    ['1か月で、約5万6,000円。', s67[0]],
    ['1年で、約67万円。', s67[1]],
    ['いちばん長い神奈川県は、<br>往復100分。', s100[0]],
    ['1か月で、約7万1,000円。', s100[1]],
    ['月曜の朝。会社が<br>急に言い出す。', sGetsu[0]],
    ['明日から、家で<br>働いていいよ。', sGetsu[1]],
    ['結果：1人 年約67万円。', sKekka[0]],
    ['会社は、タダだった時間を<br>初めて数えた。', sKekka[1]],
    ['満員電車は、', sMan[0]],
    ['社員がずっと払ってきた<br>残業だった。', sMan[1]],
    ['通勤、片道何分？', sAsk],
  ],
  narr: { '1日 約2,800円': 'いちにち やくにせんはっぴゃくえん', '約2,800円': 'やくにせんはっぴゃくえん', '経理': 'けいり', '往復': 'おうふく', '79分': 'ななじゅうきゅうふん', '100分': 'ひゃっぷん', '34万600円': 'さんじゅうよんまんろっぴゃくえん', '2,130円': 'にせんひゃくさんじゅうえん', '1時間': 'いちじかん', '1か月': 'いっかげつ', '5万6,000円': 'ごまんろくせんえん', '67万円': 'ろくじゅうななまんえん', '7万1,000円': 'ななまんいっせんえん', '1年で': 'いちねんで', '1人 年約': 'ひとり いちねん やく', '明日': 'あした', '片道': 'かたみち', '何分': 'なんぷん', '神奈川県': 'かながわけん' },
  send: '片道1時間の同僚に、年67万円 って送って。',
  note: '給料は、フルタイムで働く人の平均（月34万600円・残業代などを除く）を月160時間で割り、往復79分・月20日・12か月をかけた単純計算です。通勤時間は平日に通勤した人の平均です。今の法律では、通勤時間はふつう働いた時間に入りません。人物と会社は架空です',
  src: '総務省 令和3年社会生活基本調査（通勤時間）／厚生労働省 令和7年賃金構造基本統計調査（月340,600円）',
  meta: {
    id: '0873', v2: true,
    hookLine: '満員電車のつり革に、チャリンチャリンと小銭が落ちてくる。',
    series: '大人の本音', hookType: 'H2', cat: '仕事・会社',
    title: 'もしも通勤時間にも給料が出たら？',
    titleHtml: 'もしも通勤時間にも<br>給料が出たら？',
    mood: 'hopeful', seed: 873, hits: [0.3, [1, 0.1]], risers: [[7]], impacts: [[1, 0.1], [8, 0.8], [10, 0.4], [15, 0.2]],
    sfx: [[0, 'whoosh'], [[3, 0.1], 'whoosh'], [[14, 0.9], 'whoosh']],
    ask: '通勤、片道何分？',
    hashtags: ['もしもラボ', '通勤', '満員電車', '給料', '会社員'],
    endStats: [['1日の 通勤', '往復79分', '平日の平均・2021年'], ['給料が 出たら', '1日 約2,800円', '単純計算'], ['1年で', '約67万円', '単純計算']],
    sources: '出典：総務省 令和3年社会生活基本調査、厚生労働省 令和7年賃金構造基本統計調査<br>※月160時間・20日の単純計算',
  },
});
