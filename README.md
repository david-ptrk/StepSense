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

## Known limitations

- Android only counts steps while the app is open (no step history API); the app saves today's total to the server every 10 seconds.
- The day does not roll over if the app stays open past midnight.
- No login rate limiting; SQLite is for local development only.