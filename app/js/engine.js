// The only place that knows HOW a website is opened. The rest of the app asks this module.
// Web preview: a web page cannot host other websites, so they open in the phone's own browser.
// Phase 3 adds a native engine with the same shape, backed by WKWebView and Android WebView.
export const engine = {
  name: 'web-preview',
  can: { tabs: false, back: false, forward: false },
  open(url) {
    const a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    document.body.append(a); a.click(); a.remove();
  },
};
