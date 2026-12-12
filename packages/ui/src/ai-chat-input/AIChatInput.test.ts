import { flushPromises, mount } from '@vue/test-utils';
import { h, nextTick } from 'vue';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import DefaultAIChatInput, {
  AIChatInput,
  AIChatInputConfigure,
  AIChatInputConfigureItem,
} from './index';
import type { AIChatInputExposed, Attachment, Skill } from './types';

beforeAll(() => {
  // JSDOM does not implement Range geometry. ProseMirror reads it when an
  // editor command focuses or scrolls the selection into view.
  if (!Range.prototype.getClientRects) {
    Object.defineProperty(Range.prototype, 'getClientRects', {
      configurable: true,
      value: () => [new DOMRect()],
    });
  }
  if (!Range.prototype.getBoundingClientRect) {
    Object.defineProperty(Range.prototype, 'getBoundingClientRect', {
      configurable: true,
      value: () => new DOMRect(),
    });
  }
});

async function mountInput(props: Record<string, unknown> = {}) {
  const wrapper = mount(AIChatInput, {
    attachTo: document.body,
    props: { placeholder: 'Ask anything', ...props },
  });
  await flushPromises();
  await nextTick();
  return wrapper;
}

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('AIChatInput', () => {
  it('公开入口保持 default、named 与复合 Configure 静态成员一致', () => {
    expect(DefaultAIChatInput).toBe(AIChatInput);
    expect(AIChatInput.Configure).toBe(AIChatInputConfigure);
    expect(AIChatInputConfigure.Item).toBe(AIChatInputConfigureItem);
  });

  it('默认上传按钮一次点击只打开一次文件选择器', async () => {
    const open = vi.spyOn(HTMLInputElement.prototype, 'click');
    const wrapper = await mountInput({ uploadProps: { action: '' } });
    await wrapper.get('button[aria-label="上传文件"]').trigger('click');
    expect(
      open.mock.contexts.filter(
        (input) => input instanceof HTMLInputElement && input.type === 'file',
      ),
    ).toHaveLength(1);
  });

  it('键盘移除引用时不触发引用点击，受控更新后再回焦', async () => {
    const reference = { id: 'r-1', type: 'text', content: '产品规范' };
    const wrapper = await mountInput({ references: [reference] });
    const button = wrapper.get<HTMLElement>('[aria-label="移除引用 产品规范"]');
    button.element.focus();
    await button.trigger('keydown', { key: 'Enter' });
    expect(wrapper.emitted('referenceDelete')).toEqual([[reference]]);
    expect(wrapper.emitted('referenceClick')).toBeUndefined();
    expect(document.activeElement).toBe(button.element);
    await wrapper.setProps({ references: [] });
    await vi.waitFor(() =>
      expect(document.activeElement).toBe(wrapper.get('.ProseMirror').element),
    );
    wrapper.unmount();
  });

  it('附件删除保留禁用和异步 beforeRemove 约束', async () => {
    const beforeRemove = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    const onRemove = vi.fn();
    const uploadProps = {
      action: '',
      beforeRemove,
      onRemove,
      defaultFileList: [
        { uid: 'a', name: '文档.pdf', size: 120, status: 'uploading' as const, percent: 45 },
      ],
    };
    const wrapper = await mountInput({ uploadProps: { ...uploadProps, disabled: true } });
    expect(wrapper.get('button[aria-label="上传文件"]').attributes('disabled')).toBeDefined();
    expect(wrapper.get('.semi-aiChatInput-attachment-progress').attributes('aria-label')).toBe(
      '文件上传进度',
    );
    const remove = wrapper.get<HTMLElement>('[aria-label="移除 文档.pdf"]');
    expect(remove.attributes()).toMatchObject({ tabindex: '-1', 'aria-disabled': 'true' });
    await remove.trigger('click');
    await remove.trigger('keydown', { key: 'Enter' });
    expect(beforeRemove).not.toHaveBeenCalled();
    await wrapper.setProps({ uploadProps });
    expect(remove.attributes('tabindex')).toBe('0');
    remove.element.focus();
    await remove.trigger('keydown', { key: 'Enter' });
    await flushPromises();
    expect(onRemove).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(remove.element);
    await remove.trigger('keydown', { key: ' ' });
    await remove.trigger('keyup', { key: ' ' });
    await flushPromises();
    expect(onRemove).toHaveBeenCalledOnce();
    expect(wrapper.find('.semi-aiChatInput-attachment').exists()).toBe(false);
    await vi.waitFor(() =>
      expect(document.activeElement).toBe(wrapper.get('.ProseMirror').element),
    );
    wrapper.unmount();
  });

  it('custom configure slots contribute setup values with provider isolation', async () => {
    const custom = (initial: string) =>
      mount(AIChatInput, {
        attachTo: document.body,
        props: { defaultContent: 'Send with setup' },
        slots: {
          configure: () =>
            h(
              AIChatInputConfigureItem,
              { field: 'model', initValue: initial },
              {
                default: ({
                  value,
                  onChange,
                }: {
                  value: unknown;
                  onChange: (value: unknown) => void;
                }) =>
                  h('input', {
                    'aria-label': 'custom model',
                    value,
                    onInput: (event: Event) => onChange((event.target as HTMLInputElement).value),
                  }),
              },
            ),
        },
      });
    const first = custom('first');
    const second = custom('second');
    await flushPromises();
    await first.get('input[aria-label="custom model"]').setValue('selected');
    expect(second.get<HTMLInputElement>('input[aria-label="custom model"]').element.value).toBe(
      'second',
    );
    await vi.waitFor(() =>
      expect(first.get<HTMLButtonElement>('button[aria-label="Send"]').element.disabled).toBe(
        false,
      ),
    );
    await first.get('button[aria-label="Send"]').trigger('click');
    expect(first.emitted('messageSend')?.at(-1)?.[0]).toMatchObject({
      setup: { model: 'selected' },
    });
    first.unmount();
    second.unmount();
  });

  it('renders the Tiptap editor and default-true public areas', async () => {
    const attachment: Attachment = {
      uid: 'a-1',
      name: 'notes.txt',
      size: '2 KB',
      status: 'success',
    };
    const wrapper = await mountInput({
      references: [{ id: 'r-1', type: 'text', content: 'Reference' }],
      uploadProps: { action: '', defaultFileList: [attachment] },
    });

    expect(wrapper.find('.ProseMirror[contenteditable="true"]').exists()).toBe(true);
    expect(wrapper.find('.semi-aiChatInput-reference').text()).toContain('Reference');
    expect(wrapper.find('.semi-aiChatInput-attachment').text()).toContain('notes.txt');
    expect(wrapper.find('.semi-aiChatInput-footer-action-upload').exists()).toBe(true);
    expect(wrapper.find('.semi-aiChatInput-footer-round').exists()).toBe(true);
  });

  it.each([
    ['Scroll right', 0, 300],
    ['Scroll left', 300, -300],
  ] as const)('%s 滚动时不提交外层表单', async (name, initialScrollLeft, distance) => {
    const onSubmit = vi.fn((event: Event) => event.preventDefault());
    const attachment: Attachment = {
      uid: 'a-1',
      name: 'notes.pdf',
      size: '2 KB',
      status: 'success',
    };
    const wrapper = mount(
      {
        render: () =>
          h('form', { onSubmit }, [
            h(AIChatInput, { uploadProps: { action: '', defaultFileList: [attachment] } }),
            h('button', { type: 'submit', 'data-testid': 'form-submit' }, '提交表单'),
          ]),
      },
      { attachTo: document.body },
    );

    try {
      await flushPromises();
      const container = wrapper.get<HTMLDivElement>('.semi-aiChatInput-scroll-container').element;
      const scrollBy = vi.fn();
      Object.defineProperties(container, {
        clientWidth: { value: 320 },
        scrollWidth: { value: 960 },
        scrollBy: { value: scrollBy },
      });
      container.scrollLeft = initialScrollLeft;
      container.dispatchEvent(new Event('scroll'));
      await nextTick();

      const arrow = wrapper.get<HTMLButtonElement>(`button[aria-label="${name}"]`).element;
      expect(arrow.form).toBe(wrapper.get('form').element);
      arrow.click();

      expect(scrollBy).toHaveBeenCalledExactlyOnceWith({ left: distance, behavior: 'smooth' });
      expect(onSubmit).not.toHaveBeenCalled();

      wrapper.get<HTMLButtonElement>('[data-testid="form-submit"]').element.click();
      expect(onSubmit).toHaveBeenCalledTimes(1);
    } finally {
      wrapper.unmount();
    }
  });

  it('honors explicit false for every default-true rendering prop', async () => {
    const wrapper = await mountInput({
      references: [{ id: 'r-1', type: 'text', content: 'Reference' }],
      uploadProps: {
        action: '',
        defaultFileList: [{ uid: 'a-1', name: 'notes.txt', size: 2, status: 'success' }],
      },
      showReference: false,
      showUploadFile: false,
      showUploadButton: false,
      round: false,
    });

    expect(wrapper.find('.semi-aiChatInput-references').exists()).toBe(false);
    expect(wrapper.find('.semi-aiChatInput-scroll-wrapper').exists()).toBe(false);
    expect(wrapper.find('.semi-aiChatInput-footer-action-upload').exists()).toBe(false);
    expect(wrapper.find('.semi-aiChatInput-footer-round').exists()).toBe(false);
  });

  it('emits transformed content and sends the public message payload', async () => {
    const wrapper = await mountInput({ references: [{ id: 'r-1', type: 'text' }] });
    const exposed = wrapper.vm as unknown as AIChatInputExposed;
    exposed.setContent('<p>Hello <strong>world</strong></p>');
    await flushPromises();

    expect(wrapper.emitted('contentChange')?.at(-1)?.[0]).toEqual([
      { type: 'text', text: 'Hello world' },
    ]);
    const send = wrapper.find<HTMLButtonElement>('.semi-aiChatInput-footer-action-send');
    expect(send.element.disabled).toBe(false);
    await send.trigger('click');
    expect(wrapper.emitted('messageSend')?.at(-1)?.[0]).toMatchObject({
      references: [{ id: 'r-1', type: 'text' }],
      inputContents: [{ type: 'text', text: 'Hello world' }],
      setup: {},
    });
  });

  it('uses explicit canSend and switches to stop behavior while generating', async () => {
    const wrapper = await mountInput({ canSend: false });
    (wrapper.vm as unknown as AIChatInputExposed).setContent('blocked');
    await flushPromises();
    const send = wrapper.find<HTMLButtonElement>('.semi-aiChatInput-footer-action-send');
    expect(send.element.disabled).toBe(true);
    await send.trigger('click');
    expect(wrapper.emitted('messageSend')).toBeUndefined();

    await wrapper.setProps({ generating: true });
    await wrapper.find('.semi-aiChatInput-footer-action-stop').trigger('click');
    expect(wrapper.emitted('stopGenerate')).toHaveLength(1);
  });

  it('clears on generating by default and preserves content when explicitly disabled', async () => {
    const clearing = await mountInput();
    (clearing.vm as unknown as AIChatInputExposed).setContent('clear me');
    await flushPromises();
    await clearing.setProps({ generating: true });
    await flushPromises();
    expect((clearing.vm as unknown as AIChatInputExposed).getEditor()?.getText()).toBe('');
    clearing.unmount();

    const preserving = await mountInput({ clearContentOnGenerating: false });
    (preserving.vm as unknown as AIChatInputExposed).setContent('keep me');
    await flushPromises();
    await preserving.setProps({ generating: true });
    await flushPromises();
    expect((preserving.vm as unknown as AIChatInputExposed).getEditor()?.getText()).toBe('keep me');
  });

  it('supports suggestion and skill keyboard/click flows', async () => {
    const skills: Skill[] = [{ value: 'search', label: 'Search', hasTemplate: true }];
    const suggestionData = { content: 'Summarize', id: 'summary' };
    const wrapper = await mountInput({ suggestions: [suggestionData], skills, skillHotKey: '/' });
    await wrapper.find('.semi-aiChatInput-editor-content').trigger('click');
    await flushPromises();
    const suggestion = document.querySelector<HTMLElement>('.semi-aiChatInput-suggestion-item');
    expect(suggestion?.textContent).toContain('Summarize');
    suggestion?.click();
    await flushPromises();
    expect(wrapper.emitted('suggestClick')).toEqual([[suggestionData]]);
    expect((wrapper.vm as unknown as AIChatInputExposed).getEditor()?.getText()).toBe('Summarize');

    (wrapper.vm as unknown as AIChatInputExposed).setContent('');
    await wrapper.find('.ProseMirror').trigger('keydown', { key: '/' });
    await flushPromises();
    const skill = document.querySelector<HTMLElement>('.semi-aiChatInput-skill-item');
    expect(skill?.textContent).toContain('Search');
    skill?.click();
    await flushPromises();
    expect(wrapper.emitted('skillChange')?.at(-1)?.[0]).toMatchObject({ value: 'search' });
    expect((wrapper.vm as unknown as AIChatInputExposed).getEditor()?.getHTML()).toContain(
      'skill-slot',
    );
  });

  it('exposes template visibility, focus and skill-preserving content methods', async () => {
    const wrapper = await mountInput({
      skills: [{ value: 'search', label: 'Search', hasTemplate: true }],
      renderTemplate: (_skill: Skill | undefined, select: (content: string) => void) =>
        // A public render function remains valid alongside the Vue slot mapping.
        String(select) && 'Template content',
    });
    const exposed = wrapper.vm as unknown as AIChatInputExposed;
    exposed.setContent(
      '<skill-slot data-value="search" data-label="Search" data-template="true"></skill-slot>',
    );
    await flushPromises();
    exposed.setContentWhileSaveTool('query');
    await flushPromises();
    expect(exposed.getEditor()?.getHTML()).toContain('query');
    exposed.changeTemplateVisible(true);
    await flushPromises();
    expect(document.body.textContent).toContain('Template content');
    expect(wrapper.emitted('templateVisibleChange')?.at(-1)).toEqual([true]);
    exposed.focusEditor();
    await flushPromises();
    expect(exposed.getEditor()).toBeDefined();
  });
});
