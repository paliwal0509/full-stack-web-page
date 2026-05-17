const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const getToken = () => localStorage.getItem('ttm_token');
const setToken = (token) => localStorage.setItem('ttm_token', token);
const removeToken = () => localStorage.removeItem('ttm_token');

const authFetch = async (path, options = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });
  const data = await res.json();
  if (!res.ok) throw data;
  return data;
};

const login = async (payload) => {
  const data = await authFetch('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) });
  setToken(data.token);
  return data;
};

const signup = async (payload) => {
  const data = await authFetch('/api/auth/signup', { method: 'POST', body: JSON.stringify(payload) });
  setToken(data.token);
  return data;
};

const logout = () => removeToken();

export { API_URL, getToken, login, signup, logout, authFetch };
