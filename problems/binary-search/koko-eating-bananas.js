(function () {
  const brute = DSA.code(`
    for (int k = 1; ; k++)
        if (hours(piles, k) <= h) return k;   //@try
  `);
  const opt = DSA.code(`
    int lo = 1, hi = max(piles);           //@init
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (hours(piles, mid) <= h) hi = mid;   // fast enough   //@ok
        else lo = mid + 1;                      // too slow      //@slow
    }
    return lo;                             //@ret

    long hours(int[] piles, int k) {       // sum of ceil(p / k)
        long total = 0;
        for (int p : piles) total += (p + k - 1) / k;
        return total;
    }
  `);
  const hoursAt = function (p, k) { return p.reduce(function (s, x) { return s + Math.ceil(x / k); }, 0); };

  DSA.register({
    id: "koko-eating-bananas",
    number: 875,
    title: "Koko Eating Bananas",
    difficulty: "M",
    pattern: "binary-search",
    java: "java/src/binarysearch/P0875_KokoEatingBananas.java",
    statement: "<p>Piles of bananas <code>piles[i]</code>, and <code>h</code> hours. Each hour Koko eats up to <code>k</code> bananas from one pile (if fewer remain, she finishes it and waits). Return the <b>minimum</b> integer speed <code>k</code> that finishes everything within <code>h</code> hours.</p>",
    examples: [{ input: "piles = [3,6,7,11], h = 8", output: "4" }, { input: "piles = [30,11,23,4,20], h = 5", output: "30" }, { input: "piles = [30,11,23,4,20], h = 6", output: "23" }],
    constraints: ["1 <= piles.length <= 10^4", "piles.length <= h <= 10^9", "1 <= piles[i] <= 10^9"],
    cues: [
      "\"Find the **minimum** k such that something is **possible**\" and possibility only gets easier as k grows: **binary search on the answer**.",
      "You don't search an array; you search the **range of possible answers** `[1, max(piles)]`.",
      "Same template: Capacity to Ship Packages (1011), Split Array Largest Sum (410), Minimum Days to Make Bouquets."
    ],
    thinking: [
      { title: "Brute force: try every speed", body: "k = 1, 2, 3, ... until total hours ≤ h. Up to 10⁹ speeds × n piles.", mode: "brute" },
      { title: "Hours for a given speed", body: "At speed k, pile p takes `ceil(p / k)` hours. Total = sum over piles. O(n) to check one speed." },
      { title: "The check is monotonic", body: "Faster never takes longer. So as k goes up, \"finishes in time?\" goes `no no no yes yes yes`. We want the **first yes**: lower bound over k." },
      { title: "Binary search on k", body: "`lo = 1`, `hi = max(piles)` (always works). If `hours(mid) <= h`, mid works: `hi = mid`. Else `lo = mid + 1`. O(n log max).", mode: "optimal" }
    ],
    solutions: [{ name: "Try every k", time: "O(max · n)", space: "O(1)", note: "" }, { name: "Binary search on k", time: "O(n log max)", space: "O(1)", note: "**Optimal.**" }],
    pitfalls: ["`ceil(p / k)` in integers: `(p + k - 1) / k`.", "Sum hours in a `long`: 10⁴ piles × 10⁹ can overflow int.", "Upper bound is `max(piles)`, not h or the sum."],
    visualize: {
      inputs: [{ name: "piles", type: "int[]", default: "[3,6,7,11]" }, { name: "h", type: "int", default: "8" }],
      presets: [{ label: "[30,11,23,4,20], h=5", values: { piles: [30, 11, 23, 4, 20], h: 5 } }, { label: "[30,11,23,4,20], h=6", values: { piles: [30, 11, 23, 4, 20], h: 6 } }],
      validate: function (inp) {
        if (inp.piles.length < 1 || inp.piles.length > 8) return "Use 1 to 8 piles.";
        if (inp.piles.some(function (p) { return p < 1 || p > 40; })) return "Use piles from 1 to 40.";
        if (inp.h < inp.piles.length) return "h must be at least the number of piles.";
        return null;
      },
      modes: [
        {
          id: "brute", name: "Try every speed", code: brute.code,
          run: function (inp) {
            const p = inp.piles, H = inp.h, L = brute.L, t = DSA.trace();
            for (let k = 1; ; k++) {
              const hr = hoursAt(p, k), ok = hr <= H;
              t.step({ line: L.try, tone: ok ? "good" : null, msg: "Speed " + k + ": " + p.map(function (x) { return "⌈" + x + "/" + k + "⌉"; }).join(" + ") + " = " + hr + " hours " + (ok ? "≤ " + H + ". Answer **" + k + "**." : "> " + H + "."),
                vars: { k: k, hours: hr, h: H }, visuals: [{ type: "array", id: "p", label: "hours per pile at speed " + k, values: p.map(function (x) { return Math.ceil(x / k); }) }, { type: "text", id: "t", label: "total hours", value: hr + (ok ? " ≤ " : " > ") + H, cls: ok ? "good" : "" }] });
              if (ok) return t.frames;
            }
          }
        },
        {
          id: "optimal", name: "Binary search on k", code: opt.code,
          summary: "The strip shows every candidate speed and whether it finishes in time. We find the first ✓ without testing them all.",
          run: function (inp) {
            const p = inp.piles, H = inp.h, L = opt.L, t = DSA.trace();
            const max = Math.max.apply(null, p);
            const speeds = Array.from({ length: max }, function (_, i) { return i + 1; });
            const known = {};
            let lo = 1, hi = max, tests = 0;
            const view = function (mid, extra) {
              const m = {};
              speeds.forEach(function (_, i) { const k = i + 1; if (k < lo || k > hi) m[i] = "dim"; if (known[k] === true) m[i] = "good"; if (known[k] === false) m[i] = "bad"; });
              const ptr = { lo: lo - 1, hi: hi - 1 }; if (mid != null) ptr.mid = mid - 1;
              const vis = [{ type: "array", id: "k", label: "candidate speeds k = 1.." + max + " (green ✓ = finishes, red ✗ = too slow)", values: speeds, pointers: ptr, marks: Object.assign(m, extra || {}), showIndex: false, pointerColors: { lo: "#4cc2ff", hi: "#b388ff", mid: "#ff7a59" } }];
              if (mid != null) vis.push({ type: "array", id: "p", label: "hours per pile at speed " + mid, values: p.map(function (x) { return Math.ceil(x / mid); }), cellSize: 42 });
              return vis;
            };
            t.step({ line: L.init, msg: "Answer is between 1 and max(piles) = " + max + " (eating a whole pile each hour always works).", vars: { lo: lo, hi: hi }, visuals: view(null) });
            while (lo < hi) {
              const mid = lo + Math.floor((hi - lo) / 2);
              const hr = hoursAt(p, mid); tests++;
              const ok = hr <= H;
              known[mid] = ok;
              t.step({ line: ok ? L.ok : L.slow, msg: "Speed " + mid + " takes " + hr + " hours " + (ok ? "≤ " + H + ": works. Maybe slower also works: hi = " + mid + "." : "> " + H + ": too slow. lo = " + (mid + 1) + "."),
                vars: { lo: lo, hi: hi, mid: mid, hours: hr, tests: tests }, visuals: view(mid) });
              if (ok) hi = mid; else lo = mid + 1;
            }
            t.step({ line: L.ret, tone: "good", msg: "lo == hi: minimum speed **" + lo + "** after testing only " + tests + " speeds out of " + max + ".", vars: { answer: lo, tests: tests }, visuals: view(null, { [lo - 1]: "good" }) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
