import { Platform } from 'react-native';
import { storage, storageKeys } from './storage';

const defaultBase =
  Platform.OS === 'android' ? 'http://10.0.2.2:5000' : 'http://localhost:5000';

let runtimeBaseUrl = process.env.EXPO_PUBLIC_API_URL || defaultBase;

export function getApiBaseUrl() {
  return runtimeBaseUrl;
}

export function setApiBaseUrl(url) {
  runtimeBaseUrl = url?.trim() || defaultBase;
}

async function getToken() {
  return storage.getItem(storageKeys.token);
}

async function request(path, options = {}) {
  const token = await getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const response = await fetch(`${runtimeBaseUrl}${path}`, {
    ...options,
    headers,
  });

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401) {
      await storage.multiRemove([storageKeys.token, storageKeys.accountType]);
    }
    throw new Error(body?.message || response.statusText || 'Request failed');
  }

  return body;
}

export const registerUser = (email, password, accountType = 'personal', orgName = '') =>
  request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password, accountType, orgName }),
  });

export const loginUser = (email, password, accountType = 'personal') =>
  request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password, accountType }),
  });

export const loadUserProfile = () => request('/api/user/profile');
export const fetchActivities = () => request('/api/activity');
export const analyzePersonal = (payload) =>
  request('/api/analyze/personal', { method: 'POST', body: JSON.stringify(payload) });
export const fetchTrendingSolutions = (payload) =>
  request('/api/trending', { method: 'POST', body: JSON.stringify(payload) });
