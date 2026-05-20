/* ================================================================
   UI MANAGER - DOM manipulation and event handling
   ================================================================ */

import { StorageManager } from './storage.js';
import { debounce } from './utils.js';

export class UIManager {
  constructor() {
    this.screens = {
      login: document.getElementById('login-screen'),
      settings: document.getElementById('settings-screen'),
      player: document.getElementById('player-screen')
    };

    this.elements = {
      connectBtn: document.getElementById('connect-btn'),
      setupBtn: document.getElementById('setup-btn'),
      backBtn: document.getElementById('back-btn'),
      clientId: document.getElementById('client-id'),
      toggleClientVisibility: document.getElementById('toggle-client-visibility'),
      redirectUri: document.getElementById('redirect-uri'),
      copyRedirect: document.getElementById('copy-redirect'),
      saveSpotifyBtn: document.getElementById('save-spotify-btn'),
      themeSelect: document.getElementById('theme-select'),
      accentColorBtns: document.querySelectorAll('.color-btn'),
      opacitySlider: document.getElementById('opacity-slider'),
      opacityValue: document.getElementById('opacity-value'),
      animationToggle: document.getElementById('animation-toggle'),
      particlesToggle: document.getElementById('particles-toggle'),
      blurToggle: document.getElementById('blur-toggle'),
      reduceMotion: document.getElementById('reduce-motion'),
      autoplayToggle: document.getElementById('autoplay-toggle'),
      notificationsToggle: document.getElementById('show-notifications'),
      lyricsToggle: document.getElementById('show-lyrics'),
      godModeToggle: document.getElementById('god-mode'),
      cursorGlowToggle: document.getElementById('cursor-glow'),
      dynamicIconToggle: document.getElementById('dynamic-icon'),
      clearCacheBtn: document.getElementById('clear-cache'),
      openWebPlayerBtn: document.getElementById('open-web-player'),
      disconnectBtn: document.getElementById('disconnect-btn'),
      settingsBtn: document.getElementById('settings-btn'),
      fullscreenBtn: document.getElementById('fullscreen-btn'),
      openSpotifyBtn: document.getElementById('open-spotify-btn'),
      tabBtns: document.querySelectorAll('.tab-btn'),
      toastContainer: document.getElementById('toast-container')
    };

    this.currentScreen = 'login';
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.loadTheme();
  }

