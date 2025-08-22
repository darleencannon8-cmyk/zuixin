
import { useEffect, useState } from 'react';
import { supabaseClient } from '../lib/supabaseClient';

export default function Admin() {
  const [section, setSection] = useState('timeline');
  const [pwdOk, setPwdOk] = useState(false);
  const [pwd, setPwd] = useState('');

  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [uploading, setUploading] = useState(false);

  const [timeline, setTimeline] = useState([]);
  const [gallery, setGallery] = useState([]);

  useEffect(() => {
    if (typeof window !== 'undefined' && sessionStorage.getItem('visit_ok') === 'true') setPwdOk(true);
  }, []);

  const login = (e) => {
    e.preventDefault();
    const sitePwd = process.env.NEXT_PUBLIC_SITE_PASSWORD || 'love1314';
    if (pwd === sitePwd) { sessionStorage.setItem('visit_ok','true'); setPwdOk(true); }
    else alert('密码不正确');
  };

  async function loadData() {
    const { data: t } = await supabaseClient.from('timeline').select('*').order('date', { ascending: true });
    const { data: g } = await supabaseClient.from('gallery').select('*').order('created_at', { ascending: false });
    setTimeline(t || []); setGallery(g || []);
  }
  useEffect(() => { if (pwdOk) loadData(); }, [pwdOk]);

  const onFile = (e) => {
    const f = e.target.files?.[0];
    setFile(f || null);
    setPreview(f ? URL.createObjectURL(f) : '');
  };

  async function uploadToCloudinary(file) {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('upload_preset', process.env.NEXT_PUBLIC_UPLOAD_PRESET);
    const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/upload`, { method: 'POST', body: fd });
    if (!res.ok) throw new Error('Cloudinary 上传失败');
    return await res.json();
  }

  async function handleUpload() {
    if (!file) return alert('请选择文件');
    if (section === 'timeline' && (!title.trim() || !date.trim())) return alert('请填写标题和日期');
    setUploading(true);
    try {
      const isVideo = file.type.startsWith('video/');
      const c = await uploadToCloudinary(file);
      const url = c.secure_url; const public_id = c.public_id;
      const mediaType = isVideo ? 'video' : 'image';
      const res = await fetch('/api/content/add', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ section, title, date, url, public_id, mediaType })
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || '写入数据库失败');
      alert('上传成功 🎉');
      setTitle(''); setDate(''); setFile(null); setPreview('');
      loadData();
    } catch (e) { alert('上传失败：' + e.message); }
    finally { setUploading(false); }
  }

  async function removeItem(section, id, public_id, media_type) {
    if (!confirm('确认删除？')) return;
    const res = await fetch('/api/content/remove', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ section, id, public_id, media_type })
    });
    if (res.ok) loadData(); else { const j = await res.json(); alert('删除失败：' + j.error); }
  }

  if (!pwdOk) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-pink-50">
        <form onSubmit={login} className="bg-white rounded-2xl shadow p-6 w-full max-w-sm">
          <h2 className="text-lg font-semibold mb-3">管理页 • 密码</h2>
          <input className="border rounded-xl px-3 py-2 w-full mb-3" type="password" placeholder="输入访问密码"
            value={pwd} onChange={e => setPwd(e.target.value)} />
          <button className="px-4 py-2 rounded-xl bg-pink-500 text-white w-full">进入</button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">管理中心</h1>

      <div className="flex gap-2 mb-4">
        <button onClick={() => setSection('timeline')} className={`px-3 py-2 rounded-xl border ${section==='timeline' ? 'bg-pink-500 text-white' : ''}`}>时光轴</button>
        <button onClick={() => setSection('gallery')} className={`px-3 py-2 rounded-xl border ${section==='gallery' ? 'bg-pink-500 text-white' : ''}`}>照片墙</button>
      </div>

      <div className="bg-white rounded-2xl shadow p-4 mb-6">
        {section === 'timeline' && (
          <div className="grid md:grid-cols-2 gap-3 mb-3">
            <input className="border rounded-xl px-3 py-2" placeholder="标题" value={title} onChange={e => setTitle(e.target.value)} />
            <input className="border rounded-xl px-3 py-2" placeholder="日期（如 2025-08-21）" value={date} onChange={e => setDate(e.target.value)} />
          </div>
        )}
        <input type="file" accept="image/*,video/*" onChange={onFile} className="mb-3" />
        {preview && (file?.type?.startsWith('video/') ? <video src={preview} className="w-full rounded-xl" controls /> : <img src={preview} className="w-full rounded-xl" />)}
        <button disabled={uploading} onClick={handleUpload} className="px-4 py-2 rounded-xl bg-pink-500 text-white">{uploading ? '上传中…' : '上传'}</button>
      </div>

      {section === 'timeline' ? (
        <div>
          <h2 className="font-semibold mb-2">时光轴内容</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {timeline.map(item => (
              <div key={item.id} className="border rounded-xl p-3 bg-white">
                <div className="text-sm text-slate-500">{item.date}</div>
                <div className="font-medium mb-2">{item.title}</div>
                {item.media_type === 'video' ? <video src={item.url} className="w-full rounded-xl" controls /> : <img src={item.url} className="w-full rounded-xl" />}
                <div className="text-right mt-2">
                  <button onClick={() => removeItem('timeline', item.id, item.public_id, item.media_type)} className="text-red-600">删除</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div>
          <h2 className="font-semibold mb-2">照片墙内容</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {gallery.map(item => (
              <div key={item.id} className="border rounded-xl p-3 bg-white">
                {item.media_type === 'video' ? <video src={item.url} className="w-full h-40 object-cover rounded-xl" controls /> : <img src={item.url} className="w-full h-40 object-cover rounded-xl" />}
                <div className="text-right mt-2">
                  <button onClick={() => removeItem('gallery', item.id, item.public_id, item.media_type)} className="text-red-600">删除</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
