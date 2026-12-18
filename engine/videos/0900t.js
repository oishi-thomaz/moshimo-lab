import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, chr, bob, breathe, pop, frames, makeGfx, $g, bub, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// テスト（2026/12/18 ゆうと：儲かる系の路線を一回テストで）：もしも新大阪→品川ののぞみが満席だったら、1本でいくら儲かる？
// 背景 engine/real/0900t/scenes.py（新幹線のホーム・満席の普通車）、人物 sprites.py（出張の会社員・旅行の女の人）
// 数字：通常期・おとなの正規の値段（指定席 14,720円・自由席 13,870円・グリーン車 19,590円）、1,323席の編成（自由席 1・2号車 165席・グリーン車 200席）
//       儲けは JR東海 2025年度（2026年3月期）連結の営業利益率 41.4% をあてはめた目安

const GOLD = '#ffd27a', BLUE = '#8ac4ff', GREEN = '#7ff0a0', GRAY = '#c8ccd6';
const DIR = '../assets/real0900t/';
const BG = ['platform', 'cabin'];
const SP = ['m_stand', 'm_walk1', 'm_walk2', 'm_walk3', 'm_walk4', 'm_wow', 'm_point', 'm_think', 'm_happy', 'm_back',
  'w_walk1', 'w_walk2', 'w_walk3', 'w_walk4', 'w_stand', 'w_wow'];

// 16両の席の内訳（号車ごとの定員。1・2号車＝自由席、8〜10号車＝グリーン車）
const CARS = [65, 100, 85, 100, 90, 100, 75, 68, 64, 68, 63, 100, 90, 100, 80, 75];
const KIND = i => (i < 2 ? 'free' : i >= 7 && i <= 9 ? 'green' : 'rsv');
const KCOL = { free: GRAY, rsv: BLUE, green: GREEN };

