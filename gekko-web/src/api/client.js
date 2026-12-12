import { API_BASE_URL } from '../utils/siteConfig';

export class ApiError extends Error {
  constructor(message, { status = 0, code = null, details = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

let pendingRefreshPromise = null;

function buildUrl(path, query) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const base = `${API_BASE_URL}${normalizedPath}`;
  if (!query) return base;

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  }
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

async function parseErrorBody(response) {
  try {
    const data = await response.json();
    const rawMsg = Array.isArray(data?.message)
      ? data.message.join('. ')
      : data?.message || data?.error || `Error HTTP ${response.status}`;
    return {
      message: String(rawMsg),
      code: data?.code || null,
      details: data,
    };
  } catch {
    return {
      message: `Error de comunicación con el servidor (HTTP ${response.status})`,
      code: null,
      details: null,
    };
  }
}

async function refreshSessionOnce() {
  if (!pendingRefreshPromise) {
    pendingRefreshPromise = fetch(buildUrl('/auth/refresh'), {
      method: 'POST',
      credentials: 'include',
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        pendingRefreshPromise = null;
      });
  }
  return pendingRefreshPromise;
}

/**
 * Cliente HTTP central para `gekko-back`.
 * - Siempre envía cookies `HttpOnly` (`credentials: 'include'`).
 * - Ante `401` (excepto en `/auth/login` o `/auth/refresh`), intenta rotar el refresh
 *   token una sola vez (single-flight) y reintenta la petición original.
 */
export async function apiFetch(
  path,
  {
    method = 'GET',
    body,
    query,
    headers = {},
    skipRefresh = false,
    signal,
  } = {},
) {
  const url = buildUrl(path, query);
  const isJsonBody = body !== undefined && !(body instanceof Blob) && !(body instanceof ArrayBuffer);
  const requestHeaders = {
    Accept: 'application/json',
    ...(isJsonBody ? { 'Content-Type': 'application/json' } : {}),
    ...headers,
  };

  const execute = () =>
    fetch(url, {
      method,
      credentials: 'include',
      headers: requestHeaders,
      body: isJsonBody ? JSON.stringify(body) : body,
      signal,
    });

  let response;
  try {
    response = await execute();
  } catch {
    throw new ApiError(
      'No se pudo conectar con el servidor de Gekko. Verificá que gekko-back esté encendido.',
      { status: 0, code: 'NETWORK_ERROR' },
    );
  }

  const isAuthEndpoint =
    path.startsWith('/auth/login') || path.startsWith('/auth/refresh');

  if (response.status === 401 && !skipRefresh && !isAuthEndpoint) {
    const refreshed = await refreshSessionOnce();
    if (refreshed) {
      response = await execute();
    }
  }

  if (!response.ok) {
    const parsed = await parseErrorBody(response);
    throw new ApiError(parsed.message, {
      status: response.status,
      code: parsed.code,
      details: parsed.details,
    });
  }

  if (response.status === 204) return null;

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return response.json();
  }
  return response.text();
}

export async function uploadBinaryDocument(file, { tipo, socioId }) {
  const arrayBuffer = await file.arrayBuffer();
  return apiFetch('/documents/upload', {
    method: 'POST',
    query: {
      tipo,
      ...(socioId ? { socioId } : {}),
    },
    body: arrayBuffer,
    headers: {
      'Content-Type': file.type || 'application/octet-stream',
      'x-document-type': tipo,
      'x-filename': file.name,
      ...(socioId ? { 'x-socio-id': socioId } : {}),
    },
  });
}
