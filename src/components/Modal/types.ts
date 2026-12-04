/*
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-02 10:44:02
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
 */
import type { Component, Ref, VNode } from 'vue'

/**
 * 基础内容类型：普通文本或 VNode（h() / JSX 编译结果）。
 * 如果内容是一个 Vue 组件，请使用 contentComponent 传入。
 */
export type ModalContent = string | VNode

/** 关闭原因：cancel 表示点击取消按钮；close 表示关闭按钮、遮罩或 ESC */
export type ModalCloseReason = 'cancel' | 'close'

/**
 * 取消或关闭弹框时 Promise 的 reject 值。
 *
 * @example
 * try {
 *   await openModal({ content: '内容' })
 * } catch (error) {
 *   if (error instanceof ModalCancelError && error.reason === 'cancel') {
 *     // 用户点击了取消按钮
 *   }
 * }
 */
export class ModalCancelError extends Error {
  /** 关闭原因 */
  readonly reason: ModalCloseReason

  /**
   * @param reason 关闭原因，cancel 表示取消按钮，close 表示关闭按钮、遮罩或 ESC
   */
  constructor(reason: ModalCloseReason = 'cancel') {
    super(reason === 'cancel' ? '弹框已取消' : '弹框已关闭')
    this.name = 'ModalCancelError'
    this.reason = reason
  }
}

/** 自定义底部按钮可用的操作集合 */
export interface ModalActions {
  /** 触发确认，等价于点击默认确认按钮，会执行 onConfirm 并处理异步加载 */
  confirm: () => void
  /** 取消并 reject，等价于点击默认取消按钮 */
  cancel: () => void
  /** 当前确认按钮是否处于加载状态，可用于禁用自定义按钮 */
  confirmLoading: boolean
}

/** 默认底部中的额外按钮配置，渲染在取消与确认按钮之间 */
export interface ModalFooterButton {
  /** 按钮文案，同时作为列表渲染的 key，需保持唯一 */
  text: string
  /** 按钮类型：default 普通、primary 主按钮、danger 危险操作 @default 'default' */
  type?: 'default' | 'primary' | 'danger'
  /** 是否禁用 @default false */
  disabled?: boolean
  /**
   * 点击回调。
   *
   * @param actions 弹框操作集合，可复用确认、取消与加载状态
   */
  onClick?: (actions: ModalActions) => void
}

/**
 * 弹框实例方法。
 * openModal 返回的 Promise 上也挂载了同名方法，可以直接 handle.close()。
 */
export interface ModalInstance<T = unknown> {
  /**
   * 手动关闭弹框，并以 result 作为 Promise 的 resolve 值。
   *
   * @param result 关闭后返回给调用方的数据
   */
  close: (result?: T) => void
  /** 手动取消弹框，Promise 以 ModalCancelError('cancel') reject */
  cancel: () => void
  /**
   * 手动切换确认按钮的加载状态，适用于在 onConfirm 之外自行控制异步流程。
   *
   * @param loading 是否显示加载状态
   */
  setConfirmLoading: (loading: boolean) => void
}

/**
 * openModal 的返回值：既是 Promise，又挂载了实例方法。
 *
 * @typeParam T Promise resolve 的数据类型
 *
 * @example
 * const handle = openModal<{ id: number }>({ content: '内容' })
 * handle.close({ id: 1 })
 * const data = await handle
 */
export interface ModalHandle<T = unknown> extends Promise<T>, ModalInstance<T> {}

export interface ModalOptions<T = unknown> {
  /** 弹框标题 */
  title?: string
  /** 基础内容：普通文本或 VNode */
  content?: ModalContent
  /** 组件内容：Vue 组件，传入后优先于 content 渲染 */
  contentComponent?: Component
  /** contentComponent 透传的 props */
  contentProps?: Record<string, unknown>
  /** 内容为组件时，通过 ref 获取 contentComponent defineExpose 的方法 */
  contentRef?: Ref<unknown>
  /** 弹框宽度 @default 520 */
  width?: number | string
  /** 是否垂直居中 @default false */
  centered?: boolean
  /** 是否显示遮罩层 @default true */
  mask?: boolean
  /** 点击遮罩是否关闭 @default true */
  maskClosable?: boolean
  /** 按 ESC 是否关闭 @default true */
  closeOnEsc?: boolean
  /** 是否显示右上角关闭按钮 @default true */
  showClose?: boolean
  /** 底部区域：false 隐藏，函数用于完全自定义，默认渲染取消/确认按钮 */
  footer?: boolean | ((actions: ModalActions) => VNode)
  /** 确认按钮文案 @default 确定 */
  confirmText?: string
  /** 取消按钮文案 @default 取消 */
  cancelText?: string
  /** 是否显示取消按钮 @default true */
  showCancel?: boolean
  /** 额外底部按钮，渲染在取消与确认按钮之间，无需重写整个 footer */
  extraFooterButtons?: ModalFooterButton[]
  /** 自定义类名，作用于弹框外层容器 */
  className?: string
  /**
   * 点击确认后执行。
   * 返回普通值时立即 resolve；返回 Promise 时确认按钮保持 loading，完成后 resolve。
   * 抛错或 Promise reject 时弹框保持打开，并触发 onError。
   *
   * @param instance 当前弹框实例，可在回调内手动 close/cancel
   * @returns resolve 给调用方的数据
   */
  onConfirm?: (instance: ModalInstance<T>) => T | Promise<T>
  /**
   * onConfirm 执行失败时触发，用于展示表单校验或请求错误。
   *
   * @param error onConfirm 抛出的错误
   */
  onError?: (error: unknown) => void
}
