/**
 * router.js — Deep links for project modals.
 *
 * URL shape: https://aguo890.github.io/#/projects/<id>
 * Every open modal owns one history entry, so browser Back always closes it.
 */

const ROUTE_PREFIX = '#/projects/';
const BACK_SETTLE_MS = 600;

export function parseProjectRoute(hash) {
  if (!hash.startsWith(ROUTE_PREFIX)) return null;
  const id = decodeURIComponent(hash.slice(ROUTE_PREFIX.length)).replace(/\/+$/, '').trim().toLowerCase();
  return id || null;
}

export function projectHash(id) {
  return `${ROUTE_PREFIX}${id}`;
}

export function projectUrl(id) {
  return `${location.origin}${location.pathname}${projectHash(id)}`;
}

function baseUrl() {
  return `${location.pathname}${location.search}`;
}

/**
 * @param {object} hooks
 * @param {(id: string) => object|null} hooks.findProject
 * @param {(project: object) => void} hooks.openProject   Opens the modal UI only.
 * @param {() => void} hooks.closeProject                  Closes the modal UI only.
 * @param {() => string|null} hooks.getOpenId
 * @param {(badId: string) => void} hooks.onUnknown
 */
export function createProjectRouter(hooks) {
  const { findProject, openProject, closeProject, getOpenId, onUnknown } = hooks;
  // history.back() is async; a project opened before it settles waits here.
  let isLeaving = false;
  let queuedProject = null;

  function resolveRoute() {
    const routeId = parseProjectRoute(location.hash);
    if (routeId === null) return { routeId: null, project: null };
    return { routeId, project: findProject(routeId) };
  }

  function finishLeaving() {
    if (!isLeaving) return false;
    isLeaving = false;
    if (!queuedProject) return false;
    const project = queuedProject;
    queuedProject = null;
    open(project);
    return true;
  }

  function sync() {
    if (finishLeaving()) return;
    const { routeId, project } = resolveRoute();
    if (routeId === null) {
      if (getOpenId()) closeProject();
      return;
    }
    if (!project) {
      onUnknown(routeId);
      return;
    }
    if (project.id !== routeId) history.replaceState({ projectId: project.id }, '', projectHash(project.id));
    if (getOpenId() !== project.id) openProject(project);
  }

  /** Handles a deep link on first load. Returns true if a modal was opened. */
  function start() {
    const { routeId, project } = resolveRoute();
    if (routeId === null) return false;
    if (!project) {
      onUnknown(routeId);
      return false;
    }
    history.replaceState(null, '', baseUrl());
    history.pushState({ projectId: project.id }, '', projectHash(project.id));
    openProject(project);
    return true;
  }

  /** Pushes a history entry for the project and opens it. */
  function open(project) {
    if (isLeaving) {
      queuedProject = project;
      return;
    }
    history.pushState({ projectId: project.id }, '', projectHash(project.id));
    openProject(project);
  }

  /** Leaves the project entry after the UI has closed. */
  function leave() {
    if (parseProjectRoute(location.hash) === null) return;
    isLeaving = true;
    history.back();
    setTimeout(finishLeaving, BACK_SETTLE_MS);
  }

  window.addEventListener('popstate', sync);
  window.addEventListener('hashchange', sync);

  return { start, open, leave };
}
