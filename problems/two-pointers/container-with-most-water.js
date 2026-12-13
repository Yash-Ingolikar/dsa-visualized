(function () {
  const brute = DSA.code(`
    int best = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)                                  //@inner
            best = Math.max(best, Math.min(height[i], height[j]) * (j - i));  //@area
    return best;                                                          //@ret
  `);
  const opt = DSA.code(`
    int left = 0, right = n - 1, best = 0;               //@init
    while (left < right) {                               //@loop
        int h = Math.min(height[left], height[right]);   //@h
        best = Math.max(best, h * (right - left));       //@best
        if (height[left] < height[right]) left++;        //@moveL
        else right--;                                    //@moveR
    }
    return best;                                         //@ret
  `);

  DSA.register({
    id: "container-with-most-water",
    number: 11,
    title: "Container With Most Water",
    difficulty: "M",
    pattern: "two-pointers",
    java: "java/src/twopointers/P0011_ContainerWithMostWater.java",
    statement: "<p>You get <code>height</code>, where line <code>i</code> goes from <code>(i, 0)</code> to <code>(i, height[i])</code>. Pick two lines that, with the x-axis, form a container holding the <b>most water</b>. Return that amount.</p><p>Water held by lines <code>i &lt; j</code> = <code>min(height[i], height[j]) × (j − i)</code>.</p>",
    examples: [
      { input: "height = [1,8,6,2,5,4,8,3,7]", output: "49", explain: "Lines at index 1 (8) and 8 (7): min(8,7) × 7 = 49." },
      { input: "height = [1,1]", output: "1" }
    ],
    constraints: ["2 <= n <= 10^5", "0 <= height[i] <= 10^4"],
    cues: [
      "Choose a **pair** to maximise something that depends on **distance** and the **smaller** of two values.",
      "Start as wide as possible, then shrink from the side that limits you: **greedy converging pointers**.",
      "The proof is the interview: why discarding the shorter line is always safe."
    ],
    thinking: [
      { title: "Brute force: every pair", body: "Compute `min(h[i], h[j]) * (j - i)` for all pairs. O(n²): too slow for n = 10⁵.", mode: "brute" },
      { title: "Start with the widest container", body: "`left = 0`, `right = n-1`. Width is maximal. Any other container is narrower, so it can only win by being taller." },
      { title: "Which line can we throw away?", body: "Say `h[left] < h[right]`. Every container that uses `left` with some line inside is **narrower** and still capped at height `h[left]`. So `left` already achieved its best possible area right now. Discard it: `left++`. Moving the taller line instead could never increase the area." },
      { title: "Optimal: O(n)", body: "Each step discards one line that can't be in a better answer. n−1 steps.", mode: "optimal" }
    ],
    solutions: [
      { name: "All pairs", time: "O(n²)", space: "O(1)", note: "TLE on LeetCode." },
      { name: "Two pointers, move the shorter", time: "O(n)", space: "O(1)", note: "**Optimal.**" }
    ],
    pitfalls: [
      "Move the **shorter** line, not the taller one. When equal, moving either is fine.",
      "This is **not** Trapping Rain Water: here only two lines hold water; bars in between don't matter."
    ],
    visualize: {
      inputs: [{ name: "height", type: "int[]", default: "[1,8,6,2,5,4,8,3,7]" }],
      presets: [
        { label: "[1,1]", values: { height: [1, 1] } },
        { label: "Tall middle", values: { height: [2, 3, 4, 5, 18, 17, 6] } },
        { label: "Valley", values: { height: [6, 2, 1, 1, 2, 5] } }
      ],
      validate: function (inp) {
        if (inp.height.length < 2 || inp.height.length > 14) return "Use 2 to 14 heights.";
        if (inp.height.some(function (x) { return x < 0 || x > 30; })) return "Use heights from 0 to 30.";
        return null;
      },
      modes: [
        {
          id: "brute", name: "All pairs · O(n²)", code: brute.code,
          summary: "Count the pairs tried. The two-pointer version finds the same answer in n−1 steps.",
          run: function (inp) {
            const h = inp.height, L = brute.L, t = DSA.trace(), n = h.length;
            let best = 0, bi = 0, bj = 1, tries = 0;
            for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
              tries++;
              const a = Math.min(h[i], h[j]) * (j - i);
              const better = a > best;
              if (better) { best = a; bi = i; bj = j; }
              t.step({ line: L.area, tone: better ? "good" : null, msg: "Lines " + i + " and " + j + ": min(" + h[i] + ", " + h[j] + ") × " + (j - i) + " = " + a + (better ? ". New best!" : ""),
                vars: { i: i, j: j, area: a, best: best, tries: tries },
                visuals: [{ type: "bars", id: "h", values: h, pointers: { i: i, j: j }, marks: { [i]: "active", [j]: "active2" },
                  area: { from: i, to: j, height: Math.min(h[i], h[j]), label: String(a), cls: better ? "good" : "" } }] });
            }
            t.step({ line: L.ret, tone: "good", msg: "Max area **" + best + "** after " + tries + " pairs.", vars: { best: best, tries: tries },
              visuals: [{ type: "bars", id: "h", values: h, marks: { [bi]: "good", [bj]: "good" }, area: { from: bi, to: bj, height: Math.min(h[bi], h[bj]), label: String(best), cls: "good" } }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Two pointers · O(n)", code: opt.code,
          summary: "Faded bars were discarded: each had already formed its best container.",
          run: function (inp) {
            const h = inp.height, L = opt.L, t = DSA.trace(), n = h.length;
            let l = 0, r = n - 1, best = 0, bl = 0, br = n - 1, steps = 0;
            const dim = function () { const m = {}; for (let k = 0; k < n; k++) if (k < l || k > r) m[k] = "dim"; return m; };
            const bars = function (extra, area) {
              return [{ type: "bars", id: "h", values: h, pointers: { left: l, right: r }, marks: Object.assign(dim(), extra), area: area }];
            };
            t.step({ line: L.init, msg: "Start with the widest container: the first and last lines.", vars: { left: l, right: r, best: best }, visuals: bars({ [l]: "active", [r]: "active2" }) });
            while (l < r) {
              steps++;
              const hh = Math.min(h[l], h[r]), a = hh * (r - l);
              const better = a > best;
              if (better) { best = a; bl = l; br = r; }
              t.step({ line: L.best, tone: better ? "good" : null, msg: "Water = min(" + h[l] + ", " + h[r] + ") × " + (r - l) + " = **" + a + "**" + (better ? ". New best." : ". Best stays " + best + "."),
                vars: { left: l, right: r, h: hh, area: a, best: best, steps: steps },
                visuals: bars({ [l]: "active", [r]: "active2" }, { from: l, to: r, height: hh, label: String(a), cls: better ? "good" : "" }) });
              if (l + 1 === r) break;
              if (h[l] < h[r]) {
                t.step({ line: L.moveL, msg: "Left line (" + h[l] + ") is shorter. Any narrower container with it is still capped at " + h[l] + " and holds less. Discard it: `left++`.",
                  vars: { left: l, right: r, best: best }, visuals: bars({ [l]: "compare", [r]: "active2" }, { from: l, to: r, height: hh, label: String(a) }) });
                l++;
              } else {
                t.step({ line: L.moveR, msg: "Right line (" + h[r] + ") is " + (h[l] === h[r] ? "equal, so either can go" : "shorter") + ". Discard it: `right--`.",
                  vars: { left: l, right: r, best: best }, visuals: bars({ [l]: "active", [r]: "compare" }, { from: l, to: r, height: hh, label: String(a) }) });
                r--;
              }
            }
            t.step({ line: L.ret, tone: "good", msg: "Pointers met. Max area **" + best + "** in " + steps + " steps.", vars: { best: best, steps: steps },
              visuals: [{ type: "bars", id: "h", values: h, marks: { [bl]: "good", [br]: "good" }, area: { from: bl, to: br, height: Math.min(h[bl], h[br]), label: String(best), cls: "good" } }] });
            return t.frames;
          }
        }
      ]
    }
  });
})();
