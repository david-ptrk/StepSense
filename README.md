# StepSense

A step-counting app: an Expo (React Native) phone app plus a Next.js backend and web dashboard.

## Structure

- `mobile/` Expo app with three tabs. Home: progress ring, counting switch, streak, distance & calorie estimates, and 7-day chart. History: weekly summary, bars and a daily list. Profile: daily goal, height and weight, reminder, achievements, background tips and account settings.
- `web/` Next.js app: API (`/api/*`), SQLite database (Drizzle), web dashboard with today's progress, goal, streak, a 7-day summary, a 14-day chart and achievements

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

## Daily reminder

A switch on the Profile tab turns on a daily notification at 8 PM (the phone's local time). It is scheduled on the phone, so it needs no server and works offline. The text is fixed ("Check your steps and keep your streak going"): it does not show today's count.

It schedules one reminder per day for the next 14 days and refreshes them whenever the app opens. If the app is open and you have already reached your goal, today's reminder is cancelled. If you reach your goal while the app is closed, today's reminder still fires, because only the open app can cancel it. The text is fixed ("Check your steps and keep your streak going") and does not show today's count.

It uses `expo-notifications`, which is native code, so the installed development build must include it. After adding or upgrading it, make a new build.

## Achievements

Seven badges: First goal, 3-day, 7-day and 30-day streaks, 10K and 20K days, and 100K total steps. They are checked on the server every time steps are saved, so the phone's regular sync is what awards them. A badge is stored with the date it was earned and is never removed, even if you later raise your goal. The list comes from `GET /api/stats`, and the badge rules are in `web/src/lib/achievements.ts`.

## Distance and calories

Home shows an estimate of the distance walked and calories burned today. Distance is steps times a stride of about 0.414 of your height. Calories are about 0.57 kcal per kg of body weight per km. Height and weight are set on the Profile tab and stored on the account (`heightCm`, `weightKg`), and until they are set the app assumes 170 cm and 70 kg. These are rough estimates, not measurements, and they are not shown on the web dashboard yet.

## Offline behaviour

Step counting never needs the server: the count comes from the phone's sensor, and the phone also keeps its own records of recent days. Without a connection:

- Home, History and the reminder keep working from the phone's own data.
- The goal, height and weight are saved on the phone. A change made offline is sent when the connection is back. If the same setting was changed somewhere newer (for example on the web), the newest change wins, judged by timestamps from the two devices' clocks.
- The streak, weekly summary and badges show the last numbers the phone saved, with a note saying so. Only the server calculates them.
- History falls back to the phone's own step records. Days before the account existed are skipped, matching the server's rule.
- Logging in, signing up and the account settings need the server.

When the connection returns, the app uploads every day it missed since its last successful sync (up to 30 days), and keeps the higher step count for each day.

The development build loads its code from the laptop, so a fully offline restart can only be tested with a release build.

## Known limitations

- Android only.
- Step history belongs to the phone, not the account. A new account ignores steps from before the day it was created (within about a day of grace), but two accounts used on the same phone can both receive that phone's steps from the same day.
- Some phones stop background services aggressively. The home screen has a card with shortcuts to the battery and autostart settings. On some phones the autostart screen cannot be opened, and the card says so.
- No deployment setup: SQLite and a laptop-based server, for local development only.
- Streaks are judged by your current daily goal for every past day, so raising the goal can shorten a streak. Badges already earned are kept.
- Saved copies on the phone (profile, streak, summary, badges) are cleared when you log out, so another account never sees them.

## Deployment

- **Backend and web:** Next.js on Vercel (Root Directory `web`, region Singapore), database on Turso (libSQL).
- **Environment variables** (set in Vercel): `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`.
- **Schema changes:** run `npx drizzle-kit push` with the two variables exported (type the token with `read -rsp` so it stays out of shell history).
- **Phone app:** `eas build --profile preview --platform android` produces an installable APK that talks to the Vercel server (address set in `eas.json`).
- **Local development:** without the Turso variables, the server uses a local `stepsense.db` file.

Known limitations: login rate limiting is in memory, so it is weaker on serverless; the free tiers of Vercel (personal use) and Turso have usage limits.