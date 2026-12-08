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

test('Upload 列表和图片墙在同一文件更新 URL 后重新加载缩略图', async ({ page }) => {
  await page.route('**/upload-thumbnail-missing.svg', (route) => route.fulfill({ status: 404 }));
  await page.route('**/upload-thumbnail-recovered.svg', (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect width="48" height="48" fill="blue"/></svg>',
    }),
  );
  const url = new URL(
    createVueScenarioUrl({
      scenarioId: 'upload',
      theme: 'light',
      direction: 'ltr',
      locale: 'zh-CN',
    }),
  );
  url.searchParams.set('testThumbnailRecovery', 'true');
  await page.goto(url.toString());
  const list = page.getByTestId('thumbnail-list');
  const picture = page.getByTestId('thumbnail-picture');
  await expect(list.getByRole('img', { name: 'file', exact: true })).toBeVisible();
  await expect(picture.getByRole('img', { name: 'file', exact: true })).toBeVisible();
  await page.getByRole('button', { name: '更换缩略图地址' }).click();
  await expect(list.getByAltText('文件缩略图')).toHaveJSProperty('naturalWidth', 48);
  await expect(picture.getByAltText('文件缩略图')).toHaveJSProperty('naturalWidth', 48);
});

test('Upload 可以用 Enter 或空格打开文件选择器，禁用拖放区跳过 Tab', async ({ page }) => {
  const url = new URL(
    createVueScenarioUrl({
      scenarioId: 'upload',
      theme: 'light',
      direction: 'ltr',
      locale: 'zh-CN',
    }),
  );
  url.searchParams.set('testKeyboard', 'true');
  await page.goto(url.toString());
  const activatePicker = async (trigger: ReturnType<typeof page.locator>, key: string) => {
    await trigger.focus();
    await expect(trigger).toBeFocused();
    const [chooser] = await Promise.all([
      page.waitForEvent('filechooser'),
      page.keyboard.press(key),
    ]);
    expect(await chooser.element().getAttribute('type')).toBe('file');
  };
  const custom = page.getByTestId('dropzone');
  const outer = custom.locator('.semi-upload-drag-area');
  await activatePicker(outer, 'Enter');
  await activatePicker(
    custom.getByRole('button', { name: '添加附件', exact: true }).last(),
    'Space',
  );
  const defaultDrop = page
    .getByTestId('default-dropzone')
    .getByRole('button', { name: '点击上传文件或拖拽文件到这里' });
  await activatePicker(defaultDrop, 'Space');
  await expect(page.getByTestId('disabled-dropzone').getByRole('button')).toBeDisabled();
  await page.keyboard.press('Tab');
  const emptyPicture = page.getByTestId('picture-empty').getByRole('button', { name: '上传文件' });
  await expect(emptyPicture).toBeFocused();
  await activatePicker(emptyPicture, 'Enter');
  const withFile = page.getByTestId('picture-start');
  await activatePicker(withFile.getByRole('button', { name: '上传文件' }), 'Space');
  await activatePicker(withFile.getByRole('button', { name: '替换文件' }), 'Enter');
  await activatePicker(
    page.locator('[data-parity-target="upload-list-root"] .semi-upload-add'),
    'Enter',
  );
  await activatePicker(
    page.locator('[data-parity-target="upload-picture-root"] .semi-upload-picture-add'),
    'Space',
  );
  const retry = page.getByTestId('file-retry').getByRole('button', { name: '重试' });
  await retry.press('Space');
  await expect(page.getByTestId('retry-count')).toHaveText('1');
});

test('Upload 参考场景来自本地 v2.105.2 并保留普通与图片文件列表', async ({ page }) => {
  const requestedUrls: string[] = [];
  const runtimeErrors: string[] = [];
  page.on('request', (request) => requestedUrls.push(request.url()));
  page.on('pageerror', (error) => runtimeErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') runtimeErrors.push(message.text());
  });
  await page.goto(
    createParityScenarioUrl(PARITY_APPLICATIONS.react.baseUrl, {
      scenarioId: 'upload',
      theme: 'light',
      direction: 'ltr',
      locale: 'zh-CN',
    }),
  );
  await expect(page.getByTestId('reference-source')).toHaveText(
    REFERENCE_SOURCE_PATHS.uploadPublicEntry,
  );
  await expect.poll(() => referenceSourceWasRequested(requestedUrls, 'upload')).toBe(true);
  const scenario = page.getByTestId('upload-reference');
  await expect(scenario.locator('.semi-upload')).toHaveCount(2);
  await expect(scenario.locator('.semi-upload-file-card')).toHaveCount(2);
  await expect(scenario.locator('.semi-upload-file-card-fail')).toHaveCount(1);
  await expect(scenario.locator('.semi-upload-picture-file-card')).toHaveCount(1);
  await expect(scenario.locator('.semi-upload-picture-add')).toHaveCount(1);
  await expect(scenario.locator('.semi-upload-hidden-input')).toHaveCount(2);
  expect(runtimeErrors).toEqual([]);
});

