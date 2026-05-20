/* ================================================================
   SPOTIFY API CLIENT - Full API integration
   ================================================================ */

import { StorageManager } from './storage.js';

export class SpotifyAPI {
  constructor() {
    this.baseURL = 'https://api.spotify.com/v1';
    this.authURL = 'https://accounts.spotify.com/api/token';
    this.clientId = null;
    this.redirectUri = this.getRedirectUri();
  }

  getRedirectUri() {
    return chrome.identity.getRedirectURL('spotify');
  }

  async setClientId(clientId) {
    this.clientId = clientId;
    await StorageManager.saveClientId(clientId);
  }

  async getAuthorizationURL() {
    const scope = [
      'user-read-private',
      'user-read-email',
      'user-read-playback-state',
      'user-modify-playback-state',
      'streaming',
      'user-read-recently-played',
      'user-top-read',
      'user-library-read',
      'user-library-modify',
      'playlist-read-private',
      'playlist-read-collaborative',
      'playlist-modify-public',
      'playlist-modify-private'
    ].join(' ');

    return `https://accounts.spotify.com/authorize?client_id=${this.clientId}&response_type=code&redirect_uri=${encodeURIComponent(this.redirectUri)}&scope=${encodeURIComponent(scope)}`;
  }

  async authenticate() {
    try {
      const token = await StorageManager.getAccessToken();
      if (token && !await StorageManager.isTokenExpired()) {
        return token;
      }

      const refreshToken = await StorageManager.getRefreshToken();
      if (refreshToken) {
        return await this.refreshAccessToken(refreshToken);
      }

      return null;
    } catch (error) {
      console.error('Authentication error:', error);
      return null;
    }
  }

