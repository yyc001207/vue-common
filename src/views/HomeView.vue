<script setup lang="ts">
const features = [
  {
    title: '双 UI 组件适配',
    description: '同一个组件分别提供 Element Plus 与 Ant Design Vue 两套实现，对外 props 与事件保持一致。',
  },
  {
    title: '常用组件与方法',
    description: '组件放在 src/components，通用方法放在 src/utils，沉淀一次、多处复用。',
  },
  {
    title: '完整 Vue 生态',
    description: '内置 Vue Router、Pinia 与 VueUse，路由、状态管理与组合式工具开箱即用。',
  },
  {
    title: '规范与文档',
    description: 'AGENTS.md 约束开发行为，docs 目录记录依赖用途与使用限制。',
  },
]
</script>

<template>
  <div class="page">
    <section class="hero">
      <p class="hero__tag">Vue 3 + TypeScript + Vite</p>
      <h1 class="hero__title">vue-common</h1>
      <p class="hero__desc">
        沉淀常用 Vue 组件与工具方法，一套接口适配 Element Plus 与 Ant Design Vue 两套组件库。
      </p>
      <div class="hero__actions">
        <RouterLink class="link-button link-button--primary" to="/demo">查看组件示例</RouterLink>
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
        切换 UI 库：在 .env.local 中设置 VITE_UI_LIBRARY=ant-design-vue，默认使用 element-plus。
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
  max-width: 640px;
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
