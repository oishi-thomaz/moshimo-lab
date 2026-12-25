import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも子どもが、高校までずっと私立だったら？（台本 S290・リアル版）
// 背景 engine/real/0868/scenes.py（入園式の門・教室・夜の食卓）、人物 sprites.py（スーツのパパとママ・園児・小中高）
// 私立の家庭も公立の家庭も笑わない。制度の良し悪しは言わない。実在の学校・制服は出さない

const TP = -0.1, SRC = '文部科学省 子供の学習費調査';
const P = { x: 170, y: 1700, h: 960 }, Q = { x: 895, y: 1700, h: 960 }, KO = { x: 425, y: 1740, h: 960 };
const GYO = [['幼稚園 3年', '1,188,980'], ['小学校 6年', '12,252,163'], ['中学校 3年', '5,437,120'], ['高校 3年', '3,615,821']];
// 大きなレシート。n＝出ている行、go＝合計を出す、len＝紙の長さ(px)
function resi(t, { x = 540, y = 290, w = 620, n = 4, go = false, len = 700, rot = 0, op = 1, last = 9 } = {}) {
  const e = $g('resi'); e.style.opacity = op; Object.assign(e.style, { left: x - w / 2 + 'px', top: y + 'px', width: w + 'px', height: len + 'px' }); e.style.transform = `rotate(${rot}deg)`;
  const h = '<h5>学 習 費</h5>' + GYO.map((g, i) => `<p style="opacity:${i < n ? (i === n - 1 ? clamp(last / 0.2) : 1) : 0}"><span>${g[0]}</span><b>${g[1]}円</b></p>`).join('') + (go ? '<p class="go"><span>合計</span><b>22,494,084円</b></p>' : '');
  if (e._h !== h) { e.innerHTML = h; e._h = h; }
}
function nagai(t, tp) {        // 子どもの横に ドサッと落ちて どんどん伸びる
  const e = $g('naga'), u = clamp((t - tp) / 0.1), g = ease(clamp((t - tp - 0.1) / 2.3)); e.style.opacity = u; e.style.top = lerp(520, 780, u * u) + 'px'; e.style.height = lerp(360, 1190, g) + 'px'; e.style.transform = `rotate(${1.5 * Math.sin(t * 2.2)}deg)`;
}
function oya(t, a, k, o = {}) { chr('p_' + a, { ...P, sy: breathe(t), ...o }); chr('q_' + a, { ...Q, sy: breathe(t + 0.4), ...o }); chr('k_' + k, { ...KO, sy: breathe(t + 0.7), ...o }); }
function shot0(t) { const g = t > 0.2; shot('mon', t, 3.0, 1.0, 1.05); oya(t, g ? 'katamaru' : 'niko', g ? 'odoroki' : 'niko', hop(t, 0.2, 0.32, 30)); nagai(t, TP); return S; }
const sMe = two((t, d) => { shot('mon', t, d, 1.05, 1.14, 0, 0, 0, 0.2); oya(t, 'katamaru', 'odoroki'); nagai(9, 0); return S; });
const sNet = two((t, d) => { shot('mon', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.6); oya(t, 'katamaru', 'odoroki', { dark: 0.72 }); bub('saiko', 540, 700, t, 0.4); hud('ネットの本音（ガールズちゃんねる）', '12月'); return S; });
const s15 = two((t, d) => { shot('kyo', t, d, 1.0, 1.06, 0, 0, 0, 0, 0.9); const L = [['k_ban', 170, 1000], ['s_ran', 400, 960], ['c_chu', 650, 960], ['h_kou', 900, 960]]; L.forEach(([n, x, h], i) => { const u = pop(t, 0.1 + i * d * 0.13, 0.3); if (u > 0.02) chr(n, { x, y: 1570, h, sy: u * breathe(t + i), sx: 0.6 + 0.4 * u }); }); hud('幼稚園3年 ＋ 小6年 ＋ 中3年 ＋ 高3年', '15年'); if (t > d * 0.5) top(t, 'ぜんぶ私立で', '足し算すると？', GOLD, d * 0.52); return S; });
const DIM = (b = 'kyo', k = 0.34) => shot(b, 0, 1, 1.05, 1.05, 0, 0, 0, 0, k);
const HITO = [['k_niko', 920, 880], ['s_ran', 905, 800], ['c_chu', 910, 780], ['h_kou', 910, 780]];
function gyo(i) { return (t, d) => { DIM(i ? 'kyo' : 'mon', 0.42); resi(t, { x: 400, w: 680, n: i + 1, len: lerp(250 + i * 110, 360 + i * 110, ease(clamp(t / 0.35))), last: t - 0.15 }); chr(HITO[i][0], { x: HITO[i][1], y: 1090, h: HITO[i][2], sy: breathe(t), ...hop(t, 0.15, 0.3, 24) }); hud(SRC, '私立・2025年度'); return S; }; }
const sSho = two((t, d) => { gyo(1)(t, d); if (t > d * 0.55) top(t, '小学校の 6年で', '一気に はね上がる', RED, d * 0.56); return S; });
const sGo = two((t, d) => { DIM('mon', 0.4); resi(t, { x: 540, w: 800, y: 280, n: 4, go: true, len: 750, rot: -1.5 }); hud(SRC, '2025年度'); if (t > d * 0.4) top(t, '15年 ぜんぶ私立で', '約2,249万円', RED, d * 0.42); return S; });
const BR = [['ずっと 私立', 0.98, RED, '約2,249万円'], ['ずっと 公立', 0.98 * 634 / 2249, BLUE, '約634万円']];
const s634 = two((t, d) => { DIM('ie'); K.bars(t, BR, { y: 430, old: 1 }); hud(SRC, '15年の合計・2025年度'); if (t > d * 0.45) top(t, '全部 公立でも', '約634万円', BLUE, d * 0.47); return S; });
const s231 = two((t, d) => { shot('ie', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.62); chr('p_think', { x: 300, y: 1560, h: 900, clip: 1090, sy: breathe(t) }); chr('q_dentaku', { x: 790, y: 1560, h: 900, clip: 1090, sy: breathe(t + 0.4) }); ['塾', '習い事', '給食'].forEach((s, i) => { const e = $g('fu' + i), u = pop(t, d * 0.5 + i * 0.25, 0.3); e.style.opacity = t > d * 0.5 + i * 0.25 ? 1 : 0; e.style.transform = `translate(-50%,0) scale(${u})`; }); hud(SRC, '公立の小学校・6年'); top(t, '公立の小学校でも', '約231万円', BLUE, 0.4); return S; });
const sKekka = two((t, d) => { shot('ie', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.42); K.bars(t, BR, { y: 420, old: 2 }); hud('15年の合計（単純計算）', '2025年度'); top(t, '結果：私立と公立の 差は', '約1,616万円', GOLD, d * 0.35); return S; });
const sHyaku = two((t, d) => { DIM('mon', 0.36); K.grid(t, 2, GOLD, '私立の小学校に 通う子', { n2: 1, col2: GOLD }); $g('kgg').children[1].style.setProperty('--c', t > 0.6 ? '#a08a5a' : '#5a5e6a'); hud('文部科学省 学校基本統計', '2025年度'); top(t, '100人に', '1人か2人', GOLD, 0.7); return S; });
const sMon = (t, d) => { shot('mon', t, d, 1.0, 1.12, 0, 0, 0, 0.3); chr('k_niko', { x: 540, y: 1720, h: 900, sy: breathe(t) }); bub('takai', 540, 900, t, 0.3); return S; };
const sAsk = (t, d) => { shot('mon', t, d, 1.0, 1.03); oya(t, 'niko', 'niko'); return S; };

