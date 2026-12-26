/* AI Playbook: one interactive 3D scene per chapter.
   Markup: <div class="stage" data-scene="descent"></div>
   Each builder receives a small toolkit and returns update(t, value). */
import * as THREE from "./vendor/three.module.min.js";

const TEAL = 0x2dd4bf, AMBER = 0xf9b233, WHITE = 0xeef4ff, LINE = 0x4a62a3, RED = 0xf2716b, PANEL = 0x1a2f5a;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const live = new Set();
const rand = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const mix = (a, b, k) => a + (b - a) * k;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
const gauss = (i) => Math.sqrt(-2 * Math.log(rand(i) + 1e-6)) * Math.cos(6.2832 * rand(i + 500));

function kit(root, group) {
  const labels = [];
  const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .42, metalness: .1, ...o });
  const add = (geo, color, x = 0, y = 0, z = 0, o) => { const m = new THREE.Mesh(geo, mat(color, o)); m.position.set(x, y, z); group.add(m); return m; };
  return {
    THREE, group, add,
    box: (w, h, d, c, x, y, z, o) => add(new THREE.BoxGeometry(w, h, d), c, x, y, z, o),
    ball: (r, c, x, y, z, o) => add(new THREE.SphereGeometry(r, 28, 20), c, x, y, z, o),
    glass: (r, c, x, y, z, a) => add(new THREE.SphereGeometry(r, 48, 32), c, x, y, z, { transparent: true, opacity: a, depthWrite: false }),
    line(points, color = LINE, opacity = .8) {
      const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map((p) => new THREE.Vector3(...p))), new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
      group.add(l); return l;
    },
    label(text, target, dy = 0, cls = "") {
      const el = document.createElement("span"); el.className = "stage__label " + cls; el.textContent = text; root.appendChild(el);
      const it = { el, target, dy, show: true, set(s) { if (el.textContent !== s) el.textContent = s; } }; labels.push(it); return it;
    },
    labels,
  };
}

const S = {};

S.stack = { cam: [0, 1.4, 11], slider: null, tip: "Requests travel down the stack, and answers travel back up.", build(k) {
  const L = ["People and apps", "Gateway: identity, limits, logging", "Orchestration: prompts, tools, retrieval", "Models: hosted, open, classic ML", "Data: documents, features, feedback"];
  const slabs = L.map((s, i) => { const m = k.box(6.4 - i * .1, .22, 3.6, [WHITE, AMBER, TEAL, 0x5c8fe0, 0x7d6bd6][i], 0, 2.9 - i * 1.4, 0, { transparent: true, opacity: .8 }); k.label(s, m, .3); return m; });
  const packets = Array.from({ length: 16 }, (_, i) => k.ball(.09, i % 2 ? AMBER : TEAL, 0, 0, 0, { emissive: i % 2 ? AMBER : TEAL, emissiveIntensity: .7 }));
  return (t) => { slabs.forEach((m, i) => (m.position.y = 2.9 - i * 1.4 + Math.sin(t * .8 + i) * .06)); packets.forEach((p, i) => { const f = (t * .16 + i / 16) % 1, down = i % 2 === 0; p.position.set((rand(i) - .5) * 5, mix(3, -2.8, down ? f : 1 - f), (rand(i + 40) - .5) * 2.6); }); };
} };

S.nested = { cam: [0, .6, 9.5], tip: "Drag to look inside. Every inner field belongs to the one around it.", build(k) {
  const d = [[3.2, 0x3b5aa8, "Artificial intelligence", .16], [2.35, TEAL, "Machine learning", .18], [1.55, 0x5c8fe0, "Deep learning", .28], [.8, AMBER, "Generative AI", 1]];
  const m = d.map(([r, c, s, a], i) => { const g = k.glass(r, c, 0, -3.2 + r + i * .12, 0, a); k.label(s, g, r - .28); return g; });
  return (t) => m.forEach((g, i) => g.scale.setScalar(1 + Math.sin(t * 1.2 + i * .8) * .012));
} };

S.descent = { cam: [0, 4.6, 8], slider: ["Learning rate", .01, .3, .01, .1], tip: "Change the learning rate. Too small crawls, and too large jumps out of the valley.", build(k) {
  const f = (x, z) => (x * x * .16 + z * z * .22) - 1.6, g = new THREE.PlaneGeometry(8, 7, 44, 38); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, f(p.getX(i), p.getZ(i))); g.computeVertexNormals();
  k.add(g, PANEL, 0, 0, 0, { side: THREE.DoubleSide, transparent: true, opacity: .85 }); k.group.add(new THREE.LineSegments(new THREE.WireframeGeometry(g), new THREE.LineBasicMaterial({ color: TEAL, transparent: true, opacity: .16 })));
  const b = k.ball(.24, AMBER, 0, 0, 0, { emissive: AMBER, emissiveIntensity: .35 }), trail = Array.from({ length: 9 }, () => k.ball(.08, WHITE, 0, 0, 0)), lab = k.label("", b, .45);
  // same arithmetic as lab 2: price starts at 1, the answer is 3
  return (t, lr) => { const n = Math.floor(t * 1.3) % 10, k1 = ease(((t * 1.3) % 1) * 1.6); const path = [1]; for (let i = 0; i < 10; i++) { const w = path[i]; path.push(w - lr * 2 * (w * 2 - 6) * 2); }
    const at = (w) => { const x = clamp((w - 3) * 1.75, -3.9, 3.9); return [x, f(x, 0) + .24, 0]; }; const a = at(path[n]), c = at(path[n + 1]); b.position.set(mix(a[0], c[0], k1), 0, 0); b.position.y = f(b.position.x, 0) + .24;
    trail.forEach((m, i) => { m.visible = i < n; m.position.set(...at(path[i])); }); lab.set("step " + n + ", price " + path[n].toFixed(2)); };
} };

