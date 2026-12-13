# DSA Visualized

**Live site:** https://yash-ingolikar.github.io/dsa-visualized/

200 LeetCode problems grouped by pattern (120 core + 80 stretch), in an 8-week order, with:

- **Java solutions** for every animated problem, from brute force to optimal, with the problem statement and complexity in the file, and self-tests in `main()`.
- **Step-by-step animations**: run the brute force and the optimal approach on your own input, step forwards and backwards, and watch the running Java line highlight.
- **"From brute force to optimal"** walkthroughs: what the brute force wastes, the key insight, pattern recognition cues, pitfalls and follow-ups.
- **Progress tracking** (stored in your browser): mark problems ✓ Solved or ↻ Revisit.

See [STUDY_PLAN.md](STUDY_PLAN.md) for the 8-week DSA + system design plan.

## Run locally

The site is plain HTML/JS, no framework and no install.

```bash
npx serve .            # or: python -m http.server 8000
```

Open the printed URL. (Opening `index.html` straight from disk works except for the Java tab, which needs a server to fetch files.)

Run all Java solutions' self-tests:

```bash
node tools/build.mjs --java
# or a single file (Java 11+ can run a source file directly):
java java/src/twopointers/P0167_TwoSumII.java
```

## Layout

```
index.html                 app shell
assets/js/core.js          registry, lazy loading, progress storage, DSA.code / DSA.trace helpers
assets/js/viz.js           visual renderers (array, bars, list, map, text) and the step player
assets/js/app.js           pages and router
data/roadmap.js            the 200-problem plan, by pattern and week (data only)
data/manifest.js           generated: which problems/patterns have animations
patterns/<pattern>.js      pattern deep-dive: cues, templates, a demo animation
problems/<pattern>/<slug>.js   one problem: statement, walkthrough, visualizer modes
java/src/<package>/P####_Name.java   Java solutions with tests
tools/build.mjs            validates everything and writes data/manifest.js
```

## Add a new problem

1. **Java**: create `java/src/<package>/P0001_TwoSum.java` with the statement in the header comment, one static method per approach (brute force → optimal), and a `main()` that checks them. Copy an existing file as a template.
2. **Module**: create `problems/<pattern-id>/<leetcode-slug>.js` (the file name must be the LeetCode slug). Copy an existing module, for example `problems/two-pointers/two-sum-ii-input-array-is-sorted.js`, and edit:
   - `statement`, `examples`, `constraints`, `cues`, `thinking` (steps; `mode` links a step to an animation), `solutions`, `pitfalls`.
   - `visualize.inputs` / `presets` / `validate`, and `modes`: each mode has Java `code` and a `run(input)` that returns frames.
3. **Frames**: inside `run`, call `t.step({ line, msg, vars, visuals })` for each moment you want to show. Mark lines in the code with `//@name` and use `L.name`:
   ```js
   const opt = DSA.code(`
     while (left < right) {   //@loop
   `);
   t.step({ line: opt.L.loop, msg: "…", vars: { left, right },
            visuals: [{ type: "array", values: nums, pointers: { left, right }, marks: { [left]: "active" } }] });
   ```
   Visual types: `array` (values, keys, pointers, marks, ranges), `bars` (values, water, area, pointers), `list` (items), `map` (entries), `text` (value). Marks: `active`, `active2`, `compare`, `good`, `bad`, `done`, `dim`, `skip`, `empty`. Pass stable `keys` to make swaps animate.
4. Run `node tools/build.mjs --java`. It runs every animation on its default input and presets, runs the Java tests, and updates `data/manifest.js`. Commit and push: GitHub Actions validates and deploys.

If the problem isn't in `data/roadmap.js`, it still appears under its pattern. Add a row there to place it in the study order.

New visual type? Register it from any script: `DSA.viz.renderers.myType = { create(el, spec) {…}, update(state, spec) {…} }`.

## Deploy

- **GitHub Pages**: `.github/workflows/pages.yml` validates and deploys on every push to `main` (Settings → Pages → Source: GitHub Actions).
- **Cloudflare Pages** (optional mirror): in the Cloudflare dashboard, Workers & Pages → Create → Pages → connect this repo. Build command: `node tools/build.mjs`, output directory: `/`.
