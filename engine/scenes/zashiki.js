import * as THREE from 'three';
import { clamp, mat, box } from '../lib.js';

// =====================================================
// zashiki：居酒屋の座敷（0753 から。飲み会の回で使い回す）
//  makeZashiki(S, {x, z, w, d, seats})：畳の床（縁の線つき）・奥の障子・左右の壁・座卓・座布団・天井の明かり。
//    userData.seats[i] = {x, z, ry}（座卓の両側に向かい合わせ。手前側は背中がカメラに向く）、userData.tableY（座卓の天板の高さ）
//  sitZ(p, seat, {kneel})：人を座布団に座らせる（脚を前に出してあぐら風。毎コマ呼ぶ。最初に poseClear など）
//  makeJug({liquid, h})：取っ手つきのジョッキ（liquid: beer / oolong / water）。userData.setLevel(k)、userData.setLiquid(種類)
//  setZashikiLight(Z, k)：天井の明かりの強さ 0..1
// =====================================================
const LIQ = { beer: '#f2b33a', oolong: '#8a4a1e', water: '#c8e8ff' };

function makeZashiki(S, { x = 0, z = 0, w = 7, d = 6, seats = 3 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); S.add(g);
  const fl = box(w, 0.1, d + 6, mat('#c8b878')); fl.position.set(0, -0.05, 3); g.add(fl);
  // 畳の縁（床に乗せる細い帯。床から少し浮かせた別の高さの箱にしてチラつかせない）
  const heri = mat('#4a5a3a');
  for (let i = -2; i <= 2; i++) { const b = box(0.05, 0.02, d + 6, heri); b.position.set(i * 1.45, 0.006, 3); g.add(b); }
  for (let j = 0; j < 4; j++) { const b = box(w, 0.02, 0.05, heri); b.position.set(0, 0.006, -d / 2 + 0.9 + j * 1.8); g.add(b); }
  const wallM = mat('#e8dcc4');
  const bw = box(w, 3.0, 0.14, wallM); bw.position.set(0, 1.5, -d / 2); g.add(bw);
  for (const s of [-1, 1]) { const sw = box(0.14, 3.0, d, wallM); sw.position.set(s * w / 2, 1.5, 0); g.add(sw); }
  // 障子（奥の壁の前に白い紙と木の格子）
  const shoji = box(w * 0.7, 1.7, 0.04, new THREE.MeshLambertMaterial({ color: '#fbf6e8', emissive: 0x302820 })); shoji.position.set(0, 1.35, -d / 2 + 0.1); g.add(shoji);
  const kM = mat('#8a6a42');
  for (let i = 0; i <= 6; i++) { const b = box(0.04, 1.7, 0.06, kM); b.position.set(-w * 0.35 + i * w * 0.7 / 6, 1.35, -d / 2 + 0.13); g.add(b); }
  for (let j = 0; j <= 4; j++) { const b = box(w * 0.7, 0.04, 0.06, kM); b.position.set(0, 0.5 + j * 1.7 / 4, -d / 2 + 0.13); g.add(b); }
  const kamoi = box(w, 0.14, 0.2, kM); kamoi.position.set(0, 2.3, -d / 2 + 0.15); g.add(kamoi);
  // 座卓
  const tableY = 0.36, tw = seats * 1.1 + 0.4;
  const top = box(tw, 0.06, 1.1, mat('#7a4a2a')); top.position.set(0, tableY, 0); g.add(top);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = box(0.08, tableY, 0.08, mat('#5a3a22')); l.position.set(sx * (tw / 2 - 0.12), tableY / 2, sz * 0.45); g.add(l); }
  // 小皿（からあげ・枝豆）
  for (let i = 0; i < seats; i++) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.03, 14), mat('#f4f0e8')); p.position.set(-tw / 2 + 0.75 + i * 1.1, tableY + 0.045, 0); g.add(p);
    for (let k = 0; k < 4; k++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.045, 0), mat(i % 2 ? '#6aa84a' : '#c8782a', { flatShading: true })); f.position.set(p.position.x + (k % 2 - 0.5) * 0.08, tableY + 0.08, (Math.floor(k / 2) - 0.5) * 0.08); g.add(f); }
  }
  const seatsA = [];
  for (let i = 0; i < seats; i++) { const sx = -tw / 2 + 0.75 + i * 1.1; seatsA.push({ x: x + sx, z: z - 0.95, ry: 0 }); seatsA.push({ x: x + sx, z: z + 0.95, ry: Math.PI }); }
  const zab = mat('#8a2a3a');
  seatsA.forEach(s => { const b = box(0.62, 0.08, 0.62, zab); b.position.set(s.x - x, 0.04, s.z - z); g.add(b); });
  const light = new THREE.PointLight(0xffd8a8, 14, 10, 1.2); light.position.set(0, 2.7, 0.8); g.add(light);
  const lamp = box(0.6, 0.25, 0.6, new THREE.MeshBasicMaterial({ color: '#ffe8b8' })); lamp.position.set(0, 2.75, 0); g.add(lamp);
  g.userData = { seats: seatsA, tableY, light, lamp, tw };
  return g;
}
function setZashikiLight(Z, k) { Z.userData.light.intensity = 14 * clamp(k); }

// 座布団に座る（脚を前に投げ出す）。p は makePerson / makeSuit
function sitZ(p, seat) {
  const u = p.userData, s = p.scale.y; p.visible = true;
  p.position.set(seat.x, 0, seat.z); p.rotation.set(0, seat.ry, 0);
  u.legs.forEach((l, i) => { l.rotation.x = -Math.PI / 2 + 0.05; l.rotation.z = (i ? -1 : 1) * 0.25; });
  p.position.y = -0.74 * s + 0.08;
}

function makeJug({ liquid = 'beer', h = 0.24 } = {}) {
  const g = new THREE.Group();
  const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.08, h, 14), new THREE.MeshLambertMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.4, depthWrite: false })); gl.position.y = h / 2; gl.renderOrder = 2; g.add(gl);
  const lm = mat(LIQ[liquid]);
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.073, h * 0.82, 14), lm); liq.position.y = h * 0.41; g.add(liq);
  const foam = new THREE.Mesh(new THREE.CylinderGeometry(0.083, 0.08, h * 0.14, 14), mat('#fffaf0')); foam.position.y = h * 0.86; foam.visible = liquid === 'beer'; g.add(foam);
  const hd = box(0.03, h * 0.6, 0.03, new THREE.MeshLambertMaterial({ color: '#dde8f0' })); hd.position.set(0.12, h * 0.5, 0); g.add(hd);
  for (const y of [0.22, 0.78]) { const b = box(0.06, 0.03, 0.03, new THREE.MeshLambertMaterial({ color: '#dde8f0' })); b.position.set(0.1, h * y, 0); g.add(b); }
  let cur = liquid, lev = 1;
  g.userData = {
    setLevel(k) { lev = clamp(k); liq.scale.y = Math.max(0.01, lev); liq.position.y = h * 0.41 * lev; foam.visible = cur === 'beer' && lev > 0.2; foam.position.y = h * 0.82 * lev + 0.01; },
    setLiquid(kind) { if (kind === cur) return; cur = kind; lm.color.set(LIQ[kind]); foam.visible = kind === 'beer' && lev > 0.2; },
  };
  return g;
}

export { makeZashiki, setZashikiLight, sitZ, makeJug };
