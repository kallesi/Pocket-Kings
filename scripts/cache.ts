import { readdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { transformWithEsbuild } from 'vite'
const files = (await readdir('dist')).filter((f) => !f.endsWith('.txt') && f !== 'sw.js').sort()
const source = await readFile('src/sw.ts', 'utf8')
const hash = createHash('sha256').update(source)
for (const file of files) hash.update(file).update(await readFile('dist/' + file))
const { code } = await transformWithEsbuild(source, 'sw.ts', {
  minify: true,
  define: {
    CACHE_NAME: JSON.stringify('pocket-kings-' + hash.digest('hex').slice(0, 16)),
    FILES: JSON.stringify(['./', ...files]),
  },
})
await writeFile('dist/sw.js', code)
