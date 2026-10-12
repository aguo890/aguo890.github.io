/**
 * gallery.js — Project modal gallery and full-size lightbox.
 *
 * Items: { type: 'image' | 'video' | 'youtube', src, thumb, poster, alt, caption, label, youtubeId, title, playbackRate }
 * One shared index drives both the in-modal stage and the lightbox.
 */

const SWIPE_MIN_PX = 40;
const VIDEO_PLAYBACK_RATE = 0.7;
const ZOOM_FALLBACK_FACTOR = 2;
const ZOOM_NATURAL_THRESHOLD = 1.2;
const HINT_ZOOM_IN = 'Click the image to zoom';
const HINT_ZOOM_OUT = 'Click again to zoom out';

const state = {
  items: [],
  index: 0,
  root: null,
  lightbox: null,
};

export function escapeHTML(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function labelHTML(label) {
  return label ? `<span class="data-label">${escapeHTML(label)}</span>` : '';
}

// ── STAGE ────────────────────────────────────────────────────

function stageMediaHTML(item) {
  if (item.type === 'youtube') {
    return `
      <div class="gallery-video-frame">
        <iframe src="https://www.youtube.com/embed/${escapeHTML(item.youtubeId)}?autoplay=1"
          title="${escapeHTML(item.title)} video" allow="autoplay; encrypted-media; picture-in-picture"
          allowfullscreen loading="lazy"></iframe>
      </div>`;
  }
  if (item.type === 'video') {
    return `<video src="${escapeHTML(item.src)}" poster="${escapeHTML(item.poster || '')}"
      controls autoplay muted loop playsinline aria-label="${escapeHTML(item.alt)}"></video>`;
  }
  return `<img src="${escapeHTML(item.src)}" alt="${escapeHTML(item.alt)}" decoding="async"
    class="gallery-image" title="Click to view full size" />`;
}

function thumbHTML(item, i) {
  const src = item.type === 'image' ? item.thumb || item.src : item.poster || '';
  const name = item.caption || item.alt || `Item ${i + 1}`;
  const play = item.type === 'image' ? '' : '<span class="gallery-thumb-play" aria-hidden="true">▶</span>';
  const img = src
    ? `<img src="${escapeHTML(src)}" alt="" loading="lazy" decoding="async" />`
    : `<span class="gallery-thumb-fallback">${i + 1}</span>`;
  return `<button type="button" class="gallery-thumb" data-index="${i}"
    aria-label="Show item ${i + 1} of ${state.items.length}: ${escapeHTML(name)}">${img}${play}</button>`;
}

function buildShell() {
  const isMulti = state.items.length > 1;
  state.root.innerHTML = `
    <div class="gallery-stage">
      <div class="gallery-media"></div>
      ${isMulti ? `
        <button type="button" class="gallery-nav gallery-prev" aria-label="Previous image">‹</button>
        <button type="button" class="gallery-nav gallery-next" aria-label="Next image">›</button>
        <span class="gallery-counter" aria-live="polite"></span>` : ''}
      <button type="button" class="gallery-zoom" aria-label="View full size">⤢</button>
    </div>
    <div class="gallery-caption"></div>
    ${isMulti ? `<div class="gallery-thumbs">${state.items.map(thumbHTML).join('')}</div>` : ''}`;
  state.root.classList.toggle('is-multi', isMulti);
}

function renderStage() {
  const item = state.items[state.index];
  const isImage = item.type === 'image';
  state.root.querySelector('.gallery-media').innerHTML = stageMediaHTML(item);
  state.root.querySelector('.gallery-stage').classList.toggle('is-image', isImage);
  state.root.querySelector('.gallery-zoom').hidden = !isImage;

  const video = state.root.querySelector('.gallery-media video');
  if (video) video.playbackRate = item.playbackRate ?? VIDEO_PLAYBACK_RATE;

  const caption = item.caption ? `<p class="gallery-caption-text">${escapeHTML(item.caption)}</p>` : '';
  state.root.querySelector('.gallery-caption').innerHTML = caption + labelHTML(item.label);
  state.root.querySelector('.gallery-caption').hidden = !caption && !item.label;

  updateCounterAndThumbs();
  preloadNeighbors();
}

function updateCounterAndThumbs() {
  const counter = state.root.querySelector('.gallery-counter');
  if (counter) counter.textContent = `${state.index + 1} / ${state.items.length}`;
  state.root.querySelectorAll('.gallery-thumb').forEach((thumb, i) => {
    const isActive = i === state.index;
    thumb.classList.toggle('active', isActive);
    if (isActive) {
      thumb.setAttribute('aria-current', 'true');
      thumb.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    } else {
      thumb.removeAttribute('aria-current');
    }
  });
}

function preloadNeighbors() {
  [state.index - 1, state.index + 1].forEach(i => {
    const item = state.items[(i + state.items.length) % state.items.length];
    if (item && item.type === 'image') new Image().src = item.src;
  });
}

// ── NAVIGATION ───────────────────────────────────────────────

function goTo(index) {
  if (state.items.length === 0) return;
  state.index = (index + state.items.length) % state.items.length;
  renderStage();
  if (isLightboxOpen()) {
    if (state.items[state.index].type !== 'image') {
      closeLightbox();
      return;
    }
    renderLightbox();
  }
}

export function nextItem() { goTo(state.index + 1); }
export function prevItem() { goTo(state.index - 1); }

function attachSwipe(element, canSwipe) {
  let startX = 0;
  let startY = 0;
  element.addEventListener('touchstart', (e) => {
    startX = e.changedTouches[0].clientX;
    startY = e.changedTouches[0].clientY;
  }, { passive: true });
  element.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (!canSwipe() || Math.abs(dx) < SWIPE_MIN_PX || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) nextItem(); else prevItem();
  }, { passive: true });
}

