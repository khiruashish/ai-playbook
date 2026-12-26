/* Draws every diagram at a readable size, in the page's own colours.
   Flowcharts turn to run downward when the page is narrow. Sequence diagrams can be played step by step. */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let serial = 0, scheme = "";

  function theme() {
    const dark = document.body.getAttribute("data-md-color-scheme") === "slate";
    const c = dark
      ? { bg: "#132349", box: "#1b3266", ink: "#e6edfb", edge: "#8fa6da", rim: "#2dd4bf", group: "#0f1d40", note: "#4a3a12", noteInk: "#ffe2a6", frame: "#f9b233" }
      : { bg: "#f4f7fd", box: "#ffffff", ink: "#10224a", edge: "#50648f", rim: "#0b8a7e", group: "#e6edfa", note: "#fff0cf", noteInk: "#4d3300", frame: "#b36b00" };
    return { background: c.bg, primaryColor: c.box, primaryTextColor: c.ink, primaryBorderColor: c.rim, secondaryColor: c.group, tertiaryColor: c.group, lineColor: c.edge, textColor: c.ink, mainBkg: c.box, nodeBorder: c.rim, clusterBkg: c.group, clusterBorder: c.edge, edgeLabelBackground: c.bg, titleColor: c.ink,
      actorBkg: c.box, actorBorder: c.rim, actorTextColor: c.ink, actorLineColor: c.edge, signalColor: c.edge, signalTextColor: c.ink, labelBoxBkgColor: c.bg, labelBoxBorderColor: c.frame, labelTextColor: c.ink, loopTextColor: c.ink, noteBkgColor: c.note, noteTextColor: c.noteInk, noteBorderColor: c.frame, sequenceNumberColor: dark ? "#0b1530" : "#ffffff", fontSize: "15px" };
  }

  const setup = () => mermaid.initialize({ startOnLoad: false, theme: "base", themeVariables: theme(), fontFamily: '"Inter Variable", sans-serif', securityLevel: "strict",
    flowchart: { htmlLabels: true, useMaxWidth: false, nodeSpacing: 32, rankSpacing: 38, padding: 10, wrappingWidth: 170 },
    sequence: { useMaxWidth: false, wrap: true, width: 128, actorMargin: 54, messageMargin: 28, height: 66, boxMargin: 8, mirrorActors: false, messageFontSize: 14, actorFontSize: 14, noteFontSize: 14 },
    state: { useMaxWidth: false } });

  const draw = async (src) => { const { svg } = await mermaid.render("dg" + ++serial, src); const t = document.createElement("template"); t.innerHTML = svg.trim(); return t.content.querySelector("svg"); };
  const widthOf = (svg) => svg.viewBox.baseVal.width || parseFloat(svg.getAttribute("viewBox").split(/[ ,]+/)[2]);

  function steps(svg) {
    const out = []; let cur = null;
    svg.querySelectorAll(".messageText, .messageLine0, .messageLine1, .sequenceNumber").forEach((el) => {
      const text = el.classList.contains("messageText");
      if (!cur || (text && cur.line)) out.push((cur = { els: [], line: false }));
      if (!text) cur.line = true; cur.els.push(el);
    });
    return out;
  }

  function player(fig, svg) {
    const list = steps(svg); if (list.length < 2) return;
    const btn = document.createElement("button"); btn.type = "button"; btn.textContent = "Play the steps"; let i = -1, timer = 0;
    const paint = () => list.forEach((s, j) => s.els.forEach((e) => { e.style.transition = "opacity .25s"; e.style.opacity = i < 0 || j === i ? 1 : j < i ? .5 : .08; }));
    const stop = () => { clearInterval(timer); timer = 0; i = -1; paint(); btn.textContent = "Play the steps"; };
    const next = () => { if (!fig.isConnected || ++i >= list.length) return stop(); paint(); btn.textContent = `Step ${i + 1} of ${list.length} (stop)`; };
    btn.addEventListener("click", () => { if (timer) stop(); else { next(); timer = setInterval(next, reduce ? 3000 : 2000); } });
    fig.querySelector(".diagram__bar").prepend(btn);
  }

  async function render(fig) {
    const src = fig.dataset.src, room = fig.clientWidth - 34; let svg = await draw(src), w = widthOf(svg);
    if (/^\s*flowchart LR/.test(src) && w * .8 > room) { const down = await draw(src.replace("flowchart LR", "flowchart TB")); svg = down; w = widthOf(down); }
    const shown = Math.round(Math.max(w * .8, Math.min(w, room))); // never below 80%: scroll sideways instead
    svg.style.maxWidth = "none"; svg.style.width = shown + "px"; svg.style.height = "auto"; svg.removeAttribute("height"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", fig.dataset.name);
    const view = document.createElement("div"); view.className = "diagram__view"; view.tabIndex = 0; view.append(svg);
    const bar = document.createElement("div"); bar.className = "diagram__bar"; const big = document.createElement("button"); big.type = "button"; big.textContent = "Full screen"; big.addEventListener("click", () => zoom(svg, w)); bar.append(big);
    if (shown > room + 2) { const s = document.createElement("span"); s.textContent = "Scroll sideways to see it all"; bar.append(s); }
    fig.replaceChildren(view, bar); fig.dataset.scale = Math.round(shown / w * 100); player(fig, svg);
  }

  function zoom(svg, w) {
    const d = document.createElement("dialog"); d.className = "diagram-full"; const c = document.createElement("button"); c.type = "button"; c.textContent = "Close"; c.addEventListener("click", () => d.close());
    const copy = svg.cloneNode(true); copy.style.width = Math.max(w, Math.min(innerWidth * .92, w * 1.6)) + "px"; const v = document.createElement("div"); v.append(copy); d.append(c, v); document.body.append(d); d.addEventListener("close", () => d.remove()); d.addEventListener("click", (e) => { if (e.target === d) d.close(); }); d.showModal();
  }

  async function init(force) {
    if (!window.mermaid) return; await document.fonts.load('15px "Inter Variable"').catch(() => {});
    document.querySelectorAll("pre.diagram").forEach((pre) => { const f = document.createElement("figure"); f.className = "diagram"; f.dataset.src = pre.textContent; let h = pre.previousElementSibling; while (h && !/^H[1-6]$/.test(h.tagName)) h = h.previousElementSibling; f.dataset.name = "Diagram: " + (h ? h.firstChild.textContent : "flow"); pre.replaceWith(f); });
    const now = document.body.getAttribute("data-md-color-scheme"); if (now !== scheme || force) { scheme = now; setup(); document.querySelectorAll("figure.diagram").forEach((f) => delete f.dataset.scale); }
    for (const f of document.querySelectorAll("figure.diagram:not([data-scale])")) { try { await render(f); } catch (e) { f.dataset.scale = 0; f.textContent = "This diagram could not be drawn."; console.error("Diagram failed", e); } }
  }

  let queue = Promise.resolve(); const run = (force) => (queue = queue.then(() => init(force)));
  if (window.document$) window.document$.subscribe(() => run()); else addEventListener("DOMContentLoaded", () => run());
  new MutationObserver(() => run()).observe(document.body, { attributes: true, attributeFilter: ["data-md-color-scheme"] });
  let last = innerWidth, wait; addEventListener("resize", () => { clearTimeout(wait); wait = setTimeout(() => { if (Math.abs(innerWidth - last) > 60) { last = innerWidth; run(true); } }, 300); });
})();
