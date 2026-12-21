// Enhance the navigation on small screens.
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
const mobileScreen = window.matchMedia('(max-width: 760px)');

function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.textContent = open ? 'Close menu' : 'Menu';
  navigation.dataset.collapsed = String(!open);
}

function updateMenuLayout() {
  menuButton.hidden = !mobileScreen.matches;
  setMenu(!mobileScreen.matches);
}

menuButton.addEventListener('click', () => {
  setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
});

navigation.addEventListener('click', (event) => {
  if (mobileScreen.matches && event.target.closest('a')) setMenu(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && mobileScreen.matches && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuButton.focus();
  }
});

mobileScreen.addEventListener('change', updateMenuLayout);
updateMenuLayout();
document.querySelector('#year').textContent = new Date().getFullYear();
