export interface NavItem {
  name: string
  label: string
  to: string
}

/** 顶部导航配置 */
export const navItems: NavItem[] = [
  { name: 'home', label: '首页', to: '/' },
  { name: 'demo', label: '组件示例', to: '/demo' },
  { name: 'search-form', label: '搜索表单', to: '/search-form' },
  { name: 'form', label: '配置表单', to: '/form' },
  { name: 'query-table', label: '查询表格', to: '/query-table' },
  { name: 'tree-table', label: '树形表格', to: '/tree-table' },
]
