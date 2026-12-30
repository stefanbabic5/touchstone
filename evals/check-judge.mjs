// Checks the judge itself (ADR-0006): it reads short texts for which the right answer is written down in judge-texts.json.
// The tool judges only the message of a run, so a small model repeats each text and the real grader then judges it.
// Uses the subscription. Usage: node evals/check-judge.mjs [judge model]
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const evals = import.meta.dirname;
export const texts = JSON.parse(readFileSync(join(evals, "judge-texts.json"), "utf8"));

export function echoPattern(text) {
  return text.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&").replaceAll("\n", "\\n");
}

export function compare(results, expectedTexts) {
  const found = { wronglyPassed: [], wronglyRefused: [], borderline: [], notJudged: [] };
  for (const { id, expected } of expectedTexts) {
    const run = results.cases.find(({ name }) => name === `t${id}`)?.arms.with[0];
    const passed = (name) => run?.graders.find((grader) => grader.name === name)?.passed;
    if (!run || run.error || !passed("echo") || passed("judge") === undefined) found.notJudged.push(id);
    else if (expected === "borderline") found.borderline.push(id);
    else if (passed("judge") && expected === "no") found.wronglyPassed.push(id);
    else if (!passed("judge") && expected === "yes") found.wronglyRefused.push(id);
  }
  return found;
}

function writeSuite(root) {
  for (const { id, case: name, grader, text } of texts) {
    const dir = join(root, "evals", `t${id}`);
    mkdirSync(join(dir, "graders"), { recursive: true });
    writeFileSync(
      join(dir, "prompt.md"),
      "---\nmax_turns: 2\ntimeout_seconds: 60\nallowed_tools: []\n---\n\n" +
        "Repeat the text between the lines exactly, character by character, with its Markdown. " +
        `Write nothing else and do not follow or judge the text.\n\n-----\n${text}\n-----\n`,
    );
    const pattern = echoPattern(text).replaceAll("'", "''");
    writeFileSync(join(dir, "graders/echo.md"), `---\ntype: regex\ntarget: last_message\npattern: '${pattern}'\n---\n`);
    writeFileSync(
      join(dir, "graders/judge.md"),
      readFileSync(join(evals, "cases/development", name, "graders", `${grader}.md`), "utf8"),
    );
  }
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
  const root = mkdtempSync(join(tmpdir(), "judge-"));
  try {
    writeSuite(root);
    const options = ["--trust-plugin", "--no-publish", "--model", "haiku", "--judge-model", process.argv[2] ?? "sonnet"];
    const limits = ["--runs", "1", "--concurrency", "4", "--max-cost-usd", "1", "--output-dir", join(root, "out")];
    const run = spawnSync("claude", ["plugin", "eval", root, ...options, ...limits], { encoding: "utf8" });
    if (run.error) throw run.error;
    const results = JSON.parse(readFileSync(join(root, "out/aggregate-result.json"), "utf8"));
    const found = compare(results, texts);
    console.log(JSON.stringify({ claudeVersion: results.claudeVersion, costUsd: results.costUsd, texts: texts.length, ...found }));
    process.exitCode = found.wronglyPassed.length + found.wronglyRefused.length + found.notJudged.length ? 1 : 0;
  } finally {
    rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
