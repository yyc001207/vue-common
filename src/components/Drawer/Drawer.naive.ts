/*
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-04 14:00:00
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 14:00:00
 * @Description:
 */
import { NButton, NConfigProvider, NDrawer, NDrawerContent, dateZhCN, zhCN } from 'naive-ui'
import { createVNode, h, nextTick, ref, render } from 'vue'
import type { VNode } from 'vue'
import { DrawerCancelError } from './types'
import type { DrawerActions, DrawerHandle, DrawerInstance, DrawerOptions } from './types'

/** 底部按钮类型到 Naive UI Button type 的映射，danger 使用 error 主题 */
function buttonType(type: 'default' | 'primary' | 'danger' | undefined) {
  if (type === 'primary') return 'primary'
  if (type === 'danger') return 'error'
  return 'default'
}

/**
 * 以函数调用方式打开一个基于 Naive UI NDrawer 的抽屉。
 *
 * 抽屉会自动挂载到 body 下的临时容器，确认或取消后自动卸载，无需在模板中声明组件。
 * 返回值同时是 Promise 与实例方法的组合：确认时 resolve，取消或关闭时 reject。
 *
 * @typeParam T 确认后 Promise 的 resolve 数据类型，默认 unknown
 * @param options 抽屉配置，包含标题、内容、常用属性映射、确认回调与错误回调
 * @returns 带 `close`、`cancel`、`setConfirmLoading` 方法的 Promise
 * @throws {DrawerCancelError} 点击取消按钮、关闭按钮、点击遮罩或按 ESC 时 reject
 *
 * @example
 * // 文本提示
 * await openDrawer({ title: '提示', content: '操作已完成' })
 *
 * @example
 * // 异步保存，执行期间确认按钮自动 loading
 * await openDrawer({
 *   title: '编辑用户',
 *   content: '抽屉内容',
 *   onConfirm: () => saveUser(),
 * })
 */
