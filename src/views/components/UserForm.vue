<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-02 10:44:28
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
-->
<script setup lang="ts">
import { reactive, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    /** 初始姓名，用于演示 contentProps 透传 */
    defaultName?: string
  }>(),
  {
    defaultName: '',
  },
)

const form = reactive({
  name: props.defaultName,
  department: '',
})

const errorMessage = ref('')

/** 修改任意字段时清除上一次的校验提示 */
watch(form, () => {
  errorMessage.value = ''
})

/**
 * 校验表单数据。
 * 校验失败时写入错误提示并抛出 Error，由弹框的 onConfirm/onError 处理。
 *
 * @returns 校验通过后的姓名与部门
 * @throws {Error} 姓名或部门为空时抛出
 */
async function validate(): Promise<{ name: string; department: string }> {
  errorMessage.value = ''

  if (!form.name.trim()) {
    errorMessage.value = '请输入姓名'
    throw new Error(errorMessage.value)
  }

  if (!form.department.trim()) {
    errorMessage.value = '请输入部门'
    throw new Error(errorMessage.value)
  }

  return {
    name: form.name.trim(),
    department: form.department.trim(),
  }
}

/** 重置表单为弹框打开时的初始值，供弹框底部的重置按钮调用 */
function reset() {
  form.name = props.defaultName
  form.department = ''
  errorMessage.value = ''
}

/** 暴露给弹框 contentRef 使用，供 onConfirm 校验、底部重置按钮调用 */
defineExpose({ validate, reset })
</script>

<template>
  <form class="user-form" @submit.prevent>
    <label class="user-form__item">
      <span>姓名</span>
      <input v-model="form.name" type="text" placeholder="请输入姓名" />
    </label>
    <label class="user-form__item">
      <span>部门</span>
      <input v-model="form.department" type="text" placeholder="请输入部门" />
    </label>
    <p v-if="errorMessage" class="user-form__error">{{ errorMessage }}</p>
    <p class="user-form__tip">点击弹框底部「提交」按钮，校验通过并模拟接口提交成功后才会关闭并返回表单数据。</p>
  </form>
</template>

<style scoped>
.user-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.user-form__item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 14px;
  color: var(--vc-color-text-secondary);
}

.user-form__item input {
  padding: 8px 10px;
  border: 1px solid var(--vc-color-border);
  border-radius: 8px;
  background: var(--vc-color-surface);
  color: var(--vc-color-text);
  font-size: 14px;
  outline: none;
}

.user-form__item input:focus {
  border-color: var(--vc-color-primary);
}

.user-form__error {
  font-size: 13px;
  color: #d64545;
}

.user-form__tip {
  font-size: 12px;
  color: var(--vc-color-text-secondary);
}
</style>
