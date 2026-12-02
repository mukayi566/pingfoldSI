import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { createDaytonaMiddleware } from './server/daytonaDesktop.ts'
import { createOpenAiMiddleware } from './server/openaiAgent.ts'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiKey = env.VITE_FIRECRAWL_API_KEY || env.FIRECRAWL_API_KEY || 'fc-850489a97c4f40989599c7dcab34bbc9'
  const daytonaMiddleware = createDaytonaMiddleware(env)
  const openAiMiddleware = createOpenAiMiddleware(env)
  return {
    plugins: [
      react(),
      {
        name: 'pingfold-daytona-desktop',
        configureServer(server) {
          server.middlewares.use(daytonaMiddleware)
          server.middlewares.use(openAiMiddleware)
        },
        configurePreviewServer(server) {
          server.middlewares.use(daytonaMiddleware)
          server.middlewares.use(openAiMiddleware)
        },
      },
    ],
    define: {
      'process.env.FIRECRAWL_API_KEY': JSON.stringify(apiKey),
    },
  }
})

