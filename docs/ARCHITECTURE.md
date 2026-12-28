# Architecture

**Proposed:** Capacitor with our own small native tab plugin. The native part has not been started.

- **Interface:** plain HTML, CSS and ES modules, shared by the web preview, Android and iOS.
- **Websites:** one WKWebView or Android WebView per tab, controlled by the plugin. Websites never get the Capacitor bridge.
- **The seam:** `app/js/engine.js` is the only file that knows how a site is opened. A native engine will replace the web one there.

| File | Job |
|---|---|
| `app/app.js` | Draws the screens and connects everything |
| `app/app.css` | Design tokens at the top, then styles |
| `app/js/navigation.js` | Turns typed text into a safe address or a search |
| `app/js/lists.js` | Rules for shortcuts, bookmarks and history |
| `app/js/settings.js` | Preferences, repaired if damaged |
| `app/js/storage.js` | Saves on the device |
| `app/js/engine.js` | Opens websites |

## Safety
- Only `http` and `https` addresses are opened. Addresses with hidden usernames are treated as searches.
- Typed text and titles are added as text, never as HTML. A content security policy blocks outside scripts.
- No analytics. Data stays on the device.

## Platform differences to handle
| | iOS | Android |
|---|---|---|
| Private tabs | Memory-only data store | Temporary WebView profile, deleted afterwards. Needs a feature check |
| Default browser | Apple must approve an entitlement | Declared in the app |
| Google sign-in | Not supported by Google in webviews. Must be tested | Same |

Website views sit above the interface, so menus and the tab overview must hide or resize them.
