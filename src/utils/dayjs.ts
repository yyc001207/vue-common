import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'

/** 设置 dayjs 中文语言包，供 Ant Design Vue 日期面板使用 */
export function setupDayjsLocale() {
  dayjs.locale('zh-cn')
}
