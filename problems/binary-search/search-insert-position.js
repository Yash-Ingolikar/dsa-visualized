(function () {
  const lin = DSA.code(`
    for (int i = 0; i < n; i++)
        if (nums[i] >= target) return i;   //@cmp
    return n;                              //@end
  `);
  const opt = DSA.code(`
    int lo = 0, hi = nums.length;               //@init
    while (lo < hi) {                           //@loop
        int mid = lo + (hi - lo) / 2;           //@mid
        if (nums[mid] < target) lo = mid + 1;   //@right
        else hi = mid;                          //@left
    }
    return lo;                                  //@ret
  `);

  DSA.register({
    id: "search-insert-position",
    number: 35,
    title: "Search Insert Position",
    difficulty: "E",
    pattern: "binary-search",
    java: "java/src/binarysearch/P0035_SearchInsertPosition.java",
    statement: "<p>Sorted array of distinct integers and a <code>target</code>: return its index if found, otherwise the index where it would be inserted to keep the order. <b>O(log n)</b>.</p>",
    examples: [{ input: "nums = [1,3,5,6], target = 5", output: "2" }, { input: "nums = [1,3,5,6], target = 2", output: "1" }, { input: "nums = [1,3,5,6], target = 7", output: "4" }],
    constraints: ["1 <= nums.length <= 10^4", "distinct, sorted ascending"],
    cues: [
      "\"Where would it go\" = the **first index with `nums[i] >= target`**. That's called **lower bound**.",
      "Lower bound is the most reusable binary search template. Learn it here."
    ],
    thinking: [
      { title: "Linear", body: "First index with `nums[i] >= target`, or n. O(n).", mode: "linear" },
      { title: "It's a yes/no boundary", body: "Ask \"is `nums[i] >= target`?\" for every i: you get `no no no yes yes`. You want the **first yes**. Binary search finds a boundary in a monotonic yes/no sequence." },
      { title: "Lower-bound template", body: "Half-open `[lo, hi)` with `hi = n`. If `nums[mid] < target`, the answer is after mid: `lo = mid + 1`. Otherwise mid **might be** the answer: `hi = mid` (keep it). Stop when `lo == hi`.", mode: "optimal" }
    ],
    solutions: [{ name: "Linear", time: "O(n)", space: "O(1)", note: "" }, { name: "Lower bound", time: "O(log n)", space: "O(1)", note: "**Optimal.**" }],
    pitfalls: ["`hi = n`, not `n − 1`: the answer can be past the end.", "`hi = mid` (not `mid − 1`) because mid can be the answer; the loop is `lo < hi`."],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[1,3,5,6,8,10,13]" }, { name: "target", type: "int", default: "7" }],
      presets: [{ label: "Found: 5", values: { nums: [1, 3, 5, 6], target: 5 } }, { label: "Past end: 7", values: { nums: [1, 3, 5, 6], target: 7 } }, { label: "Before start: 0", values: { nums: [1, 3, 5, 6], target: 0 } }],
      validate: function (inp) {
        const a = inp.nums;
        if (a.length < 1 || a.length > 15) return "Use 1 to 15 numbers.";
        for (let i = 1; i < a.length; i++) if (a[i] <= a[i - 1]) return "nums must be strictly increasing.";
        return null;
      },
      modes: [
        {
          id: "linear", name: "Linear · O(n)", code: lin.code,
          run: function (inp) {
            const a = inp.nums, T = inp.target, L = lin.L, t = DSA.trace();
            for (let i = 0; i < a.length; i++) {
              const hit = a[i] >= T;
              t.step({ line: L.cmp, tone: hit ? "good" : null, msg: a[i] + (hit ? " ≥ " + T + ": answer **" + i + "**." : " < " + T), vars: { i: i }, visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: { i: i }, marks: { [i]: hit ? "good" : "compare" } }] });
              if (hit) return t.frames;
            }
            t.step({ line: L.end, tone: "good", msg: "Everything is smaller: insert at the end, **" + a.length + "**.", visuals: [{ type: "array", id: "a", label: "nums", values: a }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Lower bound · O(log n)", code: opt.code,
          summary: "Green/red shows the answer to \"nums[i] ≥ target?\". We search for the first green.",
          run: function (inp) {
            const a = inp.nums, T = inp.target, L = opt.L, t = DSA.trace(), n = a.length;
            const disp = a.concat(["end"]);
            const view = function (lo, hi, mid, extra) {
              const m = {};
              for (let i = 0; i <= n; i++) {
                if (i < lo || i > hi) m[i] = "dim";
              }
              if (mid != null) m[mid] = "active";
              const yes = {};
              a.forEach(function (v, i) { yes[i] = v >= T ? "good" : "bad"; });
              yes[n] = "good";
              const ptr = { lo: lo, hi: hi }; if (mid != null) ptr.mid = mid;
              return [{ type: "array", id: "a", label: "nums (last slot = insert at end)", values: disp, pointers: ptr, marks: Object.assign(m, extra || {}), ranges: lo < hi ? [{ from: lo, to: hi, label: "answer in [lo, hi]" }] : [], pointerColors: { lo: "#4cc2ff", hi: "#b388ff", mid: "#ff7a59" } },
                { type: "array", id: "y", label: "nums[i] ≥ target ?", values: disp.map(function (v, i) { return i === n ? "yes" : v >= T ? "yes" : "no"; }), marks: yes, showIndex: false }];
            };
            let lo = 0, hi = n;
            t.step({ line: L.init, msg: "The answer is in [0, " + n + "] (n means \"after the last element\").", vars: { lo: lo, hi: hi }, visuals: view(lo, hi, null) });
            while (lo < hi) {
              const mid = lo + Math.floor((hi - lo) / 2);
              if (a[mid] < T) {
                t.step({ line: L.right, msg: "nums[" + mid + "] = " + a[mid] + " < " + T + ": a \"no\". The first \"yes\" is after mid: lo = " + (mid + 1) + ".", vars: { lo: lo, hi: hi, mid: mid }, visuals: view(lo, hi, mid, { [mid]: "bad" }) });
                lo = mid + 1;
              } else {
                t.step({ line: L.left, msg: "nums[" + mid + "] = " + a[mid] + " ≥ " + T + ": a \"yes\". It might be the first one, so keep it: hi = " + mid + ".", vars: { lo: lo, hi: hi, mid: mid }, visuals: view(lo, hi, mid, { [mid]: "good" }) });
                hi = mid;
              }
            }
            t.step({ line: L.ret, tone: "good", msg: "lo == hi = **" + lo + "**: " + (lo < n && a[lo] === T ? "target found here." : "insert here."), vars: { lo: lo, hi: hi }, visuals: view(lo, hi, null, { [lo]: "good" }) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
