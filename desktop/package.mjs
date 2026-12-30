import { packager } from '@electron/packager'
import { cp, copyFile, mkdir, readFile, writeFile, mkdtemp, rm } from 'node:fs/promises'
import path from 'node:path'
const pkg = JSON.parse(await readFile('package.json', 'utf8'))
const targets = process.argv.slice(2)
if (!targets.length) targets.push(process.platform)
if (targets.some((t) => !['win32', 'linux'].includes(t))) throw Error('Use win32 or linux')
const out = path.resolve('release')
await mkdir(out, { recursive: true })
const stage = await mkdtemp(path.join(out, '.stage-'))
try {
  await cp('dist', path.join(stage, 'game'), {
    recursive: true,
    filter: (f) => path.basename(f) !== 'sw.js',
  })
  await copyFile('desktop/main.cjs', path.join(stage, 'main.cjs'))
  await writeFile(
    path.join(stage, 'package.json'),
    JSON.stringify({
      name: pkg.name,
      version: pkg.version,
      productName: 'Pocket Kings',
      main: 'main.cjs',
      private: true,
    }),
  )
  for (const platform of targets) {
    const [folder] = await packager({
      dir: stage,
      out,
      platform,
      arch: 'x64',
      name: 'Pocket Kings',
      executableName: 'PocketKings',
      electronVersion: pkg.devDependencies.electron,
      electronZipDir: process.env.ELECTRON_ZIP_DIR,
      overwrite: true,
      prune: false,
      asar: true,
    })
    console.log('Desktop build:', folder)
  }
} finally {
  await rm(stage, { recursive: true, force: true })
}
