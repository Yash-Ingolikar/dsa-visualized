(function () {
  const rev = DSA.code(`
    int left = 0, right = a.length - 1;   //@init
    while (left < right) {                //@loop
        int tmp = a[left];                //@swap
        a[left] = a[right];
        a[right] = tmp;
        left++;                           //@move
        right--;
    }
  `);

  DSA.registerPattern({
    id: "two-pointers",
    intro:
      "<p>A brute force over pairs is two nested loops: O(n²). Two pointers replace the inner loop with a single index that only ever moves <b>one way</b>. " +
      "Because neither pointer goes backwards, together they make at most 2n moves: <b>O(n)</b>.</p>" +
      "<p>The hard part is never the code. It's the <b>argument for why moving a pointer is safe</b>: every move must throw away only candidates that can't be the answer. Say that argument out loud in interviews.</p>",
    cues: [
      "The input is **sorted** (or you can sort it without losing what you need) and you look for a **pair / triplet** with a sum or difference.",
      "You compare things **symmetrically from both ends**: palindromes, reversing, containers.",
      "**In place** with **order preserved**: remove / move / dedupe elements (read pointer + write pointer).",
      "**Merge** two sorted arrays or lists.",
      "A nested-loop brute force where the inner index never needs to go back."
    ],
    templates: [
      {
        name: "1. Opposite ends (converging)",
        when: "Sorted pair sums, palindromes, container problems. Move the pointer whose side can't improve the answer.",
        code: "int left = 0, right = n - 1;\nwhile (left < right) {\n    if (/* found */) return ...;\n    if (/* need bigger */) left++;\n    else right--;\n}"
      },
      {
        name: "2. Same direction (read / write)",
        when: "Filter in place while keeping order: Move Zeroes, Remove Duplicates, Remove Element.",
        code: "int write = 0;\nfor (int read = 0; read < n; read++) {\n    if (/* nums[read] should be kept */) {\n        nums[write++] = nums[read];\n    }\n}\nreturn write; // length of the kept prefix"
      },
      {
        name: "3. Two inputs (merge)",
        when: "Two sorted arrays/lists. Fill from the back when merging into the array that has spare room.",
        code: "int i = 0, j = 0;\nwhile (i < a.length && j < b.length) {\n    if (a[i] <= b[j]) out.add(a[i++]);\n    else out.add(b[j++]);\n}\n// then copy whatever is left of a or b"
      },
      {
        name: "4. Fix one, two-pointer the rest",
        when: "3Sum / 4Sum: sort, loop the first index, run template 1 on the remainder. Skip duplicates.",
        code: "Arrays.sort(nums);\nfor (int i = 0; i < n - 2; i++) {\n    if (i > 0 && nums[i] == nums[i - 1]) continue; // skip dup\n    int l = i + 1, r = n - 1;\n    while (l < r) { /* template 1 */ }\n}"
      }
    ],
    visualize: {
      inputs: [{ name: "a", type: "int[]", default: "[1,2,3,4,5,6,7]" }],
      validate: function (inp) { return inp.a.length < 1 || inp.a.length > 14 ? "Use 1 to 14 numbers." : null; },
      modes: [{
        id: "reverse", name: "Warm-up: reverse an array in place", code: rev.code,
        summary: "The simplest converging two-pointer loop: n/2 swaps, O(1) extra space.",
        run: function (inp) {
          const L = rev.L, t = DSA.trace();
          const items = inp.a.map(function (v, i) { return { v: v, k: "k" + i }; });
          let l = 0, r = items.length - 1;
          const view = function (m) {
            const marks = {};
            for (let i = 0; i < items.length; i++) if (i < l || i > r) marks[i] = "done";
            return [{ type: "array", id: "a", label: "a", values: items.map(function (o) { return o.v; }), keys: items.map(function (o) { return o.k; }), pointers: l <= r ? { left: l, right: r } : {}, marks: Object.assign(marks, m || {}) }];
          };
          t.step({ line: L.init, msg: "One pointer at each end.", vars: { left: l, right: r }, visuals: view() });
          while (l < r) {
            t.step({ line: L.loop, msg: "`left < right`: swap a[" + l + "] and a[" + r + "].", vars: { left: l, right: r }, visuals: view({ [l]: "active", [r]: "active2" }) });
            const tmp = items[l]; items[l] = items[r]; items[r] = tmp;
            t.step({ line: L.swap, msg: "Swapped.", vars: { left: l, right: r }, visuals: view({ [l]: "good", [r]: "good" }) });
            l++; r--;
            t.step({ line: L.move, msg: "Move both pointers inwards.", vars: { left: l, right: r }, visuals: view() });
          }
          t.step({ tone: "good", line: L.loop, msg: "Pointers met or crossed: done.", vars: { left: l, right: r }, visuals: view() });
          return t.frames;
        }
      }]
    }
  });
})();
