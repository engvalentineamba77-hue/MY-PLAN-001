# VALION Mobile

This Flutter mobile app is a native companion app for VALION STRATEGY, built with a bottom navigation shell and local sample data screens.

## Project structure

- `lib/main.dart` — app entrypoint and system UI configuration
- `lib/src/app.dart` — theme, navigation, and route handling
- `lib/src/screens/` — main screens for Home, Finance, Events, Notifications, and Profile
- `lib/src/widgets/` — reusable loading/error UI components
- `lib/src/config/` — shared color and theme constants
- `lib/src/data/` — sample data used by the screens

## Run the mobile app

From the project root:

```bash
bash valion_mobile/run.sh
```

The script will:

1. install Flutter dependencies
2. detect connected Android devices
3. launch the app with the correct Dart defines

## Notes

- The mobile app currently targets Android and iOS devices only.
- The current implementation uses sample data and a native navigation shell.
- To run on an Android emulator or device, make sure the Flutter SDK and Android SDK are installed.
- If you need a desktop test environment, note that the current project is mobile-first and does not guarantee desktop WebView support.
