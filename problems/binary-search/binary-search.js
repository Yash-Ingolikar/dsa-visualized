(function () {
  const lin = DSA.code(`
    for (int i = 0; i < n; i++)
        if (nums[i] == target) return i;   //@cmp
    return -1;                             //@none
  `);
  const opt = DSA.code(`
    int lo = 0, hi = nums.length - 1;           //@init
    while (lo <= hi) {                          //@loop
        int mid = lo + (hi - lo) / 2;           //@mid
        if (nums[mid] == target) return mid;    //@eq
        if (nums[mid] < target) lo = mid + 1;   //@right
        else hi = mid - 1;                      //@left
    }
    return -1;                                  //@none
  `);
  function bsView(a, lo, hi, mid, extra) {
    const m = {};
    for (let i = 0; i < a.length; i++) if (i < lo || i > hi) m[i] = "dim";
    if (mid != null) m[mid] = "active";
    const ptr = {};
    if (lo <= hi) { ptr.lo = lo; ptr.hi = hi; if (mid != null) ptr.mid = mid; }
    return [{ type: "array", id: "a", label: "nums (sorted)", values: a, pointers: ptr, marks: Object.assign(m, extra || {}), ranges: lo <= hi ? [{ from: lo, to: hi, label: "search space: " + (hi - lo + 1) }] : [], pointerColors: { lo: "#4cc2ff", hi: "#b388ff", mid: "#ff7a59" } }];
  }

  DSA.register({
    id: "binary-search",
    number: 704,
    title: "Binary Search",
    difficulty: "E",
    pattern: "binary-search",
    java: "java/src/binarysearch/P0704_BinarySearch.java",
    statement: "<p>Given a sorted array of unique integers and a <code>target</code>, return its index or <code>-1</code>. Must be <b>O(log n)</b>.</p>",
    examples: [{ input: "nums = [-1,0,3,5,9,12], target = 9", output: "4" }, { input: "nums = [-1,0,3,5,9,12], target = 2", output: "-1" }],
    constraints: ["1 <= nums.length <= 10^4", "unique, sorted ascending"],
    cues: ["**Sorted** + **O(log n)** required: binary search.", "Each comparison with the middle throws away **half** of what's left."],
    thinking: [
      { title: "Linear scan", body: "Check every element: O(n). Ignores sortedness.", mode: "linear" },
      { title: "Look in the middle", body: "Compare with `nums[mid]`. If it's smaller than target, the target can only be to the right: drop the left half (including mid). Otherwise drop the right half. After k steps only n/2ᵏ elements remain: O(log n).", mode: "optimal" },
      { title: "Get the boundaries right", body: "Closed interval `[lo, hi]`, loop `while (lo <= hi)`, move to `mid + 1` / `mid − 1`. Compute `mid = lo + (hi − lo) / 2` to avoid overflow." }
    ],
    solutions: [{ name: "Linear scan", time: "O(n)", space: "O(1)", note: "" }, { name: "Binary search", time: "O(log n)", space: "O(1)", note: "**Optimal.**" }],
    pitfalls: ["`(lo + hi) / 2` overflows for large ints; use `lo + (hi - lo) / 2`.", "With `[lo, hi]` closed, the loop is `lo <= hi`. Mixing conventions causes infinite loops."],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[-1,0,3,5,9,12,15,20,23,31,40]" }, { name: "target", type: "int", default: "23" }],
      presets: [{ label: "LeetCode: 9", values: { nums: [-1, 0, 3, 5, 9, 12], target: 9 } }, { label: "Missing: 2", values: { nums: [-1, 0, 3, 5, 9, 12], target: 2 } }],
      validate: function (inp) {
        const a = inp.nums;
        if (a.length < 1 || a.length > 16) return "Use 1 to 16 numbers.";
        for (let i = 1; i < a.length; i++) if (a[i] <= a[i - 1]) return "nums must be strictly increasing.";
        return null;
      },
      modes: [
        {
          id: "linear", name: "Linear scan · O(n)", code: lin.code,
          run: function (inp) {
            const a = inp.nums, T = inp.target, L = lin.L, t = DSA.trace();
            for (let i = 0; i < a.length; i++) {
              const hit = a[i] === T;
              t.step({ line: L.cmp, tone: hit ? "good" : null, msg: "nums[" + i + "] = " + a[i] + (hit ? " = target after " + (i + 1) + " checks." : " ≠ " + T), vars: { i: i, checks: i + 1 }, visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: { i: i }, marks: { [i]: hit ? "good" : "compare" } }] });
              if (hit) return t.frames;
            }
            t.step({ line: L.none, tone: "bad", msg: "Not found after " + a.length + " checks.", visuals: [{ type: "array", id: "a", label: "nums", values: a }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Binary search · O(log n)", code: opt.code,
          summary: "Watch the search space halve every step.",
          run: function (inp) {
            const a = inp.nums, T = inp.target, L = opt.L, t = DSA.trace();
            let lo = 0, hi = a.length - 1, checks = 0;
            t.step({ line: L.init, msg: "Search the whole array: lo = 0, hi = " + hi + ".", vars: { lo: lo, hi: hi }, visuals: bsView(a, lo, hi, null) });
            while (lo <= hi) {
              const mid = lo + Math.floor((hi - lo) / 2);
              checks++;
              t.step({ line: L.mid, msg: "mid = " + lo + " + (" + hi + " − " + lo + ") / 2 = " + mid + ". nums[mid] = " + a[mid] + ".", vars: { lo: lo, hi: hi, mid: mid, checks: checks }, visuals: bsView(a, lo, hi, mid) });
              if (a[mid] === T) { t.step({ line: L.eq, tone: "good", msg: "nums[mid] == target. Found at index **" + mid + "** after " + checks + " checks.", vars: { mid: mid, checks: checks }, visuals: bsView(a, lo, hi, mid, { [mid]: "good" }) }); return t.frames; }
              if (a[mid] < T) {
                t.step({ line: L.right, msg: a[mid] + " < " + T + ": target can only be right of mid. Drop [" + lo + ".." + mid + "]: lo = " + (mid + 1) + ".", vars: { lo: lo, hi: hi, mid: mid, checks: checks }, visuals: bsView(a, lo, hi, mid, Object.fromEntries(Array.from({ length: mid - lo + 1 }, function (_, k) { return [lo + k, "bad"]; }))) });
                lo = mid + 1;
              } else {
                t.step({ line: L.left, msg: a[mid] + " > " + T + ": target can only be left of mid. Drop [" + mid + ".." + hi + "]: hi = " + (mid - 1) + ".", vars: { lo: lo, hi: hi, mid: mid, checks: checks }, visuals: bsView(a, lo, hi, mid, Object.fromEntries(Array.from({ length: hi - mid + 1 }, function (_, k) { return [mid + k, "bad"]; }))) });
                hi = mid - 1;
              }
            }
            t.step({ line: L.none, tone: "bad", msg: "lo > hi: search space is empty. Not found after " + checks + " checks.", vars: { lo: lo, hi: hi, checks: checks }, visuals: bsView(a, lo, hi, null) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
