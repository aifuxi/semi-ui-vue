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
  selectAllRows: 'Select all rows',
  deselectAllRows: 'Deselect all rows',
  selectRow: 'Select this row',
  deselectRow: 'Deselect this row',
  expandRow: 'Expand this row',
  collapseRow: 'Collapse this row',
  filterColumn: 'Filter data with this column',
  sortColumn: 'Sort data with this column',
  sortAscending: 'Current sort order is ascending',
  sortDescending: 'Current sort order is descending',
  sortNone: 'Current sort order is none',
  chooseDate: 'Choose date',
  changeDate: 'Change date',
  previousYear: 'Previous year',
  nextYear: 'Next year',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  switchToDate: 'Switch to date panel',
  switchToTime: 'Switch to time panel',
  fileList: 'file list',
  pictureList: 'picture list',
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
  selectAllRows: '全选',
  deselectAllRows: '取消全选',
  selectRow: '选择此行',
  deselectRow: '取消选择此行',
  expandRow: '展开此行',
  collapseRow: '折叠此行',
  filterColumn: '按此列筛选',
  sortColumn: '按此列排序',
  sortAscending: '当前为升序',
  sortDescending: '当前为降序',
  sortNone: '当前未排序',
  chooseDate: '选择日期',
  changeDate: '更改日期',
  previousYear: '上一年',
  nextYear: '下一年',
  previousMonth: '上个月',
  nextMonth: '下个月',
  switchToDate: '切换到日期面板',
  switchToTime: '切换到时间面板',
  fileList: '文件列表',
  pictureList: '图片列表',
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
  selectAllRows: '全選',
  deselectAllRows: '取消全選',
  selectRow: '選取此列',
  deselectRow: '取消選取此列',
  expandRow: '展開此列',
  collapseRow: '摺疊此列',
  filterColumn: '依此欄篩選',
  sortColumn: '依此欄排序',
  sortAscending: '目前為遞增排序',
  sortDescending: '目前為遞減排序',
  sortNone: '目前未排序',
  chooseDate: '選擇日期',
  changeDate: '變更日期',
  previousYear: '上一年',
  nextYear: '下一年',
  previousMonth: '上個月',
  nextMonth: '下個月',
  switchToDate: '切換至日期面板',
  switchToTime: '切換至時間面板',
  fileList: '檔案清單',
  pictureList: '圖片清單',
};

export function useActionLabels(localeCode?: () => string | undefined) {
  const config = inject(configContextKey, undefined);
  const provided = inject(localeContextKey, undefined);

  return computed(() => {
    const locale = config?.value.locale ?? provided?.value ?? DEFAULT_CONFIG_LOCALE;
    const [language, ...subtags] = (localeCode?.() ?? locale.code ?? 'zh-CN')
      .toLowerCase()
      .split('-');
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
