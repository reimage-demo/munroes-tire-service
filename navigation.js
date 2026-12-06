const menuButton = document.querySelector('.menu-toggle');
const bar = menuButton.parentElement;
const header = bar.closest('header');
const mobile = window.matchMedia('(max-width: 960px)');
const dialog = document.createElement('dialog');
// Row-top coordinates in CSS pixels, measured from the visible viewport.
const rowPositions = [[667, 60], [750, 99], [812, 140], [844, 163], [932, 230]];
function alignFirstMenuRow() {
  if (!dialog.open) return;
  const area = dialog.querySelector('.bar .menu-toggle + nav');
  const height = dialog.getBoundingClientRect().height;
  let top = rowPositions[0][1];
  for (let i = 1; i < rowPositions.length; i++) {
    const [low, start] = rowPositions[i - 1];
    const [high, end] = rowPositions[i];
    const fraction = Math.max(0, Math.min(1, (height - low) / (high - low)));
    top += fraction * (end - start);
  }
  const space = Math.max(0, top - area.getBoundingClientRect().top);
  area.style.setProperty('--menu-leading-space', space + 'px');
}
const rowObserver = new ResizeObserver(alignFirstMenuRow);
rowObserver.observe(dialog);
dialog.className = 'mobile-menu';
dialog.setAttribute('aria-label', 'Main menu');
header.append(dialog);

function setMenuOpen(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close main menu' : 'Open main menu');
  menuButton.querySelector('path').setAttribute('d', open ? 'M5 5l14 14M19 5L5 19' : 'M2 5h20M2 12h20M2 19h20');
}

const call = document.createElement('a');
call.className = 'menu-primary';
call.href = 'tel:+18602460886';
call.textContent = 'Call the shop';
const credit = document.createElement('p');
credit.className = 'menu-credit';
credit.innerHTML = '<span>POWERED BY</span> <a href="https://reimagebs.com" target="_blank" rel="noopener noreferrer">REIMAGE</a>';
let scrollPosition;
function openMenu(event) {
  dialog.classList.toggle('pointer-open', event.detail > 0);
  scrollPosition = { left: window.scrollX, top: window.scrollY, behavior: 'instant' };
  const rect = menuButton.getBoundingClientRect();
  dialog.style.setProperty('--close-x', (rect.left + rect.width / 2) + 'px');
  dialog.style.setProperty('--close-y', (rect.top + rect.height / 2) + 'px');
  bar.querySelector('nav').append(call);
  header.style.height = header.offsetHeight + 'px';
  document.documentElement.classList.add('menu-open');
  dialog.append(bar, credit);
  setMenuOpen(true);
  dialog.showModal();
  alignFirstMenuRow();
  rowObserver.observe(dialog.querySelector('.bar .menu-toggle + nav'), {box: 'border-box'});
  dialog.querySelector('.bar .menu-toggle + nav').scrollTop = 0;
  menuButton.focus({ preventScroll: true });
}

function closeMenu() {
  if (!dialog.open) return;
  dialog.close();
  call.remove();
  credit.remove();
  header.prepend(bar);
  setMenuOpen(false);
  header.style.height = '';
  document.documentElement.classList.remove('menu-open');
  window.scrollTo(scrollPosition);
  menuButton.focus({ preventScroll: true });
}

menuButton.hidden = false;
menuButton.addEventListener('click', event => dialog.open ? closeMenu() : openMenu(event));
dialog.addEventListener('cancel', event => {
  event.preventDefault();
  closeMenu();
});
dialog.addEventListener('click', event => {
  if (event.target.closest('a[href]')) closeMenu();
});
dialog.addEventListener('keydown', event => {
  dialog.classList.remove('pointer-open');
  if (event.key !== 'Tab') return;
  const links = dialog.querySelectorAll('a[href]');
  const first = links[0];
  const last = links[links.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});
mobile.addEventListener('change', closeMenu);
window.addEventListener('pagehide', closeMenu);
