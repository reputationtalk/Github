# Spotify Side Panel A+ Final

Full stable build with Grade A+ visual polish, clean aligned SVG icons, robust playlist/search cover art fallbacks, God Mode-style background and glow, Spotify DJ, search, playlists, liked songs, and Spotify Connect controls.

Install: unzip, load unpacked in chrome://extensions, copy Redirect URI from Settings to Spotify Developer Dashboard, paste Client ID, connect.


## Animation Upgrade
This build adds song-change transitions: when the track changes, old content slides left and blurs out, then the new album art, metadata, progress, controls, and volume row slide in from the right.

## Android 9.0+ APK Note
An Android Studio project scaffold is included under `android-project/`, with `minSdk 28` for Android 9.0+.
A compiled APK is not included because this environment does not include the Android SDK/Gradle runtime needed to sign/build APKs. Also, Chrome extension APIs do not run inside Android WebView, so a true native version requires replacing `chrome.*` APIs with native Android OAuth/storage code.
