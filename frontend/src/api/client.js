import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'rs_token';

const apiBaseUrl = import.meta.env.VITE_API_URL || '';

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
