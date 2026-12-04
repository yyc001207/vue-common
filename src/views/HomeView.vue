<!--
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-01 18:10:53
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
-->
<script setup lang="ts">
import { homeFeatures as features } from './config/homeFeatures'
</script>

<template>
  <div class="page">
    <section class="hero">
      <p class="hero__tag">Vue 3 + TypeScript + Vite</p>
      <h1 class="hero__title">vue-common</h1>
      <p class="hero__desc">
        存放常用组件与工具方法的工程，同一功能分别用 Element Plus、Ant Design Vue 与 Naive UI 实现一遍，复制对应文件即可迁移到其他项目。
      </p>
      <div class="hero__actions">
        <RouterLink class="link-button link-button--primary" to="/demo">查看弹框抽屉</RouterLink>
        <a class="link-button" href="https://cn.vuejs.org/" target="_blank" rel="noreferrer">
          Vue 官方文档
        </a>
      </div>
    </section>

    <section class="grid">
      <article v-for="item in features" :key="item.title" class="card">
        <h2 class="card__title">{{ item.title }}</h2>
        <p class="card__desc">{{ item.description }}</p>
      </article>
    </section>

    <section class="card">
      <h2 class="card__title">本地启动</h2>
      <pre class="code"><code>pnpm install
pnpm dev</code></pre>
      <p class="muted">
        演示页同时注册 Element Plus、Ant Design Vue 与 Naive UI，三套组件实现可在同一页面分别调用。
      </p>
    </section>
  </div>
</template>

<style scoped>
.hero {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
  padding: 40px 32px;
  border: 1px solid var(--vc-color-border);
  border-radius: 16px;
  background:
    radial-gradient(circle at top right, var(--vc-color-primary-soft), transparent 60%),
    var(--vc-color-surface);
}

.hero__tag {
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--vc-color-primary-soft);
  color: var(--vc-color-primary);
  font-size: 12px;
}

.hero__title {
  font-size: 34px;
  line-height: 1.2;
}

.hero__desc {
  max-width: 680px;
  color: var(--vc-color-text-secondary);
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 6px;
}

@media (max-width: 768px) {
  .hero {
    padding: 28px 20px;
  }

  .hero__title {
    font-size: 28px;
  }
}
</style>
