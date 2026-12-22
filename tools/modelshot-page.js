import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { U } from '../src/kit.js';
import { mockSim } from './modelshot-mock.js';
import * as People from '../src/people.js';
import * as Trains from '../src/trains.js';
import { createSim } from '../src/sim/index.js'; window.createSim = createSim;
window.THREE = THREE; window.U = U; window.mockSim = mockSim;
const W = innerWidth, H = innerHeight, r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .95; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; document.body.appendChild(r.domElement);
const scene = window.scene = new THREE.Scene(); scene.background = new THREE.Color('#cfd6dc');
const pm = new THREE.PMREMGenerator(r); const env = new THREE.Scene(); { // soft golden-hour sky dome with a horizon, for believable reflections
  const g = new THREE.SphereGeometry(50, 32, 24), m = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;void main(){vec3 n=normalize(d);float h=n.y;vec3 c=mix(vec3(1.35,1.05,.78),vec3(.42,.62,.95),smoothstep(0.,.55,h));c=mix(vec3(.24,.21,.19),c,smoothstep(-.03,.03,h));float s=max(0.,dot(n,normalize(vec3(.5,.55,.65))));c+=vec3(1.,.8,.5)*(pow(s,40.)*3.);gl_FragColor=vec4(c,1.);}' }); env.add(new THREE.Mesh(g, m)); }
scene.environment = pm.fromScene(env, .02).texture; scene.environmentIntensity = .75;
const sun = window.sun = new THREE.DirectionalLight('#ffe3bd', 3.2); sun.position.set(25, 28, 32); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: 1, far: 140 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; scene.add(sun, sun.target);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: '#a9a39a', roughness: .9 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor); window.floor = floor;
const cam = window.cam = new THREE.PerspectiveCamera(30, W / H, .1, 1500); window.renderer = r; window.People = People; window.Trains = Trains;
window.look = (p, t, fov = 30) => { cam.fov = fov; cam.position.set(...p); cam.lookAt(...t); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); sun.target.position.set(...t); sun.position.set(t[0] + 25, t[1] + 28, t[2] + 32); };
window.snap = () => { r.info.autoReset = false; r.info.reset(); r.render(scene, cam); return { calls: r.info.render.calls, tris: r.info.render.triangles }; };
window.ready = true;
const base = new Set(scene.children); window.clear = () => { for (const c of [...scene.children]) if (!base.has(c)) scene.remove(c); floor.position.y = 0; U.uNight.value = 0; sun.intensity = 3.2; scene.environmentIntensity = .75; scene.background.set('#cfd6dc'); };
window.step = (o, s, n = 1, ...rest) => { for (let i = 0; i < n; i++) o.update(s, 1, 1 / 30, cam, ...rest); };
window.night = () => { U.uNight.value = 1; sun.intensity = .25; scene.environmentIntensity = .12; scene.background.set('#101826'); };
