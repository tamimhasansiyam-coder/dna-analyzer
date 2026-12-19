import { cp, mkdir, rm, copyFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(root, "web");
const output = path.join(root, "dist");
await rm(output, { recursive:true, force:true });
await mkdir(output, { recursive:true });
await cp(source, output, { recursive:true });
await copyFile(path.join(root, "dna_engine.js"), path.join(output, "dna_engine.js"));
console.log("Static web build created at dist/ (HTML, CSS, UI modules, and parity-tested DNA engine).");
