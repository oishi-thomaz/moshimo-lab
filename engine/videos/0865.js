import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも映画館の300席が全部満席だったら、1回の上映でいくら？（台本 S282・リアル版）
// 背景 engine/real/0865/scenes.py（15列×20席の客席：満席・ぽつぽつ）、人物 sprites.py（ポップコーンの会社員）
// 実在の映画館・作品・ポスターは出さない。売上は入場料だけ（儲け とは言わない）。300席は計算のために置いた大きさ

const TP = 0.3, M = { x: 540, y: 1800, h: 900 };
const EI = '日本映画製作者連盟 2025年';
function shot0(t) { shot('man', t, 4.4, 1.0, 1.06, 0, 0, 0, 0, t < TP ? 0.36 : 1); chr(t < TP + 0.25 ? 'm_ushiro' : 'm_katamaru', { ...M, sy: breathe(t), dark: t < TP ? 0.55 : 1, ...hop(t, TP + 0.25, 0.3, 26) }); el.flash.style.opacity = t > TP && t < TP + 0.07 ? 0.35 : 0; return S; }
const sMi = two((t, d) => { shot('man', t, d, 1.05, 1.12); chr(t > d * 0.75 ? 'm_katamaru' : Math.floor(t / (d * 0.19)) % 2 ? 'm_migi' : 'm_hidari', { ...M, sy: breathe(t) }); return S; });
const sUme = two((t, d) => { shot('man', t, d, 1.0, 1.32, 0, 0, 0, 0.35); K.big(t, `${Math.round(300 * ease(clamp((t - 0.15) / (d * 0.55))))}席`, '最前列まで 1つ残らず', { col: GOLD, y: 330, size: 190 }); hud('300席のスクリーンの場合', '満席'); return S; });
const DIM = (b = 'man', k = 0.28) => shot(b, 0, 1, 1.12, 1.12, 0, 0, 0, 0.2, k);
const KEN = '<span style="display:block;margin-top:44px;font-size:40px;letter-spacing:8px">映画の 入場券</span><i></i><b style="margin-top:34px;font-size:150px;color:#a83232">1,454円</b><i style="margin-top:22px"></i><span style="display:block;margin-top:22px;font-size:34px">日本の 平均の入場料金</span>';
const sKen = two((t, d) => { DIM(); K.paper(t, 0.15, 540, 690, 780, 440, KEN, -4); hud(EI, '1人あたり'); return S; });
const sKake = (t, d) => { DIM(); K.paper(9, 0, 540, 860, 560, 316, KEN.replace(/font-size:150px/, 'font-size:104px').replace(/margin-top:44px/, 'margin-top:20px').replace(/margin-top:34px/, 'margin-top:14px').replace('margin-top:22px"></i>', 'margin-top:8px"></i>').replace('margin-top:22px;font-size:34px', 'margin-top:10px;font-size:28px'), 0); K.big(t, '300席 ×', '', { col: GOLD, y: 440, size: 150 }); hud('300席のスクリーンの場合', '満席'); return S; };
const s44 = two((t, d) => { shot('man', t, d, 1.05, 1.12, 0, 0, 0, 0.2, 0.42); K.big(t, `約${Math.round(44 * ease(clamp(t / (d * 0.4))))}万円`, '300席 × 1,454円（単純計算）', { lab: '1回の上映で', col: GOLD, y: 400, size: 190 }); hud('入場料だけの 売上', '満席の1回'); return S; });
const sDemo = two((t, d) => { swap('man', 'suki', t, d * 0.45, 0.35, d, 1.0, 1.05); chr(t < d * 0.45 ? 'm_katamaru' : 'm_think', { ...M, sy: breathe(t) }); if (t > d * 0.5) bub('are', 540, 850, t, d * 0.52); return S; });
const s3697 = two((t, d) => { DIM('suki'); K.big(t, Math.round(3697 * ease(clamp((t - 0.1) / (d * 0.45)))).toLocaleString('en-US'), '日本の スクリーンの数', { col: BLUE, y: 420, size: 200 }); hud(EI, '12月末'); return S; });
const s189 = two((t, d) => { DIM('suki'); K.big(t, '約1億8,900万人', '1年に 映画館へ行った人（のべ）', { col: BLUE, y: 430, size: 124 }); hud(EI, '1年の合計'); return S; });
const s140 = two((t, d) => { DIM('suki'); K.big(t, '約140人', '1スクリーンに 1日で来る人（平均）', { lab: '約1億8,900万人 ÷ 3,697 ÷ 365日', col: GOLD, y: 400, size: 190 }); hud('割り算すると（単純計算）', '1日 平均'); return S; });
const sHan = two((t, d) => { DIM('suki'); K.grid(t, 47, GOLD, `<span style="color:${GOLD}">1日に来る 約140人</span>（1コマ＝3人）`, { sq: true }); hud('300席と くらべると（単純計算）', '1日ぜんぶの上映'); if (t > d * 0.5) top(t, '1日ぜんぶ 足しても', '300席の 半分以下', RED, d * 0.52); return S; });
const sKekka = two((t, d) => { shot('man', t, d, 1.05, 1.12, 0, 0, 0, 0.2, 0.36); K.bars(t, [['満席の 1回', 0.97 * 0.75, GOLD, '約44万円'], ['ふだんの 1スクリーン 1日', 20.34 / 43.62 * 0.97 * 0.75, BLUE, '約20万円']], { y: 430 }); hud('入場料だけの 売上（単純計算）', '2025年の平均'); top(t, '結果：満席1回は ふだんの', '約2日分', GOLD, d * 0.35); return S; });
const sTwist = two((t, d) => { shot('suki', t, d, 1.0, 1.07); chr('m_taberu', { ...M, sy: breathe(t, 1.6), rot: Math.sin(t * 2) * 0.012 }); if (t > d * 0.5) bub('itsumo', 540, 850, t, d * 0.52); return S; });
const sAsk = (t, d) => { shot('man', t, d, 1.0, 1.03); chr('m_katamaru', { ...M, sy: breathe(t) }); return S; };

