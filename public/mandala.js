// The Numinosum Works mandala in 3D: the rings of the mark as a slow gyroscope
// that turns apart and realigns into the flat logo once every cycle.
import * as THREE from './vendor/three.module.min.js';

const GOLD = 0xC9A24A, PARCH = 0xEDE3CF, VERM = 0xE0553A, RULE = 0x6B5E4C, DEEP = 0x0B0908;
const CYCLE = 36;   // seconds for one full cycle
const HOLD = 0.16;  // share of the cycle spent resting as the flat logo

export function mountMandala(host) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const canvas = renderer.domElement;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Numinosum Works mandala mark, turning slowly in three dimensions');
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, 8.2);

  scene.add(new THREE.AmbientLight(0xffffff, 0.9));
  const key = new THREE.DirectionalLight(0xfff1d6, 2.2); key.position.set(3, 4, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x8fb3a6, 0.9); rim.position.set(-5, -2, -4); scene.add(rim);
  const core = new THREE.PointLight(0xffe9c2, 6, 6, 1.6); scene.add(core);

  const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, metalness: 0.35, roughness: 0.38, ...extra });
  // A torus with four segments around its length is a square frame; corners sit on the axes.
  const ring = (radius, tube, color, sides = 128) =>
    new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 16, sides), mat(color));
  const bead = (radius, color, x, y) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 16), mat(color, { emissive: color, emissiveIntensity: 0.25 }));
    m.position.set(x, y, 0);
    return m;
  };

  const root = new THREE.Group();
  scene.add(root);

  // Each layer is one gimbal. axis = what it turns about, turns = whole turns per cycle.
  const layers = [];
  const layer = (axis, turns, ...children) => {
    const g = new THREE.Group();
    children.forEach((c) => g.add(c));
    root.add(g);
    layers.push({ g, axis: new THREE.Vector3(...axis).normalize(), turns });
    return g;
  };

  const R = 1.94;
  layer([0, 1, 0], 1,
    ring(R, 0.022, GOLD),
    bead(0.075, VERM, 0, 1.82), bead(0.075, VERM, 1.82, 0), bead(0.075, VERM, 0, -1.82), bead(0.075, VERM, -1.82, 0));

  layer([1, 0, 0], -1, ring(1.82, 0.016, PARCH, 4));

  const square = ring(1.824, 0.018, GOLD, 4);
  square.rotation.z = Math.PI / 4;
  const c = 1.29;
  layer([1, 1, 0], 1, square,
    bead(0.045, GOLD, c, c), bead(0.045, GOLD, -c, c), bead(0.045, GOLD, c, -c), bead(0.045, GOLD, -c, -c));

  layer([0, 1, 0], -2, ring(1.29, 0.008, RULE), ring(1.29, 0.022, VERM, 4));

  layer([1, 0, 0], 2, ring(0.91, 0.016, PARCH));

  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(0.5, 64),
    new THREE.MeshBasicMaterial({ color: DEEP, side: THREE.DoubleSide, transparent: true, opacity: 0.92 }));
  layer([1, -1, 0], -1, ring(0.52, 0.03, GOLD), disc);

  const spark = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16), new THREE.MeshBasicMaterial({ color: PARCH }));
  root.add(spark);

  // Rest as the flat logo, ease out, turn, ease back in.
  const ease = (p) => {
    if (p < HOLD / 2 || p > 1 - HOLD / 2) return p < 0.5 ? 0 : 1;
    const u = (p - HOLD / 2) / (1 - HOLD);
    return u * u * u * (u * (6 * u - 15) + 10);
  };

  const target = { x: 0, y: 0 }, tilt = { x: 0, y: 0 };
  const frame = (seconds) => {
    const e = ease(((seconds % CYCLE) + CYCLE) % CYCLE / CYCLE);
    for (const l of layers) l.g.setRotationFromAxisAngle(l.axis, e * l.turns * Math.PI * 2);
    tilt.x += (target.x - tilt.x) * 0.06;
    tilt.y += (target.y - tilt.y) * 0.06;
    root.rotation.set(tilt.x, tilt.y, 0);
    renderer.render(scene, camera);
  };

  const resize = () => {
    const s = Math.max(1, Math.round(host.clientWidth));
    renderer.setSize(s, s, false);
    canvas.style.width = canvas.style.height = '100%';
  };
  new ResizeObserver(resize).observe(host);
  resize();

  const onMove = (ev) => {
    const r = host.getBoundingClientRect();
    target.y = THREE.MathUtils.clamp((ev.clientX - (r.left + r.width / 2)) / window.innerWidth, -0.5, 0.5) * 0.7;
    target.x = THREE.MathUtils.clamp((ev.clientY - (r.top + r.height / 2)) / window.innerHeight, -0.5, 0.5) * 0.5;
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  let raf = 0, visible = true, t0 = performance.now(), paused = 0, pausedAt = 0;
  const loop = (now) => { frame((now - t0 - paused) / 1000); raf = requestAnimationFrame(loop); };
  const start = () => { if (!raf && visible && !document.hidden) { if (pausedAt) { paused += performance.now() - pausedAt; pausedAt = 0; } raf = requestAnimationFrame(loop); } };
  const stop = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; pausedAt = performance.now(); } };
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? start() : stop(); }).observe(host);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

  frame(0);
  return { frame, start, stop };
}
