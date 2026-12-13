(function () {
  const brute = DSA.code(`
    for (int j = 0; j < n; j++)
        nums1[m + j] = nums2[j];     //@copy
    Arrays.sort(nums1);              //@sort
  `);
  const opt = DSA.code(`
    int i = m - 1, j = n - 1, k = m + n - 1;   //@init
    while (j >= 0) {                           //@loop
        if (i >= 0 && nums1[i] > nums2[j])     //@cmp
            nums1[k--] = nums1[i--];           //@takeA
        else
            nums1[k--] = nums2[j--];           //@takeB
    }
  `);

  DSA.register({
    id: "merge-sorted-array",
    number: 88,
    title: "Merge Sorted Array",
    difficulty: "E",
    pattern: "two-pointers",
    java: "java/src/twopointers/P0088_MergeSortedArray.java",
    statement: "<p>Two sorted arrays <code>nums1</code> (with <code>m</code> real elements) and <code>nums2</code> (with <code>n</code>). <code>nums1</code> has length <code>m + n</code>; its last <code>n</code> slots are zeros reserved for the merge.</p><p>Merge <code>nums2</code> into <code>nums1</code> <b>in place</b> so <code>nums1</code> ends up sorted.</p>",
    examples: [
      { input: "nums1 = [1,2,3,0,0,0], m = 3, nums2 = [2,5,6], n = 3", output: "[1,2,2,3,5,6]" },
      { input: "nums1 = [0], m = 0, nums2 = [1], n = 1", output: "[1]" }
    ],
    constraints: ["nums1.length == m + n", "0 <= m, n <= 200"],
    cues: [
      "Two **sorted** inputs to combine: the merge step of merge sort, one pointer per input.",
      "The free space is at the **end** of nums1: merging from the front would overwrite values you haven't read. **Fill from the back** instead.",
      "\"Fill from the back\" is the same trick as Squares of a Sorted Array (977)."
    ],
    thinking: [
      { title: "Copy and sort", body: "Put nums2 into the empty tail and sort. O((m+n) log(m+n)). Ignores that both are sorted.", mode: "brute" },
      { title: "Classic merge from the front?", body: "Taking the smaller head each time works, but writing into nums1 from the front overwrites unread nums1 values. You'd need a copy of nums1 (O(m) space)." },
      { title: "Flip it: merge from the back", body: "The tail of nums1 is empty. Put the **largest** remaining value at the end, then the next largest, and so on. The write pointer `k` never passes the read pointer `i`, so nothing is lost." },
      { title: "Optimal: O(m + n), O(1) space", body: "Stop when nums2 is used up; whatever is left in nums1 is already in place.", mode: "optimal" }
    ],
    solutions: [
      { name: "Copy + sort", time: "O((m+n) log(m+n))", space: "O(1)", note: "" },
      { name: "Front merge with copy of nums1", time: "O(m+n)", space: "O(m)", note: "" },
      { name: "Back merge", time: "O(m+n)", space: "O(1)", note: "**Optimal.**" }
    ],
    pitfalls: [
      "Loop on `j >= 0` (nums2 remaining). When nums1 runs out first, you must still copy nums2's rest.",
      "Guard `i >= 0` before reading `nums1[i]`."
    ],
    visualize: {
      inputs: [
        { name: "nums1", type: "int[]", default: "[1,4,7]" },
        { name: "nums2", type: "int[]", default: "[2,3,8,9]" }
      ],
      presets: [
        { label: "LeetCode example", values: { nums1: [1, 2, 3], nums2: [2, 5, 6] } },
        { label: "nums1 empty", values: { nums1: [], nums2: [1, 3] } },
        { label: "nums2 all smaller", values: { nums1: [4, 5, 6], nums2: [1, 2, 3] } }
      ],
      validate: function (inp) {
        const s = function (a) { for (let i = 1; i < a.length; i++) if (a[i] < a[i - 1]) return false; return true; };
        if (!s(inp.nums1) || !s(inp.nums2)) return "Both arrays must be sorted.";
        if (inp.nums1.length + inp.nums2.length > 14 || !inp.nums2.length) return "nums2 needs at least one number, and keep the total to 14.";
        return null;
      },
      modes: [
        {
          id: "brute", name: "Copy + sort", code: brute.code,
          run: function (inp) {
            const L = brute.L, t = DSA.trace();
            const all = inp.nums1.concat(inp.nums2).map(function (v, i) { return { v: v, k: "k" + i }; });
            const m = inp.nums1.length;
            t.step({ line: L.copy, msg: "Copy nums2 into the empty tail of nums1.", visuals: [
              { type: "array", id: "a", label: "nums1", values: all.map(function (o) { return o.v; }), keys: all.map(function (o) { return o.k; }), marks: all.map(function (_, i) { return i >= m ? "active2" : ""; }) }] });
            const sorted = all.slice().sort(function (x, y) { return x.v - y.v; });
            t.step({ line: L.sort, tone: "good", msg: "Sort everything: O((m+n) log(m+n)).", visuals: [
              { type: "array", id: "a", label: "nums1", values: sorted.map(function (o) { return o.v; }), keys: sorted.map(function (o) { return o.k; }), marks: sorted.map(function () { return "done"; }) }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Merge from the back · O(1) space", code: opt.code,
          summary: "`k` writes from the end. It can never overtake `i`, so no unread value gets overwritten.",
          run: function (inp) {
            const L = opt.L, t = DSA.trace();
            const m = inp.nums1.length, n = inp.nums2.length;
            const a = inp.nums1.concat(inp.nums2.map(function () { return ""; }));
            const b = inp.nums2;
            let i = m - 1, j = n - 1, k = m + n - 1;
            const view = function (ma, mb) {
              const am = {}, bm = {};
              for (let x = k + 1; x < a.length; x++) am[x] = "done";
              for (let x = m; x <= k; x++) if (a[x] === "") am[x] = "empty";
              for (let x = j + 1; x < n; x++) bm[x] = "dim";
              const ap = { k: k }; if (i >= 0) ap.i = i;
              return [
                { type: "array", id: "a", label: "nums1", values: a.slice(), pointers: k >= 0 ? ap : {}, marks: Object.assign(am, ma || {}), pointerColors: { k: "#4ade80", i: "#ff7a59" } },
                { type: "array", id: "b", label: "nums2", values: b, pointers: j >= 0 ? { j: j } : {}, marks: Object.assign(bm, mb || {}), pointerColors: { j: "#4cc2ff" } }
              ];
            };
            t.step({ line: L.init, msg: "`i` = last real value of nums1, `j` = last of nums2, `k` = last slot.", vars: { i: i, j: j, k: k }, visuals: view() });
            while (j >= 0) {
              const takeA = i >= 0 && a[i] > b[j];
              t.step({ line: L.cmp, msg: i >= 0 ? "Compare nums1[i] = " + a[i] + " with nums2[j] = " + b[j] + ". Bigger goes to slot " + k + "." : "nums1 is used up; copy nums2[j] = " + b[j] + ".",
                vars: { i: i, j: j, k: k }, visuals: view(i >= 0 ? { [i]: takeA ? "active" : "compare" } : {}, { [j]: takeA ? "compare" : "active2" }) });
              if (takeA) { a[k] = a[i]; k--; i--; }
              else { a[k] = b[j]; k--; j--; }
              t.step({ line: takeA ? L.takeA : L.takeB, msg: "Wrote " + a[k + 1] + " into nums1[" + (k + 1) + "].", vars: { i: i, j: j, k: k }, visuals: view({ [k + 1]: "good" }) });
            }
            t.step({ tone: "good", line: L.loop, msg: "nums2 is used up. The rest of nums1 was already in place: [" + a.join(", ") + "]", vars: { i: i, j: j, k: k },
              visuals: [{ type: "array", id: "a", label: "nums1", values: a.slice(), marks: a.map(function () { return "done"; }) }, { type: "array", id: "b", label: "nums2", values: b, marks: b.map(function () { return "dim"; }) }] });
            return t.frames;
          }
        }
      ]
    }
  });
})();
