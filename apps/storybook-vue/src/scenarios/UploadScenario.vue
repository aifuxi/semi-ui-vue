<script setup lang="ts">
import { Button } from '@aifuxi/semi-ui-vue/button';
import { Upload, type UploadFileItem } from '@aifuxi/semi-ui-vue/upload';
import { shallowRef } from 'vue';
import {
  readInputReviewProps,
  readUploadReviewFiles,
} from '../../../../packages/test-infra/src/input-theme-review';

/** 与固定参考共用审查输入，仅通过公开禁用和校验属性改变状态。 */
const reviewProps = readInputReviewProps(['disabled', 'validateStatus']);

const files: UploadFileItem[] = [
  { uid: 'guide', name: 'product-guide.pdf', size: '1.2MB', status: 'success' },
  { uid: 'cover', name: 'cover.png', size: '248.0KB', status: 'uploadFail' },
];
/** 静态文件状态总览不发网络请求，缺省仍用原来两个文件。 */
const reviewFiles = readUploadReviewFiles() ?? files;

const pictureFiles: UploadFileItem[] = [
  {
    uid: 'preview',
    name: 'preview.svg',
    size: '1.0KB',
    status: 'success',
    preview: true,
    url: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="96" height="96"%3E%3Crect width="96" height="96" fill="%23608ff0"/%3E%3Cpath d="M18 68l18-20 13 13 12-16 18 23z" fill="white"/%3E%3C/svg%3E',
  },
];

const testThumbnailRecovery = new URLSearchParams(window.location.search).has(
  'testThumbnailRecovery',
);
const testKeyboard = new URLSearchParams(window.location.search).has('testKeyboard');
const retryCount = shallowRef(0);
const thumbnailFiles = shallowRef<UploadFileItem[]>([
  {
    uid: 'thumbnail',
    name: '文件缩略图',
    size: '1.0KB',
    status: 'success',
    preview: true,
    url: '/upload-thumbnail-missing.svg',
  },
]);

function replaceThumbnailUrl(): void {
  thumbnailFiles.value = thumbnailFiles.value.map((file) => ({
    ...file,
    url: '/upload-thumbnail-recovered.svg',
  }));
}
</script>

<template>
  <div class="upload-scenario" data-testid="upload-vue">
    <Upload
      v-bind="reviewProps"
      action="/upload"
      data-parity-target="upload-list-root"
      :default-file-list="reviewFiles"
      prompt="PDF or PNG, up to 5 MB"
    >
      <Button>选择文件</Button>
    </Upload>
    <Upload
      action="/upload"
      data-parity-target="upload-picture-root"
      list-type="picture"
      :default-file-list="pictureFiles"
      :show-pic-info="true"
    >
      <span class="upload-scenario__plus">+</span>
    </Upload>
  </div>
  <section v-if="testThumbnailRecovery">
    <button type="button" @click="replaceThumbnailUrl">更换缩略图地址</button>
    <Upload
      action="/upload"
      data-testid="thumbnail-list"
      :file-list="thumbnailFiles"
      list-type="list"
    />
    <Upload
      action="/upload"
      data-testid="thumbnail-picture"
      :file-list="thumbnailFiles"
      list-type="picture"
    />
  </section>
  <section v-if="testKeyboard">
    <Upload action="/upload" draggable data-testid="dropzone">
      <Button>添加附件</Button>
    </Upload>
    <Upload action="/upload" draggable data-testid="default-dropzone" />
    <Upload action="/upload" draggable disabled data-testid="disabled-dropzone" />
    <Upload action="/upload" list-type="picture" data-testid="picture-empty" />
    <Upload
      action="/upload"
      list-type="picture"
      :default-file-list="pictureFiles"
      hot-spot-location="start"
      show-replace
      data-testid="picture-start"
    />
    <Upload
      action="/upload"
      :default-file-list="files"
      data-testid="file-retry"
      @retry="retryCount++"
    />
    <output data-testid="retry-count">{{ retryCount }}</output>
  </section>
</template>
