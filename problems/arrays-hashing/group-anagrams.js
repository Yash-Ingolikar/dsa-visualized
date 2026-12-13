(function () {
  const brute = DSA.code(`
    for (int i = 0; i < n; i++) {
        if (used[i]) continue;
        List<String> group = new ArrayList<>(List.of(strs[i]));   //@start
        for (int j = i + 1; j < n; j++)
            if (!used[j] && isAnagram(strs[i], strs[j])) {        //@cmp
                group.add(strs[j]); used[j] = true;               //@add
            }
        res.add(group);
    }
  `);
  const opt = DSA.code(`
    Map<String, List<String>> groups = new HashMap<>();
    for (String s : strs) {                                        //@loop
        char[] c = s.toCharArray();
        Arrays.sort(c);                                            //@key
        groups.computeIfAbsent(new String(c), k -> new ArrayList<>()).add(s);  //@put
    }
    return new ArrayList<>(groups.values());                       //@ret
  `);
  const isAna = function (a, b) { return a.split("").sort().join("") === b.split("").sort().join(""); };

  DSA.register({
    id: "group-anagrams",
    number: 49,
    title: "Group Anagrams",
    difficulty: "M",
    pattern: "arrays-hashing",
    java: "java/src/arrayshashing/P0049_GroupAnagrams.java",
    statement: "<p>Given an array of strings <code>strs</code>, group the anagrams together, in any order.</p>",
    examples: [{ input: 'strs = ["eat","tea","tan","ate","nat","bat"]', output: '[["bat"],["nat","tan"],["ate","eat","tea"]]' }, { input: 'strs = [""]', output: '[[""]]' }],
    constraints: ["1 <= strs.length <= 10^4", "0 <= strs[i].length <= 100", "lowercase letters"],
    cues: [
      "\"Group things that are equivalent\": find a **canonical key** that's identical for every member, then `HashMap<key, List>`.",
      "For anagrams the key can be the **sorted word** or the **26 letter counts**.",
      "Same trick: group shifted strings, isomorphic strings, points on the same line."
    ],
    thinking: [
      { title: "Brute force: compare pairs", body: "Take each ungrouped word and test it against every other word. O(n²·k).", mode: "brute" },
      { title: "What do anagrams have in common?", body: "Sort the letters: `eat`, `tea`, `ate` all become `aet`. That sorted form is a **name for the group**." },
      { title: "Bucket by key", body: "One pass: compute the key, `computeIfAbsent(key, new list).add(word)`. O(n · k log k).", mode: "optimal" },
      { title: "Even faster key", body: "Counting letters gives a key in O(k) instead of O(k log k): `\"1#0#0#...\"`. The Java file has it. Mention it as the follow-up." }
    ],
    solutions: [
      { name: "Pairwise anagram checks", time: "O(n²·k)", space: "O(n)", note: "" },
      { name: "HashMap, key = sorted word", time: "O(n·k log k)", space: "O(n·k)", note: "Most common answer." },
      { name: "HashMap, key = letter counts", time: "O(n·k)", space: "O(n·k)", note: "**Optimal.** Use a separator in the key." }
    ],
    pitfalls: ["Count keys need a separator: counts `[1,11]` and `[11,1]` must not both become \"111\".", "`computeIfAbsent` avoids the get / null check / put dance."],
    visualize: {
      inputs: [{ name: "words", type: "string", default: "eat tea tan ate nat bat" }],
      presets: [{ label: "ab ba abc cab bca x", values: { words: "ab ba abc cab bca x" } }],
      validate: function (inp) {
        const w = inp.words.trim().split(/\s+/);
        if (w.length < 1 || w.length > 9 || w.some(function (x) { return !/^[a-z]{1,6}$/.test(x); })) return "Type 1 to 9 lowercase words (up to 6 letters) separated by spaces.";
        return null;
      },
      modes: [
        {
          id: "brute", name: "Pairwise checks · O(n²·k)", code: brute.code,
          run: function (inp) {
            const w = inp.words.trim().split(/\s+/), L = brute.L, t = DSA.trace(), n = w.length;
            const used = w.map(function () { return false; }), groups = [];
            let checks = 0;
            const view = function (m, ptr) { return [{ type: "array", id: "w", label: "strs", values: w, marks: Object.assign(Object.fromEntries(w.map(function (_, i) { return [i, used[i] ? "done" : ""]; })), m || {}), pointers: ptr || {}, cellSize: 64 },
              { type: "list", id: "g", label: "groups", items: groups.map(function (g) { return "[" + g.join(", ") + "]"; }), empty: "none yet" }]; };
            for (let i = 0; i < n; i++) {
              if (used[i]) continue;
              used[i] = true;
              const g = [w[i]]; groups.push(g);
              t.step({ line: L.start, msg: "Start a new group with \"" + w[i] + "\".", visuals: view({ [i]: "active" }, { i: i }) });
              for (let j = i + 1; j < n; j++) {
                if (used[j]) continue;
                checks++;
                const ok = isAna(w[i], w[j]);
                if (ok) { g.push(w[j]); used[j] = true; }
                t.step({ line: ok ? L.add : L.cmp, tone: ok ? "good" : null, msg: "\"" + w[i] + "\" vs \"" + w[j] + "\": " + (ok ? "anagrams, add to the group." : "not anagrams."), vars: { checks: checks }, visuals: view({ [i]: "active", [j]: ok ? "good" : "compare" }, { i: i, j: j }) });
              }
            }
            t.step({ line: L.cmp, tone: "good", msg: groups.length + " groups after " + checks + " anagram checks.", vars: { checks: checks }, visuals: view() });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "HashMap by sorted key", code: opt.code,
          summary: "Each word is looked at once. The sorted letters are the bucket's name.",
          run: function (inp) {
            const w = inp.words.trim().split(/\s+/), L = opt.L, t = DSA.trace();
            const map = {}, order = [];
            const view = function (i, key) {
              const marks = {};
              if (key) marks[key] = "active";
              return [{ type: "array", id: "w", label: "strs", values: w, pointers: i == null ? {} : { s: i }, marks: i == null ? {} : { [i]: "active" }, cellSize: 64 },
                { type: "map", id: "m", label: "groups (key → words)", entries: order.map(function (k) { return [k, "[" + map[k].join(", ") + "]"]; }), marks: marks }];
            };
            w.forEach(function (s, i) {
              const key = s.split("").sort().join("");
              t.step({ line: L.key, msg: "\"" + s + "\" sorted → key **\"" + key + "\"**.", vars: { s: s, key: key }, visuals: view(i) });
              const isNew = !map[key];
              if (isNew) { map[key] = []; order.push(key); }
              map[key].push(s);
              t.step({ line: L.put, tone: isNew ? null : "good", msg: isNew ? "New key: start bucket \"" + key + "\"." : "Key \"" + key + "\" exists: \"" + s + "\" joins its anagrams.", vars: { s: s, key: key }, visuals: view(i, key) });
            });
            t.step({ line: L.ret, tone: "good", msg: order.length + " groups in a single pass.", visuals: view(null) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
