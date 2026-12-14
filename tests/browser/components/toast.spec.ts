import { expect, test, type Locator } from '@playwright/test';
import {
  assertScenarioComparable,
  createParityScenarioUrl,
  PARITY_VIEWPORTS,
  REFERENCE_SOURCE_PATHS,
} from '../../../packages/test-infra/src';
import {
  captureComputedStyle,
  createVueScenarioUrl,
  expectComparableTarget,
  expectScreenshotPixelsToMatch,
  openParityPages,
  PARITY_APPLICATIONS,
  referenceSourceWasRequested,
  waitForStableRendering,
} from '../parity-harness';

test('Toast 参考场景来自本地 v2.105.2 并保留类型、light、关闭与 alert', async ({ page }) => {
  const requestedUrls: string[] = [];
  const runtimeErrors: string[] = [];
  page.on('request', (request) => requestedUrls.push(request.url()));
  page.on('pageerror', (error) => runtimeErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') runtimeErrors.push(message.text());
  });
  await page.goto(
    createParityScenarioUrl(PARITY_APPLICATIONS.react.baseUrl, {
      scenarioId: 'toast',
      theme: 'light',
      direction: 'ltr',
      locale: 'zh-CN',
    }),
  );
  await page.locator('.semi-toast').first().waitFor();
  await expect(page.getByTestId('reference-source')).toHaveText(
    REFERENCE_SOURCE_PATHS.toastPublicEntry,
  );
  await expect.poll(() => referenceSourceWasRequested(requestedUrls, 'toast')).toBe(true);
  await expect(page.locator('.semi-toast-wrapper')).toHaveCount(1);
  await expect(page.getByRole('alert')).toHaveCount(2);
  await expect(page.locator('.toast-scenario__info')).toHaveClass(/semi-toast-info/);
  await expect(page.locator('.toast-scenario__warning')).toHaveClass(
    /semi-toast-warning.*semi-toast-light|semi-toast-light.*semi-toast-warning/,
  );
  expect(runtimeErrors).toEqual([]);
});

test('Toast React/Vue DOM、样式、几何、ARIA 与关闭行为一致', async ({ context }) => {
  const pair = await openParityPages(context, {
    scenarioId: 'toast',
    theme: 'light',
    direction: 'ltr',
    locale: 'zh-CN',
  });
  expect(assertScenarioComparable('toast').targets).toHaveLength(5);
  for (const target of assertScenarioComparable('toast').targets) {
    await test.step(target.id, () => expectComparableTarget(pair, 'toast', target.id));
  }
  const [reactRootStyle, vueRootStyle, reactRootRect, vueRootRect] = await Promise.all([
    captureComputedStyle(pair.react.page.locator('.toast-scenario__info'), [
      'direction',
      'transform',
    ]),
    captureComputedStyle(pair.vue.page.locator('.toast-scenario__info'), [
      'direction',
      'transform',
    ]),
    pair.react.page.locator('.toast-scenario__info').boundingBox(),
    pair.vue.page.locator('.toast-scenario__info').boundingBox(),
  ]);
  expect(vueRootStyle).toEqual(reactRootStyle);
  expect(vueRootRect).toEqual(reactRootRect);
  for (const page of [pair.react.page, pair.vue.page]) {
    const info = page.locator('.toast-scenario__info');
    await expect(info).toHaveAttribute('role', 'alert');
    await expect(info).toHaveAttribute('aria-label', 'info type');
    await expect(info.locator('.semi-toast-content-text')).toHaveCSS('max-width', '450px');
    await info.locator('.semi-toast-close-button button').click();
    await expect(info).toHaveCount(0);
    await expect(page.locator('.semi-toast-wrapper')).toHaveCount(1);
  }
  expect(pair.react.runtimeErrors).toEqual([]);
  expect(pair.vue.runtimeErrors).toEqual([]);
});

for (const viewportName of ['desktop'] as const) {
  for (const theme of ['light', 'dark'] as const) {
    test(`Toast React/Vue 基线截图：${viewportName}/${theme}`, async ({ context }) => {
      const viewport = PARITY_VIEWPORTS[viewportName];
      const pair = await openParityPages(
        context,
        {
          scenarioId: 'toast',
          theme,
          direction: 'ltr',
          locale: 'zh-CN',
        },
        { width: viewport.width, height: viewport.height },
      );
      const reactTarget = pair.react.page.locator('.toast-scenario__info .semi-toast-content');
      const vueTarget = pair.vue.page.locator('.toast-scenario__info .semi-toast-content');
      const [reactScreenshot, vueScreenshot] = await Promise.all([
        reactTarget.screenshot({ animations: 'disabled' }),
        vueTarget.screenshot({ animations: 'disabled' }),
      ]);
      await expectScreenshotPixelsToMatch(pair.react.page, vueScreenshot, reactScreenshot);
      expect(reactScreenshot).toMatchSnapshot(`toast-reference-${viewportName}-${theme}.png`);
      expect(vueScreenshot).toMatchSnapshot(`toast-vue-${viewportName}-${theme}.png`);
      const reactWarning = pair.react.page.locator('.toast-scenario__warning .semi-toast-content');
      const vueWarning = pair.vue.page.locator('.toast-scenario__warning .semi-toast-content');
      const [reactWarningScreenshot, vueWarningScreenshot] = await Promise.all([
        reactWarning.screenshot({ animations: 'disabled' }),
        vueWarning.screenshot({ animations: 'disabled' }),
      ]);
      expect(reactWarningScreenshot).toMatchSnapshot(
        `toast-warning-reference-${viewportName}-${theme}.png`,
      );
      expect(vueWarningScreenshot).toMatchSnapshot(
        `toast-warning-vue-${viewportName}-${theme}.png`,
      );
      if (theme === 'dark') {
        // 原始截图分别验收。在同一浮层底色上，基线与 Vue 的合成结果仍应一致。
        for (const { page } of [pair.react, pair.vue]) {
          await page.addStyleTag({
            content: '.toast-scenario::before { background: var(--semi-color-bg-3); }',
          });
        }
      }
      for (const target of assertScenarioComparable('toast').targets) {
        await test.step(target.id, () => expectComparableTarget(pair, 'toast', target.id));
      }
      expect(pair.react.runtimeErrors).toEqual([]);
      expect(pair.vue.runtimeErrors).toEqual([]);
    });
  }
}

