import type { WorkspaceIdentity } from '../types.js'

const windowsDrivePattern = /^([a-zA-Z]):[\\/](.*)$/
const wslMountPattern = /^\/mnt\/([a-zA-Z])(?:\/(.*))?$/

export interface WindowsProbeOptions {
  platform?: NodeJS.Platform
  env?: NodeJS.ProcessEnv
}

/** Convert a Windows path to a WSL mount path without shelling out. */
export function windowsPathToWsl(input: string): string | undefined {
  const match = windowsDrivePattern.exec(input.trim())
  if (!match) return undefined
  const drive = match[1]?.toLowerCase()
  const rest = (match[2] ?? '').replace(/\\/g, '/').replace(/\/+/g, '/')
  return `/mnt/${drive}/${rest}`.replace(/\/$/, '')
}

/** Convert a WSL /mnt/<drive> path to a canonical Windows path. */
export function wslPathToWindows(input: string): string | undefined {
  const match = wslMountPattern.exec(input.trim())
  if (!match) return undefined
  const drive = match[1]?.toUpperCase()
  const rest = (match[2] ?? '').replace(/\//g, '\\').replace(/\\+/g, '\\')
  return rest ? `${drive}:\\${rest}` : `${drive}:\\`
}

export function isWslEnvironment(options: WindowsProbeOptions = {}): boolean {
  const platform = options.platform ?? process.platform
  const env = options.env ?? process.env
  return platform === 'linux' && Boolean(env.WSL_DISTRO_NAME || env.WSL_INTEROP)
}

export function probeWindowsInterop(options: WindowsProbeOptions = {}): WorkspaceIdentity['windowsInterop'] {
  const platform = options.platform ?? process.platform
  const env = options.env ?? process.env
  if (env.DSH_DEEPCANARY_WINDOWS_INTEROP === '0') return 'unavailable'
  if (platform === 'win32') return 'available'
  if (isWslEnvironment({ platform, env })) return env.WSL_INTEROP ? 'available' : 'unknown'
  return 'unavailable'
}

export function getWorkspaceIdentity(cwd = process.cwd(), options: WindowsProbeOptions = {}): WorkspaceIdentity {
  const platformValue = options.platform ?? process.platform
  const env = options.env ?? process.env
  const platform: WorkspaceIdentity['platform'] = platformValue === 'win32'
    ? 'windows'
    : isWslEnvironment({ platform: platformValue, env })
      ? 'wsl'
      : 'other'
  const hostPath = platform === 'windows' ? cwd : wslPathToWindows(cwd)
  const wslPath = platform === 'wsl' ? cwd : windowsPathToWsl(cwd)
  const canonicalId = (hostPath ?? wslPath ?? cwd).replace(/\\/g, '/').toLowerCase()
  return {
    canonicalId,
    ...(hostPath ? { hostPath } : {}),
    ...(wslPath ? { wslPath } : {}),
    platform,
    windowsInterop: probeWindowsInterop({ platform: platformValue, env }),
    nativeToast: 'unavailable',
  }
}
