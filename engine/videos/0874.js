import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// 毎日タバコ1箱を、30年吸ったら？（台本 S295・リアル版）
// 背景 engine/real/0874/scenes.py（会社の裏の喫煙所・オフィス・ミニバンのある家／灰になったあと）、人物 sprites.py
// 吸う姿を楽しそうに見せない。箱は架空。英国の推計・個人差ありと出す

const KEN = 'ロンドン大学の推計（英国の喫煙者）';
const DIM = (b = 'kitsu', k = 0.32) => shot(b, 0, 1, 1.05, 1.05, 0, 0, 0, 0, k);
// 寿命の時計：m＝なくなった分（分）。針が逆に回る
function tokei(t, x, y, w, m, lab = '') {
  const e = $g('tok'); e.style.opacity = 1; Object.assign(e.style, { left: x - w / 2 + 'px', top: y - w / 2 + 'px', width: w + 'px', height: w + 'px' });
  $g('hari').style.transform = `rotate(${-m * 6}deg)`; $g('hari2').style.transform = `rotate(${-m * 0.5 + 300}deg)`; const l = $g('tokl'); l.style.opacity = lab ? 1 : 0; l.style.left = x + 'px'; l.style.top = y + w / 2 + 14 + 'px'; if (l.textContent !== lab) l.textContent = lab;
}
function kemuri(t, x, y, k = 1, s = 1) { K.steam(t, x, y, k * 0.8, s); }
const O = { x: 400, y: 1730, h: 900 };
function shot0(t) { shot('kitsu', t, 3.0, 1.0, 1.05); chr(t < 0.35 ? 'o_suu' : 'o_odo', { ...O, sy: breathe(t), ...hop(t, 0.36, 0.28, 20) }); kemuri(t + 3, 330, 880, 0.9, 1.1); tokei(t, 800, 830, 290, 20 * ease(clamp((t + 0.15) / 0.9)), t > 0.35 ? '寿命 −20分' : ''); return S; }
const s640 = [(t, d) => { shot('kitsu', t, d, 1.04, 1.08, 0, 0, 0, 0, 0.7); chr('prop_hako', { x: 290, y: 1130, h: 900 }); kemuri(t, 290, 640, 1, 1.5); tokei(t, 760, 640, 440, lerp(20, 400, ease(clamp(t / d)))); hud('1箱 20本', '吸い終わるたび'); return S; },
  (t, d) => { shot('kitsu', t, d, 1.08, 1.1, 0, 0, 0, 0, 0.36); K.big(t, '−6時間40分', '1箱ごとに', { lab: '寿命', col: RED, y: 400, size: 158 }); kemuri(t, 540, 960, 0.8, 1.8); hud(KEN, '2024年'); return S; }];
const s1pon = [[('kitsu'), '出勤', '−20分'], ['kitsu', '会議のあと', '−40分'], ['kai', '上司に怒られて', '−60分']].map(([b, h, m], i) => (t, d) => {
  if (i < 2) { shot(b, t, d, 1.0 + i * 0.08, 1.05 + i * 0.08, i * 0.3, i * 0.3); chr(t < d * 0.45 ? 'o_suu' : 'o_haku', { ...O, x: 380 + i * 40, sy: breathe(t) }); kemuri(t, t < d * 0.45 ? 330 + i * 40 : 400 + i * 40, 900, 0.8); }
  else { const v = t < d * 0.55; if (v) { shot('kai', t, d, 1.0, 1.06); chr(Math.sin(t * 17) > 0 ? 'b_oko' : 'b_oko2', { x: 800, y: 1720, h: 960, sy: breathe(t) }); chr('o_shikarare', { x: 310, y: 1720, h: 920, sy: breathe(t + 0.4) }); bub('oi', 760, 730, t, 0.1); } else { shot('kitsu', t, d, 1.1, 1.16); chr('o_suu', { ...O, sy: breathe(t) }); kemuri(t, 330, 900, 0.9); } }
  if (i < 2 || t > d * 0.55) tokei(t, 800, 760, 250, 20 * i + 20 * ease(clamp(t / 0.6)), ''); hud('今日の 1箱', h); top(t, '消えた寿命', m, RED, 0.35); return S; });
