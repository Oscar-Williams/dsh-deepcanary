import { build } from 'esbuild'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const root = fileURLToPath(new URL('../', import.meta.url))

// Extract compiled stylesheet text at build time so host DocumentStyles reads meta().stylesheets
// without invoking the module factory and manages `@scope` isolation natively.
const cssBuild = await build({
  entryPoints: [path.join(root, 'src', 'client', 'styles', 'inbox.css.ts')],
  bundle: true,
  format: 'cjs',
  platform: 'neutral',
  target: 'es2022',
  write: false,
  legalComments: 'none',
})
const cssCode = cssBuild.outputFiles[0]?.text
if (cssCode === undefined) throw new Error('client stylesheet build did not produce output')
const cssModule = { exports: {} }
vm.runInNewContext(cssCode, { module: cssModule, exports: cssModule.exports })
const cssText = cssModule.exports.deepcanaryCss
if (typeof cssText !== 'string' || cssText.trim().length === 0) {
  throw new Error('src/client/styles/inbox.css.ts did not export non-empty deepcanaryCss')
}

const result = await build({
  entryPoints: [path.join(root, 'src', 'client', 'index.tsx')],
  bundle: true,
  format: 'cjs',
  platform: 'browser',
  target: 'es2022',
  jsx: 'transform',
  external: ['react', 'react/*', 'react-dom', 'react-dom/*'],
  write: false,
  minifySyntax: true,
  legalComments: 'none',
})
const body = result.outputFiles[0]?.text
if (body === undefined) throw new Error('client bundle did not produce output')
const output = [
  '(() => {',
  `  const __dcStylesCss = ${JSON.stringify(cssText)};`,
  '  window.__ModuleLoader__.load({',
  '    id: "dsh-deepcanary",',
  '    meta: () => ({',
  '      stylesheets: {',
  '        "inbox.css": {',
  '          text: (_context) => __dcStylesCss',
  '        }',
  '      }',
  '    }),',
  '    factory: (require) => {',
  '      var module = { exports: {} };',
  '      var exports = module.exports;',
  body,
  '      return module.exports;',
  '    }',
  '  });',
  '})();',
  '',
].join('\n')

const lib = path.join(root, 'lib')
await Promise.all([
  rm(path.join(lib, 'client'), { recursive: true, force: true }),
  rm(path.join(lib, 'client.d.ts'), { force: true }),
  rm(path.join(lib, 'client.d.ts.map'), { force: true }),
  rm(path.join(lib, 'client.js.map'), { force: true }),
])
await mkdir(lib, { recursive: true })
await writeFile(path.join(lib, 'client.js'), output, 'utf8')
console.log(`client bundle written: lib/client.js (${Buffer.byteLength(output, 'utf8')} bytes, inbox.css ${Buffer.byteLength(cssText, 'utf8')} bytes)`)
