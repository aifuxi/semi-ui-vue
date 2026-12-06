import { computed, inject } from 'vue';

import { configContextKey } from '../config-provider/config-context';
import { DEFAULT_CONFIG_LOCALE } from '../config-provider/constants';
import { localeContextKey } from './locale-context';

const english = {
  close: 'Close',
  clear: 'Clear',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  closeSearch: 'Close search',
};
const simplified = {
  close: '关闭',
  clear: '清空',
  showPassword: '显示密码',
  hidePassword: '隐藏密码',
  closeSearch: '关闭查找',
};
const traditional = {
  close: '關閉',
  clear: '清空',
  showPassword: '顯示密碼',
  hidePassword: '隱藏密碼',
  closeSearch: '關閉搜尋',
};

export function useActionLabels() {
  const config = inject(configContextKey, undefined);
  const provided = inject(localeContextKey, undefined);

  return computed(() => {
    const locale = config?.value.locale ?? provided?.value ?? DEFAULT_CONFIG_LOCALE;
    const [language, ...subtags] = (locale.code ?? 'zh-CN').toLowerCase().split('-');
    const useTraditional = subtags.some((tag) => ['hant', 'tw', 'hk', 'mo'].includes(tag));
    const fallback = language === 'zh' ? (useTraditional ? traditional : simplified) : english;
    const close = locale.Modal?.close ?? fallback.close;

    return {
      close,
      sidebarClose: locale.Sidebar?.close ?? close,
      clear: locale.Upload?.clear ?? fallback.clear,
      showPassword: locale.Input?.showPassword ?? fallback.showPassword,
      hidePassword: locale.Input?.hidePassword ?? fallback.hidePassword,
      closeSearch: locale.JsonViewer?.closeSearch ?? fallback.closeSearch,
    };
  });
}
