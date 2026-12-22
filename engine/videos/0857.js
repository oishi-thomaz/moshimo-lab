import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも1か月、毎日 果物をひとつ食べたら？（台本 S273・リアル版）
// 背景 engine/real/0857/scenes.py（こたつの上のカゴ：空っぽ → みかん山盛り・夜のこたつ・会社）、人物 sprites.py（20代の会社員・みかん・ポテトチップス）
// 研究は果物全体なので みかんで病気が減る とは言わない。観察研究と出す。ジュースは入れない。お菓子のブランドは出さない

const KC = 976, Y1 = { x: 540, y: 1540, h: 1010, clip: KC };      // こたつに寄った絵：奥のふち
const KW = 1137, Y2 = { x: 540, y: 1560, h: 790, clip: KW };      // 引いた絵
const TP = 0.3;
function drop(t) {        // みかんが降ってきて カゴに山盛り
  for (let i = 0; i < 7; i++) { const t0 = 0.02 + i * 0.045, u = (t - t0) / 0.26; if (u > 0 && u < 1) chr('prop_mikan', { x: 540 + (i - 3) * 46 * (1 - u * 0.4), y: lerp(560, 1110, u * u), h: 300, rot: u * 3 * (i % 2 ? 1 : -1) }); }
}
function shot0(t) {
  swap('kara', 'yama', t, TP - 0.04, 0.05, 3.0, 1.12, 1.18, 0, 0, 0.2, 0.2); const g = t > TP + 0.25;
  chr(g ? 'y_nobasu' : 'y_phone', { ...Y1, y: 1690, h: 1000, sy: breathe(t), ...(g ? hop(t, TP + 0.25, 0.3, 16) : {}) }); drop(t);
  el.flash.style.opacity = t > TP && t < TP + 0.05 ? 0.2 : 0; return S;
}
const sTe = two((t, d) => { shot('yama', t, d, 1.04, 1.12, 0, 0, 0.1, 0.2); const g = t > d * 0.5; chr(g ? 'y_nobasu' : 'y_phone', { ...Y1, sy: breathe(t), ...hop(t, d * 0.5, 0.3, 20) }); if (g) bub('o', 540, 500, t, d * 0.55); return S; });
const sMuku = two((t, d) => { shot('yama', t, d, 1.0, 1.06, 0, 0, 0, 0.1); chr('y_muku', { ...Y1, sy: breathe(t), sx: 1 + 0.008 * Math.sin(t * 14) }); if (t > d * 0.45) bub('tano', 540, 500, t, d * 0.45); hud('毎日 果物をひとつ', '1日目'); return S; });
const sOyatsu = two((t, d) => {     // 3時のおやつの ポテトチップスが、みかんに変わる
  shot('office', t, d, 1.0, 1.05); const t0 = d * 0.55, g = t > t0, u = clamp((t - t0) / 0.3);
  chr(g ? 'o_taberu' : 'o_type', { x: 330, y: 1770, h: 920, sy: breathe(t) });
  if (u < 1) chr('prop_chips', { x: 800, y: 960, h: 760, sx: 1 - u, sy: 1 - u, rot: u * 1.2 }); if (g) { const q = easeBack(u); chr('prop_mikan', { x: 800, y: 930, h: 620, sx: q, sy: q }); }
  hud('午後3時のおやつ', '1週間後'); return S;
});
const sQ = (t, d) => { shot('wide', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d))); chr('y_think', { x: 540, y: 1790, h: 950, sy: breathe(t) }); bub('nani', 540, 740, t, 0.3); return S; };
const DIM = () => shot('wide', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3), NS = '国民健康・栄養調査';
const MK = ['国の目標', 0.98, GRAY, '200g'], AV = ['大人の平均', 92.3 / 200 * 0.98, GOLD, '92.3g'];
const sAvg = [0, 1].map(k => (t, d) => { DIM(); K.bars(t, [AV, MK].slice(0, k + 1), { y: 420, old: k }); hud(NS, '2025年'); top(t, k ? '国の目標200gの' : '1日の果物', k ? '半分以下' : '92.3g', GOLD, 0.5); return S; });
const sWaka = [0, 1].map(k => (t, d) => { DIM(); K.cols(t, [['国の目標', 1, GRAY, '200g'], ['20代 男性', 0.202, BLUE, '40.4g'], ['30代 男性', 0.19, RED, '38.0g']].slice(0, k + 2), { old: k ? 2 : 0 }); hud(NS, '2025年'); return S; });
const sKen = two((t, d) => { DIM(); K.big(t, '約45万人', '果物の食べ方と その後の病気', { lab: '中国の研究', col: GOLD, y: 400 }); hud('観察研究', '2016年'); return S; });
const HO = ['ほとんど食べない人', 0.98, GRAY, '基準'], MA = ['果物を 毎日食べる人', 0.6 * 0.98, GREEN, '40%低い', GREEN];
const sR = two((t, d) => { DIM(); const v = t < d * 0.42; K.bars(v ? t : t - d * 0.42, v ? [HO] : [HO, MA], { y: 420, max: 580, old: v ? 0 : 1 }); hud('心臓や血管の病気で亡くなるリスク', '観察研究'); if (!v) top(t, '果物を毎日食べる人は', '40%低い', GREEN, d * 0.55); return S; });
const sKetu = (t, d) => { DIM(); K.big(t, '4.0低い', '上の血圧（mmHg）', { lab: '果物を毎日食べる人は', col: BLUE, y: 400, size: 160 }); hud('観察研究', '2016年'); return S; };
const sMonth = two((t, d) => {      // 会社員の机の上に、毎日みかんの皮が1個分
  shot('office', t, d, 1.0, 1.05); chr('o_smile', { x: 360, y: 1770, h: 920, sy: breathe(t) }); const q = pop(t, d * 0.4, 0.3); if (t > d * 0.4) chr('prop_kawa', { x: 800, y: 960, h: 900, sx: q, sy: q });
  if (t > d * 0.45) bub('kyou', 800, 880, t, d * 0.5); hud('毎日 果物をひとつ', '1か月後'); return S;
});
const sKekka = two((t, d) => { shot('yama', t, d, 1.0, 1.06, 0, 0, 0, 0.1); chr('y_taberu', { ...Y1, sy: breathe(t) }); hud('心臓や血管の病気で亡くなるリスク（観察研究）', ''); top(t, '結果：果物を毎日食べる人は', '40%低かった', GOLD, 0.3); return S; });
const sTwist = two((t, d) => { shot('wide', t, d, 1.0, 1.08); chr(t < d * 0.5 ? 'y_mise' : 'y_taberu', { ...Y2, sy: breathe(t) }); if (t > d * 0.5) hearts(t, 0.8, 540, 780); return S; });
const sAsk = (t, d) => { shot('yama', t, d, 1.12, 1.16, 0, 0, 0.2, 0.2); chr('y_nobasu', { ...Y1, y: 1690, h: 1000, sy: breathe(t) }); return S; };

