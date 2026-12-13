(function () {
  const brute = DSA.code(`
    String prev = null;
    while (!s.equals(prev)) {                      //@loop
        prev = s;
        s = s.replace("()", "").replace("[]", "").replace("{}", "");  //@replace
    }
    return s.isEmpty();                            //@ret
  `);
  const opt = DSA.code(`
    Deque<Character> stack = new ArrayDeque<>();
    for (char c : s.toCharArray()) {               //@loop
        if (c == '(' || c == '[' || c == '{') {
            stack.push(c);                         //@push
        } else {
            if (stack.isEmpty()) return false;     //@empty
            char open = stack.pop();               //@pop
            if (!matches(open, c)) return false;   //@bad
        }
    }
    return stack.isEmpty();                        //@ret
  `);
  const PAIR = { ")": "(", "]": "[", "}": "{" };

  DSA.register({
    id: "valid-parentheses",
    number: 20,
    title: "Valid Parentheses",
    difficulty: "E",
    pattern: "stack",
    java: "java/src/stack/P0020_ValidParentheses.java",
    statement: "<p>Given a string of <code>()[]{}</code> characters, return <code>true</code> if every bracket is closed by the <b>same type</b>, in the <b>right order</b>, and no close bracket is left without an opener.</p>",
    examples: [{ input: "s = \"()[]{}\"", output: "true" }, { input: "s = \"(]\"", output: "false" }, { input: "s = \"([])\"", output: "true", explain: "Inner [] closes before the outer ()." }],
    constraints: ["1 <= s.length <= 10^4", "s has only ()[]{} characters"],
    cues: ["**Nesting** / matching pairs where the most recent opener must close first: that's **LIFO**, so a stack.", "Whenever you see brackets, tags, or undo-history, think stack."],
    thinking: [
      { title: "Brute force: peel innermost pairs", body: "A valid string always has an adjacent pair like `()` somewhere. Delete them all and repeat. If you end with an empty string it was valid. Each round is O(n) and there can be n/2 rounds: O(n²).", mode: "brute" },
      { title: "Who must close next?", body: "When you read a closer, it must match the **most recent unmatched opener**. \"Most recent\" = top of a stack. Push openers, pop on closers and compare.", mode: "optimal" },
      { title: "Three ways to fail", body: "A closer with an empty stack, a closer that doesn't match the top, or openers left over at the end." }
    ],
    solutions: [{ name: "Repeatedly delete pairs", time: "O(n²)", space: "O(n)", note: "Easy to explain, slow." }, { name: "Stack", time: "O(n)", space: "O(n)", note: "**Optimal.**" }],
    pitfalls: ["Forgetting the final `stack.isEmpty()` check: `\"((\"` is not valid.", "Calling `pop()` on an empty stack throws in Java: check first.", "Odd length can return false immediately (a nice early exit)."],
    visualize: {
      inputs: [{ name: "s", type: "string", default: "{[()]}()" }],
      presets: [{ label: "([)]", values: { s: "([)]" } }, { label: "(()", values: { s: "(()" } }, { label: "())", values: { s: "())" } }],
      validate: function (inp) { return !/^[()\[\]{}]{1,16}$/.test(inp.s) ? "Use 1 to 16 bracket characters." : null; },
      modes: [
        {
          id: "brute", name: "Delete pairs · O(n²)", code: brute.code,
          run: function (inp) {
            const L = brute.L, t = DSA.trace();
            let s = inp.s, prev = null, round = 0;
            while (s !== prev) {
              prev = s;
              const next = s.split("()").join("").split("[]").join("").split("{}").join("");
              round++;
              const marks = {};
              for (let i = 0; i + 1 < s.length; i++) if (PAIR[s[i + 1]] === s[i]) { marks[i] = "bad"; marks[i + 1] = "bad"; }
              t.step({ line: L.replace, msg: "Round " + round + ": delete adjacent pairs" + (s === next ? ". Nothing changed, stop." : " → `" + (next || "∅") + "`."), vars: { round: round, length: next.length },
                visuals: [{ type: "array", id: "s", label: "s", values: s.split(""), marks: marks, showIndex: false }] });
              s = next;
            }
            const ok = s.length === 0;
            t.step({ line: L.ret, tone: ok ? "good" : "bad", msg: ok ? "Empty string: **valid**." : "Leftover `" + s + "`: **invalid**.", visuals: [{ type: "array", id: "s", label: "s", values: s.split(""), showIndex: false }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Stack · O(n)", code: opt.code,
          run: function (inp) {
            const L = opt.L, t = DSA.trace(), s = inp.s.split("");
            const st = [], keys = [];
            const vis = function (i, m) {
              const marks = {};
              for (let k = 0; k < i; k++) marks[k] = "done";
              if (i < s.length) marks[i] = m || "active";
              return [{ type: "array", id: "s", label: "s", values: s, pointers: i < s.length ? { c: i } : {}, marks: marks },
                { type: "stack", id: "st", label: "stack of open brackets (top ↑)", items: st.slice(), keys: keys.slice() }];
            };
            for (let i = 0; i < s.length; i++) {
              const c = s[i];
              if (!PAIR[c]) {
                st.push(c); keys.push(i);
                t.step({ line: L.push, msg: "`" + c + "` opens: push it.", vars: { c: c, size: st.length }, visuals: vis(i) });
              } else {
                if (st.length === 0) {
                  t.step({ line: L.empty, tone: "bad", msg: "`" + c + "` closes, but the stack is empty: nothing to match. **false**.", vars: { c: c }, visuals: vis(i, "bad") });
                  return t.frames;
                }
                const open = st[st.length - 1];
                if (open !== PAIR[c]) {
                  st[st.length - 1] = { text: open, cls: "bad" };
                  t.step({ line: L.bad, tone: "bad", msg: "`" + c + "` needs `" + PAIR[c] + "` on top, but the top is `" + open + "`. **false**.", vars: { c: c, open: open }, visuals: vis(i, "bad") });
                  return t.frames;
                }
                st[st.length - 1] = { text: open, cls: "good" };
                t.step({ line: L.pop, tone: "good", msg: "`" + c + "` matches the top `" + open + "`: pop.", vars: { c: c, open: open }, visuals: vis(i, "good") });
                st.pop(); keys.pop();
              }
            }
            const ok = st.length === 0;
            t.step({ line: L.ret, tone: ok ? "good" : "bad", msg: ok ? "Stack is empty: **true**." : st.length + " opener(s) never closed: **false**.", vars: { size: st.length }, visuals: vis(s.length) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
