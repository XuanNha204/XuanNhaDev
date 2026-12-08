import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Group,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from "three";
import { deviceTier, isSmallScreen, isSoftwareRenderer, scene as store, watchActive } from "./env";

const VERT = /* glsl */ `
attribute vec3 aP1;
attribute vec3 aP2;
attribute vec3 aP3;
attribute vec4 aRand; // x: trễ, y: kích thước, z: pha, w: độ sáng chân dung
uniform float uProgress; // 0 → 3
uniform float uTime;
uniform float uSize;
uniform float uScale;
varying float vAlpha;
varying vec3 vColor;

vec3 rotY(vec3 p, float a) {
  float c = cos(a), s = sin(a);
  return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
}

vec3 morph(vec3 a, vec3 b, float t, float spread) {
  float lt = clamp((t - aRand.x * 0.4) / 0.6, 0.0, 1.0);
  float e = lt < 0.5 ? 4.0 * lt * lt * lt : 1.0 - pow(-2.0 * lt + 2.0, 3.0) / 2.0;
  vec3 p = mix(a, b, e);
  float s = sin(3.14159 * lt);
  float ph = aRand.z * 6.2831;
  p += vec3(sin(ph + uTime * 0.6 + a.y * 2.0),
            cos(ph * 1.3 + uTime * 0.5 + a.x * 2.0),
            sin(ph * 0.7 + uTime * 0.4)) * s * spread;
  return p;
}

vec3 film(float x) {
  return 0.5 + 0.5 * cos(6.28318 * (x + vec3(0.58, 0.68, 0.80)));
}

void main() {
  float pr = uProgress;
  vec3 p0 = rotY(position, uTime * 0.12);
  vec3 pos;
  if (pr < 1.0) pos = morph(p0, aP1, pr, 0.45);
  else if (pr < 2.0) pos = morph(aP1, aP2, pr - 1.0, 0.35);
  else pos = morph(aP2, aP3, pr - 2.0, 0.6);

  // thở nhẹ
  float ph = aRand.z * 40.0;
  pos += 0.01 * vec3(sin(uTime * 1.1 + ph), cos(uTime * 0.9 + ph * 1.3), sin(uTime * 0.7 + ph));

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  float wPortrait = 1.0 - min(abs(pr - 2.0), 1.0);
  float bright = mix(1.0, 0.25 + 0.75 * aRand.w, wPortrait);
  gl_PointSize = uSize * (0.55 + aRand.y * 0.9) * mix(1.0, 0.7 + 0.5 * aRand.w, wPortrait) * uScale / -mv.z;

  float dissolve = smoothstep(2.15, 3.0, pr);
  vAlpha = (0.55 + 0.45 * bright) * mix(1.0, 0.72, wPortrait) * (1.0 - dissolve * 0.9);

  vec3 irid = film(pos.x * 0.18 + pos.y * 0.22 + aRand.z * 0.25 + uTime * 0.03);
  vec3 silver = vec3(0.93, 0.95, 1.0);
  float tint = mix(0.42, 0.22, wPortrait) + dissolve * 0.4;
  vColor = mix(silver, irid, tint) * (0.55 + 0.6 * bright);
}
`;

const FRAG = /* glsl */ `
precision highp float;
varying float vAlpha;
varying vec3 vColor;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float a = smoothstep(0.5, 0.0, d);
  a *= a;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vColor * a * vAlpha, 1.0);
}
`;

type Pt = [number, number, number];

const rnd = Math.random;
const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;

