window.FMAuth = {
  KEY: 'fm_auth_user',
  SESSION_KEY: 'fm_session_active',
  DEFAULT_USER: '1',
  DEFAULT_PASS: '1',
  getAccount() {
    try {
      return JSON.parse(localStorage.getItem(this.KEY)) || {
        user: this.DEFAULT_USER,
        pass: this.DEFAULT_PASS,
        recovery: 'FAHIM-2026'
      };
    } catch {
      return { user: this.DEFAULT_USER, pass: this.DEFAULT_PASS, recovery: 'FAHIM-2026' };
    }
  },
  login(user, pass) {
    const acc = this.getAccount();
    if (user === acc.user && pass === acc.pass) {
      sessionStorage.setItem(this.SESSION_KEY, '1');
      return true;
    }
    return false;
  },
  isLoggedIn() {
    return sessionStorage.getItem(this.SESSION_KEY) === '1';
  },
  logout() {
    sessionStorage.removeItem(this.SESSION_KEY);
  }
};
