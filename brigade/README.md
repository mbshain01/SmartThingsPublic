# Brigade

Multi-platform AI workforce app inspired by Sintra.ai (specialized AI employees + shared Brain + automations) and Marblism (prompt-to-app blueprints).

## Platforms

| Surface | Open with | Path |
| --- | --- | --- |
| **iOS** | **Xcode** | `ios/Brigade.xcodeproj` |
| **Android** | **Android Studio** | `android/` |
| Web + API | browser / Cursor | Next.js app in this folder |

Native apps call the same Brigade HTTP API (`/api/chat`, `/api/brain`, `/api/automations`, `/api/apps`).

## 1. Start the API (required for mobile)

```bash
cd brigade
npm install
npm run dev
```

API listens on `http://127.0.0.1:3000`. Without `OPENAI_API_KEY`, helpers run in sample mode.

## 2. iOS — Xcode

1. On a Mac, open **`ios/Brigade.xcodeproj`** in Xcode.
2. Select an iPhone simulator (or your device).
3. Set your **Team** under Signing & Capabilities.
4. Run (⌘R).
5. Simulator uses `http://127.0.0.1:3000` automatically.
6. On a physical device: **Settings → API base URL** → your Mac’s LAN IP (e.g. `http://192.168.1.20:3000`) or the published Brigade URL.

Bundle ID: `ai.brigade.workforce` · Deployment target: iOS 17+

## 3. Android — Android Studio

1. Open the **`android/`** folder in Android Studio (Open → select `brigade/android`).
2. Let Gradle sync finish.
3. Run on an emulator or device.
4. Emulator default API base is `http://10.0.2.2:3000` (maps to host localhost).
5. On a physical device: **Settings → API base URL** → your computer’s LAN IP or published URL.

Application ID: `com.brigade.app` · minSdk 26

## Features

- **AI employees** — Strategy, support, copy, social, email, data, SEO, ops, sales, builder
- **Brain** — Shared knowledge every helper reads
- **Chat** — Per-employee conversations
- **Automations** — Create + run on demand
- **App Builder** — Prompt → pages, schema, plan

## Web

```bash
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000).
