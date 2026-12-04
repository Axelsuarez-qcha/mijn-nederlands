'use strict';

function setupDriveSync({host, api, folder, readAll, authorized, busy}) {
  const engine = window.MijnSyncMerge;
  const {history} = window.MijnSyncHistory;
  const {SETTINGS, apply: commitLocal} = window.MijnSyncStorage;
  const ROOT = 'https://www.googleapis.com/drive/v3';
  const PENDING = 'mn_sync_pending_v3';
  const $ = id => document.getElementById(id);
  const panel = document.createElement('div');
  panel.innerHTML = '<h3>Sincronización entre dispositivos</h3>' +
    '<p class="mini muted">Conectá la misma cuenta y usá el mismo Client ID en ambos dispositivos. Revisá la fusión inicial. Las copias anteriores quedan disponibles en Drive.</p>' +
    '<div class="actions"><button type="button" class="btn" id="mnSyncReview">Revisar sincronización</button>' +
    '<button type="button" class="btn secondary" id="mnSyncApply" disabled>Confirmar sincronización</button>' +
    '<button type="button" class="btn secondary" id="mnSyncPause" hidden>Pausar este dispositivo</button></div>' +
    '<p class="mini muted" id="mnSyncStatus" role="status">Conectá Google Drive para empezar.</p><div id="mnSyncConflicts"></div>';
  host.append(panel);
  const review = $('mnSyncReview'), apply = $('mnSyncApply'), pause = $('mnSyncPause');
  const status = $('mnSyncStatus'), conflictsBox = $('mnSyncConflicts');
  let preview, running = false, account, session = 0;
  let refreshNeeded = false;
  const settings = () => JSON.parse(localStorage.getItem(SETTINGS) || 'null');
  const canonical = raw => engine.stable(engine.encode(engine.validate(raw)));
  const fingerprint = graph => JSON.stringify(graph.heads.map(id => [id, graph.versions.get(id).digest]));
  const digest = async value => {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(engine.stable(value)));
    return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
  };

  function localData() {
    if (window.mijnSyncRecoveryFailed || window.mijnNeedsRecovery || window.mijnRecoveredCore) {
      throw Error('Recuperá el historial local desde Ajustes antes de sincronizar.');
    }
    const raw = readAll();
    const pristine = Object.keys(raw).length === 0;
    if (!raw[engine.CORE]) raw[engine.CORE] = window.mijnSyncInitialCore();
    return {raw, pristine, data: engine.validate(raw), storage: engine.stable(readAll())};
  }

  async function identify() {
    if (!account) {
      const context = session;
      const result = await api(ROOT + '/about?fields=user(permissionId)');
      if (!result.user?.permissionId) throw Error('Drive no confirmó la cuenta conectada.');
      if (context !== session) throw Error('Cambió la conexión con Drive.');
      account = result.user.permissionId;
    }
    return account;
  }

  async function list() {
    const query = new URLSearchParams({
      q: "trashed = false and appProperties has { key='mnSync' and value='3' }",
      fields: 'nextPageToken,incompleteSearch,files(id,appProperties)',
      spaces: 'drive', pageSize: '100'
    });
    const files = [];
    let page;
    do {
      if (page) query.set('pageToken', page);
      const result = await api(ROOT + '/files?' + query);
      if (result.incompleteSearch || !Array.isArray(result.files)) throw Error('Drive devolvió una lista incompleta.');
      files.push(...result.files);
      page = result.nextPageToken;
    } while (page);
    return history(files);
  }

  async function read(version) {
    const value = await api(ROOT + '/files/' + encodeURIComponent(version.id) + '?alt=media');
    if (value.format !== 'mn-sync-v3' || !Array.isArray(value.parents) ||
        engine.stable(value.parents) !== engine.stable(version.parents) || await digest(value) !== version.digest) {
      throw Error('Una versión de Drive está incompleta o fue modificada.');
    }
    return engine.validate(value.data);
  }

  async function publish(data, parents, plan) {
    const {graph, owner, context} = plan;
    const payload = {format: 'mn-sync-v3', parents, data: engine.encode(data)};
    const hash = await digest(payload);
    if (session !== context) throw Error('Cambió la conexión con Drive.');
    const existing = [...graph.versions.values()].find(version => version.digest === hash);
    if (existing) {
      await read(existing);
      return existing.id;
    }
    const attempts = JSON.parse(localStorage.getItem(PENDING) || '{}');
    const key = owner + ':' + hash;
    let id = attempts[key];
    if (!id) {
      const result = await api(ROOT + '/files/generateIds?count=1&space=drive');
      id = result.ids?.[0];
      if (!id) throw Error('Drive no asignó un ID al respaldo.');
      if (session !== context) throw Error('Cambió la conexión con Drive.');
      attempts[key] = id;
      localStorage.setItem(PENDING, JSON.stringify(attempts));
    }
    const appProperties = {mnSync: '3', digest: hash};
    parents.forEach((parent, index) => { appProperties['parent' + index] = parent; });
    const directory = await folder();
    if (session !== context) throw Error('Cambió la conexión con Drive.');
    const metadata = {id, name: 'Mijn Nederlands Sync ' + hash + '.json', mimeType: 'application/json',
      parents: [directory], appProperties};
    const boundary = 'mn' + crypto.randomUUID();
    const part = value => '--' + boundary + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' +
      JSON.stringify(value) + '\r\n';
    const body = new Blob([part(metadata), part(payload), '--' + boundary + '--\r\n']);
    try {
      const result = await api('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', {
        method: 'POST', headers: {'Content-Type': 'multipart/related; boundary=' + boundary}, body
      });
      if (result.id !== id) throw Error('Drive no confirmó el respaldo.');
    } catch (error) {
      if (error.status !== 409 || session !== context) throw error;
      await read({id, parents, digest: hash});
    }
    // Leave the stable ID available until the local synchronization point commits.
    return id;
  }

  function show(plan) {
    preview = plan;
    conflictsBox.replaceChildren();
    const unresolved = plan.result.conflicts;
    const localEntries = plan.local.data[engine.CORE].entries;
    const resultEntries = plan.result.data[engine.CORE].entries;
    const minutes = entries => entries.reduce((sum, item) => sum + (Number(item.minutes) || 0), 0);
    status.textContent = 'Prácticas en este dispositivo: ' + localEntries.length + ' (' + minutes(localEntries) +
      ' min). Resultado propuesto: ' + resultEntries.length + ' (' + minutes(resultEntries) + ' min). ' +
      (plan.decreases ? 'Esta revisión incluye registros eliminados desde la última sincronización. ' : '') +
      (unresolved.length ? 'Elegí una versión para cada diferencia.' : 'Confirmá cuando termines la práctica en curso.');
    for (const conflict of plan.conflicts) {
      const label = document.createElement('label'), select = document.createElement('select');
      const details = document.createElement('details'), summary = document.createElement('summary');
      const values = document.createElement('pre');
      const key = JSON.stringify(conflict.path);
      summary.textContent = conflict.path.join(' / ');
      values.style.whiteSpace = 'pre-wrap';
      const display = value => value === undefined ? '(eliminado)' : JSON.stringify(value, null, 2);
      values.textContent = 'Este dispositivo: ' + display(conflict.local) + '\nOtro dispositivo: ' + display(conflict.remote);
      label.textContent = 'Elegir versión ';
      for (const [value, title] of [['', 'Elegí una opción'], ['local', 'Este dispositivo'], ['remote', 'Otro dispositivo']]) {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = title;
        select.append(option);
      }
      select.value = plan.choices[key] || '';
      select.onchange = () => {
        plan.choices[key] = select.value;
        plan.result = mergePlan(plan);
        for (const item of plan.result.conflicts) {
          if (!plan.conflicts.some(existing => JSON.stringify(existing.path) === JSON.stringify(item.path))) {
            plan.conflicts.push(item);
          }
        }
        show(plan);
        // Keep the user's place while resolving multiple fields.
        Array.from(conflictsBox.querySelectorAll('details'))[plan.conflicts.indexOf(conflict)].open = true;
      };
      label.append(select);
      details.append(summary, values, label);
      conflictsBox.append(details);
    }
    update();
  }

  function mergePlan(plan) {
    if (!plan.remote) return {data: plan.local.data, conflicts: []};
    if (plan.local.pristine && !plan.baseId) return {data: plan.remote, conflicts: []};
    return engine.merge(plan.local.data, plan.remote, plan.common, plan.choices);
  }

  async function prepare(manual) {
    const config = settings();
    if (!manual && !config?.enabled) return;
    if (refreshNeeded) throw Error('Recargá esta pestaña antes de sincronizar.');
    const context = session;
    const local = localData(), owner = await identify(), graph = await list();
    if (config?.owner && config.owner !== owner) throw Error('Volvé a conectar la cuenta de Drive usada para sincronizar este dispositivo.');
    const baseId = config?.base || null;
    const ancestors = graph.ancestors(baseId);
    const head = graph.heads.find(id => !ancestors.has(id));
    const base = baseId ? await read(graph.versions.get(baseId)) : undefined;
    if (base) {
      for (const [key, value] of Object.entries(base)) {
        if (!Object.hasOwn(local.data, key)) local.data[key] = value;
      }
    }
    const remote = head ? await read(graph.versions.get(head)) : undefined;
    const ancestor = head && graph.common(baseId, head);
    const common = ancestor === baseId ? base : ancestor ? await read(graph.versions.get(ancestor)) : undefined;
    const localIds = new Set(local.data[engine.CORE].entries.map(entry => entry.id));
    const decreases = base?.[engine.CORE].entries.some(entry => !localIds.has(entry.id));
    const plan = {config, owner, context, local, graph, baseId, base, head, remote, common, decreases, choices: {}};
    plan.result = mergePlan(plan);
    plan.conflicts = [...plan.result.conflicts];
    checkLocal(plan);
    if (!config?.enabled || plan.conflicts.length || plan.decreases ||
        canonical(engine.encode(plan.result.data)) !== canonical(local.raw)) {
      show(plan);
      return;
    }
    await finish(plan);
  }

  function checkLocal(plan) {
    if (refreshNeeded || session !== plan.context || engine.stable(readAll()) !== plan.local.storage ||
        engine.stable(settings()) !== engine.stable(plan.config)) {
      throw Error('Los datos o la conexión cambiaron durante la revisión. Revisá nuevamente.');
    }
  }

  async function finish(plan) {
    const raw = engine.encode(plan.result.data);
    engine.validate(raw);
    checkLocal(plan);
    const changed = canonical(plan.local.raw) !== canonical(raw);
    const locallyEdited = !plan.base || engine.stable(plan.base) !== engine.stable(plan.local.data);
    let next = plan.baseId;
    const fastForward = !locallyEdited && plan.graph.ancestors(plan.head).has(plan.baseId);
    if (plan.head && (fastForward || (plan.local.pristine && !plan.baseId)) &&
        engine.stable(plan.result.data) === engine.stable(plan.remote)) {
      next = plan.head;
    } else {
      if (locallyEdited) {
        next = await publish(plan.local.data, plan.baseId ? [plan.baseId] : [], plan);
        checkLocal(plan);
      }
      if (plan.head && next !== plan.head) next = await publish(plan.result.data, [next, plan.head], plan);
    }
    checkLocal(plan);
    if (changed) {
      await window.MijnDataSafety.requireSnapshot();
      checkLocal(plan);
    }
    // Serialize only changed logical keys, avoiding a reload for formatting differences.
    const normalized = engine.encode(engine.validate(plan.local.raw));
    const writes = Object.fromEntries(Object.entries(raw).filter(([key, value]) => normalized[key] !== value));
    if (!readAll()[engine.CORE]) writes[engine.CORE] = raw[engine.CORE];
    commitLocal(writes, {owner: plan.owner, base: next, enabled: true});
    localStorage.removeItem(PENDING);
    preview = null;
    conflictsBox.replaceChildren();
    status.textContent = 'Sincronización al día con la versión revisada.';
    if (Object.keys(writes).length) location.reload();
  }

  function update() {
    review.disabled = running || !authorized();
    apply.disabled = running || !authorized() || !preview || preview.result.conflicts.length > 0;
    pause.hidden = !settings()?.enabled;
    pause.disabled = running;
  }

  async function run(action) {
    if (running || busy() || !authorized()) return;
    const execute = async () => {
      running = true;
      update();
      try {
        await action();
      } catch (error) {
        status.textContent = 'Sincronización detenida. ' + error.message;
      } finally {
        running = false;
        update();
      }
    };
    if (navigator.locks) await navigator.locks.request('mijn-nederlands-drive-sync', {ifAvailable: true}, lock => lock && execute());
    else await execute();
  }

  review.onclick = () => run(async () => {
    preview = null;
    conflictsBox.replaceChildren();
    await prepare(true);
  });
  apply.onclick = () => run(async () => {
    const plan = preview;
    if (!plan || plan.result.conflicts.length) return;
    if (!confirm('¿Confirmar la sincronización? Si se aplican cambios, se guardará una copia local y se recargará la app.')) return;
    preview = null;
    conflictsBox.replaceChildren();
    checkLocal(plan);
    if (fingerprint(await list()) !== fingerprint(plan.graph)) throw Error('Cambió el historial de Drive. Revisá nuevamente.');
    await finish(plan);
  });
  pause.onclick = () => {
    const config = settings();
    if (config) localStorage.setItem(SETTINGS, JSON.stringify({...config, enabled: false}));
    preview = null;
    conflictsBox.replaceChildren();
    status.textContent = 'Sincronización pausada en este dispositivo.';
    update();
  };
  const auto = () => {
    if (navigator.onLine && document.visibilityState === 'visible' && !preview) run(() => prepare(false));
  };
  window.addEventListener('online', auto);
  window.addEventListener('focus', auto);
  document.addEventListener('visibilitychange', auto);
  window.addEventListener('storage', event => {
    if (event.key === SETTINGS || event.key?.startsWith('mijn_nederlands_')) {
      refreshNeeded = true;
      status.textContent = 'Hay cambios de otra pestaña. Recargá esta pestaña antes de sincronizar.';
    }
  });
  setInterval(() => { update(); auto(); }, 60000);
  update();
  return {
    auto, update, connected() {
      session++;
      account = null;
      preview = null;
      conflictsBox.replaceChildren();
      status.textContent = authorized() ? 'Drive conectado. Podés revisar la sincronización.' : 'Conectá Google Drive para sincronizar.';
      update();
      auto();
    }
  };
}
