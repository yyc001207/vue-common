<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-01 17:56:07
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
-->
<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { navItems as navs } from './router/nav'

const route = useRoute()

const activeName = computed(() => route.name)

/** 需要占满页面宽度的路由（如表格页） */
const isWide = computed(() => route.meta.wide === true)

/** 桌面端需要锁定为一屏高度的路由，页面内部自行滚动 */
const isFill = computed(() => route.meta.fill === true)
</script>

<template>
  <div class="app" :class="{ 'app--fill': isFill }">
    <header class="app-header">
      <RouterLink class="app-brand" to="/">
        <img src="./assets/vue.svg" alt="vue-common" width="26" height="26" />
        <span>vue-common</span>
      </RouterLink>

      <nav class="app-nav">
        <RouterLink
          v-for="item in navs"
          :key="item.name"
          :to="item.to"
          class="app-nav__link"
          :class="{ 'is-active': activeName === item.name }"
        >
          {{ item.label }}
        </RouterLink>
      </nav>

      <span class="app-badge">三 UI 演示</span>
    </header>

    <main class="app-main" :class="{ 'app-main--wide': isWide }">
      <RouterView />
    </main>

    <footer class="app-footer">
      <span>Vue 3 常用组件与工具方法集合</span>
      <span>演示已同时安装：Element Plus / Ant Design Vue / Naive UI</span>
    </footer>
  </div>
</template>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

/* 桌面端锁定一屏高度，由页面内部滚动 */
@media (min-width: 901px) {
  .app--fill {
    height: 100vh;
    overflow: auto;
  }

  .app--fill .app-main {
    min-height: 0;
  }
}

.app-header {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 12px 32px;
  background: var(--vc-color-surface);
  border-bottom: 1px solid var(--vc-color-border);
}

.app-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: var(--vc-color-text);
}

.app-brand:hover {
  text-decoration: none;
}

.app-nav {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.app-nav__link {
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 14px;
  color: var(--vc-color-text-secondary);
}

.app-nav__link:hover {
  color: var(--vc-color-primary);
  text-decoration: none;
}

.app-nav__link.is-active {
  color: var(--vc-color-primary);
  background: var(--vc-color-primary-soft);
}

.app-badge {
  padding: 4px 10px;
  border: 1px solid var(--vc-color-border);
  border-radius: 999px;
  font-size: 12px;
  color: var(--vc-color-text-secondary);
  white-space: nowrap;
}

.app-main {
  display: flex;
  flex-direction: column;
  flex: 1;
  width: 100%;
  max-width: 1080px;
  margin: 0 auto;
  padding: 32px;
}

.app-main--wide {
  max-width: none;
}

.app-footer {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 20px 32px;
  border-top: 1px solid var(--vc-color-border);
  font-size: 13px;
  color: var(--vc-color-text-secondary);
}

@media (max-width: 768px) {
  .app-header {
    flex-wrap: wrap;
    gap: 12px;
    padding: 12px 16px;
  }

  .app-nav {
    order: 3;
    width: 100%;
    margin-left: 0;
  }

  .app-main {
    padding: 20px 16px;
  }

  .app-footer {
    flex-direction: column;
    padding: 16px;
  }
}
</style>
