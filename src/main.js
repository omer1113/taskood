import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import '@mdi/font/css/materialdesignicons.css'

const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'hearthstone',
    themes: {
      hearthstone: {
        dark: true,
        colors: {
          background: '#0a0a1a',
          surface: '#12102a',
          'surface-variant': '#1c1838',
          primary: '#c9a84c',
          'primary-darken-1': '#96761a',
          secondary: '#6a3fa0',
          'secondary-darken-1': '#4a2770',
          accent: '#ff6b35',
          error: '#cf6679',
          info: '#4fc3f7',
          success: '#81c784',
          warning: '#ffb74d',
          'on-background': '#e8d5a3',
          'on-surface': '#e8d5a3',
          'on-primary': '#1a0a00',
          // Card rarity colors
          rarity1: '#9e9e9e',
          rarity2: '#1976d2',
          rarity3: '#7b1fa2',
          rarity4: '#e65100',
          rarity5: '#b71c1c',
        }
      }
    }
  },
  defaults: {
    VBtn: { rounded: 'lg', elevation: 0 },
    VCard: { rounded: 'xl' }
  }
})

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.use(vuetify)
app.mount('#app')
