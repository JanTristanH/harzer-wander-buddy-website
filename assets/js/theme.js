/* Mobile menu and spoilers. Without JavaScript the navigation stays visible. */
(function () {
  const toggle = document.querySelector('.nav-icon');
  const menu = document.getElementById('menu');
  if (toggle && menu) {
    const set = (open, returnFocus) => {
      menu.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
      if (!open && returnFocus) toggle.focus();
    };
    const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
    toggle.addEventListener('click', () => set(!isOpen()));
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && isOpen()) set(false, true); });
    document.addEventListener('click', (event) => { if (isOpen() && !event.target.closest('.site-header')) set(false); });
    menu.addEventListener('focusout', (event) => {
      if (isOpen() && event.relatedTarget && !event.relatedTarget.closest('.site-header')) set(false);
    });
  }
  document.addEventListener('click', (event) => {
    const spoiler = event.target.closest('.spoiler');
    if (spoiler) spoiler.classList.remove('spoiler');
  });
})();
