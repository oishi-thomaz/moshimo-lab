import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// 鼻に、かぜのウイルスを入れられたら？（台本 S307・リアル版）
// 背景 engine/real/0885/scenes.py（実験のホテル 夜・昼、家の寝室、朝の改札）、人物 sprites.py
// 本当にあった実験の再現。4倍はオッズ比（なりやすさの目安）で、幅が広いと注記する

const KEN = 'アメリカの実験（2015年発表）', DIM = (b = 'hote', k = 0.34) => shot(b, 0, 1, 1.05, 1.05, 0, 0, 0, 0, k);
const BED = { x: 540, y: 1420, h: 800, clip: 1070 }, NE = { x: 850, y: 1330, h: 800, clip: 1060 };
const vir = (t, x, y, h, i = 0, op = 1) => chr('prop_virus', { x: x + Math.sin(t * 1.7 + i * 2) * 14, y: y + Math.cos(t * 1.3 + i) * 12, h, rot: Math.sin(t * 0.9 + i) * 0.4, op });
// しずく：p＝0〜1 で落ちる
function shizuku(x, y0, y1, p) { const e = $g('shi'); e.style.opacity = p > 0 && p < 1 ? 1 : 0; e.style.left = x + 'px'; e.style.top = lerp(y0, y1, p * p) + 'px'; }
function shot0(t) {
  shot('hote', t, 3.6, 1.0, 1.05); const p = (t + 0.05) / 0.4;
  chr(t < 0.34 ? 'o_ue' : 'o_gyu', { x: 300, y: 1900, h: 1130, sy: breathe(t), ...hop(t, 0.34, 0.3, 14) }); chr('h_supo', { x: 620, y: 1800, h: 1080, flip: true, sy: breathe(t + 0.4) });
  shizuku(372, 950, 1010, t < 0.36 ? p : (t * 0.8) % 1 < 0.45 && t > 1.2 ? ((t * 0.8) % 1) / 0.45 : 0);
  if (t > 0.3) for (let i = 0; i < 5; i++) { const u = easeOut(clamp((t - 0.3 - i * 0.07) / 0.5)); vir(t, 330 + Math.sin(i * 2.1 + 0.7) * 240 * u, 1080 + Math.cos(i * 1.9) * 130 * u + 60, 130 * u + 1, i); }
  return S;
}
const s4 = [(t, d) => { shot('ne', t, d, 1.0, 1.05, 0.2, 0.3); chr('o_think', { ...NE, x: 800, y: 1390, h: 900, sy: breathe(t, 0.6) }); hud('寝る時間が', '5時間未満'); return S; }, (t, d) => { shot('hiru', t, d, 1.0, 1.05); chr(Math.sin(t * 7) > 0 ? 'o_hai' : 'o_kushami', { x: 300, y: 1760, h: 980, sy: breathe(t) }); chr('p_genki', { x: 790, y: 1740, h: 960, sy: breathe(t + 0.3) }); hud('7時間より 長く 寝た人と くらべて', '5時間未満'); top(t, 'かぜの ひきやすさ', '4倍以上', RED, 0.1); return S; }];
const sOna = two((t, d) => { shot('hote', t, d, 1.0, 1.06, 0, 0, 0, 0, 0.8); chr('o_ue', { x: 290, y: 1760, h: 960, sy: breathe(t) }); chr('p_mae', { x: 790, y: 1760, h: 960, sy: breathe(t + 0.4) }); [300, 790].forEach((x, i) => { const u = pop(t, 0.1 + i * 0.2, 0.3); if (u > 0.02) vir(t, x, 740, 250 * u, i); }); if (t > d * 0.5) top(t, 'ウイルスの 量', '同じ', GOLD, d * 0.5); hud('同じ ウイルス', t < d * 0.5 ? '1人ずつ' : '同じだけ'); return S; });
const s164 = [(t, d) => { shot('hote', t, d, 1.0, 1.05); chr('h_mae', { x: 540, y: 1750, h: 980, sy: breathe(t) }); bub('hon', 540, 730, t, 0.15); hud('カーネギーメロン大学など', 'アメリカ'); return S; }, (t, d) => { shot('hote', t, d, 1.0, 1.05); [['w_mae', 210, 900], ['p_mae', 540, 960], ['o_stand', 870, 940]].forEach(([k, x, h], i) => { const u = pop(t, 0.05 + i * 0.2, 0.3); if (u > 0.02) chr(k, { x, y: 1740, h, sy: u * breathe(t + i) }); }); hud('健康な 大人', '18〜55歳'); return S; }, (t, d) => { DIM(); K.grid(t * 1.4, 164, GOLD, '参加した 164人', { total: 164, per: 16 }); hud(KEN, '164人'); return S; }];
const sUde = [(t, d) => { DIM('ne', 0.5); chr('prop_tokei', { x: 540, y: 1000 + Math.sin(t * 2) * 8, h: 760, rot: Math.sin(t * 1.6) * 0.05 }); hud('腕に つける 機械', '1週間'); return S; }, (t, d) => { shot('ne', t, d, 1.0, 1.08, 0.3, 0.4); chr('o_neru', { ...NE, x: 800, y: 1390, h: 900, sy: breathe(t, 0.5) }); top(t, '本当に 寝た時間を', '7日間 記録', BLUE, 0.15); hud('自己申告ではなく 機械で', '1週間'); return S; }];
const sHot = [(t, d) => { shot('hote', t, d, 1.02, 1.08); chr('o_think', { ...BED, sy: breathe(t) }); hud('実験の ホテル', Math.min(6, 1 + Math.floor(t / d * 7)) + '日目'); top(t, 'とじこもる 期間', '6日間', GOLD, 0.1); return S; }, (t, d) => { shot('hote', t, d, 1.1, 1.18); const p = clamp((t - 0.25) / 0.4); chr(p < 1 ? 'o_ue' : 'o_gyu', { x: 300, y: 1900, h: 1130, sy: breathe(t) }); chr(p > 0 ? 'h_supo2' : 'h_supo', { x: 620, y: 1800, h: 1080, flip: true, sy: breathe(t + 0.4) }); shizuku(372, 950, 1010, p); if (p >= 1) for (let i = 0; i < 5; i++) { const u = easeOut(clamp((t - 0.65 - i * 0.07) / 0.5)); vir(t, 330 + Math.sin(i * 2.1 + 0.7) * 240 * u, 1060 + Math.cos(i * 1.9) * 130 * u, 130 * u + 1, i); } return S; }];
const sRei = (t, d) => { shot('hiru', t, d, 1.0, 1.06); chr('o_kane', { x: 400, y: 1750, h: 980, sy: breathe(t), ...hop(t, 0.15, 0.3, 24) }); hud('最後まで 参加した人へ', 'お礼'); top(t, '1人', '1,000ドル', GREEN, 0.15); return S; };
const s124 = (t, d) => { DIM(); K.grid(t, 124, '#7ac85a', '感染した 124人', { total: 164, per: 16 }); hud(KEN, '164人のうち'); top(t, 'ウイルスが 入りこんだ', '124人', '#a8e88a', 0.5); return S; };
const s48 = [(t, d) => { shot('hiru', t, d, 1.0, 1.05); chr('p_mae', { x: 300, y: 1740, h: 960, sy: breathe(t) }); chr('w_mae', { x: 780, y: 1740, h: 920, sy: breathe(t + 0.4) }); vir(t, 540, 700, 220, 1); bub('nan', 300, 730, t, 0.2); hud('感染したのに', 'なんともない'); return S; }, (t, d) => { DIM(); K.grid(t, 124, '#7ac85a', '赤＝かぜを ひいた人', { total: 164, per: 16, from: 124, n2: Math.round(48 * clamp((t - 0.1) / 0.7)), col2: '#ff5a48' }); hud(KEN, '164人のうち'); top(t, '本当に かぜを ひいた', '48人', RED, 0.5); return S; }];
const OR = [['7時間より長い', 0.2, BLUE, '1'], ['5〜6時間', 0.848, RED, '4.24倍'], ['5時間未満', 0.9, RED, '4.50倍']];
const s6 = [(t, d) => { DIM('ne', 0.42); K.big(t, '6時間', '', { lab: '分かれ目は', col: GOLD, y: 440, size: 210 }); hud(KEN, '寝た時間'); return S; }, (t, d) => { shot('ne', t, d, 1.0, 1.05, 0.2, 0.3); chr('p_neru', { ...NE, x: 800, y: 1390, h: 900, sy: breathe(t, 0.5) }); hud('くらべる もとになる人', '7時間より長い'); return S; }, (t, d) => { DIM('ne', 0.36); K.cols(t, OR); hud('かぜの ひきやすさ（オッズ比）', '寝た時間'); top(t, '6時間より 短いと', '4倍以上', RED, 0.3); return S; }];
const sKoe = [(t, d) => { shot('ne', t, d, 1.0, 1.05, 0.2, 0.3); chr('p_neru', { ...NE, x: 800, y: 1390, h: 900, sy: breathe(t, 0.5) }); hud('6時間を こえて 寝た人', '6〜7時間'); return S; }, (t, d) => { shot('hiru', t, d, 1.0, 1.06); chr('p_genki', { x: 540, y: 1740, h: 980, sy: breathe(t), ...hop(t, 0.1, 0.32, 36) }); top(t, '7時間より長い人と', 'はっきりした 差なし', GREEN, 0.15); hud(KEN, '6〜7時間'); return S; }];
const sKek = [(t, d) => { shot('hiru', t, d, 1.0, 1.05); chr('o_kaze', { x: 310, y: 1750, h: 980, sy: breathe(t) }); chr('p_mae', { x: 790, y: 1740, h: 960, sy: breathe(t + 0.4) }); hud('同じ ウイルスで', '差が ついた'); return S; }, (t, d) => { shot('ne', t, d, 1.0, 1.06, 0.2, 0.3); chr('o_suma', { ...NE, x: 800, y: 1390, h: 900, sy: breathe(t) }); hud('ウイルスが 来る前', '1週間'); return S; }, (t, d) => { shot('hiru', t, d, 1.05, 1.1); chr('o_hai', { x: 310, y: 1750, h: 980, sy: breathe(t) }); chr('p_genki', { x: 790, y: 1740, h: 960, sy: breathe(t + 0.4) }); hud(KEN, '結果'); top(t, '結果：分かれ目は', '前の 1週間の 睡眠', GOLD, 0.15); return S; }];
const JP = [['男性', 0.362, BLUE, '36.2%'], ['女性', 0.389, PINK, '38.9%']];
const sJp = [(t, d) => { shot('machi', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.45); K.bars(t, JP.slice(0, 1), { y: 420, max: 1500 }); hud('寝る時間が 6時間未満の人', '2024年'); return S; }, (t, d) => { shot('machi', t, d, 1.05, 1.08, 0, 0, 0, 0, 0.45); K.bars(t, JP, { y: 420, max: 1500, old: 1 }); hud('厚生労働省の調査（20歳以上）', '2024年'); return S; }];
const sAsk = (t, d) => { shot('hote', t, d, 1.0, 1.03); chr('o_kaze', { x: 270, y: 1850, h: 1060, sy: breathe(t) }); chr('h_supo', { x: 620, y: 1800, h: 1080, flip: true, sy: breathe(t + 0.4) }); vir(t, 560, 700, 200, 1); return S; };

