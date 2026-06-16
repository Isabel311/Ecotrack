# EcoTrack Mobile

Native mobile companion for the existing EcoTrack web app.

## What is included

- Expo + React Native app scaffold
- Login and signup for personal and organisation accounts
- Dashboard with backend activity summary
- AI carbon calculator using `/api/analyze/personal`
- Recommendations screen fed by `/api/trending`
- Settings screen to switch API base URL for emulator vs real device

## Run it

```bash
cd mobile-app
npm install
npm start
```

## Backend note

The Flask backend still needs to run separately:

```bash
cd ..
python app.py
```

If you test on Android emulator, `http://10.0.2.2:5000` is the default.
If you test on a physical phone, update the API URL in the app settings to your computer's LAN IP.
