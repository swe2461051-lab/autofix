-- Сэлбэгийн лавлах. Үнэ өөрчлөгдсөн ч хуучин захиалгын задаргаа хэвээр үлдэнэ.
begin;
create table public.catalog (
  id uuid primary key default gen_random_uuid(),
  name text unique not null check(length(trim(name)) between 1 and 80),
  price integer not null check(price between 1 and 999999999),
  source text,
  checked date
);
alter table public.catalog enable row level security;
revoke all on public.catalog from anon, authenticated;
grant select on public.catalog to anon, authenticated;
grant insert(name, price), update(name, price), delete on public.catalog to authenticated;
create policy public_catalog on public.catalog for select using (true);
create policy manage_catalog on public.catalog for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Зассан үнийг анхны дэлгүүрийн үнэ гэж андуурахгүй.
create function public.reset_source() returns trigger language plpgsql set search_path = '' as $$
begin
  new.source := null;
  new.checked := null;
  return new;
end $$;
create trigger catalog_changed before update on public.catalog
for each row execute function public.reset_source();

-- 2026-12-14-нд Монголын онлайн дэлгүүрүүдээс харсан жишээ үнэ.
insert into public.catalog(name,price,source,checked) values
('Тосны шүүр · Prius 30/40/41',10000,'AUTODER','2026-12-14'),
('Тосны шүүр · LC200/LX570 · 04152-38020',15000,'AUTODER','2026-12-14'),
('Тосны шүүр · 90915-20004',12000,'AUTODER','2026-12-14'),
('Шил арчигч · Würth 500 мм',20000,'AUTODER','2026-12-14'),
('Тоормос цэвэрлэгч · Würth',20900,'AUTODER','2026-12-14'),
('Моторын тос · Castrol GTX 5W30 · 4 л',72900,'AUTODER','2026-12-14'),
('Моторын тос · Castrol Magnatec Hybrid 0W20 · 4 л',124900,'AUTODER','2026-12-14'),
('Урд наклад · 58101-2WA00',105000,'GoCars','2026-12-14'),
('Агаар шүүгч · 17220-RB0-000',172500,'GoCars','2026-12-14'),
('Урд амортизатор · зүүн, сэргээсэн',97500,'GoCars','2026-12-14'),
('Аккумулятор · 12 В 95 Ац 115D31R, хэрэглэсэн',112500,'GoCars','2026-12-14'),
('Тоормосны суппорт · баруун урд',195000,'GoCars','2026-12-14');
commit;
