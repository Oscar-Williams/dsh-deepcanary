import { describe, expect, it } from 'vitest'
import { Config, normalizeConfig, sanitizeConfigPatch } from '../src/config.js'

describe('DeepCanary settings boundary', () => {
  it('accepts the public settings surface and never accepts stateDir', () => {
    expect(sanitizeConfigPatch({
      notificationLevel: 'C1',
      openOnCritical: true,
      maxInterruptsPerHour: 0,
      quietHours: { enabled: true, start: '23:00', end: '07:00' },
      webhook: { enabled: true, url: 'https://hooks.example.com/canary', format: 'feishu', escalationDelayMinutes: 5, levels: 'C3' },
    })).toEqual({
      notificationLevel: 'C1',
      openOnCritical: true,
      maxInterruptsPerHour: 0,
      quietHours: { enabled: true, start: '23:00', end: '07:00' },
      webhook: { enabled: true, url: 'https://hooks.example.com/canary', format: 'feishu', escalationDelayMinutes: 5, levels: 'C3' },
    })
    expect(() => sanitizeConfigPatch({ stateDir: 'C:\\secrets' })).toThrow(/unsupported setting/)
    expect(() => sanitizeConfigPatch({ supervisorMode: 'experimental' })).toThrow(/unsupported setting/)
  })

  it('rejects invalid ranges and preserves defaults for partial config', () => {
    expect(() => sanitizeConfigPatch({ maxInterruptsPerHour: 11 })).toThrow(/between 0 and 10/)
    expect(() => sanitizeConfigPatch({ quietHours: { start: '25:00' } })).toThrow(/HH:MM/)
    expect(normalizeConfig({ quietHours: { enabled: true } }).quietHours).toEqual({ enabled: true, start: '22:00', end: '08:00', timeZone: '' })
    expect(normalizeConfig({}).webhook).toEqual({
      enabled: false,
      url: '',
      format: 'generic',
      secret: '',
      escalationDelayMinutes: 3,
      levels: 'C3',
    })
    expect(() => sanitizeConfigPatch({ webhook: { url: 'ftp://invalid.example.com' } })).toThrow(/http/i)
    expect(() => sanitizeConfigPatch({ webhook: { format: 'unknown' as never } })).toThrow(/webhook\.format/)
    expect(() => Config({ quietHours: { enabled: true, start: '22:00', end: '08:00', timeZone: 'Missing/Zone' } })).toThrow()
    expect(() => Config({ quietHours: { enabled: true, start: '25:00', end: '08:00', timeZone: 'Asia/Shanghai' } })).toThrow()
    expect(sanitizeConfigPatch({ quietHours: { timeZone: 'Asia/Shanghai' } })).toEqual({ quietHours: { timeZone: 'Asia/Shanghai' } })
    expect(normalizeConfig({ maxInboxItems: 5_000 }).maxInboxItems).toBe(500)
  })
})