S.trips = { cam: [0, 3, 9.5], tip: "Same data, two price lines. The average of 23 matches no real trip.", build(k) {
  const T = [[2, 6, 0], [4, 12, 0], [3, 9, 0], [10, 40, 1], [12, 48, 1]], sx = (v) => v * .55 - 3.6; k.box(8, .06, 3, PANEL, 0, -2, 0);
  const bars = T.map(([x, y, a]) => { const h = y * .09, m = k.box(.42, h, .42, a ? AMBER : TEAL, sx(x), -2 + h / 2, a ? .7 : -.7); k.label(String(y), m, h / 2 + .25); return [m, h]; });
  k.line([[sx(0), -1.95, -.7], [sx(6), -2 + 18 * .09, -.7]], TEAL); k.line([[sx(0), -1.95, .7], [sx(13), -2 + 52 * .09, .7]], AMBER);
  const avg = k.box(8, .03, 3, WHITE, 0, -2 + 23 * .09, 0, { transparent: true, opacity: .2 }); k.label("average 23", { position: new THREE.Vector3(3.6, avg.position.y, 1.5) }, .2);
  return (t) => bars.forEach(([m, h], i) => { const s = .02 + ease(t * .9 - i * .15); m.scale.y = Math.min(1, s); m.position.y = -2 + h * m.scale.y / 2; });
} };

S.clean = { cam: [0, 1, 9.5], tip: "Raw records fly in at odd angles. Cleaning puts each one into the same shape and place.", build(k) {
  const n = 48, items = Array.from({ length: n }, (_, i) => { const bad = i % 11 === 3; return [k.box(.52, .52, .52, bad ? RED : i % 3 ? TEAL : AMBER), bad]; }); const lab = k.label("raw", { position: new THREE.Vector3(0, 3, 0) }, .2, "is-strong");
  return (t) => { const c = (t % 9) / 9, z = ease((c - .22) * 3.2) * (1 - ease((c - .9) * 10)); lab.set(z > .5 ? "clean, typed and complete" : "raw"); items.forEach(([m, bad], i) => { const gx = (i % 8 - 3.5) * .82, gy = (Math.floor(i / 8) - 2.5) * .82; m.position.set(mix((rand(i) - .5) * 9, gx, z), mix((rand(i + 60) - .5) * 5.5, gy, z), mix((rand(i + 120) - .5) * 4, 0, z)); const r = (1 - z) * (rand(i + 9) * 6 + t * .4); m.rotation.set(r, r * .7, 0); m.scale.setScalar(bad ? 1 - z * .999 : 1); }); };
} };

S.boundary = { cam: [2.4, 2.4, 8.4], tip: "Labelled points train the model. The plane is what it learned.", build(k) {
  const pts = Array.from({ length: 46 }, (_, i) => { const a = i % 2; return k.ball(.15, a ? AMBER : TEAL, (a ? 1.5 : -1.5) + gauss(i) * .62, gauss(i + 70) * 1, gauss(i + 140) * 1); });
  const pl = k.box(.04, 4.6, 4.6, WHITE, 0, 0, 0, { transparent: true, opacity: .22, depthWrite: false }); const q = k.ball(.24, WHITE, 0, 0, 0, { emissive: WHITE, emissiveIntensity: .3 }), l = k.label("", q, .45); k.label("learned boundary", pl, 2.5);
  return (t) => { pl.rotation.z = (1 - ease(t * .35)) * 1.2; q.position.set(Math.sin(t * .7) * 2.6, Math.cos(t * .5) * 1.2, Math.sin(t * .4) * 1.2); const a = q.position.x > 0; q.material.color.set(a ? AMBER : TEAL); l.set(a ? "new point: orange" : "new point: apple"); };
} };

S.clusters = { cam: [0, 2.6, 9], tip: "Centres start in poor places, then move to the middle of their own points.", build(k) {
  const C = [[-2.4, .6, 0], [2, 1.2, -.8], [.5, -1.6, 1.2]], col = [TEAL, AMBER, 0x7d9dff]; const P = Array.from({ length: 66 }, (_, i) => { const c = C[i % 3]; return new THREE.Vector3(c[0] + gauss(i) * .55, c[1] + gauss(i + 90) * .5, c[2] + gauss(i + 180) * .5); }); const m = P.map((p) => k.ball(.11, WHITE, p.x, p.y, p.z)); const start = [[-.4, 2.4, 1], [.4, 2.2, 0], [0, 2.6, -1]].map((a) => new THREE.Vector3(...a));
  const hist = [start]; const near = (p, cs) => cs.reduce((b, c, i) => (p.distanceTo(c) < p.distanceTo(cs[b]) ? i : b), 0); for (let r = 0; r < 7; r++) { const cs = hist[r]; hist.push(cs.map((c, j) => { const own = P.filter((p) => near(p, cs) === j); return own.length ? own.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(own.length) : c.clone(); })); }
  const cen = start.map((_, i) => k.add(new THREE.OctahedronGeometry(.32), col[i], 0, 0, 0, { emissive: col[i], emissiveIntensity: .4 })); const lab = k.label("", { position: new THREE.Vector3(0, 3.1, 0) }, 0, "is-strong");
  return (t) => { const u = (t * .75) % 10, r = Math.min(6, Math.floor(u)), z = ease((u - r) * 1.7); lab.set("round " + (r + 1)); cen.forEach((c, i) => { c.position.lerpVectors(hist[r][i], hist[r + 1][i], u > 7 ? 1 : z); c.rotation.y = t; }); m.forEach((b, i) => b.material.color.set(col[near(P[i], hist[r])])); };
} };

