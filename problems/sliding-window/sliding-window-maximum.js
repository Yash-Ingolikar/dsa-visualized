(function () {
  const brute = DSA.code(`
    for (int i = 0; i + k <= n; i++) {
        int max = Integer.MIN_VALUE;
        for (int j = i; j < i + k; j++)
            max = Math.max(max, nums[j]);    //@scan
        out[i] = max;                        //@out
    }
  `);
  const opt = DSA.code(`
    Deque<Integer> dq = new ArrayDeque<>();   // indices, values decreasing
    for (int i = 0; i < n; i++) {                                          //@loop
        if (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();      //@expire
        while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) dq.pollLast();  //@pop
        dq.offerLast(i);                                                   //@push
        if (i >= k - 1) out[i - k + 1] = nums[dq.peekFirst()];             //@out
    }
  `);

  DSA.register({
    id: "sliding-window-maximum",
    number: 239,
    title: "Sliding Window Maximum",
    difficulty: "H",
    pattern: "sliding-window",
    java: "java/src/slidingwindow/P0239_SlidingWindowMaximum.java",
    statement: "<p>A window of size <code>k</code> slides over <code>nums</code> from left to right, one step at a time. Return the <b>maximum</b> of each window.</p>",
    examples: [
      { input: "nums = [1,3,-1,-3,5,3,6,7], k = 3", output: "[3,3,5,5,6,7]" },
      { input: "nums = [1], k = 1", output: "[1]" }
    ],
    constraints: ["1 <= nums.length <= 10^5", "1 <= k <= nums.length"],
    cues: [
      "Fixed window + you need the **max/min of each window**: a **monotonic deque**.",
      "If a newer element is bigger than an older one, the older one can **never** be the max again. Throw it away.",
      "Monotonic stack/deque problems: Daily Temperatures, Next Greater Element, Largest Rectangle."
    ],
    thinking: [
      { title: "Brute force: scan each window", body: "n − k + 1 windows × k elements: O(n·k). With n = 10⁵ and k = 5·10⁴ that's billions.", mode: "brute" },
      { title: "A heap?", body: "A max-heap of (value, index) gives the max in O(log n); lazily pop tops that fell out of the window. O(n log n). Good, not optimal." },
      { title: "Who can ever be a max?", body: "When `nums[i]` arrives, every older element smaller than it is useless: it leaves the window earlier and is smaller. So keep only candidates in **decreasing** order." },
      { title: "Monotonic deque: O(n)", body: "Deque of indices. Pop the front if it left the window. Pop the back while its value ≤ the new value. Push the new index. The front is the max. Each index is pushed and popped once.", mode: "optimal" }
    ],
    solutions: [
      { name: "Scan each window", time: "O(n·k)", space: "O(1)", note: "" },
      { name: "Max-heap with lazy removal", time: "O(n log n)", space: "O(n)", note: "" },
      { name: "Monotonic deque", time: "O(n)", space: "O(k)", note: "**Optimal.**" }
    ],
    pitfalls: ["Store **indices** in the deque, not values: you need them to know when the front leaves the window.", "Expire the front with `dq.peekFirst() <= i - k`."],
    visualize: {
      inputs: [{ name: "nums", type: "int[]", default: "[1,3,-1,-3,5,3,6,7]" }, { name: "k", type: "int", default: "3" }],
      presets: [
        { label: "Decreasing", values: { nums: [9, 8, 7, 6, 5], k: 2 } },
        { label: "Increasing", values: { nums: [1, 2, 3, 4, 5, 6], k: 3 } }
      ],
      validate: function (inp) {
        if (inp.nums.length < 1 || inp.nums.length > 14) return "Use 1 to 14 numbers.";
        if (inp.k < 1 || inp.k > inp.nums.length) return "k must be between 1 and the array length.";
        return null;
      },
      modes: [
        {
          id: "brute", name: "Scan each window · O(n·k)", code: brute.code,
          run: function (inp) {
            const a = inp.nums, k = inp.k, L = brute.L, t = DSA.trace(), n = a.length, out = [];
            let reads = 0;
            for (let i = 0; i + k <= n; i++) {
              let mx = -Infinity, mi = i;
              for (let j = i; j < i + k; j++) { reads++; if (a[j] > mx) { mx = a[j]; mi = j; } }
              out.push(mx);
              t.step({ line: L.out, msg: "Window [" + i + ".." + (i + k - 1) + "]: scanned " + k + " numbers, max = " + mx + ".", vars: { i: i, reads: reads },
                visuals: [{ type: "array", id: "a", label: "nums", values: a, marks: { [mi]: "good" }, ranges: [{ from: i, to: i + k - 1, label: "window" }] }, { type: "list", id: "o", label: "output", items: out.map(String) }] });
            }
            t.step({ line: L.out, tone: "good", msg: "Done: " + reads + " reads. Notice how most numbers were re-read k times.", vars: { reads: reads },
              visuals: [{ type: "array", id: "a", label: "nums", values: a }, { type: "list", id: "o", label: "output", items: out.map(String) }] });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Monotonic deque · O(n)", code: opt.code,
          summary: "The deque only keeps candidates, biggest at the front. Smaller older values get kicked out by bigger newer ones.",
          run: function (inp) {
            const a = inp.nums, k = inp.k, L = opt.L, t = DSA.trace(), n = a.length, out = [];
            const dq = [];
            const view = function (i, m) {
              const marks = {};
              dq.forEach(function (q, p) { marks[q] = p === 0 ? "good" : "active2"; });
              const lo = Math.max(0, i - k + 1);
              return [{ type: "array", id: "a", label: "nums", values: a, pointers: i < n ? { i: i } : {}, marks: Object.assign(marks, m || {}), ranges: i < n ? [{ from: lo, to: i, label: "window" }] : [] },
                { type: "list", id: "dq", label: "deque (front → back): index:value", items: dq.map(function (q, p) { return { text: q + ":" + a[q], cls: p === 0 ? "good" : "" }; }), empty: "empty" },
                { type: "list", id: "o", label: "output", items: out.map(String), empty: "none yet" }];
            };
            for (let i = 0; i < n; i++) {
              if (dq.length && dq[0] <= i - k) {
                const gone = dq.shift();
                t.step({ line: L.expire, msg: "Index " + gone + " fell out of the window. Pop it from the front.", vars: { i: i }, visuals: view(i, { [gone]: "dim" }) });
              }
              while (dq.length && a[dq[dq.length - 1]] <= a[i]) {
                const b = dq[dq.length - 1];
                t.step({ line: L.pop, msg: a[b] + " (index " + b + ") ≤ new " + a[i] + ": it can never be a max again. Pop it from the back.", vars: { i: i }, visuals: view(i, { [b]: "bad", [i]: "active" }) });
                dq.pop();
              }
              dq.push(i);
              t.step({ line: L.push, msg: "Push index " + i + " (" + a[i] + "). Deque values stay decreasing.", vars: { i: i }, visuals: view(i, { [i]: dq.length === 1 ? "good" : "active2" }) });
              if (i >= k - 1) {
                out.push(a[dq[0]]);
                t.step({ line: L.out, tone: "good", msg: "Window full. Max is at the front: " + a[dq[0]] + ".", vars: { i: i }, visuals: view(i) });
              }
            }
            t.step({ line: L.loop, tone: "good", msg: "Output [" + out.join(", ") + "]. Every index was pushed once and popped at most once: O(n).", visuals: view(n) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
