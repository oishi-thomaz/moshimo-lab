import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// 朝6時に起きて、深夜1時まで起きてたら？（台本 S306・リアル版）
// 背景 engine/real/0882/scenes.py（深夜の寝室・研究の部屋・トラック・朝の寝室）、人物 sprites.py
// 飲む絵は出さない。検知器のメーターは 頭のにぶりを お酒にたとえた図 と出す

const KEN = 'オーストラリアの研究（39人）', MK = [[0.06, '0'], [0.3, '.03'], [0.5, '.05'], [0.94, '.1']];
const DIM = (b = 'yo', k = 0.4) => shot(b, 0, 1, 1.05, 1.05, 0, 0, 0, 0, k);
const BED = { x: 850, y: 1330, h: 800, clip: 1060 };
const G = (t, x, y, w, v, o = {}) => K.gauge(t, x, y, w, v + 0.012 * Math.sin(t * 17), { marks: MK, ...o });
function shot0(t) { shot('yo', t, 3.6, 1.0, 1.05, 0.2, 0.3); chr(t < 0.55 ? 'o_suma' : 'o_odo', { x: 790, y: 1830, h: 1060, sy: breathe(t), ...hop(t, 0.5, 0.3, 24) }); const v = 0.96 * easeOut(clamp((t + 0.12) / 0.6)); G(t, 310, 960, 560, v, { tx: v > 0.5 ? '頭が 酔ってる' : '測定中' }); el.flash.style.opacity = t > 0.45 && t < 0.53 ? 0.25 : 0; return S; }
const sAtama = two((t, d) => { shot('yo', t, d, 1.0, 1.08, 0, 0, 0, 0, 0.9); chr(Math.floor(t / 0.55) % 2 ? 'o_fura1' : 'o_fura2', { x: 400 + Math.sin(t * 2.6) * 60, y: 1730, h: 930, rot: Math.sin(t * 2.6) * 0.07 }); G(t, 770, 560, 480, 0.6, { tx: '0.05%と 同じ' }); hud('頭の にぶりを お酒に たとえた図', '深夜1時'); return S; });
const sZero = (t, d) => { shot('yo', t, d, 1.05, 1.1, 0.3, 0.3); chr('o_suma', { ...BED, x: 800, y: 1380, h: 900, sy: breathe(t) }); const e = $g('zero'), u = pop(t, 0.15, 0.3); e.style.opacity = clamp((t - 0.1) / 0.15); e.style.transform = `translate(-50%,-50%) scale(${u})`; hud('ずっと スマホを 見ていただけ', '深夜1時'); return S; };
const s39 = [(t, d) => { shot('ken', t, d, 1.0, 1.05); chr('h_miru', { x: 270, y: 1730, h: 920, sy: breathe(t) }); chr('o_btn', { x: 760, y: 1740, h: 940, sy: breathe(t + 0.4) }); hud('頭と体の テスト', '2000年'); return S; }, (t, d) => { DIM('ken', 0.35); K.grid(t, 39, GOLD, '同じ 39人で くらべた', { total: 39, per: 8 }); hud(KEN, '2000年'); return S; }];
const s30 = [(t, d) => { shot('nidai', t, d, 1.0, 1.05); chr('k_tachi', { x: 480, y: 1720, h: 940, sy: breathe(t) }); hud('運送の 仕事', '30人'); top(t, '39人の うち', '30人', GOLD, 0.15); return S; }, (t, d) => { shot('ken', t, d, 1.05, 1.1); [220, 860].forEach((x, i) => chr('g_mae', { x, y: 1620, h: 800, sy: breathe(t + i) })); chr('g_keirei', { x: 540, y: 1740, h: 960, sy: breathe(t) }); hud('軍の 人', '9人'); top(t, '39人の うち', '9人', GOLD, 0.15); return S; }];
const sRyo = two((t, d) => { DIM('ken', 0.4); K.two(t, { l: '寝ない日', v: '最長28時間', s: '起きつづける', c: BLUE }, { l: 'お酒の日', v: '最大0.1%', s: '血中アルコール', c: RED }, { y: 440, t1: d * 0.48 }); fitB(); hud(KEN, '同じ人'); if (t > d * 0.6) top(t, '同じテストを', '両方の日に', GOLD, d * 0.6); return S; });
function fitB() { for (const i of [0, 1]) $g('kt' + i).children[1].style.fontSize = '66px'; }
// 1日の帯：朝6時から u 時間
function obi(t, h, o = {}) { const e = $g('obi'); e.style.opacity = 1; $g('obin').style.width = h / 24 * 100 + '%'; $g('obin').style.background = h >= 17 ? 'linear-gradient(90deg,#ffd27a,#ff8a5a 70%,#e2402f)' : 'linear-gradient(90deg,#ffd27a,#ffb25a)'; $g('obit').textContent = `起きてから ${Math.round(h)}時間`; $g('obih').style.opacity = o.hani ? 1 : 0; }
const sObi = [(t, d) => { DIM(); obi(t, lerp(0, 17, ease(clamp(t / (d * 0.55)))) + 2 * ease(clamp((t - d * 0.65) / (d * 0.25)))); hud(KEN, '寝ない日'); return S; }, (t, d) => { DIM('asa', 0.5); obi(t, 0.4); hud('朝6時に 起きたら', '6時'); top(t, 'スタート', '朝6時', GOLD, 0.1); return S; }, (t, d) => { DIM(); obi(t, lerp(0.4, 19, ease(clamp(t / (d * 0.5)))), { hani: t > d * 0.45 }); hud('起きてから 17〜19時間', '深夜'); top(t, '危ない時間は', '23時〜深夜1時', RED, d * 0.5); return S; }];
const sTest = [(t, d) => { shot('ken', t, d, 1.05, 1.1); chr('o_nemu', { x: 700, y: 1740, h: 960, sy: breathe(t, 0.6), rot: Math.sin(t * 2) * 0.03 }); chr('h_iu', { x: 230, y: 1740, h: 900, sy: breathe(t) }); hud(KEN, '17〜19時間後'); return S; }, (t, d) => { DIM('ken', 0.4); G(t, 540, 660, 760, lerp(0.06, 0.5, ease(clamp(t / 0.7))), { tx: '0.05%' }); hud('お酒の日の 血中アルコール', '目安'); return S; }, (t, d) => { DIM('ken', 0.4); G(t, 540, 660, 760, lerp(0.5, 0.6, ease(clamp(t / 0.6))), { tx: '同じか それ以下' }); hud('寝ない日の 成績（一部のテスト）', '17〜19時間後'); return S; }];
const HAN = [['ふつうの日', 0.5, BLUE, 'ピッ'], ['寝ない日', 0.75, RED, '最大50%遅い']];
const sHan = [(t, d) => { DIM('ken', 0.35); K.bars(t, HAN.slice(0, 1), { y: 420, max: 800 }); hud('反応に かかる時間（イメージ）', '2000年の研究'); return S; }, (t, d) => { DIM('ken', 0.35); K.bars(t, HAN, { y: 420, max: 800, old: 1 }); $g('kr1').children[2].style.left = '40px'; hud('反応に かかる時間（イメージ）', '一部のテスト'); top(t, '反応の速さ', '最大50% 遅い', RED, 0.6); return S; }];
const sSyu = [(t, d) => { shot('nidai', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.6); chr('k_mae', { x: 540, y: 1740, h: 960, sy: breathe(t), dark: 0.85 }); hud('道路交通法', '日本'); return S; }, (t, d) => { DIM('yo', 0.4); G(t, 540, 660, 760, lerp(0.06, 0.3, ease(clamp(t / 0.6))), { tx: '0.03%から' }); hud('酒気帯び運転の 基準', '日本'); return S; }];
const sAsa = [(t, d) => { shot('asa', t, d, 1.0, 1.06); chr('o_asa', { x: 420, y: 1740, h: 940, sy: breathe(t, 0.5), rot: Math.sin(t * 1.7) * 0.04 }); hud('一睡も しないまま', '翌朝'); return S; }, (t, d) => { DIM('asa', 0.36); G(t, 540, 660, 760, lerp(0.6, 0.95, ease(clamp(t / 0.8)))  , { tx: '0.1%と 同じ' }); hud(KEN + '・一部のテスト', '翌朝'); return S; }];
const sKek = [(t, d) => { shot('yo', t, d, 1.0, 1.05); chr('o_akubi', { ...BED, x: 800, y: 1380, h: 900, sy: breathe(t, 0.6) }); hud('朝6時に 起きた人', '深夜1時'); return S; }, (t, d) => { DIM('yo', 0.4); G(t, 540, 660, 760, lerp(0.06, 0.6, ease(clamp(t / 0.8))), { tx: '基準を こえた' }); hud('頭の にぶりを お酒に たとえた図', '深夜1時'); return S; }, (t, d) => { shot('yo', t, d, 1.0, 1.06, 0, 0, 0, 0, 0.9); chr(Math.floor(t / 0.55) % 2 ? 'o_fura1' : 'o_fura2', { x: 540 + Math.sin(t * 2.6) * 50, y: 1740, h: 950, rot: Math.sin(t * 2.6) * 0.07 }); hud(KEN, '深夜1時'); top(t, '結果：頭の にぶりは', '酒気帯びの 基準ごえ', RED, 0.2); return S; }];
const sTom = [(t, d) => { shot('ken', t, d, 1.0, 1.05); chr('h_iu', { x: 300, y: 1740, h: 960, sy: breathe(t) }); chr('k_mae', { x: 760, y: 1740, h: 980, sy: breathe(t) }); bub('dame', 400, 740, t, 0.15); return S; }, (t, d) => { shot('yo', t, d, 1.0, 1.05, 0.2, 0.3); chr('o_suma', { ...BED, x: 800, y: 1380, h: 900, sy: breathe(t) }); hud('まわりに', 'だれも いない'); return S; }, (t, d) => { shot('yo', t, d, 1.1, 1.18, 0.4, 0.5); chr('o_suma2', { ...BED, x: 800, y: 1380, h: 900, sy: breathe(t, 0.5) }); top(t, '寝不足に', 'ブレーキ役は いない', GOLD, 0.2); return S; }];
const sAsk = (t, d) => { shot('yo', t, d, 1.0, 1.03, 0.2, 0.2); chr('o_suma', { x: 790, y: 1830, h: 1060, sy: breathe(t) }); G(t, 310, 840, 560, 0.3, { tx: '測定中' }); return S; };

