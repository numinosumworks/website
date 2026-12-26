// The Numinosum Works mandala as a solid object.
//
// Every part is cut from the measurements of the hero SVG in index.html (a 400 x 400
// drawing, centred here on 0,0), so at rest the model is the logo. The gold ring,
// the cross and the dark centre always face the viewer; the figures between them
// turn one after another, by amounts that bring each back onto itself.
// Plain WebGL, no dependencies.

const INK = '#0B0908', PARCHMENT = '#EDE3CF', GOLD = '#C9A24A', VERMILION = '#E0553A';
const ASH = '#6B5E4C', RULE = '#3A322A';

// Timing in seconds, angles in radians. These are the numbers to play with.
const CYCLE = 18;                 // one full loop
const REST = 2.5;                 // stillness as the flat logo at the start of a loop
const SWAY = { x: -0.3, y: 0.5 }; // how far the whole mark leans while it moves
const POINTER = 0.35;             // how far it leans toward the pointer

const VIEW = 472;      // drawing units across the canvas (the mark itself is 400)
const DISTANCE = 1500; // camera distance, in the same units

const HALF = Math.PI, FULL = Math.PI * 2, DIAGONAL = Math.SQRT1_2;
const DASHES = 127;    // marks on the dotted ring

// The third number of a band is its depth. Parts drawn later in the SVG are slightly
// deeper, which keeps them in front.
const PARTS = [
  // Frame: outer ring, cross and centre
  { solids: [
      band(194, 2, 7, GOLD),
      box(0, 0, 364, 1, 5.4, 0, RULE), box(0, 0, 364, 1, 5.4, HALF / 2, RULE),
      band(26, 52, 6, INK), band(52, 3, 8, GOLD), ball(7.6, PARCHMENT, 0, 0, 0)] }, // 7 across where it leaves the disc
  // Dotted ring, turning like a dial
  { solids: dashes(182, 2, 1, 2, ASH, DASHES),
    turn: { axis: [0, 0, 1], angle: (FULL * 48) / DASHES, from: 2.5, to: 17.5 } },
  // Diamond with the four red points
  { solids: [
      band(182, 1.5, 4, PARCHMENT, 4),
      ball(7, VERMILION, 0, 182), ball(7, VERMILION, 182, 0),
      ball(7, VERMILION, 0, -182), ball(7, VERMILION, -182, 0)],
    turn: { axis: [0, 1, 0], angle: HALF, from: 2.5, to: 8.5 } },
  // Square with the four gold points
  { solids: [
      band(129 * Math.SQRT2, 1.5, 4.3, GOLD, 4, HALF / 4),
      ball(4, GOLD, 129, 129), ball(4, GOLD, -129, 129),
      ball(4, GOLD, 129, -129), ball(4, GOLD, -129, -129)],
    turn: { axis: [1, 0, 0], angle: HALF, from: 4.5, to: 11 } },
  // Faint circle
  { solids: [band(129, 1, 4.6, ASH)],
    turn: { axis: [DIAGONAL, -DIAGONAL, 0], angle: HALF, from: 6, to: 12.5 } },
  // Red diamond
  { solids: [band(129, 2, 4.9, VERMILION, 4)],
    turn: { axis: [0, 1, 0], angle: -HALF, from: 7.5, to: 14.5 } },
  // Pale circle
  { solids: [band(91, 1.5, 5.2, PARCHMENT)],
    turn: { axis: [DIAGONAL, DIAGONAL, 0], angle: FULL, from: 8.5, to: 17.5 } },
];

/* ---------- geometry: flat lists of position + normal ---------- */

// A ring with a rectangular cross-section. `sides` = 4 gives a mitred square frame.
function band(radius, width, depth, color, sides = 0, spin = 0) {
  const n = sides || 180;
  const reach = width / 2 / (sides ? Math.cos(Math.PI / sides) : 1);
  const outer = radius + reach, inner = radius - reach, z = depth / 2;
  const at = (r, a, h) => [r * Math.cos(a), r * Math.sin(a), h];
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = spin + (i / n) * FULL, b = spin + ((i + 1) / n) * FULL, mid = (a + b) / 2;
    const na = sides ? mid : a, nb = sides ? mid : b; // crisp frames, smooth circles
    const wall = (r, s) => quad(out,
      at(r, a, -z), at(r, b, -z), at(r, b, z), at(r, a, z),
      at(s, na, 0), at(s, nb, 0));
    for (const s of [1, -1]) quad(out, at(inner, a, s * z), at(inner, b, s * z), at(outer, b, s * z), at(outer, a, s * z), [0, 0, s], [0, 0, s]);
    wall(outer, 1);
    wall(inner, -1);
  }
  return { data: new Float32Array(out), color, relief: 1 };
}

