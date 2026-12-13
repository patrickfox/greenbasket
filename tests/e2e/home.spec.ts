import { expect, test } from '@playwright/test';
import { axeViolations, summarize } from './a11y';

test.describe('home page', () => {
  test('accessible mode has no axe violations', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Fresh Fruits' })).toBeVisible();
    const violations = await axeViolations(page);
    expect(summarize(violations), JSON.stringify(violations, null, 2)).toEqual([]);
  });

  test('inaccessible mode has exactly the expected violations', async ({ page }) => {
    await page.goto('/?mode=inaccessible');
    await expect(page.getByRole('heading', { name: 'Fresh Fruits' })).toBeVisible();
    const summary = summarize(await axeViolations(page));
    // If this fails, either a teaching bug was accidentally fixed or a new,
    // unplanned one appeared. Update the snapshot only on purpose.
    expect(JSON.stringify(summary, null, 2)).toMatchSnapshot('home-inaccessible-violations.json');
  });
});

test.describe('mode switch', () => {
  test('defaults to accessible with a clean URL', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('radio', { name: 'Accessible', exact: true })).toBeChecked();
    expect(new URL(page.url()).search).toBe('');
  });

  test('switching by keyboard updates the URL, announces, and keeps focus', async ({ page }) => {
    await page.goto('/');
    const inaccessible = page.getByRole('radio', { name: 'Inaccessible' });
    await inaccessible.focus();
    await page.keyboard.press('Space');

    await expect(inaccessible).toBeChecked();
    await expect(page).toHaveURL(/\?mode=inaccessible$/);
    await expect(page.getByRole('status')).toHaveText('Now showing the inaccessible version.');
    await expect(inaccessible).toBeFocused();
    // Swiper renders only in the inaccessible carousel.
    await expect(page.locator('.swiper').first()).toBeAttached();
  });

  test('switching keeps the scroll position', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, 900));
    await page.waitForFunction(() => window.scrollY === 900);
    // Click without focusing first: focusing the switch scrolls it into view,
    // which is a placement question for the shell, not the mode mechanism.
    await page.evaluate(() =>
      document.querySelector<HTMLInputElement>('input[value="inaccessible"]')?.click(),
    );
    await expect(page).toHaveURL(/\?mode=inaccessible$/);
    await expect(page.locator('.swiper').first()).toBeAttached();
    await page.waitForTimeout(300);
    // A few px of drift is fine: late layout (fonts, images) can nudge scroll anchoring.
    const y = await page.evaluate(() => window.scrollY);
    expect(Math.abs(y - 900)).toBeLessThanOrEqual(4);
  });

  test('the choice persists without the URL param', async ({ page }) => {
    await page.goto('/?mode=inaccessible');
    await page.goto('/');
    await expect(page.getByRole('radio', { name: 'Inaccessible' })).toBeChecked();
    await expect(page).toHaveURL(/\?mode=inaccessible$/);
  });

  test('the URL param wins over the stored choice', async ({ page }) => {
    await page.goto('/?mode=inaccessible');
    await page.goto('/?mode=accessible');
    await expect(page.getByRole('radio', { name: 'Accessible', exact: true })).toBeChecked();
    expect(new URL(page.url()).search).toBe('');
  });
});

test.describe('dock', () => {
  test('is a labelled region with the version switch and the Guide button', async ({ page }) => {
    await page.goto('/');
    const dock = page.getByRole('region', { name: 'Demo controls' });
    await expect(dock).toBeVisible();
    await expect(dock.getByRole('group', { name: 'Version' })).toBeVisible();
    await expect(dock.getByRole('button', { name: 'Guide' })).toHaveAttribute('aria-expanded', 'false');
  });

  test('stays in view at the bottom of the page while scrolling', async ({ page }) => {
    await page.goto('/');
    const dock = page.getByRole('region', { name: 'Demo controls' });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(dock).toBeInViewport();
  });

  test('keeps the group name on compact screens', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.getByRole('group', { name: 'Version' })).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Inaccessible' })).toBeInViewport();
  });

  test('fits at 320px without the switch overlapping the Guide button', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('/?mode=inaccessible');
    const dock = await page.getByRole('region', { name: 'Demo controls' }).boundingBox();
    const radio = await page.getByRole('radio', { name: 'Inaccessible' }).boundingBox();
    const guide = await page.getByRole('button', { name: 'Guide' }).boundingBox();
    expect(dock!.x).toBeGreaterThanOrEqual(0);
    expect(dock!.x + dock!.width).toBeLessThanOrEqual(320);
    expect(radio!.x + radio!.width).toBeLessThanOrEqual(guide!.x);
  });

  test('Guide button toggles aria-expanded', async ({ page }) => {
    await page.goto('/');
    const guide = page.getByRole('button', { name: 'Guide' });
    await guide.click();
    await expect(guide).toHaveAttribute('aria-expanded', 'true');
    await guide.click();
    await expect(guide).toHaveAttribute('aria-expanded', 'false');
  });
});

test('unknown routes show a not-found page', async ({ page }) => {
  await page.goto('/no-such-page');
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
});
