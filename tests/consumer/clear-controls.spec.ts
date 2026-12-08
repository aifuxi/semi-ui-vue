import { expect, test } from './fixtures';

const clearControls = [
  { name: 'input', trigger: 'input', empty: '""', clears: 1 },
  { name: 'zero', trigger: 'input', empty: '""', clears: 1 },
  { name: 'textarea', trigger: 'textarea', empty: '""', clears: 1 },
  { name: 'number', trigger: 'input', empty: '""', clears: 1 },
  { name: 'autocomplete', trigger: 'input', empty: '""', clears: 1 },
  { name: 'tags', trigger: 'input', empty: '[]', clears: 0 },
  { name: 'select', trigger: '[role="combobox"]', empty: 'null', clears: 1 },
  { name: 'tree', trigger: '[role="combobox"]', empty: 'null', clears: 1 },
  { name: 'cascader', trigger: '[role="combobox"]', empty: '[]', clears: 1 },
  { name: 'date', trigger: 'input', empty: 'null', clears: 1 },
  {
    name: 'range',
    trigger: '.semi-datepicker-range-input-wrapper-end input',
    empty: '[]',
    clears: 1,
  },
  { name: 'time', trigger: 'input', empty: 'null', clears: 1 },
  { name: 'upload', trigger: '.semi-upload-add', empty: '[]', clears: 1 },
];

for (const { name, trigger, empty, clears } of clearControls) {
  for (const key of ['Enter', 'Space']) {
    test(`${name} 用 ${key} 清空一次并保留可继续操作的焦点`, async ({ page, packedConsumer }) => {
      await page.goto(`${packedConsumer.url}?clear-control=${name}`);
      const field = page.getByTestId('clear-field');
      const input = field.locator(trigger);
      const clear = field.getByRole('button', { name: '清空', exact: true });
      const search = page.getByRole('button', { name: '搜索' });
      await input.focus();
      await page.keyboard.press('Tab');
      await expect(clear).toBeFocused();
      await expect(clear).toHaveCSS('outline-style', 'solid');
      await expect(clear).toHaveCSS('outline-width', '2px');
      await page.keyboard.press(key);
      await expect(page.getByTestId('clear-value')).toHaveText(empty);
      await expect(page.getByTestId('clear-events')).toHaveText(`1/${clears}/0`);
      await expect(input).toBeFocused();
      if (name === 'select') await expect(input).toHaveAttribute('aria-expanded', 'false');
      await expect(clear).toHaveCount(0);
      await page.keyboard.press('Tab');
      await expect(search).toBeFocused();
    });
  }
}

test('Input 指针清空使用同一更新路径，禁用和只读输入跳过清空按钮', async ({
  page,
  packedConsumer,
}) => {
  await page.goto(`${packedConsumer.url}?clear-control=input`);
  const field = page.getByTestId('clear-field');
  const clear = field.getByRole('button', { name: /clear|清空/i });
  await field.locator('input').hover();
  await clear.click();
  await expect(page.getByTestId('clear-value')).toHaveText('""');
  await expect(page.getByTestId('clear-events')).toHaveText('1/1/0');

  for (const state of ['disabled', 'readonly']) {
    await page.goto(`${packedConsumer.url}?clear-control=input&${state}`);
    const start = page.getByRole('button', { name: '开始' });
    await field.locator('input').hover();
    await start.focus();
    await page.keyboard.press('Tab');
    if (state === 'readonly') {
      await expect(field.locator('input')).toBeFocused();
      await page.keyboard.press('Tab');
    }
    await expect(page.getByRole('button', { name: '搜索' })).toBeFocused();
    await expect(clear).toHaveCount(0);
    await expect(page.getByTestId('clear-events')).toHaveText('0/0/0');
  }
});

test('TagInput 从输入框移到清空按钮时不会提前添加草稿', async ({ page, packedConsumer }) => {
  await page.goto(`${packedConsumer.url}?clear-control=tags&add-on-blur`);
  const field = page.getByTestId('clear-field');
  await field.locator('input').fill('草稿');
  await page.keyboard.press('Tab');
  await expect(field.getByRole('button', { name: '清空', exact: true })).toBeFocused();
  await expect(page.getByTestId('clear-value')).toHaveText('["待清空"]');
  await page.keyboard.press('Space');
  await expect(field.locator('input')).toHaveValue('');
  await expect(page.getByTestId('clear-value')).toHaveText('[]');
  await expect(page.getByTestId('clear-events')).toHaveText('1/0/0');
});

test('Upload 图片移除按钮在键盘聚焦时可见并能用空格移除', async ({ page, packedConsumer }) => {
  await page.goto(`${packedConsumer.url}?clear-control=picture`);
  const field = page.getByTestId('clear-field');
  await page.getByRole('button', { name: '开始' }).focus();
  await page.keyboard.press('Tab');
  const remove = field.getByRole('button', { name: '移除 测试图片.png' });
  await expect(remove).toBeFocused();
  await expect(remove).toHaveCSS('opacity', '1');
  await page.keyboard.press('Space');
  await expect(remove).toHaveCount(0);
  await expect(page.getByTestId('clear-value')).toHaveText('[]');
  await expect(field.locator('.semi-upload')).toBeFocused();
});

test('Upload 取消清空后焦点留在清空按钮', async ({ page, packedConsumer }) => {
  await page.goto(`${packedConsumer.url}?clear-control=upload&cancel-clear`);
  const field = page.getByTestId('clear-field');
  await field.locator('.semi-upload-add').focus();
  await page.keyboard.press('Tab');
  const clear = field.getByRole('button', { name: '清空', exact: true });
  await expect(clear).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(clear).toBeFocused();
  await expect(page.getByTestId('clear-events')).toHaveText('0/0/0');
});
