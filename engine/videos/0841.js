import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも1か月、毎晩 夜10時台に寝たら？（台本 S258・リアル版）
// 背景 engine/real/0841/scenes.py（テレビがつけっぱなしの寝室・明かりが落ちた寝室・朝の寝室・夜のダイニング）、人物 sprites.py（紺のパジャマの会社員）
// 観察研究なので 観察研究 と出す。10時台に寝れば病気が防げる とは言わない

const GOLD = '#ffd27a', RED = '#ff8a7a', GREEN = '#7ff0a0';
const DIR = '../assets/real0841/';
const BG = ['tv', 'dark', 'morning', 'dining'];
const SP = ['m_stand', 'm_phone', 'm_doze', 'm_awake', 'm_yawn', 'm_sleep', 'm_think', 'm_happy', 'prop_charge'];

makeGfx({
  bubs: { saeru: ['…目がさえる', '#fff', '#3a4a6a'], akubi: ['ふわぁ…', '#2a1a00', '#ffd27a'], conv: ['夜中のコンビニ 卒業', '#2a1a00', '#ffd27a'],
    nani: ['時刻だけで 変わる？', '#fff', '#464c5c'], juden: ['10時には 充電へ', '#2a1a00', '#ffd27a'], zzz: ['…zzz', '#fff', '#3a4a6a'] },
  css: `
#gfx .clock{position:absolute;left:310px;top:760px;width:420px;margin-left:-210px;padding:18px 0 22px;border-radius:44px;background:#121318;border:8px solid #2c2e36;text-align:center;opacity:0;box-shadow:0 20px 40px rgba(0,0,0,.5)}
#gfx .clock b{display:block;font:900 120px/1 "Noto Sans CJK JP",sans-serif;color:#9cc8ff;letter-spacing:2px}
#gfx .clock span{display:block;margin-top:8px;font-size:34px;font-weight:900;color:#c8d0e0}
#gfx .study{position:absolute;left:50%;top:330px;width:860px;margin-left:-430px;text-align:center;color:#fff;font-weight:900;opacity:0}
#gfx .study b{display:block;font-size:116px;line-height:1.1;text-shadow:0 4px 14px rgba(0,0,0,.6)}
#gfx .study span{display:block;font-size:46px;margin-top:10px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .study .wk{display:flex;justify-content:center;gap:12px;margin:30px 0 0}
#gfx .study .wk i{display:block;width:84px;height:84px;border-radius:18px;background:#9cc8ff;color:#12202e;font:900 34px/84px sans-serif;font-style:normal;opacity:0}
#gfx .cols{position:absolute;left:70px;right:70px;top:300px;height:660px;opacity:0;display:flex;align-items:flex-end;justify-content:space-between;color:#fff;font-weight:900}
#gfx .cols .c{position:relative;width:200px;height:100%}
#gfx .cols .bar{position:absolute;left:20px;right:20px;bottom:90px;border-radius:18px 18px 0 0;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .cols .lab{position:absolute;left:-20px;right:-20px;bottom:24px;text-align:center;font-size:36px;white-space:nowrap;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .cols .val{position:absolute;left:-20px;right:-20px;text-align:center;font-size:52px;text-shadow:0 3px 12px rgba(0,0,0,.6)}
`,
  html: `<div class="clock" id="clock"><b id="clkT">0:30</b><span id="clkS">まだショート動画</span></div>
<div class="study" id="study"><b id="stB">約8万8,000人</b><span id="stS">寝つく時刻を 手首の計測器で</span><div class="wk" id="wk">${'月火水木金土日'.split('').map(c => `<i>${c}</i>`).join('')}</div></div>
<div class="cols" id="cols">${['10時より前', '10時台', '11時台', '0時より後'].map((l, i) => `<div class="c" id="c${i}"><div class="bar"></div><div class="val"></div><div class="lab">${l}</div></div>`).join('')}</div>`,
  ids: ['clock', 'study', 'cols'],
});
// 0:30 → 22:30 へ巻き戻る時計
function clock(t, t0, t1, sub) {
  $g('clock').style.opacity = 1;
  const u = ease(clamp((t - t0) / (t1 - t0)));
  const m = Math.round(lerp(30, -90, u) / 10) * 10;  // 0:30 から 2時間 戻す（分）
  const mm = ((m % 1440) + 1440) % 1440, h = Math.floor(mm / 60), mi = mm % 60;
  $g('clkT').textContent = h + ':' + String(mi).padStart(2, '0');
  $g('clkT').style.color = u >= 1 ? GOLD : '#9cc8ff';
  $g('clkS').textContent = sub || (u >= 1 ? 'おやすみの時刻' : 'まだショート動画');
}
function study(t, stage) {
  $g('study').style.opacity = fade(t, 0.05, 99, 0.25);
  $g('stB').textContent = stage ? '平均5.7年' : '約8万8,000人';
  $g('stS').textContent = stage ? 'そのあと 追いかけた' : '寝つく時刻を 手首の計測器で 1週間';
  $g('wk').style.display = stage ? 'none' : 'flex';
  const c = $g('wk').children; for (let i = 0; i < c.length; i++) c[i].style.opacity = easeOut(clamp((t - 0.3 - i * 0.12) / 0.25));
}
// 10時台＝100 として、心臓や血管の病気になるリスク（show＝見せる列の数字）
const RISK = [124, 100, 112, 125];
function cols(t, show, hi) {
  $g('cols').style.opacity = fade(t, 0.05, 99, 0.25);
  for (let i = 0; i < 4; i++) {
    const c = $g('c' + i), on = show.includes(i) || i === 1;
    const k = i === 1 ? 1 : (on ? easeOut(clamp((t - 0.2 - show.indexOf(i) * 0.35) / 0.8)) : 0);
    const v = lerp(100, RISK[i], k), hpx = (v - 80) * 11;
    const bar = c.children[0]; bar.style.height = hpx + 'px';
    bar.style.background = i === 1 ? GREEN : (hi === i ? RED : (on ? '#e0a080' : '#5a5e6a'));
    bar.style.opacity = on ? 1 : 0.35;
    c.children[1].style.bottom = (hpx + 100) + 'px';
    c.children[1].textContent = i === 1 ? '基準' : (on && k > 0.95 ? '+' + (RISK[i] - 100) + '%' : '');
    c.children[1].style.color = i === 1 ? GREEN : (hi === i ? RED : '#fff');
  }
}

