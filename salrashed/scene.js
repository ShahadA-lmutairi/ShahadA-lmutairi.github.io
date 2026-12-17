/* Quarry in WebGL, no library. The mesh and texture come from the same model as the film. */
(() => {
  const $ = (id) => document.getElementById(id);
  const T = window.TERRAIN; const view = $('view'); const canvas = $('gl');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const bytes = Uint8Array.from(atob(T.data), (c) => c.charCodeAt(0));
  const raw = new Uint16Array(bytes.buffer); const N = T.n;
  const at = (i, j) => raw[Math.max(0, Math.min(N - 1, j)) * N + Math.max(0, Math.min(N - 1, i))] / 800 - 50;
  const cell = (v) => (v / T.size + .5) * (N - 1);
  const height = (x, z) => { const u = cell(x); const w = cell(z); const i = Math.floor(u); const j = Math.floor(w); const a = u - i; const b = w - j; return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; };

  const SPOTS = [
    { name: 'Permits', at: [-66, 34], risk: 'A site permit expires before the renewal is filed.', check: 'A register with alerts at 90, 60 and 30 days, and one named owner.', link: ['#tech', 'See the live reading'] },
    { name: 'Weighbridge', at: [57, 37], risk: 'A truck leaves above the legal weight.', check: 'No gate pass until the load is inside the limit.', link: ['#tech', 'See the live reading'] },
    { name: 'Dust', at: [-34, -22], risk: 'Air quality goes over the limit on a crushing day.', check: 'Sensor alert, water spraying and a filter check on record.', link: ['#tech', 'See the live reading'] },
    { name: 'Purchasing', at: [44, -50], risk: 'A related party order is signed before approval.', check: 'A match between SAP vendors and the related party list.', link: ['#stack', 'See the SQL check'] },
    { name: 'Disclosure', at: [-12, -66], risk: 'Results go out late, or the two languages differ.', check: 'A dated calendar and a two-person review.', link: ['mithaq/index.html#calendar', 'Open the calendar'] },
    { name: 'Safety', at: [3, 4], risk: 'Someone enters the working face during loading.', check: 'A closed zone, and anyone can stop the work.', link: ['mithaq/index.html#risks', 'Open the risk register'] },
  ];
  let chosen = 1; let yaw = .7; let pitch = .62; let dist = 172; let goal = null; let drag = null; let touched = 0;
  const marks = SPOTS.map((s, i) => { s.p = [s.at[0], height(...s.at) + 3, s.at[1]]; const b = document.createElement('button'); b.type = 'button'; b.className = 'spot'; b.setAttribute('aria-label', s.name); b.innerHTML = `<b>${i + 1}</b>`; b.onclick = () => choose(i, true); view.append(b); return b; });
  function choose(i, turn) {
    chosen = (i + SPOTS.length) % SPOTS.length; const s = SPOTS[chosen];
    marks.forEach((m, k) => m.classList.toggle('on', k === chosen));
    $('info').innerHTML = `<h3>${chosen + 1}. ${s.name}</h3><dl><dt>What can go wrong</dt><dd>${s.risk}</dd><dt>The control I would check</dt><dd>${s.check}</dd></dl><div class="row"><a class="btn small" href="${s.link[0]}">${s.link[1]}</a><button type="button" class="btn small line" id="nextspot">Next</button></div>`;
    $('nextspot').onclick = () => { choose(chosen + 1, true); $('nextspot').focus({ preventScroll: true }); };
    if (turn) { goal = Math.hypot(...s.at) > 12 ? Math.atan2(s.at[0], s.at[1]) : yaw + .6; touched = performance.now(); }
  }
  choose(1);

  const fail = () => { canvas.remove(); marks.forEach((m) => m.remove()); $('hint').remove(); const im = new Image(); im.className = 'still'; im.alt = ''; im.src = 'img/plan1.webp'; view.prepend(im); };
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false }); if (!gl) { fail(); return; }
  const program = (vs, fs) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); }); gl.linkProgram(p); return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null; };
  const land = program(`attribute vec3 p; attribute vec3 n; uniform mat4 m; varying vec3 w; varying vec3 v; void main(){ w=p; v=n; gl_Position=m*vec4(p,1.); }`,
    `precision highp float; varying vec3 w; varying vec3 v; uniform sampler2D t; uniform float has; uniform vec3 spot;
     float h(float x){ return fract(sin(floor(x)*91.7)*4375.5); }
     void main(){ vec3 n=normalize(v); float steep=1.-smoothstep(.45,.9,n.y); vec2 uv=w.xz/${T.size.toFixed(1)}+.5;
       vec3 c=mix(vec3(.14,.3,.5)+.12*n.y, texture2D(t,uv).rgb, has); float y=w.y+.8*sin(w.x*.09)+.6*sin(w.z*.11);
       float band=mix(h(y*1.3),h(y*3.7),.45); float side=.55+.75*max(0.,dot(n,normalize(vec3(-.75,.35,.55))));
       c=mix(c, vec3(.16,.36,.62)*(.62+.62*band)*side, steep*.82); c*=.9+.25*n.y;
       float d=length(w.xz-spot.xz); c+=vec3(1.,.5,.22)*(.55*exp(-d*d*.02)+.5*smoothstep(1.2,0.,abs(d-9.)));
       float r=length(w.xz); c=mix(c, vec3(.0196,.0549,.1098), smoothstep(64.,93.,r)); gl_FragColor=vec4(c,1.); }`);
  const lamp = program(`attribute vec3 p; uniform mat4 m; uniform float s; void main(){ gl_Position=m*vec4(p,1.); gl_PointSize=s/gl_Position.w; }`,
    `precision mediump float; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=exp(-d*d*5.)*.75+smoothstep(.22,.1,d); gl_FragColor=vec4(vec3(1.,.83,.58)*a*(1.-smoothstep(.8,1.,d)),0.); }`);
  if (!land || !lamp) { fail(); return; }

  const verts = new Float32Array(N * N * 6); const step = T.size / (N - 1);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = at(i - 1, j) - at(i + 1, j); const b = at(i, j - 1) - at(i, j + 1); const l = Math.hypot(a, 2 * step, b); verts.set([(i / (N - 1) - .5) * T.size, at(i, j), (j / (N - 1) - .5) * T.size, a / l, 2 * step / l, b / l], (j * N + i) * 6); }
  const faces = new Uint16Array((N - 1) * (N - 1) * 6); let k = 0;
  for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const a = j * N + i; faces.set([a, a + N, a + 1, a + 1, a + N, a + N + 1], k); k += 6; }
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW);
  const TRUCKS = 16; const tb = gl.createBuffer(); const lamps = new Float32Array(TRUCKS * 3); const road = T.road; const R = road.length / 3;
  const tex = gl.createTexture(); let has = 0; const im = new Image();
  im.onload = () => { try { gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); has = 1; kick(); } catch (e) { has = 0; } };
  im.src = 'img/terrain.webp';

  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) o[c * 4 + r] += a[i * 4 + r] * b[c * 4 + i]; return o; };
  const norm = (v) => { const l = Math.hypot(...v); return v.map((q) => q / l); }; const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  let W = 0; let H = 0; let ratio = 1; let eye = [0, 0, 0]; let glow = [57, 0, 37];
  const size = () => { ratio = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1.6 : 1.8); W = view.clientWidth; H = view.clientHeight; canvas.width = W * ratio; canvas.height = H * ratio; };
  const camera = () => {
    const phone = W < 860; const far = phone ? dist * 1.36 : dist; const mid = [0, -17, 0];
    eye = [mid[0] + Math.sin(yaw) * Math.cos(pitch) * far, mid[1] + Math.sin(pitch) * far, mid[2] + Math.cos(yaw) * Math.cos(pitch) * far];
    const f = norm(mid.map((v, i) => v - eye[i])); const s = norm(cross(f, [0, 1, 0])); const u = cross(s, f);
    const look = new Float32Array([s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0, -dot(s, eye), -dot(u, eye), dot(f, eye), 1]);
    const t = 1 / Math.tan((phone ? 50 : 42) * Math.PI / 360); const n = 5; const z = 500; const shift = phone ? 0 : .3;
    return mul(new Float32Array([t * H / W, 0, 0, 0, 0, t, 0, 0, shift, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]), look);
  };
  const hidden = (p) => { for (let i = 1; i < 26; i++) { const q = i / 26; if (height(p[0] + (eye[0] - p[0]) * q, p[2] + (eye[2] - p[2]) * q) > p[1] + (eye[1] - p[1]) * q + .6 && Math.abs(p[0] + (eye[0] - p[0]) * q) < 94) return true; } return false; };
  const draw = (t) => {
    const m = camera(); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(.0196, .0549, .1098, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    gl.useProgram(land); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    const ap = gl.getAttribLocation(land, 'p'); const an = gl.getAttribLocation(land, 'n'); gl.enableVertexAttribArray(ap); gl.enableVertexAttribArray(an); gl.vertexAttribPointer(ap, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(an, 3, gl.FLOAT, false, 24, 12);
    gl.uniformMatrix4fv(gl.getUniformLocation(land, 'm'), false, m); gl.uniform1f(gl.getUniformLocation(land, 'has'), has); const sp = SPOTS[chosen].p; glow = glow.map((v, i) => v + (sp[i] - v) * .14); gl.uniform3f(gl.getUniformLocation(land, 'spot'), ...glow);
    gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0); gl.disableVertexAttribArray(an);
    for (let i = 0; i < TRUCKS; i++) { const down = i % 2; let q = ((i / TRUCKS) + t * .011) % 1; if (down) q = 1 - q; const f = q * (R - 1.01); const a = Math.floor(f); const b = f - a; for (let c = 0; c < 3; c++) lamps[i * 3 + c] = road[a * 3 + c] * (1 - b) + road[a * 3 + 3 + c] * b + (c === 1 ? 1.6 : 0); }
    gl.useProgram(lamp); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.bindBuffer(gl.ARRAY_BUFFER, tb); gl.bufferData(gl.ARRAY_BUFFER, lamps, gl.DYNAMIC_DRAW); const lp = gl.getAttribLocation(lamp, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 3, gl.FLOAT, false, 12, 0); gl.uniformMatrix4fv(gl.getUniformLocation(lamp, 'm'), false, m); gl.uniform1f(gl.getUniformLocation(lamp, 's'), H * ratio * 9); gl.drawArrays(gl.POINTS, 0, TRUCKS); gl.depthMask(true);
    SPOTS.forEach((s, i) => { const p = s.p; const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; const x = ((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * .5 + .5) * W; const y = (.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * .5) * H; marks[i].style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; marks[i].classList.toggle('back', hidden(p)); });
  };
  let visible = false; let running = false; let last = 0;
  const loop = (now) => {
    if (!visible) { running = false; return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (goal !== null) { let d = (goal - yaw) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; yaw += d * Math.min(1, dt * 3.2); if (Math.abs(d) < .004) goal = null; } else if (!drag && now - touched > 3500) yaw += dt * .09;
    draw(now / 1000); if (calm) { if (goal !== null) { yaw = goal; goal = null; glow = [...SPOTS[chosen].p]; draw(0); } running = false; return; } requestAnimationFrame(loop);
  };
  const kick = () => { if (!running && visible) { running = true; last = performance.now(); requestAnimationFrame(loop); } };
  canvas.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY, yaw, pitch]; goal = null; canvas.setPointerCapture(e.pointerId); $('hint').style.opacity = 0; });
  canvas.addEventListener('pointermove', (e) => { if (!drag) return; yaw = drag[2] - (e.clientX - drag[0]) * .006; if (e.pointerType === 'mouse') pitch = Math.max(.3, Math.min(1.35, drag[3] + (e.clientY - drag[1]) * .005)); touched = performance.now(); kick(); });
  ['pointerup', 'pointercancel'].forEach((n) => canvas.addEventListener(n, () => { drag = null; touched = performance.now(); }));
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); visible = false; });
  marks.forEach((m) => m.addEventListener('click', kick)); $('info').addEventListener('click', kick);
  size(); addEventListener('resize', () => { size(); kick(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }, { rootMargin: '120px' }).observe(view); else { visible = true; kick(); }
})();
