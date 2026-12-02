import { createApp } from 'vue'
import Antd from 'ant-design-vue'
import ElementPlus from 'element-plus'
import 'ant-design-vue/dist/reset.css'
import 'element-plus/dist/index.css'
import './style.css'
import App from './App.vue'
import { router } from './router'
import { pinia } from './stores'

const app = createApp(App)

app.use(ElementPlus)
app.use(Antd)
app.use(pinia)
app.use(router)
app.mount('#app')
