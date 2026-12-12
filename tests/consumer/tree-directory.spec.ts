import { expect, test } from './fixtures';

test('真实包 Tree 支持从目录选项进入长目录并打开文档', async ({ page, packedConsumer }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(packedConsumer.url + '?directory');
  const tree = page.getByRole('tree', { name: '文件夹和文档' });
  const folder = tree.getByRole('treeitem', { name: '项目资料' });
  await page.getByRole('button', { name: '目录选项' }).press('Tab');
  await expect(folder).toBeFocused();
  await expect(folder.getByRole('button')).toHaveAccessibleName('展开节点');
  await page.keyboard.press('ArrowRight');
  await expect(folder.getByRole('button')).toHaveAccessibleName('折叠节点');
  await expect(tree.getByRole('treeitem')).toHaveCount(41);
  await page.keyboard.press('End');
  const file = tree.getByRole('treeitem', { name: '文档 40' });
  await expect(file).toBeFocused();
  await expect(file).toBeInViewport();
  await expect(page.getByRole('status')).toBeEmpty();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('40');
  await expect(file).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: '离开目录' })).toBeFocused();
});
