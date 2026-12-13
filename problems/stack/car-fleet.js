(function () {
  const stk = DSA.code(`
    sort cars by position, closest to target first;    //@sort
    Deque<Double> stack = new ArrayDeque<>();          // arrival time of each fleet
    for (int i : order) {
        double time = (double) (target - position[i]) / speed[i];  //@time
        if (!stack.isEmpty() && time <= stack.peek()) continue;  //@merge
        stack.push(time);                              //@push
    }
    return stack.size();                               //@ret
  `);
  const opt = DSA.code(`
    sort cars by position, closest to target first;    //@sort
    int fleets = 0; double slowestAhead = 0;
    for (int i : order) {
        double time = (double) (target - position[i]) / speed[i];  //@time
        if (time > slowestAhead) {                     //@cmp
            fleets++; slowestAhead = time;             //@new
        }
    }
    return fleets;                                     //@ret
  `);
  const fmt = function (x) { return Math.round(x * 100) / 100; };
  const prep = function (inp) {
    const n = inp.position.length;
    const order = []; for (let i = 0; i < n; i++) order.push(i);
    order.sort(function (a, b) { return inp.position[b] - inp.position[a]; });
    const pos = order.map(function (i) { return inp.position[i]; });
    const spd = order.map(function (i) { return inp.speed[i]; });
    const time = order.map(function (i) { return (inp.target - inp.position[i]) / inp.speed[i]; });
    return { n: n, pos: pos, spd: spd, time: time };
  };

  DSA.register({
    id: "car-fleet",
    number: 853,
    title: "Car Fleet",
    difficulty: "M",
    pattern: "stack",
    java: "java/src/stack/P0853_CarFleet.java",
    statement: "<p><code>n</code> cars drive toward mile <code>target</code> on a one-lane road. Car <code>i</code> starts at <code>position[i]</code> with <code>speed[i]</code>. A car can't pass; if it catches a slower car it slows down and they move as one <b>fleet</b>. Catching up exactly at the target still counts as one fleet. How many fleets arrive?</p>",
    examples: [{ input: "target = 12, position = [10,8,0,5,3], speed = [2,4,1,1,3]", output: "3", explain: "Cars at 10 and 8 meet at 12; car 0 is alone; cars 5 and 3 meet at 6." }, { input: "target = 100, position = [0,2,4], speed = [4,2,1]", output: "1" }],
    constraints: ["1 <= n <= 10^5", "0 < target <= 10^6", "Positions are distinct and < target"],
    cues: ["Things that **can't pass each other**: process them in road order, closest to the finish first.", "Turn each car into one number, its **arrival time if alone**. Then it's a monotonic stack over times."],
    thinking: [
      { title: "Simulating is messy", body: "You could simulate the road hour by hour, but cars meet at fractional times. Find a number that decides merging instead." },
      { title: "Sort by position, look at arrival times", body: "Go from the car nearest the target backwards. If a car behind would arrive **no later** than the fleet right ahead, it catches it and merges (it's then slowed down, so the fleet's time doesn't change).", mode: "stack" },
      { title: "Only the fleet ahead matters", body: "The stack top is all you ever compare with, so one variable `slowestAhead` is enough.", mode: "optimal" }
    ],
    solutions: [{ name: "Sort + stack of arrival times", time: "O(n log n)", space: "O(n)", note: "Clear to visualise." }, { name: "Sort + one variable", time: "O(n log n)", space: "O(n) for the sort", note: "**Optimal.**" }],
    pitfalls: ["Integer division for time: cast to `double` first.", "Use `<=` when merging: arriving at the same moment means caught at the target, which counts as one fleet.", "Sorting `int[]` with a comparator needs `Integer[]` indices (or sort pairs)."],
    visualize: {
      inputs: [{ name: "target", type: "int", default: "12" }, { name: "position", type: "int[]", default: "[10,8,0,5,3]" }, { name: "speed", type: "int[]", default: "[2,4,1,1,3]" }],
      presets: [{ label: "all merge", values: { target: 100, position: [0, 2, 4], speed: [4, 2, 1] } }, { label: "no merges", values: { target: 10, position: [6, 8], speed: [3, 2] } }],
      validate: function (inp) {
        const p = inp.position, s = inp.speed;
        if (p.length < 1 || p.length > 10) return "Use 1 to 10 cars.";
        if (s.length !== p.length) return "position and speed need the same length.";
        if (inp.target < 1 || inp.target > 1000) return "Keep target in 1..1000.";
        if (p.some(function (x) { return x < 0 || x >= inp.target; })) return "Positions must be in [0, target).";
        if (new Set(p).size !== p.length) return "Positions must be distinct.";
        if (s.some(function (x) { return x < 1; })) return "Speeds must be positive.";
        return null;
      },
      modes: [
        {
          id: "stack", name: "Stack of arrival times", code: stk.code,
          run: function (inp) {
            const L = stk.L, t = DSA.trace(), c = prep(inp), st = [], keys = [];
            const vis = function (k, m) {
              const marks = {}; for (let j = 0; j < k; j++) marks[j] = "done"; if (k < c.n) marks[k] = m || "active";
              return [{ type: "array", id: "p", label: "position (sorted, closest to target first)", values: c.pos, pointers: k < c.n ? { car: k } : {}, marks: marks, showIndex: false },
                { type: "array", id: "v", label: "speed", values: c.spd, marks: marks, showIndex: false },
                { type: "array", id: "t", label: "hours to target if alone", values: c.time.map(fmt), marks: marks, showIndex: false },
                { type: "stack", id: "s", label: "fleets: arrival time (top = fleet just ahead)", items: st.map(fmt), keys: keys.slice() }];
            };
            t.step({ line: L.sort, msg: "Sort by position, nearest the target (" + inp.target + ") first. Each car's time = (target − position) / speed.", vars: { target: inp.target }, visuals: vis(-1) });
            for (let k = 0; k < c.n; k++) {
              const time = c.time[k];
              t.step({ line: L.time, msg: "Car at " + c.pos[k] + ": (" + inp.target + " − " + c.pos[k] + ") / " + c.spd[k] + " = " + fmt(time) + " h.", vars: { time: fmt(time), fleetAhead: st.length ? fmt(st[st.length - 1]) : "none" }, visuals: vis(k) });
              if (st.length && time <= st[st.length - 1]) {
                t.step({ line: L.merge, tone: "good", msg: fmt(time) + " ≤ " + fmt(st[st.length - 1]) + ": it would arrive no later than the fleet ahead, so it **catches it** and joins.", vars: { fleets: st.length }, visuals: vis(k, "good") });
              } else {
                st.push(time); keys.push(k);
                t.step({ line: L.push, tone: "info", msg: st.length === 1 ? "First car: it leads fleet 1." : fmt(time) + " > " + fmt(st[st.length - 2]) + ": too slow to catch up. **New fleet**.", vars: { fleets: st.length }, visuals: vis(k, "compare") });
              }
            }
            t.step({ line: L.ret, tone: "good", msg: "Fleets = stack size = **" + st.length + "**.", visuals: vis(c.n) });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "One variable · O(n log n)", code: opt.code,
          run: function (inp) {
            const L = opt.L, t = DSA.trace(), c = prep(inp);
            let fleets = 0, slow = 0;
            const vis = function (k, m) {
              const marks = {}; for (let j = 0; j < k; j++) marks[j] = "done"; if (k < c.n) marks[k] = m || "active";
              return [{ type: "array", id: "p", label: "position (sorted)", values: c.pos, pointers: k < c.n ? { car: k } : {}, marks: marks, showIndex: false },
                { type: "array", id: "t", label: "hours to target if alone", values: c.time.map(fmt), marks: marks, showIndex: false }];
            };
            t.step({ line: L.sort, msg: "Sort by position, nearest the target first.", vars: { fleets: 0, slowestAhead: 0 }, visuals: vis(-1) });
            for (let k = 0; k < c.n; k++) {
              const time = c.time[k];
              if (time > slow) {
                fleets++; slow = time;
                t.step({ line: L.new, tone: "info", msg: fmt(time) + " > slowestAhead: new fleet #" + fleets + ".", vars: { time: fmt(time), fleets: fleets, slowestAhead: fmt(slow) }, visuals: vis(k, "compare") });
              } else {
                t.step({ line: L.cmp, tone: "good", msg: fmt(time) + " ≤ " + fmt(slow) + ": merges into the fleet ahead.", vars: { time: fmt(time), fleets: fleets, slowestAhead: fmt(slow) }, visuals: vis(k, "good") });
              }
            }
            t.step({ line: L.ret, tone: "good", msg: "**" + fleets + "** fleets.", vars: { fleets: fleets }, visuals: vis(c.n) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
