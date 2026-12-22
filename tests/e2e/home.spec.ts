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

test('carousel arrows keep their names after a resize', async ({ page }) => {
  await page.goto('/');
  await page.setViewportSize({ width: 1100, height: 900 });
  await page.waitForTimeout(300);
  await expect(page.getByRole('button', { name: 'Next Fresh Fruits' })).toBeAttached();
  await expect(page.getByRole('button', { name: 'Previous Fresh Fruits' })).toBeAttached();
});

test.describe('skip link', () => {
  test('is the first Tab stop and moves focus to the main content', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const link = page.getByRole('link', { name: 'Skip to main content' });
    await expect(link).toBeFocused();
    await expect(link).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
  });

  test('is missing in the inaccessible version', async ({ page }) => {
    await page.goto('/?mode=inaccessible');
    await expect(page.getByRole('heading', { name: 'Fresh Fruits' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Skip to main content' })).toHaveCount(0);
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
    await expect(dock.getByRole('button', { name: 'Guide', exact: true })).toHaveAttribute('aria-expanded', 'false');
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
    const guide = await page.getByRole('button', { name: 'Guide', exact: true }).boundingBox();
    expect(dock!.x).toBeGreaterThanOrEqual(0);
    expect(dock!.x + dock!.width).toBeLessThanOrEqual(320);
    expect(radio!.x + radio!.width).toBeLessThanOrEqual(guide!.x);
  });

  test('Guide button controls the guide', async ({ page }) => {
    await page.goto('/');
    const guide = page.getByRole('button', { name: 'Guide', exact: true });
    await expect(guide).toHaveAttribute('aria-controls', 'guide');
    await guide.click();
    await expect(guide).toHaveAttribute('aria-expanded', 'true');
    await guide.click();
    await expect(guide).toHaveAttribute('aria-expanded', 'false');
  });
});

test.describe('guide panel (desktop)', () => {
  test('opening moves focus to the panel heading', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Guide', exact: true }).click();
    const panel = page.getByRole('complementary', { name: 'Accessibility guide' });
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('heading', { level: 2, name: 'Home page' })).toBeFocused();
  });

  test('Escape closes it and returns focus to the Guide button', async ({ page }) => {
    await page.goto('/');
    const guide = page.getByRole('button', { name: 'Guide', exact: true });
    await guide.click();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('complementary', { name: 'Accessibility guide' })).toBeHidden();
    await expect(guide).toBeFocused();
    await expect(guide).toHaveAttribute('aria-expanded', 'false');
  });

  test('the close button returns focus to the Guide button', async ({ page }) => {
    await page.goto('/');
    const guide = page.getByRole('button', { name: 'Guide', exact: true });
    await guide.click();
    await page.getByRole('button', { name: 'Close guide' }).click();
    await expect(guide).toBeFocused();
  });

  test('pushes the store narrower instead of covering it', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Guide', exact: true }).click();
    const header = await page.locator('header').first().boundingBox();
    const panel = await page.getByRole('complementary', { name: 'Accessibility guide' }).boundingBox();
    expect(header!.x + header!.width).toBeLessThanOrEqual(panel!.x);
  });

  test('the inaccessible mega menu also stays beside the panel', async ({ page }) => {
    await page.goto('/?mode=inaccessible');
    await page.getByRole('button', { name: 'Guide', exact: true }).click();
    await page.getByText('Shop', { exact: true }).first().click();
    const panel = await page.getByRole('complementary', { name: 'Accessibility guide' }).boundingBox();
    const menu = await page.getByText('Weekly Deals').locator('xpath=ancestor::*[contains(@class, "panel")][1]').boundingBox();
    expect(menu!.x + menu!.width).toBeLessThanOrEqual(panel!.x);
  });

  test('an open mega menu stays beside the panel, not over it', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Guide', exact: true }).click();
    await page.locator('button[popovertarget]').first().click();
    const menu = page.locator('[popover]:popover-open');
    await expect(menu).toBeVisible();
    const menuBox = await menu.boundingBox();
    const panel = await page.getByRole('complementary', { name: 'Accessibility guide' }).boundingBox();
    expect(menuBox!.x + menuBox!.width).toBeLessThanOrEqual(panel!.x);
  });

  test('has no axe violations while open', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Guide', exact: true }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Home page' })).toBeFocused();
    const violations = await axeViolations(page);
    expect(summarize(violations), JSON.stringify(violations, null, 2)).toEqual([]);
  });
});

