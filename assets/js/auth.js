// Client-side Auth Gate (SHA-256 + salt, default 1/1, register, forgot/recovery)
const FMAuth = {
  USERS_KEY: 'fm_portal_users_v1',
  SESSION_KEY: 'fm_portal_session_v1',
  pendingChallenge: null,

  async hashPassword(password, salt) {
    const data = new TextEncoder().encode(`${salt}:${password}`);
    if (window.crypto && window.crypto.subtle) {
      const digest = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    let h = 2166136261;
    for (let i = 0; i < data.length; i++) {
      h ^= data[i];
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  },

  async ensureDefaultUser() {
    let users = [];
    try { users = JSON.parse(localStorage.getItem(this.USERS_KEY) || '[]'); } catch (_) { users = []; }
    if (!Array.isArray(users) || users.length === 0) {
      const salt = 'fm_salt_2026';
      const user = {
        username: '1',
        salt,
        passwordHash: await this.hashPassword('1', salt),
        recoveryEmail: 'recovery@fahimmahmud.local',
        recoveryPhone: '01700000000',
        securityAnswer: 'ত্রিসত্তা'
      };
      localStorage.setItem(this.USERS_KEY, JSON.stringify([user]));
      return [user];
    }
    return users;
  },

  getSession() {
    try {
      const s = JSON.parse(sessionStorage.getItem(this.SESSION_KEY) || 'null');
      return s && s.username ? s : null;
    } catch (_) {
      return null;
    }
  },

  async login(username, password) {
    const users = await this.ensureDefaultUser();
    const user = users.find(u => u.username === username.trim());
    if (!user) return { ok: false, message: 'ইউজারনেম পাওয়া যায়নি।' };
    const hash = await this.hashPassword(password, user.salt);
    if (hash !== user.passwordHash) return { ok: false, message: 'পাসওয়ার্ড সঠিক নয়।' };
    sessionStorage.setItem(this.SESSION_KEY, JSON.stringify({ username: user.username, loggedInAt: Date.now() }));
    return { ok: true, user };
  },

  async register({ username, email, phone, answer, password }) {
    const users = await this.ensureDefaultUser();
    const cleanUser = username.trim();
    if (users.some(u => u.username === cleanUser)) {
      return { ok: false, message: 'এই ইউজারনেমটি ইতিমধ্যে ব্যবহৃত হয়েছে।' };
    }
    const salt = `salt_${Date.now()}`;
    users.push({
      username: cleanUser,
      salt,
      passwordHash: await this.hashPassword(password, salt),
      recoveryEmail: email.trim().toLowerCase(),
      recoveryPhone: phone.trim(),
      securityAnswer: answer.trim()
    });
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    sessionStorage.setItem(this.SESSION_KEY, JSON.stringify({ username: cleanUser, loggedInAt: Date.now() }));
    return { ok: true };
  },

  async createRecoveryCode(identifier, answer) {
    const users = await this.ensureDefaultUser();
    const idVal = identifier.trim().toLowerCase();
    const ansVal = answer.trim().toLowerCase();
    const user = users.find(u =>
      u.username.toLowerCase() === idVal ||
      u.recoveryEmail.toLowerCase() === idVal ||
      u.recoveryPhone.toLowerCase() === idVal
    );
    if (!user) return { ok: false, message: 'রিকভারি অ্যাকাউন্ট খুঁজে পাওয়া যায়নি।' };
    if (user.securityAnswer.trim().toLowerCase() !== ansVal) {
      return { ok: false, message: 'নিরাপত্তা প্রশ্নের উত্তর সঠিক নয়।' };
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    this.pendingChallenge = { username: user.username, code, expiresAt: Date.now() + 10 * 60 * 1000 };
    return { ok: true, code, email: user.recoveryEmail };
  },

  async resetPassword(code, newPassword) {
    if (!this.pendingChallenge || Date.now() > this.pendingChallenge.expiresAt) {
      return { ok: false, message: 'আগে সঠিক রিকভারি কোড তৈরি করুন।' };
    }
    if (code.trim() !== this.pendingChallenge.code) {
      return { ok: false, message: 'রিকভারি কোড মেলেনি।' };
    }
    const users = await this.ensureDefaultUser();
    const idx = users.findIndex(u => u.username === this.pendingChallenge.username);
    if (idx === -1) return { ok: false, message: 'অ্যাকাউন্ট পাওয়া যায়নি।' };
    const salt = `salt_${Date.now()}`;
    users[idx].salt = salt;
    users[idx].passwordHash = await this.hashPassword(newPassword, salt);
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    const username = users[idx].username;
    this.pendingChallenge = null;
    return { ok: true, username };
  },

  async updateRecovery(email, phone, answer) {
    const session = this.getSession();
    const users = await this.ensureDefaultUser();
    const idx = users.findIndex(u => u.username === session?.username);
    if (idx === -1) return false;
    users[idx].recoveryEmail = email.trim().toLowerCase();
    users[idx].recoveryPhone = phone.trim();
    users[idx].securityAnswer = answer.trim();
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    return true;
  },

  logout() {
    sessionStorage.removeItem(this.SESSION_KEY);
  }
};
