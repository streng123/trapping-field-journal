/* Service-worker update policy. The daily timer is only a fallback. */
function createTrapUpdater({ sw, doc, win, isOnline, canReload, onState, reload }) {
  const DAY = 24 * 60 * 60 * 1000;
  const watched = new WeakSet();
  let registration, pending, installed = false, controller = sw?.controller;
  let state = 'idle', checking = false, applying = false, applyTimer, requestedAutomatically = true;

  function publish(next) {
    state = next;
    onState({ state, available: Boolean(registration?.waiting || installed), checking, applying });
  }
  function ready() {
    return Boolean(registration?.waiting || installed);
  }
  function reloadWhenSafe(automatic) {
    if (doc.hidden || !canReload(automatic)) {
      publish('deferred');
      return;
    }
    reload();
  }
  function apply(automatic = false) {
    if (applying || !ready()) return;
    if (doc.hidden || !canReload(automatic)) {
      if (!automatic) publish('deferred');
      return;
    }
    if (installed) {
      reloadWhenSafe(automatic);
      return;
    }
    applying = true;
    requestedAutomatically = automatic;
    publish('applying');
    // A suspended or replaced worker may never emit controllerchange.
    applyTimer = win.setTimeout(() => {
      applying = false;
      publish(ready() ? 'ready' : 'error');
    }, 12000);
    try {
      registration.waiting.postMessage({ type: 'TRAP_ACTIVATE_UPDATE' });
    } catch {
      win.clearTimeout(applyTimer);
      applying = false;
      publish('error');
    }
  }
  function updateReady() {
    if (!ready() || applying) return;
    publish('ready');
    apply(true);
  }
  function observe(worker) {
    if (!worker || watched.has(worker)) return;
    watched.add(worker);
    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed') {
        // registration.waiting is visible once the install transition settles.
        win.setTimeout(updateReady, 0);
      } else if (worker.state === 'redundant' && !ready()) {
        publish('error');
      }
    });
  }
  function check(manual = false) {
    if (!sw) {
      publish('unsupported');
      return Promise.resolve();
    }
    if (pending) return pending;
    if (doc.hidden || !isOnline()) {
      if (manual) publish('offline');
      return Promise.resolve();
    }
    checking = true;
    publish('checking');
    pending = (async () => {
      try {
        if (!registration) {
          registration = await sw.getRegistration();
          if (!registration) registration = await sw.register('./sw.js', { updateViaCache: 'none' });
          registration.addEventListener('updatefound', () => observe(registration.installing));
        }
        observe(registration.installing);
        // No persisted timestamp gates a launch, resume, reconnect or manual check.
        if (registration.active) await registration.update();
        observe(registration.installing);
        checking = false;
        publish(ready() ? 'ready' : registration.installing ? 'downloading' : 'current');
        if (!manual) updateReady();
      } catch {
        checking = false;
        publish(ready() ? 'ready' : 'error');
      } finally {
        pending = null;
      }
    })();
    return pending;
  }
  function start() {
    if (!sw) {
      publish('unsupported');
      return;
    }
    sw.addEventListener('controllerchange', () => {
      const previous = controller;
      controller = sw.controller;
      if (!previous || !controller || previous === controller) return;
      installed = true;
      const automatic = applying ? requestedAutomatically : true;
      if (applying) win.clearTimeout(applyTimer);
      applying = false;
      // Even this tab may have started editing while activation was in flight.
      publish('ready');
      reloadWhenSafe(automatic);
    });
    win.addEventListener('pageshow', () => check());
    win.addEventListener('online', () => check());
    doc.addEventListener('visibilitychange', () => {
      if (!doc.hidden) check();
    });
    win.setInterval(() => { if (!doc.hidden) check(); }, DAY);
    return check();
  }
  return { start, check, apply, refresh: () => publish(state) };
}

if (typeof module !== 'undefined' && module.exports) module.exports = { createTrapUpdater };
