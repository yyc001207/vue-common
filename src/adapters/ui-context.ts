import { inject } from 'vue'
import type { App, InjectionKey } from 'vue'
import type { UiAdapter } from './types'

export const uiAdapterKey: InjectionKey<UiAdapter> = Symbol('vc-ui-adapter')

/** 在应用入口注入 UI 适配器，供全部组件与组合式函数使用 */
export function provideUiAdapter(app: App, adapter: UiAdapter): void {
  app.provide(uiAdapterKey, adapter)
}

export function useUiAdapter(): UiAdapter {
  const adapter = inject(uiAdapterKey)
  if (!adapter) {
    throw new Error('未找到 UI 适配器，请在应用入口调用 provideUiAdapter')
  }
  return adapter
}
