(function () {
  const stair = DSA.code(`
    int r = 0, c = n - 1;                        //@init
    while (r < m && c >= 0) {
        if (matrix[r][c] == target) return true; //@eq
        if (matrix[r][c] > target) c--;          //@left
        else r++;                                //@down
    }
    return false;                                //@none
  `);
  const opt = DSA.code(`
    int lo = 0, hi = m * n - 1;                  //@init
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        int v = matrix[mid / n][mid % n];        //@map
        if (v == target) return true;            //@eq
        if (v < target) lo = mid + 1;            //@right
        else hi = mid - 1;                       //@left
    }
    return false;                                //@none
  `);

  DSA.register({
    id: "search-a-2d-matrix",
    number: 74,
    title: "Search a 2D Matrix",
    difficulty: "M",
    pattern: "binary-search",
    java: "java/src/binarysearch/P0074_SearchA2DMatrix.java",
    statement: "<p>An <code>m × n</code> matrix has sorted rows, and each row starts after the previous row ends. Return whether <code>target</code> is in it, in <b>O(log(m·n))</b>.</p>",
    examples: [{ input: "matrix = [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 3", output: "true" }, { input: "same matrix, target = 13", output: "false" }],
    constraints: ["1 <= m, n <= 100"],
    cues: [
      "Rows sorted **and** each row continues the previous one: the matrix is just **one sorted array** written in rows.",
      "Map a flat index `k` to a cell: `row = k / n`, `col = k % n`.",
      "If only rows and columns are sorted separately (LeetCode 240), use the **staircase** from the top-right instead."
    ],
    thinking: [
      { title: "Brute force", body: "Scan all m·n cells." },
      { title: "Staircase: O(m + n)", body: "From the top-right corner: too big → move left, too small → move down. Each move discards a row or a column.", mode: "stair" },
      { title: "It's really one sorted list", body: "Read the matrix row by row and you get a sorted array of length m·n. Binary search over indices 0..m·n−1 and convert `mid` to `(mid / n, mid % n)`.", mode: "optimal" }
    ],
    solutions: [
      { name: "Scan all", time: "O(m·n)", space: "O(1)", note: "" },
      { name: "Staircase", time: "O(m + n)", space: "O(1)", note: "Works for 240 too." },
      { name: "Flattened binary search", time: "O(log(m·n))", space: "O(1)", note: "**Optimal.**" }
    ],
    pitfalls: ["Divide and mod by the number of **columns** n, not rows."],
    visualize: {
      inputs: [{ name: "matrix", type: "int[][]", default: "[[1,3,5,7],[10,11,16,20],[23,30,34,60]]" }, { name: "target", type: "int", default: "30" }],
      presets: [{ label: "target 13 (missing)", values: { matrix: [[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], target: 13 } }],
      validate: function (inp) {
        const mx = inp.matrix;
        if (!mx.length || mx.length > 6 || mx.some(function (r) { return r.length !== mx[0].length || !r.length; }) || mx[0].length > 7) return "Use a rectangular matrix up to 6 × 7.";
        const flat = [].concat.apply([], mx);
        for (let i = 1; i < flat.length; i++) if (flat[i] < flat[i - 1]) return "Rows must be sorted and each row must start after the previous one ends.";
        return null;
      },
      modes: [
        {
          id: "stair", name: "Staircase · O(m + n)", code: stair.code,
          run: function (inp) {
            const mx = inp.matrix, T = inp.target, L = stair.L, t = DSA.trace(), m = mx.length, n = mx[0].length;
            let r = 0, c = n - 1;
            const gone = {};
            const view = function (extra) { return [{ type: "grid", id: "g", label: "matrix", values: mx, marks: Object.assign({}, gone, extra || {}) }]; };
            t.step({ line: L.init, msg: "Start at the top-right corner: the biggest in its row, the smallest in its column.", vars: { r: r, c: c }, visuals: view({ [r + "," + c]: "active" }) });
            while (r < m && c >= 0) {
              const v = mx[r][c];
              if (v === T) { t.step({ line: L.eq, tone: "good", msg: "Found " + T + " at (" + r + ", " + c + ").", vars: { r: r, c: c }, visuals: view({ [r + "," + c]: "good" }) }); return t.frames; }
              if (v > T) {
                for (let rr = r; rr < m; rr++) gone[rr + "," + c] = "dim";
                t.step({ line: L.left, msg: v + " > " + T + ": everything below in this column is bigger. Drop column " + c + ".", vars: { r: r, c: c }, visuals: view({ [r + "," + c]: "bad" }) });
                c--;
              } else {
                for (let cc = 0; cc <= c; cc++) gone[r + "," + cc] = "dim";
                t.step({ line: L.down, msg: v + " < " + T + ": everything left in this row is smaller. Drop row " + r + ".", vars: { r: r, c: c }, visuals: view({ [r + "," + c]: "bad" }) });
                r++;
              }
            }
            t.step({ line: L.none, tone: "bad", msg: "Walked off the matrix: not found.", visuals: view() });
            return t.frames;
          }
        },
        {
          id: "optimal", name: "Flattened binary search · O(log mn)", code: opt.code,
          summary: "The bottom row shows the same matrix as one sorted array. `mid` maps to `(mid / n, mid % n)`.",
          run: function (inp) {
            const mx = inp.matrix, T = inp.target, L = opt.L, t = DSA.trace(), m = mx.length, n = mx[0].length;
            const flat = [].concat.apply([], mx);
            let lo = 0, hi = m * n - 1;
            const view = function (mid, cls) {
              const gm = {}, fm = {};
              for (let k = 0; k < flat.length; k++) if (k < lo || k > hi) { gm[Math.floor(k / n) + "," + (k % n)] = "dim"; fm[k] = "dim"; }
              if (mid != null) { gm[Math.floor(mid / n) + "," + (mid % n)] = cls || "active"; fm[mid] = cls || "active"; }
              const ptr = lo <= hi ? { lo: lo, hi: hi } : {};
              if (mid != null) ptr.mid = mid;
              return [{ type: "grid", id: "g", label: "matrix", values: mx, marks: gm },
                { type: "array", id: "f", label: "same data as one sorted array (index k → row k/" + n + ", col k%" + n + ")", values: flat, marks: fm, pointers: ptr, pointerColors: { lo: "#4cc2ff", hi: "#b388ff", mid: "#ff7a59" } }];
            };
            t.step({ line: L.init, msg: "Search flat indices 0.." + (m * n - 1) + ".", vars: { lo: lo, hi: hi }, visuals: view(null) });
            while (lo <= hi) {
              const mid = lo + Math.floor((hi - lo) / 2), v = flat[mid];
              const rc = "(" + Math.floor(mid / n) + ", " + (mid % n) + ")";
              if (v === T) { t.step({ line: L.eq, tone: "good", msg: "mid " + mid + " → cell " + rc + " = " + v + ". Found!", vars: { lo: lo, hi: hi, mid: mid }, visuals: view(mid, "good") }); return t.frames; }
              t.step({ line: v < T ? L.right : L.left, msg: "mid " + mid + " → cell " + rc + " = " + v + (v < T ? " < " + T + ": lo = " + (mid + 1) : " > " + T + ": hi = " + (mid - 1)) + ".", vars: { lo: lo, hi: hi, mid: mid }, visuals: view(mid) });
              if (v < T) lo = mid + 1; else hi = mid - 1;
            }
            t.step({ line: L.none, tone: "bad", msg: "Search space empty: not found.", visuals: view(null) });
            return t.frames;
          }
        }
      ]
    }
  });
})();
