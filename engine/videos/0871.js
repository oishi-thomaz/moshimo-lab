import { clamp, lerp, ease, easeOut, easeBack, fade } from '../lib.js';
import { el } from '../story.js';
import { S, shot, swap, chr, bob, breathe, pop, hop, shake, frames, $g, bub, hearts } from '../real.js';
import { K, film, two, three, top, hud, GOLD, RED, GREEN, BLUE, PINK, GRAY } from '../realkit.js';

// もしも1か月、毎日10分 犬や猫をなでたら？（台本 S284・リアル版）
// 背景 engine/real/0871/scenes.py（夕方の玄関・夜のソファ・夕方の帰り道）、人物 sprites.py（会社員・犬2匹・猫2匹。engine/real/lib/animals.py）
// 10分の直後の数字で、1か月続けた研究ではない。飼おう とすすめない。犬と猫が嫌がる絵にしない

const TP = 0.25, KEN = 'アメリカの大学の研究 学生249人';
const W = { x: 540, y: 1560, h: 880 };
// 犬と猫：[名前, x, y, h, 出る秒]
const PET = [['inu', 235, 1640, 520, 0], ['neko', 820, 1625, 470, 0.09], ['shiro', 900, 1800, 500, 0.18], ['hai', 130, 1815, 480, 0.27]];
function pets(t, t0, pose = {}, o = {}) { PET.forEach(([k, x, y, h, dl], i) => { const u = t0 == null || (o.saki && i < 2) ? 1 : pop(t, t0 + dl, 0.3); if (u < 0.02) return; const n = pose[k] || 'osu'; const near = o.near ? lerp(0, (540 - x) * 0.3, o.near) : 0; chr(`prop_${k}_${n}`, { x: x + near, y, h, sx: 0.5 + 0.5 * u, sy: u * (1 + 0.02 * Math.sin(t * 6 + i * 2)), lift: o.hop ? Math.abs(Math.sin(t * 5.5 + i * 1.3)) * o.hop : 0, rot: 0.03 * Math.sin(t * 5 + i) }); }); }
const YORU = { inu: 'tatsu', neko: 'tatsu' };
function shot0(t) { shot('genkan', t, 3.0, 1.0, 1.06); chr(t < TP + 0.25 ? 'w_tadaima' : 'w_odoroki', { ...W, sy: breathe(t), ...hop(t, TP + 0.25, 0.3, 20) }); pets(t, TP - 0.15, YORU, { saki: true, near: clamp((t - 0.9) / 1.2), hop: t > 0.8 ? 16 : 0 }); return S; }
const sShagamu = two((t, d) => { shot('genkan', t, d, 1.06, 1.14, 0, 0, -0.1, -0.2); const v = t < d * 0.4; chr(v ? 'w_odoroki' : 'w_shagamu', { ...W, y: v ? 1560 : 1760, h: v ? 880 : 900, sy: breathe(t) }); pets(t, null, v ? YORU : { inu: 'nade', neko: 'nade', shiro: 'nade', hai: 'nade' }, { near: 0.9, hop: v ? 14 : 4 }); if (!v) hearts(t, 0.8, 540, 1050); return S; });
const SU = { x: 330, y: 1590, h: 900 };
function hiza(n) { return { x: 335, y: 1330, h: 460, n }; }
function nade(t, animal, o = {}) { chr(Math.sin(t * 5) > 0 ? 'w_naderu' : 'w_naderu2', { ...SU, sy: breathe(t), ...o }); chr(`prop_${animal}`, { x: 335, y: 1330, h: 440, sy: 1 + 0.015 * Math.sin(t * 5) }); }
const sDay1 = two((t, d) => { shot('ima', t, d, 1.0, 1.06); nade(t, 'neko_kou'); chr('prop_inu_nade', { x: 700, y: 1330, h: 500, rot: 0.03 * Math.sin(t * 4) }); hearts(t, 0.6, 400, 1000); hud('毎日10分 なでる', '1日目'); top(t, '10分だけの つもりが', `${Math.round(lerp(10, 30, ease(clamp((t - d * 0.35) / (d * 0.4)))))}分`, GOLD, 0.2); return S; });
const sWeek = two((t, d) => { shot('ima', t, d, 1.0, 1.08, 0.1, 0.15); const v = t < d * 0.4; if (v) chr('w_sumaho', { ...SU, sy: breathe(t) }); else nade(t, 'neko_kou'); chr(v ? 'prop_inu_osu' : 'prop_inu_nade', { x: v ? 700 : 570, y: 1345, h: 520, rot: 0.03 * Math.sin(t * 4) }); if (!v) hearts(t, 0.7, 520, 1000); hud('毎日10分 なでる', '1週間後'); return S; });
const sMichi = two((t, d) => { shot('michi', t, d, 1.0, 1.16, 0, 0, 0, 0.15); chr(frames(t, ['w_walk1', 'w_walk2', 'w_walk3', 'w_walk4'], 0.11), { x: lerp(330, 620, clamp(t / d)), y: lerp(1650, 1740, clamp(t / d)), h: lerp(830, 960, clamp(t / d)), lift: -bob(t, 4.4, 16) }); bub('matte', lerp(330, 620, clamp(t / d)) + 60, lerp(790, 740, clamp(t / d)), t, 0.4); hud('毎日10分 なでる', '2週間後'); return S; });
const sQ = two((t, d) => { shot('ima', t, d, 1.0, 1.05, 0, 0, 0, 0, lerp(0.95, 0.62, clamp(t / d))); chr('w_think', { x: 440, y: 1800, h: 950, sy: breathe(t) }); chr('prop_inu_osu', { x: 780, y: 1790, h: 560 }); bub('naka', 480, 780, t, 0.4); return S; });
const DIM = () => shot('ima', 0, 1, 1.05, 1.05, 0, 0, 0, 0, 0.28);
const s249 = two((t, d) => { DIM(); K.big(t, `${Math.round(249 * ease(clamp((t - 0.1) / (d * 0.4))))}人`, '大学生を 4つの組に', { col: GOLD, y: 400, size: 200 }); chr('prop_shiro_osu', { x: 270, y: 1050, h: 380 }); chr('prop_hai_osu', { x: 810, y: 1050, h: 360 }); hud(KEN, '2019年'); return S; });
const G4 = [['10分<br>なでた人', GOLD], ['なでる人を<br>見ていた人', BLUE], ['写真だけ<br>見た人', BLUE], ['ただ<br>待っていた人', GRAY]];
const sKumi = [0, 1, 2, 3].map(k => (t, d) => { DIM(); K.four(9, G4.map(([l, c], i) => ({ l, c, on: i === k ? true : i < k ? undefined : false })), { y: 380, old: true }); hud(KEN, '4つの組'); return S; });
const sHiku = two((t, d) => { DIM(); K.four(9, G4.map(([l, c], i) => ({ l, c, on: i === 0 ? true : false, v: i === 0 && t > d * 0.5 ? '▼ 低い' : '' })), { y: 380, old: true }); hud('だ液の ストレスのホルモン（コルチゾール）', '10分の直後'); if (t > d * 0.5) top(t, 'いちばん 低くなったのは', 'なでた人', GOLD, d * 0.52); return S; });
const sTodoka = two((t, d) => { DIM(); K.four(9, G4.map(([l, c], i) => ({ l, c, on: i === 0 ? undefined : i === 1 ? true : i === 2 && t > d * 0.4 ? true : false, v: i === 0 ? '▼ 低い' : '' })), { y: 380, old: true }); hud('だ液の ストレスのホルモン（コルチゾール）', '10分の直後'); if (t > d * 0.55) top(t, '見るだけ・写真では', '届かなかった', BLUE, d * 0.57); return S; });
const sJun = two((t, d) => { shot('ima', t, d, 1.0, 1.06); nade(t, 'neko_kou'); [['prop_inu_osu', 600, 1345, 480], ['prop_hai_osu', 760, 1330, 440], ['prop_shiro_osu', 910, 1560, 500]].forEach(([n, x, y, h], i) => { const u = pop(t, d * 0.35 + i * 0.25, 0.3); if (u > 0.02) chr(n, { x, y, h, sx: 0.6 + 0.4 * u, sy: u, lift: Math.abs(Math.sin(t * 3 + i)) * 6 }); }); if (t > d * 0.55) bub('jun', 760, 880, t, d * 0.57); hud('毎日10分 なでる', '1か月後'); return S; });
const sKekka = two((t, d) => { shot('ima', t, d, 1.0, 1.06, 0, 0, 0, 0, 0.92); nade(t, 'neko_kou'); chr('prop_inu_nade', { x: 700, y: 1330, h: 500, rot: 0.03 * Math.sin(t * 4) }); hud(KEN, '10分の直後'); top(t, '結果：10分なでると ストレスのホルモンが', '低くなった', GOLD, 0.35); return S; });
const sTwist = two((t, d) => { shot('ima', t, d, 1.15, 1.26, -0.4, -0.45, 0, 0); nade(t, 'neko_kou'); chr('prop_inu_nade', { x: 620, y: 1330, h: 500, rot: 0.03 * Math.sin(t * 4) }); hearts(t, 0.9, 360, 900); return S; });
const sAsk = (t, d) => { shot('genkan', t, d, 1.0, 1.03); chr('w_tadaima', { ...W, sy: breathe(t) }); chr('prop_inu_osu', { x: 270, y: 1740, h: 700 }); chr('prop_neko_osu', { x: 810, y: 1740, h: 660 }); return S; };

