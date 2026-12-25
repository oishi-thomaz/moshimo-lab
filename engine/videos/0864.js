import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも宝くじの10億円を、家族で山分けしたら？（台本 S292・リアル版）
// 背景 engine/real/0864/scenes.py（夜のこたつ・きょうだいの部屋）、人物 sprites.py（当たった長男・妹・弟2人・札束の山）
// くじを買う場面・売り場・名前・マークは出さない。節税の方法としてすすめない。91年 は計算の遊び

const TP = -0.12, CL = 1130;      // CL＝こたつの奥のふち
const ZEI = '国税庁 贈与税の税率（一般）', HO = '当せん金付証票法 第13条';
const SEAT = { a: [150, 1535, 780], c: [405, 1565, 800], b: [685, 1565, 800], d: [935, 1535, 770] };
function kazoku(t, pose, o = {}) { for (const k of ['a', 'c', 'b', 'd']) { const [x, y, h] = SEAT[k], n = (pose[k] || pose.x); if (n) chr(`${k}_${n}`, { x, y, h, clip: CL, sy: breathe(t + x), ...o }); } }
function yama(t, t0, name = 'prop_yama', o = {}) { const u = t0 == null ? 1 : pop(t, t0, 0.3); if (u > 0.01) chr(name, { x: 540, y: 1262, h: 900, sx: 0.6 + 0.4 * u, sy: u, ...o }); }
function mikan(t, t0) { for (let i = 0; i < 7; i++) { const u = (t - t0) / 1.1; if (u < 0) { if (i < 5) chr('prop_mikan', { x: 440 + i * 50, y: 1205 + (i % 2) * 22, h: 105 }); continue; } if (u > 1) continue; const a = (i - 3) * 0.42; chr('prop_mikan', { x: 540 + Math.sin(a) * 1050 * u, y: 1180 - Math.cos(a) * 1150 * u + 1500 * u * u, h: 190, rot: u * (i % 2 ? 9 : -9) }); } }
function shot0(t) {
  shot('kara', t, 3.0, 1.0, 1.05); kazoku(t, { x: 'odoroki' }, hop(t, 0.1, 0.35, 34));
  yama(t, TP); mikan(t, 0); el.flash.style.opacity = t > 0.1 && t < 0.16 ? 0.25 : 0; return S;
}
const sAge = two((t, d) => { shot('kara', t, d, 1.0, 1.06); const v = t < d * 0.42; kazoku(t, v ? { x: 'odoroki', c: Math.sin(t * 22) > 0 ? 'talk' : 'talk2' } : { x: 'yoro', c: 'talk2' }, v ? {} : { lift: Math.abs(Math.sin(t * 6)) * 16 }); yama(t); bub('ageru', 440, 765, t, 0.25); return S; });
const sNet = two((t, d) => { shot('kara', t, d, 1.03, 1.08, 0, 0, 0, 0, 0.62); kazoku(t, { x: 'gaku', c: 'think' }, { dark: 0.68 }); yama(t, null, 'prop_yama', { dark: 0.7 }); bub('zei', 470, 745, t, 0.3); hud('ネットの本音（ガールズちゃんねる）', '12月'); return S; });
const DIM = (b = 'kara', k = 0.3) => shot(b, 0, 1, 1.05, 1.05, 0, 0, 0, 0, k);
const sHo = two((t, d) => { DIM(); const v = t < d * 0.55; if (v) K.big(t, '0円', '宝くじで 当たったお金', { lab: '所得税', col: GREEN, y: 400, size: 210 }); else K.paper(t, d * 0.55, 540, 690, 760, 520, '<b style="margin-top:60px;font-size:52px">法律 第13条</b><i></i><b style="margin-top:54px;font-size:62px;line-height:1.45">当せん金品には<br><span style="color:#c8322e">所得税を課さない</span></b>', -4); hud(HO, '所得税'); return S; });
const sMaru = (t, d) => { shot('kara', t, d, 1.02, 1.1); chr('c_dakko', { x: 540, y: 1440, h: 900, clip: CL, sy: breathe(t), rot: Math.sin(t * 3) * 0.02 }); yama(t); bub('ore', 540, 590, t, 0.3); return S; };
const sWatasu = two((t, d) => {      // 1億円が 長男から妹へ
  shot('heya', t, d, 1.0, 1.05); const u = ease(clamp((t - d * 0.15) / (d * 0.4)));
  chr('c_dasu', { x: 250, y: 1690, h: 1000, sy: breathe(t) }); chr(u > 0.9 ? 'a_ase' : 'a_morau', { x: 830, y: 1690, h: 980, sy: breathe(t + 0.4) }); chr('prop_oku', { x: lerp(440, 640, u), y: 1110 - Math.sin(u * 3.14) * 90, h: 520 });
  if (u > 0.95) top(t, 'きょうだいに 渡した瞬間', 'ルールが変わる', RED, d * 0.58); return S;
});
const sZouyo = (t, d) => { shot('heya', t, d, 1.04, 1.1, 0, 0, 0, 0, 0.8); chr('a_ase', { x: 540, y: 1770, h: 1050, sy: breathe(t, 1.6), ...hop(t, 0.42, 0.3, 26) }); K.paper(t, 0.3, 540, 1000, 520, 250, '<b style="margin-top:40px;font-size:84px;letter-spacing:12px;color:#c8322e">贈与税</b><i></i><b style="margin-top:18px;font-size:38px">もらった人に かかる</b>', -6); hud(ZEI, '一般税率'); return S; };
const s5040 = two((t, d) => { DIM('heya'); const u = clamp((t - d * 0.45) / 0.6); chr(u > 0 ? 'prop_han' : 'prop_oku', { x: 540, y: 1010, h: 900 }); if (u > 0 && u < 1) chr('prop_han', { x: 540 + 900 * u * u, y: 930 - 260 * u, h: 900, rot: -u, op: 1 - u * 0.7 }); hud(ZEI, '1億円を もらったら'); if (t > d * 0.45) top(t, '贈与税（1億円 − 110万円）× 55% − 400万円', '約5,040万円', RED, d * 0.5); return S; });
const RW = [['もらった お金', 0.97, GOLD, '1億円'], ['贈与税', 0.4887, RED, '約5,040万円'], ['手元に残る', 0.4811, GREEN, '約4,960万円']];
const s4960 = [0, 1].map(k => (t, d) => { DIM('heya'); K.bars(t, RW.map(r => [r[0], r[1] * 0.98, ...r.slice(2)]), { y: 350, old: k ? 3 : 1 }); hud(ZEI, '単純計算'); if (k) top(t, '1億円の', '半分以上が 消える', RED, 0.3); return S; });
const s3nin = two((t, d) => { DIM('heya'); ['a', 'b', 'd'].forEach((k, i) => chr(k + '_gaku', { x: 210 + i * 330, y: 1090, h: 640, sy: breathe(t + i), op: clamp((t - i * 0.25) / 0.2) })); ['a', 'b', 'd'].forEach((k, i) => bub('z' + i, 210 + i * 330, 410, t, 0.4 + i * 0.3)); hud(ZEI, '3人分（単純計算）'); top(t, '3人の 贈与税', '約1億5,000万円', RED, d * 0.5); return S; });
const s110 = two((t, d) => { DIM('heya'); K.big(t, '110万円', 'までなら 贈与税 0円', { lab: '1年に', col: GREEN, y: 380, size: 160 }); chr('prop_taba', { x: 540, y: 1040, h: 560, lift: Math.sin(t * 2.4) * 8 }); hud('国税庁 贈与税の基礎控除', '1年ごと'); return S; });
const s91 = two((t, d) => { shot('heya', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.72); chr('g_dasu', { x: 300, y: 1700, h: 960, sy: breathe(t, 0.5), rot: Math.sin(t * 16) * 0.006 }); chr('prop_taba', { x: 555, y: 1040, h: 330 }); chr('a_morau', { x: 830, y: 1690, h: 940, sy: breathe(t) }); hud('1億円 ÷ 110万円（単純計算）', '渡しきるまで'); top(t, '1年に110万円ずつ', `${Math.round(lerp(1, 91, ease(clamp((t - 0.2) / (d * 0.55)))))}年`, GOLD, 0.15); return S; });
const sKekka = two((t, d) => { shot('kara', t, d, 1.0, 1.05); kazoku(t, { x: 'gaku' }); const u = clamp((t - d * 0.4) / 0.4); yama(t, null, u > 0 ? 'prop_han' : 'prop_oku', { h: 760, y: 1240 }); if (u > 0 && u < 1) chr('prop_han', { x: 540 + 800 * u, y: 1200 - 500 * u, h: 760, op: 1 - u, rot: -u }); hud(ZEI, '1億円を もらったら'); top(t, '結果：1億円のプレゼントは', '税金 約5,040万円', GOLD, 0.35); return S; });
const sTwist = two((t, d) => { shot('kara', t, d, 1.04, 1.12); kazoku(t, { x: 'gaku', c: 'gaku' }); yama(t); bub('waru', 430, 765, t, 0.2); return S; });
const sAsk = (t, d) => { shot('kara', t, d, 1.0, 1.03); kazoku(t, { x: 'odoroki' }); yama(t); return S; };

