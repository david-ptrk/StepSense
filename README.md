# StepSense

A step-counting app: an Expo (React Native) phone app plus a Next.js backend and web dashboard.

## Structure

- `mobile/` Expo app: live step counting, login, History tab, daily goal
- `web/` Next.js app: API (`/api/*`), SQLite database (Drizzle), web dashboard

## Run the web app

```bash
cd web
npm install
npx drizzle-kit push        # creates the SQLite database
npm run dev -- -H 0.0.0.0   # reachable from your phone on the same Wi-Fi
```

## Run the mobile app

The pedometer needs the `ACTIVITY_RECOGNITION` permission, which Expo Go does not include, so a development build is required.

```bash
cd mobile
npm install
echo "EXPO_PUBLIC_API_URL=http://YOUR-LAPTOP-IP:3000" > .env.local
npx eas-cli@latest build --profile development --platform android   # install the APK once
npx expo start --dev-client
```

## Background step counting

Steps are counted by a foreground service (`expo-android-pedometer`), so they keep counting when the app is closed. A notification shows while counting is on, and the Start/Stop button on the home screen turns it on and off. The app syncs the last 7 days to the server when it opens, and today's total every 15 seconds while it is open.

`patches/expo-android-pedometer+2.0.0.patch` enables `BuildConfig` for that package, which its own build file is missing. It is applied automatically on install (`postinstall`). If you upgrade the package, check whether the patch is still needed.

## Known limitations

- Android only.
- Step history belongs to the phone, not the account: a second account on the same phone sees the same steps.
- Some phones stop background services aggressively; the package has helpers for battery and autostart settings, which are not wired into the app yet.
- No deployment setup: SQLite and a laptop-based server, for local development only.