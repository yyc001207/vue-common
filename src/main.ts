/*
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-01 17:56:07
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
 */
import { createApp, h } from 'vue'
import Antd, { ConfigProvider } from 'ant-design-vue'
import ElementPlus from 'element-plus'
import { NConfigProvider, dateZhCN, zhCN } from 'naive-ui'
import antZhCn from 'ant-design-vue/es/locale/zh_CN'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import 'ant-design-vue/dist/reset.css'
import 'element-plus/dist/index.css'
import './style.css'
import App from './App.vue'
import { router } from './router'
import { pinia } from './stores'
import { setupDayjsLocale } from './utils/dayjs'

setupDayjsLocale()

/** 通过 ConfigProvider 统一 Ant Design Vue 与 Naive UI 的中文语言包 */
const Root = {
  name: 'AppRoot',
  render: () =>
    h(
      NConfigProvider,
      { locale: zhCN, dateLocale: dateZhCN, abstract: true },
      {
        default: () =>
          h(ConfigProvider, { locale: antZhCn }, { default: () => h(App) }),
      },
    ),
}

const app = createApp(Root)

app.use(ElementPlus, { locale: zhCn })
app.use(Antd)
app.use(pinia)
app.use(router)
app.mount('#app')
