// Change the site name shown in the UI here (left generic on purpose)
const SITE_NAME = 'Blog Platform';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const day = d => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const session = { get token() { return localStorage.getItem('t') }, get user() { return JSON.parse(localStorage.getItem('u') || 'null') },
  set(t, u) { localStorage.setItem('t', t); localStorage.setItem('u', JSON.stringify(u)) }, clear() { localStorage.removeItem('t'); localStorage.removeItem('u') } };
async function api(path, method = 'GET', body) {
  const r = await fetch('/api' + path, { method, headers: { 'Content-Type': 'application/json', ...(session.token && { Authorization: 'Bearer ' + session.token }) }, body: body && JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.message || 'Something went wrong');
  return d;
}
function toast(m) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2600) }
document.title = SITE_NAME;
