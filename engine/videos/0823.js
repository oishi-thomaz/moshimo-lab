import { clamp, lerp, ease, easeOut, fade } from '../lib.js';
import { runStory, endCard, setTop, setHud, el } from '../story.js';
import { S, cam, shot, swap, chr, bob, breathe, pop, hop, frames, makeGfx, $g, bub, hearts, wrap, loadReal } from '../real.js';
import { planTimes } from '../scenes/fitness.js';

// もしも日本中の温泉宿が、タトゥーOKになったら？（台本 S242・リアル版）
// 背景 engine/real/0823/scenes.py（大浴場ののれんと札・内湯・湯上がりの休憩所）、人物 sprites.py

const GOLD = '#ffd27a', RED = '#ff6a6a', MINT = '#7ff0c8';
const DIR = '../assets/real0823/';
const BG = ['norenNo', 'norenOk', 'bath', 'lounge'];
const SP = ['w_stand', 'w_wow1', 'w_wow2', 'w_walk1', 'w_walk2', 'w_walk3', 'w_walk4', 'w_bath', 'w_bath2', 'w_milk', 'o_bath', 'o_away', 'o_milk', 'm_bath', 'm_bath2', 'kid_bath', 'kid_bath2'];

makeGfx({
  bubs: { ee: ['えっ、入れるの？', '#fff', '#2a6a4a'], akan: ['タトゥーの何があかんの？', '#2a1a00', '#fff'], kowai: ['だって 怖いもん', '#fff', '#464c5c'],
    chira: ['…ちらっ', '#fff', '#464c5c'], pokapoka: ['あったか〜い', '#fff', '#c8642a'], dore: ['どれくらい 断ってた？', '#fff', '#464c5c'], onaji: ['同じ牛乳', '#2a1a00', '#ffd27a'], kuuki: ['湯気の外の 空気', '#2a1a00', '#ffd27a'] },
  css: `
#gfx .yuge{position:absolute;left:-100px;right:-100px;top:500px;height:700px;opacity:0;pointer-events:none}
#gfx .yuge i{position:absolute;width:420px;height:420px;border-radius:50%;background:radial-gradient(rgba(255,255,255,.38),rgba(255,255,255,0) 70%)}
#gfx .pie{position:absolute;left:50%;top:340px;width:600px;height:600px;margin-left:-300px;border-radius:50%;opacity:0;box-shadow:0 20px 50px rgba(0,0,0,.4)}
#gfx .pie b{position:absolute;color:#fff;font-size:54px;font-weight:900;text-shadow:0 3px 10px rgba(0,0,0,.6);white-space:nowrap;line-height:1.1;text-align:center}
#gfx .pie b small{display:block;font-size:34px}
#gfx .fuda{position:absolute;left:120px;top:760px;width:300px;height:430px;opacity:0;perspective:900px}
#gfx .fuda div{position:absolute;inset:0;border-radius:14px;border:12px solid #5a3a1a;display:flex;align-items:center;justify-content:center;font-size:92px;font-weight:900;line-height:1.15;text-align:center;backface-visibility:hidden;box-shadow:0 16px 40px rgba(0,0,0,.45)}
#gfx .fuda .no{background:#f6f1e4;color:#b01e1e}
#gfx .fuda .ok{background:#f8edd4;color:#2a6a40;transform:rotateY(180deg)}
#gfx .note{position:absolute;left:110px;right:110px;top:420px;padding:50px 40px;border-radius:30px;background:#f6f1e4;color:#2a2a2a;font-size:54px;font-weight:900;line-height:1.5;text-align:center;opacity:0;box-shadow:0 20px 50px rgba(0,0,0,.4)}
#gfx .note small{display:block;font-size:34px;color:#7a6a4a;margin-bottom:16px}
`,
  html: `<div class="fuda" id="fuda"><div class="no" id="fno">入れ墨<br>お断り</div><div class="ok" id="fok">よう<br>こそ</div></div><div class="yuge" id="yuge"><i style="left:0;top:200px"></i><i style="left:330px;top:60px"></i><i style="left:650px;top:220px"></i><i style="left:900px;top:30px"></i></div>
<div class="pie" id="pie"><b id="pa" style="left:300px;top:200px">断っていた<br>約56%</b><b id="pb" style="left:-10px;top:300px">断らない<br>約31%</b><b id="pc" style="left:120px;top:20px"><small>シールで隠せばOK</small>約13%</b></div>
<div class="note" id="note"><small>国の通知（2016年）</small>入れ墨があることで<br>衛生上の問題が出る<br>わけではない</div>`,
  ids: ['yuge', 'pie', 'note', 'fuda'],
});
function yuge(t, k = 1) {
  const e = $g('yuge'); e.style.opacity = k;
  [...e.children].forEach((c, i) => { c.style.transform = `translate(${Math.sin(t * 0.4 + i) * 60}px, ${-((t * 30 + i * 90) % 200)}px)`; });
}

