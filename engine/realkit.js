// リアル版の図解と組み立ての部品（2026/12/22 0852〜）。real.js の上に乗せて、1本の js を短く書くためのもの。
//   K.big / grid / bars / cols / two / line / paper / chat / steam：よく使う図解（HTML）。毎フレーム wrap が消すので、場面の中で呼ぶだけ
//   film({ dir, bg, sp, bubs, css, html, ids, shot0, plan, narr, send, note, src, meta })：字幕の時間割・読みがな・キャプション・素材の読み込みまでまとめてやる
//   K.four：4つの組のカード（研究の組分け。2026/12/25 0867〜）
//   K.batt（電池）・K.rain（小銭が降る）・K.sheet（足し算の紙）：2026/12/26 0872〜
//   K.gauge（針のメーター）・K.grid の per を 16 くらいにすると170人まで：2026/12/30 0882〜
//   two(f)：字幕2つにまたがる場面（[a, b] を返す）。three(f) は3つ
import { clamp, lerp, ease, easeOut, easeBack, fade } from './lib.js';
import { runStory, endCard, setTop, setHud } from './story.js';
import { cam, makeGfx, $g, wrap, loadReal } from './real.js';
import { planTimes } from './scenes/fitness.js';

export const GOLD = '#ffd27a', RED = '#ff8a7a', GREEN = '#7ff0a0', BLUE = '#9cc8ff', GRAY = '#8a90a0', PINK = '#ffa8c4';
const SH = 'text-shadow:0 4px 14px rgba(0,0,0,.65)';
const CSS = `
#gfx .kbig{position:absolute;left:50%;top:400px;width:980px;margin-left:-490px;text-align:center;color:#fff;font-weight:900;opacity:0;${SH}}
#gfx .kbig i{display:block;font-style:normal;font-size:46px;margin-bottom:14px}
#gfx .kbig b{display:block;font-size:140px;line-height:1.1;white-space:nowrap}
#gfx .kbig span{display:block;font-size:46px;margin-top:16px;line-height:1.35}
#gfx .kgrid{position:absolute;left:50%;top:290px;width:680px;margin-left:-340px;opacity:0;color:#fff;font-weight:900;text-align:center}
#gfx .kgrid .g{display:grid;gap:8px}
#gfx .kgrid .g i{display:block;position:relative;height:50px;background:none}
#gfx .kgrid .g i:before{content:"";position:absolute;left:50%;top:0;width:20px;height:20px;margin-left:-10px;border-radius:7px;background:var(--c,#5a5e6a)}
#gfx .kgrid .g i:after{content:"";position:absolute;left:50%;top:23px;width:34px;height:27px;margin-left:-17px;border-radius:9px 9px 3px 3px;background:var(--c,#5a5e6a)}
#gfx .kgrid.sq .g i:before{display:none}
#gfx .kgrid.sq .g i:after{left:10%;top:4px;width:80%;height:42px;margin:0;border-radius:6px}
#gfx .kgrid .lg{margin-top:18px;font-size:42px;line-height:1.3;${SH}}
#gfx .kbars{position:absolute;left:80px;right:80px;top:340px;opacity:0;color:#fff;font-weight:900}
#gfx .kbars .row{position:relative;height:160px;margin-bottom:26px;display:none}
#gfx .kbars .lab{font-size:44px;${SH}}
#gfx .kbars .bar{position:absolute;left:0;top:64px;height:84px;border-radius:0 18px 18px 0;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .kbars .val{position:absolute;top:68px;font-size:58px;white-space:nowrap;${SH}}
#gfx .kcols{position:absolute;left:70px;right:70px;top:300px;height:680px;opacity:0;display:flex;align-items:flex-end;justify-content:space-around;color:#fff;font-weight:900}
#gfx .kcols .c{position:relative;flex:1;height:100%;display:none}
#gfx .kcols .bar{position:absolute;left:50%;width:170px;margin-left:-85px;bottom:110px;border-radius:18px 18px 0 0;box-shadow:0 10px 24px rgba(0,0,0,.35)}
#gfx .kcols .lab{position:absolute;left:-10px;right:-10px;top:582px;text-align:center;font-size:36px;line-height:1.2;white-space:nowrap;${SH}}
#gfx .kcols .val{position:absolute;left:-30px;right:-30px;text-align:center;font-size:58px;white-space:nowrap;${SH}}
#gfx .ktwo{position:absolute;left:50%;top:380px;width:980px;margin-left:-490px;display:flex;justify-content:space-between;align-items:center;opacity:0;color:#fff;font-weight:900;text-align:center}
#gfx .ktwo .p{width:450px;padding:34px 0 38px;border-radius:32px;background:rgba(16,20,30,.62);border:4px solid var(--c,#8a90a0)}
#gfx .ktwo .p i{display:block;font-style:normal;font-size:42px;line-height:1.25}
#gfx .ktwo .p b{display:block;font-size:100px;line-height:1.15;margin-top:12px;color:var(--c,#fff);white-space:nowrap}
#gfx .ktwo .p span{display:block;font-size:34px;margin-top:8px;opacity:.9}
#gfx .kfour{position:absolute;left:70px;top:330px;width:940px;display:grid;grid-template-columns:1fr 1fr;gap:26px;opacity:0;color:#fff;font-weight:900;text-align:center}
#gfx .kfour .p{height:270px;padding-top:44px;border-radius:32px;background:rgba(16,20,30,.66);border:5px solid var(--c,#8a90a0);box-sizing:border-box}
#gfx .kfour .p i{display:block;font-style:normal;font-size:46px;line-height:1.25}
#gfx .kfour .p b{display:block;font-size:64px;line-height:1.2;margin-top:12px;color:var(--c,#fff);white-space:nowrap}
#gfx .kline{position:absolute;left:60px;top:310px;width:960px;height:680px;opacity:0;overflow:visible}
#gfx .kline text{fill:#fff;font-weight:900;font-family:"Noto Sans CJK JP",sans-serif;paint-order:stroke;stroke:rgba(0,0,0,.55);stroke-width:8px}
#gfx .kpaper{position:absolute;border-radius:10px;background:#fbfaf2;box-shadow:0 18px 40px rgba(0,0,0,.45);opacity:0;text-align:center;color:#2a2f3a;font-weight:900}
#gfx .kpaper b{display:block;font-size:46px;line-height:1.2}
#gfx .kpaper i{display:block;height:3px;background:#c8c6ba;margin:16px 30px 0}
#gfx .kchat{position:absolute;left:50%;width:640px;margin-left:-320px;padding:26px 26px 30px;border-radius:46px;background:#141821;border:7px solid #2c323e;box-shadow:0 26px 60px rgba(0,0,0,.55);opacity:0;color:#fff}
#gfx .kchat h4{margin:0 0 14px;text-align:center;font-size:32px;font-weight:900;color:#c8d0e0}
#gfx .kchat p{margin:12px 0 0;padding:14px 26px;border-radius:28px;font-size:40px;font-weight:700;line-height:1.3;width:max-content;max-width:480px;opacity:0;background:#2c3546}
#gfx .kchat p.me{margin-left:auto;background:#3f7f5a}
#gfx .kbat{position:absolute;opacity:0;border:12px solid #fff;border-radius:30px;box-sizing:border-box;background:rgba(14,18,28,.72);box-shadow:0 16px 36px rgba(0,0,0,.45)}
#gfx .kbat:after{content:"";position:absolute;right:-32px;top:28%;width:18px;height:44%;border-radius:0 10px 10px 0;background:#fff}
#gfx .kbat s{position:absolute;left:10px;top:10px;bottom:10px;border-radius:12px;display:block}
#gfx .kbat u{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-decoration:none;color:#fff;font-weight:900;${SH}}
#gfx .kbat em{position:absolute;left:-200px;right:-200px;top:-74px;text-align:center;font-style:normal;color:#fff;font-weight:900;font-size:44px;${SH}}
#gfx .kcoin{position:absolute;width:76px;height:76px;margin:-38px;border-radius:50%;background:radial-gradient(circle at 36% 30%,#fff3c4,#e8bc4a 46%,#b8862a);border:5px solid #a87820;box-sizing:border-box;box-shadow:0 8px 18px rgba(0,0,0,.35);opacity:0}
#gfx .ksheet{position:absolute;left:50%;width:860px;margin-left:-430px;background:#fbfaf4;border-radius:14px;box-shadow:0 22px 48px rgba(0,0,0,.5);opacity:0;color:#2a2f3a;font-weight:900;box-sizing:border-box;padding:26px 40px 22px}
#gfx .ksheet h5{margin:0 0 8px;text-align:center;font-size:42px;border-bottom:4px dashed #b8b4a4;padding-bottom:16px}
#gfx .ksheet p{margin:0;height:104px;display:flex;justify-content:space-between;align-items:center;font-size:42px;border-bottom:2px solid #dedaca;white-space:nowrap}
#gfx .ksheet p b{font-size:58px}#gfx .ksheet p.go{border:0;height:124px;color:#c8322e;font-size:50px}#gfx .ksheet p.go b{font-size:80px}
#gfx .kgau{position:absolute;opacity:0;overflow:visible;filter:drop-shadow(0 16px 26px rgba(0,0,0,.5))}
#gfx .kgau text{font-weight:900;font-family:"Noto Sans CJK JP",sans-serif}
#gfx .kst{position:absolute;width:90px;height:90px;margin:-45px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.75),rgba(255,255,255,0) 68%);opacity:0;filter:blur(6px)}
`;
const N = 170, ST = 18; // 四角・人は170個まで（0885 の164人。2026/12/30）
const HTML = `<div class="kbig" id="kbig"><i id="kbL"></i><b id="kbB"></b><span id="kbS"></span></div>
<div class="kgrid" id="kgrid"><div class="g" id="kgg">${'<i></i>'.repeat(N)}</div><div class="lg" id="kgl"></div></div>
<div class="kbars" id="kbars">${[0, 1, 2, 3].map(i => `<div class="row" id="kr${i}"><div class="lab"></div><div class="bar"></div><div class="val"></div></div>`).join('')}</div>
<div class="kcols" id="kcols">${[0, 1, 2, 3, 4].map(i => `<div class="c" id="kc${i}"><div class="bar"></div><div class="val"></div><div class="lab"></div></div>`).join('')}</div>
<div class="ktwo" id="ktwo">${[0, 1].map(i => `<div class="p" id="kt${i}"><i></i><b></b><span></span></div>`).join('')}</div>
<div class="kfour" id="kfour">${[0, 1, 2, 3].map(i => `<div class="p" id="kf${i}"><i></i><b></b></div>`).join('')}</div>
<svg class="kline" id="kline" viewBox="0 0 960 680"></svg>
<svg class="kgau" id="kgau" viewBox="0 0 600 430"></svg>
<div class="kpaper" id="kpaper"></div>
<div class="kchat" id="kchat"></div>
<div class="ksheet" id="ksheet"></div>
${[0, 1, 2, 3, 4].map(i => `<div class="kbat" id="kb${i}"><s></s><u></u><em></em></div>`).join('')}
${Array.from({ length: 26 }, (_, i) => `<div class="kcoin" id="kco${i}"></div>`).join('')}
${Array.from({ length: ST }, (_, i) => `<div class="kst" id="kst${i}"></div>`).join('')}`;
const IDS = ['kbig', 'kgrid', 'kbars', 'kcols', 'ktwo', 'kfour', 'kline', 'kgau', 'kpaper', 'kchat', 'ksheet', ...[0, 1, 2, 3, 4].map(i => 'kb' + i), ...Array.from({ length: 26 }, (_, i) => 'kco' + i), ...Array.from({ length: ST }, (_, i) => 'kst' + i)];
const html = (id, h) => { const e = $g(id); if (e._h !== h) { e.innerHTML = h; e._h = h; } return e; };
let stUsed = 0;

