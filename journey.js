const index = document.querySelector('.index-list');
const links = Array.from(index.querySelectorAll('a'));
const chapters = links.map(link => document.getElementById(link.hash.slice(1)));
let activeIndex = -1;
let frame = 0;

function updateIndex() {
  frame = 0;
  const readingLine = window.innerHeight * 0.38;
  let currentIndex = 0;

  for (const [position, chapter] of chapters.entries()) {
    if (chapter.getBoundingClientRect().top > readingLine) break;
    currentIndex = position;
  }

  if (currentIndex === activeIndex) return;
  links[activeIndex]?.removeAttribute('aria-current');
  links[currentIndex].setAttribute('aria-current', 'location');
  index.style.setProperty('--journey-progress', currentIndex / (chapters.length - 1));
  activeIndex = currentIndex;
}

function scheduleUpdate() {
  if (!frame) frame = requestAnimationFrame(updateIndex);
}

window.addEventListener('scroll', scheduleUpdate, { passive: true });
window.addEventListener('resize', scheduleUpdate);
window.addEventListener('hashchange', scheduleUpdate);
window.addEventListener('pageshow', scheduleUpdate);
updateIndex();
