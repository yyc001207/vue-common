<script setup lang="ts">
import { useIntervalFn, useNow } from '@vueuse/core'
import { computed, onScopeDispose, ref } from 'vue'
import { confirmDialog as confirmDialogAnt } from '../components/ConfirmDialog/ConfirmDialog.ant'
import { confirmDialog as confirmDialogElement } from '../components/ConfirmDialog/ConfirmDialog.element'
import { useCounterStore } from '../stores/counter'
import { debounce, formatDate } from '../utils'

const counter = useCounterStore()

const elementResult = ref('尚未调用')
const antResult = ref('尚未调用')

async function handleElementConfirm() {
  const confirmed = await confirmDialogElement({
    title: 'Element Plus 删除确认',
    content: '删除后不可恢复，确定继续吗？',
    confirmText: '删除',
    cancelText: '取消',
  })
  elementResult.value = confirmed ? '已确认' : '已取消'
}

async function handleAntConfirm() {
  const confirmed = await confirmDialogAnt({
    title: 'Ant Design Vue 删除确认',
    content: '删除后不可恢复，确定继续吗？',
    confirmText: '删除',
    cancelText: '取消',
  })
  antResult.value = confirmed ? '已确认' : '已取消'
}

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
</script>

<template>
  <div class="page">
    <header class="page-head">
      <h1>组件与生态示例</h1>
      <p class="muted">本页同时安装 Element Plus 与 Ant Design Vue，两套实现并排演示。</p>
    </header>

    <section class="card">
      <h2 class="card__title">ConfirmDialog · Element Plus</h2>
      <p class="card__desc">
        调用 ConfirmDialog.element.ts，内部使用 ElMessageBox.confirm，返回 Promise&lt;boolean&gt;。
      </p>
      <div class="row">
        <button type="button" class="link-button link-button--primary" @click="handleElementConfirm">
          打开 Element Plus 确认框
        </button>
        <span class="muted">调用结果：{{ elementResult }}</span>
      </div>
    </section>

    <section class="card">
      <h2 class="card__title">ConfirmDialog · Ant Design Vue</h2>
      <p class="card__desc">
        调用 ConfirmDialog.ant.ts，内部使用 Modal.confirm，函数签名与返回值同 Element Plus 版本一致。
      </p>
      <div class="row">
        <button type="button" class="link-button link-button--primary" @click="handleAntConfirm">
          打开 Ant Design Vue 确认框
        </button>
        <span class="muted">调用结果：{{ antResult }}</span>
      </div>
    </section>

    <section class="card">
      <h2 class="card__title">Pinia 状态</h2>
      <p class="card__desc">计数器：{{ counter.count }}，双倍值：{{ counter.doubled }}</p>
      <div class="row">
        <button type="button" class="link-button link-button--primary" @click="counter.increment">
          加一
        </button>
        <button type="button" class="link-button" @click="counter.reset">重置</button>
      </div>
    </section>

    <section class="card">
      <h2 class="card__title">工具方法与 VueUse</h2>
      <p class="card__desc">当前时间：{{ currentTime }}</p>
      <p class="card__desc">防抖点击次数：{{ debouncedClicks }}</p>
      <div class="row">
        <button type="button" class="link-button link-button--primary" @click="handleDebouncedClick">
          500ms 防抖点击
        </button>
      </div>
    </section>
  </div>
</template>
