import { access, mkdir, readFile, writeFile } from 'node:fs/promises'
import { execFile } from 'node:child_process'
import { promisify, parseArgs } from 'node:util'
import path from 'node:path'
import { loadRuntime } from './runtime-checkout.mjs'
import { candidateInputs, sha256, fileTreeDigest, installedFileManifest } from './candidate-inputs.mjs'

const { values } = parseArgs({ options: { runtime: { type: 'string' }, 'no-cache': { type: 'boolean', default: false } } })
const root = process.cwd()
const manifest = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'))
const expectedRuntimeVersion = manifest.devDependencies?.['@deepseek-ai/dsh-session']
const defaultLocalRuntime = 'F:\\Agent_Related\\Deepseek-Harness_Related\\runtimes\\0.3.0-rc.2'
let runtimePath = values.runtime ?? process.env.DSH_RUNTIME
if (!runtimePath) {
  await access(defaultLocalRuntime).then(() => { runtimePath = defaultLocalRuntime }).catch(() => undefined)
}
const runtime = await loadRuntime(runtimePath)
if (expectedRuntimeVersion && runtime.version !== expectedRuntimeVersion) {
  throw new Error(`Runtime version mismatch: expected ${expectedRuntimeVersion}, got ${runtime.version} (${runtime.root})`)
}
const disableCache = values['no-cache'] === true || process.env.DEEPCANARY_NO_CACHE === '1'
const inputHash = await candidateInputs(root)
const directory = path.join(root, 'output/verification')
await mkdir(directory, { recursive: true })
const reportFile = path.join(directory, 'candidate.json')
const prior = await readFile(reportFile, 'utf8').then(JSON.parse).catch(error => { if (error.code === 'ENOENT') return {}; throw error })
const report = {
  schemaVersion: 2,
  inputHash,
  node: process.versions.node,
  status: 'running',
  checks: {},
  runtimes: [{ root: runtime.root, version: runtime.version }],
}
const run = promisify(execFile)
const sourceInputs = [
  'package.json',
  'package-lock.json',
  'tsconfig.json',
  'cordis.patch.yml',
  'src',
  'scripts/build.mjs',
  'scripts/build-client.mjs',
  'scripts/runtime-checkout.mjs',
  'scripts/candidate-inputs.mjs',
  'scripts/distribution-audit.mjs',
  'scripts/release-artifact.mjs',
  'scripts/prepare-pack.mjs',
]
const save = () => writeFile(reportFile, JSON.stringify(report, null, 2) + '\n')

async function check(name, args, targetRuntime) {
  const gateInputs = name === 'tests' || name === 'types:tests' || name === 'docs' || name === 'distribution'
    ? inputHash
    : await candidateInputs(root, [...sourceInputs, ...args.filter(value => value.startsWith('scripts/'))])
  const key = sha256(JSON.stringify({ inputHash: gateInputs, node: process.versions.node, args, runtime: targetRuntime && { root: targetRuntime.root, version: targetRuntime.version } }))
  if (!disableCache && name !== 'build' && prior.checks?.[name]?.key === key && prior.checks[name].status === 'passed') {
    report.checks[name] = { ...prior.checks[name], reused: true }
    console.log(`Reuse ${name}`)
    await save()
    return
  }
  console.log(`Run ${name}`)
  const started = Date.now()
  try {
    const result = await run(process.execPath, args, {
      cwd: root,
      windowsHide: true,
      maxBuffer: 16 * 1024 * 1024,
      env: { ...process.env, ...(targetRuntime ? { DSH_RUNTIME: targetRuntime.root } : {}) },
    })
    await writeFile(path.join(directory, name.replaceAll(':', '-') + '.log'), result.stdout + result.stderr)
    report.checks[name] = { key, status: 'passed', completedAt: new Date().toISOString(), milliseconds: Date.now() - started }
  } catch (error) {
    await writeFile(path.join(directory, name.replaceAll(':', '-') + '.log'), String(error.stdout ?? '') + String(error.stderr ?? ''))
    report.checks[name] = { key, status: 'failed', completedAt: new Date().toISOString(), exitCode: error.code ?? null }
    report.status = 'failed'
    await save()
    throw new Error(`${name} failed; inspect ${path.join(directory, name.replaceAll(':', '-') + '.log')}`)
  }
  await save()
}

await check('types:main', ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.json', '--noEmit'])
await check('types:tests', ['node_modules/typescript/bin/tsc', '-p', 'tsconfig.test.json', '--noEmit'])
await check('tests', ['node_modules/vitest/vitest.mjs', 'run'])
await check('build', ['scripts/build.mjs'])
await check('docs', ['scripts/verify-docs.mjs'])
await check('distribution', ['scripts/distribution-audit.mjs'])
await check(`${runtime.version}:types`, ['scripts/build.mjs', '--host', '--typecheck'], runtime)
for (const contract of ['adapter', 'background', 'reminders', 'settings', 'connection']) {
  await check(`${runtime.version}:${contract}`, [`scripts/${contract}-contract.mjs`], runtime)
}
report.buildStamp = JSON.parse(await readFile(path.join(root, 'output/build/stamp.json'), 'utf8'))
report.libTreeDigest = fileTreeDigest(await installedFileManifest(path.join(root, 'lib')))
report.status = 'passed'
report.completedAt = new Date().toISOString()
await save()
console.log(`Candidate checks passed: ${Object.keys(report.checks).length} checks; ${reportFile}`)
