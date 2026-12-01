<script setup lang="ts">
import { ElButton } from 'element-plus'
import { computed } from 'vue'
import type { VcButtonProps } from './types'

defineOptions({ name: 'VcButtonElement', inheritAttrs: false })

const props = withDefaults(defineProps<VcButtonProps>(), {
  type: 'default',
  size: 'default',
  disabled: false,
  loading: false,
  block: false,
})

const buttonType = computed(() => {
  if (props.type === 'primary') return 'primary'
  if (props.type === 'danger') return 'danger'
  return 'default'
})

const isText = computed(() => props.type === 'text')

const buttonStyle = computed(() => (props.block ? { width: '100%' } : undefined))
</script>

<template>
  <ElButton
    v-bind="$attrs"
    :type="buttonType"
    :size="size"
    :text="isText"
    :disabled="disabled"
    :loading="loading"
    :style="buttonStyle"
  >
    <slot />
  </ElButton>
</template>
