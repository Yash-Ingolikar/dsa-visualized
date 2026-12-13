(function () {
  const sortc = DSA.code(`
    Arrays.sort(a);                                   //@sort
    for (int i = 1; i < a.length; i++) {
        if (a[i] == a[i - 1]) continue;               //@dup
        run = a[i] == a[i - 1] + 1 ? run + 1 : 1;     //@run
        best = Math.max(best, run);
    }
  `);
  const opt = DSA.code(`
    Set<Integer> set = new HashSet<>();
    for (int x : nums) set.add(x);                    //@build
    for (int x : set) {                               //@loop
        if (set.contains(x - 1)) continue;   // not a start   //@skip
        int len = 1;
        while (set.contains(x + len)) len++;          //@walk
        best = Math.max(best, len);                   //@best
    }
  `);

  DSA.register({
    id: "longest-consecutive-sequence",
    number: 128,
    title: "Longest Consecutive Sequence",
    difficulty: "M",
    pattern: "arrays-hashing",
    java: "java/src/arrayshashing/P0128_LongestConsecutiveSequence.java",
    statement: "<p>Given an <b>unsorted</b> array, return the length of the longest run of consecutive integers (like 1, 2, 3, 4). Must be <b>O(n)</b>.</p>",
    examples: [{ input: "nums = [100,4,200,1,3,2]", output: "4", explain: "1, 2, 3, 4." }, { input: "nums = [0,3,7,2,5,8,4,6,0,1]", output: "9" }],
    constraints: ["0 <= nums.length <= 10^5", "-10^9 <= nums[i] <= 10^9"],
    cues: [
      "Sorting solves it in O(n log n), but the problem demands **O(n)**: think HashSet.",
      "\"Does x+1 exist?\" is a membership question: **HashSet**.",
      "Avoid repeated work by only starting at the **beginning of a run** (x−1 absent)."
    ],
    thinking: [
      { title: "Sort and count runs", body: "Sort, then walk counting consecutive values (skip duplicates). O(n log n): correct but too slow for the requirement.", mode: "sort" },
      { title: "Set for O(1) lookups", body: "Put every number in a HashSet. From any x you can walk x+1, x+2, ... in O(1) per step." },
      { title: "But don't walk from the middle", body: "Walking from every x is O(n²) for one long run. Only walk from x when **x−1 is not in the set**: then x starts a run. Each number belongs to exactly one walk, so the total is O(n).", mode: "optimal" }
    ],
    solutions: [
      { name: "For each x, search x+1 linearly", time: "O(n³)", space: "O(1)", note: "" },
      { name: "Sort + count runs", time: "O(n log n)", space: "O(1)", note: "" },
      { name: "HashSet + run starts", time: "O(n)", space: "O(n)", note: "**Optimal.**" }
    ],
    pitfalls: ["Iterate over the **set**, not the array, so duplicates don't trigger repeat walks.", "Empty input returns 0."],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[100,4,200,1,3,2,101,5]" }],
      presets: [{ label: "LeetCode example", values: { nums: [100, 4, 200, 1, 3, 2] } }, { label: "With duplicates", values: { nums: [1, 2, 0, 1] } }],
      validate: function (inp) { return inp.nums.length < 1 || inp.nums.length > 12 ? "Use 1 to 12 numbers." : null; },
      modes: [
        {
          id: "sort", name: "Sort · O(n log n)", code: sortc.code,
          run: function (inp) {
            const L = sortc.L, t = DSA.trace();
            const a = inp.nums.slice().sort(function (x, y) { return x - y; });
            let best = 1, run = 1, rs = 0, bs = 0, be = 0;
            t.step({ line: L.sort, msg: "Sort: O(n log n).", vars: { run: 1, best: 1 }, visuals: [{ type: "array", id: "a", label: "sorted", values: a }] });
            for (let i = 1; i < a.length; i++) {
              if (a[i] === a[i - 1]) { t.step({ line: L.dup, msg: "Duplicate " + a[i] + ": skip.", vars: { run: run, best: best }, visuals: [{ type: "array", id: "a", label: "sorted", values: a, marks: { [i]: "skip" }, ranges: [{ from: rs, to: i - 1, label: "run " + run }] }] }); continue; }
              if (a[i] === a[i - 1] + 1) run++; else { run = 1; rs = i; }
              if (run > best) { best = run; bs = rs; be = i; }
              t.step({ line: L.run, msg: a[i] === a[i - 1] + 1 ? a[i] + " continues the run (length " + run + ")." : a[i] + " breaks the run. Start over at 1.", vars: { run: run, best: best },
                visuals: [{ type: "array", id: "a", label: "sorted", values: a, marks: { [i]: "active" }, ranges: [{ from: rs, to: i, cls: run === best ? "good" : "", label: "run " + run }] }] });
            }
            t.step({ line: L.run, tone: "good", msg: "Longest run: **" + best + "**.", visuals: [{ type: "array", id: "a", label: "sorted", values: a, ranges: [{ from: bs, to: be, cls: "good", label: "longest" }] }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "HashSet + run starts · O(n)", code: opt.code,
          summary: "Only numbers with no left neighbour start a walk. Count the total walk steps: never more than n.",
          run: function (inp) {
            const a = inp.nums, L = opt.L, t = DSA.trace();
            const set = Array.from(new Set(a));
            const has = function (v) { return set.indexOf(v) >= 0; };
            let best = 0, steps = 0, bestRun = [];
            const view = function (m, run) {
              return [{ type: "map", id: "s", label: "set", entries: set.map(function (v) { return [v]; }), marks: m || {} },
                { type: "list", id: "r", label: "current run", items: (run || []).map(String), empty: "—" }];
            };
            t.step({ line: L.build, msg: "Put every number in a HashSet (duplicates collapse).", visuals: view() });
            set.forEach(function (x) {
              if (has(x - 1)) {
                t.step({ line: L.skip, msg: x + ": " + (x - 1) + " is in the set, so " + x + " is in the middle of some run. Skip it.", vars: { x: x, best: best, walkSteps: steps }, visuals: view({ [x]: "skip", [x - 1]: "compare" }) });
                return;
              }
              const run = [x];
              t.step({ line: L.skip, msg: x + ": " + (x - 1) + " is not in the set. " + x + " **starts** a run. Walk up.", vars: { x: x, best: best, walkSteps: steps }, visuals: view({ [x]: "active" }, run) });
              let len = 1;
              while (has(x + len)) {
                steps++;
                run.push(x + len);
                const m = {}; run.forEach(function (v) { m[v] = "good"; });
                t.step({ line: L.walk, msg: (x + len) + " is in the set. Run length " + (len + 1) + ".", vars: { x: x, len: len + 1, best: best, walkSteps: steps }, visuals: view(m, run) });
                len++;
              }
              if (len > best) { best = len; bestRun = run.slice(); }
              t.step({ line: L.best, tone: len === best ? "good" : null, msg: (x + len) + " is missing. Run from " + x + " has length " + len + ". best = " + best + ".", vars: { x: x, best: best, walkSteps: steps }, visuals: view({}, run) });
            });
            t.step({ line: L.best, tone: "good", msg: "Longest consecutive sequence: **" + best + "** (" + bestRun.join(", ") + ").", vars: { best: best, walkSteps: steps }, visuals: view(Object.fromEntries(bestRun.map(function (v) { return [v, "good"]; })), bestRun) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