// ---------- 置き場所 ----------
const TP = 0.35;
const CLIP = 1052;   // 湯の線（肩から下を隠す）
const inBath = (n, x, t, o = {}) => chr(n, Object.assign({ x, y: 1630, h: 860, clip: CLIP, sy: breathe(t, 0.5) }, o));
function noren(t, dur, z0, z1, flipAt) {
  if (flipAt == null) return shot('norenOk', t, dur, z0, z1);
  return swap('norenNo', 'norenOk', t, flipAt, 0.12, dur, z0, z1);
}
function fuda(t, flipAt, op = 1) { // 札が パタンと裏返る（大きく見せる）
  const e = $g('fuda'); e.style.opacity = op;
  const a = flipAt == null ? 180 : 180 * ease(clamp((t - flipAt) / 0.22));
  $g('fno').style.transform = `rotateY(${a}deg)`; $g('fok').style.transform = `rotateY(${a + 180}deg)`;
}
function shot0(t) {
  fuda(t, TP - 0.1);
  noren(t, 3.0, 1.12, 1.16, TP);
  chr(t < TP ? 'w_stand' : 'w_wow1', Object.assign({ x: 790, y: 1820, h: 1000, sy: breathe(t) }, t >= TP ? hop(t, TP, 0.35, 40) : {}));
  el.flash.style.opacity = t > TP && t < TP + 0.08 ? 0.3 : 0;
  return S;
}
function sWow(t, d) {     // のれんの前で、腕に小さなタトゥーのある若い女性が、目を丸くする
  noren(t, d, 1.16, 1.08);
  fuda(t, null, fade(t, -1, d * 0.5, 0.3));
  chr(frames(t, ['w_wow1', 'w_wow2'], 0.45), { x: 790, y: 1820, h: 1000, sy: breathe(t) });
  bub('ee', 760, 780, t, 0.4);
  return S;
}
function sHonne(t, d) {   // ネットの本音から。タトゥーの何があかんの？ と、だって怖いもん
  noren(t, d, 1.0, 1.04);
  chr('w_stand', { x: 760, y: 1800, h: 980, sy: breathe(t) });
  bub('akan', 540, 620, t, 0.3);
  if (t > d * 0.5) bub('kowai', 540, 820, t, d * 0.5);
  return S;
}
function sDay1(t, d) {    // 1日目。湯船で、隣のおじさんがちらっと見て、目をそらす
  shot('bath', t, d, 1.0, 1.05, 0, 0, 0, 0.05);
  inBath('w_bath', 380, t);
  inBath(t < d * 0.5 ? 'o_bath' : 'o_away', 720, t);
  bub('chira', 720, 830, t, 0.3, d * 0.5);
  yuge(t);
  setHud('タトゥーOK', '1日目', 1);
  return S;
}
function sWeek1(t, d) {   // 1週間後。肩に小さな花のタトゥーのママと子どもが、並んで湯につかる
  shot('bath', t, d, 1.0, 1.06, 0, 0.1, 0, 0.05);
  inBath(frames(t, ['m_bath', 'm_bath2'], 0.9), 460, t);
  inBath(frames(t, ['kid_bath', 'kid_bath2'], 0.6), 690, t, { y: 1560, h: 600 });
  inBath('w_bath2', 900, t, { y: 1600, h: 760 });
  bub('pokapoka', 520, 830, t, d * 0.4);
  yuge(t);
  setHud('タトゥーOK', '1週間後', 1);
  return S;
}
function sDore(t, d) {    // でも、そもそも、どれくらいの宿が断っていたのか
  shot('norenNo', t, d, 1.1, 1.16, 0, 0, 0, 0);
  chr(frames(t, ['w_walk1', 'w_walk2', 'w_walk3', 'w_walk4']), { x: lerp(820, 700, t / d), y: lerp(1820, 1600, t / d), h: lerp(1000, 860, t / d), lift: bob(t, 3.2, 8) });
  bub('dore', 540, 700, t, 0.3);
  return S;
}
function pie(t, d, stage) {
  const e = $g('pie'); e.style.opacity = fade(t, 0.05, 99, 0.25);
  const k = easeOut(clamp((t - 0.2) / 0.9)) * 56;
  const k2 = stage > 0 ? 56 + easeOut(clamp((t - stage) / 0.8)) * 31 : 56;
  const rest = stage > 0 && t > stage ? '#c8a040' : '#6a6e78';
  e.style.background = `conic-gradient(#d0444a 0 ${k}%, #4a9a7a ${k}% ${k2}%, ${rest} ${k2}% 100%)`;
  $g('pa').style.opacity = k > 50 ? 1 : 0; $g('pb').style.opacity = stage > 0 && t > stage + 0.5 ? 1 : 0; $g('pc').style.opacity = stage > 0 && t > stage + 0.9 ? 1 : 0;
}
function sKotowari(t, d) { // 断っていた宿は、約56% ／ 断っていない宿は約31%。シールで隠せばOKは約13%
  shot('bath', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  pie(t, d, d * 0.5);
  setHud('観光庁の調べ（回答 581施設）', '2015年', 1);
  if (t < d * 0.5) setTop('入れ墨のある人の入浴を断っていた宿', '約56%', fade(t, 0.4, d * 0.5, 0.2), RED);
  return S;
}
function sKujo(t, d) {    // 苦情があった宿は、47.2%
  shot('bath', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  setTop('入れ墨のことで 苦情があった宿', (47.2 * easeOut(clamp((t - 0.2) / 1.2))).toFixed(1) + '%', fade(t, 0.2, d, 0.25), GOLD);
  setHud('観光庁の調べ', '2015年', 1);
  return S;
}
function sTsuchi(t, d) {  // 国の通知では、入れ墨があることで、衛生上の問題が出るわけではない とされている
  shot('bath', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.3);
  const e = $g('note'); e.style.opacity = fade(t, 0.1, 99, 0.25); e.style.transform = `scale(${0.85 + 0.15 * pop(t, 0.1, 0.4)})`;
  setHud('厚生労働省・観光庁', '2016年', 1);
  return S;
}
function sLounge(t, d) {  // 1か月後。湯上がりの休憩所で、タトゥーのある人もない人も、同じ牛乳を飲む
  shot('lounge', t, d, 1.0, 1.06, 0, 0, 0, 0.05);
  chr('w_milk', { x: 330, y: 1720, h: 1000, sy: breathe(t) });
  chr('o_milk', { x: 790, y: 1700, h: 1040, sy: breathe(t + 0.4) });
  bub('onaji', 560, 650, t, d * 0.4);
  setHud('タトゥーOK', '1か月後', 1);
  return S;
}
function sKekka(t, d) {   // 結果：タトゥーOKになっても、お湯は汚れず、変わったのは隣の人の目線だけだった
  shot('bath', t, d, 1.0, 1.06, 0, 0, 0, 0.05);
  inBath('w_bath', 380, t);
  inBath(t < d * 0.5 ? 'o_away' : 'o_bath', 720, t);
  yuge(t);
  setTop('結果：変わったのは', '隣の人の目線だけ', fade(t, 0.3, d, 0.25), GOLD);
  return S;
}
function sKuuki(t, d) {   // 温泉で隠していたのは、肌の絵じゃなく、見た目で人を決める、湯気の外の空気だった
  shot('norenOk', t, d, 1.0, 1.08);
  chr(frames(t, ['w_walk1', 'w_walk2', 'w_walk3', 'w_walk4']), { x: lerp(780, 560, t / d), y: lerp(1760, 1420, t / d), h: lerp(980, 700, t / d), lift: bob(t, 3.2, 8) });
  if (t > d * 0.5) bub('kuuki', 540, 700, t, d * 0.5);
  return S;
}
function sAsk(t, d) { shot('bath', t, d, 1.0, 1.03); inBath('w_bath', 380, t); inBath('o_bath', 720, t); yuge(t); return S; }

const NARR = {
  '前': 'まえ', '腕': 'うで', '小さな': 'ちいさな', '若い': 'わかい', '女性': 'じょせい', '目を丸くする': 'めをまるくする', '本音': 'ほんね', '何': 'なに', '怖い': 'こわい', '1日目': 'いちにちめ', '湯船': 'ゆぶね',
  '隣': 'となり', '見て': 'みて', '目をそらす': 'めをそらす', '1週間後': 'いっしゅうかんご', '肩': 'かた', '花': 'はな', '子ども': 'こども', '並んで': 'ならんで', '湯': 'ゆ', '宿': 'やど', '断っていた': 'ことわっていた',
  '入れ墨': 'いれずみ', '人': 'ひと', '入浴': 'にゅうよく', '約56%': 'やく、ごじゅうろくパーセント', '断っていない': 'ことわっていない', '約31%': 'やく、さんじゅういちパーセント', '隠せば': 'かくせば', '約13%': 'やく、じゅうさんパーセント',
  '苦情': 'くじょう', '47.2%': 'よんじゅうななてんにパーセント', '国': 'くに', '通知': 'つうち', '衛生上': 'えいせいじょう', '問題': 'もんだい', '出る': 'でる', '1か月後': 'いっかげつご', '湯上がり': 'ゆあがり',
  '休憩所': 'きゅうけいじょ', '同じ': 'おなじ', '牛乳': 'ぎゅうにゅう', '飲む': 'のむ', '結果：': '結果、', '結果': 'けっか', '汚れず': 'よごれず', '変わった': 'かわった', '目線': 'めせん', '温泉': 'おんせん',
  '隠していた': 'かくしていた', '肌': 'はだ', '絵': 'え', '見た目': 'みため', '決める': 'きめる', '湯気': 'ゆげ', '外': 'そと', '空気': 'くうき', '気にする': 'きにする', '気にしない': 'きにしない',
};
const P = planTimes([
  ['のれんの前で、腕に小さな<br>タトゥーのある若い女性が、', (t, d) => sWow(t, 2 * d)],
  ['目を丸くする。', (t, d) => sWow(t + d, 2 * d)],
  ['ネットの本音から。<br>タトゥーの何があかんの？ と、', (t, d) => sHonne(t, 2 * d)],
  ['だって怖いもん。', (t, d) => sHonne(t + d, 2 * d)],
  ['1日目。湯船で、隣のおじさんが<br>ちらっと見て、目をそらす。', sDay1],
  ['1週間後。肩に小さな花の<br>タトゥーのママと子どもが、', (t, d) => sWeek1(t, 2 * d)],
  ['並んで湯につかる。', (t, d) => sWeek1(t + d, 2 * d)],
  ['でも、そもそも、どれくらいの<br>宿が断っていたのか。', sDore],
  ['入れ墨のある人の入浴を<br>断っていた宿は、約56%。', (t, d) => sKotowari(t, 2 * d)],
  ['断っていない宿は約31%。<br>シールで隠せばOKは約13%。', (t, d) => sKotowari(t + d, 2 * d)],
  ['苦情があった宿は、47.2%。', sKujo],
  ['国の通知では、入れ墨があることで、', (t, d) => sTsuchi(t, 2 * d)],
  ['衛生上の問題が出るわけでは<br>ない とされている。', (t, d) => sTsuchi(t + d, 2 * d)],
  ['1か月後。湯上がりの休憩所で、<br>タトゥーのある人もない人も、', (t, d) => sLounge(t, 2 * d)],
  ['同じ牛乳を飲む。', (t, d) => sLounge(t + d, 2 * d)],
  ['結果：タトゥーOKになっても、<br>お湯は汚れず、', (t, d) => sKekka(t, 2 * d)],
  ['変わったのは<br>隣の人の目線だけだった。', (t, d) => sKekka(t + d, 2 * d)],
  ['温泉で隠していたのは、<br>肌の絵じゃなく、', (t, d) => sKuuki(t, 2 * d)],
  ['見た目で人を決める、<br>湯気の外の空気だった。', (t, d) => sKuuki(t + d, 2 * d)],
  ['温泉のタトゥー、<br>気にする？ 気にしない？', sAsk],
], { shot0, endCard, start: 3.0, end: 61.6, narr: NARR });
const shots = P.shots.map(s => ({ ...s, f: wrap(s.f) }));

loadReal(DIR, BG, SP).then(() => runStory({
  shots, subs: P.subs, duration: 65.0, camera: cam,
  meta: {
    id: '0823',
    v2: true,
    hookLine: '温泉宿の大浴場の 入れ墨お断り の札が、パタンと裏返って ようこそ になる。',
    series: '大人の本音',
    hookType: 'H2',
    cat: '社会',
    title: 'もしも日本中の温泉宿が、タトゥーOKになったら？',
    titleHtml: 'もしも<br>日本中の温泉宿が、<br>タトゥーOKに<br>なったら？',
    mood: 'calm', seed: 823, hits: [TP, P.at(8, 0.3)], risers: [P.at(7)], impacts: [P.at(8, 0.8), P.at(10, 0.5), P.at(16, 0.3)],
    sfx: [[0.05, 'whoosh'], [TP, 'poof'], [P.at(4, 0.4), 'meter', 0.25], [P.at(7, 0.3), 'meter', 0.4], [P.at(13, 0.5), 'bubble']],
    narr: NARR,
    ask: '温泉のタトゥー、気にする？ 気にしない？',
    caption: 'もしも日本中の温泉宿が、タトゥーOKになったら？\n\n入れ墨お断り の札が、パタンと裏返って ようこそ になる。\nのれんの前で、腕に小さなタトゥーのある若い女性が、目を丸くする。\nネットの本音から。タトゥーの何があかんの？ と、だって怖いもん。\n1日目。湯船で、隣のおじさんがちらっと見て、目をそらす。\n1週間後。肩に小さな花のタトゥーのママと子どもが、並んで湯につかる。\n\n入れ墨のある人の入浴を断っていた宿は、約56%（観光庁の調べ 2015年）。断っていない宿は約31%。シールで隠せばOKは約13%。\n苦情があった宿は、47.2%。\n国の通知では、入れ墨があることで、衛生上の問題が出るわけではない とされている。\n\n結果：タトゥーOKになっても、お湯は汚れず、変わったのは隣の人の目線だけだった。\n温泉で隠していたのは、肌の絵じゃなく、見た目で人を決める、湯気の外の空気だった。\n\nタトゥーがあって温泉をあきらめてる友だちに送って。\n\n温泉のタトゥー、気にする？ 気にしない？ コメントで教えて。\n\n※もしもの話です。宿のルールは施設ごとに違います。人物・宿は架空です\n出典：観光庁 入れ墨がある方への入浴サービスに関するアンケート調査（2015年10月発表・回答581施設。断っている約56%・断っていない約31%・条件付きで許可約13%・苦情があった47.2%）、厚生労働省 事務連絡（平成28年3月18日。入れ墨があることで衛生上の支障が生じるものではない）',
    hashtags: ['もしもラボ', 'もしも', '温泉', 'タトゥー', '大人の本音'],
    endStats: [['入れ墨のある人の入浴を断っていた宿', '約56%', '観光庁の調べ 2015年'], ['苦情があった宿', '47.2%', '観光庁の調べ 2015年'], ['変わったのは', '隣の人の目線', 'もしもの結果']],
    sources: '出典：観光庁 入れ墨がある方への入浴サービスに関するアンケート調査（2015年）<br>厚生労働省 事務連絡（2016年）<br>※人物・宿は架空です',
  },
}));