S.threshold = { cam: [0, 3.4, 9], slider: ["Alarm threshold", .05, .95, .01, .5], tip: "Move the threshold. Fewer false alarms means more missed fraud.", build(k) {
  const D = Array.from({ length: 140 }, (_, i) => { const f = i < 30; return [f, clamp((f ? .68 : .3) + gauss(i + 3) * .15, .02, .98), rand(i + 300)]; }); k.box(8.4, .05, 3.4, PANEL, 0, -1.6, 0); const m = D.map(([f, s, z], i) => k.ball(.12, f ? AMBER : TEAL, s * 8 - 4, -1.4 + rand(i + 700) * 1.6, z * 3 - 1.5)); const w = k.box(.06, 3.2, 3.6, WHITE, 0, 0, 0, { transparent: true, opacity: .28, depthWrite: false }); const l = k.label("", w, 1.9, "is-strong"); k.label("low risk score", { position: new THREE.Vector3(-3.4, -2, 1.7) }); k.label("high risk score", { position: new THREE.Vector3(3.4, -2, 1.7) });
  return (t, v) => { w.position.x = v * 8 - 4; let tp = 0, fp = 0, fn = 0; D.forEach(([f, s], i) => { const a = s >= v; if (a && f) tp++; else if (a) fp++; else if (f) fn++; m[i].scale.setScalar(a ? 1.25 : .85); m[i].material.emissive.set(a && !f || !a && f ? RED : 0); m[i].material.emissiveIntensity = .75; }); l.set(`precision ${tp + fp ? Math.round(100 * tp / (tp + fp)) : 0}%, recall ${Math.round(100 * tp / (tp + fn))}%`); };
} };

S.network = { cam: [1.6, 1.4, 9.2], tip: "Signals move forward to predict, then the error moves back to teach.", build(k) {
  const n = [3, 6, 6, 4, 2], pos = n.map((c, i) => Array.from({ length: c }, (_, j) => { const a = j / c * 6.283 + i * .4, r = c > 2 ? 1.5 : .7; return [(i - 2) * 1.9, Math.cos(a) * r, Math.sin(a) * r]; })); const nodes = pos.map((l, i) => l.map((p) => k.ball(.2, i === 4 ? AMBER : TEAL, ...p))); const E = []; for (let i = 0; i < 4; i++) for (const a of pos[i]) for (const b of pos[i + 1]) { E.push([a, b, i]); k.line([a, b], LINE, .28); } const s = Array.from({ length: 40 }, (_, i) => k.ball(.055, WHITE, 0, 0, 0, { emissive: WHITE, emissiveIntensity: .8 })); const lab = k.label("", { position: new THREE.Vector3(0, 2.5, 0) }, 0, "is-strong");
  return (t) => { const u = (t * .3) % 2, back = u > 1, f = (back ? 2 - u : u) * 4; lab.set(back ? "backward: share the error" : "forward: make a prediction"); s.forEach((m, i) => { const L = clamp(Math.floor(f), 0, 3), es = E.filter((e) => e[2] === L), e = es[Math.floor(rand(i + L * 50) * es.length)], z = f - L; m.position.set(mix(e[0][0], e[1][0], z), mix(e[0][1], e[1][1], z), mix(e[0][2], e[1][2], z)); m.material.color.set(back ? RED : AMBER); m.material.emissive.set(back ? RED : AMBER); }); nodes.forEach((l, i) => l.forEach((b) => b.scale.setScalar(1 + .35 * Math.max(0, 1 - Math.abs(f - i) * 1.6)))); };
} };

S.filter = { cam: [0, 5.4, 7.6], tip: "The filter slides over the pixels and answers strongly only where brightness changes.", build(k) {
  const N = 9, v = (x, y) => (x + y * .35 > 5.4 ? 1 : .08); for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) { const h = .15 + v(x, y) * .5; k.box(.5, h, .5, new THREE.Color().lerpColors(new THREE.Color(PANEL), new THREE.Color(WHITE), v(x, y)), (x - 4) * .56 - 2.4, h / 2 - 1.2, (y - 4) * .56); } const F = k.box(1.68, .1, 1.68, AMBER, 0, .1, 0, { transparent: true, opacity: .55 }); k.label("3 × 3 filter", F, .3); const O = []; for (let i = 0; i < 49; i++) { const x = i % 7, y = Math.floor(i / 7); let s = 0; for (let j = 0; j < 3; j++) s += v(x + 2, y + j) - v(x, y + j); O.push([k.box(.5, 1, .5, TEAL, (x - 3) * .56 + 3, 0, (y - 3) * .56), Math.abs(s) / 2.76]); } k.label("edge map", { position: new THREE.Vector3(3, .9, -2) }); k.label("image", { position: new THREE.Vector3(-2.4, .5, -2.6) });
  return (t) => { const i = Math.floor(t * 7) % 62, n = Math.min(i, 48); F.position.x = ((n % 7) + 1 - 4) * .56 - 2.4; F.position.z = (Math.floor(n / 7) + 1 - 4) * .56; O.forEach(([m, s], j) => { const h = j <= i ? .06 + s * 1.5 : .02; m.scale.y = h; m.position.y = h / 2 - 1.2; m.material.color.set(s > .2 ? AMBER : TEAL); }); };
} };

