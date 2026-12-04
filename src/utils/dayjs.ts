/*
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-02 15:07:07
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
 */
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'

/** 设置 dayjs 中文语言包，供 Ant Design Vue 日期面板使用 */
export function setupDayjsLocale() {
  dayjs.locale('zh-cn')
}

/** 按指定格式输出时间，默认 YYYY-MM-DD HH:mm:ss */
export function formatDate(value: string | number | Date, pattern = 'YYYY-MM-DD HH:mm:ss'): string {
  return dayjs(value).format(pattern)
}

/** 是否为有效的日期值 */
export function isValidDate(value: string | number | Date): boolean {
  return dayjs(value).isValid()
}
