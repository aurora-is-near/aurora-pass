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
is stored in secure storage and associated with the user's unique GUID. This
means that it is technically possible for a user to have multiple accounts
linked to the same wallet. It also supports multiple users on the same device
having their accounts linked to different wallets.

## Authentication flow

The diagram below shows the high-level authentication flow.

![Sign in flow](./docs/sign-in-flow.png)
