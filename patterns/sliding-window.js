(function () {
  const fixed = DSA.code(`
    int sum = 0, best = Integer.MIN_VALUE;
    for (int right = 0; right < n; right++) {    //@loop
        sum += nums[right];                      //@in
        if (right >= k) sum -= nums[right - k];  //@out
        if (right >= k - 1) best = Math.max(best, sum);  //@best
    }
  `);

  DSA.registerPattern({
    id: "sliding-window",
    intro:
      "<p>A sliding window is two pointers that both move <b>right</b> and describe a contiguous range <code>[left, right]</code>. " +
      "Instead of recomputing each subarray from scratch (O(n²) or worse), you <b>update</b> the window's state as one element enters on the right and one leaves on the left.</p>" +
      "<p>Ask two questions: <b>what state do I keep</b> (sum, counts, set, deque) and <b>when is the window valid</b>? Then pick the template.</p>",
    cues: [
      "The question says **subarray** or **substring** (contiguous), not subsequence.",
      "**Longest / shortest / count of** subarrays that satisfy a rule.",
      "A **fixed size k** window: max sum, averages, anagrams of a pattern, max of each window.",
      "The rule can be **repaired by removing from the left** (sum too big, a repeated char, too many distinct values).",
      "Warning sign: with **negative numbers** and sum targets, windows stop being monotonic. Use prefix sums + HashMap instead (see Prefix Sum)."
    ],
    templates: [
      {
        name: "1. Fixed size k",
        when: "Add `nums[right]`, remove `nums[right - k]` once the window is full.",
        code: "for (int right = 0; right < n; right++) {\n    add(nums[right]);\n    if (right >= k) remove(nums[right - k]);\n    if (right >= k - 1) record(answer);\n}"
      },
      {
        name: "2. Longest valid window (shrink while INVALID)",
        when: "Longest substring without repeats, character replacement, at most k distinct.",
        code: "int left = 0, best = 0;\nfor (int right = 0; right < n; right++) {\n    add(s[right]);\n    while (/* window invalid */) {\n        remove(s[left]);\n        left++;\n    }\n    best = Math.max(best, right - left + 1);\n}"
      },
      {
        name: "3. Shortest valid window (shrink while VALID)",
        when: "Minimum size subarray sum, minimum window substring.",
        code: "int left = 0, best = Integer.MAX_VALUE;\nfor (int right = 0; right < n; right++) {\n    add(nums[right]);\n    while (/* window valid */) {\n        best = Math.min(best, right - left + 1);\n        remove(nums[left]);\n        left++;\n    }\n}"
      },
      {
        name: "4. Count subarrays with exactly K",
        when: "exactly(K) = atMost(K) − atMost(K − 1). Each atMost is template 2 adding `right - left + 1` per step.",
        code: "int atMost(int[] a, int k) {\n    int left = 0, count = 0;\n    for (int right = 0; right < a.length; right++) {\n        add(a[right]);\n        while (/* more than k */) { remove(a[left]); left++; }\n        count += right - left + 1; // subarrays ending at right\n    }\n    return count;\n}"
      }
    ],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[2,1,5,1,3,2,4]" }, { name: "k", type: "int", default: "3" }],
      validate: function (inp) { return inp.nums.length < 1 || inp.nums.length > 14 || inp.k < 1 || inp.k > inp.nums.length ? "Use up to 14 numbers and 1 ≤ k ≤ length." : null; },
      modes: [{
        id: "fixed", name: "Warm-up: max sum of a window of size k", code: fixed.code,
        summary: "One add and one remove per step, instead of re-adding k numbers.",
        run: function (inp) {
          const a = inp.nums, k = inp.k, L = fixed.L, t = DSA.trace(), n = a.length;
          let s = 0, best = -Infinity, bl = 0;
          for (let r = 0; r < n; r++) {
            s += a[r];
            const lo = Math.max(0, r - k + 1);
            t.step({ line: L.in, msg: a[r] + " enters on the right. sum = " + s + (r >= k ? " (before removing)" : ""), vars: { right: r, sum: s }, visuals: [{ type: "array", id: "a", values: a, marks: { [r]: "active" }, ranges: [{ from: Math.max(0, r - k), to: r, label: "sum " + s }] }] });
            if (r >= k) {
              s -= a[r - k];
              t.step({ line: L.out, msg: a[r - k] + " leaves on the left. sum = " + s, vars: { right: r, sum: s }, visuals: [{ type: "array", id: "a", values: a, marks: { [r - k]: "dim" }, ranges: [{ from: lo, to: r, label: "sum " + s }] }] });
            }
            if (r >= k - 1) {
              const better = s > best;
              if (better) { best = s; bl = lo; }
              t.step({ line: L.best, tone: better ? "good" : null, msg: "Window [" + lo + ".." + r + "] sum " + s + (better ? ": new best." : "."), vars: { right: r, sum: s, best: best }, visuals: [{ type: "array", id: "a", values: a, ranges: [{ from: lo, to: r, cls: better ? "good" : "", label: "sum " + s }] }] });
            }
          }
          t.step({ line: L.loop, tone: "good", msg: "Best window sum: **" + best + "**.", visuals: [{ type: "array", id: "a", values: a, ranges: [{ from: bl, to: bl + k - 1, cls: "good", label: "best" }] }] });
          return t.frames;
        }
      }]
    }
  });
})();
