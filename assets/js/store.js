// Local storage & IndexedDB helper for portal posts and reading progress
const FMStore = {
  POSTS_KEY: 'fm_portal_posts_v1',
  LAST_READ_KEY: 'fm_last_read',
  THEME_KEY: 'fm_reader_theme',

  escapeHTML(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  },

  getTheme() {
    try { return localStorage.getItem(this.THEME_KEY) || 'light'; } catch (_) { return 'light'; }
  },

  setTheme(mode) {
    const html = document.documentElement;
    const body = document.body;
    html.classList.remove('dark');
    body.classList.remove('sepia-mode');
    if (mode === 'dark') html.classList.add('dark');
    else if (mode === 'sepia') body.classList.add('sepia-mode');
    try { localStorage.setItem(this.THEME_KEY, mode); } catch (_) {}
  },

  getLastRead() {
    try {
      const raw = localStorage.getItem(this.LAST_READ_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  },

  setLastRead(payload) {
    try { localStorage.setItem(this.LAST_READ_KEY, JSON.stringify(payload)); } catch (_) {}
  },

  getCustomPosts() {
    try {
      const raw = localStorage.getItem(this.POSTS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  },

  saveCustomPosts(posts) {
    try { localStorage.setItem(this.POSTS_KEY, JSON.stringify(posts)); } catch (_) {}
  }
};
