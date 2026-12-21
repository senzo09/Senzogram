# Senzogram mobile app

This repository now contains Capacitor native shells for Android and iOS, with the existing web app bundled locally inside each app. It is not a remote-site WebView.

## Build prerequisites

- Node.js 22+
- Android: Android Studio, Android SDK 36, and JDK 17+
- iOS: macOS with Xcode 16+ (iOS device installation/distribution also requires Apple signing)

## Android

1. Install dependencies: `npm install`
2. Refresh bundled web assets: `npm run sync`
3. Open the native project: `npm run android:open`
4. In Android Studio choose **Build > Build Bundle(s) / APK(s) > Build APK(s)**. For a command-line debug APK, run `cd android && ./gradlew assembleDebug`; output: `android/app/build/outputs/apk/debug/app-debug.apk`.

## iOS

1. On a Mac, install dependencies: `npm install`
2. Refresh bundled web assets: `npm run sync`
3. Open `ios/App/App.xcodeproj` in Xcode (`npm run ios:open`).
4. Select a simulator or signed device target and build. Device distribution requires an Apple Developer signing identity.

## App data and connectivity

The app interface and JavaScript are bundled. Remote Unsplash photos and Google Fonts still require internet access. Demo profile/actions are stored locally in WebView storage. This repository does not include production services, store credentials, or signed Android/iOS releases.