S.attention = { wide: 1.75, cam: [0, 1.6, 9], tip: "Watch the word bank change its neighbours, and so its meaning.", build(k) {
  const A = ["She", "sat", "on", "the", "river", "bank"], Z = ["She", "took", "money", "from", "the", "bank"], w1 = [.05, .1, .08, .05, .5, .22], w2 = [.05, .14, .5, .06, .04, .21]; const b = A.map((_, i) => k.box(.95, .5, .5, i === 5 ? AMBER : PANEL, (i - 2.5) * 1.3, -1.2, 0)), l = b.map((m, i) => k.label("", m, 0, "is-strong")); const arcs = b.slice(0, 5).map((m) => { const c = new THREE.QuadraticBezierCurve3(b[5].position, new THREE.Vector3((b[5].position.x + m.position.x) / 2, -1.2 + (b[5].position.x - m.position.x) * .62, 0), m.position); const a = [.012, .045, .12].map((r) => { const g = new THREE.Mesh(new THREE.TubeGeometry(c, 40, r, 8), new THREE.MeshStandardMaterial({ color: TEAL, emissive: TEAL, emissiveIntensity: .3 })); k.group.add(g); return g; }); return a; }); const note = k.label("", { position: new THREE.Vector3(0, 2.9, 0) }, 0, "is-strong");
  return (t) => { const s = Math.floor(t / 4.5) % 2, W = s ? w2 : w1; note.set(s ? "bank = a place for money" : "bank = the side of a river"); (s ? Z : A).forEach((x, i) => l[i].set(x)); arcs.forEach((a, i) => a.forEach((g, j) => (g.visible = j === (W[i] > .3 ? 2 : W[i] > .09 ? 1 : 0)))); b.forEach((m, i) => (m.position.y = -1.2 + (W[i] > .3 ? .12 * Math.sin(t * 3) + .12 : 0))); };
} };

S.tokens = { wide: 1.6, cam: [0, 1.8, 8.6], slider: ["Temperature", .2, 3, .05, 1], tip: "Raise the temperature and unlikely words get a real chance.", build(k) {
  const W = [["mat", 3], ["sofa", 2], ["chair", 1.4], ["roof", .7], ["moon", 0]]; k.label("The cat sat on the …", { position: new THREE.Vector3(0, 3, 0) }, 0, "is-strong"); const b = W.map((w, i) => { const m = k.box(.9, 1, .9, i === 4 ? AMBER : TEAL, (i - 2) * 1.5, 0, 0); return [m, k.label("", m, .5)]; }); k.box(8, .05, 2, PANEL, 0, -1.9, 0);
  return (t, T) => { const e = W.map((w) => Math.exp(w[1] / T)), s = e.reduce((a, c) => a + c); b.forEach(([m, l], i) => { const p = e[i] / s, h = Math.max(.04, p * 4.4); m.scale.y = h; m.position.y = -1.87 + h / 2; l.dy = h / 2 + .25; l.set(W[i][0] + "\n" + Math.round(p * 100) + "%"); }); };
} };

S.retrieval = { cam: [0, 1.6, 9], tip: "The question lands on a map of meaning, and the closest passages light up.", build(k) {
  const C = [["refunds", -2.3, 1, 0], ["delivery", 2.2, .9, -.6], ["opening hours", .2, -1.6, .8]], D = []; C.forEach((c, j) => { for (let i = 0; i < 16; i++) { const n = j * 40 + i; D.push(k.ball(.11, 0x6f86c4, c[1] + gauss(n) * .6, c[2] + gauss(n + 200) * .5, c[3] + gauss(n + 400) * .5)); } k.label(c[0], { position: new THREE.Vector3(c[1], c[2] + 1.15, c[3]) }); }); const q = k.add(new THREE.OctahedronGeometry(.28), AMBER, 0, 0, 0, { emissive: AMBER, emissiveIntensity: .5 }), l = k.label("", q, .5, "is-strong"), L = [0, 1, 2].map(() => k.line([[0, 0, 0], [0, 0, 0]], AMBER, .95)), Q = ["Can I get my money back?", "When will my parcel arrive?", "Are you open on Saturday?"];
  return (t) => { const u = t / 4, i = Math.floor(u) % 3, a = C[(i + 2) % 3], b = C[i], z = ease((u % 1) * 2.2); q.position.set(mix(a[1], b[1], z), mix(a[2], b[2], z), mix(a[3], b[3], z) + .5); q.rotation.y = t; l.set(Q[i]); D.forEach((d) => { d.material.color.set(0x6f86c4); d.scale.setScalar(1); }); const near = [...D].sort((x, y) => x.position.distanceTo(q.position) - y.position.distanceTo(q.position)).slice(0, 3); L.forEach((s, j) => { s.visible = z > .97; const p = s.geometry.attributes.position; p.setXYZ(0, ...q.position); p.setXYZ(1, ...near[j].position); p.needsUpdate = true; s.frustumCulled = false; }); if (z > .97) near.forEach((d) => { d.material.color.set(TEAL); d.scale.setScalar(1.7); }); };
} };