film({
  dir: '../assets/real0871/', bg: ['genkan', 'ima', 'michi'],
  sp: ['w_tadaima', 'w_odoroki', 'w_shagamu', 'w_naderu', 'w_naderu2', 'w_sumaho', 'w_think', 'w_walk1', 'w_walk2', 'w_walk3', 'w_walk4', 'prop_inu_tatsu', 'prop_inu_osu', 'prop_inu_nade', 'prop_shiro_osu', 'prop_shiro_nade', 'prop_neko_tatsu', 'prop_neko_osu', 'prop_neko_nade', 'prop_neko_kou', 'prop_hai_osu', 'prop_hai_nade'],
  bubs: { matte: ['早く 帰ろ', '#2a1a00', '#ffd27a'], naka: ['体の中も 変わる？', '#fff', '#464c5c'], jun: ['順番待ち', '#2a1a00', '#ffd27a'] },
  shot0,
  plan: [
    ['カバンを持ったまま、', sShagamu[0]],
    ['会社員がその場に<br>しゃがみこむ。', sShagamu[1]],
    ['1日目。10分だけのつもりが、', sDay1[0]],
    ['気づいたら30分。', sDay1[1]],
    ['1週間後。スマホを見る手が、', sWeek[0]],
    ['犬の背中に乗っている。', sWeek[1]],
    ['2週間後。帰り道の足が、', sMichi[0]],
    ['ちょっと早くなる。', sMichi[1]],
    ['でも、なでるだけで、', sQ[0]],
    ['体の中は変わるのか。', sQ[1]],
    ['アメリカの大学が、<br>学生249人を', s249[0]],
    ['4つの組に分けて調べた<br>（2019年）。', s249[1]],
    ['10分なでた人。', sKumi[0]],
    ['なでる人を見ていた人。', sKumi[1]],
    ['写真だけ見た人。', sKumi[2]],
    ['ただ待っていた人。', sKumi[3]],
    ['だ液に出るストレスの<br>ホルモンが低くなったのは、', sHiku[0]],
    ['なでた人たちだった。', sHiku[1]],
    ['見ているだけでも、<br>写真でも、', sTodoka[0]],
    ['なでた人には届かなかった。', sTodoka[1]],
    ['1か月後。会社員の<br>ひざの上は、', sJun[0]],
    ['毎晩、順番待ちになっている。', sJun[1]],
    ['結果：たった10分<br>なでるだけで、', sKekka[0]],
    ['体のストレスのホルモンが<br>低くなっていた。', sKekka[1]],
    ['なでて いやされていたのは、', sTwist[0]],
    ['なでている人のほうだった。', sTwist[1]],
    ['犬派？ 猫派？', sAsk],
  ],
  narr: { '10分': 'じゅっぷん', '30分': 'さんじゅっぷん', '249人': 'にひゃくよんじゅうきゅうにん', '4つの組': 'よっつのくみ', '分けて': 'わけて', '犬派': 'いぬは', '猫派': 'ねこは', 'だ液': 'だえき', '犬の': 'いぬの', '背中': 'せなか', '毎晩': 'まいばん', '帰り道': 'かえりみち', '足が': 'あしが', '届かなかった': 'とどかなかった' },
  send: '犬や猫と暮らしている友だちに うちの子の仕事 って送って。',
  note: '研究は10分ふれあった直後の数字で、差は小さめです。1か月続けた研究ではありません。飼っていない人は、友だちの家や実家の犬猫でも。動物が嫌がったらすぐやめて、アレルギーの人は無理しないでください。人物と動物は架空です',
  src: 'Pendry P, Vandagriff JL. AERA Open 2019;5(2)（大学生249人を4つの組に分けて、10分のふれあいの後のだ液のコルチゾールを比べた）',
  meta: {
    id: '0871', v2: true,
    hookLine: '玄関のドアを開けた会社員の足もとに、犬と猫がポンポンと現れて、いっせいにすり寄ってくる。',
    series: '人体の限界', hookType: 'H2', cat: '体・健康',
    title: 'もしも1か月、毎日10分 犬や猫をなでたら？',
    titleHtml: 'もしも1か月、<br>毎日10分 犬や猫を<br>なでたら？',
    mood: 'hopeful', seed: 871, hits: [0.2, [17, 0.3]], risers: [[16]], impacts: [[10, 0.4], [17, 0.3], [23, 0.4]],
    sfx: [[TP, 'poof'], [TP + 0.2, 'poof'], [[6, 0.1], 'whoosh']],
    ask: '犬派？ 猫派？',
    hashtags: ['もしもラボ', 'もしも', '犬', '猫', '人体の限界'],
    endStats: [['なでた時間', 'たった10分', ''], ['ストレスのホルモン', 'なでた人が低い', '10分の直後'], ['調べた人', '大学生 249人', '4つの組・2019年']],
    sources: '出典：Pendry・Vandagriff AERA Open 2019;5(2)<br>※10分の直後の数字で、差は小さめです。人物と動物は架空です',
  },
});
