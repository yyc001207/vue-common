import type { App } from 'vue'

export type UiLibraryName = 'element-plus' | 'ant-design-vue'

export interface UiConfirmOptions {
  /** 弹窗标题 */
  title?: string
  /** 弹窗正文 */
  content: string
  /** 确认按钮文案 */
  confirmText?: string
  /** 取消按钮文案 */
  cancelText?: string
}

/** 统一的全局提示能力 */
export interface UiMessage {
  success(content: string): void
  warning(content: string): void
  info(content: string): void
  error(content: string): void
}

/** UI 组件库适配器：组件与工具方法只依赖此接口，不直接依赖具体组件库 */
export interface UiAdapter {
  /** 组件库标识 */
  name: UiLibraryName
  /** 组件库展示名称 */
  label: string
  /** 安装组件库到 Vue 应用 */
  install(app: App): void
  /** 全局消息提示 */
  message: UiMessage
  /** 确认框，确认返回 true，取消或关闭返回 false */
  confirm(options: UiConfirmOptions): Promise<boolean>
}
