import { getActiveRoute } from '../routes/url-parser.js';
import CONFIG from '../config.js';

const tokenKey = CONFIG.ACCESS_TOKEN_KEY;

export function getAccessToken() {
  try {
    const accessToken = localStorage.getItem(tokenKey);

    if (accessToken === 'null' || accessToken === 'undefined') {
      return null;
    }

    return accessToken;
  } catch (error) {
    console.error('getAccessToken: error:', error);
    return null;
  }
}

export function putAccessToken(token) {
  try {
    localStorage.setItem(tokenKey, token);
    console.log('Token tersimpan:', token);
    return true;
  } catch (e) {
    console.error('putAccessToken error', e);
    return false;
  }
} 

export function removeAccessToken() {
  try {
    localStorage.removeItem(tokenKey);
    return true;
  } catch (error) {
    console.error('getLogout: error:', error);
    return false;
  }
}

const unauthenticatedRoutesOnly = ['/login', '/register'];

export function checkUnauthenticatedRouteOnly(page) {
  const url = getActiveRoute();
  const isLogin = !!getAccessToken();

  if (unauthenticatedRoutesOnly.includes(url) && isLogin) {
    location.hash = '/';
    return null;
  }

  return page;
}

export function checkAuthenticatedRoute(page) {
  const isLogin = !!getAccessToken();

  if (!isLogin) {
    location.hash = '/login';
    return null;
  }

  return page;
}

export function getLogout() {
  removeAccessToken();
}
