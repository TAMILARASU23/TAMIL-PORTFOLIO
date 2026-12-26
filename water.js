// Water ripples: moving the mouse stirs the surface, a click drops a stone.
// A small height map is simulated on the graphics card, then drawn as light and shade over the page.
(() => {
if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
const cv = document.getElementById('water');
const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
if (!gl || !gl.getExtension('EXT_color_buffer_float')) { cv.remove(); return; }

const CELL = 3; // page pixels for each water cell
const head = '#version 300 es\nprecision highp float;\n';
const vert = head + 'in vec2 p; out vec2 uv; void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }';
const build = frag => {
  const pr = gl.createProgram();
  [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, head + frag]].forEach(([type, src]) => {
    const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(pr, sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(sh));
  });
  gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr);
  const u = {}; for (let i = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(pr, i).name; u[n] = gl.getUniformLocation(pr, n); }
  return { pr, u };
};

// One step of the wave: r = height, g = speed. The mouse pushes the surface along its path
const wave = build(`in vec2 uv; out vec4 o; uniform sampler2D map; uniform vec2 px, a, b; uniform float push, size;
void main(){
  vec2 c = texture(map, uv).rg;
  float n = texture(map, uv + vec2(px.x, 0.)).r, s = texture(map, uv - vec2(px.x, 0.)).r, e = texture(map, uv + vec2(0., px.y)).r, w = texture(map, uv - vec2(0., px.y)).r;
  float ne = texture(map, uv + px).r, sw = texture(map, uv - px).r, nw = texture(map, uv + px * vec2(-1., 1.)).r, se = texture(map, uv + px * vec2(1., -1.)).r;
  float mid = (n + s + e + w) * .2 + (ne + sw + nw + se) * .05;
  c.g = (c.g + (mid - c.r) * 1.7) * .982;
  c.r = (c.r + c.g) * .997;
  if (push != 0.) {
    vec2 p = uv / px, d = b - a; float t = clamp(dot(p - a, d) / max(dot(d, d), .0001), 0., 1.);
    float l = length(p - a - d * t) / size;
    c.r -= push * exp(-l * l) * mix(.45, 1., t);
  }
  o = vec4(clamp(c, -3., 3.), 0., 1.);
}`);

// Light from the top left: bright on one side of a wave, shade on the other, and a thin glint on the crest
const paint = build(`in vec2 uv; out vec4 o; uniform sampler2D map; uniform vec2 px;
float h(vec2 q){ return texture(map, q).r; }
void main(){
  vec2 k = px * 1.25;
  float c = h(uv), l = h(uv - vec2(k.x, 0.)), r = h(uv + vec2(k.x, 0.)), d = h(uv - vec2(0., k.y)), u = h(uv + vec2(0., k.y));
  vec2 g = vec2(l - r, d - u) * 6.5; g /= 1. + length(g) * .55;
  float lit = dot(g, normalize(vec2(-.6, .8))), steep = length(g);
  float focus = ((l + r + d + u) * .25 - c) * 10.; focus /= 1. + abs(focus);
  vec3 n = normalize(vec3(g * 1.3, 1.));
  float glint = pow(max(dot(n, normalize(vec3(-.42, .55, .72))), 0.), 38.) * smoothstep(.02, .16, steep);
  float white = clamp(max(lit, 0.) * .62 + max(-focus, 0.) * .55 + glint * .8, 0., .85);
  float shade = clamp(max(-lit, 0.) * .5 + max(focus, 0.) * .4, 0., .5);
  float body = clamp(abs(c) * .2 + steep * .22, 0., .24);
  vec3 col = vec3(0.); float al = 0.;
  col = vec3(.44, .72, .64) * body; al = body;
  col = vec3(.05, .20, .16) * shade + col * (1. - shade); al = shade + al * (1. - shade);
  col = vec3(1.) * white + col * (1. - white); al = white + al * (1. - white);
  o = vec4(col, al) * .5; // overall strength
}`);

const quad = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

let W = 0, H = 0, now, next;
const surface = () => {
  const t = gl.createTexture(), f = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, W, H, 0, gl.RGBA, gl.HALF_FLOAT, null);
  [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
  gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  return { t, f };
};
const fit = () => {
  const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(1.5, devicePixelRatio || 1);
  if (!w || !h) return;
  cv.width = Math.round(w * d); cv.height = Math.round(h * d);
  [now, next].forEach(s => { if (s) { gl.deleteTexture(s.t); gl.deleteFramebuffer(s.f); } });
  W = Math.ceil(w / CELL); H = Math.ceil(h / CELL); now = surface(); next = surface();
};
fit(); new ResizeObserver(fit).observe(cv);

const pushes = [];
let run = false, last = 0, left = 0, px = null, py = 0;
const step = p => {
  gl.useProgram(wave.pr); gl.viewport(0, 0, W, H);
  gl.bindFramebuffer(gl.FRAMEBUFFER, next.f); gl.bindTexture(gl.TEXTURE_2D, now.t);
  gl.uniform2f(wave.u.px, 1 / W, 1 / H);
  gl.uniform1f(wave.u.push, p ? p.f : 0); gl.uniform1f(wave.u.size, p ? p.s : 1);
  gl.uniform2f(wave.u.a, p ? p.ax : 0, p ? p.ay : 0); gl.uniform2f(wave.u.b, p ? p.bx : 0, p ? p.by : 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  [now, next] = [next, now];
};
let t0 = 0;
const frame = t => {
  const dt = Math.min(50, t - t0); t0 = t; left += dt;
  while (pushes.length) step(pushes.shift());
  for (; left >= 10; left -= 10) step(); // 100 small steps a second on any screen
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height);
  if (t - last > 8000) { // the water is calm again: clear and rest
    run = false; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    [now, next].forEach(s => { gl.bindFramebuffer(gl.FRAMEBUFFER, s.f); gl.clear(gl.COLOR_BUFFER_BIT); });
    return;
  }
  gl.useProgram(paint.pr); gl.bindTexture(gl.TEXTURE_2D, now.t); gl.uniform2f(paint.u.px, 1 / W, 1 / H);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  requestAnimationFrame(frame);
};
const wake = () => { last = performance.now(); if (!run) { run = true; t0 = last; left = 0; requestAnimationFrame(frame); } };
const stir = (x, y) => {
  if (px !== null) {
    const far = Math.hypot(x - px, y - py);
    if (far < 1.5) return;
    if (far < 400) { pushes.push({ ax: px / CELL, ay: H - py / CELL, bx: x / CELL, by: H - y / CELL, f: Math.min(.32, .07 + far * .008), s: 4.2 }); if (pushes.length > 8) pushes.shift(); wake(); }
  }
  px = x; py = y;
};
const drop = (x, y) => { const q = { ax: x / CELL, ay: H - y / CELL, bx: x / CELL, by: H - y / CELL, f: 1.1, s: 5 }; pushes.push(q); wake(); };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') stir(e.clientX, e.clientY); }, { passive: true });
addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') px = null; drop(e.clientX, e.clientY); }, { passive: true });
addEventListener('touchmove', e => stir(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
addEventListener('touchend', () => { px = null; }, { passive: true });
document.documentElement.addEventListener('mouseleave', () => { px = null; });
})();
