import Antd, { Modal, message } from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'
import type { App } from 'vue'
import type { UiAdapter } from '../types'

export const antDesignVueAdapter: UiAdapter = {
  name: 'ant-design-vue',
  label: 'Ant Design Vue',
  install(app: App) {
    app.use(Antd)
  },
  message: {
    success(content) {
      message.success(content)
    },
    warning(content) {
      message.warning(content)
    },
    info(content) {
      message.info(content)
    },
    error(content) {
      message.error(content)
    },
  },
  confirm(options) {
    return new Promise<boolean>((resolve) => {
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
  },
}