film({
  dir: '../assets/real0885/', bg: ['hote', 'hiru', 'ne', 'machi'],
  sp: ['o_stand', 'o_ue', 'o_gyu', 'o_neru', 'o_suma', 'o_kaze', 'o_kushami', 'o_hai', 'o_kane', 'o_think', 'w_mae', 'p_genki', 'p_mae', 'p_neru', 'h_supo', 'h_supo2', 'h_mae', 'prop_tokei', 'prop_virus'],
  bubs: { hon: ['本当に やりました', '#20242c', '#fff'], nan: ['元気', '#20242c', '#fff'] },
  css: `#gfx #shi{position:absolute;width:34px;height:46px;margin:-23px -17px;border-radius:50% 50% 50% 50%/62% 62% 38% 38%;background:radial-gradient(circle at 38% 60%,#e8ffd0,#8ad85a 55%,#4a9a34);opacity:0;box-shadow:0 0 22px rgba(150,255,110,.7)}`,
  html: '<div id="shi"></div>', ids: ['shi'], shot0, start: 3.5,
  plan: [
    ['睡眠5時間未満の人は、', s4[0]],
    ['4倍以上かぜを<br>ひきやすかった。', s4[1]],
    ['同じウイルスを、', sOna[0]],
    ['同じだけ入れられたのに。', sOna[1]],
    ['これは本当にあった実験。', s164[0]],
    ['アメリカで、18〜55歳の', s164[1]],
    ['164人が参加した<br>（2015年発表）。', s164[2]],
    ['まず1週間、腕の機械で、', sUde[0]],
    ['本当に寝た時間を測る。', sUde[1]],
    ['そのあとホテルに<br>6日間とじこめて、', sHot[0]],
    ['ウイルスを鼻へ。', sHot[1]],
    ['お礼は、<br>1人1,000ドル。', sRei],
    ['124人の体に、<br>ウイルスが入りこんだ。', s124],
    ['でも、本当に', s48[0]],
    ['かぜをひいたのは<br>48人だけ。', s48[1]],
    ['分かれ目は、6時間。', s6[0]],
    ['7時間より長く寝た人と<br>くらべて、', s6[1]],
    ['5〜6時間の人も<br>4倍以上。', s6[2]],
    ['6時間をこえて<br>寝ていた人には、', sKoe[0]],
    ['はっきりした差が<br>なかった。', sKoe[1]],
    ['結果：かぜをひくか<br>どうかは、', sKek[0]],
    ['ウイルスが来る前の<br>1週間の睡眠で', sKek[1]],
    ['差がついていた。', sKek[2]],
    ['日本では、<br>男性の36.2%、', sJp[0]],
    ['女性の38.9%が<br>6時間未満（2024年）。', sJp[1]],
    ['最近かぜをひいた時、<br>何時間寝てた？', sAsk],
  ],
  narr: { '5時間未満': 'ごじかんみまん', '6時間未満': 'ろくじかんみまん', '18〜55歳': 'じゅうはっさいから ごじゅうごさい', '164人': 'ひゃくろくじゅうよにん', '124人': 'ひゃくにじゅうよにん', '48人': 'よんじゅうはちにん', '1週間': 'いっしゅうかん', '6日間': 'むいかかん', '1人1,000ドル': 'ひとり せんドル', '5〜6時間': 'ごじかんから ろくじかん', '6時間': 'ろくじかん', '7時間': 'ななじかん', '4倍': 'よんばい', '何時間': 'なんじかん', '測る': 'はかる', '腕の': 'うでの', '来る前': 'くるまえ', '分かれ目': 'わかれめ' },
  send: '寝不足でかぜをひいた友だちに、4倍以上 って送って。',
  note: '4倍以上は、7時間より長く寝た人とくらべたオッズ比（なりやすさの目安。5時間未満で4.50、5〜6時間で4.24）です。推計の幅は約1.1〜18.7と広く、睡眠だけで決まるという意味ではありません。大学の審査を受けて行われた実験です。真似しないでください。人物は架空です',
  src: 'Prather AA ほか Sleep 2015;38(9):1353-1359／厚生労働省 令和6年 国民健康・栄養調査',
  meta: {
    id: '0885', v2: true,
    hookLine: 'ホテルで鼻にウイルスを1滴。寝不足の人だけが、次々にかぜをひいていく。',
    series: '人体の限界', hookType: 'H2', cat: '体・健康',
    title: '鼻に、かぜのウイルスを入れられたら？',
    titleHtml: '鼻に、かぜの<br>ウイルスを<br>入れられたら？',
    mood: 'mystery', seed: 885, hits: [0.34, [1, 0.1]], risers: [[14]], impacts: [[1, 0.1], [12, 0.5], [14, 0.5], [17, 0.3], [22, 0.2]],
    sfx: [[0.3, 'bubble'], [[10, 0.6], 'bubble'], [[24, 0.1], 'whoosh']],
    ask: 'かぜをひいた時、何時間寝てた？',
    hashtags: ['もしもラボ', '睡眠不足', 'かぜ', '睡眠', '人体の限界'],
    endStats: [['5時間未満の人', '4倍以上', 'かぜのひきやすさ・オッズ比'], ['かぜを ひいた人', '48人', '164人のうち'], ['6時間未満の 日本人', '3人に1人以上', '2024年']],
    sources: '出典：Prather ほか Sleep 2015、厚生労働省（2024年）<br>※4倍以上はオッズ比で、推計の幅が広い数字です',
  },
});
