/*
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-03 16:35:38
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
 */
import { ref } from 'vue'
import FormElement from '../Form/Form.element.vue'
import type { FormValues } from '../Form/types'
import { openModal } from '../Modal/Modal.element'
import type { FormModalHandle, FormModalOptions } from './types'

/** 校验失败时抛出的内部错误，由 onError 拦截，不传给调用方 */
class FormModalValidateError extends Error {}

/**
 * 以函数调用方式打开一个带配置式表单的提交弹框，基于 ElDialog 与 Form 实现。
 *
 * 弹框底部内置重置按钮；点击提交后先校验表单，校验通过执行 onSubmit，
 * 异步提交期间提交按钮保持 loading，成功后关闭弹框并 resolve 提交结果。
 *
 * @typeParam T 提交成功后 Promise 的 resolve 数据类型，默认 unknown
 * @param options 弹框与表单配置
 * @returns 带 `close`、`cancel`、`setConfirmLoading` 方法的 Promise
 * @throws {ModalCancelError} 点击取消按钮、关闭按钮、点击遮罩或按 ESC 时 reject
 *
 * @example
 * const data = await openFormModal({
 *   title: '新建用户',
 *   fields: [
 *     { name: 'name', label: '姓名', type: 'input', rules: [{ required: true }] },
 *   ],
 *   onSubmit: (values) => createUser(values),
 * })
 */
export function openFormModal<T = unknown>(options: FormModalOptions<T>): FormModalHandle<T> {
  const formRef = ref<InstanceType<typeof FormElement> | null>(null)
  /** 表单当前值，由 Form 的 update:modelValue 事件持续同步 */
  let values: FormValues = { ...options.initialValues }

  return openModal<T>({
    title: options.title,
    width: options.width ?? 560,
    centered: options.centered,
    maskClosable: options.maskClosable ?? false,
    closeOnEsc: options.closeOnEsc,
    className: options.className,
    contentComponent: FormElement,
    contentRef: formRef,
    contentProps: {
      fields: options.fields,
      modelValue: { ...options.initialValues },
      columnCount: options.columnCount,
      rowGap: options.rowGap,
      labelPosition: options.labelPosition,
      labelWidth: options.labelWidth,
      disabled: options.disabled,
      'onUpdate:modelValue': (next: FormValues) => {
        values = next
      },
    },
    confirmText: options.confirmText ?? '提交',
    cancelText: options.cancelText ?? '取消',
    extraFooterButtons:
      options.showReset === false
        ? undefined
        : [
            {
              text: options.resetText ?? '重置',
              onClick: () => formRef.value?.reset(),
            },
          ],
    onConfirm: async () => {
      const form = formRef.value
      if (!form) throw new Error('表单尚未初始化')
      const valid = await form.validate()
      if (!valid) {
        options.onInvalid?.()
        throw new FormModalValidateError('表单校验未通过')
      }
      return options.onSubmit({ ...values })
    },
    onError: (error) => {
      if (error instanceof FormModalValidateError) return
      options.onError?.(error)
    },
  })
}
