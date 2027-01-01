# Kazeternal · 风不止，爱不止

A calm, premium social space for close relationships: real-time messages and voice notes, Circles (small groups), friends, translation that keeps the original, wellbeing tools, and 24 quick games — including live server-authoritative multiplayer rooms.

> **Build note:** the installable Android app is a **Capacitor WebView wrapper** around the React + Vite web app, not a fully native React Native app. It bundles the web build locally in the APK and talks to Supabase over HTTPS.

## Stack

- **Client:** React 19, TypeScript, Vite 7, React Router 7, TanStack Query, Zustand, React Hook Form + Zod, Lucide icons.
- **Design:** original Apple-inspired dark/light system with the brand palette — Obsidian `#111216`, Pearl `#F7F7F9`, Lavender `#B6A3FF`, Mint `#A6DCCB`, Peach `#F6C7B9`, Sky `#A8C9F5`. Fonts: Manrope (UI) and Fraunces (display).
- **Backend:** Supabase (PostgreSQL + Row Level Security, Realtime, Storage, Edge Functions).
- **Native shell:** Capacitor 7.6 (Android). Plugins: Status Bar, Keyboard, Splash Screen, App (deep links), Filesystem, Share, Haptics.
- **i18n:** 12 languages. English and Simplified Chinese are complete; Traditional Chinese is generated from Simplified; the other nine (Hindi, Japanese, Korean, Spanish, French, German, Portuguese, Arabic, Indonesian) cover navigation, auth and settings with English fallback, as noted on the Language screen.

## Features

- **Auth:** welcome, register, login, logout, email verification, password reset, deep-link callback (`kazeternal://auth/callback` on Android, `/auth/callback` on the web).
- **Home:** greeting, daily conversation starter, quick actions, recent conversations, online friends, Circles, game recommendations.
- **Chat:** direct messages and Circles with realtime messages, media (images, voice notes, files), emoji/stickers/GIFs, replies, reactions, edit, delete, pins, search, typing indicators, read receipts (only when enabled), unread badges, drafts, mute, archive, polls, circle announcements and message translation that preserves the original text.
- **Friends:** search by username, send/accept/decline requests, friend profiles, message, remove, report, block, live presence.
- **Games:** 24-title library, game detail pages, local/shared-screen formats and live rooms with room codes, ready-up, host start, rematch, scores, recent-session history. Six titles use server-authoritative realtime rooms (tic-tac-toe, Connect Four, rock-paper-scissors, guess-the-number, trivia battle, collaborative story); the rest are local conversation/word/trivia games. Trivia questions are stored in Supabase.
- **Profile & settings:** edit profile, theme, language, notification settings, privacy center, blocked users, wellbeing, account deletion (Edge Function), logout.
- **Safety:** RLS on all user data, client-side validation, no service-role key in the client, and no claim of end-to-end encryption.

## Project layout

```
src/                 React app (features, components, hooks, stores, i18n, styles)
supabase/migrations/ SQL schema, RLS policies and RPCs (001–006)
supabase/functions/  Edge Functions: translate, delete-account
supabase/seed/       trivia questions
scripts/             content generator, brand asset and Android icon/splash generators
resources/           brand source icons and splash artwork
android/             Capacitor Android project (generated; includes icons, splash, manifest)
public/              favicon, GIF stickers
```

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env` with the Supabase project's **public** client credentials:

   ```env
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon-key>
   # Optional: plain JSON or text release notes URL used by the soft version check in Settings.
   # Defaults to the repository's latest GitHub release.
   VITE_RELEASE_NOTES_URL=
   ```

   Never put a `service_role` key in `.env` or in the client.

3. Apply the SQL migrations in order (`supabase/migrations/001_core.sql` … `006_chat_privacy_polish.sql`) and seed `supabase/seed/trivia.sql` in the Supabase SQL editor (or with `psql`).

4. Create the public Storage bucket `media` with its policies from the migrations.

5. Deploy the Edge Functions:

   ```bash
   supabase functions deploy translate
   supabase functions deploy delete-account
   ```

   `translate` calls the public MyMemory translation API (no API key is stored in the app); `delete-account` requires the caller's own JWT.

6. In Supabase Auth → URL Configuration, set the Site URL and add redirect URLs:
   - `http://localhost:3000/auth/callback` (and your deployed web origin)
   - `kazeternal://auth/callback` for the Android app

   Email confirmation is enabled; the default Supabase email sender is rate-limited, so configure custom SMTP for production volume.

