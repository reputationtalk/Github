# Spotify Premium A+ – Elite Player v6.0.0

A **premium-grade**, **production-ready** Spotify player with dual design themes (Spotify Dark & Apple Music Light), fluid animations, and full playback control. Available as both **Chrome Extension** and **Android App** (API 28+).

---

## ✨ Features

### 🎨 **Dual Themes**
- **Spotify Dark** - Ultra-dark background (#0F0F0F), neon green accent (#1DB954)
- **Spotify Ultra** - Pure black background (#0A0A0A), bright green (#1ed760)
- **Apple Music Light** - Light gray background (#F5F5F7), red accent (#FA243C)
- **6 Accent Colors** - Spotify, Apple, Berry, Blue, Purple, Orange

### 🎵 **Playback Control**
- Real-time track progress with seeking
- Play/Pause, Previous/Next, Shuffle, Repeat
- Volume control with visual feedback
- Current device display
- Like/Save tracks to library

### 🎶 **Music Discovery**
- Browse your playlists with cover art
- Spotify DJ for personalized mixes
- Full-featured search (songs, artists, albums)
- Liked songs library
- Market-aware search results

### ✨ **Fluid Animations**
- Album art slide transitions (exit left, enter right)
- Waveform real-time visualization
- Cursor depth glow effect
- Heart animation on like
- Smooth progress bar
- Glassmorphism blur effects

### 📱 **Platform Support**
- **Chrome**: Manifest V3, Side Panel UI
- **Android**: Jetpack Compose, Material Design 3, Android 9.0+

---

## 📦 Installation

### Chrome Extension

1. **Download** the ZIP from releases
2. **Extract** to a folder
3. Navigate to `chrome://extensions`
4. Enable **Developer Mode**
5. Click **Load unpacked** → Select the folder
6. In Settings, enter your Spotify Client ID
7. Click **Connect Spotify**

### Android App

1. **Download** the APK from releases
2. **Allow installation** from unknown sources in Settings
3. **Install** the APK
4. **Launch** and log in with your Spotify account

---

## 🔐 Spotify API Setup

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create a new app
3. Accept terms and create
4. Copy your **Client ID**
5. In Settings → Paste Client ID → Copy Redirect URI
6. In Spotify Dashboard, paste the Redirect URI in **Redirect URIs**
7. Click **Save** and you're done!

**Required Scopes:**
- `user-read-email`
- `user-read-private`
- `user-read-playback-state`
- `user-modify-playback-state`
- `user-read-currently-playing`
- `playlist-read-private`
- `playlist-read-collaborative`
- `user-library-read`
- `user-library-modify`

---

## 🎯 Key Specs

### Chrome Extension
- **Manifest Version**: MV3
- **Size**: ~500KB
- **Runtime**: No dependencies
- **Permissions**: storage, sidePanel, identity, tabs
- **Auth**: OAuth 2.0 with PKCE (no backend needed)

### Android App
- **Min SDK**: 28 (Android 9.0)
- **Target SDK**: 34 (Android 14)
- **Size**: ~50MB
- **Architecture**: arm64-v8a, armeabi-v7a
- **UI Framework**: Jetpack Compose
- **Language**: Kotlin

---

## 🎨 Customization

### Themes
Change themes via Settings → Appearance → Theme

### Accent Colors
- Spotify Green (`#1DB954`)
- Apple Red (`#FA243C`)
- Berry (`#C13D70`)
- Blue (`#0A84FF`)
- Purple (`#8B5CF6`)
- Orange (`#FF7A1A`)

### Animations
- Toggle individual animations in Settings
- Respects system `prefers-reduced-motion` setting
- GPU-accelerated with `will-change` optimization

---

## 🔧 Development

### Chrome Extension
```bash
chrome-extension/
├── manifest.json          # MV3 config
├── sidepanel.html         # Layout
├── sidepanel.js           # Logic
├── style.css              # Styling (680+ lines)
├── service-worker.js      # Auth handler
└── pwa-icons/            # Icons
```

### Android
```bash
# Build with Gradle
./gradlew assembleRelease

# Generated APK
app/build/outputs/apk/release/app-release.apk
```

---

## 📊 Performance

- **Chrome**: <100ms load time, smooth 60fps animations
- **Android**: Async/coroutine-based, lazy image loading, memory-optimized

### Optimizations
- CSS `will-change` for animations
- Coil image caching on Android
- Lazy playlist loading
- Efficient API polling (5s refresh)
- Progressive image optimization

---

## 🔐 Security

- **No backend server** - OAuth handled client-side
- **PKCE flow** - Secure authorization without client secret
- **Chrome Secure Context** - HTTPS requirement
- **Android Secure Storage** - EncryptedSharedPreferences for tokens

---

## 🎉 Version History

### v6.0.0 (Current)
- ✨ Dual design themes (Spotify + Apple Music)
- ✨ Fluid animations and transitions
- ✨ Android Jetpack Compose UI
- ✨ Material Design 3 support
- 🔧 Enhanced performance
- 🐛 Security improvements

---

## 📝 License

This project is provided as-is for personal use. Ensure you comply with [Spotify's Terms of Service](https://www.spotify.com/legal/end-user-agreement/).

---

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

---

## ❓ FAQ

**Q: Does this require a backend?**
A: No! All OAuth is handled client-side using PKCE flow.

**Q: Is my data safe?**
A: Yes. We only store your access token in encrypted storage (Chrome) or EncryptedSharedPreferences (Android).

**Q: Can I use this without a Spotify account?**
A: No. You need an active Spotify Premium or Free account.

**Q: Will this get me banned from Spotify?**
A: No. We use official Spotify APIs with proper authentication.

**Q: Can I modify and redistribute this?**
A: Check the license and Spotify's developer terms first.

---

## 🎵 Tech Stack

**Chrome:**
- HTML5 semantic structure
- CSS3 with animations & transitions
- Vanilla JavaScript (no frameworks)
- OAuth 2.0 with PKCE
- Spotify Web API

**Android:**
- Kotlin with coroutines
- Jetpack Compose for UI
- Material Design 3
- Retrofit for HTTP
- Coil for image loading
- EncryptedSharedPreferences for storage

---

## 🎉 Credits

Built with ❤️ for Spotify lovers who want a premium player experience.

---

## 📞 Support

For issues or questions:
1. Check the [FAQ](#-faq)
2. Review Spotify API [Documentation](https://developer.spotify.com/documentation/web-api/)
3. Open an issue on GitHub

---

**Enjoy your premium Spotify experience! 🎵✨**