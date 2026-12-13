(function () {
  const brute = DSA.code(`
    char[] target = sorted(s1);
    for (int i = 0; i + m <= n; i++) {
        char[] window = sorted(s2.substring(i, i + m));   //@sort
        if (Arrays.equals(window, target)) return true;   //@cmp
    }
    return false;                                         //@fail
  `);
  const opt = DSA.code(`
    for (int i = 0; i < m; i++) {                   // first window
        need[s1.charAt(i) - 'a']++;
        window[s2.charAt(i) - 'a']++;               //@first
    }
    if (Arrays.equals(need, window)) return true;   //@cmp0
    for (int right = m; right < n; right++) {       //@loop
        window[s2.charAt(right) - 'a']++;           //@in
        window[s2.charAt(right - m) - 'a']--;       //@out
        if (Arrays.equals(need, window)) return true;  //@cmp
    }
    return false;                                   //@fail
  `);
  function countList(arr) {
    const c = {};
    arr.forEach(function (x) { c[x] = (c[x] || 0) + 1; });
    return c;
  }
  function entries(c, keys) { return keys.map(function (k) { return [k, c[k] || 0]; }); }

  DSA.register({
    id: "permutation-in-string",
    number: 567,
    title: "Permutation in String",
    difficulty: "M",
    pattern: "sliding-window",
    java: "java/src/slidingwindow/P0567_PermutationInString.java",
    statement: "<p>Return <code>true</code> if <code>s2</code> contains a <b>permutation</b> of <code>s1</code> as a substring (some rearrangement of <code>s1</code> appears contiguously in <code>s2</code>).</p>",
    examples: [
      { input: 's1 = "ab", s2 = "eidbaooo"', output: "true", explain: '"ba" is in s2.' },
      { input: 's1 = "ab", s2 = "eidboaoo"', output: "false" }
    ],
    constraints: ["1 <= s1.length, s2.length <= 10^4", "lowercase letters"],
    cues: [
      "\"Permutation\" / \"anagram\" = **same letter counts**, order doesn't matter.",
      "The substring must have **exactly** `s1.length` characters: a **fixed-size window**.",
      "Sliding a fixed window: one char comes in on the right, one leaves on the left. Update counts in O(1)."
    ],
    thinking: [
      { title: "Brute force: sort each window", body: "For each window of length m, sort it and compare to sorted s1. O(n·m log m).", mode: "brute" },
      { title: "Anagram = equal counts", body: "Two strings are permutations of each other iff their 26 letter counts match. Comparing two `int[26]` is O(26) = O(1)." },
      { title: "Slide, don't recount", body: "Moving the window by one changes only two counts: `+1` for the char entering, `−1` for the char leaving. O(1) update, O(26) compare.", mode: "optimal" },
      { title: "Even tighter", body: "Keep `matches` = number of letters whose counts agree, and update it with each change. Then the check is `matches == 26`. The Java file has this version." }
    ],
    solutions: [
      { name: "Sort each window", time: "O(n · m log m)", space: "O(m)", note: "" },
      { name: "Fixed window + count arrays", time: "O(26 · n)", space: "O(26)", note: "**Optimal** in practice." },
      { name: "Window + matches counter", time: "O(n)", space: "O(26)", note: "Strictly O(n)." }
    ],
    pitfalls: ["If `s1` is longer than `s2`, return false before indexing.", "Check the **first** window before the loop."],
    followUps: ["Find All Anagrams in a String (438): same window, collect every start index."],
    visualize: {
      inputs: [{ name: "s1", type: "string", default: "abc" }, { name: "s2", type: "string", default: "eidcbaooo" }],
      presets: [
        { label: "ab / eidbaooo", values: { s1: "ab", s2: "eidbaooo" } },
        { label: "ab / eidboaoo", values: { s1: "ab", s2: "eidboaoo" } },
        { label: "adc / dcda", values: { s1: "adc", s2: "dcda" } }
      ],
      validate: function (inp) {
        if (!/^[a-z]{1,6}$/.test(inp.s1) || !/^[a-z]{1,14}$/.test(inp.s2)) return "Use lowercase letters: s1 up to 6, s2 up to 14.";
        return null;
      },
      modes: [
        {
          id: "brute", name: "Sort each window", code: brute.code,
          run: function (inp) {
            const s1 = inp.s1.split(""), s2 = inp.s2.split(""), L = brute.L, t = DSA.trace(), m = s1.length, n = s2.length;
            const target = s1.slice().sort();
            for (let i = 0; i + m <= n; i++) {
              const w = s2.slice(i, i + m).sort();
              const ok = w.join("") === target.join("");
              t.step({ line: ok ? L.cmp : L.sort, tone: ok ? "good" : null, msg: "Window \"" + s2.slice(i, i + m).join("") + "\" sorted → \"" + w.join("") + "\" vs \"" + target.join("") + "\"" + (ok ? ". Equal: **true**." : ". Different."),
                vars: { i: i },
                visuals: [{ type: "array", id: "s2", label: "s2", values: s2, ranges: [{ from: i, to: i + m - 1, cls: ok ? "good" : "", label: "window" }] },
                  { type: "array", id: "w", label: "sorted window (rebuilt every time)", values: w, marks: w.map(function (c, k) { return c === target[k] ? "good" : "bad"; }), cellSize: 40 },
                  { type: "array", id: "t", label: "sorted s1", values: target, cellSize: 40 }] });
              if (ok) return t.frames;
            }
            t.step({ line: L.fail, tone: "bad", msg: "No window matched: **false**.", visuals: [{ type: "array", id: "s2", label: "s2", values: s2 }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Fixed window + counts · O(n)", code: opt.code,
          summary: "Each slide changes exactly two counts. Green counts match s1.",
          run: function (inp) {
            const s1 = inp.s1.split(""), s2 = inp.s2.split(""), L = opt.L, t = DSA.trace(), m = s1.length, n = s2.length;
            const keys = Object.keys(countList(s1.concat(s2))).sort();
            const need = countList(s1);
            if (m > n) { t.step({ line: L.fail, tone: "bad", msg: "s1 is longer than s2: **false**.", visuals: [{ type: "array", id: "s2", label: "s2", values: s2 }] }); return t.frames; }
            const win = countList(s2.slice(0, m));
            const view = function (l, extra, cls) {
              const mk = {};
              keys.forEach(function (k) { mk[k] = (win[k] || 0) === (need[k] || 0) ? "good" : "bad"; });
              return [{ type: "array", id: "s2", label: "s2", values: s2, marks: extra || {}, ranges: [{ from: l, to: l + m - 1, cls: cls || "", label: "window (size " + m + ")" }] },
                { type: "map", id: "need", label: "need (counts of s1)", entries: entries(need, keys) },
                { type: "map", id: "win", label: "window counts", entries: entries(win, keys), marks: mk }];
            };
            const eq = function () { return keys.every(function (k) { return (win[k] || 0) === (need[k] || 0); }); };
            t.step({ line: L.first, msg: "Count s1, and count the first window of s2.", visuals: view(0) });
            if (eq()) { t.step({ line: L.cmp0, tone: "good", msg: "First window already matches: **true**.", visuals: view(0, {}, "good") }); return t.frames; }
            t.step({ line: L.cmp0, msg: "Counts differ (red).", visuals: view(0) });
            for (let r = m; r < n; r++) {
              const out = s2[r - m], inn = s2[r];
              win[inn] = (win[inn] || 0) + 1;
              win[out] = win[out] - 1;
              const ok = eq();
              t.step({ line: ok ? L.cmp : L.out, tone: ok ? "good" : null, msg: "Slide: `" + inn + "` enters (+1), `" + out + "` leaves (−1)." + (ok ? " All counts match: **true**." : ""),
                vars: { right: r, left: r - m + 1 }, visuals: view(r - m + 1, { [r]: "active", [r - m]: "dim" }, ok ? "good" : "") });
              if (ok) return t.frames;
            }
            t.step({ line: L.fail, tone: "bad", msg: "No window matched: **false**.", visuals: view(n - m) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
