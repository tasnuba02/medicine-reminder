# MediPulse — Smart Medicine Reminder

A React (Vite) + Tailwind CSS + Firebase web app that reminds you to take your
medicine and keeps nudging you until you confirm — or automatically marks the
dose as missed.

## Features

- Email/password registration and login (Firebase Authentication)
- Add, edit, and delete medicines (name, dosage, time, daily or custom-day repeat)
- **Confirmation-based reminder workflow:**
  1. At the scheduled time → browser notification "Time to take your medicine", dose status becomes **Waiting**
  2. +15 minutes, still unconfirmed → "You haven't confirmed taking your medicine"
  3. +30 minutes, still unconfirmed → final reminder
  4. +60 minutes, still unconfirmed → dose is automatically marked **Missed**
  5. Tapping **"I Took It"** at any point records the timestamp, marks the dose **Taken**, and stops all further reminders
- Dashboard with Today's medicines, Upcoming medicines, live status, and quick stats (Taken / Missed / Adherence %)
- Full History page with date, medicine, scheduled time, taken time, and status
- Clean, responsive, healthcare-themed UI

## How the reminder engine works

Each occurrence of a medicine (one per scheduled day) becomes a **dose**
document in Firestore, created automatically the first time it's needed for
that day (`doses/{medicineId}_{YYYY-MM-DD}`). A client-side engine
(`src/hooks/useReminderEngine.js`) watches all of today's doses and:

- schedules a timer for the next stage boundary (0 / 15 / 30 / 60 minutes past the scheduled time),
- fires a real browser notification and updates Firestore when a boundary is crossed,
- self-corrects if the tab was closed and reopened after a boundary already passed (it immediately shows the caught-up state instead of waiting),
- stops entirely as soon as a dose is marked Taken or Missed.

**Note:** because this is a pure client-side app (no backend server or push
service), reminders fire while the browser tab is open. If you want reminders
to keep firing even when the app is fully closed, you'd extend this with a
scheduled Cloud Function + Firebase Cloud Messaging — the Firestore schema
here (`doses` collection with `scheduledTime`/`stage`/`status`) is already
shaped to support that upgrade without redesigning the data model.

## 1. Install dependencies

```bash
npm install
```

## 2. Create a Firebase project

1. Go to the [Firebase console](https://console.firebase.google.com/) and create a new project.
2. In **Build → Authentication**, click "Get started" and enable the **Email/Password** sign-in method.
3. In **Build → Firestore Database**, click "Create database" and start in production mode (any region is fine).
4. In **Project settings → General → Your apps**, click the **Web** icon (`</>`) to register a new web app, and copy the config values shown.

## 3. Configure environment variables

```bash
cp .env.example .env
```

Paste your Firebase config values into `.env`:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

## 4. Deploy Firestore security rules and indexes

Copy the contents of `firestore.rules` into **Firestore Database → Rules** in
the Firebase console (or deploy via the Firebase CLI: `firebase deploy --only firestore:rules`).
These rules ensure a user can only read/write their own medicines and doses.

This app's Medicines list and History page both use a `where(uid ==) + orderBy(...)`
query, which Firestore serves via a composite index. `firestore.indexes.json`
already defines the two indexes needed. If you have the Firebase CLI set up,
deploy them with:

```bash
firebase deploy --only firestore:indexes
```

Otherwise, just run the app and use it normally — the first time each query
runs, Firestore will log an error in the browser console with a direct link
to auto-create the missing index in one click.

## 5. Run it

```bash
npm run dev
```

Open the printed local URL, register an account, allow browser notifications
when prompted, and add your first medicine.

## Project structure

```
src/
  components/       Reusable UI: Navbar, DoseCard, MedicineFormModal, etc.
  contexts/         AuthContext (Firebase auth state)
  hooks/            useMedicines, useDoses, useReminderEngine (the core logic)
  pages/            Login, Register, Dashboard, Medicines, History
  utils/            schedule.js (dates/adherence), notifications.js (Notification API)
  firebase.js       Firebase app/auth/firestore initialization
firestore.rules      Security rules for the medicines/doses collections
```

## Building for production

```bash
npm run build
npm run preview   # preview the production build locally
```

Deploy the contents of `dist/` to any static host (Firebase Hosting, Vercel,
Netlify, etc.). A `vercel.json` is included with the framework, build/output
settings, and a SPA rewrite rule pre-configured for Vercel specifically.

### Troubleshooting: "Rollup failed to resolve import '/src/main.jsx'"

This means Vite found `package.json` and `index.html` fine, but the `src/`
folder wasn't actually present in the code it built from. It's almost always
one of these:

1. **`src/` was never pushed to the repo Vercel deploys from.** Run
   `git status` / `git add -A` and confirm `src/main.jsx` shows up as tracked
   before pushing — a partial `git add`, a stray `.gitignore` rule, or
   uploading a zip through the Vercel dashboard without the `src` folder
   selected are the usual causes.
2. **Vercel's "Root Directory" project setting** must point to the folder
   that contains this `package.json` (e.g. `medicine-reminder` if it sits in
   a subfolder of your repo). If it's set wrong, the build can still find
   `package.json`/`index.html` in unexpected ways but not `src/`.
3. Double-check case sensitivity — Vercel builds on a case-sensitive Linux
   filesystem, so `Main.jsx` vs `main.jsx` matters even if your local machine
   (macOS/Windows) doesn't care.
