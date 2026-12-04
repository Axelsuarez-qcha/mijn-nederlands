'use strict';

const CORE = 'mijn_nederlands_v1';
const PREFIX = 'mijn_nederlands_';
const RECOVERY = PREFIX + 'last_good_core_v1';
const objects = ['v1', 'reminders_v1', 'compiled_prefs_v1', 'feedback_v1',
  'dictionary_notes_v1', 'phrase_inbox_v1', 'playlist_prefs_v1'].map(key => PREFIX + key);
const imported = PREFIX + 'imported_islands_v1';
const missing = Symbol('missing');
const own = (value, key) => Object.hasOwn(value, key);
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const records = value => Array.isArray(value) &&
  value.every(item => object(item) && typeof item.id === 'string' && item.id.length) &&
  new Set(value.map(item => item.id)).size === value.length;

function stable(value) {
  if (Array.isArray(value)) return '[' + value.map(stable).join(',') + ']';
  if (!object(value)) return JSON.stringify(value);
  return '{' + Object.keys(value).sort().map(key => JSON.stringify(key) + ':' + stable(value[key])).join(',') + '}';
}

function merge(local, remote, base = missing, choices = {}) {
  const conflicts = [];
  const equal = (left, right) => left === right ||
    (left !== missing && right !== missing && stable(left) === stable(right));
  const get = (value, key) => object(value) && own(value, key) ? value[key] : missing;
  function walk(left, right, ancestor, path) {
    if (equal(left, right)) return left;
    // A missing storage key may result from a partial restore or browser cleanup.
    if (left === missing || right === missing) {
      if (ancestor === missing || path.length === 1) return left === missing ? right : left;
    }
    if (path.length && equal(left, ancestor)) return right;
    if (path.length && equal(right, ancestor)) return left;
    if (object(left) && object(right)) {
      const pairs = [];
      for (const key of new Set([...Object.keys(left), ...Object.keys(right)])) {
        const value = walk(get(left, key), get(right, key), get(ancestor, key), [...path, key]);
        if (value !== missing) pairs.push([key, value]);
      }
      return Object.fromEntries(pairs);
    }
    if (records(left) && records(right)) {
      const byId = list => new Map(list.map(item => [item.id, item]));
      const l = byId(left), r = byId(right), a = records(ancestor) ? byId(ancestor) : new Map();
      const items = [];
      for (const id of new Set([...l.keys(), ...r.keys()])) {
        const value = walk(l.get(id) ?? missing, r.get(id) ?? missing, a.get(id) ?? missing, [...path, id]);
        if (value !== missing) items.push(value);
      }
      return items;
    }
    const key = JSON.stringify(path);
    if (choices[key] === 'local') return left;
    if (choices[key] === 'remote') return right;
    conflicts.push({path, local: left === missing ? undefined : left, remote: right === missing ? undefined : right});
    return left;
  }
  const data = walk(local, remote, base, []);

  // Independent moves into the same date would collapse into one calendar slot.
  const moves = data[CORE]?.liveReschedules;
  if (moves) {
    const byDate = new Map(), resolved = {...moves};
    for (const [from, to] of Object.entries(moves)) {
      if (!byDate.has(to)) byDate.set(to, []);
      byDate.get(to).push(from);
    }
    for (const [to, origins] of byDate) {
      if (origins.length < 2) continue;
      const path = [CORE, 'liveReschedules', 'Destino ' + to];
      const key = JSON.stringify(path);
      const subset = side => Object.fromEntries(origins
        .filter(from => own(side[CORE]?.liveReschedules || {}, from))
        .map(from => [from, side[CORE].liveReschedules[from]]));
      const l = subset(local), r = subset(remote);
      const selected = choices[key] === 'local' ? l : choices[key] === 'remote' ? r : null;
      if (!selected || Object.values(selected).filter(date => date === to).length > 1) {
        conflicts.push({path, local: l, remote: r});
        continue;
      }
      for (const from of origins) delete resolved[from];
      for (const [from, date] of Object.entries(selected)) {
        if (!Object.values(resolved).includes(date)) resolved[from] = date;
      }
    }
    data[CORE] = {...data[CORE], liveReschedules: resolved};
  }
  return {data, conflicts};
}

function decode(raw) {
  if (!object(raw)) throw Error('Copia inválida.');
  const pairs = [];
  for (const [key, value] of Object.entries(raw)) {
    if (!key.startsWith(PREFIX) || typeof value !== 'string') throw Error('Clave de respaldo inválida.');
    if (key === RECOVERY) continue;
    pairs.push([key, objects.includes(key) || key === imported ? JSON.parse(value) : value]);
  }
  return Object.fromEntries(pairs);
}

function encode(data) {
  return Object.fromEntries(Object.entries(data).map(([key, value]) => [
    key, objects.includes(key) || key === imported ? stable(value) : value
  ]));
}

function validate(raw) {
  const data = decode(raw);
  const c = data[CORE];
  if (!object(c) || !object(c.settings) || !records(c.entries) || !records(c.islands)) {
    throw Error('Historial principal inválido o con IDs repetidos.');
  }
  for (const key of objects) {
    if (own(data, key) && !object(data[key])) throw Error('Formato inválido en ' + key);
  }
  const inbox = data[PREFIX + 'phrase_inbox_v1'];
  if (inbox && (!records(inbox.groups) || !records(inbox.phrases) ||
      (own(inbox, 'archives') && !records(inbox.archives)))) throw Error('Bandeja de frases inválida.');
  if (own(data, imported) && !records(data[imported])) throw Error('Islands importadas inválidas.');
  const date = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
  if (own(c, 'liveReschedules') && (!object(c.liveReschedules) ||
      Object.entries(c.liveReschedules).some(([from, to]) => !date(from) || !date(to)))) {
    throw Error('Fechas de clases inválidas.');
  }
  if (own(c, 'scheduleOverrides') && (!object(c.scheduleOverrides) ||
      Object.entries(c.scheduleOverrides).some(([day, times]) => !date(day) || !object(times) ||
        ['time', 'liveTime'].some(key => own(times, key) && !/^(?:[0-2]\d:[0-5]\d)?$/.test(times[key]))))) {
    throw Error('Horarios del calendario inválidos.');
  }
  return data;
}

const MijnSyncMerge = {CORE, RECOVERY, stable, merge, decode, encode, validate};
if (typeof module !== 'undefined') module.exports = MijnSyncMerge;
if (typeof window !== 'undefined') window.MijnSyncMerge = MijnSyncMerge;
