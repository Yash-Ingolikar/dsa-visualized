(function () {
  const brute = DSA.code(`
    int[] out = new int[nums.length];
    for (int i = 0; i < nums.length; i++)
        out[i] = nums[i] * nums[i];      //@sq
    Arrays.sort(out);                    //@sort
    return out;
  `);
  const opt = DSA.code(`
    int[] out = new int[n];
    int left = 0, right = n - 1;                //@init
    for (int pos = n - 1; pos >= 0; pos--) {    //@loop
        int l2 = nums[left] * nums[left];       //@sq
        int r2 = nums[right] * nums[right];
        if (l2 > r2) {                          //@cmp
            out[pos] = l2; left++;              //@takeL
        } else {
            out[pos] = r2; right--;             //@takeR
        }
    }
  `);

  DSA.register({
    id: "squares-of-a-sorted-array",
    number: 977,
    title: "Squares of a Sorted Array",
    difficulty: "E",
    pattern: "two-pointers",
    java: "java/src/twopointers/P0977_SquaresOfASortedArray.java",
    statement: "<p>Given an integer array <code>nums</code> sorted in non-decreasing order, return the <b>squares</b> of each number, also sorted in non-decreasing order.</p><p>Follow-up: squaring and sorting is easy. Can you do it in <b>O(n)</b>?</p>",
    examples: [
      { input: "nums = [-4,-1,0,3,10]", output: "[0,1,9,16,100]" },
      { input: "nums = [-7,-3,2,3,11]", output: "[4,9,9,49,121]" }
    ],
    constraints: ["1 <= nums.length <= 10^4", "-10^4 <= nums[i] <= 10^4", "sorted non-decreasing"],
    cues: [
      "Sorted input, but an operation (squaring) **breaks the order** in a predictable way: big negatives become big positives.",
      "The extreme values live at the **two ends**: a strong hint for converging pointers.",
      "When the largest answer is easiest to find, **fill the output from the back**."
    ],
    thinking: [
      { title: "Square then sort", body: "Simple and correct: O(n log n). It throws away the fact that the input was already sorted.", mode: "brute" },
      { title: "Where can the largest square be?", body: "Only at the far left (most negative) or the far right (most positive). Never in the middle." },
      { title: "Build the answer from biggest to smallest", body: "Compare the squares at `left` and `right`, put the bigger one in the last empty slot, move that pointer inward. Repeat n times." },
      { title: "Optimal: O(n)", body: "One pass, each element taken exactly once.", mode: "optimal" }
    ],
    solutions: [
      { name: "Square + sort", time: "O(n log n)", space: "O(n)", note: "Fine for a first answer." },
      { name: "Two pointers, fill from back", time: "O(n)", space: "O(n) output", note: "**Optimal.**" }
    ],
    pitfalls: [
      "Filling from the **front** doesn't work: the smallest square could be anywhere in the middle.",
      "Use `>` vs `>=` consistently; ties are fine either way."
    ],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[-7,-3,-1,2,3,11]" }],
      presets: [
        { label: "LeetCode example", values: { nums: [-4, -1, 0, 3, 10] } },
        { label: "All negative", values: { nums: [-5, -4, -2, -1] } },
        { label: "All positive", values: { nums: [1, 2, 5, 8] } }
      ],
      validate: function (inp) {
        const a = inp.nums;
        if (a.length < 1 || a.length > 12) return "Use 1 to 12 numbers.";
        for (let i = 1; i < a.length; i++) if (a[i] < a[i - 1]) return "nums must be sorted.";
        if (a.some(function (x) { return Math.abs(x) > 99; })) return "Keep values between -99 and 99 so squares fit.";
        return null;
      },
      modes: [
        {
          id: "brute", name: "Square + sort · O(n log n)", code: brute.code,
          run: function (inp) {
            const a = inp.nums, L = brute.L, t = DSA.trace();
            const sq = a.map(function (x) { return x * x; });
            t.step({ line: L.sq, msg: "Square every number. The order is now broken: big negatives became big squares.", visuals: [
              { type: "array", id: "a", label: "nums", values: a },
              { type: "array", id: "o", label: "out (squared, unsorted)", values: sq, keys: sq.map(function (_, i) { return "s" + i; }), marks: sq.map(function (v, i) { return i > 0 && v < sq[i - 1] ? "bad" : ""; }) }] });
            const order = sq.map(function (v, i) { return { v: v, k: "s" + i }; }).sort(function (x, y) { return x.v - y.v; });
            t.step({ line: L.sort, tone: "good", msg: "`Arrays.sort`: O(n log n). Correct, but we ignored that `nums` was already sorted.", visuals: [
              { type: "array", id: "a", label: "nums", values: a },
              { type: "array", id: "o", label: "out (sorted)", values: order.map(function (o) { return o.v; }), keys: order.map(function (o) { return o.k; }), marks: order.map(function () { return "done"; }) }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Two pointers · O(n)", code: opt.code,
          summary: "The output fills **right to left**: biggest square first.",
          run: function (inp) {
            const a = inp.nums, L = opt.L, t = DSA.trace(), n = a.length;
            const out = a.map(function () { return ""; });
            let l = 0, r = n - 1;
            const view = function (pos, m, om) {
              const marks = {};
              for (let i = 0; i < n; i++) if (i < l || i > r) marks[i] = "dim";
              const omarks = out.map(function (v, i) { return v === "" ? "empty" : "done"; });
              return [
                { type: "array", id: "a", label: "nums", values: a, pointers: l <= r ? { left: l, right: r } : {}, marks: Object.assign(marks, m || {}) },
                { type: "array", id: "o", label: "out", values: out.slice(), pointers: pos >= 0 ? { pos: pos } : {}, marks: Object.assign(omarks, om || {}), pointerColors: { pos: "#4ade80" } }
              ];
            };
            t.step({ line: L.init, msg: "Empty output. `pos` starts at the **last** slot because we'll place the biggest square first.", vars: { left: l, right: r }, visuals: view(n - 1) });
            for (let pos = n - 1; pos >= 0; pos--) {
              const l2 = a[l] * a[l], r2 = a[r] * a[r];
              t.step({ line: L.cmp, msg: a[l] + "² = " + l2 + " vs " + a[r] + "² = " + r2 + ". The bigger one goes to out[" + pos + "].", vars: { left: l, right: r, pos: pos, l2: l2, r2: r2 },
                visuals: view(pos, { [l]: "active", [r]: "active2" }) });
              if (l2 > r2) { out[pos] = l2; l++; } else { out[pos] = r2; r--; }
              t.step({ line: l2 > r2 ? L.takeL : L.takeR, msg: "Place " + out[pos] + " at out[" + pos + "], move " + (l2 > r2 ? "`left` right." : "`right` left."), vars: { left: l, right: r, pos: pos },
                visuals: view(pos, {}, { [pos]: "good" }) });
            }
            t.step({ tone: "good", line: L.loop, msg: "Filled in one pass: [" + out.join(", ") + "]", visuals: view(-1) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
