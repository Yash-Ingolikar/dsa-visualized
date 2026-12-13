(function () {
  const brute = DSA.code(`
    for (int i = 0; i < n; i++) {
        int balance = 0;
        for (int j = i; j < n; j++) {
            balance += nums[j] == 1 ? 1 : -1;                     //@add
            if (balance == 0) best = Math.max(best, j - i + 1);   //@hit
        }
    }
  `);
  const opt = DSA.code(`
    first.put(0, -1);                                  //@init
    for (int i = 0; i < n; i++) {
        balance += nums[i] == 1 ? 1 : -1;              //@bal
        Integer j = first.get(balance);
        if (j != null) best = Math.max(best, i - j);   //@hit
        else first.put(balance, i);                    //@put
    }
  `);

  DSA.register({
    id: "contiguous-array",
    number: 525,
    title: "Contiguous Array",
    difficulty: "M",
    pattern: "prefix-sum",
    java: "java/src/prefixsum/P0525_ContiguousArray.java",
    statement: "<p>Given a binary array <code>nums</code>, return the maximum length of a contiguous subarray with an <b>equal number of 0s and 1s</b>.</p>",
    examples: [{ input: "nums = [0,1]", output: "2" }, { input: "nums = [0,1,0]", output: "2" }, { input: "nums = [0,1,1,1,1,1,0,0,0]", output: "6" }],
    constraints: ["1 <= nums.length <= 10^5", "nums[i] is 0 or 1"],
    cues: [
      "\"Equal number of A and B\": map one to **+1** and the other to **−1**. Equal counts ⇔ sum 0.",
      "Sum 0 between i and j ⇔ **the same prefix sum at i and j**.",
      "**Longest** ⇒ remember the **first** index of each prefix sum."
    ],
    thinking: [
      { title: "Brute force", body: "Every subarray with a running +1/−1 balance: O(n²).", mode: "brute" },
      { title: "Turn counting into a sum", body: "Replace 0 with −1. A subarray with equal 0s and 1s has sum 0." },
      { title: "Equal prefix sums", body: "If the running balance is the same at index j and index i, then `nums[j+1..i]` sums to 0. To make it as long as possible, keep the **earliest** j for each balance. Seed balance 0 at index −1.", mode: "optimal" }
    ],
    solutions: [{ name: "All subarrays", time: "O(n²)", space: "O(1)", note: "" }, { name: "First index of each balance", time: "O(n)", space: "O(n)", note: "**Optimal.**" }],
    pitfalls: ["Only store a balance the **first** time you see it, never overwrite.", "Seed `first.put(0, -1)` so subarrays starting at index 0 count."],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[0,0,1,0,0,0,1,1]" }],
      presets: [{ label: "[0,1,0]", values: { nums: [0, 1, 0] } }, { label: "LeetCode 3", values: { nums: [0, 1, 1, 1, 1, 1, 0, 0, 0] } }],
      validate: function (inp) {
        if (inp.nums.length < 1 || inp.nums.length > 14) return "Use 1 to 14 values.";
        if (inp.nums.some(function (x) { return x !== 0 && x !== 1; })) return "Only 0 and 1.";
        return null;
      },
      modes: [
        {
          id: "brute", name: "All subarrays · O(n²)", code: brute.code,
          run: function (inp) {
            const a = inp.nums, L = brute.L, t = DSA.trace(), n = a.length;
            let best = 0, bi = -1;
            for (let i = 0; i < n; i++) {
              let b = 0;
              for (let j = i; j < n; j++) {
                b += a[j] === 1 ? 1 : -1;
                const hit = b === 0;
                if (hit && j - i + 1 > best) { best = j - i + 1; bi = i; }
                t.step({ line: hit ? L.hit : L.add, tone: hit ? "good" : null, msg: "[" + i + ".." + j + "] balance " + b + (hit ? ": equal 0s and 1s, length " + (j - i + 1) + "." : "."), vars: { i: i, j: j, balance: b, best: best },
                  visuals: [{ type: "array", id: "a", label: "nums", values: a, ranges: [{ from: i, to: j, cls: hit ? "good" : "", label: "bal " + b }] }] });
              }
            }
            t.step({ line: L.hit, tone: "good", msg: "Longest = **" + best + "**.", visuals: [{ type: "array", id: "a", label: "nums", values: a, ranges: bi >= 0 ? [{ from: bi, to: bi + best - 1, cls: "good", label: "longest" }] : [] }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "First index of each balance · O(n)", code: opt.code,
          summary: "The balance line goes +1 for a 1 and −1 for a 0. Same balance twice = balanced in between.",
          run: function (inp) {
            const a = inp.nums, L = opt.L, t = DSA.trace(), n = a.length;
            const first = new Map([[0, -1]]);
            let b = 0, best = 0, bi = -1;
            const bal = a.map(function () { return ""; });
            const view = function (i, rg, mk) {
              return [{ type: "array", id: "a", label: "nums", values: a, pointers: i >= 0 ? { i: i } : {}, marks: i >= 0 ? { [i]: "active" } : {}, ranges: rg || [] },
                { type: "array", id: "b", label: "balance after index (1 → +1, 0 → −1)", values: bal.slice(), marks: mk || {} },
                { type: "map", id: "m", label: "first index of each balance", entries: Array.from(first.entries()) }];
            };
            t.step({ line: L.init, msg: "Balance 0 happens \"before\" the array, at index −1.", vars: { balance: 0, best: 0 }, visuals: view(-1) });
            for (let i = 0; i < n; i++) {
              b += a[i] === 1 ? 1 : -1;
              bal[i] = b;
              if (first.has(b)) {
                const j = first.get(b);
                const len = i - j;
                const better = len > best;
                if (better) { best = len; bi = j + 1; }
                const mk = { [i]: "good" }; if (j >= 0) mk[j] = "good";
                t.step({ line: L.hit, tone: better ? "good" : null, msg: "Balance " + b + " was first seen at index " + j + ". So nums[" + (j + 1) + ".." + i + "] is balanced: length " + len + (better ? ", new best." : "."), vars: { i: i, balance: b, best: best },
                  visuals: view(i, [{ from: j + 1, to: i, cls: "good", label: "len " + len }], mk) });
              } else {
                first.set(b, i);
                t.step({ line: L.put, msg: "Balance " + b + " is new. Remember its first index: " + i + ".", vars: { i: i, balance: b, best: best }, visuals: view(i, [], { [i]: "active" }) });
              }
            }
            t.step({ line: L.hit, tone: "good", msg: "Longest balanced subarray: **" + best + "**.", vars: { best: best }, visuals: view(-1, bi >= 0 ? [{ from: bi, to: bi + best - 1, cls: "good", label: "longest" }] : []) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
