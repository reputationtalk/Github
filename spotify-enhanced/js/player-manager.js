/* ================================================================
   PLAYER MANAGER - Playback control and display
   ================================================================ */

import { formatTime } from './utils.js';
import { StorageManager } from './storage.js';

export class PlayerManager {
  constructor(spotifyAPI, uiManager) {
    this.api = spotifyAPI;
    this.ui = uiManager;
    this.currentPlayback = null;
    this.isPlaying = false;
    this.refreshInterval = 1000;
    this.updateTimer = null;

    this.elements = {
      albumArt: document.getElementById('album-art'),
      albumPlaceholder: document.getElementById('album-placeholder'),
      albumGlow: document.getElementById('album-glow'),
      trackTitle: document.getElementById('track-title'),
      trackArtist: document.getElementById('track-artist'),
      trackAlbum: document.getElementById('track-album'),
      currentTime: document.getElementById('current-time'),
      duration: document.getElementById('duration'),
      progressFill: document.getElementById('progress-fill'),
      progressBar: document.getElementById('progress-bar'),
      volumeSlider: document.getElementById('volume-slider'),
      volumeValue: document.getElementById('volume-value'),
      playBtn: document.getElementById('play-btn'),
      pauseIcon: document.getElementById('pause-icon'),
      playIcon: document.getElementById('play-icon'),
      prevBtn: document.getElementById('prev-btn'),
      nextBtn: document.getElementById('next-btn'),
      shuffleBtn: document.getElementById('shuffle-btn'),
      repeatBtn: document.getElementById('repeat-btn'),
      repeatText: document.getElementById('repeat-text'),
      likeBtn: document.getElementById('like-btn'),
      muteBtn: document.getElementById('volume-btn')
    };

    this.init();
  }

  init() {
    this.setupEventListeners();
    this.startPlaybackUpdate();
  }

  setupEventListeners() {
    this.elements.playBtn?.addEventListener('click', () => this.togglePlayPause());
    this.elements.prevBtn?.addEventListener('click', () => this.previous());
    this.elements.nextBtn?.addEventListener('click', () => this.next());
    this.elements.shuffleBtn?.addEventListener('click', () => this.toggleShuffle());
    this.elements.repeatBtn?.addEventListener('click', () => this.cycleRepeat());
    this.elements.likeBtn?.addEventListener('click', () => this.toggleLike());
    this.elements.progressBar?.addEventListener('click', (e) => this.seek(e));
    this.elements.volumeSlider?.addEventListener('input', (e) => this.setVolume(e.target.value));
    this.elements.muteBtn?.addEventListener('click', () => this.toggleMute());
  }

  async startPlaybackUpdate() {
    this.updatePlayback();
    this.updateTimer = setInterval(() => this.updatePlayback(), this.refreshInterval);
  }

  stopPlaybackUpdate() {
    if (this.updateTimer) {
      clearInterval(this.updateTimer);
    }
  }

  async updatePlayback() {
    try {
      const playback = await this.api.getCurrentPlayback();
      if (!playback) return;

      this.currentPlayback = playback;
      this.updateUI(playback);
    } catch (error) {
      console.error('Update playback error:', error);
    }
  }

  updateUI(playback) {
    if (!playback || !playback.item) {
      this.showEmpty();
      return;
    }

    const track = playback.item;

    // Update track info
    this.elements.trackTitle.textContent = track.name || 'Unknown';
    this.elements.trackArtist.textContent = track.artists?.[0]?.name || 'Unknown Artist';
    this.elements.trackAlbum.textContent = track.album?.name || '';

    // Update album art
    const albumImage = track.album?.images?.[0];
    if (albumImage) {
      this.elements.albumArt.src = albumImage.url;
      this.elements.albumArt.style.display = 'block';
      this.elements.albumPlaceholder.style.display = 'none';
      this.elements.albumGlow.style.backgroundImage = `url(${albumImage.url})`;
      this.updateBackgroundArt(albumImage.url);
    }

    // Update playback state
    this.isPlaying = playback.is_playing;
    this.updatePlayPauseButton();
    this.updateProgress(playback);
    this.updateShuffle(playback.shuffle_state);
    this.updateRepeat(playback.repeat_state);
    this.updateVolume(playback.device?.volume_percent || 0);

    // Update liked status
    this.checkIfLiked(track.id);

    // Add to history
    StorageManager.addToHistory(track);
  }

