/* ================================================================
   UTILITIES - Helper functions
   ================================================================ */

// Debounce function
export function debounce(func, delay) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}

// Throttle function
export function throttle(func, limit) {
  let inThrottle;
  return function (...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

// Format time
export function formatTime(ms) {
  if (!ms || ms < 0) return '0:00';
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

// Parse hash for OAuth callback
export function parseHash() {
  const hash = window.location.hash.substring(1);
  const result = {};
  hash.split('&').forEach(pair => {
    const [key, value] = pair.split('=');
    result[key] = decodeURIComponent(value);
  });
  return result;
}

// Generate random string
export function generateRandomString(length = 16) {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
}

// SHA256 hash (for PKCE)
export async function sha256(str) {
  const buffer = new TextEncoder().encode(str);
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  return btoa(String.fromCharCode(...new Uint8Array(hashBuffer)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

// Truncate text
export function truncateText(text, maxLength = 30) {
  if (!text) return '';
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
}

// Check if array is empty
export const isEmpty = (arr) => !arr || arr.length === 0;

// Sort by property
export function sortByProperty(arr, prop, ascending = true) {
  return [...arr].sort((a, b) => {
    if (ascending) {
      return a[prop] > b[prop] ? 1 : -1;
    }
    return a[prop] < b[prop] ? 1 : -1;
  });
}

// Deep clone object
export function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj.getTime());
  if (obj instanceof Array) return obj.map(item => deepClone(item));
  if (obj instanceof Object) {
    const cloned = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        cloned[key] = deepClone(obj[key]);
      }
    }
    return cloned;
  }
}

// Get accent color
export function getAccentColor(name) {
  const colors = {
    spotify: '#1db954',
    purple: '#8b5cf6',
    blue: '#0a84ff',
    rose: '#ff375f',
    orange: '#ff9500',
    cyan: '#00bcd4'
  };
  return colors[name] || colors.spotify;
}

// Check if dark mode
export function isDarkMode() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

// Animate value change
export function animateValue(element, start, end, duration = 300) {
  const range = end - start;
  const increment = range / (duration / 16);
  let current = start;

  const timer = setInterval(() => {
    current += increment;
    if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
      element.textContent = end;
      clearInterval(timer);
    } else {
      element.textContent = Math.round(current);
    }
  }, 16);
}

// Add animation class and remove after
export function animateElement(element, animationName, duration = 300) {
  return new Promise((resolve) => {
    element.classList.add(animationName);
    setTimeout(() => {
      element.classList.remove(animationName);
      resolve();
    }, duration);
  });
}

// Convert RGB to Hex
export function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(x => {
    const hex = x.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}

// Convert Hex to RGB
export function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

// Get luminance (for text color determination)
export function getLuminance(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0.5;
  const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return luminance;
}

// Is URL valid
export function isValidUrl(string) {
  try {
    new URL(string);
    return true;
  } catch (_) {
    return false;
  }
}

// Get domain from URL
export function getDomain(url) {
  try {
    return new URL(url).hostname;
  } catch (_) {
    return '';
  }
}

// Performance metrics
export const performance_metrics = {
  marks: {},
  measures: {},

  mark(name) {
    this.marks[name] = Date.now();
  },

  measure(name, startMark, endMark) {
    if (!this.marks[startMark] || !this.marks[endMark]) return;
    this.measures[name] = this.marks[endMark] - this.marks[startMark];
    return this.measures[name];
  },

  clear() {
    this.marks = {};
    this.measures = {};
  }
};

export default {
  debounce,
  throttle,
  formatTime,
  parseHash,
  generateRandomString,
  sha256,
  truncateText,
  isEmpty,
  sortByProperty,
  deepClone,
  getAccentColor,
  isDarkMode,
  animateValue,
  animateElement,
  rgbToHex,
  hexToRgb,
  getLuminance,
  isValidUrl,
  getDomain,
  performance_metrics
};