S.agent = { wide: 1.3, cam: [0, 4, 8.4], tip: "Decide, act, observe, repeat. The gate stops risky actions until a person agrees.", build(k) {
  const N = ["Decide", "Check policy", "Act with a tool", "Observe result"], R = 2.7, p = (a) => [Math.cos(a) * R, 0, Math.sin(a) * R]; const n = N.map((s, i) => { const m = k.box(.9, .9, .9, i === 1 ? RED : i === 0 ? AMBER : TEAL, ...p(i * 1.5708 - .8)); k.label(s, m, .8); return m; }); k.line(Array.from({ length: 81 }, (_, i) => p(i / 80 * 6.2832)), LINE, .9); const a = k.ball(.22, WHITE, 0, 0, 0, { emissive: WHITE, emissiveIntensity: .5 }), core = k.add(new THREE.IcosahedronGeometry(.8, 1), AMBER, 0, 0, 0, { flatShading: true }), l = k.label("", { position: new THREE.Vector3(0, 2.9, 0) }, 0, "is-strong");
  return (t) => { const u = (t * .5) % 5, s = Math.floor(u); const f = u * 4 % 4; a.position.set(...p(f * 1.5708 - .8)); a.position.y = .2; core.rotation.y = t * .6; l.set("step " + (s + 1) + " of 5"); n.forEach((m, i) => { const d = Math.min(Math.abs(f - i), 4 - Math.abs(f - i)); m.scale.setScalar(1 + .3 * Math.max(0, 1 - d * 2)); }); };
} };

S.diffusion = { cam: [0, .6, 8.6], slider: ["Noise removed", 0, 1, .01, 1], tip: "Drag the slider to add the noise back and take it away again.", build(k) {
  const n = 2600, a = new Float32Array(n * 3), T = [], Z = []; for (let i = 0; i < n; i++) { const u = rand(i) * 6.2832, v = rand(i + 5000) * 6.2832; const knot = [(2 + .5 * Math.cos(v)) * Math.cos(u), (2 + .5 * Math.cos(v)) * Math.sin(u), .5 * Math.sin(v)]; T.push(knot); Z.push([gauss(i) * 2, gauss(i + 9000) * 1.6, gauss(i + 18000) * 1.6]); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: TEAL, size: .055 })); m.frustumCulled = false; k.group.add(m); const l = k.label("", { position: new THREE.Vector3(0, 3, 0) }, 0, "is-strong"); let shown = 0;
  return (t, v) => { shown += (v - shown) * .035; if (reduce) shown = v; const s = shown, r = Math.sqrt(Math.max(0, 1 - s * s)); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) a[i * 3 + j] = T[i][j] * s + Z[i][j] * r; g.attributes.position.needsUpdate = true; m.rotation.y = Math.sin(t * .4) * .5; m.material.color.lerpColors(new THREE.Color(0x7d8fc0), new THREE.Color(TEAL), s); l.set(s < .25 ? "almost pure noise" : s < .93 ? "a shape appears" : "finished shape"); };
} };

S.corridor = { cam: [0, 3.2, 8.4], tip: "Good news spreads backward from the charger, one cell per attempt.", build(k) {
  const V = [[0, 0, 0, 5], [0, 0, 2.25, 7.5], [0, 1.01, 4.5, 8.75], [7.29, 8.1, 9, 10]], N = ["attempt 1", "attempt 2", "attempt 3", "attempt 200"]; const b = [0, 1, 2, 3].map((i) => { const m = k.box(1.35, 1, 1.35, TEAL, (i - 2) * 1.6, 0, 0); return [m, k.label("", m, .5)]; }); const c = k.box(1.35, .3, 1.35, AMBER, 3.2, -1.65, 0, { emissive: AMBER, emissiveIntensity: .4 }); k.label("charger", c, .5); const r = k.ball(.32, WHITE, 0, 0, 0), l = k.label("", { position: new THREE.Vector3(0, 2.6, 0) }, 0, "is-strong"); const h = [0, 0, 0, 0];
  return (t) => { const e = Math.floor(t / 4) % 4; l.set(N[e]); b.forEach(([m, q], i) => { h[i] = reduce ? V[e][i] : h[i] + (V[e][i] - h[i]) * .06; const y = .15 + h[i] * .2; m.scale.y = y; m.position.y = -1.8 + y / 2; q.dy = y / 2 + .85; q.set(V[e][i] ? String(V[e][i]) : "0"); }); const u = (t % 4) / 4 * 4.6, x = clamp(u, 0, 4), i = Math.min(3, Math.round(x)); r.position.set((x - 2) * 1.6, x > 3.5 ? -1.1 : -1.8 + .15 + h[i] * .2 + .36 + Math.abs(Math.sin(u * 3.14)) * .25, 0); };
} };

S.drift = { cam: [0, 2.2, 9], slider: ["Weeks since launch", 0, 12, .1, 2], tip: "Move time forward. The model stays the same while the world walks away from it.", build(k) {
  const mk = (z, c) => Array.from({ length: 42 }, (_, i) => k.box(.17, 1, .5, c, (i - 20.5) * .2, 0, z)); const A = mk(-.5, TEAL), D = mk(.5, AMBER), f = (x, m) => Math.exp(-((x - m) ** 2) / 1.1) * 3; k.label("training data", { position: new THREE.Vector3(-3.1, .6, -.5) }); const n = k.label("live data", { position: new THREE.Vector3(0, 1.7, .5) }), l = k.label("", { position: new THREE.Vector3(0, 3, 0) }, 0, "is-strong");
  return (t, w) => { const m = -1.6 + w * .3; A.forEach((b, i) => { const h = .02 + f((i - 20.5) * .2, -1.6); b.scale.y = h; b.position.y = -1.7 + h / 2; }); D.forEach((b, i) => { const h = .02 + f((i - 20.5) * .2, m); b.scale.y = h; b.position.y = -1.7 + h / 2; }); n.target.position.x = m + 1.35; n.target.position.y = .6; l.set(w < 4 ? "week " + Math.round(w) + ": healthy" : w < 7 ? "week " + Math.round(w) + ": drift warning" : "week " + Math.round(w) + ": alert, investigate"); };
} };