export function openDrawer<T = unknown>(options: DrawerOptions<T>): DrawerHandle<T> {
  const container = document.createElement('div')
  document.body.appendChild(container)

  const visible = ref(false)
  const confirming = ref(false)
  let opened = false
  let settled = false
  let cleaned = false

  let resolvePromise: (value: T | PromiseLike<T>) => void = () => undefined
  let rejectPromise: (reason?: unknown) => void = () => undefined

  const promise = new Promise<T>((resolve, reject) => {
    resolvePromise = resolve
    rejectPromise = reject
  })

  /**
   * 卸载抽屉并移除临时容器。
   * 通过 cleaned 标记保证重复调用安全，通常由 Drawer 的 afterLeave 事件触发。
   */
  function cleanup() {
    if (cleaned) return
    cleaned = true
    render(null, container)
    container.remove()
  }

  /**
   * 结束抽屉生命周期，只生效一次。
   * 如果抽屉还没有完成首次打开，直接卸载；否则先关闭抽屉，等待过渡结束后再卸载。
   *
   * @param action resolve 表示成功完成，reject 表示取消或关闭
   * @param payload resolve 的结果数据，或 reject 使用的 DrawerCancelError
   */
  function settle(action: 'resolve' | 'reject', payload?: T | DrawerCancelError) {
    if (settled) return
    settled = true
    if (action === 'resolve') {
      resolvePromise(payload as T)
    } else {
      rejectPromise(payload)
    }
    if (!opened) {
      cleanup()
      return
    }
    visible.value = false
  }

  /** 抽屉实例方法，调用方也可以直接使用 openDrawer 返回值上的同名方法 */
  const instance: DrawerInstance<T> = {
    /**
     * 手动关闭抽屉，并以传入的数据作为 Promise 的 resolve 值。
     *
     * @param result 关闭后返回给调用方的数据
     */
    close(result) {
      settle('resolve', result as T)
    },
    /** 手动取消抽屉，Promise 以 DrawerCancelError('cancel') reject */
    cancel() {
      settle('reject', new DrawerCancelError('cancel'))
    },
    /**
     * 手动切换确认按钮的加载状态，适用于在 onConfirm 之外自行控制异步流程。
     *
     * @param loading 是否显示加载状态
     */
    setConfirmLoading(loading) {
      confirming.value = loading
    },
  }

  /** 处理关闭按钮、点击遮罩与 ESC 触发的关闭，统一以 close 作为关闭原因 */
  function handleCancel() {
    settle('reject', new DrawerCancelError('close'))
  }

  /**
   * 执行确认逻辑。
   * 未配置 onConfirm 时立即 resolve；配置后等待其返回值，期间确认按钮保持 loading。
   * onConfirm 抛错时恢复按钮状态并回调 onError，抽屉保持打开。
   */
  async function handleConfirm() {
    if (settled || confirming.value) return
    if (!options.onConfirm) {
      settle('resolve', undefined as T)
      return
    }
    confirming.value = true
    try {
      const result = await options.onConfirm(instance)
      confirming.value = false
      settle('resolve', result)
    } catch (error) {
      confirming.value = false
      options.onError?.(error)
    }
  }

  /**
   * 暴露给自定义 footer 的操作集合。
   * confirmLoading 使用 getter，保证每次渲染读取到最新的加载状态。
   */
  const actions: DrawerActions = {
    confirm: handleConfirm,
    cancel: () => instance.cancel(),
    get confirmLoading() {
      return confirming.value
    },
  }

  /**
   * 将内容转换为默认插槽内容。
   * 优先渲染 contentComponent，并通过 contentProps 透传参数、contentRef 绑定组件 ref；
   * 未提供组件时渲染 content（字符串或 VNode）。
   *
   * @returns 可渲染的字符串、VNode，未传内容时返回 null
   */
  function renderContent(): string | VNode | null {
    const { content, contentComponent, contentProps, contentRef } = options
    if (contentComponent) {
      const props = contentRef ? { ...contentProps, ref: contentRef } : contentProps
      return h(contentComponent, props)
    }
    if (content === undefined) return null
    return content
  }

  /**
   * 渲染默认底部按钮。
   * footer 为函数时完全交给调用方；footer 为 false 时不会注册该插槽，此处返回 null 作为兜底。
   *
   * @returns 底部 VNode 或 null
   */
  function renderFooter(): VNode | null {
    if (typeof options.footer === 'function') return options.footer(actions)
    return h(
      'div',
      { style: { display: 'flex', justifyContent: 'flex-end', gap: '8px' } },
      [
        options.showCancel === false
          ? null
          : h(NButton, { onClick: actions.cancel }, () => options.cancelText ?? '取消'),
        ...(options.extraFooterButtons ?? []).map((button) =>
          h(
            NButton,
            {
              key: button.text,
              type: buttonType(button.type),
              disabled: button.disabled,
              onClick: () => button.onClick?.(actions),
            },
            () => button.text,
          ),
        ),
        h(
          NButton,
          { type: 'primary', loading: confirming.value, onClick: handleConfirm },
          () => options.confirmText ?? '确定',
        ),
      ],
    )
  }

  /** 注册内容插槽；未隐藏底部时再注册 footer 插槽 */
  const contentSlots: Record<string, () => unknown> = { default: renderContent }
  if (options.footer !== false) {
    contentSlots.footer = renderFooter
  }

  /**
   * 宿主组件：把外部配置与响应式状态转换为 NDrawer 的 props 与插槽。
   * 使用组件而非一次性 VNode，确保 visible、confirming 变化时能触发重新渲染。
   * 外层包裹 NConfigProvider，保证抽屉内的日期等控件使用中文语言包。
   */
  const vnode = createVNode({
    name: 'VcDrawerNaiveHost',
    setup() {
      const placement = options.placement ?? 'right'
      const vertical = placement === 'top' || placement === 'bottom'
      return () =>
        h(
          NConfigProvider,
          { locale: zhCN, dateLocale: dateZhCN, abstract: true },
          {
            default: () =>
              h(
                NDrawer,
                {
                  show: visible.value,
                  placement,
                  width: vertical ? undefined : options.size ?? 400,
                  height: vertical ? options.size ?? 400 : undefined,
                  maskClosable: options.maskClosable ?? true,
                  showMask: options.mask ?? true,
                  closeOnEsc: options.closeOnEsc ?? true,
                  class: options.className,
                  'onUpdate:show': (value: boolean) => {
                    if (!value) handleCancel()
                  },
                  onAfterLeave: cleanup,
                },
                {
                  default: () =>
                    h(
                      NDrawerContent,
                      {
                        title: options.title,
                        closable: options.showClose ?? true,
                      },
                      contentSlots,
                    ),
                },
              ),
          },
        )
    },
  })

  // 先挂载宿主组件，下一帧再打开，保证 Drawer 的打开过渡能正常触发
  render(vnode, container)
  nextTick(() => {
    // 挂载期间已被 close/cancel 时不再打开
    if (settled) return
    opened = true
    visible.value = true
  })

  // Promise 上挂载实例方法，既可以直接 await，也可以通过 handle.close() 手动关闭
  return Object.assign(promise, {
    close: instance.close,
    cancel: instance.cancel,
    setConfirmLoading: instance.setConfirmLoading,
  }) as DrawerHandle<T>
}
