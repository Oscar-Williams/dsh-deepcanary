import type { WorkspaceIdentity } from '../types.js';
export interface WindowsProbeOptions {
    platform?: NodeJS.Platform;
    env?: NodeJS.ProcessEnv;
}
/** Convert a Windows path to a WSL mount path without shelling out. */
export declare function windowsPathToWsl(input: string): string | undefined;
/** Convert a WSL /mnt/<drive> path to a canonical Windows path. */
export declare function wslPathToWindows(input: string): string | undefined;
export declare function isWslEnvironment(options?: WindowsProbeOptions): boolean;
export declare function probeWindowsInterop(options?: WindowsProbeOptions): WorkspaceIdentity['windowsInterop'];
export declare function getWorkspaceIdentity(cwd?: string, options?: WindowsProbeOptions): WorkspaceIdentity;