  async refreshAccessToken(refreshToken) {
    try {
      const response = await fetch(this.authURL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          grant_type: 'refresh_token',
          refresh_token: refreshToken,
          client_id: this.clientId
        })
      });

      if (!response.ok) throw new Error('Token refresh failed');

      const data = await response.json();
      await StorageManager.saveToken(data.access_token, refreshToken, data.expires_in);
      return data.access_token;
    } catch (error) {
      console.error('Token refresh error:', error);
      await StorageManager.clearAuth();
      return null;
    }
  }

  async request(endpoint, options = {}) {
    const token = await this.authenticate();
    if (!token) throw new Error('Not authenticated');

    const url = `${this.baseURL}${endpoint}`;
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options.headers
    };

    const response = await fetch(url, {
      ...options,
      headers
    });

    if (response.status === 401) {
      await StorageManager.clearAuth();
      throw new Error('Unauthorized');
    }

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    return response.json();
  }

  // Playback endpoints
  async getCurrentPlayback() {
    try {
      return await this.request('/me/player');
    } catch (error) {
      console.error('Get current playback error:', error);
      return null;
    }
  }

  async play(context = null, track = null) {
    try {
      const body = {};
      if (context) body.context_uri = context;
      if (track) body.uris = [track];

      return await this.request('/me/player/play', {
        method: 'PUT',
        body: JSON.stringify(body)
      });
    } catch (error) {
      console.error('Play error:', error);
    }
  }

  async pause() {
    try {
      return await this.request('/me/player/pause', { method: 'PUT' });
    } catch (error) {
      console.error('Pause error:', error);
    }
  }

  async next() {
    try {
      return await this.request('/me/player/next', { method: 'POST' });
    } catch (error) {
      console.error('Next error:', error);
    }
  }

  async previous() {
    try {
      return await this.request('/me/player/previous', { method: 'POST' });
    } catch (error) {
      console.error('Previous error:', error);
    }
  }

  async seek(positionMs) {
    try {
      return await this.request(`/me/player/seek?position_ms=${positionMs}`, { method: 'PUT' });
    } catch (error) {
      console.error('Seek error:', error);
    }
  }

  async setVolume(volumePercent) {
    try {
      return await this.request(`/me/player/volume?volume_percent=${volumePercent}`, { method: 'PUT' });
    } catch (error) {
      console.error('Set volume error:', error);
    }
  }

  async setShuffle(state) {
    try {
      return await this.request(`/me/player/shuffle?state=${state}`, { method: 'PUT' });
    } catch (error) {
      console.error('Set shuffle error:', error);
    }
  }

  async setRepeat(state) {
    try {
      return await this.request(`/me/player/repeat?state=${state}`, { method: 'PUT' });
    } catch (error) {
      console.error('Set repeat error:', error);
    }
  }

  // User endpoints
  async getCurrentUser() {
    try {
      const user = await this.request('/me');
      await StorageManager.saveUserProfile(user);
      return user;
    } catch (error) {
      console.error('Get current user error:', error);
      return null;
    }
  }

  // Playlist endpoints
  async getPlaylists(limit = 20) {
    try {
      return await this.request(`/me/playlists?limit=${limit}`);
    } catch (error) {
      console.error('Get playlists error:', error);
      return { items: [] };
    }
  }

  async getPlaylistTracks(playlistId) {
    try {
      return await this.request(`/playlists/${playlistId}/tracks`);
    } catch (error) {
      console.error('Get playlist tracks error:', error);
      return { items: [] };
    }
  }

  async createPlaylist(name, description, isPublic = false) {
    try {
      const user = await this.getCurrentUser();
      return await this.request(`/users/${user.id}/playlists`, {
        method: 'POST',
        body: JSON.stringify({
          name,
          description,
          public: isPublic
        })
      });
    } catch (error) {
      console.error('Create playlist error:', error);
    }
  }

  // Search endpoints
  async search(query, types = ['track', 'artist', 'album'], limit = 20) {
    try {
      const typeString = types.join(',');
      return await this.request(`/search?q=${encodeURIComponent(query)}&type=${typeString}&limit=${limit}`);
    } catch (error) {
      console.error('Search error:', error);
      return { tracks: { items: [] }, artists: { items: [] }, albums: { items: [] } };
    }
  }

  // Liked songs endpoints
  async addToLiked(trackId) {
    try {
      await this.request(`/me/tracks?ids=${trackId}`, { method: 'PUT' });
      await StorageManager.addLikedSong(trackId);
    } catch (error) {
      console.error('Add to liked error:', error);
    }
  }

  async removeFromLiked(trackId) {
    try {
      await this.request(`/me/tracks?ids=${trackId}`, { method: 'DELETE' });
      await StorageManager.removeLikedSong(trackId);
    } catch (error) {
      console.error('Remove from liked error:', error);
    }
  }

  async checkIfLiked(trackId) {
    try {
      const response = await this.request(`/me/tracks/contains?ids=${trackId}`);
      return response[0];
    } catch (error) {
      console.error('Check if liked error:', error);
      return false;
    }
  }

  // Recommendation endpoints
  async getRecommendations(seedArtists = [], seedTracks = [], limit = 20) {
    try {
      const params = new URLSearchParams({
        limit,
        seed_artists: seedArtists.join(','),
        seed_tracks: seedTracks.join(',')
      });
      return await this.request(`/recommendations?${params}`);
    } catch (error) {
      console.error('Get recommendations error:', error);
      return { tracks: [] };
    }
  }

  // DJ Mode (Spotify DJ)
  async startDJSession() {
    try {
      return await this.request('/me/player/DJ', { method: 'POST' });
    } catch (error) {
      console.error('Start DJ session error:', error);
      return null;
    }
  }

  // Recently played
  async getRecentlyPlayed(limit = 20) {
    try {
      return await this.request(`/me/player/recently-played?limit=${limit}`);
    } catch (error) {
      console.error('Get recently played error:', error);
      return { items: [] };
    }
  }

  // Top tracks/artists
  async getTopTracks(limit = 20, timeRange = 'medium_term') {
    try {
      return await this.request(`/me/top/tracks?limit=${limit}&time_range=${timeRange}`);
    } catch (error) {
      console.error('Get top tracks error:', error);
      return { items: [] };
    }
  }

  async getTopArtists(limit = 20, timeRange = 'medium_term') {
    try {
      return await this.request(`/me/top/artists?limit=${limit}&time_range=${timeRange}`);
    } catch (error) {
      console.error('Get top artists error:', error);
      return { items: [] };
    }
  }

  // Devices
  async getDevices() {
    try {
      return await this.request('/me/player/devices');
    } catch (error) {
      console.error('Get devices error:', error);
      return { devices: [] };
    }
  }

  async transferPlayback(deviceId, play = false) {
    try {
      return await this.request('/me/player', {
        method: 'PUT',
        body: JSON.stringify({
          device_ids: [deviceId],
          play
        })
      });
    } catch (error) {
      console.error('Transfer playback error:', error);
    }
  }
}

export default SpotifyAPI;
