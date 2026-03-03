import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import federation from '@originjs/vite-plugin-federation'
import path from 'path'

export default defineConfig({
  plugins: [
    react(),
    federation({
      name: 'shellReact',
      remotes: {
        mfeAccountsReact: 'http://localhost:4001/assets/remoteEntry.js',
        mfeTransactionsReact: 'http://localhost:4002/assets/remoteEntry.js',
        mfeReportsReact: 'http://localhost:4003/assets/remoteEntry.js'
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
        'react-router-dom': {
          singleton: true,
          requiredVersion: '^6.20.0'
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
    port: 4000,
    cors: true
  },
  preview: {
    port: 4000,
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
