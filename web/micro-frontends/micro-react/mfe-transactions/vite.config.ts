import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import federation from '@originjs/vite-plugin-federation'

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'mfeTransactionsReact',
      filename: 'remoteEntry.js',
      exposes: {
        './TransactionsModule': './src/TransactionsModule.tsx'
      },
      shared: {
        react: {
          singleton: true,
          requiredVersion: '^18.2.0'
        },
        'react-dom': {
          singleton: true,
          requiredVersion: '^18.2.0'
        },
        axios: {
          singleton: true,
          requiredVersion: '^1.6.2'
        }
      }
    })
  ],
  server: {
    port: 4002,
    cors: true
  },
  preview: {
    port: 4002,
    cors: true,
    headers: {
      'Access-Control-Allow-Origin': '*'
    }
  },
  build: {
    target: 'esnext',
    minify: false,
    cssCodeSplit: false
  }
})
