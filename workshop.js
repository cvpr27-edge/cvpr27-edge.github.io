// Bootstrap navigation and section tracking, following the J2PSI workshop page.
const nav = document.querySelector('#navbarNav');
const toggle = document.querySelector('.navbar-toggler');
const navbar = document.querySelector('.navbar');
const profile = document.querySelector('#profile');

function closeMenu() {
  if (nav.classList.contains('show')) {
    bootstrap.Collapse.getOrCreateInstance(nav, { toggle: false }).hide();
  }
}

navbar.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('click', event => {
  if (!navbar.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('show')) {
    closeMenu();
    toggle.focus();
  }
});

const sections = [...nav.querySelectorAll('a')].map(link => ({
  link,
  section: document.querySelector(link.hash)
}));

function current() {
  const position = navbar.offsetHeight + 42;
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
  let active = null;
  for (const { link, section } of sections) {
    const rect = section.getBoundingClientRect();
    if (rect.top <= position && rect.bottom > position) active = link;
  }
  if (atEnd) {
    // Short sections near the footer can share the same final scroll position.
    const requested = sections.find(({ link, section }) =>
      link.hash === location.hash && section.getBoundingClientRect().top >= position - 50
    );
    active = requested?.link || nav.querySelector('[href="#contact"]');
  }
  for (const { link } of sections) {
    if (active === link) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', current, { passive: true });
window.addEventListener('resize', current);
window.addEventListener('hashchange', current);
document.querySelectorAll('details').forEach(item => item.addEventListener('toggle', current));
current();

// Each visible article holds its own bio and website. No network request is
// required when opening a profile, including when viewing index.html locally.
function useFallback(img) {
  if (!img.dataset.fallback) return;
  img.src = img.dataset.fallback;
  delete img.dataset.fallback;
}
document.addEventListener('error', event => {
  if (event.target.matches?.('img[data-fallback]')) useFallback(event.target);
}, true);

document.querySelectorAll('[data-profile]').forEach(button => {
  const person = document.getElementById('person-' + button.dataset.profile);
  const photo = button.querySelector('img');
  if (photo.complete && !photo.naturalWidth) useFallback(photo);
  button.addEventListener('click', () => {
    const img = photo.cloneNode();
    img.loading = 'eager';
    img.alt = '';
    profile.querySelector('#profile-photo').replaceChildren(img);
    profile.querySelector('#profile-name').textContent = person.querySelector('h3').textContent;
    profile.querySelector('#profile-affiliation').textContent = person.querySelector('.affiliation').textContent;
    profile.querySelector('#profile-bio').textContent = person.querySelector('.bio').textContent;
    profile.querySelector('#profile-site').href = person.querySelector('h3 a').href;
    profile.showModal();
    profile.scrollTop = 0;
  });
});

profile.addEventListener('click', event => {
  if (event.target !== profile) return;
  const rect = profile.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) profile.close();
});
