# Lunar

星空共享记忆日记本。每一条文字或照片记忆都会落成一颗星；月相按照自然月流逝变化，满月象征一个月过去，并调用 Anthropic API 生成这个月的记忆回顾。

## 运行

```bash
npm install
npm run dev
```

复制 `.env.example` 为 `.env.local`，填入 Supabase 与 Anthropic 环境变量。不要把真实 key 提交到仓库。

## Supabase

创建表：

```sql
create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  content text,
  image_url text,
  x double precision not null,
  y double precision not null,
  size double precision not null,
  brightness double precision not null,
  created_at timestamptz not null default now()
);

alter table public.memories enable row level security;

create policy "public read memories"
on public.memories for select
using (true);

create policy "public insert memories"
on public.memories for insert
with check (true);
```

创建公开 Storage bucket：

- bucket 名称：`memory-images`
- public：开启

如果要限制访问，请把上述 RLS policy 改为你的登录体系对应规则。

## AI 回顾

满月由自然月时间进度决定，和星星数量无关。应用会把当前自然月内的记忆发送给 Anthropic Messages API，并展示返回的中文回顾。

默认可使用 DeepSeek：

```env
VITE_AI_PROVIDER=deepseek
VITE_DEEPSEEK_API_KEY=your-deepseek-api-key
VITE_DEEPSEEK_MODEL=deepseek-v4-flash
```

也可以切回 Anthropic：

```env
VITE_AI_PROVIDER=anthropic
VITE_ANTHROPIC_API_KEY=your-anthropic-api-key
VITE_ANTHROPIC_MODEL=claude-3-5-haiku-20241022
```

本地 demo 可以用 `?moonDemo=30` 把一个月压缩成 30 秒。正式上线时建议把 AI API key 放到后端或 Supabase Edge Function，不要暴露在浏览器。
