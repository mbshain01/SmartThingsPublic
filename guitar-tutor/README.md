# Fret Lesson

A beginner guitar tutor for acoustic guitar, electric guitar, and bass.

- Choose an instrument and, if needed, mirror the diagrams for left-handed playing
- Read sheet music on the correct clef, including rhythm and a note-naming quiz
- See finger numbers on a fretboard and on open-chord charts
- Listen through the microphone, get coaching on wrong notes, and review the notes you miss
- Practice with a metronome: tempo, tap tempo, and time signatures

```bash
npm install
npm run dev
```

## Run on an iPad or iPhone with Xcode

The `ios/` folder is a Capacitor wrapper that bundles the app, so it runs offline on iOS and iPadOS 15 or later.

You need a Mac with Xcode 26 or later and Node.js 22 or later.

```bash
git fetch origin cursor/guitar-tutor-8fb9
git checkout cursor/guitar-tutor-8fb9
cd guitar-tutor
npm install
npm run ios
```

`npm run ios` builds the app, copies it into the Xcode project, and opens `ios/App/App.xcodeproj`. The built web files are not committed, so run it before opening the project for the first time and after every change.

1. In Xcode, select the **App** project, then the **App** target, then **Signing & Capabilities**.
2. Choose your Apple ID team. If Xcode says the bundle identifier is taken, change it to something unique.
3. Connect your iPad, trust the Mac, and turn on **Settings > Privacy & Security > Developer Mode** on the iPad.
4. Pick the iPad as the run destination and press Run.
5. If iPadOS blocks the app, trust your developer certificate in **Settings > General > VPN & Device Management**.

Apps signed with a free Apple ID expire after 7 days. Run the project again from Xcode to renew it.
