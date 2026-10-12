/**
 * main.js — Application Entry Point
 *
 * Wires up all modules: rendering, filtering, animations, the project modal
 * (gallery + lightbox), and deep links (#/projects/<id>).
 * This is the only file imported by index.html.
 */

import { renderGrid, buildLinksHTML, buildVisibilityHTML } from './modules/render.js';
import { PROJECTS, findProject } from './data/projects.js';
import {
    initGallery,
    showGallery,
    clearGallery,
    handleGalleryKey,
    isLightboxOpen,
    closeLightbox,
    escapeHTML,
} from './modules/gallery.js';
import { createProjectRouter, projectUrl } from './modules/router.js';
import {
    initFadeInObserver,
    initNavbarScroll,
    initActiveNavHighlight,
    initMobileNav,
    initCrossfadeAnimation,
} from './modules/animations.js';

const PAGE_SIZE = 4;
const COPY_FEEDBACK_MS = 2000;
const BASE_TITLE = document.title;
const PROMO_VIDEO_ITEM = {
    caption: 'Product tour, animated from the screenshots below',
    label: 'Built from the screenshots below; each one says where its data came from.',
    playbackRate: 1,
};

const buildVideoItem = (project) => {
    const item = { type: 'video', src: project.video, poster: project.poster, alt: `${project.title} walkthrough video`, caption: 'Walkthrough video' };
    if (project.videoKind !== 'promo') return item;
    return { ...item, ...PROMO_VIDEO_ITEM, alt: `${project.title} product tour video` };
};

