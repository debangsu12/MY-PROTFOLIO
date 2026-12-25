import {expect, test} from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

test.describe('Portfolio smoke tests', () => {
  test('main page loads in Medium with logo, name, no console errors, and working Quality selector', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        // Ignore offline/external Google Fonts errors in restricted CI environments.
        if (!text.includes('fonts.googleapis.com') && !text.includes('fonts.gstatic.com')) {
          consoleErrors.push(text);
        }
      }
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.addInitScript(() => {
      try {
        window.localStorage.clear();
      } catch {
        // Ignore blocked storage
      }
    });

    await page.goto('/');

    // Name visible and Medium default active
    await expect(page.getByText('Debangsu Chakraborty').first()).toBeVisible();
    const htmlQuality = await page.locator('html').getAttribute('data-quality');
    expect(htmlQuality).toBe('medium');

    // Header logo loaded cleanly
    const logo = page.locator('header a img').first();
    await expect(logo).toBeVisible();
    const logoLoaded = await logo.evaluate(
      (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
    );
    expect(logoLoaded).toBe(true);

    // Quality selector exists and switches to Low
    const selector = page.locator('#quality-select-header');
    await expect(selector).toBeVisible();
    await expect(selector).toHaveValue('medium');
    await selector.selectOption('low');
    await expect(page.locator('html')).toHaveAttribute('data-quality', 'low');
    await expect(page.getByText('Showing video links only on Low quality')).toBeVisible();

    // Switching to Very low navigates to /lite.html
    await selector.selectOption('verylow');
    await page.waitForURL('**/lite.html');
    await expect(page.locator('#works a.watch').first()).toBeVisible();

    expect(pageErrors, `Uncaught page errors: ${pageErrors.join('\n')}`).toEqual([]);
    expect(consoleErrors, `Console errors: ${consoleErrors.join('\n')}`).toEqual([]);
  });

  test('/lite.html loads and lists video links', async ({page}) => {
    const res = await page.goto('/lite.html');
    expect(res?.status()).toBe(200);
    await expect(page.getByText('Debangsu Chakraborty').first()).toBeVisible();
    const watchCount = await page.locator('#works a.watch').count();
    expect(watchCount).toBeGreaterThanOrEqual(20);
  });

  test('/404.html renders cleanly and firebase.json has no catch-all rewrite', async ({page}) => {
    const res = await page.goto('/404.html');
    expect(res?.status()).toBe(200);
    await expect(page.getByText('This page does not exist.')).toBeVisible();
    await expect(page.locator('a[href="/"]')).toBeVisible();
    await expect(page.locator('a[href="/lite.html"]')).toBeVisible();

    // Ensure Firebase Hosting serves 404.html on unknown paths (e.g. /abc) instead of rewriting to index.html.
    const firebaseConfig = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), 'firebase.json'), 'utf8'),
    );
    expect(firebaseConfig?.hosting?.rewrites ?? []).toEqual([]);
  });

  test('robots.txt, sitemap.xml, and llms.txt load', async ({request}) => {
    for (const file of ['/robots.txt', '/sitemap.xml', '/llms.txt']) {
      const res = await request.get(file);
      expect(res.status(), `${file} status`).toBe(200);
      const body = await res.text();
      expect(body.length, `${file} should not be empty`).toBeGreaterThan(20);
    }
  });
});
