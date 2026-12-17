import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const tables = ['services', 'industries', 'faqs', 'counters', 'testimonials', 'projects', 'knowledge_base'];
    const results = await Promise.all(tables.map((table) => supabase.from(table).select('*').order('sort_order', { ascending: true })));
    for (const result of results) if (result.error) throw result.error;
    const published = (rows) => rows.filter((row) => row.visible !== false);
    const [services, industries, faqs, counters, testimonials, projects, knowledge] = results.map((result) => published(result.data));
    return res.status(200).json({ services, industries, faqs, counters, testimonials, projects, knowledge });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
