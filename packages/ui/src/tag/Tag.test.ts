import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, shallowRef } from 'vue';
import { describe, expect, it, vi } from 'vitest';

import { Popover } from '../popover';
import DefaultTag, {
  SplitTagGroup,
  TAG_SHAPES,
  TAG_SIZES,
  TAG_TYPES,
  Tag,
  TagGroup,
  type TagEmits,
} from './index';
import SplitTagGroupBase from './SplitTagGroup';
import TagBase from './Tag.vue';
import TagGroupBase from './TagGroup';

describe('Tag', () => {
  // 从初始缺省状态添加 visible，公开参数应立即取得可见性控制权。
  it('首次省略 visible 后支持动态隐藏和显示', async () => {
    /** 不在首次挂载时提供 visible，确保覆盖未受控到受控的转换。 */
    const wrapper = mount(Tag, { props: { content: '动态标签' } });
    expect(wrapper.classes()).not.toContain('semi-tag-invisible');
    await wrapper.setProps({ visible: false });
    expect(wrapper.classes()).toContain('semi-tag-invisible');
    await wrapper.setProps({ visible: true });
    expect(wrapper.classes()).not.toContain('semi-tag-invisible');
    wrapper.unmount();
  });

  it('公开入口保持 default、named 与复合 Group 一致，并固定枚举常量', () => {
    expect(DefaultTag).toBe(Tag);
    expect(Tag).toBe(TagBase);
    expect(TagGroup).toBe(TagGroupBase);
    expect(SplitTagGroup).toBe(SplitTagGroupBase);
    expect(TAG_TYPES).toEqual(['light', 'solid', 'ghost']);
    expect(TAG_SIZES).toEqual(['default', 'small', 'large']);
    expect(TAG_SHAPES).toEqual(['square', 'circle']);
  });

  it('覆盖默认 DOM、枚举 class、图标、Avatar 与 attrs', () => {
    const wrapper = mount(Tag, {
      attrs: { 'data-testid': 'tag' },
      props: {
        avatarShape: 'circle',
        avatarSrc: '/avatar.png',
        className: 'custom',
        color: 'blue',
        prefixIcon: h('i', { class: 'prefix' }),
        shape: 'circle',
        size: 'large',
        suffixIcon: h('i', { class: 'suffix' }),
        type: 'solid',
      },
      slots: { default: 'Alpha' },
    });
    expect(wrapper.classes()).toEqual(
      expect.arrayContaining([
        'semi-tag',
        'semi-tag-large',
        'semi-tag-circle',
        'semi-tag-solid',
        'semi-tag-blue-solid',
        'semi-tag-avatar-circle',
        'custom',
      ]),
    );
    expect(wrapper.attributes('data-testid')).toBe('tag');
    expect(wrapper.get('.semi-tag-prefix-icon .prefix').element).toBeInstanceOf(HTMLElement);
    expect(wrapper.get('.semi-tag-content-ellipsis').text()).toBe('Alpha');
    expect(wrapper.get('.semi-tag-suffix-icon .suffix').element).toBeInstanceOf(HTMLElement);
    expect(wrapper.get('.semi-avatar').classes()).toContain('semi-avatar-circle');
  });

  it('区分 visible 缺省、显式 false 与显式 true', async () => {
    const uncontrolled = mount(Tag, { props: { closable: true }, slots: { default: 'A' } });
    await uncontrolled.get('.semi-tag-close').trigger('click');
    expect(uncontrolled.classes()).toContain('semi-tag-invisible');
    expect(uncontrolled.emitted('update:visible')).toEqual([[false]]);

    const hidden = mount(Tag, { props: { visible: false }, slots: { default: 'B' } });
    expect(hidden.classes()).toContain('semi-tag-invisible');
    const controlled = mount(Tag, {
      props: { closable: true, visible: true },
      slots: { default: 'C' },
    });
    await controlled.get('.semi-tag-close').trigger('click');
    expect(controlled.classes()).not.toContain('semi-tag-invisible');
    expect(controlled.emitted('update:visible')).toEqual([[false]]);
  });

  it('按顺序处理关闭、preventDefault、点击与键盘', async () => {
    const order: string[] = [];
    // 关闭回调也支持键盘事件，沿用组件公开签名而不是收窄成 MouseEvent。
    const onClose = vi.fn<(...args: TagEmits['close']) => void>((_content, event) => {
      order.push('close');
      event.preventDefault();
    });
    const onClick = vi.fn(() => order.push('click'));
    const wrapper = mount(Tag, {
      props: { closable: true, onClick, onClose, tagKey: 'alpha' },
      slots: { default: 'Alpha' },
    });
    await wrapper.get('.semi-tag-close').trigger('click');
    expect(onClose).toHaveBeenCalledWith('Alpha', expect.any(MouseEvent), 'alpha');
    expect(order).toEqual(['close']);
    expect(wrapper.classes()).not.toContain('semi-tag-invisible');
    expect(wrapper.emitted('update:visible')).toBeUndefined();

    await wrapper.trigger('keydown', { key: 'Enter' });
    expect(onClick).toHaveBeenCalledOnce();
    const keyEvent = wrapper.emitted<KeyboardEvent[]>('keydown')?.[0]?.[0];
    expect(keyEvent?.defaultPrevented).toBe(true);
  });

  it('只为可交互标签添加 button/focus/键盘语义', async () => {
    const plain = mount(Tag, { slots: { default: 'Plain' } });
    expect(plain.attributes('role')).toBeUndefined();
    expect(plain.attributes('tabindex')).toBeUndefined();
    expect(plain.attributes('aria-label')).toBe('标签：Plain');
    const named = mount(Tag, {
      attrs: { 'aria-label': '移除自定义标签' },
      props: { closable: true },
      slots: { default: () => h('strong', 'Named') },
    });
    expect(named.attributes('aria-label')).toBe('移除自定义标签');

    const closable = mount(Tag, { props: { closable: true }, slots: { default: 'Close' } });
    expect(closable.attributes('role')).toBe('button');
    expect(closable.attributes('tabindex')).toBe('0');
    expect(closable.attributes('aria-label')).toBe('可关闭标签：Close');
    expect(closable.get('.semi-tag-close .semi-icon').attributes('aria-hidden')).toBe('true');
    await closable.trigger('keydown', { key: 'Delete' });
    expect(closable.emitted('close')).toHaveLength(1);
    expect(closable.classes()).toContain('semi-tag-invisible');
  });

  it('父级重渲染后插槽内容刷新', async () => {
    // The reported case passes a plain record into the slot; only a separate reactive
    // signal re-renders the parent, so cached slot VNodes would keep the old text.
    let label = '访客';
    const version = shallowRef(0);
    const host = defineComponent(() => () => {
      void version.value;
      return h(Tag, null, { default: () => label });
    });
    const wrapper = mount(host);
    expect(wrapper.get('.semi-tag-content').text()).toBe('访客');

    label = '管理员';
    version.value += 1;
    await nextTick();
    expect(wrapper.get('.semi-tag-content').text()).toBe('管理员');
  });
});

