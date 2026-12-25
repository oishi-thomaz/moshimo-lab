import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも1か月、毎日5分 ため息をついたら？（台本 S283・リアル版）
// 背景 engine/real/0867/scenes.py（夜のソファ・お風呂上がりの部屋）、人物 sprites.py（会社員・家族・重り）
// うつや不安が治る とは言わない。ため息をつく人を笑わない。大学の名前は画面に出さない

const TP = 0.28, KEN = 'アメリカの大学の研究 108人';
const M = { x: 300, y: 1590, h: 900 }, W = { x: 660, y: 1570, h: 860 }, KO = { x: 850, y: 1530, h: 900 };
function iki(t, x, y, k = 1) { for (let i = 0; i < 7; i++) { const e = $g('ik' + i), ph = (t * 0.55 + i / 7) % 1; e.style.opacity = k * Math.sin(ph * Math.PI) * 0.8; e.style.left = x + ph * 190 + Math.sin(i * 2 + t) * 16 + 'px'; e.style.top = y - ph * 40 + Math.cos(i * 3) * 22 + 'px'; e.style.transform = `scale(${0.5 + ph * 1.5})`; } }
function omori(t, tp) {        // 肩の重りが ゴトンと落ちる
  const u = clamp((t - tp) / 0.3), q = t - tp - 0.3, b = q > 0 ? Math.abs(Math.sin(Math.min(q, 0.36) / 0.18 * Math.PI)) * 40 * Math.max(0, 1 - q / 0.36) : 0;
  chr('prop_omori', { x: 422 + 160 * u, y: lerp(972, 1690, u * u) - b, h: 390, rot: -0.5 * u * (1 - clamp(q / 0.3)) - 0.06 * u });
}
function shot0(t) {
  const s = t > TP + 0.3 && t < TP + 0.5 ? shake(t, 7) : 0; shot('ima', t, 3.0, 1.0, 1.05, s / 40, s / 40);
  chr(t < TP - 0.1 ? 'm_omoi' : 'm_haa', { ...M, sy: t < TP - 0.1 ? 0.97 : 1 + 0.03 * easeBack(clamp((t - TP + 0.1) / 0.3)) }); omori(t, TP); if (t > TP - 0.1) { iki(t + 2, 350, 890); bub('haa', 590, 880, t, TP - 0.1); } return S;
}
const sKazoku = two((t, d) => { shot('ima', t, d, 1.03, 1.1, 0.1, 0.1); chr('m_haa', { ...M, sy: breathe(t, 0.5) }); chr('w_shinpai', { ...W, x: lerp(740, 640, ease(clamp(t / 0.5))), sy: breathe(t) }); chr('prop_omori', { x: 582, y: 1690, h: 390, rot: -0.06 }); if (t > d * 0.5) bub('daijo', 660, 720, t, d * 0.5); else iki(t, 350, 890); return S; });
const sWaza = (t, d) => { shot('ima', t, d, 1.12, 1.2, -0.5, -0.5); chr('m_niya', { ...M, sy: breathe(t), ...hop(t, 0.3, 0.3, 20) }); chr('w_shinpai', { ...W, sy: breathe(t) }); bub('waza', 370, 655, t, 0.35); return S; };
const STEP = ['鼻から 吸う', 'もう一度 吸う', '口から 長〜く吐く'];
function maru(t, k, s) { const e = $g('maru'); e.style.opacity = 1; e.style.transform = `scale(${s})`; e.style.borderColor = k === 2 ? BLUE : GOLD; $g('mt').style.opacity = 1; $g('mt').innerHTML = `<i>${k + 1}</i>${STEP[k]}`; }
const sYari = three((t, d) => {       // 吸う → もう一度 → 長く吐く
  shot('ima', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.55); const a = d / 3, b = d * 2 / 3, k = t < a ? 0 : t < b ? 1 : 2; const s = k === 0 ? lerp(0.5, 0.85, ease(t / a)) : k === 1 ? lerp(0.85, 1.05, ease((t - a) / (b - a))) : lerp(1.05, 0.45, clamp((t - b) / (d - b)));
  chr(k < 2 ? 'm_suu' : 'm_haa', { ...M, sy: 0.98 + s * 0.035, dark: 0.85 }); if (k === 2) iki(t, 350, 890, 0.8); maru(t, k, s); hud('わざとの ため息', t > d * 0.8 ? '1日5分' : 'やり方'); return S;
});
const sDay1 = two((t, d) => { shot('ima', t, d, 1.0, 1.06, 0, 0, 0, 0, 0.9); const v = t < d * 0.45; chr(v ? 'm_haa' : 'm_akubi', { ...M, sy: breathe(t, 0.6) }); if (v) iki(t, 350, 890); else bub('akubi', 400, 700, t, d * 0.46); chr('w_niko', { ...W, sy: breathe(t + 0.3) }); hud('毎日5分 ため息', '1日目'); top(t, '今日の ため息', `${Math.min(3, 1 + Math.floor(t / (d * 0.17)))}回目`, GOLD, 0.1); return S; });
const sWeek = two((t, d) => { shot('heya', t, d, 1.0, 1.05); const v = Math.sin(t * 2.2) > 0; chr(v ? 'n_furo' : 'n_furo2', { x: 540, y: 1800, h: 980, sy: breathe(t, 0.6) }); K.steam(t, 440, 860, 0.8, 1.2); K.steam(t + 1, 650, 860, 0.8, 1.2); hud('毎日5分 ため息', '1週間後'); if (t > d * 0.45) bub('gofun', 540, 760, t, d * 0.47); return S; });
const sQ = two((t, d) => { shot('ima', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(0.95, 0.6, clamp(t / d))); chr('m_think', { x: 540, y: 1800, h: 950, sy: breathe(t) }); bub('hon', 540, 780, t, 0.4); return S; });
const DIM = () => shot('ima', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.28);
const G4 = [{ l: 'ため息の呼吸' }, { l: '箱呼吸<br><span style="font-size:34px">同じ長さで<br>吸う・止める・吐く</span>' }, { l: '速い呼吸<br><span style="font-size:34px">速く吸って 息を止める</span>' }, { l: '瞑想' }];
const sKumi = three((t, d) => { DIM(); K.four(t, G4.map((g, i) => ({ ...g, c: [GOLD, GRAY, GRAY, BLUE][i] })), { y: 360, step: d * 0.08 }); hud(KEN, '2023年'); if (t > d * 0.5) top(t, '4つの組が それぞれ', t > d * 0.62 ? '毎日5分 × 28日' : '毎日5分', GOLD, d * 0.5); return S; });
const MS = ['瞑想の組', 1.22 / 1.89 * 0.82, BLUE, '+1.22'], TA = ['ため息の組', 0.82, GOLD, '+1.89'];
const sKurabe = [0, 1].map(k => (t, d) => { DIM(); K.bars(t, [MS, TA].slice(0, k + 1), { y: 420, old: k, max: 700 }); hud('気分の点数の 1日の上がり幅（50点満点）', '28日間'); if (k) top(t, '瞑想の', '約1.5倍', GOLD, 0.8); return S; });
const sNaga = two((t, d) => { DIM(); K.line(t, [['1日目', 1, ''], ['1週間', 1.35, ''], ['2週間', 1.7, ''], ['3週間', 2.05, ''], ['28日', 2.4, '']], 0.6, 2.7, GOLD, { d: d * 0.7 }); hud('ため息の組（線はイメージ図）', '続けた日数'); top(t, '続けるほど', '上がり方も 大きく', GOLD, d * 0.5); return S; });
const sTsuki = two((t, d) => { shot('ima', t, d, 1.0, 1.06); const v = t % 1.9 > 0.7; chr(v ? 'n_haa' : 'n_suu', { ...M, x: 210, sy: breathe(t, 0.6) }); chr(v ? 'w_haa' : 'w_suu', { ...W, x: 520, sy: breathe(t + 0.2, 0.6) }); chr(v ? 'k_haa' : 'k_suu', { ...KO, x: 790, sy: breathe(t + 0.4, 0.6) }); if (t > d * 0.45) { bub('h1', 220, 740, t, d * 0.46); bub('h2', 530, 720, t, d * 0.52); bub('h3', 810, 850, t, d * 0.58); } hud('毎日5分 ため息', '1か月後'); return S; });
const sKekka = two((t, d) => { shot('ima', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.9); chr('n_haa', { ...M, sy: breathe(t, 0.5) }); chr('w_niko', { ...W, sy: breathe(t + 0.3) }); iki(t, 350, 890, 0.7); hud(KEN, '2023年'); top(t, '結果：気分の上がり方は 瞑想の', '約1.5倍', GOLD, 0.35); return S; });
const sTwist = two((t, d) => { shot('ima', t, d, 1.03, 1.12, -0.2, -0.2); const v = t < d * 0.5; chr(v ? 'm_omoi' : 'm_haa', { ...M, sy: breathe(t, 0.5) }); chr('w_niko', { ...W, sy: breathe(t + 0.3) }); if (v) bub('nige', 330, 740, t, 0.25); else { omori(t, d * 0.5); iki(t, 350, 890); } return S; });
const sAsk = (t, d) => { shot('ima', t, d, 1.0, 1.03); chr('m_omoi', { ...M, sy: breathe(t, 0.6) }); omori(0, 9); return S; };

