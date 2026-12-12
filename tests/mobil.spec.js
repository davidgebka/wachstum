// Handy: Tabs, Chips in einer Zeile, Dialoge passen auf den Bildschirm
const { test, expect } = require('@playwright/test');
const { open } = require('./helpers');

test('Handy-Ansicht: Tabs und Zeit-Bereich', async ({ page }) => {
  const errors = await open(page);
  await expect(page.locator('.tabs')).toBeVisible();
  const tops = await page.evaluate(() => [...document.querySelectorAll('.chip')].filter((c) => c.offsetParent).map((c) => Math.round(c.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBe(1);
  await page.locator('#tTime').click();
  await expect(page.locator('#wheel')).toBeVisible();
  await page.locator('#tPlant').click();
  await page.evaluate(() => { window.__st.day = 110; window.__api.open('sill'); });
  const box = await page.locator('#dlg').boundingBox();
  expect(box.width).toBeLessThanOrEqual(page.viewportSize().width);
  expect(errors).toEqual([]);
});
