(function () {
  const brute = DSA.code(`
    int[] copy = new int[nums.length];
    int k = 0;
    for (int x : nums)                      //@loop
        if (x != 0) copy[k++] = x;          //@copy
    System.arraycopy(copy, 0, nums, 0, nums.length);  //@back
  `);
  const opt = DSA.code(`
    int write = 0;                                    //@init
    for (int read = 0; read < nums.length; read++) {  //@loop
        if (nums[read] != 0) {                        //@test
            int tmp = nums[write];                    //@swap
            nums[write] = nums[read];
            nums[read] = tmp;
            write++;                                  //@inc
        }
    }
  `);

  DSA.register({
    id: "move-zeroes",
    number: 283,
    title: "Move Zeroes",
    difficulty: "E",
    pattern: "two-pointers",
    java: "java/src/twopointers/P0283_MoveZeroes.java",
    statement: "<p>Given an integer array <code>nums</code>, move all <code>0</code>s to the end while keeping the <b>relative order</b> of the non-zero elements.</p><p>Do it <b>in place</b>, without making a copy of the array.</p>",
    examples: [
      { input: "nums = [0,1,0,3,12]", output: "[1,3,12,0,0]" },
      { input: "nums = [0]", output: "[0]" }
    ],
    constraints: ["1 <= nums.length <= 10^4", "-2^31 <= nums[i] <= 2^31 - 1"],
    cues: [
      "**In place** + **keep relative order** + \"move some elements to one side\" means a **read pointer** and a **write pointer** moving the same direction.",
      "Same family: Remove Duplicates (26), Remove Element (27), partition steps in quicksort."
    ],
    thinking: [
      { title: "With extra memory it's trivial", body: "Copy non-zeros into a new array in order; the rest is zeros. O(n) time but O(n) memory, and the problem says no copy.", mode: "brute" },
      { title: "Think of the answer's shape", body: "The result is `[all non-zeros in order][all zeros]`. So you only need to know **where the next non-zero should go**. Call that index `write`." },
      { title: "Read everything, write only keepers", body: "`read` scans every element. When `nums[read]` is non-zero, it belongs at `write`: swap it there and advance `write`. Zeros get pushed back automatically by the swaps." },
      { title: "Optimal: one pass, O(1) space", body: "Invariant: `nums[0..write-1]` are the non-zeros seen so far, `nums[write..read-1]` are zeros.", mode: "optimal" }
    ],
    solutions: [
      { name: "Copy into new array", time: "O(n)", space: "O(n)", note: "Not allowed (copy)." },
      { name: "Bubble each zero right", time: "O(n²)", space: "O(1)", note: "In place but slow." },
      { name: "Write non-zeros, then fill zeros", time: "O(n)", space: "O(1)", note: "Two passes, very clear." },
      { name: "Read/write swap", time: "O(n)", space: "O(1)", note: "**Optimal**, one pass, minimal writes." }
    ],
    pitfalls: [
      "Don't remove from the array while iterating (ArrayList-style removal is O(n) each).",
      "Swapping when `read == write` is harmless; you can skip it with `if (read != write)` to save writes."
    ],
    followUps: ["Move all zeros to the **front** instead? (Scan from the right.)", "Remove Element (27): same pattern with any value."],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[0,1,0,3,12,0,7]" }],
      presets: [
        { label: "LeetCode example", values: { nums: [0, 1, 0, 3, 12] } },
        { label: "No zeros", values: { nums: [4, 2, 9] } },
        { label: "Zeros first", values: { nums: [0, 0, 0, 5, 6] } }
      ],
      validate: function (inp) { return inp.nums.length < 1 || inp.nums.length > 14 ? "Use 1 to 14 numbers." : null; },
      modes: [
        {
          id: "brute", name: "Copy · O(n) space", code: brute.code,
          summary: "It works, but the second array is exactly what the problem forbids.",
          run: function (inp) {
            const a = inp.nums, L = brute.L, t = DSA.trace();
            const copy = a.map(function () { return 0; });
            let k = 0;
            a.forEach(function (x, i) {
              if (x !== 0) copy[k++] = x;
              t.step({ line: x !== 0 ? L.copy : L.loop, msg: x !== 0 ? "Copy " + x + " into `copy[" + (k - 1) + "]`." : "Zero: skip it (the copy is already 0 there).",
                vars: { k: k },
                visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: { x: i }, marks: { [i]: x ? "active" : "skip" } },
                  { type: "array", id: "c", label: "copy (extra O(n) memory)", values: copy.slice(), pointers: { k: k }, marks: x ? { [k - 1]: "good" } : {} }] });
            });
            t.step({ line: L.back, tone: "good", msg: "Copy everything back into `nums`.", vars: { k: k },
              visuals: [{ type: "array", id: "a", label: "nums", values: copy.slice(), marks: copy.map(function (v) { return v ? "done" : ""; }) }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Read/write pointers · O(1) space", code: opt.code,
          summary: "Watch the numbers physically swap. Green = final non-zero prefix, the zeros drift right on their own.",
          run: function (inp) {
            const L = opt.L, t = DSA.trace();
            const items = inp.nums.map(function (v, i) { return { v: v, k: "e" + i }; });
            let w = 0;
            const view = function (r, extra) {
              const marks = {};
              for (let i = 0; i < w; i++) marks[i] = "done";
              for (let i = w; i < r; i++) marks[i] = "skip";
              return [{ type: "array", id: "a", label: "nums", values: items.map(function (o) { return o.v; }), keys: items.map(function (o) { return o.k; }),
                pointers: r < items.length ? { write: w, read: r } : { write: w }, marks: Object.assign(marks, extra || {}),
                ranges: w > 0 ? [{ from: 0, to: w - 1, cls: "good", label: "non-zeros, in order" }] : [] }];
            };
            t.step({ line: L.init, msg: "`write = 0`: the next non-zero will go to index 0.", vars: { write: w }, visuals: view(0) });
            for (let r = 0; r < items.length; r++) {
              const v = items[r].v;
              if (v === 0) {
                t.step({ line: L.test, msg: "nums[" + r + "] is 0: leave it, just move `read` on.", vars: { read: r, write: w }, visuals: view(r, { [r]: "compare" }) });
                continue;
              }
              t.step({ line: L.test, msg: "nums[" + r + "] = " + v + " is non-zero. It belongs at index `write = " + w + "`.", vars: { read: r, write: w }, visuals: view(r, { [r]: "active", [w]: "active2" }) });
              if (r !== w) {
                const tmp = items[w]; items[w] = items[r]; items[r] = tmp;
                t.step({ line: L.swap, msg: "Swap nums[" + w + "] and nums[" + r + "]: " + v + " moves left, the 0 moves right.", vars: { read: r, write: w }, visuals: view(r, { [w]: "good" }) });
              } else {
                t.step({ line: L.swap, msg: "`read == write`, the swap is a no-op: " + v + " is already in place.", vars: { read: r, write: w }, visuals: view(r, { [w]: "good" }) });
              }
              w++;
              t.step({ line: L.inc, msg: "`write++` → " + w + ".", vars: { read: r, write: w }, visuals: view(r + 1) });
            }
            t.step({ tone: "good", line: L.loop, msg: "Done in one pass. Result: [" + items.map(function (o) { return o.v; }).join(", ") + "]", vars: { write: w }, visuals: view(items.length) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