## Run and build the web app

```bash
npm run dev        # http://localhost:3000
npm run typecheck  # tsc -b --pretty false
npm run build      # typecheck + Vite production build into dist/
```

## Download and install the Android APK

Repository: **https://github.com/jimmy-code-create/kazeternal-app**

Every push to `main` runs the **Build Android APK** GitHub Actions workflow. It builds a fresh debug APK, uploads it as a workflow artifact, and attaches it to the **v1.0.3** GitHub Release.

### Option A — Download from GitHub Actions (newest build)

1. Open https://github.com/jimmy-code-create/kazeternal-app/actions and choose the latest green **Build Android APK** run on `main`.
2. Scroll to **Artifacts** at the bottom of the run page.
3. Click **Kazeternal-v1.0.3-debug-apk**. GitHub downloads a ZIP file.
4. Extract the ZIP. The APK inside is `Kazeternal-v1.0.3.apk`.

Artifacts are kept for 90 days. A GitHub account is needed to download artifacts.

### Option B — Download from the Release page (no login needed)

1. Open https://github.com/jimmy-code-create/kazeternal-app/releases.
2. Open the **Kazeternal v1.0.3** release.
3. Under **Assets**, tap **Kazeternal-v1.0.3.apk**.

### Install on an Android phone

1. Download `Kazeternal-v1.0.3.apk` onto the phone (or copy the file to the phone).
2. Open the file from **Files** or **Downloads**.
3. If Android asks, allow **Install unknown apps** for the app you used to open the file (browser or file manager). Find this in **Settings → Apps → Special app access → Install unknown apps**.
4. Tap **Install**, then **Open**. Android 6.0 or newer is required.

This APK is debug-signed. If a previous copy with a different signature is installed, uninstall it first. The app needs an internet connection.

### For repository owners: keep the workflow APK working

The workflow reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from repository **Secrets** or **Variables** (Settings → Secrets and variables → Actions). Add both with the public client values from `.env`. The build still succeeds without them, but the APK will not connect to Supabase.

## Build the Android APK locally

Requirements: JDK 21 and Android SDK platform 35 with build-tools 35.0.0.

```bash
npm run build
npx cap sync android
PYTHONPATH=.build-tools/pylib python3 scripts/make_android_assets.py   # optional: regenerate icons/splash
cd android && ./gradlew assembleDebug
```

Set `JAVA_HOME` and `ANDROID_HOME` to your JDK/SDK paths. The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`. Copy it to `release/Kazeternal-v1.0.3.apk` if you want the same filename as the CI build. APK files and `release/` are ignored by Git; download official builds from Actions or Releases.

Android specifics:
- Internet, microphone, camera, notification and media permissions are declared (camera/mic are marked optional hardware).
- `MainActivity` handles the `kazeternal://auth/callback` deep link.
- Launcher icon (adaptive + legacy + round) and splash screens are generated from `resources/` with Obsidian background `#111216`.
- The APK is **debug-signed** for direct installation. Release distribution requires your own signing key and a release build.

## Known limits and honest notes

- **Not fully native:** the APK is a Capacitor WebView wrapper; UI, realtime channels and games run in the bundled web app inside Android System WebView.
- **Localization:** only English and Simplified Chinese are complete; Traditional Chinese is converted; the other nine languages are partial (navigation/auth/settings) and fall back to English.
- **Content library:** seeded with the included datasets. Some decks are smaller than the PDF's maximum targets (for example, WYR has 300 prompts and trivia has 185 seeded questions); extra questions can be added in Supabase.
- **Media storage:** the `media` bucket is public-read by URL (unguessable paths) rather than signed URLs, because media URLs are stored directly on messages.
- **Privacy:** no end-to-end encryption is claimed. Transport is HTTPS to Supabase; at-rest and RLS protection are provided by Supabase.
- **Push notifications:** in-app notifications and realtime badges are implemented; OS push notifications are not configured (no FCM project keys included).
- **Payments/ads:** none.
- **Email delivery:** uses Supabase Auth defaults; custom SMTP is recommended.
- **Verification:** production build and typecheck pass; login, home, friend request/accept, direct chat with realtime delivery, message translation via the Edge Function, a full server-authoritative tic-tac-toe match with realtime lobby, local Would You Rather, and page routing for profile/games/settings/privacy/chats/friends/notifications were exercised against the live Supabase project. The APK was compiled with Gradle; it was not installed on a physical Android device or emulator in this environment.
