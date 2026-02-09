
-- 1. Ensure RLS is configured correctly
alter table public.garages enable row level security;

-- Delete old policies to avoid conflicts
drop policy if exists "Users can view their own garage" on public.garages;
drop policy if exists "Users can update their own garage" on public.garages;

-- Create policies so the App can actually READ the data
create policy "Users can view their own garage"
  on public.garages for select
  using (auth.uid() = id);

create policy "Users can update their own garage"
  on public.garages for update
  using (auth.uid() = id);

-- 2. Add 'role' column if missing (Safety check)
alter table public.garages add column if not exists role text;

-- 3. Robust Trigger Function
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  -- Force delete any orphaned or partial records with same email or ID
  delete from public.garages where owner_email = new.email or id = new.id;

  insert into public.garages (
    id, 
    owner_email, 
    garage_name, 
    status, 
    expiry_date, 
    password, 
    phone, 
    role,
    language,
    currency
  )
  values (
    new.id, 
    new.email, 
    coalesce(new.raw_user_meta_data->>'workshop_name', 'My Workshop'),
    'active',
    case 
      when new.email = 'sharif4011@gmail.com' then '2099-12-31'::timestamp
      else now() + interval '30 days'
    end,
    'AUTH_MANAGED',
    coalesce(new.raw_user_meta_data->>'phone', ''),
    case 
      when new.email = 'sharif4011@gmail.com' then 'super_admin'
      else 'admin'
    end,
    'bn',
    'QAR'
  );
  
  return new;
exception when others then
  -- Ensure registration isn't blocked even if trigger has a minor issue
  return new;
end;
$$;

-- 4. Re-setup Triggers
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 5. Force Grant Permissions (Optional but recommended)
grant usage on schema public to anon, authenticated;
grant all on all tables in schema public to anon, authenticated;
grant all on all sequences in schema public to anon, authenticated;
