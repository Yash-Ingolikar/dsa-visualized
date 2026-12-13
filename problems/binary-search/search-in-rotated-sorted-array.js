(function () {
  const opt = DSA.code(`
    int lo = 0, hi = nums.length - 1;                            //@init
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;                     //@eq
        if (nums[lo] <= nums[mid]) {         // left half sorted //@leftSorted
            if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;   //@inLeft
            else lo = mid + 1;                                   //@notLeft
        } else {                             // right half sorted //@rightSorted
            if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;   //@inRight
            else hi = mid - 1;                                   //@notRight
        }
    }
    return -1;                                                   //@none
  `);
  const lin = DSA.code(`
    for (int i = 0; i < n; i++)
        if (nums[i] == target) return i;   //@cmp
    return -1;                             //@none
  `);

  DSA.register({
    id: "search-in-rotated-sorted-array",
    number: 33,
    title: "Search in Rotated Sorted Array",
    difficulty: "M",
    pattern: "binary-search",
    java: "java/src/binarysearch/P0033_SearchInRotatedSortedArray.java",
    statement: "<p>A sorted array of distinct values was rotated at an unknown point. Return the index of <code>target</code> or <code>-1</code>, in <b>O(log n)</b>.</p>",
    examples: [{ input: "nums = [4,5,6,7,0,1,2], target = 0", output: "4" }, { input: "nums = [4,5,6,7,0,1,2], target = 3", output: "-1" }],
    constraints: ["1 <= n <= 5000", "distinct values"],
    cues: [
      "Rotated sorted + O(log n): modified binary search.",
      "Key fact: around any `mid`, **at least one half is sorted**. You can check `nums[lo] <= nums[mid]` to see which.",
      "In a sorted half you can test **\"is target inside this range?\"** with two comparisons."
    ],
    thinking: [
      { title: "Linear", body: "O(n).", mode: "linear" },
      { title: "Two-phase", body: "Find the rotation point with 153's search, then binary search the right piece. Two O(log n) passes. Good answer." },
      { title: "One pass: which half is sorted?", body: "If `nums[lo] <= nums[mid]`, the left half is sorted. Is target in `[nums[lo], nums[mid])`? Go left, else go right. If instead the right half is sorted, check `(nums[mid], nums[hi]]` the same way.", mode: "optimal" }
    ],
    solutions: [
      { name: "Linear", time: "O(n)", space: "O(1)", note: "" },
      { name: "Find pivot + binary search", time: "O(log n)", space: "O(1)", note: "Two passes." },
      { name: "Pick the sorted half", time: "O(log n)", space: "O(1)", note: "**Optimal**, one pass." }
    ],
    pitfalls: ["Use `<=` in `nums[lo] <= nums[mid]`: when lo == mid, the left half (one element) is sorted.", "Range checks are half-open on the mid side because mid was already checked."],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[15,18,22,30,2,5,9,11]" }, { name: "target", type: "int", default: "5" }],
      presets: [{ label: "LeetCode: 0", values: { nums: [4, 5, 6, 7, 0, 1, 2], target: 0 } }, { label: "Missing: 3", values: { nums: [4, 5, 6, 7, 0, 1, 2], target: 3 } }, { label: "In left part", values: { nums: [15, 18, 22, 30, 2, 5, 9, 11], target: 18 } }],
      validate: function (inp) {
        const a = inp.nums, n = a.length;
        if (n < 1 || n > 14) return "Use 1 to 14 numbers.";
        if (new Set(a).size !== n) return "Values must be distinct.";
        let drops = 0; for (let i = 1; i < n; i++) if (a[i] < a[i - 1]) drops++;
        if (drops > 1 || (drops === 1 && a[n - 1] > a[0])) return "That isn't a rotated sorted array.";
        return null;
      },
      modes: [
        {
          id: "linear", name: "Linear · O(n)", code: lin.code,
          run: function (inp) {
            const a = inp.nums, T = inp.target, L = lin.L, t = DSA.trace();
            for (let i = 0; i < a.length; i++) {
              const hit = a[i] === T;
              t.step({ line: L.cmp, tone: hit ? "good" : null, msg: "nums[" + i + "] = " + a[i] + (hit ? ": found." : ""), visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: { i: i }, marks: { [i]: hit ? "good" : "compare" } }] });
              if (hit) return t.frames;
            }
            t.step({ line: L.none, tone: "bad", msg: "Not found.", visuals: [{ type: "array", id: "a", label: "nums", values: a }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Pick the sorted half · O(log n)", code: opt.code,
          summary: "Green box = the half that is sorted at this step. We only trust range checks there.",
          run: function (inp) {
            const a = inp.nums, T = inp.target, L = opt.L, t = DSA.trace();
            let lo = 0, hi = a.length - 1;
            const view = function (mid, ranges, extra) {
              const m = {};
              for (let i = 0; i < a.length; i++) if (i < lo || i > hi) m[i] = "dim";
              if (mid != null) m[mid] = "active";
              const ptr = lo <= hi ? { lo: lo, hi: hi } : {}; if (mid != null) ptr.mid = mid;
              return [{ type: "array", id: "a", label: "nums", values: a, pointers: ptr, marks: Object.assign(m, extra || {}), ranges: ranges || [], pointerColors: { lo: "#4cc2ff", hi: "#b388ff", mid: "#ff7a59" } }];
            };
            t.step({ line: L.init, msg: "Search [0.." + hi + "] for " + T + ".", vars: { lo: lo, hi: hi }, visuals: view(null) });
            while (lo <= hi) {
              const mid = lo + Math.floor((hi - lo) / 2);
              if (a[mid] === T) { t.step({ line: L.eq, tone: "good", msg: "nums[" + mid + "] = " + T + ". Found at **" + mid + "**.", vars: { lo: lo, hi: hi, mid: mid }, visuals: view(mid, [], { [mid]: "good" }) }); return t.frames; }
              if (a[lo] <= a[mid]) {
                const inside = a[lo] <= T && T < a[mid];
                t.step({ line: inside ? L.inLeft : L.notLeft, msg: "nums[lo] " + a[lo] + " ≤ nums[mid] " + a[mid] + ": **left half is sorted**. Is " + T + " in [" + a[lo] + ", " + a[mid] + ")? " + (inside ? "Yes → go left." : "No → go right."),
                  vars: { lo: lo, hi: hi, mid: mid }, visuals: view(mid, [{ from: lo, to: mid, cls: inside ? "good" : "warn", label: "sorted: " + a[lo] + ".." + a[mid] }]) });
                if (inside) hi = mid - 1; else lo = mid + 1;
              } else {
                const inside = a[mid] < T && T <= a[hi];
                t.step({ line: inside ? L.inRight : L.notRight, msg: "nums[lo] " + a[lo] + " > nums[mid] " + a[mid] + ": the drop is on the left, so the **right half is sorted**. Is " + T + " in (" + a[mid] + ", " + a[hi] + "]? " + (inside ? "Yes → go right." : "No → go left."),
                  vars: { lo: lo, hi: hi, mid: mid }, visuals: view(mid, [{ from: mid, to: hi, cls: inside ? "good" : "warn", label: "sorted: " + a[mid] + ".." + a[hi] }]) });
                if (inside) lo = mid + 1; else hi = mid - 1;
              }
            }
            t.step({ line: L.none, tone: "bad", msg: "Search space empty: -1.", visuals: view(null) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
