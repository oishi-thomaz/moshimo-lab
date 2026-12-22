import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも日本中の銭湯が、一斉に消えたら？（台本 S280・リアル版）
// 背景 engine/real/0861/scenes.py（夕方の商店街の銭湯 → 空き地・だれとも話さない夜・湯上がりの休けい所）、人物 sprites.py（洗面器のおじいちゃん・常連）
// 裸の絵は出さない（のれんと湯気で見せる）。実在の銭湯の名前は出さない。通う人を笑わない。残り9割の中身は細かく言わない

const G = { x: 270, y: 1600, h: 800 };
const TP = 0.32, SRC = '厚生労働省 公衆浴場業概要';
function yuge(t, k = 1) { K.steam(t, 655, 470, k, 1.6); K.steam(t + 1, 640, 560, k * 0.8, 1.3); }
function poof(t, tp) {        // 銭湯がポンと消えるときの けむり
  const u = clamp((t - tp) / 0.7); if (u <= 0 || u >= 1) return;
  for (let i = 0; i < 9; i++) { const e = $g('po' + i), a = i / 9 * 6.283; e.style.opacity = (1 - u) * 0.95; e.style.left = 540 + Math.cos(a) * (150 + 330 * easeOut(u)) + 'px'; e.style.top = 960 + Math.sin(a) * (110 + 250 * easeOut(u)) + 'px'; e.style.transform = `scale(${0.8 + u * 1.3})`; }
}
function shot0(t) {
  swap('aru', 'nai', t, TP, 0.08, 3.0, 1.0, 1.04, 0, 0, 0, 0.1); if (t < TP) yuge(t + 2); poof(t, TP);
  chr(t < TP + 0.12 ? 'g_oke' : 'g_bouzen', { ...G, sy: breathe(t), ...hop(t, TP + 0.12, 0.35, 30) });
  el.flash.style.opacity = t > TP && t < TP + 0.06 ? 0.3 : 0; return S;
}
const sTachi = two((t, d) => { shot('nai', t, d, 1.0, 1.08); const v = t < d * 0.5; chr(v ? 'g_bouzen' : 'g_ushiro', { x: 420, y: v ? 1640 : 1560, h: v ? 850 : 760, sy: breathe(t, 0.6) }); if (!v) bub('nai', 440, 770, t, d * 0.55); return S; });
const sNet = two((t, d) => { shot('aru', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.75); yuge(t + 2, 0.8); chr('g_oke', { ...G, x: 300, dark: 0.85, sy: breathe(t) }); bub('mai', 480, 770, t, 0.3); hud('ネットの本音（ガールズちゃんねる）', '12月'); return S; });
const sDay1 = two((t, d) => {       // だれとも話さないまま、夜になる
  shot('heya', t, d, 1.0, 1.06, 0, 0, 0, 0, lerp(1, 0.72, clamp(t / d))); chr(t < d * 0.5 ? 'g_sigh' : 'h_sigh', { x: 500, y: 1565, h: 850, clip: 1148, sy: breathe(t, 0.5), dark: lerp(1, 0.8, clamp(t / d)) });
  hud('日本中の銭湯が 消えた', '1日目'); top(t, '今日 話した人', '0人', BLUE, d * 0.4); return S;
});
const sQ = (t, d) => { shot('nai', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.65, clamp(t / d))); chr('g_think', { x: 540, y: 1790, h: 950, sy: breathe(t) }); bub('nani', 540, 740, t, 0.3); return S; };
const DIM = () => shot('nai', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.32);
const s26 = two((t, d) => { DIM(); K.big(t, '2,614軒', '全国の銭湯', { col: GOLD, y: 420, size: 170 }); hud(SRC, '2026年3月末'); return S; });
const s1y = (t, d) => { DIM(); K.two(t, { l: '1年前', v: '2,730軒', c: GRAY }, { l: 'いま', v: '2,614軒', c: GOLD }, { t1: 0.6 }); hud(SRC, '年度末どうし'); return S; };
const s116 = two((t, d) => { DIM(); const v = t < d * 0.45; if (v) K.big(t, '−116軒', '1年で 消えた銭湯', { col: RED, y: 420, size: 170 }); else K.big(t - d * 0.45, '3日に1軒', '365日 ÷ 116軒（単純計算）', { col: RED, y: 420, size: 170 }); hud('1年で消えたペース', '2025年度'); return S; });
const LN = [['2020', 3231, '3,231'], ['2021', 3120, ''], ['2022', 3000, ''], ['2023', 2847, ''], ['2024', 2730, ''], ['2025', 2614, '2,614']];
const s5y = two((t, d) => { DIM(); K.line(t, LN, 2300, 3300, RED, { d: d * 0.6 }); hud('全国の銭湯の数（年度末）', '軒'); if (t > d * 0.5) top(t, '5年で（単純計算）', '617軒 消えた', RED, d * 0.52); return S; });
const s87 = (t, d) => { DIM(); K.grid(t, 87, GOLD, `<span style="color:${GOLD}">1970年：銭湯</span>`, { sq: true }); hud('お風呂屋さん全体のうち', '1970年'); top(t, '銭湯は', '87%', GOLD, 0.6); return S; };
const s11 = (t, d) => { DIM(); K.grid(t, 100 - lerp(13, 89, clamp((t - 0.2) / 0.9)), GOLD, `<span style="color:${GOLD}">いま：銭湯</span>`, { sq: true, from: 87 }); hud('お風呂屋さん全体のうち', '2025年度'); top(t, 'いまは', '11.1%', RED, 0.8); return S; };
const sHoka = (t, d) => { DIM(); K.grid(9, 11, GOLD, '残りの9割近くは ほかのタイプ', { sq: true }); hud('お風呂屋さん全体のうち', '2025年度'); return S; };
const s600 = two((t, d) => { shot('aru', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.45); K.big(t, '大人600円', '2026年8月から', { lab: '東京の銭湯', col: GOLD, y: 420, size: 150 }); hud('東京都の入浴料金', '2026年8月'); return S; });
const sKekka = two((t, d) => {
  const v = t < d * 0.5; if (v) { shot('nai', t, d, 1.0, 1.05); chr('g_ushiro', { x: 420, y: 1560, h: 760, sy: breathe(t, 0.6) }); }
  else { swap('yasumi', 'nai', t, d * 0.8, 0.6, d, 1.0, 1.05); const o = 1 - clamp((t - d * 0.8) / 0.6); trio(t, o); }
  top(t, '結果：銭湯は 5年で', '617軒 消えた', GOLD, 0.3); hud(SRC, '2020〜2025年度末'); return S;
});
function trio(t, op = 1) { chr('g_warai', { x: 220, y: 1740, h: 850, sy: breathe(t), op }); chr('j_warai', { x: 545, y: 1700, h: 830, sy: breathe(t + 0.3), op }); chr('h_warai', { x: 860, y: 1745, h: 870, sy: breathe(t + 0.6), op }); }
const sTwist = two((t, d) => { shot('yasumi', t, d, 1.0, 1.06); trio(t); if (t > d * 0.45) { bub('sou', 230, 830, t, d * 0.45); bub('ne', 830, 810, t, d * 0.6); } return S; });
const sAsk = (t, d) => { shot('nai', t, d, 1.0, 1.03); chr('g_bouzen', { ...G, sy: breathe(t) }); return S; };

