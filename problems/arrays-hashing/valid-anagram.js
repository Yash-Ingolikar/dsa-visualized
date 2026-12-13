(function () {
  const sortc = DSA.code(`
    if (s.length() != t.length()) return false;
    char[] a = s.toCharArray(), b = t.toCharArray();
    Arrays.sort(a);                  //@sortA
    Arrays.sort(b);
    return Arrays.equals(a, b);      //@cmp
  `);
  const opt = DSA.code(`
    if (s.length() != t.length()) return false;   //@len
    int[] count = new int[26];
    for (int i = 0; i < s.length(); i++) {
        count[s.charAt(i) - 'a']++;               //@inc
        count[t.charAt(i) - 'a']--;               //@dec
    }
    for (int c : count) if (c != 0) return false; //@check
    return true;                                  //@ok
  `);
  function entries(c) { return Object.keys(c).sort().map(function (k) { return [k, c[k]]; }); }
  function marks(c) { const m = {}; Object.keys(c).forEach(function (k) { m[k] = c[k] === 0 ? "good" : c[k] > 0 ? "active" : "bad"; }); return m; }

  DSA.register({
    id: "valid-anagram",
    number: 242,
    title: "Valid Anagram",
    difficulty: "E",
    pattern: "arrays-hashing",
    java: "java/src/arrayshashing/P0242_ValidAnagram.java",
    statement: "<p>Return <code>true</code> if <code>t</code> is an <b>anagram</b> of <code>s</code>: the same letters with the same counts, in any order.</p>",
    examples: [{ input: 's = "anagram", t = "nagaram"', output: "true" }, { input: 's = "rat", t = "car"', output: "false" }],
    constraints: ["1 <= s.length, t.length <= 5 * 10^4", "lowercase letters"],
    cues: ["Anagram / permutation = **equal frequency counts**.", "Small fixed alphabet (26 letters): an `int[26]` beats a HashMap.", "Unicode follow-up: switch to `HashMap<Character, Integer>`."],
    thinking: [
      { title: "Sort both", body: "Anagrams become identical when sorted. O(n log n).", mode: "sort" },
      { title: "Order doesn't matter, counts do", body: "Count each letter. Instead of two count arrays, add 1 for each letter of `s` and subtract 1 for each letter of `t`. All zeros at the end means anagram.", mode: "optimal" }
    ],
    solutions: [
      { name: "Sort + compare", time: "O(n log n)", space: "O(n)", note: "" },
      { name: "HashMap counts", time: "O(n)", space: "O(k)", note: "Unicode-safe." },
      { name: "int[26] counts", time: "O(n)", space: "O(1)", note: "**Optimal** for lowercase." }
    ],
    pitfalls: ["Check lengths first: it also makes the single loop safe."],
    visualize: {
      inputs: [{ name: "s", type: "string", default: "anagram" }, { name: "t", type: "string", default: "nagaram" }],
      presets: [{ label: "rat / car", values: { s: "rat", t: "car" } }, { label: "listen / silent", values: { s: "listen", t: "silent" } }],
      validate: function (inp) { return !/^[a-z]{1,12}$/.test(inp.s) || !/^[a-z]{1,12}$/.test(inp.t) ? "Use 1 to 12 lowercase letters each." : null; },
      modes: [
        {
          id: "sort", name: "Sort · O(n log n)", code: sortc.code,
          run: function (inp) {
            const L = sortc.L, t = DSA.trace();
            const a = inp.s.split(""), b = inp.t.split("");
            if (a.length !== b.length) { t.step({ line: 1, tone: "bad", msg: "Different lengths: **false**.", visuals: [{ type: "array", id: "a", label: "s", values: a }, { type: "array", id: "b", label: "t", values: b }] }); return t.frames; }
            const ka = a.map(function (_, i) { return "a" + i; }), kb = b.map(function (_, i) { return "b" + i; });
            t.step({ line: L.sortA, msg: "Before sorting.", visuals: [{ type: "array", id: "a", label: "s", values: a, keys: ka }, { type: "array", id: "b", label: "t", values: b, keys: kb }] });
            const oa = a.map(function (c, i) { return [c, ka[i]]; }).sort(function (x, y) { return x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0; });
            const ob = b.map(function (c, i) { return [c, kb[i]]; }).sort(function (x, y) { return x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0; });
            const eq = oa.map(function (x, i) { return x[0] === ob[i][0] ? "good" : "bad"; });
            const ok = eq.every(function (m) { return m === "good"; });
            t.step({ line: L.cmp, tone: ok ? "good" : "bad", msg: "Sorted. " + (ok ? "Identical: **true**." : "They differ (red): **false**."), visuals: [
              { type: "array", id: "a", label: "s sorted", values: oa.map(function (x) { return x[0]; }), keys: oa.map(function (x) { return x[1]; }), marks: eq },
              { type: "array", id: "b", label: "t sorted", values: ob.map(function (x) { return x[0]; }), keys: ob.map(function (x) { return x[1]; }), marks: eq }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Count array · O(n)", code: opt.code,
          summary: "+1 for each letter of s, −1 for each letter of t. Anagram iff every count returns to 0.",
          run: function (inp) {
            const L = opt.L, t = DSA.trace(), s = inp.s.split(""), u = inp.t.split("");
            if (s.length !== u.length) { t.step({ line: L.len, tone: "bad", msg: "Lengths differ: **false** immediately.", visuals: [{ type: "array", id: "a", label: "s", values: s }, { type: "array", id: "b", label: "t", values: u }] }); return t.frames; }
            const c = {};
            for (let i = 0; i < s.length; i++) {
              c[s[i]] = (c[s[i]] || 0) + 1;
              t.step({ line: L.inc, msg: "s[" + i + "] = `" + s[i] + "`: count +1.", vars: { i: i }, visuals: [{ type: "array", id: "a", label: "s", values: s, pointers: { i: i }, marks: { [i]: "active" } }, { type: "array", id: "b", label: "t", values: u, pointers: { i: i } }, { type: "map", id: "c", label: "count", entries: entries(c), marks: marks(c) }] });
              c[u[i]] = (c[u[i]] || 0) - 1;
              t.step({ line: L.dec, msg: "t[" + i + "] = `" + u[i] + "`: count −1.", vars: { i: i }, visuals: [{ type: "array", id: "a", label: "s", values: s, pointers: { i: i } }, { type: "array", id: "b", label: "t", values: u, pointers: { i: i }, marks: { [i]: "active2" } }, { type: "map", id: "c", label: "count", entries: entries(c), marks: marks(c) }] });
            }
            const bad = Object.keys(c).filter(function (k) { return c[k] !== 0; });
            t.step({ line: bad.length ? L.check : L.ok, tone: bad.length ? "bad" : "good", msg: bad.length ? "Non-zero counts for " + bad.map(function (k) { return "`" + k + "`"; }).join(", ") + ": **false**." : "Every count is 0: **true**.",
              visuals: [{ type: "array", id: "a", label: "s", values: s }, { type: "array", id: "b", label: "t", values: u }, { type: "map", id: "c", label: "count", entries: entries(c), marks: marks(c) }] });
            return t.frames;
          }
        }
      ]
    }
  });
})();
