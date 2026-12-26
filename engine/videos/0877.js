import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// 宝くじを毎年3万円、30年買い続けたら？（台本 S302・リアル版）
// 背景 engine/real/0877/scenes.py（夜のこたつ・公園）、人物 sprites.py（毎年買うお父さん・家族・はずれ券の山）
// 買うのを勧めない。買う人を笑わない。平均の戻りは 5割で計算した単純計算で、ほとんどの人はもっと少ない と出す。売り場・名前・マークは出さない

const CL = 1130, H = { x: 540, y: 1565, h: 860, clip: CL }, KU = '年末ジャンボ 第1134回', HO = '当せん金付証票法';
const DIM = (b = 'kota', k = 0.3) => shot(b, 0, 1, 1.05, 1.05, 0, 0, 0, 0, k);
function yuki(t, k = 1) { for (let i = 0; i < 16; i++) { const e = $g('yk' + i), ph = (t * (0.16 + (i % 4) * 0.03) + i * 0.0625 * 3.7) % 1, r = Math.abs(Math.sin(i * 7.13 + 0.6) * 91.7) % 1; e.style.opacity = k * (ph > 0.92 ? (1 - ph) * 12 : Math.min(1, ph * 12)); e.style.left = 40 + r * 1000 + Math.sin(t * 1.7 + i) * 50 + 'px'; e.style.top = 690 + ph * 520 + 'px'; e.style.transform = `translate(-50%,-50%) rotate(${Math.sin(t * 1.4 + i * 2) * 50}deg) scale(${0.75 + (i % 3) * 0.2},${(0.75 + (i % 3) * 0.2) * (0.45 + 0.55 * Math.abs(Math.cos(t * 2 + i)))})`; } }
function yama(k = 1, o = {}) { chr(k < 0.25 ? 'prop_koyama' : 'prop_yama', { x: 540, y: 1262, h: 560, sy: k < 0.25 ? 0.5 + k * 2 : 0.35 + 0.65 * k, sx: k < 0.25 ? 0.7 + k : 0.75 + 0.25 * k, ...o }); }
function shot0(t) { shot('kota', t, 3.0, 1.0, 1.05); chr(t < 0.4 ? 'h_miru' : 'h_odo', { ...H, sy: breathe(t), ...hop(t, 0.42, 0.3, 24) }); yama(0.55 + 0.45 * ease(clamp(t / 2))); yuki(t + 9); return S; }
const s90 = [(t, d) => { shot('kota', t, d, 1.04, 1.08, 0, 0, 0, 0, 0.7); chr('h_odo', { ...H, sy: breathe(t), dark: 0.75 }); yama(1); K.big(t, '90万円', '', { lab: '30年で 使った', col: RED, y: 330, size: 190 }); hud('3万円 × 30年', '30年'); return S; },
  (t, d) => { DIM(); K.big(t, '約6,700人に1人', '3,000枚 買って', { lab: '1等が 当たるのは', col: GOLD, y: 420, size: 122 }); hud('単純計算', '30年'); return S; }];
