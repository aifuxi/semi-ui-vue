import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { semiGlobal } from '../config-provider';
import DefaultSelect, { Select, SelectOption, SelectOptionGroup } from './index';
import type { SelectExposed } from './types';

afterEach(() => {
  document.body.innerHTML = '';
  delete semiGlobal.config.overrideDefaultProps;
});

function options() {
  return {
    default: () => [
      h(SelectOption, { value: 'douyin' }, () => '抖音'),
      h(SelectOption, { value: 'ulikecam' }, () => '轻颜相机'),
      h(SelectOption, { value: 'jianying', disabled: true }, () => '剪映'),
      h(SelectOption, { value: 'xigua' }, () => '西瓜视频'),
    ],
  };
}

describe('Select', () => {
  // 受控模型在选择时提交，视觉退场继续使用真实生命周期，不因修复关闭动效。
  it.each([false, true])(
    '默认动效在关闭动画结束前更新模型且不重复通知，filter=%s',
    async (filter) => {
      /** 宿主只绑定公开模型，并将提交时读取的值单独呈现。 */
      const Host = {
        components: { Select },
        // 使用真实 SFC 模板语义的 v-model；业务不监听 select 事件补写值。
        data() {
          return {
            role: 'READER',
            submitted: '',
            filter,
            options: [
              { value: 'READER', label: '阅读' },
              { value: 'EDITOR', label: '编辑' },
            ],
          };
        },
        template: `<form @submit.prevent="submitted = role">
        <Select v-model="role" :filter="filter" :option-list="options" aria-label="申请权限" />
        <output data-testid="model">{{ role }}</output>
        <button type="submit">提交</button>
        <output data-testid="submitted">{{ submitted }}</output>
      </form>`,
      };
      /** 挂载到文档以保留 Portal、焦点与真实 Select 实例。 */
      const wrapper = mount(Host, { attachTo: document.body });
      try {
        await wrapper.get('[role="combobox"]').trigger('click');
        await nextTick();
        /** 真实弹层包装器接收 CSS 动画完成事件，不对 Select 使用 stub。 */
        const popup = document.querySelector<HTMLElement>('.semi-popover-wrapper')!;
        popup.dispatchEvent(new Event('animationend'));
        await nextTick();
        /** 通过公开 option 的文字定位编辑项。 */
        const editor = [...document.querySelectorAll<HTMLElement>('[role="option"]')].find(
          // 角色文本来自与工单一致的 optionList，避免依赖内部选项下标。
          (option) => option.textContent?.includes('编辑'),
        )!;
        editor.click();
        await nextTick();
        expect(wrapper.findComponent(Select).emitted('select')?.[0]?.[0]).toBe('EDITOR');
        expect(wrapper.get('[data-testid="model"]').text()).toBe('EDITOR');
        expect(popup.classList.contains('semi-tooltip-animation-hide')).toBe(true);
        await wrapper.get('form').trigger('submit');
        expect(wrapper.get('[data-testid="submitted"]').text()).toBe('EDITOR');
        popup.dispatchEvent(new Event('animationend'));
        await nextTick();
        expect(wrapper.get('[data-testid="model"]').text()).toBe('EDITOR');
        expect(wrapper.findComponent(Select).emitted('change')).toEqual([['EDITOR']]);
        expect(wrapper.findComponent(Select).emitted('update:modelValue')).toEqual([['EDITOR']]);
        expect(wrapper.findComponent(Select).emitted('update:value')).toEqual([['EDITOR']]);
      } finally {
        wrapper.unmount();
      }
    },
  );

  it('展开加载面板渲染真实 Spin SVG 而非空样式占位', async () => {
    const wrapper = mount(Select, {
      attachTo: document.body,
      props: { defaultOpen: true, loading: true, motion: false },
    });
    await nextTick();
    expect(document.querySelector('.semi-select-loading-wrapper .semi-spin svg')).not.toBeNull();
    wrapper.unmount();
  });
  it('公开入口保持 default、named 与复合 Option/OptGroup 一致', () => {
    expect(DefaultSelect).toBe(Select);
    expect(Select.Option).toBe(SelectOption);
    expect(Select.OptGroup).toBe(SelectOptionGroup);
  });

  it('受控值更新保留已悬停选项，不重置到第一项', async () => {
    const wrapper = mount(Select, {
      props: {
        value: 'a',
        motion: false,
        defaultOpen: true,
        optionList: [
          { value: 'a', label: 'Alpha' },
          { value: 'b', label: 'Beta' },
        ],
      },
      attachTo: document.body,
    });
    await nextTick();
    const options = document.querySelectorAll<HTMLElement>('.semi-select-option');
    options[1]!.dispatchEvent(new MouseEvent('mouseenter'));
    await wrapper.setProps({ value: 'b' });
    await nextTick();
    expect(document.querySelector('.semi-select-option-focused')?.textContent).toContain('Beta');
    wrapper.unmount();
  });
  it('只为字符串选项添加文本容器，VNode 选项可正常选择', async () => {
    const wrapper = mount(Select, {
      attachTo: document.body,
      props: { defaultOpen: true, motion: false },
      slots: {
        default: () => [
          h(SelectOption, { value: 'plain' }, () => 'Plain'),
          h(SelectOption, { value: 'node' }, () => h('span', { class: 'custom-option' }, 'Node')),
        ],
      },
    });
    await nextTick();
    const options = document.body.querySelectorAll<HTMLElement>('[role="option"]');
    expect(options[0]!.querySelector('.semi-select-option-text')?.textContent).toBe('Plain');
    expect(options[1]!.querySelector('.semi-select-option-text')).toBeNull();
    expect(options[1]!.querySelector(':scope > .custom-option')?.textContent).toBe('Node');
    options[1]!.click();
    await nextTick();
    expect(wrapper.emitted('change')?.[0]).toEqual(['node']);
    expect(wrapper.get('[role="combobox"]').text()).toContain('Node');
    wrapper.unmount();
  });
  it('渲染缺省值并按公开事件顺序完成单选', async () => {
    const wrapper = mount(Select, {
      attachTo: document.body,
      props: { defaultValue: 'douyin', motion: false },
      slots: options(),
    });
    await nextTick();
    expect(wrapper.get('[role="combobox"]').text()).toContain('抖音');
    await wrapper.get('[role="combobox"]').trigger('click');
    await nextTick();
    expect(document.body.querySelector('[role="listbox"]')).not.toBeNull();
    const option = [...document.body.querySelectorAll<HTMLElement>('[role="option"]')][1]!;
    option.click();
    await nextTick();
    expect(wrapper.emitted('select')?.[0]?.[0]).toBe('ulikecam');
    expect(wrapper.emitted('change')?.[0]).toEqual(['ulikecam']);
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['ulikecam']);
    expect(wrapper.get('[role="combobox"]').text()).toContain('轻颜相机');
    expect(wrapper.get('[role="combobox"]').attributes('aria-expanded')).toBe('false');
  });

  it('受控值不会因选择自行漂移', async () => {
    const wrapper = mount(Select, {
      attachTo: document.body,
      props: { modelValue: 'douyin', motion: false },
      slots: options(),
    });
    await nextTick();
    await wrapper.get('[role="combobox"]').trigger('click');
    await nextTick();
    [...document.body.querySelectorAll<HTMLElement>('[role="option"]')][1]!.click();
    await nextTick();
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['ulikecam']);
    expect(wrapper.get('[role="combobox"]').text()).toContain('抖音');
  });

  it('多选支持 max、标签移除、+N 与清空', async () => {
    const onExceed = vi.fn();
    const wrapper = mount(Select, {
      attachTo: document.body,
      props: {
        defaultValue: ['douyin', 'ulikecam'],
        max: 2,
        maxTagCount: 1,
        motion: false,
        multiple: true,
        onExceed,
      },
      slots: options(),
    });
    await nextTick();
    expect(wrapper.findAll('.semi-tag')).toHaveLength(2);
    expect(wrapper.get('[data-select-tag-index]').attributes('aria-label')).toBe(
      '可关闭标签：抖音',
    );
    expect(
      wrapper.findAll('.semi-tag').every((tag) => tag.classes().includes('semi-tag-square')),
    ).toBe(true);
    expect((wrapper.get('[data-select-tag-index]').element as HTMLElement).style.maxWidth).toBe(
      '100%',
    );
    expect(wrapper.text()).toContain('+1');
    await wrapper.get('[role="combobox"]').trigger('click');
    await nextTick();
    [...document.body.querySelectorAll<HTMLElement>('[role="option"]')][3]!.click();
    expect(onExceed).toHaveBeenCalledOnce();
    [...document.body.querySelectorAll<HTMLElement>('[role="option"]')][1]!.click();
    await nextTick();
    expect(wrapper.emitted('deselect')?.[0]?.[0]).toBe('ulikecam');
    (wrapper.vm as unknown as SelectExposed).deselectAll();
    await nextTick();
    expect(wrapper.emitted('change')?.at(-1)).toEqual([[]]);
  });

  it('多选保留组合框键盘入口，禁用标签不会被误报或移除', async () => {
    const wrapper = mount(Select, {
      attachTo: document.body,
      props: { defaultValue: ['douyin', 'jianying'], multiple: true, motion: false },
      slots: options(),
    });
    const trigger = wrapper.get('[role="combobox"]');
    await trigger.trigger('focus');
    expect(wrapper.get('[data-select-tag-index="1"]').attributes('aria-label')).toBe('标签：剪映');
    await trigger.trigger('keydown', { key: 'Backspace', keyCode: 8 });
    expect(wrapper.emitted('change')?.[0]).toEqual([['jianying']]);
    wrapper.unmount();
  });

  it('过滤、分组、创建项和键盘焦点均走公开 DOM 契约', async () => {
    const wrapper = mount(Select, {
      attachTo: document.body,
      props: { allowCreate: true, filter: true, motion: false, placeholder: '搜索' },
      slots: {
        default: () => [
          h(SelectOptionGroup, { label: 'Asia' }, () => [
            h(SelectOption, { value: 'china' }, () => 'China'),
            h(SelectOption, { value: 'korea' }, () => 'Korea'),
          ]),
        ],
      },
    });
    await wrapper.get('[role="combobox"]').trigger('click');
    await nextTick();
    expect(document.body.querySelector('.semi-select-group')?.textContent).toBe('Asia');
    const input = wrapper.get('input');
    await input.setValue('Kor');
    expect(document.body.querySelectorAll('[role="option"]')).toHaveLength(2);
    expect(document.body.querySelector('.semi-select-option-keyword')?.textContent).toBe('Kor');
    await input.setValue('Japan');
    expect(document.body.querySelectorAll('[role="option"]')).toHaveLength(1);
    await input.trigger('keydown', { keyCode: 40 });
    expect(wrapper.get('[role="combobox"]').attributes('aria-activedescendant')).toContain(
      'option-0',
    );
  });

  it('createItem scoped slot 保留创建项专属 role、内容与事件链', async () => {
    const wrapper = mount(Select, {
      attachTo: document.body,
      props: { allowCreate: true, defaultOpen: true, filter: true, motion: false },
      slots: {
        createItem: ({ inputValue, focused }) =>
          h('span', { class: 'custom-create' }, `${focused ? 'focused' : 'idle'}:${inputValue}`),
        default: () => h(SelectOption, { value: 'china' }, () => 'China'),
      },
    });
    await nextTick();
    await nextTick();
    await wrapper.get('input').setValue('Japan');
    await nextTick();
    const createItem = document.body.querySelector<HTMLElement>(
      '[role="button"][aria-label="创建 Japan"]',
    );
    expect(createItem?.textContent).toBe('focused:Japan');
    createItem?.click();
    await nextTick();
    expect(wrapper.emitted('create')?.[0]?.[0]).toMatchObject({ value: 'Japan' });
    expect(wrapper.emitted('change')?.[0]).toEqual(['Japan']);
  });

  it('insetLabel slot 与 ellipsisTrigger 自适应折叠保留上游 DOM class', async () => {
    const wrapper = mount(Select, {
      attachTo: document.body,
      props: {
        defaultValue: ['douyin', 'ulikecam', 'xigua'],
        ellipsisTrigger: true,
        insetLabelId: 'business-label',
        multiple: true,
      },
      slots: { ...options(), insetLabel: () => '业务' },
    });
    const content = wrapper.get('.semi-select-content-wrapper').element;
    Object.defineProperty(content, 'clientWidth', { configurable: true, value: 20 });
    window.dispatchEvent(new Event('resize'));
    await nextTick();
    await nextTick();
    expect(wrapper.get('#business-label').classes()).toContain('semi-select-inset-label');
    expect(wrapper.find('.semi-select-content-wrapper-collapse .semi-overflow-list').exists()).toBe(
      true,
    );
    expect(wrapper.get('[data-select-collapse-tag]').text()).toBe('+3');
  });

  it('稳定自定义容器首次展示即为 Portal 父节点', async () => {
    const popupHost = document.createElement('div');
    document.body.append(popupHost);
    const wrapper = mount(Select, {
      attachTo: document.body,
      props: { defaultOpen: true, getPopupContainer: () => popupHost, motion: false },
      slots: options(),
    });
    await nextTick();
    await nextTick();
    expect(popupHost.querySelector('.semi-portal-inner')).not.toBeNull();
    expect(wrapper.get('[role="combobox"]').attributes('aria-controls')).toBeTruthy();
  });

  it('默认 true Boolean 区分缺省、显式 false 与全局覆盖', async () => {
    semiGlobal.config.overrideDefaultProps = { Select: { showArrow: false } };
    const inherited = mount(Select, { slots: options() });
    expect(inherited.find('.semi-select-arrow').exists()).toBe(false);
    const explicitTrue = mount(Select, { props: { showArrow: true }, slots: options() });
    expect(explicitTrue.find('.semi-select-arrow').exists()).toBe(true);
    const explicitFalse = mount(Select, { props: { showArrow: false }, slots: options() });
    expect(explicitFalse.find('.semi-select-arrow').exists()).toBe(false);
  });

  it('SFC 裸 Boolean 与 render function Boolean 都保持 Option 禁用语义', async () => {
    const Host = defineComponent({
      components: { Select, SelectOption },
      template: `
        <Select :default-open="true" :motion="false">
          <SelectOption value="bare" disabled>裸属性禁用</SelectOption>
          <SelectOption value="false" :disabled="false">显式可用</SelectOption>
        </Select>
      `,
    });
    const wrapper = mount(Host, { attachTo: document.body });
    await nextTick();
    const items = [...document.body.querySelectorAll<HTMLElement>('[role="option"]')];
    expect(items[0]?.getAttribute('aria-disabled')).toBe('true');
    expect(items[1]?.getAttribute('aria-disabled')).toBe('false');
    items[0]!.click();
    items[1]!.click();
    await nextTick();
    expect(wrapper.findComponent(Select).emitted('select')).toHaveLength(1);
    expect(wrapper.findComponent(Select).emitted('select')?.[0]?.[0]).toBe('false');
  });

  it('暴露 open、close、focus、search、selectAll 与 rePosition', async () => {
    const wrapper = mount(Select, {
      attachTo: document.body,
      props: { filter: true, motion: false, multiple: true },
      slots: options(),
    });
    const api = wrapper.vm as unknown as SelectExposed;
    api.open();
    await nextTick();
    expect(wrapper.get('[role="combobox"]').attributes('aria-expanded')).toBe('true');
    api.search('轻');
    await nextTick();
    expect(wrapper.get('input').element.value).toBe('轻');
    api.selectAll();
    await nextTick();
    expect(wrapper.emitted('change')?.at(-1)?.[0]).toEqual([
      'douyin',
      'ulikecam',
      'jianying',
      'xigua',
    ]);
    api.rePosition();
    api.close();
    api.focus();
    await nextTick();
    expect(wrapper.get('[role="combobox"]').attributes('aria-expanded')).toBe('false');
  });
});
