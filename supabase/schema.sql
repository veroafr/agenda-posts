create table if not exists public.posts (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 fecha date not null, hora time, tipo text not null check(tipo in ('video','banner','foto')),
 red text not null check(red in ('Instagram','Facebook','TikTok','LinkedIn','X','YouTube','Otra')),
 contexto text not null default '', descripcion text not null default '', archivos jsonb not null default '[]'::jsonb check(jsonb_typeof(archivos)='array'),
 estado text not null default 'pendiente' check(estado in ('pendiente','publicado')), created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create index if not exists posts_user_fecha on public.posts(user_id,fecha,hora);
create table if not exists public.marca (user_id uuid primary key references auth.users(id) on delete cascade,nombre text not null default '',que_hace text not null default '',tono text not null default '',publico text not null default '',hashtags_fijos text not null default '',idioma text not null default 'Español');
create or replace function public.touch_post() returns trigger language plpgsql set search_path='' as $$ begin new.updated_at=now(); return new; end $$;
drop trigger if exists touch_post on public.posts;
create trigger touch_post before update on public.posts for each row execute function public.touch_post();
alter table public.posts enable row level security;
alter table public.marca enable row level security;
create policy "posts propios" on public.posts for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create policy "marca propia" on public.marca for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('contenidos','contenidos',false,52428800,array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/quicktime']) on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
create policy "archivos propios" on storage.objects for all to authenticated using (bucket_id='contenidos' and (storage.foldername(name))[1]=(select auth.uid())::text) with check (bucket_id='contenidos' and (storage.foldername(name))[1]=(select auth.uid())::text);
