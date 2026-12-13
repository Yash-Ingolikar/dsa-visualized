(function () {
  const brute = DSA.code(`
    for (int i = 0; i < n; i++)
      for (int j = i + 1; j < n; j++)
        for (int k = j + 1; k < n; k++)                   //@k
          if (nums[i] + nums[j] + nums[k] == 0) {         //@test
              List<Integer> t = sorted(nums[i], nums[j], nums[k]);
              seen.add(t);   // Set removes duplicates    //@add
          }
  `);
  const opt = DSA.code(`
    Arrays.sort(nums);                                      //@sort
    for (int i = 0; i < nums.length - 2; i++) {             //@outer
        if (nums[i] > 0) break;                             //@pos
        if (i > 0 && nums[i] == nums[i - 1]) continue;      //@dupI
        int left = i + 1, right = nums.length - 1;          //@init
        while (left < right) {
            int sum = nums[i] + nums[left] + nums[right];   //@sum
            if (sum < 0) left++;                            //@less
            else if (sum > 0) right--;                      //@more
            else {
                res.add(List.of(nums[i], nums[left], nums[right]));  //@add
                left++; right--;
                while (left < right && nums[left] == nums[left - 1]) left++;  //@dupL
            }
        }
    }
  `);
  const fmt = function (tr) { return "[" + tr.join(", ") + "]"; };

  DSA.register({
    id: "3sum",
    number: 15,
    title: "3Sum",
    difficulty: "M",
    pattern: "two-pointers",
    java: "java/src/twopointers/P0015_ThreeSum.java",
    statement: "<p>Given an integer array <code>nums</code>, return all triplets <code>[nums[i], nums[j], nums[k]]</code> with distinct indices such that the three numbers sum to <b>0</b>.</p><p>The answer must not contain <b>duplicate triplets</b>.</p>",
    examples: [
      { input: "nums = [-1,0,1,2,-1,-4]", output: "[[-1,-1,2],[-1,0,1]]" },
      { input: "nums = [0,1,1]", output: "[]" },
      { input: "nums = [0,0,0]", output: "[[0,0,0]]" }
    ],
    constraints: ["3 <= nums.length <= 3000", "-10^5 <= nums[i] <= 10^5"],
    cues: [
      "k-Sum: fix one number and the rest becomes **(k−1)-Sum**. 3Sum = loop + Two Sum.",
      "\"No duplicate triplets\": **sort** first, then skip equal neighbours instead of using a Set.",
      "Sorted + pair with target sum is **Two Sum II** (167): converging pointers."
    ],
    thinking: [
      { title: "Brute force: all triples", body: "Three loops, put each sorted triple in a Set to remove duplicates. O(n³): 4.5 billion operations at n = 3000.", mode: "brute" },
      { title: "Reduce to a problem you know", body: "Fix `nums[i]`. Now you need two numbers that sum to `-nums[i]`: that's Two Sum. Doing it with a HashSet gives O(n²)." },
      { title: "Sort, and Two Sum II takes over", body: "After sorting, run converging pointers on `nums[i+1..n-1]` with target `-nums[i]`. Sorting also makes duplicates adjacent." },
      { title: "Kill duplicates without a Set", body: "Skip `i` if `nums[i] == nums[i-1]`. After recording a triplet, move `left` past equal values. Bonus: stop when `nums[i] > 0`.", mode: "optimal" }
    ],
    solutions: [
      { name: "Three loops + Set", time: "O(n³)", space: "O(ans)", note: "TLE." },
      { name: "Fix i + HashSet Two Sum", time: "O(n²)", space: "O(n)", note: "Still needs a Set to dedupe." },
      { name: "Sort + two pointers", time: "O(n²)", space: "O(1) extra", note: "**Optimal** (you can't beat O(n²) in general)." }
    ],
    pitfalls: [
      "Forgetting to skip duplicates for **both** `i` and `left` gives repeated triplets.",
      "Skip duplicates for `i` by comparing with `nums[i-1]` (the previous), not `nums[i+1]`, or you'll miss `[-1,-1,2]`.",
      "After a match move **both** pointers; moving only one loops forever or repeats."
    ],
    followUps: ["3Sum Closest (16): track the best |sum − target|.", "4Sum (18): one more outer loop."],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[-1,0,1,2,-1,-4,-2,3]" }],
      presets: [
        { label: "LeetCode example", values: { nums: [-1, 0, 1, 2, -1, -4] } },
        { label: "[0,0,0,0]", values: { nums: [0, 0, 0, 0] } },
        { label: "No answer", values: { nums: [1, 2, -5, 9] } }
      ],
      validate: function (inp) { return inp.nums.length < 3 || inp.nums.length > 10 ? "Use 3 to 10 numbers (brute force is O(n³))." : null; },
      modes: [
        {
          id: "brute", name: "All triples · O(n³)", code: brute.code,
          summary: "Every triple is tested. Watch the counter.",
          run: function (inp) {
            const a = inp.nums, L = brute.L, t = DSA.trace(2000), n = a.length;
            const found = []; let tries = 0;
            for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
              tries++;
              const s = a[i] + a[j] + a[k];
              const tr = [a[i], a[j], a[k]].sort(function (x, y) { return x - y; });
              const key = fmt(tr);
              const hit = s === 0, dup = hit && found.includes(key);
              if (hit && !dup) found.push(key);
              t.step({ line: hit ? L.add : L.test, tone: hit && !dup ? "good" : null,
                msg: a[i] + " + " + a[j] + " + " + a[k] + " = " + s + (hit ? (dup ? ". Zero, but " + key + " is a duplicate: the Set drops it." : ". Zero! Add " + key + ".") : ""),
                vars: { i: i, j: j, k: k, tries: tries },
                visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: { i: i, j: j, k: k }, marks: { [i]: hit ? "good" : "active", [j]: hit ? "good" : "active", [k]: hit ? "good" : "active" } },
                  { type: "list", id: "r", label: "result set", items: found.map(function (f) { return { text: f, cls: f === key && hit && !dup ? "good" : "" }; }), empty: "no triplets yet" }] });
            }
            t.step({ line: L.k, tone: "good", msg: "Done after **" + tries + "** triples. Result: " + (found.length ? found.join(" ") : "none"), vars: { tries: tries },
              visuals: [{ type: "array", id: "a", label: "nums", values: a }, { type: "list", id: "r", label: "result set", items: found, empty: "none" }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Sort + two pointers · O(n²)", code: opt.code,
          summary: "For each fixed `i`, the blue box is a Two Sum II problem with target `-nums[i]`.",
          run: function (inp) {
            const L = opt.L, t = DSA.trace(1500);
            const items = inp.nums.map(function (v, k) { return { v: v, k: "e" + k }; });
            t.step({ line: L.sort, msg: "Before sorting.", visuals: [{ type: "array", id: "a", label: "nums", values: items.map(function (o) { return o.v; }), keys: items.map(function (o) { return o.k; }) }, { type: "list", id: "r", label: "result", items: [], empty: "empty" }] });
            items.sort(function (x, y) { return x.v - y.v; });
            const a = items.map(function (o) { return o.v; }), keys = items.map(function (o) { return o.k; }), n = a.length;
            const res = [];
            let steps = 0;
            const view = function (ptr, marks, range, hl) {
              return [{ type: "array", id: "a", label: "nums (sorted)", values: a, keys: keys, pointers: ptr, marks: marks || {}, ranges: range ? [range] : [] },
                { type: "list", id: "r", label: "result", items: res.map(function (r, q) { return { text: r, cls: q === hl ? "good" : "" }; }), empty: "empty" }];
            };
            t.step({ line: L.sort, msg: "Sort: equal numbers are now neighbours, and Two Sum II works on the rest.", visuals: view({}) });
            for (let i = 0; i < n - 2; i++) {
              if (a[i] > 0) {
                t.step({ line: L.pos, msg: "nums[i] = " + a[i] + " > 0: everything after is ≥ it, so no triple can sum to 0. **Stop early.**", vars: { i: i }, visuals: view({ i: i }, { [i]: "bad" }) });
                break;
              }
              if (i > 0 && a[i] === a[i - 1]) {
                t.step({ line: L.dupI, msg: "nums[" + i + "] = " + a[i] + " equals the previous first number. Its triplets were already found. Skip.", vars: { i: i }, visuals: view({ i: i }, { [i]: "skip", [i - 1]: "compare" }) });
                continue;
              }
              let l = i + 1, r = n - 1;
              const rg = function () { return { from: i + 1, to: n - 1, label: "Two Sum II, target " + (-a[i]) }; };
              const mk = function (extra) { const m = { [i]: "active" }; for (let q = i + 1; q < n; q++) if (q < l || q > r) m[q] = "dim"; return Object.assign(m, extra || {}); };
              t.step({ line: L.init, msg: "Fix nums[i] = " + a[i] + ". Need two numbers after it summing to " + (-a[i]) + ".", vars: { i: i, left: l, right: r }, visuals: view({ i: i, left: l, right: r }, mk(), rg()) });
              while (l < r) {
                steps++;
                const s = a[i] + a[l] + a[r];
                if (s < 0) {
                  t.step({ line: L.less, msg: a[i] + " + " + a[l] + " + " + a[r] + " = " + s + " < 0: need bigger, `left++`.", vars: { i: i, left: l, right: r, sum: s }, visuals: view({ i: i, left: l, right: r }, mk({ [l]: "bad", [r]: "active2" }), rg()) });
                  l++;
                } else if (s > 0) {
                  t.step({ line: L.more, msg: a[i] + " + " + a[l] + " + " + a[r] + " = " + s + " > 0: need smaller, `right--`.", vars: { i: i, left: l, right: r, sum: s }, visuals: view({ i: i, left: l, right: r }, mk({ [l]: "active2", [r]: "bad" }), rg()) });
                  r--;
                } else {
                  res.push(fmt([a[i], a[l], a[r]]));
                  t.step({ line: L.add, tone: "good", msg: a[i] + " + " + a[l] + " + " + a[r] + " = 0. Record " + res[res.length - 1] + ".", vars: { i: i, left: l, right: r, sum: 0 },
                    visuals: view({ i: i, left: l, right: r }, mk({ [i]: "good", [l]: "good", [r]: "good" }), rg(), res.length - 1) });
                  l++; r--;
                  while (l < r && a[l] === a[l - 1]) {
                    t.step({ line: L.dupL, msg: "nums[left] = " + a[l] + " repeats the value just used. Skip it to avoid a duplicate triplet.", vars: { i: i, left: l, right: r }, visuals: view({ i: i, left: l, right: r }, mk({ [l]: "skip" }), rg()) });
                    l++;
                  }
                }
              }
            }
            t.step({ line: L.outer, tone: "good", msg: "Done: " + (res.length ? res.join(" ") : "no triplets") + ". Inner steps: " + steps + ".", visuals: view({}) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
