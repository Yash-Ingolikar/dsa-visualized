(function () {
  const count = DSA.code(`
    int[] count = new int[3];
    for (int x : nums) count[x]++;                      //@count
    int k = 0;
    for (int color = 0; color < 3; color++)
        for (int c = 0; c < count[color]; c++)
            nums[k++] = color;                          //@write
  `);
  const opt = DSA.code(`
    int low = 0, mid = 0, high = nums.length - 1;       //@init
    while (mid <= high) {                               //@loop
        if (nums[mid] == 0) {                           //@zero
            swap(nums, low, mid); low++; mid++;         //@swap0
        } else if (nums[mid] == 1) {
            mid++;                                      //@one
        } else {
            swap(nums, mid, high); high--;              //@swap2
        }
    }
  `);
  const COLOR = ["red", "white", "blue"];
  const cls = function (v) { return v === 0 ? "bad" : v === 2 ? "active2" : ""; };

  DSA.register({
    id: "sort-colors",
    number: 75,
    title: "Sort Colors",
    difficulty: "M",
    pattern: "two-pointers",
    java: "java/src/twopointers/P0075_SortColors.java",
    statement: "<p>An array holds only <code>0</code> (red), <code>1</code> (white) and <code>2</code> (blue). Sort it <b>in place</b> so all 0s come first, then 1s, then 2s, without the library sort.</p><p>Follow-up: one pass, O(1) extra space.</p>",
    examples: [
      { input: "nums = [2,0,2,1,1,0]", output: "[0,0,1,1,2,2]" },
      { input: "nums = [2,0,1]", output: "[0,1,2]" }
    ],
    constraints: ["1 <= n <= 300", "nums[i] is 0, 1 or 2"],
    cues: [
      "Only a **few distinct values**: counting works, but a one-pass **partition** is the follow-up.",
      "Partition into **three regions** in place: three pointers (Dutch National Flag). Same idea as quicksort's 3-way partition.",
      "Same-direction pointer (`mid`) plus a pointer from the other end (`high`)."
    ],
    thinking: [
      { title: "Library sort", body: "O(n log n) and not allowed. It also ignores that there are only three values." },
      { title: "Counting sort: two passes", body: "Count how many 0s, 1s, 2s, then overwrite the array. O(n), O(1). Good answer, but two passes.", mode: "count" },
      { title: "One pass: keep three regions", body: "`[0, low)` = 0s, `[low, mid)` = 1s, `(high, end]` = 2s, `[mid, high]` = not looked at yet. Look at `nums[mid]` and grow the right region." },
      { title: "The three cases", body: "0 → swap into the low region, `low++`, `mid++`. 1 → already right, `mid++`. 2 → swap to the high end, `high--`, but **don't** move `mid`: the value that came back from `high` hasn't been checked.", mode: "optimal" }
    ],
    solutions: [
      { name: "Arrays.sort", time: "O(n log n)", space: "O(log n)", note: "Not allowed." },
      { name: "Counting sort", time: "O(n), 2 passes", space: "O(1)", note: "Simple." },
      { name: "Dutch National Flag", time: "O(n), 1 pass", space: "O(1)", note: "**Optimal.**" }
    ],
    pitfalls: [
      "After swapping with `high`, do **not** increment `mid`.",
      "Loop condition is `mid <= high` (the unknown region includes `high`)."
    ],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[2,0,2,1,1,0,1,2,0]" }],
      presets: [
        { label: "LeetCode example", values: { nums: [2, 0, 2, 1, 1, 0] } },
        { label: "[2,0,1]", values: { nums: [2, 0, 1] } },
        { label: "Reverse order", values: { nums: [2, 2, 1, 1, 0, 0] } }
      ],
      validate: function (inp) {
        if (inp.nums.length < 1 || inp.nums.length > 14) return "Use 1 to 14 numbers.";
        if (inp.nums.some(function (x) { return x < 0 || x > 2; })) return "Only 0, 1 and 2 are allowed.";
        return null;
      },
      modes: [
        {
          id: "count", name: "Counting sort · 2 passes", code: count.code,
          run: function (inp) {
            const a = inp.nums.slice(), L = count.L, t = DSA.trace();
            const c = [0, 0, 0];
            a.forEach(function (x, i) {
              c[x]++;
              t.step({ line: L.count, msg: "Pass 1: saw " + x + " (" + COLOR[x] + ").", vars: { "count[0]": c[0], "count[1]": c[1], "count[2]": c[2] },
                visuals: [{ type: "array", id: "a", label: "nums", values: a.slice(), pointers: { i: i }, marks: Object.fromEntries(a.map(function (v, j) { return [j, j === i ? "active" : ""]; })) },
                  { type: "map", id: "c", label: "count", entries: [[0, c[0]], [1, c[1]], [2, c[2]]], marks: { [x]: "active" } }] });
            });
            let k = 0;
            for (let col = 0; col < 3; col++) for (let q = 0; q < c[col]; q++) {
              a[k] = col;
              t.step({ line: L.write, msg: "Pass 2: write " + col + " at index " + k + ".", vars: { k: k, color: col },
                visuals: [{ type: "array", id: "a", label: "nums", values: a.slice(), pointers: { k: k }, marks: Object.fromEntries(a.map(function (v, j) { return [j, j <= k ? cls(v) || "done" : "dim"]; })) },
                  { type: "map", id: "c", label: "count", entries: [[0, c[0]], [1, c[1]], [2, c[2]]], marks: { [col]: "active" } }] });
              k++;
            }
            t.step({ line: L.write, tone: "good", msg: "Sorted in two passes.", visuals: [{ type: "array", id: "a", label: "nums", values: a, marks: a.map(cls) }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Dutch National Flag · 1 pass", code: opt.code,
          summary: "Three regions grow: 0s on the left, 2s on the right, 1s in the middle. Watch the swaps.",
          run: function (inp) {
            const L = opt.L, t = DSA.trace();
            const items = inp.nums.map(function (v, i) { return { v: v, k: "e" + i }; });
            let lo = 0, mid = 0, hi = items.length - 1;
            const view = function (extra) {
              const m = {};
              items.forEach(function (o, i) { m[i] = i < mid || i > hi ? cls(o.v) || "done" : ""; });
              const ranges = [];
              if (lo > 0) ranges.push({ from: 0, to: lo - 1, cls: "solid", label: "0s" });
              if (mid > lo) ranges.push({ from: lo, to: mid - 1, cls: "good", label: "1s" });
              if (hi < items.length - 1) ranges.push({ from: hi + 1, to: items.length - 1, cls: "warn", label: "2s" });
              if (mid <= hi) ranges.push({ from: mid, to: hi, label: "unknown" });
              return [{ type: "array", id: "a", label: "nums", values: items.map(function (o) { return o.v; }), keys: items.map(function (o) { return o.k; }),
                pointers: { low: lo, mid: mid, high: hi }, marks: Object.assign(m, extra || {}), ranges: ranges, pointerColors: { low: "#f87171", mid: "#ffd166", high: "#4cc2ff" } }];
            };
            const sw = function (i, j) { const x = items[i]; items[i] = items[j]; items[j] = x; };
            t.step({ line: L.init, msg: "Everything is unknown. `low = mid = 0`, `high = n-1`.", vars: { low: lo, mid: mid, high: hi }, visuals: view() });
            while (mid <= hi) {
              const v = items[mid].v;
              if (v === 0) {
                t.step({ line: L.zero, msg: "nums[mid] = 0 → belongs in the 0s region. Swap with nums[low].", vars: { low: lo, mid: mid, high: hi }, visuals: view({ [mid]: "active", [lo]: "compare" }) });
                sw(lo, mid); lo++; mid++;
                t.step({ line: L.swap0, msg: "Swapped. `low++`, `mid++` (what came from low is a 1 or this same 0, already checked).", vars: { low: lo, mid: mid, high: hi }, visuals: view() });
              } else if (v === 1) {
                mid++;
                t.step({ line: L.one, msg: "nums[mid] = 1 → already in the middle region. `mid++`.", vars: { low: lo, mid: mid, high: hi }, visuals: view({ [mid - 1]: "good" }) });
              } else {
                t.step({ line: L.swap2, msg: "nums[mid] = 2 → send it to the end. Swap with nums[high].", vars: { low: lo, mid: mid, high: hi }, visuals: view({ [mid]: "active", [hi]: "compare" }) });
                sw(mid, hi); hi--;
                t.step({ line: L.swap2, msg: "`high--`. **Don't** move `mid`: the value that just arrived from the end is unchecked.", vars: { low: lo, mid: mid, high: hi }, visuals: view({ [mid]: "compare" }) });
              }
            }
            t.step({ line: L.loop, tone: "good", msg: "`mid > high`: nothing unknown left. Sorted in one pass.", vars: { low: lo, mid: mid, high: hi }, visuals: view() });
            return t.frames;
          }
        }
      ]
    }
  });
})();
