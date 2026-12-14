-- Шинэ Supabase төслийн SQL Editor дээр энэ файлыг нэг удаа бүхэлд нь ажиллуулна.
begin;

-- Админы эрхийг зөвхөн сангийн эзэн SQL Editor-оос олгоно.
create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists(select 1 from public.admins where user_id = auth.uid()) $$;

create table public.cars (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  plate text not null check(plate ~ '^[0-9]{4}[А-ЯЁӨҮ]{3}$'),
  brand text not null check(length(trim(brand)) between 1 and 40),
  model text not null check(length(trim(model)) between 1 and 40),
  year int not null check(year between 1900 and 2100),
  unique(user_id, plate),
  unique(id, user_id)
);

-- Нэг засварын байранд цаг тутам нэг захиалга авна.
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  car_id uuid not null,
  service_id text not null,
  price int not null check(price > 0),
  day date not null,
  hour int not null check(hour between 9 and 18),
  status int not null default 0 check(status between 0 and 3),
  phone text not null check(phone ~ '^[0-9]{8}$'),
  note text not null default '' check(length(note) <= 500),
  foreign key (car_id, user_id) references public.cars(id, user_id),
  unique(day, hour)
);
create index bookings_owner on public.bookings(user_id);

-- Үнэ, машины эзнийг сервер өөрөө тогтооно. Хуучин захиалгын үнэ хадгалагдана.
create function public.prepare_booking() returns trigger
language plpgsql set search_path = '' as $$
begin
  select user_id into new.user_id from public.cars where id = new.car_id;
  if new.user_id is null then
    raise exception 'Invalid car' using errcode='42501';
  end if;
  if tg_op = 'INSERT' or new.service_id <> old.service_id then
    new.price := case new.service_id
      when 'oil' then 45000 when 'scan' then 35000
      when 'brake' then 60000 when 'tire' then 20000
      when 'suspension' then 50000 when 'battery' then 25000
      when 'ac' then 80000 when 'engine' then 120000 else 0 end;
  else
    new.price := old.price;
  end if;
  if tg_op = 'INSERT' or new.day <> old.day or new.hour <> old.hour then
    if new.day + make_time(new.hour, 0, 0) <= timezone('Asia/Ulaanbaatar', now()) then
      raise exception 'Past time' using errcode='23514';
    end if;
  end if;
  return new;
end $$;
create trigger booking_defaults before insert or update on public.bookings
for each row execute function public.prepare_booking();

-- Давхардлыг шалгахад зөвхөн авсан цагийн дугаарууд хэрэгтэй.
create function public.busy_hours(chosen_day date, except_id uuid default null)
returns setof integer language sql stable security definer set search_path = ''
as $$ select hour from public.bookings where day = chosen_day
  and (id is distinct from except_id or (user_id <> auth.uid() and not public.is_admin())) $$;

revoke all on function public.is_admin(), public.busy_hours(date,uuid) from public, anon;
grant execute on function public.is_admin(), public.busy_hours(date,uuid) to authenticated;
alter table public.cars enable row level security;
alter table public.bookings enable row level security;
revoke all on public.cars, public.bookings from anon, authenticated;
grant select, delete on public.cars, public.bookings to authenticated;
grant insert (plate, brand, model, year), update (plate, brand, model, year)
  on public.cars to authenticated;
grant insert (car_id, service_id, day, hour, phone, note, status),
      update (car_id, service_id, day, hour, phone, note, status)
  on public.bookings to authenticated;

-- Хэрэглэгч өөрийн машиныг удирдаж, зөвхөн хүлээгдэж буй захиалгаа өөрчилнө.
create policy own_cars on public.cars for all to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
create policy read_orders on public.bookings for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
create policy create_orders on public.bookings for insert to authenticated
  with check ((user_id = auth.uid() and status = 0) or public.is_admin());
create policy edit_orders on public.bookings for update to authenticated
  using ((user_id = auth.uid() and status = 0) or public.is_admin())
  with check ((user_id = auth.uid() and status = 0) or public.is_admin());
create policy delete_orders on public.bookings for delete to authenticated
  using ((user_id = auth.uid() and status = 0) or public.is_admin());
commit;
