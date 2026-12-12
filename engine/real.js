// リアル版（2026/12/12〜 もしもラボの作り）の共通部品。
// 背景＝Blender の写真1枚（engine/real/<番号>/scenes.py）、人物＝いつもの箱の人形をブレンダーの光で描いた透過PNG（sprites.py）。
// それをここで重ねて動かす。吹き出し・図解は HTML（#gfx）。見本は engine/videos/0692r.js、作り方は docs/REAL.md。
import * as THREE from 'three';
import { clamp, lerp, ease, easeBack, fade, renderer } from './lib.js';

renderer.setSize(1080, 1920, false); // 写真なので 1080×1920 で描く（ふだんの 720×1280 だと甘くなる）
renderer.localClippingEnabled = true;

export const S = new THREE.Scene();
S.background = new THREE.Color('#000');
export const cam = new THREE.OrthographicCamera(-540, 540, 960, -960, -10, 10);
const geo = new THREE.PlaneGeometry(1080, 1920);
const A = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true }));
const B = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true }));
B.position.z = 1; S.add(A); S.add(B);
export const TEX = {};
export const R = { SPM: null, CS: {} }; // SPM＝sprites/meta.json。CS＝人物ごとの背の補正（{oji: 1.1} のように名前の頭で）

// ---------- 背景 ----------
export const view = { z: 1, x: 0, y: 0 }; // 今のカメラ（人物も同じだけ寄せる）
function put(m, name, z, x = 0, y = 0, op = 1, dark = 1) {
  m.material.map = TEX[name]; m.material.opacity = op; m.material.needsUpdate = true; m.visible = op > 0.001;
  m.material.color.setScalar(dark);
  m.scale.set(z, z, 1);
  const mx = (z - 1) * 540, my = (z - 1) * 960;
  m.position.x = -x * mx; m.position.y = -y * my;
}
// 背景1枚をゆっくり寄せる。z＝寄り（1〜1.1）、x・y＝寄る方向（-1〜1）、dark＝暗くする（図解を重ねるとき 0.3〜0.5）
export function shot(name, t, dur, z0, z1, x0 = 0, x1 = 0, y0 = 0, y1 = 0, dark = 1) {
  const u = ease(clamp(t / dur));
  const z = lerp(z0, z1, u), x = lerp(x0, x1, u), y = lerp(y0, y1, u);
  put(A, name, z, x, y, 1, dark); B.visible = false; view.z = z; view.x = x; view.y = y;
  return S;
}
// 背景 na から nb へ、tc 秒から d 秒かけて溶かす
export function swap(na, nb, t, tc, d, dur, z0, z1, x0 = 0, x1 = 0, y0 = 0, y1 = 0, dark = 1) {
  const u = ease(clamp(t / dur)); const z = lerp(z0, z1, u), x = lerp(x0, x1, u), y = lerp(y0, y1, u);
  put(A, na, z, x, y, 1, dark); put(B, nb, z, x, y, clamp((t - tc) / d), dark); view.z = z; view.x = x; view.y = y;
  return S;
}
// 画面の座標（左上原点）の四角に板を置く（今のカメラの寄りに合わせる）。z を 1.5 くらいにすると人物より奥になる
export function screenRect(m, x, y, w, h) {
  const Z = view.z, mx = (Z - 1) * 540, my = (Z - 1) * 960;
  m.position.x = (x + w / 2 - 540) * Z - view.x * mx; m.position.y = (960 - (y + h / 2)) * Z - view.y * my;
  m.scale.set(w * Z, h * Z, 1);
}
export function plate(color, z = 1.5) { // screenRect で置く板（色 or あとで map を入れる）
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: color || '#fff', transparent: true, opacity: 0, depthTest: false }));
  m.position.z = z; S.add(m); return m;
}

