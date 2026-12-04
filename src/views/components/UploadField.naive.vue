<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-04 14:00:00
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 14:00:00
 * @Description:
-->
<script setup lang="ts">
import { NButton, NUpload } from 'naive-ui'
import type { UploadCustomRequestOptions, UploadFileInfo } from 'naive-ui'
import { ref, watch } from 'vue'

interface UploadFieldProps {
  /** 已上传文件名列表 */
  modelValue: string[]
  /** 是否禁用 */
  disabled?: boolean
}

defineOptions({ name: 'DemoUploadNaive' })

const props = withDefaults(defineProps<UploadFieldProps>(), {
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
}>()

/**
 * 用已有文件名生成 Upload 的文件列表。
 *
 * @param names 文件名列表
 * @returns 文件列表
 */
function createFileList(names: string[]): UploadFileInfo[] {
  return names.map((name, index) => ({
    id: `initial-${index}-${name}`,
    name,
    status: 'finished',
  }))
}

const fileList = ref<UploadFileInfo[]>(createFileList(props.modelValue))

watch(
  () => props.modelValue,
  (names) => {
    const current = fileList.value
      .filter((file) => file.status === 'finished')
      .map((file) => file.name)
    if (current.join('|') === names.join('|')) return
    fileList.value = createFileList(names)
  },
  { deep: true },
)

/**
 * 模拟上传，600ms 后返回成功；真实项目替换为接口请求。
 *
 * @param options NUpload 请求参数
 */
function customRequest(options: UploadCustomRequestOptions) {
  setTimeout(() => {
    options.onFinish()
  }, 600)
}

/**
 * 文件列表变化后把成功文件名同步回表单。
 *
 * @param data NUpload 变更信息
 */
function handleChange(data: { fileList: UploadFileInfo[] }) {
  fileList.value = data.fileList
  const names = data.fileList
    .filter((file) => file.status === 'finished')
    .map((file) => file.name)
  emit('update:modelValue', names)
}
</script>

<template>
  <NUpload
    v-model:file-list="fileList"
    class="demo-upload"
    :disabled="disabled"
    :custom-request="customRequest"
    @change="handleChange"
  >
    <NButton :disabled="disabled">选择文件</NButton>
  </NUpload>
</template>

<style scoped>
.demo-upload {
  width: 100%;
}
</style>
