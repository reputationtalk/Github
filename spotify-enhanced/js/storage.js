/* ================================================================
   STORAGE - Local storage management
   ================================================================ */

const STORAGE_KEYS = {
  AUTH_TOKEN: 'spotify_access_token',
  REFRESH_TOKEN: 'spotify_refresh_token',
  CLIENT_ID: 'spotify_client_id',
  CLIENT_SECRET: 'spotify_client_secret',
  EXPIRY: 'spotify_token_expiry',
  USER_PROFILE: 'spotify_user_profile',
  SETTINGS: 'spotify_settings',
  PLAYLIST_CACHE: 'spotify_playlists_cache',
  LIKED_SONGS: 'spotify_liked_songs',
  HISTORY: 'spotify_history',
  THEME: 'spotify_theme',
  ACCENT: 'spotify_accent'
};

export class StorageManager {
  static async get(key) {
    return new Promise((resolve) => {
      chrome.storage.sync.get([key], (result) => {
        resolve(result[key] || null);
      });
    });
  }

  static async set(key, value) {
    return new Promise((resolve) => {
      chrome.storage.sync.set({ [key]: value }, resolve);
    });
  }

  static async remove(key) {
    return new Promise((resolve) => {
      chrome.storage.sync.remove([key], resolve);
    });
  }

  static async clear() {
    return new Promise((resolve) => {
      chrome.storage.sync.clear(resolve);
    });
  }

  // Auth tokens
  static async saveToken(accessToken, refreshToken, expiresIn) {
    const expiry = Date.now() + (expiresIn * 1000);
    await Promise.all([
      this.set(STORAGE_KEYS.AUTH_TOKEN, accessToken),
      this.set(STORAGE_KEYS.REFRESH_TOKEN, refreshToken),
      this.set(STORAGE_KEYS.EXPIRY, expiry)
    ]);
  }

  static async getAccessToken() {
    return this.get(STORAGE_KEYS.AUTH_TOKEN);
  }

  static async getRefreshToken() {
    return this.get(STORAGE_KEYS.REFRESH_TOKEN);
  }

  static async getTokenExpiry() {
    return this.get(STORAGE_KEYS.EXPIRY);
  }

  static async isTokenExpired() {
    const expiry = await this.getTokenExpiry();
    return !expiry || Date.now() > expiry;
  }

  // Client ID
  static async saveClientId(clientId) {
    return this.set(STORAGE_KEYS.CLIENT_ID, clientId);
  }

  static async getClientId() {
    return this.get(STORAGE_KEYS.CLIENT_ID);
  }

  // User profile
  static async saveUserProfile(profile) {
    return this.set(STORAGE_KEYS.USER_PROFILE, profile);
  }

  static async getUserProfile() {
    return this.get(STORAGE_KEYS.USER_PROFILE);
  }

  // Settings
  static async saveSettings(settings) {
    const current = await this.getSettings();
    return this.set(STORAGE_KEYS.SETTINGS, { ...current, ...settings });
  }

  static async getSettings() {
    return this.get(STORAGE_KEYS.SETTINGS) || {};
  }

  // Playlists cache
  static async savePlaylists(playlists) {
    return this.set(STORAGE_KEYS.PLAYLIST_CACHE, {
      playlists,
      timestamp: Date.now()
    });
  }

  static async getPlaylists() {
    const cached = await this.get(STORAGE_KEYS.PLAYLIST_CACHE);
    if (!cached) return null;
    // Cache valid for 1 hour
    if (Date.now() - cached.timestamp > 3600000) return null;
    return cached.playlists;
  }

  // Liked songs
  static async addLikedSong(trackId) {
    const liked = await this.get(STORAGE_KEYS.LIKED_SONGS) || {};
    liked[trackId] = true;
    return this.set(STORAGE_KEYS.LIKED_SONGS, liked);
  }

  static async removeLikedSong(trackId) {
    const liked = await this.get(STORAGE_KEYS.LIKED_SONGS) || {};
    delete liked[trackId];
    return this.set(STORAGE_KEYS.LIKED_SONGS, liked);
  }

  static async isLiked(trackId) {
    const liked = await this.get(STORAGE_KEYS.LIKED_SONGS) || {};
    return !!liked[trackId];
  }

  // History
  static async addToHistory(track) {
    const history = await this.get(STORAGE_KEYS.HISTORY) || [];
    history.unshift({ ...track, playedAt: Date.now() });
    // Keep only last 100 items
    return this.set(STORAGE_KEYS.HISTORY, history.slice(0, 100));
  }

  static async getHistory(limit = 50) {
    const history = await this.get(STORAGE_KEYS.HISTORY) || [];
    return history.slice(0, limit);
  }

  // Theme
  static async saveTheme(theme) {
    return this.set(STORAGE_KEYS.THEME, theme);
  }

  static async getTheme() {
    return this.get(STORAGE_KEYS.THEME);
  }

  // Accent color
  static async saveAccent(accent) {
    return this.set(STORAGE_KEYS.ACCENT, accent);
  }

  static async getAccent() {
    return this.get(STORAGE_KEYS.ACCENT) || 'spotify';
  }

  // Clear auth data
  static async clearAuth() {
    await Promise.all([
      this.remove(STORAGE_KEYS.AUTH_TOKEN),
      this.remove(STORAGE_KEYS.REFRESH_TOKEN),
      this.remove(STORAGE_KEYS.EXPIRY),
      this.remove(STORAGE_KEYS.USER_PROFILE)
    ]);
  }

  // Export all settings
  static async exportSettings() {
    return {
      settings: await this.getSettings(),
      theme: await this.getTheme(),
      accent: await this.getAccent()
    };
  }

  // Import settings
  static async importSettings(data) {
    if (data.settings) await this.saveSettings(data.settings);
    if (data.theme) await this.saveTheme(data.theme);
    if (data.accent) await this.saveAccent(data.accent);
  }
}

export default StorageManager;