function handleStageClick(e) {
  if (e.target.closest('.gallery-prev')) return prevItem();
  if (e.target.closest('.gallery-next')) return nextItem();
  const thumb = e.target.closest('.gallery-thumb');
  if (thumb) return goTo(Number(thumb.dataset.index));
  if (e.target.closest('.gallery-zoom') || e.target.closest('.gallery-image')) openLightbox();
}

// ── LIGHTBOX ─────────────────────────────────────────────────

export function isLightboxOpen() {
  return Boolean(state.lightbox) && !state.lightbox.hidden;
}

function setZoomed(isZoomed) {
  state.lightbox.classList.toggle('is-zoomed', isZoomed);
  state.lightbox.querySelector('.lightbox-hint').textContent = isZoomed ? HINT_ZOOM_OUT : HINT_ZOOM_IN;
}

function renderLightbox() {
  const item = state.items[state.index];
  const box = state.lightbox;
  setZoomed(false);
  const img = box.querySelector('.lightbox-img');
  img.style.width = '';
  img.src = item.src;
  img.alt = item.alt || '';
  box.querySelector('.lightbox-counter').textContent =
    state.items.length > 1 ? `${state.index + 1} / ${state.items.length}` : '';
  const caption = item.caption ? `<p class="lightbox-caption-text">${escapeHTML(item.caption)}</p>` : '';
  box.querySelector('.lightbox-caption').innerHTML = caption + labelHTML(item.label);
  box.querySelectorAll('.lightbox-nav').forEach(btn => { btn.hidden = state.items.length < 2; });
}

function openLightbox() {
  if (state.items[state.index]?.type !== 'image') return;
  renderLightbox();
  state.lightbox.hidden = false;
  state.lightbox.setAttribute('aria-hidden', 'false');
  state.lightbox.querySelector('.lightbox-close').focus({ preventScroll: true });
}

export function closeLightbox() {
  if (!isLightboxOpen()) return;
  state.lightbox.hidden = true;
  state.lightbox.setAttribute('aria-hidden', 'true');
  setZoomed(false);
  state.root.querySelector('.gallery-zoom')?.focus({ preventScroll: true });
}

function zoomedWidth(img) {
  const fitWidth = img.getBoundingClientRect().width;
  return img.naturalWidth > fitWidth * ZOOM_NATURAL_THRESHOLD
    ? img.naturalWidth
    : fitWidth * ZOOM_FALLBACK_FACTOR;
}

function toggleZoom(e) {
  const box = state.lightbox;
  const img = box.querySelector('.lightbox-img');
  const viewport = box.querySelector('.lightbox-viewport');
  if (box.classList.contains('is-zoomed')) {
    setZoomed(false);
    img.style.width = '';
    return;
  }
  const rect = img.getBoundingClientRect();
  const ratioX = (e.clientX - rect.left) / rect.width;
  const ratioY = (e.clientY - rect.top) / rect.height;
  img.style.width = `${Math.round(zoomedWidth(img))}px`;
  setZoomed(true);
  viewport.scrollLeft = ratioX * img.offsetWidth - viewport.clientWidth / 2;
  viewport.scrollTop = ratioY * img.offsetHeight - viewport.clientHeight / 2;
}

function handleLightboxClick(e) {
  if (e.target.closest('.lightbox-close')) return closeLightbox();
  if (e.target.closest('.lightbox-prev')) return prevItem();
  if (e.target.closest('.lightbox-next')) return nextItem();
  if (e.target.closest('.lightbox-img')) return toggleZoom(e);
  if (!e.target.closest('.lightbox-viewport')) return;
  if (state.lightbox.classList.contains('is-zoomed')) toggleZoom(e);
  else closeLightbox();
}

// ── PUBLIC API ───────────────────────────────────────────────

export function initGallery(root, lightbox) {
  state.root = root;
  state.lightbox = lightbox;
  root.addEventListener('click', handleStageClick);
  lightbox.addEventListener('click', handleLightboxClick);
  attachSwipe(root, () => !isLightboxOpen());
  attachSwipe(lightbox, () => !lightbox.classList.contains('is-zoomed'));
}

export function showGallery(items) {
  state.items = items;
  state.index = 0;
  if (items.length === 0) {
    state.root.innerHTML = '';
    return;
  }
  buildShell();
  renderStage();
}

export function clearGallery() {
  closeLightbox();
  state.items = [];
  state.root.innerHTML = '';
}

/** Handles arrow keys for the gallery. Returns true when the key was used. */
export function handleGalleryKey(e) {
  if (state.items.length < 2) return false;
  if (e.target.closest && e.target.closest('video, input, textarea, select')) return false;
  if (e.key === 'ArrowRight') { nextItem(); return true; }
  if (e.key === 'ArrowLeft') { prevItem(); return true; }
  return false;
}
