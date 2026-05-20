/* ================================================================
   MAIN APP - Application initialization and control
   ================================================================ */

import SpotifyAPI from './api-client.js';
import { StorageManager } from './storage.js';
import UIManager from './ui-manager.js';
import PlayerManager from './player-manager.js';
import ThemeManager from './theme-manager.js';
import AnimationManager from './animation-manager.js';

class SpotifyControlCenter {
  constructor() {
    this.spotify = new SpotifyAPI();
    this.ui = new UIManager();
    this.theme = new ThemeManager();
    this.animation = new AnimationManager();
    this.player = null;

    this.init();
  }

  async init() {
    console.log('Initializing Spotify Control Center...');

    // Load stored Client ID if exists
    const clientId = await StorageManager.getClientId();
    if (clientId) {
      await this.spotify.setClientId(clientId);
    }

    // Setup event listeners
    this.setupEventListeners();

    // Check if authenticated
    const token = await StorageManager.getAccessToken();
    if (token && !await StorageManager.isTokenExpired()) {
      await this.loadPlayer();
    } else {
      this.ui.showScreen('login');
    }

    // Hide loading screen
    this.ui.hideLoading();
  }

  setupEventListeners() {
    this.ui.elements.connectBtn?.addEventListener('click', () => this.authenticate());
    this.ui.elements.setupBtn?.addEventListener('click', () => this.ui.showScreen('settings'));
    this.ui.elements.saveSpotifyBtn?.addEventListener('click', () => this.saveClientId());
  }

  async saveClientId() {
    const clientId = this.ui.elements.clientId?.value?.trim();

    if (!clientId) {
      this.ui.showToast('Please enter a Client ID', 'error');
      return;
    }

    try {
      await this.spotify.setClientId(clientId);
      this.ui.showToast('Client ID saved successfully', 'success');
      // Optionally show the auth URL for manual setup
      const authUrl = await this.spotify.getAuthorizationURL();
      this.ui.showToast('Ready to authenticate', 'success');
    } catch (error) {
      console.error('Error saving Client ID:', error);
      this.ui.showToast('Failed to save Client ID', 'error');
    }
  }

  async authenticate() {
    try {
      const clientId = await StorageManager.getClientId();

      if (!clientId) {
        this.ui.showToast('Please set up Client ID first', 'error');
        this.ui.showScreen('settings');
        return;
      }

      const authUrl = await this.spotify.getAuthorizationURL();

      // Open auth window
      chrome.windows.create({
        url: authUrl,
        type: 'popup',
        width: 500,
        height: 600
      });

      // Listen for redirect and token exchange
      chrome.webRequest.onBeforeRequest.addListener(
        (details) => {
          const url = new URL(details.url);
          const code = url.searchParams.get('code');

          if (code) {
            this.exchangeCodeForToken(code);
            return { cancel: true };
          }
        },
        { urls: ['*://*/oauth-redirect/*'] },
        ['blocking']
      );
    } catch (error) {
      console.error('Authentication error:', error);
      this.ui.showToast('Authentication failed', 'error');
    }
  }

  async exchangeCodeForToken(code) {
    try {
      // Note: In a real implementation, you'd need a backend server to exchange the code
      // This is a simplified example
      this.ui.showToast('Authenticating...', 'info');

      // For now, simulate successful auth
      // In production, implement proper OAuth2 flow
      await this.loadPlayer();
    } catch (error) {
      console.error('Token exchange error:', error);
      this.ui.showToast('Failed to authenticate', 'error');
    }
  }

  async loadPlayer() {
    try {
      // Get user profile
      const user = await this.spotify.getCurrentUser();

      if (!user) {
        this.ui.showToast('Failed to load user profile', 'error');
        return;
      }

      // Update user info
      document.getElementById('user-name').textContent = user.display_name || user.email;
      document.getElementById('user-avatar').style.backgroundImage = user.images?.[0]?.url ? `url(${user.images[0].url})` : 'none';

      // Initialize player
      if (!this.player) {
        this.player = new PlayerManager(this.spotify, this.ui);
      }

      // Load playlists
      await this.loadPlaylists();

      // Show player screen
      this.ui.showScreen('player');
      this.ui.showToast(`Welcome, ${user.display_name}!`, 'success');
    } catch (error) {
      console.error('Load player error:', error);
      this.ui.showToast('Failed to load player', 'error');
    }
  }

  async loadPlaylists() {
    try {
      const playlistsData = await this.spotify.getPlaylists(50);

      if (!playlistsData?.items) return;

      const container = document.getElementById('playlists-list');
      if (!container) return;

      container.innerHTML = '';

      playlistsData.items.forEach(playlist => {
        const item = this.createPlaylistElement(playlist);
        container.appendChild(item);
      });

      // Cache playlists
      await StorageManager.savePlaylists(playlistsData.items);
    } catch (error) {
      console.error('Load playlists error:', error);
    }
  }

  createPlaylistElement(playlist) {
    const div = document.createElement('div');
    div.className = 'item';

    const image = playlist.images?.[0]?.url || '';
    const cover = document.createElement('img');
    cover.className = 'item-cover';
    cover.src = image;

    const content = document.createElement('div');
    content.className = 'item-content';

    const title = document.createElement('h4');
    title.className = 'item-title';
    title.textContent = playlist.name;

    const subtitle = document.createElement('p');
    subtitle.className = 'item-subtitle';
    subtitle.textContent = `${playlist.tracks?.total || 0} tracks`;

    content.appendChild(title);
    content.appendChild(subtitle);

    const playBtn = document.createElement('button');
    playBtn.className = 'item-play';
    playBtn.onclick = () => this.playPlaylist(playlist.uri);

    div.appendChild(cover);
    div.appendChild(content);
    div.appendChild(playBtn);

    return div;
  }