describe('TagGroup', () => {
  it('从数据渲染、继承尺寸/头像形状且不修改输入', () => {
    const tagList = [
      { content: 'A', color: 'blue' as const },
      { content: 'B', size: 'small' as const, avatarShape: 'square' as const },
    ];
    const snapshot = JSON.stringify(tagList);
    const wrapper = mount(TagGroup, {
      props: { avatarShape: 'circle', size: 'large', tagList },
    });
    const tags = wrapper.findAll('.semi-tag');
    expect(tags).toHaveLength(2);
    expect(tags[0]!.classes()).toContain('semi-tag-large');
    expect(tags[1]!.classes()).toContain('semi-tag-small');
    expect(JSON.stringify(tagList)).toBe(snapshot);
  });

  it('折叠为 +N、保留 restCount 并配置 Popover', () => {
    const wrapper = mount(TagGroup, {
      props: {
        maxTagCount: 1,
        restCount: 7,
        showPopover: true,
        tagList: [{ content: 'A' }, { content: 'B' }, { content: 'C' }],
      },
    });
    expect(wrapper.text()).toContain('A+7');
    expect(wrapper.text()).not.toContain('B');
    const popover = wrapper.getComponent(Popover);
    expect(popover.props('position')).toBe('top');
    expect(popover.props('showArrow')).toBe(true);
  });

  it('折叠计数保留多文本内容的居中布局、ARIA 与更新', async () => {
    const wrapper = mount(TagGroup, {
      props: {
        maxTagCount: 1,
        tagList: [{ content: 'A' }, { content: 'B' }, { content: 'C' }],
      },
    });
    const counter = () => wrapper.findAll('.semi-tag').at(-1)!;
    expect(counter().attributes('aria-label')).toBe('');
    expect(counter().get('.semi-tag-content-center').text()).toBe('+2');
    expect(
      Array.from(counter().get('.semi-tag-content-center').element.childNodes)
        // Vue Fragment anchors are empty text nodes; retain every nonempty text verbatim.
        .filter((node) => node.nodeType === Node.TEXT_NODE && node.textContent !== '')
        .map((node) => node.textContent),
    ).toEqual(['+', '2']);
    expect(counter().find('.semi-tag-content-ellipsis').exists()).toBe(false);
    await wrapper.setProps({ restCount: 7 });
    expect(counter().get('.semi-tag-content-center').text()).toBe('+7');
    await wrapper.setProps({ restCount: 0, tagList: [{ content: 'A' }, { content: 'B' }] });
    expect(counter().get('.semi-tag-content-center').text()).toBe('+1');
    wrapper.unmount();
  });

  it('折叠浮层关闭卸载后再次显示完整内容', async () => {
    vi.useFakeTimers();
    const wrapper = mount(TagGroup, {
      props: {
        maxTagCount: 1,
        showPopover: true,
        popoverProps: { motion: false },
        tagList: [{ content: 'A' }, { content: 'B' }, { content: 'C' }],
      },
    });
    const flush = async () => {
      for (let turn = 0; turn < 5; turn++) {
        await nextTick();
        await vi.runOnlyPendingTimersAsync();
      }
    };
    const tags = () =>
      Array.from(document.body.querySelectorAll('.semi-tag-rest-group-popover .semi-tag')).map(
        (node) => node.textContent,
      );
    try {
      await flush();
      vi.spyOn(wrapper.findAll('.semi-tag').at(-1)!.element, 'matches').mockImplementation(
        (selector) => selector === ':hover',
      );
      await wrapper.findAll('.semi-tag').at(-1)!.trigger('mouseenter');
      await flush();
      expect(tags(), '首次打开').toEqual(['B', 'C']);
      await wrapper.findAll('.semi-tag').at(-1)!.trigger('mouseleave');
      await flush();
      expect(tags()).toEqual([]);
      await wrapper.findAll('.semi-tag').at(-1)!.trigger('mouseenter');
      await flush();
      expect(tags(), '第二次打开').toEqual(['B', 'C']);
      for (const content of [undefined, null, false]) {
        await wrapper.setProps({
          popoverProps: { trigger: 'custom', visible: true, motion: false, content },
        });
        await flush();
        expect(tags(), `显式 content=${String(content)} 覆盖默认内容`).toEqual([]);
      }
    } finally {
      wrapper.unmount();
      vi.runOnlyPendingTimers();
      vi.useRealTimers();
      vi.restoreAllMocks();
    }
  });

  it('custom 模式原样渲染字符串与 VNode', () => {
    const wrapper = mount(TagGroup, {
      props: { mode: 'custom', tagList: ['text', h('strong', { class: 'custom' }, 'node')] },
    });
    expect(wrapper.text()).toBe('textnode');
    expect(wrapper.get('.custom').text()).toBe('node');
  });

  it('先调用条目 close 再通知 group close', async () => {
    const order: string[] = [];
    const wrapper = mount(TagGroup, {
      props: {
        onTagClose: () => order.push('group'),
        tagList: [
          {
            closable: true,
            content: 'A',
            onClose: () => order.push('item'),
            tagKey: 'a',
          },
        ],
      },
    });
    await wrapper.get('.semi-tag-close').trigger('click');
    expect(order).toEqual(['item', 'group']);
  });
});

