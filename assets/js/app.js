/* App shell: sidebar, router and pages. */
(function (D) {
  "use strict";
  const $ = function (s, r) { return (r || document).querySelector(s); };
  const esc = D.esc;
  let currentPlayer = null;

  /* ---------------- sidebar ---------------- */
  function orderedPatterns() {
    const order = [];
    D.roadmap.weeks.forEach(function (w) { w.patterns.forEach(function (p) { if (!order.includes(p)) order.push(p); }); });
    D.roadmap.patterns.forEach(function (p) { if (!order.includes(p.id)) order.push(p.id); });
    return order.map(D.patternInfo);
  }

  function renderSidebar(activePattern, activeSlug) {
    const q = ($("#search").value || "").trim().toLowerCase();
    const prog = D.progress.all();
    let html = "";
    orderedPatterns().forEach(function (pat) {
      const probs = D.problemsOf(pat.id);
      const shown = q ? probs.filter(function (p) { return (p.number + " " + p.title).toLowerCase().includes(q); }) : probs;
      if (q && !shown.length && !pat.name.toLowerCase().includes(q)) return;
      const solved = probs.filter(function (p) { return prog[p.slug] && prog[p.slug].status === "solved"; }).length;
      const animated = probs.filter(function (p) { return D.isAnimated(p.slug); }).length;
      const open = q || pat.id === activePattern;
      html += '<div class="sb-pattern' + (open ? " open" : "") + '">' +
        '<a class="sb-pattern-head" href="#/pattern/' + pat.id + '"><span class="sb-caret">▸</span><span class="sb-pname">' + esc(pat.name) + "</span>" +
        '<span class="sb-count" title="solved / total">' + solved + "/" + probs.length + "</span></a>" +
        (animated ? "" : "") +
        '<div class="sb-problems">' +
        (q ? shown : probs).map(function (p) {
          const st = prog[p.slug] ? prog[p.slug].status : "";
          return '<a class="sb-prob' + (p.core ? "" : " stretch") + (p.slug === activeSlug ? " active" : "") + (D.isAnimated(p.slug) ? " anim" : "") + '" href="#/problem/' + p.slug + '">' +
            '<span class="sb-status ' + st + '"></span>' +
            '<span class="sb-num">' + p.number + "</span>" +
            '<span class="sb-title">' + esc(p.title) + "</span>" +
            '<span class="diff d' + p.difficulty + '">' + p.difficulty + "</span></a>";
        }).join("") +
        "</div></div>";
    });
    $("#sb-list").innerHTML = html || '<p class="muted pad">No match.</p>';
  }

  /* ---------------- small widgets ---------------- */
  function progressBar(done, total, cls) {
    const pct = total ? Math.round((done / total) * 100) : 0;
    return '<div class="bar ' + (cls || "") + '"><span style="width:' + pct + '%"></span></div>';
  }
  function statusButtons(slug) {
    const st = (D.progress.get(slug) || {}).status || "";
    return '<div class="status-btns" data-slug="' + slug + '">' +
      '<button data-status="solved" class="' + (st === "solved" ? "on" : "") + '">✓ Solved</button>' +
      '<button data-status="revisit" class="' + (st === "revisit" ? "on" : "") + '">↻ Revisit</button></div>';
  }
  document.addEventListener("click", function (e) {
    const b = e.target.closest && e.target.closest(".status-btns button");
    if (!b) return;
    const slug = b.parentElement.getAttribute("data-slug");
    const want = b.getAttribute("data-status");
    const cur = (D.progress.get(slug) || {}).status;
    D.progress.set(slug, cur === want ? null : want);
    b.parentElement.querySelectorAll("button").forEach(function (x) {
      x.classList.toggle("on", x.getAttribute("data-status") === want && cur !== want);
    });
  });

  /* ---------------- pages ---------------- */
  function pageHome() {
    const all = D.allRoadmapProblems();
    const prog = D.progress.all();
    const solved = all.filter(function (p) { return prog[p.slug] && prog[p.slug].status === "solved"; }).length;
    const core = all.filter(function (p) { return p.core; });
    const coreSolved = core.filter(function (p) { return prog[p.slug] && prog[p.slug].status === "solved"; }).length;
    const animated = all.filter(function (p) { return D.isAnimated(p.slug); }).length;
    let weeks = "";
    D.roadmap.weeks.forEach(function (w) {
      const pats = w.patterns.map(D.patternInfo);
      weeks += '<div class="week"><div class="week-n">Week ' + w.week + '</div><h3>' + esc(w.title) + "</h3>" +
        (pats.length ? pats.map(function (p) {
          const probs = D.problemsOf(p.id).filter(function (x) { return x.core; });
          const extra = D.problemsOf(p.id).length - probs.length;
          const done = probs.filter(function (x) { return prog[x.slug] && prog[x.slug].status === "solved"; }).length;
          return '<a class="week-pat" href="#/pattern/' + p.id + '"><span>' + esc(p.name) + '</span><span class="muted">' + done + "/" + probs.length + " core" + (extra ? " · +" + extra + " stretch" : "") + "</span>" + progressBar(done, probs.length) + "</a>";
        }).join("") : '<p class="muted">Re-solve every problem marked ↻ Revisit, timed mock interviews, and system design (see the study plan).</p>') +
        "</div>";
    });
    return '<section class="hero">' +
      '<h1>Learn the <em>pattern</em>, not the answer.</h1>' +
      '<p class="lead">' + core.length + " core LeetCode problems (plus " + (all.length - core.length) + " optional stretch) across " + D.roadmap.patterns.length + " patterns, in an 8-week order. Every animated problem shows how to get from brute force to optimal, then runs the Java code line by line.</p>" +
      '<div class="stats"><div><b>' + coreSolved + " / " + core.length + "</b><span>core solved</span></div><div><b>" + solved + "</b><span>solved in total</span></div><div><b>" + animated + "</b><span>animated so far</span></div></div>" +
      progressBar(coreSolved, core.length, "big") +
      "</section>" +
      '<section><h2>How to study one problem (45 to 60 minutes)</h2><ol class="method">' +
      "<li><b>Read and stop.</b> Read the problem on the <em>Understand</em> tab. Before scrolling, write the brute force in your head and its complexity.</li>" +
      "<li><b>Spot the pattern.</b> Check the cues list. Ask: what is the brute force wasting?</li>" +
      "<li><b>Watch.</b> On <em>Visualize</em>, run the brute force, then the optimal. Step with ← →. Change the input and predict the next step before pressing →.</li>" +
      "<li><b>Code it yourself</b> on LeetCode in Java without looking. 20 minutes max, then peek at the <em>Java</em> tab.</li>" +
      "<li><b>Mark it.</b> ✓ Solved if you did it alone, ↻ Revisit otherwise. Re-solve Revisit problems after 3 days and 7 days.</li>" +
      "</ol></section>" +
      '<section><h2>8-week plan</h2><p class="muted">Weekdays: 2 core problems. Weekends: system design. Full schedule with dates and the system design track: <a target="_blank" rel="noopener" href="' + ((D.config && D.config.repo) || "") + '/blob/main/STUDY_PLAN.md">STUDY_PLAN.md ↗</a></p><div class="weeks">' + weeks + "</div></section>";
  }

  function problemRow(p, prog) {
    const st = prog[p.slug] ? prog[p.slug].status : "";
    return "<tr><td class=\"muted\">" + p.number + '</td><td><a href="#/problem/' + p.slug + '">' + esc(p.title) + "</a>" +
      (D.isAnimated(p.slug) ? ' <span class="badge">animated</span>' : "") + "</td>" +
      "<td>" + (p.core ? '<span class="core">core</span>' : '<span class="muted">stretch</span>') + "</td>" +
      '<td><span class="diff d' + p.difficulty + '">' + D.diffName[p.difficulty] + "</span></td>" +
      '<td><span class="sb-status ' + st + '"></span> ' + (st || "") + "</td>" +
      '<td><a class="ext" target="_blank" rel="noopener" href="' + D.leetcodeUrl(p.slug) + '">LeetCode ↗</a></td></tr>';
  }

  async function pagePattern(id, root) {
    const info = D.patternInfo(id);
    const probs = D.problemsOf(id);
    const prog = D.progress.all();
    const done = probs.filter(function (p) { return prog[p.slug] && prog[p.slug].status === "solved"; }).length;
    root.innerHTML = '<div class="crumbs"><a href="#/">Home</a> / Pattern</div>' +
      "<h1>" + esc(info.name) + '</h1><p class="lead">' + esc(info.blurb) + "</p>" +
      '<div class="row">' + progressBar(done, probs.length) + '<span class="muted">' + done + " / " + probs.length + " solved</span></div>" +
      '<div id="pattern-module"></div>' +
      '<section><h2>Problems in study order</h2><table class="ptable"><thead><tr><th>#</th><th>Problem</th><th>Plan</th><th>Level</th><th>Status</th><th></th></tr></thead><tbody>' +
      probs.map(function (p) { return problemRow(p, prog); }).join("") + "</tbody></table></section>";
    const mod = await D.loadPattern(id).catch(function () { return null; });
    const host = $("#pattern-module", root);
    if (!mod || !host) {
      if (host) host.innerHTML = '<p class="muted">The deep-dive for this pattern is coming in a later batch.</p>';
      return;
    }
    let html = "";
    if (mod.intro) html += '<section class="prose">' + mod.intro + "</section>";
    if (mod.cues) html += '<section><h2>Recognise it in the problem statement</h2><ul class="cues">' + mod.cues.map(function (c) { return "<li>" + D.inline(c) + "</li>"; }).join("") + "</ul></section>";
    if (mod.templates) html += "<section><h2>Templates</h2>" + mod.templates.map(function (t) {
      return '<div class="tmpl"><h3>' + esc(t.name) + "</h3><p>" + D.inline(t.when || "") + "</p>" + codeBlock(t.code) + "</div>";
    }).join("") + "</section>";
    if (mod.visualize) html += '<section><h2>See it move</h2><div id="pattern-viz"></div></section>';
    host.innerHTML = html;
    if (mod.visualize) mountVisualizer($("#pattern-viz", root), mod.visualize);
  }

  function codeBlock(code) {
    return '<pre class="code">' + D.highlightJava(code.replace(/\s+$/, "")).map(function (l, i) {
      return '<div class="cl"><span class="ln">' + (i + 1) + '</span><span class="lc">' + (l || " ") + "</span></div>";
    }).join("") + "</pre>";
  }

  /* ---------------- visualizer (inputs + modes + player) ---------------- */
  function mountVisualizer(host, spec, modeId) {
    const modes = spec.modes;
    let mode = modes.find(function (m) { return m.id === modeId; }) || modes[modes.length - 1];
    const fields = spec.inputs || [];
    const values = {};
    fields.forEach(function (f) { values[f.name] = f.default; });

    host.innerHTML = '<div class="vz">' +
      '<div class="vz-modes">' + modes.map(function (m) { return '<button data-mode="' + m.id + '">' + esc(m.name) + "</button>"; }).join("") + "</div>" +
      '<form class="vz-input">' + fields.map(function (f) {
        return '<label><span>' + esc(f.name) + '</span><input name="' + f.name + '" value="' + esc(f.default) + '" spellcheck="false" autocomplete="off"></label>';
      }).join("") + '<button type="submit" class="primary">Run</button></form>' +
      (spec.presets ? '<div class="vz-presets"><span class="muted">Try:</span>' + spec.presets.map(function (p, i) { return '<button data-preset="' + i + '">' + esc(p.label) + "</button>"; }).join("") + "</div>" : "") +
      '<div class="vz-summary"></div><div class="vz-error"></div><div class="vz-player"></div></div>';

    function run(autoplay) {
      const err = $(".vz-error", host);
      err.textContent = "";
      const input = {};
      try {
        fields.forEach(function (f) { input[f.name] = D.viz.parseInput(f, $('input[name="' + f.name + '"]', host).value); });
        if (spec.validate) { const msg = spec.validate(input); if (msg) throw new Error(msg); }
        const frames = mode.run(input);
        if (currentPlayer) currentPlayer.destroy();
        currentPlayer = D.viz.mountPlayer($(".vz-player", host), { frames: frames, code: mode.code, autoplay: autoplay });
      } catch (e) {
        err.textContent = e.message;
      }
      host.querySelectorAll(".vz-modes button").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-mode") === mode.id); });
      $(".vz-summary", host).innerHTML = mode.summary ? D.inline(mode.summary) : "";
    }
    host.addEventListener("click", function (e) {
      const mb = e.target.closest("[data-mode]");
      if (mb) { mode = modes.find(function (m) { return m.id === mb.getAttribute("data-mode"); }); run(false); return; }
      const pb = e.target.closest("[data-preset]");
      if (pb) {
        const p = spec.presets[+pb.getAttribute("data-preset")];
        fields.forEach(function (f) { if (f.name in p.values) $('input[name="' + f.name + '"]', host).value = D.viz.formatInput(f, p.values[f.name]); });
        run(true);
      }
    });
    $(".vz-input", host).addEventListener("submit", function (e) { e.preventDefault(); run(true); });
    run(false);
    return { setMode: function (id) { mode = modes.find(function (m) { return m.id === id; }) || mode; run(false); } };
  }

  /* ---------------- problem page ---------------- */
  async function pageProblem(slug, tab, root, modeId) {
    const meta = D.allRoadmapProblems().find(function (p) { return p.slug === slug; });
    const prob = await D.loadProblem(slug).catch(function () { return null; });
    if (!meta && !prob) { root.innerHTML = "<h1>Not found</h1><p>No problem called " + esc(slug) + ".</p>"; return; }
    const info = D.patternInfo((prob && prob.pattern) || meta.pattern);
    const number = prob ? prob.number : meta.number;
    const title = prob ? prob.title : meta.title;
    const diff = prob ? prob.difficulty : meta.difficulty;
    const siblings = D.problemsOf(info.id);
    const k = siblings.findIndex(function (p) { return p.slug === slug; });
    const prev = siblings[k - 1], next = siblings[k + 1];
    const nav = '<div class="pnav">' +
      (prev ? '<a href="#/problem/' + prev.slug + '">← ' + esc(prev.title) + "</a>" : "<span></span>") +
      (next ? '<a href="#/problem/' + next.slug + '">' + esc(next.title) + " →</a>" : "<span></span>") + "</div>";
    const head = '<div class="crumbs"><a href="#/">Home</a> / <a href="#/pattern/' + info.id + '">' + esc(info.name) + "</a></div>" +
      '<div class="phead"><h1><span class="pnum">' + number + ".</span> " + esc(title) + "</h1>" +
      '<div class="pmeta"><span class="diff d' + diff + '">' + D.diffName[diff] + "</span>" +
      '<a class="ext" target="_blank" rel="noopener" href="' + D.leetcodeUrl(slug) + '">Solve on LeetCode ↗</a>' + statusButtons(slug) + "</div></div>";

    if (!prob) {
      root.innerHTML = head + '<div class="card soon"><h2>Not animated yet</h2><p>This problem is in your plan but its walkthrough and animation come in a later batch. Solve it on LeetCode now and mark it here.</p>' +
        "<p>Pattern hint: <b>" + esc(info.name) + "</b>. " + esc(info.blurb) + "</p></div>" + nav;
      return;
    }
    const tabs = [["understand", "Understand"], ["visualize", "Visualize"], ["code", "Java code"]];
    tab = tabs.some(function (t) { return t[0] === tab; }) ? tab : "understand";
    root.innerHTML = head +
      '<nav class="tabs">' + tabs.map(function (t) { return '<a href="#/problem/' + slug + "/" + t[0] + '" class="' + (t[0] === tab ? "on" : "") + '">' + t[1] + "</a>"; }).join("") + "</nav>" +
      '<div id="tab-body"></div>' + nav;
    const body = $("#tab-body", root);
    if (tab === "understand") body.innerHTML = understandHtml(prob);
    if (tab === "visualize") mountVisualizer(body, prob.visualize, modeId);
    if (tab === "code") renderJava(body, prob);
  }

  function understandHtml(p) {
    let s = '<div class="understand">';
    s += '<section class="card"><h2>Problem</h2><div class="prose">' + p.statement + "</div>";
    if (p.examples) s += p.examples.map(function (ex, i) {
      return '<div class="example"><div class="ex-h">Example ' + (i + 1) + "</div><div><b>Input:</b> <code>" + esc(ex.input) + "</code></div><div><b>Output:</b> <code>" + esc(ex.output) + "</code></div>" +
        (ex.explain ? '<div class="muted">' + D.inline(ex.explain) + "</div>" : "") + "</div>";
    }).join("");
    if (p.constraints) s += '<div class="constraints"><b>Constraints</b><ul>' + p.constraints.map(function (c) { return "<li><code>" + esc(c) + "</code></li>"; }).join("") + "</ul></div>";
    s += "</section>";
    if (p.cues) s += '<section class="card"><h2>Spot the pattern</h2><ul class="cues">' + p.cues.map(function (c) { return "<li>" + D.inline(c) + "</li>"; }).join("") + "</ul></section>";
    if (p.thinking) {
      s += '<section><h2>From brute force to optimal</h2><div class="steps">';
      p.thinking.forEach(function (t, i) {
        s += '<div class="step"><div class="step-n">' + (i + 1) + '</div><div class="step-b"><h3>' + esc(t.title) + "</h3><p>" + D.inline(t.body) + "</p>" +
          (t.mode ? '<a class="watch" href="#/problem/' + p.id + "/visualize/" + t.mode + '">▶ Watch this approach</a>' : "") + "</div></div>";
      });
      s += "</div></section>";
    }
    if (p.solutions) s += '<section class="card"><h2>Solutions compared</h2><table class="ptable"><thead><tr><th>Approach</th><th>Time</th><th>Space</th><th>Note</th></tr></thead><tbody>' +
      p.solutions.map(function (x) { return "<tr><td><b>" + esc(x.name) + "</b></td><td><code>" + esc(x.time) + "</code></td><td><code>" + esc(x.space) + "</code></td><td>" + D.inline(x.note || "") + "</td></tr>"; }).join("") + "</tbody></table></section>";
    if (p.pitfalls) s += '<section class="card warn"><h2>Pitfalls interviewers look for</h2><ul>' + p.pitfalls.map(function (c) { return "<li>" + D.inline(c) + "</li>"; }).join("") + "</ul></section>";
    if (p.followUps) s += '<section class="card"><h2>Follow-up questions</h2><ul>' + p.followUps.map(function (c) { return "<li>" + D.inline(c) + "</li>"; }).join("") + "</ul></section>";
    return s + "</div>";
  }

  async function renderJava(body, p) {
    const repo = (D.config && D.config.repo) || "";
    body.innerHTML = '<div class="code-head"><span class="muted">' + esc(p.java) + '</span><span><button class="copy">Copy</button>' +
      (repo ? ' <a class="ext" target="_blank" rel="noopener" href="' + repo + "/blob/main/" + p.java + '">GitHub ↗</a>' : "") + '</span></div><div class="code-host"><p class="muted">Loading…</p></div>';
    try {
      const res = await fetch(p.java);
      if (!res.ok) throw new Error(res.status);
      const src = await res.text();
      $(".code-host", body).innerHTML = codeBlock(src);
      $(".copy", body).onclick = function () { navigator.clipboard.writeText(src); this.textContent = "Copied"; };
    } catch (e) {
      $(".code-host", body).innerHTML = '<p class="muted">Could not load the Java file. If you opened index.html straight from disk, serve the folder instead: <code>npx serve .</code> or <code>python -m http.server</code>.</p>';
    }
  }

  /* ---------------- router ---------------- */
  async function route() {
    if (currentPlayer) { currentPlayer.destroy(); currentPlayer = null; }
    const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
    const root = $("#content");
    let activePattern = null, activeSlug = null;
    document.body.classList.remove("nav-open");
    if (parts[0] === "pattern") {
      activePattern = parts[1];
      renderSidebar(activePattern, null);
      await pagePattern(parts[1], root);
    } else if (parts[0] === "problem") {
      activeSlug = parts[1];
      const m = D.allRoadmapProblems().find(function (p) { return p.slug === activeSlug; });
      activePattern = m ? m.pattern : null;
      renderSidebar(activePattern, activeSlug);
      await pageProblem(parts[1], parts[2], root, parts[3]);
    } else {
      renderSidebar(null, null);
      root.innerHTML = pageHome();
    }
    const a = $(".sb-prob.active");
    if (a) a.scrollIntoView({ block: "nearest" });
    window.scrollTo(0, 0);
    document.title = (parts[1] ? parts[1].replace(/-/g, " ") + " · " : "") + "DSA Visualized";
  }

  window.addEventListener("hashchange", route);
  document.addEventListener("dsa:progress", function () {
    const parts = location.hash.replace(/^#\/?/, "").split("/");
    const m = parts[0] === "problem" ? D.allRoadmapProblems().find(function (p) { return p.slug === parts[1]; }) : null;
    renderSidebar(parts[0] === "pattern" ? parts[1] : m && m.pattern, parts[0] === "problem" ? parts[1] : null);
  });
  document.addEventListener("DOMContentLoaded", function () {
    $("#search").addEventListener("input", function () { renderSidebar(null, null); });
    $("#nav-toggle").addEventListener("click", function () { document.body.classList.toggle("nav-open"); });
    route();
  });
})(window.DSA);