S.context = { wide: 1.6, cam: [0, 1.2, 9], slider: ["Messages in the chat", 1, 40, 1, 12], tip: "Make the chat longer. Keeping everything overflows the window. Choosing on purpose does not.", build(k) {
  const X0 = -3.6, W = 6.4, frame = (y) => { k.box(W, .06, 1.5, PANEL, X0 + W / 2, y - .55, 0); k.box(.07, 1.5, 1.5, WHITE, X0 + W, y, 0, { transparent: true, opacity: .55 }); };
  frame(1.1); frame(-1.7); k.label("Keep every message", { position: new THREE.Vector3(-2.3, 2.35, 0) }, 0, "is-strong"); k.label("Choose on purpose", { position: new THREE.Vector3(-2.3, -.45, 0) }, 0, "is-strong"); k.label("window ends here", { position: new THREE.Vector3(X0 + W, 2.1, 0) });
  const msgs = Array.from({ length: 40 }, () => k.box(.23, .8, .9, TEAL, 0, 1.1, 0)), fact = k.label("", { position: new THREE.Vector3(0, 0, 0) }); let x = X0 + .1;
  [["rules", 1, AMBER], ["saved facts", 1.1, RED], ["summary", 1.1, 0x7d6bd6], ["search results", 1.4, 0x5c8fe0], ["latest", 1, TEAL]].forEach(([s, w, c], i) => { const m = k.box(w - .08, .8, .9, c, x + w / 2, -1.7, 0); k.label(s, m, i % 2 ? -.85 : .68); x += w; });
  return (t, n) => { const start = Math.max(0, n * .26 - W); msgs.forEach((m, i) => { m.visible = i < n; const p = X0 + .15 + i * .26 - start, lost = p < X0; m.position.set(p, lost ? 1.1 - Math.min(2, (X0 - p) * .55) - Math.sin(t * 2 + i) * .04 : 1.1, 0); m.rotation.z = lost ? (X0 - p) * .5 : 0; m.visible = m.visible && p > X0 - 2.2; m.material.color.set(i === 1 ? RED : TEAL); m.material.transparent = true; m.material.opacity = lost ? .35 : 1; }); fact.target.position.copy(msgs[1].position); fact.dy = -.75; fact.set(start > .3 ? "the allergy is gone" : n > 1 ? "nut allergy" : ""); fact.el.style.display = n > 1 ? "" : "none"; };
} };

S.graph = { wide: 1.6, cam: [0, 1, 9.2], tip: "Start at the supplier and follow the arrows. Three hops reach every affected shop.", build(k) {
  const N = [["Nordpack", -4, 1, 0], ["gift boxes", -1.6, 1.5, .6], ["winter hamper", .9, .7, -.3], ["Oslo shop", 3.5, 1.7, .4], ["web shop", 3.6, -.3, .3], ["Paperly", -3.6, -1.7, .2], ["paper bags", -.8, -1.9, -.4], ["Bergen shop", 2.1, -2, .2]], E = [[0, 1, 0], [1, 2, 1], [2, 3, 2], [2, 4, 2], [5, 6, 9], [6, 7, 9]], hop = [0, 1, 2, 3, 3, 9, 9, 9];
  const n = N.map(([s, x, y, z], i) => { const m = i === 0 || i === 5 ? k.box(.6, .6, .6, 0x6f86c4, x, y, z) : k.ball(.34, 0x6f86c4, x, y, z); k.label(s, m, .68); return m; }); const at = (i) => N[i].slice(1); E.forEach(([a, b]) => k.line([at(a), at(b)], LINE, .9)); const runs = E.slice(0, 4).map(() => k.ball(.13, AMBER, 0, 0, 0, { emissive: AMBER, emissiveIntensity: .7 })); const l = k.label("", { position: new THREE.Vector3(0, 3, 0) }, 0, "is-strong");
  return (t) => { const u = reduce ? 3.5 : (t * .6) % 5.2, h = Math.min(3, Math.floor(u)); n.forEach((m, i) => { const on = hop[i] <= h && hop[i] < 9; m.material.color.set(on ? (hop[i] === 3 ? AMBER : TEAL) : 0x6f86c4); m.scale.setScalar(on ? 1.2 + .06 * Math.sin(t * 4 + i) : .9); }); runs.forEach((r, i) => { const [a, b, s] = E[i], f = u - s; r.visible = f > 0 && f < 1; if (r.visible) r.position.set(...at(a).map((v, j) => mix(v, at(b)[j], ease(f)))); }); l.set(["Who does Nordpack supply?", "Hop 1: gift boxes", "Hop 2: the winter hamper", "Hop 3: two shops are affected"][h]); };
} };

