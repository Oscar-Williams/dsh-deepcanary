import Schema from '@deepseek-ai/schemastery';
import type { Volatile } from '@deepseek-ai/cordis';
import type { DeepCanaryConfig, QuietHours, WebhookConfig, WorkspacePolicyOverride } from './types.js';
export interface DeepCanaryConfigInput extends Partial<Omit<DeepCanaryConfig, 'quietHours' | 'webhook' | 'workspacePolicies'>> {
    quietHours?: Partial<QuietHours>;
    webhook?: Partial<WebhookConfig>;
    workspacePolicies?: Record<string, WorkspacePolicyOverride>;
}
/** Loader-resolved live fields; standalone callers may still supply plain inputs. */
export type DeepCanaryRuntimeConfig = {
    [K in keyof DeepCanaryConfig]: K extends 'stateDir' ? string : Volatile<DeepCanaryConfig[K]>;
};
/** Sanitize a workspace basename or user alias so full paths and secrets never enter metadata. */
export declare function sanitizeWorkspaceLabel(value: string | undefined): string | undefined;
/** Return an origin-only masked display target (never exposing secret path tokens or query strings). */
export declare function maskWebhookTarget(value: string): string | undefined;
/** Allow public HTTPS endpoints globally and explicit loopback HTTP/HTTPS endpoints for local verification. */
export declare function validateWebhookUrl(value: string): string;
export declare const Config: Schema<Schemastery.ObjectS<NoInfer<{
    stateDir: Schema<string, string, "defined">;
    notificationLevel: Schema<"C1" | "C2" | "C3", "C1" | "C2" | "C3", "volatile-defined">;
    openOnCritical: Schema<boolean, boolean, "volatile-defined">;
    soundEnabled: Schema<boolean, boolean, "volatile-defined">;
    tabTitleBadge: Schema<boolean, boolean, "volatile-defined">;
    maxInterruptsPerHour: Schema<number, number, "volatile-defined">;
    dedupeWindowMinutes: Schema<number, number, "volatile-defined">;
    bundleWindowSeconds: Schema<number, number, "volatile-defined">;
    longRunThresholdMinutes: Schema<number, number, "volatile-defined">;
    milestoneCompletionMinutes: Schema<number, number, "volatile-defined">;
    subagentPressure: Schema<"relaxed" | "standard" | "strict", "relaxed" | "standard" | "strict", "volatile-defined">;
    quietHours: Schema<NoInfer<Schemastery.ObjectS<NoInfer<{
        enabled: Schema<boolean, boolean, "defined">;
        start: Schema<string, string, "defined">;
        end: Schema<string, string, "defined">;
        timeZone: Schema<string, string, "defined">;
    }>>>, NoInfer<Schemastery.ObjectT<NoInfer<{
        enabled: Schema<boolean, boolean, "defined">;
        start: Schema<string, string, "defined">;
        end: Schema<string, string, "defined">;
        timeZone: Schema<string, string, "defined">;
    }>>>, "volatile-defined">;
    webhook: Schema<NoInfer<Schemastery.ObjectS<NoInfer<{
        enabled: Schema<boolean, boolean, "defined">;
        url: Schema<string, string, "defined">;
        format: Schema<"generic" | "feishu" | "dingtalk" | "wecom" | "bark" | "ntfy" | "slack" | "discord" | "telegram" | "pushover", "generic" | "feishu" | "dingtalk" | "wecom" | "bark" | "ntfy" | "slack" | "discord" | "telegram" | "pushover", "defined">;
        secret: Schema<string, string, "defined">;
        escalationDelayMinutes: Schema<number, number, "defined">;
        secondEscalationMinutes: Schema<number, number, "defined">;
        levels: Schema<"C3" | "C2+", "C3" | "C2+", "defined">;
        includeWorkspaceLabel: Schema<boolean, boolean, "defined">;
    }>>>, NoInfer<Schemastery.ObjectT<NoInfer<{
        enabled: Schema<boolean, boolean, "defined">;
        url: Schema<string, string, "defined">;
        format: Schema<"generic" | "feishu" | "dingtalk" | "wecom" | "bark" | "ntfy" | "slack" | "discord" | "telegram" | "pushover", "generic" | "feishu" | "dingtalk" | "wecom" | "bark" | "ntfy" | "slack" | "discord" | "telegram" | "pushover", "defined">;
        secret: Schema<string, string, "defined">;
        escalationDelayMinutes: Schema<number, number, "defined">;
        secondEscalationMinutes: Schema<number, number, "defined">;
        levels: Schema<"C3" | "C2+", "C3" | "C2+", "defined">;
        includeWorkspaceLabel: Schema<boolean, boolean, "defined">;
    }>>>, "volatile-defined">;
    workspacePolicies: Schema<NoInfer<import("@deepseek-ai/cosmokit").Dict<{
        alias?: string | null;
        mode?: "normal" | "priority" | "quiet" | null;
    } & import("@deepseek-ai/cosmokit").Dict, string>>, NoInfer<import("@deepseek-ai/cosmokit").Dict<Schemastery.ObjectT<NoInfer<{
        alias: Schema<string, string, "plain">;
        mode: Schema<"normal" | "priority" | "quiet", "normal" | "priority" | "quiet", "plain">;
    }>>, string>>, "volatile-defined">;
    privacySafeSummary: Schema<boolean, boolean, "volatile-defined">;
    healthPollSeconds: Schema<number, number, "volatile-defined">;
    maxInboxItems: Schema<number, number, "volatile-defined">;
}>>, Schemastery.ObjectT<NoInfer<{
    stateDir: Schema<string, string, "defined">;
    notificationLevel: Schema<"C1" | "C2" | "C3", "C1" | "C2" | "C3", "volatile-defined">;
    openOnCritical: Schema<boolean, boolean, "volatile-defined">;
    soundEnabled: Schema<boolean, boolean, "volatile-defined">;
    tabTitleBadge: Schema<boolean, boolean, "volatile-defined">;
    maxInterruptsPerHour: Schema<number, number, "volatile-defined">;
    dedupeWindowMinutes: Schema<number, number, "volatile-defined">;
    bundleWindowSeconds: Schema<number, number, "volatile-defined">;
    longRunThresholdMinutes: Schema<number, number, "volatile-defined">;
    milestoneCompletionMinutes: Schema<number, number, "volatile-defined">;
    subagentPressure: Schema<"relaxed" | "standard" | "strict", "relaxed" | "standard" | "strict", "volatile-defined">;
    quietHours: Schema<NoInfer<Schemastery.ObjectS<NoInfer<{
        enabled: Schema<boolean, boolean, "defined">;
        start: Schema<string, string, "defined">;
        end: Schema<string, string, "defined">;
        timeZone: Schema<string, string, "defined">;
    }>>>, NoInfer<Schemastery.ObjectT<NoInfer<{
        enabled: Schema<boolean, boolean, "defined">;
        start: Schema<string, string, "defined">;
        end: Schema<string, string, "defined">;
        timeZone: Schema<string, string, "defined">;
    }>>>, "volatile-defined">;
    webhook: Schema<NoInfer<Schemastery.ObjectS<NoInfer<{
        enabled: Schema<boolean, boolean, "defined">;
        url: Schema<string, string, "defined">;
        format: Schema<"generic" | "feishu" | "dingtalk" | "wecom" | "bark" | "ntfy" | "slack" | "discord" | "telegram" | "pushover", "generic" | "feishu" | "dingtalk" | "wecom" | "bark" | "ntfy" | "slack" | "discord" | "telegram" | "pushover", "defined">;
        secret: Schema<string, string, "defined">;
        escalationDelayMinutes: Schema<number, number, "defined">;
        secondEscalationMinutes: Schema<number, number, "defined">;
        levels: Schema<"C3" | "C2+", "C3" | "C2+", "defined">;
        includeWorkspaceLabel: Schema<boolean, boolean, "defined">;
    }>>>, NoInfer<Schemastery.ObjectT<NoInfer<{
        enabled: Schema<boolean, boolean, "defined">;
        url: Schema<string, string, "defined">;
        format: Schema<"generic" | "feishu" | "dingtalk" | "wecom" | "bark" | "ntfy" | "slack" | "discord" | "telegram" | "pushover", "generic" | "feishu" | "dingtalk" | "wecom" | "bark" | "ntfy" | "slack" | "discord" | "telegram" | "pushover", "defined">;
        secret: Schema<string, string, "defined">;
        escalationDelayMinutes: Schema<number, number, "defined">;
        secondEscalationMinutes: Schema<number, number, "defined">;
        levels: Schema<"C3" | "C2+", "C3" | "C2+", "defined">;
        includeWorkspaceLabel: Schema<boolean, boolean, "defined">;
    }>>>, "volatile-defined">;
    workspacePolicies: Schema<NoInfer<import("@deepseek-ai/cosmokit").Dict<{
        alias?: string | null;
        mode?: "normal" | "priority" | "quiet" | null;
    } & import("@deepseek-ai/cosmokit").Dict, string>>, NoInfer<import("@deepseek-ai/cosmokit").Dict<Schemastery.ObjectT<NoInfer<{
        alias: Schema<string, string, "plain">;
        mode: Schema<"normal" | "priority" | "quiet", "normal" | "priority" | "quiet", "plain">;
    }>>, string>>, "volatile-defined">;
    privacySafeSummary: Schema<boolean, boolean, "volatile-defined">;
    healthPollSeconds: Schema<number, number, "volatile-defined">;
    maxInboxItems: Schema<number, number, "volatile-defined">;
}>>, "plain">;
export declare function normalizeConfig(input: DeepCanaryConfigInput | DeepCanaryRuntimeConfig | undefined): DeepCanaryConfig;
/** Validate the browser settings surface without exposing stateDir or unknown keys. */
export declare function sanitizeConfigPatch(input: Record<string, unknown>): DeepCanaryConfigInput;
