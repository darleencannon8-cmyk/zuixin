
import { useEffect, useMemo, useState } from 'react';
import { supabaseClient } from '../lib/supabaseClient';
import { motion } from 'framer-motion';

function diffDetailed(from, to = new Date()) {
  const ms = Math.max(0, to - from);
  const s = Math.floor(ms / 1000);
  const days = Math.floor(s / 86400);
  const years = Math.floor(days / 365);
  const months = Math.floor((days % 365) / 30);
  const d = days - years * 365 - months * 30;
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return { years, months, days: d, hours: h, minutes: m, seconds: sec, totalDays: days };
}
function daysUntilNextAnnual(dateStr) {
  const d = new Date(dateStr), nowL = new Date();
  const target = new Date(nowL.getFullYear(), d.getMonth(), d.getDate());
  if (target < nowL) target.setFullYear(nowL.getFullYear()+1);
  return Math.ceil((target - nowL)/86400000);
}
function daysSince(dateStr, now = new Date()) {
  return Math.floor((now - new Date(dateStr))/86400000);
}

export default function Home() {
  const [unlocked, setUnlocked] = useState(false);
  const [pwd, setPwd] = useState('');
  const sitePwd = process.env.NEXT_PUBLIC_SITE_PASSWORD || 'love1314';
  useEffect(() => { if (typeof window !== 'undefined' && sessionStorage.getItem('visit_ok') === 'true') setUnlocked(true); }, []);
  const login = (e) => {
    e.preventDefault();
    if (pwd === sitePwd) { sessionStorage.setItem('visit_ok', 'true'); setUnlocked(true); }
    else alert('密码不正确');
  };

  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      try { const s = localStorage.getItem('couple_theme'); if (s) return JSON.parse(s); } catch {}
    }
    return { color: '#ec4899', font: 'system-ui' };
  });
  useEffect(() => { if (typeof window !== 'undefined') localStorage.setItem('couple_theme', JSON.stringify(theme)); }, [theme]);

  const [startDate] = useState('2023-08-20');
  const [anniversaries] = useState([
    { title: '我们在一起', date: '2023-08-20' },
    { title: '第一次旅行', date: '2023-09-01' }
  ]);
  const [timeline, setTimeline] = useState([]);
  const [gallery, setGallery] = useState([]);

  useEffect(() => {
    async function fetchAll() {
      const { data: t } = await supabaseClient.from('timeline').select('*').order('date', { ascending: true });
      const { data: g } = await supabaseClient.from('gallery').select('*').order('created_at', { ascending: false });
      setTimeline(t || []); setGallery(g || []);
    }
    fetchAll();
    const timer = setInterval(fetchAll, 30000);
    return () => clearInterval(timer);
  }, []);

  const [now, setNow] = useState(new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  const together = useMemo(() => diffDetailed(new Date(startDate), now), [startDate, now]);
  const nextAnniv = useMemo(() => {
    const arr = anniversaries.map(a => ({ ...a, left: daysUntilNextAnnual(a.date) })).sort((a,b) => a.left - b.left);
    return arr[0];
  }, [anniversaries, now]);

  const [lightbox, setLightbox] = useState(null);
  const [wishlist, setWishlist] = useState(() => {
    if (typeof window !== 'undefined') {
      try { const s = localStorage.getItem('wish'); if (s) return JSON.parse(s); } catch {}
    }
    return [{ text: '去海边旅行', done: false }, { text: '一起做晚餐', done: false }];
  });
  useEffect(() => { if (typeof window !== 'undefined') localStorage.setItem('wish', JSON.stringify(wishlist)); }, [wishlist]);
  const [newWish, setNewWish] = useState('');
  const addWish = () => { if (!newWish.trim()) return; setWishlist([...wishlist, { text: newWish.trim(), done: false }]); setNewWish(''); };
  const toggleWish = (i) => setWishlist(wishlist.map((w,idx) => idx===i ? { ...w, done: !w.done } : w));
  const removeWish = (i) => setWishlist(wishlist.filter((_,idx) => idx!==i));

  if (!unlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{background:'radial-gradient(ellipse at top, #ffe4e6, transparent 60%), radial-gradient(ellipse at bottom, #fecdd3, transparent 60%)', fontFamily: theme.font}}>
        <form onSubmit={login} className="bg-white/80 backdrop-blur rounded-2xl shadow p-8 w-full max-w-sm text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <span style={{color: theme.color}}>❤️</span><h2 className="text-xl font-semibold">情侣空间 • 访问验证</h2>
          </div>
          <input className="border rounded-xl px-3 py-2 w-full mb-3" type="password" placeholder="输入访问密码" value={pwd} onChange={e => setPwd(e.target.value)} />
          <button className="px-4 py-2 rounded-xl text-white w-full" style={{background: theme.color}}>进入</button>
          <p className="text-xs text-slate-500 mt-3">默认密码：{sitePwd}</p>
        </form>
      </div>
    );
  }

  return (
    <div style={{fontFamily: theme.font}} className="min-h-screen bg-pink-50">
      <div className="w-full sticky top-0 z-10 bg-white/70 backdrop-blur border-b">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span style={{color: theme.color}}>❤️</span><b>我们的爱情时光</b>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <label className="flex items-center gap-1">主题色 <input type="color" value={theme.color} onChange={e=>setTheme({...theme, color: e.target.value})} /></label>
            <select value={theme.font} onChange={e=>setTheme({...theme, font: e.target.value})} className="border rounded-xl px-2 py-1">
              <option value="system-ui">system-ui</option>
              <option value="serif">serif</option>
              <option value="monospace">monospace</option>
            </select>
            <a className="px-3 py-1 rounded-xl border" href="/admin">管理页</a>
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden">
        <div className="absolute inset-0" style={{background:`radial-gradient(circle at 20% 20%, ${theme.color}22, transparent 60%), radial-gradient(circle at 80% 0%, ${theme.color}11, transparent 40%)`}} />
        <div className="relative max-w-5xl mx-auto px-4 py-10">
          <motion.h1 initial={{opacity:0,y:-20}} animate={{opacity:1,y:0}} className="text-4xl md:text-5xl font-extrabold text-center" style={{color: theme.color}}>
            ❤️ 我们的爱情时光
          </motion.h1>
          <p className="text-center text-slate-600 mt-3">时光轴 · 照片墙 · 纪念日提醒 · 愿望清单</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-2xl shadow p-6">
            <div className="flex items-center gap-2 mb-3"><span>⏱️</span><span className="font-semibold">我们已经在一起</span></div>
            <p className="text-2xl font-semibold" style={{color: theme.color}}>
              {together.years}年 {together.months}个月 {together.days}天
            </p>
            <p className="mt-1 text-slate-500 text-sm">总计 {together.totalDays} 天 {together.hours}时 {together.minutes}分 {together.seconds}秒</p>
            <p className="mt-2 text-slate-400 text-xs">起始：{startDate}</p>
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <div className="flex items-center gap-2 mb-3"><span>📅</span><span className="font-semibold">纪念日提醒</span></div>
            <div className="text-lg"><span className="font-semibold" style={{color: theme.color}}>{anniversaries[0].title}</span> 还有 <span className="font-semibold">{daysUntilNextAnnual(anniversaries[0].date)}</span> 天</div>
            <ul className="mt-4 space-y-2 text-sm">
              {anniversaries.map((a,i)=> (
                <li key={i} className="flex items-center justify-between">
                  <span className="truncate">{a.title}（{a.date}）</span>
                  <span className="text-slate-500">已过 {daysSince(a.date, now)} 天</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <div className="flex items-center gap-2 mb-3"><span>📝</span><span className="font-semibold">愿望清单</span></div>
            <div className="space-y-2">
              {wishlist.map((w,i)=> (
                <div key={i} className={`flex items-center justify-between gap-3 p-3 rounded-xl border ${w.done? 'bg-pink-50 border-pink-200':'bg-white border-slate-200'}`}>
                  <div className="flex items-center gap-2">
                    <button onClick={()=>toggleWish(i)} className="p-1 rounded-full border"><span>{w.done ? '✅' : '⭕'}</span></button>
                    <span className={`${w.done? 'line-through text-slate-400':'text-slate-700'}`}>{w.text}</span>
                  </div>
                  <button onClick={()=>removeWish(i)} className="text-slate-400 hover:text-red-500 text-sm">删除</button>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-3">
              <input className="border rounded-xl px-3 py-2 flex-1" placeholder="输入新的愿望…" value={newWish} onChange={e=>setNewWish(e.target.value)} />
              <button onClick={addWish} className="px-4 py-2 rounded-xl text-white" style={{background: theme.color}}>添加</button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow p-6">
            <div className="flex items-center gap-2 mb-4"><span style={{color: theme.color}}>❤️</span><h2 className="text-xl font-semibold">时光轴</h2></div>
            {timeline.length === 0 ? <div className="text-slate-500">还没有内容，去 <a className="underline" href="/admin">管理页</a> 上传吧～</div> : (
              <ul className="space-y-8">
                {timeline.map((item,i)=> (
                  <li key={item.id} className={`flex ${i%2? 'md:flex-row-reverse':''} items-center gap-4 md:gap-8`}>
                    <div className="hidden md:block w-1/2">
                      {item.media_type === 'video'
                        ? <video src={item.url} className="w-full h-56 object-cover rounded-2xl shadow" controls onClick={()=>setLightbox({type:'video', src:item.url})}></video>
                        : <img src={item.url} alt={item.title} className="w-full h-56 object-cover rounded-2xl shadow cursor-zoom-in" onClick={()=>setLightbox({type:'image', src:item.url})} />}
                    </div>
                    <div className="w-full md:w-1/2">
                      <div className="bg-white rounded-2xl shadow p-4 border">
                        <div className="text-sm text-slate-500">{item.date}</div>
                        <div className="text-lg font-medium mt-1">{item.title}</div>
                        <div className="md:hidden mt-3">
                          {item.media_type === 'video'
                            ? <video src={item.url} className="w-full rounded-xl" controls onClick={()=>setLightbox({type:'video', src:item.url})}></video>
                            : <img src={item.url} alt={item.title} className="w-full rounded-xl cursor-zoom-in" onClick={()=>setLightbox({type:'image', src:item.url})} />}
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow p-6">
            <div className="flex items-center gap-2 mb-4"><span style={{color: theme.color}}>🖼️</span><h2 className="text-xl font-semibold">照片墙</h2></div>
            {gallery.length === 0 ? <div className="text-slate-500">还没有内容，去 <a className="underline" href="/admin">管理页</a> 上传吧～</div> : (
              <div className="columns-2 md:columns-3 gap-4 [column-fill:_balance]">
                <div className="space-y-4">
                  {gallery.map((g, i)=> (
                    g.media_type === 'video'
                      ? <video key={g.id} src={g.url} className="w-full rounded-2xl shadow mb-4" controls onClick={()=>setLightbox({type:'video', src:g.url})}></video>
                      : <motion.img key={g.id} src={g.url} alt={`g-${i}`} className="w-full rounded-2xl shadow mb-4 cursor-zoom-in" initial={{opacity:0, y:20}} whileInView={{opacity:1, y:0}} viewport={{once:true}} onClick={()=>setLightbox({type:'image', src:g.url})} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8 text-center text-sm text-slate-500">
        <div className="inline-flex items-center gap-2">✨ 用爱记录每一刻</div>
      </div>

      {lightbox && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center" onClick={()=>setLightbox(null)}>
          <div className="max-w-5xl w-full px-4" onClick={e=>e.stopPropagation()}>
            {lightbox.type === 'video' ? (
              <video src={lightbox.src} controls className="w-full max-h-[80vh] rounded-xl" />
            ) : (
              <img src={lightbox.src} className="w-full max-h-[80vh] object-contain rounded-xl" />
            )}
            <div className="text-center mt-3">
              <button className="px-4 py-2 rounded-xl text-white" style={{background: theme.color}} onClick={()=>setLightbox(null)}>关闭</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
