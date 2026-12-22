(function () {
  const toggle = document.querySelector('[data-menu-toggle]');
  const nav = document.querySelector('[data-nav-links]');
  if (toggle && nav) {
    toggle.addEventListener('click', () => nav.classList.toggle('open'));
  }

  document.querySelectorAll('[data-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.body.classList.remove('theme-sepia', 'theme-dark');
      if (btn.dataset.theme) document.body.classList.add(btn.dataset.theme);
      localStorage.setItem('fm_reader_theme', btn.dataset.theme || '');
    });
  });

  const savedTheme = localStorage.getItem('fm_reader_theme');
  if (savedTheme) document.body.classList.add(savedTheme);

  const grid = document.getElementById('books-grid');
  if (grid && window.FMStore) {
    const books = FMStore.getBooks();
    grid.innerHTML = books.map((b) => `
      <div class="card">
        <h3 style="margin:0 0 6px;">${b.title}</h3>
        <p style="margin:0 0 12px;color:var(--muted);">${b.subtitle || ''}</p>
        <p style="margin:0 0 14px;font-size:14px;">মোট পর্ব: ${(b.chapters || []).length}</p>
        <a class="btn" href="./reader.html?book=${encodeURIComponent(b.id)}&ch=0">পড়ুন</a>
      </div>
    `).join('');
  }

  const chapterList = document.getElementById('chapter-list');
  if (chapterList && window.FMStore) {
    const params = new URLSearchParams(location.search);
    const bookId = params.get('book') || 'trisotta';
    const book = FMStore.getBook(bookId) || FMStore.getBooks()[0];
    if (!book) return;

    const chapters = book.chapters || [];
    let chIndex = Math.min(Math.max(parseInt(params.get('ch') || '0', 10) || 0, 0), Math.max(chapters.length - 1, 0));

    const renderChapter = () => {
      const ch = chapters[chIndex] || { title: 'কোনো পর্ব নেই', content: '' };
      document.getElementById('book-title').textContent = book.title;
      document.getElementById('chapter-meta').textContent = `পর্ব ${chIndex + 1} / ${chapters.length}`;
      document.getElementById('chapter-title').textContent = ch.title;
      document.getElementById('chapter-body').textContent = ch.content;

      chapterList.innerHTML = chapters.map((c, idx) => `
        <button type="button" class="${idx === chIndex ? 'active' : ''}" data-ch="${idx}">
          ${idx + 1}. ${c.title}
        </button>
      `).join('');

      chapterList.querySelectorAll('button[data-ch]').forEach((btn) => {
        btn.addEventListener('click', () => {
          chIndex = Number(btn.dataset.ch);
          renderChapter();
        });
      });

      document.getElementById('prev-ch').disabled = chIndex <= 0;
      document.getElementById('next-ch').disabled = chIndex >= chapters.length - 1;
    };

    document.getElementById('prev-ch').addEventListener('click', () => {
      if (chIndex > 0) { chIndex -= 1; renderChapter(); }
    });
    document.getElementById('next-ch').addEventListener('click', () => {
      if (chIndex < chapters.length - 1) { chIndex += 1; renderChapter(); }
    });

    renderChapter();
  }
})();