S.lora = { cam: [0, 2.4, 9.2], slider: ["Rank", 1, 16, 1, 4], tip: "The big layer stays frozen. Only the two thin amber matrices learn.", build(k) {
  const N = 16, g = new THREE.InstancedMesh(new THREE.BoxGeometry(.19, .19, .19), new THREE.MeshStandardMaterial({ color: 0x5c78c4, roughness: .5 }), N * N), m = new THREE.Matrix4(); k.group.add(g);
  const A = k.box(1, 3.5, .3, AMBER, 0, 0, 0, { emissive: AMBER, emissiveIntensity: .15 }), B = k.box(3.5, 1, .3, AMBER, 0, 0, 0, { emissive: AMBER, emissiveIntensity: .15 }); k.label("frozen layer: 4,096 × 4,096", { position: new THREE.Vector3(-2.5, 2.2, 0) }); const a = k.label("A", A, 0, "is-strong"), b = k.label("B", B, 0, "is-strong"), l = k.label("", { position: new THREE.Vector3(1.2, -2.75, 0) }, 0, "is-strong"); a.dy = 0; b.dy = 0; k.label("+", { position: new THREE.Vector3(-.15, 0, 0) }, 0, "is-strong");
  return (t, r) => { for (let i = 0; i < N * N; i++) { const x = i % N, y = Math.floor(i / N), s = .55 + rand(i) * .45; m.makeScale(s, s, s); m.setPosition(-2.5 + (x - 7.5) * .22, (y - 7.5) * .22, 0); g.setMatrixAt(i, m); } g.instanceMatrix.needsUpdate = true; const w = .1 + r * .045, p = 1 + Math.sin(t * 3) * .03; A.scale.set(w * p, 1, 1); A.position.set(.65, 0, 0); B.scale.set(.72, w * p, 1); B.position.set(2.75, 0, 0); l.set("rank " + r + ": train " + (r * 8192).toLocaleString("en") + " numbers, " + (r * 8192 / 167772.16).toFixed(2) + "% of the layer"); };
} };

S.team = { wide: 1.55, cam: [0, 1.6, 10.2], tip: "Every result passes the checker. A weak one goes back once before it reaches the supervisor.", build(k) {
  const P = { boss: [0, 1.35, 0], res: [-3.3, -.7, .6], check: [0, -1.9, .9], buy: [3.3, -.7, .6] }; const m = {}; [["boss", "Supervisor", AMBER], ["res", "Researcher", TEAL], ["check", "Checker", RED], ["buy", "Ordering agent", TEAL]].forEach(([id, s, c]) => { m[id] = k.add(new THREE.IcosahedronGeometry(id === "boss" ? .75 : .58, 1), c, ...P[id], { flatShading: true }); k.label(s, m[id], id === "check" ? -.95 : 1); });
  [["boss", "res"], ["res", "check"], ["check", "boss"], ["boss", "buy"]].forEach(([a, b]) => k.line([P[a], P[b]], LINE, .9)); const d = k.box(.42, .28, .42, WHITE, 0, 0, 0, { emissive: WHITE, emissiveIntensity: .35 }), l = k.label("", { position: new THREE.Vector3(0, 3.3, 0) }, 0, "is-strong"); const R = [["boss", "res", "Task: find the best price"], ["res", "check", "Answer without a source"], ["check", "res", "Sent back: add the quote"], ["res", "check", "Answer with quote 118"], ["check", "boss", "Passed"], ["boss", "buy", "Order once, key PO-77"], ["buy", "boss", "Done"]];
  return (t) => { const u = (t * .5) % R.length, i = Math.floor(u), [a, b, s] = R[i], f = ease((u - i) * 1.35); d.position.set(...P[a].map((v, j) => mix(v, P[b][j], .24 + f * .5))); d.rotation.y = t * 2; d.material.color.set(i === 1 || i === 2 ? RED : WHITE); l.set(s); Object.entries(m).forEach(([id, o]) => { o.rotation.y = t * .4; o.scale.setScalar(id === (f > .85 ? b : a) ? 1.15 : 1); }); };
} };

S.forecast = { wide: 1.75, cam: [0, 1.9, 9.8], slider: ["Days ahead", 1, 14, 1, 7], tip: "Look further ahead. The weekly pattern holds, and the range of likely sales grows.", build(k) {
  const Hs = [20, 22, 21, 25, 40, 60, 35, 22, 23, 22, 27, 43, 63, 36], F = [23, 24, 23, 29, 46, 67, 38, 24, 26, 25, 30, 48, 71, 40], X = (i) => (i - 13.5) * .3, S0 = -2.2, sc = .046; k.box(8.8, .05, 1.6, PANEL, 0, S0 - .03, 0);
  Hs.forEach((v, i) => k.box(.22, v * sc, .6, TEAL, X(i), S0 + v * sc / 2, 0)); const f = F.map((v, i) => [k.box(.22, v * sc, .6, AMBER, X(i + 14), S0 + v * sc / 2, 0), k.box(.08, 1, .12, WHITE, X(i + 14), 0, .36, { transparent: true, opacity: .85 })]); k.label("past sales", { position: new THREE.Vector3(-2.4, 2.1, 0) }); const l = k.label("", { position: new THREE.Vector3(2, 3.1, 0) }, 0, "is-strong");
  return (t, n) => { f.forEach(([b, r], i) => { b.visible = r.visible = i < n; const spread = F[i] * (.05 + .035 * i) * sc * 2; r.scale.y = spread; r.position.y = S0 + F[i] * sc + Math.sin(t * 2 + i * .5) * .02; }); const v = F[n - 1], e = v * (.05 + .035 * (n - 1)); l.set("day " + n + ": about " + v + ", likely " + Math.round(v - e) + " to " + Math.round(v + e)); };
} };

