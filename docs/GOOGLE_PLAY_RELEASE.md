# Google Play release readiness

## Ready in the repository

- Android application ID: `com.andrewabadir.snapville`; preserve it if this is an update to an existing Play listing.
- Capacitor 8 targets Android API 36, which meets the current Google Play target API requirement for app updates.
- The Android build now includes `@capacitor-community/admob` for optional rewarded video boosters and Google UMP consent handling. Ads are requested only after a player explicitly chooses a booster; the web/PWA build does not include the native ad bridge. No banners, forced interstitials, analytics, or in-app purchases are added. Progress/settings use local storage. `MY PHOTOS` processes selected images in memory and does not send them to an app endpoint.
- The background music file is hosted remotely on a CloudFront URL and is requested when music playback is enabled; the hosting service may receive ordinary connection metadata.
- A 512×512 PNG icon is present at `assets/icon/snapville-512.png`.
- The Android build workflow can produce a signed AAB candidate when supplied the registered upload key and the next Play version code. The workflow only creates an artifact; it does not submit it to Play.

## Before building a Play upload

1. In Play Console, confirm whether this package already has a listing. Keep the application ID identical for an update.
2. Check the highest version code already uploaded to any track and enter a higher value in the workflow's `version_code` input. The current starter value `1` is only for preview builds.
3. If the listing already uses Play App Signing, use the registered upload key, not an unrelated key. If the key is lost, resolve or reset it in Play Console before building.
4. Add these repository Actions secrets without committing the keystore:
   - `SNAPVILLE_ADMOB_APP_ID` (production Android AdMob app ID)
   - `SNAPVILLE_REWARDED_AD_UNIT_ID` (rewarded ad unit configured for one `booster` reward)
   - `SNAPVILLE_UPLOAD_KEYSTORE_BASE64`
   - `SNAPVILLE_UPLOAD_STORE_PASSWORD`
   - `SNAPVILLE_UPLOAD_KEY_ALIAS`
   - `SNAPVILLE_UPLOAD_KEY_PASSWORD`
5. Manually run **SnapVille Android Build**. It creates a signed AAB candidate artifact and does not publish it.

## Before submitting in Play Console

- Confirm the signed bundle's package ID, version name, version code, target API, and upload-key certificate against the existing Play Console app.
- Complete the store listing and app-content declarations, including Data safety. Ensure declarations and any privacy policy match actual behavior and third-party services.
- The app icon is present in the repository. Check whether the Play listing already has the required feature graphic and screenshots; those assets are not currently in the repository.
- Review the remote music host's privacy and retention terms before finalizing disclosures.
- Configure the UMP consent message and privacy-options entry point in AdMob; update the app privacy policy and Play Data safety form to reflect the SDK before submission.
- Preview builds use Google's official test app/ad IDs. Replace them with your production IDs in repository secrets before a signed Play candidate build.

## Official references

- [Target API level requirements](https://support.google.com/googleplay/android-developer/answer/11926878)
- [Use Play App Signing](https://support.google.com/googleplay/android-developer/answer/9842756)
- [Data safety and user data](https://support.google.com/googleplay/android-developer/answer/10144311)
- [Google Play preview assets](https://support.google.com/googleplay/android-developer/answer/9866151)
- [Sign an app bundle from the command line](https://developer.android.com/build/building-cmdline)