export const K = {
  // 大きな数字：上の小さな説明 lab・数字 b・下の説明 s
  big(t, b, s = '', { lab = '', col = '#fff', y = 400, size = 140 } = {}) {
    const e = $g('kbig'); e.style.opacity = fade(t, 0.05, 99, 0.2); e.style.top = y + 'px';
    html('kbL', lab); html('kbB', b); html('kbS', s); $g('kbB').style.color = col; $g('kbB').style.fontSize = size + 'px';
    $g('kbB').style.transform = `scale(${0.7 + 0.3 * easeBack(clamp((t - 0.05) / 0.35))})`;
  },
  // 人（か家）を total 個ならべて n 個に色をつける。from＝もう色がついている数
  grid(t, n, col, lab, { total = 100, per = 10, sq = false, from = 0, n2 = 0, col2 = '#fff' } = {}) {
    const g = $g('kgrid'); g.style.opacity = fade(t, 0.05, 99, 0.2); g.className = 'kgrid' + (sq ? ' sq' : '');
    $g('kgg').style.gridTemplateColumns = `repeat(${per},1fr)`;
    const c = $g('kgg').children, k = Math.round(lerp(from, n, clamp((t - 0.2) / 0.8)));
    for (let i = 0; i < N; i++) { c[i].style.display = i < total ? 'block' : 'none'; c[i].style.setProperty('--c', i < Math.min(n2, k) ? col2 : i < k ? col : '#5a5e6a'); }
    html('kgl', lab);
  },
  // 横棒 [[説明, 0〜1, 色, 数字], ...]。old＝もう出ている本数（動かさない）
  bars(t, rows, { old = 0, y = 340, max = 620 } = {}) {
    const g = $g('kbars'); g.style.opacity = old ? 1 : fade(t, 0.05, 99, 0.2); g.style.top = y + 'px';
    for (let i = 0; i < 4; i++) {
      const r = $g('kr' + i), d = rows[i]; r.style.display = d ? 'block' : 'none'; if (!d) continue;
      const u = i < old ? 1 : easeOut(clamp((t - 0.15 - (i - old) * 0.35) / 0.8)), w = 16 + d[1] * max * u;
      r.children[0].textContent = d[0]; r.children[1].style.width = w + 'px'; r.children[1].style.background = d[2];
      r.children[2].style.left = (w + 18) + 'px'; r.children[2].textContent = u > 0.95 ? d[3] : ''; r.children[2].style.color = d[4] || '#fff';
    }
  },
  // 縦棒 [[説明, 0〜1, 色, 数字], ...]
  cols(t, items, { old = 0 } = {}) {
    $g('kcols').style.opacity = old ? 1 : fade(t, 0.05, 99, 0.2);
    for (let i = 0; i < 5; i++) {
      const c = $g('kc' + i), d = items[i]; c.style.display = d ? 'block' : 'none'; if (!d) continue;
      const u = i < old ? 1 : easeOut(clamp((t - 0.15 - (i - old) * 0.3) / 0.8)), h = 10 + d[1] * 470 * u;
      c.children[0].style.height = h + 'px'; c.children[0].style.background = d[2];
      c.children[1].style.bottom = (h + 118) + 'px'; c.children[1].textContent = u > 0.9 ? d[3] : ''; c.children[1].style.color = d[4] || '#fff';
      html('kc' + i, c._h || c.innerHTML); c.children[2].innerHTML = d[0];
    }
  },
  // 左右でくらべる [{l, v, s, c}, {...}]。t1＝右が出る秒
  two(t, a, b, { t1 = 0.4, y = 380, t0 = 0.05 } = {}) {
    const g = $g('ktwo'); g.style.opacity = 1; g.style.top = y + 'px';
    [a, b].forEach((d, i) => {
      const e = $g('kt' + i), tt = i ? t1 : t0, u = clamp((t - tt) / 0.3);
      e.style.opacity = d ? u : 0; e.style.transform = `translateY(${(1 - easeOut(u)) * 40}px)`; if (!d) return;
      e.style.setProperty('--c', d.c || '#fff'); e.children[0].innerHTML = d.l; e.children[1].textContent = d.v; e.children[2].innerHTML = d.s || '';
    });
  },
  // 4つの組のカード [{l, v, c, on}, ...]（2×2）。on＝false で暗くする。old でもう出ている
  four(t, items, { y = 330, old = false, step = 0.3 } = {}) {
    const g = $g('kfour'); g.style.opacity = 1; g.style.top = y + 'px';
    items.forEach((d, i) => { const e = $g('kf' + i), u = old ? 1 : clamp((t - 0.05 - i * step) / 0.28); e.style.opacity = u * (d.on === false ? 0.38 : 1); e.style.transform = `translateY(${(1 - easeOut(u)) * 40}px) scale(${d.on === true ? 1.03 : 1})`; e.style.setProperty('--c', d.c || GRAY); e.children[0].innerHTML = d.l; e.children[1].textContent = d.v || ''; });
  },
  // 折れ線 [[説明, 値, 数字], ...]。y0〜y1 を縦の幅に。u で左から描く（秒 t から自動）
  line(t, pts, y0, y1, col = RED, { d = 1.4, hold = false } = {}) {
    const e = $g('kline'); e.style.opacity = hold ? 1 : fade(t, 0.05, 99, 0.2);
    const n = pts.length, X = i => 90 + i * (780 / (n - 1)), Y = v => 560 - (v - y0) / (y1 - y0) * 440;
    const u = hold ? n - 1 : ease(clamp((t - 0.2) / d)) * (n - 1); let p = `M${X(0)},${Y(pts[0][1])}`, out = '';
    for (let i = 1; i < n; i++) { if (u >= i) p += `L${X(i)},${Y(pts[i][1])}`; else if (u > i - 1) { const q = u - i + 1; p += `L${lerp(X(i - 1), X(i), q)},${lerp(Y(pts[i - 1][1]), Y(pts[i][1]), q)}`; } }
    out += `<line x1="50" y1="580" x2="910" y2="580" stroke="rgba(255,255,255,.55)" stroke-width="4"/><path d="${p}" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`;
    pts.forEach(([l, v, tx], i) => { const on = u >= i - 0.02; out += `<text x="${X(i)}" y="632" font-size="36" text-anchor="middle">${l}</text>`; if (on) out += `<circle cx="${X(i)}" cy="${Y(v)}" r="15" fill="#fff"/>` + (tx ? `<text x="${X(i)}" y="${Y(v) - 34}" font-size="46" text-anchor="middle">${tx}</text>` : ''); });
    e.innerHTML = out;
  },
  // 紙がバンと落ちてくる。h＝中身の HTML
  paper(t, t0, x, y, w, h, inner, rot = -5) {
    const e = html('kpaper', inner), u = clamp((t - t0) / 0.16);
    Object.assign(e.style, { left: x - w / 2 + 'px', top: y - h / 2 + 'px', width: w + 'px', height: h + 'px', opacity: u > 0 ? 1 : 0 });
    const sq = u >= 1 ? 0.05 * Math.max(0, 1 - (t - t0 - 0.16) / 0.16) : 0;
    e.style.transform = `translateY(${(1 - u) * -340}px) rotate(${rot + (1 - u) * -8}deg) scale(${1 + (1 - u) * 0.35 + sq},${1 + (1 - u) * 0.35 - sq})`;
  },
  // スマホのメッセージ。msgs＝[[秒, 文字, 自分なら1], ...]
  chat(t, head, msgs, y = 560) {
    const e = html('kchat', `<h4>${head}</h4>` + msgs.map(m => `<p class="${m[2] ? 'me' : ''}">${m[1]}</p>`).join('')); e.style.top = y + 'px'; e.style.opacity = fade(t, 0.02, 99, 0.2);
    msgs.forEach((m, i) => { const p = e.children[i + 1], u = clamp((t - m[0]) / 0.25); p.style.opacity = u; p.style.transform = `translateY(${(1 - easeOut(u)) * 26}px)`; });
  },
  // 電池（i＝0〜4 の何個目か、x・y＝まん中、lv＝残り 0〜1）。少ないと赤く点滅する。lab＝上の説明、tx＝中の文字
  batt(t, i, x, y, lv, { w = 320, lab = '', tx = '', op = 1 } = {}) {
    const e = $g('kb' + i), h = w * 0.46, low = lv < 0.3; Object.assign(e.style, { left: x - w / 2 + 'px', top: y - h / 2 + 'px', width: w + 'px', height: h + 'px', opacity: op, borderColor: low ? '#ffd8d0' : '#fff' });
    const f = e.children[0]; f.style.width = Math.max(0.05, low ? lv + 0.05 : lv) * (w - 44) + 'px'; f.style.background = low ? '#ff4a3a' : lv < 0.6 ? '#ffc23a' : '#5ae07a'; f.style.opacity = low ? 0.8 + 0.2 * Math.sin(t * 9) : 1;
    e.children[1].textContent = tx; e.children[1].style.fontSize = w * 0.2 + 'px'; e.children[2].textContent = lab;
  },
  // 針のメーター（x・y＝まん中、w＝幅、v＝0〜1 の針）。marks＝[[0〜1, 文字], ...]、lab＝下の説明、tx＝まん中の文字。左から緑・黄・赤
  gauge(t, x, y, w, v, { marks = [], lab = '', tx = '', zones = [0.3, 0.5], op = 1 } = {}) {
    const e = $g('kgau'), h = w * 430 / 600; Object.assign(e.style, { left: x - w / 2 + 'px', top: y - h / 2 + 'px', width: w + 'px', height: h + 'px', opacity: op });
    const P = (u, r) => { const a = Math.PI * (1 - u); return [300 + Math.cos(a) * r, 300 - Math.sin(a) * r]; };
    const arc = (a, b, c) => { const [x0, y0] = P(a, 205), [x1, y1] = P(b, 205); return `<path d="M${x0},${y0}A205,205 0 0 1 ${x1},${y1}" fill="none" stroke="${c}" stroke-width="58"/>`; };
    const [nx, ny] = P(clamp(v), 185), hot = v >= zones[1];
    e.innerHTML = `<rect x="6" y="14" width="588" height="410" rx="46" fill="#f4f2ea"/><rect x="26" y="34" width="548" height="370" rx="32" fill="#1c212c"/>` + arc(0, zones[0], '#4fc46a') + arc(zones[0], zones[1], '#f2b632') + arc(zones[1], 1, '#e2402f')
      + marks.map(([u, m]) => { const [a, b] = P(u, 138); return `<text x="${a}" y="${b + 10}" font-size="29" fill="#fff" text-anchor="middle">${m}</text>`; }).join('')
      + `<line x1="300" y1="300" x2="${nx}" y2="${ny}" stroke="#fff" stroke-width="13" stroke-linecap="round"/><circle cx="300" cy="300" r="24" fill="${hot ? '#ff5a48' : '#fff'}"/><text x="300" y="380" font-size="${tx.length > 9 ? 40 : 50}" fill="${hot ? '#ff8a7a' : '#fff'}" text-anchor="middle">${tx}</text>`
      + (lab ? `<text x="300" y="-14" font-size="40" fill="#fff" text-anchor="middle" stroke="rgba(0,0,0,.6)" stroke-width="8" paint-order="stroke">${lab}</text>` : '');
  },
  // 小銭が降る（x0〜x1 の間を y0 から y1 へ。n＝26枚まで）
  rain(t, x0, x1, y0, y1, { n = 26, k = 1, v = 0.75 } = {}) {
    for (let i = 0; i < n; i++) { const e = $g('kco' + i), ph = (t * v + i * 0.618) % 1, r = Math.abs(Math.sin(i * 12.9898 + 1.7) * 437.58) % 1; e.style.opacity = k * (ph < 0.05 ? ph * 20 : ph > 0.9 ? (1 - ph) * 10 : 1); e.style.left = lerp(x0, x1, r) + 'px'; e.style.top = lerp(y0, y1, ph * ph * 0.6 + ph * 0.4) + 'px'; e.style.transform = `scale(${(0.7 + (i % 4) * 0.13) * Math.max(0.2, Math.abs(Math.cos(t * 5 + i)))},${0.7 + (i % 4) * 0.13})`; }
  },
  // 足し算の紙。rows＝[[説明, 数字], ...]、n＝出ている行、go＝[説明, 数字] の合計（赤）、last＝最後の行が出てからの秒
  sheet(t, head, rows, { n = 9, go = null, y = 320, last = 9 } = {}) {
    const e = html('ksheet', `<h5>${head}</h5>` + rows.slice(0, n).map((r, i) => `<p><span>${r[0]}</span><b>${r[1]}</b></p>`).join('') + (go ? `<p class="go"><span>${go[0]}</span><b>${go[1]}</b></p>` : '')); e.style.opacity = 1; e.style.top = y + 'px';
    const q = e.children[e.children.length - 1], u = clamp(last / 0.25); q.style.opacity = u; q.style.transform = `translateX(${(1 - easeOut(u)) * 60}px)`;
  },
  // 湯気（x・y＝出どころ、k＝濃さ、s＝大きさ）。1場面で3か所まで
  steam(t, x, y, k = 1, s = 1) {
    for (let i = 0; i < 6 && stUsed < ST; i++) {
      const e = $g('kst' + stUsed++), ph = (t * 0.42 + i / 6) % 1;
      e.style.left = x + Math.sin(i * 2.1 + t * 1.6 + ph * 3) * 22 * s + 'px'; e.style.top = y - ph * 170 * s + 'px';
      e.style.opacity = k * Math.sin(ph * Math.PI) * 0.75; e.style.transform = `scale(${(0.7 + ph * 1.3) * s})`;
    }
  },
};
export const top = (t, lab, val, col = '#fff', t0 = 0.4) => setTop(lab, val, fade(t, t0, 99, 0.25), col);
export const hud = (lab, val) => setHud(lab, val, 1);

