# MOSQUITO Mobile App

A minimal React Native starter app for the MOSQUITO project.

## Setup

```bash
cd mobile-app
npm install
```

## Start the app

```bash
npm run start
```

## Run on Android emulator

```bash
npm run android
```

## Open in Android Studio

1. Run `npx expo prebuild -p android` to generate native Android files.
2. Open the generated `mobile-app/android` folder in Android Studio.
3. Build and run on an emulator or connected device.

## Backend configuration

When running on the Android emulator, the default backend host is configured as:

- `http://10.0.2.2:8000`

If you run the Laravel backend on a different host/port, update the `BACKEND_BASE` constant in `App.tsx`.

## Notes

- The current mobile app is a starter shell with basic story list loading.
- Authentication, story submit, and whisper interactions can be added next.
