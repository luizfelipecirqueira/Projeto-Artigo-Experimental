import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import federation from '@originjs/vite-plugin-federation'
import path from 'path'

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'shell',
      remotes: {
        mfeAccounts: 'http://localhost:3001/assets/remoteEntry.js',
        mfeTransactions: 'http://localhost:3002/assets/remoteEntry.js',
        mfeReports: 'http://localhost:3003/assets/remoteEntry.js'
      },
      shared: {
        vue: {
          singleton: true,
          requiredVersion: '^3.4.0'
        },
        'vue-router': {
          singleton: true,
          requiredVersion: '^4.2.5'
        },
        pinia: {
          singleton: true,
          requiredVersion: '^2.1.7'
        },
        axios: {
          singleton: true,
          requiredVersion: '^1.6.2'
        }
      }
    })
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: {
    port: 3000,
    cors: true
  },
  build: {
    target: 'esnext',
    minify: false,
    cssCodeSplit: false
  }
})
