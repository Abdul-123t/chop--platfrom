import { apiUrl } from './env';
import { friendlyMessage, OFFLINE_MESSAGE } from './errorMessage';

export interface ApiErrorDetail {
  path: string;
  message: string;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly details: ApiErrorDetail[] = []
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  form?: FormData;
  token?: string;
  signal?: AbortSignal;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, form, token, signal } = options;
  let response: Response;
  try {
    response = await fetch(apiUrl(path), {
      method,
      signal,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError(0, OFFLINE_MESSAGE);
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (data === null && import.meta.env.DEV && !import.meta.env.VITE_API_URL) {
    console.error(`[chop-api] Expected JSON from ${path}, but VITE_API_URL is empty (received ${response.headers.get('content-type') || response.status}). Set VITE_API_URL in .env.local.`);
  }

  if (!response.ok || !isRecord(data) || data.success !== true) {
    const details = isRecord(data) && Array.isArray(data.details) ? (data.details as ApiErrorDetail[]) : [];
    throw new ApiError(response.status, friendlyMessage(isRecord(data) ? data.message : null, details), details);
  }

  return data as T;
}
