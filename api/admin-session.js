import { isAdmin } from './admin-auth.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  if (!await isAdmin(req)) return res.status(403).json({ error: 'Administrator access required' });
  return res.status(200).json({ ok: true });
}
