import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, chr, bob, breathe, pop, hop, shake, frames, makeGfx, $g, bub, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも日本中のスマホが、24時間止まったら？（台本 S240・リアル版）
// 背景 engine/real/0822/scenes.py（朝の駅の改札・ビルの谷間の歩道・コンビニのレジ・夜の家）、人物 sprites.py

const GOLD = '#ffd27a', RED = '#ff5a5a', BLUE = '#8fc8ff';
const DIR = '../assets/real0822/';
const BG = ['gate', 'street', 'storeF', 'dinN'];
const PPL = ['a', 'b', 'c', 'd'];
const SP = [...PPL.flatMap(p => ['_stand', '_off', '_tap', '_on', '_look'].map(s => p + s)), 'c_pocket1', 'c_pocket2', 'a_think', 'a_sweat'];

makeGfx({
  bubs: { ee: ['えっ、開かない', '#fff', '#d01c28'], doko: ['どこにいるの？', '#fff', '#464c5c'], saifu: ['財布…ない', '#fff', '#d01c28'],
    bango: ['母の番号…何番？', '#fff', '#464c5c'], honto: ['本当に 起きかけた', '#2a1a00', '#ffd27a'], pirori: ['ピロリン♪', '#0a2a4a', '#8fc8ff'], chikara: ['スマホなしで 過ごす力', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .clock{position:absolute;left:0;right:0;top:420px;text-align:center;color:#fff;font-size:150px;font-weight:900;opacity:0;text-shadow:0 8px 30px rgba(0,0,0,.6);font-variant-numeric:tabular-nums}
#gfx .clock small{display:block;font-size:46px;color:#ffd27a;margin-top:8px}
#gfx .crowd{position:absolute;left:60px;right:60px;top:300px;display:grid;grid-template-columns:repeat(14,1fr);gap:12px 8px;opacity:0}
#gfx .crowd .w{height:64px;position:relative}
#gfx .crowd .w:before{content:"";position:absolute;left:50%;top:0;width:24px;height:24px;margin-left:-12px;border-radius:7px;background:#f1c9a5}
#gfx .crowd .w:after{content:"";position:absolute;left:50%;top:28px;width:34px;height:34px;margin-left:-17px;border-radius:7px;background:var(--c)}
#gfx .homes{position:absolute;left:110px;right:110px;top:330px;display:grid;grid-template-columns:repeat(10,1fr);gap:18px;opacity:0}
#gfx .homes .h{height:66px;border-radius:8px 8px 4px 4px;background:#5a6070;position:relative}
#gfx .homes .h.on{background:#5aa8ff}
#gfx .homes .h:before{content:"";position:absolute;left:-6px;right:-6px;top:-22px;border-left:44px solid transparent;border-right:44px solid transparent;border-bottom:24px solid #3a3f4c;width:0;margin:0 auto}
#gfx .homes .h.on:before{border-bottom-color:#2a78d0}
`,
  html: `<div class="clock" id="clock"><span id="clockv">0:00</span><small>通信障害が続いた時間（2022年7月）</small></div><div class="crowd" id="crowd"></div><div class="homes" id="homes"></div>`,
  ids: ['clock', 'crowd', 'homes'],
});
const CROWD = []; for (let i = 0; i < 112; i++) { const d = document.createElement('div'); d.className = 'w'; d.style.setProperty('--c', '#7a7f8c'); $g('crowd').appendChild(d); CROWD.push(d); }
const HOMES = []; for (let i = 0; i < 100; i++) { const d = document.createElement('div'); d.className = 'h'; $g('homes').appendChild(d); HOMES.push(d); }

// ---------- 改札の人たち（奥＝改札の前、手前＝並んだ列） ----------
const TP = 0.35;
const GATE = [['a', 300, 1335, 600], ['b', 560, 1335, 570], ['d', 810, 1335, 610], ['c', 140, 1640, 840], ['b', 950, 1680, 860]];
function gatePeople(t, mode) { // mode：tap（かざす）/ off（止まって固まる）/ on（鳴りだして喜ぶ）
  GATE.forEach(([p, x, y, h], i) => {
    const front = i < 3;
    let n = p + '_stand';
    if (mode === 'tap') n = front ? p + '_tap' : p + '_off';
    if (mode === 'off') n = front ? p + '_off' : (i % 2 ? p + '_look' : p + '_off');
    if (mode === 'on') n = p + '_on';
    const o = { x, y, h, sy: breathe(t + i * 0.3) };
    if (mode === 'on') Object.assign(o, hop(t, 0.1 + i * 0.12, 0.4, 30));
    if (mode === 'off') o.x = x + shake(t + i, 1.5);
    chr(n, o);
  });
}
function shot0(t) {
  shot('gate', t, 3.2, 1.0, 1.03, 0, 0, 0, 0.05);
  gatePeople(t, t < TP ? 'tap' : 'off');
  el.flash.style.opacity = t > TP && t < TP + 0.08 ? 0.35 : 0;
  return S;
}
function sGyoretsu(t, d) {  // 改札の前で、スマホをかざした人が次々に止まり、行列ができる
  shot('gate', t, d, 1.03, 1.08, 0, 0, 0.05, 0.1);
  gatePeople(t, 'off');
  bub('ee', 560, 760, t, 0.3);
  return S;
}
function sMachi(t, d) {     // 1時間後。待ち合わせの相手が、どこにいるか分からない
  shot('street', t, d, 1.0, 1.06, 0, 0, 0, 0.05);
  chr(frames(t, ['b_look', 'b_off'], 0.8), { x: 540, y: 1560, h: 1000, sy: breathe(t) });
  bub('doko', 560, 640, t, 0.4);
  setHud('スマホが止まって', '1時間後', 1);
  return S;
}
function sReji(t, d) {      // 6時間後。レジで、財布を持っていない若者が立ちつくす
  shot('storeF', t, d, 1.0, 1.05, 0, 0, 0, 0.05);
  chr(frames(t, ['c_pocket1', 'c_pocket2'], 0.18), { x: 560, y: 1980, h: 1400, clip: 1460, sy: breathe(t) });
  bub('saifu', 560, 560, t, 0.5);
  setHud('スマホが止まって', '6時間後', 1);
  return S;
}
function sBango(t, d) {     // 12時間後。家族の電話番号を、1つも覚えていないと気づく
  shot('dinN', t, d, 1.0, 1.06, 0, 0.1, 0, 0.05);
  chr(t < d * 0.5 ? 'a_think' : 'a_sweat', { x: 760, y: 1500, h: 780, sy: breathe(t) });
  bub('bango', 700, 700, t, 0.4);
  setHud('スマホが止まって', '12時間後', 1);
  return S;
}
function sHonto(t, d) {     // でも、これは一度、本当に起きかけている
  shot('gate', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.5, clamp(t / d)));
  gatePeople(t, 'off');
  bub('honto', 540, 700, t, 0.4);
  return S;
}
function sClock(t, d) {     // 2022年7月、大手携帯会社1社の通信障害は、61時間25分続いた
  shot('gate', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  const e = $g('clock'); e.style.opacity = fade(t, 0.1, 99, 0.25);
  const m = Math.round((61 * 60 + 25) * easeOut(clamp((t - 0.3) / (d * 0.6))));
  $g('clockv').textContent = Math.floor(m / 60) + '時間' + String(m % 60).padStart(2, '0') + '分';
  setHud('大手携帯会社1社', '2022年7月', 1);
  return S;
}
function sEikyo(t, d) {     // 影響は、電話だけで約2,278万人
  shot('gate', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  $g('crowd').style.opacity = 1;
  const n = Math.round(112 * clamp((t - 0.2) / (d * 0.6)));
  CROWD.forEach((e, i) => { e.style.setProperty('--c', i < n ? RED : '#7a7f8c'); });
  setTop('電話がつながらなかった人（推計）', '約' + Math.round(2278 * easeOut(clamp((t - 0.3) / (d * 0.6)))).toLocaleString() + '万人', fade(t, 0.3, d, 0.25), RED);
  setHud('総務省', '2022年7月', 1);
  return S;
}
function sSetai(t, d) {     // いま、スマホがある家は91.8%。テレビがある家より多い
  shot('dinN', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  $g('homes').style.opacity = 1;
  const n = Math.round(92 * clamp((t - 0.2) / (d * 0.5)));
  HOMES.forEach((e, i) => e.classList.toggle('on', i < n));
  setTop('スマホがある家（2025年）', (91.8 * easeOut(clamp((t - 0.3) / (d * 0.5)))).toFixed(1) + '%', fade(t, 0.3, d, 0.25), BLUE);
  setHud('総務省 通信利用動向調査', 'テレビより多い', 1);
  return S;
}
function sIssha(t, d) {     // 1社が止まっただけで、2,000万人以上が困っていた
  shot('gate', t, d, 1.0, 1.04, 0, 0, 0, 0, 0.75);
  gatePeople(t, 'off');
  setTop('1社が止まっただけで', '2,000万人以上', fade(t, 0.3, d, 0.25), RED);
  return S;
}
function sNaru(t, d) {      // 24時間後。電波が戻った瞬間、日本中のスマホが一斉に鳴りだす
  shot('gate', t, d, 1.0, 1.05, 0, 0, 0, 0.05);
  const k = t > d * 0.3;
  gatePeople(t - d * 0.3, k ? 'on' : 'off');
  if (k) bub('pirori', 540, 640, t, d * 0.3);
  el.flash.style.opacity = t > d * 0.3 && t < d * 0.3 + 0.08 ? 0.3 : 0;
  setHud('スマホが止まって', '24時間後', 1);
  return S;
}
function sKekka(t, d) {     // 結果：スマホが止まって困ったのは、連絡より先に、財布と地図と家族の番号だった
  const part = Math.floor(clamp(t / d) * 3);
  if (part === 0) { shot('storeF', t, d / 3, 1.0, 1.04); chr('c_pocket2', { x: 560, y: 1980, h: 1400, clip: 1460 }); }
  else if (part === 1) { shot('street', t - d / 3, d / 3, 1.0, 1.04); chr('b_look', { x: 540, y: 1560, h: 1000 }); }
  else { shot('dinN', t - 2 * d / 3, d / 3, 1.0, 1.04); chr('a_sweat', { x: 760, y: 1500, h: 780 }); }
  setTop('結果：困ったのは', ['財布', '財布と地図', '財布と地図と番号'][part], fade(t, 0.3, d, 0.25), GOLD);
  return S;
}
function sChikara(t, d) {   // なくしたのは電波じゃなく、スマホなしで1日を過ごす力のほうだった
  shot('gate', t, d, 1.04, 1.1, 0, 0, 0.05, 0.1);
  gatePeople(t, 'off');
  if (t > d * 0.45) bub('chikara', 540, 700, t, d * 0.45);
  return S;
}
function sAsk(t, d) { shot('dinN', t, d, 1.0, 1.03); chr('a_think', { x: 760, y: 1500, h: 780, sy: breathe(t) }); return S; }

const NARR = {
  '改札': 'かいさつ', '前': 'まえ', '人': 'ひと', '次々': 'つぎつぎ', '止まり': 'とまり', '行列': 'ぎょうれつ', '1時間後': 'いちじかんご', '待ち合わせ': 'まちあわせ', '相手': 'あいて', '分からない': 'わからない',
  '6時間後': 'ろくじかんご', '財布': 'さいふ', '持っていない': 'もっていない', '若者': 'わかもの', '立ちつくす': 'たちつくす', '12時間後': 'じゅうにじかんご', '家族': 'かぞく', '電話番号': 'でんわばんごう', '1つも': 'ひとつも',
  '覚えていない': 'おぼえていない', '気づく': 'きづく', '一度': 'いちど', '本当に': 'ほんとうに', '起きかけている': 'おきかけている', '2022年7月': 'にせんにじゅうにねん、しちがつ', '大手': 'おおて', '携帯会社': 'けいたいがいしゃ', '1社': 'いっしゃ',
  '通信障害': 'つうしんしょうがい', '61時間25分': 'ろくじゅういちじかん、にじゅうごふん', '続いた': 'つづいた', '影響': 'えいきょう', '電話': 'でんわ', '約2,278万人': 'やく、にせんにひゃくななじゅうはちまんにん',
  '家': 'いえ', '91.8%': 'きゅうじゅういってんはちパーセント', '多い': 'おおい', '2,000万人以上': 'にせんまんにんいじょう', '困っていた': 'こまっていた', '24時間後': 'にじゅうよじかんご', '電波': 'でんぱ', '戻った': 'もどった',
  '瞬間': 'しゅんかん', '日本中': 'にほんじゅう', '一斉に': 'いっせいに', '鳴りだす': 'なりだす', '結果：': '結果、', '結果': 'けっか', '止まって': 'とまって', '困った': 'こまった', '連絡': 'れんらく', '先': 'さき', '地図': 'ちず',
  '番号': 'ばんごう', '1日': 'いちにち', '過ごす': 'すごす', '力': 'ちから', '何人ぶん': 'なんにんぶん', '言える': 'いえる',
};
const P = planTimes([
  ['改札の前で、スマホを<br>かざした人が次々に止まり、', (t, d) => sGyoretsu(t, 2 * d)],
  ['行列ができる。', (t, d) => sGyoretsu(t + d, 2 * d)],
  ['1時間後。待ち合わせの相手が、<br>どこにいるか分からない。', sMachi],
  ['6時間後。レジで、財布を<br>持っていない若者が立ちつくす。', sReji],
  ['12時間後。家族の電話番号を、<br>1つも覚えていないと気づく。', sBango],
  ['でも、これは一度、<br>本当に起きかけている。', sHonto],
  ['2022年7月、大手携帯会社<br>1社の通信障害は、', (t, d) => sClock(t, 2 * d)],
  ['61時間25分続いた。', (t, d) => sClock(t + d, 2 * d)],
  ['影響は、電話だけで<br>約2,278万人（推計）。', sEikyo],
  ['いま、スマホがある家は91.8%。<br>テレビがある家より多い。', sSetai],
  ['1社が止まっただけで、<br>2,000万人以上が困っていた。', sIssha],
  ['24時間後。電波が戻った瞬間、', (t, d) => sNaru(t, 2 * d)],
  ['日本中のスマホが<br>一斉に鳴りだす。', (t, d) => sNaru(t + d, 2 * d)],
  ['結果：スマホが止まって<br>困ったのは、連絡より先に、', (t, d) => sKekka(t, 2 * d)],
  ['財布と地図と<br>家族の番号だった。', (t, d) => sKekka(t + d, 2 * d)],
  ['なくしたのは電波じゃなく、', (t, d) => sChikara(t, 2 * d)],
  ['スマホなしで1日を<br>過ごす力のほうだった。', (t, d) => sChikara(t + d, 2 * d)],
  ['家族の電話番号、<br>何人ぶん言える？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0822',
    v2: true,
    hookLine: '朝の駅のホームで、全員のスマホの画面が一斉にフッと真っ暗になる。',
    series: '社会の消えたら',
    hookType: 'H2',
    cat: '社会',
    title: 'もしも日本中のスマホが、24時間止まったら？',
    titleHtml: 'もしも<br>日本中のスマホが、<br>24時間<br>止まったら？',
    mood: 'tension', seed: 822, hits: [TP, P.at(7, 0.2)], risers: [P.at(5)], impacts: [P.at(7, 0.5), P.at(8, 1.0), P.at(14, 0.3)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(0, 0.3), 'alarm'], [P.at(5, 0.3), 'meter', 0.5], [P.at(11, 1.0), 'bubble']],
    narr: NARR,
    ask: '家族の電話番号、何人ぶん言える？',
    caption: 'もしも日本中のスマホが、24時間止まったら？\n\n朝の駅で、全員のスマホの画面が一斉に真っ暗になる。\n改札の前で、スマホをかざした人が次々に止まり、行列ができる。\n1時間後。待ち合わせの相手が、どこにいるか分からない。\n6時間後。レジで、財布を持っていない若者が立ちつくす。\n12時間後。家族の電話番号を、1つも覚えていないと気づく。\n\nでも、これは一度、本当に起きかけている。\n2022年7月、大手携帯会社1社の通信障害は、61時間25分続いた。影響は、電話だけで約2,278万人（推計）。\nいま、スマホがある家は91.8%。テレビがある家より多い（2025年）。\n\n結果：スマホが止まって困ったのは、連絡より先に、財布と地図と家族の番号だった。\nなくしたのは電波じゃなく、スマホなしで1日を過ごす力のほうだった。\n\n家族の番号を1つも言えない人に送って。\n\n家族の電話番号、何人ぶん言える？ コメントで教えて。\n\n※もしもの話です。人物・会社は架空です\n出典：総務省 相次ぐ電気通信事故への対応について（2022年7月2日〜4日の通信障害 継続61時間25分・音声約2,278万人・データ通信765万人以上 いずれも推計）、総務省 令和7年通信利用動向調査（スマートフォンを保有する世帯 91.8%）',
    hashtags: ['もしもラボ', 'もしも', 'スマホ', '通信障害', '防災'],
    endStats: [['通信障害が続いた時間（2022年）', '61時間25分', '大手携帯会社1社'], ['電話がつながらなかった人', '約2,278万人', '推計・総務省'], ['スマホがある家（2025年）', '91.8%', 'テレビより多い']],
    sources: '出典：総務省 相次ぐ電気通信事故への対応について<br>総務省 令和7年通信利用動向調査<br>※人物・会社は架空です',
  },
}));
