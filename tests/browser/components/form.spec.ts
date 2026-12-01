import { expect, test } from '@playwright/test';
import {
  assertScenarioComparable,
  createParityScenarioUrl,
  PARITY_VIEWPORTS,
  REFERENCE_SOURCE_PATHS,
} from '../../../packages/test-infra/src';
import {
  createVueScenarioUrl,
  expectComparableTarget,
  expectScreenshotPixelsToMatch,
  openParityPages,
  PARITY_APPLICATIONS,
  referenceSourceWasRequested,
} from '../parity-harness';

test('纵向 Form 保留消费方的字段布局和裁切设置', async ({ page }) => {
  await page.goto(
    createVueScenarioUrl({ scenarioId: 'form', theme: 'light', direction: 'ltr', locale: 'zh-CN' }),
  );
  const field = page.locator('[x-field-id="name"]');
  await page.addStyleTag({ content: '.consumer-field { display: grid; }' });
  await field.evaluate((element) => element.classList.add('consumer-field'));
  await expect(field).toHaveCSS('display', 'grid');
  await expect(field).toHaveCSS('overflow', 'visible');

  await field.evaluate((element) => (element.style.overflow = 'hidden'));
  await expect(field).toHaveCSS('overflow', 'hidden');
});

test('纵向 Form 字段保留控件四周的悬停和键盘焦点光晕', async ({ page }) => {
  await page.goto(
    createVueScenarioUrl({ scenarioId: 'form', theme: 'dark', direction: 'ltr', locale: 'zh-CN' }),
  );
  const field = page.locator('[x-field-id="name"]');
  const control = field.locator('.semi-input-wrapper');
  const input = field.getByRole('textbox', { name: '名称' });
  await expect(input).toBeVisible();
  await field.evaluate((element) => (element.style.padding = '0'));
  await page.addStyleTag({
    content: `
      [x-field-id="name"] .semi-input-wrapper:is(:hover, :focus-within) {
        box-shadow: 0 0 0 4px rgb(255, 0, 255);
      }
    `,
  });

  for (const interaction of ['悬停', '键盘聚焦'] as const) {
    await test.step(interaction, async () => {
      if (interaction === '悬停') {
        await input.hover();
        await expect(input).not.toBeFocused();
      } else {
        await page.mouse.move(0, 0);
        await page.keyboard.press('Tab');
        await expect(input).toBeFocused();
      }
      await expect(control).toHaveCSS('box-shadow', 'rgb(255, 0, 255) 0px 0px 0px 4px');
      const edges = await control.evaluate((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return [
          [x - 2, y + height / 2],
          [x + width + 2, y + height / 2],
          [x + width / 2, y - 2],
          [x + width / 2, y + height + 2],
        ] as const;
      });
      const screenshot = await page.screenshot({ animations: 'disabled', scale: 'css' });
      const pixels = await page.evaluate(
        async ({ source, points }) => {
          const image = new Image();
          image.src = `data:image/png;base64,${source}`;
          await image.decode();
          const canvas = document.createElement('canvas');
          canvas.width = image.width;
          canvas.height = image.height;
          const context = canvas.getContext('2d');
          if (!context) throw new Error('Screenshot Canvas 不可用');
          context.drawImage(image, 0, 0);
          return points.map(([x, y]) => Array.from(context.getImageData(x, y, 1, 1).data));
        },
        { source: screenshot.toString('base64'), points: edges },
      );
      expect(pixels).toEqual(Array.from({ length: 4 }, () => [255, 0, 255, 255]));
    });
  }
});

test('Form 参考场景来自本地 v2.105.2 并保留字段、标签、帮助文案与校验', async ({ page }) => {
  const requestedUrls: string[] = [];
  const runtimeErrors: string[] = [];
  page.on('request', (request) => requestedUrls.push(request.url()));
  page.on('pageerror', (error) => runtimeErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') runtimeErrors.push(message.text());
  });
  await page.goto(
    createParityScenarioUrl(PARITY_APPLICATIONS.react.baseUrl, {
      scenarioId: 'form',
      theme: 'light',
      direction: 'ltr',
      locale: 'zh-CN',
    }),
  );
  await expect(page.getByTestId('reference-source')).toHaveText(
    REFERENCE_SOURCE_PATHS.formPublicEntry,
  );
  await expect.poll(() => referenceSourceWasRequested(requestedUrls, 'form')).toBe(true);
  await expect(page.getByTestId('form-reference')).toBeVisible();
  await expect(page.locator('[x-field-id="description"] input')).toHaveValue('Semi Vue');
  // 独立 ErrorMessage 示例也含帮助文案；此处继续断言原 description 字段的帮助状态。
  await expect(page.locator('[x-field-id="description"] .semi-form-field-help-text')).toHaveText(
    '用于识别当前方案',
  );
  await page.getByRole('button', { name: '提交' }).click();
  await expect(page.locator('[x-field-id="name"] .semi-form-field-error-message')).toHaveText(
    '请输入名称',
  );
  expect(runtimeErrors).toEqual([]);
});