// ---------- 置き場所（寝室はベッドの掛け布団から上だけ） ----------
const TP = 0.45;
const BED = { x: 870, y: 1450, h: 680, clip: 1165 };
function shot0(t) {
  swap('tv', 'dark', t, TP, 0.12, 3.0, 1.0, 1.03, 0.3, 0.35, 0.05, 0.08);
  chr(t < TP + 0.6 ? 'm_phone' : 'm_doze', Object.assign({ sy: breathe(t), tint: '#a8c4ff' }, BED));
  clock(t, 0.05, TP);
  el.flash.style.opacity = t > TP && t < TP + 0.06 ? 0.18 : 0;
  return S;
}
function sDoze(t, d) {        // 布団でショート動画を見ていた会社員が、スマホを持ったまま、まぶたが落ちる
  shot('dark', t, d, 1.03, 1.08, 0.35, 0.45, 0.08, 0.12);
  const t0 = d * 0.55;
  chr(t < t0 ? 'm_phone' : 'm_doze', Object.assign({ sy: breathe(t, 0.6), tint: '#a8c4ff' }, BED));
  if (t > t0) bub('zzz', 820, 600, t, t0);
  return S;
}
function sDay1(t, d) {        // 1日目。10時半の布団で、目がさえて天井を見ている
  shot('dark', t, d, 1.02, 1.06, 0.3, 0.35, 0.05, 0.08);
  chr('m_awake', Object.assign({ sy: breathe(t, 1.1) }, BED));
  clock(t, -1, 0, '眠れない…');
  $g('clkT').textContent = '22:30';
  bub('saeru', 820, 590, t, d * 0.3);
  setHud('毎晩 夜10時台に寝る', '1日目', 1);
  return S;
}
function sWeek1(t, d) {       // 1週間後。10時を過ぎると、自然にあくびが出る
  shot('tv', t, d, 1.0, 1.05, 0.3, 0.35, 0.05, 0.08);
  const t0 = d * 0.35;
  chr(t < t0 ? 'm_awake' : 'm_yawn', Object.assign({ sy: t < t0 ? breathe(t) : 1 + 0.03 * Math.sin(clamp((t - t0) / 1.2) * Math.PI) }, BED));
  if (t > t0) bub('akubi', 820, 580, t, t0);
  setHud('毎晩 夜10時台に寝る', '1週間後', 1);
  return S;
}
function sWeek2(t, d) {       // 2週間後。夜中にコンビニへ行かなくなる
  shot('dark', t, d, 1.0, 1.05, 0.3, 0.4, 0.05, 0.1);
  chr('m_sleep', Object.assign({ sy: breathe(t, 0.4) }, BED));
  bub('conv', 640, 700, t, d * 0.3);
  setHud('毎晩 夜10時台に寝る', '2週間後', 1);
  return S;
}
function sQ(t, d) {           // でも、寝る時刻だけで、体まで変わるのか
  shot('morning', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d)));
  chr('m_think', { x: 460, y: 1700, h: 900, sy: breathe(t), dark: lerp(1, 0.7, clamp(t / d)) });
  bub('nani', 460, 720, t, 0.3);
  return S;
}
const sStudy = (st) => (t, d) => {
  shot('dark', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.45);
  study(t, st);
  setHud('観察研究（イギリス）', '2021年', 1);
  return S;
};
const sCols = (show, hi, top) => (t, d) => {
  shot('dark', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.4);
  cols(t, show, hi);
  setHud('観察研究（10時台に寝つく人と比べた 心臓や血管の病気）', '2021年', 1);
  if (top) setTop(top[0], top[1], fade(t, 0.5, d, 0.25), top[2]);
  return S;
};
function sMonth(t, d) {       // 1か月後。夜10時になると、会社員のスマホは、リビングの充電器で光っている
  shot('dining', t, d, 1.0, 1.06, 0, 0, 0, 0.05);
  chr('prop_charge', { x: 520, y: 1110, h: 600 });
  bub('juden', 520, 860, t, d * 0.35);
  setHud('毎晩 夜10時台に寝る', '1か月後', 1);
  return S;
}
function sKekka(t, d) {       // 結果：心臓にいちばんやさしかったのは、夜10時台に眠る人だった
  shot('morning', t, d, 1.0, 1.06, 0.3, 0.35, 0.05, 0.08);
  chr('m_happy', Object.assign({ sy: breathe(t) }, BED));
  setTop('結果：心臓にいちばんやさしい', '夜10時台', fade(t, 0.3, d, 0.25), GOLD);
  setHud('観察研究（イギリス）', '2021年', 1);
  return S;
}
function sTwist(t, d) {       // いい睡眠は、早く寝る競争じゃなく、ちょうどいい時刻を守ることだった
  const t0 = d * 0.5;
  swap('tv', 'dark', t, t0, 0.12, d, 1.02, 1.07, 0.3, 0.35, 0.05, 0.08);
  chr(t < t0 ? 'm_yawn' : 'm_sleep', Object.assign({ sy: breathe(t, 0.5) }, BED));
  if (t > t0) { clock(t, -1, 0, 'ちょうどいい時刻'); $g('clkT').textContent = '22:30'; $g('clkT').style.color = GOLD; }
  return S;
}
function sAsk(t, d) {         // 冒頭に似せる
  shot('tv', t, d, 1.0, 1.03, 0.3, 0.35, 0.05, 0.08);
  chr('m_phone', Object.assign({ sy: breathe(t), tint: '#a8c4ff' }, BED));
  clock(t, -1, 0, 'あなたは 何時台？'); $g('clkT').textContent = '?:??';
  return S;
}

