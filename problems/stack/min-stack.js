(function () {
  const brute = DSA.code(`
    List<Integer> list = new ArrayList<>();
    void push(int v) { list.add(v); }                   //@push
    void pop() { list.remove(list.size() - 1); }        //@pop
    int top() { return list.get(list.size() - 1); }     //@top
    int getMin() {
        int m = Integer.MAX_VALUE;
        for (int x : list) m = Math.min(m, x);          //@scan
        return m;                                       //@min
    }
  `);
  const opt = DSA.code(`
    Deque<Integer> stack = new ArrayDeque<>();
    Deque<Integer> mins = new ArrayDeque<>();
    void push(int v) {
        stack.push(v);                                  //@push
        mins.push(mins.isEmpty() ? v : Math.min(v, mins.peek()));  //@pushMin
    }
    void pop() { stack.pop(); mins.pop(); }             //@pop
    int top() { return stack.peek(); }                  //@top
    int getMin() { return mins.peek(); }                //@min
  `);

  function parseOps(str) {
    return str.split(",").map(function (p) { return p.trim(); }).filter(Boolean).map(function (p) {
      const m = p.match(/^(push)\s+(-?\d+)$/i) || p.match(/^(pop|top|getMin)$/i);
      if (!m) return null;
      return { op: m[1].toLowerCase() === "getmin" ? "getMin" : m[1].toLowerCase(), v: m[2] !== undefined ? Number(m[2]) : null };
    });
  }
  function checkOps(ops) {
    if (ops.some(function (o) { return !o; })) return "Use ops like: push 3, pop, top, getMin";
    if (ops.length > 14) return "Use at most 14 operations.";
    let n = 0;
    for (const o of ops) { if (o.op === "push") n++; else if (n === 0) return "`" + o.op + "` on an empty stack."; else if (o.op === "pop") n--; }
    return null;
  }

  DSA.register({
    id: "min-stack",
    number: 155,
    title: "Min Stack",
    difficulty: "M",
    pattern: "stack",
    java: "java/src/stack/P0155_MinStack.java",
    statement: "<p>Design a stack with <code>push</code>, <code>pop</code>, <code>top</code> and <code>getMin</code>, where <b>every operation is O(1)</b>. <code>getMin</code> returns the smallest element currently in the stack.</p>",
    examples: [{ input: "push(-2), push(0), push(-3), getMin(), pop(), top(), getMin()", output: "-3, 0, -2", explain: "After popping -3, the minimum goes back to -2." }],
    constraints: ["pop, top and getMin are called on non-empty stacks", "Up to 3 * 10^4 calls"],
    cues: ["**Design** problem with an O(1) requirement: store extra info at push time so queries are lookups.", "A stack never changes *below* the top, so the minimum \"at or below\" each level never changes either."],
    thinking: [
      { title: "Naive: scan on getMin", body: "A plain list makes push/pop/top O(1), but `getMin` scans everything: O(n).", mode: "brute" },
      { title: "Why one `min` variable fails", body: "Keep a single `min`? Push 5, push 1, pop. The min should go back to 5, but you threw that away. You need the **history** of minimums." },
      { title: "Remember the min per level", body: "Push a second value alongside each element: `min(v, previous min)`. Pop both together. The top of `mins` is always the answer.", mode: "optimal" }
    ],
    solutions: [{ name: "List + scan", time: "getMin O(n)", space: "O(n)", note: "" }, { name: "Two stacks (value, running min)", time: "all O(1)", space: "O(n)", note: "**Optimal.** You can also store pairs in one stack." }],
    pitfalls: ["Only pushing to `mins` when `v < min` (strictly) breaks with duplicates: push 1, push 1, pop leaves no min. Use `<=` or push every time.", "In Java, comparing two `Integer` objects with `==` compares references. Use `.equals` or unbox to `int`."],
    visualize: {
      inputs: [{ name: "ops", type: "string", default: "push 5, push 2, push 7, getMin, push 1, getMin, pop, getMin, pop, top" }],
      presets: [{ label: "LeetCode example", values: { ops: "push -2, push 0, push -3, getMin, pop, top, getMin" } }, { label: "duplicates", values: { ops: "push 1, push 1, getMin, pop, getMin" } }],
      validate: function (inp) { return checkOps(parseOps(inp.ops)); },
      modes: [
        {
          id: "brute", name: "List + scan · getMin O(n)", code: brute.code,
          run: function (inp) {
            const L = brute.L, t = DSA.trace(), ops = parseOps(inp.ops);
            const list = [], keys = [], out = [];
            let id = 0, work = 0;
            const vis = function (marks) {
              return [{ type: "array", id: "l", label: "list", values: list.slice(), keys: keys.slice(), marks: marks || {}, cellSize: 44 },
                { type: "list", id: "o", label: "outputs", items: out.slice(), empty: "none yet" }];
            };
            t.step({ msg: "Start with an empty list.", visuals: vis() });
            for (const o of ops) {
              if (o.op === "push") { list.push(o.v); keys.push(id++); t.step({ line: L.push, msg: "push(" + o.v + "): append.", vars: { op: "push " + o.v, work: ++work }, visuals: vis({ [list.length - 1]: "active" }) }); }
              else if (o.op === "pop") { t.step({ line: L.pop, msg: "pop(): remove " + list[list.length - 1] + ".", vars: { op: "pop", work: ++work }, visuals: vis({ [list.length - 1]: "bad" }) }); list.pop(); keys.pop(); }
              else if (o.op === "top") { out.push("top → " + list[list.length - 1]); t.step({ line: L.top, tone: "info", msg: "top() = " + list[list.length - 1] + ".", vars: { op: "top", work: ++work }, visuals: vis({ [list.length - 1]: "good" }) }); }
              else {
                let m = Infinity, mi = -1;
                for (let i = 0; i < list.length; i++) {
                  work++;
                  if (list[i] < m) { m = list[i]; mi = i; }
                  const marks = {}; for (let k = 0; k < i; k++) marks[k] = "dim"; marks[i] = "compare"; if (mi >= 0) marks[mi] = "active";
                  t.step({ line: L.scan, msg: "getMin() scans: index " + i + ", min so far " + m + ".", vars: { op: "getMin", m: m, work: work }, visuals: vis(marks) });
                }
                out.push("getMin → " + m);
                t.step({ line: L.min, tone: "good", msg: "getMin() = " + m + " after scanning " + list.length + " items. That's the O(n) we want to remove.", vars: { op: "getMin", work: work }, visuals: vis({ [mi]: "good" }) });
              }
            }
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Two stacks · all O(1)", code: opt.code,
          run: function (inp) {
            const L = opt.L, t = DSA.trace(), ops = parseOps(inp.ops);
            const st = [], mins = [], keys = [], out = [];
            let id = 0;
            const vis = function (topCls, minCls) {
              const a = st.map(function (v, i) { return i === st.length - 1 && topCls ? { text: v, cls: topCls } : v; });
              const b = mins.map(function (v, i) { return i === mins.length - 1 && minCls ? { text: v, cls: minCls } : v; });
              return [{ type: "stack", id: "s", label: "stack (top ↑)", items: a, keys: keys.slice() },
                { type: "stack", id: "m", label: "mins: min at or below each level", items: b, keys: keys.slice() },
                { type: "list", id: "o", label: "outputs", items: out.slice(), empty: "none yet" }];
            };
            t.step({ msg: "Two empty stacks that always have the same height.", visuals: vis() });
            for (const o of ops) {
              if (o.op === "push") {
                st.push(o.v); keys.push(id++);
                t.step({ line: L.push, msg: "push(" + o.v + ") onto the value stack.", vars: { op: "push " + o.v }, visuals: vis("active", null).map(function (v, i) { return i === 1 ? Object.assign({}, v, { items: mins.slice(), keys: keys.slice(0, mins.length) }) : v; }) });
                const prev = mins.length ? mins[mins.length - 1] : null;
                const m = prev === null ? o.v : Math.min(o.v, prev);
                mins.push(m);
                t.step({ line: L.pushMin, msg: prev === null ? "mins is empty, so push " + o.v + "." : "Push min(" + o.v + ", " + prev + ") = **" + m + "** onto mins.", vars: { op: "push " + o.v, min: m }, visuals: vis(null, "active") });
              } else if (o.op === "pop") {
                t.step({ line: L.pop, msg: "pop() removes " + st[st.length - 1] + " and its min " + mins[mins.length - 1] + " together. The level below still knows its own min.", vars: { op: "pop" }, visuals: vis("bad", "bad") });
                st.pop(); mins.pop(); keys.pop();
              } else if (o.op === "top") {
                out.push("top → " + st[st.length - 1]);
                t.step({ line: L.top, tone: "info", msg: "top() = " + st[st.length - 1] + ".", vars: { op: "top" }, visuals: vis("good", null) });
              } else {
                out.push("getMin → " + mins[mins.length - 1]);
                t.step({ line: L.min, tone: "good", msg: "getMin() = top of mins = **" + mins[mins.length - 1] + "**. No scan: O(1).", vars: { op: "getMin" }, visuals: vis(null, "good") });
              }
            }
            return t.frames;
          }
        }
      ]
    }
  });
})();
