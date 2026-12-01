# SnapVille: Picture Puzzle

SnapVille is a picture puzzle game with a web build and an Android app wrapper.

## Play the current web build

https://andrewabadir.github.io/Jigsaw/

## Start the Android app

The Android wrapper uses Capacitor 8 and bundles the game files locally.

1. Install Node.js 22, Android Studio 2025.2.1 or newer, and Android SDK Platform 36.
2. In PowerShell, from the repository folder, run:

```powershell
npm install
npm run android:init
npm run android:open
```

3. In Android Studio, wait for Gradle sync, connect an Android device with USB debugging enabled (or create an emulator), and press **Run**.

After changing the web game or images, run `npm run android:sync` before building again.

Detailed instructions and Play publishing notes: [ANDROID.md](ANDROID.md).

## Android app identity

- App name: SnapVille
- Application ID: `com.andrewabadir.snapville`
- Capacitor major version: 8
- Target SDK: 36

## Automated Android builds

GitHub Actions builds a debug APK and an unsigned release AAB. The debug APK can be installed for device testing. The unsigned AAB needs an upload-key signing configuration before it can be uploaded to Google Play.
