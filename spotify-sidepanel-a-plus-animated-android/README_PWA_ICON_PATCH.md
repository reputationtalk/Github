# Spotify Side Panel PWA Icon Drop-in Patch

This patch adds a PWA-style app manifest and Spotify-logo icons for the fullscreen page.

## Copy these files into the extension root
- app.webmanifest
- pwa-register.js
- pwa-service-worker.js
- pwa-icons/

## Add these lines inside <head> in sidepanel.html, before style.css if possible
```html
<link rel="manifest" href="app.webmanifest">
<link rel="icon" type="image/png" sizes="48x48" href="pwa-icons/favicon-48.png">
<link rel="apple-touch-icon" href="pwa-icons/icon-192.png">
<meta name="theme-color" content="#1DB954">
```

## Add this before sidepanel.js at the bottom of sidepanel.html
```html
<script src="pwa-register.js"></script>
```

Example final order:
```html
<script src="pwa-register.js"></script>
<script src="sidepanel.js"></script>
```

## Notes
Chrome extension pages may not always show a true PWA install button because real installable PWAs normally need a web manifest plus installability conditions. This still gives the fullscreen page proper app icons/favicons and can improve the icon used when creating/pinning a shortcut. For a true PWA install prompt, host the same app files over HTTPS.
