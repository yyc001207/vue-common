<script setup lang="ts">
import { Button as AntButton } from 'ant-design-vue'
import { computed } from 'vue'
import type { VcButtonProps } from './types'

defineOptions({ name: 'VcButtonAnt', inheritAttrs: false })

const props = withDefaults(defineProps<VcButtonProps>(), {
  type: 'default',
  size: 'default',
  disabled: false,
  loading: false,
  block: false,
})

const buttonType = computed(() => {
  if (props.type === 'text') return 'text'
  if (props.type === 'default') return 'default'
  return 'primary'
})

const isDanger = computed(() => props.type === 'danger')

const buttonSize = computed(() => (props.size === 'default' ? 'middle' : props.size))

const buttonStyle = computed(() => (props.block ? { width: '100%' } : undefined))
</script>

<template>
  <AntButton
    v-bind="$attrs"
    :type="buttonType"
    :danger="isDanger"
    :size="buttonSize"
    :disabled="disabled"
    :loading="loading"
    :style="buttonStyle"
  >
    <slot />
  </AntButton>
</template>
