# Android APK Project Scaffold

This folder is an Android Studio project scaffold for Android 9.0+ (`minSdk 28`).

Important: the Chrome extension cannot be converted directly into an APK because the extension depends on Chrome-only APIs such as `chrome.identity`, `chrome.storage`, `chrome.sidePanel`, and `chrome.action`. This scaffold opens Spotify Web Player in a native Android WebView as a starting point.

To build an APK:
1. Open this `android-project` folder in Android Studio.
2. Let Gradle sync.
3. Build > Build APK(s).

A true native APK version needs a native OAuth redirect flow and replacement code for the Chrome extension APIs.
