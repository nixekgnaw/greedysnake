# Publishing Greedy Snake on Google Play

The Android app is a Trusted Web Activity (TWA). A TWA is a small Android app that opens the
live web game full screen in Chrome, with no address bar. Because it loads the live page, every
weekly web release reaches Android players without a new upload. A new upload is needed only
when the Android wrapper itself changes.

The app is built with [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap), Google's
command-line tool for TWAs. The settings are in `android/twa-manifest.json`.

| Setting | Value |
|---------|-------|
| Package name (permanent after the first upload) | `io.github.nixekgnaw.greedysnake` |
| Opens | `https://nixekgnaw.github.io/greedysnake/` |
| Target Android version | API 36 (Android 16), which Google Play requires for new apps |
| Minimum Android version | API 24 (Android 7.0) |
| Version | name 1.1.0, code 1 |
| Upload key file and alias | `upload-key.keystore`, alias `upload` |

## What is prepared in this repository

- `manifest.webmanifest`, `sw.js` and `icons/`: the web app manifest, an offline service worker and the app icons.
- `privacy.html`: the privacy policy in English and Chinese.
- `android/twa-manifest.json`: the Bubblewrap settings for the Android app.
- `android/assetlinks.example.json`: the Digital Asset Links file to fill in and publish.
- `store/LISTING.md`: the store texts in English and Chinese, and answers for the App content forms.
- `store/graphics/` and `store/screenshots/`: the 512 px icon, feature graphics and phone screenshots.

## Steps that only Kexin can do

Do them in this order. Steps 1 and 4 to 6 happen on your own computer.

### 1. Make the new files live

Merge the `play-store` pull request into `main`. Then check that these pages open:

- https://nixekgnaw.github.io/greedysnake/privacy.html
- https://nixekgnaw.github.io/greedysnake/manifest.webmanifest

Bubblewrap downloads the icons from the live site, so this must happen before step 5.

### 2. Create the Google Play developer account

1. Go to https://play.google.com/apps/publish/signup and sign in with the Google account that should own the app.
2. Choose a personal account. An organization account needs a D-U-N-S number.
3. Accept the Developer Distribution Agreement.
4. Pay the one-time 25 US dollar registration fee with a credit card in your legal name. Google does not accept prepaid cards.
5. Verify your identity with a government ID, and verify your phone number and email address.
6. Personal accounts must also confirm access to an Android device with the Play Console mobile app.

Identity verification can take a few days.

### 3. Create the app in Play Console

1. Select **Create app**.
2. App name: `Greedy Snake`. Default language: English (United States). App or game: Game. Free or paid: Free.
3. Confirm the declarations on that page.

Free cannot be changed to paid later. In-app purchases can still be added later.

### 4. Make the upload key

Google Play signs the app for players with its own key (Play App Signing). You sign each upload
with your own upload key. Keep the key file and both passwords in a password manager and a backup.
Never commit the key to GitHub.

```bash
mkdir -p ~/greedysnake-android
cd ~/greedysnake-android
keytool -genkeypair -v -keystore upload-key.keystore -alias upload \
  -keyalg RSA -keysize 2048 -validity 10000
```

`keytool` comes with any JDK. Bubblewrap can also install a JDK for you in step 5.

### 5. Build the app bundle

```bash
npm install -g @bubblewrap/cli
cd ~/greedysnake-android
curl -o twa-manifest.json \
  https://raw.githubusercontent.com/nixekgnaw/greedysnake/main/android/twa-manifest.json
bubblewrap update --skipVersionUpgrade
bubblewrap build
```

- The first Bubblewrap run offers to download JDK 17 and the Android SDK, and asks you to accept the Android SDK license. That choice is yours.
- `bubblewrap build` asks for the two key passwords. It writes `app-release-bundle.aab`, which goes to Google Play, and `app-release-signed.apk`, which you can install on your own phone.
- To try the app on your phone first, connect the phone with USB debugging on and run `bubblewrap install`. Until step 7 is done, the app shows a small address bar at the top. That is expected.

### 6. Upload to internal testing

1. In Play Console, open **Test and release > Testing > Internal testing** and create a release.
2. Keep **Play App Signing** turned on when Play Console offers it.
3. Upload `app-release-bundle.aab`, add yourself as a tester and roll out the release.

### 7. Publish the Digital Asset Links file

This file proves that the app and the website belong to the same owner, which removes the address bar.
It must be at the root of the domain, so it goes in the `nixekgnaw.github.io` repository, not in this one.

1. In Play Console, open **Test and release > Setup > App signing** (also called App integrity). Copy the **SHA-256 certificate fingerprint** of the **App signing key certificate**.
2. In `~/greedysnake-android`, run:

   ```bash
   bubblewrap fingerprint add <PASTE_THE_SHA-256_HERE>
   bubblewrap fingerprint generateAssetLinks
   ```

   This writes `assetlinks.json` with both the Play key and your upload key. `android/assetlinks.example.json` shows the expected shape.
3. In the `nixekgnaw.github.io` repository, add the file as `.well-known/assetlinks.json`.
4. GitHub Pages skips folders that start with a dot unless it is told otherwise. If that repository has a `_config.yml`, add the line `include: [".well-known"]` to it. If it has no `_config.yml`, add an empty file named `.nojekyll` at its root.
5. Check that https://nixekgnaw.github.io/.well-known/assetlinks.json shows the file, then reopen the app. The address bar should be gone.

### 8. Fill in the store listing and the App content forms

Copy the texts, graphics and form answers from `store/LISTING.md`. Add the Chinese
(Simplified) translation under **Store presence > Main store listing > Manage translations**.
The content rating, target audience and data safety answers are your declarations, so read each question.

### 9. Run the closed test

Personal developer accounts created after November 13, 2023 must run a closed test with at least
12 testers who stay opted in for at least 14 days in a row before they can publish to production.

1. Open **Test and release > Testing > Closed testing** and create a track.
2. Upload the same bundle, or promote the internal release.
3. Add at least 12 testers by email list or Google Group, and share the opt-in link with them.
4. Keep the testers opted in for 14 days.

### 10. Apply for production and submit

After the 14 days, apply for production access in the Dashboard, answer the questions about the test,
then create a production release and send it for review. Google's review usually takes a few days.

## Later updates

- Each web release also sets `appVersionName` and `appVersion` in `android/twa-manifest.json` to the new game version from `CHANGELOG.md`. A test checks that they match. Raise `appVersionCode` by one only when a new bundle is uploaded to Google Play; `bubblewrap update` does that for you.

- Web changes, including the weekly releases, reach the Android app automatically.
- If the Android wrapper changes, such as a new icon, a new name or a new required Android version, run `bubblewrap update` (it raises the version code), then `bubblewrap build`, and upload the new bundle.
- Each August, Google raises the required target Android version. Updating Bubblewrap and running `bubblewrap update` picks up the new target.
