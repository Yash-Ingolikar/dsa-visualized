(function () {
  DSA.registerPattern({
    id: "prefix-sum",
    intro:
      "<p>A prefix sum array stores running totals: <code>pre[i]</code> = sum of the first <code>i</code> numbers. Then any range sum is one subtraction: <code>sum(l..r) = pre[r + 1] − pre[l]</code>. O(n) once, O(1) per query.</p>" +
      "<p>The bigger idea: <b>prefix sum + HashMap</b>. A subarray <code>(j, i]</code> sums to <code>k</code> exactly when <code>pre[i] − pre[j] = k</code>, i.e. when you have <b>seen <code>pre[i] − k</code> before</b>. Count how often each prefix appeared and you count subarrays in one pass, <b>even with negative numbers</b> (where sliding window fails).</p>",
    cues: [
      "Many **range sum** queries on an array that doesn't change.",
      "**Count subarrays** with sum = k (or divisible by k) and the array has **negatives**.",
      "Balance problems (equal 0s and 1s): map 0 → −1 and look for equal prefix sums.",
      "Left-sum vs right-sum comparisons: right = total − left − nums[i].",
      "2-D version: `pre[r][c]` with inclusion–exclusion for sub-matrix sums."
    ],
    templates: [
      { name: "1. Build and query", when: "Range sum queries.", code: "int[] pre = new int[n + 1];\nfor (int i = 0; i < n; i++) pre[i + 1] = pre[i] + nums[i];\n// sum of nums[l..r] inclusive:\nint sum = pre[r + 1] - pre[l];" },
      { name: "2. Count subarrays with sum k", when: "Subarray sum equals k, nice subarrays, divisible by k (use sum % k).", code: "Map<Integer, Integer> seen = new HashMap<>();\nseen.put(0, 1);                    // the empty prefix\nint sum = 0, count = 0;\nfor (int x : nums) {\n    sum += x;\n    count += seen.getOrDefault(sum - k, 0);\n    seen.merge(sum, 1, Integer::sum);\n}" },
      { name: "3. Longest subarray with a property", when: "Contiguous array: store the FIRST index of each prefix.", code: "Map<Integer, Integer> first = new HashMap<>();\nfirst.put(0, -1);\nint sum = 0, best = 0;\nfor (int i = 0; i < n; i++) {\n    sum += nums[i] == 0 ? -1 : 1;\n    if (first.containsKey(sum)) best = Math.max(best, i - first.get(sum));\n    else first.put(sum, i);\n}" }
    ]
  });
})();
