(function () {
  const brute = DSA.code(`
    int best = 0;
    for (int i = 0; i < n; i++) {
        int min = Integer.MAX_VALUE;
        for (int j = i; j < n; j++) {
            min = Math.min(min, h[j]);                 //@min
            best = Math.max(best, min * (j - i + 1));  //@area
        }
    }
    return best;                                       //@ret
  `);
  const opt = DSA.code(`
    Deque<Integer> stack = new ArrayDeque<>();         // indices, heights increasing
    for (int i = 0; i <= n; i++) {
        int cur = (i == n) ? 0 : h[i];                 //@cur
        while (!stack.isEmpty() && cur < h[stack.peek()]) {
            int height = h[stack.pop()];               //@pop
            int left = stack.isEmpty() ? -1 : stack.peek();
            int width = i - left - 1;                  //@width
            best = Math.max(best, height * width);     //@area
        }
        stack.push(i);                                 //@push
    }
    return best;                                       //@ret
  `);

  DSA.register({
    id: "largest-rectangle-in-histogram",
    number: 84,
    title: "Largest Rectangle in Histogram",
    difficulty: "H",
    pattern: "stack",
    java: "java/src/stack/P0084_LargestRectangleInHistogram.java",
    statement: "<p>Bars of width 1 have heights <code>heights[i]</code>. Return the area of the <b>largest rectangle</b> that fits inside the histogram.</p>",
    examples: [{ input: "heights = [2,1,5,6,2,3]", output: "10", explain: "Bars 5 and 6: height 5 × width 2." }, { input: "heights = [2,4]", output: "4" }],
    constraints: ["1 <= n <= 10^5", "0 <= heights[i] <= 10^4"],
    cues: ["For each bar you need the **first shorter bar on the left and on the right**: previous/next smaller element, a monotonic stack.", "The classic Hard stack problem; also the core of Maximal Rectangle (85)."],
    thinking: [
      { title: "Brute force: every range", body: "For every pair (i, j) the rectangle height is the minimum bar in between. Keep a running min as j grows: O(n²).", mode: "brute" },
      { title: "Fix the height instead", body: "The best rectangle uses some bar as its **shortest** bar. For bar k, stretch left and right while bars are ≥ h[k]. Width = (next smaller on right) − (previous smaller on left) − 1." },
      { title: "A stack gives both boundaries at once", body: "Keep indices with **increasing** heights. When a shorter bar `i` arrives, the popped bar's right boundary is `i` and its left boundary is the new top. Compute its area right there. A 0-height bar at the end flushes everything.", mode: "optimal" }
    ],
    solutions: [{ name: "All ranges with running min", time: "O(n²)", space: "O(1)", note: "" }, { name: "Expand from each bar", time: "O(n²) worst", space: "O(1)", note: "In the Java file." }, { name: "Monotonic increasing stack", time: "O(n)", space: "O(n)", note: "**Optimal.**" }],
    pitfalls: ["Width when the stack becomes empty is `i` (left boundary −1), not `i − top − 1` with a stale top.", "Forgetting to flush the stack at the end: the `i == n` sentinel with height 0 fixes that.", "Equal heights: popping on `<` (not `<=`) still gives the right answer because the last equal bar computes the full width."],
    visualize: {
      inputs: [{ name: "heights", type: "int[]", default: "[2,1,5,6,2,3]" }],
      presets: [{ label: "[2,4]", values: { heights: [2, 4] } }, { label: "[6,2,5,4,5,1,6]", values: { heights: [6, 2, 5, 4, 5, 1, 6] } }, { label: "[3,3,3]", values: { heights: [3, 3, 3] } }],
      validate: function (inp) { const a = inp.heights; return a.length < 1 || a.length > 10 ? "Use 1 to 10 bars." : a.some(function (v) { return v < 0 || v > 20; }) ? "Keep heights in 0..20." : null; },
      modes: [
        {
          id: "brute", name: "All ranges · O(n²)", code: brute.code,
          run: function (inp) {
            const h = inp.heights, n = h.length, L = brute.L, t = DSA.trace();
            let best = 0, bi = 0, bj = 0, bh = 0;
            for (let i = 0; i < n; i++) {
              let min = Infinity;
              for (let j = i; j < n; j++) {
                min = Math.min(min, h[j]);
                const area = min * (j - i + 1), better = area > best;
                if (better) { best = area; bi = i; bj = j; bh = min; }
                const m = {}; for (let k = i; k <= j; k++) m[k] = "compare";
                t.step({ line: L.area, tone: better ? "good" : null, msg: "Bars " + i + ".." + j + ": min height " + min + " × width " + (j - i + 1) + " = " + area + (better ? ". New best!" : "."), vars: { i: i, j: j, min: min, area: area, best: best },
                  visuals: [{ type: "bars", id: "h", values: h, pointers: { i: i, j: j }, marks: m, area: { from: i, to: j, height: min, label: String(area), cls: better ? "good" : "", full: true } }] });
              }
            }
            t.step({ line: L.ret, tone: "good", msg: "Largest area: **" + best + "**.", vars: { best: best }, visuals: [{ type: "bars", id: "h", values: h, area: { from: bi, to: bj, height: bh, label: String(best), cls: "good", full: true } }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Monotonic stack · O(n)", code: opt.code,
          run: function (inp) {
            const h = inp.heights, n = h.length, L = opt.L, t = DSA.trace(), st = [];
            let best = 0, bestRect = null;
            const vis = function (i, area, extra) {
              const m = {}; for (const k of st) m[k] = "compare"; if (i < n) m[i] = "active"; Object.assign(m, extra || {});
              return [{ type: "bars", id: "h", values: h, pointers: i < n ? { i: i } : {}, marks: m, area: area || bestRect },
                { type: "stack", id: "s", label: "stack: indices with increasing heights (top ↑)", items: st.map(function (k) { return k + " (h=" + h[k] + ")"; }), keys: st.slice() }];
            };
            for (let i = 0; i <= n; i++) {
              const cur = i === n ? 0 : h[i];
              if (i === n) t.step({ line: L.cur, msg: "End of bars: use a sentinel of height 0 to pop everything left.", vars: { i: i, cur: 0, best: best }, visuals: vis(i) });
              while (st.length && cur < h[st[st.length - 1]]) {
                const k = st.pop();
                const left = st.length ? st[st.length - 1] : -1;
                const width = i - left - 1, area = h[k] * width, better = area > best;
                if (better) { best = area; }
                const rect = { from: left + 1, to: i - 1, height: h[k], label: String(area), cls: better ? "good" : "", full: true };
                if (better) bestRect = Object.assign({}, rect, { cls: "good" });
                t.step({ line: L.area, tone: better ? "good" : null, msg: cur + " < " + h[k] + ": pop bar " + k + ". Its right edge is " + i + ", left edge is " + (left < 0 ? "−1 (stack empty)" : left) + ". Width " + width + " × " + h[k] + " = " + area + (better ? ". **New best!**" : "."), vars: { i: i, popped: k, left: left, width: width, area: area, best: best },
                  visuals: vis(i, rect, { [k]: "good" }) });
              }
              if (i < n) {
                st.push(i);
                t.step({ line: L.push, msg: "Push bar " + i + " (h=" + h[i] + "). Heights on the stack stay increasing.", vars: { i: i, best: best }, visuals: vis(i) });
              }
            }
            t.step({ line: L.ret, tone: "good", msg: "Largest area: **" + best + "**. Every bar was pushed and popped once.", vars: { best: best }, visuals: vis(n, bestRect) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
