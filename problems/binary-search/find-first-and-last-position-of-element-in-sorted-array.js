(function () {
  const lin = DSA.code(`
    for (int i = 0; i < n; i++)
        if (nums[i] == target) {            //@cmp
            if (first == -1) first = i;
            last = i;                       //@set
        }
    return new int[]{first, last};          //@ret
  `);
  const opt = DSA.code(`
    int first = lowerBound(nums, target);                 //@first
    if (first == n || nums[first] != target) return new int[]{-1, -1};   //@miss
    int last = lowerBound(nums, target + 1) - 1;          //@last
    return new int[]{first, last};                        //@ret

    int lowerBound(int[] nums, int x) {   // first index with nums[i] >= x
        int lo = 0, hi = nums.length;
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] < x) lo = mid + 1;              //@right
            else hi = mid;                                //@left
        }
        return lo;                                        //@lbret
    }
  `);

  DSA.register({
    id: "find-first-and-last-position-of-element-in-sorted-array",
    number: 34,
    title: "Find First and Last Position of Element in Sorted Array",
    difficulty: "M",
    pattern: "binary-search",
    java: "java/src/binarysearch/P0034_FindFirstAndLastPosition.java",
    statement: "<p>In a sorted array (duplicates allowed), return <code>[first, last]</code> index of <code>target</code>, or <code>[-1, -1]</code>. Must be <b>O(log n)</b>.</p>",
    examples: [{ input: "nums = [5,7,7,8,8,10], target = 8", output: "[3,4]" }, { input: "nums = [5,7,7,8,8,10], target = 6", output: "[-1,-1]" }],
    constraints: ["0 <= nums.length <= 10^5", "sorted non-decreasing"],
    cues: [
      "First / last occurrence in sorted data = two **boundary** searches.",
      "`first = lowerBound(target)`; `last = lowerBound(target + 1) − 1`. One template, used twice.",
      "\"Find any, then expand\" is O(n) when every element equals target. Interviewers check for that."
    ],
    thinking: [
      { title: "Linear scan", body: "O(n). Fails the requirement.", mode: "linear" },
      { title: "Find one, then walk outwards?", body: "Binary search finds some 8, then walk left and right. But `[8,8,8,...,8]` makes the walk O(n)." },
      { title: "Search for boundaries, not values", body: "The first 8 is the first index where `nums[i] >= 8`. The last 8 is just before the first index where `nums[i] >= 9`. Two lower-bound searches: O(log n).", mode: "optimal" }
    ],
    solutions: [
      { name: "Linear", time: "O(n)", space: "O(1)", note: "" },
      { name: "Binary search + expand", time: "O(log n + k)", space: "O(1)", note: "O(n) worst case." },
      { name: "Two lower bounds", time: "O(log n)", space: "O(1)", note: "**Optimal.**" }
    ],
    pitfalls: ["Check that `nums[first] == target` (and `first < n`) before searching for last.", "`target + 1` can overflow at `Integer.MAX_VALUE`; use an upper-bound search (`nums[mid] <= x`) if that's possible."],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[5,7,7,8,8,8,8,10,12]" }, { name: "target", type: "int", default: "8" }],
      presets: [{ label: "Missing: 6", values: { nums: [5, 7, 7, 8, 8, 10], target: 6 } }, { label: "All equal", values: { nums: [2, 2, 2, 2, 2], target: 2 } }],
      validate: function (inp) {
        const a = inp.nums;
        if (a.length < 1 || a.length > 15) return "Use 1 to 15 numbers.";
        for (let i = 1; i < a.length; i++) if (a[i] < a[i - 1]) return "nums must be sorted.";
        return null;
      },
      modes: [
        {
          id: "linear", name: "Linear · O(n)", code: lin.code,
          run: function (inp) {
            const a = inp.nums, T = inp.target, L = lin.L, t = DSA.trace();
            let f = -1, l = -1;
            a.forEach(function (v, i) {
              if (v === T) { if (f < 0) f = i; l = i; }
              t.step({ line: v === T ? L.set : L.cmp, msg: "nums[" + i + "] = " + v + (v === T ? ": match. first = " + f + ", last = " + l : ""), vars: { i: i, first: f, last: l }, visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: { i: i }, marks: { [i]: v === T ? "good" : "compare" } }] });
            });
            t.step({ line: L.ret, tone: f >= 0 ? "good" : "bad", msg: "[" + f + ", " + l + "] after " + a.length + " checks.", visuals: [{ type: "array", id: "a", label: "nums", values: a, ranges: f >= 0 ? [{ from: f, to: l, cls: "good", label: "target" }] : [] }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Two lower bounds · O(log n)", code: opt.code,
          run: function (inp) {
            const a = inp.nums, T = inp.target, L = opt.L, t = DSA.trace(), n = a.length;
            function lb(x, tag, extraVis) {
              let lo = 0, hi = n;
              while (lo < hi) {
                const mid = lo + Math.floor((hi - lo) / 2);
                const m = {};
                for (let i = 0; i < n; i++) if (i < lo || i >= hi) m[i] = "dim";
                const goRight = a[mid] < x;
                m[mid] = goRight ? "bad" : "good";
                t.step({ line: goRight ? L.right : L.left, msg: tag + ": nums[" + mid + "] = " + a[mid] + (goRight ? " < " + x + ", lo = " + (mid + 1) : " ≥ " + x + ", hi = " + mid) + ".", vars: { search: tag, x: x, lo: lo, hi: hi, mid: mid },
                  visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: { lo: lo, mid: mid }, marks: m, ranges: lo < hi ? [{ from: lo, to: Math.min(hi, n - 1), label: "[lo, hi)" }] : [], pointerColors: { lo: "#4cc2ff", mid: "#ff7a59" } }].concat(extraVis || []) });
                if (goRight) lo = mid + 1; else hi = mid;
              }
              return lo;
            }
            const first = lb(T, "lowerBound(" + T + ")");
            t.step({ line: L.first, msg: "First index with nums[i] ≥ " + T + ": **" + first + "**.", vars: { first: first }, visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: first < n ? { first: first } : {}, marks: first < n ? { [first]: a[first] === T ? "good" : "bad" } : {} }] });
            if (first === n || a[first] !== T) { t.step({ line: L.miss, tone: "bad", msg: "nums[first] isn't " + T + ": not present. [-1, -1].", visuals: [{ type: "array", id: "a", label: "nums", values: a }] }); return t.frames; }
            const keep = [{ type: "text", id: "fv", label: "first", value: String(first), cls: "good" }];
            const after = lb(T + 1, "lowerBound(" + (T + 1) + ")", keep);
            const last = after - 1;
            t.step({ line: L.last, tone: "good", msg: "First index with nums[i] ≥ " + (T + 1) + " is " + after + ", so last = " + after + " − 1 = **" + last + "**. Answer [" + first + ", " + last + "].", vars: { first: first, last: last },
              visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: { first: first, last: last }, ranges: [{ from: first, to: last, cls: "good", label: "all " + T + "s" }] }] });
            return t.frames;
          }
        }
      ]
    }
  });
})();
