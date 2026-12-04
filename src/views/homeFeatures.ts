/*
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-02 15:09:32
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
 */
export interface HomeFeature {
  title: string
  description: string
}

/** 首页能力介绍配置 */
export const homeFeatures: HomeFeature[] = [
  {
    title: '三库独立实现',
    description: '每个组件或调用式方法分别提供 .element.ts、.ant.ts 与 .naive.ts 三份实现，互不依赖，不做统一入口封装。',
  },
  {
    title: '复制即用',
    description: '实现文件只依赖对应 UI 库与自身类型文件，不依赖全局注入、路径别名或项目状态，复制单个文件即可落地。',
  },
  {
    title: '完整 Vue 生态',
    description: '演示工程同时安装 Element Plus、Ant Design Vue 与 Naive UI，并接入 Vue Router、Pinia 与 VueUse。',
  },
  {
    title: '文档与规范',
    description: 'docs 目录记录依赖用途与组件移植方式，AGENTS.md 约束开发行为。',
  },
]
