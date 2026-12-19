import { cp, mkdir, rm, copyFile, access } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(root, "web");
const output = path.join(root, "dist");
const requiredPwaFiles = ["manifest.json","sw.js","assets/pwa-192.svg","assets/pwa-512.svg","assets/pwa-maskable-512.svg"];

for (const relativePath of requiredPwaFiles) await access(path.join(source, relativePath));
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(source, output, { recursive: true });
await copyFile(path.join(root, "dna_engine.js"), path.join(output, "dna_engine.js"));
for (const relativePath of requiredPwaFiles) await access(path.join(output, relativePath));

console.log("Static PWA build created at dist/ (app shell, manifest, SVG icons, service worker, and parity-tested DNA engine).");
