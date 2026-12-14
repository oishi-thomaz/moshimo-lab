import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも1か月、毎晩 野菜たっぷりの鍋にしたら？（台本 S237・リアル版）
// 背景 engine/real/0828/scenes.py（冬の夜の食卓・土鍋・冷蔵庫・スーパー）、人物と弁当 sprites.py

const GOLD = '#ffd27a', GREEN = '#7ff0a0', RED = '#ff6a6a';
const DIR = '../assets/real0828/';
const BG = ['low0', 'low1', 'wide', 'fridge', 'store'];
const SP = ['k_stand', 'k_bento', 'k_lean', 'k_cut1', 'k_cut2', 'k_eat1', 'k_eat2', 'k_happy', 'k_think', 'k_basket', 'k_fridge', 'prop_bento'];

makeGfx({
  bubs: { gutsu: ['ぐつぐつ', '#fff', '#c8642a'], kiru: ['切って 入れるだけ', '#2a1a00', '#fff'], kara: ['野菜室が 空っぽ', '#fff', '#3a8a4a'], zosui: ['シメの雑炊まで', '#2a1a00', '#ffd27a'],
    tariru: ['野菜、足りてる？', '#fff', '#464c5c'], ichigyoku: ['白菜 まるごと1玉', '#2a1a00', '#ffd27a'], raku: ['いちばんラクな方法', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .yuge{position:absolute;left:200px;width:680px;top:640px;height:500px;opacity:0;pointer-events:none}
#gfx .yuge i{position:absolute;width:300px;height:300px;border-radius:50%;background:radial-gradient(rgba(255,255,255,.45),rgba(255,255,255,0) 70%)}
#gfx .veg{position:absolute;left:90px;right:90px;top:300px;height:760px;opacity:0}
#gfx .veg .bar{position:absolute;bottom:110px;width:230px;border-radius:20px 20px 0 0;background:#5ab06a;box-shadow:0 12px 26px rgba(0,0,0,.35)}
#gfx .veg .bar.w{background:#e8a03a}
#gfx .veg .goal{position:absolute;left:-20px;right:-20px;height:0;border-top:7px dashed #fff}
#gfx .veg .goal span{position:absolute;right:0;top:-58px;color:#fff;font-size:40px;font-weight:900}
#gfx .veg .lab{position:absolute;bottom:20px;width:300px;margin-left:-35px;text-align:center;color:#fff;font-size:38px;font-weight:900;line-height:1.1}
#gfx .veg .val{position:absolute;width:300px;margin-left:-35px;text-align:center;color:#fff;font-size:58px;font-weight:900;text-shadow:0 4px 12px rgba(0,0,0,.5)}
#gfx .veg .gap{position:absolute;width:0;border-left:8px solid #ff6a6a}
`,
  html: `<div class="yuge" id="yuge"><i style="left:0;top:200px"></i><i style="left:200px;top:80px"></i><i style="left:400px;top:190px"></i></div>
<div class="veg" id="veg"><div class="goal" id="goal"><span>すすめる量 350g</span></div>
<div class="bar" id="vb0" style="left:120px"></div><div class="bar w" id="vb1" style="right:120px"></div>
<div class="val" id="vv0" style="left:120px"></div><div class="val" id="vv1" style="right:120px"></div>
<div class="lab" style="left:120px">20歳以上の<br>平均</div><div class="lab" style="right:120px">20代の<br>女性</div><div class="gap" id="vgap" style="left:350px"></div></div>`,
  ids: ['yuge', 'veg'],
});
function yuge(t, k = 1) { const e = $g('yuge'); e.style.opacity = k; [...e.children].forEach((c, i) => { c.style.transform = `translate(${Math.sin(t * 0.6 + i) * 40}px, ${-((t * 50 + i * 80) % 220)}px)`; }); }
const VH = 560 / 350;
function veg(t, n, gap = 0) { // n＝出す棒の数、gap＝足りない分の赤い線
  $g('veg').style.opacity = 1;
  $g('goal').style.bottom = (110 + 350 * VH) + 'px';
  [[256.3, 0], [203.7, 1]].forEach(([v, i]) => {
    const k = i < n ? easeOut(clamp((t - 0.15 * i) / 0.8)) : 0;
    $g('vb' + i).style.height = (v * VH * k) + 'px'; $g('vb' + i).style.opacity = i < n ? 1 : 0;
    $g('vv' + i).style.bottom = (110 + v * VH * k + 8) + 'px'; $g('vv' + i).textContent = i < n ? (v * k).toFixed(1) + 'g' : '';
  });
  const g = $g('vgap'); g.style.bottom = (110 + 256.3 * VH) + 'px'; g.style.height = ((350 - 256.3) * VH * gap) + 'px'; g.style.opacity = gap ? 1 : 0;
}

// ---------- 置き場所 ----------
const TP = 0.35;
const SEAT = { x: 770, y: 1690, h: 900, clip: 1172 };
const SEATW = { x: 540, y: 1450, h: 640, clip: 1092 };
function shot0(t) {
  swap('low0', 'low1', t, TP, 0.1, 3.0, 1.1, 1.12, 0, 0, 1, 1);
  chr(t < TP ? 'k_bento' : 'k_lean', Object.assign({ sy: breathe(t) }, SEAT, t >= TP ? hop(t, TP, 0.3, 25) : {}));
  if (t < TP + 0.15) chr('prop_bento', { x: 470, y: 1255, h: 330, op: t < TP ? 1 : 1 - (t - TP) / 0.15, sx: t < TP ? 1 : 1.2 });
  yuge(t, t < TP ? 0 : clamp((t - TP) / 0.3));
  el.flash.style.opacity = t > TP && t < TP + 0.08 ? 0.3 : 0;
  return S;
}
function sGutsu(t, d) {     // 弁当を持った会社員がのけぞる。鍋の中で白菜がぐつぐつ揺れる
  shot('low1', t, d, 1.0, 1.06, 0, 0, 0, 0.05);
  chr('k_lean', Object.assign({ sy: breathe(t) }, SEAT));
  yuge(t);
  if (t > d * 0.5) bub('gutsu', 540, 1000, t, d * 0.5);
  return S;
}
function sDay1(t, d) {      // 1日目。白菜とネギとキノコを、切って入れるだけ
  shot('wide', t, d, 1.0, 1.05);
  chr(frames(t, ['k_cut1', 'k_cut2'], 0.18), { x: 860, y: 1500, h: 760, sy: breathe(t) });
  bub('kiru', 800, 720, t, 0.4);
  setHud('毎晩 野菜の鍋', '1日目', 1);
  return S;
}
function sWeek1(t, d) {     // 1週間後。冷蔵庫の野菜室が、初めて空になる
  shot('fridge', t, d, 1.0, 1.06);
  chr('k_fridge', { x: 170, y: 2050, h: 1400, sy: breathe(t) });
  bub('kara', 640, 1200, t, 0.4);
  setHud('毎晩 野菜の鍋', '1週間後', 1);
  return S;
}
function sWeek2(t, d) {     // 2週間後。シメの雑炊まで、毎晩たどり着く
  shot('low1', t, d, 1.0, 1.05);
  chr(t < d * 0.6 ? frames(t, ['k_eat1', 'k_eat2'], 0.22) : 'k_happy', Object.assign({ sy: breathe(t) }, SEAT));
  yuge(t, 0.8);
  bub('zosui', 560, 700, t, 0.4);
  setHud('毎晩 野菜の鍋', '2週間後', 1);
  return S;
}
function sTariru(t, d) {    // でも、日本人は、そもそも野菜が足りているのか
  shot('wide', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d)));
  chr('k_think', { x: 860, y: 1500, h: 760, sy: breathe(t) });
  bub('tariru', 820, 720, t, 0.3);
  return S;
}
function sGoal(t, d) {      // 国のすすめる量は、1日350g
  shot('wide', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  veg(t, 0);
  setTop('国のすすめる野菜の量（1日）', Math.round(350 * easeOut(clamp((t - 0.2) / 1.2))) + 'g', fade(t, 0.2, d, 0.25), GREEN);
  setHud('健康日本21（第三次）', '目標', 1);
  return S;
}
function sAve(t, d) {       // 20歳以上の平均は、256.3g
  shot('wide', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  veg(t, 1);
  setHud('厚生労働省 国民健康・栄養調査', '2025年', 1);
  return S;
}
function sWoman(t, d) {     // 20代の女性は203.7g。350gに届いている人は、10.9%だけ
  shot('wide', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  veg(t + 1, 2);
  setHud('厚生労働省 国民健康・栄養調査', '2025年', 1);
  if (t > d * 0.5) setTop('20代の女性で 350gに届いている人', '10.9%', fade(t, d * 0.5, d, 0.25), RED);
  return S;
}
function sGap(t, d) {       // 平均でも、毎日 約94g 足りない
  shot('wide', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  veg(9, 2, easeOut(clamp((t - 0.2) / 0.8)));
  setTop('平均でも 毎日', '約94g 足りない', fade(t, 0.3, d, 0.25), RED);
  setHud('350g−256.3g', '単純計算', 1);
  return S;
}
function sKago(t, d) {      // 1か月後。会社員のスーパーのカゴに、白菜が丸ごと1玉入っている
  shot('store', t, d, 1.0, 1.05);
  chr('k_basket', { x: 560, y: 1880, h: 1250, clip: 1460, sy: breathe(t) });
  bub('ichigyoku', 560, 560, t, d * 0.4);
  setHud('毎晩 野菜の鍋', '1か月後', 1);
  return S;
}
function sKekka(t, d) {     // 結果：日本人の野菜は、毎日 約94g 足りていなかった
  shot('low1', t, d, 1.0, 1.06);
  chr(frames(t, ['k_eat1', 'k_eat2'], 0.25), Object.assign({ sy: breathe(t) }, SEAT));
  yuge(t);
  setTop('結果：日本人の野菜 毎日', '約94g 足りない', fade(t, 0.3, d, 0.25), GOLD);
  setHud('20歳以上の平均・単純計算', '2025年', 1);
  return S;
}
function sRaku(t, d) {      // 冬の鍋は、手抜きの晩ごはんじゃなく、足りない野菜を取り返す、いちばんラクな方法だった
  shot('wide', t, d, 1.0, 1.08);
  chr('k_happy', Object.assign({ sy: breathe(t) }, SEATW, { x: 680 }));
  hearts(t, clamp((t - d * 0.4) / 0.5) * 0.6, 540, 760);
  if (t > d * 0.5) bub('raku', 540, 700, t, d * 0.5);
  return S;
}
function sAsk(t, d) { shot('low1', t, d, 1.1, 1.12, 0, 0, 1, 1); chr('k_lean', Object.assign({ sy: breathe(t) }, SEAT)); yuge(t); return S; }

const NARR = {
  '弁当': 'べんとう', '持った': 'もった', '会社員': 'かいしゃいん', '鍋': 'なべ', '中': 'なか', '白菜': 'はくさい', '揺れる': 'ゆれる', '1日目': 'いちにちめ', '切って': 'きって', '入れる': 'いれる', '1週間後': 'いっしゅうかんご',
  '冷蔵庫': 'れいぞうこ', '野菜室': 'やさいしつ', '初めて': 'はじめて', '空': 'から', '2週間後': 'にしゅうかんご', '雑炊': 'ぞうすい', '毎晩': 'まいばん', '日本人': 'にほんじん', '野菜': 'やさい', '足りている': 'たりている',
  '国': 'くに', '量': 'りょう', '1日': 'いちにち', '350g': 'さんびゃくごじゅうグラム', '20歳以上': 'はたちいじょう', '平均': 'へいきん', '256.3g': 'にひゃくごじゅうろくてんさんグラム', '20代': 'にじゅうだい', '女性': 'じょせい',
  '203.7g': 'にひゃくさんてんななグラム', '届いている': 'とどいている', '人': 'ひと', '10.9%': 'じゅってんきゅうパーセント', '毎日': 'まいにち', '約94g': 'やく、きゅうじゅうよんグラム', '足りない': 'たりない', '1か月後': 'いっかげつご',
  '丸ごと': 'まるごと', '1玉': 'ひとたま', '入っている': 'はいっている', '結果：': '結果、', '結果': 'けっか', '足りていなかった': 'たりていなかった', '冬': 'ふゆ', '手抜き': 'てぬき', '晩ごはん': 'ばんごはん', '取り返す': 'とりかえす',
  '方法': 'ほうほう', '今週': 'こんしゅう', '何回': 'なんかい',
};
const P = planTimes([
  ['弁当を持った会社員がのけぞる。', (t, d) => sGutsu(t, 2 * d)],
  ['鍋の中で白菜が<br>ぐつぐつ揺れる。', (t, d) => sGutsu(t + d, 2 * d)],
  ['1日目。白菜とネギとキノコを、<br>切って入れるだけ。', sDay1],
  ['1週間後。冷蔵庫の野菜室が、<br>初めて空になる。', sWeek1],
  ['2週間後。シメの雑炊まで、<br>毎晩たどり着く。', sWeek2],
  ['でも、日本人は、そもそも<br>野菜が足りているのか。', sTariru],
  ['国のすすめる量は、1日350g。', sGoal],
  ['20歳以上の平均は、256.3g。', sAve],
  ['20代の女性は203.7g。', (t, d) => sWoman(t, 2 * d)],
  ['350gに届いている人は、<br>10.9%だけ。', (t, d) => sWoman(t + d, 2 * d)],
  ['平均でも、毎日<br>約94g 足りない。', sGap],
  ['1か月後。会社員の<br>スーパーのカゴに、', (t, d) => sKago(t, 2 * d)],
  ['白菜が丸ごと<br>1玉入っている。', (t, d) => sKago(t + d, 2 * d)],
  ['結果：日本人の野菜は、', (t, d) => sKekka(t, 2 * d)],
  ['毎日 約94g<br>足りていなかった。', (t, d) => sKekka(t + d, 2 * d)],
  ['冬の鍋は、<br>手抜きの晩ごはんじゃなく、', (t, d) => sRaku(t, 2 * d)],
  ['足りない野菜を取り返す、<br>いちばんラクな方法だった。', (t, d) => sRaku(t + d, 2 * d)],
  ['今週、鍋 何回した？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0828',
    v2: true,
    hookLine: '冬の夜、コンビニ弁当のフタを開けた瞬間、テーブルの真ん中に土鍋がドンと現れて湯気が上がる。',
    series: '人体の限界',
    hookType: 'H4',
    cat: '体・健康',
    title: 'もしも1か月、毎晩 野菜たっぷりの鍋にしたら？',
    titleHtml: 'もしも1か月、<br>毎晩 野菜たっぷりの<br>鍋に<br>したら？',
    mood: 'hopeful', seed: 828, hits: [TP, P.at(10, 0.3)], risers: [P.at(5)], impacts: [P.at(6, 0.5), P.at(9, 0.5), P.at(10, 0.5), P.at(14, 0.3)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(1, 0.2), 'bubble'], [P.at(5, 0.3), 'meter', 0.3]],
    narr: NARR,
    ask: '今週、鍋 何回した？',
    caption: 'もしも1か月、毎晩 野菜たっぷりの鍋にしたら？\n\n冬の夜、コンビニ弁当のフタを開けた瞬間、テーブルの真ん中に土鍋がドンと現れる。\n1日目。白菜とネギとキノコを、切って入れるだけ。\n1週間後。冷蔵庫の野菜室が、初めて空になる。\n2週間後。シメの雑炊まで、毎晩たどり着く。\n\n国のすすめる量は、1日350g（健康日本21）。\n20歳以上の平均は、256.3g（2025年 国民健康・栄養調査）。\n20代の女性は203.7g。350gに届いている人は、10.9%だけ。\n平均でも、毎日 約94g 足りない（単純計算）。\n\n結果：日本人の野菜は、毎日 約94g 足りていなかった。\n冬の鍋は、手抜きの晩ごはんじゃなく、足りない野菜を取り返す、いちばんラクな方法だった。\n\n毎晩コンビニ弁当の一人暮らしの友だちに送って。\n\n今週、鍋 何回した？ コメントで教えて。\n\n※約94g は 350g−256.3g の単純計算です。人物・商品は架空です\n出典：厚生労働省 令和7年国民健康・栄養調査結果の概要（野菜摂取量の平均値 20歳以上256.3g・20〜29歳女性203.7g・350g以上の者の割合 20〜29歳女性10.9%）、健康日本21（第三次）（目標 野菜摂取量の平均値350g）',
    hashtags: ['もしもラボ', 'もしも', '鍋', '野菜', '人体の限界'],
    endStats: [['国のすすめる野菜の量', '1日350g', '健康日本21'], ['20歳以上の平均', '256.3g', '2025年'], ['毎日 足りない', '約94g', '単純計算']],
    sources: '出典：厚生労働省 令和7年国民健康・栄養調査<br>健康日本21（第三次）<br>※人物・商品は架空です',
  },
}));
