import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも1か月、毎朝 同じ時間に起きたら？（台本 S248・リアル版）
// 背景 engine/real/0833/scenes.py（土曜の昼の寝室・朝7時の寝室・日曜の夜・月曜の朝の改札）、人物 sprites.py（寝ぐせのパジャマ・スーツ）

const GOLD = '#ffd27a', RED = '#ff8a7a', GREEN = '#7ff0a0';
const DIR = '../assets/real0833/';
const BG = ['noon', 'morning', 'night', 'gate'];
const SP = ['m_stand', 'm_sleep', 'm_jump', 'm_heavy', 'm_yawn', 'm_stretch', 'm_think', 'prop_pillows', 's_stand', 's_happy', 's_walk1', 's_walk2', 's_walk3', 's_walk4'];

// 1週間の寝る時間の帯（0時＝左はし。[寝る, 起きる]）
const IRR = [[1.5, 11.5], [0.5, 7], [3, 12.5], [0.2, 6.8], [2, 9.5], [4, 13], [1, 7.2]];
const REG = [[23.5, 31], [23.5, 31], [23.5, 31], [23.5, 31], [23.5, 31], [23.5, 31], [23.5, 31]];
const rows = (id, data, col) => data.map((r, i) => `<div class="day"><span>${'月火水木金土日'[i]}</span><i id="${id}${i}" style="background:${col}"></i></div>`).join('');
makeGfx({
  bubs: { guru: ['グルン', '#2a1a00', '#ffd27a'], pecha: ['ぺしゃんこ', '#fff', '#3a5a8a'], namari: ['体が 重い…', '#fff', '#464c5c'], sunnari: ['すんなり 眠い', '#2a1a00', '#ffd27a'],
    darukunai: ['だるくない！', '#2a1a00', '#ffd27a'], nani: ['そろえるだけで？', '#fff', '#464c5c'], maiasa: ['毎朝 同じ時間', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .clock{position:absolute;left:300px;top:760px;width:320px;height:320px;margin-left:-160px;opacity:0}
#gfx .sched{position:absolute;left:70px;right:70px;top:250px;opacity:0;color:#fff;font-weight:900}
#gfx .sched h3{margin:0 0 10px;font-size:42px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .sched .day{position:relative;height:34px;margin-bottom:6px;background:rgba(255,255,255,.12);border-radius:10px}
#gfx .sched .day span{position:absolute;left:-2px;top:0;font-size:26px;line-height:34px;width:40px;text-align:center}
#gfx .sched .day i{position:absolute;top:5px;height:24px;border-radius:12px}
#gfx .sched .blk{margin-bottom:22px}
#gfx .risk{position:absolute;left:80px;right:80px;top:340px;opacity:0;color:#fff;font-weight:900}
#gfx .risk .lab{font-size:44px;text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .risk .bar{position:relative;height:96px;margin:14px 0 40px;border-radius:0 20px 20px 0;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .risk .band{position:absolute;top:0;bottom:0;background:repeating-linear-gradient(45deg,rgba(255,255,255,.45) 0 12px,rgba(255,255,255,.15) 12px 24px);border-radius:0 20px 20px 0}
#gfx .risk .v{position:absolute;right:-10px;top:12px;transform:translateX(100%);font-size:62px;white-space:nowrap;text-shadow:0 3px 12px rgba(0,0,0,.6)}
#gfx .vs{position:absolute;left:60px;right:60px;top:380px;display:flex;justify-content:space-around;align-items:flex-end;opacity:0;color:#fff;font-weight:900;text-align:center}
#gfx .vs div{border-radius:30px;padding:30px 20px;background:rgba(0,0,0,.45);text-shadow:0 3px 10px rgba(0,0,0,.6)}
#gfx .vs .a{font-size:44px;width:330px}
#gfx .vs .b{font-size:64px;width:420px;background:rgba(160,120,20,.8);box-shadow:0 0 40px rgba(255,210,122,.6)}
`,
  html: `<svg class="clock" id="clock" viewBox="0 0 200 200"><circle cx="100" cy="108" r="80" fill="#fff" stroke="#e24a3a" stroke-width="12"/>
<circle cx="52" cy="30" r="20" fill="#e24a3a"/><circle cx="148" cy="30" r="20" fill="#e24a3a"/>
${[...Array(12)].map((_, i) => `<rect x="98" y="34" width="4" height="12" fill="#333" transform="rotate(${i * 30} 100 108)"/>`).join('')}
<rect id="hh" x="96" y="62" width="8" height="48" rx="4" fill="#222"/><rect id="mh" x="98" y="40" width="4" height="70" rx="2" fill="#555"/><circle cx="100" cy="108" r="7" fill="#e24a3a"/></svg>
<div class="sched" id="sched"><div class="blk" id="blkA"><h3>いちばん バラバラな人</h3>${rows('ia', IRR, '#ff8a7a')}</div>
<div class="blk" id="blkB"><h3>規則正しい人</h3>${rows('ib', REG, '#7ff0a0')}</div></div>
<div class="risk" id="risk"><div class="lab">寝る・起きる時間が いちばんバラバラな人</div><div class="bar" style="width:640px;background:#ff8a7a"></div>
<div class="lab">規則正しい人</div><div class="bar" id="rb" style="width:640px;background:#7ff0a0"><div class="band" id="rband"></div><div class="v" id="rv"></div></div></div>
<div class="vs" id="vs"><div class="a">睡眠の 長さ</div><div class="b">規則正しさ<br><span style="font-size:40px">より強い 手がかり</span></div></div>`,
  ids: ['clock', 'sched', 'risk', 'vs'],
});
function clock(t, a0, a1, k) {   // 時計の針（時は 0〜12）
  $g('clock').style.opacity = 1;
  const h = lerp(a0, a1, k);
  $g('hh').setAttribute('transform', `rotate(${h * 30} 100 108)`); $g('mh').setAttribute('transform', `rotate(${h * 360} 100 108)`);
}
function sched(t, showB) {
  $g('sched').style.opacity = fade(t, 0.05, 99, 0.25);
  const W = 860, X = h => 40 + (((h - 18) % 24) + 24) % 24 / 24 * (W - 40);
  const place = (id, data, t0) => data.forEach(([a, b], i) => {
    const e = $g(id + i), u = easeOut(clamp((t - t0 - i * 0.06) / 0.4)); const x0 = X(a), len = (b - a) / 24 * (W - 40);
    e.style.left = x0 + 'px'; e.style.width = Math.min(len, W - x0) * u + 'px';
  });
  place('ia', IRR, 0.1); $g('blkB').style.opacity = showB ? 1 : 0.15; place('ib', REG, showB ? 0.3 : 99);
}
function risk(t) {
  $g('risk').style.opacity = fade(t, 0.05, 99, 0.25);
  const u = easeOut(clamp((t - 0.3) / 1.0));
  const lo = 640 * 0.52, hi = 640 * 0.8;   // リスク 20〜48% 低い（幅）
  $g('rb').style.width = lerp(640, hi, u) + 'px';
  $g('rband').style.left = (lo / lerp(640, hi, u) * 100) + '%'; $g('rband').style.right = 0; $g('rband').style.opacity = u;
  $g('rv').textContent = u > 0.9 ? '20〜48% 低い' : '';
}

// ---------- 置き場所 ----------
const TP = 0.3;
const BED = { x: 870, y: 1450, h: 680, clip: 1165 };
function shot0(t) {
  shot('noon', t, 3.0, 1.0, 1.03, 0.3, 0.35, 0.05, 0.08);
  clock(t, 12, 7 - 12, ease(clamp((t - 0.05) / 0.45)));
  chr('prop_pillows', { x: 700, y: 1200, h: 680 });
  chr(t < 0.5 ? 'm_sleep' : 'm_jump', Object.assign({ sy: breathe(t) }, BED, t >= 0.5 ? hop(t, 0.5, 0.35, 30) : {}));
  if (t > TP) bub('guru', 560, 900, t, TP);
  return S;
}
function sJump(t, d) {      // 寝ぐせの会社員が飛び起きる
  shot('noon', t, d, 1.03, 1.08, 0.35, 0.45, 0.08, 0.1);
  chr('prop_pillows', { x: 700, y: 1200, h: 680 });
  chr('m_jump', Object.assign({ sy: breathe(t) }, BED, hop(t, 0.1, 0.35, 30)));
  return S;
}
function sPeshanko(t, d) {  // 週末の寝だめ用に積んだ枕と毛布が、ぺしゃんこになる
  shot('noon', t, d, 1.05, 1.1, 0.35, 0.4, 0.1, 0.12);
  const t0 = d * 0.4, k = ease(clamp((t - t0) / 0.25));
  chr('prop_pillows', { x: 700, y: 1200, h: 680, sy: 1 - 0.7 * k, sx: 1 + 0.25 * k });
  chr('m_jump', Object.assign({ sy: breathe(t) }, BED));
  if (t > t0) bub('pecha', 640, 960, t, t0 + 0.1);
  return S;
}
function sDay1(t, d) {      // 1日目。土曜も7時。体が鉛みたいに重い
  shot('morning', t, d, 1.0, 1.05);
  $g('clock').style.transform = 'scale(.5)'; $g('clock').style.top = '500px'; clock(t, 7, 7, 1);
  chr('m_heavy', { x: 480, y: 1700, h: 900, sy: breathe(t, 0.4) * (1 - 0.02 * Math.sin(t * 2)) });
  bub('namari', 480, 760, t, d * 0.4);
  setHud('毎朝 同じ時間に起きる', '1日目', 1);
  return S;
}
function sWeek1(t, d) {     // 1週間後。日曜の夜、すんなり眠くなる
  shot('night', t, d, 1.0, 1.05, 0.3, 0.35, 0.05, 0.08);
  const t0 = d * 0.5;
  chr(t < t0 ? 'm_yawn' : 'm_sleep', Object.assign({ sy: breathe(t, 0.5) }, BED));
  bub('sunnari', 760, 560, t, d * 0.3);
  setHud('毎朝 同じ時間に起きる', '1週間後', 1);
  return S;
}
function sWeek2(t, d) {     // 2週間後。月曜の朝の、あのだるさが来ない
  shot('gate', t, d, 1.0, 1.05);
  const k = clamp(t / d);
  chr(frames(t, ['s_walk1', 's_walk2', 's_walk3', 's_walk4'], 0.16), { x: lerp(300, 600, k), y: lerp(1800, 1640, k), h: lerp(960, 860, k), lift: bob(t, 3, 8) });
  bub('darukunai', lerp(300, 600, k), 700, t, d * 0.35);
  setHud('毎朝 同じ時間に起きる', '2週間後', 1);
  return S;
}
function sQ(t, d) {         // でも、起きる時間をそろえるだけで、何が変わるのか
  shot('morning', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(1, 0.6, clamp(t / d)));
  chr('m_think', { x: 480, y: 1700, h: 900, sy: breathe(t), dark: lerp(1, 0.7, clamp(t / d)) });
  bub('nani', 480, 760, t, 0.3);
  return S;
}
const sSched = (showB, hud) => (t, d) => {
  shot('night', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.45);
  sched(t, showB);
  setHud(hud[0], hud[1], 1);
  return S;
};
function sRisk(t, d) {
  shot('night', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.45);
  risk(t);
  setHud('観察研究（イギリス 約6万1,000人）', '2024年', 1);
  setTop('亡くなるリスク', '20〜48%低い', fade(t, 0.6, d, 0.25), GREEN);
  return S;
}
function sVs(t, d) {
  shot('morning', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.35);
  $g('vs').style.opacity = fade(t, 0.05, 99, 0.25);
  $g('vs').children[1].style.transform = `scale(${0.6 + 0.4 * easeOut(clamp((t - 0.3) / 0.5))})`;
  setHud('観察研究（イギリス 約6万1,000人）', '2024年', 1);
  return S;
}
function sKekka(t, d) {     // 結果：毎日同じリズムで眠る人は、亡くなるリスクが最大48%低かった
  shot('morning', t, d, 1.0, 1.06, 0.3, 0.35, 0.05, 0.08);
  chr('m_stretch', Object.assign({ sy: breathe(t) }, BED));
  setTop('結果：亡くなるリスク', '最大48%低い', fade(t, 0.3, d, 0.25), GOLD);
  setHud('観察研究（イギリス）', '2024年', 1);
  return S;
}
function sTwist(t, d) {     // いい睡眠のコツは、週末に長く寝ることじゃなく、毎朝同じ時間に起きることだった
  if (t < d * 0.45) { shot('noon', t, d * 0.45, 1.0, 1.04, 0.3, 0.35, 0.05, 0.08); chr('prop_pillows', { x: 700, y: 1200, h: 680 }); chr('m_sleep', Object.assign({ sy: breathe(t, 0.4) }, BED)); }
  else { shot('morning', t - d * 0.45, d * 0.55, 1.02, 1.07, 0.3, 0.35, 0.05, 0.08); $g('clock').style.transform = 'scale(.5)'; $g('clock').style.top = '500px'; clock(t, 7, 7, 1); chr('m_stretch', Object.assign({ sy: breathe(t) }, BED)); bub('maiasa', 760, 860, t, d * 0.5); }
  return S;
}
function sAsk(t, d) {       // 冒頭に似せる（土曜の昼の寝室）
  shot('noon', t, d, 1.02, 1.05, 0.3, 0.35, 0.05, 0.08);
  chr('prop_pillows', { x: 700, y: 1200, h: 680 });
  chr('m_sleep', Object.assign({ sy: breathe(t, 0.4) }, BED));
  return S;
}
// 時計の位置は毎フレーム戻す
const reset = f => (t, d) => { $g('clock').style.transform = ''; $g('clock').style.top = '760px'; return f(t, d); };

const NARR = {
  '寝ぐせ': 'ねぐせ', '会社員': 'かいしゃいん', '飛び起きる': 'とびおきる', '週末': 'しゅうまつ', '寝だめ用': 'ねだめよう', '積んだ': 'つんだ', '枕': 'まくら', '毛布': 'もうふ', '1日目': 'いちにちめ',
  '土曜': 'どよう', '7時': 'しちじ', '体': 'からだ', '鉛': 'なまり', '重い': 'おもい', '1週間後': 'いっしゅうかんご', '日曜': 'にちよう', '夜': 'よる', '眠くなる': 'ねむくなる', '2週間後': 'にしゅうかんご',
  '月曜': 'げつよう', '朝': 'あさ', '来ない': 'こない', '起きる': 'おきる', '時間': 'じかん', '何': 'なに', '変わる': 'かわる', '約6万1,000人': 'やくろくまんせんにん', '睡眠': 'すいみん', '手首': 'てくび',
  '計測器': 'けいそくき', '1週間': 'いっしゅうかん', '研究': 'けんきゅう', '最長7.8年': 'さいちょうななてんはちねん', '追いかけた': 'おいかけた', '寝る': 'ねる', '人': 'ひと', '比べて': 'くらべて',
  '規則正しい': 'きそくただしい', '亡くなる': 'なくなる', '20〜48%': 'にじゅっパーセントからよんじゅうはちパーセント', '低かった': 'ひくかった', '長さ': 'ながさ', '規則正しさ': 'きそくただしさ', '強い': 'つよい', '手がかり': 'てがかり',
  '結果：': '結果、', '結果': 'けっか', '毎日': 'まいにち', '同じ': 'おなじ', '眠る': 'ねむる', '最大48%': 'さいだいよんじゅうはちパーセント', '長く': 'ながく', '毎朝': 'まいあさ', '何時': 'なんじ',
};
const P = planTimes([
  ['寝ぐせの会社員が<br>飛び起きる。', sJump],
  ['週末の寝だめ用に積んだ<br>枕と毛布が、ぺしゃんこになる。', sPeshanko],
  ['1日目。土曜も7時。<br>体が鉛みたいに重い。', sDay1],
  ['1週間後。日曜の夜、<br>すんなり眠くなる。', sWeek1],
  ['2週間後。月曜の朝の、<br>あのだるさが来ない。', sWeek2],
  ['でも、起きる時間を<br>そろえるだけで、', (t, d) => sQ(t, 2 * d)],
  ['何が変わるのか。', (t, d) => sQ(t + d, 2 * d)],
  ['イギリスで、約6万1,000人の<br>睡眠を、', (t, d) => sSched(false, ['観察研究（イギリス 約6万1,000人）', '2024年'])(t, 2 * d)],
  ['手首の計測器で<br>1週間はかった研究がある。', (t, d) => sSched(false, ['観察研究（手首の計測器で1週間）', '2024年'])(t + d, 2 * d)],
  ['そのあと、最長7.8年<br>追いかけた。', sSched(false, ['観察研究（最長7.8年 追いかけた）', '2024年'])],
  ['寝る・起きる時間が いちばん<br>バラバラな人に比べて', sSched(true, ['観察研究（イギリス 約6万1,000人）', '2024年'])],
  ['規則正しい人は、亡くなる<br>リスクが20〜48%低かった。', sRisk],
  ['しかも、睡眠の長さより、<br>規則正しさのほうが、', (t, d) => sVs(t, 2 * d)],
  ['強い手がかりだった。', (t, d) => sVs(t + d, 2 * d)],
  ['結果：毎日同じリズムで<br>眠る人は、', (t, d) => sKekka(t, 2 * d)],
  ['亡くなるリスクが<br>最大48%低かった。', (t, d) => sKekka(t + d, 2 * d)],
  ['いい睡眠のコツは、週末に<br>長く寝ることじゃなく、', (t, d) => sTwist(t, 2 * d)],
  ['毎朝同じ時間に<br>起きることだった。', (t, d) => sTwist(t + d, 2 * d)],
  ['土曜の朝、<br>何時に起きてる？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(reset(s.f)) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0833',
    v2: true,
    hookLine: '土曜の昼12時、日の差す布団の上で、目覚まし時計の針が7時にグルンと巻き戻る。',
    series: '人体の限界',
    hookType: 'H2',
    cat: '健康・体',
    title: 'もしも1か月、毎朝 同じ時間に起きたら？',
    titleHtml: 'もしも1か月、<br>毎朝 同じ時間に<br>起きたら？',
    mood: 'calm', seed: 833, hits: [TP, P.at(11, 0.3)], risers: [P.at(5)], impacts: [P.at(7, 0.5), P.at(11, 0.8), P.at(15, 0.4)],
    sfx: [[0.05, 'whoosh'], [TP, 'alarm'], [P.at(1, 0.4), 'poof'], [P.at(5, 0.3), 'meter', 0.4], [P.at(4, 0.2), 'bubble']],
    narr: NARR,
    ask: '土曜の朝、何時に起きてる？',
    caption: 'もしも1か月、毎朝 同じ時間に起きたら？\n\n土曜の昼12時、日の差す布団の上で、目覚まし時計の針が7時にグルンと巻き戻る。\n寝ぐせの会社員が飛び起きる。週末の寝だめ用に積んだ枕と毛布が、ぺしゃんこになる。\n1日目。土曜も7時。体が鉛みたいに重い。\n1週間後。日曜の夜、すんなり眠くなる。\n2週間後。月曜の朝の、あのだるさが来ない。\n\nイギリスで、約6万1,000人の睡眠を、手首の計測器で1週間はかった研究がある（2024年・観察研究）。\nそのあと、最長7.8年 追いかけた。\n寝る・起きる時間がいちばんバラバラな人に比べて、規則正しい人は、亡くなるリスクが20〜48%低かった。\nしかも、睡眠の長さより、規則正しさのほうが、強い手がかりだった。\n\n結果：毎日同じリズムで眠る人は、亡くなるリスクが最大48%低かった。\nいい睡眠のコツは、週末に長く寝ることじゃなく、毎朝同じ時間に起きることだった。\n\n週末は昼まで寝てる友だちに送って。\n\n土曜の朝、何時に起きてる？ コメントで教えて。\n\n※もしもの話です。観察研究で、規則正しく寝れば必ず長生きするわけではありません。人物は架空です\n出典：Windred DP ほか Sleep 2024;47(1):zsad253（UK Biobank 60,977人・手首の加速度計で約1週間・最長7.8年追跡。睡眠の規則正しさが最も低い5分の1に比べ、ほかの群は全死亡リスクが20〜48%低い。規則正しさは睡眠時間より強い予測因子）',
    hashtags: ['もしもラボ', 'もしも', '睡眠', '寝だめ', '人体の限界'],
    endStats: [['亡くなるリスク', '20〜48%低い', '規則正しく眠る人'], ['はかった人', '約6万1,000人', 'イギリス・最長7.8年'], ['強い手がかり', '規則正しさ', '睡眠の長さより']],
    sources: '出典：Windred DP ほか Sleep 2024（観察研究）<br>※人物は架空です',
  },
}));
