import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import federation from '@originjs/vite-plugin-federation'
import path from 'path'

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'mfeTransactions',
      filename: 'remoteEntry.js',
      exposes: {
        './TransactionsModule': './src/bootstrap.ts'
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
    port: 3002,
    cors: true
  },
  preview: {
    port: 3002,
    cors: true,
    headers: {
      'Access-Control-Allow-Origin': '*'
    }
  },
  build: {
    target: 'esnext',
    minify: false,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        format: 'es'
      }
    }
  },
  base: '/'
})
