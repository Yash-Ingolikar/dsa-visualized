(function () {
  const brute = DSA.code(`
    for (int i = 0; i < n; i++) {
        int leftMax = 0, rightMax = 0;
        for (int l = 0; l <= i; l++) leftMax = Math.max(leftMax, height[l]);    //@lscan
        for (int r = i; r < n; r++) rightMax = Math.max(rightMax, height[r]);   //@rscan
        total += Math.min(leftMax, rightMax) - height[i];                       //@add
    }
  `);
  const pre = DSA.code(`
    for (int i = 0; i < n; i++) left[i] = Math.max(i > 0 ? left[i - 1] : 0, height[i]);        //@left
    for (int i = n - 1; i >= 0; i--) right[i] = Math.max(i < n - 1 ? right[i + 1] : 0, height[i]); //@right
    for (int i = 0; i < n; i++) total += Math.min(left[i], right[i]) - height[i];             //@add
  `);
  const opt = DSA.code(`
    int left = 0, right = n - 1, leftMax = 0, rightMax = 0, total = 0;  //@init
    while (left < right) {                                              //@loop
        leftMax = Math.max(leftMax, height[left]);                      //@lmax
        rightMax = Math.max(rightMax, height[right]);                   //@rmax
        if (leftMax < rightMax) {                                       //@cmp
            total += leftMax - height[left];                            //@addL
            left++;
        } else {
            total += rightMax - height[right];                          //@addR
            right--;
        }
    }
  `);
  const sum = function (w) { return w.reduce(function (a, b) { return a + b; }, 0); };

  DSA.register({
    id: "trapping-rain-water",
    number: 42,
    title: "Trapping Rain Water",
    difficulty: "H",
    pattern: "two-pointers",
    java: "java/src/twopointers/P0042_TrappingRainWater.java",
    statement: "<p>Given <code>n</code> non-negative integers representing an elevation map where each bar has width 1, compute how much water it can trap after raining.</p>",
    examples: [
      { input: "height = [0,1,0,2,1,0,1,3,2,1,2,1]", output: "6" },
      { input: "height = [4,2,0,3,2,5]", output: "9" }
    ],
    constraints: ["1 <= n <= 2 * 10^4", "0 <= height[i] <= 10^5"],
    cues: [
      "Think **per bar**, not per pool: water above bar i = `min(maxLeft, maxRight) − height[i]`.",
      "Needing \"max to the left\" and \"max to the right\" for every index: **prefix/suffix arrays**.",
      "Only the **smaller** of the two maxima matters: you can decide one side with **two pointers** and O(1) memory."
    ],
    thinking: [
      { title: "Per-bar formula", body: "Water stands above bar `i` up to the lower of the tallest wall on its left and the tallest on its right: `min(maxL, maxR) - h[i]`. Everything follows from this." },
      { title: "Brute force: scan for both maxima", body: "For each bar, scan left and right: O(n²).", mode: "brute" },
      { title: "Precompute maxima", body: "`left[i]` = max of `h[0..i]`, `right[i]` = max of `h[i..n-1]`, each in one pass. O(n) time, O(n) space.", mode: "prefix" },
      { title: "Two pointers: only the smaller max matters", body: "Walk in from both ends tracking `leftMax` and `rightMax`. If `leftMax < rightMax`, the bar at `left` is bounded by `leftMax` for sure (the right side has something at least `rightMax` tall). Settle it and move `left`. Otherwise settle `right`.", mode: "optimal" }
    ],
    solutions: [
      { name: "Brute force", time: "O(n²)", space: "O(1)", note: "" },
      { name: "Prefix + suffix max", time: "O(n)", space: "O(n)", note: "Easiest O(n) to explain." },
      { name: "Monotonic stack", time: "O(n)", space: "O(n)", note: "Fills water in horizontal layers. See the Stack pattern." },
      { name: "Two pointers", time: "O(n)", space: "O(1)", note: "**Optimal.**" }
    ],
    pitfalls: [
      "Update the max **before** adding water, so water is never negative.",
      "Don't confuse with Container With Most Water (11): there, bars in between don't matter."
    ],
    visualize: {
      inputs: [{ name: "height", type: "int[]", default: "[0,1,0,2,1,0,1,3,2,1,2,1]" }],
      presets: [
        { label: "[4,2,0,3,2,5]", values: { height: [4, 2, 0, 3, 2, 5] } },
        { label: "Single pool", values: { height: [3, 0, 0, 3] } },
        { label: "Staircase (no water)", values: { height: [1, 2, 3, 4, 5] } }
      ],
      validate: function (inp) {
        if (inp.height.length < 1 || inp.height.length > 16) return "Use 1 to 16 bars.";
        if (inp.height.some(function (x) { return x < 0 || x > 12; })) return "Use heights from 0 to 12.";
        return null;
      },
      modes: [
        {
          id: "brute", name: "Scan both sides · O(n²)", code: brute.code,
          run: function (inp) {
            const h = inp.height, L = brute.L, t = DSA.trace(), n = h.length;
            const water = h.map(function () { return 0; });
            let scans = 0;
            for (let i = 0; i < n; i++) {
              let lm = 0, rm = 0, li = 0, ri = i;
              for (let l = 0; l <= i; l++) { scans++; if (h[l] >= lm) { lm = h[l]; li = l; } }
              for (let r = i; r < n; r++) { scans++; if (h[r] > rm) { rm = h[r]; ri = r; } }
              const m = {}; for (let k = 0; k < n; k++) m[k] = "dim"; m[i] = "active"; m[li] = "compare"; m[ri] = "compare";
              t.step({ line: L.rscan, msg: "Bar " + i + ": scan left → max " + lm + ", scan right → max " + rm + ".", vars: { i: i, leftMax: lm, rightMax: rm, scans: scans },
                visuals: [{ type: "bars", id: "h", values: h, water: water.slice(), pointers: { i: i }, marks: m }] });
              water[i] = Math.min(lm, rm) - h[i];
              t.step({ line: L.add, msg: "min(" + lm + ", " + rm + ") − " + h[i] + " = **" + water[i] + "** units above bar " + i + ".", vars: { i: i, water: water[i], total: sum(water), scans: scans },
                visuals: [{ type: "bars", id: "h", values: h, water: water.slice(), pointers: { i: i }, marks: { [i]: "active" } }] });
            }
            t.step({ line: L.add, tone: "good", msg: "Total **" + sum(water) + "** after " + scans + " bar reads.", vars: { total: sum(water), scans: scans }, visuals: [{ type: "bars", id: "h", values: h, water: water }] });
            return t.frames;
          }
        },
        {
          id: "prefix", name: "Prefix max arrays · O(n) space", code: pre.code,
          run: function (inp) {
            const h = inp.height, L = pre.L, t = DSA.trace(), n = h.length;
            const left = h.map(function () { return ""; }), right = h.map(function () { return ""; });
            const water = h.map(function () { return 0; });
            const vis = function (ptr, lm, rm) {
              return [{ type: "bars", id: "h", values: h, water: water.slice(), pointers: ptr },
                { type: "array", id: "l", label: "left[i] = max(h[0..i])", values: left.slice(), marks: lm || {}, cellSize: 40 },
                { type: "array", id: "r", label: "right[i] = max(h[i..n-1])", values: right.slice(), marks: rm || {}, cellSize: 40 }];
            };
            for (let i = 0; i < n; i++) { left[i] = Math.max(i > 0 ? left[i - 1] : 0, h[i]); t.step({ line: L.left, msg: "left[" + i + "] = max(" + (i > 0 ? left[i - 1] : 0) + ", " + h[i] + ") = " + left[i], vars: { i: i }, visuals: vis({ i: i }, { [i]: "active" }) }); }
            for (let i = n - 1; i >= 0; i--) { right[i] = Math.max(i < n - 1 ? right[i + 1] : 0, h[i]); t.step({ line: L.right, msg: "right[" + i + "] = " + right[i], vars: { i: i }, visuals: vis({ i: i }, {}, { [i]: "active2" }) }); }
            for (let i = 0; i < n; i++) {
              water[i] = Math.min(left[i], right[i]) - h[i];
              t.step({ line: L.add, msg: "Bar " + i + ": min(" + left[i] + ", " + right[i] + ") − " + h[i] + " = " + water[i], vars: { i: i, total: sum(water) }, visuals: vis({ i: i }, { [i]: "active" }, { [i]: "active2" }) });
            }
            t.step({ line: L.add, tone: "good", msg: "Total **" + sum(water) + "**: three O(n) passes, two extra arrays.", vars: { total: sum(water) }, visuals: vis({}) });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Two pointers · O(1) space", code: opt.code,
          summary: "Only the side with the **smaller** max gets settled. That max is the true limit for that bar.",
          run: function (inp) {
            const h = inp.height, L = opt.L, t = DSA.trace(), n = h.length;
            const water = h.map(function () { return 0; });
            let l = 0, r = n - 1, lm = 0, rm = 0;
            const view = function (m) {
              const marks = {};
              for (let k = 0; k < n; k++) if (k < l || k > r) marks[k] = "dim";
              return [{ type: "bars", id: "h", values: h, water: water.slice(), pointers: { left: l, right: r }, marks: Object.assign(marks, m || {}) }];
            };
            t.step({ line: L.init, msg: "Pointers at both ends, both maxima 0.", vars: { left: l, right: r, leftMax: lm, rightMax: rm, total: 0 }, visuals: view() });
            while (l < r) {
              lm = Math.max(lm, h[l]); rm = Math.max(rm, h[r]);
              if (lm < rm) {
                t.step({ line: L.cmp, msg: "leftMax " + lm + " < rightMax " + rm + ": the right side has a wall ≥ " + rm + ", so bar " + l + " is limited by leftMax.", vars: { left: l, right: r, leftMax: lm, rightMax: rm, total: sum(water) }, visuals: view({ [l]: "active", [r]: "active2" }) });
                water[l] = lm - h[l];
                t.step({ line: L.addL, msg: "Water at bar " + l + " = " + lm + " − " + h[l] + " = **" + water[l] + "**. `left++`.", vars: { left: l, right: r, leftMax: lm, rightMax: rm, total: sum(water) }, visuals: view({ [l]: "good" }) });
                l++;
              } else {
                t.step({ line: L.cmp, msg: "leftMax " + lm + " ≥ rightMax " + rm + ": bar " + r + " is limited by rightMax.", vars: { left: l, right: r, leftMax: lm, rightMax: rm, total: sum(water) }, visuals: view({ [l]: "active", [r]: "active2" }) });
                water[r] = rm - h[r];
                t.step({ line: L.addR, msg: "Water at bar " + r + " = " + rm + " − " + h[r] + " = **" + water[r] + "**. `right--`.", vars: { left: l, right: r, leftMax: lm, rightMax: rm, total: sum(water) }, visuals: view({ [r]: "good" }) });
                r--;
              }
            }
            t.step({ line: L.loop, tone: "good", msg: "Pointers met. Total trapped: **" + sum(water) + "** with O(1) extra memory.", vars: { total: sum(water) }, visuals: [{ type: "bars", id: "h", values: h, water: water }] });
            return t.frames;
          }
        }
      ]
    }
  });
})();