  setupEventListeners() {
    // Button events
    this.elements.copyRedirect?.addEventListener('click', () => this.copyToClipboard(this.elements.redirectUri));
    this.elements.toggleClientVisibility?.addEventListener('click', () => this.togglePasswordVisibility());
    this.elements.settingsBtn?.addEventListener('click', () => this.showScreen('settings'));
    this.elements.backBtn?.addEventListener('click', () => this.showScreen('player'));
    this.elements.fullscreenBtn?.addEventListener('click', () => this.toggleFullscreen());
    this.elements.openSpotifyBtn?.addEventListener('click', () => this.openSpotifyWeb());
    this.elements.openWebPlayerBtn?.addEventListener('click', () => this.openSpotifyWeb());
    this.elements.disconnectBtn?.addEventListener('click', () => this.handleDisconnect());
    this.elements.clearCacheBtn?.addEventListener('click', () => this.handleClearCache());

    // Settings
    this.elements.themeSelect?.addEventListener('change', (e) => this.changeTheme(e.target.value));
    this.elements.accentColorBtns?.forEach(btn => {
      btn.addEventListener('click', (e) => this.changeAccent(e.target.dataset.color));
    });

    this.elements.opacitySlider?.addEventListener('input', (e) => {
      const value = Math.round(e.target.value * 100);
      this.elements.opacityValue.textContent = value + '%';
      this.updateGlassOpacity(e.target.value);
    });

    // Toggle switches
    this.elements.animationToggle?.addEventListener('change', (e) => this.toggleAnimations(e.target.checked));
    this.elements.particlesToggle?.addEventListener('change', (e) => this.toggleParticles(e.target.checked));
    this.elements.blurToggle?.addEventListener('change', (e) => this.toggleBlur(e.target.checked));
    this.elements.reduceMotion?.addEventListener('change', (e) => this.toggleReduceMotion(e.target.checked));

    // Tab buttons
    this.elements.tabBtns?.forEach(btn => {
      btn.addEventListener('click', (e) => this.switchTab(e.currentTarget.dataset.tab));
    });

    // Theme preference listener
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      this.updateSystemTheme();
    });
  }

  // Screen management
  showScreen(screenName) {
    Object.values(this.screens).forEach(screen => {
      screen.classList.remove('screen-active');
    });
    this.screens[screenName].classList.add('screen-active');
    this.currentScreen = screenName;
  }

  // Tab switching
  switchTab(tabName) {
    this.elements.tabBtns?.forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-tab="${tabName}"]`)?.classList.add('active');

    const panes = document.querySelectorAll('.tab-pane');
    panes.forEach(pane => pane.classList.remove('active'));
    document.getElementById(`${tabName}-tab`)?.classList.add('active');
  }

  // Clipboard
  async copyToClipboard(element) {
    const text = element.textContent;
    try {
      await navigator.clipboard.writeText(text);
      this.showToast('Copied to clipboard', 'success');
    } catch (err) {
      console.error('Failed to copy:', err);
      this.showToast('Failed to copy', 'error');
    }
  }

  // Toggle password visibility
  togglePasswordVisibility() {
    const input = this.elements.clientId;
    const btn = this.elements.toggleClientVisibility;
    if (input.type === 'password') {
      input.type = 'text';
      btn.textContent = 'Hide';
    } else {
      input.type = 'password';
      btn.textContent = 'Show';
    }
  }

  // Theme management
  async loadTheme() {
    const theme = await StorageManager.getTheme() || 'system';
    const accent = await StorageManager.getAccent() || 'spotify';

    if (this.elements.themeSelect) this.elements.themeSelect.value = theme;
    this.elements.accentColorBtns?.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.color === accent);
    });

    this.applyTheme(theme);
    this.applyAccent(accent);
  }

  changeTheme(theme) {
    StorageManager.saveTheme(theme);
    this.applyTheme(theme);
  }

  applyTheme(theme) {
    const isDark = theme === 'dark' || 
                   (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches) ||
                   theme === 'amoled';

    document.documentElement.setAttribute('data-theme', theme === 'system' ? (isDark ? 'dark' : 'light') : theme);
  }

  updateSystemTheme() {
    const theme = this.elements.themeSelect?.value || 'system';
    if (theme === 'system') {
      this.applyTheme('system');
    }
  }

  changeAccent(accent) {
    StorageManager.saveAccent(accent);
    this.applyAccent(accent);
    this.elements.accentColorBtns?.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.color === accent);
    });
  }

  applyAccent(accent) {
    document.documentElement.setAttribute('data-accent', accent);
  }

  // Glass effect
  updateGlassOpacity(opacity) {
    const value = opacity / 1;
    const elements = document.querySelectorAll('.glass, .surface');
    elements.forEach(el => {
      el.style.opacity = value;
    });
  }

  // Feature toggles
  toggleAnimations(enabled) {
    if (enabled) {
      document.body.classList.remove('reduce-animations');
    } else {
      document.body.classList.add('reduce-animations');
    }
    StorageManager.saveSettings({ animationsEnabled: enabled });
  }

  toggleParticles(enabled) {
    const canvas = document.getElementById('particle-canvas');
    if (canvas) {
      canvas.style.display = enabled ? 'block' : 'none';
    }
    StorageManager.saveSettings({ particlesEnabled: enabled });
  }

  toggleBlur(enabled) {
    const bg = document.getElementById('gradient-bg');
    if (bg) {
      bg.style.animation = enabled ? 'backgroundShift 15s ease-in-out infinite' : 'none';
    }
    StorageManager.saveSettings({ blurEnabled: enabled });
  }

  toggleReduceMotion(enabled) {
    if (enabled) {
      document.body.classList.add('reduce-motion');
    } else {
      document.body.classList.remove('reduce-motion');
    }
    StorageManager.saveSettings({ reduceMotion: enabled });
  }

  // Actions
  toggleFullscreen() {
    document.body.classList.toggle('fullmode');
  }

  openSpotifyWeb() {
    chrome.tabs.create({ url: 'https://open.spotify.com' });
  }

  async handleDisconnect() {
    if (confirm('Are you sure you want to disconnect from Spotify?')) {
      await StorageManager.clearAuth();
      this.showToast('Disconnected from Spotify', 'success');
      this.showScreen('login');
    }
  }

  async handleClearCache() {
    await StorageManager.remove('spotify_playlists_cache');
    this.showToast('Cache cleared', 'success');
  }

  // Notifications
  showToast(message, type = 'info', duration = 3000) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    this.elements.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'toastSlideOut 0.3s ease-out forwards';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  // Update player UI
  updatePlayerUI(playbackState) {
    if (!playbackState) return;

    // Update user info
    if (playbackState.device?.name) {
      document.getElementById('device-info').textContent = `Playing on: ${playbackState.device.name}`;
    }
  }

  // Loading states
  showLoading() {
    document.getElementById('loading-screen').style.display = 'flex';
  }

  hideLoading() {
    document.getElementById('loading-screen').style.display = 'none';
  }

  // Update values
  updateValue(elementId, value) {
    const el = document.getElementById(elementId);
    if (el) el.textContent = value;
  }

  // Set element data
  setElementData(elementId, data) {
    const el = document.getElementById(elementId);
    if (el) {
      Object.entries(data).forEach(([key, value]) => {
        el.dataset[key] = value;
      });
    }
  }

  // Show/hide element
  toggleElement(elementId, show = true) {
    const el = document.getElementById(elementId);
    if (el) {
      el.classList.toggle('hidden', !show);
    }
  }
}

export default UIManager;