  updateProgress(playback) {
    const duration = playback.item?.duration_ms || 0;
    const position = playback.progress_ms || 0;

    this.elements.currentTime.textContent = formatTime(position);
    this.elements.duration.textContent = formatTime(duration);

    if (duration > 0) {
      const percentage = (position / duration) * 100;
      this.elements.progressFill.style.width = `${percentage}%`;
    }
  }

  updatePlayPauseButton() {
    if (this.isPlaying) {
      this.elements.playIcon.classList.add('hidden');
      this.elements.pauseIcon.classList.remove('hidden');
    } else {
      this.elements.playIcon.classList.remove('hidden');
      this.elements.pauseIcon.classList.add('hidden');
    }
  }

  updateShuffle(state) {
    this.elements.shuffleBtn.classList.toggle('active', state);
  }

  updateRepeat(state) {
    this.elements.repeatBtn.classList.toggle('active', state !== 'off');
    if (state === 'off') this.elements.repeatText.textContent = 'Repeat';
    else if (state === 'context') this.elements.repeatText.textContent = 'Repeat All';
    else if (state === 'track') this.elements.repeatText.textContent = 'Repeat One';
  }

  updateVolume(percent) {
    this.elements.volumeSlider.value = percent;
    this.elements.volumeValue.textContent = `${Math.round(percent)}%`;
  }

  async checkIfLiked(trackId) {
    const isLiked = await StorageManager.isLiked(trackId);
    this.elements.likeBtn.classList.toggle('liked', isLiked);
  }

  showEmpty() {
    this.elements.trackTitle.textContent = 'No track playing';
    this.elements.trackArtist.textContent = '—';
    this.elements.trackAlbum.textContent = '';
    this.elements.albumArt.style.display = 'none';
    this.elements.albumPlaceholder.style.display = 'grid';
    this.elements.progressFill.style.width = '0%';
  }

  // Playback controls
  async togglePlayPause() {
    if (this.isPlaying) {
      await this.api.pause();
    } else {
      await this.api.play();
    }
    setTimeout(() => this.updatePlayback(), 100);
  }

  async next() {
    await this.api.next();
    setTimeout(() => this.updatePlayback(), 200);
  }

  async previous() {
    await this.api.previous();
    setTimeout(() => this.updatePlayback(), 200);
  }

  async toggleShuffle() {
    if (this.currentPlayback) {
      await this.api.setShuffle(!this.currentPlayback.shuffle_state);
      setTimeout(() => this.updatePlayback(), 100);
    }
  }

  async cycleRepeat() {
    let nextState = 'context';
    if (this.currentPlayback?.repeat_state === 'context') nextState = 'track';
    else if (this.currentPlayback?.repeat_state === 'track') nextState = 'off';

    await this.api.setRepeat(nextState);
    setTimeout(() => this.updatePlayback(), 100);
  }

  async seek(event) {
    if (!this.currentPlayback?.item) return;
    const duration = this.currentPlayback.item.duration_ms;
    const rect = this.elements.progressBar.getBoundingClientRect();
    const percent = (event.clientX - rect.left) / rect.width;
    const position = Math.max(0, Math.min(duration, percent * duration));

    await this.api.seek(Math.round(position));
    setTimeout(() => this.updatePlayback(), 100);
  }

  async setVolume(percent) {
    await this.api.setVolume(Math.round(percent));
  }

  toggleMute() {
    if (this.elements.volumeSlider.value > 0) {
      this.elements.volumeSlider.value = 0;
      this.setVolume(0);
    } else {
      this.elements.volumeSlider.value = 70;
      this.setVolume(70);
    }
  }

  // Like management
  async toggleLike() {
    if (!this.currentPlayback?.item) return;
    const trackId = this.currentPlayback.item.id;
    const isLiked = await StorageManager.isLiked(trackId);

    if (isLiked) {
      await this.api.removeFromLiked(trackId);
    } else {
      await this.api.addToLiked(trackId);
    }

    this.checkIfLiked(trackId);
  }

  // Background art
  updateBackgroundArt(imageUrl) {
    const bgContainer = document.getElementById('bg-container');
    if (bgContainer) {
      bgContainer.style.setProperty('--art', `url(${imageUrl})`);
    }
  }

  // Cleanup
  destroy() {
    this.stopPlaybackUpdate();
  }
}

export default PlayerManager;
