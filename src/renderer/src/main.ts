import 'highlight.js/styles/github.css'
import 'katex/dist/katex.min.css'
import './assets/main.css'
import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'

const app = createApp(App)
app.use(createPinia())
app.mount('#app')
