import CONFIG from '../config.js';
import { getAccessToken } from '../utils/auth.js';

const ENDPOINTS = {
  LOGIN: `${CONFIG.BASE_URL}/login`,
  REGISTER: `${CONFIG.BASE_URL}/register`,
  GET_ALL_STORIES: `${CONFIG.BASE_URL}/stories`,
  GET_DETAIL_STORY: (id) => `${CONFIG.BASE_URL}/stories/${id}`, 
  ADD_STORY: `${CONFIG.BASE_URL}/stories`,
  SUBSCRIBE: `${CONFIG.BASE_URL}/notifications/subscribe`,
  UNSUBSCRIBE: `${CONFIG.BASE_URL}/notifications/subscribe`,
};

async function requestJson(url, options = {}) {
  const res = await fetch(url, options);
  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');

  if (isJson) {
    try {
      const json = await res.json();
      return { ok: res.ok, status: res.status, data: json };
    } catch (err) {
      return { ok: res.ok, status: res.status, data: null, parseError: err };
    }
  }

  return { ok: res.ok, status: res.status, data: null };
}

export async function getLogin({ email, password }) {
  return requestJson(ENDPOINTS.LOGIN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
}

export async function getRegistered({ name, email, password }) {
  return requestJson(ENDPOINTS.REGISTER, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
}

export async function getAllStories() {
  return requestJson(ENDPOINTS.GET_ALL_STORIES, {
    method:'GET',
    headers: { Authorization: `Bearer ${getAccessToken()}` },
  });
}

export async function getDetailStory(id) {
  return requestJson(ENDPOINTS.GET_DETAIL_STORY(id), {
    method:'GET', 
    headers: { Authorization: `Bearer ${getAccessToken()}` },
  });
}

export async function addStory(formData) {
  const token = getAccessToken();
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  const res = await fetch(ENDPOINTS.ADD_STORY, {
    method: 'POST',
    headers,
    body: formData,
  });

  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await res.json().catch(() => null) : null;

  return { ok: res.ok, status: res.status, data };
}

export async function subscribePushNotification(subscription) {
  const accessToken = getAccessToken();
  const data = {
    endpoint: subscription.endpoint,
    keys: {
      p256dh: subscription.keys?.p256dh,
      auth: subscription.keys?.auth,
    },
  };

  const fetchResponse = await fetch(ENDPOINTS.SUBSCRIBE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
    },
    body: JSON.stringify(data),
  });

  const json = await fetchResponse.json();
  return { ...json, ok: fetchResponse.ok };
}

export async function unsubscribePushNotification(endpoint) {
  const accessToken = getAccessToken();
  const res = await fetch(ENDPOINTS.UNSUBSCRIBE, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ endpoint }),
  });

  const data = await res.json();
  return { ...data, ok: res.ok };
}
