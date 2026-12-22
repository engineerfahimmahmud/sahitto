document.addEventListener('DOMContentLoaded', () => {
  FMStore.setTheme(FMStore.getTheme());
  renderLastRead();
  window.addEventListener('scroll', updateReaderProgress, { passive: true });
});

function renderLastRead() {
  const box = document.getElementById('last-read-info');
  if (!box) return;
  const data = FMStore.getLastRead();
  if (!data) return;
  box.innerHTML = `
    <div class="flex items-center justify-between bg-white/10 p-3 rounded-xl mt-1">
      <div>
        <span class="text-xs text-amber-300 block">${FMStore.escapeHTML(data.bookTitle)}</span>
        <span class="font-semibold text-white">${FMStore.escapeHTML(data.chapterTitle)}</span>
      </div>
      <a href="./reader.html?book=${encodeURIComponent(data.bookId)}&ch=${Number(data.chapterIdx) || 0}" class="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-xs transition">
        পড়া চালিয়ে যান
      </a>
    </div>
  `;
}

function updateReaderProgress() {
  const bar = document.getElementById('progress-bar');
  if (!bar) return;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const pct = scrollable > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)) : 0;
  bar.style.width = `${pct}%`;
}
