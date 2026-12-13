(function () {
  const sortc = DSA.code(`
    Map<Integer, Integer> count = new HashMap<>();
    for (int x : nums) count.merge(x, 1, Integer::sum);   //@count
    List<Integer> keys = new ArrayList<>(count.keySet());
    keys.sort((a, b) -> count.get(b) - count.get(a));     //@sort
    return first k of keys;                               //@ret
  `);
  const opt = DSA.code(`
    for (int x : nums) count.merge(x, 1, Integer::sum);   //@count
    List<Integer>[] buckets = new List[n + 1];
    for (var e : count.entrySet())
        buckets[e.getValue()].add(e.getKey());            //@bucket
    for (int f = n; f >= 1 && idx < k; f--)               //@walk
        for (int v : buckets[f])
            if (idx < k) out[idx++] = v;                  //@take
  `);
  function countOf(a) { const c = new Map(); a.forEach(function (x) { c.set(x, (c.get(x) || 0) + 1); }); return c; }

  DSA.register({
    id: "top-k-frequent-elements",
    number: 347,
    title: "Top K Frequent Elements",
    difficulty: "M",
    pattern: "arrays-hashing",
    java: "java/src/arrayshashing/P0347_TopKFrequentElements.java",
    statement: "<p>Given <code>nums</code> and <code>k</code>, return the <code>k</code> most frequent elements in any order. Follow-up: do better than O(n log n).</p>",
    examples: [{ input: "nums = [1,1,1,2,2,3], k = 2", output: "[1,2]" }, { input: "nums = [1], k = 1", output: "[1]" }],
    constraints: ["1 <= nums.length <= 10^5", "1 <= k <= number of distinct values"],
    cues: [
      "\"Most frequent\": first **count** with a HashMap.",
      "\"Top k\": a **heap of size k** gives O(n log k).",
      "Frequencies are bounded by n: use them as **array indices** (bucket sort) for O(n)."
    ],
    thinking: [
      { title: "Count, then sort", body: "HashMap of value → count, sort the distinct values by count, take the first k. O(n log n).", mode: "sort" },
      { title: "Only k winners matter", body: "A min-heap of size k keeps the k best seen so far; evict the smallest when it grows past k. O(n log k)." },
      { title: "Frequencies are small integers", body: "A value can appear 1..n times. Make `buckets[f]` = list of values with frequency f. Walk from f = n down and collect k values. No comparison sort at all: O(n).", mode: "optimal" }
    ],
    solutions: [
      { name: "Count + sort", time: "O(n log n)", space: "O(n)", note: "" },
      { name: "Count + min-heap of size k", time: "O(n log k)", space: "O(n)", note: "Great when k ≪ n; works on streams." },
      { name: "Count + bucket sort", time: "O(n)", space: "O(n)", note: "**Optimal.**" }
    ],
    pitfalls: ["Bucket array size is `n + 1` (frequency n is possible).", "For the heap, it's a **min**-heap: you evict the least frequent."],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[4,4,5,5,5,6,7,7,7,7,1]" }, { name: "k", type: "int", default: "2" }],
      presets: [{ label: "LeetCode example", values: { nums: [1, 1, 1, 2, 2, 3], k: 2 } }],
      validate: function (inp) {
        if (inp.nums.length < 1 || inp.nums.length > 14) return "Use 1 to 14 numbers.";
        const d = new Set(inp.nums).size;
        if (inp.k < 1 || inp.k > d) return "k must be between 1 and the number of distinct values (" + d + ").";
        return null;
      },
      modes: [
        {
          id: "sort", name: "Count + sort · O(n log n)", code: sortc.code,
          run: function (inp) {
            const a = inp.nums, k = inp.k, L = sortc.L, t = DSA.trace();
            const c = new Map();
            a.forEach(function (x, i) {
              c.set(x, (c.get(x) || 0) + 1);
              t.step({ line: L.count, msg: "Count " + x + " → " + c.get(x) + ".", visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: { i: i }, marks: { [i]: "active" } }, { type: "map", id: "c", label: "count", entries: Array.from(c.entries()), marks: { [x]: "active" } }] });
            });
            const keys = Array.from(c.keys()).sort(function (x, y) { return c.get(y) - c.get(x); });
            t.step({ line: L.sort, msg: "Sort distinct values by count (descending): O(d log d).", visuals: [{ type: "array", id: "k", label: "values sorted by count", values: keys, marks: keys.map(function (_, i) { return i < k ? "good" : ""; }) }, { type: "map", id: "c", label: "count", entries: Array.from(c.entries()) }] });
            t.step({ line: L.ret, tone: "good", msg: "Top " + k + ": [" + keys.slice(0, k).join(", ") + "].", visuals: [{ type: "array", id: "k", label: "values sorted by count", values: keys, marks: keys.map(function (_, i) { return i < k ? "good" : "dim"; }) }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Bucket sort · O(n)", code: opt.code,
          summary: "Bucket index = frequency. Read buckets from the right.",
          run: function (inp) {
            const a = inp.nums, k = inp.k, L = opt.L, t = DSA.trace(), n = a.length;
            const c = countOf(a);
            t.step({ line: L.count, msg: "Count every value (one pass).", visuals: [{ type: "array", id: "a", label: "nums", values: a }, { type: "map", id: "c", label: "count", entries: Array.from(c.entries()) }] });
            const buckets = Array.from({ length: n + 1 }, function () { return []; });
            const bview = function (m, ptr) {
              return { type: "array", id: "b", label: "buckets[frequency] (index = how many times)", values: buckets.map(function (b) { return b.length ? b.join(",") : ""; }), marks: Object.assign(Object.fromEntries(buckets.map(function (b, i) { return [i, b.length ? "" : "empty"]; })), m || {}), pointers: ptr || {} };
            };
            c.forEach(function (f, v) {
              buckets[f].push(v);
              t.step({ line: L.bucket, msg: v + " appears " + f + " time(s) → put it in buckets[" + f + "].", visuals: [{ type: "map", id: "c", label: "count", entries: Array.from(c.entries()), marks: { [v]: "active" } }, bview({ [f]: "active" })] });
            });
            const out = [];
            for (let f = n; f >= 1 && out.length < k; f--) {
              if (!buckets[f].length) continue;
              buckets[f].forEach(function (v) { if (out.length < k) out.push(v); });
              t.step({ line: L.take, tone: out.length === k ? "good" : null, msg: "Bucket " + f + " → take " + buckets[f].join(", ") + ". Have " + out.length + "/" + k + ".", vars: { f: f },
                visuals: [{ type: "list", id: "o", label: "result", items: out.map(String) }, bview({ [f]: "good" }, { f: f })] });
            }
            t.step({ line: L.walk, tone: "good", msg: "Top " + k + ": [" + out.join(", ") + "], no sorting needed.", visuals: [{ type: "list", id: "o", label: "result", items: out.map(String) }, bview()] });
            return t.frames;
          }
        }
      ]
    }
  });
})();
