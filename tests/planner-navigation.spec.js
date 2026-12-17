import { test, expect } from '@playwright/test';

test('Tomorrow button updates planner date', async ({ page }) => {
  await page.goto('/');
  await page.locator('.nav [data-view="timetable"]').click();
  const tomorrowBtn = page.locator('#plan-tomorrow');
  await expect(tomorrowBtn).toBeVisible();
  
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const expectedDate = tomorrow.toISOString().split('T')[0];
  
  await tomorrowBtn.click();
  await expect(page.locator('#planner-date')).toHaveValue(expectedDate);
});