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
export function tile(root, size, { pad = 2, most = 9000 } = {}) {
  const L = []; root.traverse(o => { if (o.isMesh && o.frustumCulled && !Array.isArray(o.material) && o.geometry.index) L.push(o); });
  for (const o of L) if (o.isInstancedMesh) { if (o.boundingSphere) cutField(o, size, most); } else cutMesh(o, size, pad, most);
}
