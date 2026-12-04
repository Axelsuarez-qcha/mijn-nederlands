'use strict';

function history(files) {
  const validId = value => typeof value === 'string' && /^[A-Za-z0-9_-]+$/.test(value);
  const versions = new Map();
  for (const {id, appProperties: meta} of files) {
    if (!validId(id) || meta?.mnSync !== '3' || !/^[a-f0-9]{64}$/.test(meta.digest)) {
      throw Error('Metadatos de sincronización inválidos.');
    }
    const parents = [meta.parent0, meta.parent1].filter(value => value !== undefined);
    if (new Set(parents).size !== parents.length || parents.some(parent => !validId(parent) || parent === id)) {
      throw Error('Versiones anteriores inválidas.');
    }
    versions.set(id, {id, parents, digest: meta.digest});
  }
  const parents = new Set([...versions.values()].flatMap(version => version.parents));
  if ([...parents].some(id => !versions.has(id))) {
    throw Error('Drive todavía no muestra todas las versiones. Revisá si falta alguna en la papelera.');
  }
  const heads = [...versions.keys()].filter(id => !parents.has(id)).sort();
  function ancestors(id) {
    const seen = new Set(), pending = id ? [id] : [];
    while (pending.length) {
      const current = pending.pop();
      if (seen.has(current)) continue;
      if (!versions.has(current)) throw Error('Drive no muestra la última versión de este dispositivo.');
      seen.add(current);
      pending.push(...versions.get(current).parents);
    }
    return seen;
  }
  function common(left, right) {
    const rightAncestors = ancestors(right);
    const shared = [...ancestors(left)].filter(id => rightAncestors.has(id));
    // With multiple best ancestors, force explicit resolution of differing values.
    const frontier = shared.filter(id => !shared.some(other => other !== id && versions.get(other).parents.includes(id)));
    return frontier.length === 1 ? frontier[0] : null;
  }
  const visited = new Map(), children = new Map();
  for (const version of versions.values()) {
    visited.set(version.id, version.parents.length);
    for (const id of version.parents) {
      if (!children.has(id)) children.set(id, []);
      children.get(id).push(version.id);
    }
  }
  const pending = [...visited.keys()].filter(id => visited.get(id) === 0);
  let count = 0;
  while (pending.length) {
    const id = pending.pop();
    count++;
    for (const child of children.get(id) || []) {
      visited.set(child, visited.get(child) - 1);
      if (visited.get(child) === 0) pending.push(child);
    }
  }
  if (count !== versions.size) throw Error('El historial de Drive contiene un ciclo.');
  return {versions, heads, ancestors, common};
}

const MijnSyncHistory = {history};
if (typeof module !== 'undefined') module.exports = MijnSyncHistory;
if (typeof window !== 'undefined') window.MijnSyncHistory = MijnSyncHistory;
