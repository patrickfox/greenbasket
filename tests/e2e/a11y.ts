import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

export async function axeViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  return results.violations;
}

/** Stable, reviewable summary of violations: rule id and how many nodes. */
export function summarize(violations: Awaited<ReturnType<typeof axeViolations>>) {
  return violations
    .map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }))
    .sort((a, b) => a.id.localeCompare(b.id));
}