makeGfx({
  bubs: { manseki: ['満席！', '#2a1a00', '#ffd27a'], ikura: ['1本で いくら？', '#fff', '#3a5a8a'], uso: ['2,000万 超え!?', '#2a1a00', '#ffd27a'],
    keihi: ['経費は？', '#fff', '#464c5c'], kinko: ['走る 金庫', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .yen{position:absolute;left:50%;top:var(--yt,560px);transform:translateX(-50%);padding:18px 46px;border-radius:30px;background:rgba(14,16,22,.82);border:5px solid #ffd27a;
  color:#ffd27a;font:900 104px/1.1 "Noto Sans CJK JP",sans-serif;white-space:nowrap;opacity:0;box-shadow:0 18px 40px rgba(0,0,0,.45)}
#gfx .yen small{display:block;color:#fff;font-size:40px;text-align:center;margin-bottom:4px}
#gfx .map{position:absolute;left:60px;right:60px;top:380px;opacity:0;color:#fff;font-weight:900}
#gfx .map .ttl{text-align:center;font-size:54px;margin-bottom:18px;text-shadow:0 4px 12px rgba(0,0,0,.6)}
#gfx .map .cars{display:flex;gap:6px;height:150px;align-items:flex-end}
#gfx .map .car{flex:1;border-radius:12px;position:relative;box-shadow:0 8px 18px rgba(0,0,0,.35)}
#gfx .map .car em{position:absolute;left:0;right:0;bottom:-46px;text-align:center;font:900 26px sans-serif;font-style:normal;color:#fff}
#gfx .map .leg{display:flex;justify-content:center;gap:34px;margin-top:70px;font-size:38px}
#gfx .map .leg i{display:inline-block;width:34px;height:34px;border-radius:8px;margin-right:10px;vertical-align:-5px}
#gfx .calc{position:absolute;left:60px;right:60px;top:360px;opacity:0;color:#fff;font-weight:900}
#gfx .calc .row{display:flex;align-items:center;height:150px;margin-bottom:18px;padding:0 30px;border-radius:26px;background:rgba(14,16,22,.78);box-shadow:0 12px 28px rgba(0,0,0,.4);opacity:0}
#gfx .calc .k{width:210px;font-size:42px}
#gfx .calc .f{flex:1;font-size:31px;color:#dfe3ea;white-space:nowrap}
#gfx .calc .v{font-size:62px;text-align:right;min-width:290px}
#gfx .calc .sum{margin-top:10px;text-align:right;font-size:92px;color:#ffd27a;opacity:0;text-shadow:0 6px 18px rgba(0,0,0,.6)}
#gfx .calc .sum small{font-size:44px;color:#fff;margin-right:20px}
#gfx .pbar{position:absolute;left:80px;right:80px;top:420px;opacity:0;color:#fff;font-weight:900}
#gfx .pbar .lab{font-size:44px;margin:0 0 12px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .pbar .bar{position:relative;height:120px;border-radius:20px;background:rgba(255,255,255,.18);overflow:hidden;margin-bottom:50px;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .pbar .in{position:absolute;left:0;top:0;bottom:0;border-radius:20px}
#gfx .pbar .bar b{position:absolute;right:26px;top:22px;font-size:62px;text-shadow:0 3px 12px rgba(0,0,0,.6)}
`,
  html: `<div class="yen" id="yen"><small id="yenS">のぞみ1本の売上</small><span id="yenV">0円</span></div>
<div class="map" id="map"><div class="ttl" id="mapT">のぞみ1本 ＝ 1,323席</div><div class="cars">${CARS.map((n, i) =>
    `<div class="car" id="c${i}" style="height:${40 + n}px;background:${KCOL[KIND(i)]}"><em>${i + 1}</em></div>`).join('')}</div>
<div class="leg"><span><i style="background:${BLUE}"></i>指定席 958</span><span><i style="background:${GRAY}"></i>自由席 165</span><span><i style="background:${GREEN}"></i>グリーン 200</span></div></div>
<div class="calc" id="calc">${[['指定席', '958席 × 14,720円', '約1,410万円', BLUE], ['自由席', '165席 × 13,870円', '約229万円', GRAY], ['グリーン車', '200席 × 19,590円', '約392万円', GREEN]].map(([k, f, v, c], i) =>
    `<div class="row" id="cr${i}"><div class="k" style="color:${c}">${k}</div><div class="f">${f}</div><div class="v">${v}</div></div>`).join('')}
<div class="sum" id="csum"><small>合計</small>約2,031万円</div></div>
<div class="pbar" id="pbar"><div class="lab">売上（のぞみ1本）</div><div class="bar"><div class="in" id="pb0" style="background:#8ac4ff"></div><b>約2,031万円</b></div>
<div class="lab" id="pbL">儲け（売上の 41.4%）</div><div class="bar"><div class="in" id="pb1" style="background:#ffd27a"></div><b id="pbV">約841万円</b></div></div>`,
  ids: ['yen', 'map', 'calc', 'pbar'],
});
const comma = n => Math.round(n).toLocaleString('ja-JP');
function yen(t, t0, t1, to, label, from = 0, top = 560) {     // t0〜t1 で from → to まで数字が回る
  $g('yen').style.setProperty('--yt', top + 'px');
  $g('yen').style.opacity = fade(t, t0, 99, 0.2);
  $g('yenS').textContent = label;
  $g('yenV').textContent = comma(lerp(from, to, easeOut(clamp((t - t0) / (t1 - t0))))) + '円';
  $g('yen').style.transform = `translateX(-50%) scale(${0.85 + 0.15 * pop(t, t0, 0.35)})`;
}
function seatMap(t, hi, title) {     // hi＝光らせる席の種類（なければ全部）
  $g('map').style.opacity = fade(t, 0.05, 99, 0.25);
  $g('mapT').textContent = title || 'のぞみ1本 ＝ 1,323席';
  CARS.forEach((n, i) => {
    const e = $g('c' + i), u = easeOut(clamp((t - 0.1 - i * 0.04) / 0.35));
    e.style.transform = `scaleY(${u})`; e.style.transformOrigin = '50% 100%';
    e.style.opacity = !hi || KIND(i) === hi ? 1 : 0.25;
  });
}
function calc(t, n, sum = false, t0 = 0) {   // n 行目まで出す
  $g('calc').style.opacity = 1;
  for (let i = 0; i < 3; i++) {
    const e = $g('cr' + i); e.style.opacity = i < n - 1 ? 1 : i === n - 1 ? fade(t, t0, 99, 0.25) : 0;
    e.style.transform = i === n - 1 ? `translateX(${(1 - easeOut(clamp((t - t0) / 0.4))) * 60}px)` : 'none';
  }
  $g('csum').style.opacity = sum ? fade(t, t0 + 0.3, 99, 0.25) : 0;
}
function pbar(t, profit) {
  $g('pbar').style.opacity = fade(t, 0.05, 99, 0.25);
  $g('pb0').style.width = 100 * easeOut(clamp(t / 0.8)) + '%';
  $g('pb1').style.width = (profit ? 41.4 * easeOut(clamp((t - 0.4) / 0.9)) : 0) + '%';
  $g('pbL').style.opacity = profit ? 1 : 0.3; $g('pbV').style.opacity = profit && t > 1.1 ? 1 : 0;
}

// ---------- 置き場所（ホーム：右側の床。奥ほど上・小さく） ----------
const TP = 0.3;
const walkM = (t, t0, t1) => { const k = clamp((t - t0) / (t1 - t0)); return { x: lerp(920, 840, k), y: lerp(1500, 1880, k), h: lerp(720, 1080, k) }; };
const walkW = (t, t0, t1) => { const k = clamp((t - t0) / (t1 - t0)); return { x: lerp(700, 600, k), y: lerp(1440, 1760, k), h: lerp(600, 900, k) }; };
const MW = ['m_walk1', 'm_walk2', 'm_walk3', 'm_walk4'], WW = ['w_walk1', 'w_walk2', 'w_walk3', 'w_walk4'];
function shot0(t) {             // 満席ののぞみの横を歩く。売上の数字が回り出す
  shot('platform', t, 3.0, 1.0, 1.04, 0, -0.3);
  chr(frames(t, WW, 0.16), Object.assign({ lift: bob(t, 3, 5) }, walkW(t, -1, 5)));
  chr(frames(t + 0.08, MW, 0.16), Object.assign({ lift: bob(t, 3, 6) }, walkM(t, -1, 5)));
  if (t > TP) yen(t, TP, 2.9, 20308310, 'のぞみ1本の売上', 0, 800);
  return S;
}
function sPlat(t, d) {          // 新大阪のホーム。のぞみの窓という窓に、人の顔
  shot('platform', t, d, 1.04, 1.1, -0.3, -0.7, 0, 0);
  chr(frames(t, WW, 0.16), Object.assign({ lift: bob(t, 3, 5) }, walkW(t + 3, -1, 9)));
  chr('m_back', { x: 860, y: 1820, h: 1040, sy: breathe(t) });
  bub('manseki', 300, 900, t, d * 0.35);
  setHud('新大阪 → 品川', 'のぞみ', 1);
  return S;
}
function sMap(hi, title) {
  return (t, d) => {
    shot('platform', 0, 1, 1.06, 1.06, -0.5, -0.5, 0, 0, 0.35);
    seatMap(t, hi, title);
    setHud('16両編成（N700Sの初期の編成など）', '1,323席', 1);
    return S;
  };
}
function sFull(t, d) {          // 品川まで 1つ残らず埋まったら？（満席の車内）
  shot('cabin', t, d, 1.0, 1.06, 0, 0, 0.3, 0.1);
  chr('m_stand', { x: 560, y: 1960, h: 1050, sy: breathe(t), clip: 1920 });
  bub('ikura', 560, 820, t, d * 0.4);
  return S;
}
const sCalc = (n, sum = false) => (t, d) => {
  shot('cabin', 0, 1, 1.06, 1.06, 0, 0, 0.2, 0.2, 0.32);
  calc(t, n, sum, 0.1);
  setHud('通常期・おとな・正規の値段', '新大阪→品川', 1);
  return S;
};
function sTotal(t, d) {         // 全部足すと 約2,031万円
  shot('platform', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.8);
  yen(t, 0.1, d * 0.6, 20308310, 'のぞみ1本の売上（満席）');
  chr(t < d * 0.5 ? 'm_stand' : 'm_wow', { x: 760, y: 1860, h: 1040, sy: breathe(t) });
  if (t > d * 0.5) bub('uso', 760, 760, t, d * 0.5);
  return S;
}
function sMin(t, d) {           // 1分で約15万円
  shot('cabin', t, d, 1.02, 1.08, 0, 0, 0.3, 0.1, 0.75);
  yen(t, 0.1, d * 0.8, 151554, '1分ごとに（2時間14分で割る）');
  setHud('新大阪→品川', '約2時間14分', 1);
  return S;
}
function sThink(t, d) {         // でも、これは売上
  shot('platform', t, d, 1.05, 1.08, -0.4, -0.4, 0, 0, lerp(1, 0.65, clamp(t / d)));
  chr('m_think', { x: 700, y: 1860, h: 1040, sy: breathe(t) });
  bub('keihi', 700, 760, t, d * 0.3);
  return S;
}
const sProfit = (profit, top) => (t, d) => {
  shot('platform', 0, 1, 1.06, 1.06, -0.5, -0.5, 0, 0, 0.3);
  pbar(t, profit);
  setHud('JR東海 2025年度（連結）の営業利益率', '41.4%', 1);
  if (top) setTop('のぞみ1本の儲け（目安）', '約841万円', fade(t, 1.0, d, 0.25), GOLD);
  return S;
};
function sReal(t, d) {          // 実際は割引のきっぷや空いている席もある
  shot('cabin', t, d, 1.0, 1.04, 0, 0, 0.2, 0.2, 0.7);
  chr('w_stand', { x: 540, y: 1960, h: 1040, sy: breathe(t), clip: 1920 });
  setHud('この動画は 満席・正規の値段で計算', 'もしも', 1);
  return S;
}
const sYear = (val, lab) => (t, d) => {
  shot('platform', t, d, 1.0, 1.04, 0, -0.3, 0, 0, 0.55);
  setTop(lab, val, fade(t, 0.2, d, 0.25), GOLD);
  setHud('JR東海 2025年度の運輸収入', '1兆5,853億円', 1);
  return S;
};
function sKekka(t, d) {
  shot('cabin', t, d, 1.0, 1.05, 0, 0, 0.25, 0.1);
  setTop('売上 約2,031万円のうち 儲け（目安）', '約841万円', fade(t, 0.2, d, 0.25), GOLD);
  chr('m_happy', { x: 560, y: 1960, h: 1050, sy: breathe(t), clip: 1920 });
  return S;
}
function sTwist(t, d) {
  shot('platform', t, d, 1.02, 1.08, -0.2, -0.6, 0, 0);
  chr('m_point', { x: 760, y: 1860, h: 1040, sy: breathe(t), flip: true });
  bub('kinko', 330, 860, t, d * 0.35);
  return S;
}
function sAsk(t, d) {           // 冒頭に似せる
  shot('platform', t, d, 1.0, 1.04, 0, -0.3);
  chr(frames(t, WW, 0.16), Object.assign({ lift: bob(t, 3, 5) }, walkW(t, -1, 6)));
  chr(frames(t + 0.08, MW, 0.16), Object.assign({ lift: bob(t, 3, 6) }, walkM(t, -1, 6)));
  return S;
}

const NARR = {
  '新大阪': 'しんおおさか', '品川': 'しながわ', '窓': 'まど', '人': 'ひと', '顔': 'かお', '1本': 'いっぽん', '席': 'せき', '全部': 'ぜんぶ', '1,323席': 'せんさんびゃくにじゅうさんせき',
  '1つ': 'ひとつ', '残らず': 'のこらず', '埋まったら': 'うまったら', '普通車': 'ふつうしゃ', '指定席': 'していせき', '958席': 'きゅうひゃくごじゅうはっせき', '1席': 'ひとせき',
  '14,720円': 'いちまんよんせんななひゃくにじゅうえん', '約1,410万円': 'やくせんよんひゃくじゅうまんえん', '自由席': 'じゆうせき', '165席': 'ひゃくろくじゅうごせき',
  '13,870円': 'いちまんさんぜんはっぴゃくななじゅうえん', '約229万円': 'やくにひゃくにじゅうきゅうまんえん', 'グリーン車': 'グリーンしゃ', '200席': 'にひゃくせき',
  '19,590円': 'いちまんきゅうせんごひゃくきゅうじゅうえん', '約392万円': 'やくさんびゃくきゅうじゅうにまんえん', '足す': 'たす', '売上': 'うりあげ', '約2,031万円': 'やくにせんさんじゅういちまんえん',
  '約2時間14分': 'やくにじかんじゅうよんぷん', '1分': 'いっぷん', '約15万円': 'やくじゅうごまんえん', '入る': 'はいる', '計算': 'けいさん', '儲け': 'もうけ', '経費': 'けいひ', '引いた': 'ひいた', '残り': 'のこり',
  'JR東海': 'ジェイアールとうかい', '2025年度': 'にせんにじゅうごねんど', '41.4%': 'よんじゅういってんよんパーセント', '営業利益': 'えいぎょうりえき', '残った': 'のこった', '同じ': 'おなじ', '割合': 'わりあい',
  '約841万円': 'やくはっぴゃくよんじゅういちまんえん', '実際': 'じっさい', '割引': 'わりびき', '空いている': 'あいている', '運輸収入': 'うんゆしゅうにゅう', '1年': 'いちねん',
  '1兆5,853億円': 'いっちょうごせんはっぴゃくごじゅうさんおくえん', '1日': 'いちにち', '約43億円': 'やくよんじゅうさんおくえん', '結果：': '結果、', '結果': 'けっか', '満席': 'まんせき',
  '白い': 'しろい', '車体': 'しゃたい', '1分ごと': 'いっぷんごと', '15万円': 'じゅうごまんえん', '運ぶ': 'はこぶ', '走る': 'はしる', '金庫': 'きんこ', '派': 'は',
};
const P = planTimes([
  ['新大阪のホーム。のぞみの<br>窓という窓に、人の顔。', sPlat],
  ['のぞみ1本の席は、<br>全部で 1,323席。', sMap(null)],
  ['この席が 品川まで、<br>1つ残らず埋まったら？', sFull],
  ['いちばん多い 普通車の指定席は、<br>958席。', sMap('rsv', '指定席 958席')],
  ['1席 14,720円で、<br>約1,410万円。', sCalc(1)],
  ['自由席は 165席。<br>1席 13,870円で、約229万円。', sCalc(2)],
  ['グリーン車は 200席。<br>1席 19,590円で、約392万円。', sCalc(3)],
  ['全部足すと、のぞみ1本の売上は<br>約2,031万円。', sTotal],
  ['品川までは 約2時間14分。<br>1分で 約15万円が入る計算。', sMin],
  ['でも、これは売上。儲けは<br>ここから経費を引いた残り。', sThink],
  ['JR東海は 2025年度、売上の<br>41.4%が 営業利益として残った。', sProfit(false)],
  ['同じ割合なら、<br>のぞみ1本の儲けは 約841万円。', sProfit(true, true)],
  ['ただ実際は、割引のきっぷや<br>空いている席もある。', sReal],
  ['それでも JR東海の運輸収入は、<br>1年で 1兆5,853億円。', sYear('1兆5,853億円', 'JR東海の運輸収入（1年）')],
  ['1日にならすと、<br>約43億円。', sYear('約43億円', '1日あたり')],
  ['結果：満席ののぞみ1本で、<br>儲けは 約841万円。', sKekka],
  ['あの白い車体は、1分ごとに<br>15万円を運ぶ、走る金庫だった。', sTwist],
  ['あなたは 指定席派？<br>自由席派？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0900t',
    v2: true,
    hookLine: '新大阪のホーム。満席ののぞみの横で、売上の数字が回り出す。',
    series: 'お金のもしも',
    hookType: 'H2',
    cat: 'お金・経済',
    title: 'もしも新大阪→品川ののぞみが満席だったら、1本でいくら儲かる？',
    titleHtml: 'もしも のぞみが<br>満席だったら<br>1本でいくら儲かる？',
    mood: 'hopeful', seed: 900, hits: [TP, P.at(7, 0.3)], risers: [P.at(3)], impacts: [P.at(7, 0.6), P.at(11, 1.0), P.at(15, 0.4)],
    sfx: [[0.05, 'whoosh'], [TP, 'meter', 0.4], [P.at(7, 0.2), 'meter', 0.4], [P.at(8, 0.2), 'meter', 0.3]],
    narr: NARR,
    ask: 'あなたは指定席派？自由席派？',
    caption: 'もしも新大阪→品川ののぞみが満席だったら、1本でいくら儲かる？\n\n新大阪のホーム。のぞみの窓という窓に、人の顔。\nのぞみ1本の席は、全部で1,323席。\nいちばん多い普通車の指定席は958席。1席14,720円で約1,410万円。\n自由席は165席。1席13,870円で約229万円。\nグリーン車は200席。1席19,590円で約392万円。\n全部足すと、のぞみ1本の売上は約2,031万円。品川までは約2時間14分なので、1分で約15万円。\n\nでも、これは売上。JR東海は2025年度、売上の41.4%が営業利益として残った。\n同じ割合なら、のぞみ1本の儲けは約841万円。\nただ実際は、割引のきっぷや空いている席もある。それでもJR東海の運輸収入は1年で1兆5,853億円、1日にならすと約43億円。\n\n結果：満席ののぞみ1本で、儲けは約841万円（売上 約2,031万円）。\nあの白い車体は、1分ごとに15万円を運ぶ、走る金庫だった。\n\n新幹線で出張が多い友だちに送って。\n\nあなたは指定席派？自由席派？ コメントで教えて。\n\n※もしもの話です。通常期・おとな・正規の値段で、全員が新大阪から品川まで乗った場合の計算です。1,323席はN700Sの初期の編成などの定員で、新しい編成は個室などで少し違います。儲けは会社全体の営業利益率をあてはめた目安です。人物は架空です\n出典：JR東海 N700S（編成定員1,323人）／のぞみの料金（新大阪→品川 指定席14,720円・自由席13,870円・グリーン車19,590円、通常期）／JR東海・JR西日本 2026年5月21日発表（のぞみの自由席は1・2号車）／JR東海 2026年3月期決算（営業収益2兆62億円・営業利益8,301億円）／JR東海 2026年3月期決算説明会（2025年度の運輸収入1兆5,853億円）',
    hashtags: ['もしもラボ', 'もしも', '新幹線', 'のぞみ', 'お金のもしも'],
    endStats: [['のぞみ1本の売上', '約2,031万円', '満席・新大阪→品川'], ['儲けの目安', '約841万円', '営業利益率 41.4%'], ['1分あたり', '約15万円', '約2時間14分']],
    sources: '出典：JR東海（編成定員・決算）／のぞみの料金（通常期）<br>※満席・正規の値段の計算。儲けは目安。人物は架空です',
  },
}));
