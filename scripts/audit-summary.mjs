import { readFileSync } from "node:fs";

const categories = ["performance", "accessibility", "best-practices", "seo"];
const findingCategories = ["accessibility", "best-practices", "seo"];
const metrics = [
  "first-contentful-paint",
  "largest-contentful-paint",
  "total-blocking-time",
  "cumulative-layout-shift",
  "speed-index",
];
const maxItems = 5;

const report = JSON.parse(readFileSync(process.argv[2], "utf8"));
const percent = (score) =>
  typeof score === "number" ? Math.round(score * 100) : "n/a";

// Находка — проваленная бинарная проверка: scoreDisplayMode "binary" и score 0.
function failedChecks(categoryId) {
  const checks = [];
  for (const ref of report.categories?.[categoryId]?.auditRefs ?? []) {
    const audit = report.audits?.[ref.id];
    if (audit?.scoreDisplayMode === "binary" && audit.score === 0) {
      checks.push({ ...audit, category: categoryId });
    }
  }
  return checks;
}

function describeItem(item) {
  if (item.node) {
    const lines = [(item.node.snippet ?? "").trimEnd()];
    if (item.node.nodeLabel) lines.push(`  text: ${item.node.nodeLabel}`);
    if (item.node.selector) lines.push(`  selector: ${item.node.selector}`);
    if (item.node.explanation) {
      lines.push(`  ${item.node.explanation.replaceAll("\n", "\n  ")}`);
    }
    return lines.join("\n");
  }
  const fields = Object.entries(item).filter(([, value]) => typeof value !== "object");
  return JSON.stringify(Object.fromEntries(fields));
}

function describeFinding(finding) {
  const prefix = report.training ? "training:" : "";
  const lines = [`### ${prefix}lighthouse:${finding.id}`];
  lines.push(`- Category: ${finding.category}`);
  lines.push(`- Title: ${finding.title}`);
  if (finding.displayValue) lines.push(`- Display: ${finding.displayValue}`);
  if (finding.description) lines.push(`- Meaning: ${finding.description}`);
  const items = finding.details?.items ?? [];
  if (items.length > 0) {
    lines.push(`- Where (${Math.min(items.length, maxItems)} of ${items.length}):`);
    items.slice(0, maxItems).forEach((item, index) => {
      lines.push(`${index + 1}. ${describeItem(item)}`);
    });
  }
  return lines.join("\n");
}

const findings = [];
for (const categoryId of findingCategories) {
  findings.push(...failedChecks(categoryId));
}
const performance = report.categories?.performance;
if (typeof performance?.score === "number" && performance.score < 0.9) {
  findings.unshift({
    id: "performance-score",
    category: "performance",
    title: `Performance score ${percent(performance.score)} is below 90`,
    description: "The page is slower than the agreed limit of 90 points out of 100.",
    details: {
      items: metrics.map((id) => ({
        metric: id,
        value: report.audits?.[id]?.displayValue ?? "n/a",
      })),
    },
  });
}

// Остальные проверки с оценкой ниже единицы — справка: находками они не считаются.
const information = [];
for (const categoryId of categories) {
  for (const ref of report.categories?.[categoryId]?.auditRefs ?? []) {
    const audit = report.audits?.[ref.id];
    const isShown = typeof audit?.score === "number" && audit.score < 1;
    if (isShown && audit.scoreDisplayMode !== "binary") {
      const value = audit.displayValue ? `, ${audit.displayValue}` : "";
      information.push(`${ref.id}: ${audit.title}${value}`);
    }
  }
}

const out = [];
out.push("# Lighthouse audit summary");
out.push(`- source: ${report.training ? "training" : "live"}`);
out.push(
  `- page: ${report.finalDisplayedUrl ?? report.finalUrl ?? report.requestedUrl ?? "unknown"}`,
);
out.push(`- checked at: ${report.fetchTime ?? "unknown"}`);
out.push(
  `- tool: Lighthouse ${report.lighthouseVersion ?? "?"}, form factor ${report.configSettings?.formFactor ?? "unknown"}`,
);
out.push(
  `- scores (0-100): ${categories
    .map((id) => `${id} ${percent(report.categories?.[id]?.score)}`)
    .join(", ")}`,
);
if (report.training) {
  out.push(
    "",
    "TRAINING REPORT: prepared by hand for a training run. Its finding is not a real application defect.",
  );
}
out.push("");
if (findings.length === 0) {
  out.push("## Findings: none");
} else {
  out.push("## Findings: one issue each");
  out.push("");
  out.push(findings.map(describeFinding).join("\n"));
}
if (information.length > 0) {
  out.push("", "## Information only, not findings");
  out.push(...information.map((line) => `- ${line}`));
}
console.log(out.join("\n"));
