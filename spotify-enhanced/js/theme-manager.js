/* ================================================================
   THEME MANAGER - Advanced theming and customization
   ================================================================ */

import { StorageManager } from './storage.js';
import { getAccentColor, isDarkMode } from './utils.js';

export class ThemeManager {
  constructor() {
    this.currentTheme = 'system';
    this.currentAccent = 'spotify';
    this.customColors = {};
    this.init();
  }

  async init() {
    await this.loadSettings();
    this.setupListeners();
    this.applyTheme();
  }

  async loadSettings() {
    this.currentTheme = await StorageManager.getTheme() || 'system';
    this.currentAccent = await StorageManager.getAccent() || 'spotify';
    const settings = await StorageManager.getSettings();
    this.customColors = settings.customColors || {};
  }

  setupListeners() {
    // System theme preference listener
    const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    darkModeQuery.addEventListener('change', (e) => {
      if (this.currentTheme === 'system') {
        this.applyTheme();
      }
    });

    // Cursor position for dynamic glow
    if (localStorage.getItem('cursorGlow') !== 'false') {
      document.addEventListener('mousemove', (e) => {
        document.documentElement.style.setProperty('--mx', `${e.clientX / window.innerWidth * 100}%`);
        document.documentElement.style.setProperty('--my', `${e.clientY / window.innerHeight * 100}%`);
      });
    }
  }

  applyTheme() {
    let theme = this.currentTheme;

    if (theme === 'system') {
      theme = isDarkMode() ? 'dark' : 'light';
    }

    document.documentElement.setAttribute('data-theme', theme);

    // Apply CSS variables
    this.applyCSSVariables(theme);
  }

  applyCSSVariables(theme) {
    const root = document.documentElement;
    const isAmoled = this.currentTheme === 'amoled';

    if (theme === 'dark' || isAmoled) {
      root.style.setProperty('--bg', isAmoled ? '#000000' : '#121212');
      root.style.setProperty('--surface', isAmoled ? '#0a0a0a' : '#1e1e1e');
      root.style.setProperty('--surface2', '#2a2a2a');
      root.style.setProperty('--text', '#ffffff');
      root.style.setProperty('--muted', '#b3b3b3');
    } else {
      root.style.setProperty('--bg', '#ffffff');
      root.style.setProperty('--surface', '#f9f9f9');
      root.style.setProperty('--surface2', '#e9e9e9');
      root.style.setProperty('--text', '#191414');
      root.style.setProperty('--muted', '#666666');
    }

    // Apply accent color
    this.applyAccent(this.currentAccent);
  }

  async applyAccent(accent) {
    const root = document.documentElement;
    const color = getAccentColor(accent);

    root.style.setProperty('--primary', color);

    // Set opacity-based variant
    const hex = color.substring(1);
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    root.style.setProperty('--primary-rgb', `${r}, ${g}, ${b}`);
    root.style.setProperty('--glow', `rgba(${r}, ${g}, ${b}, 0.28)`);

    // Save preference
    await StorageManager.saveAccent(accent);
    this.currentAccent = accent;
  }

  async changeTheme(newTheme) {
    this.currentTheme = newTheme;
    await StorageManager.saveTheme(newTheme);
    this.applyTheme();
  }

  // Get current effective theme
  getEffectiveTheme() {
    if (this.currentTheme === 'system') {
      return isDarkMode() ? 'dark' : 'light';
    }
    return this.currentTheme;
  }

  // Create custom theme
  async createCustomTheme(name, colors) {
    const customTheme = {
      name,
      colors,
      created: new Date().toISOString()
    };

    const settings = await StorageManager.getSettings();
    if (!settings.customThemes) settings.customThemes = [];
    settings.customThemes.push(customTheme);
    await StorageManager.saveSettings(settings);

    return customTheme;
  }

  // Export theme
  async exportTheme() {
    return {
      theme: this.currentTheme,
      accent: this.currentAccent,
      customColors: this.customColors
    };
  }

  // Import theme
  async importTheme(themeData) {
    if (themeData.theme) await this.changeTheme(themeData.theme);
    if (themeData.accent) await this.applyAccent(themeData.accent);
    if (themeData.customColors) {
      this.customColors = themeData.customColors;
      const settings = await StorageManager.getSettings();
      settings.customColors = this.customColors;
      await StorageManager.saveSettings(settings);
    }
  }

  // Theme presets
  getThemePresets() {
    return {
      light: { bg: '#ffffff', text: '#191414', surface: '#f9f9f9' },
      dark: { bg: '#121212', text: '#ffffff', surface: '#1e1e1e' },
      amoled: { bg: '#000000', text: '#ffffff', surface: '#0a0a0a' },
      high_contrast: { bg: '#000000', text: '#ffffff', surface: '#1a1a1a' }
    };
  }

  // Animation settings
  async setAnimationSettings(settings) {
    const current = await StorageManager.getSettings();
    await StorageManager.saveSettings({
      ...current,
      animations: settings
    });

    if (settings.reduceMotion) {
      document.body.classList.add('reduce-motion');
    } else {
      document.body.classList.remove('reduce-motion');
    }
  }

  // Accessibility options
  async setAccessibilityOptions(options) {
    const current = await StorageManager.getSettings();
    await StorageManager.saveSettings({
      ...current,
      accessibility: options
    });

    if (options.highContrast) {
      document.body.classList.add('high-contrast');
    } else {
      document.body.classList.remove('high-contrast');
    }

    if (options.largerText) {
      document.body.classList.add('larger-text');
    } else {
      document.body.classList.remove('larger-text');
    }
  }
}

export default ThemeManager;
