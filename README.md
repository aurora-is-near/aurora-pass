# Aurora Pass

Built with [React Native](https://reactnative.dev/) and [Expo](https://expo.dev).

## Getting started

Install using [yarn]:

```txt
yarn install
```

Launch Expo Go with:

```txt
yarn start
```

## Builds

### Internal builds

Internal builds can be used to create shareable URLs for other members of the
team to more easily consume and test the app.

```text
eas build -p android --profile internal
eas build -p ios --profile internal
```

Note that sharing Android builds is far easier. For iOS we have to jump through
some hoops to setup a new device each time. See the
[Expo Internal Distribution docs](https://docs.expo.dev/build/internal-distribution/)
for more details.

### Production builds

Run the following commands to build for production:

```text
eas build -p android --profile production
eas build -p ios --profile production
```

Note that whenever we build for production the version number will be incremented
automatically in the `app.json` file. This change should be committed.

### Local builds

For local development we will generally want to use `yarn start` but sometimes
it is useful to be able to debug EAS builds, which can be done by passing the
`--local` flag to any of the above commands, for example:

```text
eas build -p android --profile production --local
```

This will effectively run the same build process that usually runs remotely but
on your machine.

## Authentication

We use [Supabase Auth](https://supabase.com/docs/guides/auth) for authenticating
users via a magic link, or social OAuth providers (Apple, Google). A session
details are persisted in secure storage. These details comprise a JWT access
token and a refresh token. The session expires when the access token expires,
which is typically after an hour (although this can be configured via the
Supabase). When a session expires we use the refresh token to refresh the
session. This effectively means that a user should only ever be signed out if
they explicitly request to do so.

## Linking wallets

Once a user signs in they can link a wallet to their account. The wallet address
is stored in the database, in a table associated with the user's unique GUID.
This means that it is technically (and intentionally) possible for a user to
have multiple accounts linked to the same wallet.

## Authentication flow

The diagram below shows the high-level authentication flow.

![Sign in flow](./docs/sign-in-flow.png)

## Database

When a user signs up via Supabase Auth we create a row in the `profile` table
that is used to store their wallet address and any other data that should be
associated with the user.

### Triggers

The `profile` table needs to be kept in sync with the the `auth` table (which is
what Supabase Auth uses). To to this we use the set of triggers presented below.
If setting up a new database this logic should be migrated (can be copy and
pasted into the SQL Editor via the Supabase UI).

```txt
-- inserts a row into public.profile
create or replace function public.handle_new_auth_user()
returns trigger as $$
begin
  insert into public.profile (user_guid, email, created_at)
  values (new.id::uuid, new.email, new.created_at);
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
```

### Security

We use [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
to ensure that users can only update their own data. We do this by implementing
the following policy for all operations on the `profile` table:

```txt
(((auth.jwt() ->> 'sub'::text))::uuid = user_guid)
```

Where the `sub` is the user's GUID, as specified as a claim in their JWT tokens
(see the [OpenID Connect](https://openid.net/specs/openid-connect-core-1_0.html)
docs for more details).
