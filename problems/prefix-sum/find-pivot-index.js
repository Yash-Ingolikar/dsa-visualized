(function () {
  const brute = DSA.code(`
    for (int i = 0; i < n; i++) {
        int left = 0, right = 0;
        for (int j = 0; j < i; j++) left += nums[j];        //@left
        for (int j = i + 1; j < n; j++) right += nums[j];   //@right
        if (left == right) return i;                        //@cmp
    }
    return -1;                                              //@none
  `);
  const opt = DSA.code(`
    int total = 0;
    for (int x : nums) total += x;                //@total
    int left = 0;
    for (int i = 0; i < n; i++) {
        int right = total - left - nums[i];       //@right
        if (left == right) return i;              //@cmp
        left += nums[i];                          //@add
    }
    return -1;                                    //@none
  `);

  DSA.register({
    id: "find-pivot-index",
    number: 724,
    title: "Find Pivot Index",
    difficulty: "E",
    pattern: "prefix-sum",
    java: "java/src/prefixsum/P0724_FindPivotIndex.java",
    statement: "<p>Return the leftmost index where the sum of numbers strictly to its <b>left</b> equals the sum strictly to its <b>right</b>, or <code>-1</code>. Edges count an empty side as 0.</p>",
    examples: [{ input: "nums = [1,7,3,6,5,6]", output: "3", explain: "1+7+3 = 11 = 5+6." }, { input: "nums = [1,2,3]", output: "-1" }, { input: "nums = [2,1,-1]", output: "0" }],
    constraints: ["1 <= nums.length <= 10^4", "-1000 <= nums[i] <= 1000"],
    cues: ["Left sum and right sum for every index: **prefix sum**.", "You don't need a suffix array: **right = total − left − nums[i]**."],
    thinking: [
      { title: "Brute force", body: "For each index, add up both sides: O(n²).", mode: "brute" },
      { title: "One number gives you the other", body: "If you know the total and the left sum, the right sum is `total − left − nums[i]`. So you only track `left` as you walk.", mode: "optimal" }
    ],
    solutions: [{ name: "Recompute both sides", time: "O(n²)", space: "O(1)", note: "" }, { name: "Total + running left", time: "O(n)", space: "O(1)", note: "**Optimal.**" }],
    pitfalls: ["Check `left == right` **before** adding `nums[i]` to `left`.", "Negative numbers are allowed: you can't stop early when left > right."],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[1,7,3,6,5,6]" }],
      presets: [{ label: "[1,2,3]", values: { nums: [1, 2, 3] } }, { label: "[2,1,-1]", values: { nums: [2, 1, -1] } }],
      validate: function (inp) { return inp.nums.length < 1 || inp.nums.length > 12 ? "Use 1 to 12 numbers." : null; },
      modes: [
        {
          id: "brute", name: "Recompute both sides · O(n²)", code: brute.code,
          run: function (inp) {
            const a = inp.nums, L = brute.L, t = DSA.trace(), n = a.length;
            let adds = 0;
            for (let i = 0; i < n; i++) {
              let l = 0, r = 0;
              for (let j = 0; j < i; j++) { l += a[j]; adds++; }
              for (let j = i + 1; j < n; j++) { r += a[j]; adds++; }
              const ok = l === r;
              const rg = [];
              if (i > 0) rg.push({ from: 0, to: i - 1, label: "left " + l });
              if (i < n - 1) rg.push({ from: i + 1, to: n - 1, cls: "warn", label: "right " + r });
              t.step({ line: L.cmp, tone: ok ? "good" : null, msg: "Index " + i + ": left " + l + (ok ? " == " : " ≠ ") + "right " + r + (ok ? ". Pivot found!" : "."), vars: { i: i, additions: adds },
                visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: { i: i }, marks: { [i]: ok ? "good" : "active" }, ranges: rg }] });
              if (ok) return t.frames;
            }
            t.step({ line: L.none, tone: "bad", msg: "No pivot: -1.", visuals: [{ type: "array", id: "a", label: "nums", values: a }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Total + running left · O(n)", code: opt.code,
          run: function (inp) {
            const a = inp.nums, L = opt.L, t = DSA.trace(), n = a.length;
            const total = a.reduce(function (x, y) { return x + y; }, 0);
            t.step({ line: L.total, msg: "total = " + total + ".", vars: { total: total }, visuals: [{ type: "array", id: "a", label: "nums", values: a, ranges: [{ from: 0, to: n - 1, label: "total " + total }] }] });
            let l = 0;
            for (let i = 0; i < n; i++) {
              const r = total - l - a[i];
              const ok = l === r;
              const rg = [];
              if (i > 0) rg.push({ from: 0, to: i - 1, label: "left " + l });
              if (i < n - 1) rg.push({ from: i + 1, to: n - 1, cls: "warn", label: "right " + r });
              t.step({ line: ok ? L.cmp : L.right, tone: ok ? "good" : null, msg: "right = " + total + " − " + l + " − " + a[i] + " = " + r + ". left " + l + (ok ? " == right: **pivot " + i + "**." : " ≠ right."), vars: { i: i, left: l, right: r, total: total },
                visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: { i: i }, marks: { [i]: ok ? "good" : "active" }, ranges: rg }] });
              if (ok) return t.frames;
              l += a[i];
            }
            t.step({ line: L.none, tone: "bad", msg: "No pivot: -1.", visuals: [{ type: "array", id: "a", label: "nums", values: a }] });
            return t.frames;
          }
        }
      ]
    }
  });
})();