const NARR = {
  '布団': 'ふとん', '動画': 'どうが', '会社員': 'かいしゃいん', '持った': 'もった', '落ちる': 'おちる', '1日目': 'いちにちめ', '10時半': 'じゅうじはん', '天井': 'てんじょう',
  '1週間後': 'いっしゅうかんご', '10時': 'じゅうじ', '過ぎる': 'すぎる', '自然': 'しぜん', '2週間後': 'にしゅうかんご', '夜中': 'よなか', '時刻': 'じこく', '体': 'からだ', '変わる': 'かわる',
  '約8万8,000人': 'やくはちまんはっせんにん', '寝つく': 'ねつく', '手首': 'てくび', '計測器': 'けいそくき', '1週間': 'いっしゅうかん', '研究': 'けんきゅう', '平均5.7年': 'へいきんごーてんななねん',
  '追いかけた': 'おいかけた', '夜0時': 'よるれいじ', '後': 'あと', '10時台': 'じゅうじだい', '心臓': 'しんぞう', '血管': 'けっかん', '病気': 'びょうき', '25%': 'にじゅうごパーセント', '11時台': 'じゅういちじだい',
  '12%': 'じゅうにパーセント', '早すぎて': 'はやすぎて', '夜10時': 'よるじゅうじ', '前': 'まえ', '24%': 'にじゅうよんパーセント', '1か月後': 'いっかげつご', '充電器': 'じゅうでんき', '光って': 'ひかって',
  '結果：': '結果、', '結果': 'けっか', '眠る': 'ねむる', '睡眠': 'すいみん', '競争': 'きょうそう', '守る': 'まもる', '何時台': 'なんじだい',
};
const P = planTimes([
  ['布団でショート動画を<br>見ていた会社員が、', (t, d) => sDoze(t, 2 * d)],
  ['スマホを持ったまま、<br>まぶたが落ちる。', (t, d) => sDoze(t + d, 2 * d)],
  ['1日目。10時半の布団で、<br>目がさえて天井を見ている。', sDay1],
  ['1週間後。10時を過ぎると、<br>自然にあくびが出る。', sWeek1],
  ['2週間後。夜中に<br>コンビニへ行かなくなる。', sWeek2],
  ['でも、寝る時刻だけで、<br>体まで変わるのか。', sQ],
  ['イギリスで、約8万8,000人の<br>寝つく時刻を、', (t, d) => sStudy(false)(t, 2 * d)],
  ['手首の計測器で1週間<br>はかった研究がある。', (t, d) => sStudy(false)(t + d, 2 * d)],
  ['そのあと、平均5.7年<br>追いかけた。', sStudy(true)],
  ['夜0時より後に寝つく人は、<br>10時台の人より、', (t, d) => sCols([3], 3, null)(t, 2 * d)],
  ['心臓や血管の病気になる<br>リスクが25%高かった。', (t, d) => sCols([3], 3, ['0時より後', '25%高い', RED])(t + d, 2 * d)],
  ['11時台でも<br>12%高かった。', sCols([3, 2], 2, ['11時台', '12%高い', RED])],
  ['早すぎてもダメ。夜10時より<br>前に寝つく人も、24%高かった。', sCols([3, 2, 0], 0, ['10時より前', '24%高い', RED])],
  ['1か月後。夜10時になると、<br>会社員のスマホは、', (t, d) => sMonth(t, 2 * d)],
  ['リビングの充電器で<br>光っている。', (t, d) => sMonth(t + d, 2 * d)],
  ['結果：心臓にいちばん<br>やさしかったのは、', (t, d) => sKekka(t, 2 * d)],
  ['夜10時台に<br>眠る人だった。', (t, d) => sKekka(t + d, 2 * d)],
  ['いい睡眠は、早く寝る<br>競争じゃなく、', (t, d) => sTwist(t, 2 * d)],
  ['ちょうどいい時刻を<br>守ることだった。', (t, d) => sTwist(t + d, 2 * d)],
  ['あなたが寝るのは、<br>何時台？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0841',
    v2: true,
    hookLine: '夜0時半の寝室で、光っていたスマホの時計が 22:30 にグルンと巻き戻り、部屋の明かりがふっと落ちる。',
    series: '人体の限界',
    hookType: 'H2',
    cat: '健康・体',
    title: 'もしも1か月、毎晩 夜10時台に寝たら？',
    titleHtml: 'もしも1か月、<br>毎晩 夜10時台に<br>寝たら？',
    mood: 'calm', seed: 841, hits: [TP, P.at(10, 0.3)], risers: [P.at(5)], impacts: [P.at(10, 0.8), P.at(12, 0.8), P.at(16, 0.3)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(1, 0.3), 'whoosh'], [P.at(5, 0.3), 'meter', 0.4]],
    narr: NARR,
    ask: 'あなたが寝るのは、何時台？',
    caption: 'もしも1か月、毎晩 夜10時台に寝たら？\n\n夜0時半の寝室で、光っていたスマホの時計が 22:30 にグルンと巻き戻り、部屋の明かりがふっと落ちる。\n布団でショート動画を見ていた会社員が、スマホを持ったまま、まぶたが落ちる。\n1日目。10時半の布団で、目がさえて天井を見ている。\n1週間後。10時を過ぎると、自然にあくびが出る。\n2週間後。夜中にコンビニへ行かなくなる。\n\nイギリスで、約8万8,000人の寝つく時刻を、手首の計測器で1週間はかった研究がある（2021年・観察研究）。そのあと、平均5.7年 追いかけた。\n夜0時より後に寝つく人は、10時台の人より、心臓や血管の病気になるリスクが25%高かった。11時台でも12%高かった。\n早すぎてもダメ。夜10時より前に寝つく人も、24%高かった。\n\n結果：心臓にいちばんやさしかったのは、夜10時台に眠る人だった。\nいい睡眠は、早く寝る競争じゃなく、ちょうどいい時刻を守ることだった。\n\n毎晩0時過ぎまでスマホを見てる家族に送って。\n\nあなたが寝るのは、何時台？ コメントで教えて。\n\n※もしもの話です。観察研究で、10時台に寝れば病気が防げるわけではありません。研究では女性で関連が強く、男性ではっきりしたのは10時より前だけでした。人物は架空です\n出典：Nikbakhtian S ほか Eur Heart J Digit Health 2021;2(4):658-666（UK Biobank 88,026人・手首の加速度計で7日間・平均5.7年追跡。22時台に比べ 心血管疾患のハザード比 22時前1.24・23時台1.12・0時以降1.25）',
    hashtags: ['もしもラボ', 'もしも', '睡眠', '夜ふかし', '人体の限界'],
    endStats: [['いちばんやさしい', '夜10時台', '寝つく時刻'], ['0時より後', '25%高い', '心臓や血管の病気'], ['追いかけた人', '約8万8,000人', 'イギリス・平均5.7年']],
    sources: '出典：Nikbakhtian ほか Eur Heart J Digit Health 2021（観察研究）<br>※人物は架空です',
  },
}));