function spherePoints(n: number): Float32Array {
  const out = new Float32Array(n * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    let x: number, y: number, z: number;
    if (i % 10 < 7) {
      // vỏ cầu Fibonacci
      const yy = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - yy * yy);
      const th = golden * i;
      const rad = 1.05 + gauss() * 0.025;
      x = Math.cos(th) * r * rad;
      y = yy * rad;
      z = Math.sin(th) * r * rad;
    } else {
      // lõi sáng bên trong
      const u = rnd() * 2 - 1;
      const th = rnd() * Math.PI * 2;
      const r = Math.pow(rnd(), 2.2) * 0.95;
      const s = Math.sqrt(1 - u * u);
      x = Math.cos(th) * s * r;
      y = u * r;
      z = Math.sin(th) * s * r;
    }
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

/** Lấy mẫu glyph </> cùng hình học với icon thương hiệu. */
function glyphPoints(n: number): Float32Array {
  const S = 8;
  const W = 52 * S;
  const H = 40 * S;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.translate(W / 2 - 32 * S, H / 2 - 32 * S);
  ctx.scale(S, S);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = 4.6;
  ctx.strokeStyle = "#fff";
  ctx.beginPath();
  ctx.moveTo(22, 21);
  ctx.lineTo(12.5, 32);
  ctx.lineTo(22, 43);
  ctx.moveTo(42, 21);
  ctx.lineTo(51.5, 32);
  ctx.lineTo(42, 43);
  ctx.moveTo(35.5, 17);
  ctx.lineTo(28.5, 47);
  ctx.stroke();
  const data = ctx.getImageData(0, 0, W, H).data;
  const filled: number[] = [];
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      if (data[(y * W + x) * 4 + 3]! > 128) filled.push(x, y);
    }
  }
  const ppu = (30 * S) / 2.0; // 30 đơn vị icon → 2.0 đơn vị thế giới
  const out = new Float32Array(n * 3);
  const count = filled.length / 2;
  for (let i = 0; i < n; i++) {
    const k = Math.floor(rnd() * count) * 2;
    const px = filled[k]! + rnd() - 0.5;
    const py = filled[k + 1]! + rnd() - 0.5;
    out[i * 3] = (px - W / 2) / ppu;
    out[i * 3 + 1] = -(py - H / 2) / ppu;
    out[i * 3 + 2] = gauss() * 0.06;
  }
  return out;
}

/** Lấy mẫu chân dung theo độ sáng + biên (cạnh) để giữ chi tiết mắt, tóc, đường nét. */
async function portraitPoints(n: number): Promise<{ pos: Float32Array; light: Float32Array }> {
  const img = new Image();
  img.decoding = "async";
  img.src = "/media/portrait-sample.webp";
  await img.decode();
  const W = img.naturalWidth;
  const H = img.naturalHeight;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  const d = ctx.getImageData(0, 0, W, H).data;
  const lum = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) lum[i] = d[i * 4]! / 255;
  const L = (x: number, y: number) => lum[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))]!;

  const weights = new Float32Array(W * H);
  const edges = new Float32Array(W * H);
  let total = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const gx = L(x + 1, y) - L(x - 1, y);
      const gy = L(x, y + 1) - L(x, y - 1);
      const e = Math.min(1, Math.sqrt(gx * gx + gy * gy) * 2.2);
      const l = L(x, y);
      // vùng nền đen hoàn toàn → bỏ
      const wgt = l < 0.035 && e < 0.05 ? 0 : Math.pow(l, 1.35) + e * 0.9 + 0.02;
      weights[y * W + x] = wgt;
      edges[y * W + x] = e;
      total += wgt;
    }
  }
  // CDF để lấy mẫu có trọng số
  const cdf = new Float32Array(W * H);
  let acc = 0;
  for (let i = 0; i < W * H; i++) {
    acc += weights[i]! / total;
    cdf[i] = acc;
  }
  const height = 2.9;
  const width = (height * W) / H;
  const pos = new Float32Array(n * 3);
  const light = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const r = rnd();
    let lo = 0;
    let hi = cdf.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid]! < r) lo = mid + 1;
      else hi = mid;
    }
    const x = lo % W;
    const y = (lo / W) | 0;
    const u = (x + rnd()) / W;
    const v = (y + rnd()) / H;
    const l = lum[lo]!;
    const nx = (u - 0.5) * 2;
    pos[i * 3] = (u - 0.5) * width;
    pos[i * 3 + 1] = -(v - 0.5) * height + 0.05;
    // phù điêu: mặt cong + sáng thì nhô ra
    pos[i * 3 + 2] = (1 - nx * nx) * 0.35 + (l - 0.4) * 0.25;
    light[i] = Math.min(1, Math.max(0.12, l * 1.15 + edges[lo]! * 0.6));
  }
  return { pos, light };
}

function dissolvePoints(from: Float32Array, n: number): Float32Array {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const s = 1.2 + Math.pow(rnd(), 1.5) * 4.2;
    const dir: Pt = [0.75 + gauss() * 0.9, 0.45 + gauss() * 0.9, 0.35 + gauss() * 1.2];
    const len = Math.hypot(dir[0], dir[1], dir[2]) || 1;
    out[i * 3] = from[i * 3]! + (dir[0] / len) * s;
    out[i * 3 + 1] = from[i * 3 + 1]! + (dir[1] / len) * s;
    out[i * 3 + 2] = from[i * 3 + 2]! + (dir[2] / len) * s;
  }
  return out;
}

