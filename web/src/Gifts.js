// Procedural three.js hero: wrapped gift boxes drifting in a snowy night, reacting to the cursor and scroll.
// Everything is built from primitives at runtime (no downloaded models). three.js is MIT licensed.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const PAPER = ["#b3261e", "#1f4d3a", "#c99a2e", "#f5efe3", "#8e1c16", "#e9dcc4"];
const RIBBON = { "#b3261e": "#f1d27a", "#1f4d3a": "#f5efe3", "#c99a2e": "#b3261e", "#f5efe3": "#b3261e", "#8e1c16": "#f1d27a", "#e9dcc4": "#1f4d3a" };

function gift(color, s) {
  const g = new THREE.Group();
  const w = s * (0.8 + Math.random() * 0.5), h = s * (0.6 + Math.random() * 0.6), d = s * (0.8 + Math.random() * 0.4);
  const paper = new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4, sheen: 0.4 });
  const rib = new THREE.MeshPhysicalMaterial({ color: RIBBON[color], roughness: 0.25, metalness: 0.15, clearcoat: 1 });
  const box = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, s * 0.05), paper);
  const r = s * 0.12;
  const b1 = new THREE.Mesh(new THREE.BoxGeometry(w * 1.01, h * 1.01, r), rib);
  const b2 = new THREE.Mesh(new THREE.BoxGeometry(r, h * 1.01, d * 1.01), rib);
  g.add(box, b1, b2);
  const loop = new THREE.TorusGeometry(s * 0.17, s * 0.045, 12, 32);
  for (const k of [-1, 1]) {
    const t = new THREE.Mesh(loop, rib);
    t.position.set(k * s * 0.15, h / 2 + s * 0.1, 0); t.rotation.set(0, Math.PI / 2, k * 0.6);
    t.scale.set(1, 0.7, 1); g.add(t);
  }
  return g;
}

export function mountGifts(canvas, { reduced = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 100); cam.position.set(0, 0, 14);
  const key = new THREE.DirectionalLight("#ffd9a8", 2.2); key.position.set(4, 6, 6); scene.add(key);
  const rim = new THREE.DirectionalLight("#7fb3ff", 1.2); rim.position.set(-6, -2, -4); scene.add(rim);
  scene.add(new THREE.AmbientLight("#ffffff", 0.25));

  const gifts = [];
  const spots = [[3.6, 1.4, 0, 1.6], [5.6, -1.6, -2, 1.2], [1.6, -2.6, 1, 0.9], [9.5, 5.6, -9, 1.0], [6.4, 3.0, -5, 0.9], [-2.5, -8.4, -9, 0.8],
    [2.6, 3.6, -3, 0.7], [11.5, -1.2, -10, 1.1], [0.2, 4.4, -8, 0.9], [8.2, -3.8, -7, 1.2], [0.6, -5.8, -5, 1.0], [4.6, 0.2, 2.5, 0.55]];
  spots.forEach(([x, y, z, s], i) => {
    const g = gift(PAPER[i % PAPER.length], s);
    g.position.set(x, y, z); g.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    g.userData = { base: new THREE.Vector3(x, y, z), spin: new THREE.Vector3((Math.random() - .5) * .3, (Math.random() - .5) * .4, (Math.random() - .5) * .2), ph: Math.random() * 6, depth: 1 + (z + 8) / 10 };
    scene.add(g); gifts.push(g);
  });

  // snow: soft round sprites
  const N = 900, pos = new Float32Array(N * 3), spd = new Float32Array(N);
  for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 30; pos[i * 3 + 1] = (Math.random() - .5) * 20; pos[i * 3 + 2] = (Math.random() - .5) * 16 - 2; spd[i] = .2 + Math.random() * .6; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dot = document.createElement("canvas"); dot.width = dot.height = 64;
  const dc = dot.getContext("2d"), grd = dc.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(255,255,255,1)"); grd.addColorStop(1, "rgba(255,255,255,0)"); dc.fillStyle = grd; dc.fillRect(0, 0, 64, 64);
  const snow = new THREE.Points(sg, new THREE.PointsMaterial({ size: .09, map: new THREE.CanvasTexture(dot), transparent: true, depthWrite: false, opacity: .85 }));
  scene.add(snow);

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 }; let scroll = 0, raf, last = performance.now(), visible = true;
  const onMove = (e) => { mouse.tx = e.clientX / innerWidth - .5; mouse.ty = e.clientY / innerHeight - .5; };
  addEventListener("pointermove", onMove);
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    cam.position.x = w < 800 ? -3.5 : 0; cam.position.z = w < 800 ? 24 : 14; cam.updateProjectionMatrix();
  };
  size(); addEventListener("resize", size);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(canvas);

  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min((now - last) / 1000, .05); last = now; const t = now / 1000;
    mouse.x += (mouse.tx - mouse.x) * .05; mouse.y += (mouse.ty - mouse.y) * .05;
    for (const g of gifts) {
      const u = g.userData, k = reduced ? 0 : 1;
      g.rotation.x += u.spin.x * dt * k; g.rotation.y += u.spin.y * dt * k; g.rotation.z += u.spin.z * dt * k;
      g.position.x = u.base.x - mouse.x * u.depth * 1.2;
      g.position.y = u.base.y + Math.sin(t * .8 + u.ph) * .25 * k + mouse.y * u.depth * .8 + scroll * u.depth * 6;
    }
    if (!reduced) {
      const p = sg.attributes.position.array;
      for (let i = 0; i < N; i++) { p[i * 3 + 1] -= spd[i] * dt; p[i * 3] += Math.sin(t + i) * .002; if (p[i * 3 + 1] < -10) p[i * 3 + 1] = 10; }
      sg.attributes.position.needsUpdate = true;
    }
    cam.rotation.y = -mouse.x * .06; cam.rotation.x = -mouse.y * .04;
    renderer.render(scene, cam);
  };
  raf = requestAnimationFrame(frame);
  return {
    setScroll(v) { scroll = v; },
    destroy() { cancelAnimationFrame(raf); removeEventListener("pointermove", onMove); removeEventListener("resize", size); io.disconnect(); renderer.dispose(); pmrem.dispose(); },
  };
}
