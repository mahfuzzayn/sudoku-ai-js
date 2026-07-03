# Build & Deploy Guide — Sudoku React Native

## Prerequisites

Before building, ensure **Java 17+** and the **Android SDK** are set up on your machine.

### 1. Install Java 17+ (if not installed)

```bash
# Option A: SDKMAN (recommended)
curl -s "https://get.sdkman.io" | bash
source "$HOME/.sdkman/bin/sdkman-init.sh"
sdk install java 17.0.12-tem

# Option B: Ubuntu/Debian with sudo
sudo apt install openjdk-17-jdk

# Verify
java -version   # Must show 17.x
```

### 2. Install Android SDK Command-Line Tools

```bash
# Download command-line tools
cd /tmp
curl -L -o cmdline-tools.zip "https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip"

# Set up SDK directory
export ANDROID_HOME="$HOME/android-sdk"
mkdir -p "$ANDROID_HOME"
unzip cmdline-tools.zip -d "$ANDROID_HOME"

# Restructure folder (cmdline-tools expects specific layout)
mkdir -p "$ANDROID_HOME/cmdline-tools"
mv "$ANDROID_HOME/cmdline-tools" "$ANDROID_HOME/cmdline-tools/latest" 2>/dev/null
# Actually do this:
rm -rf "$ANDROID_HOME/cmdline-tools"
mkdir -p "$ANDROID_HOME/cmdline-tools"
mv /tmp/cmdline-tools "$ANDROID_HOME/cmdline-tools/latest"
```

### 3. Accept Licenses & Install SDK Platforms

```bash
export JAVA_HOME="$HOME/.sdkman/candidates/java/current"
export PATH="$JAVA_HOME/bin:$PATH"
export ANDROID_HOME="$HOME/android-sdk"

# Accept all licenses
yes | "$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager" --sdk_root=$ANDROID_HOME --licenses

# Install required components
"$ANDROID_HOME/cmdline-tools/latest/bin/sdkmanager" --sdk_root=$ANDROID_HOME \
  "platforms;android-34" \
  "build-tools;34.0.0" \
  "platform-tools"
```

### 4. Set Environment Variables (add to `~/.bashrc`)

```bash
export JAVA_HOME="$HOME/.sdkman/candidates/java/current"
export ANDROID_HOME="$HOME/android-sdk"
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$PATH"
```

Then reload: `source ~/.bashrc`

---

## Build APK

From the `sudoku-react-native` directory:

```bash
cd /home/mahfuzzayn/Documents/Development/Exercises/sudoku-js-maza/sudoku-react-native

# 1. Install dependencies
npm install

# 2. Generate icon assets (already done — skip if assets exist)
# node generate-icons.js

# 3. Generate the Android bundle (JavaScript bundle + native code)
npx expo export --platform android

# 4. Build the APK using Gradle
cd android
./gradlew assembleRelease
```

The APK will be at:  
`android/app/build/outputs/apk/release/app-release.apk`

### Alternative: Build with EAS (Expo's Cloud Build)

If you don't have Android SDK locally, use EAS Build:

```bash
# 1. Install EAS CLI
npm install -g eas-cli

# 2. Log in to Expo (you need an Expo account)
npx eas login

# 3. Build for Android
npx eas build --platform android --profile production
```

EAS will upload the build to Expo servers. Download the APK from the Expo dashboard after the build completes.

---

## Deploy to Google Play Store

### 1. Prepare for Release

- **Increase versionCode** in `app.json` for each update
- **Generate a signed AAB** (Android App Bundle) — required for Play Store

```bash
# Generate a signing key (one time only)
keytool -genkey -v -keystore sudoku-upload-key.keystore \
  -alias sudoku-key \
  -keyalg RSA -keysize 2048 \
  -validity 10000

# Build signed AAB with EAS
npx eas build --platform android --profile production
```

### 2. Google Play Console Steps

1. Go to [Google Play Console](https://play.google.com/console/)
2. Create a new app:
   - **App name**: Sudoku
   - **Default language**: English
   - **App or game**: App
   - **Free or paid**: Free
3. Fill in **Store listing**:
   - Short description: "Challenge your mind with classic Sudoku puzzles"
   - Full description: describe all features (difficulty levels, hints, undo, timer, points system)
   - Screenshots: take screenshots from the app
   - Icon: use `assets/icon.png`
   - Feature graphic: create a 1024x500 promotional image
4. Fill in **App content**:
   - Ratings: complete questionnaire
   - Target audience: Everyone
   - Ads: None (unless you add them)
   - Privacy Policy: provide a privacy policy URL
5. Go to **Production** track:
   - Upload the `.aab` file from EAS build
   - Fill in release notes (e.g., "Initial release")
6. Review and publish

### 3. Update Flow

When you make changes:

1. Bump `version` in `app.json` (e.g., `1.0.1`)
2. Increment `versionCode` in `app.json` (e.g., `2`)
3. Rebuild with `npx eas build --platform android`
4. Upload the new AAB to Play Console

---

## Key Files

| File | Purpose |
|------|---------|
| `App.js` | Main app entry — wraps everything |
| `src/context/GameContext.js` | All game state (reducer pattern) |
| `src/utils/sudoku.js` | Puzzle generator (backtracking) |
| `src/utils/constants.js` | Config, colors, difficulty settings |
| `src/components/*.js` | UI components (Board, Cell, Numpad, Modals, etc.) |
| `app.json` | Expo config + Play Store metadata |
| `assets/` | App icons |

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `JAVA_HOME not set` | Run `export JAVA_HOME="$HOME/.sdkman/candidates/java/current"` |
| `SDK location not found` | Run `export ANDROID_HOME="$HOME/android-sdk"` before building |
| Build fails with SDK version error | Run sdkmanager to install the required platform version |
| EAS login hangs in terminal | Use `npx eas login --non-interactive` or open the URL in browser |
| App crashes on startup | Run `npx expo start` and use Expo Go on phone to debug first |
