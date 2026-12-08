import { isSoftwareRenderer, scene, watchActive } from "./env";

const VERT = /* glsl */ `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

// Trường ánh sáng dạng lụa lỏng, màu giao thoa màng mỏng (iridescent).
const FRAG = /* glsl */ `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform vec2 uFocus;
uniform float uIntro;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
vec2 grad(vec2 i) {
  float a = hash(i) * 6.2831853;
  return vec2(cos(a), sin(a));
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(grad(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0));
  float b = dot(grad(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(grad(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(grad(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return 0.5 + 0.5 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
const mat2 R = mat2(0.8, 0.6, -0.6, 0.8);
float fbm(vec2 p) {
  float a = 0.52;
  float s = 0.0;
  for (int i = 0; i < 4; i++) {
    s += a * noise(p);
    p = R * p * 1.92 + vec2(1.7, 9.2);
    a *= 0.48;
  }
  return s;
}
vec3 film(float x) {
  // bảng màu màng mỏng: xanh lam → tím → hồng → hổ phách
  return 0.5 + 0.5 * cos(6.28318 * (x + vec3(0.58, 0.68, 0.80)));
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float t = uTime * 0.045;

  vec2 m = uMouse;
  float md = length(p - m);
  float lens = exp(-md * md * 5.0);

  vec2 pp = p * 1.15 + (p - m) * lens * 0.2;

  vec2 q = vec2(fbm(pp + vec2(0.0, t)), fbm(pp + vec2(5.2, 1.3) - t * 0.85));
  vec2 r = vec2(fbm(pp + 2.35 * q + vec2(1.7, 9.2) + t * 1.25),
                fbm(pp + 2.35 * q + vec2(8.3, 2.8) - t * 1.1));
  float f = fbm(pp + 2.0 * r);

  // nếp gấp lụa mềm mượt
  float fold = 0.5 + 0.5 * cos(f * 8.0 + length(r) * 3.2 - t * 1.8);
  fold = pow(fold, 4.0);

  // bố cục: ánh sáng tụ quanh uFocus, tối dần về phía chữ
  vec2 fp = (p - uFocus) * vec2(0.85, 1.15);
  float mask = exp(-dot(fp, fp) * 1.6);
  mask = mask * 0.9 + 0.1 * exp(-dot(p, p) * 0.8);

  float lum = smoothstep(0.30, 1.0, f);
  lum *= lum;

  vec3 irid = film(f * 1.35 + length(q) * 0.6 + t * 0.8 + lens * 0.25);
  vec3 col = irid * (lum * 1.8 + fold * 0.55) * mask;
  col += vec3(0.95, 0.97, 1.0) * pow(fold * lum, 1.5) * 0.9 * mask;
  col += irid * lens * 0.12 * (0.4 + lum);

  // sắc nền sâu
  col += vec3(0.006, 0.007, 0.014);

  col = 1.0 - exp(-col * 1.25);
  col *= uIntro;

  // dithering chống dải màu
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

export type HeroShaderOptions = { reducedMotion: boolean; onReady?: () => void };

export function startHeroShader(canvas: HTMLCanvasElement, opts: HeroShaderOptions): () => void {
  const gl = canvas.getContext("webgl", {
    antialias: false,
    alpha: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    powerPreference: "high-performance",
  });
  if (!gl) throw new Error("WebGL không khả dụng");

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "link");
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, "uRes");
  const uTime = gl.getUniformLocation(prog, "uTime");
  const uMouse = gl.getUniformLocation(prog, "uMouse");
  const uFocus = gl.getUniformLocation(prog, "uFocus");
  const uIntro = gl.getUniformLocation(prog, "uIntro");

  const software = isSoftwareRenderer(gl);
  // Shader mượt nên có thể kết xuất ở độ phân giải thấp rồi phóng to bằng CSS.
  let quality = software ? 0.3 : window.innerWidth < 768 ? 0.5 : 0.68;
  const minFrameMs = software ? 1000 / 24 : 0;

  let w = 0;
  let h = 0;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const cw = canvas.clientWidth || window.innerWidth;
    const ch = canvas.clientHeight || window.innerHeight;
    w = Math.max(1, Math.round(cw * dpr * quality));
    h = Math.max(1, Math.round(ch * dpr * quality));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(uRes, w, h);
    const aspect = cw / ch;
    // điểm tụ sáng: góc trên-phải trên desktop, phía trên trên mobile
    if (aspect > 1) gl.uniform2f(uFocus, 0.32 * aspect, 0.2);
    else gl.uniform2f(uFocus, 0.12, 0.3);
  };
  resize();

  let mx = 0.3;
  let my = 0.1;
  const target = { x: 0.3, y: 0.1 };
  const onPointer = (e: PointerEvent) => {
    const aspect = window.innerWidth / window.innerHeight;
    target.x = (e.clientX / window.innerWidth - 0.5) * aspect;
    target.y = -(e.clientY / window.innerHeight - 0.5);
    scene.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    scene.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("resize", resize);

  const start = performance.now();
  // Thời điểm ban đầu ngẫu nhiên nhỏ để mỗi lần tải là một khung hình khác nhẹ.
  const timeOffset = 40 + Math.random() * 20;
  let raf = 0;
  let running = false;
  let last = 0;
  let intro = 0;
  let firstFrame = true;
  // theo dõi thời gian khung hình để tự giảm chất lượng
  let acc = 0;
  let frames = 0;

  const draw = (now: number) => {
    const elapsed = (now - start) / 1000;
    mx += (target.x - mx) * 0.045;
    my += (target.y - my) * 0.045;
    intro = Math.min(1, intro + (opts.reducedMotion ? 1 : 0.012));
    gl.uniform1f(uTime, opts.reducedMotion ? timeOffset : timeOffset + elapsed);
    gl.uniform2f(uMouse, mx, my);
    gl.uniform1f(uIntro, 1 - Math.pow(1 - intro, 3));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (firstFrame) {
      firstFrame = false;
      opts.onReady?.();
    }
  };

  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const dt = now - last;
    if (dt < minFrameMs) return;
    if (last) {
      acc += dt;
      frames++;
      if (frames === 90) {
        const avg = acc / frames;
        if (avg > 24 && quality > 0.25) {
          quality = Math.max(0.25, quality - 0.1);
          resize();
        }
        acc = 0;
        frames = 0;
      }
    }
    last = now;
    draw(now);
  };

  const setRunning = (on: boolean) => {
    if (opts.reducedMotion) {
      if (on && firstFrame) draw(performance.now());
      return;
    }
    if (on === running) return;
    running = on;
    if (on) {
      last = 0;
      raf = requestAnimationFrame(loop);
    } else cancelAnimationFrame(raf);
  };

  const unwatch = watchActive(canvas, setRunning);

  return () => {
    unwatch();
    cancelAnimationFrame(raf);
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("resize", resize);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}
