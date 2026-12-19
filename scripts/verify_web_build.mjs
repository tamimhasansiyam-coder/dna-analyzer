import { access, readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("dist");
const html = await readFile(path.join(root, "index.html"), "utf8");
const app = await readFile(path.join(root, "app.js"), "utf8");
const checks = [
  ["index.html", path.join(root, "index.html")],
  ["theme.css", path.join(root, "theme.css")],
  ["animations.css", path.join(root, "animations.css")],
  ["app.js", path.join(root, "app.js")],
  ["ui_animations.js", path.join(root, "ui_animations.js")],
  ["dna_engine.js", path.join(root, "dna_engine.js")]
];
for (const [label, file] of checks) {
  await access(file);
  console.log("OK", label);
}
for (const match of html.matchAll(/(?:src|href)="\.\/([^"]+)"/g)) {
  const target = match[1];
  if (target.endsWith(".css") || target.endsWith(".js")) await access(path.join(root, target));
}
for (const match of app.matchAll(/from\s+["']\.\/([^"']+)["']/g)) {
  await access(path.join(root, match[1]));
  console.log("OK app import", match[1]);
}
if (!app.includes("analyzeDNA") || !app.includes("generateSummary")) {
  throw new Error("Frontend is not wired to the DNA engine and summary generator.");
}
console.log("Static output verification: PASS");
