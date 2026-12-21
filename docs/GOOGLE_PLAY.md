# Publishing Greedy Snake on Google Play

The Android app is a regular Android app in `android-app/`. It shows the game in a WebView and
carries the game files inside the app, so it works offline from the first launch and needs no
website check. The build copies `index.html`, `game.js`, `style.css` and `icons/` from the root of
this repository into the app, so every build has the current game. Web releases do not reach
Android players by themselves: a new bundle has to be built and uploaded.

Until December 21, 2026 the app was a Trusted Web Activity built with Bubblewrap. Testers Community
does not accept that kind of app, so it was replaced. The Bubblewrap settings were removed.

| Setting | Value |
|---------|-------|
| Package name (permanent after the first upload) | `io.github.nixekgnaw.greedysnake` |
| Target Android version | API 36 (Android 16), which Google Play requires for new apps |
| Minimum Android version | API 24 (Android 7.0) |
| Version | set in `android-app/app/build.gradle` (versionName and versionCode) |
| Upload key file and alias | `upload-key.keystore`, alias `upload` |

## Building and signing the app bundle

Build on the computer that holds the upload key. It needs JDK 17 or later and the Android SDK
(the SDK that Bubblewrap installed earlier works). Never commit the key or its passwords.

1. Get the latest code: `git clone https://github.com/nixekgnaw/greedysnake.git` or `git pull`.
2. In `android-app/`, create `local.properties` with the SDK path, for example
   `sdk.dir=C:\\Users\\you\\.bubblewrap\\android_sdk`.
3. In `android-app/`, create `keystore.properties` (it is ignored by git):

   ```properties
   storeFile=C:/Users/you/greedysnake-android/upload-key.keystore
   storePassword=...
   keyAlias=upload
   keyPassword=...
   ```

4. Run `gradlew bundleRelease` (Windows) or `./gradlew bundleRelease`. The signed bundle is
   `android-app/app/build/outputs/bundle/release/app-release.aab`.
5. Raise `versionCode` in `android-app/app/build.gradle` by one before each new upload.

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

Follow **Building and signing the app bundle** above.

### 6. Upload to internal testing

1. In Play Console, open **Test and release > Testing > Internal testing** and create a release.
2. Keep **Play App Signing** turned on when Play Console offers it.
3. Upload `android-app/app/build/outputs/bundle/release/app-release.aab`, add yourself as a tester and roll out the release.

### 7. Digital Asset Links (no longer needed)

The regular Android app does not need `.well-known/assetlinks.json`. The file that is already live on
nixekgnaw.github.io does no harm and can stay.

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

- Each release sets `versionName` in `android-app/app/build.gradle` to the new game version from `CHANGELOG.md`. A test checks that they match.
- Web changes reach Android players only when a new bundle is built and uploaded.
- Uploads are automatic. When a push to `main` changes `versionName`, the workflow `.github/workflows/play-release.yml` runs the tests, builds and signs the bundle, writes the release notes from `CHANGELOG.md`, uploads it to the closed testing track and sends it to Google review. Gradle Play Publisher picks the next `versionCode` from Google Play, so nobody edits it by hand.
- To check the whole chain without sending anything, start the workflow by hand in the Actions tab with mode `check`. It uploads the bundle into a draft that is thrown away.
- Google Play access needs no stored key. The workflow signs in to the Google Cloud project `greedy-snake-publishing` through workload identity federation, which only accepts this repository's `main` branch, and acts as the service account `play-uploader`. In Play Console, that account can only release Greedy Snake to testing tracks. The upload key and its passwords are secrets in the `google-play` environment of the repository. To stop automatic uploads, remove `play-uploader` in Play Console under Users and permissions.
- After Google grants production access, change `track` in the `play` block of `android-app/app/build.gradle` from `alpha` to `production`, and give `play-uploader` permission to release to production in Play Console.
