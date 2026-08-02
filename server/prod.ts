import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { readState, writeState } from './store.ts'

const DIST_DIR = path.resolve(import.meta.dirname, '../dist')
const PORT = Number(process.env.PORT) || 3000

const MIME: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
}

async function handleApiState(req: http.IncomingMessage, res: http.ServerResponse) {
  if (req.method === 'GET') {
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify(await readState()))
    return
  }
  if (req.method === 'PUT') {
    let body = ''
    req.on('data', (chunk) => (body += chunk))
    req.on('end', async () => {
      await writeState(JSON.parse(body))
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ ok: true }))
    })
    return
  }
  res.statusCode = 405
  res.end()
}

function serveStatic(req: http.IncomingMessage, res: http.ServerResponse) {
  const urlPath = decodeURIComponent((req.url ?? '/').split('?')[0])
  let filePath = path.join(DIST_DIR, urlPath)

  // Guard against path traversal escaping DIST_DIR, and fall back to the
  // SPA entry point for client-side routes and directory requests.
  if (!filePath.startsWith(DIST_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html')
  }

  const ext = path.extname(filePath)
  res.setHeader('Content-Type', MIME[ext] ?? 'application/octet-stream')
  fs.createReadStream(filePath).pipe(res)
}

const server = http.createServer((req, res) => {
  if (req.url?.startsWith('/api/state')) {
    handleApiState(req, res)
    return
  }
  serveStatic(req, res)
})

server.listen(PORT, () => {
  console.log(`mission-crm listening on port ${PORT}`)
})