film({
  dir: '../assets/real0857/', bg: ['kara', 'yama', 'wide', 'office'],
  sp: ['y_phone', 'y_nobasu', 'y_muku', 'y_taberu', 'y_think', 'y_mise', 'o_type', 'o_taberu', 'o_smile', 'prop_chips', 'prop_mikan', 'prop_kawa'],
  bubs: { o: ['…1個だけ', '#2a1a00', '#ffd27a'], tano: ['つながった！', '#2a1a00', '#ffd27a'], nani: ['みんな どれくらい？', '#fff', '#464c5c'], kyou: ['今日の1個', '#2a1a00', '#ffd27a'] },
  shot0,
  plan: [
    ['こたつでスマホを見ていた<br>20代の会社員が、', sTe[0]],
    ['思わず手をのばす。', sTe[1]],
    ['1日目。皮をむくのが、', sMuku[0]],
    ['意外と楽しい。', sMuku[1]],
    ['1週間後。3時のおやつの<br>ポテトチップスが、', sOyatsu[0]],
    ['みかんに変わる。', sOyatsu[1]],
    ['でも、日本の大人は、果物を<br>どれくらい食べているのか。', sQ],
    ['1日の果物の平均は、92.3g。', sAvg[0]],
    ['国の目標200gの半分以下<br>（2025年 国の調査）。', sAvg[1]],
    ['20代の男性は40.4g。', sWaka[0]],
    ['30代の男性は38.0g。', sWaka[1]],
    ['中国で、約45万人の<br>果物の食べ方と、', sKen[0]],
    ['その後の病気を追いかけた<br>研究がある（2016年）。', sKen[1]],
    ['果物を毎日食べる人は、<br>ほとんど食べない人より、', sR[0]],
    ['心臓や血管の病気で亡くなる<br>リスクが40%低かった。', sR[1]],
    ['上の血圧も、4.0低かった。', sKetu],
    ['1か月後。会社員の<br>机の上に、', sMonth[0]],
    ['毎日みかんの皮が1個分。', sMonth[1]],
    ['結果：果物を毎日食べる人は、', sKekka[0]],
    ['心臓や血管の病気で亡くなる<br>リスクが40%低かった。', sKekka[1]],
    ['こたつのみかんは、<br>いちばん手軽な、', sTwist[0]],
    ['体へのごほうびだった。', sTwist[1]],
    ['今日、果物食べた？', sAsk],
  ],
  narr: { '92.3g': 'きゅうじゅうにてんさんグラム', '200g': 'にひゃくグラム', '40.4g': 'よんじゅってんよんグラム', '38.0g': 'さんじゅうはちグラム', '20代': 'にじゅうだい', '30代': 'さんじゅうだい', '約45万人': 'やくよんじゅうごまんにん', '3時の': 'さんじの', '皮': 'かわ', '国の目標': 'くにのもくひょう', '上の血圧': 'うえのけつあつ', '4.0低': 'よんてんぜろひく', '1個分': 'いっこぶん', '今日': 'きょう', '1日の': 'いちにちの' },
  send: '果物を全然食べない一人暮らしの友だちに 今日みかん1個 って送って。',
  note: '観察研究なので、果物を食べれば病気が防げると決まったわけではありません。みかんだけの研究ではなく、果物全体の研究です。食事の制限がある人は主治医に相談してください。人物は架空です',
  src: 'Du H ほか N Engl J Med 2016;374:1332-1343（中国 451,665人。毎日食べる人の循環器病死亡 HR 0.60・収縮期血圧 4.0mmHg低い）／厚生労働省 令和7年 国民健康・栄養調査結果の概要（果物の平均92.3g・20代男性40.4g・30代男性38.0g・目標200g）',
  meta: {
    id: '0857',
    v2: true,
    hookLine: '冬のこたつの上の空っぽのカゴに、みかんがドサッと山盛りで現れる。',
    series: '人体の限界',
    hookType: 'H2',
    cat: '健康・体',
    title: 'もしも1か月、毎日 果物をひとつ食べたら？',
    titleHtml: 'もしも1か月、<br>毎日 果物をひとつ<br>食べたら？',
    mood: 'hopeful', seed: 857, hits: [TP, [7, 0.3]], risers: [[6]], impacts: [[7, 0.6], [8, 0.4], [14, 0.6], [15, 0.4], [19, 0.4]],
    sfx: [[TP - 0.1, 'poof'], [[5, 0.0], 'poof'], [[6, 0.3], 'meter', 0.4]],
    ask: '今日、果物食べた？',
    hashtags: ['もしもラボ', 'もしも', 'みかん', '果物', '人体の限界'],
    endStats: [['果物を 毎日食べる人', '40%低い', '循環器病の死亡'], ['日本の大人の 果物', '1日 92.3g', '目標は200g'], ['20代・30代の男性', '40.4g・38.0g', '2025年']],
    sources: '出典：Du ほか NEJM 2016・厚生労働省 国民健康・栄養調査（2025年）<br>※観察研究。人物は架空です',
  },
});