film({
  dir: '../assets/real0882/', bg: ['yo', 'ken', 'nidai', 'asa'],
  sp: ['o_suma', 'o_suma2', 'o_odo', 'o_fura1', 'o_fura2', 'o_akubi', 'o_btn', 'o_nemu', 'o_asa', 'k_tachi', 'k_mae', 'g_keirei', 'g_mae', 'h_miru', 'h_iu'],
  bubs: { dame: ['今日は 運転 だめです', '#20242c', '#fff'] },
  css: `#gfx #zero{position:absolute;left:330px;top:640px;width:440px;padding:34px 0;border-radius:36px;background:rgba(255,255,255,.95);color:#20242c;font-size:52px;font-weight:900;text-align:center;opacity:0;box-shadow:0 18px 40px rgba(0,0,0,.45)}#gfx #zero b{display:block;font-size:150px;line-height:1.1;color:#2a8a5a}
#gfx #obi{position:absolute;left:70px;top:620px;width:940px;height:130px;border-radius:65px;background:rgba(255,255,255,.18);border:8px solid #fff;box-sizing:border-box;opacity:0;color:#fff;font-weight:900}#gfx #obin{height:100%;border-radius:57px;min-width:60px}
#gfx #obit{position:absolute;left:0;right:0;top:-150px;text-align:center;font-size:76px;text-shadow:0 4px 14px rgba(0,0,0,.7)}#gfx #obi s{position:absolute;top:140px;text-decoration:none;font-size:38px;transform:translateX(-50%);white-space:nowrap;text-shadow:0 4px 14px rgba(0,0,0,.7)}
#gfx #obih{position:absolute;left:70.8%;width:8.4%;top:-22px;bottom:-22px;border:8px solid #ff5a48;border-radius:20px;box-sizing:border-box}`,
  html: '<div id="zero">お酒<b>0滴</b></div><div id="obi"><div id="obin"></div><div id="obit"></div><s style="left:4%">朝6時</s><s style="left:25%">昼12時</s><s style="left:50%">夜6時</s><s style="left:75%">深夜0時</s><div id="obih"></div></div>', ids: ['zero', 'obi'], shot0, start: 3.7,
  plan: [
    ['頭は、お酒を飲んだ人と', sAtama[0]],
    ['同じ状態になっていた。', sAtama[1]],
    ['しかも、1滴も<br>飲んでいない。', sZero],
    ['オーストラリアの研究が、', s39[0]],
    ['39人を集めて試した<br>（2000年）。', s39[1]],
    ['30人は運送の仕事の人。', s30[0]],
    ['9人は軍の人。', s30[1]],
    ['同じ人に、寝ない日と、', sRyo[0]],
    ['お酒を飲む日の<br>両方をやらせた。', sRyo[1]],
    ['起きてから17〜19時間。', sObi[0]],
    ['朝6時に起きたなら、', sObi[1]],
    ['夜11時から深夜1時。', sObi[2]],
    ['いくつかのテストの<br>成績は、', sTest[0]],
    ['血中アルコール0.05%の<br>ときと同じか、', sTest[1]],
    ['それより悪かった。', sTest[2]],
    ['反応の速さは、<br>テストによっては', sHan[0]],
    ['最大50%も遅くなった。', sHan[1]],
    ['日本で酒気帯び運転に<br>なるのは、', sSyu[0]],
    ['血中アルコール<br>0.03%から。', sSyu[1]],
    ['そのまま朝まで<br>起きていると、', sAsa[0]],
    ['0.1%のときと<br>同じ所まで落ちた。', sAsa[1]],
    ['結果：深夜1時の頭は、', sKek[0]],
    ['酒気帯びの基準を<br>超えた人と', sKek[1]],
    ['同じくらい鈍っていた。', sKek[2]],
    ['お酒なら止められる。', sTom[0]],
    ['寝不足は、', sTom[1]],
    ['だれも止めてくれない。', sTom[2]],
    ['昨日、何時まで<br>起きてた？', sAsk],
  ],
  narr: { '朝6時': 'あさろくじ', '夜11時': 'よるじゅういちじ', '深夜1時': 'しんやいちじ', '1滴': 'いってき', '39人': 'さんじゅうきゅうにん', '30人': 'さんじゅうにん', '9人は': 'きゅうにんは', '17〜19時間': 'じゅうななから じゅうきゅうじかん', '酒気帯び': 'しゅきおび', '血中': 'けっちゅう', '鈍って': 'にぶって', '同じ所': 'おなじところ', '寝ない日': 'ねないひ', '軍の人': 'ぐんのひと', '何時まで': 'なんじまで', '昨日': 'きのう', '超えた': 'こえた' },
  send: 'いつも夜ふかししてる友だちに、もう酔ってるよ って送って。',
  note: '寝ないで起きていた時間と、お酒を飲んだときの、頭と体のテストの成績を同じ人でくらべた研究です。いくつかのテストの結果で、個人差があります。メーターは頭のにぶりをお酒にたとえた図で、起きているだけでアルコールが出るわけではありません。眠いときは運転しないでください。人物は架空です',
  src: 'Williamson AM・Feyer AM, Occup Environ Med 2000;57:649-655／厚生労働省 アルコールの運転技能への影響',
  meta: {
    id: '0882', v2: true,
    hookLine: '深夜1時、1滴も飲んでいないのに、検知器の針が赤まで振り切れる。',
    series: '人体の限界', hookType: 'H2', cat: '体・健康',
    title: '朝6時に起きて、深夜1時まで起きてたら？',
    titleHtml: '朝6時に起きて、<br>深夜1時まで<br>起きてたら？',
    mood: 'tension', seed: 882, hits: [0.45, [0, 0.1]], risers: [[11]], impacts: [[2, 0.15], [14, 0.4], [16, 0.6], [20, 0.5], [23, 0.2]],
    sfx: [[0, 'meter', 0.8], [[20, 0], 'meter', 0.9]],
    ask: '昨日、何時まで起きてた？',
    hashtags: ['もしもラボ', '睡眠不足', '夜ふかし', '睡眠', '人体の限界'],
    endStats: [['起きて 17〜19時間', '0.05%と 同じか悪い', '血中アルコール'], ['反応の速さ', '最大50% 遅い', '一部のテスト'], ['酒気帯び運転', '0.03%から', '日本']],
    sources: '出典：Williamson・Feyer 2000、厚生労働省<br>※39人の研究。一部のテストの結果で、個人差があります',
  },
});