// ---------- 人物 ----------
// 画面の座標（左上が 0,0。1080×1920）で置く。x・y は足もと。h は人の背の高さ（px）、
// clip はそれより下を描かない線（カウンターや机の向こうに立つとき）。flip で左右反転、lift で浮かす、sx・sy で伸び縮み、rot で傾け、op で透明度、dark で暗く
const POOL = [];
let used = 0;
function newSprite() {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, clippingPlanes: [new THREE.Plane(new THREE.Vector3(0, 1, 0), 9999)] });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  g.add(m); S.add(g);
  return { g, m, mat };
}
export function chr(name, o) {
  if (used >= POOL.length) POOL.push(newSprite());
  const s = POOL[used++];
  const SPM = R.SPM, meta = SPM.sprites[name];
  if (!meta) throw new Error('スプライトがない：' + name);
  const cs = R.CS[name.split('_')[0]] || 1;
  const k = (o.h || 600) * cs / SPM.standH; // 画面px / 画像px
  const w = SPM.w * k, h = SPM.h * k;
  s.mat.map = TEX[name]; s.mat.needsUpdate = true;
  s.mat.opacity = o.op == null ? 1 : o.op;
  s.mat.color.setScalar(o.dark == null ? 1 : o.dark);
  if (o.tint) s.mat.color.set(o.tint);
  s.m.scale.set(w * (o.flip ? -1 : 1), h, 1);
  const ax = (meta.ax != null ? meta.ax : SPM.ax), ay = (meta.ay != null ? meta.ay : SPM.ay);
  s.m.position.set((SPM.w / 2 - ax) * k * (o.flip ? -1 : 1), (ay - SPM.h / 2) * k, 0);
  const Z = view.z, mx = (Z - 1) * 540, my = (Z - 1) * 960;
  const wx = (o.x - 540) * Z - view.x * mx, wy = (960 - o.y) * Z - view.y * my;
  s.g.position.set(wx, wy + (o.lift || 0) * Z, 2 + used * 0.01 + (o.zo || 0));
  s.g.scale.set(Z * (o.sx || 1), Z * (o.sy || 1), 1);
  s.g.rotation.z = o.rot || 0;
  const cy = o.clip != null ? (960 - o.clip) * Z - view.y * my : -99999;
  s.mat.clippingPlanes[0].constant = -cy;
  s.g.visible = s.mat.opacity > 0.001;
  return s;
}

// ---------- 動きの部品 ----------
export const bob = (t, f = 1.6, a = 6) => -Math.abs(Math.sin(t * Math.PI * f)) * a;     // 小さく弾む（歩き）
export const breathe = (t, f = 0.9) => 1 + 0.012 * Math.sin(t * Math.PI * 2 * f);       // 息（sy に入れる）
export const pop = (t, t0 = 0, d = 0.35) => easeBack(clamp((t - t0) / d));              // ぽんと出る
export const talkOpen = (t, rate = 7.5) => (Math.sin(t * Math.PI * 2 * rate) + Math.sin(t * 17.3)) > 0.2; // 口パク（口あり・なしの2枚を切り替える）
export function hop(t, t0, d = 0.45, hgt = 60) { // ぴょん（着地でつぶれる）。返り値をそのまま chr の o に混ぜる
  const u = (t - t0) / d;
  if (u < 0 || u > 1.25) return { lift: 0, sx: 1, sy: 1 };
  if (u > 1) { const q = (u - 1) / 0.25; const sq = Math.sin(q * Math.PI) * 0.1; return { lift: 0, sx: 1 + sq, sy: 1 - sq }; }
  return { lift: Math.sin(u * Math.PI) * hgt, sx: 0.96, sy: 1.05 };
}
export const shake = (t, a = 6, f = 38) => Math.sin(t * f) * a + Math.sin(t * f * 1.7) * a * 0.5;
export const frames = (t, names, per = 0.13) => names[Math.floor(t / per) % names.length]; // コマ送り（歩き4枚など）

