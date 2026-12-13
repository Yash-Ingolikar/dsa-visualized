(function () {
  const brute = DSA.code(`
    int sumRange(int left, int right) {
        int s = 0;
        for (int i = left; i <= right; i++) s += nums[i];   //@add
        return s;                                           //@ret
    }
  `);
  const opt = DSA.code(`
    NumArray(int[] nums) {
        prefix = new int[nums.length + 1];
        for (int i = 0; i < nums.length; i++)
            prefix[i + 1] = prefix[i] + nums[i];      //@build
    }
    int sumRange(int left, int right) {
        return prefix[right + 1] - prefix[left];      //@query
    }
  `);
  function parseQueries(s) {
    const q = JSON.parse(s);
    if (!Array.isArray(q) || !q.every(function (p) { return Array.isArray(p) && p.length === 2 && p.every(Number.isInteger); })) throw new Error("queries must look like [[0,2],[2,5]]");
    return q;
  }

  DSA.register({
    id: "range-sum-query-immutable",
    number: 303,
    title: "Range Sum Query - Immutable",
    difficulty: "E",
    pattern: "prefix-sum",
    java: "java/src/prefixsum/P0303_RangeSumQueryImmutable.java",
    statement: "<p>Design <code>NumArray</code> that answers many queries <code>sumRange(left, right)</code> = sum of <code>nums[left..right]</code> inclusive. The array never changes.</p>",
    examples: [{ input: "nums = [-2,0,3,-5,2,-1]; sumRange(0,2), sumRange(2,5), sumRange(0,5)", output: "1, -1, -3" }],
    constraints: ["1 <= nums.length <= 10^4", "up to 10^4 queries"],
    cues: [
      "**Many range-sum queries** on an array that **doesn't change**: precompute prefix sums once.",
      "`sum(l..r) = prefix[r+1] − prefix[l]`: the sum up to r minus the sum before l.",
      "If the array changes between queries, you need a Fenwick tree / segment tree instead."
    ],
    thinking: [
      { title: "Brute force: loop each query", body: "O(n) per query. 10⁴ queries × 10⁴ elements = 10⁸ additions.", mode: "brute" },
      { title: "Reuse work across queries", body: "Every query adds up overlapping pieces. Compute running totals once: `prefix[i]` = sum of the first i numbers." },
      { title: "Subtract two prefixes", body: "Sum of `[l..r]` = (sum of first r+1) − (sum of first l) = `prefix[r+1] − prefix[l]`. O(1) per query.", mode: "optimal" }
    ],
    solutions: [
      { name: "Loop per query", time: "O(n) per query", space: "O(1)", note: "" },
      { name: "Prefix sums", time: "O(n) build, O(1) query", space: "O(n)", note: "**Optimal.**" }
    ],
    pitfalls: ["Use an array of length `n + 1` with `prefix[0] = 0`: no special case for `left = 0`.", "Watch off-by-one: it's `prefix[right + 1]`, not `prefix[right]`."],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[-2,0,3,-5,2,-1]" }, { name: "queries", type: "string", default: "[[0,2],[2,5],[0,5]]" }],
      validate: function (inp) {
        if (inp.nums.length < 1 || inp.nums.length > 12) return "Use 1 to 12 numbers.";
        let q; try { q = parseQueries(inp.queries); } catch (e) { return e.message; }
        if (q.length < 1 || q.length > 5) return "Use 1 to 5 queries.";
        if (q.some(function (p) { return p[0] < 0 || p[1] >= inp.nums.length || p[0] > p[1]; })) return "Each query needs 0 <= left <= right < length.";
        return null;
      },
      modes: [
        {
          id: "brute", name: "Loop per query · O(n) each", code: brute.code,
          run: function (inp) {
            const a = inp.nums, q = parseQueries(inp.queries), L = brute.L, t = DSA.trace();
            let adds = 0;
            q.forEach(function (p) {
              let s = 0;
              for (let i = p[0]; i <= p[1]; i++) {
                s += a[i]; adds++;
                t.step({ line: L.add, msg: "sumRange(" + p[0] + ", " + p[1] + "): add nums[" + i + "] = " + a[i] + " → " + s, vars: { additions: adds }, visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: { i: i }, ranges: [{ from: p[0], to: i, label: "sum " + s }] }] });
              }
              t.step({ line: L.ret, tone: "good", msg: "sumRange(" + p[0] + ", " + p[1] + ") = **" + s + "**", vars: { additions: adds }, visuals: [{ type: "array", id: "a", label: "nums", values: a, ranges: [{ from: p[0], to: p[1], cls: "good", label: "sum " + s }] }] });
            });
            t.step({ line: L.ret, tone: "good", msg: "Total additions: " + adds + ". Each query redid the work.", vars: { additions: adds }, visuals: [{ type: "array", id: "a", label: "nums", values: a }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Prefix sums · O(1) per query", code: opt.code,
          summary: "`prefix[i]` = sum of the first i numbers. Any range is one subtraction.",
          run: function (inp) {
            const a = inp.nums, q = parseQueries(inp.queries), L = opt.L, t = DSA.trace(), n = a.length;
            const pre = [0].concat(a.map(function () { return ""; }));
            t.step({ line: L.build, msg: "prefix[0] = 0 (sum of nothing).", visuals: [{ type: "array", id: "a", label: "nums", values: a }, { type: "array", id: "p", label: "prefix (length n + 1)", values: pre.slice(), marks: { 0: "active" } }] });
            for (let i = 0; i < n; i++) {
              pre[i + 1] = pre[i] + a[i];
              t.step({ line: L.build, msg: "prefix[" + (i + 1) + "] = prefix[" + i + "] + nums[" + i + "] = " + pre[i] + " + " + a[i] + " = " + pre[i + 1], vars: { i: i },
                visuals: [{ type: "array", id: "a", label: "nums", values: a, marks: { [i]: "active" }, ranges: [{ from: 0, to: i, label: "first " + (i + 1) }] }, { type: "array", id: "p", label: "prefix", values: pre.slice(), marks: { [i + 1]: "active" } }] });
            }
            q.forEach(function (p) {
              const s = pre[p[1] + 1] - pre[p[0]];
              t.step({ line: L.query, tone: "good", msg: "sumRange(" + p[0] + ", " + p[1] + ") = prefix[" + (p[1] + 1) + "] − prefix[" + p[0] + "] = " + pre[p[1] + 1] + " − " + pre[p[0]] + " = **" + s + "**", vars: { left: p[0], right: p[1] },
                visuals: [{ type: "array", id: "a", label: "nums", values: a, ranges: [{ from: p[0], to: p[1], cls: "good", label: "sum " + s }] }, { type: "array", id: "p", label: "prefix", values: pre.slice(), marks: { [p[1] + 1]: "active", [p[0]]: "active2" } }] });
            });
            return t.frames;
          }
        }
      ]
    }
  });
})();
