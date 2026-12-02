import { ElMessageBox } from 'element-plus'
import type { ConfirmDialogOptions } from './types'

/**
 * 调用式确认弹框（Element Plus 实现）
 * 使用前需保证所在项目已安装 Element Plus 并引入其样式。
 */
export function confirmDialog(options: ConfirmDialogOptions): Promise<boolean> {
  return ElMessageBox.confirm(options.content, options.title ?? '提示', {
    confirmButtonText: options.confirmText ?? '确定',
    cancelButtonText: options.cancelText ?? '取消',
    type: 'warning',
  })
    .then(() => true)
    .catch(() => false)
}
