(function () {
  DSA.registerPattern({
    id: "binary-search",
    intro:
      "<p>Binary search finds a <b>boundary</b> in something monotonic by halving the search space: O(log n). It is not only for \"find x in a sorted array\". " +
      "Whenever a yes/no question flips once (<code>no no no yes yes</code>) as you move along a range, you can binary search for the flip.</p>" +
      "<p>Pick <b>one</b> template and use it everywhere. The lower-bound template below (half-open <code>[lo, hi)</code>, <code>hi = mid</code>) handles almost every problem without off-by-one bugs.</p>",
    cues: [
      "Input is **sorted** (or rotated sorted) and you need O(log n).",
      "\"First / last position\", \"insert position\", \"smallest x such that ...\": a **boundary**.",
      "\"**Minimum** capacity / speed / time such that it's **possible**\": **binary search on the answer** with an O(n) feasibility check.",
      "A 2-D matrix sorted row after row is just a sorted array: index k → (k / n, k % n)."
    ],
    templates: [
      { name: "1. Exact match (closed interval)", when: "Find a value or return -1.", code: "int lo = 0, hi = n - 1;\nwhile (lo <= hi) {\n    int mid = lo + (hi - lo) / 2;\n    if (a[mid] == target) return mid;\n    if (a[mid] < target) lo = mid + 1;\n    else hi = mid - 1;\n}\nreturn -1;" },
      { name: "2. Lower bound: first index where condition is true", when: "Insert position, first occurrence, rotated minimum. Memorise this one.", code: "int lo = 0, hi = n;              // answer in [lo, hi]\nwhile (lo < hi) {\n    int mid = lo + (hi - lo) / 2;\n    if (condition(mid)) hi = mid;  // mid may be the answer\n    else lo = mid + 1;\n}\nreturn lo;                       // n if never true" },
      { name: "3. Binary search on the answer", when: "Koko, ship packages, split array: search the answer range, check feasibility greedily.", code: "int lo = minPossible, hi = maxPossible;\nwhile (lo < hi) {\n    int mid = lo + (hi - lo) / 2;\n    if (feasible(mid)) hi = mid;   // works: try smaller\n    else lo = mid + 1;\n}\nreturn lo;" }
    ]
  });
})();
