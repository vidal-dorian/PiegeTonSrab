import { runSolution } from "../src/coop/bots";
const [id, n, t0, t1] = process.argv.slice(2);
const lv = await import(`../src/coop/levels/${id}.ts`);
const sol = await import(`../src/coop/levels/${id}.solution.ts`);
const def = Object.values(lv).find((v: any) => v && v.rows) as any;
runSolution(def, Number(n), sol.solution, { every: 6, trace: (w, ph) => { const t = w.tick / 120; if (t >= Number(t0) && t <= Number(t1)) console.log(t.toFixed(2), ph.slice(0, 30), w.bodies.map((b) => `${b.cx.toFixed(2)},${(b.y + b.height).toFixed(2)}${b.grounded ? "" : "^"}`).join("  "), w.props.crumbles?.map((c) => `${c.t.toFixed(1)}${c.broken ? "X" : ""}`).join(" ")); } });
