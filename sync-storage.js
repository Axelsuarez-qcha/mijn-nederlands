'use strict';

(() => {
  const SETTINGS = 'mn_sync_settings_v3';
  const JOURNAL = 'mn_sync_journal_v3';

  function recover() {
    const raw = localStorage.getItem(JOURNAL);
    if (!raw) return;
    const {prior, settings} = JSON.parse(raw);
    // Release space taken by partially written records before restoring the original values.
    for (const key of Object.keys(prior)) localStorage.removeItem(key);
    localStorage.removeItem(SETTINGS);
    for (const [key, value] of Object.entries(prior)) {
      if (value !== null) localStorage.setItem(key, value);
    }
    if (settings !== null) localStorage.setItem(SETTINGS, settings);
    localStorage.removeItem(JOURNAL);
  }

  function apply(data, settings) {
    const changed = Object.entries(data).filter(([key, value]) => localStorage.getItem(key) !== value);
    if (!changed.length) {
      localStorage.setItem(SETTINGS, JSON.stringify(settings));
      return;
    }
    const prior = Object.fromEntries(changed.map(([key]) => [key, localStorage.getItem(key)]));
    localStorage.setItem(JOURNAL, JSON.stringify({prior, settings: localStorage.getItem(SETTINGS)}));
    try {
      for (const [key, value] of changed) localStorage.setItem(key, value);
      localStorage.setItem(SETTINGS, JSON.stringify(settings));
      localStorage.removeItem(JOURNAL);
    } catch (error) {
      recover();
      throw error;
    }
  }

  try {
    recover();
  } catch (error) {
    window.mijnSyncRecoveryFailed = true;
    console.error('Error al recuperar una escritura interrumpida', error);
  }
  window.MijnSyncStorage = {SETTINGS, apply};
})();
