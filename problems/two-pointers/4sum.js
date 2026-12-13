(function () {
  const opt = DSA.code(`
    Arrays.sort(nums);                                              //@sort
    for (int i = 0; i < n - 3; i++) {
        if (i > 0 && nums[i] == nums[i - 1]) continue;              //@dupI
        for (int j = i + 1; j < n - 2; j++) {
            if (j > i + 1 && nums[j] == nums[j - 1]) continue;      //@dupJ
            int left = j + 1, right = n - 1;                        //@init
            while (left < right) {
                long sum = (long) nums[i] + nums[j] + nums[left] + nums[right];  //@sum
                if (sum < target) left++;                           //@less
                else if (sum > target) right--;                     //@more
                else {
                    res.add(List.of(nums[i], nums[j], nums[left], nums[right]));  //@add
                    left++; right--;
                    while (left < right && nums[left] == nums[left - 1]) left++;  //@dupL
                }
            }
        }
    }
  `);
  const brute = DSA.code(`
    for (int a = 0; a < n; a++)
      for (int b = a + 1; b < n; b++)
        for (int c = b + 1; c < n; c++)
          for (int d = c + 1; d < n; d++)
            if ((long) nums[a] + nums[b] + nums[c] + nums[d] == target)   //@test
                set.add(List.of(nums[a], nums[b], nums[c], nums[d]));    //@add
  `);
  const fmt = function (q) { return "[" + q.join(", ") + "]"; };

  DSA.register({
    id: "4sum",
    number: 18,
    title: "4Sum",
    difficulty: "M",
    pattern: "two-pointers",
    java: "java/src/twopointers/P0018_FourSum.java",
    statement: "<p>Return all <b>unique</b> quadruplets <code>[nums[a], nums[b], nums[c], nums[d]]</code> with distinct indices whose sum equals <code>target</code>.</p>",
    examples: [
      { input: "nums = [1,0,-1,0,-2,2], target = 0", output: "[[-2,-1,1,2],[-2,0,0,2],[-1,0,0,1]]" },
      { input: "nums = [2,2,2,2,2], target = 8", output: "[[2,2,2,2]]" }
    ],
    constraints: ["1 <= nums.length <= 200", "-10^9 <= nums[i], target <= 10^9"],
    cues: [
      "k-Sum family: **fix k−2 numbers with loops**, finish with converging pointers.",
      "Values up to 10⁹: four of them **overflow int**. Use `long`.",
      "\"Unique\" again means **sort + skip equal neighbours** at every level."
    ],
    thinking: [
      { title: "Brute force: four loops", body: "O(n⁴) with a Set for duplicates. At n = 200 that's 1.6 billion checks.", mode: "brute" },
      { title: "Reuse 3Sum", body: "3Sum was: fix one, two-pointer the rest. 4Sum: fix **two** (`i`, `j`), two-pointer the rest. O(n³)." },
      { title: "Dedupe at every level", body: "Skip `i` equal to its previous, skip `j` equal to its previous (only when `j > i+1`), and skip duplicate `left` after a match.", mode: "optimal" },
      { title: "Generalise: k-Sum", body: "Write a recursive `kSum(start, k, target)` that loops one index and calls `kSum(k-1)`, bottoming out at the two-pointer Two Sum. The Java file has it." }
    ],
    solutions: [
      { name: "Four loops + Set", time: "O(n⁴)", space: "O(ans)", note: "" },
      { name: "Sort + 2 loops + two pointers", time: "O(n³)", space: "O(1) extra", note: "**Optimal** for interviews." },
      { name: "Recursive k-Sum", time: "O(n^(k−1))", space: "O(k) stack", note: "Best follow-up answer." }
    ],
    pitfalls: [
      "`int` overflow: `nums[i] + nums[j] + nums[l] + nums[r]` can exceed 2³¹. Cast to `long` first.",
      "The `j` duplicate check is `j > i + 1`, not `j > 0`."
    ],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[1,0,-1,0,-2,2]" }, { name: "target", type: "int", default: "0" }],
      presets: [
        { label: "[2,2,2,2,2] → 8", values: { nums: [2, 2, 2, 2, 2], target: 8 } },
        { label: "Mixed", values: { nums: [-3, -1, 0, 2, 4, 5], target: 2 } }
      ],
      validate: function (inp) { return inp.nums.length < 4 || inp.nums.length > 9 ? "Use 4 to 9 numbers." : null; },
      modes: [
        {
          id: "brute", name: "Four loops · O(n⁴)", code: brute.code,
          run: function (inp) {
            const a = inp.nums.slice().sort(function (x, y) { return x - y; }), T = inp.target, L = brute.L, t = DSA.trace(2000), n = a.length;
            const found = []; let tries = 0;
            for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) for (let r = q + 1; r < n; r++) for (let s = r + 1; s < n; s++) {
              tries++;
              const sum = a[p] + a[q] + a[r] + a[s];
              if (sum !== T) continue; // only show hits, otherwise there are too many frames
              const key = fmt([a[p], a[q], a[r], a[s]]);
              const dup = found.includes(key);
              if (!dup) found.push(key);
              t.step({ line: L.add, tone: dup ? null : "good", msg: "After " + tries + " checks: " + key + " sums to " + T + (dup ? ", but it's a duplicate." : ". Add it."), vars: { tries: tries },
                visuals: [{ type: "array", id: "a", label: "nums (sorted)", values: a, pointers: { a: p, b: q, c: r, d: s }, marks: { [p]: "good", [q]: "good", [r]: "good", [s]: "good" } },
                  { type: "list", id: "r", label: "set", items: found }] });
            }
            t.step({ line: L.test, tone: "good", msg: "Checked **" + tries + "** quadruplets (only hits were shown). Result: " + (found.join(" ") || "none"), vars: { tries: tries },
              visuals: [{ type: "array", id: "a", label: "nums (sorted)", values: a }, { type: "list", id: "r", label: "set", items: found, empty: "none" }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Sort + two loops + two pointers · O(n³)", code: opt.code,
          run: function (inp) {
            const a = inp.nums.slice().sort(function (x, y) { return x - y; }), T = inp.target, L = opt.L, t = DSA.trace(2000), n = a.length;
            const res = [];
            const view = function (ptr, m, rg, hl) {
              return [{ type: "array", id: "a", label: "nums (sorted)", values: a, pointers: ptr, marks: m || {}, ranges: rg ? [rg] : [] },
                { type: "list", id: "r", label: "result", items: res.map(function (x, k) { return { text: x, cls: k === hl ? "good" : "" }; }), empty: "empty" }];
            };
            t.step({ line: L.sort, msg: "Sort first.", visuals: view({}) });
            for (let i = 0; i < n - 3; i++) {
              if (i > 0 && a[i] === a[i - 1]) { t.step({ line: L.dupI, msg: "Same `i` value as before: skip.", vars: { i: i }, visuals: view({ i: i }, { [i]: "skip" }) }); continue; }
              for (let j = i + 1; j < n - 2; j++) {
                if (j > i + 1 && a[j] === a[j - 1]) { t.step({ line: L.dupJ, msg: "Same `j` value as before: skip.", vars: { i: i, j: j }, visuals: view({ i: i, j: j }, { [i]: "active", [j]: "skip" }) }); continue; }
                let l = j + 1, r = n - 1;
                const need = T - a[i] - a[j];
                const rg = { from: j + 1, to: n - 1, label: "Two Sum II, target " + need };
                t.step({ line: L.init, msg: "Fix " + a[i] + " and " + a[j] + ". Need two more summing to " + need + ".", vars: { i: i, j: j, left: l, right: r }, visuals: view({ i: i, j: j, left: l, right: r }, { [i]: "active", [j]: "active" }, rg) });
                while (l < r) {
                  const s = a[i] + a[j] + a[l] + a[r];
                  if (s < T) { t.step({ line: L.less, msg: "sum " + s + " < " + T + ": `left++`", vars: { i: i, j: j, left: l, right: r, sum: s }, visuals: view({ i: i, j: j, left: l, right: r }, { [i]: "active", [j]: "active", [l]: "bad" }, rg) }); l++; }
                  else if (s > T) { t.step({ line: L.more, msg: "sum " + s + " > " + T + ": `right--`", vars: { i: i, j: j, left: l, right: r, sum: s }, visuals: view({ i: i, j: j, left: l, right: r }, { [i]: "active", [j]: "active", [r]: "bad" }, rg) }); r--; }
                  else {
                    res.push(fmt([a[i], a[j], a[l], a[r]]));
                    t.step({ line: L.add, tone: "good", msg: "Match: " + res[res.length - 1], vars: { i: i, j: j, left: l, right: r, sum: s }, visuals: view({ i: i, j: j, left: l, right: r }, { [i]: "good", [j]: "good", [l]: "good", [r]: "good" }, rg, res.length - 1) });
                    l++; r--;
                    while (l < r && a[l] === a[l - 1]) { t.step({ line: L.dupL, msg: "Skip duplicate left value " + a[l] + ".", vars: { i: i, j: j, left: l, right: r }, visuals: view({ i: i, j: j, left: l, right: r }, { [l]: "skip" }, rg) }); l++; }
                  }
                }
              }
            }
            t.step({ line: L.sort, tone: "good", msg: "Done: " + (res.join(" ") || "no quadruplets") + ".", visuals: view({}) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
