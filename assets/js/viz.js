/*
 * Visualization engine.
 *  - Renderers draw one "visual" (array, bars, list, map, text, ...) and animate between frames.
 *  - The player steps through frames, highlights the running Java line, and shows variables.
 *
 * Add a new visual type without touching this file:
 *   DSA.viz.renderers.myType = { create(el, spec) { return state }, update(state, spec) {} };
 */
(function (D) {
  "use strict";
  const viz = (D.viz = D.viz || {});
  const R = (viz.renderers = viz.renderers || {});
  const PTR_COLORS = ["#ff7a59", "#4cc2ff", "#ffd166", "#b388ff", "#4ade80", "#f472b6"];
  const GAP = 6;

  function h(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function markOf(spec, i) {
    const m = spec.marks;
    if (!m) return "";
    return (Array.isArray(m) ? m[i] : m[i]) || "";
  }
  function colorFor(state, spec, name) {
    if (spec.pointerColors && spec.pointerColors[name]) return spec.pointerColors[name];
    if (!state.colors[name]) state.colors[name] = PTR_COLORS[Object.keys(state.colors).length % PTR_COLORS.length];
    return state.colors[name];
  }
  // Keyed reconciliation: reuse elements by key so CSS transitions animate movement.
  function reconcile(parent, pool, keys, make) {
    const seen = new Set();
    keys.forEach(function (k) {
      seen.add(k);
      if (!pool.has(k)) {
        const e = make(k);
        e.classList.add("v-enter");
        parent.appendChild(e);
        pool.set(k, e);
        requestAnimationFrame(function () { requestAnimationFrame(function () { e.classList.remove("v-enter"); }); });
      }
    });
    pool.forEach(function (e, k) {
      if (!seen.has(k)) { e.remove(); pool.delete(k); }
    });
    return pool;
  }
  function label(el, text) {
    let l = el.querySelector(":scope > .v-label");
    if (!text) { if (l) l.remove(); return; }
    if (!l) { l = h("div", "v-label"); el.prepend(l); }
    l.innerHTML = D.inline(text);
  }

  // Pointers drawn under cells. Several pointers on the same index stack downwards.
  function drawPointers(state, spec, track, slotX, slotW, top) {
    const ptrs = spec.pointers || {};
    const names = Object.keys(ptrs).filter(function (n) { return ptrs[n] !== null && ptrs[n] !== undefined; });
    const stackAt = {};
    let maxStack = 0;
    reconcile(track, state.ptrs, names, function (name) {
      const e = h("div", "v-ptr");
      e.innerHTML = '<span class="v-ptr-arrow">▲</span><span class="v-ptr-name"></span>';
      e.querySelector(".v-ptr-name").textContent = name;
      return e;
    });
    names.forEach(function (name) {
      const idx = ptrs[name];
      const lvl = (stackAt[idx] = (stackAt[idx] || 0) + 1) - 1;
      maxStack = Math.max(maxStack, lvl + 1);
      const e = state.ptrs.get(name);
      const c = colorFor(state, spec, name);
      e.style.color = c;
      e.style.left = slotX(idx) + "px";
      e.style.width = slotW + "px";
      e.style.top = top + lvl * 34 + "px";
    });
    return maxStack;
  }

  /* ---------------- array ---------------- */
  R.array = {
    create: function (el) {
      el.classList.add("v-array");
      const track = h("div", "v-track");
      el.appendChild(track);
      return { el: el, track: track, cells: new Map(), idx: new Map(), ptrs: new Map(), ranges: new Map(), colors: {} };
    },
    update: function (st, spec) {
      label(st.el, spec.label);
      const vals = spec.values || [];
      const n = Math.max(vals.length, 1);
      const width = st.el.clientWidth || 600;
      let gap = GAP;
      let size = Math.floor((width - (n - 1) * gap) / n);
      if (size < 32) { gap = 3; size = Math.floor((width - (n - 1) * gap) / n); }
      size = Math.max(20, Math.min(spec.cellSize || 54, size));
      const total = n * size + (n - 1) * gap;
      const offset = Math.max(0, (width - total) / 2);
      const x = function (i) { return offset + i * (size + gap); };
      const top = 18; // room for range labels
      const keys = vals.map(function (_, i) { return spec.keys ? String(spec.keys[i]) : String(i); });

      // ranges (drawn first so they sit behind cells)
      const ranges = (spec.ranges || []).filter(function (r) { return r && r.from <= r.to; });
      reconcile(st.track, st.ranges, ranges.map(function (_, i) { return "r" + i; }), function () { return h("div", "v-range"); });
      ranges.forEach(function (r, i) {
        const e = st.ranges.get("r" + i);
        e.className = "v-range " + (r.cls || "");
        e.style.left = x(r.from) - 4 + "px";
        e.style.width = x(r.to) - x(r.from) + size + 8 + "px";
        e.style.top = top - 4 + "px";
        e.style.height = size + 8 + "px";
        e.setAttribute("data-label", r.label || "");
      });

      reconcile(st.track, st.cells, keys, function () { return h("div", "v-cell", "<span></span>"); });
      vals.forEach(function (v, i) {
        const e = st.cells.get(keys[i]);
        e.className = "v-cell " + markOf(spec, i);
        e.style.left = x(i) + "px";
        e.style.top = top + "px";
        e.style.width = e.style.height = size + "px";
        e.style.fontSize = Math.max(11, Math.min(20, size * 0.38)) + "px";
        const txt = v === null || v === undefined ? "" : String(v);
        const s = e.firstChild;
        if (s.textContent !== txt) s.textContent = txt;
      });

      const showIdx = spec.showIndex !== false;
      reconcile(st.track, st.idx, showIdx ? vals.map(function (_, i) { return String(i); }) : [], function (k) { return h("div", "v-idx", k); });
      if (showIdx) vals.forEach(function (_, i) {
        const e = st.idx.get(String(i));
        e.style.left = x(i) + "px";
        e.style.width = size + "px";
        e.style.top = top + size + 4 + "px";
      });

      const ptrTop = top + size + (showIdx ? 22 : 6);
      const stack = drawPointers(st, spec, st.track, x, size, ptrTop);
      st.track.style.height = ptrTop + stack * 34 + 6 + "px";
    }
  };

  /* ---------------- bars (heights, water, area) ---------------- */
  R.bars = {
    create: function (el) {
      el.classList.add("v-bars");
      const track = h("div", "v-track");
      el.appendChild(track);
      const area = h("div", "v-area");
      track.appendChild(area);
      return { el: el, track: track, area: area, bars: new Map(), water: new Map(), idx: new Map(), ptrs: new Map(), colors: {} };
    },
    update: function (st, spec) {
      label(st.el, spec.label);
      const vals = spec.values || [];
      const n = Math.max(vals.length, 1);
      const width = st.el.clientWidth || 600;
      const size = Math.max(18, Math.min(48, Math.floor((width - (n - 1) * GAP) / n)));
      const total = n * size + (n - 1) * GAP;
      const offset = Math.max(0, (width - total) / 2);
      const x = function (i) { return offset + i * (size + GAP); };
      const H = spec.height || 190;
      const maxV = Math.max(1, spec.max || Math.max.apply(null, vals.concat([1])));
      const unit = H / maxV;
      const base = 24 + H; // y of the floor
      const keys = vals.map(function (_, i) { return String(i); });

      reconcile(st.track, st.water, keys, function () { return h("div", "v-water"); });
      reconcile(st.track, st.bars, keys, function () { return h("div", "v-bar", "<span></span>"); });
      vals.forEach(function (v, i) {
        const b = st.bars.get(keys[i]);
        b.className = "v-bar " + markOf(spec, i);
        b.style.left = x(i) + "px";
        b.style.width = size + "px";
        b.style.height = Math.max(2, v * unit) + "px";
        b.style.top = base - Math.max(2, v * unit) + "px";
        b.firstChild.textContent = v;
        const w = (spec.water && spec.water[i]) || 0;
        const we = st.water.get(keys[i]);
        we.style.left = x(i) + "px";
        we.style.width = size + "px";
        we.style.height = w * unit + "px";
        we.style.top = base - v * unit - w * unit + "px";
        we.style.opacity = w > 0 ? 1 : 0;
        we.textContent = w > 0 ? "+" + w : "";
      });

      const a = spec.area;
      if (a && a.from != null && a.to != null) {
        st.area.style.opacity = 1;
        // full: cover whole bars (histogram rectangles); default spans centre to centre (containers)
        st.area.style.left = x(Math.min(a.from, a.to)) + (a.full ? 0 : size / 2) + "px";
        st.area.style.width = Math.abs(x(a.to) - x(a.from)) + (a.full ? size : 0) + "px";
        st.area.style.height = a.height * unit + "px";
        st.area.style.top = base - a.height * unit + "px";
        st.area.setAttribute("data-label", a.label || "");
        st.area.className = "v-area " + (a.cls || "");
      } else st.area.style.opacity = 0;

      reconcile(st.track, st.idx, keys, function (k) { return h("div", "v-idx", k); });
      vals.forEach(function (_, i) {
        const e = st.idx.get(String(i));
        e.style.left = x(i) + "px";
        e.style.width = size + "px";
        e.style.top = base + 4 + "px";
      });
      const stack = drawPointers(st, spec, st.track, x, size, base + 22);
      st.track.style.height = base + 22 + stack * 34 + 6 + "px";
    }
  };

  /* ---------------- list (results, chips) ---------------- */
  R.list = {
    create: function (el) {
      el.classList.add("v-list");
      const box = h("div", "v-chips");
      el.appendChild(box);
      return { el: el, box: box, chips: new Map() };
    },
    update: function (st, spec) {
      label(st.el, spec.label);
      const items = spec.items || [];
      reconcile(st.box, st.chips, items.map(function (_, i) { return String(i); }), function () { return h("div", "v-chip"); });
      items.forEach(function (it, i) {
        const e = st.chips.get(String(i));
        const text = typeof it === "object" && it !== null && "text" in it ? it.text : JSON.stringify(it);
        e.className = "v-chip " + ((it && it.cls) || "");
        e.textContent = typeof it === "string" ? it : text;
      });
      st.box.classList.toggle("is-empty", items.length === 0);
      st.box.setAttribute("data-empty", spec.empty || "empty");
    }
  };

  /* ---------------- map (HashMap / HashSet contents) ---------------- */
  R.map = {
    create: function (el) {
      el.classList.add("v-map");
      const box = h("div", "v-chips");
      el.appendChild(box);
      return { el: el, box: box, chips: new Map() };
    },
    update: function (st, spec) {
      label(st.el, spec.label);
      const entries = spec.entries || [];
      reconcile(st.box, st.chips, entries.map(function (e) { return String(e[0]); }), function () {
        return h("div", "v-chip v-kv", '<span class="k"></span><span class="arrow">→</span><span class="v"></span>');
      });
      entries.forEach(function (en) {
        const e = st.chips.get(String(en[0]));
        e.className = "v-chip v-kv " + ((spec.marks && spec.marks[en[0]]) || "");
        e.querySelector(".k").textContent = en[0];
        const hasV = en.length > 1;
        e.querySelector(".arrow").style.display = hasV ? "" : "none";
        e.querySelector(".v").textContent = hasV ? en[1] : "";
      });
      st.box.classList.toggle("is-empty", entries.length === 0);
      st.box.setAttribute("data-empty", spec.empty || "empty");
    }
  };

  /* ---------------- text ---------------- */
  R.text = {
    create: function (el) { el.classList.add("v-text"); const b = h("div", "v-text-body"); el.appendChild(b); return { el: el, body: b }; },
    update: function (st, spec) {
      label(st.el, spec.label);
      st.body.className = "v-text-body " + (spec.cls || "");
      st.body.innerHTML = D.inline(String(spec.value));
    }
  };

  /* ---------------- stack (vertical, top at the top) ---------------- */
  R.stack = {
    create: function (el) {
      el.classList.add("v-stack");
      const box = h("div", "v-stack-box");
      el.appendChild(box);
      return { el: el, box: box, chips: new Map() };
    },
    update: function (st, spec) {
      label(st.el, spec.label || "stack (top ↑)");
      const items = spec.items || [];
      const keys = items.map(function (_, i) { return spec.keys ? String(spec.keys[i]) : String(i); });
      reconcile(st.box, st.chips, keys, function () { return h("div", "v-chip v-stack-item"); });
      items.forEach(function (it, i) {
        const e = st.chips.get(keys[i]);
        const obj = it !== null && typeof it === "object";
        e.className = "v-chip v-stack-item " + ((obj && it.cls) || "") + (i === items.length - 1 ? " top" : "");
        e.textContent = obj ? it.text : String(it);
        st.box.appendChild(e); // DOM order = bottom..top; CSS column-reverse puts top first
      });
      st.box.classList.toggle("is-empty", items.length === 0);
      st.box.setAttribute("data-empty", spec.empty || "empty");
    }
  };

  /* ---------------- grid (2-D matrix) ---------------- */
  R.grid = {
    create: function (el) {
      el.classList.add("v-grid");
      const box = h("div", "v-grid-box");
      el.appendChild(box);
      return { el: el, box: box };
    },
    update: function (st, spec) {
      label(st.el, spec.label);
      const rows = spec.values || [];
      const cols = rows.reduce(function (m, r) { return Math.max(m, r.length); }, 0);
      const width = st.el.clientWidth || 500;
      const size = Math.max(24, Math.min(spec.cellSize || 48, Math.floor((width - 30) / Math.max(cols, 1)) - 4));
      st.box.style.gridTemplateColumns = "22px repeat(" + cols + ", " + size + "px)";
      const want = (rows.length + 1) * (cols + 1);
      if (st.box.children.length !== want) {
        st.box.innerHTML = "";
        for (let k = 0; k < want; k++) st.box.appendChild(h("div"));
      }
      const kids = st.box.children;
      for (let c = 0; c <= cols; c++) { kids[c].className = "v-grid-idx"; kids[c].textContent = c === 0 ? "" : c - 1; }
      rows.forEach(function (row, r) {
        const base = (r + 1) * (cols + 1);
        kids[base].className = "v-grid-idx";
        kids[base].textContent = r;
        for (let c = 0; c < cols; c++) {
          const e = kids[base + c + 1];
          const v = row[c];
          e.className = "v-cell v-gcell " + ((spec.marks && spec.marks[r + "," + c]) || "");
          e.style.width = e.style.height = size + "px";
          e.style.fontSize = Math.max(10, Math.min(16, size * 0.36)) + "px";
          e.textContent = v === null || v === undefined ? "" : v;
        }
      });
    }
  };

  /* ---------------- stage: renders all visuals of a frame ---------------- */
  viz.Stage = function (root) {
    const pool = new Map();
    this.render = function (visuals) {
      const ids = (visuals || []).map(function (v, i) { return v.id || v.type + ":" + i; });
      const seen = new Set(ids);
      (visuals || []).forEach(function (spec, i) {
        const id = ids[i];
        let item = pool.get(id);
        if (!item || item.type !== spec.type) {
          if (item) item.el.remove();
          const r = R[spec.type];
          if (!r) throw new Error("Unknown visual type: " + spec.type);
          const el = h("div", "v-block");
          root.appendChild(el);
          item = { type: spec.type, el: el, state: r.create(el, spec) };
          pool.set(id, item);
        }
        root.appendChild(item.el); // keep order as given
        R[spec.type].update(item.state, spec);
      });
      pool.forEach(function (item, id) { if (!seen.has(id)) { item.el.remove(); pool.delete(id); } });
    };
  };

  /* ---------------- player ---------------- */
  const SPEEDS = [0.5, 1, 1.5, 2, 3];
  viz.mountPlayer = function (root, opts) {
    const frames = opts.frames;
    root.innerHTML =
      '<div class="player">' +
      '  <div class="pl-main"><div class="pl-stage"></div>' +
      '    <div class="pl-narr"><div class="pl-msg"></div><div class="pl-vars"></div></div></div>' +
      '  <div class="pl-side"><div class="pl-code-head"><span>Java · running line highlighted</span></div><div class="pl-code"></div></div>' +
      '  <div class="pl-controls">' +
      '    <button data-act="first" title="Start (Home)">⏮</button>' +
      '    <button data-act="prev" title="Previous step (←)">◀</button>' +
      '    <button data-act="play" class="pl-play" title="Play / pause (Space)">▶</button>' +
      '    <button data-act="next" title="Next step (→)">▶|</button>' +
      '    <button data-act="last" title="End (End)">⏭</button>' +
      '    <input type="range" class="pl-scrub" min="0" value="0">' +
      '    <span class="pl-count"></span>' +
      '    <select class="pl-speed" title="Speed"></select>' +
      "  </div>" +
      "</div>";
    const $ = function (s) { return root.querySelector(s); };
    const stage = new viz.Stage($(".pl-stage"));
    const codeEl = $(".pl-code");
    const lines = D.highlightJava(opts.code || "");
    codeEl.innerHTML = lines.map(function (l, i) {
      return '<div class="cl" data-ln="' + (i + 1) + '"><span class="ln">' + (i + 1) + "</span><span class=\"lc\">" + (l || " ") + "</span></div>";
    }).join("");
    const scrub = $(".pl-scrub");
    scrub.max = Math.max(0, frames.length - 1);
    const speedSel = $(".pl-speed");
    SPEEDS.forEach(function (s) { const o = h("option", null, s + "×"); o.value = s; if (s === (viz.speed || 1)) o.selected = true; speedSel.appendChild(o); });

    let i = 0, timer = null, prevVars = {};
    function show(k) {
      i = Math.max(0, Math.min(frames.length - 1, k));
      const f = frames[i] || {};
      stage.render(f.visuals);
      const msg = $(".pl-msg");
      msg.className = "pl-msg " + (f.tone ? "tone-" + f.tone : "");
      msg.innerHTML = D.inline(f.msg || "");
      const vars = f.vars || {};
      const prev = i > 0 ? frames[i - 1].vars || {} : {};
      $(".pl-vars").innerHTML = Object.keys(vars).map(function (k) {
        const changed = i > 0 && JSON.stringify(prev[k]) !== JSON.stringify(vars[k]);
        const v = typeof vars[k] === "string" ? vars[k] : JSON.stringify(vars[k]);
        return '<span class="var' + (changed ? " changed" : "") + '"><b>' + D.esc(k) + "</b> = " + D.esc(v) + "</span>";
      }).join("");
      prevVars = vars;
      const active = [].concat(f.line || []);
      codeEl.querySelectorAll(".cl.active").forEach(function (e) { e.classList.remove("active"); });
      let first = null;
      active.forEach(function (ln) {
        const e = codeEl.querySelector('.cl[data-ln="' + ln + '"]');
        if (e) { e.classList.add("active"); first = first || e; }
      });
      if (first) {
        const top = first.offsetTop - codeEl.clientHeight / 2 + first.clientHeight / 2;
        codeEl.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      }
      scrub.value = i;
      $(".pl-count").textContent = "step " + (i + 1) + " / " + frames.length;
      if (opts.onStep) opts.onStep(i, f);
    }
    function stop() { clearInterval(timer); timer = null; $(".pl-play").textContent = "▶"; }
    function play() {
      if (i >= frames.length - 1) show(0);
      $(".pl-play").textContent = "❚❚";
      const ms = 1000 / (viz.speed || 1);
      timer = setInterval(function () {
        if (i >= frames.length - 1) return stop();
        show(i + 1);
      }, ms);
    }
    function toggle() { if (timer) stop(); else play(); }
    root.querySelector(".pl-controls").addEventListener("click", function (e) {
      const act = e.target.getAttribute && e.target.getAttribute("data-act");
      if (!act) return;
      if (act === "play") return toggle();
      stop();
      if (act === "first") show(0);
      if (act === "prev") show(i - 1);
      if (act === "next") show(i + 1);
      if (act === "last") show(frames.length - 1);
    });
    scrub.addEventListener("input", function () { stop(); show(+scrub.value); });
    speedSel.addEventListener("change", function () {
      viz.speed = +speedSel.value;
      if (timer) { stop(); play(); }
    });
    function onKey(e) {
      if (!document.body.contains(root)) return document.removeEventListener("keydown", onKey);
      const tag = (e.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (e.key === "ArrowRight") { stop(); show(i + 1); e.preventDefault(); }
      else if (e.key === "ArrowLeft") { stop(); show(i - 1); e.preventDefault(); }
      else if (e.key === " ") { toggle(); e.preventDefault(); }
      else if (e.key === "Home") { stop(); show(0); }
      else if (e.key === "End") { stop(); show(frames.length - 1); }
    }
    document.addEventListener("keydown", onKey);
    let resizeT;
    function onResize() { clearTimeout(resizeT); resizeT = setTimeout(function () { show(i); }, 120); }
    window.addEventListener("resize", onResize);

    show(0);
    if (opts.autoplay) play();
    return {
      destroy: function () { stop(); document.removeEventListener("keydown", onKey); window.removeEventListener("resize", onResize); root.innerHTML = ""; },
      show: show, play: play, stop: stop
    };
  };

  /* ---------------- input parsing for visualizer forms ---------------- */
  viz.parseInput = function (field, raw) {
    const t = field.type || "string";
    const s = String(raw).trim();
    if (t === "int") {
      if (!/^-?\d+$/.test(s)) throw new Error(field.name + " must be an integer");
      return parseInt(s, 10);
    }
    if (t === "int[]") {
      let v;
      try { v = JSON.parse(s); } catch (e) { throw new Error(field.name + " must look like [1,2,3]"); }
      if (!Array.isArray(v) || !v.every(Number.isInteger)) throw new Error(field.name + " must be an array of integers");
      return v;
    }
    if (t === "int[][]") {
      let v;
      try { v = JSON.parse(s); } catch (e) { throw new Error(field.name + " must look like [[1,2],[3,4]]"); }
      if (!Array.isArray(v) || !v.every(function (r) { return Array.isArray(r) && r.every(Number.isInteger); })) throw new Error(field.name + " must be a 2-D array of integers");
      return v;
    }
    if (t === "string") {
      return s.length >= 2 && s[0] === '"' && s[s.length - 1] === '"' ? s.slice(1, -1) : s;
    }
    throw new Error("Unknown input type " + t);
  };
  viz.formatInput = function (field, v) {
    if (field.type === "string") return v;
    return JSON.stringify(v);
  };
})(window.DSA);
