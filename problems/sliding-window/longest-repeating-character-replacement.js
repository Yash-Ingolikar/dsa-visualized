(function () {
  const brute = DSA.code(`
    for (int i = 0; i < n; i++) {
        int[] count = new int[26]; int maxFreq = 0;
        for (int j = i; j < n; j++) {
            maxFreq = Math.max(maxFreq, ++count[s.charAt(j) - 'A']);   //@count
            if ((j - i + 1) - maxFreq <= k)                            //@test
                best = Math.max(best, j - i + 1);                      //@best
        }
    }
  `);
  const opt = DSA.code(`
    int left = 0, maxFreq = 0, best = 0;
    for (int right = 0; right < n; right++) {                      //@loop
        maxFreq = Math.max(maxFreq, ++count[s.charAt(right) - 'A']);  //@add
        while ((right - left + 1) - maxFreq > k) {                 //@check
            count[s.charAt(left) - 'A']--;                         //@shrink
            left++;
        }
        best = Math.max(best, right - left + 1);                   //@best
    }
  `);

  function counts(s, l, r) {
    const c = {};
    for (let i = l; i <= r; i++) c[s[i]] = (c[s[i]] || 0) + 1;
    return Object.keys(c).sort().map(function (k) { return [k, c[k]]; });
  }

  DSA.register({
    id: "longest-repeating-character-replacement",
    number: 424,
    title: "Longest Repeating Character Replacement",
    difficulty: "M",
    pattern: "sliding-window",
    java: "java/src/slidingwindow/P0424_LongestRepeatingCharacterReplacement.java",
    statement: "<p>Given an uppercase string <code>s</code> and an integer <code>k</code>, you may change at most <code>k</code> characters to any other letter. Return the length of the longest substring of one repeated letter you can get.</p>",
    examples: [
      { input: 's = "ABAB", k = 2', output: "4" },
      { input: 's = "AABABBA", k = 1', output: "4", explain: '"AABA" → change the B → "AAAA".' }
    ],
    constraints: ["1 <= s.length <= 10^5", "uppercase letters", "0 <= k <= s.length"],
    cues: [
      "\"Longest substring\" + \"at most k changes\": a **variable window** whose validity you can check quickly.",
      "Validity rule: the cheapest fix keeps the **most frequent** letter and changes the rest, so a window is OK iff `length − maxFreq <= k`.",
      "Counting letters in the window: an `int[26]` frequency array."
    ],
    thinking: [
      { title: "Turn the story into a formula", body: "In any window, change everything except the most common letter. Changes needed = `len − maxFreq`. The window is valid iff that's `<= k`." },
      { title: "Brute force: every substring", body: "Check every `(i, j)` with a running count: O(26·n²) or O(n²).", mode: "brute" },
      { title: "Slide", body: "Grow `right`, update the count and `maxFreq`. If the window needs more than `k` changes, move `left` up and decrement its count. Track the max length.", mode: "optimal" },
      { title: "The subtle part: maxFreq never decreases", body: "When `left` moves, the true max frequency may drop, but we don't recompute it. That's safe: a longer answer needs a **higher** maxFreq than we've ever seen, so a stale value never produces a wrong answer, it just stops the window from growing." }
    ],
    solutions: [
      { name: "Every substring", time: "O(n²)", space: "O(26)", note: "" },
      { name: "Sliding window", time: "O(n)", space: "O(26)", note: "**Optimal.**" }
    ],
    pitfalls: ["Be ready to explain why `maxFreq` isn't decreased. If unsure in an interview, recompute it from the 26 counts: still O(26n).", "`while` and `if` both work for the shrink here, because the window never needs to shrink by more than one."],
    visualize: {
      inputs: [{ name: "s", type: "string", default: "AABABBA" }, { name: "k", type: "int", default: "1" }],
      presets: [
        { label: "ABAB, k=2", values: { s: "ABAB", k: 2 } },
        { label: "ABBBACCB, k=2", values: { s: "ABBBACCB", k: 2 } },
        { label: "k = 0", values: { s: "AABBBCC", k: 0 } }
      ],
      validate: function (inp) {
        if (!/^[A-Z]{1,14}$/.test(inp.s)) return "Use 1 to 14 uppercase letters.";
        if (inp.k < 0 || inp.k > inp.s.length) return "k must be between 0 and the length of s.";
        return null;
      },
      modes: [
        {
          id: "brute", name: "Every substring · O(n²)", code: brute.code,
          run: function (inp) {
            const s = inp.s.split(""), k = inp.k, L = brute.L, t = DSA.trace(), n = s.length;
            let best = 0, bi = 0;
            for (let i = 0; i < n; i++) for (let j = i; j < n; j++) {
              const c = counts(s, i, j);
              const mf = Math.max.apply(null, c.map(function (e) { return e[1]; }));
              const need = j - i + 1 - mf;
              const ok = need <= k;
              if (ok && j - i + 1 > best) { best = j - i + 1; bi = i; }
              t.step({ line: ok ? L.best : L.test, tone: ok && best === j - i + 1 ? "good" : null, msg: "\"" + s.slice(i, j + 1).join("") + "\": length " + (j - i + 1) + " − maxFreq " + mf + " = " + need + " change(s) " + (ok ? "≤ k. OK." : "> k. Too many."),
                vars: { i: i, j: j, maxFreq: mf, best: best },
                visuals: [{ type: "array", id: "s", label: "s", values: s, ranges: [{ from: i, to: j, cls: ok ? "good" : "warn", label: need + " change(s)" }] }, { type: "map", id: "c", label: "counts", entries: c }] });
            }
            t.step({ line: L.best, tone: "good", msg: "Best = **" + best + "**.", vars: { best: best }, visuals: [{ type: "array", id: "s", label: "s", values: s, ranges: [{ from: bi, to: bi + best - 1, cls: "good", label: "best" }] }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Sliding window · O(n)", code: opt.code,
          summary: "Window is valid while `length − maxFreq ≤ k`. Red marks show the letters you'd change.",
          run: function (inp) {
            const s = inp.s.split(""), k = inp.k, L = opt.L, t = DSA.trace(), n = s.length;
            const cnt = {};
            let l = 0, mf = 0, best = 0, bl = 0;
            const view = function (r, cls) {
              const c = counts(s, l, r);
              let top = null, topN = -1;
              c.forEach(function (e) { if (e[1] > topN) { top = e[0]; topN = e[1]; } });
              const m = {};
              for (let i = l; i <= r; i++) m[i] = s[i] === top ? "active" : "bad";
              return [{ type: "array", id: "s", label: "s", values: s, pointers: { left: l, right: r }, marks: m, ranges: [{ from: l, to: r, cls: cls || "", label: "len " + (r - l + 1) + ", changes " + (r - l + 1 - topN) }] },
                { type: "map", id: "c", label: "count in window", entries: c, marks: { [top]: "active" } }];
            };
            for (let r = 0; r < n; r++) {
              cnt[s[r]] = (cnt[s[r]] || 0) + 1;
              mf = Math.max(mf, cnt[s[r]]);
              t.step({ line: L.add, msg: "Add `" + s[r] + "`. maxFreq = " + mf + ". Changes needed = " + (r - l + 1) + " − " + mf + " = " + (r - l + 1 - mf) + ".", vars: { left: l, right: r, maxFreq: mf, k: k, best: best }, visuals: view(r) });
              while (r - l + 1 - mf > k) {
                t.step({ line: L.check, tone: "bad", msg: (r - l + 1 - mf) + " > k = " + k + ". Too many changes: drop `" + s[l] + "` from the left.", vars: { left: l, right: r, maxFreq: mf, best: best }, visuals: view(r, "warn") });
                cnt[s[l]]--; l++;
              }
              const better = r - l + 1 > best;
              if (better) { best = r - l + 1; bl = l; }
              t.step({ line: L.best, tone: better ? "good" : null, msg: "Valid window of length " + (r - l + 1) + (better ? ". New best." : "."), vars: { left: l, right: r, maxFreq: mf, best: best }, visuals: view(r, better ? "good" : "") });
            }
            t.step({ line: L.best, tone: "good", msg: "Answer **" + best + "**.", vars: { best: best }, visuals: [{ type: "array", id: "s", label: "s", values: s, ranges: [{ from: bl, to: bl + best - 1, cls: "good", label: "best" }] }] });
            return t.frames;
          }
        }
      ]
    }
  });
})();
