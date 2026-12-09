-- Run once in SQL Editor. No existing project data is overwritten.
create table if not exists public.ss_admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.ss_admins enable row level security;
revoke all on public.ss_admins from anon, authenticated;
grant select on public.ss_admins to anon, authenticated;
create policy ss_admin_self on public.ss_admins for select to authenticated using (user_id=auth.uid());
create table if not exists public.ss_content (id int primary key check(id=1), content jsonb not null);
alter table public.ss_content enable row level security;
grant select on public.ss_content to anon,authenticated;
grant insert,update on public.ss_content to authenticated;
create policy ss_read on public.ss_content for select using (true);
create policy ss_write on public.ss_content for all to authenticated using (exists(select 1 from public.ss_admins where user_id=auth.uid())) with check (exists(select 1 from public.ss_admins where user_id=auth.uid()));
insert into public.ss_content values (1, $json${"name": "SweetStars", "slogan": "Mỗi người một ánh sáng, cùng nhau tạo nên một bầu trời.", "contact": "", "founded": "", "recruitment": "Liên hệ ban quản lý để biết tiêu chí và tình trạng tuyển thành viên.", "announcements": [{"title": "Chào mừng đến nhà mình!", "body": "Đây là bản mẫu website. Thông báo chính thức sẽ được cập nhật tại đây."}], "members": [{"name": "Thành viên mẫu", "role": "Ban quản lý", "quote": "Cùng nhau tỏa sáng!", "image": ""}, {"name": "Thành viên mẫu 02", "role": "Thành viên", "quote": "Một chút phép màu mỗi ngày.", "image": ""}], "achievements": [{"title": "Dấu ấn đầu tiên", "date": "Chưa cập nhật", "body": "Nơi lưu giữ danh hiệu và thành tích của tập đoàn."}], "articles": [{"title": "Cẩm nang người mới", "category": "Cơ bản", "body": "Nội dung hướng dẫn sẽ được cập nhật."}, {"title": "Bí kíp tranh bá", "category": "Tranh bá", "body": "Nội dung đang được chuẩn bị."}], "memories": [{"title": "Khoảnh khắc đầu tiên", "image": "", "date": "Chưa cập nhật"}], "story": "", "identity": "", "rules": "", "timeline": []}$json$::jsonb) on conflict do nothing;
create table if not exists public.ss_notes (id uuid primary key default gen_random_uuid(), name text not null check(char_length(name) between 1 and 50), message text not null check(char_length(trim(message)) between 1 and 1000), approved boolean not null default false, created_at timestamptz not null default now());
alter table public.ss_notes enable row level security;
revoke all on public.ss_notes from anon,authenticated;
grant select on public.ss_notes to anon,authenticated;
grant insert(name,message) on public.ss_notes to anon,authenticated;
grant update(approved),delete on public.ss_notes to authenticated;
create policy ss_notes_read on public.ss_notes for select using (approved or exists(select 1 from public.ss_admins where user_id=auth.uid()));
create policy ss_notes_send on public.ss_notes for insert with check (not approved);
create policy ss_notes_edit on public.ss_notes for update to authenticated using (exists(select 1 from public.ss_admins where user_id=auth.uid())) with check (exists(select 1 from public.ss_admins where user_id=auth.uid()));
create policy ss_notes_delete on public.ss_notes for delete to authenticated using (exists(select 1 from public.ss_admins where user_id=auth.uid()));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('sweetstars-media','sweetstars-media',true,5242880,array['image/jpeg','image/png','image/webp','image/gif']) on conflict do nothing;
create policy ss_upload on storage.objects for insert to authenticated with check(bucket_id='sweetstars-media' and exists(select 1 from public.ss_admins where user_id=auth.uid()));
-- After creating admin in Authentication > Users, run separately:
-- insert into public.ss_admins(user_id) values ('PASTE-USER-UUID-HERE');
