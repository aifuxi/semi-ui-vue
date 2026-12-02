<script setup lang="ts">
import { nextTick, ref, useId } from 'vue';
import { Button } from '@aifuxi/semi-ui-vue/button';
import { Form, type FormEmits } from '@aifuxi/semi-ui-vue/form';

const message = ref('');
const nameId = useId();

const handleSubmit: (...args: FormEmits['submit']) => void = (values) => {
  message.value = `提交成功：${String(values.name)}`;
};

async function focusName() {
  await nextTick();
  globalThis.document.getElementById(nameId)?.focus();
}
</script>

<template>
  <Form trigger="blur" @submit="handleSubmit" @submit-fail="focusName" @value-change="message = ''">
    <Form.Input
      :id="nameId"
      field="name"
      label="姓名"
      autocomplete="name"
      :rules="[{ required: true, message: '请输入姓名' }]"
    />
    <Button html-type="submit">提交</Button>
  </Form>
  <p role="status">{{ message }}</p>
</template>
