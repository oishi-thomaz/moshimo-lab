import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも日本中のおならに、色がついたら？（台本 S288・リアル版）
// 背景 engine/real/0869/scenes.py（会議室・エレベーター・図書館・夜の寝室）、人物 sprites.py（会議の4人・乗り合わせた人・うしろ姿の人）
// 色の雲は絵本のような軽い煙。おしりのアップ・汚い絵は出さない。犯人の顔は見せない（最後は全員）。東京ドームは言葉だけで、実物に似せた絵は出さない

const TP = 0.28, NK = 26, KEN = '10人の研究・豆を足した食事';
// ピンクの雲：x・y から モワッと立ちのぼって その場にたまる。k＝濃さ、s＝大きさ、n＝つぶの数、from＝つぶの始まりの番号
function kumo(t, t0, x, y, { k = 1, s = 1, n = 13, from = 0, up = 330 } = {}) {
  for (let i = 0; i < n && from + i < NK; i++) {
    const e = $g('ku' + (from + i)), u = easeOut(clamp((t - t0 - i * 0.035) / 0.9)), a = i * 2.4, r = (0.35 + 0.65 * ((i * 37) % 10) / 10);
    e.style.opacity = u <= 0 ? 0 : k * (0.55 + 0.4 * ((i * 13) % 5) / 5) * clamp(u * 3);
    e.style.left = x + Math.cos(a) * 185 * r * s * u + Math.sin(t * 0.9 + i) * 12 + 'px'; e.style.top = y - up * s * u * ((i * 29) % 11) / 11 + Math.sin(a) * 40 * s * u + Math.cos(t * 1.1 + i * 1.7) * 9 + 'px';
    e.style.transform = `scale(${(0.3 + 0.62 * u * (0.7 + ((i * 17) % 7) / 10)) * s})`;
  }
}
function moya(k) { const e = $g('moya'); e.style.opacity = k; }       // 部屋ぜんたいが うっすらピンク
const CL = 1108, KA = [['a', 150, 1520, 880], ['b', 400, 1500, 860], ['c', 650, 1500, 880], ['d', 880, 1520, 870]];
function kaigi(t, pose, o = {}) { KA.forEach(([k, x, y, h], i) => chr(`${k}_${Array.isArray(pose) ? pose[i] : pose}`, { x, y, h, clip: CL, sy: breathe(t + i * 0.4), ...o })); }
function shot0(t) { shot('kaigi', t, 3.0, 1.0, 1.05); kaigi(t, t > TP + 0.35 ? 'miru' : 'mae', hop(t, TP + 0.35, 0.28, 20)); kumo(t, -0.3, 985, 1075, { s: 1.2, n: 18, up: 300 }); return S; }
const sMe = two((t, d) => { const v = t < d * 0.5; shot('kaigi', t, d, 1.0, 1.1, 0, 0.9, 0, 0.1); kaigi(t, 'miru'); chr('u_ushiro', { x: 905, y: 1830, h: 1000, sy: breathe(t) }); kumo(t + 2, 0, 965, 1400, { s: 1.1, n: 18, up: 430 }); if (!v) bub('jii', 400, 620, t, d * 0.52); return S; });
const sNihon = two((t, d) => { shot('kaigi', t, d, 1.0, 1.06); kaigi(t, 'mae'); KA.forEach(([, x], i) => kumo(t, 0.2 + i * d * 0.16, x + 60, 1050, { n: 6, from: i * 6, s: 0.85, up: 330 })); hud('日本中の おなら', '色がついた'); return S; });
const EL = [['c_tachi', 190, 1560, 900], ['f_tachi', 880, 1560, 860], ['d_tachi', 540, 1580, 880], ['b_tachi', 330, 1750, 960], ['a_heiki', 760, 1760, 980]];
const sEre = two((t, d) => { shot('ere', t, d, 1.0, 1.06); EL.forEach(([n, x, y, h], i) => chr(n, { x: x + shake(t + i, 1.5, 9), y, h, sy: breathe(t + i * 0.3) })); moya(0.5 * clamp((t - 0.3) / 1.6)); kumo(t, 0.2, 540, 1080, { s: 1.7, n: 24, k: 0.6, up: 420 }); hud('日本中の おならに 色', '1分後'); if (t > d * 0.5) bub('haa', 540, 590, t, d * 0.52); return S; });
const sTosho = two((t, d) => { shot('tosho', t, d, 1.0, 1.06); const v = t < d * 0.5; const L = v ? [['b_mae', 220], ['c_heiki', 540], ['a_mae', 860]] : [['a_sasu', 200], ['c_hazu', 540], ['b_sasu', 880]]; L.forEach(([n, x], i) => chr(n, { x, y: 1500, h: 900, clip: 1140, sy: breathe(t + i), ...hop(t, d * 0.5, 0.28, 22) })); kumo(t, d * 0.3, 700, 1110, { s: 1.0, n: 16, k: 0.85, up: 330 }); hud('日本中の おならに 色', '1時間後'); if (!v) bub('hannin', 540, 560, t, d * 0.52); return S; });
const sQ = two((t, d) => { shot('kaigi', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(0.95, 0.6, clamp(t / d))); chr('a_think', { x: 540, y: 1560, h: 960, clip: CL, sy: breathe(t) }); kumo(t + 3, 0, 880, 990, { n: 9, k: 0.7 }); bub('dore', 540, 560, t, 0.35); return S; });
const DIM = (b = 'kaigi', k = 0.28) => shot(b, 0, 1, 1.05, 1.05, 0, 0, 0, 0, k);
const s10 = three((t, d) => { DIM(); K.grid(t, 10, PINK, `<span style="color:${PINK}">健康な10人</span>（男5人・女5人）`, { total: 10, per: 5 }); K.steam(t, 0, 0, 0); hud(KEN, '1991年'); if (t > d * 0.4) top(t, 'おならを ぜんぶ集めた', '24時間', PINK, d * 0.42); return S; });
function bin(t, id, x, fill) { const e = $g(id); e.style.opacity = clamp(t / 0.2); e.style.left = x + 'px'; e.children[1].style.height = 440 * fill + 'px'; }
const s705 = two((t, d) => { DIM(); const u = 1.41 * ease(clamp((t - 0.2) / (d * 0.5))); bin(t, 'bin0', 330, clamp(u)); bin(t, 'bin1', 610, clamp(u - 1)); hud(KEN, '1人 1日'); top(t, 'ペットボトル 約1本半', `${Math.round(705 * clamp(u / 1.41))}ミリリットル`, PINK, 0.15); return S; });
const sDanjo = (t, d) => { DIM(); K.two(t, { l: '男', v: '同じ', s: 'くらい', c: BLUE }, { l: '女', v: '同じ', s: 'くらい', c: PINK }, { t1: 0.4, y: 430 }); hud(KEN, 'おならの量'); return S; };
const sNeru = (t, d) => { shot('neru', t, d, 1.12, 1.2, 0.7, 0.8, 0.1, 0.15, 1.7); chr('f_neru', { x: 880, y: 1470, h: 690, clip: 1165, sy: breathe(t, 0.4), dark: 0.62 }); kumo(t, 0.3, 690, 1230, { s: 0.85, n: 12, k: 0.85, up: 300 }); bub('zzz', 860, 770, t, 0.3); hud('寝ている間も', '出ていた'); return S; };
const sHanbun = (t, d) => { DIM('neru', 0.6); K.bars(t, [['起きているとき', 0.72, PINK, '34ミリリットル'], ['寝ているとき', 0.72 * 16 / 34, BLUE, '16ミリリットル']], { y: 420 }); hud(KEN, '1時間に出る量'); top(t, '寝ている間は', '約半分', BLUE, 0.8); return S; };
const s86 = two((t, d) => { DIM(); K.big(t, `${(Math.round(860 * ease(clamp((t - 0.1) / (d * 0.55)))) * 100).toLocaleString('en-US')}`, '立方メートル', { lab: '日本中の おなら 1日分', col: PINK, y: 410, size: 180 }); hud('0.705リットル × 1億2,239万人', '単純計算'); return S; });
const sDome = two((t, d) => { DIM(); const u = ease(clamp((t - 0.2) / (d * 0.62))), e = $g('dome'); e.style.opacity = clamp(t / 0.2); e.children[0].style.height = 100 * u + '%'; e.children[1].textContent = `${Math.round(14 * u)}日`; hud('大きな入れもの（約124万立方メートル）', '単純計算'); top(t, '約2週間で', '東京ドーム 1杯', PINK, d * 0.5); return S; });
const sKekka = three((t, d) => { shot('kaigi', t, d, 1.0, 1.06); kaigi(t, t < d * 0.4 ? 'miru' : 'mae'); KA.forEach(([, x], i) => kumo(t, d * 0.4 + i * 0.12, x + 60, 1050, { n: 6, from: i * 6, s: 0.85, up: 330 })); hud('日本中の おならに 色', 'その日'); if (t > d * 0.35) top(t, '結果：犯人は', '全員', GOLD, d * 0.38); return S; });
const sHeiki = ((t, d) => { shot('ere', t, d, 1.0, 1.06); EL.forEach(([n, x, y, h], i) => chr(n === 'b_tachi' ? 'b_heiki' : n === 'f_tachi' ? 'f_warai' : n === 'd_tachi' ? 'd_heiki' : n === 'c_tachi' ? 'c_heiki' : n, { x, y, h, sy: breathe(t + i * 0.3) })); moya(0.34); kumo(t + 2, 0, 540, 1080, { s: 1.7, n: 22, k: 0.45, up: 420 }); hud('日本中の おならに 色', '1週間後'); return S; });
const sAsk = (t, d) => { shot('kaigi', t, d, 1.0, 1.03); kaigi(t, 'mae'); kumo(t, 0.2, 985, 1075, { s: 1.2, n: 18, up: 300 }); return S; };

