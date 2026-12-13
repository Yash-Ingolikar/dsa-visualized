(function () {
  const brute = DSA.code(`
    int best = 0;
    for (int buy = 0; buy < n; buy++)
        for (int sell = buy + 1; sell < n; sell++)
            best = Math.max(best, prices[sell] - prices[buy]);   //@pair
    return best;                                                 //@ret
  `);
  const opt = DSA.code(`
    int left = 0, best = 0;                          //@init
    for (int right = 1; right < n; right++) {        //@loop
        if (prices[right] < prices[left])            //@cmp
            left = right;      // cheaper day to buy //@move
        else
            best = Math.max(best, prices[right] - prices[left]);  //@profit
    }
    return best;                                     //@ret
  `);

  DSA.register({
    id: "best-time-to-buy-and-sell-stock",
    number: 121,
    title: "Best Time to Buy and Sell Stock",
    difficulty: "E",
    pattern: "sliding-window",
    java: "java/src/slidingwindow/P0121_BestTimeToBuyAndSellStock.java",
    statement: "<p><code>prices[i]</code> is a stock's price on day <code>i</code>. Buy on one day and sell on a <b>later</b> day. Return the maximum profit, or <code>0</code> if no profit is possible.</p>",
    examples: [
      { input: "prices = [7,1,5,3,6,4]", output: "5", explain: "Buy at 1 (day 1), sell at 6 (day 4)." },
      { input: "prices = [7,6,4,3,1]", output: "0" }
    ],
    constraints: ["1 <= prices.length <= 10^5", "0 <= prices[i] <= 10^4"],
    cues: [
      "Pick `i < j` to maximise `a[j] − a[i]`: for each `j`, you only need the **best `i` before it** (the minimum so far).",
      "A window whose left edge jumps forward when a better start appears: the simplest **sliding window**.",
      "Same trick appears in Maximum Subarray (Kadane) and many DP problems: carry the best-so-far."
    ],
    thinking: [
      { title: "Brute force: every pair", body: "Try each buy day with each later sell day: O(n²).", mode: "brute" },
      { title: "Fix the sell day", body: "If you sell on day `j`, you obviously want to have bought on the cheapest day before `j`. You don't need to look at the others." },
      { title: "Carry the cheapest day", body: "Walk once. If today is cheaper than the current buy day, today becomes the new buy day (window start jumps). Otherwise compute today's profit.", mode: "optimal" }
    ],
    solutions: [
      { name: "All pairs", time: "O(n²)", space: "O(1)", note: "" },
      { name: "Running minimum / window", time: "O(n)", space: "O(1)", note: "**Optimal.**" }
    ],
    pitfalls: ["You can't sell before you buy: the global max minus the global min is wrong when the min comes later.", "Return 0, not a negative number, when prices only fall."],
    followUps: ["Unlimited transactions: Best Time II (122, greedy).", "With cooldown: 309 (DP)."],
    visualize: {
      inputs: [{ name: "prices", type: "int[]", default: "[7,1,5,3,6,4,0,3]" }],
      presets: [
        { label: "LeetCode example", values: { prices: [7, 1, 5, 3, 6, 4] } },
        { label: "Only falling", values: { prices: [7, 6, 4, 3, 1] } },
        { label: "Min comes late", values: { prices: [3, 8, 2, 4, 1, 2] } }
      ],
      validate: function (inp) {
        if (inp.prices.length < 1 || inp.prices.length > 14) return "Use 1 to 14 prices.";
        if (inp.prices.some(function (x) { return x < 0 || x > 30; })) return "Use prices from 0 to 30.";
        return null;
      },
      modes: [
        {
          id: "brute", name: "All pairs · O(n²)", code: brute.code,
          run: function (inp) {
            const p = inp.prices, L = brute.L, t = DSA.trace(), n = p.length;
            let best = 0, bb = -1, bs = -1, pairs = 0;
            for (let b = 0; b < n; b++) for (let s = b + 1; s < n; s++) {
              pairs++;
              const pr = p[s] - p[b];
              const better = pr > best;
              if (better) { best = pr; bb = b; bs = s; }
              t.step({ line: L.pair, tone: better ? "good" : null, msg: "Buy day " + b + " (" + p[b] + "), sell day " + s + " (" + p[s] + "): profit " + pr + (better ? ". New best." : ""),
                vars: { buy: b, sell: s, profit: pr, best: best, pairs: pairs },
                visuals: [{ type: "bars", id: "p", label: "prices", values: p, pointers: { buy: b, sell: s }, marks: { [b]: "active2", [s]: pr > 0 ? "good" : "active" } }] });
            }
            t.step({ line: L.ret, tone: "good", msg: "Best profit **" + best + "** after " + pairs + " pairs.", vars: { best: best, pairs: pairs },
              visuals: [{ type: "bars", id: "p", label: "prices", values: p, marks: bb >= 0 ? { [bb]: "good", [bs]: "good" } : {} }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Running minimum · O(n)", code: opt.code,
          summary: "The window `[left, right]` always starts at the cheapest day seen so far.",
          run: function (inp) {
            const p = inp.prices, L = opt.L, t = DSA.trace(), n = p.length;
            let l = 0, best = 0, bb = -1, bs = -1;
            const view = function (r, m) {
              return [{ type: "bars", id: "p", label: "prices", values: p, pointers: r < n ? { left: l, right: r } : { left: l }, marks: Object.assign({ [l]: "active2" }, m || {}) }];
            };
            t.step({ line: L.init, msg: "Buy on day 0 for now.", vars: { left: 0, best: 0 }, visuals: view(0) });
            for (let r = 1; r < n; r++) {
              if (p[r] < p[l]) {
                t.step({ line: L.move, msg: "Day " + r + " costs " + p[r] + " < " + p[l] + ". A cheaper buy day: any future sale is better from here. Move `left` to " + r + ".", vars: { left: l, right: r, best: best }, visuals: view(r, { [r]: "compare" }) });
                l = r;
              } else {
                const pr = p[r] - p[l];
                const better = pr > best;
                if (better) { best = pr; bb = l; bs = r; }
                t.step({ line: L.profit, tone: better ? "good" : null, msg: "Sell on day " + r + ": " + p[r] + " − " + p[l] + " = " + pr + (better ? ". New best!" : "."), vars: { left: l, right: r, profit: pr, best: best }, visuals: view(r, { [r]: better ? "good" : "active" }) });
              }
            }
            t.step({ line: L.ret, tone: "good", msg: "Max profit **" + best + "** in one pass.", vars: { best: best },
              visuals: [{ type: "bars", id: "p", label: "prices", values: p, marks: bb >= 0 ? { [bb]: "good", [bs]: "good" } : {} }] });
            return t.frames;
          }
        }
      ]
    }
  });
})();