const s20 = two((t, d) => { DIM(); chr('prop_tabako', { x: 260, y: 1110, h: 760, rot: 0.12 }); kemuri(t, 330, 420, 0.9, 1.3); $g('ichi').style.opacity = clamp((t - d * 0.35) / 0.25); hud(KEN, '2024年'); return S; });
const TW = [['昔の推計', 0.53, GRAY, '11分'], ['2024年', 0.96, RED, '20分']];
const s11 = [(t, d) => { DIM(); K.cols(t, TW.slice(0, 1)); hud('1本で縮む 寿命', '2000年の推計'); return S; }, (t, d) => { DIM(); K.cols(t, TW, { old: 1 }); hud('1本で縮む 寿命', '2024年の推計'); top(t, 'ほぼ', '2倍', RED, 0.7); return S; }];
const s400 = [(t, d) => { DIM(); K.big(t, '400分', '20分 × 20本', { lab: '1箱で', col: RED, y: 410, size: 190 }); hud('単純計算', '1日'); return S; }, (t, d) => { shot('kai', t, d, 1.0, 1.06, 0, 0, 0, 0, 0.8); chr('o_shikarare', { x: 540, y: 1740, h: 960, op: 1 - 0.75 * clamp(t / d), sy: breathe(t) }); for (const x of [420, 540, 660]) K.steam(t + x, x, 1000, clamp(t / d) * 1.2, 2.2); hud('400分 ＝ 6時間40分', '1日'); return S; }];
const s219 = two((t, d) => { DIM(); K.big(t, Math.round(lerp(0, 219000, easeOut(clamp(t / (d * 0.75))))).toLocaleString() + '本', '20本 × 365日 × 30年', { lab: '30年で', col: GOLD, y: 410, size: 160 }); hud('単純計算', '30年'); return S; });
const s83 = [(t, d) => { DIM('kitsu', 0.4); inochi(t, 0); hud('20分 × 21万9,000本', '30年'); return S; }, (t, d) => { DIM('kitsu', 0.4); inochi(t, clamp(t / 0.8)); hud('単純計算', '30年'); top(t, '縮む寿命は', '約8.3年', RED, 0.5); return S; }];
function inochi(t, u) { const e = $g('ino'); e.style.opacity = 1; $g('inok').style.width = (1 - 0.18 * u) * 100 + '%'; if (u > 0) { chr('g_tachi', { x: 540, y: 1140, h: 440, op: 1 }); K.steam(t, 960 - 60 * u, 620, u, 1.3); K.steam(t + 1, 900, 600, u, 1); } else chr('g_tachi', { x: 540, y: 1140, h: 440 }); }
const s635 = [(t, d) => { shot('kai', t, d, 1.0, 1.05, 0, 0, 0, 0, 0.5); chr('o_saifu', { x: 540, y: 1780, h: 900, sy: breathe(t), dark: 0.8 }); K.rain(t, 200, 880, 500, 1100, { n: 14, k: 0.9 }); K.big(t, '580円', '× 1日1箱 × 30年', { lab: '1箱', col: GOLD, y: 330, size: 150 }); hud('2026年の値段で計算', '30年'); return S; }, (t, d) => { DIM('kai'); K.big(t, '約635万円', '580円 × 10,950箱', { lab: '30年で', col: RED, y: 410, size: 170 }); hud('単純計算', '30年'); return S; }];
const sVan = two((t, d) => { const c = d * 0.45; swap('kuruma', 'nashi', t, c, 0.35, d, 1.3, 1.36, 0, 0, -1, -1); const u = pop(t, c + 0.1, 0.35); if (u > 0.01) { chr('prop_hai', { x: 540, y: 1330, h: 640, sy: u, sx: 0.7 + 0.3 * u }); kemuri(t, 440, 820, 0.9, 1.8); kemuri(t + 1, 640, 800, 0.9, 1.8); } if (t < c) top(t, '約635万円で', '新車が 買えた', GOLD, 0.1); else top(t, '30年後', '灰になった', RED, c + 0.3); return S; });
const sKekka = [(t, d) => { shot('nashi', t, d, 1.36, 1.4, 0, 0, -1, -1, 0.85); chr('prop_hai', { x: 540, y: 1330, h: 640 }); kemuri(t, 540, 820, 0.8, 1.8); hud('1日1箱（単純計算）', '30年'); top(t, '結果：払った お金', '約635万円', RED, 0.4); return S; }, (t, d) => { shot('kitsu', t, d, 1.0, 1.06, 0, 0, 0, 0, 0.8); chr('g_tachi', { x: 400, y: 1730, h: 920, sy: breathe(t, 0.5) }); tokei(t, 800, 800, 330, 400 * t); hud(KEN, '30年'); top(t, '手放した 寿命', '約8年', RED, 0.2); return S; }];
const sYame = two((t, d) => { shot('kitsu', t, d, 1.0, 1.06); chr('o_yameru', { x: 400, y: 1740, h: 960, sy: breathe(t), ...hop(t, d * 0.55, 0.3, 28) }); tokei(t, 800, 800, 300, -720 * ease(clamp((t - d * 0.5) / (d * 0.35)))); hud('1日10本の人の 場合', '1週間 やめる'); if (t > d * 0.5) top(t, '失わずにすむ 寿命', '約1日分', GREEN, d * 0.55); return S; });
const sTakai = [(t, d) => { DIM('kitsu', 0.42); chr('prop_tabako', { x: 540, y: 1130, h: 860 + 20 * Math.sin(t * 3), rot: 0.08 }); return S; }, (t, d) => { DIM('kitsu', 0.42); chr('prop_tabako', { x: 400, y: 1130, h: 860, rot: 0.08 }); chr('prop_tabako', { x: 680, y: 1130, h: 860, rot: -0.06, op: clamp(t / 0.3) }); top(t, 'いちばん 高い1本', '次の 1本', GOLD, 0.2); return S; }];
const sAsk = (t, d) => { shot('kitsu', t, d, 1.0, 1.03); chr('o_suu', { ...O, sy: breathe(t) }); kemuri(t + 3, 330, 880, 0.9, 1.1); tokei(t, 800, 830, 290, 0); return S; };

