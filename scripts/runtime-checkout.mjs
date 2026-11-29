import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
import semver from 'semver'

const pluginRoot = fileURLToPath(new URL('..', import.meta.url))
const pluginManifest = JSON.parse(await readFile(path.join(pluginRoot, 'package.json'), 'utf8'))
export const supportedHostRange = pluginManifest.engines?.dsh ?? '>=0.2.2-rc.5'

function assertSupported(version) {
  if (!semver.satisfies(version, supportedHostRange, { includePrerelease: true })) {
    throw new Error(`DSH ${version} does not satisfy ${supportedHostRange}.`)
  }
}

/** Load any installed DSH runtime that satisfies package.json engines.dsh. */
export async function loadRuntime(root) {
  if (!root) throw new Error('Set DSH_RUNTIME to an installed DSH runtime directory.')
  root = path.resolve(root)
  const require = createRequire(path.join(root, 'package.json'))
  const anchor = require.resolve('@deepseek-ai/dsh/package.json')
  const host = JSON.parse(await readFile(anchor, 'utf8'))
  assertSupported(host.version)
  const hostRequire = createRequire(anchor)
  const packages = new Map()
  const scoped = await readdir(path.join(root, 'node_modules', '@deepseek-ai'), { withFileTypes: true }).catch(() => [])
  for (const name of new Set(['@deepseek-ai/dsh', ...Object.keys(host.dependencies ?? {}), ...scoped.map(row => `@deepseek-ai/${row.name}`)])) {
    try {
      const file = hostRequire.resolve(`${name}/package.json`)
      packages.set(name, { directory: path.dirname(file), manifest: JSON.parse(await readFile(file, 'utf8')) })
    } catch { /* Not all transitive packages publish metadata subpaths. */ }
  }
  return {
    root,
    version: host.version,
    packages,
    importPackage: async name => import(pathToFileURL(hostRequire.resolve(name)).href),
  }
}

export function runtimeTypePaths(runtime) {
  const paths = {}
  const typesOf = value => {
    if (!value || typeof value !== 'object') return undefined
    if (typeof value.types === 'string') return value.types
    for (const child of Object.values(value)) {
      const found = typesOf(child)
      if (found) return found
    }
  }
  for (const [name, pkg] of runtime.packages) {
    if (typeof pkg.manifest.types === 'string') paths[name] = [path.resolve(pkg.directory, pkg.manifest.types)]
    for (const [key, entry] of Object.entries(pkg.manifest.exports ?? {})) {
      if (key !== '.' && !key.startsWith('./')) continue
      const types = typesOf(entry)
      if (types) paths[name + (key === '.' ? '' : key.slice(1))] = [path.resolve(pkg.directory, types)]
    }
  }
  return paths
}
