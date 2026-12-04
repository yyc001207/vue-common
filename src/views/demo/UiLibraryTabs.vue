<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-03 17:23:49
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
-->
<script setup lang="ts">
defineProps<{
  /** 当前选中的组件库 */
  modelValue: 'element' | 'ant' | 'naive'
}>()

const emit = defineEmits<{
  'update:modelValue': [value: 'element' | 'ant' | 'naive']
}>()

/** 可切换的组件库 */
const options: { label: string; value: 'element' | 'ant' | 'naive' }[] = [
  { label: 'Element Plus', value: 'element' },
  { label: 'Ant Design Vue', value: 'ant' },
  { label: 'Naive UI', value: 'naive' },
]
</script>

<template>
  <div class="ui-tabs" role="tablist" aria-label="组件库切换">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      role="tab"
      class="ui-tabs__tab"
      :class="{ 'ui-tabs__tab--active': modelValue === option.value }"
      :aria-selected="modelValue === option.value"
      @click="emit('update:modelValue', option.value)"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<style scoped>
.ui-tabs {
  display: flex;
  gap: 24px;
  border-bottom: 1px solid var(--vc-color-border);
}

.ui-tabs__tab {
  margin-bottom: -1px;
  padding: 10px 2px;
  border: none;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--vc-color-text-secondary);
  font: inherit;
  font-size: 15px;
  line-height: 1.4;
  cursor: pointer;
  transition: color 0.2s ease, border-color 0.2s ease;
}

.ui-tabs__tab:hover {
  color: var(--vc-color-primary);
}

.ui-tabs__tab--active {
  border-bottom-color: var(--vc-color-primary);
  color: var(--vc-color-primary);
  font-weight: 600;
}
</style>
