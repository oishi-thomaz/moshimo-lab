import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも日本から、結婚しなきゃ の空気が消えたら？（台本 S244・リアル版）
// 背景 engine/real/0827/scenes.py（駅のホームの婚活の広告→ふつうの広告・同窓会の座敷・親せきの集まり・婚姻届を出しに行く道）、人物 sprites.py

const GOLD = '#ffd27a', PINK = '#ff9ab8', BLUE = '#8fc8ff';
const DIR = '../assets/real0827/';
const BG = ['platAd', 'plat', 'party', 'dinN', 'street'];
const SP = ['a_stand', 'a_talk1', 'a_talk2', 'f_phone', 'f_smile', 'f_stand', 'f_toast', 'f_walk1', 'f_walk2', 'f_walk3', 'f_walk4', 'm_relax', 'm_stand', 'm_toast', 'm_walk1', 'm_walk2', 'm_walk3', 'm_walk4'];

makeGfx({
  bubs: { wakaran: ['なんで結婚したいんやっけ', '#fff', '#464c5c'], tenshoku: ['転職した！', '#2a1a00', '#fff'], hikkoshi: ['引っ越した！', '#2a1a00', '#fff'], kekkon: ['結婚した！', '#2a1a00', '#ffd27a'],
    saikin: ['最近どう？', '#2a1a00', '#fff'], dore: ['どれくらい 結婚したい？', '#fff', '#464c5c'], koe: ['まわりの声', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .msg{position:absolute;left:150px;top:860px;padding:18px 30px;border-radius:24px 24px 24px 6px;background:#fff;color:#222;font-size:44px;font-weight:900;opacity:0;box-shadow:0 10px 26px rgba(0,0,0,.35);white-space:nowrap}
#gfx .msg small{display:block;font-size:28px;color:#888}
#gfx .pair{position:absolute;left:80px;right:80px;top:330px;height:700px;opacity:0}
#gfx .pair .bar{position:absolute;bottom:110px;width:300px;border-radius:20px 20px 0 0;box-shadow:0 12px 26px rgba(0,0,0,.35)}
#gfx .pair .lab{position:absolute;bottom:30px;width:300px;text-align:center;color:#fff;font-size:46px;font-weight:900}
#gfx .pair .val{position:absolute;width:300px;text-align:center;color:#fff;font-size:72px;font-weight:900;text-shadow:0 4px 12px rgba(0,0,0,.5)}
#gfx .pair .ttl{position:absolute;left:0;right:0;top:0;text-align:center;color:#fff;font-size:44px;font-weight:900;text-shadow:0 3px 10px rgba(0,0,0,.6)}
`,
  html: `<div class="msg" id="msg"><small>母</small>そろそろ結婚は？</div>
<div class="pair" id="pair"><div class="ttl" id="pttl"></div><div class="bar" id="pbM" style="left:90px;background:#5a9ad8"></div><div class="bar" id="pbF" style="right:90px;background:#e8708e"></div>
<div class="val" id="pvM" style="left:90px"></div><div class="val" id="pvF" style="right:90px"></div><div class="lab" style="left:90px">男</div><div class="lab" style="right:90px">女</div></div>`,
  ids: ['msg', 'pair'],
});
function pair(t, title, m, f, max = 100, k0 = 0) { // 男女の棒
  $g('pair').style.opacity = 1; $g('pttl').textContent = title;
  const k = easeOut(clamp((t - k0 - 0.15) / 0.8)), H = 460 / max;
  $g('pbM').style.height = (m * H * k) + 'px'; $g('pbF').style.height = (f * H * k) + 'px';
  $g('pvM').style.bottom = (110 + m * H * k + 10) + 'px'; $g('pvF').style.bottom = (110 + f * H * k + 10) + 'px';
  $g('pvM').textContent = (m * k).toFixed(1) + '%'; $g('pvF').textContent = (f * k).toFixed(1) + '%';
}

// ---------- 置き場所 ----------
const TP = 0.35;
const FW = { x: 730, y: 1800, h: 930 }, MW = { x: 965, y: 1670, h: 830 };
function msg(t, t1) { // スマホに届いた母のひと言（t1 で消える）
  const e = $g('msg'); const k = t < t1 ? 1 : 1 - clamp((t - t1) / 0.2);
  e.style.opacity = k; e.style.transform = `scale(${0.8 + 0.2 * k})`;
}
function shot0(t) {
  swap('platAd', 'plat', t, TP, 0.12, 3.0, 1.0, 1.03);
  msg(t, TP);
  chr(t < TP ? 'f_phone' : 'f_smile', Object.assign({ sy: breathe(t) }, FW));
  chr(t < TP ? 'm_stand' : 'm_relax', Object.assign({ sy: breathe(t + 0.4) }, MW));
  el.flash.style.opacity = t > TP && t < TP + 0.08 ? 0.25 : 0;
  return S;
}
function sWarau(t, d) {     // 28歳の女性が、スマホを見たまま、ふっと笑う。隣の30歳の男も、肩の力が抜ける
  shot('plat', t, d, 1.03, 1.08, 0, 0, 0, 0.05);
  chr(t < d * 0.5 ? 'f_phone' : 'f_smile', Object.assign({ sy: breathe(t) }, FW));
  chr(t < d * 0.5 ? 'm_stand' : 'm_relax', Object.assign({}, MW, { sy: t < d * 0.5 ? breathe(t) : 0.97 }));
  return S;
}
function sHonne(t, d) {     // ネットの本音から。なんで結婚したいのか、もう自分でも分からない
  shot('plat', t, d, 1.0, 1.04);
  chr('f_stand', Object.assign({ sy: breathe(t) }, FW));
  bub('wakaran', 600, 780, t, 0.4);
  return S;
}
function sDosokai(t, d) {   // 1日目。同窓会で、結婚の報告と同じ温度で、転職と引っ越しの報告が飛びかう
  shot('party', t, d, 1.0, 1.05);
  chr('f_toast', { x: 330, y: 1720, h: 980, sy: breathe(t) });
  chr('m_toast', { x: 780, y: 1700, h: 980, sy: breathe(t + 0.3) });
  bub('kekkon', 540, 560, t, 0.3); bub('tenshoku', 300, 720, t, d * 0.35); bub('hikkoshi', 790, 700, t, d * 0.55);
  setHud('しなきゃ が消えて', '1日目', 1);
  return S;
}
function sShinseki(t, d) {  // 1週間後。親せきの集まりで、聞かれるのは 最近どう？ だけ
  shot('dinN', t, d, 1.0, 1.05);
  chr(frames(t, ['a_talk1', 'a_talk2'], 0.25), { x: 830, y: 1500, h: 760, sy: breathe(t) });
  chr('f_smile', { x: 300, y: 1620, h: 860, sy: breathe(t + 0.4) });
  bub('saikin', 800, 700, t, 0.4);
  setHud('しなきゃ が消えて', '1週間後', 1);
  return S;
}
function sDore(t, d) {      // でも、そもそも、若い人はどれくらい結婚したいのか
  shot('plat', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d)));
  chr('f_stand', Object.assign({ sy: breathe(t) }, FW));
  bub('dore', 600, 780, t, 0.3);
  return S;
}
function sTsumori(t, d) {   // 18〜34歳の独身で、いずれ結婚するつもりの男は81.4%、女は84.3% ／ 6年前より、男女とも下がった
  shot('plat', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  pair(t, 'いずれ結婚するつもり（18〜34歳の独身）', 81.4, 84.3);
  setHud('国立社会保障・人口問題研究所', '2021年', 1);
  if (t > d * 0.55) setTop('6年前（2015年）より', '男女とも 下がった', fade(t, d * 0.55, d, 0.25), BLUE);
  return S;
}
function sIssho(t, d) {     // 一生結婚するつもりはない は、男17.3%・女14.6%
  shot('plat', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  pair(t, '一生結婚するつもりはない', 17.3, 14.6);
  setHud('18〜34歳の独身', '2021年', 1);
  return S;
}
function sJiyu(t, d) {      // 独身のいいところ1位は、行動や生き方が自由。女78.7%、男70.6%
  shot('plat', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  if (t > d * 0.35) pair(t, '独身のいいところ1位 行動や生き方が自由', 70.6, 78.7, 100, d * 0.35);
  setHud('18〜34歳の独身', '2021年', 1);
  if (t < d * 0.4) setTop('独身のいいところ 1位', '行動や生き方が自由', fade(t, 0.2, d * 0.4, 0.2), PINK);
  return S;
}
function couple(t, d, k) {  // 手をつないで歩いていく2人（後ろ姿）
  const y = lerp(1820, 1430, k), h = lerp(1000, 600, k), x = lerp(540, 560, k);
  const f = Math.floor(t / 0.14) % 4;
  chr('m_walk' + (1 + (f + 2) % 4), { x: x + h * 0.21, y, h, lift: bob(t, 3.5, 6) });
  chr('f_walk' + (1 + f), { x: x - h * 0.21, y, h: h * 0.95, lift: bob(t + 0.14, 3.5, 6) });
}
function sKonin(t, d) {     // 1か月後。空気が消えても、手をつないで婚姻届を出しに行く2人もいる
  shot('street', t, d, 1.0, 1.05);
  couple(t, d, clamp(t / d) * 0.8);
  hearts(t, 0.5, 540, 1000);
  setHud('しなきゃ が消えて', '1か月後', 1);
  return S;
}
function sKekka(t, d) {     // 結果：結婚しなきゃ が消えても、8割の若者は、まだ結婚したいと思っていた
  shot('plat', t, d, 1.0, 1.06);
  chr('f_smile', Object.assign({ sy: breathe(t) }, FW));
  chr('m_relax', Object.assign({ sy: breathe(t + 0.4) }, MW));
  setTop('結果：しなきゃ が消えても 結婚したい若者', '8割', fade(t, 0.3, d, 0.25), GOLD);
  setHud('いずれ結婚するつもり 男81.4%・女84.3%', '2021年', 1);
  return S;
}
function sKoe(t, d) {       // 重かったのは、結婚そのものじゃなく、しなきゃ と背中を押してくる、まわりの声だった
  if (t < d * 0.5) { shot('platAd', t, d * 0.5, 1.0, 1.05); msg(t, 99); chr('f_phone', Object.assign({ sy: breathe(t) }, FW)); }
  else { shot('plat', t - d * 0.5, d * 0.5, 1.05, 1.08); chr('f_smile', Object.assign({ sy: breathe(t) }, FW)); bub('koe', 560, 760, t, d * 0.5); }
  return S;
}
function sAsk(t, d) { shot('plat', t, d, 1.0, 1.03); chr('f_smile', Object.assign({ sy: breathe(t) }, FW)); chr('m_relax', Object.assign({ sy: breathe(t + 0.4) }, MW)); return S; }

const NARR = {
  '28歳': 'にじゅうはっさい', '女性': 'じょせい', '見た': 'みた', '笑う': 'わらう', '隣': 'となり', '30歳': 'さんじゅっさい', '男': 'おとこ', '肩': 'かた', '力': 'ちから', '抜ける': 'ぬける', '本音': 'ほんね', '結婚': 'けっこん',
  '自分': 'じぶん', '分からない': 'わからない', '1日目': 'いちにちめ', '同窓会': 'どうそうかい', '報告': 'ほうこく', '同じ': 'おなじ', '温度': 'おんど', '転職': 'てんしょく', '引っ越し': 'ひっこし', '飛びかう': 'とびかう',
  '1週間後': 'いっしゅうかんご', '親せき': 'しんせき', '集まり': 'あつまり', '聞かれる': 'きかれる', '最近': 'さいきん', '若い': 'わかい', '人': 'ひと', '18〜34歳': 'じゅうはちから、さんじゅうよんさい', '独身': 'どくしん',
  '81.4%': 'はちじゅういってんよんパーセント', '女': 'おんな', '84.3%': 'はちじゅうよんてんさんパーセント', '6年前': 'ろくねんまえ', '男女': 'だんじょ', '下がった': 'さがった', '一生': 'いっしょう', '17.3%': 'じゅうななてんさんパーセント',
  '14.6%': 'じゅうよんてんろくパーセント', '1位': 'いちい', '行動': 'こうどう', '生き方': 'いきかた', '自由': 'じゆう', '78.7%': 'ななじゅうはちてんななパーセント', '70.6%': 'ななじゅってんろくパーセント', '1か月後': 'いっかげつご',
  '空気': 'くうき', '消えても': 'きえても', '手': 'て', '婚姻届': 'こんいんとどけ', '出しに行く': 'だしにいく', '2人': 'ふたり', '結果：': '結果、', '結果': 'けっか', '8割': 'はちわり', '若者': 'わかもの', '思っていた': 'おもっていた',
  '重かった': 'おもかった', '背中': 'せなか', '押してくる': 'おしてくる', '声': 'こえ',
};
const P = planTimes([
  ['28歳の女性が、スマホを<br>見たまま、ふっと笑う。', (t, d) => sWarau(t, 2 * d)],
  ['隣の30歳の男も、<br>肩の力が抜ける。', (t, d) => sWarau(t + d, 2 * d)],
  ['ネットの本音から。', (t, d) => sHonne(t, 2 * d)],
  ['なんで結婚したいのか、<br>もう自分でも分からない。', (t, d) => sHonne(t + d, 2 * d)],
  ['1日目。同窓会で、<br>結婚の報告と同じ温度で、', (t, d) => sDosokai(t, 2 * d)],
  ['転職と引っ越しの<br>報告が飛びかう。', (t, d) => sDosokai(t + d, 2 * d)],
  ['1週間後。親せきの集まりで、<br>聞かれるのは 最近どう？ だけ。', sShinseki],
  ['でも、そもそも、若い人は<br>どれくらい結婚したいのか。', sDore],
  ['18〜34歳の独身で、いずれ<br>結婚するつもりの男は81.4%、', (t, d) => sTsumori(t, 3 * d)],
  ['女は84.3%。', (t, d) => sTsumori(t + d, 3 * d)],
  ['6年前より、男女とも下がった。', (t, d) => sTsumori(t + 2 * d, 3 * d)],
  ['一生結婚するつもりはない は、<br>男17.3%・女14.6%。', sIssho],
  ['独身のいいところ1位は、<br>行動や生き方が自由。', (t, d) => sJiyu(t, 2 * d)],
  ['女78.7%、男70.6%。', (t, d) => sJiyu(t + d, 2 * d)],
  ['1か月後。空気が消えても、<br>手をつないで', (t, d) => sKonin(t, 2 * d)],
  ['婚姻届を出しに行く<br>2人もいる。', (t, d) => sKonin(t + d, 2 * d)],
  ['結果：結婚しなきゃ が消えても、', (t, d) => sKekka(t, 2 * d)],
  ['8割の若者は、まだ<br>結婚したいと思っていた。', (t, d) => sKekka(t + d, 2 * d)],
  ['重かったのは、<br>結婚そのものじゃなく、', (t, d) => sKoe(t, 2 * d)],
  ['しなきゃ と背中を押してくる、<br>まわりの声だった。', (t, d) => sKoe(t + d, 2 * d)],
  ['結婚、したい？<br>しなくていい？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0827',
    v2: true,
    hookLine: '駅の大きな婚活の広告と、スマホに届いた母の そろそろ結婚は？ が、同時にスッと消える。',
    series: '男と女のもしも',
    hookType: 'H2',
    cat: '社会',
    title: 'もしも日本から、結婚しなきゃ の空気が消えたら？',
    titleHtml: 'もしも日本から、<br>結婚しなきゃ の<br>空気が<br>消えたら？',
    mood: 'calm', seed: 827, hits: [TP, P.at(8, 0.3)], risers: [P.at(7)], impacts: [P.at(8, 1.0), P.at(9, 0.3), P.at(17, 0.4)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(4, 0.3), 'bubble'], [P.at(7, 0.3), 'meter', 0.3]],
    narr: NARR,
    ask: '結婚、したい？ しなくていい？',
    caption: 'もしも日本から、結婚しなきゃ の空気が消えたら？\n\n駅の大きな婚活の広告と、母の そろそろ結婚は？ が、同時に消える。\n28歳の女性が、スマホを見たまま、ふっと笑う。隣の30歳の男も、肩の力が抜ける。\nネットの本音から。なんで結婚したいのか、もう自分でも分からない。\n1日目。同窓会で、結婚の報告と同じ温度で、転職と引っ越しの報告が飛びかう。\n1週間後。親せきの集まりで、聞かれるのは 最近どう？ だけ。\n\n18〜34歳の独身で、いずれ結婚するつもりの男は81.4%、女は84.3%（2021年）。6年前より、男女とも下がった。\n一生結婚するつもりはない は、男17.3%・女14.6%。\n独身のいいところ1位は、行動や生き方が自由。女78.7%、男70.6%。\n\n結果：結婚しなきゃ が消えても、8割の若者は、まだ結婚したいと思っていた。\n重かったのは、結婚そのものじゃなく、しなきゃ と背中を押してくる、まわりの声だった。\n\n正月に 結婚まだ？ と聞かれそうな友だちに送って。\n\n結婚、したい？ しなくていい？ コメントで教えて。\n\n※もしもの話です。結婚する人もしない人も、どちらの生き方も応援しています。人物・広告は架空です\n出典：国立社会保障・人口問題研究所 第16回出生動向基本調査（2021年。18〜34歳の未婚者 いずれ結婚するつもり 男81.4%・女84.3%、一生結婚するつもりはない 男17.3%・女14.6%、独身生活の利点 行動や生き方が自由 男70.6%・女78.7%）',
    hashtags: ['もしもラボ', 'もしも', '結婚', '独身', '男と女のもしも'],
    endStats: [['いずれ結婚するつもり', '男81.4%・女84.3%', '18〜34歳の独身 2021年'], ['一生結婚するつもりはない', '男17.3%・女14.6%', '2021年'], ['独身のいいところ1位', '生き方が自由', '女78.7%・男70.6%']],
    sources: '出典：国立社会保障・人口問題研究所 第16回出生動向基本調査（2021年）<br>※人物・広告は架空です',
  },
}));
