-- Run this once in Supabase Dashboard > SQL Editor.
-- Replace admin@example.com with the exact email used for your admin login.
create table if not exists public.products (
  id text primary key,
  data jsonb not null,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;

drop policy if exists "Anyone can read published products" on public.products;
create policy "Anyone can read published products"
  on public.products for select using (true);

drop policy if exists "Only site admin can insert products" on public.products;
create policy "Only site admin can insert products"
  on public.products for insert to authenticated
  with check ((auth.jwt() ->> 'email') = 'admin@example.com');

drop policy if exists "Only site admin can update products" on public.products;
create policy "Only site admin can update products"
  on public.products for update to authenticated
  using ((auth.jwt() ->> 'email') = 'admin@example.com')
  with check ((auth.jwt() ->> 'email') = 'admin@example.com');

drop policy if exists "Only site admin can delete products" on public.products;
create policy "Only site admin can delete products"
  on public.products for delete to authenticated
  using ((auth.jwt() ->> 'email') = 'admin@example.com');

-- Create a PUBLIC storage bucket named product-images in Storage first.
-- Public means visitors can view product photos; only the admin can upload/delete.
drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
  on storage.objects for select using (bucket_id = 'product-images');

drop policy if exists "Only site admin can upload product images" on storage.objects;
create policy "Only site admin can upload product images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and (auth.jwt() ->> 'email') = 'admin@example.com');

drop policy if exists "Only site admin can update product images" on storage.objects;
create policy "Only site admin can update product images"
  on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and (auth.jwt() ->> 'email') = 'admin@example.com')
  with check (bucket_id = 'product-images' and (auth.jwt() ->> 'email') = 'admin@example.com');

drop policy if exists "Only site admin can delete product images" on storage.objects;
create policy "Only site admin can delete product images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and (auth.jwt() ->> 'email') = 'admin@example.com');