test('Toast React/Vue RTL 文本、几何与像素一致', async ({ context }) => {
  const pair = await openParityPages(context, {
    scenarioId: 'toast',
    theme: 'light',
    direction: 'rtl',
    locale: 'zh-CN',
  });
  for (const target of assertScenarioComparable('toast').targets) {
    await test.step(target.id, () => expectComparableTarget(pair, 'toast', target.id));
  }
  for (const page of [pair.react.page, pair.vue.page]) {
    await expect(page.locator('.toast-scenario__info')).toHaveClass(/semi-toast-rtl/);
    await expect(page.locator('.toast-scenario__info')).toHaveCSS('direction', 'rtl');
    await expect(page.locator('.toast-scenario__info .semi-toast-content-text')).toHaveCSS(
      'text-align',
      'right',
    );
  }
  const reactTarget = pair.react.page.locator('.toast-scenario__info .semi-toast-content');
  const vueTarget = pair.vue.page.locator('.toast-scenario__info .semi-toast-content');
  const [reactScreenshot, vueScreenshot] = await Promise.all([
    reactTarget.screenshot({ animations: 'disabled' }),
    vueTarget.screenshot({ animations: 'disabled' }),
  ]);
  await expectScreenshotPixelsToMatch(pair.react.page, vueScreenshot, reactScreenshot);
  expect(reactScreenshot).toMatchSnapshot('toast-reference-light-rtl.png');
  expect(vueScreenshot).toMatchSnapshot('toast-vue-light-rtl.png');
  expect(pair.react.runtimeErrors).toEqual([]);
  expect(pair.vue.runtimeErrors).toEqual([]);
});

async function compareBackdrops(content: Locator, label: string) {
  const page = content.page();
  // 避开圆角与外阴影，比较包含文字和图标的内部区域。
  const clip = await content.evaluate((el) => {
    const { x, y, width, height } = el.getBoundingClientRect();
    return { x: x + 5, y: y + 5, width: width - 10, height: height - 10 };
  });
  const black = await page.screenshot({ clip });
  await page.evaluate(() => document.body.style.setProperty('--backdrop', 'white'));
  const white = await page.screenshot({ clip });
  await page.evaluate(() => document.body.style.removeProperty('--backdrop'));
  await expectScreenshotPixelsToMatch(page, white, black, label);
}

for (const theme of ['light', 'dark'] as const) {
  test(`Toast 四种 light 状态保留基线配色并遮住底层内容：${theme}`, async ({ context }) => {
    const options = { scenarioId: 'toast', theme, direction: 'ltr', locale: 'zh-CN' } as const;
    const [react, vue] = await Promise.all([context.newPage(), context.newPage()]);
    await Promise.all([
      react.goto(
        createParityScenarioUrl(PARITY_APPLICATIONS.react.baseUrl, options) +
          '&messageState=matrix',
      ),
      vue.goto(createVueScenarioUrl(options) + '&messageState=matrix'),
    ]);
    const matrix = '.toast-scenario__matrix.semi-toast-light';
    for (const page of [react, vue]) {
      await expect(page.locator(matrix)).toHaveCount(4);
      await waitForStableRendering(page);
      await page.addStyleTag({
        content: '.toast-scenario::before { height: 100vh; background: var(--backdrop, black); }',
      });
    }
    for (const type of ['info', 'success', 'warning', 'error']) {
      const selector = `${matrix}.semi-toast-${type} .semi-toast-content`;
      const reference = react.locator(selector);
      const content = vue.locator(selector);
      const tint = await reference.evaluate((el) => getComputedStyle(el).backgroundColor);
      await expect(content).toHaveCSS(
        'background-color',
        theme === 'dark' ? 'rgb(67, 68, 74)' : 'rgb(255, 255, 255)',
      );
      await expect(content).toHaveCSS('background-image', `linear-gradient(${tint}, ${tint})`);
      expect(await captureComputedStyle(content, ['borderColor', 'color'])).toEqual(
        await captureComputedStyle(reference, ['borderColor', 'color']),
      );
      // 同样的底板切换必须能在暗色 React 基线上检出透底。
      const baseline = compareBackdrops(reference, `React ${type}`);
      if (theme === 'dark') {
        await expect(baseline).rejects.toThrow(`React ${type} 像素差异超限`);
      } else {
        await baseline;
      }
      await compareBackdrops(content, `Vue ${type}`);
    }
  });
}