film({
  dir: '../assets/real0861/', bg: ['aru', 'nai', 'heya', 'yasumi'],
  sp: ['g_oke', 'g_bouzen', 'g_ushiro', 'g_sigh', 'g_think', 'g_warai', 'h_sigh', 'h_warai', 'j_warai'],
  bubs: { nai: ['…ない', '#fff', '#464c5c'], mai: ['毎日500円の 楽しみ', '#2a1a00', '#ffd27a'], nani: ['あと 何軒ある？', '#fff', '#464c5c'], sou: ['今日も寒いなあ', '#20242c', '#fff'], ne: ['ほんとだねえ', '#20242c', '#fff'] },
  css: '#gfx .po{position:absolute;width:300px;height:300px;margin:-150px;border-radius:50%;background:radial-gradient(circle,rgba(255,250,240,.95),rgba(255,250,240,0) 68%);opacity:0}',
  html: Array.from({ length: 9 }, (_, i) => `<div class="po" id="po${i}"></div>`).join(''), ids: Array.from({ length: 9 }, (_, i) => 'po' + i),
  shot0,
  plan: [
    ['洗面器をかかえた<br>おじいちゃんが、', sTachi[0]],
    ['空き地の前で立ちつくす。', sTachi[1]],
    ['ネットの本音から。<br>一人暮らしの父は、毎日', sNet[0]],
    ['500円の銭湯に通っている<br>（ガールズちゃんねる 12月）。', sNet[1]],
    ['1日目。常連のおじいちゃん<br>たちは、だれとも話さないまま、', sDay1[0]],
    ['夜になる。', sDay1[1]],
    ['でも、銭湯は、もう<br>どれくらい残っているのか。', sQ],
    ['全国の銭湯は、2,614軒', s26[0]],
    ['（2026年3月末 厚生労働省）。', s26[1]],
    ['1年前は2,730軒。', s1y],
    ['1年で116軒、', s116[0]],
    ['3日に1軒のペースで消えた<br>（単純計算）。', s116[1]],
    ['5年前の2020年度末は<br>3,231軒。', s5y[0]],
    ['5年で617軒が消えた<br>（単純計算）。', s5y[1]],
    ['1970年、銭湯はお風呂屋さん<br>全体の87%だった。', s87],
    ['いまは11.1%。', s11],
    ['残りの9割近くは、ほかの<br>タイプのお風呂屋さん。', sHoka],
    ['東京の銭湯は、今年の8月から、', s600[0]],
    ['大人600円。', s600[1]],
    ['結果：銭湯は5年で617軒消えた。', sKekka[0]],
    ['毎日だれかと会う場所ごと。', sKekka[1]],
    ['600円は、お湯の値段じゃなく、', sTwist[0]],
    ['おしゃべりの入場料だった。', sTwist[1]],
    ['最後に銭湯に行ったの、<br>いつ？', sAsk],
  ],
  narr: { '銭湯': 'せんとう', '父は': 'ちちは', '500円': 'ごひゃくえん', '600円': 'ろっぴゃくえん', '大人': 'おとな', '2,614軒': 'にせんろっぴゃくじゅうよんけん', '2,730軒': 'にせんななひゃくさんじゅっけん', '3,231軒': 'さんぜんにひゃくさんじゅういっけん', '116軒': 'ひゃくじゅうろっけん', '617軒': 'ろっぴゃくじゅうななけん', '3日に1軒': 'みっかにいっけん', '9割': 'きゅうわり', '1年で': 'いちねんで', '1年前': 'いちねんまえ', '5年で': 'ごねんで', '5年前': 'ごねんまえ', '1970年': 'せんきゅうひゃくななじゅうねん', '2020年度末': 'にせんにじゅうねんどまつ', '8月': 'はちがつ', '常連': 'じょうれん', '一人暮らし': 'ひとりぐらし', '洗面器': 'せんめんき' },
  send: '銭湯好きのお父さんや サウナ好きの友だちに 3日に1軒 って送って。',
  note: '116軒・3日に1軒・617軒は、年度末どうしの単純計算です。銭湯は一般公衆浴場の数です。東京の料金は大人の料金です。人物とお店は架空です',
  src: '厚生労働省 公衆浴場業概要（2026年3月末 一般公衆浴場2,614施設・1970年は浴場業の87%・2025年度11.1%）／厚生労働省 令和6年度衛生行政報告例の概況（2020年度末3,231〜2024年度末2,730）／東京都の入浴料金（2026年8月1日から大人600円。文京区の案内）',
  meta: {
    id: '0861',
    v2: true,
    hookLine: '冬の夕方の商店街で、煙突から湯気を上げていた銭湯が、のれんごとポンと消えて、空き地だけが残る。',
    series: '社会の消えたら',
    hookType: 'H2',
    cat: '社会・暮らし',
    title: 'もしも日本中の銭湯が、一斉に消えたら？',
    titleHtml: 'もしも日本中の<br>銭湯が、一斉に<br>消えたら？',
    mood: 'emotional', seed: 861, hits: [TP, [7, 0.3]], risers: [[6]], impacts: [[7, 0.6], [11, 0.5], [13, 0.4], [15, 0.8], [19, 0.4]],
    sfx: [[TP, 'poof'], [[2, 0.3], 'whoosh'], [[6, 0.3], 'meter', 0.4]],
    ask: '最後に銭湯に行ったの、いつ？',
    hashtags: ['もしもラボ', 'もしも', '銭湯', 'サウナ', '社会の消えたら'],
    endStats: [['5年で 消えた銭湯', '617軒', '単純計算'], ['いま 残っている銭湯', '2,614軒', '2026年3月末'], ['消えるペース', '3日に1軒', '単純計算']],
    sources: '出典：厚生労働省 公衆浴場業概要・衛生行政報告例、東京都の入浴料金<br>※人物とお店は架空です',
  },
});
