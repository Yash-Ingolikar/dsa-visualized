(function () {
  const rec = DSA.code(`
    String decode(String s) {                    // pos is a shared index
        StringBuilder sb = new StringBuilder();
        int k = 0;
        while (pos < s.length()) {
            char c = s.charAt(pos++);            //@read
            if (Character.isDigit(c)) k = k * 10 + (c - '0');   //@digit
            else if (c == '[') {
                String inner = decode(s);        //@call
                sb.append(inner.repeat(k)); k = 0;   //@repeat
            }
            else if (c == ']') return sb.toString();  //@ret
            else sb.append(c);                   //@letter
        }
        return sb.toString();                    //@done
    }
  `);
  const opt = DSA.code(`
    Deque<Integer> counts = new ArrayDeque<>();
    Deque<StringBuilder> parts = new ArrayDeque<>();
    StringBuilder cur = new StringBuilder();
    int k = 0;
    for (char c : s.toCharArray()) {             //@loop
        if (Character.isDigit(c)) k = k * 10 + (c - '0');   //@digit
        else if (c == '[') {
            counts.push(k); parts.push(cur);     //@open
            cur = new StringBuilder(); k = 0;
        } else if (c == ']') {
            int times = counts.pop();            //@close
            StringBuilder prev = parts.pop();
            for (int r = 0; r < times; r++) prev.append(cur);
            cur = prev;                          //@merge
        } else cur.append(c);                    //@letter
    }
    return cur.toString();                       //@ret
  `);
  const q = function (s) { return "\"" + s + "\""; };

  function check(s) {
    if (!/^[a-z0-9\[\]]{1,20}$/.test(s)) return "Use 1 to 20 chars: lowercase letters, digits and [ ].";
    let d = 0, out = 0;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === "[") { if (i === 0 || !/\d/.test(s[i - 1])) return "Every [ must follow a number."; d++; }
      else if (c === "]") { if (--d < 0) return "Unbalanced brackets."; }
      else if (/\d/.test(c) && !/[\d\[]/.test(s[i + 1] || "")) return "A number must be followed by [.";
    }
    if (d !== 0) return "Unbalanced brackets.";
    return null;
  }
  function decodeAll(s) { let pos = 0; const go = function () { let sb = "", k = 0; while (pos < s.length) { const c = s[pos++]; if (/\d/.test(c)) k = k * 10 + Number(c); else if (c === "[") { sb += go().repeat(k); k = 0; } else if (c === "]") return sb; else sb += c; } return sb; }; return go(); }

  DSA.register({
    id: "decode-string",
    number: 394,
    title: "Decode String",
    difficulty: "M",
    pattern: "stack",
    java: "java/src/stack/P0394_DecodeString.java",
    statement: "<p>Decode a string encoded with the rule <code>k[encoded]</code>: the part inside the brackets is repeated exactly <code>k</code> times. Brackets can be <b>nested</b>. The input is always valid and digits only appear as repeat counts.</p>",
    examples: [{ input: "s = \"3[a]2[bc]\"", output: "\"aaabcbc\"" }, { input: "s = \"3[a2[c]]\"", output: "\"accaccacc\"", explain: "Inner first: a2[c] = acc, then ×3." }, { input: "s = \"2[abc]3[cd]ef\"", output: "\"abcabccdcdcdef\"" }],
    constraints: ["1 <= s.length <= 30", "1 <= k <= 300"],
    cues: ["**Nested** brackets where the inner part must be finished first: stack or recursion (recursion *is* a stack).", "On `[` you are pausing the current work to start something new; on `]` you resume the paused work."],
    thinking: [
      { title: "Recursion mirrors the nesting", body: "Each `[` starts a sub-problem: decode until the matching `]`, return that string, and the caller repeats it k times. The call stack remembers the caller's half-built string.", mode: "recursive" },
      { title: "Make the call stack explicit", body: "On `[` push what you have so far (`cur`) and the count `k`, then start fresh. On `]` pop them: `cur = prev + cur × k`.", mode: "optimal" },
      { title: "Multi-digit counts", body: "`12[a]` means twelve, so build k with `k = k * 10 + digit`." }
    ],
    solutions: [{ name: "Recursion", time: "O(output)", space: "O(depth) calls", note: "Short and natural." }, { name: "Two stacks", time: "O(output)", space: "O(output)", note: "**Optimal**, no recursion limit concerns." }],
    pitfalls: ["Reading only one digit for k.", "Forgetting to reset `k = 0` after pushing it.", "Using `String +=` in a loop in Java: use `StringBuilder`."],
    visualize: {
      inputs: [{ name: "s", type: "string", default: "3[a2[c]]x" }],
      presets: [{ label: "3[a]2[bc]", values: { s: "3[a]2[bc]" } }, { label: "2[abc]3[cd]ef", values: { s: "2[abc]3[cd]ef" } }, { label: "2[2[b]a]", values: { s: "2[2[b]a]" } }],
      validate: function (inp) { const e = check(inp.s); return e || (decodeAll(inp.s).length > 80 ? "Decoded string is too long to show (max 80)." : null); },
      modes: [
        {
          id: "optimal", name: "Two stacks · O(output)", code: opt.code,
          run: function (inp) {
            const L = opt.L, t = DSA.trace(), s = inp.s.split("");
            const counts = [], parts = [], keys = [];
            let cur = "", k = 0, id = 0;
            const vis = function (i, cls) {
              const marks = {}; for (let j = 0; j < i; j++) marks[j] = "done"; if (i < s.length) marks[i] = cls || "active";
              return [{ type: "array", id: "s", label: "s", values: s, pointers: i < s.length ? { c: i } : {}, marks: marks },
                { type: "stack", id: "st", label: "saved (prefix, k) pairs (top ↑)", items: parts.map(function (p, j) { return q(p) + " × " + counts[j]; }), keys: keys.slice() },
                { type: "text", id: "cur", label: "cur", value: "`" + q(cur) + "`" + (k ? "   k = " + k : "") }];
            };
            for (let i = 0; i < s.length; i++) {
              const c = s[i];
              if (/\d/.test(c)) { k = k * 10 + Number(c); t.step({ line: L.digit, msg: "Digit: k = " + k + ".", vars: { c: c, k: k }, visuals: vis(i) }); }
              else if (c === "[") {
                counts.push(k); parts.push(cur); keys.push(id++);
                t.step({ line: L.open, msg: "`[`: save (" + q(cur) + ", " + k + ") and start a fresh `cur`.", vars: { c: c, saved: q(cur) + "×" + k }, visuals: vis(i) });
                cur = ""; k = 0;
              } else if (c === "]") {
                const times = counts.pop(), prev = parts.pop(); keys.pop();
                const before = cur;
                cur = prev + cur.repeat(times);
                t.step({ line: L.merge, tone: "good", msg: "`]`: pop (" + q(prev) + ", " + times + "). cur = " + q(prev) + " + " + q(before) + " × " + times + " = **" + q(cur) + "**.", vars: { c: c, times: times }, visuals: vis(i, "good") });
              } else { cur += c; t.step({ line: L.letter, msg: "Letter: append to cur.", vars: { c: c }, visuals: vis(i) }); }
            }
            t.step({ line: L.ret, tone: "good", msg: "Answer: **" + q(cur) + "**.", visuals: vis(s.length) });
            return t.frames;
          }
        },
        {
          id: "recursive", name: "Recursion · call stack", code: rec.code,
          run: function (inp) {
            const L = rec.L, t = DSA.trace(), s = inp.s.split("");
            const frames = []; // {sb, k}
            let pos = 0, id = 0;
            const keys = [];
            const vis = function (i, cls) {
              const marks = {}; for (let j = 0; j < i; j++) marks[j] = "done"; if (i < s.length && i >= 0) marks[i] = cls || "active";
              return [{ type: "array", id: "s", label: "s", values: s, pointers: i < s.length && i >= 0 ? { pos: i } : {}, marks: marks },
                { type: "stack", id: "cs", label: "call stack: each call's sb and k (top = running)", items: frames.map(function (f, j) { return { text: "depth " + j + ": sb=" + q(f.sb) + (f.k ? " k=" + f.k : ""), cls: j === frames.length - 1 ? "active" : "" }; }), keys: keys.slice() }];
            };
            const go = function () {
              frames.push({ sb: "", k: 0 }); keys.push(id++);
              const f = frames[frames.length - 1];
              while (pos < s.length) {
                const i = pos, c = s[pos++];
                if (/\d/.test(c)) { f.k = f.k * 10 + Number(c); t.step({ line: L.digit, msg: "Digit: k = " + f.k + ".", vars: { depth: frames.length - 1, k: f.k }, visuals: vis(i) }); }
                else if (c === "[") {
                  t.step({ line: L.call, msg: "`[`: pause this call and recurse to decode the inside.", vars: { depth: frames.length - 1, k: f.k }, visuals: vis(i) });
                  const inner = go();
                  f.sb += inner.repeat(f.k);
                  t.step({ line: L.repeat, tone: "good", msg: "Back at depth " + (frames.length - 1) + ": inner " + q(inner) + " × " + f.k + " appended. sb = " + q(f.sb) + ".", vars: { depth: frames.length - 1 }, visuals: vis(pos - 1, "good") });
                  f.k = 0;
                } else if (c === "]") {
                  t.step({ line: L.ret, msg: "`]`: this call is done; return " + q(f.sb) + " to the caller.", vars: { depth: frames.length - 1 }, visuals: vis(i) });
                  frames.pop(); keys.pop();
                  return f.sb;
                } else { f.sb += c; t.step({ line: L.letter, msg: "Letter: sb = " + q(f.sb) + ".", vars: { depth: frames.length - 1 }, visuals: vis(i) }); }
              }
              t.step({ line: L.done, tone: "good", msg: "End of input. Answer: **" + q(f.sb) + "**.", visuals: vis(s.length) });
              return f.sb;
            };
            go();
            return t.frames;
          }
        }
      ]
    }
  });
})();