const s300 = [(t, d) => { DIM('kota', 0.4); chr('prop_ken', { x: 540, y: 1000, h: 900, rot: Math.sin(t * 2) * 0.03, sy: 0.6 + 0.4 * pop(t, 0.05, 0.3) }); hud(KU, '2026年'); top(t, '1枚', '300円', GOLD, 0.2); return S; }, (t, d) => { shot('kota', t, d, 1.0, 1.06); chr('j_niko', { ...H, sy: breathe(t) }); yama(0.05 + 0.1 * clamp(t)); hud('300円 × 100枚', '毎年'); top(t, '1年で', '3万円', GOLD, 0.3); return S; }];
const s3000 = (t, d) => { shot('kota', t, d, 1.0, 1.08); const u = clamp((t - 0.15) / (d * 0.6)); chr(u < 0.5 ? 'j_niko' : 'h_miru', { ...H, sy: breathe(t) }); yama(0.1 + 0.9 * u); hud('100枚 × 30年', Math.max(1, Math.round(30 * u)) + '年目'); top(t, 'はずれ券も いっしょに', Math.max(100, Math.round(30 * u) * 100).toLocaleString() + '枚', GOLD, 0.05); return S; };
const s2000 = two((t, d) => { DIM(); K.big(t, '2,000万分の1', '1枚 買ったとき', { lab: '1等が 当たる確率', col: RED, y: 410, size: 136 }); hud(KU, '2,000万枚に1本'); return S; });
const s6700 = (t, d) => { DIM(); $g('mori').style.opacity = 1; hud('3,000 ÷ 2,000万（単純計算）', '3,000枚'); top(t, 'この点の どれか1つ', '約6,700分の1', GOLD, 0.3); return S; };
const sIkura = [(t, d) => { shot('kota', t, d, 1.0, 1.05); chr('h_think', { ...H, sy: breathe(t) }); yama(1); bub('kyu', 540, 600, t, 0.2); return S; }, (t, d) => { shot('kota', t, d, 1.05, 1.1); chr('h_inoru', { ...H, sy: breathe(t, 1.3) }); yama(1); bub('iku', 540, 590, t, 0.15); return S; }];
function hanbun(t, u, a, b) { const e = $g('han'); e.style.opacity = 1; $g('han1').style.width = lerp(100, 50, u) + '%'; if ($g('han1').innerHTML !== a) $g('han1').innerHTML = a; $g('han2').style.opacity = clamp(u * 2 - 0.6); if ($g('han2').innerHTML !== b) $g('han2').innerHTML = b; }
const sHo = [(t, d) => { DIM(); hanbun(t, 0, '売り上げ ぜんぶ', ''); hud(HO, '法律'); return S; }, (t, d) => { DIM(); hanbun(t, ease(clamp((t - 0.15) / 0.5)), '当せん金<br>（ここまで）', '公共の仕事<br>売る費用など'); hud(HO, '法律'); top(t, '当せん金に 回せるのは', '半分まで', RED, 0.6); return S; }];
const s45 = [(t, d) => { DIM(); K.big(t, '90万円', '平均で いくら戻る？', { lab: '30年分の くじ代', col: '#fff', y: 410, size: 180 }); hud('戻りを 5割として', '単純計算'); return S; }, (t, d) => { DIM(); K.two(t, { l: '使った', v: '90万円', c: RED }, { l: '戻ってくる', v: '45万円', c: GOLD, s: '平均で 約' }, { t0: -1, t1: 0.15, y: 430 }); hud('ほとんどの人は もっと少ない', '平均'); top(t, '消えたのは', '約45万円', RED, 0.8); return S; }];
const sKoen = [(t, d) => { DIM('koen', lerp(0.35, 0.75, clamp(t / d))); for (let i = 0; i < 1; i++) K.big(t, '約45万円', '', { lab: '消えた お金', col: RED, y: 400, size: 170 }); hud('都道府県などの 仕事に使われる', '30年'); return S; }, (t, d) => { shot('koen', t, d, 1.0, 1.08); chr('v_sanpo', { x: 260, y: 1580, h: 780, sy: breathe(t), lift: -bob(t) }); chr('k_ban', { x: 800, y: 1660, h: 860, sy: breathe(t), lift: Math.abs(Math.sin(t * 6)) * 40 }); hud('都道府県などの 仕事に使われる', '30年'); top(t, '消えた お金の多くは', '道路や公園に', GREEN, 0.25); return S; }];
const sMachi = [(t, d) => { shot('koen', t, d, 1.0, 1.05); chr('h_iu', { x: 540, y: 1700, h: 940, sy: breathe(t) }); bub('kore', 540, 680, t, 0.2); return S; }, (t, d) => { shot('koen', t, d, 1.05, 1.12); chr('h_iu', { x: 540, y: 1700, h: 940, sy: breathe(t) }); chr('v_sanpo', { x: 190, y: 1600, h: 780, sy: breathe(t) }); chr('k_ban', { x: 890, y: 1680, h: 860, sy: breathe(t), lift: Math.abs(Math.sin(t * 6)) * 40 }); top(t, '30年 買い続けた人は', '街を作っていた', GOLD, 0.2); return S; }];
const sKekka = [(t, d) => { shot('kota', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.85); chr('h_gaku', { ...H, sy: breathe(t, 0.6) }); yama(1); hud('毎年3万円 × 30年', '30年'); top(t, '結果：使った お金', '90万円', RED, 0.2); return S; }, (t, d) => { DIM(); K.two(t, { l: '使った', v: '90万円', c: RED }, { l: '戻ってきた', v: '45万円', c: GOLD, s: '平均で 約' }, { t0: -1, t1: 0.1, y: 430 }); hud('ほとんどの人は もっと少ない', '30年'); return S; }];
const sYume = [(t, d) => { shot('kota', t, d, 1.0, 1.05); chr('h_inoru', { ...H, sy: breathe(t) }); chr('w_miru', { x: 880, y: 1535, h: 760, clip: CL, sy: breathe(t + 0.4) }); yama(1); yuki(t + 9, 0.8); return S; }, (t, d) => { shot('kota', t, d, 1.05, 1.1); chr('h_inoru', { ...H, sy: breathe(t) }); chr('w_miru', { x: 880, y: 1535, h: 760, clip: CL, sy: breathe(t + 0.4) }); yama(1); hud('45万円 ÷ 30年（単純計算）', '1年'); top(t, '夢の 値段', '約1万5,000円', GOLD, 0.25); return S; }];
const sAsk = (t, d) => { shot('kota', t, d, 1.0, 1.03); chr('h_miru', { ...H, sy: breathe(t) }); yama(1); yuki(t + 9); return S; };