test.describe('guide topics and tour', () => {
  async function openGuide(page: import('@playwright/test').Page) {
    await page.goto('/');
    await page.getByRole('button', { name: 'Guide', exact: true }).click();
    return page.getByRole('complementary', { name: 'Accessibility guide' });
  }

  test('lists the page topics in an ordered list', async ({ page }) => {
    const guide = await openGuide(page);
    const list = guide.getByRole('list', { name: 'On this page' });
    await expect(list.getByRole('button')).toHaveCount(10);
    await expect(list.getByRole('button').first()).toHaveAccessibleName(/^Landmarks/);
  });

  test('selecting a topic opens its entry, highlights it and focuses the heading', async ({ page }) => {
    const guide = await openGuide(page);
    await guide.getByRole('button', { name: /^Mega menu/ }).click();
    await expect(guide.getByRole('heading', { level: 2, name: 'Mega menu' })).toBeFocused();
    await expect(page.locator('[class*="ring"][aria-hidden="true"]')).toBeVisible();
  });

  test('"Move focus to" focuses the component and keeps the guide open', async ({ page }) => {
    const guide = await openGuide(page);
    await guide.getByRole('button', { name: /^Mega menu/ }).click();
    await guide.getByRole('button', { name: 'Move focus to the mega menu' }).click();
    await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('button').first()).toBeFocused();
    await expect(guide).toBeVisible();
  });

  test('the tour announces each step and keeps focus on its buttons', async ({ page }) => {
    const guide = await openGuide(page);
    await guide.getByRole('button', { name: 'Start tour' }).click();
    const next = guide.getByRole('button', { name: 'Next' });
    await expect(next).toBeFocused();
    await expect(page.getByRole('status')).toHaveText('Landmarks, 1 of 10');
    await expect(guide.getByRole('button', { name: 'Previous' })).toHaveAttribute('aria-disabled', 'true');
    await next.press('Enter');
    await expect(page.getByRole('status')).toHaveText('Headings, 2 of 10');
    await expect(next).toBeFocused();
  });

  test('All topics returns to the list with focus on the topic', async ({ page }) => {
    const guide = await openGuide(page);
    await guide.getByRole('button', { name: /^Carousel/ }).click();
    await guide.getByRole('button', { name: 'All topics' }).click();
    const item = guide.getByRole('button', { name: /^Carousel/ });
    await expect(item).toBeFocused();
    await expect(item).toHaveAttribute('aria-current', 'true');
  });

  test('switching versions keeps the entry open', async ({ page }) => {
    const guide = await openGuide(page);
    await guide.getByRole('button', { name: /^Product card/ }).click();
    await page.getByRole('radio', { name: 'Inaccessible' }).check();
    await expect(guide.getByRole('heading', { level: 2, name: 'Product card' })).toBeVisible();
    await expect(page.locator('[class*="ring"][aria-hidden="true"]')).toBeVisible();
  });

  test('has no axe violations with an entry and highlight showing', async ({ page }) => {
    const guide = await openGuide(page);
    await guide.getByRole('button', { name: /^Mega menu/ }).click();
    await expect(guide.getByRole('heading', { level: 2, name: 'Mega menu' })).toBeFocused();
    const violations = await axeViolations(page);
    expect(summarize(violations), JSON.stringify(violations, null, 2)).toEqual([]);
  });
});

test.describe('guide sheet (mobile)', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('replaces the dock and carries its own version switch', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Guide', exact: true }).click();
    const sheet = page.getByRole('complementary', { name: 'Accessibility guide' });
    await expect(page.getByRole('region', { name: 'Demo controls' })).toBeHidden();
    await sheet.getByRole('radio', { name: 'Inaccessible' }).check();
    await expect(page).toHaveURL(/\?mode=inaccessible$/);
    await expect(sheet.getByRole('radio', { name: 'Inaccessible' })).toBeFocused();
  });

  test('resizes with a button, without dragging', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Guide', exact: true }).click();
    const sheet = page.getByRole('complementary', { name: 'Accessibility guide' });
    const half = (await sheet.boundingBox())!.height;
    await sheet.getByRole('button', { name: 'Resize guide' }).click();
    await expect(page.getByRole('status')).toHaveText('Guide full height.');
    expect((await sheet.boundingBox())!.height).toBeGreaterThan(half);
  });

  test('closing returns focus to the Guide button', async ({ page }) => {
    await page.goto('/');
    const guide = page.getByRole('button', { name: 'Guide', exact: true });
    await guide.click();
    await page.getByRole('button', { name: 'Close guide' }).click();
    await expect(guide).toBeFocused();
  });

  test('has no axe violations while open', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Guide', exact: true }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Home page' })).toBeFocused();
    const violations = await axeViolations(page);
    expect(summarize(violations), JSON.stringify(violations, null, 2)).toEqual([]);
  });
});

test('unknown routes show a not-found page', async ({ page }) => {
  await page.goto('/no-such-page');
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
});
