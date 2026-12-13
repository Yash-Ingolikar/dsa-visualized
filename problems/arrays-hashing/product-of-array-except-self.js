(function () {
  const brute = DSA.code(`
    for (int i = 0; i < n; i++) {
        int p = 1;
        for (int j = 0; j < n; j++)
            if (j != i) p *= nums[j];     //@mul
        out[i] = p;                       //@out
    }
  `);
  const opt = DSA.code(`
    out[0] = 1;
    for (int i = 1; i < n; i++)
        out[i] = out[i - 1] * nums[i - 1];   // product LEFT of i   //@pre
    int suffix = 1;
    for (int i = n - 1; i >= 0; i--) {
        out[i] *= suffix;                    // times product RIGHT of i   //@mul
        suffix *= nums[i];                   //@suf
    }
  `);

  DSA.register({
    id: "product-of-array-except-self",
    number: 238,
    title: "Product of Array Except Self",
    difficulty: "M",
    pattern: "arrays-hashing",
    java: "java/src/arrayshashing/P0238_ProductOfArrayExceptSelf.java",
    statement: "<p>Return <code>answer</code> where <code>answer[i]</code> is the product of every element of <code>nums</code> except <code>nums[i]</code>. Run in <b>O(n)</b> and <b>don't use division</b>.</p><p>Follow-up: O(1) extra space (the output array doesn't count).</p>",
    examples: [{ input: "nums = [1,2,3,4]", output: "[24,12,8,6]" }, { input: "nums = [-1,1,0,-3,3]", output: "[0,0,9,0,0]" }],
    constraints: ["2 <= nums.length <= 10^5", "-30 <= nums[i] <= 30"],
    cues: [
      "\"Everything except i\" = **everything left of i** combined with **everything right of i**.",
      "Left-of-i and right-of-i for every i: **prefix and suffix** passes.",
      "\"No division\" is there because total / nums[i] breaks on zeros."
    ],
    thinking: [
      { title: "Brute force", body: "For each i, multiply all the others: O(n²).", mode: "brute" },
      { title: "Why not total / nums[i]?", body: "Forbidden, and it fails with zeros. So build the answer from pieces instead." },
      { title: "Split around i", body: "`answer[i] = left[i] × right[i]`, where `left[i]` is the product of `nums[0..i-1]` and `right[i]` of `nums[i+1..n-1]`. Both are running products: O(n) each." },
      { title: "O(1) extra space", body: "Store `left` directly in the output array. Then walk from the right with a single `suffix` variable and multiply it in.", mode: "optimal" }
    ],
    solutions: [
      { name: "Brute force", time: "O(n²)", space: "O(1)", note: "" },
      { name: "Prefix + suffix arrays", time: "O(n)", space: "O(n)", note: "" },
      { name: "Prefix in output + running suffix", time: "O(n)", space: "O(1) extra", note: "**Optimal.**" }
    ],
    pitfalls: ["`left[0]` and `right[n-1]` are 1 (empty product).", "Update `out[i] *= suffix` **before** `suffix *= nums[i]`."],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[1,2,3,4,5]" }],
      presets: [{ label: "With a zero", values: { nums: [-1, 1, 0, -3, 3] } }, { label: "[2,3]", values: { nums: [2, 3] } }],
      validate: function (inp) {
        if (inp.nums.length < 2 || inp.nums.length > 10) return "Use 2 to 10 numbers.";
        if (inp.nums.some(function (x) { return Math.abs(x) > 9; })) return "Use values from -9 to 9 so products stay readable.";
        return null;
      },
      modes: [
        {
          id: "brute", name: "Brute force · O(n²)", code: brute.code,
          run: function (inp) {
            const a = inp.nums, L = brute.L, t = DSA.trace(), n = a.length;
            const out = a.map(function () { return ""; });
            let mults = 0;
            for (let i = 0; i < n; i++) {
              let p = 1;
              for (let j = 0; j < n; j++) if (j !== i) { p *= a[j]; mults++; }
              out[i] = p;
              const m = {}; for (let j = 0; j < n; j++) m[j] = j === i ? "dim" : "active";
              t.step({ line: L.out, msg: "out[" + i + "] = product of all but " + a[i] + " = " + p + " (" + (n - 1) + " multiplications).", vars: { i: i, multiplications: mults },
                visuals: [{ type: "array", id: "a", label: "nums", values: a, marks: m }, { type: "array", id: "o", label: "answer", values: out.slice(), marks: { [i]: "good" } }] });
            }
            t.step({ line: L.out, tone: "good", msg: "Done with " + mults + " multiplications. The same products were recomputed over and over.", vars: { multiplications: mults }, visuals: [{ type: "array", id: "a", label: "nums", values: a }, { type: "array", id: "o", label: "answer", values: out }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Prefix × suffix · O(n), O(1) extra", code: opt.code,
          summary: "Pass 1 writes the product of everything **left** of i. Pass 2 multiplies in everything **right** of i.",
          run: function (inp) {
            const a = inp.nums, L = opt.L, t = DSA.trace(), n = a.length;
            const out = a.map(function () { return ""; });
            out[0] = 1;
            t.step({ line: L.pre, msg: "Nothing is left of index 0, so out[0] = 1.", visuals: [{ type: "array", id: "a", label: "nums", values: a }, { type: "array", id: "o", label: "out (left products)", values: out.slice(), marks: { 0: "active" } }] });
            for (let i = 1; i < n; i++) {
              out[i] = out[i - 1] * a[i - 1];
              t.step({ line: L.pre, msg: "out[" + i + "] = out[" + (i - 1) + "] × nums[" + (i - 1) + "] = " + out[i - 1] + " × " + a[i - 1] + " = " + out[i] + "  (product of nums[0.." + (i - 1) + "])", vars: { i: i },
                visuals: [{ type: "array", id: "a", label: "nums", values: a, ranges: [{ from: 0, to: i - 1, label: "left of " + i }] }, { type: "array", id: "o", label: "out (left products)", values: out.slice(), marks: { [i]: "active" } }] });
            }
            let suf = 1;
            for (let i = n - 1; i >= 0; i--) {
              const before = out[i];
              out[i] *= suf;
              t.step({ line: L.mul, msg: "out[" + i + "] = " + before + " (left) × " + suf + " (right) = **" + out[i] + "**", vars: { i: i, suffix: suf },
                visuals: [{ type: "array", id: "a", label: "nums", values: a, marks: { [i]: "dim" }, ranges: i < n - 1 ? [{ from: i + 1, to: n - 1, cls: "warn", label: "right of " + i }] : [] }, { type: "array", id: "o", label: "out", values: out.slice(), marks: Object.fromEntries(out.map(function (_, j) { return [j, j > i ? "done" : j === i ? "good" : ""]; })) }] });
              suf *= a[i];
              t.step({ line: L.suf, msg: "suffix ×= " + a[i] + " → " + suf + ".", vars: { i: i, suffix: suf }, visuals: [{ type: "array", id: "a", label: "nums", values: a, ranges: [{ from: i, to: n - 1, cls: "warn", label: "suffix = " + suf }] }, { type: "array", id: "o", label: "out", values: out.slice(), marks: Object.fromEntries(out.map(function (_, j) { return [j, j >= i ? "done" : ""]; })) }] });
            }
            t.step({ line: L.suf, tone: "good", msg: "Answer [" + out.join(", ") + "] with two passes and one extra variable.", visuals: [{ type: "array", id: "a", label: "nums", values: a }, { type: "array", id: "o", label: "answer", values: out, marks: out.map(function () { return "good"; }) }] });
            return t.frames;
          }
        }
      ]
    }
  });
})();
