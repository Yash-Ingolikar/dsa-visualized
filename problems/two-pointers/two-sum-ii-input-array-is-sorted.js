(function () {
  const brute = DSA.code(`
    for (int i = 0; i < n; i++) {              //@outer
        for (int j = i + 1; j < n; j++) {      //@inner
            if (numbers[i] + numbers[j] == target)   //@check
                return new int[]{i + 1, j + 1};      //@ret
        }
    }
    return new int[]{-1, -1};                  //@none
  `);

  const opt = DSA.code(`
    int left = 0, right = numbers.length - 1;  //@init
    while (left < right) {                     //@loop
        int sum = numbers[left] + numbers[right];  //@sum
        if (sum == target)                     //@eq
            return new int[]{left + 1, right + 1}; //@ret
        if (sum < target) left++;              //@less
        else right--;                          //@more
    }
    return new int[]{-1, -1};                  //@none
  `);

  function arr(nums, opts) {
    return Object.assign({ type: "array", id: "nums", label: "numbers (sorted)", values: nums }, opts);
  }

  DSA.register({
    id: "two-sum-ii-input-array-is-sorted",
    number: 167,
    title: "Two Sum II - Input Array Is Sorted",
    difficulty: "M",
    pattern: "two-pointers",
    java: "java/src/twopointers/P0167_TwoSumII.java",
    statement:
      "<p>You get an array <code>numbers</code> that is <b>sorted</b> in non-decreasing order and a <code>target</code>. " +
      "Find the two numbers that add up to <code>target</code> and return their positions <b>1-indexed</b> as <code>[index1, index2]</code> with <code>index1 &lt; index2</code>.</p>" +
      "<p>There is exactly one answer, you can't use the same element twice, and you must use only <b>constant extra space</b>.</p>",
    examples: [
      { input: "numbers = [2,7,11,15], target = 9", output: "[1,2]", explain: "2 + 7 = 9, at positions 1 and 2." },
      { input: "numbers = [2,3,4], target = 6", output: "[1,3]" },
      { input: "numbers = [-1,0], target = -1", output: "[1,2]" }
    ],
    constraints: ["2 <= numbers.length <= 3 * 10^4", "-1000 <= numbers[i] <= 1000", "numbers is sorted", "exactly one solution"],
    cues: [
      "The array is **sorted**: order gives you information for free.",
      "You need a **pair** with a given sum.",
      "**O(1) extra space** rules out the HashMap trick from Two Sum.",
      "Sorted + pair + target sum is the textbook signal for **two pointers from opposite ends**."
    ],
    thinking: [
      { title: "Brute force: try every pair", body: "Two nested loops check every `(i, j)`. It works but does about n²/2 checks, and it ignores the fact that the array is sorted.", mode: "brute" },
      { title: "What is the brute force wasting?", body: "Take the smallest and largest numbers. If `small + large < target`, then `small` plus **anything** is also too small, because `large` was the biggest partner it could get. So `small` can be thrown away in one step. Likewise if the sum is too big, `large` can go." },
      { title: "Key insight: each comparison eliminates one element", body: "Put `left` at the start and `right` at the end. Every step either finds the answer or removes one candidate, so at most n steps. Nothing that could be the answer is ever skipped." },
      { title: "Optimal: two pointers, O(n) time, O(1) space", body: "`while (left < right)`: compute the sum; equal, return; too small, `left++`; too big, `right--`.", mode: "optimal" }
    ],
    solutions: [
      { name: "Brute force", time: "O(n²)", space: "O(1)", note: "Every pair." },
      { name: "Binary search for complement", time: "O(n log n)", space: "O(1)", note: "For each i, binary search `target - numbers[i]`." },
      { name: "HashMap", time: "O(n)", space: "O(n)", note: "Fast, but breaks the constant-space rule." },
      { name: "Two pointers", time: "O(n)", space: "O(1)", note: "**Optimal.** Uses sortedness." }
    ],
    pitfalls: [
      "The answer is **1-indexed**: return `left + 1, right + 1`.",
      "Loop condition is `left < right`, not `<=`: you can't use one element twice.",
      "Explain **why** moving a pointer is safe. Interviewers want the elimination argument, not just the code."
    ],
    followUps: [
      "What if the array is not sorted? (Two Sum #1: HashMap, or sort with indices then two pointers.)",
      "What if you need all unique pairs? (Skip duplicates after a match, the core of 3Sum.)"
    ],
    visualize: {
      inputs: [
        { name: "numbers", type: "int[]", default: "[1,3,4,6,8,11,15]" },
        { name: "target", type: "int", default: "14" }
      ],
      presets: [
        { label: "LeetCode example", values: { numbers: [2, 7, 11, 15], target: 9 } },
        { label: "Answer at the ends", values: { numbers: [1, 2, 5, 9, 13], target: 14 } },
        { label: "Negatives", values: { numbers: [-8, -3, 0, 2, 7, 10], target: -1 } },
        { label: "Duplicates", values: { numbers: [1, 2, 3, 4, 4, 9, 56], target: 8 } }
      ],
      validate: function (inp) {
        const a = inp.numbers;
        if (a.length < 2 || a.length > 16) return "Use 2 to 16 numbers so the animation fits.";
        for (let i = 1; i < a.length; i++) if (a[i] < a[i - 1]) return "numbers must be sorted (this problem guarantees it).";
        return null;
      },
      modes: [
        {
          id: "brute", name: "Brute force · O(n²)", code: brute.code,
          summary: "Watch how many pairs get checked. Most of them could have been ruled out by the sorted order.",
          run: function (inp) {
            const a = inp.numbers, T = inp.target, L = brute.L, t = DSA.trace();
            let checks = 0;
            for (let i = 0; i < a.length; i++) {
              t.step({ line: L.outer, msg: "Fix `i = " + i + "` (value " + a[i] + ") and try every partner after it.", vars: { i: i, checks: checks },
                visuals: [arr(a, { pointers: { i: i }, marks: { [i]: "active" } })] });
              for (let j = i + 1; j < a.length; j++) {
                checks++;
                const s = a[i] + a[j];
                const hit = s === T;
                t.step({ line: hit ? L.ret : L.check, tone: hit ? "good" : null,
                  msg: a[i] + " + " + a[j] + " = " + s + (hit ? " = target. Found it after **" + checks + "** checks." : " ≠ " + T),
                  vars: { i: i, j: j, sum: s, target: T, checks: checks },
                  visuals: [arr(a, { pointers: { i: i, j: j }, marks: { [i]: hit ? "good" : "active", [j]: hit ? "good" : "compare" } }),
                    { type: "text", label: "result", value: hit ? "[" + (i + 1) + ", " + (j + 1) + "]" : "…", cls: hit ? "good big" : "" }] });
                if (hit) return t.frames;
              }
            }
            t.step({ line: L.none, tone: "bad", msg: "No pair adds up to " + T + " (" + checks + " checks).", vars: { checks: checks }, visuals: [arr(a, {})] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Two pointers · O(n)", code: opt.code,
          summary: "Grey cells are **eliminated**: they cannot be part of the answer. Each step removes one, so the loop runs at most n times.",
          run: function (inp) {
            const a = inp.numbers, T = inp.target, L = opt.L, t = DSA.trace();
            let l = 0, r = a.length - 1, checks = 0;
            const marks = function (extra) {
              const m = {};
              for (let k = 0; k < a.length; k++) if (k < l || k > r) m[k] = "dim";
              return Object.assign(m, extra);
            };
            const range = function () { return [{ from: l, to: r, label: "still possible" }]; };
            t.step({ line: L.init, msg: "Start with the smallest (`left`) and largest (`right`) numbers.", vars: { left: l, right: r, target: T },
              visuals: [arr(a, { pointers: { left: l, right: r }, marks: marks({ [l]: "active", [r]: "active2" }), ranges: range() })] });
            while (l < r) {
              const s = a[l] + a[r];
              checks++;
              t.step({ line: L.sum, msg: "sum = " + a[l] + " + " + a[r] + " = **" + s + "**", vars: { left: l, right: r, sum: s, target: T, checks: checks },
                visuals: [arr(a, { pointers: { left: l, right: r }, marks: marks({ [l]: "active", [r]: "active2" }), ranges: range() })] });
              if (s === T) {
                t.step({ line: L.ret, tone: "good", msg: "sum == target. Answer is **[" + (l + 1) + ", " + (r + 1) + "]** (1-indexed) after " + checks + " checks.",
                  vars: { left: l, right: r, sum: s, checks: checks },
                  visuals: [arr(a, { pointers: { left: l, right: r }, marks: marks({ [l]: "good", [r]: "good" }), ranges: [{ from: l, to: r, cls: "good", label: "found" }] }),
                    { type: "text", label: "result", value: "[" + (l + 1) + ", " + (r + 1) + "]", cls: "good big" }] });
                return t.frames;
              }
              if (s < T) {
                t.step({ line: L.less, msg: s + " < " + T + ": " + a[l] + " is too small even with the biggest partner " + a[r] + ", so it can't pair with anything. Drop it: `left++`.",
                  vars: { left: l, right: r, sum: s, checks: checks },
                  visuals: [arr(a, { pointers: { left: l, right: r }, marks: marks({ [l]: "bad", [r]: "active2" }), ranges: range() })] });
                l++;
              } else {
                t.step({ line: L.more, msg: s + " > " + T + ": " + a[r] + " is too big even with the smallest partner " + a[l] + ". Drop it: `right--`.",
                  vars: { left: l, right: r, sum: s, checks: checks },
                  visuals: [arr(a, { pointers: { left: l, right: r }, marks: marks({ [l]: "active", [r]: "bad" }), ranges: range() })] });
                r--;
              }
            }
            t.step({ line: L.none, tone: "bad", msg: "Pointers met: no pair sums to " + T + ".", vars: { left: l, right: r, checks: checks }, visuals: [arr(a, { marks: marks({}) })] });
            return t.frames;
          }
        }
      ]
    }
  });
})();
