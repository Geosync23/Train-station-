// BIG THINGS IN PIECES. The buildings are merged and the trees instanced over hundreds of metres, so a single corner in sight (or in the shadow map) used to draw all of it.
// tile(root) cuts every large standing object into cells that can be left out one by one. Same triangles, same material, same picture. The object itself stays and holds the first cell, so references to it (visible, renderOrder) go on working.
import * as THREE from 'three';
// cells follow density: a square is cut in four while it holds more than `most` triangles and is wider than `size`
function cells(items, x, z, w, size, most, out = [], depth = 0) {
  const x0 = Infinity, L = items; if (!depth) { let a = x0, b = x0, c = -x0, d = -x0; for (const i of L) { a = Math.min(a, x(i)); b = Math.min(b, z(i)); c = Math.max(c, x(i)); d = Math.max(d, z(i)); } return cells(L, x, z, w, size, most, out, { a, b, s: Math.max(c - a, d - b) + .01 }); }
  const { a, b, s } = depth; if (s <= size || L.length * w <= most) { out.push(L); return out; } const h = s / 2, q = [[], [], [], []]; for (const i of L) q[(x(i) >= a + h ? 1 : 0) + (z(i) >= b + h ? 2 : 0)].push(i); q.forEach((k, j) => k.length && cells(k, x, z, w, size, most, out, { a: a + (j & 1) * h, b: b + (j >> 1) * h, s: h })); return out;
}
const V = new THREE.Vector3(), M = new THREE.Matrix4(), C = new THREE.Color();
const share = (o, k) => { k.castShadow = o.castShadow; k.receiveShadow = o.receiveShadow; k.renderOrder = o.renderOrder; k.customDepthMaterial = o.customDepthMaterial; k.customDistanceMaterial = o.customDistanceMaterial; k.matrixAutoUpdate = false; o.add(k); };
function cutMesh(o, size, pad, most) {
  const g = o.geometry, ix = g.index?.array, p = g.attributes.position; if (!ix) return; const T = Array.from({ length: ix.length / 3 }, (_, i) => i * 3), mid = f => i => (f.call(p, ix[i]) + f.call(p, ix[i + 1]) + f.call(p, ix[i + 2])) / 3, L = cells(T, mid(p.getX), mid(p.getZ), 1, size, most); if (L.length < 2) return; const box = new THREE.Box3();
  L.forEach((t, n) => { const q = new THREE.BufferGeometry(), I = p.count > 65535 ? new Uint32Array(t.length * 3) : new Uint16Array(t.length * 3); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); t.forEach((a, j) => { I[j * 3] = ix[a]; I[j * 3 + 1] = ix[a + 1]; I[j * 3 + 2] = ix[a + 2]; }); q.setIndex(new THREE.BufferAttribute(I, 1)); box.makeEmpty(); for (const i of I) box.expandByPoint(V.fromBufferAttribute(p, i)); q.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); q.boundingSphere.radius += pad; if (!n) o.geometry = q; else share(o, new THREE.Mesh(q, o.material)); });
}
function cutField(o, size, most) {
  const m = o.instanceMatrix.array.slice(), c = o.instanceColor?.array.slice(), L = cells(Array.from({ length: o.count }, (_, i) => i), i => m[i * 16 + 12], i => m[i * 16 + 14], o.geometry.index.count / 3, size, most); if (L.length < 2) return;
  L.forEach((t, n) => { const im = n ? new THREE.InstancedMesh(o.geometry, o.material, t.length) : o; if (n) share(o, im); t.forEach((i, j) => { im.setMatrixAt(j, M.fromArray(m, i * 16)); if (c) im.setColorAt(j, C.fromArray(c, i * 3)); }); im.count = t.length; im.computeBoundingSphere(); });
}
// Neighbours that share a material but overlap (the districts, the tree fields) are first put together, so that a cell is one piece and not one per neighbour. Only for things that never move and are never hidden by themselves.
export function gather(root, from) {
  const sets = new Map(), at = o => { o.updateWorldMatrix(true, false); return o.matrixWorld.elements.every((v, i) => v == (i % 5 ? 0 : 1)); };
  for (const o of from) if (o.isMesh && o.geometry.index && at(o)) { const k = [o.material.uuid, o.castShadow, o.receiveShadow, o.renderOrder, o.isInstancedMesh ? o.geometry.uuid + !!o.instanceColor : Object.entries(o.geometry.attributes).map(([n, a]) => n + a.itemSize + a.normalized + a.array.constructor.name).join()].join(); (sets.get(k) || sets.set(k, []).get(k)).push(o); }
  for (const L of sets.values()) { if (L.length < 2) continue; const a = L[0]; let r;
    if (a.isInstancedMesh) { r = new THREE.InstancedMesh(a.geometry, a.material, L.reduce((n, o) => n + o.count, 0)); let j = 0; for (const o of L) for (let i = 0; i < o.count; i++, j++) { o.getMatrixAt(i, M); r.setMatrixAt(j, M); if (o.instanceColor) { o.getColorAt(i, C); r.setColorAt(j, C); } } r.computeBoundingSphere(); }
    else { let nv = 0, ni = 0; const maps = L.map(o => { const ix = o.geometry.index.array, m = new Int32Array(o.geometry.attributes.position.count).fill(-1); for (const i of ix) if (m[i] < 0) m[i] = nv++; ni += ix.length; return m; }); const g = new THREE.BufferGeometry(), I = new Uint32Array(ni);
      for (const k in a.geometry.attributes) { const q = a.geometry.attributes[k], n = q.itemSize, out = new q.array.constructor(nv * n); L.forEach((o, z) => { const src = o.geometry.attributes[k].array, m = maps[z]; for (let i = 0; i < m.length; i++) if (m[i] >= 0) for (let c = 0; c < n; c++) out[m[i] * n + c] = src[i * n + c]; }); g.setAttribute(k, new THREE.BufferAttribute(out, n, q.normalized)); }
      let j = 0; L.forEach((o, z) => { for (const i of o.geometry.index.array) I[j++] = maps[z][i]; }); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); r = new THREE.Mesh(g, a.material); }
    r.castShadow = a.castShadow; r.receiveShadow = a.receiveShadow; r.renderOrder = a.renderOrder; root.add(r); for (const o of L) o.removeFromParent(); }
}
export function tile(root, size, { pad = 2, most = 9000 } = {}) {
  const L = []; root.traverse(o => { if (o.isMesh && o.frustumCulled && !Array.isArray(o.material) && o.geometry.index) L.push(o); });
  for (const o of L) if (o.isInstancedMesh) { if (o.boundingSphere) cutField(o, size, most); } else cutMesh(o, size, pad, most);
}
