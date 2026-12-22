import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも日本中の女性から、生理痛が消えたら？（台本 S274・リアル版）
// 背景 engine/real/0856/scenes.py（朝の電車・会社のフロア・机の引き出し）、人物 sprites.py（会社員の女性・となりの男性・同僚の女性）
// 月経随伴症（生理痛・PMSなど）の推計なので 生理に伴う不調（推計） と出す。生理そのもの（妊娠）には触れない。女性も男性も笑わない。薬のブランドは出さない

const W = { x: 390, y: 1770, h: 940 }, M = { x: 810, y: 1730, h: 890 };
const TP = 0.3, LAB = '生理に伴う不調（推計）';
function zuki(t, tp, x = 390, y = 960) {      // ズキズキ の文字がパリンと割れる
  const e = $g('zuki'), g = t > tp, u = clamp((t - tp) / 0.45); e.style.opacity = g ? 1 - u : 1; e.style.left = x + 'px'; e.style.top = y + 'px';
  for (let i = 0; i < 4; i++) { const c = e.children[i], a = (i - 1.5); c.style.transform = g ? `translate(${a * 190 * easeOut(u)}px,${-70 * easeOut(u) + 260 * u * u}px) rotate(${a * 60 * u}deg)` : `translate(${Math.sin(t * 46 + i) * 4}px,${Math.cos(t * 41 + i * 2) * 5}px) rotate(${(i % 2 ? 1 : -1) * 6}deg)`; }
}
function shot0(t) {
  shot('train', t, 3.0, 1.0, 1.04, 0, 0, 0, 0.1); const g = t > TP + 0.05;
  chr('m_' + (t > TP + 0.5 ? 'kyoton' : 'phone'), { ...M, sy: breathe(t + 1) });
  chr(g ? 'w_sukkiri' : frames(t, ['w_ita1', 'w_ita2'], 0.15), { ...W, sy: breathe(t), ...hop(t, TP + 0.05, 0.35, 30) });
  zuki(t, TP, 390, 1090); el.flash.style.opacity = t > TP && t < TP + 0.06 ? 0.3 : 0;
  return S;
}
const sSuku = two((t, d) => {
  const v = t < d * 0.5; shot('train', t, d, 1.05, 1.12, v ? -0.2 : 0.4, v ? -0.3 : 0.5, 0.1, 0.1);
  chr('m_kyoton', { ...M, sy: breathe(t + 1) }); chr('w_sukkiri', { ...W, sy: breathe(t, 0.6) }); if (!v) bub('are', 800, 800, t, d * 0.52);
  return S;
});
const sDay1 = two((t, d) => {
  shot('office', t, d, 1.0, 1.05); const k = clamp(t / d);
  chr(frames(t, ['w_walk1', 'w_walk2', 'w_walk3', 'w_walk4'], 0.14), { x: lerp(280, 720, k), y: lerp(1800, 1680, k), h: lerp(940, 860, k), lift: bob(t, 3.5, 8), flip: true });
  bub('kusuri', lerp(300, 740, k), 780, t, d * 0.35); hud('日本中の女性から 生理痛が消えた', '1日目'); return S;
});
const sWeek = two((t, d) => {
  shot('office', t, d, 1.0, 1.04, 0, 0, 0, 0, 0.75); chr('u_smile', { x: 830, y: 1730, h: 880, sy: breathe(t + 0.5) }); chr('w_type', { x: 280, y: 1770, h: 930, sy: breathe(t) });
  const g = t > d * 0.45; K.paper(t, 0.1, 560, 600, 430, 330, `<b style="margin-top:34px;font-size:38px;color:#7a8090">大事な会議</b><i></i><b style="margin-top:28px;font-size:64px;color:#c8402e">${g ? 'そのまま！' : '動かす…？'}</b>`, -4);
  hud('日本中の女性から 生理痛が消えた', '1週間後'); return S;
});
const sQ = (t, d) => { shot('office', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d))); chr('w_think', { x: 540, y: 1790, h: 950, sy: breathe(t) }); bub('nani', 540, 740, t, 0.3); return S; };
const DIM = () => shot('office', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
const sKyu = two((t, d) => { DIM(); K.grid(t, 1, GOLD, '生理休暇を 請求した女性', { from: 0 }); hud('雇用均等基本調査', '2020年度'); top(t, '100人いても 1人いない', '0.9%', GOLD, 0.5); return S; });
const sGaman = two((t, d) => {      // 休まずに、つらいまま働いていた
  shot('office', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.8); chr('w_gaman', { x: 330, y: 1770, h: 930, dark: 0.9, sx: 1 + 0.008 * Math.sin(t * 24) }); chr('u_gaman', { x: 780, y: 1740, h: 890, dark: 0.9, sx: 1 + 0.008 * Math.sin(t * 22 + 1) });
  bub('daijobu', 340, 800, t, 0.4); if (t > d * 0.5) bub('daijobu2', 780, 820, t, d * 0.5); return S;
});
const s06 = two((t, d) => { DIM(); K.big(t, '約0.6兆円', '日本が1年に 失っているお金', { lab: '生理のつらさで', col: RED, y: 400, size: 160 }); hud('経済産業省の試算（推計）', '2024年'); return S; });
const RY = ['休んだ分', 1200 / 4500 * 0.92, BLUE, '約1,200億円'], RS = ['出勤しても はかどらない分', 0.92, RED, '約4,500億円'];
const s12 = two((t, d) => { DIM(); K.bars(t, [RY], { y: 420, max: 560 }); hud(LAB, '1年'); return S; });
const s45 = [0, 1].map(k => (t, d) => { DIM(); K.bars(t, [RY, RS], { y: 420, max: 560, old: k ? 2 : 1 }); hud(LAB, '1年'); if (k) top(t, '休んだ分とくらべて（単純計算）', '4倍近く', RED, 0.2); return S; });
const sMonth = two((t, d) => {      // 引き出しから、痛み止めの箱が消えている
  swap('hiki1', 'hiki0', t, d * 0.5, 0.12, d, 1.24, 1.32, 0, 0, -1, -1); if (t > d * 0.5) bub('nai', 540, 700, t, d * 0.55);
  hud('日本中の女性から 生理痛が消えた', '1か月後'); return S;
});
const sKekka = two((t, d) => { shot('office', t, d, 1.0, 1.05); chr('w_happy', { x: 380, y: 1770, h: 930, sy: breathe(t), lift: Math.abs(Math.sin(t * 5)) * 14 }); chr('u_smile', { x: 800, y: 1740, h: 890, sy: breathe(t + 0.4) }); top(t, '結果：日本が 1年に取り戻した', '約0.6兆円', GOLD, 0.3); hud('経済産業省の試算（推計）', '2024年'); return S; });
const sTwist = two((t, d) => { const v = t < d * 0.45; shot('office', t, d, 1.05, 1.12, v ? -0.6 : 0, v ? -0.6 : 0, 0, 0, v ? 0.9 : 0.7); chr('w_gaman', { x: 330, y: 1770, h: 930, dark: 0.85, sx: 1 + 0.008 * Math.sin(t * 24) }); chr('u_gaman', { x: 780, y: 1740, h: 890, dark: 0.85, sx: 1 + 0.008 * Math.sin(t * 22 + 1) }); return S; });
const sAsk = (t, d) => { shot('train', t, d, 1.0, 1.03); chr('m_kyoton', { ...M, sy: breathe(t + 1) }); chr('w_sukkiri', { ...W, sy: breathe(t) }); return S; };

film({
  dir: '../assets/real0856/', bg: ['train', 'office', 'hiki1', 'hiki0'],
  sp: ['w_ita1', 'w_ita2', 'w_sukkiri', 'w_type', 'w_gaman', 'w_think', 'w_happy', 'w_walk1', 'w_walk2', 'w_walk3', 'w_walk4', 'm_phone', 'm_kyoton', 'u_gaman', 'u_smile'],
  bubs: { are: ['…？', '#fff', '#464c5c'], kusuri: ['痛み止め いらない！', '#2a1a00', '#ffd27a'], nani: ['今は どれくらい？', '#fff', '#464c5c'], daijobu: ['…大丈夫です', '#fff', '#464c5c'], daijobu2: ['…いけます', '#fff', '#464c5c'], nai: ['もう いらない', '#2a1a00', '#ffd27a'] },
  css: `#gfx .zuki{position:absolute;width:0;height:0;opacity:0;white-space:nowrap}#gfx .zuki b{position:absolute;top:-50px;font-size:96px;line-height:1;font-weight:900;color:#ff5a5a;-webkit-text-stroke:14px #fff;paint-order:stroke;filter:drop-shadow(0 8px 14px rgba(0,0,0,.4))}`,
  html: `<div class="zuki" id="zuki">${[...'ズキズキ'].map((c, i) => `<b style="left:${-200 + i * 100}px">${c}</b>`).join('')}</div>`, ids: ['zuki'],
  shot0,
  plan: [
    ['女性はすっと背すじをのばし、', sSuku[0]],
    ['となりの男性会社員が<br>きょとんとする。', sSuku[1]],
    ['1日目。痛み止めを飲まずに、', sDay1[0]],
    ['会社に着く。', sDay1[1]],
    ['1週間後。大事な会議の日を、', sWeek[0]],
    ['生理の予定で<br>動かさなくていい。', sWeek[1]],
    ['でも、生理のつらさは、今どれ<br>くらい仕事を止めているのか。', sQ],
    ['生理休暇を請求した女性は、', sKyu[0]],
    ['たったの0.9%（2020年度<br>雇用均等基本調査）。', sKyu[1]],
    ['ほとんどの人は、休まずに、', sGaman[0]],
    ['つらいまま働いていた。', sGaman[1]],
    ['生理のつらさで、日本が1年に<br>失っているお金は、', s06[0]],
    ['約0.6兆円（2024年<br>経済産業省の試算）。', s06[1]],
    ['そのうち、休んだ分は、', s12[0]],
    ['約1,200億円。', s12[1]],
    ['出勤しても仕事がはかどら<br>なかった分は、約4,500億円。', s45[0]],
    ['休んだ分の4倍近く<br>（単純計算）。', s45[1]],
    ['1か月後。会社の机の<br>引き出しから、', sMonth[0]],
    ['痛み止めの箱が消えている。', sMonth[1]],
    ['結果：生理痛が消えたら、', sKekka[0]],
    ['日本は年に約0.6兆円を<br>取り戻した（推計）。', sKekka[1]],
    ['いちばん大きかったのは、<br>休んだ日じゃなく、', sTwist[0]],
    ['がまんして出勤した日だった。', sTwist[1]],
    ['生理の日、<br>休める空気ある？', sAsk],
  ],
  narr: { '背すじ': 'せすじ', '今どれくらい': 'いまどれくらい', '約0.6兆円': 'やくれいてんろくちょうえん', '約1,200億円': 'やくせんにひゃくおくえん', '約4,500億円': 'やくよんせんごひゃくおくえん', '4倍近く': 'よんばいちかく', '年に約': 'ねんにやく', '1年に': 'いちねんに', '休んだ日': 'やすんだひ', '出勤した日': 'しゅっきんしたひ', '生理の日': 'せいりのひ', '会議の日': 'かいぎのひ', '何人': 'なんにん' },
  send: '毎月つらい友だちや 職場のみんなに 0.9%と4,500億円 って送って。',
  note: '約0.6兆円は、生理痛やPMSなど生理に伴う不調（月経随伴症）の推計です。4倍近くは単純計算です。つらいときは婦人科で相談できます。人物は架空です',
  src: '経済産業省 女性特有の健康課題による経済損失の試算と健康経営の必要性について（令和6年2月。月経随伴症 年約0.6兆円・欠勤約1,200億円・パフォーマンス低下約4,500億円）／厚生労働省 令和2年度雇用均等基本調査（生理休暇を請求した女性0.9%）',
  meta: {
    id: '0856',
    v2: true,
    hookLine: '朝の満員電車で、お腹を押さえてうずくまる女性の上に ズキズキ の文字が浮かび、パリンと割れて消える。',
    series: '男と女のもしも',
    hookType: 'H2',
    cat: '男女・家族',
    title: 'もしも日本中の女性から、生理痛が消えたら？',
    titleHtml: 'もしも日本中の<br>女性から、生理痛が<br>消えたら？',
    mood: 'hopeful', seed: 856, hits: [TP, [7, 0.3]], risers: [[6]], impacts: [[8, 0.5], [12, 0.4], [15, 0.9], [16, 0.4], [20, 0.5]],
    sfx: [[TP, 'poof'], [[2, 0.3], 'whoosh'], [[6, 0.3], 'meter', 0.4], [[18, 0.0], 'poof']],
    ask: '生理の日、休める空気ある？',
    hashtags: ['もしもラボ', 'もしも', '生理痛', '働く女性', '男と女のもしも'],
    endStats: [['生理のつらさで 失うお金', '年 約0.6兆円', '推計・2024年'], ['出勤しても はかどらない分', '約4,500億円', '1年・推計'], ['生理休暇を請求した女性', '0.9%', '2020年度']],
    sources: '出典：経済産業省の試算（2024年2月）・厚生労働省 雇用均等基本調査（2020年度）<br>※生理に伴う不調の推計。人物は架空です',
  },
});
