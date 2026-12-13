(function () {
  const brute = DSA.code(`
    for (int i = 0; i < n; i++) {
        int sum = 0;
        for (int j = i; j < n; j++) {
            sum += nums[j];                 //@add
            if (sum == k) count++;          //@hit
        }
    }
  `);
  const opt = DSA.code(`
    Map<Integer, Integer> seen = new HashMap<>();
    seen.put(0, 1);                                   //@init
    int prefix = 0, count = 0;
    for (int x : nums) {
        prefix += x;                                  //@pre
        count += seen.getOrDefault(prefix - k, 0);    //@look
        seen.merge(prefix, 1, Integer::sum);          //@put
    }
  `);

  DSA.register({
    id: "subarray-sum-equals-k",
    number: 560,
    title: "Subarray Sum Equals K",
    difficulty: "M",
    pattern: "prefix-sum",
    java: "java/src/prefixsum/P0560_SubarraySumEqualsK.java",
    statement: "<p>Return how many <b>contiguous</b> subarrays of <code>nums</code> sum to exactly <code>k</code>. Numbers can be negative.</p>",
    examples: [{ input: "nums = [1,1,1], k = 2", output: "2" }, { input: "nums = [1,2,3], k = 3", output: "2", explain: "[1,2] and [3]." }],
    constraints: ["1 <= nums.length <= 2 * 10^4", "-1000 <= nums[i] <= 1000"],
    cues: [
      "**Count subarrays with sum = k** and numbers can be **negative**: prefix sum + HashMap (sliding window fails with negatives).",
      "A subarray sum is a **difference of two prefix sums**. Looking for `prefix[j] − prefix[i] = k` means looking up `prefix[j] − k`.",
      "Same shape as Two Sum, but on prefix sums."
    ],
    thinking: [
      { title: "Brute force: every subarray", body: "Fix the start, extend the end with a running sum: O(n²).", mode: "brute" },
      { title: "Why not a sliding window?", body: "With negatives, adding an element can make the sum go down, so you can't decide when to shrink. The window idea breaks." },
      { title: "Rewrite with prefix sums", body: "Sum of `nums[i+1..j]` = `P[j] − P[i]`. We want it to equal k, so `P[i] = P[j] − k`. At each j, the number of subarrays ending at j is **how many earlier prefixes equal `P[j] − k`**." },
      { title: "Count prefixes in a HashMap", body: "Walk once, keep `prefix` and a map prefix → how many times seen. Start with `{0: 1}` for the empty prefix.", mode: "optimal" }
    ],
    solutions: [{ name: "All subarrays", time: "O(n²)", space: "O(1)", note: "" }, { name: "Prefix sum + HashMap", time: "O(n)", space: "O(n)", note: "**Optimal.**" }],
    pitfalls: ["Forgetting `seen.put(0, 1)` misses subarrays that start at index 0.", "Look up **before** inserting the current prefix (otherwise k = 0 counts empty subarrays)."],
    followUps: ["Continuous Subarray Sum (523): store prefix **mod k**.", "Contiguous Array (525): map 0 → −1, then look for equal prefixes."],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[3,4,7,2,-3,1,4,2]" }, { name: "k", type: "int", default: "7" }],
      presets: [{ label: "[1,1,1], 2", values: { nums: [1, 1, 1], k: 2 } }, { label: "[1,-1,0], 0", values: { nums: [1, -1, 0], k: 0 } }],
      validate: function (inp) { return inp.nums.length < 1 || inp.nums.length > 12 ? "Use 1 to 12 numbers." : null; },
      modes: [
        {
          id: "brute", name: "All subarrays · O(n²)", code: brute.code,
          run: function (inp) {
            const a = inp.nums, k = inp.k, L = brute.L, t = DSA.trace(), n = a.length, found = [];
            for (let i = 0; i < n; i++) {
              let s = 0;
              for (let j = i; j < n; j++) {
                s += a[j];
                const hit = s === k;
                if (hit) found.push("[" + i + ".." + j + "]");
                t.step({ line: hit ? L.hit : L.add, tone: hit ? "good" : null, msg: "sum(" + i + ".." + j + ") = " + s + (hit ? " = k. count = " + found.length : ""), vars: { i: i, j: j, sum: s, count: found.length },
                  visuals: [{ type: "array", id: "a", label: "nums", values: a, ranges: [{ from: i, to: j, cls: hit ? "good" : "", label: "sum " + s }] }, { type: "list", id: "f", label: "found", items: found, empty: "none yet" }] });
              }
            }
            t.step({ line: L.hit, tone: "good", msg: "count = **" + found.length + "**.", visuals: [{ type: "array", id: "a", label: "nums", values: a }, { type: "list", id: "f", label: "found", items: found, empty: "none" }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Prefix sum + HashMap · O(n)", code: opt.code,
          summary: "At each index: how many earlier prefixes equal `prefix − k`? Each one marks the start of a subarray ending here.",
          run: function (inp) {
            const a = inp.nums, k = inp.k, L = opt.L, t = DSA.trace(), n = a.length;
            const seen = new Map([[0, 1]]);
            const firstIdx = new Map([[0, [-1]]]);
            let p = 0, count = 0;
            const found = [];
            const mv = function (m) { return { type: "map", id: "m", label: "seen (prefix sum → times)", entries: Array.from(seen.entries()), marks: m || {} }; };
            t.step({ line: L.init, msg: "Seed the map with prefix 0 seen once (the empty prefix before index 0).", vars: { prefix: 0, count: 0 }, visuals: [{ type: "array", id: "a", label: "nums", values: a }, mv({ 0: "active" }), { type: "list", id: "f", label: "subarrays found", items: [], empty: "none yet" }] });
            for (let j = 0; j < n; j++) {
              p += a[j];
              const need = p - k;
              const c = seen.get(need) || 0;
              const starts = firstIdx.get(need) || [];
              starts.forEach(function (s) { found.push("[" + (s + 1) + ".." + j + "]"); });
              count += c;
              const rg = starts.map(function (s) { return { from: s + 1, to: j, cls: "good", label: "sum " + k }; });
              t.step({ line: L.look, tone: c ? "good" : null, msg: "prefix = " + p + ". Need an earlier prefix of " + p + " − " + k + " = **" + need + "**: seen " + c + " time(s)." + (c ? " +" + c + " subarray(s) ending at " + j + "." : ""),
                vars: { j: j, prefix: p, need: need, count: count },
                visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: { j: j }, marks: { [j]: "active" }, ranges: rg }, mv(c ? { [need]: "good" } : {}), { type: "list", id: "f", label: "subarrays found", items: found.slice(), empty: "none yet" }] });
              seen.set(p, (seen.get(p) || 0) + 1);
              if (!firstIdx.has(p)) firstIdx.set(p, []);
              firstIdx.get(p).push(j);
              t.step({ line: L.put, msg: "Record prefix " + p + " (now seen " + seen.get(p) + " time(s)).", vars: { j: j, prefix: p, count: count },
                visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: { j: j } }, mv({ [p]: "active" }), { type: "list", id: "f", label: "subarrays found", items: found.slice(), empty: "none yet" }] });
            }
            t.step({ line: L.put, tone: "good", msg: "count = **" + count + "** in one pass.", vars: { count: count }, visuals: [{ type: "array", id: "a", label: "nums", values: a }, mv(), { type: "list", id: "f", label: "subarrays found", items: found, empty: "none" }] });
            return t.frames;
          }
        }
      ]
    }
  });
})();
