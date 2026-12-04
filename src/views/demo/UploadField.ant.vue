<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-03 15:46:32
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
-->
<script setup lang="ts">
import { Button, Upload } from 'ant-design-vue'
import type { UploadChangeParam, UploadFile, UploadProps } from 'ant-design-vue'
import { ref, watch } from 'vue'

interface UploadFieldProps {
  /** 已上传文件名列表 */
  modelValue: string[]
  /** 是否禁用 */
  disabled?: boolean
}

defineOptions({ name: 'DemoUploadAnt' })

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
function createFileList(names: string[]): UploadFile[] {
  return names.map((name, index) => ({
    uid: `initial-${index}-${name}`,
    name,
    status: 'done',
  }))
}

const fileList = ref<UploadFile[]>(createFileList(props.modelValue))

watch(
  () => props.modelValue,
  (names) => {
    const current = fileList.value
      .filter((file) => file.status === 'done')
      .map((file) => file.name)
    if (current.join('|') === names.join('|')) return
    fileList.value = createFileList(names)
  },
  { deep: true },
)

/** 模拟上传，600ms 后返回成功；真实项目替换为接口请求 */
const customRequest: UploadProps['customRequest'] = (options) => {
  setTimeout(() => {
    options.onSuccess?.({ name: options.filename })
  }, 600)
}

/**
 * 文件列表变化后把成功文件名同步回表单。
 *
 * @param info Upload 变更信息
 */
function handleChange(info: UploadChangeParam) {
  fileList.value = info.fileList
  const names = info.fileList
    .filter((file) => file.status === 'done')
    .map((file) => file.name)
  emit('update:modelValue', names)
}
</script>

<template>
  <Upload
    v-model:file-list="fileList"
    class="demo-upload"
    :disabled="disabled"
    :custom-request="customRequest"
    @change="handleChange"
  >
    <Button :disabled="disabled">选择文件</Button>
  </Upload>
</template>

<style scoped>
.demo-upload {
  width: 100%;
}
</style>
