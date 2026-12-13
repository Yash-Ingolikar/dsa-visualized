(function () {
  const brute = DSA.code(`
    for (int i = 0; i < n; i++) {
        int sum = 0;
        for (int j = i; j < n; j++) {
            sum += nums[j];                                   //@add
            if (sum >= target) { best = Math.min(best, j - i + 1); break; }  //@hit
        }
    }
  `);
  const opt = DSA.code(`
    int left = 0, sum = 0, best = Integer.MAX_VALUE;
    for (int right = 0; right < n; right++) {      //@loop
        sum += nums[right];                        //@add
        while (sum >= target) {                    //@valid
            best = Math.min(best, right - left + 1);   //@best
            sum -= nums[left];                     //@shrink
            left++;
        }
    }
    return best == Integer.MAX_VALUE ? 0 : best;   //@ret
  `);

  DSA.register({
    id: "minimum-size-subarray-sum",
    number: 209,
    title: "Minimum Size Subarray Sum",
    difficulty: "M",
    pattern: "sliding-window",
    java: "java/src/slidingwindow/P0209_MinimumSizeSubarraySum.java",
    statement: "<p>Given <b>positive</b> integers <code>nums</code> and a positive <code>target</code>, return the minimal length of a contiguous subarray whose sum is <code>&gt;= target</code>, or <code>0</code> if none exists.</p>",
    examples: [
      { input: "target = 7, nums = [2,3,1,2,4,3]", output: "2", explain: "[4,3]." },
      { input: "target = 4, nums = [1,4,4]", output: "1" },
      { input: "target = 11, nums = [1,1,1,1,1,1,1,1]", output: "0" }
    ],
    constraints: ["1 <= target <= 10^9", "1 <= nums.length <= 10^5", "1 <= nums[i] <= 10^4"],
    cues: [
      "\"**Shortest** subarray with sum ≥ target\" + **all positive** numbers: sliding window, shrink while valid.",
      "Positive numbers make the window **monotonic**: adding grows the sum, removing shrinks it. (With negatives, use prefix sums + a deque instead.)",
      "Longest-window problems shrink while **invalid**; shortest-window problems shrink while **valid**."
    ],
    thinking: [
      { title: "Brute force: every start", body: "For each `i`, add elements until the sum reaches target. O(n²).", mode: "brute" },
      { title: "Reuse the previous window", body: "When the window `[left, right]` reaches target, the next start `left+1` doesn't need to begin from scratch: just subtract `nums[left]`." },
      { title: "Shrink while valid", body: "Grow `right`. While `sum >= target`, record the length and drop `nums[left]` to see if a shorter window still works. Each index enters and leaves once: O(n).", mode: "optimal" }
    ],
    solutions: [
      { name: "Every start", time: "O(n²)", space: "O(1)", note: "" },
      { name: "Prefix sums + binary search", time: "O(n log n)", space: "O(n)", note: "The follow-up." },
      { name: "Sliding window", time: "O(n)", space: "O(1)", note: "**Optimal.**" }
    ],
    pitfalls: ["Use `while`, not `if`, for the shrink: one new element can allow several removals.", "Return 0 when no window ever reached target."],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[2,3,1,2,4,3]" }, { name: "target", type: "int", default: "7" }],
      presets: [
        { label: "[1,4,4], 4", values: { nums: [1, 4, 4], target: 4 } },
        { label: "Impossible", values: { nums: [1, 1, 1, 1], target: 11 } },
        { label: "[1,2,3,4,5], 11", values: { nums: [1, 2, 3, 4, 5], target: 11 } }
      ],
      validate: function (inp) {
        if (inp.nums.length < 1 || inp.nums.length > 14) return "Use 1 to 14 numbers.";
        if (inp.nums.some(function (x) { return x < 1; })) return "All numbers must be positive (the window logic depends on it).";
        if (inp.target < 1) return "target must be positive.";
        return null;
      },
      modes: [
        {
          id: "brute", name: "Every start · O(n²)", code: brute.code,
          run: function (inp) {
            const a = inp.nums, T = inp.target, L = brute.L, t = DSA.trace(), n = a.length;
            let best = Infinity, bi = -1, adds = 0;
            for (let i = 0; i < n; i++) {
              let s = 0;
              for (let j = i; j < n; j++) {
                s += a[j]; adds++;
                const hit = s >= T;
                if (hit && j - i + 1 < best) { best = j - i + 1; bi = i; }
                t.step({ line: hit ? L.hit : L.add, tone: hit ? "good" : null, msg: "Start " + i + ", sum of [" + i + ".." + j + "] = " + s + (hit ? " ≥ " + T + ": length " + (j - i + 1) + "." : " < " + T + "."),
                  vars: { i: i, j: j, sum: s, best: best === Infinity ? "∞" : best, additions: adds },
                  visuals: [{ type: "array", id: "a", label: "nums", values: a, ranges: [{ from: i, to: j, cls: hit ? "good" : "", label: "sum " + s }] }] });
                if (hit) break;
              }
            }
            t.step({ line: L.hit, tone: "good", msg: "Answer **" + (best === Infinity ? 0 : best) + "** after " + adds + " additions.", vars: { additions: adds },
              visuals: [{ type: "array", id: "a", label: "nums", values: a, ranges: bi >= 0 ? [{ from: bi, to: bi + best - 1, cls: "good", label: "shortest" }] : [] }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Sliding window · O(n)", code: opt.code,
          summary: "Grow right until the sum is enough, then squeeze from the left as long as it stays enough.",
          run: function (inp) {
            const a = inp.nums, T = inp.target, L = opt.L, t = DSA.trace(), n = a.length;
            let l = 0, s = 0, best = Infinity, bl = -1;
            const view = function (r, cls, m) {
              return [{ type: "array", id: "a", label: "nums", values: a, pointers: { left: l, right: r }, marks: m || {}, ranges: l <= r ? [{ from: l, to: r, cls: cls || "", label: "sum " + s }] : [] }];
            };
            const bv = function () { return best === Infinity ? "∞" : best; };
            for (let r = 0; r < n; r++) {
              s += a[r];
              t.step({ line: L.add, msg: "Add " + a[r] + ". Window sum = " + s + (s >= T ? " ≥ " + T + "." : " < " + T + ", keep growing."), vars: { left: l, right: r, sum: s, best: bv() }, visuals: view(r, s >= T ? "good" : "", { [r]: "active" }) });
              while (s >= T) {
                const better = r - l + 1 < best;
                if (better) { best = r - l + 1; bl = l; }
                t.step({ line: L.best, tone: better ? "good" : null, msg: "Valid window of length " + (r - l + 1) + (better ? ": new shortest." : ".") + " Try dropping " + a[l] + " from the left.", vars: { left: l, right: r, sum: s, best: bv() }, visuals: view(r, "good", { [l]: "compare" }) });
                s -= a[l]; l++;
                t.step({ line: L.shrink, msg: "Sum is now " + s + (s >= T ? ", still enough." : ", not enough any more."), vars: { left: l, right: r, sum: s, best: bv() }, visuals: view(r, s >= T ? "good" : "warn") });
              }
            }
            t.step({ line: L.ret, tone: "good", msg: "Answer **" + (best === Infinity ? 0 : best) + "**.", vars: { best: best === Infinity ? 0 : best },
              visuals: [{ type: "array", id: "a", label: "nums", values: a, ranges: bl >= 0 ? [{ from: bl, to: bl + best - 1, cls: "good", label: "shortest" }] : [] }] });
            return t.frames;
          }
        }
      ]
    }
  });
})();
