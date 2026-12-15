document.addEventListener('DOMContentLoaded', () => {
  const toolbar = document.getElementById('publication-tools');
  if (!toolbar) return;
  const panel = toolbar.querySelector('.publication-toolbar-filters');
  const actions = toolbar.querySelector('.publication-tool-actions');
  const toggle = document.createElement('button');
  toolbar.querySelector('#publication-query').placeholder = 'Search publications';

  panel.id = 'publication-filter-options';
  panel.hidden = true;
  toggle.type = 'button';
  toggle.className = 'text-button publication-filters-toggle glass-lens';
  toggle.setAttribute('aria-label', 'Filters');
  toggle.title = 'Filters';
  toggle.innerHTML = '<svg class="ui-icon tabler-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16l-6 7v5l-4 2v-7z"/></svg><span class="filter-indicator" aria-hidden="true"></span>';
  toggle.setAttribute('aria-controls', panel.id);
  toggle.setAttribute('aria-expanded', 'false');
  actions.prepend(toggle);

  function setFilterPanelOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  }

  toggle.addEventListener('click', () => setFilterPanelOpen(panel.hidden));
  document.addEventListener('click', event => {
    if (panel.hidden || panel.contains(event.target) || toggle.contains(event.target)) return;
    setFilterPanelOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || panel.hidden) return;
    event.preventDefault();
    const restoreFocus = panel.contains(document.activeElement);
    setFilterPanelOpen(false);
    if (restoreFocus) toggle.focus();
  });
});
