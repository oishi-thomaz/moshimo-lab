import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも預けたお年玉が、全額返ってきたら？（台本 S303・リアル版）
// 背景 engine/real/0880/scenes.py（お正月の居間・夜の居間）、人物 sprites.py（18歳・母・12年前の母・小中高・金庫・ポチ袋）
// 親に返す義務があるとは言い切らない（民法828条のただし書き）。親を責める話にしない

const SRC = '学研教育総合研究所の調査', TA = '今の金額が続いた場合', DIM = (b = 'ima', k = 0.3) => shot(b, 0, 1, 1.05, 1.05, 0, 0, 0, 0, k);
const C = { x: 190, y: 1740, h: 940 }, M = { x: 905, y: 1700, h: 900 }, KI = { x: 560, y: 1560, h: 880 };
function tobu(t, n, x0, y0, k = 1) { for (let i = 0; i < n; i++) { const ph = (t * 0.7 + i / n) % 1, a = -0.9 + 1.8 * ((i * 0.618) % 1); chr(i % 2 ? 'prop_pochi' : 'prop_pochi2', { x: x0 + Math.sin(a) * 520 * ph, y: y0 - 900 * ph * (1 - ph) * k + 420 * ph * ph, h: 250, rot: (i % 2 ? 1 : -1) * ph * 4, op: ph > 0.85 ? (1 - ph) / 0.15 : 1 }); } }
function shot0(t) { shot('ima', t, 3.0, 1.0, 1.05); chr(Math.sin(t * 9) > 0 ? 'm_ase' : 'm_ase2', { ...M, sy: breathe(t, 1.6) }); chr('prop_kinko', { ...KI, rot: t < 0.4 ? shake(t, 0.012) : 0 }); chr('c_odo', { ...C, sy: breathe(t), ...hop(t, 0.1, 0.3, 26) }); chr('prop_yama', { x: 530, y: 1640, h: 560 * (0.5 + 0.5 * easeOut(clamp((t + 0.25) / 0.9))) }); tobu(t + 3, 9, 540, 1330); return S; }
const s30 = [(t, d) => { shot('ima', t, d, 1.04, 1.08, 0, 0, 0, 0, 0.62); chr('c_ban', { ...C, x: 540, y: 1770, h: 960, sy: breathe(t), lift: Math.abs(Math.sin(t * 6)) * 26, dark: 0.75 }); tobu(t + 3, 7, 540, 1400, 1.1); K.big(t, '約30万円', '', { lab: '戻ってきたのは', col: GOLD, y: 340, size: 190 }); hud('小1〜高3の お年玉', '12年分'); return S; }, (t, d) => { shot('ima', t, d, 1.1, 1.22, 0.6, 0.6); chr(Math.sin(t * 8) > 0 ? 'm_ase' : 'm_ase2', { x: 640, y: 1760, h: 1000, sy: breathe(t, 1.6) }); chr('prop_yama', { x: 260, y: 1660, h: 520 }); top(t, '母の 目が', '泳いだ', RED, 0.2); return S; }];
const sAzu = [(t, d) => { shot('yoru', t, d, 1.0, 1.06); chr('w_azuka', { x: 760, y: 1720, h: 960, sy: breathe(t) }); chr('k_watasu', { x: 310, y: 1720, h: 1240, sy: breathe(t + 0.4) }); const u = ease(clamp((t - 0.2) / (d * 0.5))); chr('prop_pochi', { x: lerp(450, 610, u), y: 1130 - Math.sin(u * 3.14) * 60, h: 230, rot: 0.1 }); bub('azu', 740, 720, t, 0.1); hud('6歳の お正月', '12年前'); return S; }, (t, d) => { shot('ima', t, d, 1.0, 1.05); chr('c_te', { ...C, x: 330, y: 1760, h: 980, sy: breathe(t) }); chr('m_kakusu', { ...M, x: 790, y: 1740, h: 940, sy: breathe(t) }); hud('あの一言から', Math.min(12, Math.round(lerp(0, 12, clamp(t / (d * 0.6))))) + '年'); return S; }];
const RO = [['小学生 6年', '約12万9,000円'], ['中学生 3年', '約9万円'], ['高校生 3年', '約8万5,000円']];
function hito(t, n, val, lab, yr, pre, h) { shot('ima', t, 3, 1.0, 1.04, 0, 0, 0, 0, 0.75); chr(n, { x: 800, y: 1700, h, sy: breathe(t), ...hop(t, 0.12, 0.3, 26) }); const e = $g('nin'); e.style.opacity = clamp((t - 0.1) / 0.2); const q = `${pre}の お年玉<b>${val}</b>1年の平均`; if (e._h !== q) { e.innerHTML = q; e._h = q; } hud(SRC, yr); }
const sSho = two((t, d) => { hito(Math.max(0, t), 'k_morau', '2万1,436円', '', '2026年', '小学生', 1350); return S; });
const gyo = (i) => (t, d) => { DIM(); K.sheet(t, '預けた お年玉', RO, { n: i + 1, y: 360, last: t - 0.1 }); hud(TA + '（単純計算）', ['小1〜小6', '中1〜中3', '高1〜高3'][i]); return S; };
const sChu = (t, d) => { hito(t, 'j_morau', '3万3円', '', '2026年', '中学生', 1080); return S; }, sKou = (t, d) => { hito(t, 'h_morau', '2万8,317円', '', '2026年', '高校生', 960); return S; };
const sTasu = two((t, d) => { DIM(); K.sheet(t, '預けた お年玉', RO, { n: 3, y: 330, go: t > d * 0.4 ? ['合計', '約30万4,000円'] : null, last: t > d * 0.4 ? t - d * 0.4 : 9 }); hud(TA + '（単純計算）', '12年分'); return S; });
const sHo = [(t, d) => { shot('yoru', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.6); chr('prop_kinko', { x: 540, y: 1560, h: 900, dark: 0.85 }); hud('民法 第824条', '法律'); return S; }, (t, d) => { DIM('yoru', 0.36); K.paper(t, 0.05, 540, 680, 780, 460, '<b style="margin-top:50px;font-size:50px">子どもの財産</b><i></i><b style="margin-top:44px;font-size:54px">親ができるのは</b><b style="font-size:104px;color:#c8322e;margin-top:10px">管理</b>', -3); hud('民法 第824条', '法律'); return S; }];
const sKei = [(t, d) => { shot('ima', t, d, 1.0, 1.06); chr('c_te', { ...C, x: 330, y: 1760, h: 980, sy: breathe(t) }); chr(Math.sin(t * 7) > 0 ? 'm_ase' : 'm_ase2', { ...M, x: 790, y: 1740, h: 940, sy: breathe(t, 1.5) }); hud('民法 第828条', '18歳'); return S; }, (t, d) => { DIM(); K.paper(t, 0.05, 540, 690, 780, 440, '<b style="margin-top:50px;font-size:50px">18歳に なったら</b><i></i><b style="margin-top:50px;font-size:64px;line-height:1.35">預かった分の<br><span style="color:#c8322e">計算をする</span></b>', 3); hud('民法 第828条（例外あり）', '18歳'); return S; }];
const sGoh = [(t, d) => { shot('ima', t, d, 1.04, 1.12, 0.3, 0.3); chr('m_kakusu', { x: 640, y: 1760, h: 1000, sy: breathe(t) }); chr('c_te', { x: 190, y: 1790, h: 960, sy: breathe(t + 0.3) }); return S; }, (t, d) => { shot('ima', t, d, 1.1, 1.16, 0.3, 0.3); chr(Math.sin(t * 17) > 0 ? 'm_iu' : 'm_iu2', { x: 660, y: 1760, h: 1000, sy: breathe(t) }); chr('c_gaku', { x: 210, y: 1790, h: 960, sy: breathe(t + 0.3) }); bub('goh', 560, 680, t, 0.1); return S; }];
const sKekka = [(t, d) => { shot('ima', t, d, 1.0, 1.05); chr('prop_yama', { x: 540, y: 1660, h: 700 * (0.4 + 0.6 * easeOut(clamp(t / (d * 0.8)))) }); tobu(t + 3, 6, 540, 1400); hud(TA + '（単純計算）', '小1〜高3'); return S; }, (t, d) => { shot('ima', t, d, 1.05, 1.08, 0, 0, 0, 0, 0.5); chr('prop_yama', { x: 540, y: 1660, h: 700, dark: 0.7 }); K.big(t, '約30万円', '', { lab: '結果：12年分の お年玉', col: GOLD, y: 420, size: 200 }); hud(TA + '（単純計算）', '小1〜高3'); return S; }];
const sKae = [(t, d) => { shot('yoru', t, d, 1.0, 1.06); chr('w_azuka', { x: 760, y: 1720, h: 960, sy: breathe(t) }); chr('k_watasu', { x: 310, y: 1720, h: 1240, sy: breathe(t + 0.4) }); chr('prop_pochi', { x: 610, y: 1130, h: 230, rot: 0.1 }); bub('azu', 740, 720, t, 0.05); return S; }, (t, d) => { shot('yoru', t, d, 1.06, 1.1, 0, 0, 0, 0, 0.6); chr('w_azuka', { x: 760, y: 1720, h: 960, sy: breathe(t), dark: 0.75 }); chr('k_watasu', { x: 310, y: 1720, h: 1240, sy: breathe(t + 0.4), dark: 0.75 }); top(t, '日本でいちばん', '返ってこない貯金', RED, 0.2); return S; }];
const sAsk = (t, d) => { shot('ima', t, d, 1.0, 1.03); chr('m_ase', { ...M, sy: breathe(t) }); chr('prop_kinko', KI); chr('c_odo', { ...C, sy: breathe(t) }); chr('prop_yama', { x: 530, y: 1640, h: 560 }); return S; };

