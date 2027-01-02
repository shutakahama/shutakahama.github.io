const road = document.querySelector('.road');
const context = road.getContext('2d');

if (context && CSS.supports('height', '100dvh')) {
  const walk = document.querySelector('.walk');
  const stage = document.querySelector('.walk-stage');
  const chapters = Array.from(document.querySelectorAll('.walk-panel.chapter'));
  const panels = [document.querySelector('.walk-intro'), ...chapters];
  const navigation = document.querySelector('.walk-nav');
  const languageLinks = document.querySelectorAll('.language-nav a');
  const rail = document.querySelector('.walk-rail');
  const stopList = document.querySelector('.walk-stops');
  const status = document.querySelector('.walk-status');
  const chapterBodies = chapters.map(chapter => {
    const heading = chapter.querySelector('h2');
    const body = document.createElement('div');
    body.className = 'chapter-body';
    body.setAttribute('role', 'region');
    body.setAttribute('aria-labelledby', heading.id);
    while (heading.nextSibling) body.append(heading.nextSibling);
    body.addEventListener('load', fitChapter, { capture: true });
    chapter.append(body);
    return body;
  });
  const yearSuffix = document.documentElement.lang === 'ja' ? '年' : '';
  const dates = chapters.map(panel => panel.dataset.date || `${panel.dataset.year}${yearSuffix}`);
  const shortDates = chapters.map((panel, index) => panel.dataset.year || dates[index]);
  const stops = chapters.map((panel, index) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    const label = document.createElement('span');
    const dot = document.createElement('span');
    const year = panel.dataset.year;
    link.href = `#${panel.id}`;
    link.setAttribute('aria-label', `${dates[index]} ${panel.querySelector('h2').textContent}`);
    link.className = year !== chapters[index - 1]?.dataset.year ? 'stop-year' : 'stop-minor';
    label.className = 'stop-label';
    label.textContent = shortDates[index];
    dot.className = 'stop-dot';
    dot.setAttribute('aria-hidden', 'true');
    link.append(label, dot);
    item.append(link);
    stopList.append(item);
    return link;
  });
  const landmarks = chapters.map(panel => roadObjects.get(panel.dataset.object) ?? roadObjects.get('marker'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mac = navigator.platform.startsWith('Mac');
  const lastStop = stops.length;
  const legLength = 8.8;
  const viewingDistance = 6.3;
  const landmarkDistance = index => (index + 1) * legLength + viewingDistance;
  const cues = chapters.flatMap((chapter, index) => chapter.dataset.scenery
    ? [{ kind: chapter.dataset.scenery, z: landmarkDistance(index) }]
    : []);
  const scenery = createRoadScenery(centerOfRoad, cues, lastStop * legLength);
  let activeStop = -1;
  let scrollDistance = 0;
  let width = 0;
  let height = 0;
  let horizon = 0;
  let frame = 0;
  let roadColor;
  let touch;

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
    const view = clamp((centerOfRoad(camera + viewingDistance) - center) / viewingDistance * 0.82, -0.85, 0.85);
    const narrow = width < 704;
    const focal = Math.min(height, width * 1.45) * 0.95;
    const originX = width * (narrow ? 0.54 : 0.63);
    const cameraHeight = 1.75;
    const halfRoad = Math.min(1.12, (width / height) * 1.12);
    const near = (focal * cameraHeight) / (height - horizon + 4);
    const far = 155;
    const edges = [];
    const project = (x, y, z) => {
      const depth = z - camera;
      const size = focal / depth;
      return {
        x: originX + size * (x - center - view * Math.min(depth, 13)),
        y: horizon + size * (cameraHeight - y),
        depth,
      };
    };

    context.clearRect(0, 0, width, height);
    scenery.drawGround(context, camera, near, halfRoad, project, width, height, horizon);

    for (let sample = 0; sample <= 100; sample++) {
      const depth = near * (far / near) ** (sample / 100);
      const offset = centerOfRoad(camera + depth) - center - view * Math.min(depth, 13);
      const projected = focal / depth;
      edges.push({
        y: horizon + projected * cameraHeight,
        left: originX + projected * (offset - halfRoad),
        right: originX + projected * (offset + halfRoad),
      });
    }

    context.beginPath();
    context.moveTo(edges[0].left, edges[0].y);
    for (const edge of edges) context.lineTo(edge.left, edge.y);
    for (const edge of edges.reverse()) context.lineTo(edge.right, edge.y);
    context.closePath();
    context.fillStyle = roadColor;
    context.fill();

    drawRoadMarks(camera, near, halfRoad, project);
    drawObjects(camera, focal, near, project);
  }

  function drawRoadMarks(camera, near, halfRoad, project) {
    const spacing = 3.8;
    const start = Math.ceil((camera + near) / spacing) * spacing;
    const halfMark = halfRoad * 0.055;
    for (let z = start; z < camera + 26; z += spacing) {
      const end = z + 0.34;
      const a = project(centerOfRoad(z) - halfMark, 0, z);
      const b = project(centerOfRoad(end) - halfMark, 0, end);
      const c = project(centerOfRoad(end) + halfMark, 0, end);
      const d = project(centerOfRoad(z) + halfMark, 0, z);
      const opacity = clamp((26 - a.depth) / 24, 0, 1) * 0.37;
      context.fillStyle = `rgba(250, 248, 245, ${opacity})`;
      context.beginPath();
      context.moveTo(a.x, a.y);
      context.lineTo(b.x, b.y);
      context.lineTo(c.x, c.y);
      context.lineTo(d.x, d.y);
      context.closePath();
      context.fill();
    }
  }

  function drawObjects(camera, focal, near, project) {
    const first = Math.max(0, Math.ceil((camera + near - viewingDistance) / legLength) - 1);
    const last = Math.min(landmarks.length - 1, Math.floor((camera + 43 - viewingDistance) / legLength) - 1);
    const visible = scenery.places.filter(place => place.z > camera + near && place.z < camera + 62);
    for (let index = last; index >= first; index--) {
      const z = landmarkDistance(index);
      visible.push({ mesh: landmarks[index], z, x: centerOfRoad(z), scale: 1,
        yaw: 0.32 + Math.sin(index * 1.8) * 0.23, roadside: false });
    }
    visible.sort((a, b) => b.z - a.z);
    for (const { mesh, x, z, yaw, scale, roadside } of visible) {
      const base = project(x, 0, z);
      const size = scale * focal / base.depth;
      if (base.x + size < 0 || base.x - size > width) continue;
      const sine = Math.sin(yaw);
      const cosine = Math.cos(yaw);
      const projectedFaces = [];

      for (const face of mesh) {
        const points = face.points.map(([offsetX, y, offsetZ]) => project(
          x + scale * (offsetX * cosine - offsetZ * sine),
          scale * y,
          z + scale * (offsetX * sine + offsetZ * cosine),
        ));
        if (points.some(point => point.depth < near * 0.55)) continue;
        const [a, b, c] = points;
        const orientation = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
        if (!face.doubleSided && orientation <= 0) continue;
        projectedFaces.push({ points, fill: face.fill, depth: (a.depth + b.depth + c.depth) / 3 });
      }

      projectedFaces.sort((a, b) => b.depth - a.depth);
      context.globalAlpha = clamp((base.depth - near * 0.8) / near, 0.25, 1);
      if (roadside) {
        context.globalAlpha *= 0.88 * clamp((62 - base.depth) / 37, 0, 1);
      }
      context.beginPath();
      context.ellipse(base.x, base.y, size * 0.67, size * 0.13, 0, 0, Math.PI * 2);
      context.fillStyle = '#2f273c32';
      context.fill();
      context.lineWidth = 0.55;
      for (const { points: [a, b, c], fill } of projectedFaces) {
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.lineTo(b.x, b.y);
        context.lineTo(c.x, c.y);
        context.closePath();
        context.fillStyle = context.strokeStyle = fill;
        context.fill();
        context.stroke();
      }
    }
    context.globalAlpha = 1;
  }

  function centerActiveStop() {
    const row = stops[activeStop - 1]?.parentElement;
    if (row) rail.scrollTop = row.offsetTop - (rail.clientHeight - row.offsetHeight) / 2;
  }

  function fitChapter() {
    const body = chapterBodies[activeStop - 1];
    if (!body) return;
    const overflows = body.scrollHeight > body.clientHeight + 1;
    body.classList.toggle('is-scrollable', overflows);
    body.tabIndex = overflows ? 0 : -1;
  }

  function setActive(index) {
    if (index === activeStop) return;
    const focused = document.activeElement;
    const moveFocus = panels[activeStop]?.contains(focused) || (index === 0 && navigation.contains(focused));
    for (const [position, panel] of panels.entries()) {
      panel.hidden = position !== index;
    }
    const previous = stops[activeStop - 1];
    if (previous) {
      previous.removeAttribute('aria-current');
      previous.firstElementChild.textContent = shortDates[activeStop - 1];
    }
    const current = stops[index - 1];
    navigation.hidden = !current;
    if (current) {
      current.setAttribute('aria-current', 'step');
      current.firstElementChild.textContent = dates[index - 1];
    }
    activeStop = index;
    fitChapter();
    for (const link of languageLinks) link.hash = index === 0 ? '' : panels[index].id;
    centerActiveStop();
    if (moveFocus) panels[index].focus({ preventScroll: true });
    status.textContent = current?.getAttribute('aria-label') ?? '';
  }

  function update() {
    frame = 0;
    const travel = progress();
    setActive(Math.round(travel));
    const railProgress = clamp((travel - 1) / Math.max(lastStop - 1, 1), 0, 1);
    stage.style.setProperty('--walk-travel', `${railProgress * 100}%`);
    drawRoad(reducedMotion.matches ? activeStop : travel);
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function resize() {
    const previousProgress = scrollDistance ? progress() : 0;
    const previousDistance = scrollDistance;
    width = stage.clientWidth;
    height = stage.clientHeight;
    horizon = height * (width < 704 ? 0.23 : 0.21);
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
    centerActiveStop();
    fitChapter();
    scheduleUpdate();
  }

  function goToStop(index, focus = false) {
    window.scrollTo(0, index * scrollDistance);
    update();
    if (focus) panels[index].focus({ preventScroll: true });
  }

  function indexForHash(hash) {
    return panels.findIndex(panel => `#${panel.id}` === hash);
  }

  function followLink(event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const hash = event.currentTarget.hash;
    const index = indexForHash(hash);
    if (index === -1) return;
    event.preventDefault();
    if (window.location.hash !== hash) window.history.pushState(null, '', hash);
    goToStop(index, true);
  }

  function followHash() {
    const index = indexForHash(window.location.hash || '#start');
    if (index !== -1) goToStop(index);
  }

  function followMacWheel(event) {
    if (!event.cancelable || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (event.target.closest('.chapter-body.is-scrollable')) return;
    const unit = [1, 16, stage.clientHeight][event.deltaMode] ?? 1;
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    // With macOS natural scrolling, a downward drag arrives as a negative wheel delta.
    event.preventDefault();
    window.scrollBy(0, -event.deltaY * unit);
  }

  function startTouch(event) {
    if (event.pointerType !== 'touch' || !event.isPrimary) return;
    if (event.target.closest('.chapter-body.is-scrollable')) return;
    touch = { id: event.pointerId, x: event.clientX, y: event.clientY, walking: false };
  }

  function moveTouch(event) {
    if (touch?.id !== event.pointerId) return;
    const distance = event.clientY - touch.y;
    if (!touch.walking) {
      if (Math.abs(distance) < 8 || Math.abs(distance) <= Math.abs(event.clientX - touch.x)) return;
      touch.walking = true;
      stage.setPointerCapture(event.pointerId);
    }
    touch.y = event.clientY;
    window.scrollBy(0, distance);
  }

  function endTouch(event) {
    if (touch?.id === event.pointerId) touch = undefined;
  }

  walk.style.setProperty('--walk-span', '0px');
  document.documentElement.classList.add('walk-ready');
  road.hidden = false;
  resize();
  setActive(0);
  if (window.location.hash) requestAnimationFrame(followHash);

  stops.forEach(stop => stop.addEventListener('click', followLink));
  if (mac) stage.addEventListener('wheel', followMacWheel, { passive: false });
  stage.addEventListener('pointerdown', startTouch);
  stage.addEventListener('pointermove', moveTouch);
  stage.addEventListener('pointerup', endTouch);
  stage.addEventListener('pointercancel', endTouch);
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('hashchange', followHash);
  window.addEventListener('pageshow', scheduleUpdate);
  reducedMotion.addEventListener('change', scheduleUpdate);
  new ResizeObserver(resize).observe(stage);
}
