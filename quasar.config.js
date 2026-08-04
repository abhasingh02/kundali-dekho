import { defineConfig } from '#q-app/wrappers'
import { fileURLToPath } from 'node:url'
import 'dotenv/config'

export default defineConfig((ctx) => {
  return {
    boot: ['i18n', 'axios'],

    css: ['app.scss'],

    extras: ['roboto-font', 'material-icons'],

    build: {
      target: {
        browser: ['chrome115', 'safari14'],
        node: 'node20',
      },

      vueRouterMode: 'hash',

      env: {
        FREEASTRO_API_KEY: process.env.VITE_FREEASTRO_API_KEY,
        FREEASTRO_API_URL:
          process.env.VITE_FREEASTRO_API_URL || 'https://api.freeastroapi.com/api/v2/vedic',
      },

      vitePlugins: [
        [
          '@intlify/unplugin-vue-i18n/vite',
          {
            ssr: ctx.modeName === 'ssr',
            include: [fileURLToPath(new URL('./src/i18n', import.meta.url))],
          },
        ],
      ],
    },

    devServer: {
      open: true,
      proxy: {
        '/api-proxy': {
          target: 'https://api.freeastroapi.com',
          changeOrigin: true,
          secure: true,
          rewrite: (path) => path.replace(/^\/api-proxy/, ''),
        },
      },
    },

    framework: {
      config: {
        notify: {
          position: 'top',
          timeout: 2500,
        },
      },
      plugins: ['Notify', 'Dialog', 'Loading'],
    },

    capacitor: {
      hideSplashscreen: true,
    },
  }
})
