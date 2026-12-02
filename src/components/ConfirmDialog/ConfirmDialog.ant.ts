import { Modal } from 'ant-design-vue'
import type { ConfirmDialogOptions } from './types'

/**
 * 调用式确认弹框（Ant Design Vue 实现）
 * 使用前需保证所在项目已安装 Ant Design Vue 并引入其样式。
 */
export function confirmDialog(options: ConfirmDialogOptions): Promise<boolean> {
  return new Promise((resolve) => {
    Modal.confirm({
      title: options.title ?? '提示',
      content: options.content,
      okText: options.confirmText ?? '确定',
      cancelText: options.cancelText ?? '取消',
      onOk: () => {
        resolve(true)
      },
      onCancel: () => {
        resolve(false)
      },
    })
  })
}
