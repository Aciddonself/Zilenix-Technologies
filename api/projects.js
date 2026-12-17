import supabase from './db-client.js';
import { isAdmin } from './admin-auth.js';

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

export default async function handler(req, res) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('visible', true)
        .order('sort_order', { ascending: true });
      if (error) throw error;
      const published = data.filter((project) => project.status?.toLowerCase() === 'published');
      return res.status(200).json(published);
    }

    if (!await isAdmin(req)) return res.status(401).json({ error: 'Sign in required' });

    if (req.method === 'POST') {
      const { data, error } = await supabase.from('projects').insert(req.body).select('*').single();
      if (error) throw error;
      return res.status(201).json(data);
    }

    if (req.method === 'PUT') {
      const { id, ...values } = req.body;
      const { data, error } = await supabase.from('projects').update(values).eq('id', id).select('*').single();
      if (error) throw error;
      return res.status(200).json(data);
    }

    if (req.method === 'DELETE') {
      const { error } = await supabase.from('projects').delete().eq('id', req.body.id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Projects API request failed.', error);
    return res.status(500).json({ error: 'Projects are temporarily unavailable.' });
  }
}
