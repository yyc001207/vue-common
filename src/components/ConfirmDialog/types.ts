/** 调用式确认弹框的对外参数，两套 UI 实现必须保持一致 */
export interface ConfirmDialogOptions {
  /** 弹窗标题 */
  title?: string
  /** 弹窗正文 */
  content: string
  /** 确认按钮文案 */
  confirmText?: string
  /** 取消按钮文案 */
  cancelText?: string
}