// ---------- 読みがな（小数と % だけ自動。ほかは narr に手で書く） ----------
const D = ['れい', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
function yomi4(n) {
  let s = ''; const q = [Math.floor(n / 1000), Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10];
  if (q[0]) s += { 1: 'せん', 3: 'さんぜん', 8: 'はっせん' }[q[0]] || D[q[0]] + 'せん';
  if (q[1]) s += { 1: 'ひゃく', 3: 'さんびゃく', 6: 'ろっぴゃく', 8: 'はっぴゃく' }[q[1]] || D[q[1]] + 'ひゃく';
  if (q[2]) s += (q[2] > 1 ? D[q[2]] : '') + 'じゅう';
  if (q[3]) s += D[q[3]];
  return s;
}
export function yomi(str) {
  const [a, b] = str.replace(/,/g, '').split('.'); const n = Number(a);
  let s = n === 0 ? 'れい' : (n >= 10000 ? yomi4(Math.floor(n / 10000)) + 'まん' : '') + yomi4(n % 10000);
  if (b) s = s.replace(/いち$/, 'いっ').replace(/じゅう$/, 'じゅっ').replace(/はち$/, 'はっ') + 'てん' + [...b].map(c => (c === '0' ? 'ぜろ' : D[c])).join('');
  return s;
}
function autoNarr(texts) {
  const o = {}; for (const s of texts) for (const m of s.replace(/<br>/g, '').replace(/（[^）]*）/g, '').matchAll(/(\d[\d,]*(?:\.\d+)?)(%?)/g)) if (m[1].includes('.') || m[2]) o[m[0]] = yomi(m[1]) + (m[2] ? 'パーセント' : '');
  return o;
}

export const two = f => [(t, d) => f(t, 2 * d), (t, d) => f(t + d, 2 * d)];
export const three = f => [0, 1, 2].map(i => (t, d) => f(t + i * d, 3 * d));
export function film({ dir, bg, sp, extra = {}, bubs = {}, css = '', html: h = '', ids = [], shot0, plan, narr = {}, send, note, src, meta, start = 3.0 }) {
  makeGfx({ bubs, css: CSS + css, html: HTML + h, ids: [...IDS, ...ids] });
  const texts = plan.map(p => p[0]);
  const N0 = { ...autoNarr(texts), '日本': 'にほん', '1か月後': 'いっかげつご', '1日目': 'いちにちめ', '1週間後': 'いっしゅうかんご', '2週間後': 'にしゅうかんご', '結果：': '結果、', '本音': 'ほんね', ...narr };
  const NARR = Object.fromEntries(Object.entries(N0).sort((a, b) => b[0].length - a[0].length)); // 長い語から先に置きかえる（21.4kg が 21.4 に先を越されないように）
  // （）だけの字幕は最後の 。 を取る（声が 。 だけになるのを防ぐ）
  const P = planTimes(plan.map(([x, f]) => [x.replace(/^(（[^）]*）)。$/, '$1'), f]), { shot0, endCard, start, end: 61.6, narr: NARR });
  const at = v => (typeof v === 'number' ? v : P.at(v[0], v[1] || 0)); // 秒そのもの か [字幕の番号, ずらす秒]
  const M = typeof meta === 'function' ? meta(P) : meta;
  for (const k of ['hits', 'risers', 'impacts']) M[k] = (M[k] || []).map(at);
  M.sfx = (M.sfx || []).map(([a, ...r]) => [at(a), ...r]);
  // キャプション：題名・0秒目・字幕の文（。で改行）・送り先・質問・注意・出典
  const body = texts.slice(0, -1).join('').replace(/<br>/g, '').replace(/([。])(?!）)/g, '$1\n').replace(/((?:日目|[分間月]後)。)\n/g, '$1').replace(/）(\d+(?:日目|分後|週間後)|国は)/g, '）\n$1').replace(/\n(でも|結果：)/g, '\n\n$1').trim();
  M.caption = `${M.title}\n\n${M.hookLine}\n${body}\n\n${send}\n\n${M.ask} コメントで教えて。\n\n※もしもの話です。${note}\n出典：${src}`;
  M.narr = NARR;
  const shots = P.shots.map(s => ({ ...s, f: wrap(t => { stUsed = 0; return s.f(t); }) }));
  loadReal(dir, bg, sp, extra).then(() => runStory({ shots, subs: P.subs, duration: 65.0, camera: cam, meta: M }));
  return P;
}
