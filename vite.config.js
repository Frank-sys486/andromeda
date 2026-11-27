import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Serves the Vercel function in api/chat.js during `npm run dev`, so the chat works without `vercel dev`.
function localChatApi(env) {
  return {
    name: 'local-chat-api',
    configureServer(server) {
      if (env.ANTHROPIC_API_KEY) process.env.ANTHROPIC_API_KEY = env.ANTHROPIC_API_KEY
      server.middlewares.use('/api/chat', async (req, res) => {
        const { default: handler } = await server.ssrLoadModule('/api/chat.js')
        handler(req, res)
      })
    },
  }
}

export default defineConfig(({ mode }) => ({
  // GitHub Pages serves the site from /<repo>/; Vercel and local dev use the root.
  base: process.env.VITE_BASE || '/',
  plugins: [react(), localChatApi(loadEnv(mode, process.cwd(), ''))],
}))
