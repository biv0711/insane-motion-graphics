import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mix, span, settle, swing, seeded } from './time.js';
import { wave, tower, word } from './shapes.js';

const q = new URLSearchParams(location.search);
const W = +q.get('w') || 1280, H = +q.get('h') || 720;
const brief = await (await fetch('/brief.json')).json();
const LENGTH = brief.seconds;
const beat = LENGTH / 8; // the film is written on an 8-count, so it scales with `seconds`
const tall = H > W;

const out = document.getElementById('out');
out.width = W; out.height = H;
const page = out.getContext('2d');

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(brief.background);
scene.fog = new THREE.Fog(brief.background, 18, 46);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;

const key = new THREE.DirectionalLight('#fff3e0', 3.2);
key.position.set(6, 10, 7);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 40 });
key.shadow.bias = -0.0005;
scene.add(key);
const rim = new THREE.DirectionalLight(brief.colors.at(-1), 2.2);
rim.position.set(-8, 3, -6);
scene.add(rim);

const camera = new THREE.PerspectiveCamera(tall ? 52 : 34, W / H, 0.1, 100);

// ---- the cast: one set of blocks for the whole film ----
const COUNT = 3600;
const blocks = new THREE.InstancedMesh(
  new RoundedBoxGeometry(1, 1, 1, 2, 0.12),
  new THREE.MeshPhysicalMaterial({ roughness: 0.32, metalness: 0.05, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
  COUNT,
);
blocks.castShadow = blocks.receiveShadow = true;
blocks.frustumCulled = false;
scene.add(blocks);

const rnd = seeded(7);
const A = wave(COUNT), B = tower(COUNT);
const C = word(COUNT, brief.word, tall ? 6.2 : 10.5);
const palette = brief.colors.map((c) => new THREE.Color(c));
const cast = Array.from({ length: COUNT }, (_, i) => ({
  late: rnd(), spin: new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(),
  turns: 1 + Math.floor(rnd() * 2), pick: rnd(), arc: rnd() * 2 - 1, i,
}));

const m = new THREE.Matrix4(), p = new THREE.Vector3(), s = new THREE.Vector3();
const rot = new THREE.Quaternion(), face = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
const col = new THREE.Color(), look = new THREE.Vector3();

function placeBlocks(t) {
  for (const b of cast) {
    const a = A[b.i], w = B[b.i], c = C.points[b.i];
    // Blocks leave one after another, so a shape change rolls through the group.
    const order = b.late * 0.35;
    const toTower = swing(span(t / beat, 1.7 + order + (a[0] + 14) * 0.02, 3.2 + order));
    const toWord = swing(span(t / beat, 4.1 + order, 5.35 + order));

    const ripple = Math.sin(a[0] * 0.9 + t * 2.4) * 0.42 + Math.sin(a[2] * 1.3 - t * 1.7) * 0.3;
    const turn = t * 0.55;
    const wx = w[0] * Math.cos(turn) - w[2] * Math.sin(turn);
    const wz = w[0] * Math.sin(turn) + w[2] * Math.cos(turn);
    const end = c ?? [wx * 2.4, w[1] * 1.8, wz * 2.4];

    p.set(mix(a[0], wx, toTower), mix(ripple, w[1], toTower), mix(a[2], wz, toTower));
    p.set(mix(p.x, end[0], toWord), mix(p.y, end[1], toWord), mix(p.z, end[2], toWord));
    // Travel on an arc. Straight lines look mechanical.
    const air = Math.sin(toTower * Math.PI) + Math.sin(toWord * Math.PI);
    p.y += air * (0.7 + b.arc * 0.9);
    p.z += air * b.arc * 1.6;

    const big = mix(mix(0.29, 0.225, toTower), c ? C.size * 0.93 : 0, toWord);
    s.setScalar(Math.max(big, 1e-4));
    rot.setFromAxisAngle(b.spin, (toTower + toWord) * b.turns * Math.PI * 2);
    rot.multiply(face.setFromAxisAngle(up, (w[3] - turn) * toTower * (1 - toWord)));
    blocks.setMatrixAt(b.i, m.compose(p, rot, s));

    // Colour: mixed at first, then a sweep of light crosses the finished word.
    col.copy(palette[Math.floor(b.pick * palette.length)]);
    if (c) {
      const sweep = span(t / beat, 5.5 + (c[0] + 6) * 0.05, 5.9 + (c[0] + 6) * 0.05);
      col.lerp(palette[0], settle(sweep) * (0.82 + b.pick * 0.18));
      const flash = Math.sin(sweep * Math.PI);
      col.lerp(palette[2 % palette.length], flash * 0.85);
    }
    blocks.setColorAt(b.i, col);
  }
  blocks.instanceMatrix.needsUpdate = true;
  blocks.instanceColor.needsUpdate = true;
}

// ---- one camera, one unbroken move ----
const far = tall ? 1.15 : 1;
const path = [
  { at: 0.0, eye: [1.6, 0.9, 3.0], aim: [-0.6, 0.1, 0] },
  { at: 1.9, eye: [4.6, 2.6, 7.2], aim: [0, 0.2, 0] },
  { at: 3.9, eye: [-7.6, -5.6, 17.0], aim: [0, 0.2, 0] },
  { at: 5.6, eye: [-2.4, -0.7, 11.2], aim: [-0.1, 0, 0] },
  { at: 8.0, eye: [1.1, 0.5, 11.6], aim: [0, -0.45, 0] },
].map((k) => ({ at: k.at, eye: new THREE.Vector3(...k.eye).multiplyScalar(far), aim: new THREE.Vector3(...k.aim) }));
const eyes = new THREE.CatmullRomCurve3(path.map((k) => k.eye));
const aims = new THREE.CatmullRomCurve3(path.map((k) => k.aim));

function placeCamera(t) {
  const now = Math.min(t / beat, 7.9999);
  const i = Math.max(0, path.findIndex((k, n) => n < path.length - 1 && now < path[n + 1].at));
  const local = span(now, path[i].at, path[i + 1].at);
  const eased = mix(local, local * local * (3 - 2 * local), 0.55);
  const u = (i + eased) / (path.length - 1);
  eyes.getPoint(u, camera.position);
  camera.lookAt(aims.getPoint(u, look));
}

function drawText(t) {
  const k = settle(span(t / beat, 6.2, 7.1));
  if (k <= 0) return;
  const size = Math.round((tall ? W * 0.05 : H * 0.05));
  page.save();
  page.globalAlpha = k;
  page.fillStyle = brief.colors[2] ?? '#fff';
  page.font = `600 ${size}px "Helvetica Neue", Arial, sans-serif`;
  page.textAlign = 'center';
  page.fillText(brief.tagline, W / 2, H * (tall ? 0.62 : 0.79) + (1 - k) * size * 0.8);
  page.restore();
}

// Draw the frame at time t. `samples` > 1 averages moments inside the open shutter: real motion blur.
window.draw = (t, samples = 1, shutter = 1 / 120) => {
  for (let n = 0; n < samples; n++) {
    const at = Math.min(LENGTH, Math.max(0, t + ((n + 0.5) / samples - 0.5) * shutter));
    placeBlocks(at);
    placeCamera(at);
    renderer.render(scene, camera);
    page.globalAlpha = 1 / (n + 1);
    page.drawImage(renderer.domElement, 0, 0);
  }
  page.globalAlpha = 1;
  drawText(t);
};
window.film = { seconds: LENGTH };

if (!q.has('render')) {
  const start = performance.now();
  const loop = () => { window.draw(((performance.now() - start) / 1000) % (LENGTH + 0.8)); requestAnimationFrame(loop); };
  loop();
}
