import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { h, nextTick, shallowRef } from 'vue';
import { ConfigProvider, type SemiLocale } from '../config-provider';
import { Form } from '../form';
import { Pagination } from '../pagination';
import { SideSheet } from '../side-sheet';
import { Table } from '../table';
import { Tree } from '../tree';
import { LocaleProvider } from './index';
import enGB from './source/en_GB';
import jaJP from './source/ja_JP';
import zhCN from './source/zh_CN';
import zhTW from './source/zh_TW';

const pagination = () => h(Pagination, { total: 100, showTotal: true, showSizeChanger: true });

describe('Locale 文档消费者', () => {
  it('Tree 的按钮名称随语言和下一步操作变化', async () => {
    const language = shallowRef<Readonly<SemiLocale>>(zhCN);
    const treeData = [{ key: 'folder', label: '目录', children: [{ key: 'file', label: '文档' }] }];
    const wrapper = mount(() =>
      h(LocaleProvider, { locale: language.value }, () => h(Tree, { treeData, motion: false })),
    );
    const toggle = wrapper.get('[role=button]');
    expect(toggle.attributes('aria-label')).toBe('展开节点');
    language.value = zhTW;
    await nextTick();
    expect(toggle.attributes('aria-label')).toBe('展開節點');
    await toggle.trigger('click');
    expect(toggle.attributes('aria-label')).toBe('摺疊節點');
    language.value = enGB;
    await nextTick();
    expect(toggle.attributes('aria-label')).toBe('Collapse the tree item');
    await toggle.trigger('click');
    expect(toggle.attributes('aria-label')).toBe('Expand the tree item');
    wrapper.unmount();
  });

  it('表单密码与侧栏关闭名称随语言切换，并接受 ConfigProvider 覆盖', async () => {
    const language = shallowRef<Readonly<SemiLocale>>(zhCN);
    const configLocale = { ...enGB, Input: { showPassword: 'Reveal password' } };
    const wrapper = mount(
      () =>
        h(LocaleProvider, { locale: language.value }, () => [
          h(Form, null, () => h(Form.Input, { field: 'password', mode: 'password' })),
          h(SideSheet, { visible: true, motion: false, mask: false }, () => '历史记录'),
          h(ConfigProvider, { locale: configLocale }, () =>
            h(Form, null, () => h(Form.Input, { field: 'password', mode: 'password' })),
          ),
        ]),
      { attachTo: document.body },
    );
    try {
      const [password, overridden] = wrapper.findAll('.semi-input-modebtn');
      const close = document.querySelector('.semi-sidesheet-close');
      expect(close?.getAttribute('aria-label')).toBe('关闭');
      expect(password?.attributes('aria-label')).toBe('显示密码');
      await password?.trigger('keypress', { key: 'Enter' });
      expect(password?.attributes('aria-label')).toBe('隐藏密码');

      language.value = zhTW;
      await nextTick();
      expect(close?.getAttribute('aria-label')).toBe('關閉');
      expect(password?.attributes('aria-label')).toBe('隱藏密碼');

      language.value = enGB;
      await nextTick();
      expect(close?.getAttribute('aria-label')).toBe('Close');
      expect(password?.attributes('aria-label')).toBe('Hide password');
      expect(overridden?.attributes('aria-label')).toBe('Reveal password');
      await overridden?.trigger('click');
      expect(overridden?.attributes('aria-label')).toBe('Hide password');
    } finally {
      wrapper.unmount();
    }
  });

  it('Pagination 响应 LocaleProvider 切换并隔离嵌套 Provider', async () => {
    const language = shallowRef(enGB);
    const wrapper = mount(() =>
      h(LocaleProvider, { locale: language.value }, () => [
        pagination(),
        h(LocaleProvider, { locale: jaJP }, pagination),
      ]),
    );
    const totals = () => wrapper.findAll('.semi-page-total').map((node) => node.text());
    expect(totals()).toEqual(['Total pages: 10', '合計ページ数：10']);
    language.value = jaJP;
    await nextTick();
    expect(totals()).toEqual(['合計ページ数：10', '合計ページ数：10']);
    wrapper.unmount();
  });

  it('Table 全选和行选择的默认名称随 LocaleProvider 切换', async () => {
    const language = shallowRef<Readonly<SemiLocale>>(enGB);
    const wrapper = mount(() =>
      h(LocaleProvider, { locale: language.value }, () =>
        h(Table, {
          columns: [{ title: 'Name', dataIndex: 'name' }],
          dataSource: [{ key: 'a', name: 'Alpha' }],
          pagination: false,
          rowSelection: true,
        }),
      ),
    );
    const labels = () => wrapper.findAll('input').map((input) => input.attributes('aria-label'));
    expect(labels()).toEqual(['Select all rows', 'Select this row']);
    language.value = zhTW;
    await nextTick();
    expect(labels()).toEqual(['全選', '選取此列']);
    wrapper.unmount();
  });

  it('空 Table 保留分页容器与自定义说明，数据恢复后显示分页', async () => {
    const wrapper = mount(Table, {
      props: {
        columns: [{ title: 'Name', dataIndex: 'name' }],
        dataSource: [],
        pagination: { position: 'both' },
      },
    });
    expect(wrapper.findAll('.semi-table-pagination-outer')).toHaveLength(2);
    expect(wrapper.findAll('.semi-table-pagination-info').map((node) => node.text())).toEqual([
      '',
      '',
    ]);
    expect(wrapper.findAll('.semi-page')).toHaveLength(0);
    await wrapper.setProps({
      pagination: {
        position: 'both',
        formatPageText: (info?: { total?: number }) => `total=${info?.total}`,
      },
    });
    expect(wrapper.findAll('.semi-table-pagination-info').map((node) => node.text())).toEqual([
      'total=0',
      'total=0',
    ]);
    await wrapper.setProps({ dataSource: [{ key: 'a', name: 'Alice' }] });
    expect(wrapper.findAll('.semi-page')).toHaveLength(2);
    wrapper.unmount();
  });

  it('Table 固定头与数据表保留 grid/treegrid 语义', async () => {
    const wrapper = mount(Table, {
      props: {
        columns: [{ title: 'Name', dataIndex: 'name' }],
        dataSource: [{ key: 'a', name: 'Alice' }],
        scroll: { y: 320 },
      },
    });
    expect(wrapper.get('.semi-table-header table').attributes('role')).toBeUndefined();
    expect(wrapper.get('.semi-table-body table').attributes('role')).toBe('grid');
    await wrapper.setProps({
      dataSource: [{ key: 'a', name: 'Alice', children: [{ key: 'b', name: 'Bob' }] }],
    });
    expect(wrapper.get('.semi-table-body table').attributes('role')).toBe('treegrid');
    await wrapper.setProps({
      dataSource: [{ key: 'a', name: 'Alice', children: [] }],
    });

    expect(wrapper.get('.semi-table-body table').attributes('role')).toBe('grid');
    await wrapper.setProps({ groupBy: 'name' });
    expect(wrapper.get('.semi-table-body table').attributes('role')).toBe('treegrid');
    wrapper.unmount();
    const expanded = mount(Table, {
      props: {
        columns: [{ dataIndex: 'name' }],
        dataSource: [{ key: 'a', name: 'Alice' }],
        expandedRowRender: () => 'Details',
      },
    });
    expect(expanded.get('.semi-table-body table').attributes('role')).toBe('treegrid');
    expanded.unmount();
  });
});
