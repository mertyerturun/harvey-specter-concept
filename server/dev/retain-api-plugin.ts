import type { IncomingMessage, ServerResponse } from 'node:http'
import { loadEnv } from 'vite'
import type { Plugin, ViteDevServer } from 'vite'

const ROUTE = '/api/retain'

// Node's request, read fully and turned into a standard Request the handler understands
const toRequest = async (req: IncomingMessage) => {
  const chunks: Buffer[] = []

  for await (const chunk of req) chunks.push(chunk as Buffer)

  const headers = new Headers()

  for (const [key, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) value.forEach(item => headers.append(key, item))
    else if (value !== undefined) headers.set(key, value)
  }

  if (!headers.has('x-forwarded-for') && req.socket.remoteAddress) {
    headers.set('x-forwarded-for', req.socket.remoteAddress)
  }

  const method = req.method ?? 'GET'
  const body = method === 'GET' || method === 'HEAD' ? undefined : Buffer.concat(chunks)

  return new Request(new URL(req.url ?? ROUTE, 'http://localhost'), { method, headers, body })
}

const send = async (res: ServerResponse, response: Response) => {
  res.statusCode = response.status
  response.headers.forEach((value, key) => res.setHeader(key, value))
  res.end(Buffer.from(await response.arrayBuffer()))
}

/**
 * Serves POST /api/retain from the Vite dev server with the same handler the Vercel Function uses. The module is
 * loaded through Vite, so edits to the server code apply without a restart; variables come from .env.local.
 */
export const retainApiPlugin = (): Plugin => {
  let handler: ((request: Request) => Promise<Response>) | undefined

  const load = async (server: ViteDevServer) => {
    const env = loadEnv(server.config.mode, server.config.root, '')
    const { createRetainHandlerFromEnv } = (await server.ssrLoadModule('/server/retain/config.ts')) as typeof import('../retain/config.js')

    return createRetainHandlerFromEnv(env, { development: true })
  }

  return {
    name: 'retain-api',
    configureServer(server) {
      // A change to the server code rebuilds the handler on the next request
      server.watcher.on('change', file => {
        if (file.replaceAll('\\', '/').includes('/server/retain/')) handler = undefined
      })

      server.middlewares.use(ROUTE, async (req, res) => {
        try {
          handler ??= await load(server)
          await send(res, await handler(await toRequest(req)))
        } catch (error) {
          server.config.logger.error(`[retain] ${String(error)}`)
          res.statusCode = 500
          res.setHeader('content-type', 'application/json')
          res.end(JSON.stringify({ ok: false, error: 'server' }))
        }
      })
    }
  }
}
