(function () {
  const brute = DSA.code(`
    if (isPal(s, 0, s.length() - 1)) return true;        //@whole
    for (int skip = 0; skip < s.length(); skip++) {      //@loop
        String t = s.substring(0, skip) + s.substring(skip + 1);   //@build
        if (isPal(t, 0, t.length() - 1)) return true;    //@test
    }
    return false;                                        //@fail
  `);
  const opt = DSA.code(`
    int left = 0, right = s.length() - 1;            //@init
    while (left < right) {                           //@loop
        if (s.charAt(left) != s.charAt(right)) {     //@cmp
            return isPal(s, left + 1, right)         //@skipL
                || isPal(s, left, right - 1);        //@skipR
        }
        left++; right--;                             //@move
    }
    return true;                                     //@ok
  `);
  function palSteps(chars, l, r) {
    const out = [];
    while (l < r) { out.push([l, r, chars[l] === chars[r]]); if (chars[l] !== chars[r]) return { ok: false, steps: out }; l++; r--; }
    return { ok: true, steps: out };
  }

  DSA.register({
    id: "valid-palindrome-ii",
    number: 680,
    title: "Valid Palindrome II",
    difficulty: "E",
    pattern: "two-pointers",
    java: "java/src/twopointers/P0680_ValidPalindromeII.java",
    statement: "<p>Given a string <code>s</code>, return <code>true</code> if it can become a palindrome after deleting <b>at most one</b> character.</p>",
    examples: [
      { input: 's = "aba"', output: "true" },
      { input: 's = "abca"', output: "true", explain: "Delete `c` (or `b`)." },
      { input: 's = "abc"', output: "false" }
    ],
    constraints: ["1 <= s.length <= 10^5", "lowercase English letters"],
    cues: [
      "Palindrome check: converging pointers.",
      "\"At most one\" change: walk normally, and at the **first problem** branch into a small number of options.",
      "Matched outer pairs never need re-checking: only the **inner substring** matters after a mismatch."
    ],
    thinking: [
      { title: "Brute force: try every deletion", body: "Delete index 0, test; delete index 1, test; ... n strings × O(n) check = O(n²).", mode: "brute" },
      { title: "Where can the deletion be?", body: "Walk from both ends while characters match. Those matched pairs are fine whatever you delete inside. At the first mismatch `s[l] != s[r]`, one of these two characters **must** be the deleted one." },
      { title: "Branch exactly once", body: "Check `s[l+1..r]` (delete left) or `s[l..r-1]` (delete right). Each check is O(n), and there are only two." },
      { title: "Optimal: O(n), O(1) space", body: "At most about 2n character comparisons in total.", mode: "optimal" }
    ],
    solutions: [
      { name: "Try every deletion", time: "O(n²)", space: "O(n)", note: "Builds n substrings." },
      { name: "Two pointers + one branch", time: "O(n)", space: "O(1)", note: "**Optimal.**" }
    ],
    pitfalls: [
      "Check **both** branches. `\"cbbcc\"`: deleting the left mismatch fails, deleting the right works.",
      "Don't recurse with another deletion allowance; one branch only (unless the follow-up allows k deletions)."
    ],
    followUps: ["Allow k deletions: Valid Palindrome III (1216), a DP on the longest palindromic subsequence."],
    visualize: {
      inputs: [{ name: "s", type: "string", default: "abccdba" }],
      presets: [
        { label: "abca", values: { s: "abca" } },
        { label: "cbbcc (right branch)", values: { s: "cbbcc" } },
        { label: "abc (false)", values: { s: "abc" } },
        { label: "racecar", values: { s: "racecar" } }
      ],
      validate: function (inp) { return inp.s.length < 1 || inp.s.length > 16 ? "Use 1 to 16 characters." : null; },
      modes: [
        {
          id: "brute", name: "Try every deletion · O(n²)", code: brute.code,
          summary: "Each attempt rebuilds a string and checks it from scratch.",
          run: function (inp) {
            const s = inp.s.split(""), L = brute.L, t = DSA.trace();
            let work = 0;
            const whole = palSteps(s, 0, s.length - 1);
            work += whole.steps.length;
            t.step({ line: L.whole, msg: whole.ok ? "Already a palindrome." : "Not a palindrome as is. Try deleting each character.", tone: whole.ok ? "good" : null, vars: { comparisons: work },
              visuals: [{ type: "array", id: "s", label: "s", values: s }] });
            if (whole.ok) return t.frames;
            for (let k = 0; k < s.length; k++) {
              const tt = s.slice(0, k).concat(s.slice(k + 1));
              const r = palSteps(tt, 0, tt.length - 1);
              work += r.steps.length;
              const last = r.steps[r.steps.length - 1];
              const marks = {};
              r.steps.forEach(function (st) { marks[st[0]] = marks[st[1]] = st[2] ? "good" : "bad"; });
              t.step({ line: r.ok ? L.test : L.build, tone: r.ok ? "good" : null, msg: "Delete s[" + k + "] = `" + s[k] + "` → \"" + tt.join("") + "\": " + (r.ok ? "palindrome! **true**" : "mismatch."),
                vars: { skip: k, comparisons: work },
                visuals: [{ type: "array", id: "s", label: "s", values: s, marks: { [k]: "bad" }, pointers: { skip: k } },
                  { type: "array", id: "t", label: "t (new string)", values: tt, marks: marks, pointers: last ? { l: last[0], r: last[1] } : {} }] });
              if (r.ok) return t.frames;
            }
            t.step({ line: L.fail, tone: "bad", msg: "No single deletion works: **false**.", vars: { comparisons: work }, visuals: [{ type: "array", id: "s", label: "s", values: s }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Two pointers + one branch · O(n)", code: opt.code,
          run: function (inp) {
            const s = inp.s.split(""), L = opt.L, t = DSA.trace();
            let l = 0, r = s.length - 1;
            const marks = {};
            const view = function (ptr, m, ranges) {
              return [{ type: "array", id: "s", label: "s", values: s, pointers: ptr, marks: Object.assign({}, marks, m || {}), ranges: ranges || [] }];
            };
            t.step({ line: L.init, msg: "Walk inwards from both ends.", vars: { left: l, right: r }, visuals: view({ left: l, right: r }) });
            while (l < r) {
              if (s[l] !== s[r]) {
                t.step({ line: L.cmp, msg: "Mismatch `" + s[l] + "` vs `" + s[r] + "`. One of them must be deleted. Everything outside is already matched.",
                  vars: { left: l, right: r }, visuals: view({ left: l, right: r }, { [l]: "bad", [r]: "bad" }) });
                const branches = [[l + 1, r, l, L.skipL, "left"], [l, r - 1, r, L.skipR, "right"]];
                for (let b = 0; b < 2; b++) {
                  const [a, z, del, line, side] = branches[b];
                  const res = palSteps(s, a, z);
                  const bm = { [del]: "dim" };
                  res.steps.forEach(function (st) { bm[st[0]] = bm[st[1]] = st[2] ? "good" : "bad"; });
                  t.step({ line: line, tone: res.ok ? "good" : "bad", msg: "Delete the " + side + " one (`" + s[del] + "`) and check s[" + a + ".." + z + "]: " + (res.ok ? "palindrome → **true**" : "not a palindrome."),
                    vars: { left: l, right: r, from: a, to: z }, visuals: view({}, bm, [{ from: a, to: z, cls: res.ok ? "good" : "warn", label: "check s[" + a + ".." + z + "]" }]) });
                  if (res.ok) return t.frames;
                }
                t.step({ line: L.skipR, tone: "bad", msg: "Neither deletion works: **false**.", visuals: view({}) });
                return t.frames;
              }
              marks[l] = marks[r] = "done";
              t.step({ line: L.move, msg: "`" + s[l] + "` == `" + s[r] + "`. Move inwards.", vars: { left: l, right: r }, visuals: view({ left: l, right: r }, { [l]: "good", [r]: "good" }) });
              l++; r--;
            }
            t.step({ line: L.ok, tone: "good", msg: "Palindrome without deleting anything: **true**.", visuals: view({}) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
