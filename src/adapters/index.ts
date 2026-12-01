import type { UiAdapter } from './types'

export * from './types'
export { provideUiAdapter, useUiAdapter } from './ui-context'

/** 支持的 UI 组件库 */
export const uiLibraryNames: UiAdapter['name'][] = ['element-plus', 'ant-design-vue']

/** 将环境变量解析为合法的组件库标识，未知值回退到 element-plus */
export function resolveUiLibraryName(value?: string): UiAdapter['name'] {
  return value === 'ant-design-vue' ? 'ant-design-vue' : 'element-plus'
}

/** 按需动态加载适配器，未选中的组件库不会被打进产物 */
export async function loadUiAdapter(name: UiAdapter['name']): Promise<UiAdapter> {
  if (name === 'ant-design-vue') {
    const { antDesignVueAdapter } = await import('./ant-design-vue')
    return antDesignVueAdapter
  }
  const { elementPlusAdapter } = await import('./element-plus')
  return elementPlusAdapter
}
