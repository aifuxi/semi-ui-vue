import { expect, test } from '@playwright/test';

test('站内搜索使用 Semi 弹窗、输入框和列表，支持键盘打开、导航与关闭', async ({ page }) => {
  await page.goto('/zh-CN/basic/icon');
  const trigger = page.getByRole('button', { name: '搜索', exact: true });
  const dialog = page.getByRole('dialog', { name: '站内搜索', exact: true });
  const input = dialog.getByRole('textbox', { name: '搜索组件、指南', exact: true });
  await expect(trigger).toHaveClass(/\bsemi-button\b/u);
  await trigger.click();
  await expect(dialog).toHaveClass(/\bsemi-modal-content\b/u);
  await expect(dialog).toHaveCSS('width', '684px');
  await expect(dialog).toHaveCSS('border-radius', '12px');
  await expect(dialog.locator('.semi-input-wrapper')).toHaveCount(1);
  await expect(dialog.locator('.semi-list .semi-list-item')).toHaveCount(3);
  await expect(dialog.getByText('快速访问', { exact: true })).toBeVisible();
  await expect(input).toBeFocused();

  await input.fill('Form');
  const form = dialog.getByRole('link', { name: /^Form 表单/u });
  await expect(form).toBeVisible();
  const title = form.locator('.docs-search-title');
  await expect(title).toHaveText('Form 表单');
  await expect(title.locator('.semi-highlight-tag')).toHaveText('Form');
  await expect(title).toHaveCSS('height', '24px');
  await input.press('ArrowDown');
  await expect(form).toBeFocused();
  await form.press('ArrowUp');
  await expect(input).toBeFocused();
  await input.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();

  await page.keyboard.press('Control+k');
  await expect(input).toBeFocused();
  await input.press('Enter');
  await expect(page).toHaveURL(/\/zh-CN\/input\/form$/u);
  await expect(dialog).toBeHidden();
});

test('窄屏暗色搜索使用 Semi 空状态和浮层主题', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: '切换到暗色模式' }).click();
  await page.getByRole('button', { name: '搜索', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: '站内搜索', exact: true });
  await expect(dialog).toHaveCSS('background-color', 'rgb(53, 54, 60)');
  await expect(dialog).toHaveCSS('width', '358px');
  await dialog.getByRole('textbox').fill('不存在的文档关键词');
  await expect(dialog.locator('.semi-empty').getByText('搜索无结果')).toBeVisible();
  const backdrop = page.locator('.semi-modal-wrap').last();
  await backdrop.click({ position: { x: 4, y: 4 } });
  await expect(dialog).toBeHidden();
});
