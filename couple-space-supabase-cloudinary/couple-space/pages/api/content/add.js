// Insert record into Supabase after client uploads to Cloudinary.
import { createClient } from '@supabase/supabase-js';
const serverSupabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { section, title, date, url, public_id, mediaType } = req.body || {};
    if (!section || !url || !mediaType) return res.status(400).json({ error: 'section, url, mediaType required' });
    if (section === 'timeline') {
      if (!title || !date) return res.status(400).json({ error: 'timeline requires title & date' });
      const { error } = await serverSupabase.from('timeline').insert([{ title, date, media_type: mediaType, url, public_id }]);
      if (error) throw error;
    } else if (section === 'gallery') {
      const { error } = await serverSupabase.from('gallery').insert([{ media_type: mediaType, url, public_id }]);
      if (error) throw error;
    } else return res.status(400).json({ error: 'invalid section' });
    res.status(200).json({ ok: true });
  } catch (e) { res.status(500).json({ error: 'add failed', detail: e.message }); }
}
