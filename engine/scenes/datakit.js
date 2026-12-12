import * as THREE from 'three';
import { rng, mat, box, clamp, easeOut } from '../lib.js';
import { makeMan, makeWoman, label } from '../satire-kit.js';

// =====================================================
// datakit：研究・統計の数字を見せる場面の部品（0804〜。どのシーン S にも置ける）
//   makeDataStage(S, {x, z, floor, back})：暗い床と奥の壁とライト（データの場面の背景）。返り値 { light, back, floor }
//   makeStudyCrowd(S, {x, z, n, cols, seed})：研究で追いかけた人たち（人形の並び）。set(k, t) で前の列から k の割合だけ出る
//   makePeds(S, {x, z, names, gap, w, d})：比べる台（2〜7本）。set(i, h, {color, val, show}) で高さと上の数字、hide()
//     台の名前は台の前、数字は台の上に出る（label の座布団つき・手前に描く）
// =====================================================

function makeDataStage(S, { x = 0, z = 0, floor = '#2c3446', back = '#242a3a', light = 20 } = {}) {
  const f = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), mat(floor, { depthWrite: false })); f.rotation.x = -Math.PI / 2; f.position.set(x, 0.01, z - 4); f.renderOrder = -0.8; S.add(f);
  const b = box(30, 12, 0.2, mat(back)); b.position.set(x, 6, z - 14); S.add(b);
  const l = new THREE.PointLight(0xffffff, light, 24, 1.1); l.position.set(x, 4.5, z + 4); S.add(l);
  return { floor: f, back: b, light: l };
}

const SH = ['#2f4a7a', '#3f8f6b', '#8a7a5a', '#59606e', '#a87ab0', '#7a9ac0', '#c8a070', '#8ab08a'];
const HA = ['#1d1a19', '#9a9a9a', '#6a4a2a', '#3a2620'];
function makeStudyCrowd(S, { x = 0, z = -4, n = 60, cols = 10, dx = 0.62, dz = 0.75, seed = 1, scale = 1 } = {}) {
  const r = rng(seed); const people = [];
  for (let i = 0; i < n; i++) {
    const w = r() < 0.5;
    const p = w ? makeWoman({ shirt: SH[(i * 3) % SH.length], hair: HA[i % HA.length] }) : makeMan({ shirt: SH[(i * 5 + 1) % SH.length], hair: HA[(i + 1) % HA.length], bald: r() < 0.2 });
    const c = i % cols, row = Math.floor(i / cols);
    p.position.set(x + (c - (cols - 1) / 2) * dx + (row % 2) * dx * 0.5, 0, z - row * dz); p.scale.setScalar(scale);
    p.rotation.y = (r() - 0.5) * 0.3; p.visible = false; S.add(p); people.push(p);
  }
  function set(k, t = 0) { const m = Math.round(clamp(k) * n); people.forEach((p, i) => { p.visible = i < m; if (p.visible) p.userData.head.rotation.y = Math.sin(t * 1.3 + i) * 0.15; }); }
  return { people, set };
}

function makePeds(S, { x = 0, z = 0, names = [], gap = 1.4, w = 0.9, d = 0.6, color = '#8a92a2', nameSize = 0.62, valSize = 0.78 } = {}) {
  const peds = names.map((nm, i) => {
    const px = x + (i - (names.length - 1) / 2) * gap;
    const b = box(w, 1, d, mat(color)); b.geometry.translate(0, 0.5, 0); b.position.set(px, 0, z); S.add(b);
    const l = label(nm, { w: 512, size: 92, color: '#fff', bg: 'rgba(30,34,44,.94)', sx: nameSize }); l.position.set(px, -0.05, z + d / 2 + 0.1); S.add(l);
    const v = label(' ', { w: 640, size: 110, color: '#2a1a00', bg: 'rgba(255,255,255,.97)', sx: valSize }); S.add(v);
    return { b, l, v, x: px, base: b.material };
  });
  function set(i, h, { color = null, val = null, show = true, t = 1 } = {}) {
    const p = peds[i]; p.b.visible = show; p.l.visible = show;
    const hh = Math.max(0.001, h * easeOut(clamp(t))); p.b.scale.y = hh;
    if (color) { if (!p.b.userData.m || p.b.userData.c !== color) { p.b.userData.m = mat(color); p.b.userData.c = color; } p.b.material = p.b.userData.m; } else p.b.material = p.base;
    if (val && show) { p.v.userData.set(val); p.v.visible = true; p.v.position.set(p.x, hh + 0.42, z + 0.1); } else p.v.visible = false;
  }
  function hide() { peds.forEach(p => { p.b.visible = false; p.l.visible = false; p.v.visible = false; }); }
  hide();
  return { peds, set, hide };
}

export { makeDataStage, makeStudyCrowd, makePeds };