  async playPlaylist(playlistUri) {
    try {
      await this.spotify.play(playlistUri);
      this.ui.showToast('Playing playlist', 'success');
      setTimeout(() => this.player.updatePlayback(), 500);
    } catch (error) {
      console.error('Play playlist error:', error);
      this.ui.showToast('Failed to play playlist', 'error');
    }
  }

  // Search functionality
  async setupSearch() {
    const searchInput = document.getElementById('search-input');
    const clearBtn = document.getElementById('clear-search');
    const resultsContainer = document.getElementById('search-results');
    const filterBtns = document.querySelectorAll('.filter-btn');

    let currentSearchType = 'all';

    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentSearchType = btn.dataset.type;
      });
    });

    searchInput?.addEventListener('input', async (e) => {
      const query = e.target.value.trim();

      if (!query) {
        clearBtn.classList.add('hidden');
        resultsContainer.innerHTML = '';
        return;
      }

      clearBtn.classList.remove('hidden');

      try {
        const types = currentSearchType === 'all' 
          ? ['track', 'artist', 'album']
          : [currentSearchType === 'playlist' ? 'playlist' : currentSearchType];

        const results = await this.spotify.search(query, types, 20);

        this.displaySearchResults(results, resultsContainer);
      } catch (error) {
        console.error('Search error:', error);
      }
    });

    clearBtn?.addEventListener('click', () => {
      searchInput.value = '';
      clearBtn.classList.add('hidden');
      resultsContainer.innerHTML = '';
    });
  }

  displaySearchResults(results, container) {
    container.innerHTML = '';

    if (results.tracks?.items?.length > 0) {
      results.tracks.items.forEach(track => {
        const item = this.createTrackElement(track);
        container.appendChild(item);
      });
    }

    if (results.artists?.items?.length > 0) {
      results.artists.items.forEach(artist => {
        const item = this.createArtistElement(artist);
        container.appendChild(item);
      });
    }

    if (results.albums?.items?.length > 0) {
      results.albums.items.forEach(album => {
        const item = this.createAlbumElement(album);
        container.appendChild(item);
      });
    }

    if (container.children.length === 0) {
      container.innerHTML = '<div class="empty"><h3>No results found</h3></div>';
    }
  }

  createTrackElement(track) {
    const div = document.createElement('div');
    div.className = 'item';

    const image = track.album?.images?.[0]?.url || '';
    const cover = document.createElement('img');
    cover.className = 'item-cover';
    cover.src = image;

    const content = document.createElement('div');
    content.className = 'item-content';

    const title = document.createElement('h4');
    title.className = 'item-title';
    title.textContent = track.name;

    const subtitle = document.createElement('p');
    subtitle.className = 'item-subtitle';
    subtitle.textContent = track.artists?.[0]?.name || 'Unknown';

    content.appendChild(title);
    content.appendChild(subtitle);

    const playBtn = document.createElement('button');
    playBtn.className = 'item-play';
    playBtn.onclick = () => this.playTrack(track.uri);

    div.appendChild(cover);
    div.appendChild(content);
    div.appendChild(playBtn);

    return div;
  }

  createArtistElement(artist) {
    const div = document.createElement('div');
    div.className = 'item';

    const image = artist.images?.[0]?.url || '';
    const cover = document.createElement('img');
    cover.className = 'item-cover';
    cover.src = image;

    const content = document.createElement('div');
    content.className = 'item-content';

    const title = document.createElement('h4');
    title.className = 'item-title';
    title.textContent = artist.name;

    const subtitle = document.createElement('p');
    subtitle.className = 'item-subtitle';
    subtitle.textContent = `${artist.genres?.[0] || 'Artist'} • ${artist.followers?.total || 0} followers`;

    content.appendChild(title);
    content.appendChild(subtitle);

    div.appendChild(cover);
    div.appendChild(content);

    return div;
  }

  createAlbumElement(album) {
    const div = document.createElement('div');
    div.className = 'item';

    const image = album.images?.[0]?.url || '';
    const cover = document.createElement('img');
    cover.className = 'item-cover';
    cover.src = image;

    const content = document.createElement('div');
    content.className = 'item-content';

    const title = document.createElement('h4');
    title.className = 'item-title';
    title.textContent = album.name;

    const subtitle = document.createElement('p');
    subtitle.className = 'item-subtitle';
    subtitle.textContent = album.artists?.[0]?.name || 'Unknown';

    content.appendChild(title);
    content.appendChild(subtitle);

    div.appendChild(cover);
    div.appendChild(content);

    return div;
  }

  async playTrack(trackUri) {
    try {
      await this.spotify.play(null, trackUri);
      this.ui.showToast('Playing track', 'success');
      setTimeout(() => this.player.updatePlayback(), 500);
    } catch (error) {
      console.error('Play track error:', error);
      this.ui.showToast('Failed to play track', 'error');
    }
  }
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  window.app = new SpotifyControlCenter();
});

export default SpotifyControlCenter;
