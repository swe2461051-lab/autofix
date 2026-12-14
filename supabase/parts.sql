-- schema.sql-ийн дараа ажиллуулна. Захиалга бүрд тухайн үеийн сэлбэгийн үнийг хадгална.
begin;
alter table public.bookings add column parts jsonb not null default '[]'::jsonb;
grant update (parts) on public.bookings to authenticated;

-- Админ л сэлбэгийн жагсаалтыг өөрчилнө. Буруу тоо, үнийг сервер дээр хориглоно.
create function public.validate_parts() returns trigger
language plpgsql set search_path = '' as $$
declare
  item jsonb;
begin
  if not public.is_admin() then
    raise exception 'Admin only' using errcode='42501';
  end if;
  if jsonb_typeof(new.parts) <> 'array' or jsonb_array_length(new.parts) > 30 then
    raise exception 'Invalid list' using errcode='23514';
  end if;
  for item in select * from jsonb_array_elements(new.parts) loop
    if jsonb_typeof(item->'name') is distinct from 'string'
      or length(trim(item->>'name')) not between 1 and 80
      or jsonb_typeof(item->'qty') is distinct from 'number'
      or (item->>'qty') !~ '^[1-9][0-9]{0,2}$'
      or jsonb_typeof(item->'price') is distinct from 'number'
      or (item->>'price') !~ '^[1-9][0-9]{0,8}$' then
      raise exception 'Invalid part' using errcode='23514';
    end if;
  end loop;
  return new;
end $$;
create trigger check_parts before update of parts on public.bookings
for each row execute function public.validate_parts();
commit;
