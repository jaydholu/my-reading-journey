import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

// Render's free tier spins the API down after ~15 min of inactivity and a cold
// start can take a minute or more. Give requests enough time instead of
// hanging forever (no timeout) or failing too early.
const REQUEST_TIMEOUT_MS = 90000;

// ── Token storage ───────────────────────────────────────────────────────────
// "Remember me" -> localStorage (survives browser restarts).
// Otherwise    -> sessionStorage (cleared when the tab/browser is closed).
// Access + refresh tokens always live together in the same storage.

const ACCESS_KEY = 'access_token';
const REFRESH_KEY = 'refresh_token';

const safeGet = (storage, key) => {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
};

export const tokenStore = {
  getAccess: () => safeGet(localStorage, ACCESS_KEY) || safeGet(sessionStorage, ACCESS_KEY),
  getRefresh: () => safeGet(localStorage, REFRESH_KEY) || safeGet(sessionStorage, REFRESH_KEY),

  hasSession: () => Boolean(tokenStore.getAccess() || tokenStore.getRefresh()),

  /** Save tokens. `remember` picks the storage; when omitted, keep whichever is already in use. */
  set: ({ access_token, refresh_token }, remember) => {
    const useLocal =
      remember !== undefined ? remember : safeGet(localStorage, REFRESH_KEY) !== null || safeGet(localStorage, ACCESS_KEY) !== null;
    const target = useLocal ? localStorage : sessionStorage;
    const other = useLocal ? sessionStorage : localStorage;

    try {
      if (access_token) target.setItem(ACCESS_KEY, access_token);
      if (refresh_token) target.setItem(REFRESH_KEY, refresh_token);
      // Make sure stale copies don't linger in the other storage
      other.removeItem(ACCESS_KEY);
      other.removeItem(REFRESH_KEY);
    } catch {
      /* storage unavailable (private mode etc.) */
    }
  },

  clear: () => {
    try {
      [localStorage, sessionStorage].forEach((s) => {
        s.removeItem(ACCESS_KEY);
        s.removeItem(REFRESH_KEY);
      });
    } catch {
      /* ignore */
    }
  },
};

// ── Axios instance ──────────────────────────────────────────────────────────

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: REQUEST_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = tokenStore.getAccess();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Only one refresh request at a time; concurrent 401s wait for the same one.
let refreshPromise = null;

const refreshAccessToken = () => {
  if (!refreshPromise) {
    const refresh_token = tokenStore.getRefresh();

    // Use plain axios (not `api`) so this call doesn't go through the interceptors.
    refreshPromise = axios
      .post(
        `${API_URL}/auth/refresh`,
        { refresh_token },
        { withCredentials: true, timeout: REQUEST_TIMEOUT_MS }
      )
      .then((res) => {
        tokenStore.set(res.data); // keeps the existing storage choice
        return res.data.access_token;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

// Endpoints where a 401 is a real answer, not an "expired token" signal.
const NO_REFRESH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    const isAuthEndpoint = NO_REFRESH_PATHS.some((p) => originalRequest?.url?.includes(p));

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthEndpoint &&
      tokenStore.hasSession()
    ) {
      originalRequest._retry = true;

      try {
        const newAccessToken = await refreshAccessToken();
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Only log the user out if the server explicitly rejected the refresh
        // token. Network errors / cold-start timeouts must not wipe the session.
        const status = refreshError.response?.status;
        if (status === 401 || status === 403 || status === 404) {
          tokenStore.clear();
          window.dispatchEvent(new Event('auth:logout'));
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