film({
  dir: '../assets/real0867/', bg: ['ima', 'heya'],
  sp: ['m_omoi', 'm_haa', 'm_niya', 'm_suu', 'm_akubi', 'm_think', 'n_furo', 'n_furo2', 'n_haa', 'n_suu', 'w_shinpai', 'w_haa', 'w_suu', 'w_niko', 'k_haa', 'k_suu', 'prop_omori'],
  bubs: { haa: ['はぁ〜', '#20242c', '#fff'], daijo: ['だいじょうぶ？', '#fff', '#c86a7a'], waza: ['わざと', '#2a1a00', '#ffd27a'], akubi: ['ふわぁ…', '#20242c', '#fff'], gofun: ['いつもの 5分', '#2a1a00', '#ffd27a'], hon: ['本当に 変わる？', '#fff', '#464c5c'], h1: ['はぁ〜', '#20242c', '#fff'], h2: ['はぁ〜', '#20242c', '#fff'], h3: ['はぁ〜', '#20242c', '#fff'], nige: ['幸せが 逃げる？', '#fff', '#464c5c'] },
  css: `#gfx .ik{position:absolute;width:90px;height:90px;margin:-45px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.85),rgba(255,255,255,0) 68%);opacity:0}
#gfx #maru{position:absolute;left:540px;top:300px;width:420px;height:420px;border-radius:50%;border:10px solid #ffd27a;background:rgba(255,255,255,.14);box-sizing:border-box;opacity:0}
#gfx #mt{position:absolute;left:440px;top:738px;width:620px;text-align:center;color:#fff;font-size:54px;font-weight:900;text-shadow:0 4px 14px rgba(0,0,0,.7);opacity:0}
#gfx #mt i{display:inline-block;font-style:normal;width:70px;height:70px;line-height:70px;margin-right:16px;border-radius:50%;background:#ffd27a;color:#2a1a00;font-size:44px}`,
  html: Array.from({ length: 7 }, (_, i) => `<div class="ik" id="ik${i}"></div>`).join('') + '<div id="maru"></div><div id="mt"></div>', ids: [...Array.from({ length: 7 }, (_, i) => 'ik' + i), 'maru', 'mt'],
  shot0,
  plan: [
    ['となりの家族が、', sKazoku[0]],
    ['心配そうに顔をのぞきこむ。', sKazoku[1]],
    ['でも、このため息は、<br>わざとだった。', sWaza],
    ['やり方は、鼻から吸って、', sYari[0]],
    ['もう一度ちょっと吸って、', sYari[1]],
    ['口から長〜く吐く。<br>これを5分。', sYari[2]],
    ['1日目。3回目で、', sDay1[0]],
    ['もうあくびが出る。', sDay1[1]],
    ['1週間後。お風呂上がりの、', sWeek[0]],
    ['いつもの5分になる。', sWeek[1]],
    ['でも、ため息で、', sQ[0]],
    ['本当に気分は変わるのか。', sQ[1]],
    ['アメリカの大学が、<br>108人を4つの組に分けて、', sKumi[0]],
    ['毎日5分、28日間', sKumi[1]],
    ['続けてもらった（2023年）。', sKumi[2]],
    ['瞑想の組も、気分は上がった。', sKurabe[0]],
    ['でも、ため息の組は、<br>その約1.5倍上がっていた。', sKurabe[1]],
    ['しかも、続けた日数が<br>長いほど、', sNaga[0]],
    ['上がり方も大きくなった。', sNaga[1]],
    ['1か月後。寝る前のソファで、', sTsuki[0]],
    ['家族みんなが はぁ〜 と<br>やっている。', sTsuki[1]],
    ['結果：1日5分のため息は、', sKekka[0]],
    ['瞑想よりも、気分を<br>明るくしていた。', sKekka[1]],
    ['ため息は、幸せが<br>逃げる音じゃなく、', sTwist[0]],
    ['力が抜ける音だった。', sTwist[1]],
    ['今日、ため息ついた？', sAsk],
  ],
  narr: { '瞑想': 'めいそう', '3回目': 'さんかいめ', '5分': 'ごふん', '108人': 'ひゃくはちにん', '4つの組': 'よっつのくみ', '分けて': 'わけて', '28日間': 'にじゅうはちにちかん', '長〜く': 'ながーく', '吐く': 'はく', 'はぁ〜': 'はぁー', '約1.5倍': 'やくいってんごばい', '日数': 'にっすう', '上がり方': 'あがりかた', '抜ける': 'ぬける', '1日5分': 'いちにちごふん', '今日': 'きょう', 'お風呂上がり': 'おふろあがり' },
  send: 'ため息ばっかりの同僚や家族に それ、正解やった って送って。',
  note: '約1.5倍は、気分の点数（50点満点）の1日の上がり幅の平均 1.89点と1.22点を割った単純計算です。点数の差は大きくなく、不安の点数は瞑想と差がありませんでした。病気の治療ではありません。気分が悪くなったら、すぐやめてください。人物は架空です',
  src: 'Balban MY ほか Cell Reports Medicine 2023;4(1):100895（108人を4つの組に分けて、毎日5分を28日間）',
  meta: {
    id: '0867', v2: true,
    hookLine: '夜のソファで はぁ〜 と大きなため息をついた瞬間、肩に乗っていた灰色の重りが、ゴトンと床に落ちる。',
    series: '人体の限界', hookType: 'H2', cat: '体・健康',
    title: 'もしも1か月、毎日5分 ため息をついたら？',
    titleHtml: 'もしも1か月、<br>毎日5分 ため息を<br>ついたら？',
    mood: 'hopeful', seed: 867, hits: [TP + 0.3, [16, 0.8]], risers: [[11]], impacts: [[16, 0.8], [18, 0.4], [21, 0.4]],
    sfx: [[TP - 0.1, 'whoosh'], [[5, 0.1], 'whoosh'], [[23, 0], 'whoosh']],
    ask: '今日、ため息ついた？',
    hashtags: ['もしもラボ', 'もしも', 'ため息', '呼吸法', '人体の限界'],
    endStats: [['気分の 上がり方', '瞑想の約1.5倍', '単純計算'], ['調べた人', '108人', '4つの組・2023年'], ['続けた時間', '毎日5分 × 28日', '']],
    sources: '出典：Balban ほか Cell Reports Medicine 2023;4(1):100895<br>※病気の治療ではありません。人物は架空です',
  },
});
