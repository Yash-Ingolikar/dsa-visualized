(function () {
  const brute = DSA.code(`
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (nums[i] == nums[j]) return true;   //@cmp
    return false;                                  //@no
  `);
  const opt = DSA.code(`
    Set<Integer> seen = new HashSet<>();
    for (int x : nums) {                 //@loop
        if (!seen.add(x)) return true;   //@add
    }
    return false;                        //@no
  `);

  DSA.register({
    id: "contains-duplicate",
    number: 217,
    title: "Contains Duplicate",
    difficulty: "E",
    pattern: "arrays-hashing",
    java: "java/src/arrayshashing/P0217_ContainsDuplicate.java",
    statement: "<p>Return <code>true</code> if any value appears at least twice in <code>nums</code>, otherwise <code>false</code>.</p>",
    examples: [
      { input: "nums = [1,2,3,1]", output: "true" },
      { input: "nums = [1,2,3,4]", output: "false" }
    ],
    constraints: ["1 <= nums.length <= 10^5", "-10^9 <= nums[i] <= 10^9"],
    cues: [
      "\"Have I seen this before?\" is the job of a **HashSet**: O(1) average lookup.",
      "Trading O(n) memory for going from O(n²) to O(n) is the core idea of this whole pattern."
    ],
    thinking: [
      { title: "Brute force: compare every pair", body: "O(n²) comparisons.", mode: "brute" },
      { title: "Sort", body: "After sorting, equal values sit next to each other: one pass. O(n log n)." },
      { title: "Remember what you've seen", body: "Walk once, keep a HashSet. If the current value is already in it, you found a duplicate. `Set.add` returns `false` in that case.", mode: "optimal" }
    ],
    solutions: [
      { name: "All pairs", time: "O(n²)", space: "O(1)", note: "" },
      { name: "Sort + neighbours", time: "O(n log n)", space: "O(1)*", note: "*Modifies the input unless you copy." },
      { name: "HashSet", time: "O(n)", space: "O(n)", note: "**Optimal** time." }
    ],
    pitfalls: ["Say the trade-off: if memory is tight, sorting is the O(1)-space answer."],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[3,8,1,5,9,2,8,4]" }],
      presets: [{ label: "[1,2,3,1]", values: { nums: [1, 2, 3, 1] } }, { label: "All distinct", values: { nums: [1, 2, 3, 4] } }],
      validate: function (inp) { return inp.nums.length < 1 || inp.nums.length > 12 ? "Use 1 to 12 numbers." : null; },
      modes: [
        {
          id: "brute", name: "All pairs · O(n²)", code: brute.code,
          run: function (inp) {
            const a = inp.nums, L = brute.L, t = DSA.trace(), n = a.length;
            let c = 0;
            for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
              c++;
              const eq = a[i] === a[j];
              t.step({ line: eq ? L.cmp : L.cmp, tone: eq ? "good" : null, msg: a[i] + (eq ? " == " : " ≠ ") + a[j] + (eq ? ": duplicate after **" + c + "** comparisons. Return true." : ""), vars: { i: i, j: j, comparisons: c },
                visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: { i: i, j: j }, marks: { [i]: eq ? "good" : "active", [j]: eq ? "good" : "compare" } }] });
              if (eq) return t.frames;
            }
            t.step({ line: L.no, tone: "bad", msg: "No duplicates (" + c + " comparisons).", vars: { comparisons: c }, visuals: [{ type: "array", id: "a", label: "nums", values: a }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "HashSet · O(n)", code: opt.code,
          run: function (inp) {
            const a = inp.nums, L = opt.L, t = DSA.trace(), seen = [];
            for (let i = 0; i < a.length; i++) {
              const dup = seen.includes(a[i]);
              if (!dup) seen.push(a[i]);
              const first = a.indexOf(a[i]);
              t.step({ line: L.add, tone: dup ? "good" : null, msg: dup ? a[i] + " is already in the set: **true**." : a[i] + " is new. Add it to the set (O(1)).", vars: { i: i, setSize: seen.length },
                visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: { i: i }, marks: Object.assign({ [i]: dup ? "good" : "active" }, dup ? { [first]: "good" } : {}) },
                  { type: "map", id: "s", label: "seen (HashSet)", entries: seen.map(function (v) { return [v]; }), marks: { [a[i]]: dup ? "good" : "active" } }] });
              if (dup) return t.frames;
            }
            t.step({ line: L.no, tone: "bad", msg: "Every value was new: **false**.", visuals: [{ type: "array", id: "a", label: "nums", values: a }, { type: "map", id: "s", label: "seen (HashSet)", entries: seen.map(function (v) { return [v]; }) }] });
            return t.frames;
          }
        }
      ]
    }
  });
})();