film({
  dir: '../assets/real0865/', bg: ['man', 'suki'],
  sp: ['m_ushiro', 'm_katamaru', 'm_hidari', 'm_migi', 'm_think', 'm_taberu'],
  bubs: { are: ['ふだんは？', '#fff', '#464c5c'], itsumo: ['いつもの 景色', '#2a1a00', '#ffd27a'] },
  shot0, start: 4.4,
  plan: [
    ['ポップコーンを抱えた<br>会社員が、', sMi[0]],
    ['満席の客席を見回して固まる。', sMi[1]],
    ['300席のスクリーンが、', sUme[0]],
    ['最前列まで1つ残らず<br>埋まったら？', sUme[1]],
    ['日本の映画の<br>平均の入場料金は、', sKen[0]],
    ['1人1,454円（2025年）。', sKen[1]],
    ['300席 × 1,454円。', sKake],
    ['1回の上映で、', s44[0]],
    ['約44万円。', s44[1]],
    ['でも、これは満席のとき。', sDemo[0]],
    ['ふだんは？', sDemo[1]],
    ['日本のスクリーンは、', s3697[0]],
    ['全部で3,697。', s3697[1]],
    ['1年に映画館へ行った人は、', s189[0]],
    ['のべ約1億8,900万人。', s189[1]],
    ['割り算すると、<br>1スクリーンに来る人は、', s140[0]],
    ['1日 平均 約140人。', s140[1]],
    ['1日ぜんぶの上映を足しても、', sHan[0]],
    ['300席の半分も埋まらない。', sHan[1]],
    ['結果：満席1回の約44万円は、', sKekka[0]],
    ['ふだんの1スクリーン<br>約2日分の売上。', sKekka[1]],
    ['ガラガラの映画館は、<br>ハズレじゃなく、', sTwist[0]],
    ['いつもの景色だった。', sTwist[1]],
    ['映画館で、最後に<br>観た映画は？', sAsk],
  ],
  narr: { '300席 × 1,454円': 'さんびゃくせき かける せんよんひゃくごじゅうよえん', '300席': 'さんびゃくせき', '1人1,454円': 'ひとり せんよんひゃくごじゅうよえん', '約44万円': 'やくよんじゅうよんまんえん', '3,697': 'さんぜんろっぴゃくきゅうじゅうなな', '1億8,900万人': 'いちおくはっせんきゅうひゃくまんにん', '140人': 'ひゃくよんじゅうにん', '1つ残らず': 'ひとつのこらず', '1回': 'いっかい', '1年に': 'いちねんに', '1日': 'いちにち', '約2日分': 'やくふつかぶん', '客席': 'きゃくせき', '見回して': 'みまわして', '観た': 'みた', '1スクリーン': 'ひとスクリーン', '抱えた': 'かかえた' },
  send: '年末年始にいっしょに映画に行く友だちや、貸し切りみたいな映画館が好きな人に送って。',
  note: '300席は計算のために置いた大きさで、平均の席数ではありません。約44万円・約140人・約2日分は単純計算です。売上は入場料だけで、売店の分は入っていません。人物と映画館は架空です',
  src: '日本映画製作者連盟 日本映画産業統計（2025年。入場人員 188,756千人・興行収入 274,452百万円・平均入場料金 1,454円・スクリーン数 3,697）',
  meta: {
    id: '0865', v2: true,
    hookLine: '暗い映画館の客席にパッと明かりがつくと、300席ぜんぶに人の顔が並んでいる。',
    series: 'お金のもしも', hookType: 'H2', cat: 'お金・経済',
    title: 'もしも映画館の300席が全部満席だったら、1回の上映でいくら？',
    titleHtml: 'もしも映画館の<br>300席が満席なら<br>1回でいくら？',
    mood: 'mystery', seed: 865, hits: [TP, [8, 0.2]], risers: [[7]], impacts: [[8, 0.5], [12, 0.4], [16, 0.4], [20, 0.4]],
    sfx: [[TP, 'whoosh'], [[10, 0], 'poof'], [[15, 0.2], 'meter', 0.4]],
    ask: '映画館で、最後に観た映画は？',
    hashtags: ['もしもラボ', 'もしも', '映画', '映画館', 'お金'],
    endStats: [['満席の1回', '約44万円', '300席 × 1,454円'], ['1スクリーンに来る人', '1日 約140人', '平均・単純計算'], ['満席1回は', 'ふだんの約2日分', '入場料だけ']],
    sources: '出典：日本映画製作者連盟 日本映画産業統計（2025年）<br>※300席は計算のために置いた大きさ。単純計算です',
  },
});
