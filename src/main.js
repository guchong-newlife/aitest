/**
 * 应用入口 —— 创建 Vue 实例，注册 Pinia / Router / Naive UI，挂载到 #app。
 */
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './style.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)

// Naive UI — 全局挂载 message/dialog/notification
// 通过 window.$message 等方式在 composables 中使用
import { createDiscreteApi } from 'naive-ui'
const { message, dialog, notification } = createDiscreteApi(['message', 'dialog', 'notification'])
window.$message = message
window.$dialog = dialog
window.$notification = notification

app.mount('#app')
