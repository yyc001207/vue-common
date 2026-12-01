import ElementPlus, { ElMessage, ElMessageBox } from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import 'element-plus/dist/index.css'
import type { App } from 'vue'
import type { UiAdapter } from '../types'

export const elementPlusAdapter: UiAdapter = {
  name: 'element-plus',
  label: 'Element Plus',
  install(app: App) {
    app.use(ElementPlus, { locale: zhCn })
  },
  message: {
    success(content) {
      ElMessage.success(content)
    },
    warning(content) {
      ElMessage.warning(content)
    },
    info(content) {
      ElMessage.info(content)
    },
    error(content) {
      ElMessage.error(content)
    },
  },
  confirm(options) {
    return ElMessageBox.confirm(options.content, options.title ?? '提示', {
      confirmButtonText: options.confirmText ?? '确定',
      cancelButtonText: options.cancelText ?? '取消',
      type: 'warning',
    })
      .then(() => true)
      .catch(() => false)
  },
}
