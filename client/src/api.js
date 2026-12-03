const TOKEN_KEY = 'usinedata_token';

export const getToken = () => {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
};
export const setToken = (t) => {
  try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch { /* ignoré */ }
};

export async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers['Content-Type'] = 'application/json';
  const apiBaseUrl = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
  const res = await fetch(`${apiBaseUrl}/api${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Une erreur est survenue.');
  return data;
}

export const JOBS = { data: 'Data', test: 'Test logiciel', cyber: 'Cybersécurité' };
export const TECHS = { react: 'React', node: 'Node.js', express: 'Express' };
export const STATUS = { draft: 'Brouillon', review: 'En relecture', published: 'Publié' };

export const fmtDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
