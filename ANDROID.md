# SnapVille Android app

SnapVille is packaged as an Android application with Capacitor 8. The game remains the existing HTML/JavaScript game, and its image library is bundled locally.

## App identity

- App name: SnapVille
- Android application ID: `com.andrewabadir.snapville` — keep this unchanged when updating an existing Play listing
- Version name: `package.json` (currently `1.0.0`)
- Version code: `1` for preview builds; a Play upload uses the version code entered when manually starting the workflow
- Capacitor: 8.x
- Android target SDK: 36

## Build locally on Windows

Install Node.js 22, Android Studio 2025.2.1 or newer, and Android SDK Platform 36.

From the repository folder, open PowerShell and run:

```powershell
npm install
npm run android:init
npm run android:open
```

After changing the web game or its images, run:

```powershell
npm run android:sync
```

Then build/run from Android Studio.

## Cloud builds

Automatic GitHub Actions runs are disabled to conserve credits. The Android build is manual-only; the signed candidate workflow requires production AdMob IDs and the registered Play upload key.

Manually dispatch **SnapVille Android Build** with a `version_code` to create a signed AAB candidate. The build does not upload anything to Play Console. Before dispatching, add these GitHub Actions repository secrets:

- `SNAPVILLE_UPLOAD_KEYSTORE_BASE64`: the registered Play upload keystore, base64 encoded
- `SNAPVILLE_UPLOAD_STORE_PASSWORD`
- `SNAPVILLE_UPLOAD_KEY_ALIAS`
- `SNAPVILLE_UPLOAD_KEY_PASSWORD`

Use the registered upload key for an existing Play listing. Choose a version code greater than every code already uploaded to any Play track. The package ID must match the existing listing. Never commit the keystore or its passwords to Git.

The workflow signs the AAB with `jarsigner`, verifies the signature, and uploads a short-lived build artifact only. It never publishes to Play.

## Google Play checklist

- Confirm the Play Console app uses `com.andrewabadir.snapville`, and check the highest previously uploaded version code and registered upload key.
- The app targets API 36. Confirm Play Console account declarations and review forms before upload.
- `assets/icon/snapville-512.png` is present at 512×512. Confirm it is the final store icon; add the Play feature graphic and store screenshots if they are not already in Play Console.
- Publish a privacy policy and complete the Data safety declaration with the same disclosures. The current game stores progress and settings in browser local storage, handles picked photos in memory for a custom puzzle, and requests a remote background-music file from CloudFront when music is played. The checked source contains no login, analytics, ads, or in-app-purchase SDK. Recheck disclosures if these integrations change.

For the details and remaining release checklist, see [Google Play release readiness](docs/GOOGLE_PLAY_RELEASE.md).
