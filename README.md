# NABD (نبض) pre-launch page

Static HTML, CSS and JavaScript. No build step, no dependencies. Open `index.html` directly, or upload the folder to any static host.

## Files

| Path | What it holds |
| --- | --- |
| `index.html` | Page structure, with the Arabic text already in place |
| `css/tokens.css` | Brand colors, fonts, light and dark themes |
| `css/base.css`, `sections.css`, `mocks.css`, `dialogs.css` | Shared rules, page sections, interface mockups, pre-booking and preview dialogs |
| `js/config.js` | WhatsApp number, email, booking endpoint, default language |
| `js/locales/ar.js`, `en.js` | All text, one key per string |
| `js/prefs.js` | Language and theme switching, saved in `localStorage` |
| `js/messaging.js` | Validation and the WhatsApp, Gmail and mailto links |
| `js/booking.js`, `contact.js`, `ui.js` | Pre-booking, contact form, navigation, specialty tabs, lightbox |
| `tools/sync-arabic.mjs` | Copies Arabic text into `index.html` |

## Before going live

1. **Receive bookings automatically.** Set `bookingEndpoint` in `js/config.js` to an HTTPS address that accepts a JSON POST and allows your domain (CORS). While it is empty, visitors send the request themselves through WhatsApp or Gmail.
   Fields sent: `clinic, doctor, specialty, phone, email, channel, interest, lang, createdAt`.
2. **Set the share image address.** In `index.html`, change `og:image` to the full address, for example `https://your-domain/assets/img/og.jpg`. Social apps ignore relative paths.

## Editing

- Text: edit the same key in `ar.js` and `en.js`, then run `node tools/sync-arabic.mjs`.
- Phone or email: edit `js/config.js` and the visible contact links in `index.html`.
- `#0B8FAC` on white has a contrast of 3.8:1, too low for small text. Light mode uses the wordmark color `#095876` for text and buttons, and keeps `#0B8FAC` for the logo, lines and graphics.
