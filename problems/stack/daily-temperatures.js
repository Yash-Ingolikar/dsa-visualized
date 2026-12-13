(function () {
  const brute = DSA.code(`
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {         //@scan
            if (t[j] > t[i]) { ans[i] = j - i; break; }  //@found
        }
    }
    return ans;                                   //@ret
  `);
  const opt = DSA.code(`
    Deque<Integer> stack = new ArrayDeque<>();    // indices still waiting
    for (int i = 0; i < n; i++) {                 //@loop
        while (!stack.isEmpty() && t[i] > t[stack.peek()]) {  //@cmp
            int j = stack.pop();                  //@pop
            ans[j] = i - j;
        }
        stack.push(i);                            //@push
    }
    return ans;                                   //@ret
  `);

  DSA.register({
    id: "daily-temperatures",
    number: 739,
    title: "Daily Temperatures",
    difficulty: "M",
    pattern: "stack",
    java: "java/src/stack/P0739_DailyTemperatures.java",
    statement: "<p>Given daily temperatures, return <code>answer</code> where <code>answer[i]</code> is how many days after day <code>i</code> you wait for a <b>warmer</b> day. If no warmer day comes, it's <code>0</code>.</p>",
    examples: [{ input: "[73,74,75,71,69,72,76,73]", output: "[1,1,4,2,1,1,0,0]", explain: "From 75 (day 2) the next warmer is 76 on day 6: wait 4." }, { input: "[30,40,50,60]", output: "[1,1,1,0]" }],
    constraints: ["1 <= n <= 10^5", "30 <= temperatures[i] <= 100"],
    cues: ["\"**Next greater** element\" for every index: monotonic stack.", "Brute force is O(n²) and n is 10^5: you need O(n)."],
    thinking: [
      { title: "Brute force: look ahead from each day", body: "For each day scan forward until something is warmer. A falling sequence makes every scan go to the end: O(n²).", mode: "brute" },
      { title: "Flip it: who is still waiting?", body: "Keep a stack of days that haven't found a warmer day yet. Their temperatures are **decreasing** from bottom to top (a warmer day would have resolved the ones below it)." },
      { title: "A warm day resolves many at once", body: "When today is warmer than the top, the top's answer is `i − j`. Pop and keep checking. Then push today. Each index is pushed once and popped once: O(n).", mode: "optimal" }
    ],
    solutions: [{ name: "Scan ahead", time: "O(n²)", space: "O(1)", note: "" }, { name: "Monotonic decreasing stack", time: "O(n)", space: "O(n)", note: "**Optimal.**" }],
    pitfalls: ["Store **indices**, not temperatures: you need `i − j`.", "Use `>` not `>=`: an equal temperature is not warmer.", "A `while` loop, not `if`: one warm day can pop several days."],
    visualize: {
      inputs: [{ name: "temps", type: "int[]", default: "[73,74,75,71,69,72,76,73]" }],
      presets: [{ label: "rising", values: { temps: [30, 40, 50, 60] } }, { label: "falling", values: { temps: [90, 80, 70, 60, 50] } }, { label: "valley", values: { temps: [60, 50, 40, 45, 55, 70] } }],
      validate: function (inp) { const a = inp.temps; return a.length < 1 || a.length > 12 ? "Use 1 to 12 temperatures." : a.some(function (v) { return v < 0 || v > 120; }) ? "Keep temperatures in 0..120." : null; },
      modes: [
        {
          id: "brute", name: "Scan ahead · O(n²)", code: brute.code,
          run: function (inp) {
            const a = inp.temps, n = a.length, L = brute.L, t = DSA.trace(), ans = new Array(n).fill(0);
            let checks = 0;
            const vis = function (m, p) { return [{ type: "bars", id: "b", values: a, pointers: p, marks: m }, { type: "array", id: "ans", label: "answer", values: ans.slice(), cellSize: 36 }]; };
            for (let i = 0; i < n; i++) {
              let found = false;
              for (let j = i + 1; j < n; j++) {
                checks++;
                const ok = a[j] > a[i];
                t.step({ line: ok ? L.found : L.scan, tone: ok ? "good" : null, msg: "Day " + i + " (" + a[i] + "°) vs day " + j + " (" + a[j] + "°)" + (ok ? ": warmer! wait " + (j - i) + "." : ": not warmer."), vars: { i: i, j: j, checks: checks },
                  visuals: (function () { if (ok) ans[i] = j - i; return vis({ [i]: "active", [j]: ok ? "good" : "compare" }, { i: i, j: j }); })() });
                if (ok) { found = true; break; }
              }
              if (!found) t.step({ line: L.scan, msg: "Day " + i + ": no warmer day ahead, stays 0.", vars: { i: i, checks: checks }, visuals: vis({ [i]: "dim" }, { i: i }) });
            }
            t.step({ line: L.ret, tone: "good", msg: "Done after " + checks + " comparisons.", visuals: vis({}, {}) });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Monotonic stack · O(n)", code: opt.code,
          run: function (inp) {
            const a = inp.temps, n = a.length, L = opt.L, t = DSA.trace(), ans = new Array(n).fill(0), st = [];
            const vis = function (i, extra) {
              const m = {};
              for (const j of st) m[j] = "compare";
              for (let j = 0; j < i; j++) if (st.indexOf(j) < 0) m[j] = "done";
              if (i < n) m[i] = "active";
              Object.assign(m, extra || {});
              return [{ type: "bars", id: "b", values: a, pointers: i < n ? { i: i } : {}, marks: m },
                { type: "stack", id: "s", label: "waiting days (top ↑, temps decreasing)", items: st.map(function (j) { return "day " + j + " · " + a[j] + "°"; }), keys: st.slice() },
                { type: "array", id: "ans", label: "answer", values: ans.slice(), cellSize: 36 }];
            };
            for (let i = 0; i < n; i++) {
              while (st.length && a[i] > a[st[st.length - 1]]) {
                const j = st[st.length - 1];
                ans[j] = i - j;
                t.step({ line: L.pop, tone: "good", msg: a[i] + "° (day " + i + ") > " + a[j] + "° (day " + j + "): day " + j + " waited **" + (i - j) + "**. Pop it.", vars: { i: i, j: j }, visuals: vis(i, { [j]: "good" }) });
                st.pop();
              }
              if (st.length) t.step({ line: L.cmp, msg: a[i] + "° is not warmer than the top (" + a[st[st.length - 1]] + "°). Stop popping.", vars: { i: i }, visuals: vis(i) });
              st.push(i);
              t.step({ line: L.push, msg: "Push day " + i + "; it now waits for a warmer day.", vars: { i: i, stackSize: st.length }, visuals: vis(i) });
            }
            t.step({ line: L.ret, tone: "good", msg: st.length ? "Days left on the stack (" + st.join(", ") + ") never got warmer: they stay 0." : "Every day found a warmer day.", visuals: vis(n) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
