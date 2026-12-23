import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { scenes } from './scenes.js';

const q = new URLSearchParams(location.search), film = scenes[q.get('scene') ?? 'hero'](), zoom = +(q.get('zoom') ?? 1);
const [W, H] = film.size.map((n) => Math.round(n * zoom)), BACK = '#0d1117'; // GitHub's dark page colour
const out = document.getElementById('out'); out.width = W; out.height = H;
const page = out.getContext('2d');
const gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
gl.setSize(W, H, false); gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 0.92;
gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.42;
const cam = new THREE.PerspectiveCamera(film.fov, W / H, 0.1, 200);
const key = new THREE.DirectionalLight('#fff1dc', 2.7); key.position.set(9, 15, 14); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
Object.assign(key.shadow.camera, { left: -22, right: 22, top: 16, bottom: -16, near: 1, far: 60 });
const rim = new THREE.DirectionalLight('#2ec4b6', 1.8); rim.position.set(-10, 4, -8);
scene.add(key, rim);
const blocks = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 1, 1, 3, 0.13),
  new THREE.MeshPhysicalMaterial({ roughness: 0.3, metalness: 0.05, clearcoat: 0.7, clearcoatRoughness: 0.2 }), film.count);
blocks.castShadow = blocks.receiveShadow = true; blocks.frustumCulled = false; scene.add(blocks);

const inks = {}, ink = (h) => (inks[h] ??= new THREE.Color(h));
const m = new THREE.Matrix4(), p = new THREE.Vector3(), s = new THREE.Vector3(), r = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color(), v = new THREE.Vector3();
const curve = (list) => new THREE.CatmullRomCurve3(list.map((a) => new THREE.Vector3(...a)), true);
const path = film.path && { eye: curve(film.path.eyes), aim: curve(film.path.aims), n: film.path.eyes.length };

function pose(t) {
  if (path) {
    const at = (t / film.seconds) * path.n, i = Math.floor(at), f = at - i, late = Math.max(0, (f - 0.42) / 0.58), k = 0.18 * f + 0.82 * late * late * (3 - 2 * late), u = ((i + k) / path.n) % 1;
    path.eye.getPoint(u, cam.position); cam.lookAt(path.aim.getPoint(u, v));
  } else { const c = film.camera(t); cam.position.set(...c.eye); cam.lookAt(...c.aim); }
  for (let i = 0; i < film.count; i++) {
    const o = { x: 0, y: 0, z: 0, s: 1, rx: 0, ry: 0, rz: 0, ink: '#ffffff', ink2: null, k: 0, flash: 0 };
    film.block(i, t, o);
    blocks.setMatrixAt(i, m.compose(p.set(o.x, o.y, o.z), r.setFromEuler(e.set(o.rx, o.ry, o.rz)), s.setScalar(Math.max(o.s, 1e-4))));
    col.copy(ink(o.ink)); if (o.ink2) col.lerp(ink(o.ink2), o.k); if (o.flash) col.lerp(ink('#ffffff'), o.flash);
    blocks.setColorAt(i, col);
  }
  blocks.instanceMatrix.needsUpdate = blocks.instanceColor.needsUpdate = true;
}
// Tone mapping would shift the page colour, so clear with it untouched and let the CSS colour win.
gl.setClearColor(0x000000, 0);

window.draw = (t, samples = 1, shutter = 0) => {
  page.globalCompositeOperation = 'source-over'; page.globalAlpha = 1; page.fillStyle = BACK;
  for (let n = 0; n < samples; n++) {
    const at = (((t + ((n + 0.5) / samples - 0.5) * shutter) % film.seconds) + film.seconds) % film.seconds;
    pose(at); gl.render(scene, cam);
    layer.fillStyle = BACK; layer.fillRect(0, 0, W, H); layer.drawImage(gl.domElement, 0, 0);
    page.globalAlpha = 1 / (n + 1); page.drawImage(layer.canvas, 0, 0);
  }
};
const layer = Object.assign(document.createElement('canvas'), { width: W, height: H }).getContext('2d');
window.film = { seconds: film.seconds };
if (!q.has('render')) { const go = () => { window.draw(performance.now() / 1000); requestAnimationFrame(go); }; go(); }
