import { describe, expect, it } from 'vitest'
import { recordToolResult, signalFromHostProbe, signalFromStall, signalFromStallRecovery, signalsFromSessionEvent, toolCallIdOf } from '../src/providers.js'
import type { ToolFailureState } from '../src/providers.js'

const session = { id: 'session-1', header: { cwd: 'C:\\work' } }
const facts = { toolFailures: 3, activeSubagents: 0, lastEventAt: 1_000, startedAt: 1_000 }

describe('runtime providers', () => {
  it('recognizes the public tool-result error flag without reading its content', () => {
    const message = { role: 'tool', isError: true, get content(): never { throw new Error('Result content must stay private') } }
    expect(signalsFromSessionEvent(session, { type: 'tool/result', data: { message } },
      { ...facts, sameToolFailures: 3, lastToolName: 'read_file' })).toMatchObject([{ kind: 'TOOL_FAILURE_LOOP' }])
  })

  it('resets a failure streak on public success and never merges unnamed failures', () => {
    const state: ToolFailureState = { toolFailures: 2, sameToolFailures: 2, lastFailedToolName: 'read_file' }
    recordToolResult(state, { message: { role: 'tool', isError: false }, error: { code: 'STALE' } }, 'read_file')
    expect(state).toEqual({ toolFailures: 0, sameToolFailures: 0 })
    for (let index = 0; index < 3; index += 1) recordToolResult(state, { message: { role: 'tool', isError: true } }, undefined)
    expect(state).toEqual({ toolFailures: 3, sameToolFailures: 1 })
  })

  it.each(['aborted', 'interrupted'])('retains %s as a stopped task rather than a completion', reason => {
    expect(signalsFromSessionEvent(session, {
      type: 'turn/end', seq: 5, time: 2_000, data: { reason: { kind: reason } },
    }, facts)).toMatchObject([{ kind: 'TASK_ABORTED', severityHint: 2 }])
  })

  it('keeps a fork-history closer quiet', () => {
    expect(signalsFromSessionEvent(session, {
      type: 'turn/end', seq: 5, time: 2_000, data: { reason: { kind: 'forked' } },
    }, facts)).toEqual([])
  })

  it('selects explicit user cancellation without reading failure text or treating other aborts as user actions', () => {
    const event = { type: 'turn/end', seq: 5, data: { reason: { kind: 'aborted', reason: { kind: 'user' } } } }
    expect(signalsFromSessionEvent(session, event, facts)).toMatchObject([{ kind: 'TASK_ABORTED', severityHint: 1, data: { userCancelled: true } }])
    for (const kind of ['parent', 'disposed', 'hook', 'legacy']) {
      const signals = signalsFromSessionEvent(session, { ...event, data: { reason: { kind: 'aborted', reason: { kind } } } }, facts)
      expect(signals).toMatchObject([{ kind: 'TASK_ABORTED', severityHint: 2 }])
      expect(signals[0]?.data.userCancelled).toBeUndefined()
    }
    expect(signalsFromSessionEvent(session, { ...event, data: { reason: { kind: 'error', failure: { code: 'ABORTED' } } } }, facts))
      .toMatchObject([{ kind: 'TASK_FAILED', severityHint: 2 }])
  })

  it('converts DSH turn and tool facts into stable signals', () => {
    expect(signalsFromSessionEvent(session, { type: 'turn/end', seq: 4, time: 2_000, data: { reason: 'blocked' } }, facts)[0]).toMatchObject({ kind: 'HUMAN_QUESTION_PENDING', source: 'session' })
    expect(signalsFromSessionEvent(session, { type: 'tool/result', seq: 5, time: 2_100, data: { error: { code: 'EFAIL' } } }, facts)[0]).toMatchObject({ kind: 'TOOL_FAILURE_LOOP', source: 'tool' })
  })

  it('only emits host failure when the probe is negative', () => {
    expect(signalFromHostProbe(true, 'ok')).toBeUndefined()
    expect(signalFromHostProbe(false, 'web host unavailable')).toMatchObject({ kind: 'HOST_UNREACHABLE', severityHint: 3 })
  })

  it('keeps a suspicious completion as one completion verdict', () => {
    const signals = signalsFromSessionEvent(session, {
      type: 'turn/end',
      seq: 6,
      time: 3_000,
      data: { reason: { kind: 'completed' }, unresolvedApproval: true },
    }, facts)
    expect(signals).toHaveLength(1)
    expect(signals[0]).toMatchObject({ kind: 'COMPLETION_SUSPICIOUS' })
  })

  it('distinguishes an authoritative human wait from a heuristic approval hint', () => {
    expect(signalsFromSessionEvent(session, {
      type: 'approval/asked',
      seq: 10,
      time: 3_100,
      data: { toolName: 'bash' },
    }, facts)[0]).toMatchObject({
      kind: 'HUMAN_APPROVAL_REQUIRED',
      severityHint: 3,
      evidence: [{ type: 'session-event', authority: 'runtime' }],
    })
    expect(signalsFromSessionEvent(session, {
      type: 'approval/decided',
      seq: 11,
      time: 3_200,
      data: { toolName: 'bash', outcome: 'allowed-once' },
    }, facts)).toEqual([])
    expect(signalsFromSessionEvent(session, {
      type: 'tool/call',
      seq: 12,
      time: 3_300,
      data: { name: 'permission-check' },
    }, facts)[0]).toMatchObject({ kind: 'HUMAN_APPROVAL_REQUIRED', severityHint: 2, evidence: [{ authority: 'heuristic' }] })
    expect(signalsFromSessionEvent(session, {
      type: 'tool/call',
      seq: 13,
      time: 3_400,
      data: { name: 'ask_user_question' },
    }, facts)[0]).toMatchObject({ kind: 'HUMAN_QUESTION_PENDING', severityHint: 2, evidence: [{ authority: 'heuristic' }] })
    // approval/asked with toolName=ask_user_question remains an authoritative approval, never misclassified as question.
    expect(signalsFromSessionEvent(session, {
      type: 'approval/asked',
      seq: 14,
      time: 3_500,
      data: { id: 'appr-1', toolName: 'ask_user_question' },
    }, facts)[0]).toMatchObject({ kind: 'HUMAN_APPROVAL_REQUIRED', severityHint: 3, evidence: [{ authority: 'runtime' }] })
    // Generic humanNeeded: true on an unrelated event must NEVER manufacture C3.
    expect(signalsFromSessionEvent(session, {
      type: 'custom/unrelated',
      seq: 15,
      time: 3_600,
      data: { humanNeeded: true, requiresApproval: true },
    }, facts)).toEqual([])
  })

  it('reads the Session v2 public tool identity without inspecting result content', () => {
    expect(toolCallIdOf({
      message: {
        role: 'user',
        source: { kind: 'tool', callId: 'session-v2-call' },
        content: [{ type: 'tool-result', toolCallId: 'session-v2-call', content: [{ text: 'private result' }] }],
      },
    })).toBe('session-v2-call')
    expect(toolCallIdOf({ message: { toolCallId: 'legacy-call' } })).toBe('legacy-call')
  })

  it('emits COMPACTION_OCCURRED only on successful compaction/end without elevating to CONTEXT_PRESSURE', () => {
    const startEvent = { type: 'compaction/start', time: 4_000, data: { compactionId: 'c1', turn: 1 } }
    const summaryEvent = { type: 'compaction/summary', time: 4_001, data: { compactionId: 'c1' } }
    const endEvent = { type: 'compaction/end', time: 4_002, data: { compactionId: 'c1', turn: 1 } }
    expect(signalsFromSessionEvent(session, startEvent, { ...facts, contextCompactions: 1 })).toEqual([])
    expect(signalsFromSessionEvent(session, summaryEvent, { ...facts, contextCompactions: 1 })).toEqual([])
    expect(signalsFromSessionEvent(session, endEvent, { ...facts, contextCompactions: 1, confirmedAutoCompaction: true })[0]).toMatchObject({ kind: 'COMPACTION_OCCURRED', severityHint: 1 })
    expect(signalsFromSessionEvent(session, endEvent, { ...facts, contextCompactions: 2, confirmedAutoCompaction: true })[0]).toMatchObject({ kind: 'COMPACTION_OCCURRED', severityHint: 1 })
    expect(signalFromStallRecovery(session).bundleKey).toBe('session-1:stall')
  })

  it('does not turn DSH ignorable events into attention signals', () => {
    expect(signalsFromSessionEvent(session, { type: 'turn/end', seq: 9, ignorable: true, data: { reason: 'blocked' } }, facts)).toEqual([])
  })

  it('uses the same-tool failure count when it is available', () => {
    const signals = signalsFromSessionEvent(session, {
      type: 'tool/result',
      seq: 7,
      time: 5_000,
      data: { error: { code: 'EFAIL' } },
    }, { ...facts, toolFailures: 9, sameToolFailures: 2, lastToolName: 'read' })
    expect(signals).toHaveLength(0)
    expect(signalsFromSessionEvent(session, {
      type: 'tool/result',
      seq: 8,
      time: 5_001,
      data: { error: { code: 'EFAIL' } },
    }, { ...facts, toolFailures: 9, sameToolFailures: 3, lastToolName: 'read' })[0]).toMatchObject({ kind: 'TOOL_FAILURE_LOOP' })
  })

  it('does not call an in-flight long tool stalled at the ordinary threshold', () => {
    expect(signalFromStall(session, {
      ...facts,
      lastMeaningfulAt: 1_000,
      activeToolCount: 1,
      toolClass: 'long-running',
      turnState: 'running',
    }, 300_000, 301_000)).toBeUndefined()
    expect(signalFromStall(session, {
      ...facts,
      lastMeaningfulAt: 1_000,
      activeToolCount: 1,
      toolClass: 'long-running',
      turnState: 'running',
    }, 300_000, 601_000)).toMatchObject({ kind: 'HOST_SUSPECTED_STALL', data: { activeToolCount: 1, toolClass: 'long-running' } })
  })

  it('does not treat noise or human waiting as a stall recovery/probe', () => {
    expect(signalFromStall(session, {
      ...facts,
      lastMeaningfulAt: 1_000,
      lastEventAt: 300_000,
      waitingForHuman: true,
      turnState: 'running',
    }, 300_000, 601_000)).toBeUndefined()
  })

  it('does not infer a stall when the runtime turn state is explicitly unknown', () => {
    expect(signalFromStall(session, {
      ...facts,
      lastMeaningfulAt: 1_000,
      turnState: 'unknown',
    }, 300_000, 601_000)).toBeUndefined()
  })
})
