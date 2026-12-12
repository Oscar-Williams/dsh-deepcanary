/**
 * Shared DSH 0.3.0-rc.1 session runtime helper for host contract scripts.
 * Mounts `@deepseek-ai/dsh-session-data-persisted` (in-memory without persistence backend)
 * and `@deepseek-ai/dsh-session-store`, and creates/disposes sessions via the 0.3.0 data API.
 */
export async function mountSessionRuntime(ctx, runtime) {
  const { default: PersistedSessionDataService } = await runtime.importPackage('@deepseek-ai/dsh-session-data-persisted')
  const { SessionStore } = await runtime.importPackage('@deepseek-ai/dsh-session-store')
  const fibers = []
  fibers.push(await ctx.plugin(PersistedSessionDataService))
  fibers.push(await ctx.plugin(SessionStore))
  return fibers
}

export async function createContractSession(ctx, id, options = {}) {
  const data = await ctx.sessionData.create(id, options)
  const session = ctx.sessions.prepare(data, { mode: 'create' })
  await data.flush()
  const leave = ctx.sessions.enter(session)
  ctx.sessions.announce(session)
  let disposed = false
  return {
    session,
    data,
    dispose: async () => {
      if (disposed) return
      disposed = true
      leave()
      await data.close?.()
    },
  }
}
