/*
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-01 18:10:40
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
 */
import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    /** 页面内容是否占满可用宽度 */
    wide?: boolean
    /** 桌面端是否锁定为一屏高度，由页面内部滚动 */
    fill?: boolean
  }
}

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('../views/HomeView.vue'),
    meta: { title: '首页' },
  },
  {
    path: '/demo',
    name: 'demo',
    component: () => import('../views/DemoView.vue'),
    meta: { title: '弹框抽屉', wide: true, fill: true },
  },
  {
    path: '/search-form',
    name: 'search-form',
    component: () => import('../views/SearchFormView.vue'),
    meta: { title: '搜索表单', wide: true },
  },
  {
    path: '/form',
    name: 'form',
    component: () => import('../views/FormView.vue'),
    meta: { title: '配置式表单', wide: true, fill: true },
  },
  {
    path: '/query-table',
    name: 'query-table',
    component: () => import('../views/QueryTableView.vue'),
    meta: { title: '查询表格', wide: true, fill: true },
  },
  {
    path: '/tree-table',
    name: 'tree-table',
    component: () => import('../views/TreeTableView.vue'),
    meta: { title: '树形表格', wide: true, fill: true },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} - vue-common` : 'vue-common'
})
