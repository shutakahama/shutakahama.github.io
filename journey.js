const road = document.querySelector('.road');
const context = road.getContext('2d');

if (context && CSS.supports('height', '100dvh')) {
  const walk = document.querySelector('.walk');
  const stage = document.querySelector('.walk-stage');
  const stops = Array.from(document.querySelectorAll('.walk-stops a'));
  const panels = stops.map(stop => document.getElementById(stop.hash.slice(1)));
  const guide = document.querySelector('.walk-guide');
  const status = document.querySelector('.walk-status');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const lastStop = stops.length - 1;
  const legLength = 8.8;
  let activeStop = -1;
  let scrollDistance = 0;
  let width = 0;
  let height = 0;
  let horizon = 0;
  let frame = 0;
  let roadColor;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const progress = () => clamp(window.scrollY / scrollDistance, 0, lastStop);

  function centerOfRoad(distance) {
    return 2.65 * Math.sin(distance * 0.17 + 2.7) +
      1.35 * Math.sin(distance * 0.32 + 0.2) +
      1.15 * Math.sin(distance * 0.072 + 1.4);
  }

  function drawRoad(travel) {
    const camera = travel * legLength;
    const center = centerOfRoad(camera);
    const view = clamp((centerOfRoad(camera + 3) - center) / 4, -0.22, 0.22);
    const narrow = width < 704;
    const focal = Math.min(height, width * 1.45) * 0.95;
    const originX = width * (narrow ? 0.56 : 0.65);
    const cameraHeight = 1.75;
    const halfRoad = Math.min(1.12, (width / height) * 1.12);
    const near = (focal * cameraHeight) / (height - horizon + 4);
    const far = 155;
    const edges = [];

    for (let sample = 0; sample <= 100; sample++) {
      const depth = near * (far / near) ** (sample / 100);
      const offset = centerOfRoad(camera + depth) - center - view * depth;
      const projected = focal / depth;
      edges.push({
        y: horizon + projected * cameraHeight,
        left: originX + projected * (offset - halfRoad),
        right: originX + projected * (offset + halfRoad),
      });
    }

    context.clearRect(0, 0, width, height);
    context.beginPath();
    context.moveTo(edges[0].left, edges[0].y);
    for (const edge of edges) context.lineTo(edge.left, edge.y);
    for (const edge of edges.reverse()) context.lineTo(edge.right, edge.y);
    context.closePath();
    context.fillStyle = roadColor;
    context.fill();
  }

  function setActive(index) {
    if (index === activeStop) return;
    const moveFocus = panels[activeStop]?.contains(document.activeElement);
    for (const [position, panel] of panels.entries()) {
      panel.hidden = position !== index;
    }
    stops[activeStop]?.removeAttribute('aria-current');
    stops[index].setAttribute('aria-current', 'step');
    activeStop = index;
    if (moveFocus) panels[index].focus({ preventScroll: true });
    status.textContent = index === 0 ? '' : stops[index].getAttribute('aria-label');
  }

  function update() {
    frame = 0;
    const travel = progress();
    setActive(Math.round(travel));
    stage.style.setProperty('--walk-travel', `${(travel / lastStop) * 100}%`);
    drawRoad(reducedMotion.matches ? 0 : travel);
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function resize() {
    const previousProgress = scrollDistance ? progress() : 0;
    const previousDistance = scrollDistance;
    width = stage.clientWidth;
    height = stage.clientHeight;
    horizon = height * (width < 704 ? 0.19 : 0.15);
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    road.width = Math.round(width * pixelRatio);
    road.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    roadColor = context.createLinearGradient(0, horizon, 0, height);
    roadColor.addColorStop(0, '#d8d2de00');
    roadColor.addColorStop(0.055, '#d8d2de');
    roadColor.addColorStop(0.42, '#b5aebc');
    roadColor.addColorStop(1, '#97909f');
    scrollDistance = clamp(width * 0.54, 470, 780);
    walk.style.setProperty('--walk-span', `${scrollDistance * lastStop}px`);
    if (previousDistance && previousDistance !== scrollDistance) {
      window.scrollTo(0, previousProgress * scrollDistance);
    }
    scheduleUpdate();
  }

  function goToStop(index, focus = false) {
    window.scrollTo(0, index * scrollDistance);
    update();
    if (focus) panels[index].focus({ preventScroll: true });
  }

  function followLink(event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const hash = event.currentTarget.hash;
    const index = stops.findIndex(stop => stop.hash === hash);
    if (index === -1) return;
    event.preventDefault();
    if (window.location.hash !== hash) window.history.pushState(null, '', hash);
    goToStop(index, true);
  }

  function followHash() {
    const hash = window.location.hash || '#start';
    const index = stops.findIndex(stop => stop.hash === hash);
    if (index !== -1) goToStop(index);
  }

  walk.style.setProperty('--walk-span', '0px');
  document.documentElement.classList.add('walk-ready');
  road.hidden = false;
  guide.hidden = false;
  resize();
  setActive(0);
  if (window.location.hash) requestAnimationFrame(followHash);

  stops.forEach(stop => stop.addEventListener('click', followLink));
  document.querySelector('.start-link').addEventListener('click', followLink);
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('hashchange', followHash);
  window.addEventListener('pageshow', scheduleUpdate);
  reducedMotion.addEventListener('change', scheduleUpdate);
  new ResizeObserver(resize).observe(stage);
}
