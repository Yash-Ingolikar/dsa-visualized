/*
 * Core: registry, lazy module loading, progress storage, small helpers.
 * Problem and pattern modules call DSA.register(...) / DSA.registerPattern(...).
 */
window.DSA = window.DSA || {};
(function (D) {
  "use strict";

  D.problems = {};          // slug -> full problem module (once loaded)
  D.patternModules = {};    // pattern id -> pattern module (once loaded)
  D.manifest = D.manifest || { problems: {}, patterns: {} }; // written by tools/build.mjs

  D.register = function (p) {
    if (!p || !p.id) throw new Error("DSA.register: problem needs an id (the LeetCode slug)");
    D.problems[p.id] = p;
  };
  D.registerPattern = function (p) {
    if (!p || !p.id) throw new Error("DSA.registerPattern: pattern needs an id");
    D.patternModules[p.id] = p;
  };

  const loading = {};
  D.loadScript = function (src) {
    if (!loading[src]) {
      loading[src] = new Promise(function (resolve, reject) {
        const s = document.createElement("script");
        s.src = src;
        s.onload = resolve;
        s.onerror = function () { delete loading[src]; reject(new Error("Could not load " + src)); };
        document.head.appendChild(s);
      });
    }
    return loading[src];
  };

  D.loadProblem = async function (slug) {
    if (D.problems[slug]) return D.problems[slug];
    const entry = D.manifest.problems[slug];
    if (!entry) return null;
    await D.loadScript(entry.path);
    return D.problems[slug] || null;
  };
  D.loadPattern = async function (id) {
    if (D.patternModules[id]) return D.patternModules[id];
    const entry = D.manifest.patterns[id];
    if (!entry) return null;
    await D.loadScript(entry.path);
    return D.patternModules[id] || null;
  };

  /* ---------- roadmap lookups ---------- */
  D.allRoadmapProblems = function () {
    const out = [];
    for (const pat of D.roadmap.patterns) {
      for (const row of pat.problems) {
        out.push({ number: row[0], title: row[1], difficulty: row[2], slug: row[3], pattern: pat.id, core: row[4] === 1 });
      }
    }
    // Animated problems that are not listed in the roadmap still show up under their pattern.
    const known = new Set(out.map(function (p) { return p.slug; }));
    for (const slug in D.manifest.problems) {
      if (known.has(slug)) continue;
      const m = D.manifest.problems[slug];
      out.push({ number: m.number, title: m.title, difficulty: m.difficulty, slug: slug, pattern: m.pattern, core: false, extra: true });
    }
    return out;
  };
  D.problemsOf = function (patternId) {
    return D.allRoadmapProblems().filter(function (p) { return p.pattern === patternId; });
  };
  D.patternInfo = function (id) {
    return D.roadmap.patterns.find(function (p) { return p.id === id; }) || { id: id, name: id, blurb: "", problems: [] };
  };
  D.isAnimated = function (slug) { return !!D.manifest.problems[slug]; };
  D.leetcodeUrl = function (slug) { return "https://leetcode.com/problems/" + slug + "/"; };

  /* ---------- progress (localStorage) ---------- */
  const KEY = "dsa.progress.v1";
  function readAll() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  D.progress = {
    get: function (slug) { return readAll()[slug] || null; },
    set: function (slug, status) {
      const all = readAll();
      if (status) all[slug] = { status: status, at: Date.now() }; else delete all[slug];
      localStorage.setItem(KEY, JSON.stringify(all));
      document.dispatchEvent(new CustomEvent("dsa:progress"));
    },
    all: readAll,
    countSolved: function (slugs) {
      const all = readAll();
      return slugs.filter(function (s) { return all[s] && all[s].status === "solved"; }).length;
    }
  };

  /* ---------- helpers ---------- */
  D.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  // Tiny inline formatter for narration text: `code`, **bold**.
  D.inline = function (s) {
    return D.esc(s)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  };
  D.diffName = { E: "Easy", M: "Medium", H: "Hard" };

  /*
   * Code with line markers. Put `//@name` at the end of a line; the marker is removed and
   * L.name becomes that line number, so frames can say { line: L.name } instead of a magic number.
   *   const { code, L } = DSA.code(`
   *     while (l < r) {      //@loop
   *   `);
   */
  D.code = function (src) {
    const L = {};
    const lines = src.replace(/^\s*\n/, "").replace(/\s+$/, "").split("\n");
    const indent = Math.min.apply(null, lines.filter(function (l) { return l.trim(); }).map(function (l) { return l.match(/^ */)[0].length; }));
    const out = lines.map(function (ln, i) {
      return ln.slice(indent).replace(/\s*\/\/@(\w+)\s*$/, function (_, name) {
        if (L[name]) throw new Error("Duplicate code marker //@" + name);
        L[name] = i + 1;
        return "";
      });
    });
    return { code: out.join("\n"), L: L };
  };

  /*
   * Trace builder used by visualizers. Each step() is one animation frame.
   *   const t = DSA.trace();
   *   t.step({ line: 3, msg: "...", vars: {...}, visuals: [...] });
   *   return t.frames;
   */
  D.trace = function (limit) {
    const max = limit || 800;
    const frames = [];
    return {
      frames: frames,
      step: function (f) {
        if (frames.length >= max) throw new Error("Too many steps (" + max + "). Try a smaller input.");
        frames.push(JSON.parse(JSON.stringify(f))); // snapshot, so later mutation can't change past frames
      }
    };
  };
})(window.DSA);
