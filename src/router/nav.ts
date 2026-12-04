/*
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-02 15:09:32
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
 */
export interface NavItem {
  name: string
  label: string
  to: string
}

/** 顶部导航配置 */
export const navItems: NavItem[] = [
  { name: 'home', label: '首页', to: '/' },
  { name: 'form', label: '配置表单', to: '/form' },
  { name: 'search-form', label: '搜索表单', to: '/search-form' },
  { name: 'demo', label: '弹框抽屉', to: '/demo' },
  { name: 'query-table', label: '查询表格', to: '/query-table' },
  { name: 'tree-table', label: '树形表格', to: '/tree-table' },
]
