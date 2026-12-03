import { expect, test } from '@playwright/test';

for (const { name, viewport } of [
  { name: '桌面', viewport: { width: 1440, height: 900 } },
  { name: '移动端', viewport: { width: 390, height: 844 } },
]) {
  test(`${name}文档侧栏滚到底时完整显示「其他」的两个条目`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/zh-CN/other/configprovider');

    const menu = page.getByRole('button', { name: '打开导航', exact: true });
    if (await menu.isVisible()) await menu.click();

    const sidebar = page.getByRole('complementary', { name: '文档导航', exact: true });
    const scrollArea = sidebar.locator('.semi-navigation-list-wrapper');
    const config = sidebar.getByRole('link', { name: 'ConfigProvider 全局配置', exact: true });
    const locale = sidebar.getByRole('link', { name: 'LocaleProvider 多语言', exact: true });

    await expect(locale).not.toBeInViewport();
    await scrollArea.hover();
    await page.mouse.wheel(0, 10_000);
    await expect(config).toBeInViewport({ ratio: 1 });
    await expect(locale).toBeInViewport({ ratio: 1 });
    await locale.click();
    await expect(page).toHaveURL(/\/zh-CN\/other\/locale$/);
  });
}

test('桌面本页目录完整显示图标页标题，并在高度不足时独立滚动', async ({ page }) => {
  await page.goto('/zh-CN/basic/icon');

  const outline = page.getByRole('navigation', { name: '本页目录' });
  const svgLink = outline.getByRole('link', { name: '使用 SVG 自定义图标', exact: true });
  const lastLink = outline.getByRole('link', { name: 'ARIA', exact: true });

  await expect(outline).toHaveCSS('overflow-y', 'auto');
  await expect(lastLink).toBeInViewport();
  await expect
    .poll(() =>
      outline.evaluate((element) => [
        element.scrollHeight - element.clientHeight,
        Math.round(element.getBoundingClientRect().width) - element.clientWidth,
      ]),
    )
    .toEqual([0, 0]);

  await page.setViewportSize({ width: 1440, height: 560 });
  await expect(lastLink).not.toBeInViewport();
  await expect
    .poll(() => svgLink.evaluate((element) => element.scrollWidth - element.clientWidth))
    .toBe(0);
  await outline.hover();
  await page.mouse.wheel(0, 400);
  await expect(lastLink).toBeInViewport();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await lastLink.click();
  await expect(page).toHaveURL(/#aria$/);
});

test('文档站使用基线的页眉字标、站点标题和浏览器图标', async ({ page }) => {
  await Promise.all([
    page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/doc-icons/semi_logo.svg' && response.ok(),
    ),
    page.goto('/zh-CN/start/introduction'),
  ]);
  await expect(page).toHaveTitle('Introduction 介绍 - Semi Design');
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
    'href',
    'https://lf9-static.semi.design/obj/semi-tos/images/favicon.ico',
  );

  const homeLink = page.getByRole('banner').getByRole('link', { name: 'Semi Design 首页' });
  await expect(homeLink).toBeVisible();
  await homeLink.click();
  await expect(page).toHaveTitle('Semi Design');
  await expect(
    page.getByRole('heading', { level: 1, name: '连接设计师与开发者', exact: true }),
  ).toBeVisible();
});

/** 首页侧栏按用户操作挂载，关闭和路由变化都必须撤回移动端遮罩。 */
test('移动端首页导航支持打开、关闭、重开与文档跳转', async ({ page }) => {
  /** 覆盖首页打开导航到完成客户端路由跳转的整个周期。 */
  const errors: string[] = [];
  page.on(
    'pageerror',
    /** 未捕获的客户端异常不能被最终导航成功掩盖。 */
    (error) => errors.push(error.message),
  );
  page.on(
    'console',
    /** Vue 客户端错误可能通过 console.error 报告，也参与验收。 */
    (message) => {
      if (message.type() === 'error') errors.push(message.text());
    },
  );
  // 390×844 为现行文档移动布局的手机竖屏验收尺寸。
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  /** 首页关闭时不挂载侧栏，入口仍须可操作。 */
  const menu = page.getByRole('button', { name: '打开导航', exact: true });
  /** 具名 aside 是导航地标，按实际视口检查其展开和撤回。 */
  const sidebar = page.getByRole('complementary', { name: '文档导航', exact: true });
  /** 遮罩既是关闭入口，也用于确认页面已恢复正常交互。 */
  const close = page.getByRole('button', { name: '关闭导航', exact: true });
  await expect(menu).toBeVisible();
  await expect(sidebar).toHaveCount(0);

  await menu.click();
  await expect(sidebar).toBeInViewport();
  await expect(close).toBeVisible();
  await close.click();
  await expect(sidebar).toHaveCount(0);
  await expect(close).toHaveCount(0);

  await menu.click();
  await expect(sidebar).toBeInViewport();
  await sidebar.getByRole('link', { name: 'Introduction 介绍', exact: true }).click();
  await expect(page).toHaveURL(/\/zh-CN\/start\/introduction$/);
  await expect(page.locator('.header-title')).toHaveText('介绍');
  await expect(sidebar).not.toBeInViewport();
  await expect(close).toHaveCount(0);
  expect(errors).toEqual([]);
});
