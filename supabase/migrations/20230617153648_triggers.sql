-- inserts a row into public.profile
create or replace function public.handle_new_auth_user()
returns trigger as $$
begin
  insert into public.profile (user_guid, email, created_at)
  values (new.id::uuid, new.email, new.created_at);
  new.borealis_api_token := md5(random()::text);
  return new;
end;
$$ language plpgsql security definer;

-- trigger the function every time a user is created
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_auth_user();


-- update a row in public.profile when the email is updated
create or replace function public.handle_updated_auth_user()
returns trigger as $$
begin
  update public.profile
  set email = new.email
  where user_guid = new.id::uuid;
  return new;
end;
$$ language plpgsql security definer;

-- trigger the function every time a user is updated
drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated
  after update on auth.users
  for each row execute procedure public.handle_updated_auth_user();


-- delete a row from public.profile when the user is deleted
create or replace function public.handle_deleted_auth_user()
returns trigger as $$
begin
  delete from public.profile where user_guid = old.id::uuid;
  return old;
end;
$$ language plpgsql security definer;

-- trigger the function every time a user is deleted
drop trigger if exists on_auth_user_deleted on auth.users;
create trigger on_auth_user_deleted
  after delete on auth.users
  for each row execute procedure public.handle_deleted_auth_user();

-- deleted auth user when public.profile is deleted
create or replace function public.handle_deleted_user()
returns trigger as $$
begin
  delete from auth.users
  where id = old.user_guid::uuid;
  return old;
end;
$$ language plpgsql security definer;

-- trigger the function every time the role field of public.profile is deleted
drop trigger if exists on_user_deleted on public.profile;
create trigger on_user_deleted
  after delete on public.profile
  for each row execute procedure public.handle_deleted_user();
