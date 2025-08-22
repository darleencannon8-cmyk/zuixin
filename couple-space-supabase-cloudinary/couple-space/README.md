# Couple Space (Next.js + Vercel + Cloudinary + Supabase)
- 情侣时光轴 + 照片墙（图片/视频支持、全屏预览）
- 纪念日提醒 + 愿望清单
- 访问密码（默认 `love1314`，可用环境变量覆盖）
- 管理页 `/admin`：分板块上传、自动写入数据库、删除同步 Cloudinary

## 部署步骤（摘要）
1) Supabase 建库并执行 README 里的 SQL；拿到 URL、anon、service role。
2) Cloudinary 建 unsigned preset（如 `couple_preset`）；拿到 cloud_name / api_key / api_secret。
3) Vercel 里设置环境变量（README 有清单）→ 一键 Deploy。

## 本地开发
npm i
npm run dev