film({
  dir: '../assets/real0868/', bg: ['mon', 'kyo', 'ie'],
  sp: ['p_niko', 'p_katamaru', 'p_think', 'q_niko', 'q_katamaru', 'q_dentaku', 'k_niko', 'k_odoroki', 'k_ban', 's_ran', 'c_chu', 'h_kou'],
  bubs: { saiko: ['学習費 また過去最高', '#fff', '#464c5c'], takai: ['いちばん 高い門', '#2a1a00', '#ffd27a'] },
  css: `#gfx #resi{position:absolute;background:#fbfaf4;border-radius:6px 6px 0 0;box-shadow:0 22px 48px rgba(0,0,0,.5);overflow:hidden;opacity:0;color:#2a2f3a;font-weight:900;box-sizing:border-box;padding:26px 34px 0}
#gfx #resi h5{margin:0 0 14px;text-align:center;font-size:44px;letter-spacing:10px;border-bottom:4px dashed #b8b4a4;padding-bottom:16px}
#gfx #resi p{margin:0;height:98px;display:flex;justify-content:space-between;align-items:center;font-size:42px;border-bottom:2px solid #dedaca;white-space:nowrap}
#gfx #resi p b{font-size:52px}
#gfx #resi p.go{border:0;height:120px;color:#c8322e;font-size:52px}#gfx #resi p.go b{font-size:72px}
#gfx #naga{position:absolute;left:540px;width:196px;border-radius:5px;opacity:0;box-shadow:0 16px 34px rgba(0,0,0,.4);background:linear-gradient(90deg,#e9e6da,#fbfaf4 12%,#fbfaf4 88%,#e4e1d4);overflow:hidden;color:#3a3f4a;font-weight:900;transform-origin:50% 0}
#gfx #naga h6{margin:14px 0 8px;text-align:center;font-size:30px;letter-spacing:4px;border-bottom:3px dashed #b8b4a4;padding-bottom:10px}
#gfx #naga p{margin:0 14px;height:42px;display:flex;justify-content:space-between;align-items:center;font-size:22px;white-space:nowrap}
#gfx #naga p s{height:12px;border-radius:6px;background:#8a8f9c}
#gfx .fu{position:absolute;top:400px;padding:16px 36px;border-radius:26px;background:rgba(255,255,255,.95);color:#2a3a5a;font-size:50px;font-weight:900;opacity:0;box-shadow:0 12px 28px rgba(0,0,0,.35)}`,
  html: '<div id="resi"></div><div id="naga"><h6>レシート</h6>' + Array.from({ length: 26 }, (_, i) => `<p>${['授業料', '制服', '給食費', '塾', '習い事', '教材', '通学'][i % 7]}<s style="width:${[78, 62, 70, 92, 54, 84, 66][(i * 3) % 7]}px"></s></p>`).join('') + '</div>' + ['塾', '習い事', '給食'].map((s, i) => `<div class="fu" id="fu${i}" style="left:${240 + i * 300}px">${s}</div>`).join(''), ids: ['resi', 'naga', 'fu0', 'fu1', 'fu2'],
  shot0,
  plan: [
    ['手をつないだパパとママが、', sMe[0]],
    ['レシートの先を<br>目で追って固まる。', sMe[1]],
    ['ネットの本音から。<br>高校までの学習費が、', sNet[0]],
    ['また過去最高（ガールズ<br>ちゃんねる 12月）。', sNet[1]],
    ['幼稚園から高校まで、15年。', s15[0]],
    ['ぜんぶ私立で<br>足し算すると？', s15[1]],
    ['幼稚園の3年で、約119万円。', gyo(0)],
    ['小学校の6年で、<br>約1,225万円。', sSho[0]],
    ['ここで一気にはね上がる。', sSho[1]],
    ['中学校の3年で、約544万円。', gyo(2)],
    ['高校の3年で、約362万円。', gyo(3)],
    ['合計、', sGo[0]],
    ['約2,249万円（2025年度 <br>文部科学省）。', sGo[1]],
    ['でも、全部公立でも、<br>タダじゃない。', s634[0]],
    ['約634万円。', s634[1]],
    ['公立の小学校でも、<br>6年で約231万円。', s231[0]],
    ['塾や習い事、給食も<br>入っている。', s231[1]],
    ['結果：ずっと私立と、<br>ずっと公立の差は、', sKekka[0]],
    ['約1,616万円だった。', sKekka[1]],
    ['私立の小学校に通う子は、', sHyaku[0]],
    ['100人に1人か2人。', sHyaku[1]],
    ['いちばん高い門だった。', sMon],
    ['あなたは公立派？<br>私立派？', sAsk],
  ],
  narr: { '公立派': 'こうりつは', '私立派': 'しりつは', '私立': 'しりつ', '公立': 'こうりつ', '15年': 'じゅうごねん', '3年で': 'さんねんで', '6年で': 'ろくねんで', '119万円': 'ひゃくじゅうきゅうまんえん', '1,225万円': 'せんにひゃくにじゅうごまんえん', '544万円': 'ごひゃくよんじゅうよんまんえん', '362万円': 'さんびゃくろくじゅうにまんえん', '2,249万円': 'にせんにひゃくよんじゅうきゅうまんえん', '634万円': 'ろっぴゃくさんじゅうよんまんえん', '231万円': 'にひゃくさんじゅういちまんえん', '1,616万円': 'せんろっぴゃくじゅうろくまんえん', '100人に1人か2人': 'ひゃくにんに ひとりか ふたり', '一気に': 'いっきに', '塾': 'じゅく', '目で追って': 'めでおって' },
  send: '子どもの進路で迷っている夫婦や、ママ友パパ友に 差は1,616万円 って送って。',
  note: '学習費は、学校に払うお金・給食費・塾や習い事の合計です。学年ごとの平均を足した単純合計で、同じ1人を15年追った金額ではありません。高校は全日制で、大学は入っていません。人物と学校は架空です',
  src: '文部科学省 令和7年度子供の学習費調査（2026年12月23日公表。私立 22,494,084円・公立 6,335,859円）／令和7年度学校基本統計（私立に通う割合 小学校1.4%）',
  meta: {
    id: '0868', v2: true,
    hookLine: '入園式の門の前で、小さな子どもの横にレシートがドサッと落ちて、どんどん伸びていく。',
    series: 'お財布のもしも', hookType: 'H2', cat: 'お金・経済',
    title: 'もしも子どもが、高校までずっと私立だったら？',
    titleHtml: 'もしも子どもが、<br>高校までずっと<br>私立だったら？',
    mood: 'tension', seed: 868, hits: [0.1, [7, 0.2]], risers: [[6]], impacts: [[7, 0.2], [12, 0.3], [14, 0.4], [18, 0.4]],
    sfx: [[0, 'whoosh'], [[8, 0.1], 'meter', 0.6], [[13, 0.2], 'whoosh']],
    ask: 'あなたは公立派？ 私立派？',
    hashtags: ['もしもラボ', 'もしも', '子育て', '教育費', 'お財布のもしも'],
    endStats: [['ずっと 私立', '約2,249万円', '幼稚園〜高校・15年'], ['ずっと 公立', '約634万円', '幼稚園〜高校・15年'], ['その差', '約1,616万円', '単純計算']],
    sources: '出典：文部科学省 令和7年度子供の学習費調査・学校基本統計<br>※学年ごとの平均の単純合計。人物と学校は架空です',
  },
});
