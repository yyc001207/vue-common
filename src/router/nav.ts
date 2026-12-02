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
]
