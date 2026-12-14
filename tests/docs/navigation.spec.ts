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
    page.getByRole('heading', { level: 1, name: 'Semi UI Vue', exact: true }),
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

test('首页可复制安装命令，按分类浏览组件并进入文档', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const home = page.getByRole('main');
  await expect(home.getByRole('link', { name: '开始使用' })).toHaveAttribute(
    'href',
    '/zh-CN/start/getting-started',
  );
  await expect(home.getByRole('link', { name: '浏览组件' })).toHaveAttribute(
    'href',
    '/zh-CN/components',
  );
  await home.getByRole('button', { name: '复制安装命令' }).click();
  await expect(home.getByRole('status')).toHaveText('已复制');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'pnpm add @aifuxi/semi-ui-vue',
  );
  await home.getByRole('button', { name: '输入类' }).click();
  await home.getByRole('link', { name: 'Select 选择器', exact: true }).click();
  await expect(page).toHaveURL(/\/zh-CN\/input\/select$/);
  await expect(page.locator('.header-title')).toHaveText('选择器');
});

test('首页入口、图标和演示光标跟随 Semi 主题主色', async ({ page }) => {
  await page.goto('/');
  const home = page.getByRole('main');
  const pointer = home.locator('.semi-lottie .cursor-fill');
  await expect(pointer).toBeVisible();
  const original = await pointer.evaluate((el) => getComputedStyle(el).fill);
  const color = await home.evaluate((el) => {
    el.style.setProperty('--semi-color-primary', 'var(--semi-color-success)');
    const probe = document.createElement('span');
    probe.style.color = 'var(--semi-color-success)';
    el.append(probe);
    const result = getComputedStyle(probe).color;
    probe.remove();
    return result;
  });
  expect(color).not.toBe(original);
  await expect(home.getByRole('link', { name: '开始使用' })).toHaveCSS('background-color', color);
  await expect(home.locator('.resource-icon').first()).toHaveCSS('fill', color);
  await expect(pointer).toHaveCSS('fill', color);
  await expect(home.locator('.selection')).toHaveCSS('border-top-color', color);
});

test('首页多组件示例自动播放，开启减少动态效果后保持静止', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const illustration = page.locator('main .semi-lottie');
  await expect(illustration.locator('svg')).toBeVisible();
  await expect(illustration.locator('button, [role="button"]')).toHaveCount(0);
  // 读取连续绘制帧的实际路径位置，避免依赖播放器的内部状态。
  const paths = illustration.locator('svg path');
  const positions = () =>
    paths.evaluateAll((items) => items.map((item) => item.getBoundingClientRect().y));
  const first = await positions();
  expect(first.length).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect.poll(positions).not.toEqual(first);
  const preview = page.getByRole('region', { name: 'Semi 组件交互示例' });
  const code = preview.locator('code');
  await expect(code).toHaveText('<Rating :value="5" />');
  await expect(preview.getByRole('radio', { name: '5 stars' })).toBeChecked();
  await expect(code).toHaveText('<Switch :checked="false" />');
  await expect(preview.getByRole('switch')).not.toBeChecked();
  await expect(code).toHaveText('<Slider :value="86" />');
  await expect(preview.getByRole('slider')).toHaveAttribute('aria-valuenow', '86');
  await expect(code).toContainText('theme="light"');
  await expect(preview.locator('.button-example .semi-button-light')).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(positions).toEqual(first);
  await expect(page.locator('.snippet code')).toContainText('theme="solid"');
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  expect(await positions()).toEqual(first);
});

test('首页手动操作组件时，预览与 Vue 代码同步并停止演示', async ({ page }) => {
  await page.goto('/');
  const preview = page.getByRole('region', { name: 'Semi 组件交互示例' });
  const code = preview.locator('code');
  await preview.getByRole('radio', { name: '3 stars' }).click();
  await expect(code).toHaveText('<Rating :value="3" />');
  await expect(preview.locator('.semi-lottie')).toBeHidden();
  const toggle = preview.getByRole('switch');
  const checked = await toggle.isChecked();
  await toggle.click();
  await expect(code).toHaveText(`<Switch :checked="${!checked}" />`);
  await preview.locator('.semi-slider-wrapper').click();
  await expect(code).toHaveText('<Slider :value="50" />');
  await preview.getByRole('slider').press('End');
  await expect(code).toHaveText('<Slider :value="100" />');
  for (const [name, theme] of [
    ['描边', 'outline'],
    ['浅色', 'light'],
    ['填充', 'solid'],
  ] as const) {
    const option = preview.getByRole('button', { name });
    await option.click();
    await expect(option).toHaveAttribute('aria-pressed', 'true');
    await expect(preview.locator(`.button-example .semi-button-${theme}`)).toBeVisible();
    await expect(preview.locator('code')).toHaveText(`<Button theme="${theme}">示例按钮</Button>`);
    await expect(preview.locator('.semi-lottie')).toBeHidden();
  }
  await preview.getByRole('button', { name: '示例按钮' }).click();
  await expect(code).toContainText('theme="light"');
  await expect(preview.getByRole('radio', { name: '3 stars' })).toBeChecked();
  await expect(preview.getByRole('slider')).toHaveAttribute('aria-valuenow', '100');
});

test.describe('首页首屏', () => {
  test.use({ javaScriptEnabled: false });

  test('脚本执行前已显示动画首帧和文档入口', async ({ page }) => {
    await page.goto('/');
    const frame = page.locator('main .first-frame');
    await expect(frame).toBeInViewport();
    await expect(frame.locator('.cursor-fill')).toBeVisible();
    await expect(page.locator('.button-example .semi-button-solid')).toBeVisible();
    await expect(page.locator('.snippet code')).toContainText('theme="solid"');
    await expect(page.locator('main .semi-lottie:empty')).toBeInViewport();
    await expect(page.getByRole('link', { name: '开始使用' })).toBeVisible();
  });
});
