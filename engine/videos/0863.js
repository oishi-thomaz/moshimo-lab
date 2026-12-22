import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも1か月、毎日 魚を食べたら？（台本 S272・リアル版）
// 背景 engine/real/0863/scenes.py（夜の食卓：からあげの大皿 → 焼き魚・サバ缶と鮭・台所の棚）、人物 sprites.py（会社員）
// 確実な心筋梗塞 の数字だけを出す（心臓病全体が56%減 とは言わない）。観察研究と出す。缶詰のブランドは出さない。増田の投稿者を笑わない

const BK = 888, M = { x: 540, y: 1545, h: 1090, clip: BK };         // 食卓の向こう（寄った絵）
const TP = 0.3, Z = [1.45, 1.52, 0, 0, -0.3, -0.3];
const yuge = (t, k = 1, y = 880) => { K.steam(t, 480, y, k, 1.4); K.steam(t + 0.9, 640, y + 10, k * 0.8, 1.2); };
function shot0(t) {
  swap('kara', 'sakana', t, TP, 0.05, 3.0, ...Z); if (t > TP) yuge(t, clamp((t - TP) / 0.3), 960);
  const e = $g('wa'), u = clamp((t - TP) / 0.4); e.style.opacity = t > TP ? 1 - u : 0; e.style.transform = `scale(${0.4 + u * 1.1})`;
  el.flash.style.opacity = t > TP && t < TP + 0.05 ? 0.2 : 0; return S;
}
const sPari = two((t, d) => { const v = t < d * 0.5; shot('sakana', t, d, 1.0, 1.08); chr(v ? 'm_katamaru' : 'm_maru', { ...M, sy: v ? 1 : breathe(t), ...hop(t, d * 0.5, 0.3, 24) }); yuge(t, 0.9); if (!v) { bub('pari', 760, 470, t, d * 0.55); } return S; });
const sNet = two((t, d) => { shot('dai', t, d, 1.0, 1.04, 0, 0, 0, 0, 0.7); chr('m_think', { x: 540, y: 1780, h: 930, dark: 0.8, sy: breathe(t) }); bub('tai', 540, 760, t, 0.3); hud('ネットの本音（はてな匿名ダイアリー）', '12月'); return S; });
const sHone = two((t, d) => { shot('sakana', t, d, 1.0, 1.06); chr('m_hone', { ...M, sx: 1 + 0.006 * Math.sin(t * 20), sy: breathe(t) }); hud('毎日 魚を食べる', '1日目'); top(t, '骨をよける時間', Math.round(10 * clamp(t / (d * 0.8))) + '分', RED, 0.2); return S; });
const sCan = two((t, d) => { shot('can', t, d, 1.0, 1.06); chr(t < d * 0.5 ? 'm_can' : 'm_taberu', { ...M, sy: breathe(t), ...hop(t, d * 0.5, 0.3, 18) }); hud('毎日 魚を食べる', '1週間後'); top(t, 'サバ缶と鮭の切り身で', '3分ごはん', GOLD, 0.6); return S; });
const sQ = (t, d) => { shot('dai', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.65, clamp(t / d))); chr('m_think', { x: 540, y: 1790, h: 950, sy: breathe(t) }); bub('nani', 540, 740, t, 0.3); return S; };
const DIM = () => shot('dai', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
const NOW = { l: '1人が1年に<br>食べる魚', v: '21.4kg', s: '2023年度', c: BLUE };
const s21 = (t, d) => { DIM(); K.two(t, NOW, null); hud('水産白書', '2023年度'); return S; };
const s40 = two((t, d) => { DIM(); K.cols(t, [['2001年度（ピーク）', 1, GRAY, '40.2kg'], ['2023年度', 21.4 / 40.2, BLUE, '21.4kg']]); hud('1人が1年に食べる魚（水産白書）', ''); top(t, 'ピークの2001年度から', 'ほぼ半分', RED, d * 0.5); return S; });
const sKen = [0, 1].map(k => (t, d) => { DIM(); K.big(t, ['約4万2,000人', '約10年'][k], ['40〜59歳の 日本人', '追いかけた研究'][k], { col: [GOLD, BLUE][k], lab: '日本の研究' }); hud('観察研究', '2006年'); return S; });
const OI = { l: 'いちばん<br>食べる人たち', v: '週約8回', c: GREEN }, SU = { l: 'いちばん<br>少ない人たち', v: '週1回', c: GRAY };
const sKura = two((t, d) => { DIM(); K.two(t, OI, SU, { t1: d * 0.5 }); [...document.querySelectorAll('#ktwo b')].forEach(b => { b.style.fontSize = '88px'; }); hud('魚を食べる回数で くらべた', '観察研究'); return S; });
const W1 = ['週1回の人たち', 0.98, GRAY, '基準'], W8 = ['週8回の人たち', 0.44 * 0.98, GREEN, '56%少ない', GREEN];
const s56 = two((t, d) => { DIM(); const v = t < d * 0.4; K.bars(v ? t : t - d * 0.4, v ? [W1] : [W1, W8], { y: 420, max: 580, old: v ? 0 : 1 }); hud('心筋梗塞（観察研究）', '約10年'); if (!v) top(t, '週8回の人たちは 心筋梗塞が', '56%少ない', GREEN, d * 0.52); return S; });
const sTana = two((t, d) => { shot('tana', t, d, 1.12, 1.3, 0, 0, 0, -0.1); if (t > d * 0.45) bub('jobi', 540, 850, t, d * 0.45); hud('毎日 魚を食べる', '1か月後'); return S; });
const sKekka = two((t, d) => { shot('sakana', t, d, 1.0, 1.05); chr('m_taberu', { ...M, sy: breathe(t) }); yuge(t, 0.8); hud('週1回の人とくらべて（観察研究）', ''); top(t, '結果：魚を週8回食べる人は 心筋梗塞が', '56%少ない', GOLD, 0.3); return S; });
const sTwist = [0, 1].map(k => (t, d) => { const q = t + k * d; if (!k) { shot('dai', q, 2 * d, 1.0, 1.05, 0, 0, 0, 0, 0.9); chr('m_think', { x: 540, y: 1780, h: 930, sy: breathe(t) }); } else { shot('sakana', q, 2 * d, 1.2, 1.35, 0, 0, -0.3, -0.35); yuge(q, 0.9, 930); } return S; });
const sAsk = (t, d) => { shot('sakana', t, d, ...Z); yuge(t, 1, 960); return S; };

film({
  dir: '../assets/real0863/', bg: ['kara', 'sakana', 'can', 'dai', 'tana'],
  sp: ['m_katamaru', 'm_maru', 'm_hone', 'm_taberu', 'm_can', 'm_think'],
  bubs: { pari: ['パリッ', '#2a1a00', '#ffd27a'], tai: ['毎日 鯛めしとアラ汁', '#2a1a00', '#ffd27a'], nani: ['魚、食べてる？', '#fff', '#464c5c'], jobi: ['常備 3つ', '#2a1a00', '#ffd27a'] },
  css: '#gfx .wa{position:absolute;left:190px;top:770px;width:700px;height:300px;border-radius:50%;border:26px solid rgba(255,240,200,.9);opacity:0;box-sizing:border-box}',
  html: '<div class="wa" id="wa"></div>', ids: ['wa'],
  shot0,
  plan: [
    ['箸を持った会社員が、<br>一瞬かたまって、', sPari[0]],
    ['皮のパリッという音に<br>目を丸くする。', sPari[1]],
    ['ネットの本音から。<br>節約のため、', sNet[0]],
    ['毎日 鯛めしとアラ汁（はてな<br>匿名ダイアリー 12月）。', sNet[1]],
    ['1日目。骨をよけるのに、', sHone[0]],
    ['10分かかる。', sHone[1]],
    ['1週間後。サバ缶と<br>鮭の切り身で、', sCan[0]],
    ['3分ごはん。', sCan[1]],
    ['でも、日本人の魚は、<br>どんどん減っている。', sQ],
    ['1人が1年に食べる魚は、<br>21.4kg。', s21],
    ['ピークの2001年度の<br>40.2kgから、', s40[0]],
    ['ほぼ半分（2023年度<br>水産白書）。', s40[1]],
    ['日本で、40〜59歳の<br>約4万2,000人を、', sKen[0]],
    ['約10年追いかけた研究がある<br>（2006年）。', sKen[1]],
    ['魚をいちばん食べる人たちは、<br>週に約8回。', sKura[0]],
    ['いちばん少ない人たちは、<br>週に1回。', sKura[1]],
    ['週8回の人たちは、', s56[0]],
    ['心筋梗塞が56%少なかった。', s56[1]],
    ['1か月後。会社員の<br>台所の棚に、', sTana[0]],
    ['サバ缶が3つ並んでいる。', sTana[1]],
    ['結果：魚を週8回食べる人は、', sKekka[0]],
    ['週1回の人より、心筋梗塞が<br>56%少なかった。', sKekka[1]],
    ['毎日の一皿は、日本人が<br>この20年で', sTwist[0]],
    ['半分に減らしてきた<br>一皿だった。', sTwist[1]],
    ['最後に魚を食べたの、<br>いつ？', sAsk],
  ],
  narr: { '箸': 'はし', '皮': 'かわ', '鯛めし': 'たいめし', 'アラ汁': 'あらじる', '骨': 'ほね', '10分': 'じゅっぷん', '3分': 'さんぷん', '鮭': 'さけ', '1人が1年': 'ひとりがいちねん', '21.4kg': 'にじゅういってんよんキロ', '40.2kg': 'よんじゅってんにキロ', '40〜59歳': 'よんじゅっさいから ごじゅうきゅうさい', '約4万2,000人': 'やくよんまんにせんにん', '約10年': 'やくじゅうねん', '約8回': 'やくはちかい', '週8回': 'しゅうはちかい', '週1回': 'しゅういっかい', '1回': 'いっかい', '週に': 'しゅうに', '3つ': 'みっつ', '一皿': 'ひとさら', '20年': 'にじゅうねん', '日本人': 'にほんじん', '心筋梗塞': 'しんきんこうそく', '2001年度': 'にせんいちねんど', '魚': 'さかな' },
  send: '肉ばっかりの家族や 一人暮らしの友だちに 今日は魚 って送って。',
  note: '観察研究なので、魚を食べれば心筋梗塞が防げると決まったわけではありません。56%は確実な心筋梗塞の数字で、心臓病全体でははっきりした差は出ていません。妊娠中の人は、マグロなど一部の魚の食べすぎに注意してください（厚生労働省）。人物は架空です',
  src: 'Iso H ほか Circulation 2006;113(2):195-202（JPHC研究。40〜59歳 41,578人。魚が週8回と週1回の比較で 確実な心筋梗塞 HR 0.44）／水産庁 令和6年度水産白書（食用魚介類の1人1年当たり消費量 2001年度40.2kg・2023年度21.4kg）',
  meta: {
    id: '0863',
    v2: true,
    hookLine: '夜の食卓で、からあげの大皿が、ポンと焼き魚の一皿に変わって、湯気が立つ。',
    series: '人体の限界',
    hookType: 'H2',
    cat: '健康・体',
    title: 'もしも1か月、毎日 魚を食べたら？',
    titleHtml: 'もしも1か月、<br>毎日 魚を<br>食べたら？',
    mood: 'hopeful', seed: 863, hits: [TP, [9, 0.3]], risers: [[8]], impacts: [[9, 0.5], [11, 0.5], [12, 0.4], [17, 0.5], [21, 0.4]],
    sfx: [[TP, 'poof'], [[2, 0.2], 'whoosh'], [[8, 0.3], 'meter', 0.4]],
    ask: '最後に魚を食べたの、いつ？',
    hashtags: ['もしもラボ', 'もしも', '魚', 'サバ缶', '人体の限界'],
    endStats: [['魚を週8回 食べる人', '心筋梗塞 56%少ない', '観察研究'], ['1人が1年に食べる魚', '21.4kg', '2023年度'], ['ピークの2001年度', '40.2kg', 'ほぼ半分に']],
    sources: '出典：Iso ほか Circulation 2006（JPHC研究）・水産白書<br>※観察研究。週1回の人との比較。人物は架空です',
  },
});
