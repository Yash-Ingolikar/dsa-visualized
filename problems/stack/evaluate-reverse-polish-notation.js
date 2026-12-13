(function () {
  const brute = DSA.code(`
    List<String> list = new ArrayList<>(Arrays.asList(tokens));
    while (list.size() > 1) {
        int i = 0;
        while (!isOp(list.get(i))) i++;                  //@find
        int r = apply(list.get(i), num(i - 2), num(i - 1));  //@apply
        replace list[i-2..i] with r;                     //@collapse
    }
    return num(0);                                       //@ret
  `);
  const opt = DSA.code(`
    Deque<Integer> stack = new ArrayDeque<>();
    for (String t : tokens) {                            //@loop
        if (isOp(t)) {
            int b = stack.pop();                         //@popB
            int a = stack.pop();                         //@popA
            stack.push(apply(t, a, b));                  //@apply
        } else {
            stack.push(Integer.parseInt(t));             //@push
        }
    }
    return stack.pop();                                  //@ret
  `);
  const isOp = function (x) { return x === "+" || x === "-" || x === "*" || x === "/"; };
  const apply = function (op, a, b) { return op === "+" ? a + b : op === "-" ? a - b : op === "*" ? a * b : Math.trunc(a / b); };
  const toks = function (s) { return s.trim().split(/[\s,]+/).filter(Boolean); };
  function check(s) {
    const tk = toks(s);
    if (tk.length < 1 || tk.length > 15) return "Use 1 to 15 tokens separated by spaces.";
    let n = 0;
    for (const x of tk) {
      if (isOp(x)) { if (n < 2) return "Operator `" + x + "` needs two operands before it."; n--; }
      else if (/^-?\d+$/.test(x)) n++;
      else return "Bad token `" + x + "`.";
    }
    if (n !== 1) return "The expression should leave exactly one value.";
    let st = [];
    for (const x of tk) { if (isOp(x)) { const b = st.pop(), a = st.pop(); if (x === "/" && b === 0) return "Division by zero."; st.push(apply(x, a, b)); } else st.push(Number(x)); }
    return null;
  }

  DSA.register({
    id: "evaluate-reverse-polish-notation",
    number: 150,
    title: "Evaluate Reverse Polish Notation",
    difficulty: "M",
    pattern: "stack",
    java: "java/src/stack/P0150_EvaluateReversePolishNotation.java",
    statement: "<p>Evaluate an arithmetic expression written in <b>Reverse Polish Notation</b> (operators come <i>after</i> their operands), given as an array of string tokens. Operators are <code>+ - * /</code>; division truncates toward zero. The input is always valid.</p>",
    examples: [{ input: "[\"2\",\"1\",\"+\",\"3\",\"*\"]", output: "9", explain: "(2 + 1) * 3" }, { input: "[\"4\",\"13\",\"5\",\"/\",\"+\"]", output: "6", explain: "4 + (13 / 5) = 4 + 2" }],
    constraints: ["1 <= tokens.length <= 10^4", "Tokens are integers in [-200, 200] or an operator"],
    cues: ["An operator applies to the **two most recent** values: that's a stack.", "Same idea powers calculators, compilers and the JVM itself (it's a stack machine)."],
    thinking: [
      { title: "Brute force: collapse the first operator", body: "Find the leftmost operator; its operands are the two tokens right before it. Replace the three tokens with the result and repeat. Each collapse costs O(n) list shifting: O(n²).", mode: "brute" },
      { title: "Keep pending numbers on a stack", body: "Numbers wait on a stack. An operator pops two, computes, and pushes the result back, so it can be an operand for a later operator.", mode: "optimal" },
      { title: "Order matters for - and /", body: "The **first pop is the right operand**. For `[\"3\",\"4\",\"-\"]` you pop 4 then 3 and compute 3 − 4." }
    ],
    solutions: [{ name: "Collapse leftmost operator", time: "O(n²)", space: "O(n)", note: "" }, { name: "Operand stack", time: "O(n)", space: "O(n)", note: "**Optimal.**" }],
    pitfalls: ["Swapping operands for `-` and `/`.", "`\"-11\"` is a number, not the minus operator: check the whole token, not its first character.", "Java's `/` on ints already truncates toward zero, which is what the problem wants."],
    visualize: {
      inputs: [{ name: "tokens", type: "string", default: "4 13 5 / + 2 *" }],
      presets: [{ label: "2 1 + 3 *", values: { tokens: "2 1 + 3 *" } }, { label: "3 4 -", values: { tokens: "3 4 -" } }, { label: "10 6 9 3 + -11 * / *", values: { tokens: "10 6 9 3 + -11 * / * 17 + 5 +" } }],
      validate: function (inp) { return check(inp.tokens); },
      modes: [
        {
          id: "brute", name: "Collapse leftmost operator · O(n²)", code: brute.code,
          run: function (inp) {
            const L = brute.L, t = DSA.trace();
            let list = toks(inp.tokens), shifts = 0;
            while (list.length > 1) {
              let i = 0;
              while (!isOp(list[i])) i++;
              t.step({ line: L.find, msg: "Leftmost operator is `" + list[i] + "` at index " + i + ". Its operands are the two tokens before it.", vars: { i: i, shifts: shifts },
                visuals: [{ type: "array", id: "l", label: "tokens", values: list.slice(), marks: { [i]: "active", [i - 1]: "compare", [i - 2]: "compare" } }] });
              const a = Number(list[i - 2]), b = Number(list[i - 1]), op = list[i], r = apply(op, a, b);
              shifts += list.length - i;
              list = list.slice(0, i - 2).concat([String(r)], list.slice(i + 1));
              t.step({ line: L.collapse, msg: a + " " + op + " " + b + " = **" + r + "**. Replace the 3 tokens with it; everything after shifts left.", vars: { r: r, shifts: shifts },
                visuals: [{ type: "array", id: "l", label: "tokens", values: list.slice(), marks: { [i - 2]: "good" } }] });
            }
            t.step({ line: L.ret, tone: "good", msg: "One token left: **" + list[0] + "**.", visuals: [{ type: "array", id: "l", label: "tokens", values: list.slice(), marks: { 0: "good" } }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Operand stack · O(n)", code: opt.code,
          run: function (inp) {
            const L = opt.L, t = DSA.trace(), tk = toks(inp.tokens);
            const st = [], keys = [];
            let id = 0;
            const vis = function (i, top) {
              const marks = {}; for (let k = 0; k < i; k++) marks[k] = "done"; if (i < tk.length) marks[i] = "active";
              const items = st.map(function (v, k) { return top && k >= st.length - top.n ? { text: v, cls: top.cls } : v; });
              return [{ type: "array", id: "t", label: "tokens", values: tk, pointers: i < tk.length ? { t: i } : {}, marks: marks },
                { type: "stack", id: "s", label: "operand stack (top ↑)", items: items, keys: keys.slice() }];
            };
            for (let i = 0; i < tk.length; i++) {
              const x = tk[i];
              if (!isOp(x)) {
                st.push(Number(x)); keys.push(id++);
                t.step({ line: L.push, msg: "`" + x + "` is a number: push it.", vars: { t: x }, visuals: vis(i, { n: 1, cls: "active" }) });
              } else {
                t.step({ line: L.popB, msg: "`" + x + "` is an operator. Pop the **right** operand b = " + st[st.length - 1] + ", then the left a = " + st[st.length - 2] + ".", vars: { t: x, b: st[st.length - 1], a: st[st.length - 2] }, visuals: vis(i, { n: 2, cls: "compare" }) });
                const b = st.pop(), a = st.pop(); keys.pop(); keys.pop();
                const r = apply(x, a, b);
                st.push(r); keys.push(id++);
                t.step({ line: L.apply, tone: "good", msg: a + " " + x + " " + b + " = **" + r + "**. Push the result.", vars: { t: x, a: a, b: b, result: r }, visuals: vis(i, { n: 1, cls: "good" }) });
              }
            }
            t.step({ line: L.ret, tone: "good", msg: "Done. The answer is the only value left: **" + st[0] + "**.", visuals: vis(tk.length, { n: 1, cls: "good" }) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
