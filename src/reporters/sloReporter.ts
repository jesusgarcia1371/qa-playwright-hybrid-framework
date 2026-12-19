import fs from 'node:fs';
import path from 'node:path';
import type {
  FullConfig,
  FullResult,
  Reporter,
  Suite,
  TestCase,
  TestResult,
} from '@playwright/test/reporter';

interface TestMetric {
  title: string;
  project: string;
  status: string;
  durationMs: number;
  retries: number;
  exceededBudget: boolean;
  budgetMs: number;
}

interface QaMetricsSummary {
  generatedAt: string;
  overallStatus: FullResult['status'];
  totalDurationMs: number;
  totals: {
    passed: number;
    failed: number;
    flaky: number;
    skipped: number;
    slowBudgetWarnings: number;
  };
  slowestTests: TestMetric[];
  tests: TestMetric[];
}

const SUITE_BUDGET_MS: Record<string, number> = {
  api: 2_500,
  security: 3_000,
  accessibility: 8_000,
  'e2e-chromium': 15_000,
  'e2e-firefox': 18_000,
  'mobile-responsive': 15_000,
};

/**
 * Custom Playwright Reporter that enforces per-suite test execution speed SLOs,
 * tracks flake retries, and emits structured telemetry to test-results/qa-metrics.json.
 */
class SloTelemetryReporter implements Reporter {
  private readonly records = new Map<string, TestMetric>();
  private startTime = 0;

  onBegin(_config: FullConfig, _suite: Suite): void {
    this.startTime = Date.now();
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const project = test.parent.project()?.name ?? 'default';
    const budgetMs = SUITE_BUDGET_MS[project] ?? 15_000;
    const key = `${project}::${test.titlePath().join(' > ')}`;

    const outcome = test.outcome();
    const status =
      outcome === 'flaky'
        ? 'flaky'
        : result.status === 'passed'
          ? 'passed'
          : result.status === 'skipped'
            ? 'skipped'
            : 'failed';

    this.records.set(key, {
      title: test.title,
      project,
      status,
      durationMs: result.duration,
      retries: result.retry,
      exceededBudget: result.duration > budgetMs,
      budgetMs,
    });
  }

  onEnd(result: FullResult): void {
    const tests = [...this.records.values()];
    const totals = {
      passed: tests.filter((t) => t.status === 'passed').length,
      failed: tests.filter((t) => t.status === 'failed').length,
      flaky: tests.filter((t) => t.status === 'flaky').length,
      skipped: tests.filter((t) => t.status === 'skipped').length,
      slowBudgetWarnings: tests.filter((t) => t.exceededBudget).length,
    };

    const slowestTests = [...tests]
      .sort((a, b) => b.durationMs - a.durationMs)
      .slice(0, 5);

    const summary: QaMetricsSummary = {
      generatedAt: new Date().toISOString(),
      overallStatus: result.status,
      totalDurationMs: Date.now() - this.startTime,
      totals,
      slowestTests,
      tests,
    };

    const outputDir = path.resolve(process.cwd(), 'test-results');
    fs.mkdirSync(outputDir, { recursive: true });
    fs.writeFileSync(
      path.join(outputDir, 'qa-metrics.json'),
      JSON.stringify(summary, null, 2),
      'utf-8'
    );

    const slowTests = tests.filter((t) => t.exceededBudget);
    console.log(
      `\n[SLO Telemetry] Passed: ${totals.passed} | Flaky: ${totals.flaky} | Failed: ${totals.failed} | Slow SLO Warnings: ${totals.slowBudgetWarnings}`
    );
    if (slowTests.length > 0) {
      for (const s of slowTests) {
        console.log(
          `  ⚠ [${s.project}] "${s.title}" took ${s.durationMs}ms (budget: ${s.budgetMs}ms)`
        );
      }
    }
  }
}

export default SloTelemetryReporter;
