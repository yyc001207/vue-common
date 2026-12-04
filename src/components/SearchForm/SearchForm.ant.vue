<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-02 11:37:44
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
-->
<script setup lang="ts">
import { Button } from 'ant-design-vue'
import { ref, watch } from 'vue'
import FormAnt from '../Form/Form.ant.vue'
import type { SearchFormProps, SearchFormValues } from './types'

defineOptions({ name: 'SearchFormAnt' })

const props = withDefaults(defineProps<SearchFormProps>(), {
  modelValue: () => ({}),
  columns: 3,
  labelWidth: 'auto',
  showReset: true,
  searchText: '搜索',
  resetText: '重置',
})

const emit = defineEmits<{
  'update:modelValue': [value: SearchFormValues]
  search: [value: SearchFormValues]
  reset: []
}>()

const formRef = ref<InstanceType<typeof FormAnt> | null>(null)
const values = ref<SearchFormValues>({ ...props.modelValue })

watch(
  () => props.modelValue,
  (value) => {
    values.value = { ...value }
  },
  { deep: true },
)

/**
 * 同步派生表单的值并触发 v-model。
 *
 * @param next 最新表单值
 */
function handleUpdate(next: SearchFormValues) {
  values.value = next
  emit('update:modelValue', { ...next })
}

/** 触发搜索事件，向外传递当前表单快照 */
function handleSearch() {
  emit('search', { ...values.value })
}

/** 清空所有字段并触发重置事件 */
function handleReset() {
  if (formRef.value) {
    formRef.value.reset({})
  } else {
    values.value = {}
    emit('update:modelValue', {})
  }
  emit('reset')
}
</script>

<template>
  <div class="search-form">
    <FormAnt
      ref="formRef"
      :model-value="values"
      :fields="fields"
      :column-count="columns"
      :row-gap="rowGap"
      :label-width="labelWidth"
      @update:model-value="handleUpdate"
      @submit="handleSearch"
    >
      <template #footer>
        <div class="search-form__actions">
          <Button v-if="showReset" @click="handleReset">{{ resetText }}</Button>
          <Button type="primary" html-type="submit">{{ searchText }}</Button>
        </div>
      </template>
    </FormAnt>
  </div>
</template>

<style scoped>
.search-form {
  width: 100%;
}

.search-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 12px;
}
</style>
