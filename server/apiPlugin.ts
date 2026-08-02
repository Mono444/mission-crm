import type { Plugin, Connect } from 'vite'
import type { ServerResponse } from 'node:http'
import { readState, writeState } from './store.ts'

async function handleState(req: Connect.IncomingMessage, res: ServerResponse) {
  try {
    if (req.method === 'GET') {
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(await readState()))
      return
    }
    if (req.method === 'PUT') {
      let body = ''
      req.on('data', (chunk) => (body += chunk))
      req.on('end', async () => {
        try {
          await writeState(JSON.parse(body))
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: true }))
        } catch (err) {
          console.error('PUT /api/state failed:', err)
          res.statusCode = 500
          res.end(JSON.stringify({ error: 'Failed to save state' }))
        }
      })
      return
    }
    res.statusCode = 405
    res.end()
  } catch (err) {
    console.error('GET /api/state failed:', err)
    res.statusCode = 500
    res.end(JSON.stringify({ error: 'Failed to load state' }))
  }
}

export function apiPlugin(): Plugin {
  return {
    name: 'mission-crm-api',
    configureServer(server) {
      server.middlewares.use('/api/state', (req, res) => {
        handleState(req, res)
      })
    },
  }
}