// ---------- 吹き出し・図解（HTML） ----------
// makeGfx({ bubs: {key: [文字, 文字色, 背景色]}, css: 追加のCSS, html: 追加のHTML, ids: 毎フレーム消す要素のid })
const BASE_CSS = `
#gfx{position:absolute;inset:0;pointer-events:none;font-family:"Noto Sans CJK JP","Noto Sans JP",sans-serif}
#gfx .bub{position:absolute;padding:16px 34px;border-radius:26px;font-size:46px;font-weight:900;white-space:nowrap;opacity:0;
  box-shadow:0 12px 30px rgba(0,0,0,.3);transform-origin:50% 100%}
#gfx .bub:after{content:"";position:absolute;left:50%;bottom:-18px;margin-left:-16px;border:16px solid transparent;border-top-color:inherit;border-bottom:0}
#gfx .heart{position:absolute;font-size:46px;color:#ff8fb8;opacity:0;text-shadow:0 4px 10px rgba(0,0,0,.2)}
`;
const G = { bubs: {}, ids: [], offs: [] };
export const $g = id => document.getElementById(id);
export function makeGfx({ bubs = {}, css = '', html = '', ids = [] } = {}) {
  const st = document.createElement('style'); st.textContent = BASE_CSS + css; document.head.appendChild(st);
  const gfx = document.createElement('div'); gfx.id = 'gfx';
  let h = '';
  for (const [k, [t, c, b]] of Object.entries(bubs)) h += `<div class="bub" id="b_${k}" style="color:${c};background:${b};border-color:${b}">${t}</div>`;
  for (let i = 0; i < 14; i++) h += `<div class="heart" id="h${i}">♥</div>`;
  gfx.innerHTML = h + html;
  document.getElementById('stage').insertBefore(gfx, document.getElementById('sub'));
  G.bubs = bubs; G.ids = ids;
  return gfx;
}
export function onFrame(f) { G.offs.push(f); } // 毎フレームの頭で消したいもの（三次元の板など）
function gfxOff() {
  for (const k in G.bubs) $g('b_' + k).style.opacity = 0;
  for (const id of G.ids) $g(id).style.opacity = 0;
  for (let i = 0; i < 14; i++) { const e = $g('h' + i); if (e) e.style.opacity = 0; }
  for (const f of G.offs) f();
}
// 吹き出し：x・y はしっぽの先（話している人の頭の上）。t0 で出て t1 で消える
export function bub(k, x, y, t, t0, t1 = 99) {
  const e = $g('b_' + k), u = pop(t, t0, 0.3);
  e.style.opacity = t >= t0 ? fade(t, t0, t1, 0.15) : 0; e.style.left = x + 'px'; e.style.top = y + 'px';
  e.style.transform = `translate(-50%,-100%) scale(${0.5 + 0.5 * u})`;
}
export function hearts(t, k, cx, cy) { // ハートがふわふわ上がる（k＝0〜1 の強さ）
  for (let i = 0; i < 14; i++) { const e = $g('h' + i); const ph = (t * 0.45 + i / 14) % 1; e.style.opacity = k * (ph < 0.8 ? 1 : (1 - ph) * 5) * 0.9;
    e.style.left = (cx + Math.sin(i * 2.3 + t) * 140) + 'px'; e.style.top = (cy - ph * 300) + 'px'; e.style.transform = `scale(${0.6 + (i % 3) * 0.25})`; }
}

// ---------- 場面をつなぐ ----------
export function wrap(f) { return t => { used = 0; gfxOff(); const r = f(t); for (let i = used; i < POOL.length; i++) POOL[i].g.visible = false; return r; }; }

// 素材を読む：dir は '../assets/real<番号>/'（videos/ から見た場所）、bg は背景の名前、sp は人物の名前、extra は {key: 'ファイル名'}
export function loadReal(dir, bg, sp, extra = {}) {
  const loader = new THREE.TextureLoader();
  const base = new URL('./videos/' + dir, import.meta.url).href;
  const load = (key, file) => new Promise((res, rej) => loader.load(new URL(file, base).href, tx => {
    tx.colorSpace = THREE.SRGBColorSpace; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.anisotropy = 8; TEX[key] = tx; res();
  }, undefined, () => rej(new Error('素材がない：' + dir + file + '（bash tools/real-assets.sh で作る）'))));
  return fetch(new URL('sprites/meta.json', base).href).then(r => { if (!r.ok) throw new Error('素材がない：' + dir + 'sprites/meta.json（bash tools/real-assets.sh で作る）'); return r.json(); }).then(m => {
    R.SPM = m;
    return Promise.all([...bg.map(n => load(n, n + '.jpg')), ...sp.map(n => load(n, 'sprites/' + n + '.png')),
      ...Object.entries(extra).map(([k, f]) => load(k, f))]);
  });
}
