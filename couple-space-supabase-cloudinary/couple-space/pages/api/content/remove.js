// Delete Cloudinary file and DB record
import { v2 as cloudinary } from 'cloudinary';
import { createClient } from '@supabase/supabase-js';
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});
const serverSupabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { section, id, public_id, media_type } = req.body || {};
    if (!section || !id) return res.status(400).json({ error: 'section & id required' });
    if (public_id) {
      try { await cloudinary.uploader.destroy(public_id, { resource_type: media_type || 'image' }); }
      catch { try { await cloudinary.uploader.destroy(public_id, { resource_type: 'video' }); } catch {} }
    }
    if (section === 'timeline') {
      const { error } = await serverSupabase.from('timeline').delete().eq('id', id); if (error) throw error;
    } else if (section === 'gallery') {
      const { error } = await serverSupabase.from('gallery').delete().eq('id', id); if (error) throw error;
    } else return res.status(400).json({ error: 'invalid section' });
    res.status(200).json({ ok: true });
  } catch (e) { res.status(500).json({ error: 'remove failed', detail: e.message }); }
}