S.glass = { wide: 1.5, cam: [0, 1.4, 9.2], slider: ["Debt", 0, 20, .1, 12], tip: "Lower the debt and watch the decision change. Every part of this score can be explained.", build(k) {
  const y0 = -2, sc = .07, X = [-3.4, -1.9, -.4, 1.1, 3.2], names = ["start", "income", "debt", "years", "score"], b = names.map((s, i) => { const m = k.box(1.05, 1, .9, [0x5c78c4, TEAL, RED, TEAL, AMBER][i], X[i], 0, 0); return [m, k.label("", m, 0)]; }); k.box(8.6, .05, 1.8, PANEL, -.1, y0 - .03, 0); const need = k.box(8.4, .035, .06, WHITE, -.1, y0 + 50 * sc, .5); k.label("50 needed", need, .28, "").target = { position: new THREE.Vector3(-.4, y0 + 50 * sc, .5) }; const l = k.label("", { position: new THREE.Vector3(0, 3.05, 0) }, 0, "is-strong");
  return (t, d) => { const v = [10, 36, -1.5 * d, 8]; let run = 0; const set = (i, a, z) => { const h = Math.max(.03, Math.abs(z - a) * sc); b[i][0].scale.y = h; b[i][0].position.y = y0 + (a + z) / 2 * sc; b[i][1].dy = i === 1 || i === 2 ? -h / 2 - .32 : h / 2 + .32; }; v.forEach((p, i) => { set(i, run, run + p); run += p; b[i][1].set(names[i] + " " + (i && p >= 0 ? "+" : "") + p.toFixed(0)); }); set(4, 0, run); b[4][1].set("score " + run.toFixed(1)); const ok = run >= 50; b[4][0].material.color.set(ok ? TEAL : AMBER); l.set(ok ? "Decision: yes" : "Decision: no, " + (50 - run).toFixed(1) + " points short"); };
} };

function mount(root) {
  if (root.dataset.ready) return; root.dataset.ready = "1";
  const def = S[root.dataset.scene]; if (!def) { root.textContent = "Unknown scene: " + root.dataset.scene; return; }
  let gl; try { gl = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { root.classList.add("is-off"); root.textContent = "This 3D view needs WebGL, which is turned off here. The diagrams below cover the same idea."; return; }
  gl.setPixelRatio(Math.min(devicePixelRatio, 2)); root.appendChild(gl.domElement); gl.domElement.setAttribute("role", "img"); gl.domElement.setAttribute("aria-label", root.dataset.alt || def.tip);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 2, .1, 100), group = new THREE.Group(); scene.add(group, new THREE.HemisphereLight(0xdfe9ff, 0x1a2550, 2.1)); const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(4, 7, 6); scene.add(sun);
  const k = kit(root, group), update = def.build(k); let value = def.slider ? def.slider[4] : 0;
  const bar = document.createElement("div"); bar.className = "stage__bar"; const tip = document.createElement("p"); tip.textContent = def.tip; bar.appendChild(tip);
  if (def.slider) { const [name, a, b, st, v] = def.slider, lab = document.createElement("label"), inp = document.createElement("input"), out = document.createElement("output"); inp.type = "range"; Object.assign(inp, { min: a, max: b, step: st, value: v }); out.textContent = v; inp.addEventListener("input", () => { value = +inp.value; out.textContent = inp.value; if (reduce) draw(); }); lab.append(name, inp, out); bar.appendChild(lab); }
  root.after(bar);
  let ry = 0, rx = 0, drag = null, W = 0, H = 0, T = reduce ? 3 : 0, last = 0, seen = false; const v3 = new THREE.Vector3(), el = gl.domElement;
  el.addEventListener("pointerdown", (e) => { drag = [e.clientX, e.clientY, ry, rx]; el.setPointerCapture(e.pointerId); });
  el.addEventListener("pointermove", (e) => { if (!drag) return; ry = drag[2] + (e.clientX - drag[0]) * .008; rx = clamp(drag[3] + (e.clientY - drag[1]) * .006, -.7, .9); if (reduce) draw(); });
  const up = () => (drag = null); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  function draw() {
    const w = root.clientWidth, h = root.clientHeight; if (!w || !h) return; if (w !== W || h !== H) { W = w; H = h; gl.setSize(w, h, false); cam.aspect = w / h; cam.position.set(...def.cam).multiplyScalar(Math.max(1, (def.wide || 1.42) / cam.aspect)); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); }
    group.rotation.set(rx, ry + (drag || reduce ? 0 : Math.sin(T * .22) * .16), 0); update(T, value); gl.render(scene, cam);
    for (const l of k.labels) { v3.copy(l.target.position); v3.y += l.dy; group.localToWorld(v3); v3.project(cam); const lw = l.el.offsetWidth / 2 + 6; l.el.style.transform = `translate(-50%,-50%) translate(${clamp((v3.x + 1) / 2 * W, lw, W - lw)}px,${(1 - v3.y) / 2 * H}px)`; }
  }
  const inst = { root, frame(now) { if (!root.isConnected) { live.delete(inst); io.disconnect(); ro.disconnect(); gl.dispose(); gl.forceContextLoss(); return; } const dt = Math.min(.05, (now - last) / 1000); last = now; if (!seen || document.hidden) return; T += dt; draw(); } };
  const io = new IntersectionObserver((e) => { seen = e[0].isIntersecting; }); io.observe(root); const ro = new ResizeObserver(() => draw()); ro.observe(root); draw(); live.add(inst);
}
if (!reduce) (function loop(now) { live.forEach((i) => i.frame(now)); requestAnimationFrame(loop); })(0); else setInterval(() => live.forEach((i) => { if (!i.root.isConnected) i.frame(0); }), 2000);

function cards() {
  if (reduce) return;
  document.querySelectorAll(".tile").forEach((c) => { if (c.dataset.bound) return; c.dataset.bound = 1;
    c.addEventListener("pointermove", (e) => { const r = c.getBoundingClientRect(); c.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 12 + "deg"); c.style.setProperty("--rx", (.5 - (e.clientY - r.top) / r.height) * 12 + "deg"); });
    c.addEventListener("pointerleave", () => { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); }); });
}
const init = () => { document.querySelectorAll(".stage").forEach(mount); cards(); };
if (window.document$) window.document$.subscribe(init); else init();
