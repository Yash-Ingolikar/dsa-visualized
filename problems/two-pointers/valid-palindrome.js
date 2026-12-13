(function () {
  const brute = DSA.code(`
    StringBuilder clean = new StringBuilder();
    for (char c : s.toCharArray()) {                 //@loop
        if (Character.isLetterOrDigit(c))            //@test
            clean.append(Character.toLowerCase(c));  //@append
    }
    String forward = clean.toString();
    String backward = clean.reverse().toString();    //@rev
    return forward.equals(backward);                 //@cmp
  `);
  const opt = DSA.code(`
    int left = 0, right = s.length() - 1;            //@init
    while (left < right) {                           //@loop
        while (left < right && !isLetterOrDigit(s.charAt(left))) left++;    //@skipL
        while (left < right && !isLetterOrDigit(s.charAt(right))) right--;  //@skipR
        if (toLowerCase(s.charAt(left)) != toLowerCase(s.charAt(right)))   //@cmp
            return false;                            //@fail
        left++;                                      //@move
        right--;
    }
    return true;                                     //@ok
  `);
  const isAlnum = function (c) { return /[a-z0-9]/i.test(c); };
  const show = function (c) { return c === " " ? "␣" : c; };

  DSA.register({
    id: "valid-palindrome",
    number: 125,
    title: "Valid Palindrome",
    difficulty: "E",
    pattern: "two-pointers",
    java: "java/src/twopointers/P0125_ValidPalindrome.java",
    statement:
      "<p>A phrase is a <b>palindrome</b> if, after lower-casing every letter and removing every non-alphanumeric character, it reads the same forwards and backwards.</p>" +
      "<p>Given a string <code>s</code>, return <code>true</code> if it is a palindrome, otherwise <code>false</code>.</p>",
    examples: [
      { input: 's = "A man, a plan, a canal: Panama"', output: "true", explain: 'Cleaned: "amanaplanacanalpanama".' },
      { input: 's = "race a car"', output: "false", explain: 'Cleaned: "raceacar" is not a palindrome.' },
      { input: 's = " "', output: "true", explain: "Empty after cleaning, and the empty string is a palindrome." }
    ],
    constraints: ["1 <= s.length <= 2 * 10^5", "s is printable ASCII"],
    cues: [
      "\"Reads the same forwards and backwards\" means compare the **first** with the **last**, moving inwards.",
      "Characters that don't count (spaces, punctuation) can be **skipped in place** instead of building a new string.",
      "Symmetric comparison from both ends is the simplest form of **opposite-end two pointers**."
    ],
    thinking: [
      { title: "Straightforward: clean, reverse, compare", body: "Build a cleaned lower-case copy, reverse it, compare. O(n) time but O(n) extra memory for two copies.", mode: "brute" },
      { title: "What does a palindrome check really need?", body: "Only pairs: `s[0]` vs `s[n-1]`, `s[1]` vs `s[n-2]`, and so on. You never need the whole reversed string at once." },
      { title: "Skip junk while walking", body: "Move `left` forward past non-alphanumeric characters, move `right` backward past them, then compare lower-cased. No copy needed." },
      { title: "Optimal: O(n) time, O(1) space", body: "Each character is visited at most once by one of the two pointers.", mode: "optimal" }
    ],
    solutions: [
      { name: "Clean + reverse", time: "O(n)", space: "O(n)", note: "Easy to write; extra memory." },
      { name: "Clean + two pointers", time: "O(n)", space: "O(n)", note: "Still copies." },
      { name: "Two pointers in place", time: "O(n)", space: "O(1)", note: "**Optimal.**" }
    ],
    pitfalls: [
      "Keep `left < right` inside the inner skip loops, or a string like `\".,\"` runs off the end.",
      "Digits count as alphanumeric: `\"0P\"` is **false**.",
      "Compare with `Character.toLowerCase` on both sides."
    ],
    followUps: ["Allow deleting at most one character: Valid Palindrome II (680)."],
    visualize: {
      inputs: [{ name: "s", type: "string", default: "No lemon, no melon" }],
      presets: [
        { label: "race a car", values: { s: "race a car" } },
        { label: "Was it a car?", values: { s: "Was it a car or a cat I saw?" } },
        { label: "0P", values: { s: "0P" } },
        { label: "Only punctuation", values: { s: ".,!" } }
      ],
      validate: function (inp) { return inp.s.length > 30 ? "Keep it to 30 characters so it fits on screen." : inp.s.length < 1 ? "Type something." : null; },
      modes: [
        {
          id: "brute", name: "Clean + reverse · O(n) space", code: brute.code,
          summary: "Correct, but it allocates two new strings. Count the extra cells this approach builds.",
          run: function (inp) {
            const s = inp.s.split(""), L = brute.L, t = DSA.trace();
            const clean = [];
            const orig = function (i, extra) { return Object.assign({ type: "array", id: "s", label: "s", values: s.map(show), pointers: i == null ? {} : { c: i } }, extra || {}); };
            for (let i = 0; i < s.length; i++) {
              const keep = isAlnum(s[i]);
              if (keep) clean.push(s[i].toLowerCase());
              t.step({ line: keep ? L.append : L.test, msg: keep ? "`" + show(s[i]) + "` counts. Append `" + s[i].toLowerCase() + "` to the copy." : "`" + show(s[i]) + "` is not a letter or digit. Skip it.",
                vars: { i: i, copyLength: clean.length },
                visuals: [orig(i, { marks: { [i]: keep ? "good" : "skip" } }), { type: "array", id: "clean", label: "clean (new memory)", values: clean.slice(), marks: { [clean.length - 1]: keep ? "active" : "" } }] });
            }
            const rev = clean.slice().reverse();
            t.step({ line: L.rev, msg: "Reverse the copy (another O(n) string).", vars: { copyLength: clean.length },
              visuals: [orig(null), { type: "array", id: "clean", label: "forward", values: clean.slice() }, { type: "array", id: "rev", label: "backward (more memory)", values: rev }] });
            const ok = clean.join("") === rev.join("");
            const marks = {};
            clean.forEach(function (c, i) { marks[i] = c === rev[i] ? "good" : "bad"; });
            t.step({ line: L.cmp, tone: ok ? "good" : "bad", msg: ok ? "forward equals backward: **true**." : "They differ (red cells): **false**.",
              visuals: [orig(null), { type: "array", id: "clean", label: "forward", values: clean.slice(), marks: marks }, { type: "array", id: "rev", label: "backward", values: rev, marks: marks },
                { type: "text", label: "result", value: String(ok), cls: (ok ? "good " : "") + "big" }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Two pointers in place · O(1) space", code: opt.code,
          summary: "Dashed cells are skipped without copying. Green pairs matched.",
          run: function (inp) {
            const s = inp.s.split(""), L = opt.L, t = DSA.trace();
            let l = 0, r = s.length - 1;
            const marks = {};
            const view = function (extra) {
              return [Object.assign({ type: "array", id: "s", label: "s", values: s.map(show), pointers: { left: l, right: r }, marks: Object.assign({}, marks, extra || {}) })];
            };
            t.step({ line: L.init, msg: "Pointers at both ends.", vars: { left: l, right: r }, visuals: view() });
            while (l < r) {
              while (l < r && !isAlnum(s[l])) {
                marks[l] = "skip";
                t.step({ line: L.skipL, msg: "`" + show(s[l]) + "` doesn't count, move `left` on.", vars: { left: l, right: r }, visuals: view() });
                l++;
              }
              while (l < r && !isAlnum(s[r])) {
                marks[r] = "skip";
                t.step({ line: L.skipR, msg: "`" + show(s[r]) + "` doesn't count, move `right` back.", vars: { left: l, right: r }, visuals: view() });
                r--;
              }
              const a = s[l].toLowerCase(), b = s[r].toLowerCase();
              if (a !== b) {
                t.step({ line: L.fail, tone: "bad", msg: "`" + a + "` ≠ `" + b + "`: not a palindrome. Return **false**.", vars: { left: l, right: r },
                  visuals: view({ [l]: "bad", [r]: "bad" }).concat([{ type: "text", label: "result", value: "false", cls: "big" }]) });
                return t.frames;
              }
              t.step({ line: L.cmp, msg: "`" + a + "` == `" + b + "` (case ignored). This pair is fine.", vars: { left: l, right: r }, visuals: view({ [l]: "active", [r]: "active2" }) });
              marks[l] = marks[r] = "good";
              l++; r--;
              t.step({ line: L.move, msg: "Step both pointers inwards.", vars: { left: l, right: r }, visuals: view() });
            }
            t.step({ line: L.ok, tone: "good", msg: "Pointers met without a mismatch: **true**.", vars: { left: l, right: r },
              visuals: view().concat([{ type: "text", label: "result", value: "true", cls: "good big" }]) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
