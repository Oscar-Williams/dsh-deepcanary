import { API_BASE_PATH, ATTENTION_PROTOCOL_VERSION } from './protocol.js';
import { createEventStreamResponse } from './host/event-bus.js';
export { API_BASE_PATH };
const MAX_BODY_BYTES = 32_000;
const BODY_READ_TIMEOUT_MS = 2_000;
function json(status, value, headers = {}) {
    return new Response(JSON.stringify(value), {
        status,
        headers: {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': 'no-store',
            ...headers,
        },
    });
}
function etagFor(revision) {
    return `W/"dc-${revision}"`;
}
class InvalidBody extends Error {
    status;
    constructor(status) {
        super('invalid request body');
        this.status = status;
    }
}
async function body(request) {
    if (request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json')
        throw new InvalidBody(415);
    const declaredLength = Number(request.headers.get('content-length') ?? 0);
    if (declaredLength > MAX_BODY_BYTES)
        throw new InvalidBody(413);
    const reader = request.body?.getReader();
    if (!reader)
        throw new InvalidBody(400);
    const chunks = [];
    let size = 0;
    let timedOut = false;
    const timer = setTimeout(() => {
        timedOut = true;
        void reader.cancel().catch(() => undefined);
    }, BODY_READ_TIMEOUT_MS);
    timer.unref?.();
    try {
        for (;;) {
            const next = await reader.read();
            if (timedOut)
                throw new InvalidBody(408);
            if (next.done)
                break;
            size += next.value.byteLength;
            if (size > MAX_BODY_BYTES)
                throw new InvalidBody(413);
            chunks.push(next.value);
        }
    }
    catch (error) {
        if (timedOut)
            throw new InvalidBody(408);
        throw error;
    }
    finally {
        clearTimeout(timer);
        reader.releaseLock();
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
        bytes.set(chunk, offset);
        offset += chunk.byteLength;
    }
    const value = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    if (value === null || typeof value !== 'object' || Array.isArray(value))
        throw new InvalidBody(400);
    return value;
}
export function installWebRoutes(ctx, service) {
    const context = ctx;
    context.inject?.(['connection'], connectionCtx => {
        const registry = connectionCtx.connection?.fetch;
        if (!registry?.register)
            return;
        const register = (suffix, methods, handler) => {
            registry.register({
                path: `${API_BASE_PATH}/${suffix}`,
                methods,
                requestBody: methods.includes('POST') ? 'streaming' : 'buffered',
                fetch: async (request) => {
                    try {
                        return await handler(request);
                    }
                    catch (error) {
                        return json(error instanceof InvalidBody ? error.status : 400, {
                            error: `invalid ${suffix} request`,
                            schemaVersion: ATTENTION_PROTOCOL_VERSION,
                        });
                    }
                },
            });
        };
        register('state', ['GET'], async (request) => {
            const snapshot = service.snapshot();
            const etag = etagFor(snapshot.revision);
            if (request.headers.get('if-none-match') === etag) {
                return new Response(null, { status: 304, headers: { etag, 'cache-control': 'no-store' } });
            }
            return json(200, snapshot, { etag });
        });
        register('events', ['GET'], async (request) => {
            return createEventStreamResponse(service.events, service.status().revision, request.signal);
        });
        register('settings', ['GET'], async () => {
            const settings = service.settings();
            return json(200, settings, { etag: etagFor(service.status().revision) });
        });
        register('health', ['GET'], async () => {
            const status = service.status();
            return json(200, {
                ok: true,
                schemaVersion: ATTENTION_PROTOCOL_VERSION,
                revision: status.revision,
                plugin: status.plugin,
                sessions: status.sessions,
                tools: status.tools,
            });
        });
        register('action', ['POST'], async (request) => {
            const payload = await body(request);
            if (payload.schemaVersion !== ATTENTION_PROTOCOL_VERSION) {
                return json(409, {
                    error: 'client protocol changed; reload DeepCanary',
                    schemaVersion: ATTENTION_PROTOCOL_VERSION,
                });
            }
            const actionName = String(payload.action ?? '');
            if (!['notification-claim', 'notification-delivery', 'clear-activity'].includes(actionName)
                && !Number.isSafeInteger(payload.expectedRevision)) {
                return json(400, { error: 'expectedRevision is required', schemaVersion: ATTENTION_PROTOCOL_VERSION });
            }
            const receipt = await service.performAction(typeof payload.requestId === 'string' ? payload.requestId : '', typeof payload.id === 'string' ? payload.id : '', typeof payload.action === 'string' ? payload.action : '', payload);
            return json(receipt.status, receipt.body);
        });
        register('explain', ['GET'], async (request) => {
            const result = service.explain(new URL(request.url).searchParams.get('id') ?? '');
            return result === undefined
                ? json(404, { found: false, schemaVersion: ATTENTION_PROTOCOL_VERSION })
                : json(200, result);
        });
        register('dry-run', ['POST'], async (request) => {
            const payload = await body(request);
            return json(200, await service.dryRun(payload));
        });
        register('webhook/test', ['POST'], async (request) => {
            const payload = await body(request);
            const result = await service.testWebhook(payload, request.signal);
            return json(result.ok ? 200 : 400, { schemaVersion: ATTENTION_PROTOCOL_VERSION, ...result });
        });
    });
}
