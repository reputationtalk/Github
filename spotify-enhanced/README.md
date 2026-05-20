# Spotify Control Center - Chrome Extension

**Version 6.0.0** | Premium A+ Spotify Controller with Material 3 Design

## 🎵 Features

### Premium Design
- **Material 3 Expressive Theme** - Modern, fluid, and beautiful UI with smooth animations
- **Multiple Themes** - Light, Dark, and AMOLED modes with system preference support
- **6 Accent Colors** - Spotify Green, Purple, Blue, Rose, Orange, and Cyan
- **Customizable Glass Morphism** - Adjustable transparency and blur effects
- **Smooth Animations** - Fluid transitions and interactions throughout the app
- **Particle Effects** - Optional dynamic particle system for enhanced visuals

### Playback Control
- **Full Playback Control** - Play, pause, next, previous, shuffle, and repeat
- **Volume Control** - Visual volume slider with mute button
- **Progress Bar** - Seekable progress with time display
- **Now Playing** - Album art, track title, artist, and album information
- **Like Management** - Save your favorite tracks instantly
- **Real-time Updates** - Auto-refresh playback state

### Music Library
- **Playlists** - Browse and play your Spotify playlists
- **Advanced Search** - Search songs, artists, albums, and playlists
- **Search Filters** - Filter results by type
- **Recent History** - View your recently played tracks
- **Recommendations** - Get personalized recommendations

### DJ Mode
- **Spotify DJ** - Launch personalized DJ sessions
- **Top Tracks** - View your top tracks by time range
- **Top Artists** - See your top artists

### Customization
- **Theme Personalization** - Choose from multiple themes and accent colors
- **Animation Control** - Toggle smooth animations
- **Particle Effects** - Enable/disable particle system
- **Reduce Motion** - Accessibility option for users with motion sensitivity
- **God Mode Visuals** - Advanced visual effects (optional)
- **Cursor Glow** - Dynamic cursor tracking effects

### Developer Features
- **Full Spotify Web API** - Complete integration with Spotify's modern Web API
- **OAuth2 Authentication** - Secure authentication with Spotify
- **Token Management** - Automatic token refresh and expiry handling
- **Error Handling** - Graceful error handling and user feedback
- **Performance Optimization** - Efficient caching and state management

## 🚀 Installation

### From Source (Developer Mode)

1. **Clone or extract the extension files**
   ```bash
   git clone <repo> spotify-extension
   cd spotify-extension
   ```

2. **Set up Spotify Developer Application**
   - Go to https://developer.spotify.com/dashboard
   - Create a new application
   - Accept the terms and create the app
   - You'll get your **Client ID** and **Client Secret**

3. **Load into Chrome**
   - Open `chrome://extensions/`
   - Enable "Developer mode" (top right)
   - Click "Load unpacked"
   - Select the extension folder

4. **Configure in Extension**
   - Click the extension icon
   - Go to Settings
   - Enter your Spotify Client ID
   - Click "Save & Connect"
   - Authorize with Spotify

## ⚙️ Configuration

### Spotify Setup
1. Get your **Client ID** from Spotify Developer Dashboard
2. The extension provides you a **Redirect URI** - use this in Spotify app settings
3. Enter the Client ID in Settings and save

### Theme & Appearance
- **Theme**: Choose between System, Light, Dark, or AMOLED
- **Accent Color**: Pick from 6 vibrant colors
- **Glass Opacity**: Adjust from 30% to 100%
- **Animations**: Toggle smooth transitions
- **Particles**: Enable/disable particle effects
- **Reduce Motion**: For accessibility

### Playback Settings
- **Auto-play**: Automatically play when selecting tracks
- **Show Notifications**: Notify when playing
- **Refresh Rate**: How often to update playback state (1-30 seconds)
- **Lyrics Display**: Show lyrics when available

## 🔐 Privacy & Security

- **No Data Collection**: We don't collect your personal data
- **Local Storage**: All settings stored locally in your browser
- **Spotify API Only**: Direct connection to Spotify's official API
- **Open Source**: Full transparency in code

## 📚 Usage Tips

### Player
- **Progress Bar**: Click to seek to specific position
- **Volume Slider**: Drag to adjust volume
- **Like Button**: Click heart to save tracks to Liked Songs
- **Shuffle/Repeat**: Click pills to toggle states

### Playlists
- **Play Playlist**: Click play button on any playlist
- **DJ Mode**: Get personalized DJ sessions

### Search
- **Filter Results**: Use filter buttons to narrow search
- **Quick Play**: Click play on any result to start playing

## 🎨 Material 3 Design

This extension follows Google's Material Design 3 (Material You) guidelines:
- **Expressive Color System** - Vibrant, customizable colors
- **Smooth Animations** - Fluid, purposeful motion
- **Accessibility First** - Support for reduced motion
- **Modern Typography** - Clean, readable fonts
- **Responsive Layout** - Works on all screen sizes

## 🐛 Troubleshooting

### Not connecting to Spotify?
- Verify your Client ID is correct
- Check the Redirect URI matches your Spotify app settings
- Try disconnecting and reconnecting

### No playback state?
- Ensure you have active Spotify app running
- Check your internet connection
- Verify permissions in extension settings

### Performance issues?
- Disable particle effects
- Lower glass opacity
- Disable animations

### Animation not smooth?
- Check if "Reduce Motion" is enabled
- Try disabling particle effects
- Lower refresh rate

## 🔄 Updates

The extension automatically stays up-to-date when new versions are released to the Chrome Web Store.

## 💬 Feedback & Support

- Found a bug? Check our issue tracker
- Want a feature? Submit a feature request
- Have questions? Check the FAQ or documentation

## 📄 License

This extension is provided as-is for personal use.

## 🙏 Credits

- Built with Chrome Extension APIs
- Powered by Spotify Web API
- Designed with Material Design 3
- Material Icons by Google

---

**Enjoy your music with premium control!** 🎵
