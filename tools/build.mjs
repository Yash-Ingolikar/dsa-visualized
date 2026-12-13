#!/usr/bin/env node
/*
 * Builds data/manifest.js and validates every problem module.
 *
 *   node tools/build.mjs          validate modules + write manifest
 *   node tools/build.mjs --java   also compile and run every Java file (needs JDK 17+)
 *
 * Validation runs every visualizer mode on its default input and on every preset, so a broken
 * animation fails the build instead of failing in the browser.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const rel = (p) => path.relative(ROOT, p).split(path.sep).join("/");
const errors = [];
const fail = (where, msg) => errors.push(`${where}: ${msg}`);

function walk(dir, ext) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p, ext) : p.endsWith(ext) ? [p] : [];
  }).sort();
}

const ctx = { console, JSON, Math, Object, Array, String, Number, Set, Map, Error };
ctx.window = ctx;
vm.createContext(ctx);
const load = (file) => vm.runInContext(fs.readFileSync(file, "utf8"), ctx, { filename: rel(file) });
for (const f of ["assets/js/core.js", "assets/js/highlight.js", "assets/js/viz.js", "data/roadmap.js"]) load(path.join(ROOT, f));
const D = ctx.DSA;
const patternIds = new Set(D.roadmap.patterns.map((p) => p.id));
const manifest = { problems: {}, patterns: {} };

// ---- pattern modules ----
for (const file of walk(path.join(ROOT, "patterns"), ".js")) {
  const before = new Set(Object.keys(D.patternModules));
  try { load(file); } catch (e) { fail(rel(file), e.message); continue; }
  const added = Object.keys(D.patternModules).filter((k) => !before.has(k));
  if (added.length !== 1) { fail(rel(file), "must call DSA.registerPattern exactly once"); continue; }
  const id = added[0];
  if (!patternIds.has(id)) fail(rel(file), `pattern id "${id}" is not in data/roadmap.js`);
  if (D.patternModules[id].visualize) checkVisualizer(rel(file), D.patternModules[id].visualize);
  manifest.patterns[id] = { path: rel(file) };
}

// ---- problem modules ----
for (const file of walk(path.join(ROOT, "problems"), ".js")) {
  const where = rel(file);
  const before = new Set(Object.keys(D.problems));
  try { load(file); } catch (e) { fail(where, e.message); continue; }
  const added = Object.keys(D.problems).filter((k) => !before.has(k));
  if (added.length !== 1) { fail(where, "must call DSA.register exactly once"); continue; }
  const p = D.problems[added[0]];
  for (const k of ["id", "number", "title", "difficulty", "pattern", "statement", "java", "visualize"]) if (p[k] == null) fail(where, `missing "${k}"`);
  if (path.basename(file, ".js") !== p.id) fail(where, `file name must equal the id "${p.id}"`);
  if (!patternIds.has(p.pattern)) fail(where, `unknown pattern "${p.pattern}"`);
  if (path.basename(path.dirname(file)) !== p.pattern) fail(where, `must live in problems/${p.pattern}/`);
  if (!["E", "M", "H"].includes(p.difficulty)) fail(where, "difficulty must be E, M or H");
  if (p.java && !fs.existsSync(path.join(ROOT, p.java))) fail(where, `java file not found: ${p.java}`);
  if (p.thinking) for (const t of p.thinking) if (t.mode && !p.visualize.modes.some((m) => m.id === t.mode)) fail(where, `thinking step links unknown mode "${t.mode}"`);
  if (p.visualize) checkVisualizer(where, p.visualize);
  manifest.problems[p.id] = { path: where, number: p.number, title: p.title, difficulty: p.difficulty, pattern: p.pattern };
}

function checkVisualizer(where, v) {
  if (!Array.isArray(v.modes) || !v.modes.length) return fail(where, "visualize.modes must be a non-empty array");
  const inputs = [{ label: "default", values: Object.fromEntries((v.inputs || []).map((f) => [f.name, f.default])) , raw: true }]
    .concat((v.presets || []).map((p) => ({ label: `preset "${p.label}"`, values: p.values, raw: false })));
  for (const m of v.modes) {
    if (!m.id || !m.name || typeof m.run !== "function" || typeof m.code !== "string") { fail(where, `mode ${m.id}: needs id, name, code, run`); continue; }
    const nLines = m.code.split("\n").length;
    for (const inp of inputs) {
      try {
        const input = {};
        for (const f of v.inputs || []) {
          const val = inp.values[f.name] ?? f.default;
          input[f.name] = inp.raw || typeof val === "string" && f.type !== "string" ? D.viz.parseInput(f, val) : val;
        }
        if (v.validate) { const msg = v.validate(input); if (msg) throw new Error("validate() rejected it: " + msg); }
        const frames = m.run(input);
        if (!Array.isArray(frames) || !frames.length) throw new Error("run() returned no frames");
        frames.forEach((fr, i) => {
          for (const ln of [].concat(fr.line || [])) if (ln < 1 || ln > nLines) throw new Error(`frame ${i} highlights line ${ln}, code has ${nLines}`);
          for (const vis of fr.visuals || []) if (!D.viz.renderers[vis.type]) throw new Error(`frame ${i} uses unknown visual "${vis.type}"`);
        });
      } catch (e) {
        fail(where, `mode "${m.id}" on ${inp.label}: ${e.message}`);
      }
    }
  }
}

// ---- Java ----
if (process.argv.includes("--java")) {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "dsa-java-"));
  const files = walk(path.join(ROOT, "java", "src"), ".java");
  try {
    execFileSync("javac", ["-d", out, ...files], { stdio: "pipe" });
    for (const f of files) {
      const src = fs.readFileSync(f, "utf8");
      const pkg = (src.match(/^package\s+([\w.]+);/m) || [])[1];
      const cls = (pkg ? pkg + "." : "") + path.basename(f, ".java");
      if (!/static void main\(/.test(src)) continue;
      try { execFileSync("java", ["-ea", "-cp", out, cls], { stdio: "pipe" }); }
      catch (e) { fail(rel(f), "tests failed:\n" + (e.stdout || "") + (e.stderr || "")); }
    }
    console.log(`java: compiled and ran ${files.length} files`);
  } catch (e) {
    fail("javac", String(e.stderr || e.message));
  }
}

if (errors.length) {
  console.error(`\n${errors.length} problem(s):\n- ` + errors.join("\n- "));
  process.exit(1);
}
const banner = "/* Generated by tools/build.mjs. Do not edit by hand: run `node tools/build.mjs`. */\n";
fs.writeFileSync(path.join(ROOT, "data", "manifest.js"), banner + "window.DSA = window.DSA || {};\nDSA.manifest = " + JSON.stringify(manifest, null, 1) + ";\n");
console.log(`ok: ${Object.keys(manifest.problems).length} problem modules, ${Object.keys(manifest.patterns).length} pattern modules`);
