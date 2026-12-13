(function () {
  const opt = DSA.code(`
    int lo = max(weights), hi = sum(weights);        //@init
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (daysNeeded(weights, mid) <= days) hi = mid;   //@ok
        else lo = mid + 1;                                //@slow
    }
    return lo;                                       //@ret

    int daysNeeded(int[] weights, int cap) {   // greedy, in order
        int d = 1, load = 0;
        for (int w : weights) {
            if (load + w > cap) { d++; load = 0; }   //@newday
            load += w;
        }
        return d;
    }
  `);
  const brute = DSA.code(`
    int cap = max(weights);
    while (daysNeeded(weights, cap) > days) cap++;   //@try
    return cap;                                      //@ret
  `);
  function split(w, cap) {
    const groups = []; let cur = [], load = 0;
    w.forEach(function (x) { if (load + x > cap) { groups.push(cur); cur = []; load = 0; } cur.push(x); load += x; });
    groups.push(cur);
    return groups;
  }
  function dayLabels(w, cap) {
    const g = split(w, cap), out = [];
    g.forEach(function (grp, d) { grp.forEach(function () { out.push("d" + (d + 1)); }); });
    return out;
  }

  DSA.register({
    id: "capacity-to-ship-packages-within-d-days",
    number: 1011,
    title: "Capacity To Ship Packages Within D Days",
    difficulty: "M",
    pattern: "binary-search",
    java: "java/src/binarysearch/P1011_CapacityToShipPackages.java",
    statement: "<p>Packages with <code>weights[i]</code> are shipped <b>in order</b>. Each day the ship carries a prefix of the remaining packages without exceeding its capacity. Return the <b>least capacity</b> that ships everything within <code>days</code> days.</p>",
    examples: [{ input: "weights = [1,2,3,4,5,6,7,8,9,10], days = 5", output: "15" }, { input: "weights = [3,2,2,4,1,4], days = 3", output: "6" }],
    constraints: ["1 <= days <= weights.length <= 5 * 10^4", "1 <= weights[i] <= 500"],
    cues: [
      "\"**Least** capacity such that it's **possible** within D days\": binary search on the answer (same as Koko).",
      "Feasibility check for one capacity: **greedy** fill each day in order. O(n).",
      "Bounds: at least the heaviest package, at most the total weight (one day)."
    ],
    thinking: [
      { title: "Brute force", body: "Try capacity = max, max+1, ... until the greedy check passes. O(sum · n).", mode: "brute" },
      { title: "Check one capacity greedily", body: "Load packages in order; when the next one doesn't fit, start a new day. Count days. Loading as much as possible each day is never worse." },
      { title: "Monotonic → binary search", body: "Bigger capacity never needs more days. Search capacity in `[max, sum]` for the first one with `daysNeeded <= days`.", mode: "optimal" }
    ],
    solutions: [{ name: "Try every capacity", time: "O(sum · n)", space: "O(1)", note: "" }, { name: "Binary search + greedy check", time: "O(n log sum)", space: "O(1)", note: "**Optimal.**" }],
    pitfalls: ["Lower bound must be `max(weights)`, or the heaviest package never fits and the greedy loop miscounts.", "Packages must stay in order: you cannot sort them."],
    followUps: ["Split Array Largest Sum (410) is the same problem in disguise."],
    visualize: {
      inputs: [{ name: "weights", type: "int[]", default: "[3,2,2,4,1,4]" }, { name: "days", type: "int", default: "3" }],
      presets: [{ label: "1..10, 5 days", values: { weights: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], days: 5 } }, { label: "[1,2,3,1,1], 4", values: { weights: [1, 2, 3, 1, 1], days: 4 } }],
      validate: function (inp) {
        if (inp.weights.length < 1 || inp.weights.length > 12) return "Use 1 to 12 weights.";
        if (inp.weights.some(function (x) { return x < 1 || x > 20; })) return "Use weights from 1 to 20.";
        if (inp.days < 1 || inp.days > inp.weights.length) return "days must be between 1 and the number of packages.";
        return null;
      },
      modes: [
        {
          id: "brute", name: "Try every capacity", code: brute.code,
          run: function (inp) {
            const w = inp.weights, D = inp.days, L = brute.L, t = DSA.trace();
            for (let cap = Math.max.apply(null, w); ; cap++) {
              const g = split(w, cap), ok = g.length <= D;
              t.step({ line: L.try, tone: ok ? "good" : null, msg: "Capacity " + cap + " needs " + g.length + " days" + (ok ? " ≤ " + D + ". Answer **" + cap + "**." : " > " + D + "."), vars: { capacity: cap, daysNeeded: g.length },
                visuals: [{ type: "array", id: "w", label: "weights (label = which day ships it)", values: w }, { type: "array", id: "d", label: "day", values: dayLabels(w, cap), showIndex: false }, { type: "list", id: "g", label: "loads per day", items: g.map(function (x) { return "[" + x.join("+") + "] = " + x.reduce(function (a, b) { return a + b; }, 0); }) }] });
              if (ok) return t.frames;
            }
          }
        },
        {
          id: "optimal", name: "Binary search on capacity", code: opt.code,
          run: function (inp) {
            const w = inp.weights, D = inp.days, L = opt.L, t = DSA.trace();
            let lo = Math.max.apply(null, w), hi = w.reduce(function (a, b) { return a + b; }, 0), tests = 0;
            t.step({ line: L.init, msg: "Capacity is between the heaviest package (" + lo + ") and the total (" + hi + ").", vars: { lo: lo, hi: hi }, visuals: [{ type: "array", id: "w", label: "weights", values: w }, { type: "text", id: "r", label: "search range", value: "[" + lo + ", " + hi + "]" }] });
            while (lo < hi) {
              const mid = lo + Math.floor((hi - lo) / 2);
              const g = split(w, mid), ok = g.length <= D; tests++;
              t.step({ line: ok ? L.ok : L.slow, tone: ok ? "good" : "bad", msg: "Capacity " + mid + ": greedy uses " + g.length + " day(s) " + (ok ? "≤ " + D + ". Works, try smaller: hi = " + mid + "." : "> " + D + ". Too small: lo = " + (mid + 1) + "."),
                vars: { lo: lo, hi: hi, mid: mid, daysNeeded: g.length, tests: tests },
                visuals: [{ type: "array", id: "w", label: "weights", values: w }, { type: "array", id: "d", label: "day each package ships at capacity " + mid, values: dayLabels(w, mid), showIndex: false, marks: dayLabels(w, mid).map(function (d) { return +d.slice(1) > D ? "bad" : ""; }) },
                  { type: "list", id: "g", label: "loads per day", items: g.map(function (x, i) { return { text: "day " + (i + 1) + ": " + x.reduce(function (a, b) { return a + b; }, 0), cls: i >= D ? "bad" : "" }; }) },
                  { type: "text", id: "r", label: "search range", value: "[" + lo + ", " + hi + "]" }] });
              if (ok) hi = mid; else lo = mid + 1;
            }
            t.step({ line: L.ret, tone: "good", msg: "Least capacity: **" + lo + "** (" + tests + " checks).", vars: { answer: lo }, visuals: [{ type: "array", id: "w", label: "weights", values: w }, { type: "list", id: "g", label: "loads per day", items: split(w, lo).map(function (x, i) { return { text: "day " + (i + 1) + ": " + x.reduce(function (a, b) { return a + b; }, 0), cls: "good" }; }) }] });
            return t.frames;
          }
        }
      ]
    }
  });
})();
