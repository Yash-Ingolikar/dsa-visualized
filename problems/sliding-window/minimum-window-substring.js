(function () {
  const brute = DSA.code(`
    for (int i = 0; i < m; i++) {
        int[] have = new int[128];
        for (int j = i; j < m; j++) {
            have[s.charAt(j)]++;
            if (covers(have, need)) {         //@check
                best = shorter(best, s.substring(i, j + 1));   //@best
                break;
            }
        }
    }
  `);
  const opt = DSA.code(`
    int missing = t.length();
    for (int right = 0; right < m; right++) {      //@loop
        char c = s.charAt(right);
        if (need[c] > 0) missing--;                //@needed
        need[c]--;                                 //@dec
        while (missing == 0) {                     //@valid
            if (right - left + 1 < bestLen) { bestLen = right - left + 1; bestStart = left; }  //@best
            char out = s.charAt(left);
            need[out]++;                           //@inc
            if (need[out] > 0) missing++;          //@lost
            left++;
        }
    }
  `);

  DSA.register({
    id: "minimum-window-substring",
    number: 76,
    title: "Minimum Window Substring",
    difficulty: "H",
    pattern: "sliding-window",
    java: "java/src/slidingwindow/P0076_MinimumWindowSubstring.java",
    statement: "<p>Return the <b>shortest</b> substring of <code>s</code> that contains every character of <code>t</code> (with duplicates). Return <code>\"\"</code> if there is none.</p>",
    examples: [
      { input: 's = "ADOBECODEBANC", t = "ABC"', output: '"BANC"' },
      { input: 's = "a", t = "a"', output: '"a"' },
      { input: 's = "a", t = "aa"', output: '""', explain: "Two a's are needed, only one exists." }
    ],
    constraints: ["1 <= s.length, t.length <= 10^5", "English letters"],
    cues: [
      "\"**Minimum** window containing all of ...\": shortest-window sliding window (shrink while valid).",
      "\"Contains all characters of t with duplicates\": compare **counts**, not sets.",
      "Checking 52 counts each step is fine, but a single **missing counter** makes validity O(1)."
    ],
    thinking: [
      { title: "Brute force", body: "For every start `i`, extend `j` until the window covers t. O(m²) windows, each check O(52).", mode: "brute" },
      { title: "Same shape as problem 209", body: "Grow `right` until the window is valid (covers t). Then shrink `left` while it stays valid, recording the shortest." },
      { title: "Make 'is it valid?' O(1)", body: "`need[c]` = how many more c's we need (negative = surplus). `missing` = how many characters of t are still uncovered. Adding c decreases `missing` only if `need[c] > 0` before. Removing c increases `missing` only if `need[c]` becomes > 0.", mode: "optimal" }
    ],
    solutions: [
      { name: "Every substring", time: "O(m² · 52)", space: "O(52)", note: "" },
      { name: "Sliding window + missing counter", time: "O(m + n)", space: "O(52)", note: "**Optimal.**" }
    ],
    pitfalls: [
      "Duplicates in t matter: t = \"AA\" needs two A's.",
      "Store the best **start and length**, not substrings, inside the loop (substring copies cost O(m)).",
      "Surplus characters drive `need` negative: that's what lets the window shrink past extra copies."
    ],
    visualize: {
      inputs: [{ name: "s", type: "string", default: "ADOBECODEBANC" }, { name: "t", type: "string", default: "ABC" }],
      presets: [
        { label: "a / aa (impossible)", values: { s: "a", t: "aa" } },
        { label: "Duplicates in t", values: { s: "AAXBAAB", t: "AAB" } }
      ],
      validate: function (inp) {
        if (!/^[A-Za-z]{1,16}$/.test(inp.s) || !/^[A-Za-z]{1,6}$/.test(inp.t)) return "Use letters only: s up to 16, t up to 6.";
        return null;
      },
      modes: [
        {
          id: "brute", name: "Every substring", code: brute.code,
          run: function (inp) {
            const s = inp.s.split(""), tt = inp.t.split(""), L = brute.L, tr = DSA.trace(), m = s.length;
            const need = {}; tt.forEach(function (c) { need[c] = (need[c] || 0) + 1; });
            let best = null, checks = 0;
            for (let i = 0; i < m; i++) {
              const have = {};
              for (let j = i; j < m; j++) {
                have[s[j]] = (have[s[j]] || 0) + 1; checks++;
                const ok = Object.keys(need).every(function (c) { return (have[c] || 0) >= need[c]; });
                if (ok) {
                  const better = !best || j - i + 1 < best[1] - best[0] + 1;
                  if (better) best = [i, j];
                  tr.step({ line: L.best, tone: better ? "good" : null, msg: "s[" + i + ".." + j + "] = \"" + s.slice(i, j + 1).join("") + "\" covers t" + (better ? ": new shortest." : ", but not shorter."), vars: { i: i, j: j, checks: checks },
                    visuals: [{ type: "array", id: "s", label: "s", values: s, ranges: [{ from: i, to: j, cls: "good", label: "covers" }] }] });
                  break;
                }
              }
            }
            tr.step({ line: L.check, tone: best ? "good" : "bad", msg: best ? "Answer \"" + s.slice(best[0], best[1] + 1).join("") + "\" after " + checks + " window checks." : "No window covers t: \"\".", vars: { checks: checks },
              visuals: [{ type: "array", id: "s", label: "s", values: s, ranges: best ? [{ from: best[0], to: best[1], cls: "good", label: "minimum" }] : [] }] });
            return tr.frames;
          }
        },
        {
          id: "optimal", name: "Sliding window · O(m + n)", code: opt.code,
          summary: "`need` below zero = surplus. The window is valid when `missing == 0`.",
          run: function (inp) {
            const s = inp.s.split(""), tt = inp.t.split(""), L = opt.L, tr = DSA.trace(), m = s.length;
            const need = {}; tt.forEach(function (c) { need[c] = (need[c] || 0) + 1; });
            const keys = Object.keys(need).sort();
            let missing = tt.length, l = 0, bl = -1, blen = Infinity;
            const view = function (r, cls, mk) {
              const marks = {};
              keys.forEach(function (k) { marks[k] = need[k] > 0 ? "bad" : "good"; });
              return [{ type: "array", id: "s", label: "s", values: s, pointers: r >= 0 ? { left: l, right: r } : {}, marks: mk || {}, ranges: r >= l ? [{ from: l, to: r, cls: cls || "", label: "window" }] : [] },
                { type: "map", id: "need", label: "need (still required; < 0 means surplus)", entries: keys.map(function (k) { return [k, need[k]]; }), marks: marks },
                { type: "text", id: "best", label: "best so far", value: bl < 0 ? "none" : "\"" + s.slice(bl, bl + blen).join("") + "\"", cls: bl < 0 ? "" : "good" }];
            };
            for (let r = 0; r < m; r++) {
              const c = s[r];
              const useful = (need[c] || 0) > 0;
              if (useful) missing--;
              if (c in need) need[c]--;
              tr.step({ line: useful ? L.needed : L.dec, msg: "Add `" + c + "`" + (useful ? ": it was needed. missing = " + missing + "." : (c in need ? ": a surplus copy." : ": not in t.")), vars: { left: l, right: r, missing: missing }, visuals: view(r, missing === 0 ? "good" : "", { [r]: useful ? "good" : "active" }) });
              while (missing === 0) {
                const better = r - l + 1 < blen;
                if (better) { blen = r - l + 1; bl = l; }
                tr.step({ line: L.best, tone: better ? "good" : null, msg: "Window \"" + s.slice(l, r + 1).join("") + "\" covers t" + (better ? ": new best." : ".") + " Shrink from the left.", vars: { left: l, right: r, missing: missing }, visuals: view(r, "good", { [l]: "compare" }) });
                const out = s[l];
                if (out in need) need[out]++;
                const lost = (need[out] || 0) > 0;
                if (lost) missing++;
                l++;
                tr.step({ line: lost ? L.lost : L.inc, msg: "Removed `" + out + "`" + (lost ? ": that was needed, missing = " + missing + ". Window no longer valid." : ": not needed, still valid."), vars: { left: l, right: r, missing: missing }, visuals: view(r, missing === 0 ? "good" : "warn") });
              }
            }
            tr.step({ line: L.loop, tone: bl >= 0 ? "good" : "bad", msg: bl >= 0 ? "Answer **\"" + s.slice(bl, bl + blen).join("") + "\"**." : "Never valid: \"\".", vars: { missing: missing },
              visuals: [{ type: "array", id: "s", label: "s", values: s, ranges: bl >= 0 ? [{ from: bl, to: bl + blen - 1, cls: "good", label: "minimum" }] : [] }] });
            return tr.frames;
          }
        }
      ]
    }
  });
})();
