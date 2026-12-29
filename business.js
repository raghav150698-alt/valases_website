/* Progressive enhancement: native navigation and links work without animation. */
document.querySelectorAll('[data-role-tabs]').forEach(root => {
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  function select(tab, focus = false) {
    tabs.forEach(item => {
      const active = item === tab;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(item.getAttribute('aria-controls'));
      if (panel) panel.hidden = !active;
    });
    if (focus) tab.focus();
  }
  tabs.forEach((tab,index) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', event => {
      const targets = {ArrowRight:(index+1)%tabs.length, ArrowLeft:(index+tabs.length-1)%tabs.length, Home:0, End:tabs.length-1};
      if (event.key in targets) {event.preventDefault();select(tabs[targets[event.key]],true);}
    });
  });
});
const productMenus = [...document.querySelectorAll('.saas-menu')];
productMenus.forEach(menu => menu.addEventListener('toggle', () => {
  if (menu.open) productMenus.filter(other => other !== menu).forEach(other => {other.open=false;});
}));
document.addEventListener('click', event => {
  if (!event.target.closest('.saas-menu')) productMenus.forEach(menu => {menu.open=false;});
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const open = productMenus.find(menu => menu.open);
  if (open) {open.open=false;open.querySelector('summary')?.focus();return;}
  const button = document.querySelector('.sub-menu[aria-expanded="true"]');
  if (button) {button.click();button.focus();}
});
