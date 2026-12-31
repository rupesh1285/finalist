// A floor of 748 tiles drawn in one WebGL call. The search from path.js runs across it.
import { COLS, ROWS, SIZE, cell, maze, search } from './path';

const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 at; layout(location=3) in vec4 tone;
uniform mat4 cam; uniform vec2 shift; out vec3 col; out float fade;
void main(){
  vec3 w = vec3(at.x + p.x * .9, p.y * (.16 + tone.a) - .16, at.y + p.z * .9);
  float light = n.y > .5 ? 1. : n.x < -.5 ? .5 : .32;
  col = tone.rgb * light; if (n.y < .5) col *= mix(.55, 1., p.y);
  vec2 q = at / vec2(${(COLS / 2).toFixed(1)}, ${(ROWS / 2).toFixed(1)});
  fade = smoothstep(1.02, .5, length(q * vec2(1., .96)));
  gl_Position = cam * vec4(w, 1.); gl_Position.xy += shift * gl_Position.w;
}`;
const FS = `#version 300 es
precision mediump float; in vec3 col; in float fade; uniform vec3 ground; out vec4 o; void main(){ o = vec4(mix(ground, col, fade), 1.); }`;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const C = { ground: rgb('#0a0c11'), floor: rgb('#151c2a'), wall: rgb('#33435f'), seen: rgb('#23477d'), edge: rgb('#7fb0f8'), path: rgb('#ffffff'), start: rgb('#6ea0ea'), goal: rgb('#f1b53d') };

function box() {
  const v = [];
  const face = (n, a, b, c, d) => { for (const q of [a, b, c, a, c, d]) v.push(...q, ...n); };
  const [l, r] = [-0.5, 0.5];
  face([0, 1, 0], [l, 1, r], [r, 1, r], [r, 1, l], [l, 1, l]);
  face([0, 0, 1], [l, 0, r], [r, 0, r], [r, 1, r], [l, 1, r]);
  face([-1, 0, 0], [l, 0, l], [l, 0, r], [l, 1, r], [l, 1, l]);
  face([1, 0, 0], [r, 0, r], [r, 0, l], [r, 1, l], [r, 1, r]);
  return new Float32Array(v);
}
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const d = Math.hypot(...a); return a.map((v) => v / d); };

/** Starts the floor on a canvas. `onTell` gets { line, visited, waiting, path } a few times a second. Returns null without WebGL. */
export function startFloor(canvas, { side = 0, still = false, onTell } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(program, s); }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const U = (n) => gl.getUniformLocation(program, n), uCam = U('cam'), uShift = U('shift');
  gl.uniform3fv(U('ground'), C.ground); gl.clearColor(...C.ground, 1); gl.enable(gl.DEPTH_TEST);
  const fill = (loc, size, data, stride = 0, off = 0, each = 0, buf = gl.createBuffer()) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); if (data) gl.bufferData(gl.ARRAY_BUFFER, data, each && loc === 3 ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, off); gl.vertexAttribDivisor(loc, each); return buf;
  };
  const shape = fill(0, 3, box(), 24); fill(1, 3, null, 24, 12, 0, shape);
  const spots = new Float32Array(SIZE * 2); for (let i = 0; i < SIZE; i++) spots.set([(i % COLS) - COLS / 2 + 0.5, ((i / COLS) | 0) - ROWS / 2 + 0.5], i * 2);
  fill(2, 2, spots, 0, 0, 1);
  const tone = new Float32Array(SIZE * 4), toneBuf = fill(3, 4, tone, 0, 0, 1);

  const h = new Float32Array(SIZE), v = new Float32Array(SIZE), kind = new Array(SIZE).fill('floor');
  let start = cell(7, 15), goal = cell(27, 6), walls = maze(start, goal), run, t0 = 0, sent = 0, shown = 0, stepped = 0, wait = 0;
  let hover = -1, raf = 0, last = 0, on = false, eye, basis, focal, sx = 0, sy = 0, tx = 0, ty = 0;

  const begin = (now) => {
    run = search(walls, start, goal); t0 = now + 500; shown = 0; stepped = 0; wait = 0;
    for (let i = 0; i < SIZE; i++) kind[i] = walls[i] ? 'wall' : 'floor';
    kind[start] = 'start'; kind[goal] = 'goal';
  };
  const advance = (now) => {
    const reach = (now - t0) / 62; // one ring of tiles every 62 ms
    while (shown < run.order.length && run.far.get(run.order[shown]) <= reach) {
      const i = run.order[shown++]; if (i !== start && i !== goal) kind[i] = 'seen'; v[i] += 5.5;
    }
    if (shown === run.order.length) {
      while (stepped < run.path.length && now - t0 > (run.far.get(run.order.at(-1)) + 5 + stepped * 0.8) * 62) {
        const i = run.path[stepped++]; if (i !== start && i !== goal) kind[i] = 'path'; v[i] += 7;
      }
      if (stepped >= run.path.length && !wait) wait = now + 3800;
      if (wait && now > wait) { walls = maze(start, goal); begin(now); }
    }
    if (onTell && now - sent > 130) {
      sent = now; const d = reach | 0, searching = shown < run.order.length;
      const edge = searching ? run.order.slice(shown).filter((i) => run.far.get(i) <= d + 1).length : 0;
      onTell({ line: now < t0 ? 1 : searching ? [3, 6, 7, 8, 9][Math.floor(now / 130) % 5] : 5, visited: shown, waiting: edge, path: stepped ? run.path.length - 1 : 0 });
    }
  };
  const mix = (a, b, k) => a + (b - a) * k;
  const settle = (dt, now) => {
    const edgeFrom = (now - t0) / 62 - 2.4;
    for (let i = 0; i < SIZE; i++) {
      const k = kind[i], fresh = k === 'seen' && run.far.get(i) > edgeFrom && shown < run.order.length;
      const want = k === 'wall' ? 1.15 : k === 'path' ? 0.55 : k === 'goal' ? 0.95 + Math.sin(now / 300) * 0.16 : k === 'start' ? 0.8 : k === 'seen' ? 0.07 : 0;
      v[i] += ((want + (i === hover ? 0.4 : 0) - h[i]) * 95 - v[i] * 10.5) * dt; h[i] += v[i] * dt;
      const c = C[fresh ? 'edge' : k], j = i * 4, s = Math.min(1, dt * (fresh ? 16 : 5));
      for (let q = 0; q < 3; q++) tone[j + q] = mix(tone[j + q], c[q] * (i === hover ? 1.5 : 1), s);
      tone[j + 3] = Math.max(0, h[i]);
    }
  };
  const look = () => {
    const w = canvas.clientWidth, ht = canvas.clientHeight, ratio = Math.min(devicePixelRatio, 1.6);
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(ht * ratio)) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(ht * ratio); gl.viewport(0, 0, canvas.width, canvas.height); }
    const aspect = w / ht, back = side ? 1 : Math.max(1, 1.15 / aspect);
    eye = [-9 * back + sx * 2.2, 15.5 * back + sy * 1.2, 19 * back]; const target = [0, 0, 1];
    const f = unit(sub(target, eye)), r = unit(cross(f, [0, 1, 0])), u = cross(r, f); focal = 1 / Math.tan(0.36); basis = { f, r, u, aspect };
    const n = 4, z = 90, A = focal / aspect, B = focal, P = (z + n) / (n - z), Q = (2 * z * n) / (n - z), F = f.map((q) => -q);
    gl.uniformMatrix4fv(uCam, false, [A * r[0], B * u[0], P * F[0], -F[0], A * r[1], B * u[1], P * F[1], -F[1], A * r[2], B * u[2], P * F[2], -F[2], -A * dot(r, eye), -B * dot(u, eye), -P * dot(F, eye) + Q, dot(F, eye)]);
    gl.uniform2f(uShift, side, side ? -0.16 : 0);
  };
  const draw = () => { gl.bindBuffer(gl.ARRAY_BUFFER, toneBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, tone); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.drawArraysInstanced(gl.TRIANGLES, 0, 24, SIZE); };
  const frame = (now) => {
    const dt = Math.min(0.033, (now - last) / 1000); last = now;
    sx += (tx - sx) * Math.min(1, dt * 3); sy += (ty - sy) * Math.min(1, dt * 3);
    advance(now); settle(dt, now); look(); draw();
    raf = on ? requestAnimationFrame(frame) : 0;
  };
  const tileAt = (e) => {
    const b = canvas.getBoundingClientRect(); if (!basis) return -1;
    const nx = ((e.clientX - b.left) / b.width) * 2 - 1 - side, ny = 1 - ((e.clientY - b.top) / b.height) * 2 + (side ? 0.16 : 0);
    const d = basis.f.map((q, i) => q + (basis.r[i] * nx * basis.aspect) / focal + (basis.u[i] * ny) / focal), k = -eye[1] / d[1];
    const x = Math.floor(eye[0] + d[0] * k + COLS / 2), y = Math.floor(eye[2] + d[2] * k + ROWS / 2);
    return k > 0 && x >= 0 && y >= 0 && x < COLS && y < ROWS ? cell(x, y) : -1;
  };

  for (let i = 0; i < SIZE; i++) tone.set([...C.floor, 0], i * 4);
  begin(performance.now());
  const paintEnd = () => { // reduced motion: show the finished search, no movement
    for (const i of run.order) if (kind[i] === 'floor') kind[i] = 'seen';
    for (const i of run.path) if (kind[i] === 'seen') kind[i] = 'path';
    shown = run.order.length; for (let k = 0; k < 200; k++) settle(0.033, 0); look(); draw();
    onTell?.({ line: 5, visited: shown, waiting: 0, path: run.path.length - 1 });
  };
  if (still) paintEnd();
  const resize = () => { if (still) { look(); draw(); } }; addEventListener('resize', resize);
  return {
    play(yes) { if (still || yes === on) return; on = yes; if (yes && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } },
    move(e) { hover = still ? -1 : tileAt(e); tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; },
    leave() { hover = -1; tx = ty = 0; },
    pick(e) {
      const i = tileAt(e), x = i % COLS, y = (i / COLS) | 0; if (i < 0 || i === start || x < 1 || y < 1 || x > COLS - 2 || y > ROWS - 2) return;
      const keep = goal; goal = i; walls[i] = 0;
      if (!search(walls, start, goal).path.length) { goal = keep; return; }
      begin(performance.now() - 300); if (still) paintEnd();
    },
    stop() { on = false; cancelAnimationFrame(raf); removeEventListener('resize', resize); },
  };
}
