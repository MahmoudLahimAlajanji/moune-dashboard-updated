import axios from 'axios';

const baseURL = (import.meta.env.VITE_API_BASE_URL ||
  'https://mouneh-backend-production.up.railway.app/api').replace(/\/$/, '');

export const publicApi = axios.create({ baseURL, timeout: 15000 });
export const axiosInstance = axios.create({ baseURL, timeout: 15000 });
const sessionKey = 'mouneh.dashboard.session';
for (const legacyKey of ['accessToken', 'refreshToken', 'role']) {
  localStorage.removeItem(legacyKey);
}
const listeners = new Set();
let session = readSession();
let refreshRequest;
let accountGeneration = 0;

function allowed(user) {
  return Number.isInteger(user?.id) && user.isActive === true &&
    ['ADMIN', 'GRANDMA'].includes(user.role);
}

function readSession() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(sessionKey));
    return allowed(saved?.user) && saved.accessToken && saved.refreshToken ? saved : null;
  } catch {
    return null;
  }
}

export function getSession() {
  return session;
}

export function subscribeSession(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function setSession(next) {
  session = next;
  if (next) sessionStorage.setItem(sessionKey, JSON.stringify(next));
  else sessionStorage.removeItem(sessionKey);
  listeners.forEach(listener => listener());
}

function sessionFrom(data, id) {
  if (!allowed(data?.user) || (id != null && id !== data.user.id)) {
    throw new Error('هذا الحساب لا يملك صلاحية الدخول إلى لوحة التحكم.');
  }
  if (!data.accessToken || !data.refreshToken) {
    throw new Error('استجابة تسجيل الدخول لا تحتوي على بيانات الجلسة.');
  }
  const { id: userId, role, fullName } = data.user;
  return { accessToken: data.accessToken, refreshToken: data.refreshToken,
    user: { id: userId, role, fullName, isActive: true } };
}

export async function signIn(credentials) {
  const { data } = await publicApi.post('/auth/login', credentials);
  const next = sessionFrom(data);
  accountGeneration += 1;
  setSession(next);
  return next.user;
}

export async function signOut() {
  const previous = session;
  accountGeneration += 1;
  setSession(null);
  if (!previous) return;
  await publicApi.post('/auth/logout', undefined, {
    headers: { Authorization: `Bearer ${previous.accessToken}` },
  });
}

function refresh(previous) {
  if (refreshRequest?.previous === previous) return refreshRequest.promise;
  const promise = publicApi.post('/auth/refresh', { refreshToken: previous.refreshToken })
    .then(({ data }) => {
      if (session !== previous) throw new Error('تغيّرت الجلسة.');
      const next = sessionFrom(data, previous.user.id);
      if (next.user.role !== previous.user.role) throw new Error('تغيّرت صلاحية الحساب.');
      setSession(next);
      return next;
    })
    .catch(error => {
      if (session === previous) setSession(null);
      throw error;
    })
    .finally(() => {
      if (refreshRequest?.previous === previous) refreshRequest = undefined;
    });
  refreshRequest = { previous, promise };
  return promise;
}

axiosInstance.interceptors.request.use(config => {
  if (!session) throw new Error('يرجى تسجيل الدخول.');
  if (config.retried && config.accountGeneration !== accountGeneration) throw new Error('تغيّرت الجلسة.');
  config.accountGeneration = accountGeneration;
  config.dashboardSession = session;
  config.headers.Authorization = `Bearer ${session.accessToken}`;
  return config;
});

axiosInstance.interceptors.response.use(response => {
  if (!session || response.config.accountGeneration !== accountGeneration) throw new Error('تغيّرت الجلسة.');
  return response;
}, async error => {
  const config = error.config;
  const previous = config?.dashboardSession;
  if (error.response?.status !== 401 || !previous || !session) throw error;
  if (config.accountGeneration !== accountGeneration) throw error;
  if (config.retried) {
    if (session === previous) setSession(null);
    throw error;
  }
  if (session === previous) await refresh(previous);
  return axiosInstance.request({ ...config, retried: true });
});

export async function verifySession() {
  const previous = session;
  if (!previous) return;
  try {
    const { data } = await axiosInstance.get('/users/me');
    if (!allowed(data) || data.id !== previous.user.id || data.role !== previous.user.role) {
      if (session?.user.id === previous.user.id) setSession(null);
    }
  } catch (error) {
    if (error.response?.status === 403 && session?.user.id === previous.user.id) setSession(null);
    else throw error;
  }
}

export function mediaUrl(value) {
  if (typeof value !== 'string' || !value) return undefined;
  try {
    const url = new URL(value, new URL(baseURL, window.location.origin).origin);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}
