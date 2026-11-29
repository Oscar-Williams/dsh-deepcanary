import type { QuietHours } from '../types.js';
/** Validate an IANA time zone identifier. Empty string selects the host local time zone. */
export declare function isValidTimeZone(timeZone: string): boolean;
/** Format a timestamp as 24-hour HH:MM in the specified IANA time zone or host local time. */
export declare function formatClockInTimeZone(timestamp: number, timeZone?: string): string;
/** Determine whether a timestamp falls inside the configured quiet hours window. */
export declare function isQuietHoursAt(quietHours: QuietHours, timestamp: number): boolean;