document.addEventListener('DOMContentLoaded', () => {

    // ── MODAL ───────────────────────────────────────────────
    const modal = document.getElementById('project-modal');
    const el = {
        title: document.getElementById('modal-title'),
        subtitle: document.getElementById('modal-subtitle'),
        meta: document.getElementById('modal-meta'),
        desc: document.getElementById('modal-description'),
        tags: document.getElementById('modal-tags'),
        highlights: document.getElementById('modal-highlights'),
        highlightsTitle: document.querySelector('.modal-highlights-title'),
        links: document.getElementById('modal-links'),
        note: document.getElementById('modal-note'),
        copyBtn: document.getElementById('modal-copy-link'),
        container: modal.querySelector('.modal-container'),
    };

    initGallery(document.getElementById('modal-gallery'), document.getElementById('lightbox'));

    let openProjectId = null;
    let lastFocused = null;

    const buildMediaItems = (project) => {
        const items = [];
        if (project.youtubeId) {
            items.push({ type: 'youtube', youtubeId: project.youtubeId, title: project.title, caption: `${project.title}: video walkthrough` });
        } else if (project.video) {
            items.push(buildVideoItem(project));
        }
        items.push(...(project.gallery || []).map(shot => ({ type: 'image', ...shot })));
        if (items.length === 0 && project.image) {
            items.push({ type: 'image', src: project.image, thumb: project.image, alt: `Screenshot of ${project.title}` });
        }
        return items;
    };

    const buildMetaHTML = (project) => {
        const parts = [buildVisibilityHTML(project)];
        if (project.status) parts.push(`<span class="modal-meta-item">${escapeHTML(project.status)}</span>`);
        if (project.period) parts.push(`<span class="modal-meta-item">${escapeHTML(project.period)}</span>`);
        return parts.filter(Boolean).join('');
    };

    const fillModalText = (project) => {
        el.title.textContent = project.title;
        el.subtitle.textContent = project.subtitle || project.category;
        el.meta.innerHTML = buildMetaHTML(project);
        el.desc.textContent = project.description;
        el.tags.innerHTML = project.techStack
            .map(t => `<span class="project-tag">${escapeHTML(t)}</span>`)
            .join('');
        const hasHighlights = (project.highlights || []).length > 0;
        el.highlights.hidden = !hasHighlights;
        el.highlightsTitle.hidden = !hasHighlights;
        el.highlights.innerHTML = hasHighlights
            ? project.highlights.map(h => `<li>${escapeHTML(h)}</li>`).join('')
            : '';
        el.links.innerHTML = buildLinksHTML(project.links);
        el.note.textContent = project.note || '';
        el.note.hidden = !project.note;
        el.copyBtn.textContent = 'Copy link';
    };

    // UI only — history is handled by the router.
    const openModalUI = (project) => {
        if (!openProjectId) lastFocused = document.activeElement;
        openProjectId = project.id;
        fillModalText(project);
        const items = buildMediaItems(project);
        showGallery(items);
        modal.classList.toggle('has-no-media', items.length === 0);
        el.container.scrollTop = 0;
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        document.title = `${project.title} | Aaron Guo`;
        modal.querySelector('.modal-close').focus({ preventScroll: true });
    };

    const closeModalUI = () => {
        if (!openProjectId) return;
        openProjectId = null;
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
        document.title = BASE_TITLE;
        clearGallery();
        if (lastFocused && document.contains(lastFocused)) lastFocused.focus({ preventScroll: true });
    };

    const scrollToProjects = () => {
        const section = document.getElementById('projects');
        const top = section.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top, behavior: 'instant' });
    };

    const router = createProjectRouter({
        findProject,
        openProject: openModalUI,
        closeProject: closeModalUI,
        getOpenId: () => openProjectId,
        onUnknown: () => {
            closeModalUI();
            history.replaceState(null, '', '#projects');
            scrollToProjects();
        },
    });

    const openProject = (projectId) => {
        const project = findProject(projectId);
        if (project) router.open(project);
    };

    const closeModal = () => {
        closeModalUI();
        router.leave();
    };

    modal.addEventListener('click', (e) => {
        if (e.target.closest('[data-close]')) closeModal();
    });

    el.copyBtn.addEventListener('click', async () => {
        if (!openProjectId) return;
        const url = projectUrl(openProjectId);
        const copied = await copyText(url);
        el.copyBtn.textContent = copied ? 'Link copied' : url;
        setTimeout(() => { el.copyBtn.textContent = 'Copy link'; }, COPY_FEEDBACK_MS);
    });

    document.addEventListener('keydown', (e) => {
        if (!modal.classList.contains('active')) return;
        if (e.key === 'Escape') {
            if (isLightboxOpen()) closeLightbox(); else closeModal();
            return;
        }
        if (handleGalleryKey(e)) e.preventDefault();
    });

    // ── CARD INTERACTIONS (Hover + Click) ───────────────────
    const attachHoverPreview = (card, video) => {
        video.muted = true; // Required for autoplay
        video.playbackRate = 1.0;

        const poster = card.querySelector('.project-card-poster');
        let videoInitialized = false;
        let playPromise;
        let hovering = false;

        const play = () => {
            if (poster) poster.classList.add('fade-out');
            playPromise = video.play();
            if (playPromise !== undefined) {
                playPromise.catch(() => {
                    // Autoplay blocked or interrupted — keep poster
                    if (poster) poster.classList.remove('fade-out');
                });
            }
        };

        card.addEventListener('mouseenter', () => {
            hovering = true;
            if (videoInitialized) {
                play();
                return;
            }
            // Lazy-load: upgrade preload on first hover
            video.preload = 'auto';
            videoInitialized = true;
            video.addEventListener('canplaythrough', () => {
                if (hovering) play();
            }, { once: true });
            video.load();
        });

        card.addEventListener('mouseleave', () => {
            hovering = false;
            if (poster) poster.classList.remove('fade-out');
            const reset = () => {
                video.pause();
                video.currentTime = 0;
            };
            if (playPromise !== undefined) playPromise.then(reset).catch(reset);
            else reset();
        });
    };

    const attachCardInteractions = () => {
        document.querySelectorAll('.project-card:not([data-wired])').forEach(card => {
            card.dataset.wired = 'true';
            const video = card.querySelector('video');
            if (video) attachHoverPreview(card, video);

            card.addEventListener('click', (e) => {
                // Ignore clicks on links inside the card (Source/Demo buttons)
                if (e.target.closest('a')) return;
                openProject(card.dataset.projectId);
            });
            card.addEventListener('keydown', (e) => {
                if (e.target !== card || (e.key !== 'Enter' && e.key !== ' ')) return;
                e.preventDefault();
                openProject(card.dataset.projectId);
            });
            card.setAttribute('tabindex', '0');
            card.style.cursor = 'pointer';
        });
    };

    // ── GRID + PAGINATION ───────────────────────────────────
    let currentLimit = PAGE_SIZE;
    let currentCategory = 'featured';

    async function updateGrid(category, isAppend = false) {
        const totalAvailable = await renderGrid(category, currentLimit, isAppend);
        const loadMoreBtnContainer = document.querySelector('.load-more-container');
        const loadMoreBtn = document.getElementById('load-more-btn');
        const showLessBtn = document.getElementById('show-less-btn');

        loadMoreBtnContainer.classList.toggle('hidden', !(totalAvailable > PAGE_SIZE || currentLimit > PAGE_SIZE));
        loadMoreBtn.classList.toggle('hidden', !(totalAvailable > currentLimit));
        showLessBtn.classList.toggle('hidden', !(currentLimit > PAGE_SIZE));

        attachCardInteractions();
    }

    document.getElementById('load-more-btn').addEventListener('click', () => {
        currentLimit += PAGE_SIZE;
        updateGrid(currentCategory, true);
    });

    document.getElementById('show-less-btn').addEventListener('click', () => {
        document.getElementById('projects').scrollIntoView({ behavior: 'smooth' });
        currentLimit = PAGE_SIZE;
        setTimeout(() => {
            updateGrid(currentCategory, false);
        }, 300);
    });

    // ── ANIMATIONS ──────────────────────────────────────────
    initFadeInObserver();
    initNavbarScroll();
    initActiveNavHighlight();
    initMobileNav();
    const heroPhrases = [
        "Controls software",
        "Operator HMIs & alarms",
        "Plant data & telemetry",
        "Full-stack for operations",
    ];
    initCrossfadeAnimation('hero-typed', heroPhrases);

    // ── FILTER BUTTONS ──────────────────────────────────────
    const filterButtons = document.querySelectorAll('.filter-btn');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', async () => {
            // Prevent clicks during transition
            if (btn.classList.contains('disabled')) return;

            filterButtons.forEach(b => {
                b.classList.remove('active');
                b.classList.add('disabled');
                b.style.pointerEvents = 'none';
            });
            btn.classList.add('active');

            currentLimit = PAGE_SIZE;
            currentCategory = btn.dataset.category;
            await updateGrid(currentCategory, false);

            filterButtons.forEach(b => {
                b.classList.remove('disabled');
                b.style.pointerEvents = '';
            });
        });
    });

    // ── HERO CAROUSEL — Poster-First Progressive Loading ────
    const initHeroCarousel = () => {
        const carousel = document.getElementById('hero-carousel');
        const visual = document.querySelector('.hero-visual');
        const scene = document.querySelector('.scene');
        if (!carousel || !visual || !scene) return;

        const cardWidth = 260; // Must match CSS width
        const gap = 20;

        // Take top 5 projects for performance
        const carouselProjects = PROJECTS.slice(0, 5);
        const count = carouselProjects.length;
        const theta = 360 / count;
        const radius = Math.round((cardWidth / 2) / Math.tan(Math.PI / count)) + gap;

        carouselProjects.forEach((project, i) => {
            const card = document.createElement('div');
            card.className = 'carousel-card';
            card.style.transform = `rotateY(${theta * i}deg) translateZ(${radius}px)`;
            card.addEventListener('click', () => openProject(project.id));

            if (project.video) {
                // Layer 1: Poster image (renders immediately)
                const posterSrc = project.poster || project.image;
                if (posterSrc) {
                    const poster = document.createElement('img');
                    poster.src = posterSrc;
                    poster.className = 'carousel-card-poster';
                    poster.alt = `${project.title} preview`;
                    card.appendChild(poster);
                }

                // Layer 2: Video (loads in background, hidden until ready)
                const vid = document.createElement('video');
                vid.src = project.video;
                vid.muted = true;
                vid.loop = true;
                vid.playsInline = true;
                vid.preload = 'auto';
                card.appendChild(vid);

                vid.addEventListener('canplaythrough', () => {
                    card.classList.add('video-ready');
                    vid.play().catch(() => card.classList.remove('video-ready'));
                }, { once: true });
                vid.addEventListener('error', () => card.classList.remove('video-ready'), { once: true });
            } else if (project.image) {
                const img = document.createElement('img');
                img.src = project.image;
                img.alt = `${project.title} preview`;
                card.appendChild(img);
            } else {
                card.textContent = project.title;
                card.classList.add('carousel-card--text');
            }

            carousel.appendChild(card);
        });

        const handleResize = () => {
            const totalWidth = (radius * 2) + cardWidth + 40;
            const scale = visual.clientWidth / totalWidth;
            scene.style.transform = `scale(${Math.min(scale, 1.8)})`;
        };

        handleResize();
        new ResizeObserver(handleResize).observe(visual);
    };

    initHeroCarousel();

    // ── INITIAL RENDER + DEEP LINK ──────────────────────────
    updateGrid('featured').then(() => {
        const routeIsProject = location.hash.startsWith('#/projects/');
        if (routeIsProject) scrollToProjects();
        router.start();
    });
});

async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        return copyTextFallback(text);
    }
}

function copyTextFallback(text) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let copied = false;
    try {
        copied = document.execCommand('copy');
    } catch {
        copied = false;
    }
    area.remove();
    return copied;
}
