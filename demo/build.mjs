import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { stripTypeScriptTypes } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const source = join(root, 'src')
const demo = join(root, 'demo')
const site = join(root, 'docs')

await mkdir(join(site, 'zh'), { recursive: true })
await writeFile(join(site, '.nojekyll'), '')

for (const name of ['index.html', 'styles.css', 'copy.js', 'data.js']) {
  await copyFile(join(demo, name), join(site, name))
}
await copyFile(join(demo, 'zh.html'), join(site, 'zh', 'index.html'))

function javascriptImports(code) {
  return code.replace(/(from\s+['"])(\.[^'"]+?)\.ts(['"])/g, '$1$2.js$3')
}

const app = await readFile(join(demo, 'app.js'), 'utf8')
await writeFile(join(site, 'app.js'), javascriptImports(app).replace(/from '\.\.\/src\//g, "from './src/"))

for (const name of (await readdir(source, { recursive: true })).sort()) {
  if (!name.endsWith('.ts')) continue
  const output = join(site, 'src', name.replace(/\.ts$/, '.js'))
  const input = await readFile(join(source, name), 'utf8')
  await mkdir(dirname(output), { recursive: true })
  const compiled = javascriptImports(stripTypeScriptTypes(input)).replace(/[ \t]+$/gm, '').trimEnd()
  await writeFile(output, compiled + '\n')
}
