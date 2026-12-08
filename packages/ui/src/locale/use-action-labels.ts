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
  previousPage: 'Previous page',
  nextPage: 'Next page',
  pageNumber: (page: number) => `Page ${page}`,
  morePages: 'More pages',
  pageSize: 'Items per page',
  uploadFile: 'Upload file',
  removeFile: 'Remove',
  uploadProgress: 'File upload progress',
  previousSlide: 'Previous slide',
  nextSlide: 'Next slide',
  slideNumber: (slide: number) => `Slide ${slide}`,
};
const simplified = {
  close: '关闭',
  clear: '清空',
  showPassword: '显示密码',
  hidePassword: '隐藏密码',
  closeSearch: '关闭查找',
  previousPage: '上一页',
  nextPage: '下一页',
  pageNumber: (page: number) => `第 ${page} 页`,
  morePages: '更多页码',
  pageSize: '每页条数',
  uploadFile: '上传文件',
  removeFile: '移除',
  uploadProgress: '文件上传进度',
  previousSlide: '上一张',
  nextSlide: '下一张',
  slideNumber: (slide: number) => `第 ${slide} 张`,
};
const traditional = {
  close: '關閉',
  clear: '清空',
  showPassword: '顯示密碼',
  hidePassword: '隱藏密碼',
  closeSearch: '關閉搜尋',
  previousPage: '上一頁',
  nextPage: '下一頁',
  pageNumber: (page: number) => `第 ${page} 頁`,
  morePages: '更多頁碼',
  pageSize: '每頁筆數',
  uploadFile: '上傳檔案',
  removeFile: '移除',
  uploadProgress: '檔案上傳進度',
  previousSlide: '上一張',
  nextSlide: '下一張',
  slideNumber: (slide: number) => `第 ${slide} 張`,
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
      ...fallback,
      close,
      sidebarClose: locale.Sidebar?.close ?? close,
      clear: locale.Upload?.clear ?? fallback.clear,
      showPassword: locale.Input?.showPassword ?? fallback.showPassword,
      hidePassword: locale.Input?.hidePassword ?? fallback.hidePassword,
      closeSearch: locale.JsonViewer?.closeSearch ?? fallback.closeSearch,
    };
  });
}
