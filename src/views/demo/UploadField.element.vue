<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-03 15:46:26
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
-->
<script setup lang="ts">
import { ElButton, ElUpload } from 'element-plus'
import type { UploadFiles, UploadRequestOptions, UploadUserFile } from 'element-plus'
import { ref, watch } from 'vue'

interface UploadFieldProps {
  /** 已上传文件名列表 */
  modelValue: string[]
  /** 是否禁用 */
  disabled?: boolean
}

defineOptions({ name: 'DemoUploadElement' })

const props = withDefaults(defineProps<UploadFieldProps>(), {
  disabled: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
}>()

/**
 * 用已有文件名生成 ElUpload 的文件列表。
 *
 * @param names 文件名列表
 * @returns 文件列表
 */
function createFileList(names: string[]): UploadUserFile[] {
  return names.map((name, index) => ({
    name,
    uid: -index - 1,
    status: 'success',
  }))
}

const fileList = ref<UploadUserFile[]>(createFileList(props.modelValue))
const fileListKey = ref(0)

watch(
  () => props.modelValue,
  (names) => {
    const current = fileList.value
      .filter((file) => file.status === 'success')
      .map((file) => file.name)
    if (current.join('|') === names.join('|')) return
    fileList.value = createFileList(names)
    // ElUpload 内部列表不跟随外部 file-list 复位，重置时重建一次组件
    fileListKey.value += 1
  },
  { deep: true },
)

/**
 * 模拟上传，600ms 后返回成功；真实项目替换为接口请求。
 *
 * @param options ElUpload 请求参数
 * @returns 上传 Promise
 */
function handleRequest(options: UploadRequestOptions) {
  return new Promise<void>((resolve) => {
    setTimeout(() => {
      options.onSuccess?.({ name: options.file.name })
      resolve()
    }, 600)
  })
}

/**
 * 把成功文件名同步回表单。
 *
 * @param files 最新文件列表
 */
function syncValue(files: UploadFiles) {
  fileList.value = files
  const names = files
    .filter((file) => file.status === 'success')
    .map((file) => file.name)
  emit('update:modelValue', names)
}

/**
 * 文件列表变化后同步表单值。
 *
 * @param _file 当前变化的文件
 * @param files 最新文件列表
 */
function handleChange(_file: unknown, files: UploadFiles) {
  syncValue(files)
}

/**
 * 文件移除后同步表单值。
 * ElUpload 删除时只触发 remove，不触发 change。
 *
 * @param _file 被移除的文件
 * @param files 最新文件列表
 */
function handleRemove(_file: unknown, files: UploadFiles) {
  syncValue(files)
}
</script>

<template>
  <ElUpload
    :key="fileListKey"
    v-model:file-list="fileList"
    class="demo-upload"
    action="#"
    :disabled="disabled"
    :http-request="handleRequest"
    @change="handleChange"
    @remove="handleRemove"
  >
    <ElButton :disabled="disabled">选择文件</ElButton>
  </ElUpload>
</template>

<style scoped>
.demo-upload {
  width: 100%;
}
</style>