test('Form React/Vue 样式、几何、输入、校验与提交同步一致', async ({ context }) => {
  const pair = await openParityPages(context, {
    scenarioId: 'form',
    theme: 'light',
    direction: 'ltr',
    locale: 'zh-CN',
  });
  expect(assertScenarioComparable('form').targets).toHaveLength(5);
  for (const target of assertScenarioComparable('form').targets) {
    await test.step(target.id, () => expectComparableTarget(pair, 'form', target.id));
  }
  await Promise.all([
    pair.react.page.locator('[data-parity-target="form-name"]').fill('Vue'),
    pair.vue.page.locator('[data-parity-target="form-name"]').fill('Vue'),
  ]);
  await Promise.all([
    expect(pair.react.page.locator('[data-parity-target="form-name"]')).toHaveValue('Vue'),
    expect(pair.vue.page.locator('[data-parity-target="form-name"]')).toHaveValue('Vue'),
  ]);
  await Promise.all([
    pair.react.page.getByRole('button', { name: '提交' }).click(),
    pair.vue.page.getByRole('button', { name: '提交' }).click(),
  ]);
  await Promise.all([
    // 只验收本次提交的 Form 内置字段，独立错误提示区域有意展示真实错误。
    expect(
      pair.react.page.getByTestId('form-reference').locator('.semi-form-field-error-message'),
    ).toHaveCount(0),
    expect(
      pair.vue.page.getByTestId('form-vue').locator('.semi-form-field-error-message'),
    ).toHaveCount(0),
  ]);
  expect(pair.react.runtimeErrors).toEqual([]);
  expect(pair.vue.runtimeErrors).toEqual([]);
});

for (const viewportName of ['desktop'] as const) {
  for (const theme of ['light', 'dark'] as const) {
    test(`Form React/Vue 基线截图：${viewportName}/${theme}`, async ({ context }) => {
      const viewport = PARITY_VIEWPORTS[viewportName];
      const pair = await openParityPages(
        context,
        { scenarioId: 'form', theme, direction: 'ltr', locale: 'zh-CN' },
        { width: viewport.width, height: viewport.height },
      );
      for (const target of assertScenarioComparable('form').targets) {
        await test.step(target.id, () => expectComparableTarget(pair, 'form', target.id));
      }
      const [reactForm, vueForm] = await Promise.all([
        pair.react.page.getByTestId('form-reference').screenshot({ animations: 'disabled' }),
        pair.vue.page.getByTestId('form-vue').screenshot({ animations: 'disabled' }),
      ]);
      await expectScreenshotPixelsToMatch(pair.react.page, vueForm, reactForm, 'Form React/Vue');
      expect(reactForm).toMatchSnapshot(`form-reference-${viewportName}-${theme}.png`);
      expect(vueForm).toMatchSnapshot(`form-vue-${viewportName}-${theme}.png`);
      expect(pair.react.runtimeErrors).toEqual([]);
      expect(pair.vue.runtimeErrors).toEqual([]);
    });
  }
}

test('Form React/Vue RTL 方向、几何与像素一致', async ({ context }) => {
  const pair = await openParityPages(context, {
    scenarioId: 'form',
    theme: 'light',
    direction: 'rtl',
    locale: 'zh-CN',
  });
  for (const target of assertScenarioComparable('form').targets) {
    await test.step(target.id, () => expectComparableTarget(pair, 'form', target.id));
  }
  for (const page of [pair.react.page, pair.vue.page]) {
    await expect(page.getByTestId(/form-(reference|vue)/)).toHaveCSS('direction', 'rtl');
  }
  const [reactForm, vueForm] = await Promise.all([
    pair.react.page.getByTestId('form-reference').screenshot({ animations: 'disabled' }),
    pair.vue.page.getByTestId('form-vue').screenshot({ animations: 'disabled' }),
  ]);
  await expectScreenshotPixelsToMatch(pair.react.page, vueForm, reactForm, 'Form RTL React/Vue');
  expect(reactForm).toMatchSnapshot('form-reference-light-rtl.png');
  expect(vueForm).toMatchSnapshot('form-vue-light-rtl.png');
  expect(pair.react.runtimeErrors).toEqual([]);
  expect(pair.vue.runtimeErrors).toEqual([]);
});
