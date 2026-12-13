(function () {
  const brute = DSA.code(`
    for (int i = 0; i < n; i++) {
        Set<Character> seen = new HashSet<>();                   //@start
        for (int j = i; j < n && seen.add(s.charAt(j)); j++)     //@ext
            best = Math.max(best, j - i + 1);                    //@best
    }
  `);
  const win = DSA.code(`
    int left = 0, best = 0;
    for (int right = 0; right < n; right++) {     //@loop
        char c = s.charAt(right);
        while (window.contains(c)) {              //@dup
            window.remove(s.charAt(left));        //@shrink
            left++;
        }
        window.add(c);                            //@add
        best = Math.max(best, right - left + 1);  //@best
    }
  `);
  const opt = DSA.code(`
    int left = 0, best = 0;
    for (int right = 0; right < n; right++) {          //@loop
        char c = s.charAt(right);
        if (last.containsKey(c) && last.get(c) >= left)  //@dup
            left = last.get(c) + 1;                    //@jump
        last.put(c, right);                            //@put
        best = Math.max(best, right - left + 1);       //@best
    }
  `);
  const show = function (c) { return c === " " ? "␣" : c; };

  DSA.register({
    id: "longest-substring-without-repeating-characters",
    number: 3,
    title: "Longest Substring Without Repeating Characters",
    difficulty: "M",
    pattern: "sliding-window",
    java: "java/src/slidingwindow/P0003_LongestSubstringWithoutRepeatingCharacters.java",
    statement: "<p>Given a string <code>s</code>, return the length of the longest <b>substring</b> (contiguous) with no repeated characters.</p>",
    examples: [
      { input: 's = "abcabcbb"', output: "3", explain: '"abc".' },
      { input: 's = "bbbbb"', output: "1" },
      { input: 's = "pwwkew"', output: "3", explain: '"wke". "pwke" is not contiguous.' }
    ],
    constraints: ["0 <= s.length <= 5 * 10^4"],
    cues: [
      "\"Longest **substring / subarray** such that ...\" is the headline cue for a **variable sliding window**.",
      "The rule (no repeats) can be **fixed by removing from the left**: grow right, shrink left while broken.",
      "Track window contents in a **Set or a map of counts / last index**."
    ],
    thinking: [
      { title: "Brute force: every start", body: "From each `i`, extend `j` until a repeat. O(n²). Notice: after `i` fails at some `j`, starting at `i+1` re-scans almost the same characters.", mode: "brute" },
      { title: "Don't restart, slide", body: "Keep a window `[left, right]` with no repeats. Add `s[right]`. If it's a repeat, the window is broken: drop characters from the left until it isn't. Each char enters and leaves once: O(n).", mode: "window" },
      { title: "Jump instead of step", body: "Remember the last index of each character. On a repeat, set `left = last[c] + 1` in one move, but only if that index is inside the window (`>= left`).", mode: "optimal" }
    ],
    solutions: [
      { name: "Every start + set", time: "O(n²)", space: "O(k)", note: "" },
      { name: "Window + set", time: "O(n)", space: "O(k)", note: "Up to 2n steps." },
      { name: "Window + last index", time: "O(n)", space: "O(k)", note: "**Optimal**, exactly n steps. k = alphabet size." }
    ],
    pitfalls: [
      "`\"abba\"`: when you meet the last `a`, its old index 0 is **outside** the window. Without the `>= left` check, `left` jumps backwards.",
      "Window length is `right - left + 1`."
    ],
    visualize: {
      inputs: [{ name: "s", type: "string", default: "abcabcbb" }],
      presets: [
        { label: "pwwkew", values: { s: "pwwkew" } },
        { label: "abba (trap)", values: { s: "abba" } },
        { label: "tmmzuxt", values: { s: "tmmzuxt" } }
      ],
      validate: function (inp) { return inp.s.length < 1 || inp.s.length > 16 ? "Use 1 to 16 characters." : null; },
      modes: [
        {
          id: "brute", name: "Every start · O(n²)", code: brute.code,
          run: function (inp) {
            const s = inp.s.split(""), L = brute.L, t = DSA.trace(), n = s.length;
            let best = 0, bi = 0, steps = 0;
            for (let i = 0; i < n; i++) {
              const seen = [];
              for (let j = i; j < n; j++) {
                steps++;
                const rep = seen.includes(s[j]);
                if (!rep) { seen.push(s[j]); if (j - i + 1 > best) { best = j - i + 1; bi = i; } }
                t.step({ line: rep ? L.ext : L.best, msg: rep ? "`" + show(s[j]) + "` repeats. Give up on start " + i + "." : "Substring s[" + i + ".." + j + "] has no repeats (length " + (j - i + 1) + ").",
                  vars: { i: i, j: j, best: best, steps: steps },
                  visuals: [{ type: "array", id: "s", label: "s", values: s.map(show), pointers: { i: i, j: j }, marks: { [j]: rep ? "bad" : "active" }, ranges: [{ from: i, to: rep ? j - 1 : j, cls: rep ? "warn" : "", label: "len " + (rep ? j - i : j - i + 1) }] },
                    { type: "map", id: "set", label: "seen (rebuilt for every start)", entries: seen.map(function (c) { return [show(c)]; }), marks: { [show(s[j])]: rep ? "bad" : "active" } }] });
                if (rep) break;
              }
            }
            t.step({ line: L.best, tone: "good", msg: "Longest = **" + best + "** after " + steps + " character reads.", vars: { best: best, steps: steps },
              visuals: [{ type: "array", id: "s", label: "s", values: s.map(show), ranges: [{ from: bi, to: bi + best - 1, cls: "good", label: "best" }] }] });
            return t.frames;
          }
        },
        {
          id: "window", name: "Window + set · O(n)", code: win.code,
          run: function (inp) {
            const s = inp.s.split(""), L = win.L, t = DSA.trace(), n = s.length;
            let l = 0, best = 0, bl = 0;
            const set = [];
            const view = function (r, m, cls) {
              return [{ type: "array", id: "s", label: "s", values: s.map(show), pointers: { left: l, right: r }, marks: m || {}, ranges: r >= l ? [{ from: l, to: r, cls: cls || "", label: "window" }] : [] },
                { type: "map", id: "set", label: "window set", entries: set.map(function (c) { return [show(c)]; }) }];
            };
            for (let r = 0; r < n; r++) {
              const c = s[r];
              while (set.includes(c)) {
                t.step({ line: L.shrink, msg: "`" + show(c) + "` is already in the window. Remove s[left] = `" + show(s[l]) + "` and move `left`.", vars: { left: l, right: r, best: best }, visuals: view(r - 1, { [r]: "bad", [l]: "compare" }, "warn") });
                set.splice(set.indexOf(s[l]), 1); l++;
              }
              set.push(c);
              const better = r - l + 1 > best;
              if (better) { best = r - l + 1; bl = l; }
              t.step({ line: L.best, tone: better ? "good" : null, msg: "Add `" + show(c) + "`. Window \"" + s.slice(l, r + 1).join("") + "\" has length " + (r - l + 1) + (better ? ", new best." : "."), vars: { left: l, right: r, best: best }, visuals: view(r, { [r]: "active" }, better ? "good" : "") });
            }
            t.step({ line: L.best, tone: "good", msg: "Longest = **" + best + "**.", vars: { best: best }, visuals: [{ type: "array", id: "s", label: "s", values: s.map(show), ranges: [{ from: bl, to: bl + best - 1, cls: "good", label: "best" }] }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Window + last index · O(n)", code: opt.code,
          summary: "On a repeat, `left` jumps straight past the earlier copy.",
          run: function (inp) {
            const s = inp.s.split(""), L = opt.L, t = DSA.trace(), n = s.length;
            let l = 0, best = 0, bl = 0;
            const last = {};
            const entries = function () { return Object.keys(last).map(function (k) { return [show(k), last[k]]; }); };
            const view = function (r, m, cls, mm) {
              return [{ type: "array", id: "s", label: "s", values: s.map(show), pointers: { left: l, right: r }, marks: m || {}, ranges: [{ from: l, to: r, cls: cls || "", label: "window" }] },
                { type: "map", id: "last", label: "last index of each char", entries: entries(), marks: mm || {} }];
            };
            for (let r = 0; r < n; r++) {
              const c = s[r];
              if (c in last && last[c] >= l) {
                const old = l;
                t.step({ line: L.dup, msg: "`" + show(c) + "` was last seen at index " + last[c] + ", inside the window.", vars: { left: l, right: r, best: best }, visuals: view(r, { [r]: "bad", [last[c]]: "bad" }, "warn", { [show(c)]: "bad" }) });
                l = last[c] + 1;
                t.step({ line: L.jump, msg: "Jump `left` from " + old + " to " + l + " in one move.", vars: { left: l, right: r, best: best }, visuals: view(r, { [r]: "active" }, "", { [show(c)]: "bad" }) });
              } else if (c in last) {
                t.step({ line: L.dup, msg: "`" + show(c) + "` was seen at index " + last[c] + ", but that's **outside** the window (left = " + l + "). Ignore it.", vars: { left: l, right: r, best: best }, visuals: view(r, { [r]: "active", [last[c]]: "dim" }, "", { [show(c)]: "active" }) });
              }
              last[c] = r;
              const better = r - l + 1 > best;
              if (better) { best = r - l + 1; bl = l; }
              t.step({ line: L.best, tone: better ? "good" : null, msg: "last[`" + show(c) + "`] = " + r + ". Window length " + (r - l + 1) + (better ? ", new best." : "."), vars: { left: l, right: r, best: best }, visuals: view(r, { [r]: "active" }, better ? "good" : "", { [show(c)]: "good" }) });
            }
            t.step({ line: L.best, tone: "good", msg: "Longest = **" + best + "** in exactly n steps.", vars: { best: best }, visuals: [{ type: "array", id: "s", label: "s", values: s.map(show), ranges: [{ from: bl, to: bl + best - 1, cls: "good", label: "best" }] }] });
            return t.frames;
          }
        }
      ]
    }
  });
})();