film({
  dir: '../assets/real0874/', bg: ['kitsu', 'kai', 'kuruma', 'nashi'],
  sp: ['o_suu', 'o_haku', 'o_odo', 'o_shikarare', 'o_saifu', 'o_yameru', 'b_oko', 'b_oko2', 'g_tachi', 'prop_hako', 'prop_tabako', 'prop_hai'],
  bubs: { oi: ['これ、どうなってるの？', '#fff', '#c84a4a'] },
  css: `#gfx #tok{position:absolute;border-radius:50%;background:#fbfaf2;border:16px solid #c8503e;box-sizing:border-box;box-shadow:0 18px 40px rgba(0,0,0,.45);opacity:0}
#gfx #tok s{position:absolute;left:50%;top:50%;border-radius:8px;background:#20242c;transform-origin:50% 100%}
#gfx #hari{width:10px;height:40%;margin:-40% 0 0 -5px;top:50%}#gfx #tok s#hari{top:50%;height:38%;margin:0 0 0 -5px;bottom:50%;top:12%}#gfx #tok s#hari2{width:14px;height:25%;margin:0 0 0 -7px;top:25%}
#gfx #tok i{position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-13px;border-radius:50%;background:#c8503e}
#gfx #tok b{position:absolute;left:50%;top:50%;width:8px;height:20px;margin:-10px -4px;background:#5a5e6a;border-radius:4px}
#gfx #tokl{position:absolute;transform:translateX(-50%);white-space:nowrap;color:#fff;background:#c84a4a;padding:8px 28px;border-radius:24px;font-size:46px;font-weight:900;opacity:0;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx #ichi{position:absolute;left:430px;top:470px;width:600px;text-align:center;color:#fff;font-size:52px;font-weight:900;opacity:0;text-shadow:0 4px 14px rgba(0,0,0,.7)}#gfx #ichi b{display:block;font-size:190px;line-height:1.15;color:#ff8a7a}
#gfx #ino{position:absolute;left:90px;top:540px;width:900px;height:120px;border-radius:60px;background:rgba(200,74,74,.55);border:8px solid #fff;box-sizing:border-box;overflow:visible;opacity:0;color:#fff;font-weight:900;font-size:46px}
#gfx #inok{height:100%;border-radius:52px;background:linear-gradient(90deg,#5ad07a,#9ae06a)}#gfx #ino u{position:absolute;left:0;top:-80px;text-decoration:none;text-shadow:0 4px 14px rgba(0,0,0,.7)}`,
  html: '<div id="tok">' + Array.from({ length: 12 }, (_, i) => `<b style="transform:rotate(${i * 30}deg) translateY(-${0}px)"></b>`).join('') + '<s id="hari2"></s><s id="hari"></s><i></i></div><div id="tokl"></div><div id="ichi">1本で<b>−20分</b>平均</div><div id="ino"><u>一生の 長さ（イメージ図）</u><div id="inok"></div></div>', ids: ['tok', 'tokl', 'ichi', 'ino'], shot0,
  plan: [
    ['1箱吸い終わるたび、', s640[0]],
    ['寿命が約6時間40分ずつ<br>消えていく。', s640[1]],
    ['出勤して1本。', s1pon[0]],
    ['会議のあとに1本。', s1pon[1]],
    ['上司に怒られて、もう1本。', s1pon[2]],
    ['1本で縮む寿命は、', s20[0]],
    ['平均20分（2024年<br>ロンドン大学の推計）。', s20[1]],
    ['昔は11分と言われていた。', s11[0]],
    ['ほぼ2倍に見直された。', s11[1]],
    ['1箱20本で、400分。', s400[0]],
    ['ほぼ1日の勤務時間が<br>煙になる。', s400[1]],
    ['30年で吸う本数は、', s219[0]],
    ['約21万9,000本。', s219[1]],
    ['縮む寿命は、', s83[0]],
    ['足し算すると約8.3年。', s83[1]],
    ['お金も消える。<br>1箱580円を30年で、', s635[0]],
    ['約635万円。', s635[1]],
    ['新車のミニバンが、', sVan[0]],
    ['灰になった。', sVan[1]],
    ['結果：30年で、<br>約635万円を払って、', sKekka[0]],
    ['約8年の寿命を手放した。', sKekka[1]],
    ['ただ、10本の人が<br>1週間やめるだけで、', sYame[0]],
    ['約1日分の寿命を<br>失わずにすむ。', sYame[1]],
    ['いちばん高い1本は、', sTakai[0]],
    ['次の1本だった。', sTakai[1]],
    ['まわりの喫煙者、<br>1日何本吸ってる？', sAsk],
  ],
  narr: { '1箱': 'ひとはこ', '6時間40分': 'ろくじかんよんじゅっぷん', '20本': 'にじゅっぽん', '10本': 'じゅっぽん', '1本': 'いっぽん', '20分': 'にじゅっぷん', '11分': 'じゅういっぷん', '400分': 'よんひゃっぷん', '30年': 'さんじゅうねん', '21万9,000本': 'にじゅういちまんきゅうせんぼん', '580円': 'ごひゃくはちじゅうえん', '635万円': 'ろっぴゃくさんじゅうごまんえん', '8.3年': 'はってんさんねん', '8年': 'はちねん', '1日分': 'いちにちぶん', '1日何本': 'いちにちなんぼん', '1日の': 'いちにちの', '1週間': 'いっしゅうかん', '縮む': 'ちぢむ', '灰に': 'はいに', '吸い': 'すい', '吸う': 'すう', '吸って': 'すって', '2倍': 'にばい' },
  send: 'タバコがやめられない人に、次の1本が20分 って送って。',
  note: '1本20分は、英国の喫煙者をもとにした平均の推計（男性17分・女性22分）で、個人差があります。8.3年は20分×21万9,000本の単純計算、635万円は1箱580円のままで計算した単純計算です。禁煙の相談は、禁煙外来や薬局でできます。人物は架空です',
  src: 'Jackson SE ほか Addiction 2024（ユニバーシティ・カレッジ・ロンドン）／紙巻きタバコ1箱580円（2026年の値段の例）',
  meta: {
    id: '0874', v2: true,
    hookLine: 'タバコに火がついた瞬間、寿命の時計が20分巻き戻る。',
    series: '人体の限界', hookType: 'H2', cat: '体・健康',
    title: '毎日タバコ1箱を、30年吸ったら？',
    titleHtml: '毎日タバコ1箱を、<br>30年吸ったら？',
    mood: 'tension', seed: 874, hits: [0.35, [1, 0.1]], risers: [[13]], impacts: [[1, 0.1], [6, 0.2], [14, 0.5], [16, 0.2], [18, 0.1]],
    sfx: [[0, 'whoosh'], [[4, 0.1], 'buzz'], [[18, 0], 'poof']],
    ask: 'まわりの喫煙者、1日何本？',
    hashtags: ['もしもラボ', 'タバコ', '禁煙', '寿命', '人体の限界'],
    endStats: [['1本で 縮む寿命', '平均20分', '英国の推計・2024年'], ['1箱を 30年', '約8.3年', '単純計算'], ['30年の タバコ代', '約635万円', '1箱580円']],
    sources: '出典：Jackson SE ほか Addiction 2024<br>※英国の喫煙者の平均の推計。個人差があります',
  },
});