// A straight bar centred on x, y and turned by `angle`.
function box(x, y, length, width, depth, angle, color) {
  const c = Math.cos(angle), s = Math.sin(angle), out = [];
  const place = (u, v, h) => [x + u * c - v * s, y + u * s + v * c, h];
  const l = length / 2, w = width / 2, z = depth / 2;
  const face = (points, normal) => quad(out, ...points.map((p) => place(...p)), normal, normal);
  for (const k of [1, -1]) {
    face([[-l, -w, k * z], [l, -w, k * z], [l, w, k * z], [-l, w, k * z]], [0, 0, k]);
    face([[-l, k * w, -z], [l, k * w, -z], [l, k * w, z], [-l, k * w, z]], [-s * k, c * k, 0]);
    face([[k * l, -w, -z], [k * l, w, -z], [k * l, w, z], [k * l, -w, z]], [c * k, s * k, 0]);
  }
  return { data: new Float32Array(out), color, relief: 1 };
}

// A dotted circle, merged into one solid. Starts at three o'clock like an SVG stroke.
function dashes(radius, length, width, depth, color, count) {
  const data = [];
  for (let i = 0; i < count; i++) {
    const a = -(i * FULL) / count - length / 2 / radius;
    data.push(...box(radius * Math.cos(a), radius * Math.sin(a), length, width, depth, a + HALF / 2, color).data);
  }
  return [{ data: new Float32Array(data), color, relief: 1 }];
}

function ball(radius, color, x, y, relief = 0.35) {
  const out = [], rows = 16, cols = 32;
  const dir = (i, j) => {
    const v = (i / rows) * Math.PI, u = (j / cols) * FULL;
    return [Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)];
  };
  const put = (d) => out.push(x + d[0] * radius, y + d[1] * radius, d[2] * radius, ...d);
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
    const a = dir(i, j), b = dir(i, j + 1), c = dir(i + 1, j + 1), d = dir(i + 1, j);
    [a, b, c, a, c, d].forEach(put);
  }
  return { data: new Float32Array(out), color, relief };
}

// Corners a, b, c, d; a and d share normal na, b and c share nb.
function quad(out, a, b, c, d, na, nb) {
  out.push(...a, ...na, ...b, ...nb, ...c, ...nb, ...a, ...na, ...c, ...nb, ...d, ...na);
}

/* ---------- motion ---------- */

const ease = (from, to, t) => {
  const u = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return u * u * u * (u * (6 * u - 15) + 10);
};

// 3 x 3 rotation about a unit axis, column-major.
function rotation([x, y, z], angle) {
  const c = Math.cos(angle), s = Math.sin(angle), k = 1 - c;
  return [
    c + x * x * k, y * x * k + z * s, z * x * k - y * s,
    x * y * k - z * s, c + y * y * k, z * y * k + x * s,
    x * z * k + y * s, y * z * k - x * s, c + z * z * k];
}

function multiply(a, b) {
  const m = [];
  for (let col = 0; col < 3; col++) for (let row = 0; row < 3; row++)
    m.push(a[row] * b[col * 3] + a[row + 3] * b[col * 3 + 1] + a[row + 6] * b[col * 3 + 2]);
  return m;
}

/* ---------- drawing ---------- */

// Faces turned to the viewer show the exact brand colour; everything else is shaded.
const VERTEX = `
attribute vec3 position, normal;
uniform mat3 rotate;
uniform vec2 camera; // distance, half of the view
varying vec3 facing;
void main() {
  vec3 p = rotate * position;
  facing = rotate * normal;
  float w = camera.x - p.z;
  // Scaled to the front faces, so the resting mark is exactly the size of the SVG.
  gl_Position = vec4(p.xy * (camera.x - 2.4) / camera.y, -p.z / 300.0 * w, w);
}`;
const FRAGMENT = `
precision mediump float;
uniform vec3 color;
uniform float relief;
varying vec3 facing;
void main() {
  vec3 n = normalize(facing);
  float light = 0.4 + 0.6 * max(n.z, 0.0) + 0.28 * dot(n.xy, vec2(-0.5, 0.8));
  gl_FragColor = vec4(color * mix(1.0, light, relief), 1.0);
}`;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

