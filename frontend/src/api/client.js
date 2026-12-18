import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'rs_token';

const apiBaseUrl = import.meta.env.VITE_API_URL || '';

export function hasBackendApi() {
  return Boolean(apiBaseUrl);
}

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function formatApiError(err) {
  if (!apiBaseUrl) {
    return 'The login service is not connected yet. Please continue as guest for now.';
  }
  if (err?.response?.data?.message) {
    return err.response.data.message;
  }
  if (err?.response?.status === 401) {
    return 'Your email or password did not match. Please check and try again.';
  }
  if (err?.response?.status === 409) {
    return 'An account with this email already exists. Try logging in instead.';
  }
  if (!err?.response) {
    return 'Could not reach the server right now. You can continue as guest.';
  }
  return 'Something went wrong while signing in. Please try again or continue as guest.';
}

export async function loginWithDemoAccount() {
  if (!apiBaseUrl) {
    throw new Error('NO_API_URL');
  }
  const res = await apiClient.post('/auth/demo');
  return res.data;
}

export async function loginWithEmail({ email, password }) {
  if (!apiBaseUrl) {
    throw new Error('NO_API_URL');
  }
  const res = await apiClient.post('/auth/login', { email, password });
  return res.data;
}

export async function registerWithEmail({ email, password }) {
  if (!apiBaseUrl) {
    throw new Error('NO_API_URL');
  }
  const res = await apiClient.post('/auth/register', { email, password });
  return res.data;
}

export async function fetchCurrentUser() {
  if (!apiBaseUrl) {
    return null;
  }
  const res = await apiClient.get('/auth/me');
  return res.data;
}

export async function fetchUserHistory() {
  if (!apiBaseUrl) {
    return [];
  }
  const res = await apiClient.get('/api/history');
  return res.data?.reports || [];
}

export async function fetchReportById(reportId) {
  if (!apiBaseUrl) {
    return null;
  }
  const res = await apiClient.get(`/api/reports/${encodeURIComponent(reportId)}`);
  return res.data?.report || null;
}

export async function extractDocumentViaApi(payload) {
  if (!apiBaseUrl) {
    throw new Error('NO_API_URL');
  }
  const res = await apiClient.post('/api/agent/extract', payload);
  return res.data;
}

export async function approveAgentAction(payload) {
  if (!apiBaseUrl) {
    throw new Error('NO_API_URL');
  }
  const res = await apiClient.post('/api/agent/approve', payload);
  return res.data;
}

export async function stopAgentRun(runId) {
  if (!apiBaseUrl || !runId) return null;
  const res = await apiClient.post(`/api/agent/stop/${encodeURIComponent(runId)}`);
  return res.data;
}

/**
 * Connects to POST /api/agent/run via fetch + ReadableStream and invokes onEvent({ event, data })
 * for every SSE event emitted by the ADK orchestrator.
 */
export async function streamAgentRun({
  section,
  language = 'en',
  goal,
  optInSave = false,
  documents = {},
  signal,
  onEvent,
}) {
  if (!apiBaseUrl) {
    throw new Error('NO_API_URL');
  }

  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${apiBaseUrl}/api/agent/run`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ section, language, goal, optInSave, documents }),
    signal,
  });

  if (!response.ok || !response.body) {
    throw new Error(`HTTP_${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split('\n\n');
    buffer = parts.pop() || '';

    for (const block of parts) {
      const lines = block.split('\n');
      const eventLine = lines.find((l) => l.startsWith('event: '));
      const dataLine = lines.find((l) => l.startsWith('data: '));
      if (!eventLine || !dataLine) continue;

      const eventName = eventLine.slice(7).trim();
      try {
        const data = JSON.parse(dataLine.slice(6));
        onEvent({ event: eventName, data });
      } catch {
        // ignore malformed chunk
      }
    }
  }
}