film({
  dir: '../assets/real0877/', bg: ['kota', 'koen'],
  sp: ['h_miru', 'h_odo', 'h_gaku', 'h_think', 'h_inoru', 'h_iu', 'j_niko', 'w_miru', 'v_sanpo', 'k_ban', 'prop_yama', 'prop_koyama', 'prop_ken'],
  bubs: { kyu: ['90万円は…', '#fff', '#464c5c'], iku: ['いくらに なった？', '#2a1a00', '#ffd27a'], kore: ['このベンチの どこかは おれの', '#20242c', '#fff'] },
  css: `#gfx .yk{position:absolute;width:132px;height:64px;border-radius:5px;background:linear-gradient(#f6efda 0 14%,#cc5f4c 14% 40%,#f6efda 40% 54%,#8a8a90 54% 62%,#f6efda 62% 74%,#8a8a90 74% 81%,#f6efda 81%);box-shadow:0 8px 16px rgba(0,0,0,.35);opacity:0}
#gfx #mori{position:absolute;left:90px;top:290px;width:900px;height:720px;opacity:0;background-image:radial-gradient(circle,#8a90a0 3.2px,transparent 3.8px);background-size:10.9px 10.9px}#gfx #mori i{position:absolute;left:602px;top:372px;width:26px;height:26px;border-radius:50%;background:#ffd23a;box-shadow:0 0 0 8px rgba(255,210,58,.35),0 0 40px 16px rgba(255,210,58,.7)}
#gfx #han{position:absolute;left:90px;top:480px;width:900px;height:250px;opacity:0;color:#fff;font-weight:900;font-size:46px;line-height:1.35}#gfx #han div{position:absolute;top:0;height:100%;display:flex;align-items:center;justify-content:center;text-align:center;box-sizing:border-box;border-radius:28px;white-space:nowrap}#gfx #han1{left:0;background:#c8922a}#gfx #han2{right:0;width:48.5%;background:#4a5468;opacity:0}`,
  html: Array.from({ length: 16 }, (_, i) => `<div class="yk" id="yk${i}"></div>`).join('') + '<div id="mori"><i></i></div><div id="han"><div id="han1"></div><div id="han2"></div></div>', ids: [...Array.from({ length: 16 }, (_, i) => 'yk' + i), 'mori', 'han'], shot0,
  plan: [
    ['使ったのは90万円。', s90[0]],
    ['1等に当たるのは、<br>約6,700人に1人。', s90[1]],
    ['年末ジャンボは1枚300円。', s300[0]],
    ['毎年100枚で、3万円。', s300[1]],
    ['30年で、3,000枚。', s3000],
    ['1等が当たる確率は、', s2000[0]],
    ['1枚で2,000万分の1。', s2000[1]],
    ['3,000枚買っても、<br>約6,700分の1。', s6700],
    ['では、90万円は', sIkura[0]],
    ['いくらになって<br>戻ってくる？', sIkura[1]],
    ['法律で、当せん金に<br>回せるのは', sHo[0]],
    ['売り上げの半分まで。', sHo[1]],
    ['平均すると、<br>戻ってくるのは', s45[0]],
    ['約45万円。', s45[1]],
    ['消えた約45万円の多くは、', sKoen[0]],
    ['道路や公園に<br>変わっている。', sKoen[1]],
    ['つまり、30年<br>買い続けた人は、', sMachi[0]],
    ['街を作っていた。', sMachi[1]],
    ['結果：90万円は、平均で', sKekka[0]],
    ['約45万円になって<br>戻ってきた。', sKekka[1]],
    ['夢の値段は、', sYume[0]],
    ['1年 約1万5,000円だった。', sYume[1]],
    ['年末ジャンボ、<br>今年買った？', sAsk],
  ],
  narr: { '90万円': 'きゅうじゅうまんえん', '1等': 'いっとう', '6,700人に1人': 'ろくせんななひゃくにんに ひとり', '6,700分の1': 'ろくせんななひゃくぶんのいち', '300円': 'さんびゃくえん', '1枚': 'いちまい', '100枚': 'ひゃくまい', '3,000枚': 'さんぜんまい', '3万円': 'さんまんえん', '30年': 'さんじゅうねん', '2,000万分の1': 'にせんまんぶんのいち', '45万円': 'よんじゅうごまんえん', '1年 約1万5,000円': 'いちねん やくいちまんごせんえん', '当せん金': 'とうせんきん', '今年': 'ことし', '街': 'まち' },
  send: '毎年買ってる家族に、街を作ってくれてありがとう って送って。',
  note: '6,700分の1は3,000枚÷2,000万枚の単純計算です。45万円は、戻りを法律の上限の5割として計算した平均で、実際はほとんどの人がもっと少なくなります。売り上げの残りは、公共の仕事のほか、売る費用などにも使われます。くじを買うのを勧める動画ではありません。人物は架空です',
  src: '宝くじ公式サイト 年末ジャンボ宝くじ（第1134回。1枚300円・2,000万枚に1等1本）／当せん金付証票法／総務省 宝くじの資料',
  meta: {
    id: '0877', v2: true,
    hookLine: 'こたつの上に、はずれ券が雪のように積もっていく。',
    series: 'お財布のもしも', hookType: 'H2', cat: 'お金・経済',
    title: '宝くじを毎年3万円、30年買い続けたら？',
    titleHtml: '宝くじを毎年3万円、<br>30年買い続けたら？',
    mood: 'mystery', seed: 877, hits: [0.42, [1, 0.1]], risers: [[8]], impacts: [[0, 0.1], [1, 0.1], [7, 0.4], [13, 0.2], [17, 0.3], [21, 0.4]],
    sfx: [[0, 'whoosh'], [[4, 0.1], 'whoosh'], [[14, 0.3], 'poof']],
    ask: '年末ジャンボ、今年買った？',
    hashtags: ['もしもラボ', '宝くじ', '年末ジャンボ', 'お金', 'お財布のもしも'],
    endStats: [['30年で 使った', '90万円', '毎年100枚'], ['1等が 当たるのは', '約6,700分の1', '単純計算'], ['平均で 戻る', '約45万円', '5割で計算']],
    sources: '出典：宝くじ公式サイト（第1134回）、当せん金付証票法、総務省<br>※単純計算。ほとんどの人の戻りはもっと少なくなります',
  },
});
