import { BRAND_CONFIG } from '../config/brand.js';

/**
 * Lightweight Reactive Application Store
 * Centralizes UI state with targeted key subscriptions to avoid tight coupling.
 */
const initialState = {
  brandName: BRAND_CONFIG.defaultName,
  activeFilter: 'all',
  activeChapter: 'all',
  activeView: 'editorial',
  favoritesMode: false,
  favorites: new Set(),
  lightboxOpen: false,
  lightboxIndex: 0,
  currentCrop: 'original',
  thirdsActive: false,
  loupeActive: false,
  watermarkActive: false,
  comparePercent: 50,
  currentGrade: 'grade-cinema',
  autoSweepActive: false,
  soundEnabled: false,
  guide9x16Active: false,
  autoShowcaseRunning: false,
};

const state = { ...initialState };
const listeners = new Map();

export function getState() {
  return state;
}

export function setState(patch) {
  const changedKeys = [];
  for (const [key, value] of Object.entries(patch)) {
    if (state[key] !== value) {
      state[key] = value;
      changedKeys.push(key);
    }
  }
  if (changedKeys.length === 0) return;

  const notified = new Set();
  for (const key of changedKeys) {
    const keyListeners = listeners.get(key);
    if (keyListeners) {
      keyListeners.forEach((cb) => {
        if (!notified.has(cb)) {
          notified.add(cb);
          cb(state, changedKeys);
        }
      });
    }
  }
  const wildcard = listeners.get('*');
  if (wildcard) {
    wildcard.forEach((cb) => {
      if (!notified.has(cb)) {
        notified.add(cb);
        cb(state, changedKeys);
      }
    });
  }
}

export function subscribe(keys, callback) {
  const keyList = Array.isArray(keys) ? keys : [keys];
  keyList.forEach((key) => {
    if (!listeners.has(key)) listeners.set(key, new Set());
    listeners.get(key).add(callback);
  });
  return () => {
    keyList.forEach((key) => listeners.get(key)?.delete(callback));
  };
}

export function toggleFavoriteId(id) {
  const next = new Set(state.favorites);
  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }
  setState({ favorites: next });
}

export function setFavoriteIds(ids) {
  setState({ favorites: new Set(ids) });
}

export function clearFavorites() {
  setState({ favorites: new Set() });
}