film({
  dir: '../assets/real0869/', bg: ['kaigi', 'ere', 'tosho', 'neru'],
  sp: ['a_mae', 'a_miru', 'a_heiki', 'a_think', 'a_sasu', 'b_mae', 'b_miru', 'b_heiki', 'b_tachi', 'b_sasu', 'c_mae', 'c_miru', 'c_heiki', 'c_tachi', 'c_hazu', 'd_mae', 'd_miru', 'd_heiki', 'd_tachi', 'f_tachi', 'f_neru', 'f_warai', 'u_ushiro'],
  bubs: { jii: ['じーーっ', '#fff', '#464c5c'], haa: ['……', '#fff', '#464c5c'], hannin: ['1秒で 解決', '#2a1a00', '#ffd27a'], dore: ['みんな 何回してる？', '#fff', '#464c5c'], zzz: ['ぐぅ…', '#fff', '#3a4a6a'] },
  css: `#hud{z-index:3}#gfx .ku{position:absolute;width:260px;height:260px;margin:-130px;border-radius:50%;background:radial-gradient(circle at 46% 42%,rgba(255,196,222,.95),rgba(255,150,196,.72) 34%,rgba(255,128,184,.34) 54%,rgba(255,120,180,0) 70%);filter:blur(7px);opacity:0}
#gfx #moya{position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,rgba(255,140,190,.75),rgba(255,150,200,.45));opacity:0}
#gfx .bin{position:absolute;top:380px;width:150px;height:560px;opacity:0}
#gfx .bin s{position:absolute;left:46px;top:0;width:58px;height:56px;border-radius:10px;background:#e8eef6}
#gfx .bin u{position:absolute;left:8px;right:8px;bottom:8px;background:linear-gradient(#ffb8d6,#ff86b8);border-radius:14px;height:0}
#gfx .bin em{position:absolute;left:0;right:0;top:64px;bottom:0;border:8px solid rgba(235,242,250,.9);border-radius:40px 40px 22px 22px;box-sizing:border-box}
#gfx #dome{position:absolute;left:190px;top:370px;width:700px;height:520px;border-radius:40px;border:10px solid rgba(240,244,250,.92);overflow:hidden;box-sizing:border-box;opacity:0;background:rgba(255,255,255,.08)}
#gfx #dome u{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(#ffb8d6,#ff86b8);height:0}
#gfx #dome b{position:absolute;left:0;right:0;top:200px;text-align:center;color:#fff;font-size:150px;font-weight:900;text-shadow:0 6px 18px rgba(0,0,0,.55)}`,
  html: '<div id="moya"></div>' + Array.from({ length: NK }, (_, i) => `<div class="ku" id="ku${i}"></div>`).join('') + '<div class="bin" id="bin0"><s></s><u></u><em></em></div><div class="bin" id="bin1"><s></s><u></u><em></em></div><div id="dome"><u></u><b></b></div>',
  ids: [...Array.from({ length: NK }, (_, i) => 'ku' + i), 'moya', 'bin0', 'bin1', 'dome'],
  shot0,
  plan: [
    ['全員の目が、いっせいに、', sMe[0]],
    ['1人のおしりに向く。', sMe[1]],
    ['その日から、日本中の<br>おならに、', sNihon[0]],
    ['色がついた。', sNihon[1]],
    ['1分後。満員のエレベーターが、', sEre[0]],
    ['うっすらピンクに染まる。', sEre[1]],
    ['1時間後。静かな図書館で、', sTosho[0]],
    ['犯人さがしが1秒で終わる。', sTosho[1]],
    ['でも、人は1日に、<br>どれくらい', sQ[0]],
    ['おならをしているのか。', sQ[1]],
    ['健康な10人の おならを、', s10[0]],
    ['24時間ぜんぶ集めた<br>研究がある', s10[1]],
    ['（1991年 イギリス）。', s10[2]],
    ['1人1日、まん中の人で<br>705ミリリットル。', s705[0]],
    ['ペットボトル約1本半。', s705[1]],
    ['しかも、男と女で、<br>量は変わらなかった。', sDanjo],
    ['寝ている間も、出ていた。', sNeru],
    ['量は、起きているときの<br>約半分。', sHanbun],
    ['日本中なら、', s86[0]],
    ['1日に約8万6,000<br>立方メートル。', s86[1]],
    ['約2週間で、', sDome[0]],
    ['東京ドームが1杯になる<br>（単純計算）。', sDome[1]],
    ['結果：色がついて<br>分かったのは、', sKekka[0]],
    ['犯人じゃなく、', sKekka[1]],
    ['全員が毎日<br>していることだった。', sKekka[2]],
    ['1週間後。もう誰も、<br>振り返らない。', sHeiki],
    ['家族でいちばん<br>おならするのは誰？', sAsk],
  ],
  narr: { '1人の': 'ひとりの', '1人1日': 'ひとりいちにち', '1分後': 'いっぷんご', '1時間後': 'いちじかんご', '1秒': 'いちびょう', '1日に': 'いちにちに', '10人': 'じゅうにん', '24時間': 'にじゅうよじかん', '705': 'ななひゃくご', '約1本半': 'やくいっぽんはん', '8万6,000': 'はちまんろくせん', '約2週間': 'やくにしゅうかん', '1杯': 'いっぱい', '誰': 'だれ', '染まる': 'そまる', '間も': 'あいだも', '人は': 'ひとは', '約半分': 'やくはんぶん', '男と女': 'おとことおんな' },
  send: '家族のグループに 犯人だれ？ って送って。',
  note: '10人だけの小さな研究で、ふだんの食事に豆を足した日の量です。日本中の量と東京ドームは、総務省の人口 約1億2,239万人をかけた単純計算です。人物は架空です',
  src: 'Tomlin J ほか Gut 1991;32(6):665-669（健康な男女10人・24時間の中央値705ml）／総務省 人口推計（2026年12月1日 概算値）／東京ドームの容積 約124万立方メートル（施設の公式概要）',
  meta: {
    id: '0869', v2: true,
    hookLine: 'しーんとした会議室で、部屋のすみから、ピンク色の雲がモワッと立ちのぼる。',
    series: '日本人全員で', hookType: 'H2', cat: '全員が同時に・極端な数字',
    title: 'もしも日本中のおならに、色がついたら？',
    titleHtml: 'もしも日本中の<br>おならに、色が<br>ついたら？',
    mood: 'mystery', seed: 869, hits: [0.15, [7, 0.2]], risers: [[9]], impacts: [[7, 0.2], [13, 0.5], [19, 0.4], [24, 0.2]],
    sfx: [[0.05, 'poof'], [[2, 0.3], 'poof'], [[6, 0.9], 'poof'], [[20, 0.2], 'meter', 0.4]],
    ask: '家族でいちばん おならするのは誰？',
    hashtags: ['もしもラボ', 'もしも', 'おなら', '家族', '雑学'],
    endStats: [['1人が 1日に出す量', '705ミリリットル', 'まん中の人・10人の研究'], ['寝ている間は', '約半分', '1時間あたり'], ['日本中で 約2週間', '東京ドーム 1杯', '単純計算']],
    sources: '出典：Tomlin ほか Gut 1991、総務省 人口推計<br>※10人の研究・豆を足した食事。人物は架空です',
  },
});
