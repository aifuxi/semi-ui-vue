import { expect, test } from '@playwright/test';

const route = '/zh-CN/basic/icon';

test('图标目录区分同名预置图标与 Lab 图标，并复制正确的包名', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const hydrationErrors: string[] = [];
  page.on('console', (message) => {
    if (/hydration.*mismatch/iu.test(message.text())) hydrationErrors.push(message.text());
  });
  await page.goto(route);
  const catalog = page.getByRole('region', { name: '图标目录' });
  const search = catalog.getByRole('textbox', { name: '搜索图标名称' });
  const family = catalog.getByRole('combobox', { name: '图标类别' });
  await search.fill('IconCalendar');

  const stable = catalog.getByRole('button', { name: '复制 IconCalendar 的导入语句', exact: true });
  const lab = catalog.getByRole('button', {
    name: '复制 IconCalendar（Lab） 的导入语句',
    exact: true,
  });
  await expect(stable.locator('svg')).toBeVisible();
  await expect(lab.locator('svg')).toBeVisible();
  await lab.press('Enter');
  await expect(page.getByText('已复制 IconCalendar 的导入语句')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "import { IconCalendar } from '@aifuxi/semi-icons-lab-vue';",
  );

  await family.click();
  await page
    .getByRole('option')
    .filter({ hasText: /^Lab 彩色$/u })
    .click();
  await expect(stable).toHaveCount(0);
  await expect(lab).toBeVisible();
  await search.fill('IconAIWandLevel3');
  await expect(catalog.getByRole('status')).toHaveText('没有匹配的图标');

  await family.click();
  await page.getByRole('option').filter({ hasText: /^AI$/u }).click();
  const gradient = catalog.getByRole('button', { name: '复制 IconAIWandLevel3 的导入语句' });
  await expect(gradient.locator('svg linearGradient').first()).toBeAttached();
  expect(hydrationErrors).toEqual([]);
});

test('图标目录可翻页，窄屏暗色下仍可搜索', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(route);
  const catalog = page.getByRole('region', { name: '图标目录' });
  const firstTile = catalog.getByRole('button', { name: /的导入语句$/u }).first();
  await expect(firstTile).toBeVisible();
  const firstName = await firstTile.getAttribute('aria-label');
  await catalog.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(firstTile).not.toHaveAccessibleName(firstName!);

  await page.getByRole('button', { name: '切换到暗色模式' }).click();
  const search = catalog.getByRole('textbox', { name: '搜索图标名称' });
  await search.fill('IconHome');
  const home = catalog.getByRole('button', { name: '复制 IconHome 的导入语句', exact: true });
  await expect(home.locator('svg')).toBeVisible();
  await expect(home).toHaveCSS('background-color', 'rgb(22, 22, 26)');
  expect(await catalog.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
    true,
  );
});
