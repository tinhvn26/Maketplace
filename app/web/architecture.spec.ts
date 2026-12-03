import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, normalize, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Feature-based layout: app/ (routes) -> features/<name>/ -> shared/. See README "Cấu trúc thư mục".
const ROOT = dirname(fileURLToPath(import.meta.url));
const IMPORT = /(?:from|import|mock)\s*\(?\s*["']((?:@\/|\.\.?\/)[^"']+)["']/g;

function sources(dir: string): string[] {
  return readdirSync(join(ROOT, dir)).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(join(ROOT, path)).isDirectory()) return sources(path);
    return /\.tsx?$/.test(name) ? [path.split(sep).join("/")] : [];
  });
}

/** "features/cart", "shared/ui", "app" or null, for a repo-relative path. */
function unitOf(path: string): string | null {
  const [top, name] = path.split("/");
  if (top === "features" || top === "shared") return name ? `${top}/${name}` : null;
  return top === "app" ? "app" : null;
}

function importsOf(file: string): string[] {
  const text = readFileSync(join(ROOT, file), "utf8");
  return [...text.matchAll(IMPORT)].map(([, spec]) =>
    spec.startsWith("@/") ? spec.slice(2) : relative(ROOT, normalize(join(ROOT, dirname(file), spec))).split(sep).join("/"),
  );
}

const files = ["app", "features", "shared"].flatMap(sources);
const edges = files.flatMap((file) => importsOf(file).map((target) => ({ file, from: unitOf(file), to: unitOf(target) })));

export function findCycle(graph: Map<string, Set<string>>): string[] | null {
  const state = new Map<string, "visiting" | "done">();
  const walk = (node: string, path: string[]): string[] | null => {
    if (state.get(node) === "visiting") return [...path.slice(path.indexOf(node)), node];
    if (state.get(node) === "done") return null;
    state.set(node, "visiting");
    for (const next of graph.get(node) ?? []) {
      const cycle = walk(next, [...path, node]);
      if (cycle) return cycle;
    }
    state.set(node, "done");
    return null;
  };
  for (const node of graph.keys()) {
    const cycle = walk(node, []);
    if (cycle) return cycle;
  }
  return null;
}

describe("architecture", () => {
  it("keeps shared/ independent of features and routes", () => {
    const bad = edges.filter((e) => e.from?.startsWith("shared/") && (e.to === "app" || e.to?.startsWith("features/")));
    expect(bad.map((e) => `${e.file} -> ${e.to}`)).toEqual([]);
  });

  it("keeps features independent of routes", () => {
    const bad = edges.filter((e) => e.from?.startsWith("features/") && e.to === "app");
    expect(bad.map((e) => `${e.file} -> app`)).toEqual([]);
  });

  it("has no dependency cycle between features", () => {
    const graph = new Map<string, Set<string>>();
    for (const { from, to } of edges) {
      if (!from?.startsWith("features/") || !to?.startsWith("features/") || from === to) continue;
      graph.set(from, (graph.get(from) ?? new Set()).add(to));
    }
    expect(findCycle(graph)).toBeNull();
  });

  it("detects a cycle when there is one", () => {
    const graph = new Map([
      ["features/a", new Set(["features/b"])],
      ["features/b", new Set(["features/a"])],
    ]);
    expect(findCycle(graph)).toEqual(["features/a", "features/b", "features/a"]);
  });
});
