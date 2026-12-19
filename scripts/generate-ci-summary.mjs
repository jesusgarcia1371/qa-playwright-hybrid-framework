import console from 'node:console';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

/**
 * Aggregates qa-metrics.json files across CI matrix shards and writes
 * a clean executive Markdown dashboard into $GITHUB_STEP_SUMMARY.
 */
function findMetricsFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findMetricsFiles(fullPath));
    } else if (entry.name === 'qa-metrics.json') {
      results.push(fullPath);
    }
  }
  return results;
}

const searchRoot = process.argv[2] ?? 'all-metrics';
const files = findMetricsFiles(searchRoot);

if (files.length === 0) {
  console.log(`No qa-metrics.json files found under "${searchRoot}".`);
  process.exit(0);
}

const allTests = [];
for (const file of files) {
  const data = JSON.parse(fs.readFileSync(file, 'utf-8'));
  if (Array.isArray(data.tests)) {
    allTests.push(...data.tests);
  }
}

const passed = allTests.filter((t) => t.status === 'passed').length;
const flaky = allTests.filter((t) => t.status === 'flaky').length;
const failed = allTests.filter((t) => t.status === 'failed').length;
const skipped = allTests.filter((t) => t.status === 'skipped').length;
const total = allTests.length;
const passRate = total > 0 ? (((passed + flaky) / total) * 100).toFixed(1) : '0.0';

const byProject = new Map();
for (const test of allTests) {
  const current = byProject.get(test.project) ?? {
    passed: 0,
    flaky: 0,
    failed: 0,
    totalMs: 0,
    count: 0,
  };
  if (test.status === 'passed') current.passed += 1;
  else if (test.status === 'flaky') current.flaky += 1;
  else if (test.status === 'failed') current.failed += 1;
  current.totalMs += test.durationMs;
  current.count += 1;
  byProject.set(test.project, current);
}

const slowest = [...allTests]
  .sort((a, b) => b.durationMs - a.durationMs)
  .slice(0, 5);

const lines = [
  '## QA Automation Telemetry Summary',
  '',
  `| Total Tests | Passed | Flaky | Failed | Skipped | Pass Rate |`,
  `| :---: | :---: | :---: | :---: | :---: | :---: |`,
  `| **${total}** | ${passed} | ${flaky} | ${failed} | ${skipped} | **${passRate}%** |`,
  '',
  '### Breakdown by Suite',
  '',
  '| Suite | Passed | Flaky | Failed | Avg Duration |',
  '| :--- | :---: | :---: | :---: | :---: |',
];

for (const [project, stats] of [...byProject.entries()].sort()) {
  const avg = stats.count > 0 ? `${Math.round(stats.totalMs / stats.count)}ms` : '0ms';
  lines.push(
    `| \`${project}\` | ${stats.passed} | ${stats.flaky} | ${stats.failed} | ${avg} |`
  );
}

lines.push(
  '',
  '### Top 5 Slowest Tests (SLO Visibility)',
  '',
  '| Suite | Test | Duration | Budget | Status |',
  '| :--- | :--- | :---: | :---: | :---: |'
);

for (const test of slowest) {
  const flag = test.exceededBudget ? 'WARN' : 'OK';
  lines.push(
    `| \`${test.project}\` | ${test.title} | ${test.durationMs}ms | ${test.budgetMs}ms | ${flag} |`
  );
}

const markdown = `${lines.join('\n')}\n`;
const summaryPath = process.env.GITHUB_STEP_SUMMARY;
if (summaryPath) {
  fs.appendFileSync(summaryPath, markdown, 'utf-8');
  console.log(`Wrote CI telemetry dashboard to ${summaryPath}`);
} else {
  console.log(markdown);
}
