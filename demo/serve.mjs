import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const siteDirectory = fileURLToPath(new URL('../docs/', import.meta.url))
const contentTypes = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
}

const server = createServer(async (request, response) => {
  const path = new URL(request.url, 'http://127.0.0.1').pathname
  const relativePath = path.endsWith('/') ? `${path.slice(1)}index.html` : path.slice(1)
  const file = resolve(siteDirectory, relativePath)
  const type = file.split('.').at(-1)

  if (!file.startsWith(resolve(siteDirectory) + sep) || !contentTypes[type]) {
    response.writeHead(404).end()
    return
  }

  try {
    const contents = await readFile(file, 'utf8')
    response.writeHead(200, { 'Content-Type': contentTypes[type] })
    response.end(contents)
  } catch {
    response.writeHead(404).end()
  }
})

const port = Number(process.env.PORT ?? 4173)
server.listen(port, '127.0.0.1', () => {
  console.log(`Demo running at http://127.0.0.1:${server.address().port}/`)
})