/** Ánh xạ tiến độ cuộn 0→1 thành giai đoạn 0→3 có các đoạn dừng để mỗi hình kịp "đọc". */
export function stageFromScroll(t: number): number {
  const keys: [number, number][] = [
    [0.0, 0],
    [0.1, 0],
    [0.3, 1],
    [0.42, 1],
    [0.62, 2],
    [0.8, 2],
    [1.0, 3],
  ];
  for (let i = 1; i < keys.length; i++) {
    const [x1, y1] = keys[i]!;
    const [x0, y0] = keys[i - 1]!;
    if (t <= x1) return y0 + ((t - x0) / (x1 - x0)) * (y1 - y0);
  }
  return 3;
}

export async function startParticles(host: HTMLElement, onReady: () => void): Promise<() => void> {
  const renderer = new WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
  const software = isSoftwareRenderer(renderer.getContext());
  const tier = software ? 0 : deviceTier();
  const small = isSmallScreen();
  const count = software ? 5000 : tier === 2 ? 26000 : tier === 1 ? (small ? 12000 : 18000) : 8000;
  const maxDpr = software ? 1 : tier === 2 ? 1.75 : 1.5;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "morph-canvas";

  const { pos: portrait, light } = await portraitPoints(count);
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(spherePoints(count), 3));
  geo.setAttribute("aP1", new BufferAttribute(glyphPoints(count), 3));
  geo.setAttribute("aP2", new BufferAttribute(portrait, 3));
  geo.setAttribute("aP3", new BufferAttribute(dissolvePoints(portrait, count), 3));
  const rand = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    rand[i * 4] = rnd();
    rand[i * 4 + 1] = rnd();
    rand[i * 4 + 2] = rnd();
    rand[i * 4 + 3] = light[i]!;
  }
  geo.setAttribute("aRand", new BufferAttribute(rand, 4));

  const fov = 35;
  const mat = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: AdditiveBlending,
    uniforms: {
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uSize: { value: small ? 0.02 : 0.016 },
      uScale: { value: 1 },
    },
  });
  if (software || tier === 0) mat.uniforms.uSize!.value *= 1.25;

  const points = new Points(geo, mat);
  points.frustumCulled = false;
  const group = new Group();
  group.add(points);
  const scene3 = new Scene();
  scene3.add(group);
  const camera = new PerspectiveCamera(fov, 1, 0.1, 50);
  camera.position.set(0, 0, 6);

  host.appendChild(canvas);

  const layout = { x: 0, y: 0, s: 1 };
  const resize = () => {
    const w = host.clientWidth || window.innerWidth;
    const h = host.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const visH = 2 * camera.position.z * Math.tan((fov * Math.PI) / 360);
    const visW = visH * camera.aspect;
    if (camera.aspect >= 1.05) {
      layout.x = visW * 0.2;
      layout.y = 0;
      layout.s = Math.min(1, (visH * 0.82) / 2.9);
    } else {
      layout.x = 0;
      layout.y = visH * 0.1;
      layout.s = Math.min(1, (visW * 0.86) / 2.6, (visH * 0.55) / 2.9);
    }
    mat.uniforms.uScale!.value = (h * renderer.getPixelRatio()) / (2 * Math.tan((fov * Math.PI) / 360));
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  let raf = 0;
  let running = false;
  let progress = stageFromScroll(store.morph);
  let rotY = 0;
  let rotX = 0;
  const t0 = performance.now();
  const touch = window.matchMedia("(hover: none)").matches;

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const t = (now - t0) / 1000;
    progress += (stageFromScroll(store.morph) - progress) * 0.085;
    mat.uniforms.uProgress!.value = progress;
    mat.uniforms.uTime!.value = t;
    const tx = touch ? Math.sin(t * 0.35) * 0.18 : store.pointerX * 0.32;
    const ty = touch ? Math.sin(t * 0.27) * 0.06 : store.pointerY * 0.14;
    rotY += (tx - rotY) * 0.05;
    rotX += (ty - rotX) * 0.05;
    group.rotation.set(rotX, rotY, 0);
    group.position.set(layout.x, layout.y, 0);
    group.scale.setScalar(layout.s);
    renderer.render(scene3, camera);
  };

  let shown = false;
  const unwatch = watchActive(host, (on) => {
    if (on === running) return;
    running = on;
    if (on) {
      raf = requestAnimationFrame(frame);
      if (!shown) {
        shown = true;
        requestAnimationFrame(() => onReady());
      }
    } else cancelAnimationFrame(raf);
  });

  return () => {
    unwatch();
    ro.disconnect();
    cancelAnimationFrame(raf);
    geo.dispose();
    mat.dispose();
    renderer.dispose();
    canvas.remove();
  };
}
