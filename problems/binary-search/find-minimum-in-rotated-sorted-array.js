(function () {
  const lin = DSA.code(`
    int min = nums[0];
    for (int x : nums) min = Math.min(min, x);   //@scan
    return min;                                  //@ret
  `);
  const opt = DSA.code(`
    int lo = 0, hi = nums.length - 1;            //@init
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;            //@mid
        if (nums[mid] > nums[hi]) lo = mid + 1;  //@right
        else hi = mid;                           //@left
    }
    return nums[lo];                             //@ret
  `);

  DSA.register({
    id: "find-minimum-in-rotated-sorted-array",
    number: 153,
    title: "Find Minimum in Rotated Sorted Array",
    difficulty: "M",
    pattern: "binary-search",
    java: "java/src/binarysearch/P0153_FindMinimumInRotatedSortedArray.java",
    statement: "<p>A sorted array of unique numbers was rotated (e.g. <code>[0,1,2,4,5,6,7]</code> → <code>[4,5,6,7,0,1,2]</code>). Return its minimum in <b>O(log n)</b>.</p>",
    examples: [{ input: "nums = [3,4,5,1,2]", output: "1" }, { input: "nums = [4,5,6,7,0,1,2]", output: "0" }, { input: "nums = [11,13,15,17]", output: "11" }],
    constraints: ["1 <= n <= 5000", "unique values"],
    cues: [
      "Rotated sorted array: **two sorted pieces**. The minimum is where the second piece starts.",
      "Binary search doesn't need full sortedness, just a test at `mid` that tells you **which half to keep**.",
      "Compare `nums[mid]` with `nums[hi]` (the right end)."
    ],
    thinking: [
      { title: "Linear scan", body: "O(n).", mode: "linear" },
      { title: "Picture it", body: "The array climbs, drops once, then climbs again. Everything after the drop is smaller than everything before it." },
      { title: "One comparison decides", body: "If `nums[mid] > nums[hi]`, mid is in the left (high) piece, so the drop is to the right: `lo = mid + 1`. Otherwise `mid..hi` is sorted, so the minimum is mid or to its left: `hi = mid`.", mode: "optimal" }
    ],
    solutions: [{ name: "Linear", time: "O(n)", space: "O(1)", note: "" }, { name: "Binary search vs right end", time: "O(log n)", space: "O(1)", note: "**Optimal.**" }],
    pitfalls: ["Compare with `nums[hi]`, not `nums[lo]`: comparing with lo fails when the array isn't rotated.", "`hi = mid` (not `mid − 1`): mid can be the minimum."],
    followUps: ["With duplicates (154): when `nums[mid] == nums[hi]`, do `hi--`."],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[15,18,22,30,2,5,9,11]" }],
      presets: [{ label: "[3,4,5,1,2]", values: { nums: [3, 4, 5, 1, 2] } }, { label: "Not rotated", values: { nums: [11, 13, 15, 17] } }],
      validate: function (inp) {
        const a = inp.nums, n = a.length;
        if (n < 1 || n > 14) return "Use 1 to 14 numbers.";
        if (new Set(a).size !== n) return "Values must be unique.";
        let drops = 0; for (let i = 1; i < n; i++) if (a[i] < a[i - 1]) drops++;
        if (drops > 1 || (drops === 1 && a[n - 1] > a[0])) return "That isn't a rotated sorted array.";
        return null;
      },
      modes: [
        {
          id: "linear", name: "Linear · O(n)", code: lin.code,
          run: function (inp) {
            const a = inp.nums, L = lin.L, t = DSA.trace();
            let mi = 0;
            a.forEach(function (v, i) { if (v < a[mi]) mi = i; t.step({ line: L.scan, msg: "min so far = " + a[mi], vars: { i: i }, visuals: [{ type: "bars", id: "b", values: a.map(function (x) { return x - Math.min.apply(null, a) + 1; }), pointers: { i: i }, marks: { [mi]: "good", [i]: i === mi ? "good" : "compare" } }] }); });
            t.step({ line: L.ret, tone: "good", msg: "Minimum " + a[mi] + " after " + a.length + " checks.", visuals: [{ type: "bars", id: "b", values: a.map(function (x) { return x - Math.min.apply(null, a) + 1; }), marks: { [mi]: "good" } }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Binary search · O(log n)", code: opt.code,
          summary: "Bars show the shape: a climb, a drop, another climb. We hunt for the bottom of the drop.",
          run: function (inp) {
            const a = inp.nums, L = opt.L, t = DSA.trace();
            const mn = Math.min.apply(null, a);
            const h = a.map(function (x) { return x - mn + 1; });
            let lo = 0, hi = a.length - 1;
            const view = function (mid, extra) {
              const m = {};
              for (let i = 0; i < a.length; i++) if (i < lo || i > hi) m[i] = "dim";
              if (mid != null) m[mid] = "active";
              m[hi] = m[hi] === "active" ? "active" : "active2";
              const ptr = { lo: lo, hi: hi }; if (mid != null) ptr.mid = mid;
              return [{ type: "bars", id: "b", label: "nums (bar height ∝ value)", values: h, pointers: ptr, marks: Object.assign(m, extra || {}), pointerColors: { lo: "#4cc2ff", hi: "#b388ff", mid: "#ff7a59" } },
                { type: "array", id: "a", label: "values", values: a, marks: Object.fromEntries(a.map(function (_, i) { return [i, i < lo || i > hi ? "dim" : ""]; })), cellSize: 40 }];
            };
            t.step({ line: L.init, msg: "lo = 0, hi = " + hi + ".", vars: { lo: lo, hi: hi }, visuals: view(null) });
            while (lo < hi) {
              const mid = lo + Math.floor((hi - lo) / 2);
              if (a[mid] > a[hi]) {
                t.step({ line: L.right, msg: "nums[mid] = " + a[mid] + " > nums[hi] = " + a[hi] + ": mid is before the drop. Minimum is right of mid: lo = " + (mid + 1) + ".", vars: { lo: lo, hi: hi, mid: mid }, visuals: view(mid, { [mid]: "bad" }) });
                lo = mid + 1;
              } else {
                t.step({ line: L.left, msg: "nums[mid] = " + a[mid] + " ≤ nums[hi] = " + a[hi] + ": mid..hi is sorted. Minimum is mid or left of it: hi = " + mid + ".", vars: { lo: lo, hi: hi, mid: mid }, visuals: view(mid, { [mid]: "good" }) });
                hi = mid;
              }
            }
            t.step({ line: L.ret, tone: "good", msg: "lo == hi = " + lo + ". Minimum = **" + a[lo] + "**.", vars: { lo: lo }, visuals: view(null, { [lo]: "good" }) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
