# Aurora Pass

Built with [React Native](https://reactnative.dev/) and [Expo](https://expo.dev).

This repository enforces semantic commit messages. For more details and examples
see the [Conventional Commits Specification](https://www.conventionalcommits.org).

## Installation

Install dependencies using [yarn](https://yarnpkg.com/):

```txt
yarn install
```

Install [fastlane](https://fastlane.tools/) and [CocoaPods](https://cocoapods.org/):

```text
brew install fastlane
brew install cocoapods
```

If you want to work with the [Aurora Pass API](#aurora-pass-api) locally
you will also need to install [Docker](https://www.docker.com/).

### Configuration

Create a local `.env` file:

```sh
cp .env.template .env
```

You will need to fill in various secrets by referring to the project in Supabase
(or you can ask someone for a copy of their `.env` file if that's easier).

## Development builds

Before you start working on the app for the first time you will need a development
build.

We will need to build a new development client whenever we add new native
dependencies. Otherwise there shouldn't be any need. For more details see
the [Expo docs](https://docs.expo.dev/develop/development-builds/introduction/).

### Simulators

To install the app on a simulator run the following command to build locally:

```txt
npx eas-cli build -p ios --profile development-simulator --local
npx eas-cli build -p android --profile development-simulator --local
```

Launch a simulator and drag the file output from the above command onto it to
install. For Android this will be an `.apk` file, whereas for iOS it will be
a `.tar.gz` file (which will need to be decompressed first).

### Real devices

To install the app on a real device run the following command to trigger a remote
build via EAS

```txt
npx eas-cli build -p ios --profile development
npx eas-cli build -p android --profile development
```

Once complete, you can download the build by visiting the URL from a web browser
on your device.

## Run

Launch the Expo dev server with:

```txt
npx expo start --dev-client
```

See the [Expo CLI docs](https://docs.expo.dev/more/expo-cli/) for more details.

## Remote builds

The easiest way to trigger a remote builds is via the GitHub Actions
[build workflow](./.github/workflows/build.yml).

Select **Run Workflow** and choose the platform and profile.

Alternatively, you can build from the command line using EAS (see below).

### EAS

To build with [Expo Application Services (EAS)](https://expo.dev/eas) you will
need to be added to the Aurora Labs organisation.

Then, install the EAS CLI as a global dependency and login using:

```txt
npx eas-cli login
```

#### Internal builds

Internal builds can be used to create shareable URLs for other members of the
team to more easily consume and test the app.

```text
npx eas-cli build -p android --profile internal
npx eas-cli build -p ios --profile internal
```

Note that sharing Android builds is far easier. For iOS we have to jump through
some hoops to setup a new device each time. See the
[Expo Internal Distribution docs](https://docs.expo.dev/build/internal-distribution/)
for more details.

#### Production builds

Run the following commands to build for production:

```text
npx eas-cli build -p android --profile production
npx eas-cli build -p ios --profile production
```

Once you have built for production you should increment the following properties
in the `app.config.ts` file:

```ts
version
ios.buildNumber
android.versionCode
```

Then **commit this change**. See [App version management](https://docs.expo.dev/build-reference/app-versions/)
for more details.

## Local Supabase

By default the application will be pointed at the remote Supabase db. If you
want to run a local variant of Supabase (e.g. when working on the API) follow
the guide below.

### Run

Start the Supabase stack:

```sh
yarn supabase start
```

Stop the supabase stack:

```sh
yarn supabase stop
```

### Deno integration

Follow [this setup guide](https://deno.land/manual/getting_started/setup_your_environment)
to integrate the Deno language server with your IDE.

### Authentication

To login via magic links you can use [Inbucket](https://inbucket.org/), which
will receive any emails and can be reached via <http://localhost:54324/>.

## Aurora Pass API

There an API for Aurora Pass, powered by
[Supabase Edge Functions](https://supabase.com/docs/guides/functions).

To work with this locally follow the guide to [setup Supabase locally](#local-supabase),
then create a `.env.local` file:

```sh
cp ./supabase/.env.template ./supabase/.env.local
```

And fill in the required values (ask around for the Proxy API key).

You can then to start the Functions watcher:

```sh
yarn supabase functions serve --env-file ./supabase/.env.local
```

The functions serve command has hot-reloading capabilities. It will watch for
any changes to your files and restart the Deno server.

To push secrets to production:

And run the following command to push to production:

```sh
yarn supabase secrets set --env-file ./supabase/.env.local
```

See [Managing Secrets and Environment Variables](https://supabase.com/docs/guides/functions/secrets)
for more details.

### Deployment

To deploy the API to production trigger the GitHub Actions
[Deploy API workflow](https://github.com/aurora-is-near/aurora-pass/actions/workflows/deploy-api.yml).

This will also happen automatically when a commit is pushed to the main branch.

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
  insert into public.profile (user_guid, email, created_at, borealis_api_token)
  values (new.id::uuid, new.email, new.created_at, md5(random()::text));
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

## Release process

This repository enforces [semantic commit](https://www.conventionalcommits.org)
messages, which helps us to automate the release process. On merge into the main
branch the build number is incremented using the
[semantic-release-react-native](https://github.com/alexandermendes/semantic-release-react-native)
package.

If a new version was published we trigger the [build workflow](./.github/workflows/build.yml)
to build for production for both platforms.

Once built you can follow the guides below to submit to the stores for each
platform.

### iOS

To submit for iOS you will need an
[Apple developer account](https://developer.apple.com/account)
with access to the Aurora organisation.

Then run the following steps.

1. Run `npx eas-cli submit -p ios` and follow the prompts to select the latest build.
2. Sign into [App Store Connect](https://appstoreconnect.apple.com/).
3. Go to My Apps > Aurora Pass and click the plus icon towards the top left
4. Enter latest `version` number from the [package.json](./package.json).
5. Find the build and select the build you submitted earlier.
6. Fill in the "What's New in This Version" section.
7. Click **Add for Review** and the top right.
8. Click **Submit to App Review**.

Once the review is complete:

1. Sign into [App Store Connect](https://appstoreconnect.apple.com/) and navigate
to the app version awaiting publication (as above).
2. Click **Release this version**.

### Android

To submit for Android you will need a [Google Play Console](https://play.google.com/console/about)
account with access to the AuroraLabs organisation.

1. Once the build is complete sign into [Expo](https://expo.dev/), find the
build and download it (it should be an `.aab` file).
2. Sign into the [Google Play Console](https://play.google.com/console/about).
3. Select the Aurora Pass app.
4. From the sidebar on the left click **Production**
5. Click **Create new release**.
6. Upload your build under **App bundles**.
7. Optionally, you can fill in the **Release notes** section
(although Google do not currently enforce this).
8. Scroll down to the bottom and click **Next**.
9. Scroll down to the bottom and click **Save**.
10. In the modal that appears click **Go to overview**.
11. Send the change(s) for review.

Once the review is complete:

1. Sign into the [Google Play Console](https://play.google.com/console/about).
2. From the sidebar on the left click on **Publishing overview**.
3. Click **Publish changes**.

### Manual builds

If the automated build process fails for some reason, or you want to build from
a branch other than main, you can do so by running the following command:

```text
npx eas-cli build -p all --profile production
```

Note that you will need an [Expo](https://expo.dev/) account with access to the
Aurora Pass organisation.

## Proxy API Queries

If we need to check a user's free/paid transactions we will first need their
Borealis API token, which can be found in the `profile` table in Supabase
(filter by email or wallet address). It can also be found in the Supabase Function
logs.

Once we have this we can export it as an environment varable:

```text
export BOREALIS_API_TOKEN=abc123
```

Along with an API token for the Proxy API:

```text
export PROXY_API_TOKEN=mysecrettoken
```

We can then query the user's free transactions like so:

```text
curl -X POST https://aclproxy.aurora.dev/aclproxy/v1/view \
-H "Content-Type: application/json" \
-H "Authorization: Bearer $PROXY_API_TOKEN" \
-d '[{"var_type": "number", "key": "deal::apass::remaining::'$BOREALIS_API_TOKEN'"}]' | jq
```

Or their paid transactions:

```text
curl -X POST https://aclproxy.aurora.dev/aclproxy/v1/view \
-H "Content-Type: application/json" \
-H "Authorization: Bearer $PROXY_API_TOKEN" \
-d '[{"var_type": "number", "key": "deal::apass::prepaid::'$BOREALIS_API_TOKEN'"}]' | jq
```

If the user has had a problem receiving their purchase we can manually give
them some credits like this:

```text
curl -X POST https://aclproxy.aurora.dev/aclproxy/v1/update \
-H "Content-Type: application/json" \
-H "Authorization: Bearer $PROXY_API_TOKEN" \
-d '[{"op_type": "set_value", "var_type": "number", "var_key": "deal::apass::prepaid::'$BOREALIS_API_TOKEN'", "number_value": "500"}]' | jq
```

If there are errors initialising a user we can manually initialise:

```text
curl -X POST https://aclproxy.aurora.dev/aclproxy/v1/update \
-H "Content-Type: application/json" \
-H "Authorization: Bearer $PROXY_API_TOKEN" \
-d '[{"op_type":"insert","var_type":"set","var_key":"deal::apass::authtoken","set_element":"'$BOREALIS_API_TOKEN'"},{"op_type":"set","var_type":"number","var_key":"deal::apass::remaining::'$BOREALIS_API_TOKEN'","template_key":"template::deal::apass::remaining"},{"op_type":"set","var_type":"number","var_key":"deal::apass::prepaid::'$BOREALIS_API_TOKEN'","template_key":"template::deal::apass::prepaid"}]' | jq
```

## User lookup

A script is included to lookup users by wallet address or email. Start by
setting some environment variables (the `SUPABASE_SERVICE_ROLE_KEY` can be taken
from the Supabase UI).

```text
export SUPABASE_URL=https://fxaswgyrcqnnzibvrvme.supabase.co
export SUPABASE_SERVICE_ROLE_KEY=secret
```

Then to lookup a user by email address:

```text
yarn lookup hello@example.com
```

or wallet address:

```text
yarn lookup 0x4BE19B09a607471B4eCaCeE6144C09efb6e9779f
```

or for a CSV that contains emails or wallet addresses:

```text
yarn lookup example.csv
```

## Node version

We need to define the supported Node version in various places. For example,
for EAS we need to specify the version in the `eas.json` file, whereas for
installing locally we need to specify the version in the package.json.

To keep these files in sync the `.node-version` file should be considered the
source of truth for defining the supported Node version. After updating the file
run the following script to sync in all other files.

```text
./bin/sync-node-versions.sh
```

We run a CI check to assert that the version is in sync across the various files.
