import { expect, test } from '@playwright/test';
import catalog from '../../apps/docs/data/icon-catalog.json' with { type: 'json' };

const route = '/zh-CN/basic/icon';

test('图标目录按固定基线的标签、类别及组内顺序展示', async ({ page }) => {
  const hydrationErrors: string[] = [];
  page.on('console', (message) => {
    if (/hydration.*mismatch/iu.test(message.text())) hydrationErrors.push(message.text());
  });
  await page.goto(route);
  const directory = page.getByRole('region', { name: '图标目录' });
  const lab = directory.getByRole('region', { name: '彩色图标' });
  const tabs = directory.getByRole('tab');
  await expect(tabs).toHaveText(['面性图标', '线性图标', 'AI 图标']);

  const panel = directory.getByRole('tabpanel');
  for (const [index, groups] of [catalog.fill, catalog.stroked, catalog.ai].entries()) {
    await tabs.nth(index).click();
    await expect(panel.getByRole('heading', { level: 3 })).toHaveText(Object.keys(groups));
    for (const [title, icons] of Object.entries(groups)) {
      const group = panel.getByRole('article', { name: title, exact: true });
      await expect(group.getByRole('listitem')).toHaveText(icons);
    }
  }

  const multiColor = panel.getByRole('article', { name: 'Multiple Color' });
  await expect(multiColor.locator('svg linearGradient').first()).toBeAttached();
  const toggle = multiColor.getByRole('button', { name: 'Multiple Color', exact: true });
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await toggle.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(multiColor.getByRole('list')).toBeHidden();
  await toggle.press('Enter');
  await expect(multiColor.getByRole('list')).toBeVisible();

  await expect(lab.getByRole('heading', { level: 3 })).toHaveText(['Common']);
  await expect(lab.getByRole('listitem')).toHaveText(catalog.lab.Common);
  expect(hydrationErrors).toEqual([]);
});

test('图标目录在窄屏暗色下按名称筛选并复制正确的 Lab 包名', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(route);
  await page.getByRole('button', { name: '切换到暗色模式' }).click();
  const directory = page.getByRole('region', { name: '图标目录' });
  const input = directory.getByRole('textbox', { name: '搜索图标名称或分类' });
  await input.fill('IconCalendar');

  const stable = directory
    .getByRole('tabpanel')
    .getByRole('button', { name: '复制 IconCalendar 的导入语句', exact: true });
  const lab = directory.getByRole('region', { name: '彩色图标' });
  const labIcon = lab.getByRole('button', { name: '复制 IconCalendar 的导入语句', exact: true });
  await expect(stable.locator('svg')).toBeVisible();
  await expect(labIcon.locator('svg')).toBeVisible();
  await expect(labIcon).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await labIcon.press('Enter');
  await expect(page.getByText('已复制 IconCalendar 的导入语句')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "import { IconCalendar } from '@aifuxi/semi-icons-lab-vue';",
  );
  expect(await directory.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(
    true,
  );

  await input.fill('Two Color');
  await directory.getByRole('tab', { name: /^AI 图标/u }).click();
  await expect(directory.getByRole('tabpanel').getByRole('heading', { level: 3 })).toHaveText([
    'Two Color',
  ]);
  await expect(directory.getByRole('tabpanel').getByRole('listitem')).toHaveText(
    catalog.ai['Two Color'],
  );
});
