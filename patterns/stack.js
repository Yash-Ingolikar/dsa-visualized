(function () {
  DSA.registerPattern({
    id: "stack",
    intro:
      "<p>A stack is <b>last in, first out</b>. Use it whenever the thing you must deal with next is the <b>most recent unfinished</b> thing: an open bracket, a paused sub-expression, a day still waiting for a warmer one.</p>" +
      "<p>The <b>monotonic stack</b> is the interview favourite: keep the stack sorted (increasing or decreasing). When a new element breaks the order, everything you pop has just found its <b>next greater / next smaller</b> element. Each index is pushed and popped once, so it is O(n) even with the inner <code>while</code>.</p>" +
      "<p>In Java use <code>ArrayDeque</code> (<code>push</code>, <code>pop</code>, <code>peek</code>), not the old synchronized <code>Stack</code> class.</p>",
    cues: [
      "**Matching / nesting**: brackets, tags, decode `k[...]`, simplify path, undo.",
      "**Evaluate** an expression or process operators in order (RPN, calculators).",
      "\"**Next greater / smaller** element\", \"how many days until\", \"span\": monotonic stack.",
      "For each bar, how far can it **extend left/right** (histogram, maximal rectangle): previous/next smaller via monotonic stack.",
      "Things that **can't overtake** each other (cars, asteroids): process in order and merge with the top."
    ],
    templates: [
      { name: "1. Matching pairs", when: "Brackets and other nesting.", code: "Deque<Character> st = new ArrayDeque<>();\nfor (char c : s.toCharArray()) {\n    if (isOpen(c)) st.push(c);\n    else if (st.isEmpty() || st.pop() != partner(c)) return false;\n}\nreturn st.isEmpty();" },
      { name: "2. Next greater element (monotonic decreasing)", when: "Daily temperatures, next greater I/II, stock span.", code: "int[] ans = new int[n];            // default: none found\nDeque<Integer> st = new ArrayDeque<>(); // indices\nfor (int i = 0; i < n; i++) {\n    while (!st.isEmpty() && a[i] > a[st.peek()]) {\n        int j = st.pop();\n        ans[j] = i;                // i is j's next greater\n    }\n    st.push(i);\n}" },
      { name: "3. Previous + next smaller (monotonic increasing)", when: "Largest rectangle, sum of subarray minimums.", code: "for (int i = 0; i <= n; i++) {\n    int cur = (i == n) ? 0 : a[i];   // sentinel flushes the stack\n    while (!st.isEmpty() && cur < a[st.peek()]) {\n        int k = st.pop();\n        int left = st.isEmpty() ? -1 : st.peek();\n        // a[k] is the minimum of (left, i): width = i - left - 1\n    }\n    st.push(i);\n}" }
    ]
  });
})();
