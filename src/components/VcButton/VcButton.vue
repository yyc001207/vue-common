<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { useUiAdapter } from '../../adapters'
import type { VcButtonProps } from './types'

defineOptions({ name: 'VcButton', inheritAttrs: false })

defineProps<VcButtonProps>()

const implementations = {
  'element-plus': defineAsyncComponent(() => import('./VcButton.element.vue')),
  'ant-design-vue': defineAsyncComponent(() => import('./VcButton.ant.vue')),
}

const ui = useUiAdapter()
const implementation = computed(() => implementations[ui.name])
</script>

<template>
  <component :is="implementation" v-bind="{ ...$props, ...$attrs }">
    <slot />
  </component>
</template>
