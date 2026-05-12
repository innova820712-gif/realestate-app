-- =====================================================
-- realestate-app: properties テーブル + RLS ポリシー
-- =====================================================
-- 使い方:
--   Supabase ダッシュボード → SQL Editor を開き、
--   このファイルの中身をすべてコピーして「Run」を押すだけで完成します。
-- =====================================================

-- 1. テーブル本体 -------------------------------------------------
create table if not exists public.properties (
  id               bigserial primary key,
  name             text        not null,                          -- 物件名
  rent             integer     not null,                          -- 月額家賃 (円)
  area             text,                                          -- エリア (例: 渋谷区)
  layout           text,                                          -- 間取り (例: 1LDK)
  year_built       integer,                                       -- 築年 (西暦)
  nearest_station  text,                                          -- 最寄駅
  walk_minutes     integer,                                       -- 徒歩分数
  floor_area       numeric,                                       -- 専有面積 (㎡)
  property_type    text,                                          -- apartment / mansion / house
  is_vacant        boolean     not null default true,             -- 空室かどうか
  photo_url        text,                                          -- 写真 URL
  has_parking      boolean     not null default false,            -- 駐車場の有無
  memo             text,                                          -- メモ・備考
  owner_id         uuid        not null references auth.users(id) on delete cascade,
  created_at       timestamptz not null default now()
);

-- 一覧表示で created_at の降順を多用するためインデックスを張る
create index if not exists properties_owner_created_idx
  on public.properties (owner_id, created_at desc);

-- 2. RLS を有効化 -------------------------------------------------
alter table public.properties enable row level security;

-- 3. ポリシー (自分のデータだけ操作できる) -------------------------

-- SELECT: 自分が所有する物件だけ取得できる
drop policy if exists "properties_select_own" on public.properties;
create policy "properties_select_own"
  on public.properties
  for select
  using ( owner_id = auth.uid() );

-- INSERT: owner_id が自分自身の場合だけ追加できる
drop policy if exists "properties_insert_own" on public.properties;
create policy "properties_insert_own"
  on public.properties
  for insert
  with check ( owner_id = auth.uid() );

-- UPDATE: 自分の物件だけ更新できる
drop policy if exists "properties_update_own" on public.properties;
create policy "properties_update_own"
  on public.properties
  for update
  using ( owner_id = auth.uid() )
  with check ( owner_id = auth.uid() );

-- DELETE: 自分の物件だけ削除できる
drop policy if exists "properties_delete_own" on public.properties;
create policy "properties_delete_own"
  on public.properties
  for delete
  using ( owner_id = auth.uid() );
