import type { QuietHours } from '../types.js'

/** Validate an IANA time zone identifier. Empty string selects the host local time zone. */
export function isValidTimeZone(timeZone: string): boolean {
  if (timeZone === '') return true
  try {
    new Intl.DateTimeFormat('en-GB', { timeZone }).format(0)
    return true
  } catch {
    return false
  }
}

/** Format a timestamp as 24-hour HH:MM in the specified IANA time zone or host local time. */
export function formatClockInTimeZone(timestamp: number, timeZone?: string): string {
  const safeZone = timeZone && isValidTimeZone(timeZone) ? timeZone : undefined
  const formatted = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    ...(safeZone === undefined ? {} : { timeZone: safeZone }),
  }).format(timestamp)
  // Guard rare ICU edge cases where midnight formats as 24:00.
  return formatted.startsWith('24:') ? `00:${formatted.slice(3)}` : formatted
}

/** Determine whether a timestamp falls inside the configured quiet hours window. */
export function isQuietHoursAt(quietHours: QuietHours, timestamp: number): boolean {
  if (!quietHours.enabled) return false
  const time = formatClockInTimeZone(timestamp, quietHours.timeZone)
  const { start, end } = quietHours
  // Equal start and end describe an all-day quiet window while enabled is true.
  if (start === end) return true
  return start < end ? time >= start && time < end : time >= start || time < end
}
