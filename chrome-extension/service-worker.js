// Spotify Premium A+ - Background Service Worker
// Handles OAuth authentication and background tasks

chrome.runtime.onInstalled.addListener(async () => {
  console.log('Spotify Premium A+ installed!');
  try {
    await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
    console.log('Side panel configured.');
  } catch (err) {
    console.error('Error configuring side panel:', err);
  }
});

// OAuth Configuration
const SCOPES = [
  'user-read-email',
  'user-read-private',
  'user-read-playback-state',
  'user-modify-playback-state',
  'user-read-currently-playing',
  'playlist-read-private',
  'playlist-read-collaborative',
  'user-library-read',
  'user-library-modify',
].join(' ');

// PKCE Utilities
const generateCodeChallenge = async (verifier) => {
  const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  return btoa(String.fromCharCode(...new Uint8Array(buffer)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
};

const generateRandomString = (length) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// OAuth Flow
const launchAuthFlow = (url) => {
  return new Promise((resolve, reject) => {
    chrome.identity.launchWebAuthFlow({ url, interactive: true }, (responseUrl) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
      } else {
        resolve(responseUrl);
      }
    });
  });
};

const authenticate = async () => {
  const { spotify_client_id: clientId } = await chrome.storage.local.get('spotify_client_id');
  if (!clientId) throw new Error('NO_CLIENT_ID');

  const redirectUri = chrome.identity.getRedirectURL();
  const verifier = generateRandomString(64);
  const challenge = await generateCodeChallenge(verifier);
  const state = generateRandomString(24);

  const params = new URLSearchParams({
    client_id: clientId,
    response_type: 'code',
    redirect_uri: redirectUri,
    code_challenge_method: 'S256',
    code_challenge: challenge,
    scope: SCOPES,
    state,
    show_dialog: 'true',
  });

  const authUrl = `https://accounts.spotify.com/authorize?${params}`;
  const returnedUrl = await launchAuthFlow(authUrl);
  const url = new URL(returnedUrl);

  if (url.searchParams.get('error')) {
    throw new Error(`SPOTIFY_ERROR: ${url.searchParams.get('error')}`);
  }
  if (url.searchParams.get('state') !== state) {
    throw new Error('STATE_MISMATCH');
  }

  const code = url.searchParams.get('code');
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: clientId,
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
      code_verifier: verifier,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error_description || data.error || 'TOKEN_FAILED');
  }

  await chrome.storage.local.set({
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Date.now() + data.expires_in * 1000,
  });

  return { ok: true };
};

// Message Handler
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === 'AUTHENTICATE') {
    authenticate()
      .then(sendResponse)
      .catch((err) => sendResponse({ ok: false, error: err.message }));
    return true; // Keep channel open for async response
  }

  if (message?.type === 'GET_REDIRECT_URI') {
    sendResponse({ ok: true, redirectUri: chrome.identity.getRedirectURL() });
    return true;
  }

  return false;
});

// Keyboard Shortcuts
chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'toggle-playback') {
    // Send toggle command to sidepanel
    const tabs = await chrome.tabs.query({});
    tabs.forEach((tab) => {
      chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_PLAYBACK' }).catch(() => {});
    });
  }
});
