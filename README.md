# Aurora Pass

Built with [React Native](https://reactnative.dev/) and [Expo](https://expo.dev).

## Getting started

Install dependencies using [yarn]:

```txt
yarn install
```

Install the [EAS CLI](https://github.com/expo/eas-cli) globally:

```txt
yarn global add eas-cli
```

Create a development build for your chosen platform:

```text
eas build -p ios --profile development --local
eas build -p android --profile development --local
```

Launch a simulator and drag the file output from the above command onto it to
install. For Android this will be an `.apk` file, whereas for iOS it will be
a `.tar.gz` file (which will need to be decompressed first).

Launch the Expo dev server with:

```txt
npx expo start --dev-client
```

## Builds

To build with EAS you will need to be added to the Aurora Labs organisation at
[expo.dev](https://expo.dev/), then install the EAS CLI as a global dependency:

And login using:

```txt
eas login
```

### Development builds

Before you start working on the app for the first time you will need a development
build. These can be created locally with:

```txt
eas build -p android --profile development --local
eas build -p ios --profile development --local
```

We will need to build a new development client whenever we add new native
dependencies. Otherwise there shouldn't be any need. For more details see
the [Expo docs](https://docs.expo.dev/develop/development-builds/introduction/).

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

Note that whenever we build for production the version number will be
incremented automatically in the `app.json` file. This change should be committed.
