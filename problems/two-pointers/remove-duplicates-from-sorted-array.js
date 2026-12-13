(function () {
  const brute = DSA.code(`
    Set<Integer> unique = new LinkedHashSet<>();
    for (int x : nums) unique.add(x);        //@add
    int k = 0;
    for (int x : unique) nums[k++] = x;      //@write
    return k;                                //@ret
  `);
  const opt = DSA.code(`
    int k = 1;                               //@init
    for (int i = 1; i < nums.length; i++) {  //@loop
        if (nums[i] != nums[k - 1]) {        //@test
            nums[k] = nums[i];               //@write
            k++;                             //@inc
        }
    }
    return k;                                //@ret
  `);

  DSA.register({
    id: "remove-duplicates-from-sorted-array",
    number: 26,
    title: "Remove Duplicates from Sorted Array",
    difficulty: "E",
    pattern: "two-pointers",
    java: "java/src/twopointers/P0026_RemoveDuplicatesFromSortedArray.java",
    statement: "<p>Given a <b>sorted</b> array <code>nums</code>, remove duplicates <b>in place</b> so each value appears once, keeping the order. Return <code>k</code>, the number of unique values. The first <code>k</code> slots must hold them; anything after doesn't matter.</p>",
    examples: [
      { input: "nums = [1,1,2]", output: "2, nums = [1,2,_]" },
      { input: "nums = [0,0,1,1,1,2,2,3,3,4]", output: "5, nums = [0,1,2,3,4,_,_,_,_,_]" }
    ],
    constraints: ["1 <= nums.length <= 3 * 10^4", "-100 <= nums[i] <= 100", "sorted non-decreasing"],
    cues: [
      "**Sorted** means duplicates sit next to each other.",
      "**In place** + \"keep the first k\" is the read/write (slow/fast) pointer pattern.",
      "You only need to compare with the **last value you kept**."
    ],
    thinking: [
      { title: "Use a set", body: "A `LinkedHashSet` keeps unique values in order; copy them back. O(n) extra space.", mode: "brute" },
      { title: "Sorted makes \"seen before\" cheap", body: "In a sorted array a value has been seen before **only if** it equals the previous kept value. No set needed." },
      { title: "Slow writes, fast reads", body: "`k` is where the next unique value goes. `i` scans. When `nums[i] != nums[k-1]`, write it at `k` and grow `k`." },
      { title: "Optimal: O(n) time, O(1) space", body: "One pass, every element is read once.", mode: "optimal" }
    ],
    solutions: [
      { name: "LinkedHashSet", time: "O(n)", space: "O(n)", note: "Ignores that the input is sorted." },
      { name: "Shift left on duplicate", time: "O(n²)", space: "O(1)", note: "Array deletion is expensive." },
      { name: "Slow / fast pointers", time: "O(n)", space: "O(1)", note: "**Optimal.**" }
    ],
    pitfalls: ["Start `k` at 1: the first element is always unique.", "Compare with `nums[k-1]` (last kept), not `nums[i-1]`. Both work here, but `k-1` generalises to \"allow at most 2 copies\" (problem 80)."],
    followUps: ["Remove Duplicates II (80): keep at most two copies: compare with `nums[k-2]`."],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[0,0,1,1,1,2,2,3,3,4]" }],
      presets: [
        { label: "[1,1,2]", values: { nums: [1, 1, 2] } },
        { label: "All same", values: { nums: [5, 5, 5, 5] } },
        { label: "Already unique", values: { nums: [1, 2, 3, 4] } }
      ],
      validate: function (inp) {
        const a = inp.nums;
        if (a.length < 1 || a.length > 16) return "Use 1 to 16 numbers.";
        for (let i = 1; i < a.length; i++) if (a[i] < a[i - 1]) return "nums must be sorted.";
        return null;
      },
      modes: [
        {
          id: "brute", name: "Set · O(n) space", code: brute.code,
          summary: "The set does the deduplication but costs memory, and it doesn't use the fact that the array is sorted.",
          run: function (inp) {
            const a = inp.nums.slice(), L = brute.L, t = DSA.trace();
            const set = [];
            a.forEach(function (x, i) {
              const dup = set.includes(x);
              if (!dup) set.push(x);
              t.step({ line: L.add, msg: dup ? x + " is already in the set." : "Add " + x + " to the set.", vars: { setSize: set.length },
                visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: { x: i }, marks: { [i]: dup ? "skip" : "active" } },
                  { type: "map", id: "s", label: "unique (LinkedHashSet, extra memory)", entries: set.map(function (v) { return [v]; }), marks: { [x]: dup ? "bad" : "good" } }] });
            });
            set.forEach(function (x, k) { a[k] = x; });
            t.step({ line: L.ret, tone: "good", msg: "Write the set back. k = **" + set.length + "**.", vars: { k: set.length },
              visuals: [{ type: "array", id: "a", label: "nums", values: a, marks: a.map(function (_, i) { return i < set.length ? "done" : "dim"; }) }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Slow / fast pointers · O(1)", code: opt.code,
          run: function (inp) {
            const a = inp.nums.slice(), L = opt.L, t = DSA.trace();
            let k = 1;
            const view = function (i, extra) {
              const m = {};
              for (let j = 0; j < k; j++) m[j] = "done";
              return [{ type: "array", id: "a", label: "nums", values: a.slice(), pointers: i < a.length ? { k: k, i: i } : { k: k }, marks: Object.assign(m, extra || {}),
                ranges: [{ from: 0, to: k - 1, cls: "good", label: "unique so far (k = " + k + ")" }] }];
            };
            t.step({ line: L.init, msg: "nums[0] is always kept, so `k = 1`.", vars: { k: k }, visuals: view(1) });
            for (let i = 1; i < a.length; i++) {
              const dup = a[i] === a[k - 1];
              t.step({ line: L.test, msg: "Compare nums[i] = " + a[i] + " with the last kept value nums[k-1] = " + a[k - 1] + (dup ? ": duplicate, skip." : ": new value!"),
                vars: { i: i, k: k }, visuals: view(i, { [i]: dup ? "skip" : "active", [k - 1]: "compare" }) });
              if (!dup) {
                a[k] = a[i];
                t.step({ line: L.write, msg: "Write " + a[i] + " into nums[" + k + "].", vars: { i: i, k: k }, visuals: view(i, { [k]: "good" }) });
                k++;
                t.step({ line: L.inc, msg: "`k++` → " + k, vars: { i: i, k: k }, visuals: view(i) });
              }
            }
            t.step({ line: L.ret, tone: "good", msg: "Return k = **" + k + "**. Slots after k don't matter.", vars: { k: k }, visuals: view(a.length, Object.fromEntries(a.map(function (_, j) { return [j, j < k ? "done" : "dim"]; }))) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