film({
  dir: '../assets/real0864/', bg: ['kara', 'heya'],
  sp: ['c_stand', 'c_odoroki', 'c_talk', 'c_talk2', 'c_dakko', 'c_dasu', 'c_gaku', 'c_think', 'g_dasu', 'a_odoroki', 'a_yoro', 'a_morau', 'a_ase', 'a_gaku', 'b_odoroki', 'b_yoro', 'b_gaku', 'd_odoroki', 'd_yoro', 'd_gaku', 'prop_yama', 'prop_oku', 'prop_han', 'prop_taba', 'prop_mikan'],
  bubs: { ageru: ['1億円ずつ あげるわ', '#2a1a00', '#ffd27a'], zei: ['最高55%の 税金？', '#fff', '#464c5c'], ore: ['ぜんぶ おれの', '#2a1a00', '#ffd27a'], z0: ['5,040万', '#fff', '#c84a4a'], z1: ['5,040万', '#fff', '#c84a4a'], z2: ['5,040万', '#fff', '#c84a4a'], waru: ['当たったら 分けるね', '#2a1a00', '#ffd27a'] },
  shot0,
  plan: [
    ['当たった長男が言う。', sAge[0]],
    ['きょうだい3人に、<br>1億円ずつあげるわ。', sAge[1]],
    ['ネットの本音から。分けたら、<br>最高55%の税金がかかるって', sNet[0]],
    ['本当？（ガールズ<br>ちゃんねる 12月）。', sNet[1]],
    ['宝くじで当たったお金には、<br>所得税がかからない。', sHo[0]],
    ['法律に、そう書いてある。', sHo[1]],
    ['10億円は、<br>まるごと長男のもの。', sMaru],
    ['ところが、きょうだいに<br>1億円を渡した瞬間、', sWatasu[0]],
    ['ルールが変わる。', sWatasu[1]],
    ['もらった人に、<br>贈与税がかかる。', sZouyo],
    ['1億円もらうと、', s5040[0]],
    ['税金は、約5,040万円。', s5040[1]],
    ['手元に残るのは、<br>約4,960万円。', s4960[0]],
    ['半分以上が消える。', s4960[1]],
    ['3人分なら、税金は合わせて', s3nin[0]],
    ['約1億5,000万円。', s3nin[1]],
    ['1年に110万円までなら、', s110[0]],
    ['贈与税はかからない。', s110[1]],
    ['1億円を渡しきるのに、', s91[0]],
    ['91年かかる（単純計算）。', s91[1]],
    ['結果：1億円のプレゼントは、<br>もらった瞬間に、', sKekka[0]],
    ['約5,040万円の税金になった。', sKekka[1]],
    ['当たったら分けるね は、', sTwist[0]],
    ['日本でいちばん<br>高い約束だった。', sTwist[1]],
    ['10億円当たったら、<br>家族に言う？', sAsk],
  ],
  narr: { '長男': 'ちょうなん', '3人': 'さんにん', '10億円': 'じゅうおくえん', '1億円': 'いちおくえん', '5,040万円': 'ごせんよんじゅうまんえん', '4,960万円': 'よんせんきゅうひゃくろくじゅうまんえん', '1億5,000万円': 'いちおくごせんまんえん', '110万円': 'ひゃくじゅうまんえん', '91年': 'きゅうじゅういちねん', '1年に': 'いちねんに', '贈与税': 'ぞうよぜい', '分けたら': 'わけたら', '分けるね': 'わけるね', '手元': 'てもと' },
  send: '当たったら分けるね って言ってくる家族や友だちに、そのまま送って。',
  note: '税金は、きょうだいから現金をもらった場合の一般税率の計算です（基礎控除110万円だけを引いた単純計算）。親から18歳以上の子への贈与は別の税率です。最初からいっしょに買った場合（共同購入）は、扱いが違う場合があります。91年は計算の遊びで、節税の方法ではありません。実際の税金は税務署や税理士に確認してください。人物は架空です',
  src: '当せん金付証票法 第13条（e-Gov法令検索）／国税庁 タックスアンサー No.4402・No.4408（贈与税の計算と税率）',
  meta: {
    id: '0864', v2: true,
    hookLine: '夜のこたつの上に、札束の山がドーンと現れて、みかんがはじけ飛ぶ。',
    series: 'お財布のもしも', hookType: 'H2', cat: 'お金・経済',
    title: 'もしも宝くじの10億円を、家族で山分けしたら？',
    titleHtml: 'もしも宝くじの<br>10億円を、家族で<br>山分けしたら？',
    mood: 'tension', seed: 864, hits: [0.1, [9, 0.3]], risers: [[7]], impacts: [[11, 0.3], [15, 0.4], [19, 0.8], [21, 0.4]],
    sfx: [[0, 'whoosh'], [[8, 0.2], 'meter', 0.5], [[11, 0.1], 'whoosh']],
    ask: '10億円当たったら、家族に言う？',
    hashtags: ['もしもラボ', 'もしも', '宝くじ', '贈与税', 'お財布のもしも'],
    endStats: [['1億円の 贈与税', '約5,040万円', 'きょうだいから・単純計算'], ['手元に残る', '約4,960万円', '1億円のうち'], ['3人分の 税金', '約1億5,000万円', '単純計算']],
    sources: '出典：当せん金付証票法 第13条、国税庁 No.4402・No.4408<br>※一般税率の単純計算。人物は架空です',
  },
});