describe('SplitTagGroup', () => {
  it('模板宿主展开 Fragment 并跳过注释空白', () => {
    const host = mount(
      defineComponent({
        components: { SplitTagGroup, Tag },
        data: () => ({ items: ['A', 'B', 'C'] }),
        template: `
          <SplitTagGroup aria-label="connected">
            direct text
            <!-- ignored -->
            <template v-for="item in items" :key="item"><Tag>{{ item }}</Tag></template>
          </SplitTagGroup>
        `,
      }),
    );
    const group = host.get('.semi-tag-split');
    const tags = group.findAll('.semi-tag');
    expect(group.attributes('role')).toBe('group');
    expect(group.attributes('aria-label')).toBe('connected');
    expect(group.text()).toContain('direct text');
    expect(tags).toHaveLength(3);
    expect(tags[0]!.classes()).toContain('semi-tag-first');
    expect(tags[1]!.classes()).not.toContain('semi-tag-first');
    expect(tags[2]!.classes()).toContain('semi-tag-last');
  });

  it('h 宿主保留 class 并同步更新 first/last', async () => {
    const items = shallowRef(['A', 'B']);
    const host = mount(
      defineComponent(
        () => () =>
          h(SplitTagGroup, { className: 'group' }, () =>
            items.value.map((item) => h(Tag, { className: `tag-${item}`, key: item }, () => item)),
          ),
      ),
    );
    expect(host.get('.tag-A').classes()).toContain('semi-tag-first');
    expect(host.get('.tag-B').classes()).toContain('semi-tag-last');
    items.value = ['A'];
    await nextTick();
    expect(host.get('.tag-A').classes()).toEqual(
      expect.arrayContaining(['semi-tag-first', 'semi-tag-last']),
    );
  });
});
