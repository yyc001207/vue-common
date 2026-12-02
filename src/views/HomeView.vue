<script setup lang="ts">
const features = [
  {
    title: '双库独立实现',
    description: '每个组件或调用式方法分别提供 .element.ts 与 .ant.ts 两份实现，互不依赖，不做统一入口封装。',
  },
  {
    title: '复制即用',
    description: '实现文件只依赖对应 UI 库与自身类型文件，不依赖全局注入、路径别名或项目状态，复制单个文件即可落地。',
  },
  {
    title: '完整 Vue 生态',
    description: '演示工程同时安装 Element Plus 与 Ant Design Vue，并接入 Vue Router、Pinia 与 VueUse。',
  },
  {
    title: '文档与规范',
    description: 'docs 目录记录依赖用途与组件移植方式，AGENTS.md 约束开发行为。',
  },
]
</script>

<template>
  <div class="page">
    <section class="hero">
      <p class="hero__tag">Vue 3 + TypeScript + Vite</p>
      <h1 class="hero__title">vue-common</h1>
      <p class="hero__desc">
        存放常用组件与工具方法的工程，同一功能分别用 Element Plus 与 Ant Design Vue 实现一遍，复制对应文件即可迁移到其他项目。
      </p>
      <div class="hero__actions">
        <RouterLink class="link-button link-button--primary" to="/demo">查看弹框示例</RouterLink>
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
        演示页同时注册 Element Plus 与 Ant Design Vue，两套 ConfirmDialog 实现可在同一页面分别调用。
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