test('Upload React/Vue DOM、样式、几何、ARIA 与默认开关一致', async ({ context }) => {
  const pair = await openParityPages(context, {
    scenarioId: 'upload',
    theme: 'light',
    direction: 'ltr',
    locale: 'zh-CN',
  });
  expect(assertScenarioComparable('upload').targets).toHaveLength(7);
  for (const target of assertScenarioComparable('upload').targets) {
    await test.step(target.id, () => expectComparableTarget(pair, 'upload', target.id));
  }
  for (const page of [pair.react.page, pair.vue.page]) {
    const scenario = page.locator('.upload-scenario');
    await expect(scenario.locator('.semi-upload-hidden-input')).toHaveCount(2);
    await expect(scenario.locator('.semi-upload-file-list-main').first()).toHaveAttribute(
      'role',
      'list',
    );
    await expect(scenario.locator('.semi-upload-file-list-title-clear')).toContainText('清空');
    await expect(scenario.locator('.semi-upload-file-card-info-retry')).toContainText('重试');
    await expect(scenario.locator('.semi-upload-picture-file-card-pic-info')).toContainText('1');
  }
  expect(pair.react.runtimeErrors).toEqual([]);
  expect(pair.vue.runtimeErrors).toEqual([]);
});

for (const viewportName of ['desktop'] as const) {
  for (const theme of ['light', 'dark'] as const) {
    test(`Upload React/Vue 基线截图：${viewportName}/${theme}`, async ({ context }) => {
      const viewport = PARITY_VIEWPORTS[viewportName];
      const pair = await openParityPages(
        context,
        {
          scenarioId: 'upload',
          theme,
          direction: 'ltr',
          locale: 'zh-CN',
        },
        { width: viewport.width, height: viewport.height },
      );
      for (const target of assertScenarioComparable('upload').targets) {
        await test.step(target.id, () => expectComparableTarget(pair, 'upload', target.id));
      }
      const reactTarget = pair.react.page.getByTestId('upload-reference');
      const vueTarget = pair.vue.page.getByTestId('upload-vue');
      const [reactScreenshot, vueScreenshot] = await Promise.all([
        reactTarget.screenshot({ animations: 'disabled' }),
        vueTarget.screenshot({ animations: 'disabled' }),
      ]);
      await expectScreenshotPixelsToMatch(pair.react.page, vueScreenshot, reactScreenshot);
      expect(reactScreenshot).toMatchSnapshot(`upload-reference-${viewportName}-${theme}.png`);
      expect(vueScreenshot).toMatchSnapshot(`upload-vue-${viewportName}-${theme}.png`);
      expect(pair.react.runtimeErrors).toEqual([]);
      expect(pair.vue.runtimeErrors).toEqual([]);
    });
  }
}

test('Upload React/Vue RTL 方向、几何与像素一致', async ({ context }) => {
  const pair = await openParityPages(context, {
    scenarioId: 'upload',
    theme: 'light',
    direction: 'rtl',
    locale: 'zh-CN',
  });
  for (const target of assertScenarioComparable('upload').targets) {
    await test.step(target.id, () => expectComparableTarget(pair, 'upload', target.id));
  }
  for (const page of [pair.react.page, pair.vue.page]) {
    await expect(page.locator('[data-parity-target="upload-list-root"]')).toHaveCSS(
      'direction',
      'rtl',
    );
  }
  const reactTarget = pair.react.page.getByTestId('upload-reference');
  const vueTarget = pair.vue.page.getByTestId('upload-vue');
  const [reactScreenshot, vueScreenshot] = await Promise.all([
    reactTarget.screenshot({ animations: 'disabled' }),
    vueTarget.screenshot({ animations: 'disabled' }),
  ]);
  await expectScreenshotPixelsToMatch(pair.react.page, vueScreenshot, reactScreenshot);
  expect(reactScreenshot).toMatchSnapshot('upload-reference-light-rtl.png');
  expect(vueScreenshot).toMatchSnapshot('upload-vue-light-rtl.png');
  expect(pair.react.runtimeErrors).toEqual([]);
  expect(pair.vue.runtimeErrors).toEqual([]);
});