function createRenderer(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);

  const uniform = (name) => gl.getUniformLocation(program, name);
  const u = { rotate: uniform('rotate'), color: uniform('color'), relief: uniform('relief') };
  gl.uniform2f(uniform('camera'), DISTANCE, VIEW / 2);

  // Everything lives in one buffer; each solid is a range of it.
  const solids = PARTS.flatMap((part) => part.solids);
  const buffer = new Float32Array(solids.reduce((sum, s) => sum + s.data.length, 0));
  const ranges = new Map();
  let offset = 0;
  for (const s of solids) {
    buffer.set(s.data, offset);
    ranges.set(s, { first: offset / 6, count: s.data.length / 6, color: rgb(s.color) });
    offset += s.data.length;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, buffer, gl.STATIC_DRAW);
  ['position', 'normal'].forEach((name, i) => {
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 24, i * 12);
  });

  return function draw(seconds, lean = { x: 0, y: 0 }) {
    const t = seconds % CYCLE;
    const swell = Math.sin(Math.PI * ease(REST, CYCLE, t)) ** 2;
    const body = multiply(
      rotation([1, 0, 0], SWAY.x * swell + lean.x),
      rotation([0, 1, 0], SWAY.y * swell + lean.y));

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const { solids: group, turn } of PARTS) {
      const pose = turn ? multiply(body, rotation(turn.axis, turn.angle * ease(turn.from, turn.to, t))) : body;
      gl.uniformMatrix3fv(u.rotate, false, pose);
      for (const s of group) {
        const range = ranges.get(s);
        gl.uniform3fv(u.color, range.color);
        gl.uniform1f(u.relief, s.relief);
        gl.drawArrays(gl.TRIANGLES, range.first, range.count);
      }
    }
  };
}

/* ---------- page ---------- */

// Lays the moving mark over the flat SVG in `stage`. The SVG stays as the picture for
// visitors without WebGL or with reduced motion. Returns a draw function, or null.
export function mountMandala(stage) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true'); // the SVG underneath carries the label
  const draw = createRenderer(canvas);
  if (!draw) return null;
  stage.append(canvas);

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const aim = { x: 0, y: 0 }, lean = { x: 0, y: 0 };
  let onScreen = false, lost = false, request = 0, last = 0, clock = 0;

  const tick = (now) => {
    const step = Math.min(0.1, (now - last) / 1000); // no jump after a pause
    last = now;
    clock += step;
    const follow = 1 - Math.exp(-4 * step); // same feel at any frame rate
    lean.x += (aim.x - lean.x) * follow;
    lean.y += (aim.y - lean.y) * follow;
    draw(clock, lean);
    request = requestAnimationFrame(tick);
  };

  const update = () => {
    const live = !still.matches && !lost;
    stage.classList.toggle('live', live);
    const run = live && onScreen && !document.hidden;
    if (run && !request) {
      last = performance.now();
      request = requestAnimationFrame(tick);
    } else if (!run && request) {
      cancelAnimationFrame(request);
      request = 0;
    }
  };

  new ResizeObserver(() => {
    const size = Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 2));
    if (!size || size === canvas.width) return;
    canvas.width = canvas.height = size;
    draw(clock, lean);
  }).observe(canvas);
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; update(); }).observe(stage);
  document.addEventListener('visibilitychange', update);
  still.addEventListener('change', update);
  canvas.addEventListener('webglcontextlost', () => { lost = true; update(); });

  addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const box = stage.getBoundingClientRect();
    const reach = (value, range) => Math.max(-1, Math.min(1, value / range));
    aim.y = POINTER * reach(event.clientX - box.left - box.width / 2, innerWidth);
    aim.x = POINTER * reach(event.clientY - box.top - box.height / 2, innerHeight);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { aim.x = aim.y = 0; });

  update();
  return draw;
}
