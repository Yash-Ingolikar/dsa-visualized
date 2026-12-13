(function () {
  const demo = DSA.code(`
    Map<Integer, Integer> count = new HashMap<>();
    for (int x : nums)
        count.merge(x, 1, Integer::sum);   // count[x]++   //@merge
  `);

  DSA.registerPattern({
    id: "arrays-hashing",
    intro:
      "<p>Most brute forces are slow because they <b>search</b> again and again: \"is there an x+1?\", \"have I seen this?\", \"where is target − x?\". " +
      "A <code>HashMap</code> / <code>HashSet</code> answers those questions in <b>O(1)</b> on average, turning O(n²) into O(n) at the cost of O(n) memory.</p>" +
      "<p>In Java: <code>HashSet&lt;Integer&gt;</code> for membership, <code>HashMap&lt;K, Integer&gt;</code> for counts (<code>merge(k, 1, Integer::sum)</code>), <code>HashMap&lt;K, List&gt;</code> for grouping (<code>computeIfAbsent</code>), and a plain <code>int[26]</code> when keys are lowercase letters.</p>",
    cues: [
      "**\"Have I seen it before?\"** → HashSet (duplicates, cycle detection, visited).",
      "**\"Where is its partner?\"** (target − x, x − 1, x + 1) → HashMap value → index, or a HashSet.",
      "**\"How many times?\"** → frequency map / count array (anagrams, top-k, majority).",
      "**\"Group things that are equivalent\"** → HashMap from a canonical key to a list.",
      "Need **left/right aggregates** for every index (product except self) → prefix / suffix arrays."
    ],
    templates: [
      { name: "Seen-before set", when: "Duplicates, first repeat, visited nodes.", code: "Set<Integer> seen = new HashSet<>();\nfor (int x : nums) {\n    if (!seen.add(x)) return true; // already there\n}\nreturn false;" },
      { name: "Complement lookup", when: "Two Sum and friends: check first, then store.", code: "Map<Integer, Integer> indexOf = new HashMap<>();\nfor (int i = 0; i < nums.length; i++) {\n    Integer j = indexOf.get(target - nums[i]);\n    if (j != null) return new int[]{j, i};\n    indexOf.put(nums[i], i);\n}" },
      { name: "Frequency count", when: "Anagrams, top-k, majority element.", code: "Map<Integer, Integer> count = new HashMap<>();\nfor (int x : nums) count.merge(x, 1, Integer::sum);\n// letters only: int[] c = new int[26]; c[ch - 'a']++;" },
      { name: "Group by key", when: "Group anagrams, isomorphic patterns.", code: "Map<String, List<String>> groups = new HashMap<>();\nfor (String s : strs) {\n    String key = canonical(s); // e.g. sorted letters\n    groups.computeIfAbsent(key, k -> new ArrayList<>()).add(s);\n}" }
    ],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[3,1,3,2,1,3]" }],
      validate: function (inp) { return inp.nums.length < 1 || inp.nums.length > 14 ? "Use 1 to 14 numbers." : null; },
      modes: [{
        id: "count", name: "Warm-up: count frequencies with a HashMap", code: demo.code,
        run: function (inp) {
          const a = inp.nums, L = demo.L, t = DSA.trace(), c = new Map();
          a.forEach(function (x, i) {
            const isNew = !c.has(x);
            c.set(x, (c.get(x) || 0) + 1);
            t.step({ line: L.merge, msg: isNew ? x + " is new: count[" + x + "] = 1." : x + " seen before: count[" + x + "] → " + c.get(x) + ".", vars: { i: i, distinct: c.size },
              visuals: [{ type: "array", id: "a", label: "nums", values: a, pointers: { i: i }, marks: { [i]: "active" } }, { type: "map", id: "c", label: "count", entries: Array.from(c.entries()), marks: { [x]: isNew ? "active" : "good" } }] });
          });
          t.step({ line: L.merge, tone: "good", msg: "One pass, O(1) per update: " + c.size + " distinct values.", visuals: [{ type: "array", id: "a", label: "nums", values: a }, { type: "map", id: "c", label: "count", entries: Array.from(c.entries()) }] });
          return t.frames;
        }
      }]
    }
  });
})();
