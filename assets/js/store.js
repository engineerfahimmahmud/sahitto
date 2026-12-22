window.BOOKS_DATA = window.BOOKS_DATA || {};

window.FMStore = {
  getBooks() {
    return Object.values(window.BOOKS_DATA);
  },
  getBook(id) {
    return window.BOOKS_DATA[id] || null;
  },
  getCustomPosts() {
    try {
      return JSON.parse(localStorage.getItem('fm_custom_posts') || '[]');
    } catch {
      return [];
    }
  },
  addCustomPost(post) {
    const list = this.getCustomPosts();
    list.unshift({ ...post, id: Date.now() });
    localStorage.setItem('fm_custom_posts', JSON.stringify(list));
  }
};
