(function () {
  const brute = DSA.code(`
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (nums[i] + nums[j] == target)     //@cmp
                return new int[]{i, j};          //@ret
  `);
  const opt = DSA.code(`
    Map<Integer, Integer> indexOf = new HashMap<>();
    for (int i = 0; i < n; i++) {                     //@loop
        int need = target - nums[i];                  //@need
        if (indexOf.containsKey(need))                //@look
            return new int[]{indexOf.get(need), i};   //@ret
        indexOf.put(nums[i], i);                      //@put
    }
  `);

  DSA.register({
    id: "two-sum",
    number: 1,
    title: "Two Sum",
    difficulty: "E",
    pattern: "arrays-hashing",
    java: "java/src/arrayshashing/P0001_TwoSum.java",
    statement: "<p>Return the <b>indices</b> of the two numbers in <code>nums</code> that add up to <code>target</code>. Exactly one answer exists; you can't use the same element twice.</p>",
    examples: [{ input: "nums = [2,7,11,15], target = 9", output: "[0,1]" }, { input: "nums = [3,2,4], target = 6", output: "[1,2]" }, { input: "nums = [3,3], target = 6", output: "[0,1]" }],
    constraints: ["2 <= nums.length <= 10^4", "-10^9 <= nums[i], target <= 10^9"],
    cues: [
      "\"Find a pair with sum X\" in an **unsorted** array and you need **indices**: HashMap of value → index.",
      "Rewrite the question: for each `x`, does `target − x` exist? That's a **lookup**, and lookups are what hashing is for.",
      "If the array were sorted, use two pointers instead (Two Sum II, 167)."
    ],
    thinking: [
      { title: "Brute force: all pairs", body: "O(n²).", mode: "brute" },
      { title: "Flip the question", body: "Instead of searching for a pair, fix the current number `x` and ask: have I already seen `target − x`? Searching an array for it is O(n), but a HashMap answers in O(1)." },
      { title: "One pass", body: "For each index `i`: check the map for `target − nums[i]`; if found, done. Otherwise store `nums[i] → i`. Checking **before** inserting stops you from pairing an element with itself.", mode: "optimal" }
    ],
    solutions: [
      { name: "All pairs", time: "O(n²)", space: "O(1)", note: "" },
      { name: "Sort indices + two pointers", time: "O(n log n)", space: "O(n)", note: "Need to keep original indices." },
      { name: "One-pass HashMap", time: "O(n)", space: "O(n)", note: "**Optimal.**" }
    ],
    pitfalls: ["Look up **before** you `put`. Otherwise `nums = [3,5]`, target 6, pairs the 3 with itself and returns `[0,0]`.", "Return indices, not values."],
    followUps: ["Sorted input with O(1) space: 167.", "All pairs / triplets: 3Sum (15)."],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[11,7,15,4,2,8]" }, { name: "target", type: "int", default: "10" }],
      presets: [{ label: "LeetCode example", values: { nums: [2, 7, 11, 15], target: 9 } }, { label: "[3,3], 6", values: { nums: [3, 3], target: 6 } }, { label: "[3,2,4], 6", values: { nums: [3, 2, 4], target: 6 } }],
      validate: function (inp) { return inp.nums.length < 2 || inp.nums.length > 12 ? "Use 2 to 12 numbers." : null; },
      modes: [
        {
          id: "brute", name: "All pairs · O(n²)", code: brute.code,
          run: function (inp) {
            const a = inp.nums, T = inp.target, L = brute.L, t = DSA.trace(), n = a.length;
            let c = 0;
            for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
              c++;
              const hit = a[i] + a[j] === T;
              t.step({ line: hit ? L.ret : L.cmp, tone: hit ? "good" : null, msg: a[i] + " + " + a[j] + " = " + (a[i] + a[j]) + (hit ? " = target. Answer [" + i + ", " + j + "] after " + c + " checks." : ""), vars: { i: i, j: j, checks: c },
                visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: { i: i, j: j }, marks: { [i]: hit ? "good" : "active", [j]: hit ? "good" : "compare" } }] });
              if (hit) return t.frames;
            }
            t.step({ line: L.cmp, tone: "bad", msg: "No pair found.", visuals: [{ type: "array", id: "a", label: "nums", values: a }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "One-pass HashMap · O(n)", code: opt.code,
          summary: "The map remembers every number already passed, so the partner lookup is O(1).",
          run: function (inp) {
            const a = inp.nums, T = inp.target, L = opt.L, t = DSA.trace(), n = a.length;
            const map = [];
            const mv = function (m) { return { type: "map", id: "m", label: "indexOf (value → index)", entries: map.slice(), marks: m || {} }; };
            for (let i = 0; i < n; i++) {
              const need = T - a[i];
              const found = map.find(function (e) { return e[0] === need; });
              t.step({ line: L.need, msg: "At index " + i + " (" + a[i] + "). Partner needed: " + T + " − " + a[i] + " = **" + need + "**.", vars: { i: i, need: need }, visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: { i: i }, marks: { [i]: "active" } }, mv()] });
              if (found) {
                t.step({ line: L.ret, tone: "good", msg: need + " is in the map at index " + found[1] + ". Answer **[" + found[1] + ", " + i + "]**.", vars: { i: i, need: need },
                  visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: { i: i }, marks: { [i]: "good", [found[1]]: "good" } }, mv({ [need]: "good" })] });
                return t.frames;
              }
              map.push([a[i], i]);
              t.step({ line: L.put, msg: need + " not seen yet. Store " + a[i] + " → " + i + " for later numbers.", vars: { i: i, need: need }, visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: { i: i }, marks: { [i]: "done" } }, mv({ [a[i]]: "active" })] });
            }
            t.step({ line: L.loop, tone: "bad", msg: "No pair found.", visuals: [{ type: "array", id: "a", label: "nums", values: a }, mv()] });
            return t.frames;
          }
        }
      ]
    }
  });
})();
