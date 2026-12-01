<script setup lang="ts">
import { useIntervalFn, useNow } from '@vueuse/core'
import { computed, onScopeDispose, ref } from 'vue'
import { useUiAdapter } from '../adapters'
import VcButton from '../components/VcButton/VcButton.vue'
import { useCounterStore } from '../stores/counter'
import { debounce, formatDate } from '../utils'

const ui = useUiAdapter()
const counter = useCounterStore()

const now = useNow({ scheduler: (update) => useIntervalFn(update, 1000) })
const currentTime = computed(() => formatDate(now.value))

const debouncedClicks = ref(0)
const debouncedClick = debounce(() => {
  debouncedClicks.value += 1
}, 500)
onScopeDispose(() => debouncedClick.cancel())

function handleDebouncedClick() {
  debouncedClick()
}

function showMessage() {
  ui.message.success(`当前 UI 库：${ui.label}`)
}

async function handleReset() {
  const confirmed = await ui.confirm({
    title: '重置确认',
    content: '确定要把计数器清零吗？',
    confirmText: '重置',
    cancelText: '取消',
  })
  if (!confirmed) return
  counter.reset()
  ui.message.success('计数器已重置')
}
</script>

<template>
  <div class="page">
    <header class="page-head">
      <h1>组件与生态示例</h1>
      <p class="muted">当前 UI 适配库：{{ ui.label }}</p>
    </header>

    <section class="card">
      <h2 class="card__title">VcButton</h2>
      <p class="card__desc">同一套 props 在两种 UI 库下渲染各自风格的按钮，点击事件通过属性透传。</p>
      <div class="row">
        <VcButton type="primary" @click="showMessage">主要按钮</VcButton>
        <VcButton>默认按钮</VcButton>
        <VcButton type="danger">危险按钮</VcButton>
        <VcButton type="text">文字按钮</VcButton>
        <VcButton loading>加载中</VcButton>
        <VcButton disabled>禁用</VcButton>
      </div>
      <div class="row">
        <VcButton type="primary" block @click="showMessage">占满整行</VcButton>
      </div>
    </section>

    <section class="card">
      <h2 class="card__title">Pinia 状态</h2>
      <p class="card__desc">计数器：{{ counter.count }}，双倍值：{{ counter.doubled }}</p>
      <div class="row">
        <VcButton type="primary" @click="counter.increment">加一</VcButton>
        <VcButton @click="handleReset">重置</VcButton>
      </div>
    </section>

    <section class="card">
      <h2 class="card__title">工具方法与 VueUse</h2>
      <p class="card__desc">当前时间：{{ currentTime }}</p>
      <p class="card__desc">防抖点击次数：{{ debouncedClicks }}</p>
      <div class="row">
        <VcButton type="primary" @click="handleDebouncedClick">500ms 防抖点击</VcButton>
      </div>
    </section>
  </div>
</template>
