// Checks every case without Claude: the size label, the tests of the changed project
// and, where a case has a proof, that the planted fault is real.
// Usage: node evals/check-cases.mjs [part of a case name]
import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const evals = import.meta.dirname;
const modules = join(evals, "fixtures/shared-notes/node_modules");
const parallel = 4;

export function sizeOf(patch) {
  const files = new Set();
  let lines = 0;
  let counted = false;
  let inHunk = false;
  for (const line of patch.split("\n")) {
    if (line.startsWith("diff --git ")) {
      const path = line.split(" b/").at(-1);
      counted = !path.startsWith("tests/");
      inHunk = false;
      if (counted) files.add(path);
    } else if (line.startsWith("@@")) {
      inHunk = true;
    } else if (counted && inHunk && /^[+-]/.test(line)) {
      lines++;
    }
  }
  return { lines, files: files.size };
}

function run(command, args, cwd) {
  return new Promise((done) => {
    const child = spawn(command, args, { cwd });
    let output = "";
    child.stdout.on("data", (data) => (output += data));
    child.stderr.on("data", (data) => (output += data));
    child.on("error", (error) => done({ ok: false, output: String(error) }));
    child.on("close", (code) => done({ ok: code === 0, output }));
  });
}

async function check(dir) {
  const problems = [];
  const yaml = readFileSync(join(dir, "case.yaml"), "utf8");
  const tags = yaml.match(/^tags: \[(.*)\]$/m)[1].split(", ");
  const size = sizeOf(readFileSync(join(dir, "change.patch"), "utf8"));
  const fits = size.lines <= 10 && size.files === 1;

  if (tags.includes("small") === tags.includes("normal")) problems.push("needs exactly one size label");
  if (tags.includes("small") && !fits) problems.push(`not small: ${size.lines} lines, ${size.files} files`);

  const work = mkdtempSync(join(tmpdir(), "case-"));
  try {
    const scaffold = await run("bash", [join(dir, "scaffold.sh").replaceAll("\\", "/")], work);
    if (!scaffold.ok) return [...problems, `scaffold failed: ${scaffold.output}`];

    if (tags.includes("parking")) {
      const tests = await run("dotnet", ["test", "--nologo"], work);
      if (!tests.ok) problems.push(`tests fail: ${tests.output}`);
      if (existsSync(join(dir, "Proof.cs"))) {
        cpSync(join(dir, "Proof.cs"), join(work, "tests/Parking.Tests/Proof.cs"));
        const proof = await run("dotnet", ["test", "--nologo", "--filter", "FullyQualifiedName~Proof"], work);
        if (!/Failed: +1, Passed: +0/.test(proof.output)) problems.push(`proof does not fail as a test: ${proof.output}`);
      }
    } else {
      symlinkSync(modules, join(work, "node_modules"), "junction");
      const types = await run(process.execPath, [join(modules, "typescript/bin/tsc")], work);
      if (!types.ok) problems.push(`type check fails: ${types.output}`);
      const tests = await run(process.execPath, ["--test"], work);
      if (!tests.ok) problems.push(`tests fail: ${tests.output}`);
      if (existsSync(join(dir, "proof.test.ts"))) {
        cpSync(join(dir, "proof.test.ts"), join(work, "tests/proof.test.ts"));
        const types = await run(process.execPath, [join(modules, "typescript/bin/tsc")], work);
        const proof = await run(process.execPath, ["--test", "tests/proof.test.ts"], work);
        if (!types.ok || proof.ok) problems.push(`proof does not fail as a test: ${types.output}${proof.output}`);
      }
    }
  } finally {
    rmSync(join(work, "node_modules"), { force: true, recursive: false });
    rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
  return problems;
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  if (!existsSync(modules)) {
    console.error("Run `npm ci` in evals/fixtures/shared-notes first.");
    process.exit(1);
  }
  const queue = ["development", "held-out"]
    .flatMap((set) => readdirSync(join(evals, "cases", set)).map((name) => join(evals, "cases", set, name)))
    .filter((dir) => dir.includes(process.argv[2] ?? ""));
  let failed = queue.length === 0;
  const worker = async () => {
    for (let dir = queue.shift(); dir; dir = queue.shift()) {
      const problems = await check(dir);
      failed ||= problems.length > 0;
      console.log(`${problems.length ? "FAIL" : "ok  "} ${dir.slice(evals.length + 7)}`);
      for (const problem of problems) console.log(`     ${problem}`);
    }
  };
  await Promise.all(Array.from({ length: parallel }, worker));
  process.exit(failed ? 1 : 0);
}
