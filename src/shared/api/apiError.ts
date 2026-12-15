import type { ErrorCodeEnumKey } from './generated/types/ErrorCodeEnum';
import type { ErrorEnvelope } from './generated/types/ErrorEnvelope';
import type { ErrorItem } from './generated/types/ErrorItem';
import { ResponseError } from './generated/.kubb/client';

/**
 * The backend's error body when `e` is a rejected API call, else undefined (no connection, a
 * timeout, or a bug). Every 4xx / 5xx should have the shape
 * `{ status, code, detail, errors, request_id }`, plus `meta` when the server sent ids (e.g.
 * `connection_id` with already_connected): branch on `code`, show `detail`, and put `errors`
 * under the matching form fields.
 *
 * Never throws: a body that is missing, not JSON, or missing fields (a proxy's error page, say)
 * still comes back as a full envelope, with `detail` empty so callers fall back to their own text.
 */
export function apiError(e: unknown): ErrorEnvelope | undefined {
  if (!ResponseError.is(e)) return undefined;
  const data: Partial<Record<keyof ErrorEnvelope, unknown>> =
    typeof e.data === 'object' && e.data !== null ? e.data : {};
  return {
    status: typeof data.status === 'number' ? data.status : e.status,
    code: typeof data.code === 'string' ? (data.code as ErrorCodeEnumKey) : 'client_error',
    detail: typeof data.detail === 'string' ? data.detail.trim() : '',
    errors: Array.isArray(data.errors) ? data.errors.filter(isErrorItem) : [],
    request_id: typeof data.request_id === 'string' ? data.request_id : '',
    ...(isRecord(data.meta) ? { meta: data.meta } : {}),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isErrorItem(item: unknown): item is ErrorItem {
  return (
    typeof item === 'object' &&
    item !== null &&
    typeof (item as ErrorItem).message === 'string' &&
    typeof (item as ErrorItem).code === 'string'
  );
}