film({
  dir: '../assets/real0880/', bg: ['ima', 'yoru'],
  sp: ['c_odo', 'c_te', 'c_gaku', 'c_ban', 'm_ase', 'm_ase2', 'm_iu', 'm_iu2', 'm_kakusu', 'w_azuka', 'k_watasu', 'k_morau', 'j_morau', 'h_morau', 'prop_kinko', 'prop_pochi', 'prop_pochi2', 'prop_yama'],
  bubs: { azu: ['預かっとくね', '#20242c', '#fff'], goh: ['あなたの ごはんに なったのよ', '#fff', '#c86a7a'] },
  css: `#gfx #nin{position:absolute;left:60px;top:430px;width:640px;color:#fff;font-size:46px;font-weight:900;opacity:0;text-align:center;text-shadow:0 4px 14px rgba(0,0,0,.75)}#gfx #nin b{display:block;font-size:112px;line-height:1.3;color:#ffd27a;white-space:nowrap}`,
  html: '<div id="nin"></div>', ids: ['nin'], shot0, start: 3.3,
  plan: [
    ['戻ってきたのは、<br>約30万円。', s30[0]],
    ['母の目が泳いだ。', s30[1]],
    ['預かっとくね。', sAzu[0]],
    ['あの一言から12年。', sAzu[1]],
    ['小学生がもらうお年玉は、', sSho[0]],
    ['1年で平均2万1,436円<br>（2026年）。', sSho[1]],
    ['6年で、約12万9,000円。', gyo(0)],
    ['中学生は、平均3万3円。', sChu],
    ['3年で、約9万円。', gyo(1)],
    ['高校生は、<br>平均2万8,317円。', sKou],
    ['3年で、約8万5,000円。', gyo(2)],
    ['足し算すると、', sTasu[0]],
    ['約30万4,000円。', sTasu[1]],
    ['しかも法律では、<br>子どもの財産は', sHo[0]],
    ['親が 管理 するだけ。', sHo[1]],
    ['18歳になったら、<br>親は預かった分を', sKei[0]],
    ['計算しないといけない<br>（民法828条）。', sKei[1]],
    ['母は言う。', sGoh[0]],
    ['あなたの、<br>ごはんになったのよ。', sGoh[1]],
    ['結果：小1から高3まで<br>貯めたら、', sKekka[0]],
    ['約30万円だった。', sKekka[1]],
    ['預かっとくね は、', sKae[0]],
    ['日本でいちばん<br>返ってこない貯金だった。', sKae[1]],
    ['お年玉、返ってきた？<br>返ってきてない？', sAsk],
  ],
  narr: { '30万円': 'さんじゅうまんえん', '30万4,000円': 'さんじゅうまんよんせんえん', '12年': 'じゅうにねん', '2万1,436円': 'にまんいっせんよんひゃくさんじゅうろくえん', '12万9,000円': 'じゅうにまんきゅうせんえん', '3万3円': 'さんまんさんえん', '9万円': 'きゅうまんえん', '2万8,317円': 'にまんはっせんさんびゃくじゅうななえん', '8万5,000円': 'はちまんごせんえん', '6年で': 'ろくねんで', '3年で': 'さんねんで', '1年で': 'いちねんで', '18歳': 'じゅうはっさい', '小1から高3': 'しょういちから こうさん', 'お年玉': 'おとしだま', '全額': 'ぜんがく', '預けた': 'あずけた', '預かっとくね': 'あずかっとくね', '預かった分': 'あずかったぶん', '一言': 'ひとこと', '泳いだ': 'およいだ', '貯めたら': 'ためたら' },
  send: 'お年玉を預けたきょうだいや友だちに、30万円 って送って。',
  note: '約30万円は、2026年の平均の金額が12年続いたとして足した単純計算です（21,436円×6年＋30,003円×3年＋28,317円×3年）。民法828条には、子どもを育てる費用などとの関係で例外の決まりがあり、必ず全額を返す義務があるという意味ではありません。人物は架空です',
  src: '学研教育総合研究所 お年玉の調査（2026年12月公表）／民法 第824条・第828条',
  meta: {
    id: '0880', v2: true,
    hookLine: '18歳の誕生日、母の横の金庫から、ポチ袋がなだれ落ちてくる。',
    series: 'お財布のもしも', hookType: 'H2', cat: 'お金・経済',
    title: 'もしも預けたお年玉が、全額返ってきたら？',
    titleHtml: 'もしも預けた<br>お年玉が、全額<br>返ってきたら？',
    mood: 'hopeful', seed: 880, hits: [0.1, [0, 0.1]], risers: [[11]], impacts: [[0, 0.1], [12, 0.1], [16, 0.1], [20, 0.1]],
    sfx: [[0, 'whoosh'], [[2, 0.2], 'whoosh'], [[19, 0.1], 'whoosh']],
    ask: 'お年玉、返ってきた？',
    hashtags: ['もしもラボ', 'お年玉', 'お正月', '貯金', 'お財布のもしも'],
    endStats: [['小1〜高3の お年玉', '約30万4,000円', '単純計算'], ['小学生の 平均', '2万1,436円', '1年・2026年'], ['中学生の 平均', '3万3円', '1年・2026年']],
    sources: '出典：学研教育総合研究所（2026年12月公表）、民法 第824条・第828条<br>※今の金額が続いた場合の単純計算',
  },
});
