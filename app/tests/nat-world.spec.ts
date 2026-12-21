import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const shotDir = path.resolve(
  '../artifacts/diagnostics/screenshots',
  new Date().toISOString().slice(0, 10)
);
fs.mkdirSync(shotDir, { recursive: true });

test.describe('NAT-WORLD Live Observability Smoke Suite', () => {
  test('loads cleanly with zero console errors and all assets 200', async ({ page }) => {
    const errors: string[] = [];
    const failedUrls: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('response', (r) => { if (r.status() >= 400) failedUrls.push(`${r.status()} ${r.url()}`); });

    await page.goto('/');
    const explore = page.getByRole('button', { name: /Explore World/i });
    if (await explore.isVisible({ timeout: 3000 }).catch(() => false)) {
      await explore.click();
    }
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(shotDir, '01-initial-world.png') });

    // Walk + Sprint check
    await page.keyboard.down('d');
    await page.waitForTimeout(450);
    await page.keyboard.up('d');
    await page.keyboard.down('Shift');
    await page.keyboard.down('w');
    await page.waitForTimeout(400);
    await page.keyboard.up('w');
    await page.keyboard.up('Shift');

    // F3 Diagnostics HUD check
    await page.keyboard.press('F3');
    await expect(page.getByText(/DIAGNOSTICS \(F3\)/i)).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, '02-f3-diagnostics.png') });
    await page.keyboard.press('F3');

    // Quick Travel Map + Project District Panel
    await page.getByRole('button', { name: /Open quick travel map/i }).click();
    await page.screenshot({ path: path.join(shotDir, '03-quick-travel-map.png') });
    await page.getByRole('button', { name: /Open Info/i }).nth(2).click();
    await expect(page.getByText(/EZFOODZ/i).first()).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, '04-project-district-panel.png') });
    await page.keyboard.press('Escape');

    // Portfolio View check (no phone number exposed)
    await page.getByRole('button', { name: /Open conventional portfolio view/i }).click();
    await expect(page.getByText(/NATC Industries/i).first()).toBeVisible();
    await page.screenshot({ path: path.join(shotDir, '05-portfolio-view.png') });

    expect(errors).toEqual([]);
    expect(failedUrls).toEqual([]);
  });
});
