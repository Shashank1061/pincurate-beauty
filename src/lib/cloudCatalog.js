const env = import.meta.env;
const SUPABASE_URL = (env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_KEY = env.VITE_SUPABASE_ANON_KEY || '';
const SESSION_KEY = 'pincurate_supabase_session_v1';

export const cloudCatalogConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);
export const getStoredSession = () => {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; }
};
const storeSession = (session) => localStorage.setItem(SESSION_KEY, JSON.stringify(session));
const clearSession = () => localStorage.removeItem(SESSION_KEY);

async function request(path, { method = 'GET', token, body, headers = {} } = {}) {
  if (!cloudCatalogConfigured) throw new Error('Cloud storage is not configured yet.');
  const response = await fetch(`${SUPABASE_URL}${path}`, {
    method,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${token || SUPABASE_KEY}`,
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!response.ok) throw new Error(data?.message || data?.error_description || data?.hint || data?.error || `Request failed (${response.status})`);
  return data;
}

export async function signIn(email, password) {
  const data = await request('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password } });
  storeSession(data);
  return data;
}
export function signOut() { clearSession(); }
export async function getProducts() {
  const rows = await request('/rest/v1/products?select=id,data,sort_order&order=sort_order.asc');
  return (rows || []).map((row) => row.data).filter(Boolean);
}
export async function saveProducts(products, session = getStoredSession()) {
  if (!session?.access_token) throw new Error('Please sign in again.');
  const rows = products.map((product, index) => ({ id: product.id, data: product, sort_order: index }));
  if (!rows.length) return;
  await request('/rest/v1/products?on_conflict=id', {
    method: 'POST', token: session.access_token, body: rows,
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
  });
}
export async function deleteProduct(id, session = getStoredSession()) {
  if (!session?.access_token) throw new Error('Please sign in again.');
  await request(`/rest/v1/products?id=eq.${encodeURIComponent(id)}`, {
    method: 'DELETE', token: session.access_token, headers: { Prefer: 'return=minimal' },
  });
}
export async function uploadProductImage(file, session = getStoredSession()) {
  if (!session?.access_token) throw new Error('Please sign in again.');
  const safeName = file.name.toLowerCase().replace(/[^a-z0-9.-]+/g, '-');
  const path = `${Date.now()}-${safeName}`;
  const response = await fetch(`${SUPABASE_URL}/storage/v1/object/product-images/${path}`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${session.access_token}`,
      'Content-Type': file.type || 'application/octet-stream',
      'x-upsert': 'false',
    },
    body: file,
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message || 'Image upload failed. Check the Storage bucket and policies.');
  }
  return `${SUPABASE_URL}/storage/v1/object/public/product-images/${path}`;
}
